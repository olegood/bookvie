---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-19'
storyId: '19.3'
storyKey: '19-3-up-next-follows-the-sequence'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-193-up-next-follows-the-sequence'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-19-3-up-next-follows-the-sequence.md'
generatedTestFiles:
  - 'backend/tests/test_up_next_fill.py'
  - 'frontend/e2e/up-next-fill.spec.ts'
  - 'backend/tests/builder.py (the chosen-by-hand flag and as_v5)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 19 intro and gate, Story 19.3, AR94, AR97 to AR100, UX-DR144, UX-DR145, UX-DR149)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md (Book states, Flow 18)'
  - '_bmad-output/test-artifacts/atdd-checklist-19-2-see-the-sequence-s-progress.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie: domain (model, sequences, invariants), every intent that changes Up next, store/migrations, views/shelf'
  - 'frontend/src: FinishDialog, StartDialog, useDetailSetUpNext, setUpNext, pause'
  - 'backend/tests and frontend/e2e: the shared helpers and the specs named under Earlier leaves'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a version 5 library, or a backup of version 5 or older, with a Book in Up next, and one with none when bookvie starts on it or restores it then it becomes version 6 with `upNextChosenByHand` true for the first and false for the second, and nothing else changed (AR97, NFR6) and a version 6 file that says true with no Up next Book is refused at startup and on restore.' }
  - { id: AC-2, idSource: generated, text: 'Given each way Up next can change when it happens then the flag is: true after Set as Up next in the app or `set_up_next` by an agent; false after a pause or a start puts the former Main book there, after the fill, and whenever Up next becomes empty, a deleted Book included; and unchanged by a start that leaves Up next as it is (AR97).' }
  - { id: AC-3, idSource: generated, text: 'Given a Book that a start or a pause put in Up next when `set-up-next` is sent for it, and then sent again then the first commits the choice and counts as that Book''s touch, and the second is the no-op it is today.' }
  - { id: AC-4, idSource: generated, text: 'Given *Rust 2*, the Main book in a sequence whose next unfinished Book is *Rust 3* when Oleg finishes it then the same commit clears Main and leaves Up next as this table says (AR98, FR-14): | Up next before the finish | Up next after it | |---|---| | Empty | *Rust 3*, not chosen by hand | | A Book of a sequence, put there by a start, a pause or a fill | *Rust 3*, not chosen by hand | | Any Book chosen by hand | The same Book, still chosen by hand | | A Book in no sequence, however it got there | The same Book | | *Rust 3* already | *Rust 3*, its flag as it was | and the next Book is the first unfinished one from the top, even when a later one was read early, and it keeps its paused Reading if it has one; nothing starts by itself.' }
  - { id: AC-5, idSource: generated, text: 'Given a Main book in no sequence, or the last unfinished Book of its sequence when Oleg finishes it then Up next stays as it was, never emptied.' }
  - { id: AC-6, idSource: generated, text: 'Given the Book the fill replaces, with a paused Reading, as a Side read without one, and with neither when the fill has run then it is in Waiting for you, still on the side, or back in the catalog only, as FR-7 says; it keeps its place in its own sequence and its Readings; and only the finished Book is stamped as touched (AR94).' }
  - { id: AC-7, idSource: generated, text: 'Given a Book of a sequence that isn''t the Main book when it is finished, or the Main book is paused, edited or deleted instead of finished then nothing is filled (AR98).' }
  - { id: AC-8, idSource: generated, text: 'Given a finish whose save fails when Oleg looks at Home then neither the finish nor the fill happened.' }
  - { id: AC-9, idSource: generated, text: 'Given the backend''s reading state machine test when it runs with sequences and the flag in its model then every step keeps Up next and the flag as the model says, and the invariants hold.' }
  - { id: AC-10, idSource: generated, text: 'Given *Async Rust in Practice* as Main and *Hard Conversations*, a Book of *Leadership* that a start put in Up next when the Finish dialog opens, from Home or Book detail then above its buttons it says "*Rust Under the Hood* becomes Up next. *Hard Conversations* moves to Waiting for you.", or "stays on the side.", or "returns to the catalog.", as the Start dialog would word it, and the line is part of the dialog''s description (UX-DR144) and there is no line when Up next is empty, stays, or already holds the next Book.' }
  - { id: AC-11, idSource: generated, text: 'Given the `book` view of any Book when it is fetched then `upNextAfterFinish` holds the next Book and the Book it would push out, if any, for the Main book only, and null when Up next would stay; the same rule as the finish''s decides it (AR98); and `upNextChosenByHand` is true only for an Up next Book chosen by hand.' }
  - { id: AC-12, idSource: generated, text: 'Given a Book of a sequence that is Up next but wasn''t chosen by hand when Oleg opens its Book detail then Set as Up next is there with the hint "Keeps it Up next when you finish a Book of a sequence." (UX-DR145) and pressing it says "*Hard Conversations* is Up next.", the button goes once the refetch shows the choice, and focus goes to the page''s primary button; a later finish then leaves the Book there and the button isn''t offered for an Up next Book that was chosen by hand or is in no sequence, nor in the Spine popover.' }
  - { id: AC-13, idSource: generated, text: 'Given a finish that fills Up next when Home shows then the Main book card suggests the new Up next Book with Start reading, or Resume when it is paused, which has focus, and Home''s slice starts with it (FR-14).' }
  - { id: AC-14, idSource: generated, text: 'Given the three tools whose behavior or answers change in this story when their descriptions are read then they are, word for word, as below (AR99): - `get_book` Description: (replaces Story 19.1''s, and the description test reads this one) "One Book in full: its fields, tags, its role (main for the Main book, upNext, waiting for a paused Book, or null), whether it is a Side read, whether it was chosen by hand as Up next, the sequence it is in with its place there (or null), its Readings, pages left, the user''s measured pace, and its Card notes. For the Main book, upNextAfterFinish says which Book finishing it would put in Up next and which it would push out; null means Up next would stay. Takes the Book''s id from find_book." - `finish_reading` Description: (replaces Story 12.3''s) "Finish a Book''s current Reading, or record a past finish for a Book never read, on finishedOn (YYYY-MM-DD, not in the future). purposeFulfilled is yes, partly or notYet, and rating is 1 to 5; send null for either when the user doesn''t say. Finishing the Main book puts the next unfinished Book of its sequence in Up next, unless the Book there was chosen by hand or is in no sequence." - `set_up_next` Description: (replaces Story 12.3''s) "Choose the Book to read next: any Book except the Main book, including a finished one to re-read. It replaces the current Up next, which keeps its state. A Book chosen this way stays in Up next when the user finishes a Book of a sequence; to keep the Book already there, call this with its id."' }
  - { id: AC-15, idSource: generated, text: 'Given the leaves of Stories 19.1 and 19.2 for what is in Up next after a finish and for which sequence Home shows when this story''s acceptance tests are written then each is re-read first, and any that the fill alone could now make pass is fixed before the build (Epic 18 retro item 120) and the existing tests the Epic 19 gate names for Story 19.3 change as it says, and no others.' }
  - { id: AC-16, idSource: generated, text: 'Given the changed Finish dialog and Book detail, in light and dark when axe runs on each and `npm run check` runs then axe reports no violation and the check passes.' }
  - { id: AC-17, idSource: generated, text: 'Given Flow 18 from step 4 when Oleg starts Book 3, which parks *Hard Conversations* in Up next, and finishes it from p.372 then the dialog names the push-out, *Rust Under the Hood* is Up next and *Hard Conversations* waits; and in the "keeping the other book close" variant *Hard Conversations* stays, with no line in the dialog (UX-DR149).' }
