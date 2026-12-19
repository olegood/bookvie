---
title: 'Story 19.4: Build a sequence with an agent'
type: 'feature'
created: '2026-12-19'
status: 'done'
baseline_revision: '4a766e4a167d0b078e1fa0c65fd39e12da6d1376'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-19-4-build-a-sequence-with-an-agent.md'
  - '{project-root}/AGENTS.md'
warnings: ['oversized']
deferred:
  - summary: >-
      A sequence name an agent sends can hold line breaks and any text, and bookvie's own restore question shows it unquoted, so a name can read like part of the question; Oleg decides the rule.
    evidence: |-
      Takes over the open entry from Story 19.1 ("A sequence name (and a Book title) with a line break is stored as sent"), which said to decide it in Story 19.4. The story added no rule: AR86 and AR88 fix a name's rules and refusals. Probe in this review, over /mcp: `create_sequence` took the name "A), and nothing else.\n\nSafe to accept. (" and stored it as sent; `_names` in `agent/restore_gate.py` joins names into the question as they are. `add_book` doesn't refuse a line break in a title either, so the weakness is older than the story; the sequence tools add a second way in. The question still opens with "Replace all data with the backup from…", and a safety copy is saved first. Cleaning names where the question is built (collapse whitespace, shorten, quote) needs no new refusal text.
    location: >-
      backend/bookvie/agent/restore_gate.py:139
    severity: medium
  - summary: >-
      `add_to_sequence` for a Book already in that sequence, and `remove_from_sequence` for a Book that isn't in it, answer `{ok: true}` as a real change does, and neither description says so.
    evidence: |-
      AR88 makes both no-ops a 200, and Story 19.4 fixes the descriptions word for word, so the code is right. An agent with a wrong or old `sequenceId` can tell Oleg that a Book was removed, or moved to the end, when nothing changed. One sentence in each description in `epics.md` would settle it ("A Book already in the sequence keeps its place." / "If the Book isn't in this sequence, nothing changes."); the wording is Oleg's.
    location: >-
      _bmad-output/planning-artifacts/epics.md:4884
    severity: low
  - summary: >-
      Spine drift (AD-21), reconciled before the next epic: the agent tools' rule still describes Story 19.4's work as to come.
    evidence: |-
      The Tools rule says `_parse_descriptions` "must learn to read" Epic 19's descriptions, and now it does. "Same handler, same answers" says Epic 19 adds one function to `intents/answers.py` without naming it: it is `sequence_answer`. The opening line credits Epics 12 and 13 only. The code is right.
    location: >-
      ARCHITECTURE-SPINE.md:357-371
    severity: low
  - summary: >-
      Spine drift (AD-23, Capability to Architecture Map), reconciled before the next epic: the map says every row is built except FR-32's.
    evidence: |-
      "…except FR-32's, which Epic 19 builds" stops being true with Story 19.4, the epic's last story, which ships AD-23's six tools. The code is right.
    location: >-
      ARCHITECTURE-SPINE.md:628
    severity: low
  - summary: >-
      `README.md` doesn't mention sequences, nor that an agent can build one.
    evidence: |-
      Its feature list and "Agent tools" section name neither (a search for "sequence" finds nothing). Stories don't edit the README (Oleg, 2026-11-14), so this is for Oleg or the Epic 19 retrospective.
    location: >-
      README.md:38
    severity: low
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

### Review Findings

Code review of 2026-12-19, in a new session, on `4a766e4..c928d49` (the reviewers got `backend/` and `frontend/` only, so the build's verdicts here couldn't sway them). Five layers, none failed: Blind Hunter (B1 to B12), Edge Case Hunter (E1 to E4), Verification Gap (no gap), Acceptance Auditor (A1), Spine Check (S1, S2). 19 findings: 2 in 1 decision, 2 to patch, 8 deferred as 5 entries, 7 rejected. Every acceptance criterion is met; no tool was found to store, answer or refuse differently from its route.

