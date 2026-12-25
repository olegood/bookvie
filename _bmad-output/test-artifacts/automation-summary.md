---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-25'
storyId: 'epic-20-retro-item-135'
storyKey: 'epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink.md (Intent, matrix, ACs, Review Findings with its Rejected list, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - knowledge, the headings and key points only (not the code examples): test-levels-framework, test-priorities-matrix, data-factories, selective-testing, ci-burn-in, test-quality, fixture-architecture, network-first, playwright-cli
---

# Automation Summary: Epic 20 retro item 135, hold a re-read's spine at its old re-ink

## Step 1: Preflight and context

- **HEAD gate:** a standalone spec with no `development_status` key. Its frontmatter at HEAD reads `status: 'done'` (review commit `b3f7bd1`), and the working tree was clean.
- **Session:** this run followed the code review in the same session. It re-ran every result it relies on.
- **Stack:** fullstack (React + Vite with Playwright, Python with pytest). The spec changes what Home's slice draws, so everything here is E2E.
- **Mode:** BMad-integrated, from the spec, its ATDD checklist and the review's findings.
- **Config:** `tea_use_playwright_utils: false`. `tea_use_pactjs_utils: false`, and nothing here concerns a contract.
- **Browser exploration:** skipped. The page already has helpers and leaves to work from.

## Step 2: Targets and coverage plan

**Already covered** in `frontend/e2e/finish-moment-fade.spec.ts`, the item 135 ATDD and build describes (no new leaf): AC-1 to AC-4, and the matrix's rows for a second save after Cancel, a dropped dialog, a last-page start, reduced motion, a home view that fails after **Done**, another finished spine, and a first finish. The review's patch pins where the fill starts.

**Added:** the paths the review rejected as code findings (B5, A2) because the code is right, but whose spine no leaf read.

| Target | Level | Priority | Why it was open | Leaf |
|---|---|---|---|---|
| A **Done** that couldn't save keeps the spine held behind the dialog, and the retry fills from 40% | E2E | P1 | No leaf had a re-read's finish fail | `:889` |
| A Finish dialog that can't open ends the hold: 100% at once, no motion | E2E | P2 | `home-sequence.spec.ts:223` reads only the segment there | `:926` |
| In no sequence, Cancel goes to 100% at once and a failed save stays at 40% | E2E | P2 | AC-3's leaf has a Book in a sequence; AC-1's reads only the held level | `:949` |

**Not added:** the three timing cases the review rejected as too rare (E1, E2, E3 with A1), since a leaf would pin behavior no one asked for; any pytest or unit leaf (no server change, and `finishedLook` is unchanged).

## Step 3: Generation

- **Execution mode:** `auto`, which resolves to `subagent` here. Generated in this session instead, sequentially: three leaves in one existing file, so a worker's hand-off would have cost more than it saved. No API or backend candidate.

## Step 3C: Aggregation and helpers

- **Helpers reused:** `fillStart`, `motions`, `recordSpineLevels`, `ringed`, `spineLevels`, `twoFrames`, `SPINE_COLOR` (`finish-moment.ts`), `failView`, `routeCouldntSave`, `COULDNT_SAVE` (`library.ts`), `finishDialog`, `savePage`, `sequencePane` (`sequence-bar.ts`), `mainBookCard`, `sliceSpine`, `LEFT_HAND` (`home.ts`), `fadedFill` (`finished.ts`), `FINISH_READING`, `UPDATE_PAGE` (`intents.ts`), `expect`, `test` (`fixtures.ts`), and the spec's own `levelsOf`, `ALONE_AT_132`, `REREAD_AT_96`, `TIS`, `TIS_SPINE`, `TIS_AT_LAST`, `HEX`, `FULL`.
- **Helpers added:** none.

## Step 4: Validation and summary

**Runs** (2026-12-25):
- The three leaves: 15 of 15 passed with `--repeat-each 5`. Prettier and `tsc -b` are clean.
- **Probe 1**, a failed **Done** releases the hold (a window event from `FinishDialog.tsx` to `HomePage.tsx`): only `:889` failed.
- **Probe 2**, a dialog that can't load doesn't call `onCancel` (`FinishDialog.tsx`): only `:926` failed, still at 40%.
- **Probe 3**, Cancel releases the hold only for a Book in a sequence (`HomePage.tsx`): only `:949` failed.
- Each probe ran all 14 item 135 leaves and was reversed by hand; `shasum -c` matched both files afterwards.
- **Full check:** `caffeinate -i npm run check` from the repo root, exit 0: pytest 3,133 passed, unit 545 passed, e2e 1,341 passed (1,338 before, plus these three), smoke ok.

**Quality:** no waits; each leaf has its own library folder. No production defect found, and no file outside the tests and these records changed.

**Known risk:** `home-sequence.spec.ts:262` is flaky without this item too (`deferred-work.md`); it passed in this run.

**ATDD checklist:** it has no checkbox lines, so 0 `[ ]` remain. Its "Left to the build or the automate step" list was already closed by the build's leaves.

**Next:** the `docs:` commit for the spine drift, `EXPERIENCE.md` and `epics.md`, before Epic 21's first story.
