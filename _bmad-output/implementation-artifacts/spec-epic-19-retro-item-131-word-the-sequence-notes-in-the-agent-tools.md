---
title: 'Word the sequence notes in the agent tools'
type: 'bugfix'
created: '2026-12-20'
status: 'done'
baseline_revision: 'b2eb5b7f7c3b5ecf90687ac1926a93999c422e0a'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      `remove_from_sequence`'s description doesn't say that a Book a finish put in Up next can still be replaced once it is out of its sequence.
    evidence: |-
      `fill_after_finish` keeps an unchosen Book in no sequence only when no finish put it there (AR98, Epic 19 retro item 126). `add_to_sequence` and `create_sequence` now warn about a Book that joins a sequence, so an agent could take the opposite as true: that taking the Book out protects it. `finish_reading`'s description states the exception, and `get_book` says whether a finish put the Book there, so the facts are there to read. Item 131 fixes the text word for word, so the code is right and a sentence here is Oleg's to decide.
    location: >-
      backend/bookvie/agent/write_tools.py:314
    severity: low
  - summary: >-
      Spine drift (AD-21), reconciled before the next epic: the Tools rule doesn't say that `list_catalog`'s and `get_home`'s descriptions changed in Epic 19.
    evidence: |-
      The rule names four changed descriptions, and says that each text changes in the story that changes its tool. Retro item 131 amended both texts in place in Story 12.2, and reworded four of Story 19.4's with no change in any tool. The binding rule, the code's text equal to `epics.md`'s, holds, so the code is right.
    location: >-
      ARCHITECTURE-SPINE.md:372
    severity: low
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
- [x] `epics.md`, `read_tools.py`, `write_tools.py` -- the six descriptions -- an agent is told what it can't see in an answer.
- [x] `contract.py`, `epics.md`, `EXPERIENCE.md` -- the refusal -- it reads true for an agent and on the page.
- [x] `frontend/e2e/open-sequence.spec.ts` -- `STALE` -- the page shows the server's text.
- [x] `deferred-work.md` -- a `resolved:` line on each of the two entries, and a new "Spine drift (AD-21)" entry: the Tools rule says that Epic 19 changes four descriptions and that Epic 12's others stay as Epic 12 fixed them; `list_catalog`'s and `get_home`'s now name the sequence data.
- [x] Un-skip the ATDD's tests one by one, each seen failing first.

**Acceptance Criteria:**
- **AC-1:** Given the tool list, when a client reads it, then the six descriptions are the texts above, and they equal `epics.md`'s.
- **AC-2:** Given a Book already in the sequence, or one that isn't in it, when an agent calls `add_to_sequence` or `remove_from_sequence`, then the answer is `ok` with no `movedFrom` and `library.json` is unchanged, as the descriptions say.
- **AC-3:** Given a standalone Book that a pause parked in Up next, when an agent puts it in a sequence with either tool and the Main book of another sequence with more to read is finished, then it is displaced; and with `set_up_next` on it before the finish, it stays.
- **AC-4:** Given `get_home` and `list_catalog`, when an agent calls them, then each Book carries `sequence` with its `place`, or null, and `currentSequenceId` is the Main book's sequence, the Up next Book's with no Main book, or null.
- **AC-5:** Given an unchanged sequence, when `reorder_sequence` leaves out or repeats a Book, then it is refused with `sequence_changed` and the new text, through the tool and the route alike, and nothing changes.
- **AC-6:** Given an open sequence changed in another tab, when Oleg moves or drops a Book, then `alert` has the new text, the new list shows, and focus follows UX-DR137.
- **AC-7:** Given the whole suite, when `npm run check` runs, then it passes.

### Review Findings

`bmad-code-review`, 2026-12-20, a new session, on `b2eb5b7..8b20567`. Layers: Blind Hunter (B1 to B9), Edge Case Hunter (E1, E2), Verification Gap (no gaps), Acceptance Auditor (A1), Spine Check (S1); none failed. 13 findings: 1 in one patch, 3 in two deferred entries, 9 rejected.

- [x] [Review][Patch] Low. AC-4 has no test that reads sequence data through `get_home` or `list_catalog`. `test_sequences.py` and `test_current_sequence.py` read the routes, and `test_agent_read.py` compares each tool with its route on a library with no sequence, so the tools are only ever seen answering null. The module docstring names those three as AC-4's cover. The code is right by reading: the tools answer the same views (B1) [backend/tests/test_agent_sequence_notes.py:14]
- [x] [Review][Defer] Low. `create_sequence`'s and `add_to_sequence`'s warning names only an Up next Book that is in a sequence, so an agent can take one in no sequence as safe. One that a finish put there isn't (B3, E1) [backend/bookvie/agent/write_tools.py:270, :299] — deferred: the sentence is true as written and the intent fixes it word for word, so more wording is Oleg's to decide, together with the build's entry on `remove_from_sequence`.
- [x] [Review][Defer] Low. Spine drift (AD-21): the Tools rule leaves out `list_catalog` and `get_home`, and the four texts reworded with no tool change (S1) [ARCHITECTURE-SPINE.md:372] — deferred: already in `deferred-work.md` from the build.

