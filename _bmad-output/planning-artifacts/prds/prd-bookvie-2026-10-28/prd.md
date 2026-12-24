---
title: bookvie PRD
status: final
created: 2026-10-28
updated: 2026-12-24
inputs:
  - _bmad-output/brainstorming/brainstorm-personal-library-tracker-2026-10-27/brainstorm-intent.md
  - _bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/prd-deltas.md
  - _bmad-output/planning-artifacts/mcp-server-plan-2026-11-19.md
  - _bmad-output/planning-artifacts/dropbox-backup-plan-2026-11-21.md
  - _bmad-output/planning-artifacts/card-note-boxes-plan-2026-11-23.md
  - _bmad-output/planning-artifacts/favourite-books-plan-2026-11-25.md
  - _bmad-output/planning-artifacts/stats-finished-books-plan-2026-11-27.md
  - _bmad-output/planning-artifacts/home-recent-use-plan-2026-11-29.md
  - _bmad-output/planning-artifacts/reading-sequences-plan-2026-12-18.md
  - _bmad-output/planning-artifacts/finished-books-fade-plan-2026-12-21.md
  - _bmad-output/planning-artifacts/phone-layout-plan-2026-12-24.md
assumptions: all confirmed by the user on 2026-10-28
---

# PRD: bookvie

## 0. Document Purpose

This PRD is for the builder, who is also the only user, and for the downstream UX, architecture, and epics work. §3 defines the terms the rest of the PRD uses. FR IDs are stable: FR-12 and FR-13 (Day types and the Reading calendar) were retired on 2026-10-28, FR-2 (Agent-friendly form) was retired on 2026-11-19 when agents moved to the MCP tools (FR-28), and new requirements get new numbers. The addendum (`addendum.md`) holds the rules for Later features, the design rationale, and the competitive research.

## 1. Vision

bookvie is a personal, local-first web app that organizes the user's home library and holds the authoritative record of the user's reading. It replaces a paper reading diary. The paper diary can stay on the nightstand as a quick place to jot things down, but the app is the single source of truth for reading progress. The user catches up on the next visit by entering the page reached.

bookvie breaks the urgency chain. An urgent work book interrupts the current one, the context is lost, re-reading feels like no progress, and the paused book is never resumed. bookvie allows exactly one tracked **Main book**, makes every switch a deliberate, visible trade-off, and keeps every paused book in view until the user picks it up again.

Three pillars guide every decision:
- **Visible progress:** Every real reading effort moves something you can see.
- **Conscious reading:** You set a Purpose when you start a book and answer "fulfilled?" when you finish.
- **Simplicity:** Less state means less stress, and removing a state also removes a failure signal. Simplicity beats completeness of history.

Re-reading is welcome and never counts as lost progress.

The Must features (§6.1) deliver Visible progress, Simplicity, and the Purpose. The rest of Conscious reading (the "fulfilled?" prompt at the finish) arrives with the Should features, by design.

## 2. Target User

### 2.1 Jobs To Be Done
- Show me how far I am through the book I'm reading, and through my whole unread library.
- When something urgent interrupts, let me park the current book without losing my place, and keep reminding me of it.
- Don't lose my Readings and Card notes to a dead disk, even when I forget to export.
- Let me tell an agent where I am in a book, and ask it about my library, without opening the app.
- Let me line up books to read in a row, mostly to learn a skill thoroughly, and show me how far I am through the whole line.
- Let me log a page, keep a note, read my notes and look up a book from my phone, away from the desk.

### 2.2 Non-Users (v1)
Anyone other than the single user.

### 2.3 Key User Journeys
- **UJ-1. The user catalogs a shelf.** The user points an AI skill at a stack of books. For each one the skill looks the book up, adds it through bookvie's agent tools with its cover's web address, and checks the result. bookvie refuses a likely duplicate until the skill confirms it, and by the end of the evening the whole shelf is in the catalog.
- **UJ-2. The user catches up after three busy days.** The user opens bookvie, enters p.212, and presses Update. The gauge jumps to 64%, and "~7 days left" appears next to it.
- **UJ-3. An urgent work book arrives.** The user picks the work book, *X*, as the new Main book. bookvie asks: "Start *X*? This pauses *Y* at p.120 (64%)." The user confirms, and *Y* goes to Up next.
- **UJ-4. The user finishes a book.** The user enters the last page. bookvie asks whether the Purpose was fulfilled and asks for a 1–5 star rating, then counts every page of the Book toward the period it finished in.
- **UJ-5. The user wonders "how long until…".** The user types 30 pages/day into the quick pace calculator in the catalog and sees the unread library finishing in about 9 months.
- **UJ-6. The user talks to an agent.** In Claude Code the user says "I'm on page 212 of DDIA". The agent finds two editions, asks which one, and records the page. Then the user asks "which of my books on distributed systems can I finish in two months?", and the agent answers from the Books' tags, Purposes, pages left and the measured pace.
- **UJ-7. The user learns a skill book by book.** The user lines up five Rust books as the Sequence *Learn Rust*, two of them already finished, and starts the third. When the user finishes it, the Sequence's bar on the main screen fills to 3 of 5 Books, and the fourth is waiting in Up next.
- **UJ-8. The user logs the night's page on the phone.** In bed, the user opens bookvie on the phone, types 271 into the page field and taps Update; the gauge moves to 44%. The user adds a two-line Card note, with the page already filled in. Then the user finds *Release It!* by its cover in the catalog and checks how many pages it has.

## 3. Glossary

