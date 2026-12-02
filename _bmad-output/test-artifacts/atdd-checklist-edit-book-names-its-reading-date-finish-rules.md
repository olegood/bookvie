---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-01'
storyId: 'edit-book-names-its-reading-date-finish-rules'
storyKey: 'edit-book-names-its-reading-date-finish-rules'
storyFile: '_bmad-output/implementation-artifacts/spec-edit-book-names-its-reading-date-finish-rules.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-edit-book-names-its-reading-date-finish-rules.md'
generatedTestFiles:
  - 'backend/tests/test_agent_book_write.py'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-edit-book-names-its-reading-date-finish-rules.md'
  - '_bmad-output/test-artifacts/atdd-checklist-book-tools-name-every-finish-date-rule.md (format and precedent, 7db0d04)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie/agent/book_tools.py (EDIT_BOOK)'
  - 'backend/bookvie/intents/edit_book.py (_finished_on_failure, _before_earlier_finish, _after_current_start), backend/bookvie/domain/finished_on.py (the three messages)'
  - 'backend/tests/agent_client.py (DESCRIPTIONS), test_agent_book_write.py, test_agent_write.py (_route_answer, _tool_answer), test_edit_book_finished_on.py (:83, :151, :184, :281, :300), builder.py, helpers.py (TODAY)'
  - '_bmad-output/planning-artifacts/epics.md:2949'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given the description as changed, when cd backend && uv run pytest tests/test_agent_book_write.py runs, then it passes, and it fails if the code string differs from epics.md.' }
  - { id: AC-2, idSource: generated, text: 'Given the change, when npm run check runs, then it passes, with no change to any refusal, route or view.' }
---

# ATDD Checklist: edit_book names the finish-date rules that compare it with other Readings' dates

## Preflight

- **Branch:** `master` at `735eaf1`, clean at the start.
- **Stack:** `fullstack` (auto). The spec changes one agent tool description, so there are no e2e leaves.
- **Spec:** a standalone bugfix, deferred from the build-auto review of `spec-book-tools-name-every-finish-date-rule.md` (the last entry in `deferred-work.md`). It has two Given/When/Then criteria with no ids, numbered AC-1 and AC-2 in source order.
- **Epic gate:** this isn't an epic's first story, so the spine-drift stop doesn't apply.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_execution_mode: auto`.

## Generation Mode

**AI generation, done in sequence in this session.** I launched no 4A or 4B subagent: there is one pytest module and no browser. As in the precedent, the red step is the expected text in `epics.md`. `agent_client.DESCRIPTIONS` reads Story 12.4's Description line, and the existing leaves compare each listed description with it character for character.

## Test Strategy

