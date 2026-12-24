import { useRef, useState } from "react";
import type { Subject } from "../types";

/**
 * Expandable Add/remove card — same full-screen expansion and
 * pull-down/swipe-right close as event cards in the live Spaces.
 * Adding restyles the name to its official form server-side, recognises
 * duplicates, searches immediately and baselines alerts silently.
 */
export function AddSubjectCard({
  addLabel,
  subjects,
  onAdd,
  onRemove,
  onClose,
}: {
  addLabel: string;
  subjects: Subject[];
  onAdd: (input: { name: string; originalName?: string; searchTerms?: string }) => Promise<void>;
  onRemove: (slug: string) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [originalName, setOriginalName] = useState("");
  const [searchTerms, setSearchTerms] = useState("");
  const [busy, setBusy] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);

  const submit = async () => {
    if (!name.trim() || busy) return;
    setBusy(true);
    try {
      await onAdd({
        name: name.trim(),
        originalName: originalName.trim() || undefined,
        searchTerms: searchTerms.trim() || undefined,
      });
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      ref={sheetRef}
      className="et-expanded"
      role="dialog"
      aria-modal="true"
      aria-label={addLabel}
      onPointerDown={(e) => {
        // Only drag-close from the sheet chrome, not while typing/selecting.
        if ((e.target as HTMLElement).closest("input,button")) return;
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!drag.current || !sheetRef.current) return;
        const dx = Math.max(0, e.clientX - drag.current.x);
        const dy = Math.max(0, e.clientY - drag.current.y);
        if (dx + dy > 8) sheetRef.current.style.transform = `translate(${dx}px, ${dy}px)`;
      }}
      onPointerUp={(e) => {
        if (!drag.current || !sheetRef.current) return;
        const dx = e.clientX - drag.current.x;
        const dy = e.clientY - drag.current.y;
        drag.current = null;
        if (dx > 90 || dy > 110) onClose();
        else sheetRef.current.style.transform = "";
      }}
    >
      <button type="button" className="et-back" onClick={onClose}>
        ← Back
      </button>
      <h2 className="et-expanded-title">{addLabel}</h2>
      <label className="et-field">
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
      </label>
      <label className="et-field">
        Original-language name (optional)
        <input value={originalName} onChange={(e) => setOriginalName(e.target.value)} />
      </label>
      <label className="et-field">
        Extra search terms (optional)
        <input value={searchTerms} onChange={(e) => setSearchTerms(e.target.value)} />
      </label>
      <button type="button" className="et-primary" disabled={busy || !name.trim()} onClick={submit}>
        {busy ? "Searching…" : addLabel}
      </button>
      <h3>Tracked</h3>
      <ul className="et-tracked">
        {subjects.map((s) => (
          <li key={s.slug}>
            <span>{s.name}</span>
            <button type="button" onClick={() => void onRemove(s.slug)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
