---
title: "edit_book names the finish-date rules that compare it with other Readings' dates"
type: 'bugfix'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_revision: '16675d24f005117093146377cc35b930e7c4f3f3'
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-21, "Edits are whole"), reconciled before the next epic: the bullet still quotes edit_book's old finishedOn sentence.
    evidence: |-
      Spine Check layer; ARCHITECTURE-SPINE.md:353 vs backend/bookvie/agent/book_tools.py:142-144. Recorded in deferred-work.md.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md:353
    severity: low
  - summary: >-
      Spine drift (AD-19, "Back-filled finishes in edit"), reconciled before the next epic: AD-19 doesn't state the before-its-own-start refusal.
    evidence: |-
      Spine Check layer; backend/bookvie/intents/edit_book.py:111-112 enforces finished_before_start_message. Pre-existing. Recorded in deferred-work.md.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md:328
    severity: low
context:
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the build-auto review of `spec-book-tools-name-every-finish-date-rule.md` (`deferred-work.md`, its last entry). `_finished_on_failure` (`backend/bookvie/intents/edit_book.py:105-140`) refuses three `finishedOn` values that `edit_book`'s description never mentions: a date before its Reading's start, a latest finish before an earlier Reading's finish, and a finish (latest or back-filled) after the current Reading's start. An agent gets those 422s unwarned.

