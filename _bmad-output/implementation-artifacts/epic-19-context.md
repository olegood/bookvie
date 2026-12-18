# Epic 19 Context: Read Books in a row

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Oleg lines up Books to read one after another, mostly to learn a skill, and sees how far through the whole line they are, by Books and by pages. A sequence is a name and an ordered list of Books, and a Book is in at most one. It only groups Books: it never changes a Reading, the Main book or Up next. One thing follows from it: finishing the Main book can put the sequence's next Book in Up next (19.3). Stories land in order, and bookvie is complete and releasable after each.

## Stories

- Story 19.1: Put Books in a sequence
- Story 19.2: See the sequence's progress
- Story 19.3: Up next follows the sequence
- Story 19.4: Build a sequence with an agent

## Requirements & Constraints

- **What ships when:**
  - 19.1: storage, the six intents, the `sequences` view with **every** field, `sequence` on `ShelfBook` and the `book` view, both pages, Book detail's dialog, and all restore wording. Progress shows in numbers only.
  - 19.2: the bar, Home's pane, `currentSequenceId`, the finish fill and the pace calculator.
  - 19.3: the chosen-by-hand flag, the Up next fill, `upNextAfterFinish` and `upNextChosenByHand`.
  - 19.4: the six tools.
- **P0 risks:**
  - Sequence changes leave every Book, Reading and pointer as they were.
  - Sequences survive export and restore. A backup from before Epic 19 restores with none, and its Up next counts as chosen by hand.
  - A move between sequences is one commit. Startup and restore both refuse a file with a Book in two sequences or a missing Book in one.
  - Starting a re-read never lowers progress or raises pages left.
  - Every fill case and every writer of the flag is tested.
- **No touch:** planning a sequence and the Up next fill never reorder Home's slice. A finish stamps only the finished Book.
- **Existing tests:** only the leaves the Epic 19 gate in `epics.md` names for each story may change.
- **Confounded results:** 19.1's and 19.2's tests that finish a sequence's Main book must not assert an empty Up next, nor "Not started" for the Book after it. 19.2's tests of the finish visit seed an Up next Book from another sequence, set by hand, or finish the sequence's last Book.
- **Out of scope:** deadlines and timed sequences; a Purpose, notes or dates on a sequence; a history of removed ones; a Catalog filter or Stats for sequences; a tool that removes a sequence; a drag library, or drag anywhere else; Safari/Firefox-only behavior. No Mac checks.

## Technical Decisions

- **Storage:** root `sequences: [{id, name, bookIds}]` in creation order, which is the display order. No Book field is added, and nothing computed is stored. Schema 4 to 5 adds `sequences: []` (19.1); 5 to 6 adds `upNextChosenByHand`, true exactly when there is an Up next Book (19.3). Both fields are required with no default. Invariants: unique ids; names trimmed, non-blank and unique under `casefold()`; every Book id exists and appears once across all sequences; the flag is false when Up next is empty.
- **Intents** (`intents/sequences`): `create-sequence {name, bookIds}`, `rename-sequence {sequenceId, name}`, `add-to-sequence` and `remove-from-sequence {sequenceId, bookId}`, `reorder-sequence {sequenceId, bookIds}`, `remove-sequence {sequenceId}`. Only these, `delete-book` (which drops the Book; an emptied sequence stays) and restore change `sequences`. All six pass `commit` no touch.
  - **Answers:** create returns `ids.sequenceId`. Create and add return `movedFrom: [{bookId, sequenceId, name}]`, left out when nothing moved. "Moved from *X*." is worded only from that answer.
  - **Checks, in order, inside the commit:** 409 `sequence_not_found`, 409 `book_not_found`, no-ops, then fields: 422 on an empty `name` and on a repeated id in create's `bookIds` (reported together), then 409 `sequence_name_taken` with `fields` on `name`.
  - **Reorder:** 409 `sequence_changed` unless `bookIds` is exactly the Books there now, each once; a deleted or repeated id gets the same code. The same Books in another order is last-write-wins.
  - **No-ops (200, no commit):** adding a Book already there, removing one that isn't, the current order or name, removing a sequence already gone. Changing only the case of its own name is saved.
