# Instance: Anime Events

| Field | Value |
|---|---|
| Space name | Anime Events |
| Space slug | `anime-events` |
| Subject type | Anime IPs (franchises) |
| Terminology | IP / Add IP / IP tabs |
| Places | Japan, Hong Kong, Shanghai |
| Refresh | Daily ~08:25, user's current timezone, plus manual |
| Alerts check | Daily ~09:01, combined with other instances, one message |
| Framework | `main` (see `CHANGELOG.md` for version) |

## Event types

Exhibitions, pop-up shops, collab cafes, collaborations, lives/concerts,
screenings, stage events, fan meetings and similar IP-tied events.

## Sources and regional search

- Preference: X/Twitter, then Japanese, Chinese, English; organiser and
  official pages first. Language judged by dominant script.
- Shanghai: simplified-Chinese keywords （活动 联动咖啡 主题咖啡 快闪店
  展览 演唱会 见面会） with each IP's Chinese title (e.g. 哭泣少女乐队，
  舰队Collection, 命运石之门 for the example IPs below).
- Hong Kong: traditional-Chinese keywords （活動 聯動咖啡 主題咖啡
  快閃店 展覽 演唱會 見面會） with each IP's Chinese title.
- A new IP's Chinese title is looked up automatically at add time.
  Extraction space is reserved for Chinese results; ticket searches for
  Hong Kong/Shanghai starred events run in the region's language.

## Example starting subjects

An example list to deploy with — replace it with your own IPs. Personal
tracked lists live in the Space, not in this repo.

| IP (official styling) | Original name | Tab colour |
|---|---|---|
| Girls Band Cry | ガールズバンドクライ | `#d92332` |
| KanColle | 艦隊これくしょん | `#0e7c86` |
| Steins;Gate | シュタインズ・ゲート | `#c77400` |

Note: keep each IP in its official English styling (exact capitalisation
and punctuation), unless the owner prefers a different form — e.g. the
reference instance keeps "Yuru Camp" rather than its different-words
English release title (Laid-Back Camp).

## Instance notes

- Official anime key visuals for IP artwork; event visuals from official
  event pages.
- Starred events and alert state live in the Space, not in this repo.
