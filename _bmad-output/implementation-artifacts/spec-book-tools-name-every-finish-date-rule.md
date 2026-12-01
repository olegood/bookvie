---
title: "add_book and edit_book say every finish-date rule they enforce"
type: 'bugfix'
created: '2026-12-01'
status: 'in-review'
baseline_commit: 'a6c878c134019706c2b54678ffa73b2436d18993'
baseline_revision: '7db0d044dcd125d6cda38a8cce3c442275965ac8'
route: 'dispatch'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-21, "Edits are whole"), reconciled before the next epic: ARCHITECTURE-SPINE.md:353 still quotes edit_book's old finishedOn wording.
    evidence: |-
      Spine Check layer. Already recorded as the unresolved AD-21 entry in deferred-work.md (summary near line 2034); this run added an update: line there with the new wording, as the intent's Never clause asks ("Add an update: line to that entry ... rather than a new entry"), so no second deferred-work.md entry was written.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md:353
    severity: low
  - summary: >-
      edit_book's description still doesn't name three finishedOn refusals that _finished_on_failure enforces: before the Reading's start, before an earlier Reading's finish, and after the current Reading's start.
    evidence: |-
      Edge Case Hunter layer; backend/bookvie/intents/edit_book.py:111-140 returns finished_before_start_message, finished_before_earlier_finish_message and finished_after_current_start_message. Pre-existing; the intent scoped this change to the two phrases.
    location: >-
      backend/bookvie/agent/book_tools.py:142-143
    severity: low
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

