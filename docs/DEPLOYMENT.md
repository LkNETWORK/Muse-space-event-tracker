# Deployment — for Muse and other agents

How to deploy a new instance, or redeploy an existing one, from this repo
without re-deriving the settled design. Read `AGENTS.md` and
`docs/WORKFLOW.md` first.

## 1. Prepare the instance config

Copy the closest file in `instances/` and set:

- Space name and slug, subject type and user-facing terminology
  (subject / Add label / tab label).
- Event types to track.
- Places (regions) and their search languages/scripts and keywords.
- Source preference order if it differs from X → Japanese → Chinese →
  English.
- Starting subjects: exactly the ones the user named, with official name
  styling, original/local names and tab colours when known. If the user
  named none, the instance starts empty — **never invent seed subjects**.
- Schedules: daily refresh time and morning alerts-check time in the
  user's current timezone (reference: refresh ~08:25, alerts ~09:01).

Commit the config on `dev` (see workflow). No personal data, stars,
artwork or credentials in the config.

## 2. Build the Space

- Create a **full-stack** web Space (it needs stored state, refresh and
  published actions) with **public web read** enabled and a **daily
  morning refresh trigger** at the configured time.
- Start from the real template files in `templates/react/` (components,
  types, merge/validation logic, CSS — see `templates/README.md`). Give
  the builder the prompt from `PROMPT.md` with instance values
  substituted, plus the full constraints from `docs/SPEC.md`. A short
  prompt alone will not reproduce the settled UI; the spec invariants
  (merge-on-refresh, source validation, regional-language search, mobile
  wrap, non-interrupting refresh, alerts baselining) must reach the
  builder explicitly.
- The Space must publish the framework actions (`getEvents`,
  `refreshEvents`, add/remove subject, `toggleSaved`, alert
  read/dismiss/mark-notified, artwork save/backfill) so the alerts check
  and future maintenance can drive it without opening the UI.

## 3. Verify before declaring done

Check the built Space as the user will see it, and report results plainly:

- [ ] Empty state (new instance): Add action is obvious; no sample data.
- [ ] Add a real subject: name restyled to official form, duplicates
      recognised, events searched immediately, artwork fetched, no
      baseline alert flood. Remove the test subject afterwards unless the
      user asked to keep it, and confirm stored data is clean.
- [ ] Every card links to its own event-specific page; no section/index
      links; no two cards share a link. Report how many cards validation
      dropped or re-sourced.
- [ ] Each place filter checked individually (a healthy total can hide an
      empty region); regional results actually come from regional-language
      sources.
- [ ] Mobile width: longest title/venue/date lines wrap in rails, lists,
      alerts and detail; no ellipsis truncation, no page overflow.
- [ ] Card expand/collapse, Back, pull-down/swipe-right close, filters
      and scroll preserved; Add card uses the same animation/gesture.
- [ ] Refresh merge: star an event, run a refresh that misses it (or
      simulate one), confirm the event, star, artwork and ticket details
      survive; no orphaned stars.
- [ ] Background refresh does not reload/interrupt: scrolled down, tab
      selected, card open. Larger updates wait behind the "New updates"
      pill; dismissing it loses nothing and the next refresh still
      arrives.
- [ ] Alerts: new-event and starred ticket-update paths fire once;
      reworded known events don't re-alert; Dismiss all works.
- [ ] Light and dark mode; tab colours (tint unselected, deep solid
      selected); reduced-motion respected.

State plainly what still needs the user's phone: swipe-to-close feel and
animation smoothness on their device, save-to-Photos from the image
viewer, and the updates pill on a real scheduled background refresh.
A sandbox/probe pass is not proof those work on-device.

## 4. Schedules and alerts

- Daily refresh per instance at the configured morning time (~08:25 user
  timezone for the reference instances), installed as the Space's refresh
  trigger at build time.
- One morning alerts check (~09:01) covering **all** instances: read each
  Space's `getEvents`, take alerts with `notified == false`, and if any
  exist send **one** combined message grouped by Space (new events with
  dates/place/summary; ticket announcements/updates with details; each
  with its source link; note they are also under Alerts in the Space).
  Then mark exactly those alerts notified per Space. If none, send
  nothing. Never resend because marking failed; reconcile instead.

## 5. Record and release

- Add the instance to the tables in `README.md` and `AGENTS.md`, and an
  entry under `Unreleased` in `CHANGELOG.md` — all on `dev`.
- Apply the same framework version to every other live instance (UI sync
  rule) and verify each.
- When the maturity checklist in `docs/WORKFLOW.md` passes, open a
  `dev` → `main` PR and squash-merge it as a single commit, then reset
  `dev` to the new `main`.

## Redeploying / rebuilding an existing instance

The instance config plus `docs/SPEC.md` and `PROMPT.md` are sufficient to
rebuild. Content (tracked subjects beyond the starting list, events,
stars) lives in the Space and is not in this repo; before a rebuild,
read the live Space's `getEvents` so the user's current subjects and
starred events can be restored, and confirm with the user before
discarding any of it.
