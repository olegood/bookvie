---
title: "edit_book's description says any finish date it sets can't be after today"
type: 'bugfix'
created: '2026-12-01'
status: 'done'
baseline_commit: '2025c7694d52899ba281d1d54dc4100fbf957057'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the build-auto review of `spec-edit-book-says-finish-date-not-after-today.md` (`deferred-work.md`, last entry). `edit_book`'s description says "A finished Book's finishedOn can be changed but not emptied or moved after today." It scopes the after-today rule to a finished Book, but the future check applies to every `finishedOn`: a back-fill after today on an unread, paused or side-read Book is refused too, with the 422 "Finished on can't be in the future.". The description never warns an agent about that.

**Approach:** Replace that sentence with "A finishedOn you set or change can't be after today, and a finished Book's can't be emptied." in Story 12.4's Description line in `epics.md` first, then in `book_tools.py`. "Set or change" covers a back-fill and a changed date, and still leaves an unchanged stored future date (sent back as it is) saving, as `spec-keep-an-unchanged-future-finish-date` allows.

## Boundaries & Constraints

**Always:** Change only that one sentence, word for word as above. Every other sentence stays the same, including Story 12.5's cover-URL sentence that `agent_client.py` appends. The code and `epics.md` match character for character.

**Never:** No change to validation, refusal copy, `finish_reading`, `add_book` (its description doesn't name the future rule either; out of scope), the HTTP routes or the frontend. Don't edit `ARCHITECTURE-SPINE.md` (AD-21 "Edits are whole", line 353); the drift is already recorded as an unresolved "spine drift" entry and the next reconciliation picks up the new wording. Don't touch `agent_client.py`'s parser.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Tool listing | an MCP client lists the tools | `edit_book`'s description contains "A finishedOn you set or change can't be after today, and a finished Book's can't be emptied." and equals `DESCRIPTIONS["edit_book"]` | N/A |
| Back-fill after today | unread Book, `finishedOn` after today | refused as before; the description now names it | 422 `invalid_fields` on `finishedOn` (already pinned) |
| Kept future date | unchanged `editForm` whose `finishedOn` is after today | still 200 | N/A |

</frozen-after-approval>

## Code Map

- `_bmad-output/planning-artifacts/epics.md:2949` -- Story 12.4's `edit_book` **Description:** line. `backend/tests/agent_client.py` `_parse_descriptions` reads it (then appends the Epic 12 cover-URL sentence) into `DESCRIPTIONS`. Change it first (ATDD's red step).
- `backend/bookvie/agent/book_tools.py:137-151` -- `EDIT_BOOK`'s description string; the sentence sits on line 142. Reflow the string pieces to stay within ruff's line limit.
- `backend/tests/test_agent_book_write.py:271` -- `assert listed["edit_book"]["description"] == DESCRIPTIONS["edit_book"]`, the leaf that pins the text: red once `epics.md` changes, green once the code does.
- `backend/tests/test_agent_book_write.py:207-213` -- the `back-fill-after-today` case already pins the refusal; its comment says the description "doesn't mention" it. Update that comment so it no longer says so.
- `backend/bookvie/intents/edit_book.py:166-175` (`_readings`) and `intents/book_form.py:59-79` (`valid_fields`, `kept_finished_on`) -- why every set or changed date is checked and only the exact kept date is exempt. Read only; no change.
- `ARCHITECTURE-SPINE.md:353` -- stale paraphrase; spine drift already recorded, not edited here.

## Tasks & Acceptance

**Execution:**
- [x] `_bmad-output/planning-artifacts/epics.md` -- in Story 12.4's `edit_book` Description line, replace "A finished Book's finishedOn can be changed but not emptied or moved after today." with "A finishedOn you set or change can't be after today, and a finished Book's can't be emptied." -- the expected text the tests read (ATDD's red step).
- [x] `backend/bookvie/agent/book_tools.py` -- the same change in `EDIT_BOOK`'s description -- the fix.
- [x] `backend/tests/test_agent_book_write.py` -- reword the comment above the `back-fill-after-today` case so it no longer says the description leaves the back-fill out.
- [x] `_bmad-output/implementation-artifacts/deferred-work.md` -- add a `resolved:` line to the back-fill wording entry (second bullet of "build-auto review of spec-edit-book-says-finish-date-not-after-today"); add a line to the unresolved AD-21 spine-drift entry above it giving the new wording to copy.

