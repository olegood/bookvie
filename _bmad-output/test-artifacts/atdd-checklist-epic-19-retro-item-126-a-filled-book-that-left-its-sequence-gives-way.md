---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-19'
storyId: 'epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way'
storyKey: 'epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way'
storyFile: '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way.md'
generatedTestFiles:
  - 'backend/tests/test_filled_up_next.py (new: 6 skipped leaves, 29 cases)'
  - 'frontend/e2e/filled-up-next.spec.ts (new: 2 skipped leaves)'
  - 'backend/tests/builder.py (the mark in a seed, and as_v6)'
  - 'backend/tests/test_up_next_fill.py (UpNextPlan keeps a record of the mark; its rule is unchanged)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way.md'
  - '_bmad-output/planning-artifacts/epics.md (AR97, AR98, UX-DR145 and Story 19.3, as amended 2026-12-19)'
  - '_bmad-output/test-artifacts/atdd-checklist-19-3-up-next-follows-the-sequence.md (format and precedent)'
  - '_bmad/tea/config.yaml, _bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'backend/bookvie: domain/up_next, model, invariants, store/migrations, views/shelf, the agent descriptions'
  - 'frontend/src/lib/setUpNext.ts, useDetailSetUpNext.ts; frontend/e2e/up-next-fill*.spec.ts, sequence-bar.ts, sequences.ts'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given a library or a backup from version 6 or older, when bookvie starts on it or restores it, then it is version 7 with the mark false and nothing else changed; and a version 7 file that breaks either invariant is refused.' }
  - { id: AC-2, idSource: supplied, text: 'Given every writer of Up next, when it runs, then the pointer, the flag and the mark are as the constraints say.' }
  - { id: AC-3, idSource: supplied, text: 'Given a Book that a fill put in Up next and that is in no sequence any more, when the Main book of a sequence with more to read is finished, then that sequence''s next Book is Up next and the earlier one is displaced, its Readings untouched.' }
  - { id: AC-4, idSource: supplied, text: 'Given a standalone or unmarked Book in no sequence in Up next, when the same finish is made, then it stays.' }
  - { id: AC-5, idSource: supplied, text: 'Given AC-3''s state, when the Finish dialog opens, then it names both Books; and the `book` view''s `upNextAfterFinish` is what the finish then does.' }
  - { id: AC-6, idSource: supplied, text: 'Given AC-3''s state, when Oleg opens the Book''s detail and presses **Set as Up next**, then the Book is chosen by hand, the button goes, and a later finish leaves it there. An unmarked Book in no sequence still has no button.' }
  - { id: AC-7, idSource: supplied, text: 'Given random intents, when `UpNextPlan` runs, then the pointer, the flag, the mark, the Main book and the sequences are the model''s.' }
  - { id: AC-8, idSource: supplied, text: 'Given the two tools, when their descriptions are read, then they are `epics.md`''s.' }
  - { id: AC-9, idSource: supplied, text: 'Given the whole suite, when `npm run check` runs, then it passes.' }
---

# ATDD Checklist: Epic 19 retro item 126, a filled Book that left its sequence gives way

## Preflight

- **Branch:** `master` at `8a377a4`, clean at the start. This run changed no git state.
- **Stack:** `fullstack`: pytest and Playwright (Chromium only).
- **Story:** a standalone spec through the story pipeline, `ready-for-dev`. Criteria AC-1 to AC-9 are used as supplied.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Generation Mode

AI generation, sequential, in this session, with no 4A or 4B subagent (19.3 precedent). Nothing to record: every control already ships. No knowledge fragment was loaded; the suite's own leaves and helpers set the patterns.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API | P0 | `backend/tests/test_filled_up_next.py:95` | a started version 6 library has the mark, false |
| AC-2 | API, 14 cases | P0 | `backend/tests/test_filled_up_next.py:242` | Up next, its flag and its mark after each writer |
| AC-3 | API, 5 cases | P0 | `backend/tests/test_filled_up_next.py:283` | Up next is the other sequence's next Book |
| AC-4 | API, 8 cases | P0 | `backend/tests/test_filled_up_next.py:377` | Up next, its flag and its mark are as before |
| AC-5 | E2E | P0 | `frontend/e2e/filled-up-next.spec.ts:38` | the dialog says "Rust Under the Hood becomes Up next. Systems Programming Basics returns to the catalog." |
| AC-6 | E2E | P0 | `frontend/e2e/filled-up-next.spec.ts:76` | **Set as Up next** is there, described by the hint |
| AC-7 | API, state machine | P0 | `UpNextPlan` in `backend/tests/test_up_next_fill.py`, run by `::test_ac9_p0_…` (until the build, a leaf of its own in `test_filled_up_next.py`) | after every step the mark is the model's, and the rest as today |
| AC-8 | API | P1 | `backend/tests/test_filled_up_next.py:403` | `finish_reading`'s description ends with the new sentence |
| AC-9 | Command | — | none | `npm run check`, the build's to show |

