---
title: 'Keep the re-ink line visible on a spine at 100%'
type: 'bugfix'
created: '2026-12-22'
status: 'ready-for-dev'
baseline_commit: 'ac71f4b'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-20-retro-2026-12-22.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-20-1-finished-spines-step-back.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** This is Epic 20 retro item 134 (E20-R1; sprint item `epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine`). It is due before Epic 21's first story.

A spine's fill is `Bookcase.module.css` `.fill`: `box-sizing: content-box`, `height: var(--percent)`, inside `.body { overflow: hidden }`. Its 2px line is a `border-top`, `reinkUp`'s `reink-line` on a re-read and `mainFill`'s `main-fill-line` on a never-finished Main book, so it sits on top of the box. At 100% the box fills the body and the line lies above it, where the body clips it. The retro saw it on *Good Omens*, re-read and paused at p.330 of 330: the line at y 496.9, the body starting at 498.9. It shows whenever a re-read's last page is saved and the Finish dialog cancelled, or the Book is paused there, and the same for a never-finished Main book at its last page. DESIGN.md says the line "is always visible" (Spine → Main book, never finished; Re-read). Covers, thumbnails and sequence segments already keep it inside (`min(var(--reink-level), 100% - 2px)`, `min(percent + 2px, 100%)`, Stories 20.2 and 20.3). No leaf has a spine at 100%.

**Approach:** Clamp the settled fill's level so its line stays inside the body: at 100% the line's top is the body's top, right under the label strip, with the full color below it. Levels that leave room for the line are drawn as today. The finish moment is unchanged: its fill still rises to the whole spine.

## Boundaries & Constraints

**Always:**
- A settled re-ink at 100%, a re-read Main book or a paused re-read, shows the Book's full color from the plank up to the `reink-line`, whose 2px lie inside the body directly under the label strip, with nothing faded between. On Catalog's Bookcase and Home's slice, in light and dark.
- A never-finished Main book at 100% shows its `main-fill-line` at the same place, its color below it.
- Under forced colors the line is `CanvasText` there, as at any other level.
- A level whose line fits below the body's top is drawn exactly as today, to the pixel. At 0% a Main book shows only its line at the plank, and a re-read shows no re-ink and no line, as today.
- The finish moment is unchanged: the fill rises to the whole spine with no line at `full`, then fades (DESIGN.md → Finish fill). Its `height` transition and `transitionend` still end `filling`.
- Mutation probes, each an edit reversed by hand, with no git command (AGENTS.md "Story pipeline", Epic 8 retro item 64). Run one at a time, with the SPA rebuilt, and record each edit and its result here:
  1. The clamp taken out: the 100% leaves fail.
  2. The clamp on the re-ink only: the never-finished Main leaf fails.
  3. The clamp also on the moment's fill: a finish-moment leaf fails, or say here that none does and add one.
- Format only the files you change, with the project's pinned tools.