---

# ATDD Checklist: Story 19.3 Up next follows the sequence

## Preflight

- **Branch:** `master` at `0eca569`, clean at the start.
- **Stack:** `fullstack`: pytest and Playwright (Chromium only, Europe/Madrid).
- **Story:** 17 Given/When/Then criteria with no ids, numbered AC-1 to AC-17 in source order (registry above). No story spec file exists; the build writes it.
- **Epic gate:** 19.3 isn't its epic's first story, so the spine stop doesn't apply.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_execution_mode: auto`.
- **Not in this story:** the agents' sequence tools (19.4). No leaf asserts them.

## Generation Mode

**AI generation, sequential, in this session** (19.1 and 19.2 precedent), with no 4A or 4B subagent. There was no page to record.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API | P0 | `backend/tests/test_up_next_fill.py:200` | a started version 5 library has `upNextChosenByHand` true with an Up next Book, false without |
| AC-2 | API, 12 cases | P0 | `backend/tests/test_up_next_fill.py:319` | Up next and its flag after each writer |
| AC-3 | API | P0 | `backend/tests/test_up_next_fill.py:347` | the first `set-up-next` on a parked Book writes `library.json` once |
| AC-4 | API, 13 cases | P0 | `backend/tests/test_up_next_fill.py:408` | Up next and its flag after the finish |
| AC-5 | API, 4 cases | P0 | `backend/tests/test_up_next_fill.py:439` | Up next and its flag are as before |
| AC-6 | API, 4 cases | P0 | `backend/tests/test_up_next_fill.py:477` | Home's Up next is the next Book |
| AC-7 | API, 8 cases | P0 | `backend/tests/test_up_next_fill.py:562` | Up next and its flag with nothing filled |
| AC-8 | API | P0 | `backend/tests/test_up_next_fill.py:581` | after the failed save the fill is still to come (`upNextAfterFinish`) |
| AC-9 | API, state machine | P0 | `backend/tests/test_up_next_fill.py:736` | after every step Up next and its flag are the model's |
| AC-10 | E2E | P0 | `frontend/e2e/up-next-fill.spec.ts:71` | the dialog says "Rust Under the Hood becomes Up next. Hard Conversations moves to Waiting for you." |
| AC-11 | API, 9 cases | P0 | `backend/tests/test_up_next_fill.py:783` | the Main book's `upNextAfterFinish` |
| AC-12 | E2E | P0 | `frontend/e2e/up-next-fill.spec.ts:117` | **Set as Up next** is there, described by the new hint |
| AC-13 | E2E | P0 | `frontend/e2e/up-next-fill.spec.ts:160` | **Start reading Rust Under the Hood** has focus |
| AC-14 | API | P1 | `backend/tests/test_up_next_fill.py:819` | the three descriptions are `epics.md`'s |
| AC-15 | E2E | P1 | `frontend/e2e/up-next-fill.spec.ts:184` | back on Home, the pane says "Up next: Book 4 of 5" |
| AC-16 | E2E | P1 | `frontend/e2e/up-next-fill.spec.ts:204` | the line is in the dialog axe is about to read |
| AC-17 | E2E | P0 | `frontend/e2e/up-next-fill.spec.ts:224` | the dialog names the push-out after a real start |

