---
title: 'A filled Book that left its sequence gives way'
type: 'feature'
created: '2026-12-19'
status: 'done'
baseline_revision: '54a68afb29b459e89f80c02fa94aa97d1dfe96f0'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-13, AD-18, AD-19; Capability to Architecture Map and Structural Seed), reconciled before the next epic: FR-32's row and the seed's `up_next` line don't name the mark or version 7.
    evidence: |-
      The row lists `up_next_chosen_by_hand` and `upNextChosenByHand` without `up_next_filled_by_finish` and `upNextFilledByFinish`, and `store/migrations` as "versions 5 and 6". The seed calls `up_next` "the one writer of Up next and its flag, and the fill"; it also writes the mark. The ADs themselves were amended before the build (`8a377a4`) and match the code. The code is right.
    location: >-
      ARCHITECTURE-SPINE.md:612, :639
    severity: low
  - summary: >-
      Spine drift (AD-21), reconciled before the next epic: the Tools rule's summary of `get_book`'s new description doesn't say how the Book came to be in Up next.
    evidence: |-
      It names "the Book's sequence, and what finishing it would put in Up next". The description also says whether the Book was chosen by hand (Story 19.3) and whether a finish put it there (this item). The binding rule, the code's text equal to `epics.md`'s, holds. The code is right.
    location: >-
      ARCHITECTURE-SPINE.md:372
    severity: low
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-19-3-up-next-follows-the-sequence.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way.md'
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
- [x] `domain/model.py`, `store/migrations/__init__.py`, `domain/invariants.py` -- version 7, its step, its two rules -- the mark is stored.
- [x] `domain/up_next.py` and its callers in `intents/` -- write the mark; the fill reads it -- the rule.
- [x] `views/models.py`, `views/shelf.py`, `api:gen` -- `upNextFilledByFinish` -- Book detail needs it.
- [x] `lib/setUpNext.ts` -- offer the button on a marked Book in no sequence -- Oleg's pick.
- [x] `agent/read_tools.py`, `agent/write_tools.py`, `epics.md` -- the two descriptions -- they would be wrong.
- [x] The tests in the Code Map -- as named there, and no others.
- [x] Un-skip the ATDD's leaves one by one, each seen failing first.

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

### Review Findings

`bmad-code-review`, 2026-12-19, a new session, on `54a68af..0b6f316`. Layers: Blind Hunter (B1 to B13), Edge Case Hunter (E1), Verification Gap (no findings), Acceptance Auditor (A1 to A3), Spine Check (S1 to S3); none failed. 20 findings: 5 in four patches, 4 in three deferred entries, 11 rejected. No behavior of the app was found wrong.

- [x] [Review][Patch] Low. The ATDD checklist still points to where the tests were: its **Run** line doesn't run AC-7, which moved to `test_up_next_fill.py::test_ac9_p0_…`, and six line numbers of `test_filled_up_next.py` and AC-3's "4 cases" are out of date (B2, B3) [_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way.md:140]
- [x] [Review][Patch] Low. AC-3's test is named "a filled Book in no sequence", but its case `moved-into-the-other-sequence` has the Book in one. Name it for the Book that left its sequence, and say in the case's comment that it gives way with or without the mark (B8) [backend/tests/test_filled_up_next.py:282]
- [x] [Review][Patch] Low. `lib/setUpNext.ts`'s head comment says the server decides whether the Book was chosen by hand, and leaves out the mark that `detailOffersSetUpNext` now reads. `UpNextPlan`'s invariant is also named for the flag alone (B11) [frontend/src/lib/setUpNext.ts:3, backend/tests/test_up_next_fill.py:838]
- [x] [Review][Patch] Low. The `Library.up_next_filled_by_finish` docstring, "and it is there because of that", doesn't say what it leaves out: a Book that was already there when a finish would have picked it (B12) [backend/bookvie/domain/model.py:125]
- [x] [Review][Defer] Low. Spine drift (AD-13): the version 7 bullet says it "isn't known" whether a fill or a pause put an unchosen Book there. One case can be told apart, as the build's review found (S1, B5) [ARCHITECTURE-SPINE.md:252] — deferred: the code is right; reconciled before the next epic.
- [x] [Review][Defer] Low. Spine drift (AD-13, AD-18, AD-19): the Capability Map's FR-32 row and the seed don't name the mark (S2) [ARCHITECTURE-SPINE.md:612, :639] — deferred: already in `deferred-work.md` from the build's review.
- [x] [Review][Defer] Low. Spine drift (AD-21): the summary of `get_book` doesn't say how the Book came to be in Up next (S3) [ARCHITECTURE-SPINE.md:372] — deferred: already in `deferred-work.md` from the build's review.

