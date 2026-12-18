---
title: Reading sequences — plan
status: agreed
created: 2026-12-18
source: party-mode session (Mary, John, Sally, Winston, Amelia, Murat) with Oleg
idea: Oleg, 2026-12-18 → "group books in a reading pile and see the progress of the pile"
mockups: https://claude.ai/artifact/9xJiZwV9wHY88k4aqjYQpo (Sally, approved by Oleg 2026-12-18)
---

# Reading sequences — plan

Let Oleg line up Books to read in a row, mostly to learn a skill thoroughly, and see how far he is through the whole line by pages and by Books. There is still only one Main book; it either belongs to a sequence or is a standalone read. A sequence is a temporary container: it groups Books and never changes their Readings. He can have several and hop between them, and each stays until he removes it.

## 1. What already exists

- **The PRD already has Sequences, with other rules** (Amelia). §6.2 Later lists "Topic, Marathon, and Weekend sprint", and the addendum says a Book can belong to many Sequences. This plan takes the Topic idea, changes "many" to "at most one", and leaves Marathon, Weekend sprint and deadlines in Later.
- **FR-28 says "No planning tools: reading lists, time-boxed plans and reading orders are questions the agent answers".** Agent tools that write sequences (D13) reverse part of that, so the PRD needs an amendment.
- **"Pile" is taken:** Card notes have "Go through as a pile". The feature's word is **sequence**.
- **Up next is a bare pointer** (`upNextBookId`). Nothing records whether Oleg chose the Book or a pause put it there. Pausing sets it (`intents/pause.py:65`), and so does starting another Book while there is a Main book (`intents/start_reading.py:113`).
- **Finishing the Main book clears `mainBookId`** and fills nothing. Home then suggests the Up next Book.
- **`pages_left` (`domain/progress.py`) counts a finished Book's re-read as pages still to read.** Used as is, it would move a sequence's progress backwards (Murat).
- **`PaceCalculator` takes `pagesLeft` and `measuredPace`**, so a sequence is a third scope for the same component, next to a Book and the library.
- **The frontend has no drag and drop**, so reordering by drag is new work.
- **The document is at `schemaVersion` 4** with one migration chain (AD-13). The spine reserves no structure for Sequences.

## 2. Decisions

