---
title: "add_book and edit_book say every finish-date rule they enforce"
type: 'bugfix'
created: '2026-12-01'
status: 'ready-for-dev'
baseline_commit: 'a6c878c134019706c2b54678ffa73b2436d18993'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the build review of `spec-edit-book-says-any-finish-date-not-after-today.md` (`deferred-work.md`, its last two entries). (1) `edit_book`'s description says "a finished Book's can't be emptied". `_finished_on_failure` (`backend/bookvie/intents/edit_book.py:105-110`) refuses an emptied `finishedOn` whenever the Book has any finished Reading, including a Book being read again or paused after an earlier finish. (2) `add_book`'s description gives "finishedOn (YYYY-MM-DD) for a Book the user has already read" without saying it can't be after today. `add_book` refuses a future date through `valid_fields` (`add_book.py:51`). In both cases an agent gets a 422 its description never warned about.

**Approach:** Change both sentences in Story 12.4's Description lines in `epics.md` first, then in `book_tools.py`:
- `edit_book`: "A finishedOn you set or change can't be after today, and a finished Book's can't be emptied." becomes "A finishedOn you set or change can't be after today, and it can't be emptied once the Book has been finished, even during a later Reading."
- `add_book`: "finishedOn (YYYY-MM-DD) for a Book the user has already read" becomes "finishedOn (YYYY-MM-DD, not after today) for a Book the user has already read".

## Boundaries & Constraints

**Always:** Change only those two phrases, word for word as above. Every other sentence stays the same, including Story 12.5's cover-URL sentence that `agent_client.py` appends. The code and `epics.md` match character for character.

**Never:** No change to validation, refusal copy, `finish_reading`, other tools, the HTTP routes or the frontend. Don't edit `ARCHITECTURE-SPINE.md`: AD-21 "Edits are whole" (line 353) quotes `edit_book`'s old wording, and that drift is already recorded as an unresolved "spine drift" entry. Add an `update:` line to that entry with the new wording rather than a new entry. Don't touch `agent_client.py`'s parser or the Story 12.4 ATDD checklist.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Tool listing | an MCP client lists the tools | each description equals `DESCRIPTIONS[...]` and contains its new phrase | N/A |
| add_book future date | `finishedOn` after today | refused as before; the description now names it | 422 `invalid_fields` on `finishedOn` |
| edit_book emptied on a Book read again | a Book with a finished Reading and a later active or paused one, `finishedOn` "" | refused as before; the description now names it | 422 `invalid_fields` on `finishedOn`, "A finish date can't be removed here." |
| edit_book emptied, never finished | `finishedOn` "" on a Book with no finished Reading | 200, unchanged behavior | N/A |

</frozen-after-approval>

## Code Map

- `_bmad-output/planning-artifacts/epics.md:2944` -- Story 12.4's `add_book` **Description:** line. Change it first (ATDD's red step).
- `_bmad-output/planning-artifacts/epics.md:2949` -- Story 12.4's `edit_book` **Description:** line. Change it first.
- `backend/tests/agent_client.py` `_parse_descriptions` -- reads both lines (and appends Story 12.5's cover-URL sentence) into `DESCRIPTIONS`. Reuse; don't change.
- `backend/bookvie/agent/book_tools.py:109-123` (`ADD_BOOK`, phrase on line 115) and `:137-151` (`EDIT_BOOK`, sentence on lines 142-143) -- the description strings. Reflow the string pieces to stay within ruff's line limit.
- `backend/tests/test_agent_book_write.py:251` and `:288` -- assert each listed description equals `DESCRIPTIONS[...]`; they turn red when `epics.md` changes and green when the code follows. `BOOK_CASES` already pins `add_book`'s future refusal (`every-field-invalid`, `BAD_FIELDS["finishedOn"] = "2099-01-01"`) and `edit_book`'s emptied refusal on a finished Book (`finished-on-emptied`).
- `backend/bookvie/intents/edit_book.py:105-110` `_finished_on_failure`, `backend/bookvie/domain/model.py:99` `Book.latest_finished` -- the emptied rule; read only.
- `backend/tests/test_edit_book_finished_on.py` -- route tests of the finish-date rules; read only unless ATDD finds the read-again emptied refusal unpinned at the route.
- `_bmad-output/implementation-artifacts/deferred-work.md` -- the two entries under "Deferred from: build review of spec-edit-book-says-any-finish-date-not-after-today" get `resolved:` lines; the AD-21 spine-drift entry under "build-auto review of spec-edit-book-says-finish-date-not-after-today" gets an `update:` line with the new `edit_book` wording.

## Tasks & Acceptance

**Execution:**
- [ ] `_bmad-output/planning-artifacts/epics.md` -- replace the two phrases on lines 2944 and 2949 -- the descriptions' source of truth.
- [ ] `backend/tests/test_agent_book_write.py` -- add an `edit_book` case that empties `finishedOn` on a Book that has a finished Reading and a later active or paused one, refused on `finishedOn`, plus an `add_book` case with only `finishedOn` after today (`AFTER_TODAY`), refused on `finishedOn` -- pins each rule the description now names, through the tool as through the route. If no seeded Book is read again, seed one in the test, following the file's existing seeding helpers.
- [ ] `backend/bookvie/agent/book_tools.py` -- copy both new phrases into `ADD_BOOK` and `EDIT_BOOK` -- the code follows `epics.md`.
- [ ] `_bmad-output/implementation-artifacts/deferred-work.md` -- add the `resolved:` and `update:` lines named in the Code Map.

**Acceptance Criteria:**
- Given the descriptions as changed, when `cd backend && uv run pytest tests/test_agent_book_write.py` runs, then it passes, and it fails if either code string differs from `epics.md`.
- Given the change, when `npm run check` runs, then it passes, with no change to any refusal, route or view.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Planned with bmad-build at the user's request, 2026-12-01: planning only. The build runs in `bmad-build-auto`; the user also chose one spec for both entries over a split.
- "even during a later Reading" covers both a Book being read again and one paused after an earlier finish, the two cases the deferred entry names, without naming the Reading states. `add_book` says "not after today" rather than `finish_reading`'s "not in the future", to match `edit_book`'s "can't be after today".

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_book_write.py` -- expected: pass.
- `npm run check` -- expected: pass.
