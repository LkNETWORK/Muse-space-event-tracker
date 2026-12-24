# Copy-paste build prompt

Give this to the Space builder (or paste into your Muse chat) with the
instance values substituted. For an agent deploying from this repo, also
pass `docs/SPEC.md` and the instance config — the prompt alone is the
short form; the spec carries the invariants.

Replace the bracketed values:

- `[SPACE NAME]` — e.g. Anime Events, Band & Artist Events
- `[SUBJECT TYPE]` — e.g. anime IPs, bands/artists
- `[ADD LABEL]` — e.g. Add IP, Add Artist
- `[EVENT TYPES]` — from the instance config
- `[PLACES]` — e.g. Japan, Hong Kong and Shanghai
- `[STARTING SUBJECTS]` — the user's named subjects, or "none — start
  empty and let me add my own; do not seed sample subjects"

```text
Build me a [SPACE NAME] space that tracks upcoming events for specific
[SUBJECT TYPE] in [PLACES]. Starting subjects: [STARTING SUBJECTS].
Event types to track: [EVENT TYPES].

Layout and interaction:
- Card style, clean, with no small annotations, timestamps or footers.
  On mobile, text must wrap rather than truncate: long titles and venue
  lines wrap onto extra lines in the rails, lists, alerts and expanded
  detail (no single-line ellipsis), titles wrap with balanced lines, and
  long words break instead of overflowing.
- At the top, two snap-scrolling card rails: "Now on" for currently
  running events, ending soonest first, and "Upcoming" for events
  starting next, by start date — kept separate so long-running events
  never crowd out soon-starting ones. The next card peeks in, and the
  place/Saved filters apply to both rails.
- Below that, a tab per subject, styled as wrapped pill blocks matching
  the place-filter style, sized to each name. Each tab carries the
  subject's colour as its background — a soft tint when unselected, a
  deep solid version with a white label for the selected tab, in both
  light and dark mode (no colour dot). The selected tab shows the
  subject's official artwork banner and its event list.
- Place filters for [PLACES], plus Saved.
- Tapping any event card expands that card itself to full screen over
  the list with an expanding animation — it must not be a new page. The
  expanded card shows the event's own official visual if available
  (shown whole so portrait posters aren't cropped), defaulting to the
  subject's official artwork, plus prominent dates and location, ticket
  notes, a short summary, and a source link, with Save (star) and View
  details actions pinned at the bottom.
- Gesture control to close the expanded card: pull down or swipe right
  and the card follows my finger, then collapses back into its place
  (snapping back if I let go early). Back also closes it. Scroll
  position, tab and filters must stay exactly where I left them.
- Use official media for the graphics: each subject's official artwork,
  and each event's official visual when one exists. If only generic art
  exists for an event, keep the subject artwork rather than a wrong
  image.
- Full-screen image viewer: tapping a subject banner or an expanded
  card's event visual (or its expand icon) opens it with
  pinch/double-tap zoom, drag to pan while zoomed, pull down or tap X
  to close, tap once to hide controls, and a Save image button using
  the iOS share sheet so "Save Image" puts it in Photos, with an
  open-and-long-press fallback.
- [ADD LABEL] must also be an expandable card like the event cards,
  growing out of its button full-screen with the same swipe-to-close
  gesture. Fields: name, optional original-language name, optional
  extra search terms; the same screen lists tracked subjects with
  remove buttons. When I add a subject, restyle its name to its
  official form, looked up at add time with exact capitalisation and
  punctuation (e.g. "steins gate" -> Steins;Gate, "yoasobi" ->
  YOASOBI), fill in original- and local-language names, and recognise
  an already-tracked subject instead of creating a duplicate tab. If no
  official form can be confirmed, keep my name as typed — adding must
  never fail because of the lookup. Adding searches its events
  immediately, fetches official artwork in the background, includes it
  in the daily refresh, and baselines alerts silently. Removing a
  subject deletes its events and alerts; starred events are kept in
  case it is re-added.

Sources and data:
- Prefer X/Twitter first, then Japanese, Chinese and English sources,
  and the organiser/official page over aggregators. Search each subject
  with official-X-targeted queries in its home language. X posts may
  not be indexed by search, so those queries will mostly surface
  articles reporting official X announcements; if an actual X post
  appears, rank it first and link it directly.
- Search each covered region in its own language and script, using
  each subject's local title as well as its original and English
  names. For Shanghai use simplified-Chinese keywords (活动 联动咖啡
  主题咖啡 快闪店 展览 演唱会 见面会 粉丝见面会); for Hong Kong use
  traditional-Chinese keywords (活動 聯動咖啡 主題咖啡 快閃店 展覽
  演唱會 見面會 粉絲見面會). Reserve extraction space per region so
  Japanese results cannot crowd Chinese results out, and run ticket
  searches for starred Hong Kong/Shanghai events in the region's
  language.
- Classify each result's language by its dominant script, so a Thai or
  Korean article that merely quotes some kana cannot pass as Japanese.
  Drop other-language sources when enough preferred ones exist.
- Every card must link to that event's own specific source page.
  Reject section, category, tag, archive, search and index pages, and
  never let two cards share a link. If an event only has index/tag
  mentions, leave it out until a specific page appears. Put these
  checks in the fetcher/refresh path itself, not just the first batch.
- Distinct legs, sessions or dates of one tour/series are distinct
  cards with distinct identities.
- Refresh daily in the morning (~08:25 my timezone), and let me
  refresh manually. Refresh must be a batch that never interrupts
  browsing: fetch every tracked subject first and write everything in
  one batch so the list is never half-updated, and never reload the
  page under me. Artwork-only changes swap in silently when no card is
  open; larger background updates wait behind a dismissible "New
  updates" pill at the bottom (labelled with the count if it carries
  alerts) that I tap when ready. My own actions — starring,
  adding/removing a subject, tapping Refresh — apply immediately.
- Refresh merges, never replaces: update events it finds, add new
  ones, and keep events it misses until they end or are confirmed
  cancelled. A thin search must never delete a stored or starred
  event, its artwork or its ticket details, and must never overwrite a
  known detail with an empty value. Cache the last shown list
  on-device so the space paints instantly on open.
- Alerts, covering two kinds: newly discovered events for my tracked
  subjects (labelled "New event", with dates, place, summary and a New
  chip on the card), and ticket-info announcements/updates for starred
  events. Starring sets a ticket baseline and shows a "Ticket alerts
  on" chip; each refresh runs targeted ticket searches for starred
  events. Alerts appear in an Alerts section at the top with a Dismiss
  all button. Adding a subject sets a silent baseline so its existing
  events don't flood me, and known events that get reworded or
  re-sourced on a refresh must not re-alert (match identity fuzzily:
  source link, title overlap, original-title similarity). No new
  alerts means no message.

Performance:
- Optimise the animation for an iPhone 13. Expand/collapse must use a
  GPU-composited transform/opacity (FLIP) animation — never animate
  layout properties like top/left/width/height. Swipe-to-close writes
  styles directly to the DOM instead of re-rendering on every
  touchmove. Mount any blurred poster backdrop only after the
  animation settles, and preload/decode banner images on pointer-down.
  Respect reduced-motion settings by skipping the animation.

Publish actions mirroring the framework: getEvents, refreshEvents,
add/remove subject, restyle tracked subjects, toggleSaved, alert
read/dismiss/mark-notified, save subject/event artwork, backfill event
images — so a morning alerts check can read unnotified alerts and mark
them notified after reporting.
```