- **Counting** lives only in `domain/sequences`. A Book with any finished Reading is finished and counts all its pages, even while re-read; otherwise its current Reading's page, or 0. A Book on its last page but not finished counts all pages but isn't finished. Percent is floored, and null with no Books. Pages left = pages minus pages read; don't use `pages_left`, which counts a re-read. The next Book is the first unfinished one from the top.
- **View:** `GET /api/views/sequences` is the one source of progress and rows for every surface and for `list_sequences`. Other views carry only `sequence {id, name, place, bookCount}` or null. Change Python first, then run `api:gen`. The client (`lib/sequences`) does widths, wording and title search, and never sums pages, counts finished Books or picks the next Book.
- **Saves on the open sequence:** nothing is optimistic, and a drop never reorders the list early. From a press until the save has answered and the refetch has settled, ignore moves, drops, **Remove**, **Add** and **Move here**; if the refetch failed, until a later fetch succeeds. A drop builds its order from the list as shown at the drop, and sends nothing if the Book has left it.
- **Not found:** only when a `sequences` fetch that succeeded after mount lacks the id, never while the page's own removal is out. Host dialogs outside the replaced content. The Add to sequence dialog waits for a `sequences` view fetched after it mounted.
- **Restore (19.1):** `RestorePreview.sequencesAddedSince` names sequences whose ids the backup lacks, in stored order. The restore gate, the `bookvie-restore` skill, the Backup dialog and `docs/dropbox-backup.md` carry the same wording.
- **Home (19.2):** `currentSequenceId` is the Main book's sequence, or with no Main book the Up next Book's, else null. The pane takes everything else from the `sequences` view, and isn't rendered while that is loading, failed without data or lacks the id.
  - **Hold:** from sending a last-page save on Home until the fill, the segment keeps the earlier page while the numbers follow the view. Cancel, Esc or no Finish dialog opening ends it.
  - **Visit:** `FinishedState` carries `fromPage`. The pane stays on the finished Book's sequence until Home unmounts, the history entry changes or there is a Main book.
  - **Moment:** spine, segment and announcement wait for both views to settle; focus waits only for the home view. If the `sequences` fetch failed, the spine plays alone.
- **Up next (19.3):** only `domain/up_next` writes `upNextBookId` and its flag, always together. Only `set-up-next` makes it chosen, and using it on an unchosen Up next Book commits. A start that leaves Up next alone keeps the flag.
  - **Fill:** only finishing the Main book fills, in the same commit, as not chosen. Up next stays when its Book was chosen by hand, is in no sequence or is already the next Book, and when the finished Book has no sequence or nothing is left in it. The flag doesn't protect against a later start or pause.
  - **One rule:** `fill_after_finish(library, book_id)` serves both the finish and the `book` view's `upNextAfterFinish`. The client never works the fill out.
- **Agent tools (19.4):** `list_sequences` plus the first five intents, through the routes' parsers and handlers. `remove-sequence` is never registered. Descriptions match `epics.md` word for word. Four existing ones change with their behavior: `preview_restore` in 19.1, `get_book` in 19.1 and 19.3, `finish_reading` and `set_up_next` in 19.3.

## UX & Interaction Patterns

- **Where:** nav is Home · Catalog · Sequences · Stats · Card notes · Backup. `/sequences` lists cards; `/sequences/<id>` is the open sequence. Neither has Back to top. The word is "sequence", never "pile" or "list".
- **Numbers line:** "2 of 5 Books · 840 of 1,900 pages · 44%".
- **Reordering:** **Move up** and **Move down** keep focus on the pressed button, and use `aria-disabled` at the ends. Drag is mouse-only, built on browser features in one file (the one exception in `copy.test.mjs`), and sends the same intent. The handle is `aria-hidden` and no Tab stop.
- **Adding and removing:** a Book goes to the end. One from another sequence says so and offers **Move here**. Taking a Book out needs no confirm; removing a sequence does, and says its Books and readings stay.
- **Changed elsewhere:** a stale order is refused in `alert` and the current list shown; something already so counts as done. Failed saves show the couldn't-save line by the control and keep typed text.
- **Bar:** one read-only progressbar, valued in pages, with no Tab stop, hover or popover. Segments are as wide as their pages, with a minimum that gives way so the bar never overflows, in exact spine colors. Finished and full-but-unfinished differ by outline.
- **Finish:** the segment fills with the spine over the same 600 ms, instantly under reduced motion, and never replays. From 19.3 the Finish dialog names a Book only when the fill pushes it out. Book detail offers **Set as Up next** on an unchosen Up next Book of a sequence; the Spine popover doesn't.
- **Look:** existing tokens and literals only, so `tokens.css` doesn't change. Sequence names shown as names are serif. Being in a sequence changes no spine, tile, marker or accessible name. Where the mock differs from the UX docs, the docs win.

## Cross-Story Dependencies

- 19.1 is the base. Its `sequences` view already carries what 19.2's bar, pane and calculator and 19.4's `list_sequences` need.
- 19.3's fill feeds two results that 19.1 and 19.2 test: what is in Up next after a finish, and which sequence Home shows. Its ATDD re-reads those tests first.
- 19.3 replaces 19.1's `get_book` description; 19.4 adds no input to earlier results.
- Builds on Epic 18's touch stamps and slice order, Epic 13's restore gates and the shared `PaceCalculator`.
- All "spine drift" entries were resolved before 19.1 (2026-12-18).
