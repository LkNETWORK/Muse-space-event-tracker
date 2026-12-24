# Changelog

Framework changes, newest first. Entries are added under `Unreleased` on
the `dev` branch and versioned when squash-merged to `main`
(see `docs/WORKFLOW.md`).

## Unreleased

## 1.0.0 — 2026-12-24

Initial framework release, generalised from the Anime Events Space and its
Band & Artist Events clone. This repo becomes the source of truth for both
instances.

- Framework spec (`docs/SPEC.md`): Now on/Upcoming snap rails, place/Saved
  filters, coloured subject tabs, card-expands-full-screen detail with
  gesture close, Add-subject expandable card with official-name restyling,
  Alerts (new events + starred ticket-info), full-screen image viewer with
  save-to-Photos, mobile wrap-not-truncate, iPhone 13 performance rules.
- Refresh semantics: batch fetch, merge-never-replace into the stored list
  (a missed search never deletes a stored/starred event), on-device cache
  for instant open, non-interrupting background updates behind a
  "New updates" pill.
- Source rules: X → Japanese → Chinese → English by dominant script;
  every card links to its own event-specific page, no section/index
  pages, no duplicate links, enforced in the fetcher.
- Regional search in the region's language: simplified-Chinese keywords
  and Chinese titles for Shanghai, traditional-Chinese for Hong Kong,
  reserved extraction space, regional-language ticket searches.
- Instance configs for Anime Events (example IP list) and Band & Artist
  Events (starts empty/add-your-own), sharing one UI. Personal tracked
  lists live in the Spaces, not in this repo.
- Agent deployment docs: `AGENTS.md`, `PROMPT.md`, `docs/DEPLOYMENT.md`.
- Real template files in `templates/react/`: React + TypeScript
  components (rails, cards, tabs, expanded detail, Add subject, alerts,
  image viewer, updates pill), types, example configs, action API,
  merge/source-validation/regional-search logic, and CSS. Reference
  implementation authored from the spec (Space code cannot be exported);
  typechecks under `tsc --strict`.
- Workflow: `dev` for new features until mature/stable, `main` always a
  release candidate, each merge to `main` a single squashed commit.