## What each leaf covers after its first assertion

- **AC-1.** Unchosen, chosen and empty Up next; the step alone changes nothing else and puts the mark right after the flag; `library.v6.bak.json`; a restore over a marked library; a version 5 file through the chain; a mark that survives a restore; both bad files refused at startup and on restore.
- **AC-2.** The fill over an empty and a parked slot; a finish that leaves the next Book there, parked or filled; a start that leaves it; a start, a pause and a choice over it; the choice, start, delete and finish of the Book itself; a take-out and a removed sequence, which leave it. Then the `book` view of every Book, and the generated type.
- **AC-3.** Taken out, sequence removed, paused, on the side: where the Book goes, its Readings untouched, nothing started.
- **AC-4.** Parked by a start, by a pause, and from a sequence it then left; filled, then chosen, or read and paused; a finished Book with no sequence; a finish that isn't the Main book's; a filled Book that is the other sequence's next one.
- **AC-5.** The dialog's three endings; the view read while it is open, then what **Done** stored.
- **AC-6.** From a real finish and take-out: the press, `status`, focus, the button gone, the finish that would have replaced it. A Book that a start parked, then taken out, has no button.
- **AC-8.** `get_book`'s new words, both texts against `epics.md`, and what `get_book` answers.

## Notes for the build and the review

1. **`UpNextPlan` (AC-7).** It now records the mark, but compares it and applies the new rule only where `marks` is true, which is `_MarkedPlan` in the new file. The build sees that leaf fail, then makes it green, then drops `marks`, `_MarkedPlan` and the old `kept` rule with its comment, so `UpNextPlan` has the one rule. `test_ac9_p0_…` then runs it; keeping the AC-7 leaf too would run the same machine twice (about 12 s each), so it may go, with a line in the spec's Implementation Notes.
2. **AC-8 holds the new words as literals,** against this skill's rule of reading descriptions from `epics.md`. `epics.md` and the code change in the same commit, so comparing only those two passes today.
3. **The builder** leaves the mark out of a seed until `Library` has the field, behind one condition marked `# RED (Epic 19 retro item 126)`. The build removes it.
4. **`test_reading_state_machine.py:36-37`** says today's rule in words. The spec's Code Map didn't name it; this run added it.

## Existing tests this item changes (for the build)

The whole backend suite ran on a throwaway implementation in a copy outside the repo. Every failure is one the spec's Code Map names, apart from `test_dev_mode.py`, which fails in any copy without git. `test_reading_state_machine.py` and `test_up_next_rule.py` passed unchanged; the second must still cover the mark (`FIELDS`, the rule's table, `put_up_next`). `setUpNext.test.ts:42` no longer type-checks until it says the mark.

## Earlier leaves

Earlier leaves: what is in Up next after a finish is asserted by `test_up_next_fill.py`, `test_up_next_fill_follow_ups.py`, `test_up_next_rule.py` and the `up-next-fill*`, `home-sequence*` browser specs, none of which takes a filled Book out of its sequence and then finishes another Main book. Only `UpNextPlan` does, above. The cases in `test_up_next_fill_follow_ups.py` that take a Book out seed it as parked, so they stay right and unchanged.

## Helper probes

- **Helpers reused:** pytest: `_shelf`, `_doc`, `_finish`, `_start`, `_send`, `_view`, `UpNextPlan` (`test_up_next_fill.py`, extended), `api_client`, `assert_invariants`, `library_bytes`, `post_restore`, `schema_block`, `stored_book`, `zip_archive`, `McpClient`, `story_descriptions`, `structured_of`. e2e: `asyncAt`, `rustShelf`, `savePage`, `finishDialog`, `mainBookCard`, `waitingPane`, `rowLinks`, `storedLibrary`, `sendIntent`, `detailButton`, `watchStatus`, `statusSeen`.
- **Helpers added:** `as_v6` and `up_next(…, filled_by_finish=…)` (`builder.py`): no existing one knows version 6 or the mark. Local to the new module: `_marked` (`_slot` with the mark) and `_run` (several intents, each accepted).
- **Helper probes:** no measuring helper added or changed.
- **Shipped numbers:** none quoted.
- **Storage keys:** no new localStorage key.
- **Render-before-read:** the one-shot `statusSeen` follows the web-first wait on `status`, and the view's answer follows the dialog's line. No leaf needed a fix.