| AC | Level | Priority | Leaf | First failing assertion |
|---|---|---|---|---|
| AC-1 | API (MCP, pytest) | P0 | `test_agent_book_write.py::test_edit_book_requires_every_form_key_and_advertises_the_storys_description` (`:270`, asserts at `:301`) | `listed["edit_book"]["description"] == DESCRIPTIONS["edit_book"]` |
| AC-1 | API (MCP, pytest) | P1 | `test_agent_cover_url.py:331`, `test_home_recency.py:429` (not in the spec's Code Map) | the same comparison over every listed tool |
| AC-2 | gate | P1 | `npm run check` | green once `book_tools.py` matches |

**The red leaves aren't skipped.** They are existing leaves that check the whole description. Skipping them would also turn off their schema and tool-list assertions. So `npm run check` stays red between the red-phase commit and the build's fix.

**Rule pins (the spec's second task) are added here and pass now.** Each rule the description now names is already enforced. The pins check that the tool refuses it as the route does, so they pass before and after the build. The new leaf is `test_edit_book_refuses_a_finished_on_against_another_readings_date_as_its_route_does` (`:631`), with four cases. Each seeds its own Dune with `_seed_reading_date_rule` (`:603`) and copies it for the route twin, as the precedent's read-again leaf does:

| Case | Seed | finishedOn sent | Route's message (asserted exactly) |
|---|---|---|---|
| `before-its-readings-start` | one finished Reading, 2026-03-01 to 2026-04-10 | 2026-02-28 | "… before 1 March 2026, when this reading started." |
| `latest-before-an-earlier-finish` | read 2019-08-01 to 2019-08-14, then a back-fill (no start) finished 2025-06-01, as in `test_edit_book_finished_on.py:281` | 2019-08-10 | "… before 14 August 2019, when an earlier reading finished." |
| `latest-moved-after-the-current-start` | finished 2026-03-01 to 2026-04-10, then the Main book's Reading from 2026-10-01 | 2026-10-02 | "… after 1 October 2026, when the current reading started." |
| `back-fill-after-the-current-start-on-a-paused-book` | only a Reading from 2026-10-01, paused 2026-10-20 | 2026-10-05 | "… after 1 October 2026, when the current reading started." |

Every case asserts four things. The route answers `invalid_fields` with exactly `[{"field": "finishedOn", "message": …}]`, and that is asserted first. The tool's answer equals the route's. Neither library nor any temp file changes. The same form with the prefilled finish date kept answers `{"ok": true}` and writes nothing, so the refusal comes from the date and not from the rest of the form. Every date sent is before `helpers.TODAY` (2026-10-30), so after-today never answers first. `latest-before-an-earlier-finish` uses a back-fill with no start as the latest Reading, so "before its Reading's start" can't answer first.

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert. It changes expected description text and adds pins of existing refusals. It touches no merge, order, count or derived state.

## Implementation checklist (for `bmad-build-auto`)

- [x] `epics.md:2949`: the sentence is replaced, word for word as the spec gives it. This ATDD run made that change; it is the red step.
- [x] `test_agent_book_write.py`: the four-case rule pin, added by this ATDD run (see above).
- [x] `backend/bookvie/agent/book_tools.py` `EDIT_BOOK`: change "can't be after today, and it can't be emptied" to "can't be after today, before its Reading's start, before an earlier Reading's finish, or after the current Reading's start, and it can't be emptied". Reflow the string pieces within ruff's line limit, keeping the text identical to `epics.md`. (AC-1) The review of 2026-12-02 changed "before its Reading's start" to "before the start of the Reading it finishes" (Oleg's decision), in `epics.md` and the code alike.
- [x] `deferred-work.md`: add a `resolved:` line to the entry under "Deferred from: build-auto review of spec-book-tools-name-every-finish-date-rule". Add a new section for this spec with an AD-21 "spine drift" entry that gives the new wording. Don't edit the spine.
- [x] Run `cd backend && uv run pytest tests/test_agent_book_write.py tests/test_edit_book_finished_on.py tests/test_agent_cover_url.py tests/test_home_recency.py -q`, then `npm run check`. (AC-1, AC-2)

## Helper probes

- **Helpers reused:** `DESCRIPTIONS` (agent_client.py), `connect_mcp` (conftest.py), `LibraryBuilder` (builder.py), `_route_answer` and `_tool_answer` (test_agent_write.py), `PAUSED_FORM` and `READ_AGAIN_FINISHED_ON` (test_agent_book_write.py), `library_bytes` and `temp_files` (helpers.py), and `finished_before_start_message`, `finished_before_earlier_finish_message` and `finished_after_current_start_message` (bookvie.domain.finished_on). None of them changed.
- **Helpers added:** `_seed_reading_date_rule` (test_agent_book_write.py) seeds one Dune per rule and returns its id and prefilled `finishedOn`. No existing seed has these Books: `_seed`'s library has no read-again or back-filled Book, and the precedent leaf seeds inline for a single shape.
- **Helper probes:** none added or changed. `_seed_reading_date_rule` is a seed, not a measuring helper. Each case's exact-message assertion shows that its seed hits the intended rule.
- **Mutation probe (non-vacuity):** I put `return None` at the top of `_after_current_start` (`bookvie/intents/edit_book.py`) and ran `uv run pytest tests/test_agent_book_write.py -k another_readings`: 2 failed (the two after-current-start cases), 2 passed. I then reverted that same edit by hand, and `git diff --stat` no longer lists `edit_book.py`.
- **Shipped numbers:** none quoted.
- **Widths:** no border or outline width is asserted, so E10-R1 doesn't apply.
- **Storage keys:** no new localStorage key.
- **Render-before-read:** there is no browser leaf.

## TDD Red Phase

The red step edits `_bmad-output/planning-artifacts/epics.md:2949` (1 insertion, 1 deletion).

**Red today.** `cd backend && uv run pytest tests -q`: 3 failed, 2622 passed. Each failure is an `AssertionError` at a description comparison. Its diff shows only the new words: "before its Reading's start, before an earlier Reading's finish, or after the current Reading's start,".

| Leaf | Fails at |
|---|---|
| `test_agent_book_write.py::test_edit_book_requires_every_form_key_and_advertises_the_storys_description` | `:301` |
| `test_agent_cover_url.py::test_add_book_and_edit_book_take_an_optional_string_cover_url_and_say_so_in_their_descriptions` | `:331` |
| `test_home_recency.py::test_ac6_p1_get_home_returns_the_routes_order_and_last_touched_with_tools_unchanged` | `:429` |

The four new rule pins pass, as they should: they pin refusals that already exist.

## Suite

- `ruff format` and `ruff check` pass on `backend/tests/test_agent_book_write.py`.
- `git status` after the run lists `epics.md`, `test_agent_book_write.py` and this checklist. There is no probe file or red copy. I didn't run the full `npm run check`; it stays red until the build.