The guard test `test_no_module_outside_domain_up_next_assigns_up_next_or_its_flag` keeps its name, since two ATDD checklists cite it.

Full check after the patches, 2026-12-19: `caffeinate -i npm run check` from the repo root, exit 0 — pytest 3,111 passed, unit 541 passed, e2e 1,202 passed, smoke ok.

Rejected:
- `low` `UpNextPlan` reads the mark from the store's library in memory, where the red leaf read the file, and the notes say no assertion changed (B1, A2) — the pointer and the flag are read the same way, and AC-1 to AC-4 read the file. What is wrong is a sentence of this spec; recorded here.
- `low` Design Notes still say "Version 6 doesn't say" (B4, A3) — a spec edit; Residual risks already corrects it.
- `low` A version 6 file that already holds `upNextFilledByFinish: true` keeps it (E1, A1) — probed and true, but no bookvie wrote that key at version 6, so only a hand-edited file has it. The other steps have the same shape, and Story 19.3's review rejected the same finding.
- `false` `put_up_next` takes two booleans, so both can be true (B6) — no caller passes both, and `check_invariants` refuses the commit.
- `false` `LibraryBuilder.up_next(book, filled_by_finish=True)` builds an invalid library (B7) — it raises `InvariantViolation` at once, naming both fields (probed), so no test can run on it.
- `false` No API case for a filled Book that never left its sequence (B9) — with such a Book wrongly kept, three tests fail: two rows of the rule's table and `moved-into-the-other-sequence` (probed).
- `false` A Book already parked in Up next when a finish would have picked it stays unmarked, so it can keep the slot once it leaves its sequence (B10) — true, and it is the intent: "A start or a finish that leaves Up next as it is keeps it", and the matrix's "Parked Book that left". Oleg was reading that Book.
- `false` Two older migration tests would pass a wrong mark (B13) — with the step writing true for any Up next, and with it always writing true, both fail (probed): an Up next from version 5 or older counts as chosen, so the invariants refuse the mark.

## Implementation Notes

Build, 2026-12-19, from `54a68af`.

- **The writer:** `put_up_next` takes `chosen_by_hand` and `filled_by_finish`, both required, so each caller says both. Only `finish_reading` passes `filled_by_finish=True`.
- **Invariants:** `up_next_filled_needs_up_next` and `up_next_filled_not_chosen`.
- **Red first:** all 29 backend cases and both browser leaves were un-skipped and seen to fail at their first assertion on the unbuilt code. No assertion in them changed.
- **AC-7:** its leaf passed, then went, with `_MarkedPlan`, `marks` and the old `kept` rule, as the ATDD checklist's note 1 allows. `UpNextPlan` now has the one rule and compares the mark after every step, and `test_ac9_p0_…` in `test_up_next_fill.py` runs it. So `test_filled_up_next.py` has 29 cases, with the `GIVES_WAY` case the review added.
- **Probes of `UpNextPlan`,** one wrong rule at a time on scratch copies of `backend/`, one run each: the fill doesn't mark; a start marks; a pause marks; a filled Book in no sequence is kept; any unchosen Book in no sequence gives way. Each failed it. Emptying the slot without clearing the mark passed it in that run: random steps empty a filled slot only a few times a run, and sometimes never (0 to 11 in five unmutated runs). AC-2's three cases for it and `test_clearing_empties_up_next_only_when_it_holds_the_book` fail on it every time.
- **Comments** that stated the old offer were also corrected in `BookDetailPage.tsx`, which the Code Map doesn't name.
- **Helpers added:** `_slot` in `test_up_next_rule.py`, Up next with its flag and mark read from a `Library`; `test_up_next_fill.py`'s `_slot` and `test_filled_up_next.py`'s `_marked` read the stored file.

## Spec Change Log

## Review Triage Log

### 2026-12-19 — Review pass

