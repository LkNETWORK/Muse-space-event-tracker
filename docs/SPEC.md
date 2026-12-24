# Framework specification

The behaviour every instance must implement, whatever its subject type.
Subject-specific values (terminology, event types, places, schedules,
starting subjects) live in the instance config under `instances/`.
Invariants marked **must** are not optional; they were each learned from a
real failure.

Terminology: a **subject** is one tracked thing (an anime IP, a band, an
artist). Instance configs map this to user-facing words (IP / Add IP,
artist / Add Artist).

## Page structure

1. **Now on / Upcoming** — two snap-scrolling card rails across all tracked
   subjects, kept separate: Now on shows currently running events, ending
   soonest first; Upcoming shows events starting next, by start date.
   **Must not** merge them into one start-date-sorted list, or
   long-running events crowd out soon-starting ones. Cards snap as they
   swipe with the next one peeking in; place/Saved filters apply to both
   rails.
2. **Place filters** — wrapped pill blocks (e.g. All places, Japan, Hong
   Kong, Shanghai) plus Saved.
3. **Subject tabs** — wrapped pill blocks in the same style as the place
   filters, sized to each name, wrapping as needed. Each tab carries the
   subject's colour as its background: soft tint when unselected, deep
   solid with a white label when selected, in light and dark mode — no
   colour dot. Below: the selected subject's official artwork banner and
   its event list.
4. Clean layout: no scope lines, updated timestamps, tap hints, tab
   counts, footers or source lines — no small annotations.
5. Mobile text **must wrap, not truncate**: long titles and venue lines
   wrap onto extra lines in the rails, per-subject lists, alerts and the
   expanded detail instead of single-line ellipsis; titles wrap with
   balanced lines; long words break rather than overflowing. Audit the
   longest lines at mobile width after every build, refresh change and
   alert batch — a wrap fix in one surface does not prove the others wrap.

## Event cards

- Fields: title, original-language title when known, kind (instance event
  types), start/end dates (plus a date label for irregular schedules),
  venue, city, region, short summary, ticket notes when announced
  (lottery/presale/general-sale dates and prices when known), source name
  and source link, official event visual when available, starred state.
- Distinct legs, sessions or dates of one tour/series are distinct cards
  with distinct identities. A merge key that collapses them deletes real
  events.

## Expanded card

- Tapping a card expands **that card itself** to full screen over the
  list. **Must not** navigate to a new page; the list stays mounted so
  scroll position, tab and filters are preserved.
- Contents: event visual (below), prominent **Dates** and **Location**,
  ticket notes, summary, source link, pinned Save (star) / View details
  actions. Starring shows a "Ticket alerts on" chip.
- Close via Back, Escape, or gesture: pull down or swipe right with finger
  tracking, resistance, a threshold/flick to dismiss, and snap-back if
  released early. It collapses back into the card's exact position.
- Reduced-motion settings skip the animation and open the detail directly.

## Add / remove subject

- The Add action opens an **expandable card** with the same animation and
  swipe-to-close as event cards — not a separate screen.
- Fields: subject name, optional original-language name, optional extra
  search terms. The same screen lists tracked subjects with remove
  buttons.
- On add, the name is restyled to its official form, looked up at add time
  with exact capitalisation and punctuation (e.g. "steins gate" →
  Steins;Gate, "yoasobi" → YOASOBI), with original-language and
  local-language (e.g. Chinese) names filled in for regional search. An
  already-tracked subject is recognised rather than duplicated. If no
  official form can be confirmed, the typed name is kept — adding **must
  never** fail because of the lookup.
- Adding a subject immediately searches its events, fetches its official
  artwork in the background, includes it in the daily refresh, and sets a
  silent alert baseline so its existing events do not flood Alerts.
- Removing a subject deletes its events and alerts; starred events are
  kept in case it is re-added.
- An instance with no subjects starts empty with Add as the obvious first
  action. **Must not** seed sample subjects or events.

## Graphics

- Subject tabs/details use the subject's **official artwork** (key visual,
  official artist photo/artwork).
- Expanded cards use the **event's own official visual** when available,
  shown whole over a blurred backdrop so portrait posters aren't cropped;
  otherwise the subject artwork. If only generic art exists, keep the
  subject artwork rather than showing a wrong image.
- Visuals are fetched in the background for current events, newly found
  events after each refresh, and newly added subjects. A failed fetch must
  not lock an event out of retries for long.
- Tapping a subject banner or an expanded card's event visual (or its
  expand icon) opens a **full-screen image viewer**: pinch or double-tap
  to zoom, drag to pan while zoomed, pull down or tap X to close, tap once
  to hide controls. **Save image** uses the iOS share sheet so "Save
  Image" lands in Photos, with an open-and-long-press fallback.
- No artwork is stored in this repo; it is fetched from official sources.

## Sources and fetching

- Preference order: **X/Twitter, then Japanese, Chinese, English**
  (instance configs may adjust for their subject type). Prefer the
  organiser/official subject page over aggregators when both carry the
  same facts.
