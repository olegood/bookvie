---
title: 'Keep the re-ink line visible on a spine at 100%'
type: 'bugfix'
created: '2026-12-22'
status: 'done'
baseline_commit: 'ac71f4b'
baseline_revision: '11d8e3896bca055a2941b9ac9a059ec13d360300'
review_loop_iteration: 0
followup_review_recommended: false
deferred: []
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
- [x] The red-phase leaves (ATDD), seen failing first.
- [x] `Bookcase.module.css` (and `Bookcase.tsx` if the moment's fill needs telling apart) -- clamp the settled fill's level so the line stays inside the body -- the fix.
- [x] `frontend/e2e/home-slice.spec.ts:365` -- amend its fill assertion as Boundaries say, seen failing first against the fix -- the one existing leaf that pinned the clipped line.
- [x] The three mutation probes, recorded here.

**Acceptance Criteria:**
- AC-1: Given a finished Book re-read and paused at its last page, and one re-read as the Main book at its last page with the Finish dialog cancelled, when Catalog's Bookcase renders, and Home's slice for the Main book, in light and dark, then each spine shows its full color from the plank to the `reink-line`, whose 2px lie inside the body directly under the label strip, with nothing faded below the line.
- AC-2: Given a never-finished Main book saved at its last page with the Finish dialog cancelled, when the Bookcase and Home's slice render, then its `main-fill-line` shows directly under the strip, its color below it.
- AC-3: Given forced colors, when a spine at 100% renders, then its line is `CanvasText`, inside the body.
- AC-4: Given levels that leave room for the line, and the finish moment, when they render or play, then they are drawn as before, and every existing leaf passes unchanged except `home-slice.spec.ts:365`, amended as Boundaries say.
- AC-5: Given each mutation probe, when its leaves run, then they fail at the line. With the edit reversed by hand, `git status` shows only this spec's changes.
- AC-6: Given the whole suite, when `npm run check` runs, then it passes.

### Review Findings

`bmad-code-review`, 2026-12-23, a new session, on `ac71f4b..3be8cd9`. Layers: Blind Hunter (B1 to B12), Edge Case Hunter (E1 to E4), Verification Gap (V1), Acceptance Auditor (A1 to A7), Spine Check (no findings: AD-6, AD-7, AD-17, AD-20, AD-24); none failed. 24 findings: 2 in one decision, 8 in six patches (B6 also in a rejected entry), 1 deferred, 13 more in eight rejected entries.

- [x] [Review][Decision] Under forced colors a never-finished Main book's line at 100% is `Highlight`, not `CanvasText` (B12, A1) — the frozen matrix row reads "Forced colors at 100% | Any of the above | The line `CanvasText`", and AC-3 "a spine at 100% … its line is `CanvasText`". The build draws, and its leaf (`finished-automate.spec.ts:354`) pins, a `Highlight` line over a `CanvasText` fill, as Story 3.5's forced `.mainFill` draws it at every level, reading the Always bullet's "as at any other level". The code is right if that reading is Oleg's; the "For Oleg to confirm" item in the Auto Run Result was open. Resolved: Oleg, 2026-12-23, "Keep Highlight": only a re-read's `reink-line` is `CanvasText` under forced colors; a never-finished Main book keeps Story 3.5's `Highlight` line at 100% as at any other level. No code change.
- [x] [Review][Patch] Medium. Nothing reads the moment's fill while it fades: dropping `whole` at `fading` (say `look.level === 'top' && !look.faded`) snaps its top back under the strip while the body fades, and every leaf stays green, AC-12's motion counts and AC-4's `full` reads included (V1, E2) [frontend/e2e/finished-automate.spec.ts:398]
- [x] [Review][Patch] Low. The clamp's `2px` doesn't say where it comes from: `.mainFill`'s `border-top: 2px` and `--finished-reink-line` (`tokens.css:240`); the covers' and tiles' clamps name the token (B5, E4) [frontend/src/pages/Bookcase.module.css:231]
- [x] [Review][Patch] Low. `painted`'s `color !== 'transparent'` never holds: Chromium serializes a computed transparent background as `rgba(0, 0, 0, 0)` (B6) [frontend/e2e/bookcase.ts:203]
- [x] [Review][Patch] Low. `finished-automate.spec.ts`'s header still describes only Story 20.1's T3 to T5; the item 134 describe isn't named (B7) [frontend/e2e/finished-automate.spec.ts:1]
- [x] [Review][Patch] Low. The AC-4 leaf's title names only the `full` stage, but it also fails at `from` (`a first finish from: line`) (B9) [frontend/e2e/finished-automate.spec.ts:398]
- [x] [Review][Patch] Low. `whole` in `Bookcase.tsx` holds the paint string, not a flag (B11) [frontend/src/pages/Bookcase.tsx:288]
- [x] [Review][Defer] Low. The AC-4 re-read leaf reads only a 2-3px line at `from`, not its level: it starts from `fromReinkPercent` (91%) until retro item 135 holds the spine there and starts it at 100%. Nothing outside a code comment tells item 135 to switch that branch to `expectLineUnderStrip` (B8) [frontend/e2e/finished-automate.spec.ts:421] — deferred: item 135's to do when it changes where the re-read starts.

The patches, 2026-12-23: the AC-4 leaves record, with a new init script `recordFadeTops`, the top of each element in the spine that starts a `background-color` transition, and after the fade expect the lowest above the strip; they are titled for `from`, `full` and the fade. `Bookcase.module.css`'s comment names both sources of the 2px; `painted` drops its `'transparent'` branch; the spec file's header names the item 134 describe; `whole` is `momentPaint`. Both AC-4 leaves passed. Probe, an edit reversed by hand and the file's checksum matched: `Bookcase.tsx` adding `whole` only when `look.level === 'top' && !look.faded` failed both at "the fill fades above the strip: 107" (expected below 9, the strip's top).