- **Book**: a catalog entry for one physical or electronic copy the user owns or owned. A Book has zero or more Readings.
- **Reading**: one read-through of a Book. It has its own current page, Purpose, start and finish dates, star rating, the time of its last progress update, and, once paused, the date it was paused. A Book counts as read if any of its Readings is finished.
- **Back-filled Reading**: a finished Reading created from a **Finished on** date (FR-1, FR-14). It has no start date.
- **Main book**: the single Book whose Reading is currently tracked. There is at most one Main book.
- **Side read**: a marker on a Book showing that it's currently being read on the side. It doesn't change the Book's status and doesn't create a Reading.
- **Pause**: puts the active Reading back on the shelf, keeps its current page, and records the date it was paused. Pause also covers interruption by an urgent book.
- **Up next**: the single Book lined up to read next. The user chooses it, or bookvie puts it there: the Main book when it's paused or interrupted (FR-7), or a Sequence's next Book after a finish (FR-14). It can be unread, paused, or finished and queued for a re-read.
- **Waiting for you**: the list of paused Readings, except the Up next Book's.
- **Sequence**: a named, ordered list of Books to read in a row, mostly to learn one skill. It only groups Books: it has no Reading of its own and never changes theirs. A Book belongs to at most one Sequence (FR-32).
- **Purpose**: one sentence written when a Reading starts, answering "what do I need to be able to do with this knowledge?"
- **Catch-up**: entering, on a later visit, the current page reached.
- **Bookcase**: a row of Book spines. Unread Books are outlined; read Books show their spine color, faded (FR-33).
- **Tiles**: a grid of Book covers, a third way to see the catalog next to the bookcase and the list (FR-25).
- **Spine color**: a Book's own color. It fills the Book's spine as it's read, and a finished Book shows it faded (FR-33). It's the user's choice, else derived from the cover, else taken from a curated palette.
- **Quick pace calculator**: takes a pages/day value and shows an estimated finish date.
- **Measured pace**: total pages read in finished Readings, counted from each Reading's starting page and, after a resume at another page, from that page (pages skipped on a resume don't count), divided by the total days from their start dates to their finish dates. Both the start and the finish day count, so a same-day start and finish is 1 day. Back-filled Readings are excluded.
- **Ownership**: *owned*, or *donated* once Donation ships (see addendum).
- **Development server**: bookvie started in development mode, for building and testing bookvie. It keeps its own library and is marked "DEV" (FR-26). Anything else is the real app.
- **Agent tools**: bookvie's MCP tools, through which an AI agent in Claude Code reads and updates the library (FR-28).
- **Favourite**: a star the user puts on a Book to remember that it had an impact on them. It is the user's verdict about the Book, not a tag, and any Book can have it, read or not (FR-31).
- **Card note**: a piece of text (a quote or a note) plus the page or page range where the user found it, attached to a Book. It has one side only; it isn't a flash card.

## 4. Features

### 4.1 Catalog and entry *(Must)*
Realizes UJ-1.

#### FR-1: Book fields
The user can create, edit, and delete a Book.
- **Required:** title, pages, at least one author, edition (defaults to 1), language, publisher, and type (paperback, hardcover, or ebook; ebook is the only non-physical type).
- **Optional:** subtitle, ISBN, year (the year of the edition), cover image, spine color, tags, and **Finished on**.
- **Consequences:**
  - bookvie refuses to save while any required field is empty.
  - Pages is always a page count, ebooks included.
  - bookvie displays the edition only when it isn't 1.
  - A Book without a cover shows a "no cover" placeholder. An existing cover can be removed when editing the Book.
  - New Books default to Ownership = owned.
  - An empty spine color means automatic: derived from the cover, else taken from a curated palette.
  - An empty **Finished on** means not read. A date (not in the future) creates a back-filled Reading finished on that date. On a Book with an active or paused Reading, it adds a past Reading and leaves the current one untouched.
  - When editing a Book, **Finished on** shows its most recent finish date, and changing it changes that date. Clearing it is refused: a finished Reading can't be un-finished.
  - Tags: many per Book, in a free-text, comma-separated field with suggestions from existing tags. Tags are shown on Book detail.
  - Editing Pages below the current page of an active or paused Reading, or below the highest Card note page, is refused with a message. Finished Readings keep the page count they finished with.
  - Deleting a Book requires confirmation and removes its Readings and Card notes. A deleted Book also leaves its Sequence (FR-32).

#### FR-3: Duplicate warning
When a new Book matches an existing one, bookvie warns before saving.
- **Consequences:**
  - A matching ISBN triggers the warning. ISBNs are compared after removing hyphens and spaces and converting ISBN-10 to ISBN-13.
  - When either Book has no ISBN, a matching title plus at least one shared author triggers the warning. The title comparison ignores case and extra whitespace. Authors are compared as a set of semicolon-separated names, ignoring case and surrounding spaces.
  - The warning offers exactly two choices: **Don't add** (closes the warning and keeps the typed fields) and **Add anyway**. The form behind it is inert while the warning is open.
  - When editing a Book, the check runs only if the title, an author, or the ISBN changed.

#### FR-4: Browse the catalog
The user can list Books, search them by title, and open them. The catalog shows them as a bookcase (FR-24), a list, or tiles (FR-25).

### 4.2 Main book, Readings, and pausing *(Must, plus Should where marked)*
Nothing starts automatically; the user always chooses. Realizes UJ-3.

#### FR-5: Start a Reading with confirmation
The user can make a Book the Main book, or resume a paused Reading, through a Start confirmation. The confirmation is shown on every start or resume and holds the optional Purpose field (FR-9). If there's already a Main book, it also shows the trade-off ("Start *X*? This pauses *Y* at p.120 (64%)").
- **Consequences:**
  - Confirming pauses the previous Reading at its current page and creates or resumes a Reading for *X*.
  - Starting a finished Book creates a new Reading for the re-read.
  - When the start displaces the Up next Book, the confirmation names it: "*Z* moves to Waiting for you." if *Z* has a paused Reading, "*Z* stays on the side." if it has none and is a Side read, or "*Z* returns to the catalog." if it has none and is not a Side read.

#### FR-6: Pause
The user can pause the Main book from Book detail or from the Main book card's "⋯" menu. Its current page is kept, and bookvie has no Main book until the user chooses one.
- **Consequences:**
  - Every pause, including an interruption (FR-5), records the Reading's paused-at date.
  - When pausing would displace an Up next Book, a confirmation says so first.