**Approach:** Change one sentence in Story 12.4's `edit_book` Description line in `epics.md` first, then in `book_tools.py`:
- "A finishedOn you set or change can't be after today, and it can't be emptied once the Book has been finished, even during a later Reading." becomes "A finishedOn you set or change can't be after today, before the start of the Reading it finishes, before an earlier Reading's finish, or after the current Reading's start, and it can't be emptied once the Book has been finished, even during a later Reading."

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
- [x] `_bmad-output/planning-artifacts/epics.md` -- replace the sentence on line 2949 -- the description's source of truth.
- [x] `backend/tests/test_agent_book_write.py` -- add one parametrized test that seeds, per case, a Book and sends `edit_book` a `finishedOn` that hits each rule (before its Reading's start; latest before an earlier finish; latest moved after the current start; back-fill after the current start on a paused Book), and asserts the tool's error equals the route's, on `finishedOn`, with the library unchanged -- pins each rule the description now names, through the tool as through the route.
- [x] `backend/bookvie/agent/book_tools.py` -- copy the new sentence into `EDIT_BOOK` -- the code follows `epics.md`.
- [x] `_bmad-output/implementation-artifacts/deferred-work.md` -- add the `resolved:` line and the new spine-drift entry named in the Code Map.

**Acceptance Criteria:**
- Given the description as changed, when `cd backend && uv run pytest tests/test_agent_book_write.py` runs, then it passes, and it fails if the code string differs from `epics.md`.
- Given the change, when `npm run check` runs, then it passes, with no change to any refusal, route or view.

### Review Findings

Code review, 2026-12-01 (`bmad-code-review`, new session; diff `16675d2..7636307`). Layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check. All five reported. 1 decision-needed (resolved as a patch), 2 patch, 2 defer, 5 rejected (10 findings in 8 lines; merged lines name every layer that raised them). The Verification Gap layer found no gaps. No manual AC: both ACs are commands. No follow-up risk (`followup_review_recommended: false`).

Re-run in this session: `uv run pytest tests/test_agent_book_write.py` (Acceptance Auditor layer), 56 passed.

Full check after the patches, 2026-12-02, this session: `npm run check` exit 0. check:py 2625 passed, check:e2e 1030 passed, check:api and smoke ok (the log prints no separate unit-test count). Focused re-run first: `uv run pytest tests/test_agent_book_write.py tests/test_edit_book_finished_on.py tests/test_agent_cover_url.py tests/test_home_recency.py -q`, 190 passed.

- [x] [Review][Decision] "before its Reading's start" can be misread for a back-fill (edge-case+blind+acceptance) — `_finished_on_failure` (`backend/bookvie/intents/edit_book.py:106-107`) gives a back-fill on a Book with no finished Reading only the after-current-start check. The back-filled Reading has no start, so the phrase holds only vacuously. On a paused Book, the only Reading an agent can see is the current one, so it may read "its Reading" as that one. Together with "after the current Reading's start", the sentence then seems to rule out every date but the start day, and the agent may not attempt a valid back-fill. The build's residual risk and triage row 3 describe this the other way round (a warned refusal that never comes). The sentence is the frozen intent's, word for word, so only Oleg can change it. Resolved 2026-12-02: Oleg chose to change the wording, so this became a patch: "before the start of the Reading it finishes" in the intent, `epics.md:2949` and `EDIT_BOOK` (see Spec Change Log).
- [x] [Review][Patch] Change "before its Reading's start" to "before the start of the Reading it finishes" (from the decision above) [`_bmad-output/planning-artifacts/epics.md:2949`, `backend/bookvie/agent/book_tools.py:142-146`] — also the test comment at `backend/tests/test_agent_book_write.py:634` and the two `deferred-work.md` quotes.
- [x] [Review][Patch] The AD-19 drift entry gives no spine line [`_bmad-output/implementation-artifacts/deferred-work.md`, AD-19 entry; spec frontmatter `deferred[1].location`] — point both at the "Back-filled finishes in edit" bullet, `ARCHITECTURE-SPINE.md:328`, where the before-its-own-start rule belongs.
- [x] [Review][Patch] The ATDD checklist's build items are still unticked [`_bmad-output/test-artifacts/atdd-checklist-edit-book-names-its-reading-date-finish-rules.md:67-69`] — the build did all three. The previous spec's build ticked its checklist the same way (`5006de4`).
- [x] [Review][Defer] AD-21 "Edits are whole" still quotes the old sentence [`ARCHITECTURE-SPINE.md:353`] — deferred: spine drift, reconciled before the next epic. Already recorded by the build in `deferred-work.md`, so no second entry.
- [x] [Review][Defer] AD-19 "Back-filled finishes in edit" doesn't state the before-its-own-start refusal [`ARCHITECTURE-SPINE.md:328`] — deferred: pre-existing spine drift, reconciled before the next epic. Already recorded by the build in `deferred-work.md`, so no second entry.

**Rejected**
- `false` (blind) Verification ran only two of the ATDD checklist's four test files. — `npm run check` runs the whole pytest suite, `test_agent_cover_url.py` and `test_home_recency.py` included, and the build recorded it as exit 0.
- `low` (blind) The tie cases left to `bmad-testarch-automate` (a finish equal to the earlier finish or the current start, accepted through the tool) are recorded only in a rejected triage line. — Tool and route run the one `_finished_on_failure`. The route tests in `test_edit_book_finished_on.py` pin both ties, and automate reviews coverage itself. Recording a handoff adds a bookkeeping entry for a gap no one would hit.
- `false` (blind) The AD-21 drift entry doesn't cite `epics.md:2949`. — The entry quotes the whole new sentence, which is all the reconciliation copies. AD-21 already says each description equals its `epics.md` text.
- `false` (blind) The AD-19 entry reads as if this spec caused the drift. — The entry says "Pre-existing; the code is right."
- `false` (blind) The `resolved:` line says "three refusals" for a four-case test, with no location. — The test pins three refusals; two of its cases cover the after-current-start one. The full test name is given and can be searched.

## Implementation Notes

## Spec Change Log

- 2026-12-02, code review (Oleg's decision on the review's decision-needed finding): the Approach sentence's "before its Reading's start" becomes "before the start of the Reading it finishes". On a paused Book an agent could read "its Reading" as the current one, and the sentence then seemed to rule out every back-fill but the start day. `epics.md:2949`, `EDIT_BOOK` and the `deferred-work.md` quotes changed with it. No rule changed.

## Review Triage Log

### 2026-12-01 — Review pass
- verdicts: 12 findings — high 0, medium 0, low 7, false 5, maybe-false 0
- findings:
  - `[low]` `[patch]` (Blind Hunter) The new `deferred-work.md` citations read `book_tools.py:142-145`; the sentence ends on line 144 — both changed back to `142-144`.
  - `[false]` `[reject]` (Blind Hunter) The build left no record in the spec (no Auto Run Result, verification unrecorded) — the Auto Run Result and Verification record are written at Finalize, below; a build doesn't write them earlier.
  - `[low]` `[reject]` (Blind Hunter) Design Notes say "its Reading's start" covers a back-fill, but `_finished_on_failure` (`edit_book.py:106-107`) never refuses a back-fill before a start, so the description warns of a refusal that doesn't come for back-fills — the fix edits this spec's notes or the intent's word-for-word sentence; an agent avoiding a back-fill before its own Reading's start loses nothing.
  - `[false]` `[reject]` (Blind Hunter) The `resolved:` line is written before the spec is done — the spec's Tasks ask for it in this build, and the line quotes the sentence the code and `epics.md` now carry; a later change of wording would update it with the code.
  - `[low]` `[reject]` (Blind Hunter) No test shows a finish equal to the earlier finish or the current start is accepted through the tool — "before"/"after" already read as strict, the tool and the route run the same `_finished_on_failure`, and `test_edit_book_finished_on.py` covers the route; left for `bmad-testarch-automate`.
  - `[false]` `[reject]` (Blind Hunter) No test pins which message wins when two rules break at once, so tool and route could diverge — both call the one `_finished_on_failure`, whose order is fixed (`edit_book.py:105-117`); they can't diverge.
  - `[false]` `[reject]` (Blind Hunter) Extra blank line before the new `deferred-work.md` section — the file already separates sections with two blank lines (e.g. lines 2043-2044, 2062-2063).
  - `[low]` `[patch]` (Blind Hunter) The new section heading "Deferred from: build of …" misnames its source — renamed to "Deferred from: build-auto review of spec-edit-book-names-its-reading-date-finish-rules (2026-12-01)", the heading form this workflow uses for review deferrals.
  - `[low]` `[reject]` (Blind Hunter) The drift entry doesn't give AD-21's replacement wording — it quotes the full new sentence, which is what AD-21's bullet restates; the reconciliation pass writes the spine's text.
  - `[low]` `[defer]` (Spine Check) AD-21 "Edits are whole" (`ARCHITECTURE-SPINE.md:353`) still quotes the old sentence — spine drift, already recorded in `deferred-work.md` per the spec's Boundaries.
  - `[low]` `[defer]` (Spine Check) AD-19 doesn't state the before-its-own-start refusal (`edit_book.py:111-112`) — pre-existing spine drift; added to `deferred-work.md`.
  - `[false]` `[reject]` (Intent Alignment) R3: the sentence says "you set or change" but the before-start check also runs on an unchanged date, and compares only the latest finished Reading — the wording is the intent's, word for word; an unchanged stored date before its start can't exist with valid data, so no agent meets the gap. (Edge Case Hunter and Verification Gap reported no findings.)

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Built with bmad-build at the user's request, 2026-12-01.
- Route is `dispatch`, not `oneshot`, although the change is small: the pipeline runs ATDD before the build, and `oneshot` would implement in this session without a checkpoint.
- "its Reading's start" covers both the latest finished Reading and a back-filled one; "the current Reading's start" is the Reading in progress or paused. The rules are named as conditions, not as refusal copy, so the messages stay where they are.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_book_write.py tests/test_edit_book_finished_on.py` -- expected: pass.
- `npm run check` -- expected: exit 0.

## Auto Run Result

Status: in-review

- **Change:** `edit_book`'s description now names the three Reading-date finish rules: "A finishedOn you set or change can't be after today, before its Reading's start, before an earlier Reading's finish, or after the current Reading's start, and it can't be emptied once the Book has been finished, even during a later Reading." It matches Story 12.4's Description line in `epics.md` (changed in the ATDD commit `16675d2`) character for character.
- **Files changed:**
  - `backend/bookvie/agent/book_tools.py` -- the `EDIT_BOOK` sentence, string pieces reflowed.
  - `_bmad-output/implementation-artifacts/deferred-work.md` -- `resolved:` line on the originating entry; new section with the AD-21 and AD-19 spine-drift entries.
  - this spec -- status, baseline, ticked tasks, triage log, result.
- **Review:** 12 findings. 2 patches applied (both `low`: line citations back to `142-144`; section heading renamed). 2 deferred (spine drift, AD-21 and AD-19). 8 rejected with the reasons in the triage log (5 `false`, 3 `low`).
- **Follow-up review recommended:** false. Patched: high 0, medium 0, low 2.
- **Helpers:** no test helper added; the ATDD commit's parametrized test reuses `LibraryBuilder`.
- **Verification:** `cd backend && uv run pytest tests/test_agent_book_write.py tests/test_edit_book_finished_on.py` -- 86 passed, before and after the patches. `npm run check` -- exit 0 (smoke ok), run twice, once after implementation and once after the patches, with no other Playwright test run going.
- **Residual risk:** the prescribed sentence says "before its Reading's start" for any finishedOn, but a back-fill on a Book with no finished Reading is never refused for that (triage row 3). The wording is the intent's.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
