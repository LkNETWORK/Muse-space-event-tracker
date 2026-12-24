# AGENTS.md — Muse Space Event Tracker

Instructions for Muse (or any other agent) deploying or changing an event
tracker Space from this repo. Read this file first, then the files it points
to. This repo is the **source of truth** for the framework and for every
instance built from it.

## What this is

A reusable framework for a Muse Space that tracks upcoming events for a set
of subjects the user chooses (anime IPs, bands/artists, or any similar
subject type) in chosen places, refreshing daily. Muse Spaces are built by
an agent from a description, so this repo *is* the deployable artefact: a
specification, a copy-paste build prompt, per-instance configuration, and
the workflow rules. There is no application code to install and no artwork
or personal data in this repo.

Live instances built from this framework:

| Instance | Space slug | Config |
|---|---|---|
| Anime Events | `anime-events` | [`instances/anime-events.md`](instances/anime-events.md) |
| Band & Artist Events | `band-artist-events` | [`instances/band-artist-events.md`](instances/band-artist-events.md) |

## Read order

1. This file.
2. [`docs/WORKFLOW.md`](docs/WORKFLOW.md) — branch, release and sync rules.
   **Do not skip this before changing anything.**
3. [`docs/SPEC.md`](docs/SPEC.md) — the framework specification. Invariants
   marked **must** are not optional.
4. The instance config for the Space you are deploying or changing.
5. [`PROMPT.md`](PROMPT.md) — the build prompt to give the Space builder.
6. [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — step-by-step deploy,
   schedules, alerts and verification.
7. [`templates/`](templates/README.md) — real React + TypeScript template
   files (components, types, merge/validation logic, CSS) plus
   server-side templates (`templates/server/`: schema, actions, fetcher,
   artwork) to copy and adapt. Start from these, not from a blank page.
   Note the known deltas vs the live Spaces listed there.

## Deploying a new instance (summary)

Full procedure in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md). In short:

1. Copy an existing file in `instances/` to a new instance config. Set the
   subject type and terminology (e.g. IP / Add IP, artist / Add Artist),
   event types, places, refresh time, and the starting subjects (or
   explicitly none — never invent seed subjects the user did not name).
2. Build a full-stack web Space with public web read, a daily morning
   refresh trigger, and the build prompt from `PROMPT.md` with the instance
   values substituted, starting from the React/TypeScript templates in
   `templates/react/` and the server templates in `templates/server/`. Pass the full spec constraints to the builder; a
   one-line prompt will not reproduce the settled UI.
3. Verify against the checklist in `docs/DEPLOYMENT.md` before declaring
   done — especially: every card links to its own event-specific page (no
   section/index pages, no duplicate links), mobile text wraps instead of
   truncating, a refresh that misses a stored/starred event does not delete
   it, and each place filter is checked, not just the total count.
4. Set up the morning alerts check (see `docs/DEPLOYMENT.md`): after the
   daily refresh, report unnotified alerts from the Space(s) in one
   message; no alerts means no message. Mark reported alerts notified.
5. Record the instance in the table above and in `CHANGELOG.md`, on the
   `dev` branch (see workflow).

## Changing an existing instance

- **UI sync rule:** all instances share one UI. Any UI, layout or
  interaction change made to one instance **must** be applied to every
  other instance in the same turn, adapted only for subject terminology and
  content, and verified on each. Tracked subjects, events and stars stay
  separate per instance.
- **Repo first:** never change a Space's UI or behaviour without the
  corresponding change in this repo. The repo describes what the Spaces
  should be; if a Space and `main` disagree, `main` wins and the Space is
  brought back in line (or the change goes through `dev` properly).
- **Branches:** new features and fixes are developed on `dev` and stay
  there until mature/stable. `main` is always a release candidate. Each
  merge to `main` is a **single squashed commit**. Details and the
  maturity checklist: [`docs/WORKFLOW.md`](docs/WORKFLOW.md).
- Content-only changes (adding/removing a tracked subject, starring an
  event) happen in the Space, not in this repo — except that an instance
  config carries only an example starting-subject list; personal tracked
  lists live in the Space, not in this repo.

## Hard rules

- No personal data in this repo: no starred/saved events, no account
  details, no artwork or event images, no credentials or tokens. Official
  artwork is fetched at build/refresh time from official sources.
- Every event card links to that event's own specific page. Reject
  section, category, tag, archive, search and index pages, and reject a
  result set where two cards share one link. Drop or hold a card with no
  specific page yet; a later refresh can restore it.
- Refresh merges, never replaces. One search pass missing an event means
  "not found this time", not "cancelled". Stored and starred events survive
  refreshes until they end or are confirmed cancelled.
- Background refresh never reloads or interrupts browsing. Larger updates
  wait behind a dismissible "New updates" pill; the user's own actions
  apply immediately.
- Search each covered region in its own language and script, with each
  subject's local title, and reserve extraction space per region so a
  large home-region result pile cannot crowd out a smaller region.
- Mobile card text wraps; it never truncates with a single-line ellipsis.
- Do not seed sample subjects or events. An instance with no named
  subjects starts empty with an obvious Add action.
- Report plainly what was verified, what was dropped or re-sourced by
  validation, and what still needs the user's phone to confirm (gesture
  feel, save-to-Photos, the updates pill on a real background refresh).

## Schedules (reference instances)

- Daily refresh: ~08:25 in the user's current timezone, per instance.
- Morning alerts check: ~09:01, one combined message covering all
  instances, only when there are unnotified alerts.

Adjust per instance config; keep refresh before the alerts check.