**Never:**
- No change to covers, thumbnails or sequence segments, or to the spine's width, strip, marker or edges.
- Don't change an assertion, a title or a seed in an existing leaf, with one exception (Oleg, 2026-12-22): `home-slice.spec.ts:365` (Story 3.5 AC-3, "at the last page the fill reaches the strip's lower end") asserts the color alone reaches the strip (`fillPx >= areaPx - 1`), true only while the line is clipped. It changes to the color and the 2px line together reaching the strip (`fillPx + linePx >= areaPx - 1`, `linePx >= 2`), and its title stays.
- No change under `backend/`. No `page.waitForTimeout` or any other hard wait.
- No edits to the spine (`ARCHITECTURE-SPINE.md`), DESIGN.md or `README.md`. Spine drift goes to `deferred-work.md` (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Re-read paused at 100% | Finished, re-read, paused at p.330 of 330 | Full color up to the 2px `reink-line` right under the strip; nothing faded below it | — |
| Re-read Main at 100% | Finished, re-read as the Main book, p.330 saved, Finish dialog cancelled | The same, with the Main-book marker; on Home's slice too | — |
| Never-finished Main at 100% | p.330 of 330 saved, Finish dialog cancelled | `main-fill-line` right under the strip, the color below it | — |
| Just under 100% | A level whose line would reach the strip | The line stays inside the body, under the strip | — |
| 12% and 0% | As in Story 20.1's leaves | As today | — |
| Forced colors at 100% | Any of the above | The line `CanvasText`, inside the body | — |
| The finish moment | **Done** at the last page, first finish or re-read | Fills to the whole spine, ring, then fades, as today | Reduced motion: lands faded at once, as today |

</frozen-after-approval>

## Code Map

- `frontend/src/pages/Bookcase.module.css`: `.body` (`overflow: hidden`), `.fill` (`content-box`, `height: var(--percent)`), `.rising`, `.mainFill` (the `main-fill-line` border).
- `frontend/src/components/finished.module.css`: `.reinkUp` (the `reink-line` border); the clamps in `.level` (covers) for reference.
- `frontend/src/pages/Bookcase.tsx` (about `:271-302`): which fill a spine gets: the moment's (`moment.fill`, `look.motion`), a settled re-ink (`settled.reink`), or a never-finished Main book (`book.percent`, with `rising`).
- `frontend/src/lib/useFinishMoment.ts`: the moment's stages and its `height` `transitionend`.
- `frontend/src/components/SequenceBar.module.css`: the segment's clamp, for reference.
- Tests: `frontend/e2e/bookcase.ts` (`spineColumn`, `measureFill`), `finished-spines.spec.ts:224` (re-inks at 12%, 40% and 0%), `home-slice.spec.ts:205`, `finished-automate.spec.ts:96`, and the finish-moment leaves in `finish-moment.spec.ts`, `finish-moment-fade.spec.ts` and `finish-moment-follow-ups.spec.ts`.

## Tasks & Acceptance

**Execution:**
- [ ] The red-phase leaves (ATDD), seen failing first.
- [ ] `Bookcase.module.css` (and `Bookcase.tsx` if the moment's fill needs telling apart) -- clamp the settled fill's level so the line stays inside the body -- the fix.
- [ ] `frontend/e2e/home-slice.spec.ts:365` -- amend its fill assertion as Boundaries say, seen failing first against the fix -- the one existing leaf that pinned the clipped line.
- [ ] The three mutation probes, recorded here.

**Acceptance Criteria:**
- AC-1: Given a finished Book re-read and paused at its last page, and one re-read as the Main book at its last page with the Finish dialog cancelled, when Catalog's Bookcase renders, and Home's slice for the Main book, in light and dark, then each spine shows its full color from the plank to the `reink-line`, whose 2px lie inside the body directly under the label strip, with nothing faded below the line.
- AC-2: Given a never-finished Main book saved at its last page with the Finish dialog cancelled, when the Bookcase and Home's slice render, then its `main-fill-line` shows directly under the strip, its color below it.
- AC-3: Given forced colors, when a spine at 100% renders, then its line is `CanvasText`, inside the body.
- AC-4: Given levels that leave room for the line, and the finish moment, when they render or play, then they are drawn as before, and every existing leaf passes unchanged except `home-slice.spec.ts:365`, amended as Boundaries say.
- AC-5: Given each mutation probe, when its leaves run, then they fail at the line. With the edit reversed by hand, `git status` shows only this spec's changes.
- AC-6: Given the whole suite, when `npm run check` runs, then it passes.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **Approved** by Oleg, 2026-12-22, with the finish moment unchanged: its fill still rises to the whole spine, with no line at `full`.
- **The never-finished Main book is in** (Oleg, 2026-12-22, during the ATDD): DESIGN.md says its line "never hides behind the strip", so `home-slice.spec.ts:365`, which pinned the clipped line, is amended. The retro allowed leaving it out.
- **One way to do it:** `height: min(var(--percent), 100% - 2px)` on a settled fill, as `finished.module.css` `.level` does for covers. The moment's fill keeps `height: var(--percent)`, so it still reaches the whole spine at `full`. Whatever tells the two apart, a fill's `rising` class can't: a never-finished Main book's settled fill carries it too, so a saved page still animates.
- **Where the leaves go:** the retro names `finished-automate.spec.ts`. Read the line from `spineColumn` and `measureFill` (`bookcase.ts`), as `finished-spines.spec.ts:224` does.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine-at-100.md`.
- Red leaves, skipped: `frontend/e2e/finished-automate.spec.ts:280` (AC-1), `:310` (AC-2), `:326` (AC-3). Un-skipped, each failed at its line: 0px, expected at least 2.
- The open area below the strip is only about 51px, so the line is clipped from about 96% up, not only at 100%. The fix's clamp must cover that range.
