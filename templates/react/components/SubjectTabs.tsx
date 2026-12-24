import type { CSSProperties } from "react";
import type { PlaceConfig, Subject } from "../types";

/** Place/Saved filters and coloured subject tabs share the wrapped
 *  pill-block style. Tab colour: soft tint unselected, deep solid with a
 *  white label selected (see event-tracker.css, --et-tab-color). */
export function PlaceFilters({
  places,
  value,
  onChange,
}: {
  places: PlaceConfig[];
  value: string; // place slug | "all" | "saved"
  onChange: (v: string) => void;
}) {
  const options = [
    { slug: "all", label: "All places" },
    ...places.map((p) => ({ slug: p.slug, label: p.label })),
    { slug: "saved", label: "Saved" },
  ];
  return (
    <div className="et-pills" role="tablist" aria-label="Place filter">
      {options.map((o) => (
        <button
          key={o.slug}
          type="button"
          role="tab"
          aria-selected={value === o.slug}
          className={value === o.slug ? "et-pill et-pill-selected" : "et-pill"}
          onClick={() => onChange(o.slug)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SubjectTabs({
  subjects,
  value,
  onChange,
}: {
  subjects: Subject[];
  value: string | null;
  onChange: (slug: string) => void;
}) {
  return (
    <div className="et-pills" role="tablist" aria-label="Subjects">
      {subjects.map((s) => (
        <button
          key={s.slug}
          type="button"
          role="tab"
          aria-selected={value === s.slug}
          className={value === s.slug ? "et-pill et-tab et-tab-selected" : "et-pill et-tab"}
          style={{ "--et-tab-color": s.color } as CSSProperties}
          onClick={() => onChange(s.slug)}
        >
          {s.name}
        </button>
      ))}
    </div>
  );
}
