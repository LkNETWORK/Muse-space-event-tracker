# Muse Space Event Tracker

A reusable framework for a [Muse](https://muse.ai) Space that tracks
upcoming events for subjects you choose — anime IPs, bands/artists, or any
similar subject type — in the places you choose, refreshing itself daily.

Muse Spaces are built by your agent from a description, so this repo is the
description, refined through real use on a real phone: the specification,
the copy-paste build prompt, real React/TypeScript template files,
per-instance configuration, and the workflow
that keeps every instance's UI in sync. There is no code to install, and no
artwork or personal data in this repo.

**Agents: start with [`AGENTS.md`](AGENTS.md).** It has the read order,
deploy summary and hard rules.

## Live instances

| Instance | Tracks | Places |
|---|---|---|
| [Anime Events](instances/anime-events.md) | Anime IPs (franchises) | Japan, Hong Kong, Shanghai |
| [Band & Artist Events](instances/band-artist-events.md) | Bands / artists | Japan, Hong Kong, Shanghai |

Both instances share one UI and one framework version. A UI change to one
is applied to the other in the same turn.

## What you get

- **Now on / Upcoming** — two snap-scrolling card rails at the top:
  currently running events (ending soonest first) kept separate from events
  starting next, so long-running events never crowd out ones about to
  start. The next card peeks in; place/Saved filters apply to both rails.
- **Per-subject tabs** — wrapped pill blocks matching the filter style,
  each tab carrying the subject's colour as its background (soft tint
  unselected, deep solid with a white label selected, light and dark),
  with official artwork and that subject's event list.
- **Expandable cards, not pages** — tapping a card animates that card
  itself expanding full-screen over the list, with the event's own
  official visual (subject artwork as fallback), prominent dates and
  location, ticket notes, summary and source link. Back, pull-down or
  swipe-right collapses it back into place; scroll, tab and filters are
  preserved.
- **Add your own subjects** — an expandable Add card (same animation and
  gesture). Names are restyled to their official form on add
  ("steins gate" → Steins;Gate), duplicates are recognised, original- and
  local-language names are looked up for regional search, events are
  searched immediately and official artwork is fetched in the background.
- **Alerts** — newly discovered events, plus ticket-info updates for
  starred events, in an Alerts section with Dismiss all and a morning
  message when there is something to report. Adding a subject baselines
  silently; reworded known events don't re-alert. No alerts, no message.
- **Non-interrupting, loss-proof refresh** — a refresh fetches every
  subject first and writes in one batch; results *merge* into the stored
  list, so an event one search misses (starred or not) is never deleted.
  The last shown list is cached on-device for instant opening, background
  updates never reload the page, and larger updates wait behind a
  dismissible "New updates" pill.
- **Regional search in the region's language** — Hong Kong and Shanghai
  are searched with Chinese keywords and each subject's Chinese title
  (traditional / simplified respectively), with extraction space reserved
  so Japanese results cannot crowd them out.
- **Sensible sources** — X/Twitter first, then Japanese, Chinese and
  English, judged by dominant script. Every card links to its own
  event-specific page, never a section/index page, never a duplicate.
- **Full-screen images** — pinch/double-tap zoom, drag to pan, pull down
  to close, Save image to Photos.
- **Clean and fast** — no small annotations or footers, mobile text wraps
  instead of truncating, GPU-composited animation that stays smooth on an
  iPhone 13.

## Use it

1. Read [`AGENTS.md`](AGENTS.md) (or hand this repo to your Muse).
2. Copy an instance config in [`instances/`](instances/) and adjust the
   subject type, places and starting subjects.
3. Build from [`templates/react/`](templates/README.md) with
   [`PROMPT.md`](PROMPT.md) plus [`docs/SPEC.md`](docs/SPEC.md),
   following [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).
4. Add or remove subjects any time from inside the Space.

## Workflow

`main` is always a release candidate. New features live on `dev` until
mature/stable, then merge to `main` as a single squashed commit. See
[`docs/WORKFLOW.md`](docs/WORKFLOW.md).

## Notes

- Official artwork and event visuals are fetched at build/refresh time
  from official sources; none are included here.
- Event data is only as good as the sources found; always check the linked
  source before buying tickets.

## Licence

MIT — see [`LICENSE`](LICENSE). The framework text is yours to reuse and
adapt; franchise, band and artist names and artwork belong to their
respective owners.
