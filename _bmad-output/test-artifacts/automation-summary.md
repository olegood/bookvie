---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-02'
storyId: 'edit-book-names-its-reading-date-finish-rules'
storyKey: 'spec-edit-book-names-its-reading-date-finish-rules'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-edit-book-names-its-reading-date-finish-rules.md (Intent, Always/Never, I/O matrix, ACs, Spec Change Log, Review Findings)
  - _bmad-output/test-artifacts/atdd-checklist-edit-book-names-its-reading-date-finish-rules.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one", pytest half)
  - backend/bookvie/agent/book_tools.py (EDIT_BOOK), intents/edit_book.py (_finished_on_failure, _before_earlier_finish, _after_current_start)
  - backend/tests/test_agent_book_write.py (_seed_reading_date_rule, the four-case refusal test), test_agent_write.py (_route_answer, _tool_answer, same_ids), builder.py (LibraryBuilder), helpers.py, test_edit_book_finished_on.py
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md (core; skimmed. No Playwright Utils, no Pact)
---

# Automation Summary: edit_book names the finish-date rules that compare it with other Readings' dates

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`a13e406`, the code review's commit) reads `status: 'done'`, and the tree was clean. The spec is standalone (deferred from Story 12.4) and has no `development_status` key.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`, `backend/pyproject.toml`). The change is one sentence in an MCP tool description: backend only, no browser surface.
- **Framework:** pytest. Playwright isn't used by this run.
- **Mode:** BMad-Integrated, from the spec, its ATDD checklist and its review findings.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_browser_automation: auto`, but there is no UI change, so no browser exploration; `tea_execution_mode: auto`.

## Coverage plan

Already pinned before this run: the description, character for character, by `test_agent_book_write.py:301` against `DESCRIPTIONS["edit_book"]` (read from `epics.md`), and by `test_agent_cover_url.py` and `test_home_recency.py`. Each refusal the sentence names, through the tool as through the route, by the ATDD's four-case `test_edit_book_refuses_a_finished_on_against_another_readings_date_as_its_route_does` (`:631`). The route's ties by `test_edit_book_finished_on.py` (`:318`, `:151` and neighbours).

The gap: nothing pinned through the tool the dates the sentence does *not* rule out. The code review changed "before its Reading's start" to "before the start of the Reading it finishes" (Oleg's decision, 2026-12-02) precisely so an agent wouldn't read a back-fill before the current start as refused; and it left the tool-side ties to this step.

| Target | Level | Priority | Leaf |
|---|---|---|---|
| A back-fill on a paused Book, dated before the current Reading's start, is stored | API (MCP contract) | P2 | `test_edit_book_stores_a_finished_on_the_reading_date_rules_allow_as_its_route_does[back-fill-before-the-current-start]` (`backend/tests/test_agent_book_write.py:688`) |
| A back-fill on the current Reading's start day is stored | API (MCP contract) | P2 | `[back-fill-on-the-current-start-day]` |
| The latest finish moved onto an earlier Reading's finish day is stored | API (MCP contract) | P2 | `[latest-on-the-earlier-finish-day]` |
| The latest finish moved onto the current Reading's start day is stored | API (MCP contract) | P2 | `[latest-on-the-current-start-day]` |

Each case sends the same form to the tool and the route on twin libraries, with `same_ids` restarting the minted ids, and asserts: the route answers `ok`, the tool's answer equals it, both libraries hold the same bytes, the library changed, invariants hold, and the date is stored as a Reading's `finishDate`.

**Scope:** selective. One parametrized test beside the ATDD's refusal test, reusing its seed. No e2e leaf: the description has no browser surface.

**Priority:** P2. The refusals are P1-pinned; these pin their boundaries and the reading of the sentence the review chose.

**Generation:** sequential, in this session. One small leaf in one file didn't justify an API subagent, so no 3A or 3B subagent ran and no temp JSON was written.

## Files

- **Updated:** `backend/tests/test_agent_book_write.py`: the new parametrized test (`:675-726`), and the refusal test's comment reflowed to the 100-column limit (the review's wording change had left one line at 109).
- **Updated:** this summary.
- **ATDD checklist:** `atdd-checklist-edit-book-names-its-reading-date-finish-rules.md` was fully ticked by the code review; `grep -cF '[ ]'` gives 0. Nothing to tick or retire.
- **Production code:** none changed. The mutation probes below edited `backend/bookvie/intents/edit_book.py` and reverted the same edits; `cmp` against a scratchpad copy showed it restored byte for byte, and `git status` then listed only the test file.
- **deferred-work.md:** unchanged. No production defect found.

## Helpers

- **Reused:** `_seed_reading_date_rule` (the ATDD's seed, three of its four rules), `LibraryBuilder`, `PAUSED_FORM`, `_route_answer`/`_tool_answer`, `same_ids`, `library_bytes`, `stored_book`, `assert_invariants`.
- **Added:** none.

## Validation

- `uv run pytest tests/test_agent_book_write.py -q -k "reading_date_rules_allow or another_readings_date"`: 8 passed.
- **Mutation probe 1** (a tie with the earlier finish refused, `_before_earlier_finish` `>=` → `>`): `[latest-on-the-earlier-finish-day]` failed. Reverted.
- **Mutation probe 2** (the current start day refused, `_after_current_start` `<=` → `<`): `[back-fill-on-the-current-start-day]` and `[latest-on-the-current-start-day]` failed. Reverted.
- **Mutation probe 3** (a back-fill before the current start refused, in `_finished_on_failure`'s no-finished-Reading branch): `[back-fill-before-the-current-start]` failed. Reverted.
- `uv run ruff format` and `uv run ruff check` on the file: clean.
- `npm run check:py`: 2629 passed (the review's 2625 plus the 4 new leaves).
- No Playwright run and no CLI browser session, so nothing to clean up. No temp artifact outside the scratchpad.

## Assumptions and risks

- The seeded dates are all before `tests.helpers.TODAY`, so the after-today rule never answers first; if `TODAY` moved before 2026-10-01 the start-day cases would hit it.
- The form spreads `PAUSED_FORM`, as the refusal tests do, so it relies on that form's other fields matching `LibraryBuilder`'s defaults (raised and rejected as low in an earlier review). A drift fails loudly.

## Next

No further step for this spec. Spine drift for AD-21 and AD-19 waits in `deferred-work.md` for the reconciliation before the next epic.
