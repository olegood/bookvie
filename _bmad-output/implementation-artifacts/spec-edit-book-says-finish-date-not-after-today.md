---
title: "edit_book's description says a changed finish date can't be after today"
type: 'bugfix'
created: '2026-12-01'
status: 'done'
baseline_revision: '743ada89a994632de189a65425846f6c3c139e65'
route: 'dispatch'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-21, "Edits are whole"), reconciled before the next epic: ARCHITECTURE-SPINE.md:353 still paraphrases the old edit_book sentence.
    evidence: |-
      Spine Check layer. The bullet says the description says finishedOn "can be changed but not emptied"; the code now says "can be changed but not emptied or moved after today". The spec's Boundaries forbid editing the spine; recorded in deferred-work.md.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md:353
    severity: low
  - summary: >-
      edit_book's description scopes the after-today rule to a finished Book, but a future back-fill on an unfinished Book is refused too.
    evidence: |-
      Edge Case Hunter layer. edit_book.py:174-175 back-fills a Reading when there is no finished one, and parse_book_fields applies the future check with no kept date. Pre-existing scope; the spec fixed the sentence word for word.
    location: >-
      backend/bookvie/agent/book_tools.py:142
    severity: low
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
- [x] `_bmad-output/planning-artifacts/epics.md` -- in Story 12.4's `edit_book` Description line, replace "can be changed but not emptied." with "can be changed but not emptied or moved after today." -- the expected text the tests read (ATDD's red step).
- [x] `backend/bookvie/agent/book_tools.py` -- make the same change in `EDIT_BOOK`'s description, keeping lines within ruff's limit -- the fix.
- [x] `_bmad-output/implementation-artifacts/deferred-work.md` -- add a `resolved:` line to the entry at line 2025 when done; record the spine drift for AD-21 "Edits are whole".

**Acceptance Criteria:**
- Given the bookvie MCP server, when a client lists its tools, then `edit_book`'s description says a finished Book's `finishedOn` "can be changed but not emptied or moved after today", and the rest of it is unchanged.
- Given the change, when `npm run check` runs, then it passes, including `test_edit_book_requires_every_form_key_and_advertises_the_storys_description`.

### Review Findings

Code review, 2026-12-01 (`bmad-code-review`, new session; diff `743ada8..1e637a5`). Layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check. All five reported. 0 decision-needed, 0 patch, 2 defer (both already recorded by the build, so no new `deferred-work.md` bullet), 10 rejected (12 findings; the two merged lines below each cover two).

- [x] [Review][Defer] AD-21 "Edits are whole" bullet still paraphrases the old sentence [`ARCHITECTURE-SPINE.md:353`] — deferred: spine drift, reconciled before the next epic. Already recorded in `deferred-work.md` ("build-auto review of" section) and in the `deferred:` list. It is now the only unresolved spine-drift entry, so `bmad-build`/`bmad-build-auto` will stop at Epic 19's first story until it is reconciled. (spine-check)
- [x] [Review][Defer] The after-today rule is scoped to "A finished Book's finishedOn", but a future back-fill on an unfinished Book is refused too [`backend/bookvie/agent/book_tools.py:142`] — deferred: the intent fixes the sentence word for word. Already recorded in `deferred-work.md` and in the `deferred:` list. (edge-case)

Re-run in this session: `uv run pytest tests/test_agent_book_write.py -q`, 42 passed. The Verification Gap layer's own run: `-k edit_book`, 37 passed.

Full check for AC-2, 2026-12-01, this session (no patch, so not required by the gate): `npm run check` exit 0. check:py 2611 passed, check:e2e 1030 passed, check:api and smoke ok (the log prints no separate unit-test count).