#### FR-7: Up next and Waiting for you
The user can set one Book as Up next.
- **Consequences:**
  - A Main book that is interrupted (FR-5) or paused (FR-6) becomes Up next.
  - When a new Book takes over Up next, the displaced Book moves to Waiting for you if it has a paused Reading. If it has none and is a Side read, it stays on the side. Otherwise it returns to the catalog.
  - Waiting for you lists every paused Reading except the Up next Book's, oldest paused-at date first, with no cap. A paused Book that is Up next appears only in Up next, with Resume.
  - The user can resume any paused Reading at any time, from Waiting for you or from Up next. Resuming goes through the FR-5 confirmation, so there is still only one Main book.
  - **Chosen by hand:** bookvie records whether the user chose the Up next Book. Setting it as Up next, in the app or through an agent, counts as choosing. A pause, an interruption, or a finish that fills Up next (FR-14) doesn't. The choice protects the Book only from that fill: a Main book that is interrupted or paused later still takes over Up next.
  - **Keeping a Book there:** when the next fill could push the Up next Book out, the user can choose it from its page, and it then stays through that fill. That is a Book of a Sequence that wasn't chosen by hand, or a Book that a finish put there and that is in no Sequence any more.

#### FR-8: Side reads *(Should)*
The user can mark up to 3 Books as Side reads.
- **Consequences:**
  - Marking or unmarking a Side read changes nothing else about the Book: no status change, no Reading, no progress, stats, goals, or nudges.
  - Starting a Side read, by any route, asks "Which page?" in the FR-5 confirmation, and tracking starts from that page.
  - A Side read that becomes the Main book, or is finished, leaves the Side reads automatically.

#### FR-9: Purpose
When starting a Reading, the user can enter an optional one-sentence Purpose in the Start confirmation (FR-5) and edit it later.

### 4.3 Progress *(Must)*
Progress is the current page of the Main book's Reading. Audiobook listening is entered as pages of the Book the user owns. Realizes UJ-2.

#### FR-10: Quick page update
The user can set the Main book's current page from the main screen.
- **Consequences:**
  - The percentage and gauge update immediately.
  - The update takes one field and one confirm action: at most 2 interactions after opening the app. The field takes the absolute page; there's no separate "add pages" control.
  - The page must be from 0 through the Book's page count. The user can enter a lower page than before, for example to re-read lost context; the gauge simply follows the page.
  - Saving the page records the time of the Reading's last progress update.
  - Entering the last page opens the finish flow (FR-14). If the user cancels it, the Reading stays active at that page.

#### FR-11: Re-entry info and effort *(Should)*
On the next visit, bookvie shows the Main book's current page on the gauge ("p.N of M"), "Last updated N days ago", and the pages left as an effort estimate ("~7 days left") based on Measured pace.
- **Consequences:**
  - This re-entry info, like any nudge, appears only in the app, on the next visit.
  - "Last updated N days ago" is muted and never a warning.
  - Days left = pages left ÷ Measured pace, rounded up to whole days, and at least "~1 day left". It's hidden when there's no Measured pace (no finished Reading with a start date yet) or no pages left.

#### FR-24: Bookcase
Both screens show the bookcase, one spine per Book. The catalog shows all of it, in the catalog sort order (FR-20; Author by default). The main screen shows a slice that keeps the Books in use right now at hand.
- **Consequences:**
  - **The slice:** the Main book first, then the Up next Book, then every other Book by its last touch, most recent first. When there is no Main book or no Up next Book, the next Book in that order starts the run. Books touched at the same moment go by title A–Z, then in the order they're stored. The run fills shelf rows as the catalog does, and the slice shows the first 3 rows. The catalog's sort never orders it, and filters never apply to it. It looks like the catalog's bookcase and carries no label about its order.
  - **Touch:** a Book is touched when a page is logged; a Reading is started, resumed, paused or finished; a Card note is added, edited or deleted; the Book is added or edited (its details, cover, spine color, star, Purpose, Side read mark, or set as Up next); or its page is opened. A change an agent makes counts the same (FR-28), but an agent only reading a Book doesn't, and neither does a restore or an export. Planning isn't a touch either: changing a Sequence or its Books (FR-32) touches no Book, and neither does a finish filling Up next (FR-14), though the new Up next Book still takes its place right after the Main book. A change counts from the moment it was made; where only a date is known, from the start of that day.
  - **Kept outside the library:** when each Book was last edited is kept on this computer, and when it was last opened stays in this browser. Neither is part of an export (FR-22). After a restore on another computer (FR-23), the slice orders by what the library records: Readings, Card notes and when each Book was added. Another browser has no views, so the other touches alone order the slice.
  - **Moves when Home refreshes:** a touch moves its Book the next time Home shows the library again, after a save in the app or when the user comes back to the window after an agent's change. A Book pushed past the 3rd row leaves the slice.
  - Unread Books are outlined; read Books show their spine color (FR-1), stored exactly as chosen and shown faded, so the unread stand out (FR-33).
  - Up next and Waiting for you Books carry their own markers, so a paused Book that was never finished stays visible even though it's outlined.
  - The Main book's spine is filled to its reading percentage. A re-read of a finished Book stays faded, with its color inked back in up to its reading percentage (FR-33), and gets the Main-book marker.
  - An overall meter shows "X of Y finished".
  - The bookcase isn't ordered by physical location; Shelves are Later (§6.2).

### 4.4 Finishing *(Must; prompts are Should)*
Realizes UJ-4.

#### FR-14: Finish a Reading
When the current page reaches the Book's last page, or the user marks a Reading finished, the Reading gets a finish date.
- **Consequences:**
  - The finish flow has a **Finished on** date: today by default, not in the future, and not before the Reading's start.
  - Any Reading can be marked finished from Book detail through the same flow, not only the Main book's. Finishing a Reading that isn't Main leaves the Main book unchanged and removes the Book from Up next and Waiting for you.
  - Only finishing the Main book leaves bookvie with no Main book until the user chooses one; bookvie then suggests the Up next Book.
  - **The Sequence's next Book:** finishing the Main book puts the next Book of its Sequence (FR-32) in Up next, with its paused Reading if it has one. Nothing starts by itself. Finishing any other Reading never fills Up next.
  - **When Up next stays as it is:** its Book was chosen by hand (FR-7), its Book is in no Sequence and was put there by a pause or an interruption, the finished Book has no Sequence, or its Sequence has nothing left to read. A Book that an earlier finish put there gives way even once it is in no Sequence.
  - **A replaced Book is named first:** when the fill replaces another Book, the finish flow says so before the user confirms. That Book goes where FR-7 sends a displaced Book and stays in its own Sequence.
  - Marking a Book with no Reading finished creates a back-filled Reading.
  - The Book counts as read.
  - *(Should)* The finish flow asks "Purpose fulfilled? yes / partly / not yet" (only if the Reading has a Purpose) and asks for a 1–5 star rating for this Reading. The user can skip both.

