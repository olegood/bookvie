---
title: "edit_book's description says a changed finish date can't be after today"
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

**Problem:** Deferred from the code review of `spec-keep-an-unchanged-future-finish-date.md` (`deferred-work.md:2025`). The `edit_book` agent tool's description says only "A finished Book's finishedOn can be changed but not emptied." It never says that a changed `finishedOn` can't be after today, while `finish_reading`'s description says "not in the future". An agent learns that rule only from the 422 "Finished on can't be in the future." it gets after the call.

**Approach:** Change that sentence to "A finished Book's finishedOn can be changed but not emptied or moved after today." in both `book_tools.py` and Story 12.4's Description line in `epics.md`, which the tests read as the expected text. "Moved" keeps it true that an unchanged future date, which the previous spec lets through, still saves.

## Boundaries & Constraints

**Always:** Change only that one sentence, word for word as above. Every other sentence of the description stays the same, including Story 12.5's cover-URL sentence that `agent_client.py` appends. The code and `epics.md` match character for character.

**Never:** No change to validation, refusal copy, `finish_reading`, `add_book`, the HTTP routes or the frontend. Don't edit `ARCHITECTURE-SPINE.md`, whose AD-21 "Edits are whole" bullet (line 353) paraphrases the old sentence. That is spine drift, deferred under AGENTS.md "Architecture spine". Don't touch `agent_client.py`'s parser.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Tool listing | an MCP client lists the tools | `edit_book`'s description contains "can be changed but not emptied or moved after today." and equals `DESCRIPTIONS["edit_book"]` | N/A |
| Kept future date | unchanged `editForm` whose `finishedOn` is after today (previous spec) | still 200, so the description doesn't contradict it | N/A |

</frozen-after-approval>

## Code Map

- `backend/bookvie/agent/book_tools.py:137-151` -- `EDIT_BOOK = _book_tool("edit_book", (...))`: the description string. The sentence is split across lines 141-142.
- `_bmad-output/planning-artifacts/epics.md:2949` -- Story 12.4's `**Description:**` line for `edit_book`. `backend/tests/agent_client.py` `_parse_descriptions` reads it (then appends the Epic 12 addition) into `DESCRIPTIONS`.
- `backend/tests/test_agent_book_write.py:271` -- `assert listed["edit_book"]["description"] == DESCRIPTIONS["edit_book"]`: the leaf that pins it. Red once `epics.md` changes, green once the code does.
- `backend/bookvie/agent/write_tools.py:117` -- `finish_reading`'s "not in the future" wording, for reference only. No change.
- `ARCHITECTURE-SPINE.md:353` -- paraphrases the old sentence. Spine drift, not edited here.

## Tasks & Acceptance

**Execution:**
- [ ] `_bmad-output/planning-artifacts/epics.md` -- in Story 12.4's `edit_book` Description line, replace "can be changed but not emptied." with "can be changed but not emptied or moved after today." -- the expected text the tests read (ATDD's red step).
- [ ] `backend/bookvie/agent/book_tools.py` -- make the same change in `EDIT_BOOK`'s description, keeping lines within ruff's limit -- the fix.
- [ ] `_bmad-output/implementation-artifacts/deferred-work.md` -- add a `resolved:` line to the entry at line 2025 when done; record the spine drift for AD-21 "Edits are whole".

**Acceptance Criteria:**
- Given the bookvie MCP server, when a client lists its tools, then `edit_book`'s description says a finished Book's `finishedOn` "can be changed but not emptied or moved after today", and the rest of it is unchanged.
- Given the change, when `npm run check` runs, then it passes, including `test_edit_book_requires_every_form_key_and_advertises_the_storys_description`.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Built with bmad-build at the user's request, 2026-12-01 (planning only; the build is `bmad-build-auto`).
- Why "moved after today" and not "not in the future": since `spec-keep-an-unchanged-future-finish-date`, a stored future date that is sent back unchanged saves. "Not in the future" would tell an agent to refuse to send that `editForm` as it is, which breaks the description's own round trip.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_book_write.py -q` -- expected: all pass.
- `npm run check` -- expected: exit 0.

## Implementation Notes

## Spec Change Log

## Review Triage Log
