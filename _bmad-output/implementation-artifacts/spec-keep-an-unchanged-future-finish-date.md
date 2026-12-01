---
title: "Edit book keeps an unchanged finish date that lies after today"
type: 'bugfix'
created: '2026-12-01'
status: 'done'
followup_review_recommended: false
route: 'dispatch'
review_loop_iteration: 0
baseline_revision: '2430e24077ee1ef82a3994f0c7b6ec61f92a2742'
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
- [x] `backend/bookvie/domain/finished_on.py` -- add the `kept` exemption to `parse_finished_on` -- the one place the future rule lives.
- [x] `backend/bookvie/domain/book_fields.py`, `backend/bookvie/intents/book_form.py` -- thread `kept_finished_on` through -- keeps the edit context out of the pure parser's other callers.
- [x] `backend/bookvie/intents/edit_book.py` -- pass the latest finish date as `kept_finished_on`; update the docstring -- the fix itself.
- [x] `backend/tests/test_edit_book_finished_on.py` -- one test per I/O matrix row except the agent row; a unit test of `parse_finished_on` with `kept` (equal → accepted, different future → refused, `kept` in the past doesn't loosen anything).
- [x] `backend/tests/test_agent_edit_form.py` -- the agent round-trip row: a future-finished Book's `editForm` sent back unchanged is a 200 no-op.
- [x] `EXPERIENCE.md:157` -- after "Not in the future.", add: "In edit mode, a Book's stored date that is after today (the clock went back, or a restored backup) can be kept as it is; only a changed date is refused."
- [x] `_bmad-output/implementation-artifacts/deferred-work.md` -- add a `resolved:` line to the `deferred-work.md:1302` entry (the `parse_finished_on` one, not the spine one above it) naming this spec.

**Acceptance Criteria:**
- Given a Book whose latest finish date is after today, when the Edit book panel saves with only another field changed, then the save succeeds, the other field changes, and the finish date stays as stored.
- Given the same Book, when Finished on changes to another date after today, then it is refused on `finishedOn` with "Finished on can't be in the future." and nothing is saved.
- Given any other caller of the Finished on parser (add-book, the Finish dialog), when it sends a date after today, then it is refused exactly as before.

### Review Findings

`bmad-code-review`, 2026-12-01, session after the build. Layers: Blind Hunter (9), Edge Case Hunter (0), Verification Gap (0), Acceptance Auditor (2 low notes, no violations), Spine Check (0; checked AD-3, AD-6, AD-9, AD-18 to AD-21). Verdicts: 11 findings, high 0, medium 0, low 6, false 5.

- [x] [Review][Patch] EXPERIENCE.md's "only a changed date is refused" says every changed date is refused, though a changed date on or before today saves: say "a changed date after today is refused" (blind-hunter+acceptance-auditor; the build's residual risk) [`_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md:157`]
- [x] [Review][Patch] EXPERIENCE.md's exemption sentence comes before the row says what the field shows in edit mode, so two sentences in a row start "In edit mode": fold it into that sentence, after "editing it changes that date" (blind-hunter) [`_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md:157`]
- [x] [Review][Patch] The aside "(the clock went back, or a restored backup)" pairs a clause with a noun phrase; `finished_on.py` already says "a backup was restored": use that form in EXPERIENCE.md and the `edit_book` module docstring (blind-hunter) [`backend/bookvie/intents/edit_book.py:34`]
- [x] [Review][Patch] `valid_fields`'s docstring calls `kept_finished_on` "the one date after ``today`` it may keep", but `edit_book` passes the latest finish whether or not it is after today: say what the value is and does, as `book_fields.py` does (blind-hunter) [`backend/bookvie/intents/book_form.py:73`]
- [x] [Review][Defer] The `edit_book` agent tool's description doesn't say a changed finishedOn can't be after today [`backend/bookvie/agent/book_tools.py:141`] — deferred: pre-existing (the description never named the future rule; `finish_reading`'s does). The 422's message already tells the agent the rule, and an unchanged `editForm` now saves, so nothing in this change makes it worse.

Full check after the patches: 2026-12-01, `npm run check` exit 0 — pytest 2611 passed, unit (`node --test`) 487 passed, e2e 1028 passed, smoke ok. All four patches applied (EXPERIENCE.md:157 sentence folded into the edit-mode sentence and narrowed to "a changed date after today"; "a backup was restored" in `edit_book.py`'s docstring; `valid_fields`'s docstring reworded). Follow-up risk: none (`followup_review_recommended: false`).