### 4.5 Quick pace calculator *(Must)*
Realizes UJ-5.

#### FR-15: Pace to finish date
On a Book, in a Sequence, or in the catalog, the user can type a positive pages/day value and see the estimated finish date and duration. Both update as the user types.
- **Consequences:**
  - **Book scope:** the pages left in its current Reading, or all its pages if it hasn't been started.
  - **Sequence scope:** the Sequence's total pages minus its pages read, both counted as in FR-32, so re-reading a finished Book adds nothing.
  - **Library scope:** all pages of owned Books that have never been started, plus the pages left in every active or paused Reading, including re-reads. Donated Books and finished Books without an active Reading aren't counted.
  - When the input is zero, negative, or not a number, bookvie shows no result and no error message.
  - The field starts filled with the Measured pace (§3) when there is one, and is empty otherwise.

### 4.6 Stats *(Must)*

#### FR-16: Stats for any period
The user can choose any date range and see the number of Books finished and the pages finished. The UX offers presets (This month, This year, Last year, All time) plus a custom range, with a bar per month, or one bar per year when the range exceeds 24 months.
- **Consequences:**
  - All of a Reading's pages count in the period it finished in, whatever its start date. A finish counts by its local date; a back-filled Reading counts in the period of its Finished on date.
  - "All time" starts at the earliest finished Reading.
  - Re-reads count again. Side reads never count.
  - **The Books behind the numbers:** under the chart, a list shows every finish in the range. Each finish gets its own row, so a Book finished twice in the range has two rows, and the rows always add up to the books count. Side reads aren't listed. The newest finish comes first, and finishes on the same day are sorted by title. Each row shows the Book's cover, title and author, the finish date, the pages that finish added, and the Reading's rating when it has one. A row opens its Book. A range with no finishes shows no list.
  - **One month or year at a time:** choosing a bar that has finishes narrows the list to that bar's period. Choosing it again, or choosing **Show the whole range**, widens the list back to the range. The two numbers keep showing the whole range. Changing the range clears the chosen bar.
  - **Back returns to the same list:** the range and the chosen bar are part of the page's address. Back from a Book returns to the same range, bar and list, and Back from Stats leaves Stats in one step. Nothing is remembered between visits: Stats opened from the nav starts on This year with no bar. A broken or outdated address opens quietly, falling back to This year or dropping the bar, with no message.
  - **Agents** that read Stats get the same list of finishes (FR-28).
  - **Not included:** the favourite star or "purpose fulfilled" on a row, new presets, paging, sorting, filtering or exporting the list, and a popup on a bar.

### 4.7 Card notes *(Must)*
Card notes keep what a book gave the user, so it can be found again. The main screen offers **Add card note** and **See card notes** from the first release.

#### FR-17: Add Card notes to any Book
The user can add, edit, and delete a Card note on any Book at any time, whether or not it's the Main book.
- **Consequences:**
  - A Card note needs its text and a page or a page range (for example, p.42 or pp.42–45).
  - The page or range is shown below the text.
  - A page or range outside the Book's page count is refused.
  - A keyboard shortcut saves a note from its text, without reaching for the mouse.
  - The user can add several notes in a row without closing and reopening the note form: after each save it stays open for the next note, keeping the page. Whether it stays open is the user's choice; the choice is remembered on this computer and isn't part of an export, like the theme and the sort.
  - Leaving the form keeps every note already saved; only an unsaved note is dropped.

#### FR-18: Review a Book's Card notes as a pile
The user can open a Book's Card notes as a pile and go through them one at a time, at the user's own pace.
- **Consequences:**
  - The pile can be in page order or shuffled.
  - The user can move to the next or previous Card note.
  - The user can jump straight to a particular Card note in the pile.

#### FR-19: Card notes view and quick search
The user can open a separate Card notes view that shows all Card notes, grouped by Book, either as a list or as one box per Book. The quick search lives on this view and finds the Card notes that contain the typed text, so the user can quickly find where in a Book a thought was written.
- **Consequences:**
  - **Boxes or list:** across all Books, the view shows the Books as boxes (default) or as the list of Card notes grouped by Book. The last choice is remembered on this computer and isn't part of an export, like the theme and the sort. The view scoped to one Book has no choice.
  - **Boxes:** each Book that has Card notes gets one box in its spine color, read or not, with its title, how many Card notes it holds, and a pile of cards that grows with that number. Boxes come in the same Book order as the list. Opening a box opens the view scoped to that Book, which shows the Book's spine color too.
  - **Search across all Books:** on the Card notes view, the search covers every Book's Card notes. In the list, results stay grouped by Book. In boxes, each Book with a match shows how many of its Card notes match ("3 of 12"), and the other boxes fall back but can still be opened. Which Books match never depends on color or fading alone.
  - **Search carried into a box:** opening a box during a search keeps the search text, so the Book's view shows only its matches. Going back to the boxes keeps the text as it was when the user left. Switching between boxes and the list keeps the text too. Every other way into the view starts with an empty search.
  - **Search inside a Book:** the Card notes view scoped to one Book searches only that Book's Card notes. The pile itself has no search.
  - Results update while the user types. The match ignores case.
  - Each result shows the page or page range and the matching text highlighted. Search across all Books also shows the Book's title.
  - Opening a result shows that Card note in its Book's pile.

### 4.8 Organizing *(Should)*

