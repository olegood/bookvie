---
title: 'A filled Book that left its sequence gives way'
type: 'feature'
created: '2026-12-19'
status: 'ready-for-dev'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-19-3-up-next-follows-the-sequence.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** This is Epic 19 retro item 126 (E19-R1). It is due before Epic 20's first story. A finish puts *A2*, the next Book of sequence *A*, in Up next. Oleg then takes *A2* out of *A*, or removes *A*. From then on *A2* keeps Up next for good: finishing a Book of sequence *B* never offers *B2*, because the fill leaves any Book in no sequence alone. That protection was meant for a standalone Book that a start or a pause parked, and bookvie can't tell the two apart.

**Approach:** Store whether a finish put the Up next Book there. At the next fill, such a Book gives way even when it is in no sequence. Since it can now be pushed out, its Book detail offers **Set as Up next** to keep it (Oleg, 2026-12-19).

## Boundaries & Constraints

**Always:**
- **The rule** is AR97, AR98 and UX-DR145 as amended on 2026-12-19, and the spine's AD-13, AD-18 and AD-19.
- **The mark:** `library.json` version 7 has `upNextFilledByFinish`, required with no default, right after `upNextChosenByHand`. Two invariants: it is false when Up next is empty, and never true together with `upNextChosenByHand`.
- **The migration** from version 6 sets it false and changes nothing else. A Book already in Up next keeps the protection it has today.
- **One writer:** only `domain/up_next` assigns `upNextBookId`, the flag and the mark, always all three. Only the fill makes the mark true. `set-up-next`, or a start or a pause that puts a Book there, makes it false, and so does emptying the slot. A start or a finish that leaves Up next as it is keeps it.
- **The fill** keeps the slot for a Book that was chosen by hand, is already the next Book, or is in no sequence and isn't marked. Everything else in `fill_after_finish` stays, the one rule with its two callers included.
- **The `book` view** carries `upNextFilledByFinish`, true only for the Up next Book when a fill put it there. Book detail offers **Set as Up next**, with today's hint "Keeps it Up next when you finish a Book of a sequence.", on an Up next Book that wasn't chosen and is in a sequence or is marked.
- **Two tool descriptions** change, in `epics.md` (Story 19.3) and the code in the same commit, word for word:
  - `finish_reading` ends: "Finishing the Main book puts the next unfinished Book of its sequence in Up next, unless the Book there was chosen by hand, or is in no sequence and was put there by a start or a pause."
  - `get_book`: "whether it was chosen by hand as Up next" becomes "whether it was chosen by hand as Up next, whether a finish put it there".
- **Existing tests** change only where they pin the version, the document's fields, the `book` view's fields, the writer's signature or today's rule (Code Map). Nothing is weakened.

**Never:**
- No change to what a reorder, an add, a take-out, a create or a remove does to Up next: none of them touches it (AR87, E19-R2). The Book gives way only at the next fill.
- No new string, color or control, and no **Set as Up next** in the Spine popover for such a Book.
- No fill from anything but the Main book's finish.
- No other tool wording (that is item 131).
- No edits to the spine or `README.md` inside the pipeline. New spine drift goes to `deferred-work.md`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Taken out | A fill put *A2* in Up next; *A2* is taken out of *A*; a Main book of *B* is finished | *B2* is Up next, marked; *A2* goes where FR-7 sends a displaced Book | — |
| Sequence removed | The same, with *A* removed | The same | — |
| Parked standalone Book | A start or a pause put a Book in no sequence there | It keeps the slot | — |
| Parked Book that left | A start or a pause put a Book of *A* there; it leaves *A* | It keeps the slot, as today | — |
| Filled, then kept | *A2* marked; **Set as Up next**; then it leaves *A* | Chosen, not marked; it keeps the slot | — |
| Filled, then read and paused | *A2* is started, then paused | Parked, not marked; in no sequence it keeps the slot | — |
| Nothing to fill with | *A2* marked, in no sequence; the finished Book has no next Book | *A2* stays, still marked | — |
| Filled Book joins *B* | *A2* marked, moved into *B* | As any Book of a sequence: it gives way, or stays if it is *B*'s next Book | — |
| Finish dialog | *A2* marked, in no sequence; the Main book of *B* at its last page | "*B2* becomes Up next. *A2* returns to the catalog.", or its other two endings | — |
| Book detail | *A2* marked, in no sequence | **Set as Up next** with the hint; after the press the button goes, focus and `status` as today | failure as today |
| Migration | Version 6 or older, with any Up next | Version 7, mark false, `library.v6.bak.json` kept at startup | — |
| Bad file | Version 7, mark true with no Up next, or with the flag true | Refused | `StartupError`; restore 422 `restore_invalid`, nothing changed |

</frozen-after-approval>

## Code Map

Backend paths are under `backend/bookvie/`, client paths under `frontend/src/`.

