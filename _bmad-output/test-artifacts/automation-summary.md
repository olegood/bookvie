---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-19'
storyId: 'epic-19-retro-item-125'
storyKey: 'epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md (Intent, I/O matrix, Review Findings, Triage Log)
  - _bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md
  - _bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md (E19-V1 to V4, E19-R1, R2)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/src/pages/HomePage.tsx, frontend/src/lib/useFinishMoment.ts
  - frontend/e2e/{home-sequence,home-sequence-follow-ups,home-sequence-automate,up-next-fill,up-next-fill-follow-ups}.spec.ts; backend/tests/{test_up_next_fill,test_sequences}.py
---

# Automation Summary: Epic 19 retro item 125, pin a finish that fills Up next on Home

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`5f021d9`, the code review's commit) reads `status: 'done'`, and the tree was clean. The item has no `development_status` key; its sprint entry is a retro action item.
- **Same session as the code review.** Every result below is from this step's own runs.
- **Stack:** fullstack. **Frameworks:** Playwright (Chromium), pytest, node:test. **Mode:** BMad-Integrated.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_execution_mode: auto`. No CLI browser exploration: the pages were read from the specs and the source. The generic knowledge fragments were not read; the repo's own specs set the patterns.

## Coverage plan

AC-1 to AC-3 are covered by the ATDD's tests and the review's additions. Open were paths of the same finish that earlier leaves drive only with a hand-chosen Up next, so that code which treats "the filled Book is in this sequence anyway" as a special case would pass.

| Target | Level | Priority | Test |
|---|---|---|---|
| AC-1: finished from Book detail, the moment waits for the `sequences` view, then plays once and says the new count | E2E | P1 | `home-sequence-follow-ups.spec.ts:729` |
| AC-1: the `sequences` view fails after **Done**: the spine plays alone, and a later fetch corrects the pane with no motion | E2E | P2 | `:754` |

**Scope:** selective. **Generation:** sequential, in this session, so no temp JSON was written.

**Written and dropped:** the filled Book started from Home's own button. It passed with both of `HomePage.tsx`'s visit-ending branches changed: the views refetch before the new history entry, so the branch that the AC-2 leaf guards has already ended the visit.

**No pytest target:** `UpNextPlan` covers the four sequence changes, and `test_sequences.py` pins their order, names, no-ops and untouched Readings.

## Files

- **Updated:** `frontend/e2e/home-sequence-follow-ups.spec.ts` (2 tests; no existing leaf changed), this summary.
- **ATDD checklist:** it has no open lines; `grep -cF '[ ]'` gives 0.
- **Production code:** none changed. **Defects found:** none.

## Helpers

- **Added:** none.
- **Reused:** `parked`, `finishOverACachedCopy` (local to the spec), `asyncAt`, `savePage`, `finishDialog`, `sequencePane`, `refocus`, `fillAt`, `segmentMotions`, `spineFills`, `failView`, `storedLibrary`, `twoFrames`.

## Validation

- The five item 125 leaves, 6 times over: 30 of 30 passed.
- **Mutations in `HomePage.tsx`**, each undone by reversing the edit (same checksum afterwards). Before these tests, all 68 leaves of `home-sequence*` and `up-next-fill*` passed with either one:
  - `settle` doesn't wait for the `sequences` view when its sequence is the current one: `:729` fails.
  - the segment plays after a failed `sequences` fetch when its sequence is the current one: `:754` fails.
- Prettier, `tsc`, oxlint, ruff: clean.
- `npm run check`, 2026-12-19, on the final tests: exit 0. pytest 3066 passed, unit 541 passed, e2e 1200 passed, smoke ok. That is the review's 1198 e2e plus this run's 2.

## Assumptions and risks

- **Not tested:** the filled Book started elsewhere while the 600 ms fill is still running. The build's review left it out too (its Intent 6).
- **Item 126** changes when a filled Book keeps the slot. It will change `UpNextPlan`'s `kept` line; these browser leaves keep the Book in its sequence, so they should stand.

## Next

Item 126 (a filled Book that left its sequence gives way) and item 128 (trace and gate Epic 19) were waiting for this item. Both are due before Epic 20's first story.
