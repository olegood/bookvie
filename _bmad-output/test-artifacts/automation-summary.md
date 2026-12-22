---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-22'
storyId: '20.2'
storyKey: '20-2-finished-covers-go-gray-and-stamped'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-20-2-finished-covers-go-gray-and-stamped.md (Intent, I/O matrix, Review Findings with its Rejected list, Triage Log, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-20-2-finished-covers-go-gray-and-stamped.md
  - _bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md
  - _bmad-output/planning-artifacts/epics.md (### Story 20.2, Epic 20 gate)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/playwright.config.ts, backend/tests/conftest.py
  - knowledge: test-levels-framework, test-priorities-matrix, data-factories, selective-testing, ci-burn-in, test-quality, fixture-architecture, network-first, playwright-cli
---

# Automation Summary: Story 20.2 Finished covers go gray and stamped

## Step 1: Preflight and context

- HEAD gate: `git show HEAD:…/sprint-status.yaml` gives `20-2-finished-covers-go-gray-and-stamped: done` (review commit `4743e30`); the working tree was clean.
- Stack: fullstack (`frontend/` React + Vite with Playwright, `backend/` Python with pytest). Framework present: `frontend/playwright.config.ts` (Chromium only), `backend/tests/conftest.py`.
- Mode: BMad-integrated, from the story spec, its ATDD checklist and the Epic 20 test leaves.
- Config: `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false` (no Pact artifacts; contract branch closed), `tea_browser_automation: auto`.
- Knowledge: the six core fragments, `fixture-architecture` and `network-first` (traditional Playwright patterns), `playwright-cli`.
- Inputs from the code review (2026-12-22): four gaps it rejected as more than a direct correction and named for this step: V2 (a re-read at 100%), B5 (the stamp's word painting, the forced-colors word first), B6 (the word's box inside the inner rule) and B3 (the re-ink copy arriving with the gray). Plus the build's Residual risks: the stamp's 1.5px paper halo, and a broken file at the 44×64 `Cover` size.

## Step 2: Targets and coverage plan

Browser exploration: `playwright-cli` is not installed, so the targets come from the code, the 11 ATDD leaves, the gate-named leaves and the code review's Rejected list. Every target is a rendered-pixel or DOM-geometry question, so the level is e2e (Chromium at device scale 2, as every Epic 20 cover leaf). Nothing here is pure logic: `finishedLook` already has unit leaves from 20.1, and the backend views are unchanged.

New file: `frontend/e2e/finished-covers-automate.spec.ts`, beside the ATDD spec, with the seeds and helpers of `e2e/finished-covers.ts`.

| # | Target | Source | Level | Priority |
|---|---|---|---|---|
| 1 | A re-read at 100% keeps its 2px line inside the visible cover, on a picture tile and a typeset tile (the `min(…, 100% - 2px)` clamp) | review V2 | e2e | P2 |
| 2 | The stamp's word paints: hiding the `text` removes navy pixels in light and CanvasText pixels under forced colors | review B5 | e2e | P2 |
| 3 | The word's box sits inside the inner rule, horizontally centered | review B6, build residual risk | e2e | P3 |
| 4 | The 1.5px paper halo paints just outside the turned paper's edge | build residual risk, ATDD question 6 | e2e | P3 |
| 5 | On a held re-read tile, the re-ink copy is in the DOM and complete in every frame that shows the grayed picture | review B3 (DOM half only: a decode can't be seen from a frame callback) | e2e | P3 (dropped in Step 4: it couldn't fail) |
| 6 | The re-ink in dark: a picture washed toward the dark wall above the dark line, a typeset fill faded toward the dark wall | ATDD green-phase AC-2 | e2e | P2 |
| 7 | `Cover` at `thumb`: an Up next thumbnail held in flight keeps its `img`, name and 44×64; a broken file falls back to the small placeholder with no `img` | ATDD green-phase AC-5, build residual risk | e2e | P2 |
| 8 | A re-read Main book with no cover and with a broken file: the placeholder, stamped, with no re-ink | ATDD green-phase AC-6 | e2e | P2 |
| 9 | Home's re-ink line is CanvasText under forced colors | ATDD green-phase AC-9 | e2e | P2 |

Scope: selective. Each row is a branch or a risk that no existing leaf reaches. The ATDD checklist's other open lines are checked against existing leaves and the full check: AC-9's bar and hairline halves (`catalog-tile-marks.spec.ts`, the forced-colors leaf), AC-10's three re-runs and AC-11's `npm run check`.

## Step 3: Generation

- **Execution mode:** `auto` requested (config), probe on; subagents supported, agent teams not; resolved `subagent`. Worker B (E2E) ran alone. Worker A (API) and Worker B-backend weren't launched: Story 20.2 changes no backend, view or schema (its spec's Never list), and every target is a rendered pixel, so neither had a candidate (duplicate coverage guard). The worker's output went to the session scratchpad (`tea-automate-e2e-tests-20-2.json`), not `/tmp`.
- **The worker ran no Playwright;** the parent ran every leaf, one Playwright run at a time.

## Step 3C: Aggregation

**File created:** `frontend/e2e/finished-covers-automate.spec.ts` (407 lines), 8 tests:
- T1 [P2] AC-2 a re-read at 100% keeps its reink-line inside the visible cover (picture and typeset).
- T2 [P2] AC-9 the stamp's word paints on its own, apart from its rules, navy in light and CanvasText under forced colors.
- T3 [P3] AC-8 the word sits inside its inner rule, centered on the viewBox.
- T4 [P3] AC-1 the 1.5px paper halo paints just outside the turned paper, with the washed gray beyond it.
- T6 [P2] AC-2 the re-ink in dark.
- T7 [P2] AC-5 an Up next thumbnail keeps its named 44×64 `img` while loading; a broken file falls back to the 44×64 placeholder.
- T8 [P2] AC-6 a re-read Main book at 40% with no cover or a broken file shows the stamped placeholder, with no re-ink.
- T9 [P2] AC-9 under forced colors the Main book card's re-ink line is CanvasText.

**Dropped:** T5 (review B3, the re-ink copy in every frame that shows the gray). The worker extended `recordTileFrames` with a `reinked` field for it; both were removed (see Step 4).

**Helpers added (spec-local):** `spineEdge(name)`, the reink-line's color as an `Rgb` from DESIGN.md (`finished-spines.spec.ts`'s local `spineEdge` returns a CSS string, and no shared module exports the `Rgb`); `wordInk(item, ink, tolerance)`, which compares two reads of one stamp with and without its word (no helper compares two reads of one rectangle); `UP_NEXT_SHELF` (Emma Main, Kindred Up next, without `COVER_SHELF`'s finished Books). **Reused:** `coverServer`, the shelves and Books, `holdCover`, `coverLoaded`, `ownRect`, `centerOf`, `ratioOf`, `stampTurn`, `expectStampedPlaceholder` (`finished-covers.ts`); `stampsOver`, `stampInk`, `pixelsIn`, `coverColumn`, `washedGrayRgb`, `fadedRgb`, `Stamp` (`finished.ts`); `measureFill`, `finished` (`bookcase.ts`); `boxFacts`, `pixelsAt` (`typeset-covers.ts`); `lookOf`, `near`, `OLIVE`, `PURPLE`, `SPINE_LABEL_STRIP`, `rgbOf` (`tile-marks.ts`); `openTiles`, `tileItemStarting`, `tileLinks`, `BROKEN_COVER` (`tiles.ts`); `mainBookCard`, `upNextPane`, `sizeOf`, `stopAndRemove` (`home.ts`); `systemColor` (`dev-mode.ts`); `twoFrames` (`finish-moment.ts`); `coverImage`, `designColor`, `rgbOf`, `SURFACE_INSET` (`library.ts`).

**Totals:** 8 new e2e tests: P2 6, P3 2. No unit or backend tests.

## Step 4: Validation and summary

**Runs.**
- `finished-covers-automate.spec.ts` alone: 8 passed; with `--repeat-each=3`, 24 passed. Two first-run failures were the leaves' own:
  - the 100% leaf sampled the typeset line inside the box's 4px rounded corner, so it now samples across the box's middle;
  - the frame leaf released the held file before any frame had been recorded (later dropped, below).
- `caffeinate -i npm run check` from the repo root, 2026-12-22: exit 0 (3,130 pytest, 545 unit with 0 skipped, 1,281 e2e, smoke). That is 1,273 e2e before this run plus the 8 new leaves.

**Each leaf fails without the code it guards.** Each mutation was a hand edit under `frontend/src`, reverted by the reverse edit (or by copying back the saved file), with `git diff --stat frontend/src` empty after each.

| Leaf | Mutation | Failure |
|---|---|---|
| T1 picture half | both `min(var(--reink-level), 100% - 2px)` → `var(--reink-level)` | `Dune's top 2px: 228,223,213` |
| T1 typeset half | `CatalogTiles.module.css` clamp only | `Good Omens' top rows: 107,142,35` |
| T2, T3 | `FinishedStamp.tsx` text `y="21"` → `y="40"` | `the navy word` received 3; `word bottom 43` > 27 |
| T4 | `.full` `box-shadow` → `none` | `halo: 118,117,115` |
| T6 | `.wash` color-mix on the light wall literal | `above the line: 118,117,115` |
| T7 broken half | `Cover.tsx` `onError` removed | "No cover" not found |
| T7 loading half | `Cover.tsx` draws the placeholder at `thumb` until loaded | the held `img` not found |
| T8 | `FinishedCover` draws the picture treatment on a placeholder too | `Good Omens lower part: 248,246,241` |
| T9 | `.reinkLine` under forced colors opts out (`forced-color-adjust: none`) | line 0 px |

**Dropped: T5 (review B3).** It passed against three mutations of the copy:
- a separate request (`src + '?copy'`);
- `loading="lazy"`;
- the copy mounted from an effect after the first commit.

The copy's URL is in the memory cache, React flushes the effect before the next animation frame, and a decode can't be seen from script. So the leaf couldn't fail, and it went with the `recordTileFrames` extension it needed. The gap is in `deferred-work.md` (automate of spec-20-2, 2026-12-22) with what would pin it: per-frame pixels from a CDP screencast.

**Observation, no defect.** `finished.module.css`'s forced-colors `.reinkLine { border-top-color: CanvasText }` is redundant. Removing it left T9 green, because the line doesn't opt out of forcing, so Chromium forces its border to CanvasText anyway. T9 pins the outcome. The leaf fails when the line opts out of forcing, which is the regression to fear. No production code was changed, and no defect was found.

**Checklist.** Framework ready. Coverage mapped to the ACs and the review's gaps. Network-first: every `holdCover` is set up before its `goto`. No hard waits, no flow conditionals, no `.only`, no skips. Each test seeds and stops its own server.

This repo's rules stand in for three generic items:
- no `data-testid`: leaves use accessible names, the stamp's word and positions, as every Epic 20 leaf does;
- seeded servers instead of faker data;
- no tests README or package.json scripts, since this repo keeps neither.

Playwright CLI isn't installed, so there were no browser sessions to clean up. The worker's output is in the session scratchpad.

**ATDD checklist.** All 12 open lines are resolved with this run's evidence: the 6 green-phase follow-ups and the 6 implementation lines. The remaining `[ ]` count (`grep -cF '[ ]'`) is 0. The checklist's stale line numbers into `finished-covers.spec.ts` stay as they are; the code review deferred them (B13).

**Helpers.** Three spec-local additions: `spineEdge`, `wordInk` and `UP_NEXT_SHELF` (Step 3C says why none existed). Nothing was added to a shared module, and the `recordTileFrames` extension was reverted with T5.

**Next.** Story 20.3 (`20-3-finished-thumbnails-get-the-mini-stamp`) is next in Epic 20. Its `Cover` at `thumb` will meet T7, which pins today's loading and broken-file behavior at 44×64 with no stamp. A finished thumbnail gains the mini stamp there, so 20.3's ATDD should read T7 and the AC-7 leaf. After 20.3: test automation, the Epic 20 retrospective, the trace and gate, and the spine reconciliation (which includes this story's AD-24 drift entries).
