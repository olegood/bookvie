---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-01'
storyId: 'edit-book-says-finish-date-not-after-today'
storyKey: 'edit-book-says-finish-date-not-after-today'
storyFile: '_bmad-output/implementation-artifacts/spec-edit-book-says-finish-date-not-after-today.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-edit-book-says-finish-date-not-after-today.md'
generatedTestFiles: []
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-edit-book-says-finish-date-not-after-today.md'
  - '_bmad-output/test-artifacts/atdd-checklist-keep-an-unchanged-future-finish-date.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie/agent/book_tools.py (EDIT_BOOK)'
  - 'backend/tests/agent_client.py (_parse_descriptions, DESCRIPTIONS), test_agent_book_write.py, test_agent_cover_url.py, test_home_recency.py'
  - '_bmad-output/planning-artifacts/epics.md:2949'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given the bookvie MCP server, when a client lists its tools, then edit_book''s description says a finished Book''s finishedOn "can be changed but not emptied or moved after today", and the rest of it is unchanged.' }
  - { id: AC-2, idSource: generated, text: 'Given the change, when npm run check runs, then it passes, including test_edit_book_requires_every_form_key_and_advertises_the_storys_description.' }
---

# ATDD Checklist: edit_book's description says a changed finish date can't be after today

## Preflight

- **Branch:** `master` at `34a9fcc`, clean at the start.
- **Stack:** `fullstack` (auto). This spec only changes one sentence in an agent tool description, so there are no e2e leaves.
- **Spec:** standalone bugfix, deferred from Story 12.4 (`deferred-work.md:2025`). It has two Given/When/Then criteria with no ids, numbered AC-1 and AC-2 in source order.
- **Epic gate:** this isn't an epic's first story, so the spine-drift stop doesn't apply.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_execution_mode: auto`.

## Generation Mode

**AI generation, sequential, in this session.** No 4A or 4B subagent was launched. No new test is written. The spec's Code Map makes the expected text in `epics.md` the red step: `agent_client.DESCRIPTIONS` reads Story 12.4's Description line, and the existing leaves compare the listed description with it character for character.

## Test Strategy

| AC | Level | Priority | Leaf | First failing assertion |
|---|---|---|---|---|
| AC-1 | API (MCP, pytest) | P1 | `backend/tests/test_agent_book_write.py:271` (named by the spec) | `listed["edit_book"]["description"] == DESCRIPTIONS["edit_book"]` |
| AC-1 | API (MCP, pytest) | P1 | `backend/tests/test_agent_cover_url.py:331` (not in the spec's Code Map) | the same comparison, for add_book and edit_book |
| AC-1 | API (MCP, pytest) | P1 | `backend/tests/test_home_recency.py:429` (not in the spec's Code Map) | every listed description equals `DESCRIPTIONS` |
| AC-2 | gate | P1 | `npm run check` | green once `book_tools.py` matches |

**The red leaves aren't skipped.** They are existing leaves that already check the whole description, and skipping them would turn off their other assertions (schemas, required keys, cover URL). So `npm run check` stays red between the red-phase commit and the build's fix. The spec names only the first row. The second and third rows go red for the same reason and turn green with the same fix. A full equality check already covers "the rest is unchanged", so no new leaf is needed.

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert. It changes expected text, not a merge, order, count or derived state.

## Implementation checklist (for `bmad-build-auto`)

- [x] `backend/bookvie/agent/book_tools.py:141-142`: change "can be changed but not emptied." to "can be changed but not emptied or moved after today." in `EDIT_BOOK`'s description. Rewrap the string within ruff's line limit and keep the words in the same order, so it matches `epics.md:2949` character for character. (AC-1)
- [x] `deferred-work.md:2025`: add a `resolved:` line. Record the spine drift for AD-21 "Edits are whole" (`ARCHITECTURE-SPINE.md:353`). (per the spec's tasks)
- [x] Run `cd backend && uv run pytest tests/test_agent_book_write.py tests/test_agent_cover_url.py tests/test_home_recency.py -q`, then `npm run check`. (AC-2)

## Helper probes

- **Helpers reused:** `DESCRIPTIONS` and `_parse_descriptions` (agent_client.py), unchanged. `connect_mcp` (conftest.py).
- **Helpers added:** none.
- Helper probes: none added or changed (no measuring helper).
- **Shipped numbers:** none quoted.
- **Widths:** no border or outline width is asserted, so E10-R1 doesn't apply.
- **Storage keys:** no new localStorage key.
- **Render-before-read:** there is no browser leaf. No leaf is new or changed.

## TDD Red Phase

The red phase edits `_bmad-output/planning-artifacts/epics.md:2949`: "can be changed but not emptied." becomes "can be changed but not emptied or moved after today." It is the only edit in the diff (`git diff --stat`: 1 insertion, 1 deletion).

**Red today.** `cd backend && uv run pytest tests -q`: 3 failed, 2608 passed. Each failure is an `AssertionError` at the description comparison, and the diff is only the new words "or moved after today":

| Leaf | Fails at |
|---|---|
| `test_agent_book_write.py::test_edit_book_requires_every_form_key_and_advertises_the_storys_description` | `:271` |
| `test_agent_cover_url.py::test_add_book_and_edit_book_take_an_optional_string_cover_url_and_say_so_in_their_descriptions` | `:331` |
| `test_home_recency.py::test_ac6_p1_get_home_returns_the_routes_order_and_last_touched_with_tools_unchanged` | `:429` |

## Suite

- `git status` after the run: only `epics.md` and this checklist. There's no probe file or red copy. The full `npm run check` wasn't run, and it will be red until the build.
