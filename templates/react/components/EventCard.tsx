import type { Subject, TrackerEvent } from "../types";

export function formatDates(e: TrackerEvent): string {
  if (e.dateLabel) return e.dateLabel;
  return e.endDate && e.endDate !== e.startDate
    ? `${e.startDate} – ${e.endDate}`
    : e.startDate;
}

export function EventCard({
  event,
  subject,
  isNew,
  hasTicketUpdate,
  onOpen,
}: {
  event: TrackerEvent;
  subject?: Subject;
  isNew?: boolean;
  hasTicketUpdate?: boolean;
  onOpen: (e: TrackerEvent, originRect: DOMRect) => void;
}) {
  const image = event.imageUrl ?? subject?.imageUrl;
  return (
    <button
      type="button"
      className="et-card"
      onClick={(ev) => onOpen(event, ev.currentTarget.getBoundingClientRect())}
      // Preload/decode on pointer-down so decoding does not compete
      // with the expand animation.
      onPointerDown={() => {
        if (image) new Image().src = image;
      }}
    >
      {image ? <img className="et-card-img" src={image} alt="" loading="lazy" /> : null}
      <span className="et-card-body">
        <span className="et-card-title">{event.title}</span>
        <span className="et-card-meta">{formatDates(event)}</span>
        <span className="et-card-meta">
          {[event.venue, event.city].filter(Boolean).join(" · ")}
        </span>
        <span className="et-card-chips">
          {event.saved ? <span className="et-chip">★ Ticket alerts on</span> : null}
          {isNew ? <span className="et-chip et-chip-new">New</span> : null}
          {hasTicketUpdate ? <span className="et-chip">Ticket update</span> : null}
        </span>
      </span>
    </button>
  );
}