- `domain/model.py` (`SCHEMA_VERSION`, `Library`), `store/migrations/__init__.py` (`CURRENT_VERSION`, `STEPS`; `_add_up_next_chosen_by_hand` is the shape to follow), `domain/invariants.py` (beside `up_next_chosen_needs_up_next`).
- `domain/up_next.py`: `put_up_next`, `clear_up_next`, `fill_after_finish`. Callers of `put_up_next`: `intents/finish_reading.py` (the only one that marks), `set_up_next.py`, `pause.py`, `start_reading.py`.
- `views/models.py` `BookDetailView`, `views/shelf.py` `book_detail`; then `npm --prefix frontend run api:gen`.
- `agent/read_tools.py` `get_book`, `agent/write_tools.py` `finish_reading`. `backend/tests/agent_client.py` `_parse_descriptions` reads both texts from `epics.md`, so the text and the code change together.
- `lib/setUpNext.ts` `detailOffersSetUpNext` and its comment; the head comment of `lib/useDetailSetUpNext.ts`. The press already settles on `upNextChosenByHand`.

**Tests that pin what changes** (grepped 2026-12-19):
- Version 6 to 7: `helpers.py:420`; `test_model.py:14`, `:56`; `test_store.py:64`, `:344`, `:369`, `:390`; `test_store_commits.py:200`; `test_migrations.py:262`, `:287`, `:368`, `:386`, `:405`; `test_cli.py:711`, `:736`, `:741`. `test_up_next_fill.py:224-234` pins version 6 as the current one: compare the step from 5 to 6 alone, as `test_sequences.py:208` does for its own.
- The document's fields: `builder.py` (`_document`, `up_next`, `from_partial`, and an `as_v6` that `as_v5` follows), `test_store.py:67`, `:201` (the strategy), `test_sequences.py:203`, `test_up_next_fill.py:200`.
- The writer: `test_up_next_rule.py` (`FIELDS`, the rule's table, `put_up_next`).
- The view: `test_book_view.py:89`, `views.test.ts:169`, `setUpNext.test.ts:33-42` (its answers stay).
- Today's rule: `UpNextPlan` in `test_up_next_fill.py`, the `kept` line and its AR98 comment. It needs its own record of the mark.
- The same rule in words: `test_reading_state_machine.py:36-37` (docstring). No Book leaves a sequence there, so its model stays right and passes as it is (added by the ATDD run).

## Tasks & Acceptance

**Execution:**
- [ ] `domain/model.py`, `store/migrations/__init__.py`, `domain/invariants.py` -- version 7, its step, its two rules -- the mark is stored.
- [ ] `domain/up_next.py` and its callers in `intents/` -- write the mark; the fill reads it -- the rule.
- [ ] `views/models.py`, `views/shelf.py`, `api:gen` -- `upNextFilledByFinish` -- Book detail needs it.
- [ ] `lib/setUpNext.ts` -- offer the button on a marked Book in no sequence -- Oleg's pick.
- [ ] `agent/read_tools.py`, `agent/write_tools.py`, `epics.md` -- the two descriptions -- they would be wrong.
- [ ] The tests in the Code Map -- as named there, and no others.
- [ ] Un-skip the ATDD's leaves one by one, each seen failing first.

**Acceptance Criteria:**
- **AC-1:** Given a library or a backup from version 6 or older, when bookvie starts on it or restores it, then it is version 7 with the mark false and nothing else changed; and a version 7 file that breaks either invariant is refused.
- **AC-2:** Given every writer of Up next, when it runs, then the pointer, the flag and the mark are as the constraints say.
- **AC-3:** Given a Book that a fill put in Up next and that is in no sequence any more, when the Main book of a sequence with more to read is finished, then that sequence's next Book is Up next and the earlier one is displaced, its Readings untouched.
- **AC-4:** Given a standalone or unmarked Book in no sequence in Up next, when the same finish is made, then it stays.
- **AC-5:** Given AC-3's state, when the Finish dialog opens, then it names both Books; and the `book` view's `upNextAfterFinish` is what the finish then does.
- **AC-6:** Given AC-3's state, when Oleg opens the Book's detail and presses **Set as Up next**, then the Book is chosen by hand, the button goes, and a later finish leaves it there. An unmarked Book in no sequence still has no button.
- **AC-7:** Given random intents, when `UpNextPlan` runs, then the pointer, the flag, the mark, the Main book and the sequences are the model's.
- **AC-8:** Given the two tools, when their descriptions are read, then they are `epics.md`'s.
- **AC-9:** Given the whole suite, when `npm run check` runs, then it passes.

## Implementation Notes

## Spec Change Log

## Review Triage Log

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **A second field, not one field with three values.** Replacing `upNextChosenByHand` would change a stored field, the `book` view and every test that reads it, for the same information.
- **Why the migration sets the mark to false.** Version 6 doesn't say whether a fill or a pause put an unchosen Book there. A wrong false keeps a Book too long, as today; a wrong true could push out a Book Oleg meant to go back to.
- **Why a parked Book that left its sequence stays.** Oleg's rule is about a Book the finish picked. One that Oleg was reading, then interrupted, is still the Book to go back to (plan D21).
