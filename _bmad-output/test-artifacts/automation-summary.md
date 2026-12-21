---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-21'
storyId: '20.1'
storyKey: '20-1-finished-spines-step-back'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-20-1-finished-spines-step-back.md (Intent, I/O matrix, Review Findings, Triage Log, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-20-1-finished-spines-step-back.md
  - _bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md
  - _bmad-output/planning-artifacts/epics.md (### Story 20.1, Epic 20 gate)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/playwright.config.ts, backend/tests/conftest.py
  - knowledge: test-levels-framework, test-priorities-matrix, data-factories, selective-testing, ci-burn-in, test-quality, fixture-architecture, network-first, playwright-cli
---

# Automation Summary: Story 20.1 Finished spines step back

## Step 1: Preflight and context

- **Gate:** HEAD's `sprint-status.yaml` says `20-1-finished-spines-step-back: done` (review commit `89e2891`); the tree was clean.
- **Stack:** `fullstack` (auto). Playwright (`frontend/playwright.config.ts`, Chromium only), `node --test` unit leaves under `frontend/src`, pytest (`backend/tests/conftest.py`).
- **Mode:** BMad-Integrated: the story spec, its ATDD checklist, the Epic 20 test-leaves doc and the review's findings.
- **Config flags:** `tea_use_playwright_utils: false` (traditional patterns), `tea_use_pactjs_utils: false`, contract testing not relevant (no Pact artifacts), `tea_browser_automation: auto`.
- **Knowledge fragments:** test-levels-framework, test-priorities-matrix, data-factories, selective-testing, ci-burn-in, test-quality, fixture-architecture, network-first, playwright-cli.

## Step 2: Targets and coverage plan

Scope: **selective**. The ATDD leaves (17) and the gate-named edits cover AC-1 to AC-17, and the review added the 0% and Up next segment leaf. This run fills the green-phase follow-ups of the ATDD checklist and the gaps the review left open (V1, B4, B8), at the lowest level that can catch each one.

| # | Target | Level | Priority | Source |
|---|---|---|---|---|
| T1 | `momentLook`: each stage, first finish or re-read, maps to base, level, faded and motion (AR107, "one mapping function") | unit (`node --test`) | P1 | checklist AC-16 follow-up; review B4 |
| T2 | `HomeMainBook.finished` is `False` for a never-finished Main book; a finished Book paused in Up next carries `finished: True` and its percent | pytest | P1 | review B8 |
| T3 | A finished Book started from On the side at its last page: after **Done**, until the new entry is there, its segment keeps its full-color re-ink (the review build's `fromReinkPercent: lastPageMain.percent`) | e2e | P2 | review V1 |
| T4 | Home's slice in dark: a re-read Main spine re-inked to 12% under the line, faded toward the dark wall above | e2e | P2 | checklist AC-6 follow-up |
| T5 | The From cover dot of a finished Book with a cover shows `spineColorFromCover` at full strength | e2e | P3 | checklist AC-9 follow-up |
| — | `app-shell.spec.ts:242` "nothing animates on load", re-run with the fade shipped | e2e (existing) | P1 | checklist AC-16 follow-up |
| — | AC-4 source guard (no surface reads `role`/`currentPage`/`pagesRead` for the look): retired, see Step 4 | — | — | checklist AC-4 follow-up |

No browser exploration: the surfaces and their selectors are already pinned by the story's leaves, and the e2e helpers (`finished.ts`, `sequence-bar.ts`, `finished-spines.spec.ts`'s spine readers) read them. No API contract tests (no Pact).

## Step 3: Generation

- **Execution mode:** requested `auto` (config), probe on; subagents supported, agent teams not; resolved `subagent`. Worker A (API: the view facts, pytest) and Worker B (E2E, and the one frontend unit leaf) ran in parallel. Worker B-backend was not launched: its only candidate, the view facts, is a view-level check that Worker A covers (duplicate coverage guard). Worker outputs went to the session scratchpad instead of `/tmp` (this environment's rule), as `tea-automate-api-tests-20-1.json` and `tea-automate-e2e-tests-20-1.json`.
- **Workers ran no Playwright;** the parent ran every e2e leaf, one Playwright run at a time.

## Step 3C: Aggregation

**Files created:**
- `backend/tests/test_finished_facts_automate.py`: 2 tests (P1), T2.
- `frontend/src/lib/useFinishMoment.test.ts`: 3 tests (2 P1, 1 P2), T1.
- `frontend/e2e/finished-automate.spec.ts`: 3 tests (2 P2, 1 P3), T3 to T5.

**Files changed (helpers moved for reuse, no assertion changed):**
- `frontend/e2e/sequence-bar.ts`: `doneWithAGap(page, title, during?)` moved here from `home-sequence-follow-ups.spec.ts`, with an optional `during` step run in the held gap (T3 needs to read the segment there). It now imports `twoFrames` from `finish-moment.ts`; no cycle.
- `frontend/e2e/home-sequence-follow-ups.spec.ts`: imports `doneWithAGap` instead of defining it; its three calls are unchanged.
- `frontend/e2e/finished.ts`: `MAIN_HEX`, `LEFT_HAND_REREAD` and `LEFT_HAND_NAME` moved here from `finished-spines.spec.ts` (T4 seeds the same re-read).
- `frontend/e2e/finished-spines.spec.ts`: imports those three instead of defining them.

**Helpers added:** none. Two were moved and one gained an optional parameter, as the reuse rule asks (`_bmad/custom/bmad-testarch-atdd.toml`). Reused as they are: `fillAt`, `fadedPaintAt`, `FADED_ACROSS`, `finishDialog`, `rustShelf`, `sequencePane` (`sequence-bar.ts`); `finished`, `spine`, `spineColumn`, `measureFill`, `hasMainMarker` (`bookcase.ts`); `fadedFill`, `fadedRgb` (`finished.ts`); `sliceSpine`, `startDialog`, `LEFT_HAND` (`home.ts`); `attachCover` (`intents.ts`); `openEdit`, `designColor`, `rgbOf` (`library.ts`); `near` (`tile-marks.ts`); and `_library`, `DUNE`, `LEFT_HAND`, `PIRANESI` from `test_finished_facts.py` with `api_client` from `tests/helpers.py`.

**Totals:** 8 new tests: unit 3, backend 2, e2e 3. By priority: P1 4, P2 3, P3 1.

## Step 4: Validation and summary

**Runs in this session:**
- `node --test src/lib/useFinishMoment.test.ts`: 3 passed.
- `uv run pytest tests/test_finished_facts_automate.py tests/test_finished_facts.py`: 6 passed. `ruff format --check` and `ruff check` pass.
- `npx playwright test e2e/finished-automate.spec.ts e2e/finished-spines.spec.ts e2e/home-sequence-follow-ups.spec.ts e2e/app-shell.spec.ts`: 54 passed (the three new leaves, the specs whose helpers moved, and `app-shell.spec.ts:242` "nothing animates on load").
- Prettier on every changed frontend file, `tsc -b` and oxlint: clean.
- Full check: `caffeinate -i npm run check` from the repo root, exit 0: 3,130 pytest, 545 unit (0 skipped), 1,262 e2e, smoke passed (each count up by this run's 2, 3 and 3).

**Each new leaf seen red** (a temporary edit to the production file, restored from a saved copy; `git status` showed the file unchanged after each):
- T1: `faded` made true at `full` too in `momentLook` → 2 of 3 unit tests fail.
- T2: `_main_book`'s `finished` hard-coded to `True` → the never-finished Main book test fails.
- T3: the last-page start's `fromReinkPercent: lastPageMain.percent` removed (`HomePage.tsx:357`) → the leaf fails in the gap, re-ink share `0` (expected `> 0.97`).
- T4 and T5: not probed. T4's criterion can fail (it also asserts the pixel above the line is *not* the light-theme faded color), and T5 compares the dot with both the full and the faded color.

**Quality checks:** no hard waits, no conditionals, no `.only` or skips; role and name selectors; seeds through the seeded server; every assertion compares the app's output with a value it could miss. The e2e file has a `describe` group and `[P2]`/`[P3]` names that state the behavior.

**ATDD checklist:** the green-phase follow-ups are resolved: AC-6, AC-9, AC-11 and AC-16 ticked, and AC-4's source guard retired (the review check it allows ran twice; a text scan can't tell the unfinished Main fill's `role` read from a look read). The implementation checklist is ticked against the leaves that prove each line. Remaining `[ ]` lines: 0 (`grep -cF '[ ]'`).

**Production defects:** none found. No file outside the tests and this step's records changed.

**Assumptions and risks:**
- T3's gap is the one `doneWithAGap` holds (the `sequences` view held until the home view shows "No Main book."); a regression that only shows in a shorter gap would not be seen.
- The review's other open note stays open: `home-sequence.spec.ts`'s 50 ms `asyncFill` poll could miss the full-color window on a very slow machine (spec, Residual risks).

**Next:** Story 20.2 (`bmad-testarch-atdd`), after the Epic 20 rules in AGENTS.md: this story didn't close the epic, so no retrospective yet.
