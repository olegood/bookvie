---
title: Adversarial review of the Epic 19 spine amendments
reviewed: ARCHITECTURE-SPINE.md (uncommitted diff, 2026-12-18): AD-23, and the amendments to AD-3, AD-6, AD-7, AD-9, AD-13, AD-15, AD-18, AD-19, AD-21, AD-22, seed, capability map
plan: _bmad-output/planning-artifacts/reading-sequences-plan-2026-12-18.md
date: 2026-12-18
method: pairs of units one level down that each obey every AD as written and still build incompatibly; claims checked by reading the code at f7ac605, nothing was run
---

# Adversarial review: Epic 19 (Reading sequences)

## Verdict

**The server side holds; close five medium holes before the stories are cut.** The stored shape, the six intents, the one writer of Up next, the fill and the two migrations survived every pair tried. The holes are in who ships what (F1) and on Home, where two views and a finish visit meet (F2 to F5). No finding is high.

| # | Severity | Pair | One line |
|---|---|---|---|
| F1 | medium | story 19.1 vs 19.3 and 19.4 | nothing says which story ships the view's fields, the restore preview's sequences and the changed tool descriptions |
| F2 | medium | story 19.2 built from AD-7 vs its tests written from EXPERIENCE.md | after a standalone Main book is finished, AD-7 hides Home's pane; EXPERIENCE.md's table shows the Up next Book's |
| F3 | medium | Home's finish visit and held segment (19.2) vs `sendIntent` and `HomePage` | both start too late, so the segment jumps to full and back, and the pane can switch sequence or vanish under the dialog |
| F4 | medium | "Two views, one moment" (19.2) vs `useFinishMoment` | while the moment waits, the spine is already drawn solid; it then empties and fills |
| F5 | medium | home view vs sequences view, on Home's pane | two snapshots: the id can be missing from the other view, and "Book 3 of 5" has two sources |
| L1 to L12 | low | see below | |

## Findings

### F1 (medium): no story owns the parts that cross stories

**Units.** Story 19.1, against 19.3 and 19.4.

**How each obeys the ADs.** AD-13 and AD-19 tie only the versions, the flag and the fill to a story. AD-21, AD-22 and AD-23 say "Epic 19".

**How they diverge.**

- **The restore preview.** `sequencesAddedSince`, `confirmation_text` and the `bookvie-restore` skill aren't in the plan's section 5 at all. They sit in `agent/`, so 19.4 ("with an agent") looks like the owner. Then from 19.1 to 19.4 an agent's restore drops sequences without naming them, which AD-22 says never happens. The memlog assigns this to 19.1, but only as an assumption for the epics step.
- **The sequences view.** AD-23 gives one complete view. The plan puts "the sequence's progress, pages left and each Book's pages read" in 19.2 and the next Book (D8) in 19.3. But 19.1 shows the numbers line and EXPERIENCE.md's card line, which need `booksFinished`, `pagesRead`, `percent` and `nextBookId`. A 19.1 that follows the plan has to add them up in the client, which AD-6 forbids.
- **The descriptions.** `backend/tests/agent_client.py` ties each description to the story that holds its line in `epics.md`. If `finish_reading`'s new text lands in 19.4, then 19.3 ships a fill that the tool's description doesn't mention. `get_book` gains `sequence` in one story and `upNextAfterFinish` in another.

**Tightening.** In AD-23: "**Which story ships what:** 19.1 ships `domain/sequences` and the sequences view with every field, `sequence` on `ShelfBook` and the `book` view, and everything a restore says about sequences (`sequencesAddedSince`, `confirmation_text`, the `bookvie-restore` skill, Backup's dialog). 19.2 adds `currentSequenceId`. 19.3 adds `upNextAfterFinish` and `upNextChosenByHand`. A tool description changes in the story that changes what the tool does or returns."

### F2 (medium): Home's pane after a standalone Main book is finished

**Units.** Story 19.2 built from AD-7, and its acceptance tests written from EXPERIENCE.md.