The server decides what is in Up next and who chose it, so that is proven through the API. The browser leaves read only what Oleg sees. No unit leaves.

## What each leaf covers after its first assertion

- **AC-1.** Nothing else changed, the `library.v5.bak.json` copy, a restore of the same file, a version 4 backup, a parked Up next that survives a restore, and a file that says true with no Up next refused at startup and on restore.
- **AC-2.** In the app and through `set_up_next`; a pause and a start over a chosen Book; the fill; a start that leaves a chosen and a parked Book there; Up next emptied by a start, a delete and a finish. A choice once displaced doesn't come back as a choice.
- **AC-3.** After a pause and after a start: only the flag changes, the press stamps the Book, and the second press writes nothing, not even a stamp.
- **AC-4.** Every row of the table, parked Books from this sequence and another, a later Book read early, an earlier one unfinished, a paused next Book, and a re-read. One commit; no other Book changes; nothing starts.
- **AC-5.** A Main book in no sequence, and the last unfinished one, each with Up next empty, parked, chosen, and parked in no sequence.
- **AC-6.** Paused, paused and on the side, on the side, and neither: its role, the two panes, its Readings, its place, and one touch, the finished Book's.
- **AC-7.** Three finishes that aren't the Main book's, a pause, a saved last page, an edit of Pages, and two deletes.
- **AC-8.** 503, the bytes and Home as before, no stamp; the retry does both.
- **AC-9.** `UpNextPlan`: starts, pauses, choices, finishes, deletes and reorders over two sequences, 60 runs of 25 steps, against a model that shares no code with the app.
- **AC-10.** The three outcomes from Home and from Book detail, above **Done**, titles in serif, in the dialog's description; no line for an empty slot, a chosen Book, a Book in no sequence, or the next Book already there.
- **AC-11.** Null for every other Book; only a chosen Book says chosen; the finish then does what the view said; the generated type.
- **AC-12.** The press: `status`, focus on **Resume** before it speaks, the button gone, a later finish that leaves the Book there. Not offered for a chosen Book, one in no sequence, or in the Spine popover.
- **AC-13.** **Start reading** and **Resume**, the slice's first two spines, nothing started.
- **AC-14.** The suite's own `DESCRIPTIONS` reads these three, and `get_book` answers what its text promises.
- **AC-15.** The pane's link and numbers once the visit is over. The re-reading itself is under Earlier leaves.
- **AC-16.** The Finish dialog and Book detail, light and dark.
- **AC-17.** Steps 4 to 6, then the variant: the kept Book stays, the dialog has no line, and the open sequence still offers the next Book.

