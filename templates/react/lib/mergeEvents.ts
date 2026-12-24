import type { PlaceConfig, Subject, TrackerEvent } from "../types";

/**
 * Data rules that must also be enforced server-side in the fetcher.
 * Learned from real failures — see ../../../docs/SPEC.md.
 */

export function normaliseTitle(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, " ").trim();
}

export function dedupeKey(subjectSlug: string, title: string, startDate: string): string {
  return `${subjectSlug}|${normaliseTitle(title)}|${startDate}`;
}

const INDEX_PATH = /\/(category|categories|tag|tags|archive|archives|search|index|topics?|news)\/?($|[?#])/i;

/** Every card must link to its own event-specific page. */
export function isEventSpecificUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (INDEX_PATH.test(u.pathname)) return false;
    if (u.pathname === "/" || u.pathname.split("/").filter(Boolean).length < 1) return false;
    return true;
  } catch {
    return false;
  }
}

/** Reject a batch where two different events share one source link. */
export function validateEventBatch(events: TrackerEvent[]): {
  accepted: TrackerEvent[];
  rejected: TrackerEvent[];
} {
  const seenUrls = new Set<string>();
  const accepted: TrackerEvent[] = [];
  const rejected: TrackerEvent[] = [];
  for (const e of events) {
    if (!isEventSpecificUrl(e.sourceUrl) || seenUrls.has(e.sourceUrl)) {
      rejected.push(e);
    } else {
      seenUrls.add(e.sourceUrl);
      accepted.push(e);
    }
  }
  return { accepted, rejected };
}

/** Judge language by dominant script, so quoted kana cannot pass a
 *  Thai/Korean page off as Japanese. */
export function dominantScript(text: string): "ja" | "zh" | "ko" | "th" | "en" | "other" {
  const count = (re: RegExp) => (text.match(re) ?? []).length;
  const scores: Array<[ReturnType<typeof dominantScript>, number]> = [
    ["ja", count(/[\u3040-\u30ff]/g) * 2 + count(/[\u4e00-\u9fff]/g)],
    ["zh", count(/[\u4e00-\u9fff]/g)],
    ["ko", count(/[\uac00-\ud7af]/g)],
    ["th", count(/[\u0e00-\u0e7f]/g)],
    ["en", count(/[a-zA-Z]/g)],
  ];
  scores.sort((a, b) => b[1] - a[1]);
  return scores[0][1] === 0 ? "other" : scores[0][0];
}

/**
 * Merge a refresh into the stored list — never replace. A search missing
 * an event means "not found this time", not "cancelled": keep stored
 * events until they end, preserve stars/artwork/ticket details, and never
 * overwrite a known detail with an empty value.
 */
export function mergeEvents(
  stored: TrackerEvent[],
  fetched: TrackerEvent[],
  todayIso: string,
): TrackerEvent[] {
  const byKey = new Map(stored.map((e) => [e.dedupeKey, e]));
  for (const next of fetched) {
    const prev = byKey.get(next.dedupeKey);
    if (!prev) {
      byKey.set(next.dedupeKey, next);
      continue;
    }
    byKey.set(next.dedupeKey, {
      ...prev,
      ...next,
      saved: prev.saved || next.saved,
      imageUrl: next.imageUrl ?? prev.imageUrl,
      ticketNote: next.ticketNote ?? prev.ticketNote,
      venue: next.venue ?? prev.venue,
      city: next.city ?? prev.city,
      endDate: next.endDate ?? prev.endDate,
    });
  }
  return [...byKey.values()]
    .filter((e) => (e.endDate ?? e.startDate) >= todayIso)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
}

/** Regional search queries: region keywords in the region's language,
 *  with the subject's local/original names, not only its English name. */
export function regionalQueries(subject: Subject, place: PlaceConfig): string[] {
  const names = [subject.name, subject.originalName, subject.searchTerms]
    .filter(Boolean)
    .join(" ");
  return place.searchKeywords.map((kw) => `${names} ${kw}`);
}
