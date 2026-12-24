import { useEffect, useRef } from "react";
import type { Subject, TrackerEvent } from "../types";
import { formatDates } from "./EventCard";

/**
 * The card itself expands full-screen over the list (never a new page, so
 * scroll/tab/filters survive). Close via Back, Escape, pull-down or
 * swipe-right with finger tracking and snap-back. Animation is
 * transform/opacity only (GPU-composited, iPhone 13 target); swipe writes
 * styles directly to the DOM, no re-render per touchmove.
 */
export function ExpandedEventCard({
  event,
  subject,
  onClose,
  onToggleSaved,
  onOpenImage,
}: {
  event: TrackerEvent;
  subject?: Subject;
  onClose: () => void;
  onToggleSaved: (e: TrackerEvent) => void;
  onOpenImage: (src: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const image = event.imageUrl ?? subject?.imageUrl;

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    history.pushState({ etExpanded: true }, "");
    const onPop = () => onClose();
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
    };
  }, [onClose]);

  const drag = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (ev: React.PointerEvent) => {
    drag.current = { x: ev.clientX, y: ev.clientY };
  };
  const onPointerMove = (ev: React.PointerEvent) => {
    if (!drag.current || !ref.current) return;
    const dx = Math.max(0, ev.clientX - drag.current.x);
    const dy = Math.max(0, ev.clientY - drag.current.y);
    if (dx + dy > 8) {
      ref.current.style.transform = `translate(${dx}px, ${dy}px)`;
      ref.current.style.opacity = String(1 - Math.min(0.4, (dx + dy) / 600));
    }
  };
  const onPointerUp = (ev: React.PointerEvent) => {
    if (!drag.current || !ref.current) return;
    const dx = ev.clientX - drag.current.x;
    const dy = ev.clientY - drag.current.y;
    drag.current = null;
    if (dx > 90 || dy > 110) onClose();
    else {
      ref.current.style.transform = "";
      ref.current.style.opacity = "";
    }
  };

  return (
    <div
      ref={ref}
      className="et-expanded"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      <button type="button" className="et-back" onClick={onClose}>
        ← Back
      </button>
      {image ? (
        <button type="button" className="et-expanded-imgwrap" onClick={() => onOpenImage(image)}>
          <img className="et-expanded-img" src={image} alt="" />
        </button>
      ) : null}
      <h2 className="et-expanded-title">{event.title}</h2>
      {event.titleOriginal ? <p className="et-expanded-original">{event.titleOriginal}</p> : null}
      <dl className="et-detail">
        <dt>Dates</dt>
        <dd>{formatDates(event)}</dd>
        <dt>Location</dt>
        <dd>{[event.venue, event.city].filter(Boolean).join(" · ") || "—"}</dd>
        {event.ticketNote ? (
          <>
            <dt>Tickets</dt>
            <dd>{event.ticketNote}</dd>
          </>
        ) : null}
      </dl>
      <p className="et-summary">{event.summary}</p>
      <div className="et-expanded-actions">
        <button type="button" onClick={() => onToggleSaved(event)}>
          {event.saved ? "★ Saved · Ticket alerts on" : "☆ Save"}
        </button>
        <a href={event.sourceUrl} target="_blank" rel="noreferrer">
          View details · {event.sourceName}
        </a>
      </div>
    </div>
  );
}
