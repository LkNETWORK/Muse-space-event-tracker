import type { TrackerAlert } from "../types";

/** New-event + starred ticket-info alerts, with Dismiss all. */
export function AlertsSection({
  alerts,
  onOpen,
  onDismissAll,
}: {
  alerts: TrackerAlert[];
  onOpen: (a: TrackerAlert) => void;
  onDismissAll: () => void;
}) {
  if (alerts.length === 0) return null;
  return (
    <section className="et-alerts">
      <div className="et-alerts-head">
        <h2>Alerts</h2>
        <button type="button" onClick={onDismissAll}>
          Dismiss all
        </button>
      </div>
      {alerts.map((a) => (
        <button key={a.id} type="button" className="et-alert" onClick={() => onOpen(a)}>
          <span className="et-chip">
            {a.kind === "new-event" ? "New event" : "Ticket update"}
          </span>
          <span className="et-alert-title">{a.eventTitle}</span>
          <span className="et-alert-message">{a.message}</span>
        </button>
      ))}
    </section>
  );
}
