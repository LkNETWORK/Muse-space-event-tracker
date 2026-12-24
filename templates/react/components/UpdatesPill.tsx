/**
 * Larger background updates wait behind this dismissible pill instead of
 * reloading under the user. Labelled with the count when it carries alerts.
 */
export function UpdatesPill({
  alertCount,
  onApply,
  onDismiss,
}: {
  alertCount: number;
  onApply: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="et-updates-pill" role="status">
      <button type="button" onClick={onApply}>
        New updates{alertCount > 0 ? ` · ${alertCount} alert${alertCount === 1 ? "" : "s"}` : ""}
      </button>
      <button type="button" aria-label="Dismiss updates" onClick={onDismiss}>
        ✕
      </button>
    </div>
  );
}