- verdicts: 32 findings — high 0, medium 1, low 18, false 13, maybe-false 0
- findings (Blind Hunter 12, Edge Case Hunter 3, Verification Gap 1, Intent Alignment 14, Spine Check 2, in that order):
  - `[low]` `[reject]` `UpNextPlan` catches "emptying the slot keeps the mark" only in some runs — true, and named in Implementation Notes; three AC-2 cases and `test_clearing_empties_up_next_only_when_it_holds_the_book` catch it every time, so a seeded branch would add machinery for no new protection
  - `[low]` `[patch]` the ATDD checklist contradicts the spec on AC-7 — its AC-7 row and probe row corrected, its done items ticked
  - `[low]` `[patch]` `filled-up-next.spec.ts`'s header points AC-7 at the wrong file — pointed to `UpNextPlan`
  - `[low]` `[reject]` `ReadingPlan` never checks the mark — true; AC-2 checks the stored mark and the view of every Book in 14 states, and the spec limits that file to its docstring; the fix adds a second model of the mark
  - `[false]` `[reject]` `put_up_next` accepts chosen and filled together — no caller passes both, and `check_invariants` refuses the commit (`up_next_filled_not_chosen`): code that fails loudly on a state nothing reaches
  - `[low]` `[patch]` the matrix's "joins *B*: it gives way" has no case through the API — `GIVES_WAY["moved-into-the-other-sequence"]` added
  - `[low]` `[defer]` the spine's FR-32 row and seed don't name the mark; no drift entry — spine drift, deferred
  - `[low]` `[patch]` the two changed descriptions in `epics.md` carry no amendment note — note added outside the quoted text
  - `[false]` `[reject]` Story 19.3's other criteria in `epics.md` describe only the flag, so the story contradicts itself — what they say of the flag is still true, and AR97, which they cite, gives the mark's values and the view's field
  - `[low]` `[patch]` names and headings in `test_up_next_fill.py` omit the mark — docstring line and section heading name it; the test's name stays, since earlier checklists cite it
  - `[false]` `[reject]` `UpNextPlan` checks the mark only in memory — `Store` writes the library it holds, and the machine reads the pointer and the flag the same way; AC-1 to AC-4 read the mark from the file
  - `[low]` `[reject]` version literals and `EMPTY_LIBRARY` are edited by hand at each version — true of every version so far, and the Code Map names these pins; deriving them is a refactor of five test files
  - `[low]` `[reject]` an unchosen version 6 Up next Book with no unfinished Reading can only come from a fill, so the migration could mark it — true (`pause` and `start-reading` park only the Main book, whose Reading is unfinished), but the intent itself asks for false for every earlier library. Version 6 was never released: v2.5.0 writes version 4
  - `[low]` `[patch]` "v6 doesn't say which were" is too strong — docstring and the AC-1 comment reworded
  - `[low]` `[reject]` `finish_reading`'s text isn't exact for a Book that a version 6 finish put there — true only on a library that ran an unreleased version 6; the wording is the intent's
  - `[medium]` `[patch]` nothing fails if `upNextFilledByFinish` gets a default — filed with a demonstration; AC-1 now refuses a version 7 file without it at startup and on restore, seen failing with `= False`
  - `[low]` `[reject]` a Book stuck since version 6 stays stuck — the migration finding above
  - `[low]` `[reject]` the tool text for that same Book — the `finish_reading` finding above
  - `[false]` `[reject]` no browser leaf runs fill, leave, finish *B*, displaced — AC-3 runs it through the app's intents and reads Home's view; what Oleg sees of it is AC-5 and AC-6
  - `[false]` `[reject]` AC-5's state is seeded, not filled — the seed is the document a real fill and take-out leave, which AC-2 pins
  - `[false]` `[reject]` only a browser leaf compares `upNextAfterFinish` with the finish for a marked Book — it does compare them, and the one function behind both has its unit row
  - `[false]` `[reject]` "sequence removed" isn't opened in the browser — Book detail reads `sequence: null` either way
  - `[false]` `[reject]` no leaf fails the press on a marked Book — the flow after the press is unchanged and doesn't read the mark; `up-next-fill-follow-ups.spec.ts` fails it on a parked Book
  - `[low]` `[patch]` "joins *B*" again — as above
  - `[false]` `[reject]` a marked Book facing a sequence with nothing left has no case — `fill_after_finish` returns before it reads the slot, and AC-5 of Story 19.3 covers that return
  - `[false]` `[reject]` the popover is checked with a parked Book, not a marked one — `popoverOffersSetUpNext` needs `role: null`, and an Up next Book never has it
  - `[false]` `[reject]` the in-memory check again — as above
  - `[low]` `[patch]` the AC-7 leaf was folded into a test whose name says only the flag — as above; the folding is the checklist's note 1
  - `[false]` `[reject]` comments outside the Code Map were edited — they stated the old rule; no code changed there
  - `[false]` `[reject]` AC-9 has no result in the diff — a command's outcome; recorded under Auto Run Result
  - `[low]` `[defer]` the spine's map row and seed (AD-13, AD-18, AD-19) — spine drift, deferred
  - `[low]` `[defer]` AD-21's summary of `get_book` — spine drift, deferred

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **A second field, not one field with three values.** Replacing `upNextChosenByHand` would change a stored field, the `book` view and every test that reads it, for the same information.
- **Why the migration sets the mark to false.** Version 6 doesn't say whether a fill or a pause put an unchosen Book there. A wrong false keeps a Book too long, as today; a wrong true could push out a Book Oleg meant to go back to.
- **Why a parked Book that left its sequence stays.** Oleg's rule is about a Book the finish picked. One that Oleg was reading, then interrupted, is still the Book to go back to (plan D21).