**Acceptance Criteria:**
- Given the bookvie MCP server, when a client lists its tools, then `edit_book`'s description says "A finishedOn you set or change can't be after today, and a finished Book's can't be emptied.", and the rest of it is unchanged.
- Given the change, when `npm run check` runs, then it passes, including `test_edit_book_requires_every_form_key_and_advertises_the_storys_description` and the `back-fill-after-today`, `finished-on-emptied` and `finished-on-moved-after-today` cases.

### Review Findings

Code review, 2026-12-01 (`bmad-code-review`, new session; diff `2025c76..377adb2`). Layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check. All five reported. 0 decision-needed, 0 patch, 0 defer, 12 rejected (16 findings; merged lines name every layer that raised them). The Verification Gap layer found no gaps, and the Spine Check found only the AD-21 drift that `deferred-work.md` already tracks.

Re-run in this session: `uv run pytest tests/test_agent_book_write.py -q`, 45 passed (Verification Gap layer).

Full check for AC-2, 2026-12-01, this session (no patch, so not required by the gate): `npm run check` exit 0. check:py 2614 passed, check:e2e 1030 passed, check:api and smoke ok (the log prints no separate unit-test count).

**Rejected**
- `reject: edits the spec under review` (edge-case, blind, acceptance) The Code Map cites `test_agent_book_write.py:271` and the Auto Run Result cites `:283` for the pinning assert, which sits at line 282. — The fix is to this spec.
- `reject: edits the spec under review` (acceptance, blind) The ATDD step was skipped and no red-phase commit exists, though the Design Notes' Pipeline line names ATDD and `bmad-build-auto`. — It is real, but the choice was made and recorded at the build's checkpoint ("Approve and continue", Implementation Notes and Design Notes). The pinning assert compares against `epics.md`, which changed first, so the leaf was red before the code change. A red phase can't be added after the fact; the only fix is rewording this spec.
- `false` (blind) The pin is circular: nothing independently checks the new sentence. — `epics.md` is the source of the description text by design (AD-21; `epics.md:2787`). The Acceptance Auditor joined the string pieces in `book_tools.py:140-146` and found the old description with only the target sentence swapped.
- `false` (acceptance) The "Kept future date" matrix row has no evidence. — Behaviour didn't change. `test_agent_edit_form.py:137` (`test_a_future_finished_books_edit_form_sent_back_is_a_no_op`) proves it through the tool, and `test_edit_book_finished_on.py:560` proves it through the route.
- `reject: edits the spec under review` (blind) The Auto Run Result cites the route test for that row rather than the tool test. — Both exist (see above). Only the citation would change.
- `reject: edits the spec under review` (blind) "a finished Book's can't be emptied" leaves out its noun. — The sentence is frozen word for word in the Intent. Changing it means changing the Intent and `epics.md`.
- `low` (blind) No tool-level case for a future back-fill on a paused or side-read Book. — The diff changes only the description. The future check runs in `valid_fields` for every state, `test_edit_book_finished_on.py:611` covers the other callers, and the `back-fill-after-today` case pins it through the tool. Adding cases is more than a direct correction.
- `low` (blind) The description doesn't name the ordering refusals (after the current Reading's start, before an earlier finish). — The build's triage already rejected this: each 422 names its rule, and the Intent fixes one sentence.
- `low` (blind) The AD-21 drift entry's `summary:` still quotes the superseded wording, and `update:` is a new key. — The `update:` line says outright that it supersedes the summary and gives the wording to copy. The reconciliation pass reads the whole entry it closes.
- `false` (blind) The new `deferred-work.md` heading "build review of" matches no other entry. — Earlier entries use the same label, e.g. `deferred-work.md:22`, `:39` and `:619`.
- `false` (blind) The frontmatter `status: 'in-review'` is stale. — It is correct: this review is the independent one the build left owed ("Next: run `bmad-code-review` in a new session").
- `false` (spine-check) AD-21 "Edits are whole" (`ARCHITECTURE-SPINE.md:353`) is stale. — It is spine drift that is already an unresolved entry in `deferred-work.md`. The diff adds the new wording to it as an `update:` line, which the layer checked against `book_tools.py:142-143`. No new entry.

## Implementation Notes

