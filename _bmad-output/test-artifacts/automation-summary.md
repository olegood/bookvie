---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-22'
storyId: '20.3'
storyKey: '20-3-finished-thumbnails-get-the-mini-stamp'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-20-3-finished-thumbnails-get-the-mini-stamp.md (Intent, I/O matrix, Review Findings with its Rejected list, Triage Log, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-20-3-finished-thumbnails-get-the-mini-stamp.md
  - _bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md (Story 20.3)
  - _bmad-output/implementation-artifacts/deferred-work.md (spec-20-3 entries)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/playwright.config.ts, backend/tests/conftest.py
  - knowledge: test-levels-framework, test-priorities-matrix, data-factories, selective-testing, ci-burn-in, test-quality, fixture-architecture, network-first, playwright-cli
---

# Automation Summary: Story 20.3 Finished thumbnails get the mini stamp

## Step 1: Preflight and context

- HEAD gate: `git show HEAD:…/sprint-status.yaml` gives `20-3-finished-thumbnails-get-the-mini-stamp: done` (review commit `c3b02b9`). The working tree was clean.
- Stack: fullstack. `frontend/` is React + Vite with Playwright, and `backend/` is Python with pytest. Framework present: `frontend/playwright.config.ts` (Chromium only) and `backend/tests/conftest.py`.
- Mode: BMad-integrated, from the story spec, its ATDD checklist and the Epic 20 test leaves.
- Config:
  - `tea_use_playwright_utils: false`, and the package isn't installed.
  - `tea_use_pactjs_utils: false`. There are no Pact artifacts, so the contract branch is closed.
  - `tea_browser_automation: auto`.
- Knowledge:
  - the six core fragments;
  - `fixture-architecture` and `network-first`, the traditional Playwright patterns;
  - `playwright-cli`.
- Inputs named for this step:
  - **The build review's deferral:** `CoverThumb`'s typeset re-ink clamp at 100% (`deferred-work.md`, "build-auto review of spec-20-3").
  - **The code review's Rejected list** (2026-12-22), for gaps worth a leaf: A3+B10 (at scale 1 the navy count can't tell the word from the rules), and E3+B1 (the frame's corners), which is cosmetic.
  - **The build's Residual risks:** the mini word's baseline, which the review probed and settled, and the race in `statsAxeViolations`'s blanking, which is deferred as unverified.

## Step 2: Targets and coverage plan

**How the targets were found.** There was no browser exploration: `playwright-cli` isn't installed. The targets come from:
- the code;
- the ATDD checklist's eight "Green-phase follow-ups";
- the build review's deferral;
- the code review's Rejected list.

Every target is a question about rendered pixels or the DOM, so the level is e2e, in Chromium at device scale 2 like every Epic 20 thumbnail leaf. Nothing here is pure logic. `finishedLook` already has unit leaves from 20.1, and the backend views didn't change.

**New file:** `frontend/e2e/finished-thumbnails-automate.spec.ts`. It sits beside the ATDD spec and uses the seeds and helpers in `e2e/finished-thumbnails.ts` and `e2e/finished.ts`.

| # | Target | Source | Level | Priority |
|---|---|---|---|---|
| 1 | A coverless thumbnail re-read at 100% keeps its line inside the typeset box: its top rows inside the border are the line, and everything below is the full `spineColor` (the `min(…, 100% - 2px)` clamp in `CoverThumb.module.css` `.reink`) | build review deferral | e2e | P2 |
| 2 | axe finds nothing on a sequence page with stamped rows, light and dark, and a row's thumbnail adds no image | checklist AC-7 follow-up | e2e | P2 |
| 3 | The mini stamp's markup is the same in `Cover` at `thumb` (Up next) and in `CoverThumb` (a Stats picture row and a typeset row) | checklist AC-4 follow-up; spec Always ("the markup is identical in every host") | e2e | P2 |
| 4 | The mini stamp's word paints on its own, apart from its rules: navy in light and `CanvasText` under forced colors, at scale 2 | review A3+B10 (the scale-1 floor can't tell the word from the rules) | e2e | P2 |
| 5 | A held, finished Up next picture (`Cover` at `thumb`): while loading, the img is named and 44×64 with no stamp and no gray; once loaded, it is grayed and stamped once | checklist AC-5 follow-up | e2e | P3 |

**Already covered, so not automated again** (the checklist line gets ticked or retired):
- **AC-1, a suggestion re-read at 40%:** the review's patch in `finished-thumbnails.spec.ts` AC-1 (its `noMain` block).
- **AC-2, a typeset re-read thumbnail:** the build's leaf `finished-thumbnails.spec.ts:570`, at 30% and 70%.
- **AC-7:** the full check re-ran `app-shell.spec.ts:242` and `stats-finished.spec.ts:512`.
- **AC-8:** this run's full check.

