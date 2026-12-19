---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-19'
storyId: '19.4'
storyKey: '19-4-build-a-sequence-with-an-agent'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-194-build-a-sequence-with-an-agent'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-19-4-build-a-sequence-with-an-agent.md'
generatedTestFiles:
  - 'backend/tests/test_agent_sequences.py'
  - 'frontend/e2e/agent-sequences.spec.ts'
  - 'backend/tests/agent_client.py (the six tools as a group)'
  - 'backend/tests/test_agent_write.py (its shared helpers only)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 19 intro and gate, Story 19.4, AR99)'
  - '_bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md (AD-21, AD-23)'
  - '_bmad-output/implementation-artifacts/epic-19-context.md, deferred-work.md'
  - '_bmad-output/test-artifacts/atdd-checklist-19-3-up-next-follows-the-sequence.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie: agent (tools, tool_base, read_tools, write_tools), intents (sequences, answers, contract), views/sequences, http/api'
  - 'backend/tests: agent_client, test_agent_write, test_agent_book_write, test_agent_mount, test_agent_restore, test_sequences, helpers, conftest'
  - 'frontend/e2e: library, sequences, sequence-bar, update-notice, catalog-filter, home-sequence specs'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a client connected to `/mcp` When it lists the tools Then `list_sequences`, `create_sequence`, `rename_sequence`, `add_to_sequence`, `remove_from_sequence` and `reorder_sequence` are there, the list is exactly Story 19.3''s plus these six, and each write tool''s input schema equals its intent model''s by alias (`sequenceId`, `name`, `bookId`, `bookIds`) (AR99).' }
  - { id: AC-2, idSource: generated, text: 'Given no sequences, an empty one, and *Learn Rust* half read When an agent calls `list_sequences` Then it answers the `sequences` view as the route does: every sequence with its progress, pages left, next Book and Books in order (AR90).' }
  - { id: AC-3, idSource: generated, text: 'Given one parametrized contract test over the five write tools When each case sends the same input through the tool and through its route on two identical seeded libraries Then both give the same stored `library.json`, apart from new ids, and the same answer, `ids.sequenceId` and `movedFrom` included, or the same refusal with its code, message and `fields` And the cases include, where they apply: success; each no-op; a move out of another sequence; `sequence_not_found`, `book_not_found`, `sequence_name_taken` and `sequence_changed`; an empty name; a repeated id in `bookIds`; malformed input; and a failed write, which gives `couldnt_save` and leaves `library.json` unchanged (TR8).' }
  - { id: AC-4, idSource: generated, text: 'Given five Books, one of them in *Leadership* When an agent calls `create_sequence` with the name and all five ids Then one commit saves *Learn Rust* in that order and the answer''s `movedFrom` names *Leadership*; if one id isn''t in the catalog, nothing is saved and no sequence is created.' }
  - { id: AC-5, idSource: generated, text: 'Given an agent that read *Learn Rust* before Oleg added a Book to it When it calls `reorder_sequence` with the old list Then it is refused with `sequence_changed`, nothing changes, and calling `list_sequences` again gives it the list to retry with.' }
  - { id: AC-6, idSource: generated, text: 'Given a library with a Main book, an Up next Book, a paused Book and a Side read When an agent builds, renames and changes sequences holding them Then no Book, Reading, pointer or last touch changes (AR87, AR94, FR-24).' }
  - { id: AC-7, idSource: generated, text: 'Given Oleg has Sequences, an open sequence or Home open When an agent changes that sequence and the window regains focus Then the change shows, with no announcement.' }
  - { id: AC-8, idSource: generated, text: 'Given the tool list When a client calls `remove_sequence` Then the call fails as an unknown tool and nothing changes, and the never-registered tests the Epic 19 gate names for Story 19.4 include it: only Oleg removes a sequence (FR-28).' }
  - { id: AC-9, idSource: generated, text: 'Given the six descriptions When the tools are registered Then they are, word for word, as below, and `_parse_descriptions` reads them here: - `list_sequences` Description: "The user''s sequences: named lists of Books to read in a row, each with its Books in order, how many are finished, pages read and left, and the next Book to read (the first unfinished one). Call it before you change a sequence; the other sequence tools take its ids." - `create_sequence` Description: "Create a sequence: a name no other sequence has, and the Books'' ids from find_book in reading order (an empty list makes an empty sequence). A Book can be in one sequence only, so a Book that is in another one moves here, and movedFrom names the sequence it left: check list_sequences first, and ask the user before you move a Book. Returns the new sequence''s id. It starts no Reading and doesn''t change Up next." - `rename_sequence` Description: "Change a sequence''s name. No other sequence may have the same name, ignoring case." - `add_to_sequence` Description: "Add a Book to the end of a sequence. A Book that is in another sequence moves here, and movedFrom names the one it left: ask the user before you move a Book. Use reorder_sequence to put it elsewhere in the order." - `remove_from_sequence` Description: "Take a Book out of a sequence. The Book, its Readings and its Card notes stay in the library. The sequence stays too, even when it is empty: only the user can remove a sequence, in the app." - `reorder_sequence` Description: "Change the order of a sequence''s Books. Send every id in the sequence once, in the new order. If its Books have changed since you read them, it is refused with sequence_changed: call list_sequences again and redo the order."' }
  - { id: AC-10, idSource: generated, text: 'Given the changes above When `npm run check` runs Then it passes, and the existing tests the Epic 19 gate names for Story 19.4 change as it says, and no others.' }