- `epics.md` and `EDIT_BOOK`'s description now carry "A finishedOn you set or change can't be after today, and a finished Book's can't be emptied."; the string pieces were reflowed for ruff, and the joined text equals the old one with only that sentence swapped (checked in review). The test comment above the three `finishedOn` refusal cases was reworded. In `deferred-work.md`, the back-fill wording entry has a `resolved:` line, the AD-21 spine-drift entry has an `update:` line with the new wording (it stays unresolved), and a new section records two low deferrals (the "can't be emptied" scope; `add_book`'s description).
- No ATDD step: the user chose "Approve and continue" at the checkpoint (see Design Notes).

## Spec Change Log

## Review Triage Log

### 2026-12-01 — Review pass
- verdicts: 12 findings — high 0, medium 0, low 6, false 6, maybe-false 0
- findings:
  - `[low]` `[patch]` (blind, verification-gap) The comment above the three `finishedOn` refusal cases (`test_agent_book_write.py:208-212`) still says "the two refusals the description names … moved after today". — Comment reworded for the three cases and both specs.
  - `[low]` `[patch]` (blind) The AD-21 drift entry's `summary:` quotes the old wording and the new `update:` line doesn't say it replaces it. — The `update:` line now says it supersedes the summary's quote.
  - `[low]` `[defer]` (blind, edge-case) "a finished Book's can't be emptied" leaves out a Book with an earlier finished Reading that is being re-read or is paused; `_finished_on_failure` (`edit_book.py:105-110`) refuses emptying whenever `latest_finished()` exists. — Pre-existing scope (the old sentence said "A finished Book's" too); the intent fixes the sentence word for word. Recorded in `deferred-work.md`.
  - `[low]` `[defer]` (blind) `add_book`'s description doesn't name the after-today rule either. — Pre-existing; the intent puts `add_book` out of scope. Recorded in `deferred-work.md`.
  - `[low]` `[reject]` (blind) The new sentence leaves out the other `finishedOn` refusals (before the latest start, before an earlier finish, after an unfinished Reading's start). — Each 422 names its rule; listing them makes the description long for rare cases, and the intent fixes one sentence.
  - `[low]` `[reject]` (blind) No ATDD checklist or red-phase commit. — The user chose "Approve and continue" at the checkpoint, building in this session; recorded in Implementation Notes. The red state is implied: the pinning assert compares against `epics.md`, which changed.
  - `[false]` `[reject]` (blind) The reflow could have dropped a space, and the pin is circular. — Checked: the joined description with the new sentence swapped back for the old equals the baseline description exactly.
  - `[false]` `[reject]` (blind) The spec records no build (empty notes, no Auto Run Result). — Step-05 writes those; the review runs before it.
  - `[false]` `[reject]` (blind) Code Map cites `test_agent_book_write.py:271` for the assert, which is at 283. — The fix edits this build's spec.
  - `[false]` `[reject]` (spine-check) AD-21 "Edits are whole" (`ARCHITECTURE-SPINE.md:353`) is stale. — Spine drift, already an unresolved entry in `deferred-work.md`; the diff adds the new wording to it. Not a new entry.
  - `[false]` `[reject]` (edge-case) Claims check. — No claim of the spec falsified; noted for the count only.
  - `[false]` `[reject]` (verification-gap) — No gaps; its one other finding is the comment patch above.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Built with bmad-build at the user's request, 2026-12-01. Planned as planning only; at the checkpoint the user chose "Approve and continue", so the build ran in this session instead of `bmad-build-auto`, with no separate ATDD step.
- Why "set or change" and not "not in the future": an unchanged stored future date, sent back as `get_book`'s `editForm` gives it, saves. "Not in the future" would tell an agent to refuse its own round trip. "Moved" (the previous wording) reads oddly for a date that was empty, which is the back-fill case.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_book_write.py -q` -- expected: all pass.
- `npm run check` -- expected: exit 0.

## Auto Run Result

Status: in-review

- **Summary:** `edit_book`'s description says any `finishedOn` set or changed can't be after today, which covers a back-fill on an unread, paused or side-read Book; `epics.md` matches.
- **Review findings:** 12 (low 6, false 6). 2 patched (test comment; drift entry's `update:` line), 2 deferred (emptied-date scope; `add_book` description), 8 rejected with reasons in the triage log.
- **Verification:** `uv run pytest tests/test_agent_book_write.py -q` 45 passed; after the patches `npm run check` exit 0 (check:py passed, check:e2e 1030 passed, smoke passed). Matrix: tool listing pinned at `test_agent_book_write.py:283`; back-fill after today by the `back-fill-after-today` case; kept future date by `test_edit_book_finished_on.py` (all in check:py).
- **Residual risks:** AD-21 stays stale until the next spine reconciliation.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
