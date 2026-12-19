---
title: 'Story 19.4: Build a sequence with an agent'
type: 'feature'
created: '2026-12-19'
status: 'in-progress'
baseline_revision: '4a766e4a167d0b078e1fa0c65fd39e12da6d1376'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-19-4-build-a-sequence-with-an-agent.md'
  - '{project-root}/AGENTS.md'
warnings: ['oversized']
deferred: []
---

<intent-contract>

## Intent

**Problem:** Oleg can line up Books in a sequence only by clicking each one in. An agent in Claude Code can read and change the rest of the library, but it can't see or change a sequence.

**Approach:** Register six agent tools: `list_sequences`, which answers the `sequences` view, and `create_sequence`, `rename_sequence`, `add_to_sequence`, `remove_from_sequence` and `reorder_sequence`, over the routes' own parsers, handlers and answers.

## Boundaries & Constraints

**Always:**
- The source of every rule and text is Story 19.4 in `epics.md`, with AR87, AR88, AR90, AR94 and AR99. The six descriptions are copied from there word for word.
- A write tool stores, answers and refuses exactly as its route does: same `parse_*_intent`, same handler, same `intents/answers` function.
- `intents/answers.py` gains exactly one function, for answers that carry `sequenceId` or `movedFrom`. The `create-sequence` and `add-to-sequence` routes answer through it too, with the same wire output as today.
- The only existing tests that change are the ones the Epic 19 gate names for Story 19.4, plus un-skipping the red leaves.
- Story steps never change git state across the tree (AGENTS.md "Story pipeline").

**Never:**
- Register `remove_sequence`, or change what any intent, view or screen does. No frontend source changes; `schema.d.ts` stays byte for byte the same.
- Add a rule for a sequence's name (see the Deferred-work intake).
- Add the five to `WRITE_TOOL_NAMES`: it is Story 12.3's ten, and its tests index a `bookId` by it.
- Edit `README.md` or the architecture spine. Import `http` from `agent`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| List | `list_sequences {}`; none, an empty one, one half read | The `sequences` view as the route gives it; nothing written | No error expected |
| List, bad call | Any argument; a view that breaks | Nothing written | `invalid_fields` naming the argument; `couldnt_save` |
| Create | A name and Book ids, some in other sequences | One commit; `ids.sequenceId`, and `movedFrom` in the order sent, left out when nothing moved | No error expected |
| Rename, add, remove, reorder | A valid change | One commit; `{ok: true}`, with `movedFrom` for an add that moved a Book | No error expected |
| No-op | Already so | `{ok: true}`, no write | No error expected |
| Refusal | Unknown sequence or Book, taken or empty name, repeated id, stale order | `library.json` unchanged | The route's code, message and `fields` |
| Malformed | Wrong type, null, missing or unknown key | `library.json` unchanged | `invalid_fields` on `intent`, as the route |
| Failed write or broken handler | A fault at write, fsync or rename; a handler that raises | `library.json` unchanged | `couldnt_save` |
| Never a tool | `remove_sequence` | Nothing changes | JSON-RPC -32602 naming the tool |

</intent-contract>

## Code Map

**What to read:** `_bmad-output/planning-artifacts/epics.md` :4832-4890 (the story and the six descriptions), :4447 (the gate), :269-281 (AR87 to AR99); ARCHITECTURE-SPINE.md :357-371 (AD-21).

**Backend** (under `backend/bookvie/`)
- `intents/answers.py` -- `ok`, `page_answer`, `card_note_answer`, `book_answer`. Its docstring says "twelve intents": with these five it is seventeen. Export the new function from `intents/__init__.py:7` and its `__all__`.
- `http/api.py:757-818` -- the two routes that build `OkResponse` inline (`:775`, `:819`); `moved or None` is what leaves `movedFrom` out. The other three already answer `ok()`.
- `intents/sequences.py` -- read only. Handlers take `(store, intent)` with no clock; `create_sequence` returns `(id, moved)`, `add_to_sequence` returns `moved`. Everything needed is exported from `bookvie.intents`.
- `agent/read_tools.py` -- `_list_catalog` and `LIST_CATALOG` are the shape for `list_sequences`: `parse_view_arguments(NoArguments, …)`, then `views.sequences(state.store.library)`. Look the view up as an attribute of `views` at call time, so a test can break it.
- `agent/write_tools.py` -- `_write_tool` and the pattern with a small `_verb` function when the handler returns nothing. The module's name must hold each handler under the tool's name: the broken-handler test patches `bookvie.agent.write_tools.<tool>`. Update the module docstring (it says Story 12.3 only).
- `agent/tools.py` -- `TOOLS`; its docstring lists the intents that are never tools and needs `remove_sequence`. Put the six last, `list_sequences` first, in AC-1's order.