#### FR-20: Filter and sort
The user can filter and sort the catalog.
- **Consequences:**
  - **Sort:** Author (default), Title, Date added, or Pages. The bookcase (FR-24) reorders its spines and the tiles (FR-25) reorder to match.
  - **Sort direction:** each sort has a natural direction (Author and Title A–Z, Date added newest first, Pages fewest first), and the user can reverse it. The catalog shows which order is in effect. Books that tie keep the same order either way. The direction is remembered on this computer with the sort and isn't part of an export; choosing another sort goes back to that sort's natural direction.
  - **Filter chips:** Favourites (FR-31), Read / Unread, Type, Language, Tag, and Publisher. Books that don't match are hidden and the bookcase or the tiles close up; they aren't dimmed.
  - **Publisher:** the user can pick one or more publishers to see only their Books, such as everything from Manning. The publishers are listed by how many Books each has, most first, with that count across the whole library, so the list keeps its order while other filters change.

#### FR-25: Catalog tiles
The user can see the catalog as tiles: one tile per Book with its cover, title, and author, so a Book can be found by its cover. Tiles is a third view next to the bookcase and the list.
- **Consequences:**
  - **View choice:** Bookcase (default; Tiles on a phone, FR-34), List, or Tiles. The last choice is remembered in this browser and isn't part of an export, like the theme and the sort.
  - **Tile:** the cover keeps its own shape, and the covers in a row stand on a shared bottom line, like books on a shelf. Under each cover are the title and the first author, each on one line and cut short when too long.
  - **Status:** a read Book's cover is gray and carries the FINISHED stamp (FR-33). A Book with an unfinished Reading shows a progress bar for its current page. A re-read shows both, with its cover inked back in up to the same percentage. An unread Book has no mark. Status never depends on color alone, and each tile's accessible name includes it ("finished", or "reading, page N of M").
  - **No cover:** a Book without a cover shows a typeset cover with its title and author: outlined if unread, and if read on its spine color, faded and stamped (FR-33).
  - Search by title (FR-4), sort, and filters (FR-20) apply to tiles as they do to the bookcase. Opening a tile opens the Book.
  - **Speed:** with 500 Books that have covers, the first screen of tiles appears in about 1 second, and the grid doesn't jump while covers load.

#### FR-31: Favourite Books
The user can star a Book to remember that it had an impact on them, and the catalog can show only the starred Books.
- **Consequences:**
  - **Any Book:** unread, being read, paused, a Side read or finished. Starring and unstarring are one action each, from the Book's page and from the catalog in every view.
  - **Seen everywhere in the catalog:** a starred Book shows its star in the bookcase, the list and the tiles, and on its page. In the list and the tiles an unstarred Book shows an empty star only while the user points at it or reaches it with the keyboard, so 500 empty stars never crowd the catalog. The star never depends on color alone.
  - **Only favourites:** one filter chip, Favourites, shows only starred Books. It combines with search (FR-4) and every other filter (FR-20), and like them it isn't remembered between visits. The chip never changes Home's bookcase slice or the "X of Y finished" count, though starring or unstarring a Book is a touch that moves it forward in the slice (FR-24).
  - **Edits keep the star:** editing a Book, in the UI or through the agent tools, never stars or unstars it. Only the star action does.
  - **Agents can read it, not set it:** an agent sees whether a Book is starred (FR-28) but can't star or unstar it: the verdict stays the user's.
  - **Backups:** the star is part of an export and comes back with a restore (FR-22, FR-23). A backup from before favourites restores with no Book starred.
  - **Not included:** no favourites filter on Card notes, no sort by favourite, no count of favourites in Stats, and no separate favourites page.

#### FR-21: Cover on the main screen
The main screen shows the Main book's uploaded cover, or the placeholder.

### 4.9 Backup and restore *(Must, from day one; Should where marked)*