**How each obeys its source.** AD-7: the pane "shows that Book's `sequence` instead of `currentSequenceId` until Home unmounts…". For a Book in no sequence that is null, so the pane is hidden for the whole visit. EXPERIENCE.md's table keeps the finished Book's sequence only after "a Main book **in a sequence**" was finished. Otherwise its third row applies: no Main book, so the Up next Book's sequence, "Up next: Book 4 of 5".

**How they diverge.** The plan's section 3 has the case: he interrupts Rust 2 for a standalone work Book, then finishes the work Book, and Up next stays Rust 2. The table shows Learn Rust's bar at once. AD-7 hides it until he leaves Home and comes back.

**Tightening.** In AD-7, The finish visit on Home: "Only a finished Book that is in a sequence overrides `currentSequenceId`; after any other finish the pane follows `currentSequenceId`."

### F3 (medium): the finish visit and the held segment start too late

**Units.** Story 19.2's pane and segment, and the existing `sendIntent`, `PageField` and `HomePage`.

**How each obeys the ADs.** AD-7 holds the segment "while the Finish dialog is open" and starts the visit "with the finish moment". The existing code refetches every active view before an intent resolves (`api/intents.ts` `sendIntent`), also as AD-7 says.

**How they diverge.**

- **At the last-page save.** The refetched sequences view renders before `onReachedLastPage` is called, and the dialog then waits for a fresh `book` view. So the segment is drawn full, drops back to p.160 when the dialog appears, and fills again on **Done**. EXPERIENCE.md says it "keeps showing the page saved before it".
- **At Done.** The refetched home view has no Main book before `navigate('/')` carries the hand-off, and the moment is taken only from that new history entry. In between, the pane follows `currentSequenceId`. With a Book of another sequence in Up next it shows that sequence. After the last Book, with nothing in Up next, it unmounts. Then it comes back for the fill.

A test that looks only while the dialog is open, or after the fill, passes.

**Tightening.** In AD-7: "The hold starts when the page save is sent, not when the dialog opens. From then until the finish moment takes over, the pane stays on that Book's sequence and its segment keeps the earlier page, whatever the refetched views say. The hold ends with the fill, on Cancel, or as soon as it is known that no Finish dialog will open (the save failed or wasn't the last page, or the dialog was dropped or couldn't load)."

### F4 (medium): what Home shows while the moment waits

**Units.** "Two views, one moment" (19.2), and `lib/useFinishMoment` with `HomePage`'s hand-off.

**How each obeys the ADs.** AD-7 makes the moment wait until both views are settled. `useFinishMoment` says "The fill must show `from` on the first render, so a new moment sets its phase during render".

**How they diverge.** On a finish from Book detail, Home mounts and fetches both views. When the home view lands first, the Book is finished and no moment has been passed on yet, so `Bookcase` draws its spine solid. When the sequences view lands, the moment starts: the spine drops to its old fill and rises again. The hand-off's effect also moves focus, clears the router state and announces in one step, so gating that effect delays focus too, and nothing says whether it should.

**Tightening.** In AD-7, Two views, one moment: "While it waits, the spine and the segment are drawn at the fill they start from, never finished. Only the fill, the ring and the announcement wait; focus moves as soon as the home view is in. Once started, a later refetch of either view doesn't stop or hide the moment."

### F5 (medium): Home's pane reads two snapshots

**Units.** The home view and the sequences view, both read by Home's pane (19.2).

**How each obeys the ADs.** AD-23: the home view carries `currentSequenceId`, and each `ShelfBook` carries `sequence.place` and `sequence.books`. The sequences view carries the rows. They are two requests, and either can land first or fail alone.

**How they diverge.**

- An agent creates a sequence around the Main book. On window focus the home view lands first and names an id that the cached sequences view lacks. A lookup that assumes the id is there throws, and takes all of Home with it. The reverse happens when a sequence is removed elsewhere.
- "Book 3 of 5" can come from `ShelfBook.sequence` or from the row's position. Taken from the home view, it can stand next to a bar with six segments.
- If only the sequences view fails, nothing says whether Home shows an error, waits or leaves the pane out.

**Tightening.** In AD-23, What other views carry: "Home's pane takes only the sequence's id from the home view, and everything it shows, the place included, from the sequences view. While that view is loading, has failed with no data, or lacks the id, the pane isn't rendered and the rest of Home is unaffected."

