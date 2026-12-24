# Templates

Real, copyable template files for building an instance — not just prose.
Start here when deploying; the spec in `../docs/SPEC.md` remains the
authority when template and spec disagree (fix the template on `dev`).

## `react/` — reference React + TypeScript implementation

A framework-level reference implementation of the settled UI and data
rules. It is **not** an export of any live Space's code (Space code cannot
be exported); it is authored from the spec so another Muse/agent can
deploy immediately and so UI changes have a concrete file to land in.

| File | What it carries |
|---|---|
| `react/types.ts` | Subject/event/alert/config types and the action API contract |
| `react/config.example.ts` | Example instance configs (anime IPs, bands/artists) |
| `react/api.ts` | Action client interface + fetch adapter to wire to the Space's published actions |
| `react/lib/mergeEvents.ts` | Merge-never-replace refresh, dedupe identity, source-link validation, dominant-script language check, regional search queries |
| `react/components/EventCard.tsx` | Card used in rails and lists (wrap-not-truncate) |
| `react/components/EventRail.tsx` | Snap-scrolling Now on / Upcoming rail |
| `react/components/SubjectTabs.tsx` | Coloured wrapped pill tabs + place/Saved filters |
| `react/components/ExpandedEventCard.tsx` | Full-screen expanding detail, swipe/Back close |
| `react/components/AddSubjectCard.tsx` | Expandable Add/remove subject card |
| `react/components/AlertsSection.tsx` | New-event + ticket alerts, Dismiss all |
| `react/components/ImageViewer.tsx` | Full-screen viewer, zoom/pan, Save image |
| `react/components/UpdatesPill.tsx` | Dismissible "New updates" pill |
| `react/EventTracker.tsx` | Composition: filters, rails, tabs, cache, background-update handling |
| `react/event-tracker.css` | Layout, snap rails, tab tints, dark mode, mobile wrap |
| `react/index.ts` | Public exports |

## `server/` — reference server-side templates

The other half of the real instances: storage, the refresh pipeline and
the published action surface (all twelve actions, matching the live
Spaces — verified against both on 2026-12-24).

| File | What it carries |
|---|---|
| `server/schema.sql` | Subjects/events/alerts/refresh-status tables and invariants |
| `server/actions.ts` | The twelve published actions with their behaviour rules (silent baseline on add, starred events surviving subject removal, restyle preserving slugs/artwork) |
| `server/fetcher.ts` | Batch refresh pipeline: fetch-all-then-write-once, regional queries, source validation, merge, alert diffing |
| `server/artwork.ts` | Official artwork fetch on add + `backfillEventImages` pipeline |

The host runtime supplies web search/extraction, storage and background
tasks behind the injected interfaces; the templates fix the contract and
the order of operations.

## Known deltas vs the live Spaces

The templates are a reference implementation authored from the spec —
a live Space's code cannot be exported — so they are **not** identical
to the running instances:

- Exact spacing, colours, fonts and class names are approximate.
- Card expansion is FLIP from the tapped card's rect, but easing/feel
  must be tuned on a real phone (iPhone 13 is the reference device).
- Search/extraction quality depends on the host runtime's tools; the
  templates fix queries, validation and merge rules, not result quality.
- Schedules (daily refresh, morning alerts message) are set up per
  `../docs/DEPLOYMENT.md`, not by these files.

### Using it

1. Copy `templates/react/` into the new Space/app.
2. Pick or write an instance config (see `config.example.ts` and
   `../instances/`): subject terminology, event types, places, example
   starting subjects.
3. Implement the server side from `server/` (schema, actions, fetcher,
   artwork) and wire the UI through `react/api.ts` with the instance's
   action names (`animeActionNames` / `artistActionNames`). Server-side
   fetching/extraction must enforce the rules in
   `react/lib/mergeEvents.ts` — client checks alone are not enough.
4. Import `event-tracker.css`, render `<EventTracker config api />`.
5. Verify against `../docs/DEPLOYMENT.md` before declaring done.

### Keeping templates in sync

Templates are part of the framework: a UI/behaviour change lands in the
templates, the spec and every live instance together, on `dev` first
(see `../docs/WORKFLOW.md`). If a live Space needs a platform-specific
adaptation, keep the component structure and class names so diffs stay
reviewable across instances.