**Rejected**
- `false` (acceptance) The `resolved:` line and the `deferred:` location cite `book_tools.py:142`, but the sentence is on 141. — `sed -n 140,143p` shows the sentence on line 142, so the citation is right.
- `false` (blind) The new drift entry blocks Epic 19 and nothing says so. — That stop is the gate AGENTS.md "Architecture spine" sets up for this case, and the defer item above says so. No `epic-19` key exists in `sprint-status.yaml` yet.
- `false` (blind) Calling the back-fill gap "pre-existing" is wrong. — Before this change the description said nothing about the future check, so a back-fill on an unfinished Book already got an unannounced 422. The bad outcome predates the diff.
- `false` (blind) The `resolved:` line overstates what was fixed. — The closed entry asked for exactly this sentence ("add 'and not moved after today' to that sentence"). The open back-fill scope is the next entry down in the same file.
- `reject: edits the spec under review` (edge-case, blind) "moved after today" could be misread, e.g. a stored 2027-01-10 moved to 2027-01-05. — Read as a destination, the sentence covers that case: the new date is after today, and `book_form.py:72` exempts only the exact kept date. Rewording it means changing the frozen intent and `epics.md`.
- `reject: edits the spec under review` (acceptance, blind) The Code Map line numbers ("split across lines 141-142") are stale after the reflow. — That is a fix to this spec. The ATDD checklist item gave the location as it was before the change, which was true when it was written.
- `low` (blind) The back-fill deferral's suggested fix doesn't name `epics.md`. — `epics.md:2787` already says "Changing a description is a change to `epics.md` first", and `test_agent_book_write.py:271` fails if only the code changes. Unlikely to be missed.
- `low` (blind) No code comment keeps the `edit_book` and `finish_reading` wordings apart. — Harmonising them means editing `epics.md` on purpose, and this spec's Design Notes give the reason they differ. A comment is outside the intent's one-sentence change.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Built with bmad-build at the user's request, 2026-12-01 (planning only; the build is `bmad-build-auto`).
- Why "moved after today" and not "not in the future": since `spec-keep-an-unchanged-future-finish-date`, a stored future date that is sent back unchanged saves. "Not in the future" would tell an agent to refuse to send that `editForm` as it is, which breaks the description's own round trip.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_book_write.py -q` -- expected: all pass.
- `npm run check` -- expected: exit 0.

## Implementation Notes

- `epics.md` already carried the new sentence from the ATDD commit (`743ada8`). `EDIT_BOOK`'s description string was reflowed so each piece stays within ruff's line limit; the joined text is unchanged apart from the one sentence. The `deferred-work.md` entry from the previous spec's review has a `resolved:` line, and a new "spine drift" entry records AD-21's "Edits are whole" bullet (`ARCHITECTURE-SPINE.md:353`).

## Spec Change Log

## Review Triage Log

