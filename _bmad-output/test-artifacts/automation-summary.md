---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-19'
storyId: '19.3'
storyKey: '19-3-up-next-follows-the-sequence'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-19-3-up-next-follows-the-sequence.md (Intent, I/O matrix, Review Findings, Triage Log, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-19-3-up-next-follows-the-sequence.md (criteria, Green-phase follow-ups)
  - _bmad-output/planning-artifacts/epics.md (Story 19.3)
  - _bmad-output/implementation-artifacts/deferred-work.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - backend/bookvie/domain/up_next.py, the five intents that write Up next, views/shelf.py
  - frontend/src/lib/{useDetailSetUpNext,setUpNext,useOneClickFlow,announce}.ts, components/FinishDialog.tsx
  - backend/tests/{test_up_next_fill,test_up_next_rule,test_sequences,test_full_data_round_trip}.py, frontend/e2e/{up-next-fill,up-next-fill-follow-ups,set-up-next,pause}.spec.ts
---

# Automation Summary: Story 19.3 Up next follows the sequence

## Preflight

- **Done at HEAD:** `sprint-status.yaml` at HEAD (`1cacc92`, the code review's commit) reads `19-3-up-next-follows-the-sequence: done`, and the tree was clean.
- **Same session as the end of the review:** this session checked the review's patches, committed its record, and then ran this step. Every result below is from this step's own runs.
- **Stack:** fullstack. **Frameworks:** pytest, node:test, Playwright (Chromium).
- **Mode:** BMad-Integrated.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_execution_mode: auto`. No CLI browser exploration: the pages were read from the specs and the source. The generic knowledge fragments were not read; the repo's own specs set the patterns.

## Coverage plan

The ATDD leaves, the build's tests and the review's already cover the 17 criteria, and all 5 "Green-phase follow-ups" were done by the build. What was open: each of those tests finishes the Main book of a library seeded as it needs it, so nothing covered what the app's own steps and files lead to.

| Target | Level | Priority | Test |
|---|---|---|---|
| AC-1: the sequences and the flag through a real `GET /api/export` and restore, then a finish (2 cases) | API | P1 | `test_up_next_fill_follow_ups.py:61` |
| AC-4, AC-5: a sequence read to its end, each Book started from Up next | API | P1 | `:86` |
| AC-4, AC-11: a Book the fill put there, pushed out by another sequence's finish | API | P1 | `:105` |
| AC-4, AC-5, AC-11: sequences changed before the finish; the view says what it then does (10 cases) | API | P1 | `:205` |
| AC-10: the dialog cancelled and opened again after another tab's choice | E2E | P1 | `up-next-fill-automate.spec.ts:42` |
| AC-10: a refused date keeps the line and fills nothing | E2E | P1 | `:65` |
| AC-10: the dialog of a Book that isn't Main | E2E | P2 | `:90` |
| AC-10: titles with nowhere to break | E2E | P3 | `:119` |
| AC-12: a Pause on Book detail, then the offer on the same page | E2E | P1 | `:136` |
| AC-12: keeping the Book a fill put there | E2E | P1 | `:164` |
| AC-12: a parked Book that joins a sequence on this page | E2E | P2 | `:193` |
| AC-12: a press that another tab's start overtakes | E2E | P2 | `:210` |

**Scope:** selective. **Generation:** sequential, in this session, so no temp JSON was written.

## Files

- **Added:** `backend/tests/test_up_next_fill_follow_ups.py` (14 tests), `frontend/e2e/up-next-fill-automate.spec.ts` (8 tests).
- **Updated:** the ATDD checklist, `deferred-work.md`, this summary.
- **ATDD checklist:** all 14 open lines ticked with their tests; `grep -cF '[ ]'` gives 0.
- **Production code:** none changed. Each mutation below was reverted by the script that made it.

## Helpers

- **Reused:** pytest: `_shelf`, `_slot`, `_finish`, `_start`, `_send`, `_view`, `_doc` (`test_up_next_fill.py`), `_export` (`test_full_data_round_trip.py`), `api_client`, `post_restore`, `library_bytes`, `assert_invariants`. e2e: `asyncAt`, `rustShelf`, `savePage`, `finishDialog` (`sequence-bar.ts`), the Books and `sequenceDialog` (`sequences.ts`), `sendIntent` (`intents.ts`), `detailButton`, `holdRoute`, `watchStatus`, `statusSeen` (`library.ts`), `mainBookCard`, `storedLibrary` (`home.ts`), `twoFrames` (`finish-moment.ts`).
- **Added:** none shared. Local to the new spec: `setUpNext`, as in the story's other two specs, `dialogButton` and `markFinished`, which opens the dialog from the Book detail already on screen (`up-next-fill.spec.ts`'s `finishFromDetail` navigates and takes only the Main book).

## Defect found

One, severity low, older than this story (Story 4.4's settle): after a press of **Set as Up next** that another tab overtakes, the line can stay waiting and be said later, with focus moved. Logged in `deferred-work.md` under "automate of spec-19-3"; the code is unchanged and no failing test is kept.

## Validation

- The new e2e spec 5 times over: 40 of 40 passed.
- **Mutations:** 12, all caught: the dialog from a cached view; its line hidden by a field message; a fill from any finish; no wrap rule; a settle that speaks whatever the Book's role; the button offered in no sequence; a pause that counts as chosen; a fill that counts as chosen; an export without the choice; an export without the sequences; a Book in no sequence replaced; a chosen Book replaced.
- **Fixed on the way:** the settle mutation first stayed green, because the test read `status` before `announce`'s 100ms delay. It now checks that focus stayed, which moves first.
- Prettier, `tsc`, oxlint, ruff: clean.
- `npm run check`, 2026-12-19, on the final tests: exit 0. pytest 2946 passed, unit 541 passed, e2e 1189 passed, smoke ok, none skipped. That is the review's 2932 pytest and 1181 e2e plus this run's 14 and 8.

## Assumptions and risks

- **Not tested:** the dialog's line going out of date while it is open, beyond what `up-next-fill-follow-ups.spec.ts:64` pins (the spine defers the revision check), and a library upgraded on the installed app.

## Next

Story 19.4 can start: 19.3 isn't the epic's last story. The spine drift entries in `deferred-work.md` wait for the reconciliation before the next epic.
