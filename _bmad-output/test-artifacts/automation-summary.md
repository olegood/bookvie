---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-01'
storyId: 'edit-book-says-any-finish-date-not-after-today'
storyKey: 'spec-edit-book-says-any-finish-date-not-after-today'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-edit-book-says-any-finish-date-not-after-today.md (Intent, Always/Never, I/O matrix, ACs, Review Findings)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one", pytest half)
  - backend/bookvie/agent/book_tools.py (EDIT_BOOK), domain/finished_on.py, intents/edit_book.py (_finished_on_failure, _readings)
  - backend/tests/test_agent_book_write.py, test_agent_write.py (Case, _twins, _route_answer, seed ids), test_agent_edit_form.py, test_edit_book_finished_on.py
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md (core; skimmed. No Playwright Utils, no Pact)
---

# Automation Summary: edit_book's description says any finish date it sets can't be after today

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`b86ff79`, the code review's commit) reads `status: 'done'`, and the tree was clean. The spec is standalone (deferred from Story 12.4) and has no `development_status` key.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`, `backend/pyproject.toml`). The change is one sentence in an MCP tool description: backend only, no browser surface.
- **Framework:** pytest. Playwright isn't used by this run.
- **Mode:** BMad-Integrated, from the spec and its review findings.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false` (`_bmad/tea/config.yaml`); `tea_browser_automation: auto`, but there is no UI change, so no browser exploration; `tea_execution_mode: auto`.

## Coverage plan

The description text is pinned character for character by `test_agent_book_write.py:282` (against `DESCRIPTIONS["edit_book"]`, read from `epics.md`). The refusals it names are pinned through the tool as through the route by the `BOOK_CASES` rows `finished-on-emptied`, `finished-on-moved-after-today` and `back-fill-after-today` (unread Book) at `:212-214`. The kept-future-date row of the I/O matrix is pinned through the tool by `test_agent_edit_form.py:137` and through the route by `test_edit_book_finished_on.py:560`.

One gap remained. The new sentence, "A finishedOn you set or change can't be after today", is meant for every Book, and the spec's Problem names an unread, paused or side-read Book. Only the unread Book had a tool-level row; the code review raised the other two and rejected them as low for the review, which leaves them to this step.

| Target | Level | Priority | Leaf |
|---|---|---|---|
| A back-fill after today on a paused Book: refused on `finishedOn`, tool equals route, nothing written | API (MCP contract) | P2 | `backend/tests/test_agent_book_write.py:219` |
| A back-fill after today on a Side read with no Readings: refused alike | API (MCP contract) | P2 | `:220` |

**Scope:** selective. Two rows in the existing parametrized contract test (`test_add_book_and_edit_book_store_and_answer_exactly_as_their_intent_routes`). Each runs the same input through the tool and the route and compares the answers (messages included), the stored bytes and the temp files. No e2e leaf: the description has no browser surface.

**Priority:** P2. The rule itself is P1-proven by the existing rows and `test_edit_book_finished_on.py:611`; these rows extend it to the states the description now speaks for.

**Generation:** sequential, in this session. `tea_execution_mode: auto` would resolve to subagent; two table rows in one file didn't justify a separate API worker, so no 3A or 3B subagent ran and no temp JSON was written.

## Files

- **Updated:** `backend/tests/test_agent_book_write.py`: two `BOOK_CASES` rows (`:219-220`) with a comment (`:215-218`).
- **Updated:** this summary.
- **ATDD checklist:** none exists for this spec. The build skipped ATDD at the user's choice (spec, Implementation Notes and Review Findings), so there is nothing to tick.
- **Production code:** none changed. The mutation probe below edited `backend/bookvie/domain/finished_on.py:83` and reverted that same edit with `sed`; afterwards `git status` showed only the test file.

## Helpers

- **Reused:** `Case`, `_twins`, `_route_answer` and the parametrized contract test (`test_agent_write.py`, `test_agent_book_write.py`); the `PAUSED_FORM` and `SIDE1_FORM` seed forms; `AFTER_TODAY` (`test_agent_book_write.py:172`).
- **Added:** none.

## Validation

- `uv run pytest tests/test_agent_book_write.py -q -k after-today`: 4 passed (the two new rows, `finished-on-moved-after-today`, `back-fill-after-today`).
- **Mutation probe** (future check off, `finished_on.py:83` `... and False`): `back-fill-after-today-on-a-side-read`, `back-fill-after-today` and `finished-on-moved-after-today` failed; `back-fill-after-today-on-a-paused-book` passed. Reverted. The paused row passing is expected: on a paused Book a date after today is also after the current Reading's start, so `_after_current_start` (`edit_book.py:107`) refuses it too. The row still proves the refusal the description promises, and its comment says which rules back it.
- `uv run pytest tests/test_agent_book_write.py tests/test_agent_edit_form.py tests/test_edit_book_finished_on.py -q`: 96 passed.
- `uv run ruff format` and `uv run ruff check` on the file: clean.
- `npm run check:py`: 2616 passed (the review's 2614 plus the 2 new rows).
- No Playwright run and no CLI browser session, so nothing to clean up. No temp artifact outside the scratchpad.

## Assumptions and risks

- `AFTER_TODAY` follows `tests.helpers.TODAY`, and the twins get `FakeClock(TODAY)`, so the rows stay the day after today if `TODAY` moves.
- The case table checks the error code and field names, and compares the message tool against route, not against a literal. So the paused row can't tell which of the two rules answered; the literal "Finished on can't be in the future." stays pinned by the route tests.
- The two low deferrals from the build's review (the scope of "can't be emptied"; `add_book`'s description) stay open in `deferred-work.md`. They are wording, not behaviour, so this run adds no test for them.

## Playwright Utils deviations

None. No Playwright file was generated or changed, and `tea_use_playwright_utils` is false.

## Next

The spec's pipeline ends here. Run `bmad-testarch-trace` at the next gate if wanted. The AD-21 spine-drift entry must be reconciled before Epic 19's first story (AGENTS.md "Architecture spine").