Full check after the patches, 2026-12-23: `caffeinate -i npm run check` from the repo root, exit 0 — pytest 3,130 passed, unit 545 passed, e2e 1,307 passed, smoke ok.

CI: run 51271996189 on d1c83da passed (2026-12-23). It includes this spec's commits (`11d8e38`, `3be8cd9`); the run before it, on `3be8cd9`, failed, and item 139's `d1c83da` is what turned it green.

Rejected:
- `low` The moment's fill steps 2px at `from` → `filling`: `max-height` lifts at once and `.rising` transitions only `height`; the existing `fillStart` leaves read the keyframe's `100%`, not the used height, so they can't see it, and the ATDD checklist reads them as absorbing it (B1, B2, E1, A2) — the step is smaller than the first frame of the `600ms ease-out` rise, which moves the top several px in its first 16 ms, so the line goes behind the strip within that frame either way. Smoothing it means transitioning `max-height` too, a second transition on the moment's fill that AC-12's motion recorders and `transitionEnd` would meet. The build named it under Residual risk; keeping the line at `from` was the earlier review's fix (probe 4).
- `low` `bookcase.ts` now has two rules for an unpainted strip: `painted` in `spineColumn`, the exact `TRANSPARENT` in the spine-look loop and `bookcase-details.spec.ts:148` (B6, A6) — neither runs in a forced-colors leaf on a Main spine's label, and the full check passes; one shared predicate is new surface for no failure seen.
- `low` `shelfSpine` builds a `RegExp` from an unescaped title and repeats `finished-spines.spec.ts:109` `spineStarting` (B10) — its two titles are plain words; sharing the helper means exporting it from a spec file.
- `false` The amended `home-slice.spec.ts:381` has no upper bound on `linePx`, so a line drawn into the strip passes (E3) — the frozen Boundaries prescribe exactly that assertion, and AC-2's leaf (`finished-automate.spec.ts:331`) bounds the same spine's line at 2-3px with its top at the strip.
- `low` A paused re-read at 100% is read only on Catalog, not on Home's slice (A3) — one `Bookcase` component and one `.fill` rule draw both; AC-1 asks Home's slice for the Main book only.
- `low` The Main-book marker isn't checked on Home's slice at 100% (A4) — the clamp doesn't touch the marker, which is a sibling of the body, and `home-slice.spec.ts:384` checks it on Home's slice at the last page, for a never-finished Main book under the same clamp.
- `low` The records of probes 1 and 2 predate the `from` reads, and AC-5's `git status` isn't recorded per probe (B3, A5) — the fix edits this spec.
- `low` The ATDD Artifacts cite the red leaves at `:280`, `:310`, `:326` and call them skipped; they are at `:292`, `:322`, `:338` and run (B4, A7) — the fix edits this spec.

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

### Build notes