`npm run check` (AC-16) is the build's to show.

## Existing tests this story changes (for the build)

This run changes no assertion in them. The gate's own list stands. Running the backend suite on a throwaway implementation in a copy outside the repo also showed:

- **Version pins the gate doesn't name,** because 19.1 added them: `test_sequences.py`'s AC-1 (`schemaVersion == 5`, `:200`). It needs the step from 4 to 5 compared alone, as `test_favourite.py:100` does for its version.
- **Descriptions:** `agent_client.py`'s `_EPIC_19_STORIES` gains "19.3". `test_sequences.py`'s AC-29 (`:848`) quotes 19.1's `get_book`, which this story replaces, so it must keep only `preview_restore` or read the replaced text.
- **`test_reading_state_machine.py:384` won't turn red by itself.** With the new rule in place, `ReadingPlan` still passed: its random runs never pressed **Set as Up next** on a parked Book that was already there. Change it as the gate says anyway, and don't take its green as proof. AC-9's `UpNextPlan` does reach that case.

## Spec questions and assumptions for the build and review

1. **AC-9's home.** The criterion names the existing state machine test. The red leaf is a second, smaller machine, so that `ReadingPlan` stays untouched until the build extends it. Whether to keep both is the build's call; one has to run with sequences and the flag.
2. **The description (AC-10).** From Home the dialog is also described by the line that says the page was saved. The leaf expects the new line among it, in either order, and alone from Book detail.
3. **The settle (AC-12).** `useDetailSetUpNext` waits for the Book's `role` to change, and a parked Book's role doesn't. It must also settle on `upNextChosenByHand`, or `status` never speaks.
4. **No Main book.** Home then has no Up next pane: the Up next Book is the Main book card's suggestion. The leaves read it there.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] AC-10: a couldn't-save line and the Up next line in the dialog together. (done: `frontend/e2e/up-next-fill-follow-ups.spec.ts:34`)
- [x] AC-10: another tab changes Up next while the dialog is open. (done: `frontend/e2e/up-next-fill-follow-ups.spec.ts:64`; opened again, `frontend/e2e/up-next-fill-automate.spec.ts:42`)
- [x] AC-12: a press that fails keeps the button, the hint and focus. (done: `frontend/e2e/up-next-fill-follow-ups.spec.ts:87`)
- [x] AC-12: the hint for a parked Book, against "Replaces the current Up next." for any other. (done: `frontend/e2e/up-next-fill-follow-ups.spec.ts:203`)
- [x] AC-13: the fill after a finish from Book detail. (done: `frontend/e2e/up-next-fill-follow-ups.spec.ts:224`)

## Earlier leaves

Every finish in Story 19.1's and 19.2's leaves was read. **None is confounded, and none was changed.**

