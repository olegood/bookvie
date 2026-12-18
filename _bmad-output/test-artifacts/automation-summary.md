---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-18'
storyId: '19.1'
storyKey: '19-1-put-books-in-a-sequence'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-19-1-put-books-in-a-sequence.md (Intent, Always/Never, I/O matrix, ACs, Review Findings, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-19-1-put-books-in-a-sequence.md (Test Strategy, Green-phase follow-ups)
  - _bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md (Sequences, Add to sequence dialog), epics.md (UX-DR133)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - backend/bookvie/domain/{invariants,model,sequences}.py, intents/sequences.py, views/sequences.py
  - frontend/src/pages/{SequencePage,SequencesPage,AddBookPane}.tsx, components/{SequenceList,AddToSequenceDialog}.tsx and their CSS, lib/{sequences,useSequenceSaves,useIntentRequest}.ts, lib/useRemoveSequence.tsx
  - backend/tests/{test_sequences,test_invariants,builder}.py, frontend/e2e/{sequences,open-sequence,add-to-sequence,sequences-follow-ups}.spec.ts, frontend/e2e/sequences.ts, frontend/src/lib/sequences.test.ts
---

# Automation Summary: Story 19.1 Put Books in a sequence

## Preflight

- **Done at HEAD:** `sprint-status.yaml` at HEAD (`618de06`, the code review's commit) reads `19-1-put-books-in-a-sequence: done`, and the tree was clean. This session also finished that review after its own conversation was cleared: it recorded the result and committed it before this run began.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`, `backend/pyproject.toml`). **Frameworks:** pytest, node:test, Playwright (Chromium).
- **Mode:** BMad-Integrated.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_execution_mode: auto`. No CLI browser exploration: the pages and their roles were read from the specs and the source.

## Coverage plan

The ATDD leaves, the build's and the review's already cover the 31 criteria. This run took the checklist's 11 "Green-phase follow-ups", found which were still open, and added one boundary of the count.

| Target | Level | Priority | Test |
|---|---|---|---|
| AC-2: each of the six sequence rules fails under its own name, 8 cases; valid sequences pass | Unit | P1 | `backend/tests/test_invariants.py:602`, `:614` |
| AC-8: a Book on its last page, not finished, is 100% and still next; 299 of 300 pages is 99% | API | P2 | `backend/tests/test_sequences.py:698` |
| AC-24: 15 options scroll at 320px; Up from the first reaches **New sequence** and shows it; the buttons stay on screen | E2E | P1 | `frontend/e2e/sequences-automate.spec.ts:37` |
| AC-26: **Remove** and **Add** on a sequence removed elsewhere, 2 cases: the line in `alert`, Page not found, focus on the `h1` | E2E | P1 | `:75` |
| AC-26: **Remove sequence** on one already removed elsewhere ends on Sequences, "Removed *X*." | E2E | P1 | `:92` |
| AC-22: exactly 8 matches have no "more" line, 9 have one; "1 book matches." | E2E | P1 | `:109` |
| AC-19: a disabled arrow's glyph is `ink-tertiary` in both themes, `GrayText` under forced colors | E2E | P2 | `:136` |
| AC-30: at 1024px every title's column is at least 190px, beside **Resume** too; a long title stops at 2 lines | E2E | P2 | `:161` |

**Already covered, not repeated:** AC-13 (a re-read of an all-finished sequence), AC-16 (focus after the last card), AC-18 (statuses, covers), AC-20 (a drag down), AC-27 (failed rename and removal), and AC-30's long names and handle. The checklist names each one's test.

**Scope:** selective. **Generation:** sequential, in this session: seven small targets didn't justify subagents, so no temp JSON was written.

## Files

- **Added:** `frontend/e2e/sequences-automate.spec.ts` (7 tests).
- **Updated:** `backend/tests/test_invariants.py` (9 cases), `backend/tests/test_sequences.py` (1 test), the ATDD checklist, this summary.
- **ATDD checklist:** all 21 open lines ticked with their tests; `grep -cF '[ ]'` gives 0.
- **Production code:** none changed. The mutations below were reverted by the same script, and `git status` then listed only test files.
- **deferred-work.md:** unchanged. No production defect found.

## Helpers

- **Reused:** `sequence`, `sequenceId`, `sequenceUrl`, `listTitles`, `mainButton`, `addPane`, `sequenceDialog`, `removeDialog`, `nameField`, `storedSequences`, `SHELF`, `THREE_SEQUENCES` (`sequences.ts`); `search` (`bookcase.ts`), `systemColor` (`dev-mode.ts`), `sendIntent` (`intents.ts`), `bookId`, `designColor`, `detailButton`, `rgbOf` (`library.ts`); `LibraryBuilder.sequence`, `_fails`, `_passes`, `_sequences`, `_totals`.
- **Added:** none. `SEQUENCE_GONE` is a local string, as in `open-sequence.spec.ts`, and `BROKEN_SEQUENCES` is the new test's cases: `test_sequences.py`'s `BROKEN` holds raw JSON for whole files and doesn't name the rules.

## Validation

- `sequences-automate.spec.ts` three times over: 21 of 21 passed. `test_invariants.py` and `test_sequences.py`: 197 passed.
- **Mutations, backend:** renaming each of the six rules, and rounding the percentage to the nearest, each failed the matching test.
- **Mutations, client:** 10, each with a rebuild. Nine made a test fail: no height limit on the options, no focus on the `h1` when the page goes, no navigation after the removal, the "more" line at 8, a limit of 9, the disabled arrow's two colors, a third title line, the status always beside the buttons.
- **The one that survived:** `useSequenceSaves`' own announcement on unmount. `useIntentRequest.run` says the same line when the page has already gone, and that is the path these tests take.
- Prettier, `tsc`, oxlint and ruff: clean.
- `npm run check`, 2026-12-18, on the final tests: exit 0. pytest 2838 passed, unit 532 passed, e2e 1119 passed (none skipped), smoke ok. That is the review's 2828 and 1112 plus this run's 10 and 7.

## Assumptions and risks

- DESIGN.md says the dialog's list "scrolls beyond 320px". The list's own height is pinned at 320px; its box is 328px, with 4px on each side for the radios' focus ring.
- "About 200px" for a title is pinned as at least 190px. It measures 229px beside **Resume** and 323px elsewhere.

## Next

Story 19.2 can start: 19.1 isn't the epic's last story. The spine drift entries in `deferred-work.md` wait for the reconciliation before the next epic.