**Retired as duplicate coverage.** Each is the same component and the same CSS classes as a host a leaf already pins. The host only passes `finished` and `percent`, and the leaves that pin those props are AC-1 to AC-3.
- **AC-1, Up next in dark:** the dark wash on `FinishedCover` is pinned at `CoverThumb` by AC-2 and at `Cover` `main` by 20.2's automate.
- **AC-3, a sequence in dark, and a sequence row whose file fails:** `CoverThumb`'s failed-file and dark paths are pinned on Stats by AC-2.
- **AC-5, a held sequence row:** `CoverThumb`'s held load is pinned by AC-5 on Stats.
- **AC-6, Home's Up next line under forced colors, and sequence rows under forced colors:** `.reinkLine` under forced colors is pinned by AC-6 (Thinking in Systems) and 20.2's AC-9 (the Main book card). `CoverThumb` under forced colors is pinned by AC-6.

**Scope:** selective. Five leaves close the gaps the review and the checklist named. Each one is to be seen failing under a mutation of the code it guards, then reverted by hand.

**Helper reuse:**
- `wordInk`, local to `finished-covers-automate.spec.ts`, moves to `e2e/finished.ts` (beside `stampsOver` and `pixelsIn`), so targets 4 and 20.2's AC-9 share one copy.
- Everything else is imported: `coverServer`, `holdCover`, `coverLoaded`, `ownRect`, `ratioOf` and the seeds from `finished-covers.ts` and `finished-thumbnails.ts`; `finishedLink` and `thumbRect` for the Stats rows; `bookRow` and `sequenceUrl` from `sequences.ts`; `twoFrames` from `finish-moment.ts`.

## Step 3: Generation

- **Execution mode:** `auto` was requested (config), with the probe on. Subagents are supported and agent teams are not, so the mode resolved to `subagent`.
- **Workers:** Worker B (E2E) ran alone. Worker A (API) and Worker B-backend weren't launched: Story 20.3 changes no backend, view or schema (its spec's Never list), and every target is a rendered pixel, so neither had a candidate (duplicate coverage guard).
- **Output:** the worker's JSON went to the session scratchpad (`tea-automate-e2e-tests-20-3.json`), not `/tmp`.
- **Playwright:** the worker ran none. The parent ran every leaf, one Playwright run at a time.

## Step 3C: Aggregation

**File created:** `frontend/e2e/finished-thumbnails-automate.spec.ts` (237 lines), with 5 tests:
- T1 [P2] AC-2 (`:57`): a coverless thumbnail re-read at 100% keeps its reink-line inside the typeset box. Good Omens is re-read at 330 of 330 on Stats.
  - The rows just inside the top border are `spine-edge`.
  - A column 3px in is full olive below the line, skipping the turned stamp's rows. The worker read points every 0.5px rather than `coverColumn` + `measureFill`, because the 41px-wide turned mini stamp crosses that column.
- T2 [P2] AC-7 (`:105`): a sequence page (`RUST_SHELF`) with three stamped thumbnails.
  - axe finds nothing in light or dark.
  - No row and no list item exposes an image, though the re-read row draws two `img` elements.
- T3 [P2] AC-4 (`:138`): the mini stamp's `outerHTML` is the same on Up next's `Cover` and on two Stats `CoverThumb` rows (a picture and a typeset cover). It is pinned as the mini size (39.5×12.5), so the comparison isn't vacuous.
- T4 [P2] AC-4 (`:182`): the mini stamp's word paints apart from its rules, navy in light and `CanvasText` under forced colors (`wordInk`, a floor of 12).
- T5 [P3] AC-5 (`:207`): a held, finished Up next picture (`Cover` at `thumb`).
  - While held: a named 44×64 `img` that hasn't loaded, no stamp, one `img` in the pane, and `filter: none`.
  - Once loaded: 44×64, `filter` equal to DESIGN.md's `cover-filter`, and stamped once.

**Measured for T4:** the mini word's own ink at scale 2 on a Stats row is 29 in both navy and `CanvasText`. A word that doesn't paint gives 0 (mutation 4 below). The floor is `MINI_WORD_INK = 12`.

**Retitled:** T4 came from the worker titled "AC-9", copied from 20.2. Story 20.3's ACs run to AC-8 and the mini stamp is AC-4, so it now says AC-4.

**Helpers**
- **Moved:** `wordInk(item, ink, tolerance)`, from `finished-covers-automate.spec.ts` into `e2e/finished.ts`, unchanged. Both automate specs now import the one copy. The move left `Locator`, `pixelsIn` and `Rgb` unused in 20.2's spec, so they were dropped; nothing else there changed. `finished.ts` now imports `twoFrames` (`finish-moment.ts`) and `near` (`tile-marks.ts`), with no import cycle.
- **Added:** `MINI_WORD_INK` (spec-local), the mini word's floor. `MINI_NAVY` counts the rules too.
- **Reused:**
  - `coverServer`, `coverLoaded`, `holdCover`, `ownRect`, `PORTRAIT` (`finished-covers.ts`);
  - `expectMiniStamped`, `thumbRect`, `GOOD_OMENS`, `HOME_SHELF`, `RUST_*`, `STATS_ALL_TIME`, `STATS_SHELF` (`finished-thumbnails.ts`);
  - `spineEdge`, `stampInk`, `stampsOver` (`finished.ts`);
  - `finished` (`bookcase.ts`);
  - `systemColor` (`dev-mode.ts`);
  - `twoFrames` (`finish-moment.ts`);
  - `sizeOf`, `stopAndRemove`, `upNextPane` (`home.ts`);
  - `AXE_TAGS`, `coverImage`, `designComponentValue` (`library.ts`);
  - `bookList`, `bookRow`, `LEARN_RUST`, `listTitles`, `sequenceUrl` (`sequences.ts`);
  - `finishedLink`, `finishedLinks` (`stats.ts`);
  - `near`, `OLIVE`, `rgbOf` (`tile-marks.ts`);
  - `pixelsAt` (`typeset-covers.ts`).