## Auto Run Result

Status: in-review

**What changed.** `library.json` version 7 records whether a finish put the Up next Book there (`upNextFilledByFinish`). The next finish of a sequence's Book then replaces such a Book even when it is in no sequence any more. A Book chosen by hand, and one in no sequence that a start or a pause put there, still stay. Book detail offers **Set as Up next** on a Book that can now be pushed out.

**Files.**
- `backend/bookvie/domain/model.py`, `domain/invariants.py`, `store/migrations/__init__.py`: version 7, its two rules, the step from 6.
- `backend/bookvie/domain/up_next.py`: writes the mark with the pointer and the flag; the fill reads it.
- `backend/bookvie/intents/finish_reading.py`, `set_up_next.py`, `pause.py`, `start_reading.py`: each says how the Book got there. `delete_book.py`: docstring only.
- `backend/bookvie/views/models.py`, `views/shelf.py`, `frontend/src/api/generated/schema.d.ts`: the `book` view's new field.
- `backend/bookvie/agent/read_tools.py`, `agent/write_tools.py`, `_bmad-output/planning-artifacts/epics.md`: the two descriptions.
- `frontend/src/lib/setUpNext.ts`: when the button is offered. `lib/useDetailSetUpNext.ts`, `pages/BookDetailPage.tsx`: comments only.
- Tests: the ATDD leaves un-skipped, and the pins the Code Map names.
- `deferred-work.md` and the ATDD checklist.

**Review.** Five layers, 32 findings: medium 1, low 18, false 13. Nine were patched as seven fixes (medium 1, low 6), three deferred as two spine-drift entries (AD-13, AD-18 and AD-19; AD-21), and twenty rejected. Each has its reason in the Review Triage Log.

**Follow-up review recommended:** false. One medium entry was patched, a missing test, and no high one.

**Verification.**
- Before the review fixes, `npm run check` passed: 3,110 backend, 541 unit and 1,202 browser tests.
- After them it was run whole again, and passed (exit 0): 3,111 backend, 541 unit and 1,202 browser tests, none skipped, coverage gates and smoke ok.
- Every matrix row has a test that ran and passed.

**Helpers added:** `_slot` in `backend/tests/test_up_next_rule.py` (see Implementation Notes).

**Residual risks.**
- The upgrade is one way: an older bookvie refuses a version 7 library. `library.v6.bak.json`, or the `.bak` of the version it came from, is the way back.
- A Book that a finish put in Up next under version 6 isn't marked, so it keeps the slot if it leaves its sequence, and has no button then. The review found that one such case could be told apart (an unchosen Book with no unfinished Reading), so the Design Notes' "Version 6 doesn't say" is too broad. The intent asks for false all the same, and version 6 was never released (v2.5.0 writes version 4).
- Two spine-drift entries are open in `deferred-work.md`. They stop Epic 20's first story until they are reconciled.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