- Per subject, run official-X-targeted queries in the subject's home
  language plus regional queries (below). X posts may not be indexed by
  search; official-X queries then surface articles reporting official X
  announcements. A real X post, if it appears, ranks first and links
  directly (profile/search/hashtag pages are not event sources).
- Language classification **must** use the dominant script and body text,
  so a Thai or Korean article quoting some kana is not counted as
  Japanese. Other-language sources are dropped when enough preferred ones
  exist; re-source a card when a better specific page exists.
- Every card **must** link to that event's own specific page. Reject
  section, category, tag, archive, search and index pages even when they
  mention the event; never let two cards share a link. An event with only
  index/tag mentions is dropped or held until a specific page appears; a
  later refresh restores it. These checks live in the fetcher/refresh
  path, not just in the first batch of data, and run on every refresh path
  including subject additions.
- **Regional search in the region's language:** each covered region is
  searched with keywords in its own language/script and each subject's
  local title, not only its original/English name. For the reference
  instances: Shanghai uses simplified Chinese （活动 联动咖啡 主题咖啡
  快闪店 展览 演唱会 见面会 粉丝见面会）, Hong Kong traditional Chinese
  （活動 聯動咖啡 主題咖啡 快閃店 展覽 演唱會 見面會 粉絲見面會）.
  Extraction space is reserved per region/language so a much larger
  home-region result pile cannot crowd a smaller region out. Ticket
  searches for starred events in a region run in that region's language.
  Audit coverage per place filter after a refresh, not only in total — a
  healthy total can hide an empty region.

## Refresh

- Daily in the morning (reference: ~08:25 user timezone) plus manual
  refresh. Empty places show an honest empty state.
- **Batch, non-interrupting:** fetch every tracked subject first, hold
  results aside, then write everything in one batch so the list is never
  half-updated. Background updates **must not** reload the page or move
  what the user is reading; scroll position, selected tab, filters and any
  open card are preserved. Artwork-only changes swap in silently when no
  card is open; larger updates wait behind a dismissible "New updates"
  pill (labelled with the count if it carries alerts) until tapped. The
  user's own actions (starring, adding/removing a subject, tapping
  Refresh) apply immediately.
- **Merge, never replace:** each refresh merges into the stored list by
  stable event identity — update events it finds, add genuinely new ones,
  keep events it misses until their end date or a confirmed cancellation.
  Never delete a subject's/region's stored rows and insert only what the
  latest extraction returned. Starred events keep their star, artwork and
  ticket details through every refresh; check for orphaned stars after a
  refresh. Never overwrite a known detail with an empty/not-found value.
- **On-device cache:** the last shown list is cached on the device and
  painted instantly on open instead of a loading state while a refresh
  runs.

## Alerts

- Two kinds: newly discovered events for tracked subjects ("New event",
  with dates, place, summary and a New chip on the card) and ticket-info
  announcements/updates for starred events. Starring sets a ticket
  baseline; each refresh (daily or manual) runs targeted ticket searches
  for starred events.
- Alerts appear in an Alerts section at the top with a Dismiss all button.
  Adding a subject baselines silently. Known events that are reworded or
  re-sourced on a refresh **must not** re-alert — identity matching is
  fuzzy (source link, title overlap, original-title similarity, one alert
  per title per refresh).
- A morning check after the refresh reports unnotified alerts in chat —
  one combined message across all instances — and marks them notified.
  No new alerts means no message.

## Data model and actions

Stored per instance (names adapt to the subject type, e.g. `addIp` /
`addArtist`):

- Subjects: slug, name (official styling), original-language name, local
  names / extra search terms, colour, artwork reference, sort order.
- Events: dedupe key (subject + normalised title + start date), subject
  slug, region, kind, title, original title, start/end dates, date label,
  venue, city, summary, ticket note, source name/URL, image reference,
  starred flag.
- Alerts: id, kind (`new-event` / `ticket-new` / `ticket-changed`), dedupe
  key, event title, message, source URL, notified flag, created time.
- Refresh status: as-of/attempted times, running flag, per-subject status,
  last error.

Published actions: `getEvents`, `refreshEvents`, `addSubject`,
`removeSubject`, `restyleTrackedSubjects`, `toggleSaved`,
`markAlertRead`, `markAllAlertsRead`, `markAlertsNotified`,
`saveSubjectImage`, `saveEventImage`, `backfillEventImages`.

## Performance (iPhone 13 target)

- Expand/collapse uses a GPU-composited transform/opacity FLIP animation.
  **Must not** animate layout properties (top/left/width/height).
- Swipe-to-close writes styles directly to the DOM; no framework
  re-render per touchmove.
- Blurred poster backdrop mounts only after the animation settles.
- Banner images preload/decode on pointer-down so decoding doesn't compete
  with the expansion.
- Around 320 ms feels right: smooth, slightly quick.
