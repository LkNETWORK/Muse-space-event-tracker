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

### Using it

1. Copy `templates/react/` into the new Space/app.
2. Pick or write an instance config (see `config.example.ts` and
   `../instances/`): subject terminology, event types, places, example
   starting subjects.
3. Implement `EventTrackerApi` (`react/api.ts`) against the Space's
   published actions (`getEvents`, `refreshEvents`, add/remove subject,
   `toggleSaved`, alert read/dismiss/mark-notified, artwork save/backfill).
   Server-side fetching/extraction must enforce the rules in
   `react/lib/mergeEvents.ts` — client checks alone are not enough.
4. Import `event-tracker.css`, render `<EventTracker config api />`.
5. Verify against `../docs/DEPLOYMENT.md` before declaring done.

### Keeping templates in sync

Templates are part of the framework: a UI/behaviour change lands in the
templates, the spec and every live instance together, on `dev` first
(see `../docs/WORKFLOW.md`). If a live Space needs a platform-specific
adaptation, keep the component structure and class names so diffs stay
reviewable across instances.
