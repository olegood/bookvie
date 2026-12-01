---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-01'
storyId: 'book-tools-name-every-finish-date-rule'
storyKey: 'book-tools-name-every-finish-date-rule'
storyFile: '_bmad-output/implementation-artifacts/spec-book-tools-name-every-finish-date-rule.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-book-tools-name-every-finish-date-rule.md'
generatedTestFiles:
  - 'backend/tests/test_agent_book_write.py'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-book-tools-name-every-finish-date-rule.md'
  - '_bmad-output/test-artifacts/atdd-checklist-edit-book-says-finish-date-not-after-today.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie/agent/book_tools.py (ADD_BOOK, EDIT_BOOK)'
  - 'backend/bookvie/intents/edit_book.py (_finished_on_failure), backend/bookvie/domain/model.py (Book.latest_finished)'
  - 'backend/tests/agent_client.py (DESCRIPTIONS), test_agent_book_write.py, test_agent_write.py (_seed, _twins, _route_answer, _tool_answer), test_edit_book_finished_on.py, builder.py'
  - '_bmad-output/planning-artifacts/epics.md:2944, :2949'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given the descriptions as changed, when cd backend && uv run pytest tests/test_agent_book_write.py runs, then it passes, and it fails if either code string differs from epics.md.' }
  - { id: AC-2, idSource: generated, text: 'Given the change, when npm run check runs, then it passes, with no change to any refusal, route or view.' }
---

# ATDD Checklist: add_book and edit_book say every finish-date rule they enforce

## Preflight

