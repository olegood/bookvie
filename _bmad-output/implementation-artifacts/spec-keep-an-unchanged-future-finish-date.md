---
title: "Edit book keeps an unchanged finish date that lies after today"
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

**Problem:** Deferred from build-auto review pass 2 of Story 12.4 (`deferred-work.md:1302`). A Book whose latest finish date is after today can't be saved at all, even with nothing changed. This happens when the clock went back, or after restoring a backup, since `check_invariants()` has no future-date rule. `parse_finished_on` refuses the date as "Finished on can't be in the future." before `edit_book`'s unchanged-date rules run. So the Edit book panel, which prefills that date, and the agent's `editForm` round trip are both refused on `finishedOn`, even for an edit to another field.

**Approach:** In edit mode, the future check passes a date equal to the Book's stored latest finish date, which is the one the panel and `editForm` prefill. Every other future date is still refused with the same message. Add-book, `finish-reading` and an edit-mode back-fill (a Book with no finished Reading) are unchanged.

## Boundaries & Constraints

**Always:** Only an exact match with `book.latest_finished().finish_date` is exempt. The other edit-mode Finished on rules (before the start, before an earlier finish, after the current start) apply as today. The refusal copy is unchanged. A save that keeps the date leaves the stored Reading untouched.

**Never:** No change to `finish-reading`, `add-book`, the Year rule, `check_invariants()`, restore, or the frontend: the panel has no client-side future check. Don't clamp or rewrite the stored date. Don't edit `ARCHITECTURE-SPINE.md`: drift is deferred under AGENTS.md "Architecture spine".

## I/O & Edge-Case Matrix

TODAY = 2026-10-30 (`tests/helpers.py`).

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Kept future date | latest finish 2026-11-05; edit the title only, `finishedOn` "2026-11-05" | 200; title saved; Reading's `finishDate` still 2026-11-05 | N/A |
| Kept, untrimmed | same, `finishedOn` " 2026-11-05 " | 200, as above | N/A |
| Moved to another future date | latest finish 2026-11-05; `finishedOn` "2026-11-06" | 422 `finishedOn`: "Finished on can't be in the future."; nothing saved | refusal |
| Moved to a past date | latest finish 2026-11-05; `finishedOn` "2026-10-01" (after its start) | 200; `finishDate` 2026-10-01 | N/A |
| Back-fill a future date | no finished Reading; `finishedOn` "2026-11-05" | 422, future message | refusal |
| Agent round trip | `get_book`'s `editForm` for the future-finished Book sent back to `edit_book` with `bookId` | 200 no-op, nothing committed | N/A |

</frozen-after-approval>

## Code Map

- `backend/bookvie/domain/finished_on.py` -- `parse_finished_on(raw, today)` refuses `finished_on > today`. Add an optional `kept: date | None = None`: a parsed date equal to `kept` skips the future check. `finish_reading.py:90` calls it without `kept`, so it is unchanged. Update the module docstring.
- `backend/bookvie/domain/book_fields.py:109-176` -- `parse_book_fields(raw, today, finished_on_rule)`. Add `kept_finished_on: date | None = None` and pass it to `parse_finished_on`. Document it next to `finished_on_rule`.
- `backend/bookvie/intents/book_form.py:59` -- `valid_fields(intent, today, extra, finished_on_rule)`. Thread `kept_finished_on` through to `parse_book_fields`.
- `backend/bookvie/intents/edit_book.py` -- `change()` calls `valid_fields(..., partial(_finished_on_failure, book))`. Also pass `kept_finished_on` = the latest finished Reading's `finish_date`, or `None` when there is none. `_finished_on_failure` already returns `None` for an unchanged date, and `_readings` leaves it alone. Add one sentence to the module docstring's Finished on paragraph.
- `backend/bookvie/agent/book_tools.py` -- calls the same intent, so no change is needed.
- `backend/tests/test_edit_book_finished_on.py` -- the AC-8 test (lines 68-72) pins a *changed* future date as 422, which stays true. The new tests go here, built with `library_builder.reading(...)` and `post_edit_book`, plus `library_bytes` for "nothing saved".
- `backend/tests/test_agent_edit_form.py` -- the agent `editForm` round-trip tests; add the agent row here, reusing its helpers.
- `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md:157` -- the Finished on row says "Not in the future." with no edit-mode exception.

## Tasks & Acceptance

**Execution:**
- [ ] `backend/bookvie/domain/finished_on.py` -- add the `kept` exemption to `parse_finished_on` -- the one place the future rule lives.
- [ ] `backend/bookvie/domain/book_fields.py`, `backend/bookvie/intents/book_form.py` -- thread `kept_finished_on` through -- keeps the edit context out of the pure parser's other callers.
- [ ] `backend/bookvie/intents/edit_book.py` -- pass the latest finish date as `kept_finished_on`; update the docstring -- the fix itself.
- [ ] `backend/tests/test_edit_book_finished_on.py` -- one test per I/O matrix row except the agent row; a unit test of `parse_finished_on` with `kept` (equal → accepted, different future → refused, `kept` in the past doesn't loosen anything).
- [ ] `backend/tests/test_agent_edit_form.py` -- the agent round-trip row: a future-finished Book's `editForm` sent back unchanged is a 200 no-op.
- [ ] `EXPERIENCE.md:157` -- after "Not in the future.", add: "In edit mode, a Book's stored date that is after today (the clock went back, or a restored backup) can be kept as it is; only a changed date is refused."
- [ ] `_bmad-output/implementation-artifacts/deferred-work.md` -- add a `resolved:` line to the `deferred-work.md:1302` entry (the `parse_finished_on` one, not the spine one above it) naming this spec.

**Acceptance Criteria:**
- Given a Book whose latest finish date is after today, when the Edit book panel saves with only another field changed, then the save succeeds, the other field changes, and the finish date stays as stored.
- Given the same Book, when Finished on changes to another date after today, then it is refused on `finishedOn` with "Finished on can't be in the future." and nothing is saved.
- Given any other caller of the Finished on parser (add-book, the Finish dialog), when it sends a date after today, then it is refused exactly as before.

## Spec Change Log

## Review Triage Log

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Built with bmad-build at the user's request, 2026-12-01 (planning only; the build is `bmad-build-auto`).
- **Why an exemption in the parser, not a `FinishedOnRule`:** the rule runs only after `parse_finished_on` succeeds, so it can't relax a refusal the parser already made. Passing the kept date into the parser keeps the future rule in one place, and leaves the parser pure (no store, no Book).
- **Why only an exact match:** the panel and `editForm` prefill exactly the stored latest finish date (`toPanelFields`, `views/shelf._edit_form`, held equal by `editForm.cases.json`). Any other value is a new entry and gets the normal rule.
- **Not in scope:** Year has the same shape (`year <= today.year + 1`), but it needs the clock to go back more than a year. If it ever matters, it's a separate deferred item.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_edit_book_finished_on.py tests/test_finish_reading.py tests/test_add_book.py -q` -- expected: all pass.
- `npm run check` (repo root) -- expected: green.