## Low

Each is confined to one story whose tests should catch it, or is a wording fix.

- **L1. A lock with no way out** (AD-7, One save at a time). "Until the refetched list renders" never ends when the refetch fails, or when the list comes back equal, as after a couldn't-save. *Rule:* "…until the save has answered and its refetch has settled, whatever either brought. If the save succeeded and the refetch failed, moves stay off until a later fetch succeeds", because a move built on the old list would undo the saved one.
- **L2. Add isn't covered by the lock.** **Add** pressed while a move is out can commit first, and the move is then refused as "changed somewhere else". *Rule:* add **Add** and **Move here** to the ignored presses.
- **L3. Not found after the page's own change.** After **Remove sequence** on the open sequence, the refetch lacks the id before the app goes to Sequences, so the not-found page flashes; `BookDetailPage` guards its delete with `deleting`. A failed refetch also counts as settled, so a just-created sequence could read as not found. *Rule:* "never while this page's own remove is out, nor from a fetch that failed".
- **L4. `fill_after_finish` reads the library before the finish.** It gives null for a Book that isn't Main, and `finish-reading` clears `mainBookId`. *Rule:* "called on the library as it was before the finish, then applied".
- **L5. Keeping a parked Book.** `useDetailSetUpNext` announces and moves focus only when `role` changes, and here it stays `upNext`. *Rule:* "this press settles on `upNextChosenByHand`". AD-21 also leaves `set_up_next`'s description alone, so an agent isn't told that the call matters for a Book that is already Up next; add it to the changed descriptions.
- **L6. `create-sequence`'s 422s.** The check order doesn't place the repeated id, and AD-9 wants every failing field in one answer. *Rule:* "a repeated id and a blank name are reported together, after `book_not_found`". The message for `bookIds` has no copy yet.
- **L7. "Choose a sequence."** It is a client-only message for a rule the server doesn't have, so AD-3's pre-check list and AD-9's copy rule both forbid it. *Rule:* name it in AD-3 as an exception, along with "Name is required." if the dialogs check that before sending.
- **L8. AD-23's Prevents overclaims.** It lists "a reorder losing another tab's or an agent's change", but an order-only change is last-write-wins. *Rule:* "a reorder losing a Book another tab or an agent added or removed".
- **L9. `books` has two shapes.** It is a count in `sequence` and a list in the sequences view; an agent reads both. *Rule:* call the count `bookCount`.
- **L10. Add to sequence's two sources.** The dialog waits for a fresh sequences view, but which sequence to leave out could come from the page's older `book` view. *Rule:* "the Book's current sequence is read from that same view, and after `sequence_not_found` the options follow the refetch".
- **L11. A last-page start.** A Side read started at its last page opens the Finish dialog too, and no rule gives its segment an earlier page. *Rule:* "a last-page start holds nothing".
- **L12. The visit can come back.** "Until the home view has a Main book" reads as a condition. If another tab starts and then pauses a Book, a pane derived from it returns to the finished Book. *Rule:* "once ended, the visit doesn't resume".

## Checked and found sound

- **Versions 5 and 6.** AD-18 says which field comes with which version, so 19.1 can't ship the flag early. A version 5 backup taken between the stories restores through the same step, with its Up next counted as chosen.
- **The fill.** Every row of the plan's section 3 follows from AD-19, including a parked Book of the same sequence, a re-read of a finished Book, and a next Book that is a Side read. The fill can't make a Book both Main and Up next.
- **Moves.** A stale **Add** moves the Book and names its sequence from `movedFrom`. A stale **Remove** can't take a Book out of the sequence it has moved to. `add-to-sequence` for a Book already there is a no-op.
- **Deletes.** A reorder that names a deleted Book is `sequence_changed`, and `delete-book` keeps the invariants.
- **The Finish dialog's line.** It comes from the function that fills. A change between opening and **Done** is the accepted gap in Deferred.
- **Stamps.** `commit` already stamps nothing for `touch=None`, so planning can't reorder the slice.
- **Finish landing on another Main book.** `HomePage` drops the hand-off, and the pane then follows the Main book.