- **Branch:** `master` at `4f81839`, clean at the start.
- **Stack:** `fullstack` (auto). The spec changes two agent tool descriptions, so there are no e2e leaves.
- **Spec:** standalone bugfix, deferred from the build review of `spec-edit-book-says-any-finish-date-not-after-today.md` (`deferred-work.md`, the two entries under its heading at line 2043). Two Given/When/Then criteria with no ids, numbered AC-1 and AC-2 in source order.
- **Epic gate:** not an epic's first story, so the spine-drift stop doesn't apply.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_execution_mode: auto`.

## Generation Mode

**AI generation, sequential, in this session.** No 4A or 4B subagent was launched (one pytest module, no browser). As in the precedent checklist, the red step is the expected text in `epics.md`: `agent_client.DESCRIPTIONS` reads Story 12.4's Description lines, and the existing leaves compare each listed description with it character for character.

## Test Strategy

| AC | Level | Priority | Leaf | First failing assertion |
|---|---|---|---|---|
| AC-1 | API (MCP, pytest) | P0 | `test_agent_book_write.py::test_add_book_advertises_…_description` (`:257`) | `listed["add_book"]["description"] == DESCRIPTIONS["add_book"]` |
| AC-1 | API (MCP, pytest) | P0 | `test_agent_book_write.py::test_edit_book_requires_every_form_key_and_advertises_the_storys_description` (`:294`) | `listed["edit_book"]["description"] == DESCRIPTIONS["edit_book"]` |
| AC-1 | API (MCP, pytest) | P1 | `test_agent_cover_url.py:331`, `test_home_recency.py:429` (not in the spec's Code Map) | the same comparison over every listed tool |
| AC-2 | gate | P1 | `npm run check` | green once `book_tools.py` matches |

**The red leaves aren't skipped.** They are existing leaves that check the whole description, and skipping them would turn off their schema and tool-list assertions. So `npm run check` stays red between the red-phase commit and the build's fix.

**Rule pins (the spec's second task), added here, green now.** Each rule the descriptions now name is already enforced; these pin it through the tool as through the route, so they pass before and after the build:

- `BOOK_CASES` `add_book` / `finished-on-after-today` (`:226`): `{**ADD, "finishedOn": AFTER_TODAY}`, refused `invalid_fields` on `finishedOn` alone. `every-field-invalid` already sent `2099-01-01`, but among ten other bad fields.
- `test_edit_book_refuses_an_emptied_finished_on_on_a_book_read_again_as_its_route_does[active|paused]` (`:535`): a Book seeded with a finished Reading (2026-03-01 to 2026-04-10) and a later one from 2026-10-01, either the Main book's or paused on 2026-10-20. The shared `_seed` has no read-again Book, so the leaf seeds its own with `LibraryBuilder` and copies it for the route twin, as `_twins` does. Emptying `finishedOn` is refused with `invalid_fields` and exactly `[{"field": "finishedOn", "message": FINISH_DATE_REMOVED_MESSAGE}]` on the route (asserted first), the tool answers the same, and neither library nor any temp file changes. Then the same form with the prefilled date kept answers `{"ok": true}` and writes nothing, so the refusal is the emptied date's and not the form's.

The route-level suite (`test_edit_book_finished_on.py`) pins the emptied refusal only for a Book with no later Reading (`:40`). The new leaf asserts the route's answer for the read-again case, so the spec's "read only unless unpinned" note is covered without editing that file.

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert. It changes expected description text and adds pins of existing refusals, not a merge, order, count or derived state.

## Implementation checklist (for `bmad-build-auto`)

- [x] `epics.md:2944` and `:2949`: both phrases replaced, word for word as the spec gives them (this ATDD run, the red step).
- [x] `test_agent_book_write.py`: the `add_book` after-today case and the `edit_book` read-again emptied leaf (this ATDD run; see above).
- [ ] `backend/bookvie/agent/book_tools.py`: in `ADD_BOOK` change "finishedOn (YYYY-MM-DD) for a Book" to "finishedOn (YYYY-MM-DD, not after today) for a Book"; in `EDIT_BOOK` change "and a finished Book's can't be emptied." to "and it can't be emptied once the Book has been finished, even during a later Reading." Reflow the string pieces within ruff's line limit, keeping the text identical to `epics.md`. (AC-1)
- [ ] `deferred-work.md`: `resolved:` lines on the two entries under "Deferred from: build review of spec-edit-book-says-any-finish-date-not-after-today" (line 2043), and an `update:` line on the AD-21 spine-drift entry (summary at line 2034) with the new `edit_book` wording. Don't edit the spine.
- [ ] Run `cd backend && uv run pytest tests/test_agent_book_write.py tests/test_agent_cover_url.py tests/test_home_recency.py -q`, then `npm run check`. (AC-1, AC-2)

## Helper probes

- **Helpers reused:** `DESCRIPTIONS` (agent_client.py), `connect_mcp` (conftest.py), `LibraryBuilder` (builder.py), `_route_answer`, `_tool_answer`, `Case`, `PAUSED_FORM`-style form and `AFTER_TODAY` (test_agent_write.py / test_agent_book_write.py), `library_bytes`, `temp_files` (helpers.py), `FINISH_DATE_REMOVED_MESSAGE` (bookvie.domain.finished_on), all unchanged.
- **Helpers added:** `READ_AGAIN_FINISHED_ON` (test_agent_book_write.py): a constant for the new leaf's seeded finish date. No helper or fixture added; the leaf's inline seed-and-copy differs from `_twins` on purpose, since `_twins` always seeds `_seed`'s library, which has no read-again Book.
- Helper probes: none added or changed (no measuring helper).
- **Shipped numbers:** none quoted.
- **Widths:** no border or outline width is asserted, so E10-R1 doesn't apply.
- **Storage keys:** no new localStorage key.
- **Render-before-read:** there is no browser leaf.

## TDD Red Phase

The red step edits `_bmad-output/planning-artifacts/epics.md:2944` and `:2949` (`git diff --stat`: 2 insertions, 2 deletions).

**Red today.** `cd backend && uv run pytest tests -q`: 4 failed, 2615 passed. Each failure is an `AssertionError` at a description comparison, and each diff shows only the new words ("`, not after today`" for `add_book`, "it can't be emptied once the Book has been finished, even during a later Reading." for `edit_book`):

| Leaf | Fails at |
|---|---|
| `test_agent_book_write.py::test_add_book_advertises_the_add_book_intent_models_schema_and_the_storys_description` | `:257` |
| `test_agent_book_write.py::test_edit_book_requires_every_form_key_and_advertises_the_storys_description` | `:294` |
| `test_agent_cover_url.py::test_add_book_and_edit_book_take_an_optional_string_cover_url_and_say_so_in_their_descriptions` | `:331` |
| `test_home_recency.py::test_ac6_p1_get_home_returns_the_routes_order_and_last_touched_with_tools_unchanged` | `:429` |

The three new rule pins (`add_book-finished-on-after-today`, `…read_again…[active]`, `[paused]`) pass, as they should: they pin refusals that already exist.

## Suite

- `ruff format --check` and `ruff check` pass on `backend/tests/test_agent_book_write.py`.
- `git status` after the run: `epics.md`, `test_agent_book_write.py` and this checklist. No probe file or red copy. The full `npm run check` wasn't run, and it stays red until the build.