**Tests** (under `backend/tests/` unless said)
- Red leaves: `test_agent_sequences.py` (9 leaves, 91 cases); `frontend/e2e/agent-sequences.spec.ts` (1). Remove only the skip marks and the RED comments.
- `agent_client.py` -- `:97-100` (the RED note on `SEQUENCE_TOOL_NAMES`), `:103` `AGENT_TOOL_NAMES` gains `SEQUENCE_TOOL_NAMES` at the end, its docstring; `_EPIC_19_STORIES` (`:160`) and `_parse_descriptions`: 19.1's and 19.3's lines replace an earlier description, and Story 19.4's lines add six new ones. Keep the subset assertion for the stories that only replace, and assert that 19.4 describes exactly the six. Keep the comments and docstrings true.
- `test_agent_write.py:87` `DESTRUCTIVE_TOOL_NAMES`, `test_agent_mount.py:482`, `test_agent_restore.py:675` -- each gains `"remove_sequence"`.
- Reuse for the follow-ups: `test_agent_write.py` `_assert_a_broken_handler_breaks_tool_and_route_alike`, `running_bookvie`, `_twins`; `test_agent_read.py:573` and `:621` (how a read tool refuses an argument and a broken view); `test_agent_sequences.py` `SUCCESSES`, `SEQUENCE_WRITE_TOOLS`; `test_sequences.py` `_seed` and its ids.

**Deferred-work intake:**
- `deferred-work.md:2203` -- a sequence name with a line break is stored as sent and reaches bookvie's restore question. **Not in this story:** no criterion asks for a rule, AR86 and AR88 fix the name's rules and refusals, and a new one needs wording that only Oleg can give. The tools take what the routes take. The entry stays open, for Oleg to decide.

## Tasks & Acceptance

**Execution:**
- `backend/bookvie/intents/answers.py`, `intents/__init__.py`, `http/api.py` -- the one new answer function, used by both routes -- so a route and its tool can't drift apart.
- `backend/bookvie/agent/read_tools.py` -- `LIST_SEQUENCES`.
- `backend/bookvie/agent/write_tools.py` -- the five write tools.
- `backend/bookvie/agent/tools.py` -- register the six; docstring.
- `backend/tests/agent_client.py`, `test_agent_write.py`, `test_agent_mount.py`, `test_agent_restore.py` -- the gate's edits, as the Code Map lists them.
- `backend/tests/test_agent_sequences.py`, `frontend/e2e/agent-sequences.spec.ts` -- un-skip each leaf as its part lands, seeing it red first.
- `backend/tests/test_agent_sequences_follow_ups.py` (new) -- the checklist's follow-ups: `list_sequences` refuses an argument by name and answers `couldnt_save` when its view breaks; each write tool with a broken handler; a Book deleted in the app after the agent found it, and a sequence removed in the app after the agent listed it; a real `bookvie` process lists the six and commits one. The AC-7 follow-up needs no new test: the app can't tell an agent's change from another tab's, and `sequences-follow-ups.spec.ts:224`, `:394` and `:671` cover a change while a dialog is open or a row is dragged.

**Acceptance Criteria:** the story's ten (AC-1 to AC-10 in the checklist's registry), each proven by its named leaf, un-skipped and green. In short:
- Given a client on `/mcp`, when it lists the tools, then the six are there with their models' schemas and `epics.md`'s descriptions, and `remove_sequence` isn't (AC-1, AC-8, AC-9).
- Given two identical libraries, when the same input goes through a tool and its route, then the stored file and the answer or refusal are the same (AC-2, AC-3).
- Given five Books, one in *Leadership*, when an agent creates *Learn Rust* with them, then one commit saves the whole order, or nothing if an id is unknown (AC-4).
- Given an agent with an old list, when it reorders, then it is refused with `sequence_changed` and a fresh `list_sequences` lets it retry (AC-5).
- Given a Main book, an Up next Book, a paused Book and a Side read in sequences, when an agent changes those sequences, then no Book, Reading, pointer or last touch changes (AC-6).
- Given Sequences, an open sequence or Home on screen, when an agent changes the sequence and the window regains focus, then the change shows and nothing is announced (AC-7).
- Given the change, when `npm run check` runs, then it passes, and only the gate's existing tests changed (AC-10).

## Spec Change Log

## Review Triage Log

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_sequences.py tests/test_agent_sequences_follow_ups.py` -- expected: all pass, none skipped
- `cd frontend && npx playwright test e2e/agent-sequences.spec.ts` -- expected: passes, not skipped (build first: `npm run build`)
- `npm run check` -- expected: passes; run by the orchestrator, with no subagent running
