---
title: 'Word the sequence notes in the agent tools'
type: 'bugfix'
created: '2026-12-20'
status: 'ready-for-dev'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-19-4-build-a-sequence-with-an-agent.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** This is Epic 19 retro item 131 (E19-R3, E19-R4 and two deferred entries of Story 19.4; sprint item `epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools`). It is due before Epic 20's first story. The agent tools leave out or misstate four things:
1. `add_to_sequence` for a Book already there, and `remove_from_sequence` for a Book that isn't, change nothing but answer `ok`. An agent can then report a change that didn't happen.
2. A parked Book in Up next loses its protection once it is in a sequence. Neither tool that puts it in one says so.
3. `get_home` and `list_catalog` answer each Book's sequence, and `get_home` the one Home shows. Their descriptions don't say it.
4. `reorder_sequence`'s `sequence_changed` refusal says "This sequence was changed somewhere else, so the new order wasn't saved. This is the order now." The first part is false when the agent itself left out or repeated a Book, and the answer holds no order.

**Approach:** Change six descriptions and one refusal text, word for word as below (Oleg, 2026-12-20). The refusal gets one new text for the agent and the open sequence page alike (Oleg's option A), so the page's alert changes too.

## Boundaries & Constraints

**Always:**
- **The six descriptions**, in full. `epics.md` and the code match character for character and change in the same commit:
  - `add_to_sequence`: "Add a Book to the end of a sequence. A Book already in this sequence keeps its place: nothing changes, though the answer is still ok. A Book that is in another sequence moves here, and movedFrom names the one it left: ask the user before you move a Book. Use reorder_sequence to put it elsewhere in the order. It doesn't change Up next. But once the Book in Up next is in a sequence, finishing the Main book can replace it, unless it was chosen by hand: if the user wants it kept, call set_up_next with its id."
  - `create_sequence`: "Create a sequence: a name no other sequence has, and the Books' ids from find_book in reading order (an empty list makes an empty sequence). A Book can be in one sequence only, so a Book that is in another one moves here, and movedFrom names the sequence it left: check list_sequences first, and ask the user before you move a Book. Returns the new sequence's id. It starts no Reading and doesn't change Up next. But once the Book in Up next is in a sequence, finishing the Main book can replace it, unless it was chosen by hand: if the user wants it kept, call set_up_next with its id."
  - `remove_from_sequence`: "Take a Book out of a sequence. If the Book isn't in this sequence, nothing changes, though the answer is still ok. The Book, its Readings and its Card notes stay in the library. The sequence stays too, even when it is empty: only the user can remove a sequence, in the app."
  - `reorder_sequence`: "Change the order of a sequence's Books. Send every id in the sequence once, in the new order. If the ids aren't exactly the Books in the sequence now, it is refused with sequence_changed: call list_sequences again and redo the order."
  - `list_catalog`: "Every Book in the catalog with its title, authors, type, tags, role, current page, percent read and the sequence it is in with its place there (or null). Use it to answer questions across the library, such as which unread Books are about a topic."
  - `get_home`: "What the user is reading now: the Main book with its page and days left, Up next, the paused Books waiting, the Side reads, and when the library was last exported. books lists every Book with the sequence it is in and its place there (or null). currentSequenceId is the sequence Home shows: the Main book's, or the Up next Book's when there is no Main book (or null)."
- **The refusal:** `sequence_changed` says "The new order wasn't saved, because it doesn't match the Books in this sequence now." The route and the tool give the same message, as today. Its code, status and condition stay.
- **The old refusal text goes everywhere it is in force:** `epics.md` (UX-DR137 and Story 19.1's AC), `EXPERIENCE.md` (Changed elsewhere, and the failure path of the sequence flow), `contract.py` and `open-sequence.spec.ts`. Finished specs, checklists, reviews and the retro keep it as history.
- Each changed `epics.md` description line keeps a shape `_parse_descriptions` reads, and notes "amended 2026-12-20, Epic 19 retro item 131" in the parentheses before the text.
- Format only the files you change, with the project's pinned tools.

**Never:**
- No change to what any tool or route does or returns, apart from that one message. The no-ops stay a 200 with `ok`, with no new field in the answer.
- No second text for the page, and no frontend source change: `useSequenceSaves.ts` announces the server's message.
- No other description, refusal or UI text. `list_sequences`, `rename_sequence`, `get_book`, `finish_reading` and `set_up_next` stay as they are.
- No change to `_parse_descriptions`' rules. Existing tests change only where they pin the old refusal text.
- No edits to the spine or `README.md`. Spine drift goes to `deferred-work.md` (AGENTS.md → Architecture spine).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Tool listing | An MCP client lists the tools | The six descriptions are the texts above | — |
| Already there | `add_to_sequence` with a Book of that sequence | `ok`, no `movedFrom`, nothing written, as today | — |
| Not in it | `remove_from_sequence` with a Book of another sequence, or of none | `ok`, nothing written, as today | — |
| Parked, then added | A standalone Book parked in Up next by a pause; `create_sequence` or `add_to_sequence` with it; the Main book of another sequence, with more to read, is finished | It is displaced by that sequence's next Book, as today | — |
| Parked, added, then kept | The same, with `set_up_next` on it before the finish | It stays in Up next, as today | — |
| Agent's own mistake | `reorder_sequence` with a Book left out or repeated, nothing changed elsewhere | Nothing written | 409 `sequence_changed`, the new text |
| Changed on the page | A Book added in another tab, then a move or a drop | `alert` has the new text, the new list shows, focus as today | the same refusal |

</frozen-after-approval>

## Code Map

- `_bmad-output/planning-artifacts/epics.md`: descriptions at `:2921` (`list_catalog`) and `:2932` (`get_home`), both Story 12.2's, and `:4883`, `:4885`, `:4886`, `:4887` (Story 19.4's). Edit the Epic 12 lines in place: `_parse_descriptions` counts Epic 12's lines, and a replacing line in Epic 19 would break `story_descriptions`' expected lists. The refusal at `:471` (UX-DR137) and `:4594` (Story 19.1).
- `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md:542`, `:1070`: the refusal.
- `backend/bookvie/agent/write_tools.py`: `CREATE_SEQUENCE`, `ADD_TO_SEQUENCE`, `REMOVE_FROM_SEQUENCE`, `REORDER_SEQUENCE`. `backend/bookvie/agent/read_tools.py`: `LIST_CATALOG`, `GET_HOME`.
- `backend/bookvie/intents/contract.py:259` `SEQUENCE_CHANGED_MESSAGE`.
- Read only: `intents/sequences.py` (the no-ops and the reorder's check), `domain/up_next.py` `fill_after_finish`, `views/models.py` (`ShelfBook.sequence`, `HomeView.current_sequence_id`), `views/shelf.py` `_current_sequence_id`.
- `frontend/e2e/open-sequence.spec.ts:66` `STALE`: the only test that pins the old text (grepped 2026-12-20). `test_sequences.py:567` and `test_agent_sequences.py` compare the code, or the tool with the route.
- Tests that compare a listed description with `epics.md`, and turn red if only one side changes: `test_agent_sequences.py:426`, `test_agent_read.py:248`, `:299`, `test_agent_write.py:481`, `test_catalog_publisher.py:177`, `test_home_recency.py:429`, `test_favourite.py:364`.
- `backend/tests/test_agent_sequence_notes.py` (ATDD, 2026-12-20): the red leaves of AC-1 and AC-5, and AC-3's active one. The checklist is `_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools.md`.
- `_bmad-output/implementation-artifacts/deferred-work.md`: the two entries this closes are "`add_to_sequence` for a Book already in that sequence…" (build-auto review of spec-19-4) and "`reorder_sequence`'s `sequence_changed` refusal…" (code review of spec-19-4).

## Tasks & Acceptance

**Execution:**
- [ ] `epics.md`, `read_tools.py`, `write_tools.py` -- the six descriptions -- an agent is told what it can't see in an answer.
- [ ] `contract.py`, `epics.md`, `EXPERIENCE.md` -- the refusal -- it reads true for an agent and on the page.
- [ ] `frontend/e2e/open-sequence.spec.ts` -- `STALE` -- the page shows the server's text.
- [ ] `deferred-work.md` -- a `resolved:` line on each of the two entries, and a new "Spine drift (AD-21)" entry: the Tools rule says that Epic 19 changes four descriptions and that Epic 12's others stay as Epic 12 fixed them; `list_catalog`'s and `get_home`'s now name the sequence data.
- [ ] Un-skip the ATDD's tests one by one, each seen failing first.

**Acceptance Criteria:**
- **AC-1:** Given the tool list, when a client reads it, then the six descriptions are the texts above, and they equal `epics.md`'s.
- **AC-2:** Given a Book already in the sequence, or one that isn't in it, when an agent calls `add_to_sequence` or `remove_from_sequence`, then the answer is `ok` with no `movedFrom` and `library.json` is unchanged, as the descriptions say.
- **AC-3:** Given a standalone Book that a pause parked in Up next, when an agent puts it in a sequence with either tool and the Main book of another sequence with more to read is finished, then it is displaced; and with `set_up_next` on it before the finish, it stays.
- **AC-4:** Given `get_home` and `list_catalog`, when an agent calls them, then each Book carries `sequence` with its `place`, or null, and `currentSequenceId` is the Main book's sequence, the Up next Book's with no Main book, or null.
- **AC-5:** Given an unchanged sequence, when `reorder_sequence` leaves out or repeats a Book, then it is refused with `sequence_changed` and the new text, through the tool and the route alike, and nothing changes.
- **AC-6:** Given an open sequence changed in another tab, when Oleg moves or drops a Book, then `alert` has the new text, the new list shows, and focus follows UX-DR137.
- **AC-7:** Given the whole suite, when `npm run check` runs, then it passes.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Oleg approved the texts on 2026-12-20 and chose one refusal text for both readers over a second one for the page. The page loses "changed somewhere else", but the refetched list shows what changed.
- **AC-2 to AC-4 pass before the change.** They check that the new sentences are true. The ATDD first looks for tests that already pin them (`test_agent_sequences.py`'s `NO_OPS`, `test_up_next_fill.py`, `test_sequences.py`) and adds only what is missing.
- **`reorder_sequence`'s condition changes too.** "If its Books have changed since you read them" left out the agent's own mistake, the same gap as the refusal's.
- The new sentences say "can replace it": a finish fills Up next only when the Main book's sequence has a next Book, and never replaces that same Book.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_agent_sequences.py tests/test_agent_read.py tests/test_agent_write.py tests/test_sequences.py tests/test_catalog_publisher.py tests/test_home_recency.py tests/test_favourite.py` -- expected: pass.
- `grep -rn "changed somewhere else, so" backend/bookvie backend/tests frontend/src frontend/e2e _bmad-output/planning-artifacts/epics.md _bmad-output/planning-artifacts/ux-designs --include='*.py' --include='*.ts' --include='*.tsx' --include='*.md'` -- expected: no match.
- `npm run check` -- expected: exit 0.
