---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-01'
storyId: 'keep-an-unchanged-future-finish-date'
storyKey: 'keep-an-unchanged-future-finish-date'
storyFile: '_bmad-output/implementation-artifacts/spec-keep-an-unchanged-future-finish-date.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-keep-an-unchanged-future-finish-date.md'
generatedTestFiles:
  - 'backend/tests/test_edit_book_finished_on.py (3 leaves appended)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-keep-an-unchanged-future-finish-date.md'
  - '_bmad-output/test-artifacts/atdd-checklist-18-2-edits-count-as-use.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie/domain/finished_on.py, domain/model.py (latest_finished), intents/edit_book.py'
  - 'backend/tests/test_edit_book_finished_on.py, test_add_book.py, test_finish_reading.py, test_agent_edit_form.py, helpers.py, builder.py'
  - 'knowledge: data-factories, component-tdd, test-quality, test-healing-patterns, test-levels-framework, test-priorities-matrix, ci-burn-in'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a Book whose latest finish date is after today, when the Edit book panel saves with only another field changed, then the save succeeds, the other field changes, and the finish date stays as stored.' }
  - { id: AC-2, idSource: generated, text: 'Given the same Book, when Finished on changes to another date after today, then it is refused on finishedOn with "Finished on can''t be in the future." and nothing is saved.' }
  - { id: AC-3, idSource: generated, text: 'Given any other caller of the Finished on parser (add-book, the Finish dialog), when it sends a date after today, then it is refused exactly as before.' }
---

# ATDD Checklist: Edit book keeps an unchanged finish date that lies after today

## Preflight

