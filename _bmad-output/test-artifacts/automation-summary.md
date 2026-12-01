---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-01'
storyId: 'book-tools-name-every-finish-date-rule'
storyKey: 'spec-book-tools-name-every-finish-date-rule'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-book-tools-name-every-finish-date-rule.md (Intent, Always/Never, I/O matrix, ACs, Review Findings)
  - _bmad-output/test-artifacts/atdd-checklist-book-tools-name-every-finish-date-rule.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one", pytest half)
  - backend/bookvie/agent/book_tools.py (ADD_BOOK, EDIT_BOOK), domain/finished_on.py, intents/edit_book.py (_finished_on_failure)
  - backend/tests/test_agent_book_write.py, test_agent_write.py (Case, _twins, _route_answer), builder.py (LibraryBuilder), test_add_book.py, test_edit_book_finished_on.py
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md (core; skimmed. No Playwright Utils, no Pact)
---

# Automation Summary: add_book and edit_book say every finish-date rule they enforce

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`037d901`, the code review's commit) reads `status: 'done'`, and the tree was clean. The spec is standalone (deferred from Story 12.4) and has no `development_status` key.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`, `backend/pyproject.toml`). The change is two phrases in MCP tool descriptions: backend only, no browser surface.
- **Framework:** pytest. Playwright isn't used by this run.
- **Mode:** BMad-Integrated, from the spec, its ATDD checklist and its review findings.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false` (`_bmad/tea/config.yaml`); `tea_browser_automation: auto`, but there is no UI change, so no browser exploration; `tea_execution_mode: auto`.

## Coverage plan

Already pinned before this run: both description texts, character for character, by `test_agent_book_write.py:257` and `:294` (against `DESCRIPTIONS[...]`, read from `epics.md`), and by `test_agent_cover_url.py` and `test_home_recency.py`. `add_book`'s after-today refusal is the `BOOK_CASES` row `finished-on-after-today`. `edit_book`'s emptied refusal on a Book read again is `test_edit_book_refuses_an_emptied_finished_on_on_a_book_read_again_as_its_route_does`, which covered `active` and `paused`. Matrix row 4 (emptied, never finished) is pinned by `test_edit_book_finished_on.py:511`.

Two gaps remained against what the descriptions now promise:

| Target | Level | Priority | Leaf |
|---|---|---|---|
| "not after today" is inclusive: `add_book` with `finishedOn` = today is stored, tool equals route | API (MCP contract) | P2 | `backend/tests/test_agent_book_write.py:228` (`add_book-success-finished-today`) |
| "even during a later Reading" for the third later state, a Book read again as a Side read: emptying `finishedOn` is refused alike, nothing written | API (MCP contract) | P2 | `test_edit_book_refuses_an_emptied_finished_on_on_a_book_read_again_as_its_route_does[side]` (`:537`, branch `:556`) |

**Scope:** selective. One row in the parametrized contract test and one parameter on the read-again test. Both run the same input through the tool and the route and compare the answers (messages included) and the stored bytes. No e2e leaf: the descriptions have no browser surface.

**Priority:** P2. The rules are P1-proven by the existing leaves; these extend them to the boundary and the state the descriptions now name. The code review rejected the Side-read case as low for the review (`_finished_on_failure` doesn't branch on the Reading's state), which leaves it to this step: the leaf guards against a future branch that would.

**Generation:** sequential, in this session. `tea_execution_mode: auto` would resolve to subagent; two small edits in one file didn't justify a separate API worker, so no 3A or 3B subagent ran and no temp JSON was written.

## Files

- **Updated:** `backend/tests/test_agent_book_write.py`: one `BOOK_CASES` row with a comment (`:227-228`); `"side"` added to the read-again test's parametrize, its comment, and a `side_read` seed branch (`:536-560`).
- **Updated:** this summary.
- **ATDD checklist:** `atdd-checklist-book-tools-name-every-finish-date-rule.md` had every box ticked by the build; `grep -cF '[ ]'` gives 0. Nothing to tick or retire.
- **Production code:** none changed. The mutation probes below edited `backend/bookvie/intents/edit_book.py:109` and `backend/bookvie/domain/finished_on.py:83` and reverted those same edits with `sed`; afterwards `git status` showed only the test file.
- **deferred-work.md:** unchanged. No production defect found.

## Helpers

- **Reused:** `Case` and the parametrized contract test, `ADD`, `TODAY` (`tests.helpers`), `LibraryBuilder.reading`/`side_read`, and the read-again test's own seed.
- **Added:** none.

## Validation

- `uv run pytest tests/test_agent_book_write.py -q -k "read_again or finished-today or after-today"`: 9 passed.
- **Mutation probe 1** (emptied-date guard off, `edit_book.py:109` `if finished_on is None and False:`): `read_again[active]`, `[paused]` and `[side]` failed. Reverted.
- **Mutation probe 2** (future check made exclusive of today, `finished_on.py:83` `>=`): `add_book-success-finished-today` failed. Reverted.
- `uv run pytest tests/test_agent_book_write.py tests/test_agent_cover_url.py tests/test_home_recency.py tests/test_add_book.py tests/test_edit_book_finished_on.py -q`: 275 passed.
- `uv run ruff format` and `uv run ruff check` on the file: clean.
- `npm run check:py`: 2621 passed (the review's 2619 plus the 2 new leaves).
- No Playwright run and no CLI browser session, so nothing to clean up. No temp artifact outside the scratchpad.

## Assumptions and risks

- The new row and the twins use `FakeClock(TODAY)`, so "today" follows `tests.helpers.TODAY` if it moves.
- The read-again test's kept-date control spreads `PAUSED_FORM`, so it relies on that form matching `LibraryBuilder`'s defaults (raised and rejected as low in the code review). The `side` variant inherits that coupling.
- `edit_book`'s description still leaves three reading-order refusals unnamed; that stays deferred in `deferred-work.md` ("Deferred from: build-auto review of spec-book-tools-name-every-finish-date-rule"). It is wording, not behaviour, so this run adds no test for it.

## Playwright Utils deviations

None. No Playwright file was generated or changed, and `tea_use_playwright_utils` is false.

## Next

The spec's pipeline ends here. Run `bmad-testarch-trace` at the next gate if wanted. The AD-21 spine-drift entry must be reconciled before Epic 19's first story (AGENTS.md "Architecture spine").
