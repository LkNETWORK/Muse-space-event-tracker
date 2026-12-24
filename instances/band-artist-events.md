# Instance: Band & Artist Events

| Field | Value |
|---|---|
| Space name | Band & Artist Events |
| Space slug | `band-artist-events` |
| Subject type | Bands / artists |
| Terminology | Artist / Add Artist / artist tabs |
| Places | Japan, Hong Kong, Shanghai |
| Refresh | Daily ~08:25, user's current timezone, plus manual |
| Alerts check | Daily ~09:01, combined with other instances, one message |
| Framework | `main` (see `CHANGELOG.md` for version) |

Cloned from Anime Events on 2026-12-24. Same UI and behaviour; only the
subject type, terminology and event types differ. UI changes are applied
to both instances in the same turn (see `docs/WORKFLOW.md`).

## Event types

Lives/concerts, tours (each date/city a distinct card), festivals with the
artist appearing, fan meetings, and artist-tied pop-ups, exhibitions and
collab cafes.

## Sources and regional search

- Preference: X/Twitter, then Japanese, Chinese, English; organiser and
  official artist pages first. Language judged by dominant script.
- Shanghai: simplified-Chinese keywords （活动 演唱会 见面会 快闪店 展览
  粉丝见面会） with each artist's Chinese name where one exists.
- Hong Kong: traditional-Chinese keywords （活動 演唱會 見面會 快閃店
  展覽 粉絲見面會） with each artist's Chinese name where one exists.
- A new artist's original- and Chinese-language names are looked up
  automatically at add time. Extraction space is reserved for Chinese
  results; ticket searches for Hong Kong/Shanghai starred events run in
  the region's language. Ticket notes include lottery/presale/general-sale
  dates and prices when announced.

## Starting subjects

None — this instance starts empty/add-your-own with no seeded or sample
artists. Add an example list here in the same format as
`instances/anime-events.md` if a deployable example is wanted; personal
tracked lists live in the Space, not in this repo.

## Instance notes

- Official artist artwork/photos for subject artwork; official event
  visuals (tour key art, posters) for expanded cards.
- Starred events and alert state live in the Space, not in this repo.