The patch: `test_ac4_p1_…` in `test_agent_sequence_notes.py`, three cases (a Main book, only an Up next Book, neither), and the docstring no longer claims the cover. Seen failing, 2026-12-20, one edit at a time, each reversed and the file's checksum matched: `list_catalog` answering null sequences failed all three cases, and `get_home` answering a null `currentSequenceId` failed two. `test_agent_read.py` passed under both.

Full check after the patch, 2026-12-20: `caffeinate -i npm run check` from the repo root, exit 0 — pytest 3,123 passed, unit 541 passed, e2e 1,221 passed, smoke ok.

Rejected:
- `false` The Up next warning leaves out that putting the Main book in a sequence turns the fill on (B2) — if the Up next Book is in a sequence, the sentence already warns that a finish can replace it. If it was parked and is in none, the fill keeps it (`fill_after_finish`). `finish_reading`'s description gives the whole rule.
- `false` The no-op sentences don't say how to tell which case happened (B4) — `list_sequences`' description says "Call it before you change a sequence", and it lists each sequence's Books. The sentences are the ones the resolved entry asked for.
- `false` `reorder_sequence` and `rename_sequence` don't say that they have no-ops too (B5) — there the order or the name is already the one sent, so an agent that reports it as saved says nothing wrong.
- `low` The page's alert no longer says that the sequence was changed elsewhere, or that the list is the order now (B6) — true, and Oleg chose it: one text for both readers (option A). The Design Notes record what the page loses.
- `false` `EXPERIENCE.md`'s two edits have no amendment note (B7) — no rule asks for one, and its quoted texts carry none. `epics.md` has the notes.
- `false` AC-5's cases leave out an empty list, an unknown Book and an extra one (B8) — `reorder_sequence` has one comparison and one constant message for all of them, and `test_agent_sequences.py` compares the tool's refusal with the route's for an extra and a deleted Book.
- `false` `agent_client.py`'s docstrings don't mention the edit in place (B9) — they say which later lines replace an earlier one. Here no line replaces another, so they are still right, and the edited lines carry the note.
- `low` `remove_from_sequence` says a Book that isn't in the sequence answers ok, but one deleted from the library is refused with `book_not_found` (E2) — true, and nothing is written. The refusal says what is wrong, and no description lists the refusals every tool shares.
- `low` The task "Un-skip the ATDD's tests one by one" is ticked, though two leaves were un-skipped together (A1) — the Implementation Notes say so, and the fix edits this spec.

## Implementation Notes

- The six descriptions were copied from this spec by a script, so they weren't retyped.
- **Red first:** un-skipped before any change, AC-1 and both cases of AC-5 failed on the old texts, and AC-3's four cases passed. The two leaves were un-skipped together and seen failing in one run, not one at a time.
- AC-6 wasn't seen failing in this build. The ATDD checklist records that probe: new `STALE`, old refusal, two leaves red.

## Spec Change Log

## Review Triage Log

