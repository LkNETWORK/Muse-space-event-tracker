import type { InstanceConfig, Subject, TrackerAlert, TrackerEvent } from "../react/types";
import {
  mergeEvents,
  regionalQueries,
  validateEventBatch,
} from "../react/lib/mergeEvents";

/**
 * Server-side refresh pipeline, as the real instances run it.
 * The host runtime supplies web search/extraction; this file fixes the
 * contract and the order of operations so a deploy cannot quietly drop
 * the hard rules:
 *  - fetch every subject first, write once as a batch (never half-updated)
 *  - regional search in each region's language, extraction space reserved
 *  - event-specific source validation before anything is stored
 *  - merge into the stored list, never replace it
 *  - alerts diffed against the stored baseline (see diffAlerts)
 */

export interface SearchHit {
  title: string;
  url: string;
  snippet: string;
}

export interface FetcherDeps {
  /** Web search. Prefer X/Twitter, then Japanese, Chinese, English. */
  search(query: string): Promise<SearchHit[]>;
  /**
   * Extract structured events for one subject from search hits.
   * Must return only events with their own specific source page, in the
   * requested regions, with official-name titles. `reservedPerRegion`
   * caps how much of the extraction budget one region may consume.
   */
  extract(input: {
    subject: Subject;
    hits: SearchHit[];
    config: InstanceConfig;
    reservedPerRegion: number;
  }): Promise<TrackerEvent[]>;
  loadStored(): Promise<{ subjects: Subject[]; events: TrackerEvent[] }>;
  /** Single batch write of the merged list + new alerts + status. */
  commit(input: {
    events: TrackerEvent[];
    newAlerts: Array<Omit<TrackerAlert, "id" | "notified" | "createdAt">>;
    asOf: string;
  }): Promise<void>;
  now(): Date;
}

export async function refreshAll(
  config: InstanceConfig,
  deps: FetcherDeps,
): Promise<{ kept: number; rejected: number; alerts: number }> {
  const { subjects, events: stored } = await deps.loadStored();
  const today = deps.now().toISOString().slice(0, 10);

  // 1. Fetch every subject before writing anything.
  const fetched: TrackerEvent[] = [];
  for (const subject of subjects) {
    const hits: SearchHit[] = [];
    for (const place of config.places) {
      for (const query of regionalQueries(subject, place)) {
        hits.push(...(await deps.search(query)));
      }
    }
    fetched.push(
      ...(await deps.extract({
        subject,
        hits,
        config,
        reservedPerRegion: Math.ceil(40 / config.places.length),
      })),
    );
  }

  // 2. Validate sources; a card with no specific page is held, not stored.
  const { accepted, rejected } = validateEventBatch(fetched);

  // 3. Merge, never replace. Missed events survive until they end.
  const merged = mergeEvents(stored, accepted, today);

  // 4. Diff alerts against the stored baseline, then one batch commit.
  const newAlerts = diffAlerts(stored, merged);
  await deps.commit({ events: merged, newAlerts, asOf: deps.now().toISOString() });

  return { kept: merged.length, rejected: rejected.length, alerts: newAlerts.length };
}

/**
 * Alert rules from the real instances:
 *  - genuinely new event for a tracked subject -> "new-event"
 *  - starred event gains ticket info -> "ticket-new"; materially changes
 *    -> "ticket-changed" (baseline = ticket info known when starred)
 *  - reworded/re-sourced known events never re-alert
 * Callers baseline silently when a subject is first added: store its
 * events without running this diff for them.
 */
export function diffAlerts(
  stored: TrackerEvent[],
  merged: TrackerEvent[],
): Array<Omit<TrackerAlert, "id" | "notified" | "createdAt">> {
  const before = new Map(stored.map((e) => [e.dedupeKey, e]));
  const alerts: Array<Omit<TrackerAlert, "id" | "notified" | "createdAt">> = [];
  for (const e of merged) {
    const prev = before.get(e.dedupeKey);
    if (!prev) {
      alerts.push({
        kind: "new-event",
        dedupeKey: e.dedupeKey,
        subjectSlug: e.subjectSlug,
        eventTitle: e.title,
        message: `${e.startDate} · ${[e.venue, e.city].filter(Boolean).join(" · ")}`,
        sourceUrl: e.sourceUrl,
      });
      continue;
    }
    if (e.saved && e.ticketNote && e.ticketNote !== prev.ticketNote) {
      alerts.push({
        kind: prev.ticketNote ? "ticket-changed" : "ticket-new",
        dedupeKey: e.dedupeKey,
        subjectSlug: e.subjectSlug,
        eventTitle: e.title,
        message: e.ticketNote,
        sourceUrl: e.sourceUrl,
      });
    }
  }
  return alerts;
}