### 2026-12-01 — Review pass
- verdicts: 11 findings — high 0, medium 0, low 6, false 5, maybe-false 0
- findings:
  - `[low]` `[defer]` (spine-check) AD-21 "Edits are whole" bullet (`ARCHITECTURE-SPINE.md:353`) still paraphrases the old sentence. — Spine drift; the spec forbids a spine edit. Recorded in `deferred-work.md` and the `deferred` list.
  - `[false]` `[reject]` (blind) No record that the Verification commands ran. — Verification is recorded under `## Auto Run Result` at Finalize, as the workflow does; both commands were run by the orchestrator, not cited from the build.
  - `[low]` `[patch]` (blind) The ATDD checklist's three build items stay `- [ ]`. — Implementer ticked all three in `atdd-checklist-edit-book-says-finish-date-not-after-today.md:53-55`.
  - `[false]` `[reject]` (blind) `test_agent_cover_url.py` and `test_home_recency.py` were never run. — They ran inside `npm run check`'s `check:py` (2611 passed), and on their own after the patch: 146 passed with `test_agent_book_write.py`.
  - `[low]` `[reject]` (blind) Code Map line numbers (`book_tools.py:137-151`, "split across lines 141-142") are stale after the reflow. — The fix edits this build's spec.
  - `[false]` `[reject]` (blind) The spine-drift entry gives no target wording. — The entry quotes the new description text, "can be changed but not emptied or moved after today", which is the wording to copy.
  - `[false]` `[reject]` (blind) The drift entry doesn't name its epic, so it has no owner. — The spine gate counts every unresolved "spine drift" entry whatever its source_spec, and the next retro's reconciliation lists all of them; no epic is needed.
  - `[false]` `[reject]` (blind) "Deferred from: implementation of …" breaks the file's header pattern. — The file uses that form for spec-time deferrals (e.g. lines 1035, 1143, 1150). Moot anyway: the entry now sits under this review's "build-auto review of" heading with the other deferral.
  - `[low]` `[reject]` (blind) "Today" doesn't say whose today (server-local `clock.today()`). — Single-user local app whose agent runs on the same machine; the intent fixes the sentence word for word, and `finish_reading` has the same wording gap.
  - `[low]` `[reject]` (blind) Nothing says the `edit_book`/`finish_reading` wording difference is deliberate; a later cleanup could revert it. — The spec's Design Notes and the pinning test (`epics.md` text compared character for character) already guard it; a later change has to edit `epics.md` on purpose. Unlikely, and the fix adds a comment outside the intent's one sentence.
  - `[low]` `[defer]` (edge-case) The description scopes the after-today rule to a finished Book, but a future back-fill on an unfinished Book is refused too. — Pre-existing scope; the intent fixes the sentence word for word. Recorded in `deferred-work.md` and the `deferred` list.
  - Not counted (no findings): the verification-gap layer reported no gaps; the intent-alignment layer found the diff implements the strict reading, with both matrix rows covered.

## Auto Run Result

Status: in-review

- **Summary:** `edit_book`'s MCP description now says "A finished Book's finishedOn can be changed but not emptied or moved after today.", matching Story 12.4's Description line in `epics.md` (changed in the red-phase commit `743ada8`). The rest of the description is unchanged; the string pieces were reflowed for ruff.
- **Files changed:**
  - `backend/bookvie/agent/book_tools.py` — the one sentence in `EDIT_BOOK`'s description.
  - `_bmad-output/implementation-artifacts/deferred-work.md` — `resolved:` line on the entry at line 2025; a new "build-auto review of" section with the AD-21 spine drift and the back-fill wording deferral.
  - `_bmad-output/test-artifacts/atdd-checklist-edit-book-says-finish-date-not-after-today.md` — the three build items ticked.
  - this spec — status, tasks, notes, triage log, this result.
- **Review findings:** 11 counted (low 6, false 5). 1 patch applied (ATDD checklist ticks). 2 deferred (AD-21 spine drift; back-fill scope of the after-today wording). 8 rejected, each with its reason in the triage log: no-record-of-checks (false), extra tests unrun (false), stale Code Map (spec edit), drift entry lacks wording (false), drift entry lacks epic (false), header form (false), whose "today" (low, outside the word-for-word intent), wording-difference comment (low, guarded by the pinning test). Verification-gap and intent-alignment layers reported no findings.
- **Follow-up review recommended:** false. Patched: high 0, medium 0, low 1.
- **Verification:**
  - `cd backend && uv run pytest tests/test_agent_book_write.py -q` — 42 passed (after the build).
  - `npm run check` — exit 0 after the build (orchestrator's run, no other Playwright test run active).
  - After the patch: `uv run pytest tests/test_agent_book_write.py tests/test_agent_cover_url.py tests/test_home_recency.py -q` — 146 passed; `npm run check` — exit 0 (check:py 2611 passed, check:e2e 1030 passed, smoke ok).
  - Matrix audit: the tool-listing row is pinned by `test_agent_book_write.py:271` (and every test comparing listed descriptions with `DESCRIPTIONS`); the kept-future-date row by `test_edit_book_finished_on.py:560` and `test_agent_edit_form.py`. All ran in `check:py`.
- **Helpers added:** none.
- **Residual risks:** the AD-21 spine bullet is stale until the next reconciliation; an agent back-filling a future finish date on an unfinished Book still learns the rule only from the 422.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