### 2026-12-20 — Review pass
- verdicts: 18 findings — high 0, medium 0, low 6, false 12, maybe-false 0
- The verification-gap layer found no gaps.
- findings:
  - `[false]` `[reject]` Blind: the no-op warning doesn't tell an agent how to find out which case happened — `list_sequences`' description says "Call it before you change a sequence", and `get_book` names a Book's sequence. An agent that follows them knows the case before the call.
  - `[false]` `[reject]` Blind: `get_home`'s `currentSequenceId` sentence is ambiguous about null — The text gives the Up next Book's sequence only "when there is no Main book", so it promises no fallback for a Main book in no sequence. That matches `_current_sequence_id`, and the same answer holds `mainBook`.
  - `[false]` `[reject]` Blind: the Up next warning leaves out that a Book kept with `set_up_next` blocks the fill — `set_up_next`'s own description says that a Book chosen this way stays in Up next when the user finishes a Book of a sequence.
  - `[false]` `[reject]` Blind: the warning doesn't cover putting the Main book in a sequence — The sentence stays true in that case, and `finish_reading`'s description gives the whole rule from the Main book's side. `get_book`'s `upNextAfterFinish` answers it for the library as it is.
  - `[false]` `[reject]` Blind: "chosen by hand" is unclear, and the text doesn't say where to check it — `set_up_next` says "A Book chosen this way stays in Up next", and `get_book` says that it answers whether the Book was chosen by hand.
  - `[low]` `[reject]` Blind: the page's alert no longer says that the list on screen is the order now — Real, but the intent excludes it: one text for both readers (Oleg's option A) and no second text for the page. The new text still says "the Books in this sequence now", and the refetched list shows them.
  - `[low]` `[patch]` Blind: the amended refusal has no amendment note in `epics.md` — `epics.md` marks other amended rules (`:280`, `:4762`). Fixed: the note follows the quoted text in UX-DR137 and in Story 19.1's AC. `EXPERIENCE.md` has no such notes anywhere, so none was added.
  - `[false]` `[reject]` Blind: Epic 12's lines were edited in place, against "a later line replaces an earlier one" — There is no later line, so nothing is replaced and the rule isn't broken. The spec asks for the edit in place, and the drift entry records it.
  - `[low]` `[reject]` Blind: the spec's task boxes and Implementation Notes are empty while its status is `in-review` — The fix edits this build's spec. Finalize filled them in.
  - `[low]` `[defer]` Edge case: `remove_from_sequence` doesn't say that a Book a finish put in Up next can still be replaced — True of `fill_after_finish`, and it was true before this item. The text is fixed word for word by the intent, so it is Oleg's to decide.
  - `[false]` `[reject]` Intent: strictly read, removing two skip markers changes existing tests — They are this item's own red-phase tests, and the task list asks for it.
  - `[low]` `[patch]` Intent: no test takes out a Book that is in no sequence, which the matrix names — Both cases take one branch, but the row wasn't fully tested. Fixed: `test_ac2_p1_…` in `test_agent_sequence_notes.py`. It passed on its first run, since the behavior isn't new.
  - `[false]` `[reject]` Intent: the per-Book `sequence` check reads the HTTP views for home and catalog, not the tools — `test_agent_read.py` compares each read tool's answer with its route's, so the check holds for the tools too.
  - `[false]` `[reject]` Intent: nothing tests an agent acting on the new sentences — The intent asks for texts, and the tests read them where an agent does, in the MCP tool list.
  - `[false]` `[reject]` Intent: a no-op's answer still looks like a real change — The intent requires it: no new field in the answer.
  - `[false]` `[reject]` Intent: an agent-side fault changes what the page says — Oleg's option A. `open-sequence.spec.ts` reads the page's alert.
  - `[false]` `[reject]` Intent: the same commit and `npm run check` can't be seen in the diff — The check ran before the review and again after its patches, and everything is in one commit.
  - `[low]` `[defer]` Spine: AD-21's Tools rule leaves out `list_catalog` and `get_home`, and the four texts reworded with no tool change — Spine drift: the code is right. `deferred-work.md` already has the entry, written by this build.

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

## Auto Run Result

Status: in-review

**What changed.** Six agent tool descriptions and the `sequence_changed` refusal have the texts Oleg approved. No tool or route does or returns anything new, apart from that one message. The open sequence page shows the same new message in its `alert`.

**Files.**
- `backend/bookvie/agent/read_tools.py`: the descriptions of `list_catalog` and `get_home`.
- `backend/bookvie/agent/write_tools.py`: the descriptions of `create_sequence`, `add_to_sequence`, `remove_from_sequence` and `reorder_sequence`.
- `backend/bookvie/intents/contract.py`: the refusal.
- `epics.md`: the six descriptions, and the refusal in UX-DR137 and Story 19.1's AC, each with its amendment note.
- `EXPERIENCE.md`: the refusal, in two places.
- `backend/tests/test_agent_sequence_notes.py`: AC-1 and AC-5 un-skipped, and one AC-2 test added.
- `frontend/e2e/open-sequence.spec.ts`: `STALE`.
- `deferred-work.md`: two entries resolved, two added.

**Review.** Five layers, 18 findings: low 6, false 12. Two were patched (both low), two deferred (both low) and fourteen rejected. Each has its reason in the Review Triage Log.

**Follow-up review recommended:** false. No high or medium entry was patched.

**Verification.**
- Before the review's patches, `npm run check` passed (exit 0): 3,119 backend and 1,221 browser tests, smoke ok.
- After them it was run whole again, and passed (exit 0): 3,120 backend and 1,221 browser tests, smoke ok. `deferred-work.md` got its last entry while that check ran, so `test_new_book_skill.py`, which reads it, was rerun afterwards with the modules above: 344 passed.
- The grep for the old refusal text finds no match.
- Every matrix row has a test that ran and passed.

**Helpers added:** none.

**Residual risks.** None known in the code: only texts changed. An agent sees the new descriptions once the `bookvie` server has been restarted with this version.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