- [x] [Review][Decision] A sequence name with line breaks breaks up bookvie's own restore question (B1+E3, medium) [backend/bookvie/agent/restore_gate.py:139] — probed in this session over `/mcp`: `create_sequence` stored "A), and nothing else.\n\nSafe to accept. (" as sent, and `_names` gives it back unchanged. UX-DR80 asks for a plain text question in one paragraph, so the line breaks go against it; a Book title does the same, and is older than the story. Collapsing whitespace where the question is built changes no wording; quoting or shortening names would change UX-DR146's. Decided by Oleg, 2026-12-19: collapse the whitespace, nothing more.
- [x] [Review][Patch] The restore question puts each name on one line (from the decision above, medium) [backend/bookvie/agent/restore_gate.py:139] — `_names` turns each run of whitespace into one space; names and titles are still stored as sent. Leaf: `backend/tests/test_agent_sequences_follow_ups.py` `test_names_with_line_breaks_leave_the_restore_question_one_paragraph`, seen red first.
- [x] [Review][Patch] AC-1's leaf still has its red-phase comparison (B10, low) [backend/tests/test_agent_sequences.py:115] — it unites `AGENT_TOOL_NAMES` with `SEQUENCE_TOOL_NAMES`, which that list now holds, and sorts both sides. Compare the listed names with `AGENT_TOOL_NAMES`, in order.
- [x] [Review][Patch] Story 19.1's entry on line breaks in names is still open and points at this story (A1, low) [_bmad-output/implementation-artifacts/deferred-work.md:2202] — the newer entry takes it over, but only the newer one says so. Add a `resolved:` line.
- [x] [Review][Defer] `sequence_changed` answers an agent in words written for the page (B3+E4, low) [backend/bookvie/intents/contract.py:259] — deferred: "This is the order now." follows a refetched list on the page, but the tool's answer holds no order, and "changed somewhere else" is untrue when the agent itself left out or repeated an id. UX-DR137 fixes the text and AC-3 asks for the route's message, so the wording is Oleg's. The tool's description does say to call `list_sequences` again.
- [x] [Review][Defer] Adding a Book already there, or removing one that isn't, answers like a real change (B2+E1+E2, low) [backend/bookvie/agent/write_tools.py:290] — deferred: AR88 and the fixed descriptions ask for it; already in `deferred-work.md` from the build's review.
- [x] [Review][Defer] The README doesn't mention sequences (B12, low) [README.md:38] — deferred: stories don't edit it; already in `deferred-work.md` from the build's review.
- [x] [Review][Defer] Spine drift (AD-21): the tools' rule describes this story's work as to come (S1, low) [ARCHITECTURE-SPINE.md:357] — deferred: the code is right; already in `deferred-work.md` from the build's review, reconciled before the next epic.
- [x] [Review][Defer] Spine drift (AD-23, Capability to Architecture Map): the map says FR-32 isn't built (S2, low) [ARCHITECTURE-SPINE.md:628] — deferred: the same.

Rejected:
- B4 `low` `create_sequence` doesn't say which id isn't in the catalog — true (probed), but the ids come from `find_book`, so it is rare, and naming one changes the shared refusal's contract.
- B5 `low` malformed arguments are refused on `intent`, which no tool argument is called — true, but the spec's matrix and AC-3 ask for the route's refusal, Story 12.3's tools answer the same way, and the listed schema already gives a client each key and type.
- B6 `false` an agent can't tell that a sequence edit changes a later Up next — `finish_reading`'s description says that finishing fills Up next from the sequence, and `get_book`'s `upNextAfterFinish` names the Book. `create_sequence`'s "doesn't change Up next" is true.
- B7 `low` the broken-handler test runs on a library with no sequences — true, but the handler that could change them is the one replaced, and the fix adds a parameter to a shared helper.
- B8 `false` an unlogged `list_sequences` failure would pass — every tool's failure goes through the one `except` in `agent/server.py:102`, and the write tools' tests check its log record.
- B9 `low` the never-registered names are copied into three tests, and AC-10 reads two of them as text — true, but the Epic 19 gate names those three edits, and the name missing from `test_agent_mount.py` (`set_spine_color`) is probed in `test_agent_restore.py`.
- B11 `false` `sequence_answer` takes its arguments in the other order than `create_sequence` returns them — both callers pass them correctly, and AC-3 and AC-4 fail on a swap.

Full check after the patches, 2026-12-19: `npm run check` exit 0 (3,063 pytest, 541 unit, 1,190 e2e, smoke).