### 2026-12-01 — Review pass
- verdicts: 15 findings — high 0, medium 0, low 6, false 9, maybe-false 0
- findings:
  - `[low]` `[defer]` (Spine Check) AD-21 "Edits are whole" (spine line 353) still quotes `edit_book`'s old wording — spine drift; the existing unresolved AD-21 entry in `deferred-work.md` got this run's `update:` line, as the intent asks, so no new entry.
  - `[low]` `[defer]` (Edge Case Hunter) `edit_book`'s description doesn't warn that a back-fill after the current Reading's start is refused — real (`edit_book.py:140`), pre-existing; grouped with the next three, deferred.
  - `[low]` `[defer]` (Edge Case Hunter) nor that a finishedOn before its Reading's start is refused — real (`edit_book.py:112`), pre-existing; same group.
  - `[low]` `[defer]` (Edge Case Hunter) nor that the latest finish can't move before an earlier Reading's finish — real (`edit_book.py:132`), pre-existing; same group.
  - `[low]` `[defer]` (Edge Case Hunter) the spec title's "every finish-date rule" overclaims, since the three rules above stay unnamed — same root cause; the intent scopes the change to two phrases.
  - `[false]` `[reject]` (Blind Hunter) the spec's Execution boxes are unticked and Implementation Notes empty — the fix edits this build's spec; Finalize records the run under Auto Run Result.
  - `[low]` `[patch]` (Blind Hunter) the ATDD checklist's green-phase items (`atdd-checklist-book-tools-name-every-finish-date-rule.md:64-66`) were still open — the implementer ticked the three boxes; the checklist's pytest command then ran (154 passed).
  - `[false]` `[reject]` (Blind Hunter) "it" in the new `edit_book` sentence is ambiguous — the intent fixes that sentence word for word, so the wording is out of scope by the intent's own terms.
  - `[false]` `[reject]` (Blind Hunter) the AD-21 entry's stacked `update:` lines mislead — the new line opens "supersedes the wording in the update above", so the current wording is unambiguous.
  - `[false]` `[reject]` (Blind Hunter) no test pins that a finishedOn of today is accepted — `test_add_book.py:162` sends `finishedOn=TODAY.isoformat()` and expects success, through the same `valid_fields` the tool uses.
  - `[false]` `[reject]` (Blind Hunter) the `add_book` `resolved:` line oversells its test — "on `finishedOn` alone" describes what the case asserts (the error's field list is exactly `("finishedOn",)`), which is accurate.
  - `[false]` `[reject]` (Blind Hunter) Story 12.4's spec and ATDD checklist still quote the old descriptions — those are done, historical records; `epics.md` is the source of truth and `deferred-work.md` traces each change.
  - `[false]` `[reject]` (Intent Alignment) the spine still quotes the old wording — the intent forbids editing the spine; same drift as the Spine Check row.
  - `[false]` `[reject]` (Intent Alignment) "even during a later Reading" stands for two states — intended wording (Design Notes); the read-again test covers both.
  - `[false]` `[reject]` (Intent Alignment) `add_book` says "not after today" while the refusal says "can't be in the future" — the intent chose that wording on purpose; same meaning.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Planned with bmad-build at the user's request, 2026-12-01: planning only. The build runs in `bmad-build-auto`; the user also chose one spec for both entries over a split.
- "even during a later Reading" covers both a Book being read again and one paused after an earlier finish, the two cases the deferred entry names, without naming the Reading states. `add_book` says "not after today" rather than `finish_reading`'s "not in the future", to match `edit_book`'s "can't be after today".

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_book_write.py` -- expected: pass.
- `npm run check` -- expected: pass.

## Auto Run Result

Status: in-review

**Summary.** `add_book`'s and `edit_book`'s descriptions now name the finish-date rules the intent lists: `add_book`'s finishedOn is "not after today", and `edit_book`'s finishedOn "can't be emptied once the Book has been finished, even during a later Reading." The `epics.md` lines and the tests landed in the ATDD commit `7db0d044dcd125d6cda38a8cce3c442275965ac8`; this run changed the code to match.

**Files changed**
- `backend/bookvie/agent/book_tools.py` -- the two phrases in `ADD_BOOK` and `EDIT_BOOK`, string pieces reflowed; no other text changed.
- `_bmad-output/implementation-artifacts/deferred-work.md` -- `resolved:` lines on the two entries this spec closes, an `update:` line on the AD-21 spine-drift entry, and one new deferred entry from this review.
- `_bmad-output/test-artifacts/atdd-checklist-book-tools-name-every-finish-date-rule.md` -- green-phase boxes ticked (review patch).
- this spec -- status, baseline, triage log, result.

**Review findings.** 15 findings from 5 layers (Verification Gap reported none). 1 patch (low): ATDD checklist boxes. 2 deferred (both low): the AD-21 spine drift, already tracked by its existing entry; and `edit_book`'s three unnamed reading-order refusals, appended to `deferred-work.md`. 9 rejected as false (reasons in the Review Triage Log). Patched by verdict: high 0, medium 0, low 1.

**Follow-up review recommended:** false -- only one low patch, to a Markdown checklist.

**Verification**
- `cd backend && uv run pytest tests/test_agent_book_write.py` -- 50 passed (after implementation).
- `npm run check` -- exit 0, smoke ok (after implementation, run alone).
- After the review patch: `cd backend && uv run pytest tests/test_agent_book_write.py tests/test_agent_cover_url.py tests/test_home_recency.py -q` -- 154 passed; `npm run check` -- exit 0, smoke ok (run alone).
- Matrix audit: row 1 by the description-equality tests in `test_agent_book_write.py`; row 2 by `BOOK_CASES` `add_book/finished-on-after-today`; row 3 by `test_edit_book_refuses_an_emptied_finished_on_on_a_book_read_again_as_its_route_does` (active and paused); row 4 by `test_edit_book_finished_on.py:511` `test_an_empty_finished_on_is_fine_without_a_finished_reading`.

**Helpers.** None added.

**Run notes.** The run started with no invocation prompt; it took this spec, the only `ready-for-dev` one, whose red-phase tests were the latest commit. The harness ran the subagents in the background although the workflow asks for blocking calls; each result was awaited before the next step, and no Playwright run overlapped.

**Residual risks.** None beyond the deferred items.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