**Probes of the leaves,** on the same throwaway implementation: all 29 backend cases pass, and both browser leaves pass 3 of 3. Then one wrong rule at a time:

| Wrong rule | Leaves that fail |
|---|---|
| the fill doesn't mark | AC-1, AC-2, AC-3, AC-4, AC-7, AC-8 |
| putting a Book there keeps an old mark | AC-2 |
| every unchosen Book is marked | AC-2, AC-4, AC-7 |
| `set-up-next` keeps the mark | AC-2, AC-4, AC-7 |
| emptying the slot keeps the mark | AC-2, AC-4; AC-7 only in some runs, since random steps seldom empty a filled slot (AC-2 catches it every time) |
| any unchosen Book in no sequence gives way | AC-4, AC-7 |
| a filled Book in no sequence is kept | AC-3, AC-7 |
| the next Book already there is put there again | AC-2 |
| a take-out clears the mark | AC-2, AC-3, AC-4, AC-7 |
| a start that leaves Up next clears the mark | AC-2, AC-3, AC-4, AC-7 |
| the migration marks an unchosen Book | AC-1 |
| the view says it of any Book | AC-2 |
| no invariant for an empty slot; none for a chosen Book | AC-1, each |
| the button is offered for any unchosen Up next Book | AC-6 |

The 451 browser leaves in the specs that finish a Book or touch Up next, the two new ones included, also pass on it.

## TDD Red Phase

8 skipped leaves (31 cases). **Red today,** un-skipped in a copy outside the repo without the change: 29 backend cases and 2 browser leaves failed, each at its first assertion.

| AC | Fails because |
|---|---|
| AC-1, AC-2, AC-4, AC-7 | `library.json` has no `upNextFilledByFinish` |
| AC-3 | *Rust Under the Hood* is kept: the fault itself |
| AC-5 | the dialog has no line |
| AC-6 | the button isn't offered |
| AC-8 | Story 19.3's descriptions |

AC-4 says that a Book stays, which is true today. It is red only for the missing mark; the wrong rules above show that it catches a Book pushed out.

## Implementation checklist (for `bmad-build-auto`)

- [x] Version 7: the field, its step, its two rules, the builder's `# RED` condition removed, the version pins. (AC-1) (done: `backend/tests/test_filled_up_next.py::test_ac1_p0_…`, `backend/tests/test_up_next_rule.py::test_a_finish_cant_have_filled_an_empty_up_next_or_one_chosen_by_hand`)
- [x] `domain/up_next` writes the mark, and only the fill makes it true. (AC-2, AC-4) (done: `backend/tests/test_filled_up_next.py::test_ac2_p0_…`, `::test_ac4_p0_…`, `backend/tests/test_up_next_rule.py::test_no_module_outside_domain_up_next_assigns_up_next_or_its_flag`)
- [x] `fill_after_finish` reads it. (AC-3, AC-5, AC-7) (done: `backend/tests/test_filled_up_next.py::test_ac3_p0_…`, `frontend/e2e/filled-up-next.spec.ts:38`, `backend/tests/test_up_next_fill.py::test_ac9_p0_…`)
- [x] `upNextFilledByFinish` in the `book` view, `api:gen`, the view tests. (AC-2, AC-5) (done: `backend/tests/test_filled_up_next.py::test_ac2_p0_…`, `backend/tests/test_book_view.py`, `frontend/src/api/views.test.ts`)
- [x] `detailOffersSetUpNext` and its unit test. (AC-6) (done: `frontend/src/lib/setUpNext.test.ts`, `frontend/e2e/filled-up-next.spec.ts:76`)
- [x] The two descriptions, in `epics.md` and the code together. (AC-8) (done: `backend/tests/test_filled_up_next.py::test_ac8_p1_…`)
- [x] `UpNextPlan` with the one rule (note 1). (AC-7) (done: `backend/tests/test_up_next_fill.py::test_ac9_p0_…`)
- [x] `npm run check`. (AC-9) (done: the spec's Auto Run Result)

**Run:** `cd backend && uv run pytest tests/test_filled_up_next.py`; for AC-7, `uv run pytest tests/test_up_next_fill.py -k ac9`, also in `backend`; `npm --prefix frontend run e2e -- e2e/filled-up-next.spec.ts`.

## Suite

`npm run check`, the whole of it, with the new leaves skipped: passes.

- `check:py`: 3066 passed, 29 skipped.
- `check:api`: 541 node tests pass.
- `check:e2e`: 1,200 passed, 2 skipped.
- `check:smoke`: ok.