- **Red first:** the three ATDD leaves un-skipped and run before the fix: each failed at its line (0px, expected at least 2).
- **The fix:** `Bookcase.module.css` `.fill` gains `max-height: calc(100% - 2px)`. `.fill.whole { max-height: none }` lifts it for the moment's fill once it is at the whole spine: `Bookcase.tsx` adds `whole` when `look.level === 'top'` (`filling`, `full`, `fading`). At `from` the moment's fill keeps the settled clamp, so a start from 100% keeps its line under the strip when **Done** is pressed. (The first build lifted it on `.finishing .fill`, for the whole moment: the line jumped 2px up behind the strip at **Done**. The review found it; see probe 4.) `max-height` rather than `min()` in `height`, so a Main fill's `height` transition still runs between plain percentages, and a level with room for the line computes exactly as before.
- **`home-slice.spec.ts:365`:** run unchanged against the fix, it failed (`fillPx` 49, expected at least 50); then amended as Boundaries say (`linePx >= 2`, `fillPx + linePx >= areaPx - 1`), title unchanged.
- **Leaves added to `finished-automate.spec.ts`** (the item 134 describe): just under 100% (p.325 of 330, 98%) on Home's slice, for the I/O matrix row; and AC-4's finish moment, for a first finish and a re-read from Home's page field, on a paused clock as `finish-moment-follow-ups.spec.ts` holds it. Right after **Done** (`from`): a first finish, from 100%, shows its line 2-3px right under the strip (`expectLineUnderStrip`); a re-read starts from `fromReinkPercent` (p.300, 91%: retro item 135 holds the spine there), so only its 2-3px line inside the body is read, not its level. Then, once the fill has ended and no longer carries a `height` transition (`rising` gone, so `full`), the ring on: the full color from the plank to the strip, no line under it (`linePx` 0), the color above the strip too, then the finished fade.
- **Matrix audit, forced colors (orchestrator):** the matrix's forced-colors row reads "Any of the above", which includes the never-finished Main book; AC-3 reads only re-reads. A never-finished Main book's forced fill is `CanvasText` with a `Highlight` line (Story 3.5, `Bookcase.module.css` forced block), so the row's "`CanvasText`" is read as the re-ink line AC-3 names, and "inside the body" as what holds for every spine. One leaf added: a never-finished Main book at p.330 under forced colors on Home's slice, the line `Highlight` composited over the fill's `CanvasText` (Chromium's `Highlight` is translucent, 0.8), read with `sort-direction.ts`'s `systemColor`, which reads the raw keyword. Without the clamp it fails at the line (0px, expected at least 2); restored, checksum matched.
- **Helper fix, `bookcase.ts` `spineColumn`:** it found the strip as the label's first ancestor whose background isn't `rgba(0, 0, 0, 0)`. Under forced colors a Main spine's label computes to `rgba(255, 255, 255, 0)`, so it stopped at the label, 4px (the strip's bottom padding) above the strip's lower end. It now treats any zero-alpha color as unpainted. No helper was added; this extends the existing one.

### Mutation probes

Each an edit to `frontend/src/pages/Bookcase.module.css` reversed by hand, run alone, the SPA rebuilt by the e2e global setup; leaves run: the item 134 describe and `home-slice.spec.ts:365` (probe 3: also every finish-moment and finished-spine spec).

