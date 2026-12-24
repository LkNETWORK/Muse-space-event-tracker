<!-- dev -> main PRs are squash-merged as ONE commit. The PR title becomes
     the squash commit subject: imperative mood, summarising the change. -->

## What changed

<!-- The feature/fix and why. Link the spec/instance files touched. -->

## Instances applied to

- [ ] Anime Events (`anime-events`)
- [ ] Band & Artist Events (`band-artist-events`)
- [ ] New instance: <!-- name/slug -->
- [ ] Docs/repo only, no Space change (explain why UI sync does not apply)

## Verification

- [ ] Every card links to its own event-specific page; no section/index
      links, no duplicate links (state how many cards validation dropped
      or re-sourced)
- [ ] Mobile width: longest title/venue/date lines wrap in rails, lists,
      alerts and detail; no ellipsis truncation, no overflow
- [ ] Refresh merge keeps a deliberately missed/starred event, its star,
      artwork and ticket details; no orphaned stars
- [ ] Each place filter checked individually, regional-language sources
      confirmed
- [ ] Add-subject flow: official-name restyling, duplicate recognition,
      immediate search, artwork fetch, silent alert baseline
- [ ] Background refresh does not reload/interrupt (scrolled, tab
      selected, card open); updates pill applies/dismisses cleanly
- [ ] Alerts fire once; reworded known events do not re-alert
- [ ] Light and dark mode; reduced-motion respected
- [ ] No personal data, artwork, credentials or unrequested seed content
      in the repo
- [ ] `CHANGELOG.md` updated under Unreleased

## Still needs the user's phone

<!-- Gesture feel, save-to-Photos, updates pill on a real background
     refresh, etc. Write "none" if everything was confirmed. -->