#### FR-22: One-click export
With one action, the user can export all data to a single file: Books (including spine color), Readings (including finish dates, back-filled Readings, and each Reading's last progress update and paused-at date), Card notes, Sequences (FR-32), and cover images, plus any data from later features.
- **Consequences:**
  - bookvie records the time of the last export and shows "Last export: N days ago" on the Backup page and on the main screen. It's informational only.

#### FR-23: Restore from export
The user can restore bookvie from an export file.
- **Consequences:**
  - The restore replaces the current data, after an explicit confirmation.
  - Exporting and then restoring reproduces identical data.
  - This is the only way to import data into bookvie.

#### FR-29: Off-machine backup to Dropbox *(Should)*
When the user asks, an agent backs up the library and uploads the backup to the user's Dropbox, so a copy exists off this computer without exporting by hand.
- **Consequences:**
  - **Run by hand:** the user starts a backup run from Claude Code whenever they want. There is no schedule: the user's managed Mac doesn't allow a scheduled background job (2026-11-23).
  - **Three copies, deleted only after a checked upload:** Dropbox keeps the last 3 backups. The oldest is deleted only after the new one has uploaded and been checked against the file on this computer. A failed or mismatched upload deletes no older backup. A mismatch found after the upload has already replaced that day's copy, and the failure says so. If deleting the older copies doesn't finish after a checked upload, the run still counts as the upload, and the older copies stay until a later upload (Epic 13 retro item 91, 2026-11-23).
  - **Unchanged library, no upload:** when the library hasn't changed since the last upload, the run uploads nothing and reports a skip. The 3 copies therefore cover the last 3 changes, not the last 3 days.
  - **bookvie's folder only:** the backup can reach nothing in the user's Dropbox outside bookvie's own folder, and it deletes nothing there except bookvie's older backups. The Dropbox sign-in is kept in the computer's keychain, never in the library, an export or the repository, and it renews itself. An expired sign-in fails with the command that fixes it.
  - **Never from development:** a Development server's library is never uploaded (FR-26).
  - **Status on the Backup page:** next to "Last export", the Backup page says in words how the last Dropbox backup went: when the last upload was and how many copies Dropbox keeps, that the last run found nothing new, that it failed (the reason and the fix), or that there hasn't been one yet. On a Development server it says a development library is never uploaded.
  - **Uploads aren't exports:** a manual export doesn't count as an upload, and an upload doesn't change "Last export" (FR-22). The upload status belongs to this computer: it isn't part of an export, and a restore leaves it as it was.
  - **Documented:** setup, how it works, and a fix for each known failure ship with the feature.
  - Dropbox is the only provider. The folder and the number of copies can't be changed in the UI.

#### FR-30: Restore through an agent, with confirmation *(Should)*
An agent can restore the library from a backup on this computer or in Dropbox, but only after the user has seen what the restore will lose and confirmed it twice, in ways the agent can't skip.
- **Consequences:**
  - **The user picks:** the agent lists the backups on this computer (safety copies included) and in Dropbox. It may suggest the newest, but the user picks.
  - **What will be lost:** before restoring, the user sees the backup's date, its Books, Card notes and covers, the current library's, and what the current library has that the backup lacks: the titles of the Books added since, the number of Card notes, and the names of the Sequences (FR-32). A backup bookvie can't restore is refused with the same reason as in the UI (FR-23).
  - **Two confirmations the agent can't skip:** Claude Code asks permission for every restore, and bookvie itself then asks the user directly, with the same summary. Anything other than an explicit yes to both refuses the restore and changes nothing; that includes a client that can't show bookvie's question. The agent's own question in the chat comes first, but it is neither of the two. The agent never retries a refused or unconfirmed restore on its own.
  - **Safety copy first:** before replacing anything, bookvie saves the current library as a safety copy in the backups folder and names it in the result. If the safety copy fails, nothing is restored. Safety copies stay on this computer and never replace or remove a daily backup. Restoring one undoes the restore.
  - **Backups folder only:** the agent restores only from the backups folder, including the Dropbox backups it downloaded there, and from no other file.
  - **Same restore as the UI:** the restore checks and replaces the library exactly as FR-23 does.
  - **Never through the backup:** the backup run (FR-29) can never restore.
  - **In development too:** a Development server restores its own library only. A Dropbox backup can be downloaded into it, so a restore can be tried on real data without touching the real library.
  - Restoring from Dropbox in the Backup page's UI is out of scope: the page restores a downloaded file (FR-23).

### 4.10 Running bookvie *(Must)*
These requirements serve the builder, and the AI agents who run commands for the builder, as much as the reader: a Development server must never be mistaken for the real app, or pointed at the real library.

#### FR-26: Development and production stay apart
A Development server keeps away from the user's real library and is plainly marked as development, so it can't be confused with the real app.
- **Consequences:**
  - **Separate by default:** without extra options, a Development server uses its own library and its own address. An explicitly chosen library or address still wins. Starting bookvie normally is unchanged.
  - **Real library refused:** a Development server refuses to start on the user's real library, even when it's named through a link or a roundabout path. It says why and how to start instead, and it changes nothing.
  - **Development is how the server started:** whatever delivered the page, the server alone decides whether a tab is development.
  - **Marked in development only:** the tab title starts with "DEV", the header shows a "DEV" label (a word, not just a color), and the tab icon turns amber (§5 Look and feel). The real app shows none of these marks.

#### FR-27: The version is visible
The user can see which version of bookvie is running and which library it uses, and is told when an open tab is older than the app.
- **Consequences:**
  - **About this copy:** the Backup page shows the version and the library's folder under "Last export". On a Development server it also says so and shows the exact build (the source commit). The real app shows no build.
  - **Update notice:** when the running app's version differs from the version an open tab was loaded with, the tab shows a quiet notice that bookvie was updated, with a Reload button. A rollback counts as a difference too. If the app can't be reached, for example while it restarts, there's no notice.
  - The notice is announced once, never on every check. It's never a dialog and blocks nothing: the old tab keeps working until the user reloads it.

### 4.11 Agents *(Should)*
Realizes UJ-1 and UJ-6.

#### FR-28: Agents read and update the library through MCP
An AI agent in Claude Code can read the library and record the user's reading through bookvie's agent tools, under the same rules as the UI and with no way to delete a Book or a Card note, or to remove a Sequence. Typical uses: "I'm on page X of Y"; the bookvie skills that add a Book or summarize its Card notes; "which Books do I need to read to learn X?"; "which Books on X can I finish in two months?"; "in what order should I read X, Y and Z?".
- **Consequences:**
  - **On with the app:** the agent tools are available whenever bookvie runs, with nothing extra to start. When bookvie isn't running, the tools aren't available. A Development server offers its own tools against its own library (FR-26), so an agent trying something out never writes to the real library.
  - **One client:** Claude Code is the only supported client. The README gives the setup for the real app and for a Development server.
  - **Local only:** a request from another site or host is refused, like any other request to bookvie.
  - **Same rules as the UI:** a write through the agent tools follows the same rules as the same action in the UI, and is refused with the same reason and the same fields. Adding a likely duplicate (FR-3) is refused until the agent confirms it explicitly.
  - **Find, never guess:** an agent finds a Book with a free-text search (an abbreviation, an author, part of a title). The search returns every likely match with its edition and type, and an empty list when nothing matches. Every other tool names the Book by its id, so a page is never logged on the wrong edition.
  - **What agents can do:** read the catalog, a Book, Home, Card notes and Stats for any period, with the finishes behind the numbers; start, update, pause and finish a Reading, choose Up next and edit a Purpose; add and edit Card notes; mark and unmark Side reads; add and edit Books; list, create and rename Sequences, and add, remove and reorder their Books (FR-32); export a backup; upload it to Dropbox (FR-29); restore a backup, with two confirmations (FR-30).
  - **What agents can't do:** delete a Book or a Card note, or remove a Sequence, which stay in the UI behind their confirmations; or star and unstar a Book (FR-31). An agent can see whether a Book is starred and which Sequence it's in.
  - **Covers by address:** adding or editing a Book can take the web address of its cover, and bookvie downloads it. Only an image from a public address is accepted. A failed download leaves the new Book unsaved, or the edited Book unchanged, with a clear error.
  - **Backup to a folder:** an agent's export writes a dated backup file to a fixed backups folder (a separate one for a Development server) and says where it is. A second export on the same day replaces that day's file. It counts as the last export (FR-22), except the backup run's export, which never moves it (FR-29).
  - **Descriptions are the interface:** each tool's description says what it does and how to use it, for example that the Book's id comes from the search. A refusal gives the same reason and fields the UI would.
  - **The agent plans, bookvie keeps the order:** bookvie has no tool that suggests a reading list, a time-boxed plan or a reading order. Those are questions the agent answers from what the read tools return: titles, tags, Purposes, Card notes, pages left and measured pace. Books have no topics; the agent matches titles and tags and fills in from its own knowledge of the books. When the user wants to keep an order, the agent can save it as a Sequence (FR-32). Time-boxed plans aren't saved.

### 4.12 Reading sequences *(Should)*
Realizes UJ-7.

#### FR-32: Read Books in a row
The user can line up Books in a Sequence and see how far they are through the whole line, by Books and by pages. There is still only one Main book, whether it's in a Sequence or read on its own.
- **Consequences:**
  - **A name and an order, nothing else:** a Sequence has a name and an ordered list of Books. It has no Purpose, dates, deadline or status. The name is required and unique, ignoring case. A Sequence can be empty.
  - **Any Book, at most one Sequence:** the user can add any Book: unread, paused, Main, Up next, a Side read or finished. Adding a Book that is in another Sequence moves it. The user sees which Sequence it's in before adding it, and is told where it moved from.
  - **Only grouping:** adding, moving, reordering or removing Books, and removing a Sequence, never change a Reading, the Main book or Up next.
  - **Several at once:** the user can keep any number of Sequences and switch between them by starting a Book from another one, through the FR-5 confirmation.
  - **Building one:** the user can add Books by title search in the Sequence or from a Book's page. Books can be reordered by dragging and, with the same result, from the keyboard. If the Sequence's Books changed elsewhere in the meantime, the new order is refused and the current one is shown, so no change is lost.
  - **Progress:** each Sequence shows how many of its Books are finished, how many of its pages are read, and the percentage, rounded down. A Book with a finished Reading counts all its pages, even during a re-read, so progress never goes backwards when a re-read starts. Any other Book counts the current page of its active or paused Reading, or 0 without one.
  - **The bar:** one bar shows the whole Sequence, with a segment for each Book, in order and as wide as its pages. A very short Book stays visible next to a very long one. Read pages are filled in the Book's spine color, and a finished Book's segment is faded like its spine (FR-33). Beside the bar, the same progress is given in words and numbers.
  - **The next Book:** the first unfinished Book from the top, even when a later one was read early. The Sequence offers it with Start reading or Resume, and finishing the Main book can put it in Up next (FR-14).
  - **Where it shows:** a Sequences page lists them all, in the order they were created. The main screen shows the bar of the Main book's Sequence or, without a Main book, the Up next Book's. Right after the Main book is finished, it keeps showing that Book's Sequence for the visit, so the user sees the bar fill. A Book in no Sequence shows no bar.
  - **It stays until the user removes it:** a finished Sequence stays too. Removing one asks first and says that its Books and their Readings stay. No history of removed Sequences is kept. Taking a single Book out needs no confirmation.
  - **Pace:** the quick pace calculator works for a Sequence (FR-15).
  - **Agents** can build and change a Sequence but can't remove one (FR-28).
  - **Backups:** Sequences are part of an export and come back with a restore (FR-22, FR-23), and so does whether the Up next Book was chosen by hand. A backup from before Sequences restores with none. Its Up next Book counts as chosen by hand, and so does the Book that was Up next when bookvie was upgraded.
  - **Not included:** a Book in several Sequences; notes or a recap on a Sequence; a Sequence filter in the catalog; Sequences in Stats; and Marathons, Weekend sprints and deadlines, which stay in Later (§6.2).

### 4.13 Finished Books step back *(Should)*
Keeps the eye on what's left to read (§1 Visible progress).

#### FR-33: Finished Books fade
Finished Books step back so the Books still waiting to be read stand out. Wherever a finished Book's spine or cover appears, it looks finished, and re-reading it brings its color back as the Reading progresses.
- **Consequences:**
  - **Finished means read at least once:** the look applies to every Book with a finished Reading, a re-read included.
  - **Spines fade:** a finished spine keeps the hue of its spine color, faded toward the background of the current theme. Its title stays as readable as on any other spine. Unread spines stay outlined, so they are what stands out.
  - **Covers go gray:** a finished Book's cover image is shown in grays. A Book without a cover shows its typeset cover faded like its spine.
  - **The FINISHED stamp:** every cover of a finished Book carries a FINISHED stamp, at every size, the smallest thumbnails included. It's the one finished mark: it replaces the tiles' finished ribbon, which is retired (FR-25). Spines and Sequence segments carry no stamp. It's never red (§5 Tone).
  - **Re-reading inks it back in:** while a finished Book has an unfinished Reading, Main or paused, its full color comes back up to the reading percentage. A spine fills from the bottom and a Sequence segment from the left; a cover is in full color below a line at that percentage and gray above it. The stamp stays.
  - **Everywhere:** the bookcase (FR-24) and the list, the tiles (FR-25), the Book's page, the main screen's Main book cover (FR-21) and its Up next, Sequences (FR-32), and the Stats list of finishes (FR-16).
  - **The finish moment** fills the spine in full color, then fades it (§5 Tone).
  - **Nothing new is stored:** the look follows from the Book's Readings. The spine color stays exactly as chosen (FR-1), and changing it shows and sets the full color; the fade is applied on top.
  - **Status never depends on the look alone:** accessible names already say "finished" and "re-reading", and they don't change. Screen readers skip the stamp and the gray as decoration. In forced-colors mode the stamp stays visible.
  - **Not included:** Card note boxes keep the Book's full spine color, because there the color names the Book, not its state (FR-19). The "X of Y finished" meter is unchanged (FR-24).

### 4.14 bookvie on a phone *(Should)*
Realizes UJ-8.

#### FR-34: Phone layout
The user can use bookvie on a phone, in a layout made for a small touch screen. The phone is the user's Samsung Galaxy A34, in Chrome for Android.
- **Consequences:**
  - **The desktop doesn't change:** same layout, behavior and shortcuts. The phone layout applies only when the window is under 1024px wide and the main pointer is a finger, so a narrowed or zoomed desktop window never gets it. There's no setting for it.
  - **Four jobs come first:** log a page (FR-10), make a Card note (FR-17), read Card notes (FR-18, FR-19), and look up a Book's details (FR-4). Each can be done from start to finish by tapping. On a phone 412px wide, the page field and Update are on the main screen without scrolling.
  - **Everything else is usable, not optimized:** every page and every action can be reached and used on the phone. A Sequence's Books are reordered with Move up and Move down; dragging isn't offered. In the list and the tiles a star only shows that a Book is a favourite; the user stars a Book on its page or from its spine (FR-31).
  - **No sideways scrolling of a page,** from 360px wide up, held upright or sideways, with long titles too. A wide chart may scroll inside its own box.
  - **Made for a thumb:** controls for the four jobs are at least 44px high. The keyboard never covers the field being typed in or its save button. Spines keep their width, so they're smaller than that.
  - **The catalog opens in Tiles** when no view has been chosen in that browser. A chosen view is remembered there and never changes the desktop's.
  - **The rest holds on the phone too:** light and dark themes, forced colors, accessible names and announcements.
  - **Not included:** reaching bookvie from the phone. Hosting and a login are separate work with their own plan. Until that's done, bookvie stays on its one computer (§5 Local-first) and nothing goes on a public address. Samsung Internet, other phones and tablets aren't tested.

## 5. Cross-Cutting NFRs
- **Local-first:** bookvie runs in a browser on one laptop or desktop. No account and no network connection are needed for any feature. bookvie's only outbound request is a cover download that an agent asks for with the cover's web address (FR-28). The Dropbox backup (FR-29) is optional, needs a Dropbox account, and runs outside bookvie; no other feature depends on it. There's no database server, and all data lives locally. A Book saved from any browser on this machine appears in every other browser.
- **Display:** The UI is in English only. On the desktop the minimum viewport is 1024px; below that the page scrolls horizontally. A phone gets its own layout (FR-34). The user can choose a light, dark, or system theme.
- **Accessibility deviation (accepted):** The desktop layout's 1024px minimum width doesn't meet WCAG 2.2 SC 1.4.10 Reflow; at 200–400% zoom the page scrolls horizontally. Accepted because bookvie has a single user, who is also the builder. The phone layout doesn't have this deviation (FR-34).
- **Speed:** Catch-up (one page update) takes under 30 seconds and at most 2 interactions after opening the app.
- **Data safety:** No action silently deletes data. Every destructive action needs confirmation. A Development server never opens the real library (FR-26). No agent tool deletes a Book or a Card note, or removes a Sequence (FR-28). A restore through an agent needs two confirmations the agent can't skip and saves a safety copy first (FR-30). The daily backup deletes only bookvie's older Dropbox backups, and only after a checked upload (FR-29). A save that fails is never silent: the UI says "Couldn't save. Your data wasn't changed." and keeps the user's input.
- **Look and feel:** bookvie has its own tab icon, drawn for bookvie: a small shelf of three book spines on a plank, readable at 16×16, in the accent sage, with a lighter fill on a dark tab strip. A Development server shows the same drawing in amber (FR-26).
- **Tone:** No guilt mechanics. bookvie has no streaks, no "you missed a day" message, and no red failure states. There are no greetings, exclamation marks, or praise. The finish copy is "Finished *X*." ("Finished *X* again." for a re-read), and the finish moment is a single ~600ms fill of the spine in its full color, which then fades (FR-33) and never replays. The Book's segment in its Sequence's bar (FR-32) fills and fades with it, as part of the same moment.

## 6. MVP Scope

### 6.1 In Scope
The MVP is every FR tagged Must. Should items follow in priority order.

### 6.2 Later (Could)
Each item below is a one-line summary; the addendum has the full rules.
- **Shelves:** one physical location per Book, assigned after cataloging. The catalog then shows all Books grouped by shelf.
- **Goals:** book-count and page goals, including deadline goals.
- **Timed Sequences:** Marathon and Weekend sprint, plus deadline calculations per Sequence. Sequences without a clock are FR-32.
- **Donation and the Past shelf:** physical Books only, with the Book's history kept.
- **Wishlist:** a separate list. Ownership stays owned or donated.
- **Progress visuals:** beyond the MVP bookcase (FR-24), the tiles' progress bar (FR-25) and the finished fade (FR-33): a cover that fills with color during a first reading (a re-read already inks its cover back in), an outline for wishlisted Books, and a dust layer on long-unread Books.
- **Organizing extras:** smart shelves and publisher series.
- **Card note extras:** shuffling Card notes across scopes, and Card note export.
- **Resuming:** review pages, resume with rewind, and a pause note.
- **More stats:** language stats and a "What I can do now" wall of fulfilled Purposes.
- **Near-finish guard:** advice, never a block.

### 6.3 Won't
- multiple users, accounts, sharing or social features
- borrowed Books
- batch or in-app import (restore from an export file is the only import)
- a session timer
- per-day page logs
- an abandoned status, or any history of abandons, of Books taken out of Sequences, or of removed Sequences
- an audiobook format
- email or push nudges

## 7. Success Metrics
- **SM-1:** The user retires the paper diary as the source of truth. The app's current page stays up to date at least weekly for 3 months. Validates FR-10.
- **SM-2:** The whole existing library is in the catalog within the first month of the MVP. Validates FR-1, FR-3 and FR-28.
- **SM-3 (the thesis):** Most paused Readings are finished within 6 months of their paused-at date. An urgent book is the usual cause of a pause, and bookvie doesn't record the cause. Validates FR-5 to FR-7.
- **SM-C1 (do not optimize):** The number of visits or page updates. More updates aren't the goal; see §5 Tone. Counterbalances SM-1.
