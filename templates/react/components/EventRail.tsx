import type { Subject, TrackerEvent } from "../types";
import { EventCard } from "./EventCard";

/** Snap-scrolling rail; the next card peeks in. Used for Now on / Upcoming. */
export function EventRail({
  title,
  events,
  subjects,
  newKeys,
  ticketKeys,
  onOpen,
}: {
  title: string;
  events: TrackerEvent[];
  subjects: Map<string, Subject>;
  newKeys: Set<string>;
  ticketKeys: Set<string>;
  onOpen: (e: TrackerEvent, originRect: DOMRect) => void;
}) {
  if (events.length === 0) return null;
  return (
    <section className="et-rail-section">
      <h2 className="et-rail-title">{title}</h2>
      <div className="et-rail">
        {events.map((e) => (
          <EventCard
            key={e.dedupeKey}
            event={e}
            subject={subjects.get(e.subjectSlug)}
            isNew={newKeys.has(e.dedupeKey)}
            hasTicketUpdate={ticketKeys.has(e.dedupeKey)}
            onOpen={onOpen}
          />
        ))}
      </div>
    </section>
  );
}