---

# ATDD Checklist: Story 19.4 Build a sequence with an agent

## Preflight

- **Branch:** `master` at `8cd9ea1`, clean at the start.
- **Stack:** `fullstack`: pytest and Playwright (Chromium only).
- **Story:** 10 Given/When/Then criteria with no ids, numbered AC-1 to AC-10 in source order (registry above). No story spec file exists; the build writes it.
- **Epic gate:** 19.4 isn't its epic's first story, so the spine stop doesn't apply. It is the epic's **last**: after its automate step come the retrospective and its items (AGENTS.md, "Epic boundaries").
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_execution_mode: auto`.
- **Knowledge fragments:** not loaded. The repo's own helpers, the workflow's facts and the 12.3 and 19.x precedents set the patterns.

## Generation Mode

**AI generation, sequential, in this session** (19.1 to 19.3 precedent), with no 4A or 4B subagent. Nothing on screen is new, so there was nothing to record.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API | P0 | `backend/tests/test_agent_sequences.py:111` | the listed tools are today's and the six |
| AC-2 | API | P0 | `backend/tests/test_agent_sequences.py:136` | `list_sequences`' structured content is the `sequences` view |
| AC-3 | API, 83 cases | P0 | `backend/tests/test_agent_sequences.py:251` | the tool's answer is the route's |
| AC-4 | API | P0 | `backend/tests/test_agent_sequences.py:290` | *Learn Rust* is stored with the five Books in order, and *Leadership* without its one |
| AC-5 | API | P0 | `backend/tests/test_agent_sequences.py:325` | the old list is refused with `sequence_changed` |
| AC-6 | API | P0 | `backend/tests/test_agent_sequences.py:360` | the stored sequences after each of six calls |
| AC-7 | E2E | P0 | `frontend/e2e/agent-sequences.spec.ts:42` | Sequences shows the new name and the new sequence |
| AC-8 | API | P0 | `backend/tests/test_agent_sequences.py:409` | of the five write tools and `remove_sequence`, exactly the five are listed |
| AC-9 | API | P1 | `backend/tests/test_agent_sequences.py:432` | the six descriptions are `epics.md`'s |
| AC-10 | Meta | P1 | `backend/tests/test_agent_sequences.py:448` | `AGENT_TOOL_NAMES` has the six |

The tools are proven over `/mcp` in pytest. The one browser leaf is AC-7, the only criterion about what Oleg sees.

## What each leaf covers after its first assertion

- **AC-1.** Each write tool's schema equals its intent model's, is closed, and requires exactly its keys; `bookIds` is an array of strings, every other key a string. `list_sequences` takes nothing.
- **AC-2.** *Learn Rust* half read (2 finished, 840 of 1,300 pages, 64%, the Main book next), an empty sequence, and a library with none.
- **AC-3.** One input, two identical libraries, minted ids alike: the same `library.json`, the same answer or refusal.
  - Successes, every no-op, a move through `create_sequence` and through `add_to_sequence`, and a sequence's own name in another case.
  - 19.1's refusals, taken from its own table, and four lists that `reorder_sequence` refuses.
  - Malformed input: every key wrong, null or missing, an unknown key, no arguments.
  - A fault at write, fsync and rename through each tool.
- **AC-4.** One commit; `movedFrom`; the returned id is the one `list_sequences` gives. With an id that isn't in the catalog: `book_not_found`, the same bytes, no write.
- **AC-5.** Oleg adds the Book through the app's route. The bytes are unchanged; a new `list_sequences` has the Book, and that list in a new order is saved.
- **AC-6.** The Main book, the Up next Book, the paused Book and the Side read all move. Everything but `sequences` is the same after each call, Home's order and stamps too, and no `local-state.json` is written.
- **AC-7.** Sequences (a rename, a new card), the open sequence (a Book moved in, a new order, the numbers), and Home's pane (the place and the numbers). Nothing is said in `status` or `alert`.
- **AC-8.** `-32602` naming the tool, and every file in the folder unchanged.
- **AC-9.** The suite's own `DESCRIPTIONS` reads the six too.
- **AC-10.** `remove_sequence` is in `DESTRUCTIVE_TOOL_NAMES` and in the probes of `test_agent_mount.py` and `test_agent_restore.py`. `npm run check` itself is the build's to show.

## Existing tests this story changes (for the build)

This run changes no assertion in them. The gate's list is complete: on the throwaway implementation, 16 existing tests failed until `AGENT_TOOL_NAMES` had the six, and with the gate's edits alone the whole backend suite passed.

- `agent_client.py`: `AGENT_TOOL_NAMES` gains `SEQUENCE_TOOL_NAMES` (then drop that group's RED note), and `_parse_descriptions` reads Story 19.4. Adding "19.4" to `_EPIC_19_STORIES` isn't enough: that loop only accepts tools that already have a description.
- `remove_sequence` joins `DESTRUCTIVE_TOOL_NAMES` (`test_agent_write.py`), the unknown-tool names in `test_agent_mount.py`, and the loop in `test_agent_restore.py`.
- Keep the five out of `WRITE_TOOL_NAMES`: that list is Story 12.3's ten, and its tests index a `bookId` by it.

## Questions for Oleg and the build

1. **A line break in a sequence's name: Oleg decides.** `deferred-work.md` (from Story 19.1) leaves it to this story, because an agent can now send one and no field in the app can. Today it would be stored and shown in bookvie's restore question. The criteria don't mention it, so no leaf asserts either answer. Any rule goes in the intent, so that route and tool stay alike.
2. **The order in the tool list.** The criterion gives none. AC-1 ignores order; the existing tests pin whatever order `AGENT_TOOL_NAMES` and `TOOLS` share. The throwaway implementation put the six last.
3. **`answers.py`.** AR99 asks for one new function for `sequenceId` and `movedFrom`, used by the two routes as well. No leaf can see that; the review should check it.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] AC-2: `list_sequences` refuses an argument, as the other read tools do, and a failing view answers `couldnt_save`. (done: `backend/tests/test_agent_sequences_follow_ups.py:69`, `:83`)
- [x] AC-3: a handler that breaks gives `couldnt_save`, as the route's 500 does (`_assert_a_broken_handler_breaks_tool_and_route_alike` needs to know the tools' module). (done: `backend/tests/test_agent_sequences_follow_ups.py:109`)
- [x] AC-3: a Book found with `find_book` and then deleted in the app is `book_not_found`, and a sequence listed and then removed in the app is `sequence_not_found`. (done: `backend/tests/test_agent_sequences_follow_ups.py:153`, `:179`)
- [x] AC-1, AC-3: a real `bookvie` process lists and commits a sequence tool (`running_bookvie`). (done: `backend/tests/test_agent_sequences_follow_ups.py:199`)
- [x] AC-7: an agent's change while a sequence dialog is open, or while a row is dragged. (done: `frontend/e2e/agent-sequences-automate.spec.ts:43`, `:70`, `:99`)

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert. The tools call the intents Stories 19.1 to 19.3 already test and count nothing of their own; `epics.md` says the same.

## Helper probes

- **Helpers reused:** pytest: `connect_mcp`, `mcp_client`, `McpClient`, `structured_of`, `error_of`, `story_descriptions`, `DESCRIPTIONS`, `Case`, `same_ids`, `_route_answer`, `RecordingFs`, `FaultyFs`, `files_under`, `library_bytes`, `temp_files`, `assert_invariants`, `post_intent`, and 19.1's library, `REFUSALS`, `NO_OPS`, `_layout`, `_apart_from_sequences` and `_commits`. e2e: `callTool`, `recordStatus`, `focusWindow`, `cardLink`, `listTitles`, `sequencePane`, `sequenceUrl` and 19.1's Books and sequences.
- **Helpers extended** (every existing caller behaves as before; the three modules that use them pass):
  - `_twins` (`test_agent_write.py`): an optional `seed`.
  - `_tool_answer` (`test_agent_write.py`): an unregistered tool answers `("rpcError", …)`, so a red leaf fails at its own comparison.
  - `MINTING_MODULES` (`test_agent_write.py`): `sequences`, so that both sides mint the same id.
- **Helpers added:**
  - `agent_client.py`: `LIST_SEQUENCES`, `SEQUENCE_WRITE_TOOL_NAMES`, `SEQUENCE_TOOL_NAMES`.
  - Local to `test_agent_sequences.py`: `_code` (a refusal's code, or none), `_tool_of`, `_malformed` (12.3's has only a `bookId` to break).
  - Local to `agent-sequences.spec.ts`: `expectNothingSaid`. Nothing existing waits out `announce`'s delay before reading `recordStatus`.
- **Shipped numbers:** `announce` waits 100 ms (`ANNOUNCE_DELAY_MS`, `frontend/src/lib/announce.ts`); the helper waits 300 ms. The pages and percentages are this seed's, read on the running app by the throwaway run.
- **Widths:** no border or outline width is asserted.
- **Storage keys:** no new localStorage key.
- **Probes** (a copy of the repo outside it, with a throwaway implementation of the tools):
  - `expectNothingSaid`, on an open sequence (`nothing.probe.spec.ts`, Chromium, the leaf's viewport): passed with nothing said; after **Move up** it refused, with "Ownership by Example is now Book 1 of 5."
  - `story_descriptions("19.4")` returns the six.
  - Every leaf passes there, the browser one 5 times out of 5.
  - Twelve wrong implementations, one at a time, each turned the leaf that targets it red: `movedFrom` left out of either answer, no new id, five commits for one, a reorder that keeps what it can, empty sequences left out, missing keys named one by one, a touch, a change to Up next, `remove_sequence` registered, a reworded description, and a wrong model. With none, nothing failed.
  - They led to one fix: AC-6 didn't check that the tools had answered `ok`, so a tool that saved and then failed passed it.
- **Render-before-read:** `recordStatus` is called after a web-first wait on the page it records, and read only after the change shows and the wait above. Every other read is a web-first assertion.

## TDD Red Phase

10 skipped leaves (92 cases): 9 in `test_agent_sequences.py` (91 cases), 1 in `agent-sequences.spec.ts`.

**Red today,** from un-skipped copies outside the repo, after the probes and the AC-6 fix: 91 failed and 1 failed, each at its first assertion.

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `test_agent_sequences.py:116` | none of the six is listed |
| AC-2 | `test_agent_sequences.py:150` | the tool is unknown |
| AC-3 | `test_agent_sequences.py:265` | the tool is unknown, so its answer is never the route's |
| AC-4 | `test_agent_sequences.py:308` | nothing is created |
| AC-5 | `test_agent_sequences.py:340` | the tool is unknown, not refusing |
| AC-6 | `test_agent_sequences.py:385` | no call changes a sequence |
| AC-7 | `agent-sequences.spec.ts:57` | Sequences still has its three old names |
| AC-8 | `test_agent_sequences.py:418` | the five siblings aren't listed |
| AC-9 | `test_agent_sequences.py:436` | the six have no description |
| AC-10 | `test_agent_sequences.py:450` | `AGENT_TOOL_NAMES` hasn't the six |

AC-8 is already true of the call itself: `remove_sequence` is unknown today. It is red because its five siblings aren't listed, and the wrong implementation above shows that it catches a registered one.

## Implementation checklist (for `bmad-build-auto`)

- [x] `list_sequences`, a read tool over `views.sequences`. (AC-2) (done: `backend/tests/test_agent_sequences.py::test_ac2_p0_…`)
- [x] The one new function in `intents/answers.py`, used by the `create-sequence` and `add-to-sequence` routes and their tools. (AC-3, AC-4) (done: `backend/tests/test_agent_sequences.py::test_ac3_p0_…`, `::test_ac4_p0_…`; that both routes and tools use `sequence_answer` was read in the code review)
- [x] The five write tools over the routes' parsers and handlers, with the descriptions word for word; all six in `TOOLS`. (AC-1, AC-3 to AC-6, AC-9) (done: `backend/tests/test_agent_sequences.py::test_ac1_p0_…`, `::test_ac3_p0_…` to `::test_ac6_p0_…`, `::test_ac9_p1_…`)
- [x] The edits above to the existing tests. (AC-8, AC-10) (done: `backend/tests/test_agent_sequences.py::test_ac8_p0_…`, `::test_ac10_p1_…`)
- [x] The line-break decision (question 1). (done: `backend/tests/test_agent_sequences_follow_ups.py:227`; Oleg, 2026-12-19: names are stored as sent, and the restore question puts each on one line)
- [x] Un-skip each leaf as its part lands, seeing it red first; `npm run check`. (AC-7, AC-10) (done: `frontend/e2e/agent-sequences.spec.ts:31`; nothing is skipped in the full check)

**Run:** `cd backend && uv run pytest tests/test_agent_sequences.py`; `cd frontend && npx playwright test e2e/agent-sequences.spec.ts` (`--headed` or `--debug` to watch).

No `data-testid`: this repo selects by role and name. No external service to mock.

## Suite

- `npm run check`, the whole of it, with the new leaves skipped: passes.
- `check:py`: 2,946 passed, 91 skipped; format, lint and the coverage gate pass.
- `check:api`: passes, 541 node tests.
- `check:e2e`: 1,189 passed, 1 skipped.
- `check:smoke`: passes.
