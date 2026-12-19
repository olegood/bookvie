---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-18'
storyId: '19.2'
storyKey: '19-2-see-the-sequence-s-progress'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-19-2-see-the-sequence-s-progress.md (Intent, I/O matrix, Review Findings, Triage Log, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-19-2-see-the-sequence-s-progress.md (criteria, Green-phase follow-ups)
  - _bmad-output/implementation-artifacts/deferred-work.md (the story's entries)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/src/pages/HomePage.tsx, lib/{useFinishMoment,sequences}.ts, components/{SequenceBar,SequencePane,PaceCalculator,PageField,FinishDialog}.tsx
  - backend/tests/test_current_sequence.py, frontend/e2e/{sequence-bar,home-sequence,home-sequence-follow-ups}.spec.ts, frontend/e2e/sequence-bar.ts
  - resources/knowledge/test-priorities-matrix.md, test-quality.md (the opening sections)
---

# Automation Summary: Story 19.2 See the sequence's progress

## Preflight

- **Done at HEAD:** `sprint-status.yaml` at HEAD (`f1f6e25`, the code review's commit) reads `19-2-see-the-sequence-s-progress: done`, and the tree was clean.
- **Stack:** fullstack. **Frameworks:** pytest, node:test, Playwright (Chromium).
- **Mode:** BMad-Integrated.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_execution_mode: auto`. No CLI browser exploration: the pages were read from the specs and the source. Of the knowledge fragments, only the two listed above were read; the repo's own specs set the patterns.

## Coverage plan

The ATDD leaves, the build's tests and the review's already cover the 16 criteria. Of the checklist's 5 "Green-phase follow-ups", 3 were covered, 1 was covered in part (AC-4) and 1 was open (AC-16). The rest comes from the spec's residual risks and from reading the branches of Home's finish.

All tests are E2E, in `frontend/e2e/home-sequence-automate.spec.ts`: what was open is what Home shows around a finish. The server's one decision, `currentSequenceId`, has its 7 cases, and the words have their unit tests.

| Target | Priority | Test |
|---|---|---|
| AC-8: a refused **Done** leaves the segment waiting; the retry fills it once, from the same page | P1 | `:80` |
| AC-8: from p.0 the segment waits empty, with no line, and fills from the start | P2 | `:108` |
| AC-10: after **Cancel**, **Update** and **Done** change only the edge | P2 | `:130` |
| AC-16: a `sequences` refetch that fails during the visit leaves the pane at "5 of 5 Books", with no message; a later one replays nothing | P1 | `:155` |
| AC-13: in another tab the Book is taken out of the visited sequence, which is then emptied, then removed | P2 | `:189` |
| AC-14: a Main book finished in another tab plays nothing and isn't announced here | P1 | `:224` |
| AC-9: finished in another tab while its dialog is open: **Done** is refused, **Cancel** ends the hold | P2 | `:245` |
| AC-14: a finish that finds another Main book on Home starts no visit, then or later on that entry | P1 | `:272` |
| AC-6: an ordinary page save moves the segment at once, with no motion | P2 | `:304` |
| AC-4: with no Measured pace the field is empty, with no result, and the pages left still show | P2 | `:321` |

**Scope:** selective. **Generation:** sequential, in this session, so no temp JSON was written.

## Files

- **Added:** `frontend/e2e/home-sequence-automate.spec.ts` (10 tests).
- **Updated:** `frontend/e2e/sequence-bar.ts` and `home-sequence-follow-ups.spec.ts` (helpers moved, no assertion changed), the ATDD checklist, this summary. The follow-ups spec is 11 lines shorter above its tests, so line numbers the story spec cites for it are off by that much.
- **ATDD checklist:** all 12 open lines ticked with their tests; `grep -cF '[ ]'` gives 0.
- **Production code:** none changed. Each mutation below was reverted by the script that made it, and `git status` lists only test files and records.
- **deferred-work.md:** unchanged. No production defect found.

## Helpers

- **Moved, not new:** `refocus`, `fillAt`, `paintAt` and `HOME_VIEW`, from `home-sequence-follow-ups.spec.ts` to `sequence-bar.ts`, because the new spec needs them too. One "window regains focus" helper for every spec is still open in `deferred-work.md`.
- **Reused:** `asyncAt`, `rustShelf`, `savePage`, `finishDialog`, `sequencePane`, `sequenceBar`, `recordSegmentMotion`, `segmentMotions`, `spineFills` (`sequence-bar.ts`); the Books, `sequenceUrl`, `SEQUENCES_VIEW` (`sequences.ts`); `sendIntent` and the intent paths (`intents.ts`); `detailButton`, `failView`, `routeCouldntSave` and the pace calculator's locators (`library.ts`); `recordStatus`, `recordFillScrollY`, `twoFrames`, `mainBookCard`, `mainNav`, `finished`.
- **Added:** none shared. Three one-line shorthands are local to the new spec: `numbers`, as in `home-sequence.spec.ts`, `pressDone` and `finishesSaid`.

## Validation

- The final new spec 8 times over: 80 of 80 passed.
- **Mutations:** 11, each with a rebuild, all caught: the hold kept after **Cancel**; the fill from the saved page; a line at p.0; a failed refetch hiding the pane; the title from the hand-off; an empty numbers paragraph; a removed sequence falling back to `currentSequenceId`; the hand-off not dropped; a transition on every width change; the pages left only with a pace; a finish from another tab named in the pane.
- **Fixed on the way:** two tests first failed through a fault of their own. `paintAt` takes a screenshot, which ends a running fill, so a fill could end before it was recorded. Tests that count fills now wait for the record first, and tests that expect none check it before the screenshot.
- Prettier, `tsc` and oxlint: clean.
- `npm run check`, 2026-12-18, on the final tests: exit 0. pytest 2845 passed, unit 539 passed, e2e 1167 passed, smoke ok. That is the review's 1157 e2e plus this run's 10.

## Assumptions and risks

- **Not tested:** the gap that shrinks past about 90 to 110 Books in one sequence (the review rejected it as too unlikely), and another tab making a Book Main while the finish moment is still running (spine drift in `deferred-work.md`: the spine doesn't say which rule wins).
- While a Book finished in another tab still has its dialog open here, the test pins that the pane stays on its sequence, not what its segment shows meanwhile.

## Next

Story 19.3 can start: 19.2 isn't the epic's last story. The spine drift entries in `deferred-work.md` wait for the reconciliation before the next epic.