1. **The clamp taken out** (`.fill`'s `max-height` commented out): AC-1, AC-2, AC-3, the 98% leaf and `home-slice.spec.ts:365` fail, each at the line (0px, expected at least 2). The two moment leaves pass. Reversed.
2. **The clamp on the re-ink only** (`.main .fill { max-height: none }` appended): AC-2 (`Home: line`, 0px) and `home-slice.spec.ts:365` (`linePx` 0) fail; AC-1 and AC-3 pass. Reversed.
3. **The clamp also on the moment's fill** (first run: `.finishing .fill`'s `max-height: none` commented out; rerun on the final code, `.fill.whole`'s, with the same result for the AC-4 leaves): no existing leaf fails (`finish-moment.spec.ts`, `finish-moment-fade.spec.ts`, `finish-moment-follow-ups.spec.ts`, `finish-any-book.spec.ts`, `finish-reading.spec.ts`, `finished-spines.spec.ts`, `finished-automate.spec.ts`, `finished-segments.spec.ts`: 62 passed). The two AC-4 moment leaves were added and fail under it: `no line under the strip`, `linePx` 2, expected 0, for a first finish and a re-read. Reversed.

4. **The clamp lifted for the whole moment** (the first build's rule: `.fill.whole` changed back to `.finishing .fill`): the first-finish AC-4 leaf fails at `from` (`a first finish from: line`, 0px, expected at least 2); the re-read leaf passes, since 91% leaves room for the line. Reversed.

With every probe reversed, `git diff` on `Bookcase.module.css` shows only the fix.

### Check

- `npm run check` (2026-12-22, after probes 1-3 were reversed, before the review's `from`-stage fix): exit 0. check:py 3130 passed; check:e2e 1306 passed; smoke ok.
- After the review's fix: `finished-automate.spec.ts`, `home-slice.spec.ts`, `finish-moment.spec.ts`, `finish-moment-fade.spec.ts`, `finish-moment-follow-ups.spec.ts`: 60 passed; the AC-4 leaves 6 of 6 with `--repeat-each 3`; `tsc -b` clean. The full check is left to the coordinator.
- `npm run check` (2026-12-22, coordinator, after the orchestrator's forced-colors leaf and `spineColumn` fix, before the review's fix): exit 0. check:py 3130 passed; check:e2e 1307 passed; smoke ok.
- `npm run check` (2026-12-22, coordinator, on the final tree with the review's patches): exit 0. check:api, check:py 3130 passed, check:e2e 1307 passed, smoke ok.

## Review Triage Log

### 2026-12-22 — Review pass
- verdicts: 19 findings — high 0, medium 4, low 12, false 3, maybe-false 0
- findings:
  - `[medium]` `[patch]` (blind) The clamp is lifted for the whole moment, `from` included: a moment from about 96% or more shows its line jump 2px up behind the strip at **Done** — confirmed: `momentLook` draws `from` at `fromLevel` with its line (`useFinishMoment.ts:82`) and the spine carries `finishing` from `from` (`Bookcase.tsx:276`); fixed: `Bookcase.tsx` adds `whole` only when `look.level === 'top'`, and `.fill.whole { max-height: none }` replaces `.finishing .fill` (probe 4).
  - `[medium]` `[patch]` (blind) No leaf reads a moment that starts at about 96% or more — the AC-4 leaves do start from 100% (the page field saves p.330 first) but read only `full`; fixed: both now read `from` right after **Done** (a first finish: the line right under the strip; a re-read: a 2-3px line inside the body, its level being item 135's).
  - `[low]` `[patch]` (blind) A stale "Red phase: skipped until the fix." comment above `LEFT_HAND_AT_LAST`, and the ATDD checklist still lists the leaves as skipped — fixed: the sentence dropped. The checklist is the ATDD step's record of the red phase as it stood, not edited by the build.
  - `[low]` `[reject]` (blind) `expectLineUnderStrip`'s ±1px can't tell a 1px gap, and no leaf reads 94-95% against today — an off-by-one needs a constant other than the 2px border width, and below the clamp `max-height` is never reached, so the used height is `height` itself; tightening to 0px risks device-scale rounding for no seen defect.
  - `[low]` `[reject]` (blind) Two other strip finders (`bookcase.ts` spine-look loop, `bookcase-details.spec.ts:148`) still compare with the exact `TRANSPARENT`, and the new regex misses `color(... / 0)` forms — neither finder runs in a forced-colors leaf that misreads (the full check passes), and Chromium serializes these backgrounds as `rgba()`; a shared predicate would be new surface for no observed failure.
  - `[low]` `[reject]` (blind) "Just under 100%" is read only for a never-finished Main book on Home, and the forced Main leaf only on Home in light — one `.fill` rule draws every spine fill in both views; the re-ink at 100% is pinned by AC-1 and AC-3, the near range by the 98% leaf.
  - `[false]` `[reject]` (blind) The build notes reinterpret the frozen forced-colors row without Oleg — the Always bullet itself says the line is `CanvasText` "as at any other level", and a never-finished Main book's forced line is `Highlight` at every other level (`Bookcase.module.css` forced `.mainFill`), so the leaf follows the intent's own reading; surfaced to Oleg in the result.
  - `[low]` `[reject]` (blind) The frontmatter carries both `baseline_commit` and `baseline_revision` — the fix edits this build's spec.
  - `[low]` `[reject]` (blind) AC-5's record lacks a `git status` per probe, and the "color above the strip" pixel could meet a marker — the fix edits this build's spec; `git status` after the probes shows only the six intended files; a finishing spine is no longer the Main book or Up next, so it carries no marker.
  - `[medium]` `[patch]` (edge) `.finishing .fill` lifts the clamp at `from` — same root cause as the first row; fixed there.
  - `[low]` `[patch]` (edge) The AC-4 leaves could sample `filling` after the transition ends but before React sets `full` — fixed: they poll until no element in the spine has a `height` transition (the fill's `rising` gone, motion null at `full`) before sampling.
  - `[low]` `[reject]` (edge) The `painted` regex misses zero alpha in non-`rgba` syntax — as the fifth row: Chromium serializes these computed backgrounds as `rgba()`.
  - `[false]` `[reject]` (edge) AC-3 reads "CanvasText" for every 100% spine but the forced Main leaf asserts `Highlight` — as the seventh row: "as at any other level".
  - `[medium]` `[patch]` (verification-gap, other) The clamp is lifted at the moment's `from` stage — same root cause as the first row; fixed there.
  - `[low]` `[reject]` (intent) States are seeded, not reached through "save p.330 → Cancel" — a seeded Reading at its last page, not finished, is the state Cancel leaves; the AC-4 leaves reach it through Home's page field and now read it at `from`, after the Main fill's own rise ended at the clamp.
  - `[low]` `[reject]` (intent) A paused re-read isn't read on Home's slice, AC-2 only in light, forced colors one view per spine kind — one `Bookcase` component and one `.fill` rule serve both views and themes; the views that are read pin it.
  - `[low]` `[reject]` (intent) "Drawn exactly as today, to the pixel" rests on CSS reasoning — as the fourth row; the 64%, 12%, 40% and 0% leaves still pass.
  - `[false]` `[reject]` (intent) The `spineColumn` change moves what existing leaves measure, `finished-spines.spec.ts:381` among them — a read spine has `forced-color-adjust: none`, so its label stays `rgba(0, 0, 0, 0)` and the strip found is the same; the full check passed (1,307 e2e).
  - `[low]` `[reject]` (intent) Probe 2's record doesn't say whether the 98% and forced Main leaves failed — the fix edits this build's spec.

## Auto Run Result

Status: in-review

- **Change:** a spine's settled fill is clamped (`.fill { max-height: calc(100% - 2px) }`), so its 2px line, a re-read's `reink-line` or a never-finished Main book's `main-fill-line`, stays inside the body right under the label strip from about 96% up; lower levels compute as before. The finish moment keeps the clamp at `from` and lifts it from `filling` on (`.fill.whole`, set when `look.level === 'top'`), so it still fills the whole spine with no line at `full`.
- **Files:**
  - `frontend/src/pages/Bookcase.module.css` -- the clamp, and `.fill.whole` lifting it for the moment's rising fill.
  - `frontend/src/pages/Bookcase.tsx` -- adds `whole` to the moment's fill when its level is `top`.
  - `frontend/e2e/finished-automate.spec.ts` -- the three ATDD leaves un-skipped; added: 98%, forced colors on a never-finished Main book, and the finish moment at `from` and `full` for a first finish and a re-read.
  - `frontend/e2e/home-slice.spec.ts` -- `:365` amended as Boundaries allow.
  - `frontend/e2e/bookcase.ts` -- `spineColumn` treats any zero-alpha background as unpainted (it misread the strip under forced colors). No helper added: the leaves reuse `spineColumn`, `measureFill`, `sliceSpine`, `mainAt`, `finishedSpine`, `ringed`, `recordFillScrollY` and `sort-direction.ts`'s raw `systemColor`; `shelfSpine` and `expectLineUnderStrip` are the ATDD's local helpers.
- **Review:** 19 findings: 4 medium and 2 low patched (one root cause, the clamp lifted at the moment's `from`, found by three layers, plus the leaves' `from` and `full` reads and a stale comment); 10 low rejected; 3 false. None deferred. Spine check: no findings. Patched entries by verdict: medium 1 (grouped), low 2. Follow-up review recommended: false.
- **For Oleg to confirm:** under forced colors a never-finished Main book's line at 100% is `Highlight` over its `CanvasText` fill, as at every other level (Story 3.5); only a re-read's line is `CanvasText`. The frozen matrix row says "`CanvasText`" for "Any of the above"; the build reads it by the Always bullet's "as at any other level".
- **Verification:** the red leaves failed first (0px line); four mutation probes recorded above; the final `npm run check` exit 0 (check:api, check:py 3130, check:e2e 1307, smoke ok).
- **Residual risk:** a re-read's moment starts from `fromReinkPercent`, the view's percentage when the dialog opened (91% in the leaf), not 100%: that is retro item 135's to fix, and the re-read's `from` read pins only a drawn line, not its level. When the moment goes from `from` to `filling` at 100%, the fill grows 2px at once (the clamp lifted) as it starts to rise.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