- **Branch:** `master` at `8a75b18`, clean at the start.
- **Stack:** `fullstack` (auto). This spec is backend only: `domain/finished_on`, `domain/book_fields`, `intents/book_form` and `intents/edit_book`. The spec rules out any frontend change, and the panel has no client-side future check, so there are no e2e leaves.
- **Spec:** standalone bugfix, deferred from Story 12.4 (`deferred-work.md:1302`). Three Given/When/Then criteria with no ids, numbered AC-1 to AC-3 in source order (registry above). The I/O matrix rows are spread across those three leaves, apart from the agent row (see the follow-ups).
- **Epic gate:** not an epic's first story, so the spine-drift stop doesn't apply.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_execution_mode: auto`.
- **What exists today:** `parse_finished_on(raw, today)` refuses every date after `today` before `edit_book`'s `_finished_on_failure` runs, so even an unchanged prefilled date is refused. `check_invariants()` has no future rule: a library with a finish after today loads (each leaf's setup confirms this).

## Generation Mode

**AI generation, sequential, in this session** (the 16.2, 17.1, 18.1 and 18.2 precedent). Three pytest leaves only. No 4A or 4B subagent was launched.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API (pytest) | P0 | `backend/tests/test_edit_book_finished_on.py:562` | `edit-book` with `finishedOn` = the stored latest finish 2026-11-05 and a new subtitle answers 200 |
| AC-2 | API (pytest) | P0 | `:586` | **witness:** the unchanged form with the kept date answers 200 (refused today). Then the criterion: moving it to 2026-11-06 gives `{"finishedOn": "Finished on can't be in the future."}` |
| AC-3 | API (pytest) | P1 | `:615` | **witness:** `parse_finished_on` has a `kept` parameter whose default is `None` (absent today). Then the criterion: add-book, finish-reading and an edit-mode back-fill each refuse the same date with the future message |

**AC-2 and AC-3 hold today.** A changed future date and every other caller's future date are already refused. As in 11.4 AC-2 and 1.9 AC-5, each leaf puts a **witness** first: a check that is red today and shows the new behavior exists, so that the guard after it means something. Each witness was probed: with only the witness flipped to today's answer, the rest of both leaves passes on today's code (see Helper probes). After the build, each leaf's remaining assertions guard against the exemption leaking beyond an exact match (AC-2) or beyond edit mode (AC-3).

## What each leaf covers after its first assertion

- **AC-1.** The body is `{"ok": true}`. The subtitle is stored. Dune's Readings are byte-for-byte as they were (finish 2026-11-05 untouched). A padded `" 2026-11-05 "` also saves another subtitle and leaves the Readings alone (the matrix's "Kept, untrimmed" row). `assert_invariants` holds.
- **AC-2.** The kept no-op writes nothing. The 2026-11-06 move is a 422 `invalid_fields` and `library.json` is byte-identical. A move to 2026-10-01 (after the 2026-09-20 start) saves, giving `finishDate` 2026-10-01 (the matrix's "Moved to a past date" row).
- **AC-3.** `parse_finished_on("2026-11-05", TODAY)` without `kept` still returns the future message. With Dune's stored latest finish at 2026-11-05: add-book with that date, finish-reading of the Main book (The Dispossessed, started 2026-10-01) with that date, and an edit-mode back-fill on Neuromancer (no Readings) with that date are each a 422 on `finishedOn` with the future message, and `library.json` is byte-identical (the matrix's "Back-fill a future date" row).

## Earlier leaves

Earlier leaves: the Finished on future refusal is asserted by `test_edit_book_finished_on.py:71` (latest finish 2025-06-03, sends 2026-10-31), `test_add_book.py:151` and `:325`, `test_finish_reading.py:196`, and `frontend/e2e/finish-reading.spec.ts:392`. None of them sends a date equal to the Book's stored latest finish (the new input), so none can pass or change on the exemption alone.

## Green-phase follow-ups (secondary branches, not red leaves)

The spec's task list gives the build these tests. They aren't red leaves here because each AC already has its one leaf.

- [x] Agent row: in `backend/tests/test_agent_edit_form.py`, `get_book`'s `editForm` for a Book finished 2026-11-05 shows `finishedOn` "2026-11-05", and sending it back to `edit_book` with `bookId` answers `{"ok": true}` with `library.json` byte-identical. Reuse `connect_mcp`, `library_bytes` and `text_of`, and build the Book with `LibraryBuilder`. (done: backend/tests/test_agent_edit_form.py:137 `test_a_future_finished_books_edit_form_sent_back_is_a_no_op`)
- [x] Unit cases of `parse_finished_on` with `kept`: equal to the parsed date → accepted. A different future date → refused with the future message. A `kept` in the past doesn't loosen anything (a future date is still refused). Also a malformed value with `kept` set still gets the format message. (done: backend/tests/test_edit_book_finished_on.py:671 `test_parse_finished_on_exempts_only_a_date_equal_to_kept_from_the_future_rule`, 6 cases)
- [x] `parse_book_fields` and `valid_fields` pass `kept_finished_on` through. This is covered end to end by AC-1, so a unit case is optional. (done: end to end by backend/tests/test_edit_book_finished_on.py:560 AC-1, and through the panel by frontend/e2e/edit-book-future-finish-automate.spec.ts AC-1, which failed with the exemption removed)

## Implementation checklist (for `bmad-build-auto`)

- [x] `domain/finished_on.py`: `parse_finished_on(raw, today, kept: date | None = None)`. A parsed date equal to `kept` skips the future check. Update the module docstring. (AC-1, AC-3) (done: backend/bookvie/domain/finished_on.py:83, `finished_on > today and finished_on != kept`)
- [x] `domain/book_fields.py`, `intents/book_form.py`: thread `kept_finished_on: date | None = None` through to the parser. (AC-1) (done: backend/bookvie/domain/book_fields.py:113 and :176; intents/book_form.py `valid_fields`, by keyword)
- [x] `intents/edit_book.py`: pass `book.latest_finished().finish_date` (or `None`) as `kept_finished_on`, and add a sentence to the docstring's Finished on paragraph. (AC-1, AC-2) (done: backend/bookvie/intents/edit_book.py:218; docstring's Finished on paragraph)
- [x] The follow-ups above, `EXPERIENCE.md:157`, and the `resolved:` line on `deferred-work.md:1302`, as the spec's tasks say. (done: the three follow-ups above; EXPERIENCE.md:157 as reworded by the code review, commit a75b4c7; the `resolved:` line in deferred-work.md)
- [x] Remove the three `@pytest.mark.skip(reason=_RED)` lines and run `npm run check`. (done: no `_RED` or skip marker left in backend/tests/test_edit_book_finished_on.py; `npm run check` exit 0 in the code review, commit a75b4c7)

## Helper probes

- **Helpers reused:** `LibraryBuilder` and the `library_builder` fixture (builder.py, conftest.py). `ADD_BOOK`, `FINISH_READING`, `DUNE`, `DUNE_FORM`, `NEUROMANCER`, `NEUROMANCER_FORM`, `TODAY`, `VALID`, `api_client`, `assert_invariants`, `field_messages`, `library_bytes`, `post_edit_book`, `stored_book`, `stored_readings` (helpers.py). `parse_finished_on` (bookvie.domain.finished_on). No reused helper was changed.
- **Helpers added:** `_future_finished_dune(library_builder, start)` (test_edit_book_finished_on.py): a seed, not a measuring helper. It adds Dune with one Reading finished on `KEPT` (2026-11-05). No existing seed has a finish after `TODAY`. Constants `KEPT`, `FUTURE_MESSAGE`, `_RED`. The add-book and finish-reading posts are inline, as `test_add_book._add` and `test_finish_reading._finish` are spec-local helpers of other stories' modules, not shared ones.
- Helper probes: none added or changed (no measuring helper).
- **Witness probe** (`uv run pytest tests/test_edit_book_finished_on_tail_probe.py -k "ac2_p0_a_changed or ac3_p1_every"`, a copy with the skips off and only each witness flipped to today's answer: 422 for AC-2's kept no-op, `[]` for AC-3's parameter list; removed with `rm`): **2 passed**. So today each leaf fails only at its witness, and everything after the witness already holds. A first try also flipped AC-2's move-to-past check and failed there with 200: a past date already saves today, so that was the probe's mistake, and the probe was rerun with only the witness flipped.
- **Shipped numbers:** none quoted. `TODAY` is 2026-10-30 (`tests/helpers.py:106`), as the spec's matrix says.
- **Widths:** no border or outline width is asserted, so E10-R1 doesn't apply.
- **Storage keys:** no new localStorage key.
- **Render-before-read:** no browser leaf, so there's nothing to render before a read. Each pytest leaf reads `library.json` only after its `write` and the response.

## TDD Red Phase

3 skipped leaves in `backend/tests/test_edit_book_finished_on.py` (`@pytest.mark.skip(reason=_RED)`).

**Red today.** This run came after the witness probe. It used a throwaway copy, `test_edit_book_finished_on_redcopy.py`, with each skip line commented out so line numbers matched, and the copy was removed with `rm`. Result: 3 failed, each an `AssertionError` at its first assertion.

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `test_edit_book_finished_on.py:573` | 422 `{"finishedOn": "Finished on can't be in the future."}` for the unchanged stored date |
| AC-2 | `:598` (witness) | the same 422 for the unchanged form |
| AC-3 | `:623` (witness) | `parse_finished_on` has no `kept` parameter: `[] == [None]` |

## Suite

- `uv run pytest tests/test_edit_book_finished_on.py`: 21 passed, 3 skipped.
- `uv run ruff format` and `uv run ruff check` on the file: pass.
- `git status` after the run: only `backend/tests/test_edit_book_finished_on.py` and this checklist. No `*_probe.py` file or red copy remains. The full `npm run check` wasn't run.