**Fixtures:** none needed. Each leaf seeds its own server with `coverServer` and stops it in `finally`.

**Totals:** 5 new e2e tests (P2 4, P3 1). No unit or backend tests.

## Step 4: Validation and summary

**Runs (all in this session):**
- `finished-thumbnails-automate.spec.ts` and `finished-covers-automate.spec.ts` together: 13 of 13 passed. That is the 5 new leaves, plus 20.2's 8 with the moved `wordInk`.
- `tsc -b`, oxlint and Prettier are clean on the three changed e2e files.

**Mutations.** Each one was applied to `frontend/src`, run against its leaf, then restored by a script that writes the original text back. `git status` shows no `frontend/src` change.

| Leaf | Mutation | Failed at |
|---|---|---|
| T1 `:57` | `CoverThumb.module.css` `.reink` `height: var(--reink-level)` (no clamp) | "Good Omens' top rows: 107,142,35" |
| T2 `:105` | `CoverThumb.tsx`: the picture's `.thumb` without `aria-hidden`, and its `img` without `alt=""` | the axe list: axe reported violations where the leaf expects none |
| T3 `:138` | `Cover.tsx` `stamp = 'full'` at `thumb` | `width` "118", expected "39.5" |
| T4 `:182` | `.mini .word { fill: transparent }` | "the navy word", 0 against a floor of 12 |
| T4 `:182` | the same, only under forced colors | the word's fill, not `CanvasText` |
| T5 `:207` | `FinishedCover.tsx` without its `!props.loaded` guard | "no stamp while held", 1 stamp |
| T5 `:207` | `Cover.tsx` grays the img before it loads | `filter` "grayscale(1)", expected "none" |

A first T2 mutation didn't fail the leaf: `role="img"` on the stamp, with the picture's `.thumb` unhidden. The stamp still sits inside `FinishedCover`'s own `aria-hidden` layer, so it stayed hidden. The thumbnail has three layers of hiding (`CoverThumb`'s span, the layer, the svg), and T2 fails once the thumbnail itself is exposed.

**Full check:** `caffeinate -i npm run check`, exit 0: 3,130 pytest, 545 unit (0 skipped), 1,296 e2e (1,291 + 5), smoke.

**Checklist validation:**
- Framework ready, and the coverage mapped (Step 2).
- No `test.only`, `test.skip`, `fixme`, `waitForTimeout`, `data-testid` or `console.log` in the new spec or in `finished.ts`.
- Every leaf seeds and stops its own server.
- No browser session was left open: `playwright-cli` isn't installed.
- No temporary artifacts in the tree. The worker's JSON and the mutation script live in the session scratchpad.
- No production file changed (`git diff --name-only` lists only `frontend/e2e/` and the records).

**ATDD checklist:** `atdd-checklist-20-3-…md` has 0 `[ ]` left.
- Six green-phase lines are ticked. AC-1, AC-2, AC-4, AC-5, AC-7 and AC-8 each name the leaf that proves them, and AC-1 and AC-5 also retire their duplicate halves.
- Two are retired as duplicate coverage: AC-3 and AC-6.
- The six implementation lines are ticked with the code and the ATDD leaves that pin them.

**Deferred work:** the build review's "`CoverThumb`'s typeset re-ink clamp at 100%" entry now has a `resolved:` line naming T1 and its mutation. Nothing new was deferred, and no production defect was found.

**Assumptions and risks:**
- T4's floor (12) rests on one measurement (29) on a Stats row at scale 2. The rules no longer count, because `wordInk` compares the stamp with and without its word.
- T1 reads points rather than `coverColumn`, because the turned mini stamp crosses the column 3px in. It skips the stamp's rectangle ±0.5px and needs more than 60 points.
- Still deferred, and not this run's: the code review's restore flake (`restore-automate.spec.ts:133`) and the race in `statsAxeViolations` (unverified). The restore flake didn't recur in this run's full check.

**Next:** Story 20.3 closes Epic 20. Next comes the Epic 20 retrospective (`bmad-retrospective`). The epic's trace and gate (`bmad-testarch-trace`) and the spine reconciliation then come before Epic 21's first story (AGENTS.md "Epic boundaries").