| # | Decision | Why |
|---|---|---|
| D1 | **A sequence is a name and an ordered list of Books.** Name only: no Purpose line, dates or status. | Oleg's call (John and Winston over Mary and Sally's optional purpose line). |
| D2 | **A Book belongs to at most one sequence.** Adding a Book that is in another sequence moves it and says so ("Moved from Leadership."). | Oleg: "one book might belong to just one sequence". Sally: a refusal only sends him off on an errand. |
| D3 | **Any Book can be added:** unread, paused, Main, Up next, side read or finished. Adding, removing and reordering never change a Reading, the Main book or Up next. | Oleg. Winston: the sequence holds only Book ids, so it can't damage a Reading. |
| D4 | **Sequences are stored in the library** (`library.json`), so export, backup and restore include them. | Winston: clearing the browser must not lose a six-month study plan. Temporary isn't the same as disposable. |
| D5 | **Progress is computed, never stored.** A finished Book (any finished Reading) counts all its pages, even during a re-read. Any other Book counts its current Reading's page, or 0 without one. Shown as Books finished of total, pages of total, and the percentage (`floor`, AD-6). | Oleg: "if a book was finished as part of the sequence - it is finished". |
| D6 | **One segmented bar.** Each Book is a segment, in sequence order, as wide as its pages, with a minimum width. Read pages are filled in the Book's spine color; the rest is outlined. The line above it gives the exact numbers: "2 of 5 books · 840 of 1,900 pages · 44%". | Sally: one picture answers both questions. Murat: without a minimum width, a 60-page booklet disappears next to a 1,200-page Book. |
| D7 | **Several sequences can exist at once**, and Oleg hops between them by starting a Book from another one. The Start dialog works as it does today. | Oleg's call. |
| D8 | **The next Book** is the first unfinished Book from the top of the sequence. The Sequences page offers it with Start reading or Resume. | Amelia: if Book 4 is read early, Book 2 is still next. |
| D9 | **Finishing the Main book puts its sequence's next Book in Up next** when Up next is empty, or holds a sequence's Book that Oleg didn't choose by hand. A Book he chose by hand and a standalone Book (D21) keep the slot. Nothing starts by itself. Finishing any other Book fills nothing, and so does finishing a Book with no sequence or with nothing left in it. | Oleg's calls: fill Up next (John, over Sally's second suggestion on Home), and a hop is a move, not a detour. |
| D10 | **bookvie records whether Up next was chosen by hand.** Set as Up next, in the app or by an agent, means yes. A pause, an interruption or a sequence fill means no. On upgrade, an existing Up next counts as chosen by hand. Using Set as Up next on a Book already there but not chosen by hand makes it chosen. | Winston: D9 can't work without it. The upgrade rule loses nothing he picked. |
| D11 | **A Book replaced by the fill** goes where a displaced Up next Book goes today: Waiting for you with a paused Reading, otherwise on the side or back to the catalog. It stays in its own sequence. | FR-7, unchanged. |
| D12 | **A Sequences page in the top nav, and the current bar on Home** under the Main book. Home shows the Main book's sequence; without a Main book, the Up next Book's. Right after a Main finish, Home keeps the finished Book's sequence for that visit, so the bar is seen filling, the last Book's included. A standalone Book shows no bar. | Oleg's call (Sally). Murat: otherwise the bar disappears at the moment it grows. |
| D13 | **Agents can** list, create and rename sequences, and add, remove and reorder Books. They **can't remove a whole sequence**. | Oleg's call (Amelia's idea). Sally: it stays until *he* removes it, the same line as deleting a Book. |
| D14 | **A finished sequence stays** until Oleg removes it. Removing one asks first and says that its Books and Readings stay. No history is kept. | Oleg's call. |
| D15 | **Pace calculator per sequence** on the Sequences page: pages left = total pages − pages read, as D5 counts them. | Oleg's call (Murat). |
| D16 | **Reordering works by drag and from the keyboard**, with Move up and Move down. | Amelia: drag alone shuts out the keyboard. |
| D21 | **A standalone Book keeps Up next**, even when a start or a pause put it there. The fill replaces only Books that belong to a sequence. | Oleg's call: hopping between sequences is a move, but a novel interrupted for a sequence is still the Book to go back to. |
| D22 | **The Sequences link sits right after Catalog** in the top nav: Home · Catalog · Sequences · Stats · Card notes · Backup. | Oleg's call, from the mockups (Sally). |
| D23 | **In "Add a Book", a Book that is in another sequence says so** ("In Leadership") and its button reads "Move here" instead of "Add". | Oleg's call, from the mockups (Sally): he knows about the move before he clicks (D2). |
| D24 | **Remove sequence is a visible button** on a finished sequence's card and on the open sequence's page. Each card's "⋯" menu holds Rename and Remove sequence. | Oleg's call, from the mockups (Sally). The menu's contents are Amelia's reading; the mockup doesn't show them. |

### Defaults filled in while writing

These weren't discussed in the session. Oleg can veto any of them.

| # | Default | Why |
|---|---|---|
| D17 | A name is required and trimmed, and unique ignoring case. | "Moved from Leadership." must name one sequence. |
| D18 | A sequence can be empty. Deleting a Book from the library drops it from its sequence. | He may name the plan first. No sequence may point at a missing Book. |
| D19 | Adding, removing, reordering and the Up next fill don't count as a touch for Home's bookcase slice. | Planning ten Books would otherwise push the Books in use off the slice (Epic 18). |
| D20 | The Sequences page lists sequences in the order they were created. | The simplest stable order. |

Out of scope:
- Marathon, Weekend sprint and deadline pages/day (they stay in PRD §6.2).
- A Purpose, notes, dates or a recap on a sequence.
- A Book in several sequences, and any history of removed sequences.
- A Sequence filter in the Catalog, and sequences in Stats.

### Mockups

Oleg approved [Sally's canvas](https://claude.ai/artifact/9xJiZwV9wHY88k4aqjYQpo) as drawn. Its five artboards are the Sequences page, one sequence open, Home while reading, Home right after a finish, and the bar up close in light and dark. Titles, authors and page counts are sample data. It also settles these details for step 1:

- The open sequence's bar has each Book's number under its segment, matching the list below it. The list has a drag handle, Move up, Move down and Remove on each row.
- Home's bar pane says "Book 3 of 5" while reading, and "*Title* finished" right after a finish.
- A card names the Book being read ("Reading now"), else the next one ("Next") with Resume or Start reading.

## 3. How Up next behaves

| Situation | Up next after the finish |
|---|---|
| Main is Rust 2, Up next is empty, he finishes Rust 2 | Rust 3 |
| He hops from Rust 2 to Leadership 1 (Rust 2 goes to Up next), then finishes Leadership 1 | Leadership 2; Rust 2 moves to Waiting for you |
| As above, but he then sets *X* as Up next by hand before finishing | *X* |
| He interrupts Rust 2 for a standalone work Book, then finishes the work Book | Rust 2 |
| He interrupts a standalone novel for Rust 1, then finishes Rust 1 | The novel; Rust 2 is offered on the Sequences page |
| He finishes the last unfinished Book of a sequence | Unchanged |

Choosing a Book by hand doesn't protect it from a *later* hop: the interrupted Main book still takes over Up next, and the Start dialog names the displaced Book, as today (FR-5).

## 4. Changes, in order

Each step is its own skill run, in a fresh context.

| Step | Artifact | Change | Skill |
|---|---|---|---|
| 0 | Spine | Before Epic 19's first story: confirm `deferred-work.md` has no unresolved "spine drift" entries. | — |
| 1 | EXPERIENCE.md | Sequences page (list, one sequence, empty states), the bar and its accessible text, the bar on Home (D12), adding from Book detail and by title search, moving (D2), reordering (D16), the Remove dialog (D14), the Finish outcome (D9), the nav link (D22). Follow the approved mockups. | `bmad-ux` (update) |
| 2 | DESIGN.md | The segmented bar: height, gaps, minimum width, outline and fill, in both themes. | `bmad-ux` (update) |
| 3 | PRD | New **FR-32: Reading sequences**. Amend FR-7 and FR-14 (the fill), FR-15 (sequence scope), FR-28 (agents can and can't, "No planning tools"), the Up next glossary entry, §6.2 and the addendum's Sequences rules. | `bmad-prd` (update) |
| 4 | Architecture spine | AD-18: `sequences`, the Up next flag and their invariants. AD-13: the migrations. AD-3: the new intents. AD-6: progress, next Book and pages left are the server's. AD-21: the tools, and deliberately none that removes a sequence. Capability map row for FR-32. | `bmad-architecture` (update) |
| 5 | Epics (`epics.md`) | New **Epic 19: Read Books in a row**, covering FR-32, with the stories below. | `bmad-create-epics-and-stories` |
| 6 | Sprint status | Add Epic 19 and its stories. | `bmad-sprint-planning` |
| 7 | Stories | Each: ATDD → `bmad-build-auto` → `bmad-code-review` (new session) → `bmad-testarch-automate`. Then the Epic 19 retro. | per story |

Issue #9 (Edit a Reading) comes after this epic (Oleg, 2026-12-18).

## 5. Story cut (Epic 19)

**19.1 Put Books in a sequence.** D1–D4, D7, D14, D16–D20, D22–D24:

- Domain and store: `sequences: [{id, name, bookIds}]` on the Library, and a migration that adds an empty list. Invariants: unique sequence ids and names, every Book id exists, no Book twice across all sequences.
- Intents, one per user action: `create-sequence`, `rename-sequence`, `add-to-sequence`, `remove-from-sequence`, `reorder-sequence`, `remove-sequence`. `reorder-sequence` sends the whole order and is refused when its Books aren't the sequence's Books now (another tab or an agent changed it). `delete-book` also drops the Book from its sequence.
- UI: the Sequences page, nav link, title search to add, "Add to sequence" on Book detail, reorder, rename, remove. Progress shows as the numbers line only.

**19.2 See the sequence's progress.** D5, D6, D12, D15:

- Views: the sequence's progress, pages left and each Book's pages read; Home's current sequence.
- UI: the segmented bar on the Sequences page and Home, and the pace calculator.

**19.3 Up next follows the sequence.** D8–D11, D21:

- Domain and store: the "chosen by hand" flag, with a second migration. It is false whenever Up next is empty.
- Intents: `finish-reading` fills Up next; `set-up-next`, `pause`, `start-reading` and `delete-book` keep the flag right.

**19.4 Build a sequence with an agent.** D13:

- Tools over the same intents: `list_sequences`, `create_sequence`, `rename_sequence`, `add_to_sequence`, `remove_from_sequence`, `reorder_sequence`. `get_book` names the Book's sequence.

Four stories is Oleg's call (John's split over Amelia's two). 19.1 is the biggest, and the first three build on each other in this order.

## 6. Tests

Murat's risks, for the ATDD:

- **Readings are untouched** (P0): adding, removing, reordering, moving and removing a sequence leave every Book, Reading, Main book and Up next as they were.
- **Backups** (P0): a backup from before Epic 19 restores with no sequences and its Up next counted as chosen by hand. Sequences survive an export and restore.
- **One sequence per Book** (P0): adding a Book from another sequence moves it in one commit. A library with a Book in two sequences, or a missing Book in one, is refused at startup and on restore.
- **The fill** (P0): every row of section 3, plus a paused, a never-started and a side-read Book being displaced, and a parked standalone Book that stays.
- **The flag** (P0): each writer of Up next sets it as D10 says. Set as Up next on a parked Book changes the flag, though that Book is already Up next (today that is a no-op).
- **Never backwards** (P0): starting a re-read of a finished Book leaves the sequence's progress and pages left unchanged.
- **Progress edges** (P1): an empty sequence, all Books finished, a Book on its last page but not finished (its pages are full, it isn't a finished Book), and a Book whose Pages were edited.
- **Stale reorder** (P1): reordering after another tab added a Book is refused and loses nothing.
- **Home's bar** (P1): Main book, no Main book, standalone Main book, and the visit right after finishing the last Book.
- **Bar** (P1): a very short Book next to a very long one stays visible; the bar has one accessible name and value text with Books, pages and percentage.
- **Keyboard** (P1): reordering without a mouse keeps focus on the moved Book and announces its new place.
- **Agents** (P1): each write tool refuses with the app's reasons. The tool list has none that removes a sequence.
- **Slice** (P1): planning a sequence doesn't reorder Home's bookcase slice.