- **Story 19.1:** `sequences.spec.ts`, `open-sequence.spec.ts`, `add-to-sequence.spec.ts`, `sequences-automate.spec.ts`, `sequences-follow-ups.spec.ts` and `test_sequences.py` finish no Main book.
- **Story 19.2:** in `home-sequence.spec.ts`, `home-sequence-automate.spec.ts` and `home-sequence-follow-ups.spec.ts` each finish of a Main book has *Hard Conversations* in Up next, chosen by hand, or finishes the last Book, or a Book in no sequence. `sequence-bar.spec.ts` and `test_current_sequence.py` finish nothing.
- **Judged:** `home-sequence-automate.spec.ts:224` seeds *Rust Under the Hood*, already the next Book, and asserts "Up next: Book 4 of 5". The seed gives that with or without the fill, and the leaf's point is that no motion plays.
- **Proof:** they pass today, without the fill, and they passed on the throwaway implementation, with it. These leaves depend on the builder counting a seeded Up next as chosen by hand, so the build must keep that default.

## Helper probes

- **Helpers reused:** pytest: `api_client`, `FaultyFs`, `RecordingFs`, `library_bytes`, `stored_book`, `assert_invariants`, `post_restore`, `zip_archive`, `post_edit_book`, `schema_block`, `_post`, `McpClient`, `story_descriptions`, `structured_of`. e2e: `asyncAt`, `rustShelf`, `savePage`, `finishDialog`, `sequencePane`, `mainBookCard`, `startDialog`, `upNextPane`, `waitingPane`, `rowLinks`, `sliceTitles`, `fontFamily`, `storedLibrary`, `detailButton`, `topOf`, `bottomOf`, `watchStatus`, `statusSeen`, `sendIntent`, `spine`, `popover`, `mainNav`, `mainButton` and 19.1's Books and sequences.
- **Helpers added:**
  - `builder.py`: `up_next(…, chosen_by_hand=…)`, `upNextChosenByHand` in a partial seed, and `as_v5`, which `as_v4` now follows. Until `Library` has the field the builder leaves it out, behind one condition marked `# RED (Story 19.3)`, which the build removes. With that, the whole backend suite passes unchanged.
  - Local to `test_up_next_fill.py`: `_shelf`, `_slot`, `_stamps`, `_others` and `UpNextPlan`. No shared e2e helper is new.
- **Shipped numbers:** none quoted that this story doesn't seed: "p.90 (29%)" in the Start dialog and "3 of 5 Books · 1,080 of 1,900 pages · 56%" were read on the shipped app by the red run and the 19.2 leaves.
- **Widths:** no border or outline width is asserted.
- **Storage keys:** no new localStorage key.
- **Probes** (a copy of the repo outside it, with a throwaway server rule and UI):
  - Each leaf goes green there except AC-14, whose descriptions weren't written.
  - Eleven wrong rules, one at a time, each turned at least one leaf red: a fill that ignores a choice, replaces a Book in no sequence, fills only an empty slot, runs after any finish, counts as chosen, takes the last Book, or touches the next Book; a `set-up-next` that stays a no-op; a start that always clears the flag; a pause that counts as a choice; and a view that names the next Book already there. With none, nothing failed.
  - They led to one fix: `UpNextPlan` first never met a parked Book in no sequence, so its seed now starts from either kind.
  - The browser run led to another: two lines waited for an Up next pane that Home doesn't have without a Main book.
- **Render-before-read:** every one-shot read (`bottomOf`, `topOf`, `fontFamily`, `sliceTitles`, `statusSeen`, axe) follows a web-first wait on the line, the hint, the focused suggestion or the `status` text it reads beside.

## TDD Red Phase

17 skipped leaves (61 cases): 11 in `test_up_next_fill.py` (55 cases), 6 in `up-next-fill.spec.ts`.