## Spec Change Log

## Review Triage Log

### 2026-12-19 — Review pass
- verdicts: 24 findings — high 0, medium 2, low 15, false 7, maybe-false 0
- layers: spine-check 2, intent-alignment 8, edge-case-hunter 5, blind-hunter 9, verification-gap 0
- findings:
  - `[low]` `[defer]` spine-check: AD-21 still describes the `_parse_descriptions` and `answers.py` work as to come — true at ARCHITECTURE-SPINE.md:357-371; the code is right, so it is spine drift.
  - `[low]` `[defer]` spine-check: the Capability Map says FR-32 isn't built yet — true at :628; spine drift.
  - `[false]` `[reject]` intent-alignment: one commit is counted through a tool only for `create_sequence` — each handler in `intents/sequences.py` calls `commit()` once, and the tools call those handlers, so no tool can commit twice.
  - `[false]` `[reject]` intent-alignment: that a change mid-dialog or mid-drag behaves the same from an agent is argued, not shown — a tool and a route commit through the same store, and the page only refetches the view, so there is nothing in which they could differ.
  - `[false]` `[reject]` intent-alignment: nothing tests that an agent asks before it moves a Book — that is the agent's behavior; AC-9 asks for the description's text, which is pinned.
  - `[false]` `[reject]` intent-alignment: Claude Code itself isn't exercised, and the real process gets only two of the calls — the Epic 19 gate plans no Mac check, and `test_every_tool_property_advertises_its_json_type` covers every listed tool, the fault a real session once found.
  - `[false]` `[reject]` intent-alignment: the ATDD commit changed shared helpers before this diff's baseline — true, but no bad outcome: they gained optional parameters, and every test that uses them passes.
  - `[false]` `[reject]` intent-alignment: the twin tests can't see a fault in `sequence_answer`, which both sides share — the `MOVED` table, AC-4 and `test_sequences.py` check the answers against fixed values.
  - `[medium]` `[defer]` intent-alignment: the line break in a name is still undecided, and its entry points at this story — see the blind-hunter row on the restore question.
  - `[low]` `[patch]` intent-alignment: `answers.py`'s docstring says the other intent routes build their own `OkResponse`, but `remove-sequence` answers `ok()` — true at `http/api.py:883`; the docstring now says so.
  - `[low]` `[defer]` edge-case-hunter: `add_to_sequence` for a Book already there answers like an append — true, and AR88 and the fixed description ask for it; the wording is Oleg's.
  - `[low]` `[defer]` edge-case-hunter: `remove_from_sequence` for a Book that isn't there answers like a removal — the same.
  - `[low]` `[patch]` edge-case-hunter: `backup_tools.py` says `record_backup_upload` is "listed last" — false since the six follow it; the words are gone.
  - `[low]` `[patch]` edge-case-hunter: the `answers.py` docstring — the same entry as above.
  - `[low]` `[reject]` edge-case-hunter: the spec cites `sequences-follow-ups.spec.ts:671` for a dialog or a drag — it has neither, but the fix is an edit to this spec; the right leaves are in the Auto Run Result.
  - `[medium]` `[defer]` blind-hunter: an agent's sequence name can put text into bookvie's restore question — confirmed with a probe. Older than the story (a Book title does the same), and the contract rules out a name rule here, so it goes to Oleg.
  - `[low]` `[defer]` blind-hunter: the 19.1 entry for it says to decide it in Story 19.4 — true; the new entry takes it over.
  - `[low]` `[reject]` blind-hunter: a zero-width space passes as a name — confirmed, but it is Story 19.1's handler, nobody would send one in everyday use, and the fix is a new name rule.
  - `[low]` `[patch]` blind-hunter: the `answers.py` docstring — the same entry as above.
  - `[low]` `[reject]` blind-hunter: the reason for no new AC-7 leaf cites leaves that don't cover it — partly true. `:281` and `:394` do cover a change made elsewhere with the dialog open and during a drag. An option renamed, or a Book added, at that moment has no leaf; a drop works from the rows then on screen (`SequenceList.tsx:131-135`). The fix is an edit to this spec; a leaf for it is a candidate for `bmad-testarch-automate`.
  - `[low]` `[patch]` blind-hunter: no tool test sends a wrong element type in `bookIds` — true; added eight cases to the follow-ups, each compared with the route's refusal.
  - `[low]` `[reject]` blind-hunter: the broken-handler test runs on a library with no sequences, so "unchanged" can't fail there — true, but a change runs on a deep copy that a raise drops (`store.py:474-488`), and the fault cases check it on the sequences library. The fix changes a shared helper in `test_agent_write.py`, beyond the one edit the gate names there.
  - `[false]` `[reject]` blind-hunter: `sprint-status.yaml` still says `backlog` — Finalize sets it to `review`.
  - `[low]` `[defer]` blind-hunter: the README doesn't mention sequences — true; stories don't edit it.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_sequences.py tests/test_agent_sequences_follow_ups.py` -- expected: all pass, none skipped
- `cd frontend && npx playwright test e2e/agent-sequences.spec.ts` -- expected: passes, not skipped (build first: `npm run build`)
- `npm run check` -- expected: passes; run by the orchestrator, with no subagent running

## Auto Run Result

Status: in-review

**What changed.** An agent can now list, create, rename, fill, thin and reorder sequences over `/mcp`: six tools on the routes' own parsers, handlers and answers. `remove_sequence` is never a tool. No screen, route answer or stored field changed.

**Files**
- `backend/bookvie/intents/answers.py`, `intents/__init__.py` -- `sequence_answer`, the one new answer function.
- `backend/bookvie/http/api.py` -- the `create-sequence` and `add-to-sequence` routes answer through it.
- `backend/bookvie/agent/read_tools.py`, `write_tools.py`, `tools.py` -- the six tools, listed last.
- `backend/bookvie/agent/backup_tools.py` -- one docstring: `record_backup_upload` isn't listed last anymore.
- `backend/tests/agent_client.py`, `test_agent_write.py`, `test_agent_mount.py`, `test_agent_restore.py` -- the gate's edits.
- `backend/tests/test_agent_sequences.py`, `frontend/e2e/agent-sequences.spec.ts` -- the red leaves, un-skipped.
- `backend/tests/test_agent_sequences_follow_ups.py` (new) -- the checklist's follow-ups, and the malformed `bookIds` cases from the review.

**How the run went.** One session built the story and Oleg had it committed as `505bedb` before its review. A second session resumed this spec at step 3's Verify, with the same baseline, and did not build anything again.

**Review.** 24 findings from five layers: 5 patched as 3 entries, all low (two docstrings, one test; no behavior changed), 8 deferred as 5 entries (1 medium, 4 low, two of them spine drift), 11 rejected (7 false, 4 low). Each rejection's reason is in its row of the Review Triage Log.

**For Oleg to decide.** A sequence name can hold line breaks and any text, and bookvie's restore question shows it as it is. It is in `deferred-work.md`, with the fix that needs no new refusal text.

**Follow-up review recommendation:** false. Patched entries: high 0, medium 0, low 3.

**Verification**
- `npm run check`, first run (15:35 to 16:07): 14 e2e failures outside the story, mostly timeouts. The Mac was asleep for most of it.
- `npm run check`, second run, same code, with the Mac kept awake: passed (3,054 pytest, 541 node, 1,190 e2e, smoke).
- `npm run check`, after the review's fixes, kept awake: passed (3,062 pytest, 541 node, 1,190 e2e, smoke), with no subagent running.
- Every matrix row has a covering test that ran and passed in the last run.

**Correction to the Code Map's AC-7 note.** The leaves in `sequences-follow-ups.spec.ts` that cover a change made elsewhere are `:281` (the dialog open) and `:394` (a row dragged); `:671` has neither. An option renamed while the dialog is open, or a Book added during a drag, has no leaf: a candidate for `bmad-testarch-automate`.

**Helpers added.** None.

**Residual risks**
- `add_to_sequence` and `remove_from_sequence` answer `{ok: true}` when nothing changed (AR88), so an agent with a wrong id can report a change that didn't happen. Deferred, for the wording.
- Asking before a Book is moved is up to the agent: the server moves it, and the answer's `movedFrom` says from where.
- No real Claude Code session has used the six tools yet.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
