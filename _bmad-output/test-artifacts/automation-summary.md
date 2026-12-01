---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-01'
storyId: 'edit-book-says-finish-date-not-after-today'
storyKey: 'spec-edit-book-says-finish-date-not-after-today'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-edit-book-says-finish-date-not-after-today.md (Intent, Always/Never, I/O matrix, ACs, Review Findings)
  - _bmad-output/test-artifacts/atdd-checklist-edit-book-says-finish-date-not-after-today.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one", pytest half)
  - backend/bookvie/agent/book_tools.py (EDIT_BOOK), domain/finished_on.py, intents/edit_book.py
  - backend/tests/test_agent_book_write.py, test_agent_write.py (_twins, _route_answer, Case), test_agent_edit_form.py, test_edit_book_finished_on.py, helpers.py (TODAY), conftest.py (FakeClock)
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md (core; skimmed. No Playwright Utils, no Pact)
---

# Automation Summary: edit_book's description says a changed finish date can't be after today

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`fbf9870`, the code review's commit) reads `status: 'done'`, and the tree was clean. The spec is standalone (deferred from Story 12.4) and has no `development_status` key.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`, `backend/pyproject.toml`). The change is one sentence in an MCP tool description. It is backend only, with no browser surface.
- **Framework:** pytest. Playwright isn't used by this run.
- **Mode:** BMad-Integrated, from the spec, its review findings and the ATDD checklist.
- **Config:**
  - `tea_use_playwright_utils: true`, but the package isn't installed and no Playwright file was touched.
  - `tea_use_pactjs_utils: true`, but this repo has no contract testing.
  - `tea_browser_automation: auto`. No browser exploration, because there is no UI change.
  - `tea_execution_mode: auto`.

## Coverage plan

The ATDD leaves pin the description text character for character: `test_agent_book_write.py:271`, `test_agent_cover_url.py:331` and `test_home_recency.py:429`. The kept-future-date row of the I/O matrix is pinned through the tool by `test_agent_edit_form.py:137` and through the route by `test_edit_book_finished_on.py`.

One gap remained. The description now names two refusals for a finished Book's `finishedOn`: emptied, and moved after today. Both are tested on the HTTP route only. The tool-vs-route contract table (`BOOK_CASES`) had no case for either, so nothing showed that the tool refuses what its description says it refuses, the way the route does.

| Target | Level | Priority | Leaf |
|---|---|---|---|
| A finished Book's `finishedOn` emptied: refused on `finishedOn`, tool equals route, nothing written | API (MCP contract) | P1 | `backend/tests/test_agent_book_write.py:212` |
| A finished Book's `finishedOn` moved to the day after today: refused alike | API (MCP contract) | P1 | `:213` |
| A back-fill after today on an unread Book: refused alike (the scope gap deferred by the review) | API (MCP contract) | P2 | `:214` |

**Scope:** selective. Three rows in the existing parametrized contract test. Each row runs the same input through the tool and the route, and compares the answers (messages included), the stored bytes and the temp files. No e2e leaf, since the description has no browser surface.

**Priority:** P1 for the two refusals the description states, and P2 for the back-fill. The back-fill row pins today's behaviour behind the deferred wording gap (`deferred-work.md`, "build-auto review of spec-edit-book-says-finish-date-not-after-today"). If a later fix rewords the description, the refusal itself stays proven.

**Generation:** sequential, in this session. `tea_execution_mode: auto` would resolve to subagent here. Three table rows in one file didn't justify a separate API worker, so no 3A or 3B subagent ran and no temp JSON was written.

## Files

- **Updated:** `backend/tests/test_agent_book_write.py`
  - Imports `timedelta` and `TODAY`.
  - Adds `AFTER_TODAY` (`:172`), the day after the twins' `FakeClock(TODAY)`.
  - Adds three `BOOK_CASES` rows (`:212-214`).
- **Updated:** this summary.
- **ATDD checklist:** `atdd-checklist-edit-book-says-finish-date-not-after-today.md` already had every line ticked by the build. `grep -cF '[ ]'` gives 0, so nothing changed there.
- **Production code:** none changed. The two mutation probes below edited `backend/bookvie/domain/finished_on.py:83` and `backend/bookvie/intents/edit_book.py:109`, and reverted those same edits with `sed`. Afterwards `git status` showed only the test file.

## Helpers

- **Reused:** `Case`, `_twins`, `_route_answer` and the parametrized `test_add_book_and_edit_book_store_and_answer_exactly_as_their_intent_routes` (`test_agent_write.py`, `test_agent_book_write.py`); the `FINISHED_FORM` and `UNREAD_FORM` seed forms; `TODAY` (`tests/helpers.py:106`).
- **Added:** none. `AFTER_TODAY` is a seed constant derived from `TODAY`, not a helper.

## Validation

- `uv run pytest tests/test_agent_book_write.py -q -k "finished-on-emptied or finished-on-moved or back-fill-after-today"`: 3 passed.
- **Mutation probe 1** (future check off, `finished_on.py:83` `... and False`): `finished-on-moved-after-today` and `back-fill-after-today` failed, and `finished-on-emptied` passed. Reverted.
- **Mutation probe 2** (emptied refusal off, `edit_book.py:109` `return None`): `finished-on-emptied` failed, and the other two passed. Reverted.
- `uv run pytest tests/test_agent_book_write.py tests/test_agent_edit_form.py tests/test_edit_book_finished_on.py -q`: 94 passed.
- `uv run ruff format` and `uv run ruff check` on the file: clean.
- `npm run check:py`: 2614 passed. That is the review's 2611 plus the 3 new rows.
- No Playwright run and no CLI browser session, so there was nothing to clean up. No temp artifact was written outside the scratchpad.

## Assumptions and risks

- `AFTER_TODAY` follows `tests.helpers.TODAY`. The twins get `FakeClock(TODAY)` from `connect_mcp` (`conftest.py:227`), so the row stays the day after today if `TODAY` moves.
- The case table checks the error code and field names. The message ("Finished on can't be in the future.", "A finish date can't be removed here.") is compared tool against route, not against a literal. The literals stay pinned by `test_edit_book_finished_on.py:548` and the route tests.
- The deferred wording gap is still open: the description says "A finished Book's", but the back-fill refusal applies to any Book. The P2 row proves the behaviour, not the wording.

## Playwright Utils deviations

None. No Playwright file was generated or changed, and the package isn't installed.

## Next

The spec's pipeline ends here. Run `bmad-testarch-trace` at the next gate if wanted. The AD-21 spine-drift entry must be reconciled before Epic 19's first story (AGENTS.md "Architecture spine").