**Rejected:**
- `false` (blind-hunter) The `parse_finished_on` unit test never calls with `kept=None`, so the default's future refusal is unpinned: `test_ac3_p1_every_other_finished_on_caller_still_refuses_a_date_after_today` asserts `parse_finished_on(KEPT, TODAY) == (None, FUTURE_MESSAGE)` (`backend/tests/test_edit_book_finished_on.py:620`) and that `kept` defaults to `None` (line 617). A date equal to today is the unchanged `> today` comparison, which this change doesn't touch.
- `false` (blind-hunter) The Year rule's matching gap has no `deferred-work.md` entry: the spec's Design Notes decide it is tracked only "if it ever matters"; no bad outcome is shown (it needs the clock to go back more than a year).
- `low` (blind-hunter) The spec cites the entry as `deferred-work.md:1302` and the Auto Run Result says line 1304: the fix edits the spec under review (the task line is frozen intent; 1302 was right when written, and the `resolved:` line added lines after it).
- `low` (blind-hunter) `review_loop_iteration: 0` after the build's review pass: the fix edits the spec under review, and the field is owned by `bmad-build-auto`.
- `false` (acceptance-auditor) AC-1 names the Edit book panel but the tests drive HTTP and the agent's `editForm`: the panel's prefill (`toPanelFields`) and `editForm` are held equal by `editForm.cases.json` (`backend/tests/test_edit_form_parity.py`, `frontend/src/lib/bookDetail.test.ts`), and the frontend has no client-side future check.

## Spec Change Log

## Review Triage Log

