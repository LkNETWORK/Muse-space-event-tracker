import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  EventTrackerApi,
  InstanceConfig,
  TrackerAlert,
  TrackerData,
  TrackerEvent,
} from "./types";
import { AddSubjectCard } from "./components/AddSubjectCard";
import { AlertsSection } from "./components/AlertsSection";
import { EventCard } from "./components/EventCard";
import { EventRail } from "./components/EventRail";
import { ExpandedEventCard } from "./components/ExpandedEventCard";
import { ImageViewer } from "./components/ImageViewer";
import { PlaceFilters, SubjectTabs } from "./components/SubjectTabs";
import { UpdatesPill } from "./components/UpdatesPill";

/**
 * Composition root. Paints instantly from the on-device cache, then loads.
 * Background refresh results never reload/interrupt browsing: artwork-only
 * changes swap in silently when no card is open, larger updates wait
 * behind the UpdatesPill. The user's own actions apply immediately.
 */
export function EventTracker({
  config,
  api,
}: {
  config: InstanceConfig;
  api: EventTrackerApi;
}) {
  const cacheKey = `et-cache:${config.spaceSlug}`;
  const [data, setData] = useState<TrackerData | null>(() => {
    try {
      const raw = localStorage.getItem(cacheKey);
      return raw ? (JSON.parse(raw) as TrackerData) : null;
    } catch {
      return null;
    }
  });
  const [pending, setPending] = useState<TrackerData | null>(null);
  const [place, setPlace] = useState("all");
  const [subjectSlug, setSubjectSlug] = useState<string | null>(null);
  const [open, setOpen] = useState<{ event: TrackerEvent; rect: DOMRect | null } | null>(null);
  const openEvent = open?.event ?? null;
  const openCard = (event: TrackerEvent, rect: DOMRect) => setOpen({ event, rect });
  const [adding, setAdding] = useState(false);
  const [viewerSrc, setViewerSrc] = useState<string | null>(null);
  const openRef = useRef(false);
  openRef.current = openEvent !== null || adding;

  const apply = useCallback(
    (next: TrackerData) => {
      setData(next);
      setPending(null);
      try {
        localStorage.setItem(cacheKey, JSON.stringify(next));
      } catch {
        /* cache is best-effort */
      }
    },
    [cacheKey],
  );

  const applyBackground = useCallback(
    (next: TrackerData) => {
      setData((current) => {
        if (!current) {
          try {
            localStorage.setItem(cacheKey, JSON.stringify(next));
          } catch { /* ignore */ }
          return next;
        }
        const artworkOnly =
          JSON.stringify({ ...current, events: current.events.map(stripImage), subjects: current.subjects.map(stripImage) }) ===
          JSON.stringify({ ...next, events: next.events.map(stripImage), subjects: next.subjects.map(stripImage) });
        if (artworkOnly && !openRef.current) return next;
        setPending(next);
        return current;
      });
    },
    [cacheKey],
  );

  useEffect(() => {
    let live = true;
    void api.getEvents().then((d) => live && applyBackground(d));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const subjects = useMemo(
    () => new Map((data?.subjects ?? []).map((s) => [s.slug, s])),
    [data],
  );
  const today = new Date().toISOString().slice(0, 10);

  const filtered = useMemo(() => {
    const events = data?.events ?? [];
    return events.filter((e) =>
      place === "all" ? true : place === "saved" ? e.saved : e.region === place,
    );
  }, [data, place]);

  const nowOn = filtered
    .filter((e) => e.startDate <= today && (e.endDate ?? e.startDate) >= today)
    .sort((a, b) => (a.endDate ?? a.startDate).localeCompare(b.endDate ?? b.startDate));
  const upcoming = filtered
    .filter((e) => e.startDate > today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  const newKeys = new Set(
    (data?.alerts ?? []).filter((a) => a.kind === "new-event").map((a) => a.dedupeKey),
  );
  const ticketKeys = new Set(
    (data?.alerts ?? []).filter((a) => a.kind !== "new-event").map((a) => a.dedupeKey),
  );

  const activeSubject =
    (subjectSlug && subjects.get(subjectSlug)) || data?.subjects[0] || null;
  const subjectEvents = filtered.filter((e) => e.subjectSlug === activeSubject?.slug);

  const openAlert = (a: TrackerAlert) => {
    const e = data?.events.find((x) => x.dedupeKey === a.dedupeKey);
    if (e) setOpen({ event: e, rect: null });
    void api.markAlertRead(a.id);
  };

  if (!data) return <div className="et-root" aria-busy="true" />;

  return (
    <div className="et-root">
      <header className="et-header">
        <h1>{config.spaceName}</h1>
        <div>
          <button
            type="button"
            onClick={() => void api.refreshEvents().then(apply)}
          >
            Refresh
          </button>
          <button type="button" onClick={() => setAdding(true)}>
            {config.terms.addLabel}
          </button>
        </div>
      </header>

      <AlertsSection
        alerts={data.alerts}
        onOpen={openAlert}
        onDismissAll={() => {
          void api.markAllAlertsRead();
          apply({ ...data, alerts: [] });
        }}
      />

      <PlaceFilters places={config.places} value={place} onChange={setPlace} />
      <EventRail title="Now on" events={nowOn} subjects={subjects} newKeys={newKeys} ticketKeys={ticketKeys} onOpen={openCard} />
      <EventRail title="Upcoming" events={upcoming} subjects={subjects} newKeys={newKeys} ticketKeys={ticketKeys} onOpen={openCard} />

      {data.subjects.length === 0 ? (
        <div className="et-empty">
          <p>No {config.terms.subject.toLowerCase()}s tracked yet.</p>
          <button type="button" className="et-primary" onClick={() => setAdding(true)}>
            {config.terms.addLabel}
          </button>
        </div>
      ) : (
        <>
          <SubjectTabs subjects={data.subjects} value={activeSubject?.slug ?? null} onChange={setSubjectSlug} />
          {activeSubject?.imageUrl ? (
            <button
              type="button"
              className="et-banner"
              onClick={() => setViewerSrc(activeSubject.imageUrl!)}
            >
              <img src={activeSubject.imageUrl} alt={activeSubject.name} />
            </button>
          ) : null}
          <div className="et-list">
            {subjectEvents.map((e) => (
              <EventCard
                key={e.dedupeKey}
                event={e}
                subject={subjects.get(e.subjectSlug)}
                isNew={newKeys.has(e.dedupeKey)}
                hasTicketUpdate={ticketKeys.has(e.dedupeKey)}
                onOpen={openCard}
              />
            ))}
            {subjectEvents.length === 0 ? <p className="et-empty">No events here yet.</p> : null}
          </div>
        </>
      )}

      {pending ? (
        <UpdatesPill
          alertCount={pending.alerts.filter((a) => !a.notified).length}
          onApply={() => apply(pending)}
          onDismiss={() => setPending(null)}
        />
      ) : null}

      {openEvent ? (
        <ExpandedEventCard
          event={openEvent}
          subject={subjects.get(openEvent.subjectSlug)}
          originRect={open?.rect}
          onClose={() => setOpen(null)}
          onToggleSaved={(e) => void api.toggleSaved(e.dedupeKey, !e.saved).then(apply)}
          onOpenImage={setViewerSrc}
        />
      ) : null}

      {adding ? (
        <AddSubjectCard
          addLabel={config.terms.addLabel}
          subjects={data.subjects}
          onAdd={async (input) => apply(await api.addSubject({ name: input.name, originalName: input.originalName ?? "", searchTerms: input.searchTerms ?? "" }))}
          onRemove={async (slug) => apply(await api.removeSubject(slug))}
          onClose={() => setAdding(false)}
        />
      ) : null}

      {viewerSrc ? <ImageViewer src={viewerSrc} onClose={() => setViewerSrc(null)} /> : null}
    </div>
  );
}

function stripImage<T extends { imageUrl?: string | null }>(x: T): T {
  return { ...x, imageUrl: null };
}