**Red today,** from throwaway un-skipped copies, removed with `rm`: 55 failed and 6 failed, each at its first assertion.

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `test_up_next_fill.py:212` | the file has no `upNextChosenByHand` |
| AC-2 | `test_up_next_fill.py:328` | no flag, and no fill |
| AC-3 | `test_up_next_fill.py:366` | `set-up-next` on the Up next Book writes nothing |
| AC-4 | `test_up_next_fill.py:419` | no fill, and no flag |
| AC-5 | `test_up_next_fill.py:456` | no flag |
| AC-6 | `test_up_next_fill.py:488` | the displaced Book is still Up next |
| AC-7 | `test_up_next_fill.py:571` | no flag |
| AC-8 | `test_up_next_fill.py:592` | the view has no `upNextAfterFinish` |
| AC-9 | `test_up_next_fill.py:730` | no flag |
| AC-10 | `up-next-fill.spec.ts:88` | the dialog has no such line |
| AC-11 | `test_up_next_fill.py:798` | the view has no `upNextAfterFinish` |
| AC-12 | `up-next-fill.spec.ts:126` | the button isn't offered for an Up next Book |
| AC-13 | `up-next-fill.spec.ts:176` | the card suggests *Hard Conversations* |
| AC-14 | `test_up_next_fill.py:829` | the earlier descriptions |
| AC-15 | `up-next-fill.spec.ts:198` | the pane goes to *Leadership* |
| AC-16 | `up-next-fill.spec.ts:213` | the dialog has no such line |
| AC-17 | `up-next-fill.spec.ts:253` | the dialog has no such line |

AC-5 and AC-7 say that nothing is filled, which is true today. They are red only for the missing flag; the wrong rules above are what show they catch a fill.

## Implementation checklist (for `bmad-build-auto`)

- [x] Version 6: the field, its migration, its rule, `as_v5`, the builder's `# RED` condition removed, the gate's pins. (AC-1) (done: `backend/tests/test_up_next_fill.py::test_ac1_p0_…`, `backend/tests/test_up_next_rule.py::test_an_empty_up_next_cant_be_chosen_by_hand`)
- [x] `domain/up_next`, the only writer of `upNextBookId` and the flag; every intent that changes Up next goes through it. (AC-2, AC-3, AC-9) (done: `backend/tests/test_up_next_rule.py::test_no_module_outside_domain_up_next_assigns_up_next_or_its_flag`, `backend/tests/test_up_next_fill.py::test_ac2_p0_…`, `::test_ac3_p0_…`, `::test_ac9_p0_…`)
- [x] `fill_after_finish`, used by the finish and by the `book` view. (AC-4 to AC-8, AC-11) (done: `backend/tests/test_up_next_fill.py::test_ac4_p0_…` to `::test_ac8_p0_…` and `::test_ac11_p0_…`, `backend/tests/test_up_next_fill_follow_ups.py`)
- [x] `upNextAfterFinish` and `upNextChosenByHand`, `api:gen`, the gate's view tests. (AC-11) (done: `backend/tests/test_up_next_fill.py::test_ac11_p0_…`)
- [x] The Finish dialog's line. (AC-10, AC-17) (done: `frontend/e2e/up-next-fill.spec.ts:71`, `:224`)
- [x] **Set as Up next** for a parked Book, its hint and its settle. (AC-12) (done: `frontend/e2e/up-next-fill.spec.ts:117`, `frontend/e2e/up-next-fill-automate.spec.ts:136`, `:210`)
- [x] The three descriptions and `_EPIC_19_STORIES`. (AC-14) (done: `backend/tests/test_up_next_fill.py::test_ac14_p1_…`)
- [x] `ReadingPlan` with sequences and the flag. (AC-9) (done: `backend/tests/test_reading_state_machine.py`)
- [x] Un-skip each leaf as its part lands, seeing it red first; `npm run check`. (AC-13, AC-15, AC-16) (done: `frontend/e2e/up-next-fill.spec.ts:160`, `:184`, `:204`; nothing is skipped in the full check)

**Run:** `cd backend && uv run pytest tests/test_up_next_fill.py`; `cd frontend && npx playwright test e2e/up-next-fill.spec.ts` (`--headed` or `--debug` to watch).

No `data-testid`: this repo selects by role and name. No external service to mock.

## Suite

- `npm run check`, the whole of it, with the new leaves skipped: passes.
- `check:py`: 2,845 passed, 55 skipped; format, lint and the coverage gate pass.
- `check:api`: passes, 539 node tests.
- `check:e2e`: 1,167 passed, 6 skipped.
- `check:smoke`: passes.
