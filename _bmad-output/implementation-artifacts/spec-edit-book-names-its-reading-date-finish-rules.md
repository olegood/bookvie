---
title: "edit_book names the finish-date rules that compare it with other Readings' dates"
type: 'bugfix'
created: '2026-12-01'
status: 'ready-for-dev'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the build-auto review of `spec-book-tools-name-every-finish-date-rule.md` (`deferred-work.md`, its last entry). `_finished_on_failure` (`backend/bookvie/intents/edit_book.py:105-140`) refuses three `finishedOn` values that `edit_book`'s description never mentions: a date before its Reading's start, a latest finish before an earlier Reading's finish, and a finish (latest or back-filled) after the current Reading's start. An agent gets those 422s unwarned.

**Approach:** Change one sentence in Story 12.4's `edit_book` Description line in `epics.md` first, then in `book_tools.py`:
- "A finishedOn you set or change can't be after today, and it can't be emptied once the Book has been finished, even during a later Reading." becomes "A finishedOn you set or change can't be after today, before its Reading's start, before an earlier Reading's finish, or after the current Reading's start, and it can't be emptied once the Book has been finished, even during a later Reading."

## Boundaries & Constraints

**Always:** Change only that sentence, word for word as above. Every other sentence stays the same, including Story 12.5's cover-URL sentence that `agent_client.py` appends. The code and `epics.md` match character for character.

**Never:** No change to validation, refusal copy, `add_book` (a new Book has no Readings, so these rules can't apply), other tools, the HTTP routes or the frontend. Don't edit `ARCHITECTURE-SPINE.md`: AD-21 "Edits are whole" (line 353) quotes the current sentence, reconciled in `c481908`. Record the new wording as a new "spine drift" entry in `deferred-work.md`. Don't touch `agent_client.py`'s parser or earlier ATDD checklists.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Tool listing | an MCP client lists the tools | `edit_book`'s description equals `DESCRIPTIONS["edit_book"]` and contains the new sentence | N/A |
| Before its Reading's start | a finished Book, `finishedOn` before that Reading's `startDate` | refused as before, through the tool as through the route | 422 `invalid_fields` on `finishedOn`, "… when this reading started." |
| Before an earlier finish | a Book finished twice, latest `finishedOn` moved before the earlier finish | refused as before, tool as route | 422 on `finishedOn`, "… when an earlier reading finished." |
| After the current start | a Book read again (active or paused), `finishedOn` moved or back-filled after the current Reading's start | refused as before, tool as route | 422 on `finishedOn`, "… when the current reading started." |

</frozen-after-approval>

## Code Map

- `_bmad-output/planning-artifacts/epics.md:2949` -- Story 12.4's `edit_book` **Description:** line, the source of truth. Change it first (ATDD's red step).
- `backend/tests/agent_client.py` `_parse_descriptions` -- reads that line (plus Story 12.5's cover-URL sentence) into `DESCRIPTIONS`. Reuse; don't change.
- `backend/bookvie/agent/book_tools.py:137-151` (`EDIT_BOOK`, sentence on lines 142-143) -- the description string. Reflow the string pieces to stay within ruff's line limit.
- `backend/tests/test_agent_book_write.py:265` -- asserts `edit_book`'s listed description equals `DESCRIPTIONS["edit_book"]`; red when `epics.md` changes, green when the code follows. `:537` (`test_edit_book_refuses_an_emptied_finished_on_on_a_book_read_again_as_its_route_does`) is the model for a tool-versus-route test that seeds its own Book with `LibraryBuilder`. `BOOK_CASES` (`:217-223`) already pins `back-fill-after-today`, but no case pins the three rules here through the tool.
- `backend/bookvie/intents/edit_book.py:105-140` (`_finished_on_failure`, `_before_earlier_finish`, `_after_current_start`) and `backend/bookvie/domain/finished_on.py:47-56` (the three messages) -- read only.
- `backend/tests/test_edit_book_finished_on.py:83`, `:151`, `:184`, `:300` -- route tests of the three refusals; reuse their seeded dates as examples. Read only.
- `_bmad-output/implementation-artifacts/deferred-work.md` -- the entry under "Deferred from: build-auto review of spec-book-tools-name-every-finish-date-rule" gets a `resolved:` line; a new section for this spec gets an AD-21 "spine drift" entry with the new wording.

## Tasks & Acceptance

**Execution:**
- [ ] `_bmad-output/planning-artifacts/epics.md` -- replace the sentence on line 2949 -- the description's source of truth.
- [ ] `backend/tests/test_agent_book_write.py` -- add one parametrized test that seeds, per case, a Book and sends `edit_book` a `finishedOn` that hits each rule (before its Reading's start; latest before an earlier finish; latest moved after the current start; back-fill after the current start on a paused Book), and asserts the tool's error equals the route's, on `finishedOn`, with the library unchanged -- pins each rule the description now names, through the tool as through the route.
- [ ] `backend/bookvie/agent/book_tools.py` -- copy the new sentence into `EDIT_BOOK` -- the code follows `epics.md`.
- [ ] `_bmad-output/implementation-artifacts/deferred-work.md` -- add the `resolved:` line and the new spine-drift entry named in the Code Map.

**Acceptance Criteria:**
- Given the description as changed, when `cd backend && uv run pytest tests/test_agent_book_write.py` runs, then it passes, and it fails if the code string differs from `epics.md`.
- Given the change, when `npm run check` runs, then it passes, with no change to any refusal, route or view.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Built with bmad-build at the user's request, 2026-12-01.
- Route is `dispatch`, not `oneshot`, although the change is small: the pipeline runs ATDD before the build, and `oneshot` would implement in this session without a checkpoint.
- "its Reading's start" covers both the latest finished Reading and a back-filled one; "the current Reading's start" is the Reading in progress or paused. The rules are named as conditions, not as refusal copy, so the messages stay where they are.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_book_write.py tests/test_edit_book_finished_on.py` -- expected: pass.
- `npm run check` -- expected: exit 0.