### 2026-12-01 — Review pass
- verdicts: 12 findings — high 0, medium 0, low 6, false 6, maybe-false 0
- findings:
  - `[low]` `[reject]` (blind-hunter) EXPERIENCE.md's new sentence "only a changed date is refused" can read as refusing every changed date, though a changed past date saves — the sentence follows "Not in the future.", so "refused" reads as refused by that rule; the copy is the spec's task text word for word, so rewording it is a change to the spec's copy, left for `bmad-code-review` to weigh.
  - `[low]` `[reject]` (blind-hunter) EXPERIENCE.md's sentence sits before the one that explains edit mode, so two sentences in a row start "In edit mode" — cosmetic; the spec's task names the spot ("after 'Not in the future.'").
  - `[low]` `[patch]` (blind-hunter) The `resolved:` line in `deferred-work.md` started with the spec name and put the date in parentheses, unlike the file's other lines (`resolved: <date>, …`, e.g. line 1975), so a grep for `resolved: 2026-12-01` missed it — rewritten to start `resolved: 2026-12-01, \`spec-keep-an-unchanged-future-finish-date.md\`.`
  - `[false]` `[reject]` (blind-hunter) The spec's `status` in the diff (`in-progress`) doesn't match its ticked tasks — the workflow owns `status`: step-04 sets `in-review` after the diff is staged, as Spec status ownership says; nothing in the code depends on it.
  - `[false]` `[reject]` (blind-hunter) `edit_book` computes `latest_finished()` twice (in `change()` and in `_finished_on_failure`), so the exempted date and the compared date are linked only implicitly — both call the same pure method on the same `book` inside one `change()`, so they can't differ; no caller diverges.
  - `[low]` `[patch]` (blind-hunter) `valid_fields` passed `finished_on_rule` and `kept_finished_on` to `parse_book_fields` by position; `check:py` runs no type checker, so a later reorder of the two optional parameters would swap them silently — both now passed by keyword (`backend/bookvie/intents/book_form.py:74`).
  - `[false]` `[reject]` (blind-hunter) No test goes through the Edit book panel's own prefill — the panel's prefill (`toPanelFields`) and the server's `editForm` are held equal by `editForm.cases.json`, tested on both sides (`backend/tests/test_edit_form_parity.py`, `frontend/src/lib/bookDetail.test.ts`); `test_a_future_finished_books_edit_form_sent_back_is_a_no_op` shows `editForm.finishedOn` is the stored "2026-11-05" and that it saves, and the parity cases copy the stored date with no date-relative logic.
  - `[false]` `[reject]` (blind-hunter) Untested edge cases: a non-latest future finish, a tied future latest finish, a future latest finish beside an active Reading — none gives a bad outcome: a non-latest date differs from `kept` and is refused (the parser test's "another future date" case); a tie has one date, which is `kept`; an unchanged date already passes the after-current-start rule (`test_an_unchanged_finish_already_past_the_current_start_still_saves_other_fields`).
  - `[false]` `[reject]` (blind-hunter) The new unit test spells the messages as literals instead of importing the constants — the module's convention is to pin user-facing copy as literals (every leaf in `test_edit_book_finished_on.py` does), so a copy change fails a test on purpose.
  - `[low]` `[reject]` (blind-hunter) The Year rule's matching gap has no `deferred-work.md` entry — out of scope by the intent itself ("Never: No change to … the Year rule"); the spec's Design Notes record it as conditional.
  - `[low]` `[reject]` (edge-case-hunter) EXPERIENCE.md:157's "only a changed date is refused" overstates, since a changed past date saves — same finding and same reason as the first row.
  - `[false]` `[reject]` (intent-alignment) The panel surface is exercised only by hand-built HTTP payloads — same refutation as the panel row above: `editForm.cases.json` holds the panel prefill equal to `editForm`, which the agent round-trip test drives end to end.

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

## Auto Run Result

Status: in-review

**Summary.** `parse_finished_on(raw, today, kept=None)` now skips the future check for a parsed date equal to `kept`; `parse_book_fields` and `valid_fields` pass `kept_finished_on` through, and `edit_book` passes the latest finished Reading's `finishDate` (or `None`). Every other future date, and every other caller (add-book, finish-reading, an edit-mode back-fill), is refused as before.

**Files changed:**
- `backend/bookvie/domain/finished_on.py` — the `kept` exemption and docstrings.
- `backend/bookvie/domain/book_fields.py` — `kept_finished_on` parameter, passed to the parser.
- `backend/bookvie/intents/book_form.py` — `valid_fields` threads `kept_finished_on` (keyword arguments).
- `backend/bookvie/intents/edit_book.py` — passes the latest finish date; docstring sentence.
- `backend/tests/test_edit_book_finished_on.py` — the ATDD's three leaves un-skipped (`_RED` removed); a parametrized `parse_finished_on` unit test (6 cases).
- `backend/tests/test_agent_edit_form.py` — the matrix's agent row: a future-finished Book's `editForm` sent back is a no-op.
- `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md` — the Finished on row's edit-mode sentence, as the spec gives it.
- `_bmad-output/implementation-artifacts/deferred-work.md` — `resolved:` line on the `parse_finished_on` entry (line 1304).

**Test helpers:** none added; the new tests reuse `connect_mcp`, `McpClient`, `text_of`, `LibraryBuilder`, `library_bytes`, `TODAY`, and the ATDD's `KEPT` and `FUTURE_MESSAGE`.

**Review.** 12 findings across five layers (spine-check and verification-gap reported none). Patches applied: 2, both `low` (the `resolved:` line's format; keyword arguments in `valid_fields`). Deferred: none. Rejected: 10 — see the triage log for each reason (6 `false`; 4 `low`: the EXPERIENCE.md wording, reported twice, and placement, both the spec's dictated copy, and the Year gap, which the intent excludes).

**Follow-up review recommended:** false — patched: high 0, medium 0, low 2.

**Verification.**
- Implementer: `uv run pytest tests/test_edit_book_finished_on.py tests/test_agent_edit_form.py tests/test_finish_reading.py tests/test_add_book.py -q` 177 passed; mutation probe (drop `and finished_on != kept`, restored by hand with `sed`): AC-1, AC-2, the two accept cases of the unit test and the agent round trip failed, as expected.
- Orchestrator, after the build: the same pytest run, 177 passed; `npm run check` exit 0 (check:api, check:py, check:e2e 1028 passed, check:smoke).
- Orchestrator, after the review patches: the same pytest run, 177 passed; `npm run check` exit 0 again (check:e2e 1028 passed). One Playwright run at a time: only the Playwright MCP servers were running (`pgrep`), no test run.
- Matrix audit: every I/O row is covered by a test that ran and passed — kept and untrimmed (AC-1 leaf), moved to a future and to a past date (AC-2 leaf), back-fill (AC-3 leaf), agent round trip (`test_agent_edit_form.py`).

**Residual risks.** The EXPERIENCE.md sentence "only a changed date is refused" is the spec's copy; read alone it could suggest a changed past date is refused too (it isn't). `bmad-code-review` may want it to say "a changed date after today".

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
