# Workflow — branches, releases and instance sync

This repo is the source of truth for the event-tracker framework and every
Space built from it. These rules keep `main` deployable at all times and
every instance on the same UI.

## Branches

- **`main` is always a release candidate.** Anything on `main` is mature,
  stable, verified, and safe to deploy to every instance immediately. No
  work-in-progress, no half-finished spec changes, no "fix it in the next
  commit".
- **`dev` is where new features live.** Every new feature, UI change,
  behaviour change or spec revision is developed on `dev` first and stays
  there until it is mature/stable (checklist below). Commits on `dev` may
  be small, messy or experimental; they will be squashed away.
- There are no long-lived feature branches. Short-lived branches off `dev`
  are fine for parallel work, but they merge back to `dev`, never directly
  to `main`.

## Merging to main

- Each merge to `main` is **one single squashed commit** — a pull request
  from `dev` to `main`, merged with the squash method. The squash commit
  message summarises the feature/change and why, in the imperative mood,
  e.g. `Add Chinese-keyword regional search and merge-on-refresh cache`.
- Never merge `main` into `dev` to "catch up", and never use merge commits
  or rebase merges into `main`.
- After a squash merge, reset `dev` to the new `main` before starting the
  next change (delete and recreate `dev` from `main`, or
  `git checkout dev && git reset --hard origin/main` and force-push with
  lease). Squash merges make the old `dev` history diverge; resetting keeps
  the next diff clean.
- Update `CHANGELOG.md` in the same `dev` change: entries go under
  `Unreleased` while on `dev` and get a version + date when merged.
  Versioning is semver for the framework: breaking spec/UI changes bump
  major, new features minor, fixes patch.

## Maturity checklist (dev → main)

A change is mature/stable when all of these hold:

1. The spec, prompt, instance configs and `AGENTS.md` in this repo describe
   the change completely — an agent could redeploy from the repo alone.
2. It has been applied to **every** live instance (UI sync rule) or, for a
   new instance, deployed and opened successfully.
3. Verification passed on each instance (see `docs/DEPLOYMENT.md`):
   event-specific source links with no duplicates, mobile wrap at narrow
   width, merge-on-refresh keeps a deliberately missed/starred event, each
   place filter checked, Add-subject flow works, alerts baseline correctly.
4. Anything that can only be confirmed on the user's phone (gesture feel,
   save-to-Photos, updates pill on a real background refresh) has either
   been confirmed or is explicitly recorded as pending in the PR
   description — pending phone checks do not block a merge if the change
   is otherwise verified, but they must not be silently assumed done.
5. No personal data, artwork, credentials or sample/seed content the user
   did not ask for has crept into the repo.

If a trial change on the live Spaces turns out badly, revert the Spaces to
the `main` spec and keep iterating on `dev`. `main` never carries the
failed experiment.

## Instance sync

- All instances run the same framework version from `main` (plus, during a
  trial, the same `dev` change). Never let instances drift: a UI/layout/
  interaction change to one instance is applied to all others in the same
  turn, adapted only for subject terminology and content.
- Before changing any instance, read this repo (`main`, plus `dev` if a
  feature is in flight) and the instance config. Before declaring a change
  done, make sure the repo change exists on `dev` (or `main`, for an
  already-mature fix being released).
- Content is per-instance and lives in the Space: tracked subjects, events,
  stars, alerts. The repo holds only what is needed to rebuild faithfully:
  subject type/terminology, event types, places, schedules, and an
  example starting-subject list. Personal tracked lists stay in the
  Spaces, not in this repo.
- A fix learned on one instance (source validation, refresh semantics,
  mobile wrap) is a framework fix: apply it to the framework and every
  instance, not just the one where it surfaced.

## Pull requests

Use the PR template. Every `dev` → `main` PR states: what changed, which
instances it was applied to, how it was verified, and what still needs the
user's phone. One feature or coherent change per PR, so the squashed
commit stays meaningful.
