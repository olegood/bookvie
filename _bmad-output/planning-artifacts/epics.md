---
status: final
stepsCompleted: [step-01-validate-prerequisites, step-02-design-epics, step-03-create-stories, step-04-final-validation]
inputDocuments:
  - _bmad-output/planning-artifacts/prds/prd-bookvie-2026-10-28/prd.md
  - _bmad-output/planning-artifacts/prds/prd-bookvie-2026-10-28/addendum.md
  - _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md
  - _bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md
  - _bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/prd-deltas.md
  - _bmad-output/test-artifacts/test-design/bookvie-handoff.md
  - _bmad-output/planning-artifacts/catalog-tiles-plan-2026-11-13.md
  - _bmad-output/planning-artifacts/card-note-entry-plan-2026-11-14.md
  - _bmad-output/planning-artifacts/catalog-sort-direction-plan-2026-11-15.md
  - _bmad-output/planning-artifacts/dev-prod-favicon-plan-2026-11-17.md
  - _bmad-output/planning-artifacts/mcp-server-plan-2026-11-19.md
  - _bmad-output/planning-artifacts/dropbox-backup-plan-2026-11-21.md
  - _bmad-output/planning-artifacts/card-note-boxes-plan-2026-11-23.md
  - _bmad-output/planning-artifacts/catalog-publisher-filter-plan-2026-11-25.md
  - _bmad-output/planning-artifacts/favourite-books-plan-2026-11-25.md
  - _bmad-output/planning-artifacts/stats-finished-books-plan-2026-11-27.md
  - _bmad-output/planning-artifacts/home-recent-use-plan-2026-11-29.md
  - _bmad-output/planning-artifacts/reading-sequences-plan-2026-12-18.md
  - _bmad-output/planning-artifacts/finished-books-fade-plan-2026-12-21.md
  - _bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/mockups/finished-books-fade.html
  - _bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/review-rubric-fade.md
  - _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/reviews/review-reconcile-fr33.md
  - _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/reviews/review-rubric-fr33.md
  - _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/reviews/review-adversarial-fr33.md
  - _bmad-output/planning-artifacts/phone-layout-plan-2026-12-24.md
  - _bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/mockups/phone-layout.html
  - _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/reviews/review-reconcile-fr34.md
  - _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/reviews/review-rubric-fr34.md
  - _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/reviews/review-adversarial-fr34.md
---

# bookvie - Epic Breakdown

## Overview

This document breaks bookvie's PRD, UX design (DESIGN.md, EXPERIENCE.md) and architecture spine into twenty-one epics of implementable stories. Each story names the requirement IDs it satisfies and lists Given/When/Then acceptance criteria.

**How to read it.** The Epic List gives the build order and what each epic delivers. Each epic section starts with its gate. Every story follows the conventions in "Conventions for every story", just before Epic 1. The Requirements Inventory is a lookup table; the source documents stay authoritative.

**ID key.**
- **FR-n, NFRn:** PRD requirements (`prd.md`).
- **ARn:** architecture requirements; each points to an AD-n decision in `ARCHITECTURE-SPINE.md`.
- **TRn:** test requirements from the TEA handoff; each points to a TC-n testability concern or an R-n risk.
- **UX-DRn:** UX design requirements; each points to a section of `DESIGN.md` or `EXPERIENCE.md`.
- **R-n:** risks in `test-design-architecture.md`. "Closes R-n" in a gate means the epic's tests retire that risk.
- **Test IDs** such as FND-API-001 or CAT-E2E-002: scenarios in `test-design-qa.md`. The prefix is the area (FND foundation, CAT catalog, BKP backup, PRG progress, FIN finish, RDG reading, CRD card notes) and the middle part is the level (UNIT, API, E2E).

## Epic List

Gates are in each epic's section.

| Epic | What it delivers | FRs covered |
|---|---|---|
| 1. Catalog the home library | Add, edit, delete and browse Books on a bookcase, with duplicate warnings, back-filled finishes, covers and the agent-friendly form; plus the project foundation (skeleton, CLI, store, API contract, test harness, app shell). | FR-1, FR-2, FR-3, FR-4, FR-24 (catalog bookcase) |
| 2. Keep the library safe | Export everything with one click and restore it on a fresh machine; damaged, hostile and newer files are refused with nothing changed. | FR-22, FR-23 |
| 3. Read a book with visible progress | Start a Main book with a Purpose, catch up in at most 2 interactions, see "Last updated…" and days left, and finish with the one-time spine fill, including re-reads. | FR-5 (basic), FR-9, FR-10, FR-11, FR-14 (Main book), FR-21, FR-24 (Home slice, Main fill) |
| 4. Switch books without losing your place | Interrupt with every consequence stated, pause, Up next, Waiting for you, finishing any non-Main Reading, and up to 3 Side reads. | FR-5 (Up next displacement), FR-6, FR-7, FR-8, FR-14 (non-Main finish), FR-24 (markers) |
| 5. Keep what a book gave you | Card notes with a page or range on any Book, the pile, and note search. | FR-17, FR-18, FR-19 |
| 6. Know how long and how much | Pace to finish for a Book or the whole unread library, and Stats for any period with monthly bars. | FR-15, FR-16 |
| 7. Organize the catalog | Sort, and filter chips that close up the bookcase; Home's slice follows the sort. | FR-20 |
| 8. See the catalog as covers | A third Catalog view, Tiles: a grid of covers in the current sort and filters, a spine-color ribbon on read Books, a progress bar on Books being read, and a typeset cover for Books without one; each tile opens its Book. | FR-25 |
| 9. Add card notes faster | Save a card note with Cmd+Enter or Ctrl+Enter, and add several in a row with a remembered Add another that keeps the panel open, keeps the page and shows a running count. | FR-17 (keyboard save, Add another) |
| 10. Reverse the catalog order | A Sort direction toggle joined to the Sort select reverses the current key's natural order and says which order is in effect; remembered on this computer, reset on a key change, and followed by Home's slice. | FR-20 (Sort direction) |
| 11. Know which bookvie you're looking at | Its own sage favicon. A development server keeps to its own library and port, refuses the real library, and is marked by an amber favicon, a `DEV · ` title and a DEV pill; Backup shows the version and data folder; a tab older than the app offers Reload. | FR-26, FR-27 |
| 12. Talk to bookvie from Claude Code | Claude Code connects to the running bookvie at `/mcp` (its own entry for the real app and for a development server). An agent finds a Book without guessing; reads the catalog, a Book, Home, Card notes and Stats; logs pages, starts, pauses and finishes Readings, chooses Up next, edits Purposes, and adds and edits Card notes and Side reads; adds and edits Books, with a cover fetched from its web address; and writes a dated backup to disk. It can't delete or restore anything. The two bookvie skills move onto the tools. | FR-28 |
| 13. Back up to Dropbox, and restore through an agent | An agent restores a local or Dropbox backup only after showing what will be lost and passing two confirmations it can't skip, with a safety copy first (built first, to prove the riskiest part). When Oleg runs the backup skill, the library goes to bookvie's own Dropbox folder: 3 copies, the oldest deleted only after a checked upload, an unchanged library skipped, a development library never uploaded. The Backup page says in words how the last Dropbox backup went. Setup and a fix for each failure ship in `docs/dropbox-backup.md`. (The 09:00 launchd job was dropped on 2026-11-23: the Mac's administration policy doesn't allow it; see `sprint-change-proposal-2026-11-23.md`.) | FR-29, FR-30, FR-28 (restore lifted from the ban, the backup run's export not counted as Last export) |
| 14. See card notes as boxes | The Card notes page shows one box per Book, in its spine color with a pile of cards that grows with its notes; a remembered Boxes · List toggle keeps today's page as List. Opening a box opens that Book's notes under a strip in its spine color. A search on the shelf fades the boxes without a match and shows "3 of 12" on those with matches, and the search text goes into the box and back out. | FR-19 (Boxes · List, the boxes, the shelf search, the carried search) |
| 15. See one publisher's shelf | A Publisher ▾ filter chip after Tag shows only the Books from the publishers picked, such as everything from Manning, in the bookcase, the list and the tiles. Its list puts the biggest publishers first, each with its Book count in the whole library, so the list keeps its order while other filters change. | FR-20 (Publisher filter) |
| 16. Remember the Books that mattered | Star any Book, read or not, to remember that it had an impact: on its page, on its cover in Tiles, in its List row, and in the Bookcase's spine popover. A starred Book shows its star everywhere, with a small mark on its spine. A one-click ★ Favourites chip, first in the filter row, shows only the starred Books, with the search and every other chip. Edits never touch the star, a backup carries it, and agents can see it but not set it. | FR-31, FR-20 (Favourites chip), FR-28 (read-only star) |
| 17. See the Books behind the numbers | Under the Stats chart, a list of every finish in the chosen range, Custom included: one row per finish, newest first, with its cover, title, author, date, pages and rating, each opening its Book. A month's or year's bar narrows the list to that period, and Show the whole range widens it. The range and the bar are in the address, so Back from a Book returns to the same list; agents get the same finishes from `get_stats`. | FR-16 (the Books behind the numbers), FR-28 (`finishes` in `get_stats`) |
| 18. Keep the Books in use at hand | Home's bookcase slice shows the Main book, then Up next, then the Books touched most recently, in its first 3 rows, whatever the Catalog's sort. A page logged, a Reading started, paused or finished, a Card note, a new Book and, from 18.2, any edit made in the app or by an agent count as touches, and from 18.3 so does opening a Book's page in this browser. Catalog keeps its own sort; the slice looks the same and carries no label. | FR-24 (Home slice by recent use), FR-20 (the slice no longer follows the sort), FR-31 (starring is a touch) |
| 19. Read Books in a row | Line up Books in a named sequence, mostly to learn a skill, and see how far through the whole line you are, by Books and by pages. A Sequences page lists every sequence; one opens to its Books in order, reordered by drag or keyboard, with title search to add and a pace calculator. A segmented bar shows the progress in the Books' spine colors, there and on Home. Finishing the Main book fills its segment and puts the sequence's next Book in Up next, unless Oleg chose another by hand. Agents can build and change a sequence but never remove one. | FR-32, FR-7 (chosen by hand), FR-14 (the fill), FR-15 (sequence scope), FR-28 (sequence tools), FR-30 (lost sequences named), FR-1 (a deleted Book leaves its sequence), FR-22 and FR-23 (sequences in a backup), FR-24 (planning isn't a touch) |
| 20. Let finished Books step back | Finished Books fade so the eye goes to what's left to read: a finished spine keeps its hue, paler, toward the wall; a finished cover goes gray with a navy FINISHED stamp, on tiles, Book detail, Home, Sequences and Stats; the tiles' ribbon is retired. Re-reading inks a Book's color back in up to its percentage, and a finish fills in full color, then fades with the ring. Nothing new is stored. | FR-33; FR-14, FR-16, FR-21, FR-24, FR-25, FR-32 (the finished look) |
| 21. Use bookvie on my phone | A layout for Oleg's Galaxy A34, in Chrome for Android: a bottom bar with Home, Catalog, Card notes and More; the page field and Update on Home's first screen; a full-screen card note and pile; Catalog opening in Tiles, with the filters in one sheet; Book detail in one column with the rest of its actions under "⋯"; and every other page usable, with no sideways scroll. Android's Back closes whatever is open. The desktop doesn't change. Reaching bookvie from the phone (hosting and a login) is separate work. | FR-34; FR-20 (Filters sheet), FR-25 (Tiles by default on the phone) |

## Requirements Inventory

### Functional Requirements

The PRD is authoritative; this text is a copy so each story can be read on its own. FR IDs are the PRD's own stable IDs. FR-12 and FR-13 (Day types, Reading calendar) were retired on 2026-10-28 and are not listed. FR-2 was retired on 2026-11-19 and stays listed because Epic 1's stories cite it. Priority in brackets.

FR-1 [Must]: Book fields. The user can create, edit and delete a Book. Required: title, pages, at least one author, edition (default 1), language, publisher, type (Paperback / Hardcover / Ebook). Optional: subtitle, ISBN, year, cover image, spine color, tags, Finished on. Saving is refused while any required field is empty. Pages is always a page count. Edition is displayed only when it isn't 1. A Book without a cover shows a "no cover" placeholder. New Books default to Ownership = owned. An empty spine color means automatic (from cover, else curated palette). An empty Finished on means not read; a date (not in the future) creates a back-filled Reading (no start date) finished on that date, and on a Book with an active or paused Reading adds a past Reading and leaves the current one untouched. In edit, Finished on shows the most recent finish date and changing it changes that date; clearing it is refused. Tags: many per Book, comma-separated free text with suggestions from existing tags, shown on Book detail. Editing Pages below the current page of an active or paused Reading, or below the highest Card note page, is refused with a message; finished Readings keep the page count they finished with. Deleting a Book requires confirmation and removes its Readings and Card notes; a deleted Book also leaves its Sequence (FR-32).

FR-2 [Retired 2026-11-19, replaced by FR-28]: Agent-friendly form. Add-book and edit-book forms expose stable, labeled fields and buttons reachable by label, so a browser-driven AI skill can fill them as a person would. Every field has a visible label and a stable accessible name; labels don't change between releases without notice. Every form outcome (saved, duplicate warning, validation error, couldn't save) is exposed through roles, accessible names and live-region text. After saving, the new Book can be found by searching its title. Built in Epic 1; agents now use the agent tools (FR-28), and the form's labels stay as ordinary accessible names (AR23).

FR-3 [Must]: Duplicate warning. A new Book matching an existing one triggers a warning before saving. Matching ISBN triggers it (ISBNs compared after removing hyphens/spaces and converting ISBN-10 to ISBN-13). When either Book has no ISBN, matching title (case- and extra-whitespace-insensitive) plus at least one shared author (set of semicolon-separated names, case- and surrounding-space-insensitive) triggers it. The warning offers exactly **Don't add** (closes, keeps typed fields) and **Add anyway**; the form behind is inert. On edit, the check runs only if title, an author or ISBN changed.

FR-4 [Must]: Browse the catalog. The user can list Books, search them by title, and open them.

FR-5 [Must]: Start a Reading with confirmation. The user makes a Book the Main book, or resumes a paused Reading, through a Start confirmation shown on every start or resume; it holds the optional Purpose field. When a Main book exists it shows the trade-off ("Start *X*? This pauses *Y* at p.120 (64%)"). Confirming pauses the previous Reading at its current page and creates or resumes a Reading for *X*. Starting a finished Book creates a new Reading (re-read). When the start displaces the Up next Book *Z*, the confirmation says "*Z* moves to Waiting for you." (paused Reading), "*Z* stays on the side." (no paused Reading, a Side read) or "*Z* returns to the catalog." (no paused Reading, not a Side read).

FR-6 [Must]: Pause. The user can pause the Main book from Book detail or from the Main book card's "⋯" menu; its current page is kept and there is no Main book until the user chooses one. Every pause records the Reading's paused-at date. When pausing would displace an Up next Book, a confirmation says so first.

FR-7 [Must]: Up next and Waiting for you. The user can set one Book as Up next. An interrupted or paused Main book becomes Up next. A displaced Up next Book moves to Waiting for you if it has a paused Reading, else stays on the side if it is a Side read, else returns to the catalog. Waiting for you lists every paused Reading except the Up next Book's, oldest paused-at date first, no cap. A paused Up next Book appears only in Up next, with Resume. Any paused Reading can be resumed at any time from Waiting for you or Up next, through the FR-5 confirmation. bookvie records whether the user chose the Up next Book: setting it as Up next, in the app or through an agent, is choosing it by hand; a pause, an interruption or a finish that fills Up next (FR-14) isn't. The choice protects the Book only from that fill: a Main book interrupted or paused later still takes over Up next. When the next fill could push the Up next Book out, the user can choose it from its page, and it then stays through that fill.

FR-8 [Should]: Side reads. The user can mark up to 3 Books as Side reads. Marking/unmarking changes nothing else (no status change, Reading, progress, stats, goals or nudges). Starting a Side read by any route asks "Which page?" in the FR-5 confirmation and tracking starts from that page. A Side read that becomes the Main book, or is finished, leaves the Side reads automatically.

FR-9 [Must]: Purpose. When starting a Reading, the user can enter an optional one-sentence Purpose in the Start confirmation and edit it later.

FR-10 [Must]: Quick page update. The user can set the Main book's current page from the main screen. Percentage and gauge update immediately. One field and one confirm action: at most 2 interactions after opening the app; the field takes the absolute page, no "add pages" control. Page must be 0 to the Book's page count; a lower page than before is allowed. Saving records the Reading's last progress update time. Entering the last page opens the finish flow (FR-14); cancelling it leaves the Reading active at that page.

FR-11 [Should]: Re-entry info and effort. On the next visit, show "p.N of M" on the gauge, "Last updated N days ago" (muted, never a warning), and "~N days left" = pages left ÷ Measured pace, rounded up, minimum "~1 day left", hidden with no Measured pace or no pages left. Re-entry info appears only in the app, on the next visit.

FR-14 [Must; prompts Should]: Finish a Reading. When the current page reaches the last page, or the user marks a Reading finished, the Reading gets a finish date. The finish flow has a Finished on date: today by default, not in the future, not before the Reading's start. Any Reading can be marked finished from Book detail through the same flow; finishing a non-Main Reading leaves the Main book unchanged and removes the Book from Up next and Waiting for you. Only finishing the Main book leaves no Main book, and bookvie then suggests the Up next Book. Marking a Book with no Reading finished creates a back-filled Reading. The Book counts as read. *(Should)* The flow asks "Purpose fulfilled? yes / partly / not yet" (only if the Reading has a Purpose) and a 1–5 star rating; both skippable. The Sequence's next Book: finishing the Main book puts the next Book of its Sequence (FR-32) in Up next, with its paused Reading if it has one. Nothing starts by itself, and finishing any other Reading never fills Up next. Up next stays as it is when its Book was chosen by hand (FR-7), or is in no Sequence and was put there by a pause or an interruption, or when the finished Book has no Sequence or its Sequence has nothing left to read. A Book that an earlier finish put there gives way even once it is in no Sequence. When the fill replaces another Book, the finish flow says so before the user confirms; that Book goes where FR-7 sends a displaced Book and stays in its own Sequence.

FR-15 [Must]: Pace to finish date. On a Book, in a Sequence, or in the catalog, the user types a positive pages/day value and sees the estimated finish date and duration, updating as they type. Book scope: pages left in its current Reading, or all its pages if never started. Library scope: all pages of owned never-started Books plus pages left in every active or paused Reading, including re-reads; donated Books and finished Books without an active Reading excluded. Sequence scope: the Sequence's total pages minus its pages read, both counted as in FR-32, so re-reading a finished Book adds nothing. Zero, negative or non-numeric input: no result and no error. The field starts filled with Measured pace when there is one, else empty.

FR-16 [Must]: Stats for any period. The user chooses any date range and sees the number of Books finished and pages finished; UX presets This month, This year, Last year, All time, plus custom, with a bar per month. All of a Reading's pages count in the period it finished in; a finish counts by its local date; a back-filled Reading counts in the period of its Finished on date. "All time" starts at the earliest finished Reading. Re-reads count again; Side reads never count. The Books behind the numbers: under the chart, a list shows every finish in the range, one row per finish, so a Book finished twice in the range has two rows and the rows always add up to the books count; Side reads aren't listed. The newest finish comes first; finishes on the same day are sorted by title. Each row shows the Book's cover, title and author, the finish date, the pages that finish added, and the Reading's rating when it has one, and opens its Book. A range with no finishes shows no list. One month or year at a time: choosing a bar that has finishes narrows the list to that bar's period; choosing it again, or **Show the whole range**, widens it back. The two numbers keep showing the whole range, and changing the range clears the chosen bar. Back returns to the same list: the range and the chosen bar are part of the page's address, so Back from a Book returns to the same range, bar and list, and Back from Stats leaves Stats in one step. Nothing is remembered between visits: Stats opened from the nav starts on This year with no bar. A broken or outdated address opens quietly, falling back to This year or dropping the bar, with no message. Agents that read Stats get the same list of finishes (FR-28). Not included: the favourite star or "purpose fulfilled" on a row, new presets, paging, sorting, filtering or exporting the list, and a popup on a bar. (Amended 2026-11-27: the Books behind the numbers, Epic 17.)

FR-17 [Must]: Add Card notes to any Book. The user can add, edit and delete a Card note on any Book at any time. A Card note needs text and a page or page range (p.42 or pp.42–45), shown below the text. A page or range outside the Book's page count is refused. A keyboard shortcut saves a note from its text. The user can add several notes in a row without closing the note form: after each save it stays open for the next note, keeping the page; whether it stays open is the user's choice, remembered on this computer and not exported. Leaving the form keeps every note already saved; only an unsaved note is dropped.

FR-18 [Must]: Review a Book's Card notes as a pile, one at a time: page order or shuffled, next/previous, and jump straight to a particular Card note.

FR-19 [Must]: Card notes view and quick search. A separate Card notes view shows all Card notes grouped by Book, either as a list or as one box per Book, with a quick search that finds notes containing the typed text. Boxes or list: across all Books the view shows the Books as boxes (default) or as the list of Card notes grouped by Book; the last choice is remembered on this computer and isn't part of an export; the view scoped to one Book has no choice. Boxes: each Book that has Card notes gets one box in its spine color, read or not, with its title, how many Card notes it holds and a pile of cards that grows with that number, in the same Book order as the list; opening a box opens the view scoped to that Book, which shows the Book's spine color too. Search across all Books keeps the list's results grouped by Book; in boxes, each Book with a match shows how many of its Card notes match ("3 of 12") and the other boxes fall back but can still be opened, and which Books match never depends on color or fading alone. Opening a box during a search keeps the search text, so the Book's view shows only its matches; going back to the boxes keeps the text as it was when the user left; switching between boxes and the list keeps it too; every other way into the view starts with an empty search. The view scoped to one Book searches only that Book's notes; the pile itself has no search. Results update while typing, case-insensitive; each result shows the page or range and the matching text highlighted (plus the Book title in all-Books search). Opening a result shows that note in its Book's pile.

FR-20 [Should]: Filter and sort. Sort: Author (default), Title, Date added, Pages; the bookcase reorders to match. Each sort has a natural direction (Author and Title A–Z, Date added newest first, Pages fewest first) that the user can reverse; the catalog shows which order is in effect, ties keep their order either way, the direction is remembered on this computer with the sort and not exported, and choosing another sort goes back to its natural direction. Filter chips: Favourites (FR-31), Read / Unread, Type, Language, Tag, Publisher; non-matching Books are hidden and the bookcase closes up (not dimmed). Publisher lets the user pick one or more publishers; the publishers are listed by how many Books each has, most first, with that count across the whole library, so the list keeps its order while other filters change.

FR-21 [Should]: Cover on the main screen. The main screen shows the Main book's uploaded cover, or the placeholder.

FR-22 [Must]: One-click export. One action exports all data to a single file: Books (incl. spine color), Readings (incl. finish dates, back-filled Readings, last progress update, paused-at date), Card notes, Sequences (FR-32) and cover images, plus data from later features. bookvie records the time of the last export and shows "Last export: N days ago" on the Backup page and the main screen, informational only.

FR-23 [Must]: Restore from export. The user can restore bookvie from an export file. Restore replaces current data after explicit confirmation. Export then restore reproduces identical data. This is the only way to import data.

FR-24 [Must]: Bookcase. Both screens show the bookcase, one spine per Book; the catalog shows all of it in catalog sort order (Author by default), and the main screen shows a slice that keeps the Books in use right now at hand. The slice: the Main book, then the Up next Book, then every other Book by its last touch, newest first; ties by title A–Z, then the order stored; the run fills shelf rows and the slice shows the first 3; the catalog's sort and filters never apply, and it carries no label about its order. A touch: a page logged; a Reading started, resumed, paused or finished; a Card note added, edited or deleted; the Book added or edited (details, cover, spine color, star, Purpose, Side read mark, set as Up next); or its page opened. An agent's change counts; an agent only reading, a restore and an export don't, and neither does planning: changing a Sequence or its Books (FR-32), or a finish filling Up next (FR-14), though the new Up next Book still takes its place right after the Main book; a change counts from its moment, a date-only one from the start of that day. When each Book was last edited is kept on this computer and when it was last opened stays in this browser, neither exported: after a restore on another computer the slice orders by the library's history, and another browser has no views. A touch moves its Book the next time Home refreshes; a Book pushed past the 3rd row leaves the slice. Unread Books are outlined; read Books show their spine color, stored exactly as chosen and shown faded so the unread stand out (FR-33). Up next and Waiting for you Books carry markers. The Main book's spine is filled to its reading percentage; a re-read stays faded, with its color inked back in up to its reading percentage (FR-33), and gets the Main-book marker. An overall meter shows "X of Y finished". Not ordered by physical location.

FR-25 [Should]: Catalog tiles. The user can see the catalog as tiles: one tile per Book with its cover, title and author, as a third view next to the bookcase and the list. Bookcase (default; Tiles on a phone, FR-34) · List · Tiles; the last choice is remembered on this computer and isn't exported. The cover keeps its own shape and the covers in a row share a bottom line; under it the title and first author, one line each, cut short when too long. A read Book's cover is gray and carries the FINISHED stamp (FR-33; the bookmark ribbon is retired); a Book with an unfinished Reading shows a progress bar for its current page; a re-read shows both, with its cover inked back in up to the same percentage; an unread Book has no mark. Status never depends on color alone, and each tile's accessible name includes it. A Book without a cover shows a typeset cover (outlined if unread; if read, on its spine color, faded and stamped, FR-33). Search by title, sort and filters apply; opening a tile opens the Book. With 500 Books that have covers, the first screen of tiles appears in about 1 second and the grid doesn't jump while covers load.

FR-26 [Must]: Development and production stay apart. A Development server (bookvie started in development mode) keeps away from the user's real library and is plainly marked as development. Without extra options it uses its own library and its own address; an explicitly chosen library or address still wins, and starting bookvie normally is unchanged. It refuses to start on the real library, even when that is named through a link or a roundabout path; it says why and how to start instead, and changes nothing. Whatever delivered the page, the server alone decides whether a tab is development. In development only, the tab title starts with "DEV", the header shows a "DEV" label (a word, not just a color), and the tab icon turns amber (NFR9); the real app shows none of these marks.

FR-27 [Must]: The version is visible. The Backup page shows the version and the library's folder in About this copy; on a Development server it also says so and shows the exact build (the source commit); the real app shows no build. When the running app's version differs from the version an open tab was loaded with (a rollback counts too), the tab shows a quiet notice that bookvie was updated, with a Reload button; if the app can't be reached, for example while it restarts, there's no notice. The notice is announced once, never on every check; it's never a dialog and blocks nothing: the old tab keeps working until the user reloads it.

FR-28 [Should]: Agents read and update the library through MCP. An AI agent in Claude Code can read the library and record reading through bookvie's agent tools, under the same rules as the UI and with no way to delete a Book or a Card note, or to remove a Sequence (uses: "I'm on page X of Y", the bookvie skills, reading lists, time-boxed plans, reading order). The tools are on whenever bookvie runs, with nothing extra to start; a Development server offers its own against its own library, so an agent trying something out never writes to the real library. Claude Code is the only supported client; the README gives the setup. A request from another site or host is refused. A write follows the same rules as the same action in the UI and is refused with the same reason and fields; adding a likely duplicate is refused until the agent confirms it. A free-text search (abbreviation, author, part of a title) returns every likely match with edition and type, or an empty list; every other tool names the Book by id, so a page is never logged on the wrong edition. Agents can read the catalog, a Book, Home, Card notes and Stats, with the finishes behind the numbers; start, update, pause and finish a Reading, choose Up next, edit a Purpose; add and edit Card notes; mark and unmark Side reads; add and edit Books; list, create and rename Sequences, and add, remove and reorder their Books (FR-32); export a backup; upload it to Dropbox (FR-29); restore a backup, with two confirmations (FR-30). They can't delete a Book or a Card note, remove a Sequence, or star or unstar a Book (FR-31), though they can see whether it is starred and which Sequence it's in. Adding or editing a Book can take a cover's web address, which bookvie downloads; only an image from a public address is accepted, and a failed download saves nothing. An agent's export writes a dated backup file to a fixed folder (separate for a Development server), says where, replaces a same-day file, and counts as the last export, except the daily backup run's export, which never moves it (FR-29). Each tool's description says what it does and how to use it; a refusal gives the same reason and fields as the UI. The agent plans, bookvie keeps the order: no tool suggests a reading list, a time-boxed plan or a reading order; the agent answers those from titles, tags, Purposes, Card notes, pages left and measured pace, and can save an order the user wants to keep as a Sequence (FR-32). Time-boxed plans aren't saved. (Amended 2026-11-21: restore is no longer banned. Amended 2026-11-25: agents can't set the favourite star. Amended 2026-11-27: Stats carries its finishes. Amended 2026-12-18: agents can build Sequences but not remove one.)

FR-31 [Should]: Favourite Books. The user can star a Book to remember that it had an impact on them, and the catalog can show only the starred Books. Any Book can be starred: unread, being read, paused, a Side read or finished. Starring and unstarring are one action each, from the Book's page and from the catalog in every view. A starred Book shows its star in the bookcase, the list and the tiles, and on its page; in the list and the tiles an unstarred Book shows an empty star only while the user points at it or reaches it with the keyboard. The star never depends on color alone. One filter chip, Favourites, shows only starred Books; it combines with search (FR-4) and every other filter (FR-20), isn't remembered between visits, and never changes Home's bookcase slice or the "X of Y finished" count, though starring or unstarring a Book is a touch that moves it forward in the slice (FR-24). Editing a Book, in the UI or through the agent tools, never stars or unstars it. An agent sees whether a Book is starred (FR-28) but can't star or unstar it. The star is part of an export and comes back with a restore (FR-22, FR-23); a backup from before favourites restores with no Book starred. Not included: a favourites filter on Card notes, sort by favourite, a count of favourites in Stats, a separate favourites page.

FR-29 [Should]: Off-machine backup to Dropbox. When the user asks, an agent backs up the library and uploads it to the user's Dropbox, so a copy exists off this computer without exporting by hand. Run by hand: the user starts a backup run from Claude Code whenever they want; there is no schedule, because the user's managed Mac doesn't allow a scheduled background job (2026-11-23). Three copies, deleted only after a checked upload: Dropbox keeps the last 3; the oldest is deleted only after the new one has uploaded and been checked against the local file; a failed or mismatched upload deletes no older backup, though a mismatch found after the upload has already replaced that day's copy, and the failure says so; a deleting of older copies that doesn't finish after a checked upload still counts as the upload, with the older copies left until a later upload (Epic 13 retro item 91, 2026-11-23). Unchanged library, no upload: the run uploads nothing and reports a skip, so the 3 copies cover the last 3 changes, not the last 3 days. bookvie's folder only: the backup reaches nothing in Dropbox outside bookvie's own folder and deletes nothing there except bookvie's older backups; the sign-in lives in the computer's keychain, never in the library, an export or the repository, and renews itself; an expired sign-in fails with the command that fixes it. Never from development (FR-26). Status on the Backup page: next to "Last export", in words, how the last Dropbox backup went: when the last upload was and how many copies Dropbox keeps, that the last run found nothing new, that it failed (the reason and the fix), or that there hasn't been one yet; on a Development server, that a development library is never uploaded. Uploads aren't exports: a manual export doesn't count as an upload, an upload doesn't change "Last export" (FR-22); the upload status belongs to this computer, isn't exported, and a restore leaves it as it was. Documented: setup, how it works, and a fix for each known failure ship with the feature. Dropbox is the only provider; the folder and the number of copies can't be changed in the UI.

FR-30 [Should]: Restore through an agent, with confirmation. An agent can restore the library from a backup on this computer or in Dropbox, only after the user has seen what the restore will lose and confirmed it twice, in ways the agent can't skip. The user picks: the agent lists backups on this computer (safety copies included) and in Dropbox, may suggest the newest, but the user picks. What will be lost: the backup's date, its Books, Card notes and covers, the current library's, and what the current library has that the backup lacks (titles of the Books added since, the number of Card notes, the names of the Sequences); a backup bookvie can't restore is refused with the same reason as in the UI (FR-23). Two confirmations the agent can't skip: Claude Code asks permission for every restore, and bookvie itself then asks the user directly with the same summary; anything other than an explicit yes to both refuses and changes nothing, including a client that can't show bookvie's question; the agent's own chat question comes first but is neither; the agent never retries a refused or unconfirmed restore on its own. Safety copy first: bookvie saves the current library as a safety copy in the backups folder and names it in the result; if it fails, nothing is restored; safety copies stay on this computer and never replace or remove a daily backup; restoring one undoes the restore. Backups folder only, including the Dropbox backups downloaded there. Same restore as the UI (FR-23). Never through the backup: the backup run (FR-29) can never restore. In development too: a Development server restores its own library only, and a Dropbox backup can be downloaded into it. Restoring from Dropbox in the Backup page's UI is out of scope.

FR-32 [Should]: Read Books in a row. The user can line up Books in a Sequence and see how far they are through the whole line, by Books and by pages. There is still only one Main book, in a Sequence or not. A name and an order, nothing else: no Purpose, dates, deadline or status; the name is required and unique, ignoring case; a Sequence can be empty. Any Book can be added (unread, paused, Main, Up next, a Side read or finished), to at most one Sequence: adding a Book that is in another one moves it, and the user sees which Sequence it's in before adding it and is told where it moved from. Only grouping: adding, moving, reordering or removing Books, and removing a Sequence, never change a Reading, the Main book or Up next. Several at once: any number of Sequences, switched between by starting a Book from another one, through the FR-5 confirmation. Building one: add Books by title search in the Sequence or from a Book's page; reorder by dragging and, with the same result, from the keyboard; if the Sequence's Books changed elsewhere in the meantime, the new order is refused and the current one is shown, so no change is lost. Progress: how many of its Books are finished, how many of its pages are read, and the percentage, rounded down. A Book with a finished Reading counts all its pages, even during a re-read, so progress never goes backwards; any other Book counts the current page of its active or paused Reading, or 0. The bar: one segment per Book, in order and as wide as its pages, a very short Book still visible next to a very long one, read pages filled in the Book's spine color, a finished Book's segment faded like its spine (FR-33), with the same progress in words and numbers beside it. The next Book: the first unfinished Book from the top, even when a later one was read early; the Sequence offers it with Start reading or Resume, and finishing the Main book can put it in Up next (FR-14). Where it shows: a Sequences page lists them all in the order they were created; the main screen shows the bar of the Main book's Sequence or, without a Main book, the Up next Book's, and right after the Main book is finished keeps showing that Book's Sequence for the visit, so the user sees the bar fill; a Book in no Sequence shows no bar. It stays until the user removes it, a finished one too; removing one asks first and says that its Books and their Readings stay; no history is kept; taking a single Book out needs no confirmation. Pace: the quick pace calculator works for a Sequence (FR-15). Agents can build and change a Sequence but can't remove one (FR-28). Backups: Sequences, and whether the Up next Book was chosen by hand, are part of an export and come back with a restore (FR-22, FR-23); a backup from before Sequences restores with none, and its Up next Book counts as chosen by hand, as does the Book that was Up next when bookvie was upgraded. Not included: a Book in several Sequences, notes or a recap on a Sequence, a Sequence filter in the catalog, Sequences in Stats, and Marathons, Weekend sprints and deadlines (PRD §6.2).

FR-33 [Should]: Finished Books fade. Finished Books step back so the Books still waiting to be read stand out. Wherever a finished Book's spine or cover appears, it looks finished, and re-reading it brings its color back as the Reading progresses. Finished means read at least once: the look applies to every Book with a finished Reading, a re-read included. Spines fade: a finished spine keeps the hue of its spine color, faded toward the background of the current theme; its title stays as readable as on any other spine; unread spines stay outlined. Covers go gray: a finished Book's cover image is shown in grays; a Book without a cover shows its typeset cover faded like its spine. The FINISHED stamp: every cover of a finished Book carries it, at every size, the smallest thumbnails included; it is the one finished mark and replaces the tiles' ribbon, which is retired (FR-25); spines and Sequence segments carry none; never red. Re-reading inks it back in: while a finished Book has an unfinished Reading, Main or paused, its full color comes back up to the reading percentage; a spine fills from the bottom and a Sequence segment from the left; a cover is in full color below a line at that percentage and gray above it; the stamp stays. Everywhere: the bookcase (FR-24) and the list, the tiles (FR-25), the Book's page, the main screen's Main book cover (FR-21) and its Up next, Sequences (FR-32), and the Stats list of finishes (FR-16). The finish moment fills the spine in full color, then fades it (§5 Tone). Nothing new is stored: the look follows from the Book's Readings; the spine color stays exactly as chosen (FR-1), and changing it shows and sets the full color, with the fade applied on top. Status never depends on the look alone: accessible names already say "finished" and "re-reading" and don't change; screen readers skip the stamp and the gray as decoration; in forced-colors mode the stamp stays visible. Not included: Card note boxes keep the Book's full spine color (FR-19), and the "X of Y finished" meter is unchanged (FR-24).

FR-34 [Should]: Phone layout. The user can use bookvie on a phone, in a layout made for a small touch screen: the user's Samsung Galaxy A34, in Chrome for Android. The desktop doesn't change (same layout, behavior and shortcuts): the phone layout applies only when the window is under 1024px wide and the main pointer is a finger, so a narrowed or zoomed desktop window never gets it, and there's no setting. Four jobs come first, each done from start to finish by tapping: log a page (FR-10), make a Card note (FR-17), read Card notes (FR-18, FR-19), look up a Book's details (FR-4); at 412px wide the page field and Update are on the main screen without scrolling. Everything else is usable, not optimized: every page and action can be reached and used; a Sequence is reordered with Move up and Move down, with no dragging; in the list and the tiles a star only shows that a Book is a favourite, and the user stars a Book on its page or from its spine (FR-31). No page scrolls sideways from 360px wide up, upright or sideways, with long titles too; a wide chart may scroll inside its own box. Controls for the four jobs are at least 44px high; the keyboard never covers the field being typed in or its save button; spines keep their width. The catalog opens in Tiles when no view has been chosen in that browser; a chosen view is remembered there and never changes the desktop's. Light and dark themes, forced colors, accessible names and announcements hold on the phone too. Not included: reaching bookvie from the phone (hosting and a login have their own plan; until then nothing goes on a public address); Samsung Internet, other phones and tablets aren't tested.

### NonFunctional Requirements

NFR1 (Local-first): bookvie runs in a browser on one laptop or desktop. No account and no network connection for any feature (bookvie's only outbound request is a cover download an agent asks for by address, FR-28; the daily Dropbox backup, FR-29, is optional, needs a Dropbox account, runs outside bookvie, and no other feature depends on it); no database server; all data lives locally. A Book saved from any browser on this machine appears in every other browser.

NFR2 (Display): UI in English only. On the desktop the minimum viewport is 1024px; below that the page scrolls horizontally. A phone (a window under 1024px wide whose main pointer is a finger, in Chrome for Android) gets its own layout with no sideways page scroll from 360px up (FR-34). Light, dark or system theme selectable.

NFR3 (Accessibility): WCAG 2.2 AA in both themes, with one accepted deviation: the desktop layout's 1024px minimum width does not meet SC 1.4.10 Reflow (horizontal scroll at 200–400% zoom); the phone layout (FR-34) does not have this deviation. EXPERIENCE.md → Accessibility Floor records a second (Epic 14): a Card note box without a match fades to 0.38 opacity during a shelf search, below SC 1.4.3's 4.5:1, by Oleg's choice on 2026-11-23 (UX-DR93). The PRD's NFR3 doesn't list it yet.

NFR4 (Speed): Catch-up (one page update) takes under 30 seconds and at most 2 interactions after opening the app.

NFR5 (Data safety): No action silently deletes data. Every destructive action needs confirmation. A Development server never opens the real library (FR-26). No agent tool deletes a Book or a Card note, or removes a Sequence (FR-28). A restore through an agent needs two confirmations the agent can't skip and saves a safety copy first (FR-30). The daily backup deletes only bookvie's older Dropbox backups, and only after a checked upload (FR-29). A failed save is never silent: the UI says "Couldn't save. Your data wasn't changed." and keeps the user's input.

NFR6 (Tone): No guilt mechanics: no streaks, no "you missed a day", no red failure states. No greetings, exclamation marks or praise. Finish copy is "Finished *X*."; the finish moment is a single ~600ms fill of the spine in its full color, which then fades (FR-33) and never replays; the Book's segment in its Sequence's bar (FR-32) fills and fades with it, as part of the same moment.

NFR7 (Scale, from architecture): Sized for about 500 Books and a few thousand Card notes; the Catalog bookcase renders all ~500 spines in the page with no lazy rows.

NFR8 (Unattended operation): Cataloging and other agent work run with nobody watching, through the agent tools (FR-28): every outcome is machine-readable as the AD-9 success or error object. (Until 2026-11-19 this bound the add-book form's labels; renaming a label is no longer a breaking change, AR23.)

NFR9 (Look and feel): bookvie has its own tab icon, drawn for bookvie: a small shelf of three book spines on a plank, readable at 16×16, in the accent sage, with a lighter fill on a dark tab strip. A Development server shows the same drawing in amber (FR-26).

### Additional Requirements

From ARCHITECTURE-SPINE.md and the TEA handoff. Each line names the source decision, which holds the full rule.

**Persistence and data folder.**
- AR1 (AD-1): One data folder (`--data-dir`, default `~/bookvie-data`); only `store/` reads or writes it.
- AR2 (AD-2): One `library.json`, produced only by `store.serialize()`, committed by temp file, fsync and rename; startup cleanup of leftover temp files.
- AR3 (AD-18): Canonical document shape; `check_invariants()` runs before every commit.
- AR4 (AD-19): Reading fields, the single status function, start and finish rules, and how intents address their target.
- AR5 (AD-11): Spine colors and finish values are stored, never recomputed.
- AR6 (AD-12): Cover decoding, immutable cover names, and the files-then-document-then-cleanup order.
- AR7 (AD-13): `schemaVersion` and one migration chain, run in memory, with a pre-migration backup.
- AR8 (AD-15): Last export in `local-state.json`; UI preferences in browser `localStorage`. Epic 13 adds the upload state group `autoBackup` (AR49), and one writer in `store/local_state`, under its own `threading.Lock`, read-modify-writes only the group it changes and keeps every other key; `Store.record_export` becomes a call to it and `local_state_bytes` goes; a malformed file is replaced with that group alone and the loss logged.

**API contract.**
- AR9 (AD-3): Each user action is one `POST /api/intents/<verb>` that applies every consequence and commits once, or changes nothing.
- AR10 (AD-4): One in-process lock serializes intents, export and restore; views read committed state.
- AR11 (AD-6): The server computes domain numbers and selections; the client only presents them.
- AR12 (AD-7): No optimistic updates; every intent response invalidates all views.
- AR13 (AD-8): Pydantic models are the contract; TS types are generated and checked by `check:api`.
- AR14 (AD-9): One success and failure envelope, an error-code enum, and the refusal codes.
- AR15 (AD-10): Duplicate detection is a 409 refusal with `confirmDuplicate`.
- AR16 (AD-20): Injected `Clock`, local dates, and Measured pace in `domain/`.
- AR17 (Consistency Conventions): Server-minted UUIDs and the naming conventions.

**Export and restore.**
- AR18 (AD-14): Export packaging and when Last export is recorded; restore validation, limits and apply order.

**CLI, process and security.**
- AR19 (AD-5): One server per data folder through a health-checked lock.
- AR20 (AD-16): Loopback bind, port handling, the Host/Origin guard and the SPA fallback.
- AR21 (Consistency Conventions): CLI flags, stderr logging, no outbound network calls except an agent's cover download (AR41). Epic 13 adds the second command `bookvie-dropbox auth` and `serve` (AR44); `bookvie-dropbox` calls only Dropbox and never logs a token.
- AR22 (Stack, Structural Seed): Build into `backend/bookvie/http/static/`, shipped in the hatchling wheel, install with `uv tool install`, Vite dev proxy; React Router 8.5 and CSS Modules over one `tokens.css`.
- AR23 (AD-17): Accessible names are stable, and e2e finds the controls EXPERIENCE.md's table lists by role and that name, with no `data-testid`. Renaming one changes EXPERIENCE.md, the component and the e2e together; no agent depends on them (narrowed 2026-11-19 with FR-2's retirement).
- AR24 (AD-6): The Tiles view is client presentation over the same sorted, filtered array as the bookcase and List. The ribbon reads the view's `finished`; the reading bar shows only when `percent` is not null and fills to `percent`, never recomputed; the tile's accessible name comes from the spine's name builder. Amended by AR104 and UX-DR158 (Epic 20): the ribbon is retired; the FINISHED stamp and the gray follow `finished` through `lib/finishedLook`.
- AR25 (AD-8, AD-12): `ShelfBook.coverFile` is added in the Python model first, then `api:gen`. Tiles load covers from `/media/covers/<coverFile>` at their stored size, lazily.
- AR26 (AD-15, Deferred → Cover thumbnails): The remembered Catalog view gains `tiles`. No thumbnails unless Epic 8's 500-cover check fails; that follow-up would amend AD-12 and AD-14.
- AR27 (AD-15): The Card note panel's Add another choice is a `localStorage` UI preference, `bookvie.cardNoteAddAnother`, read and written by `lib/cardNoteAddAnother` inside try/catch. Off by default and whenever storage is empty, junk or unreadable; never exported, and a restore neither brings nor replaces it.
- AR28 (AD-6, AD-15): `sortBooks(books, key, reversed)` negates only the primary compare; the tie-break chain (title, `createdAt` older first, Book id) never flips. The reversal is its own `localStorage` key, `bookvie.catalogSortReversed`, read and written by `lib/catalogSort` inside try/catch; the format of `bookvie.catalogSort` doesn't change. Not reversed by default and whenever the value is empty, junk or unreadable, or the stored key isn't one of the four; a key change resets it and stores that; never exported, and a restore neither brings nor replaces it. Home's slice reads both keys.

**Development, production and the version (Epic 11).**
- AR29 (AD-16): With `--dev` the defaults are port `8766` and the data folder `~/bookvie-data-dev`, so a development server and the real app run side by side; an explicit `--port` or `--data-dir` still wins, and plain `bookvie` keeps `8765` and `~/bookvie-data`. The Vite dev proxy targets `8766`.
- AR30 (AD-16): With `--dev`, `cli.py` resolves the data folder (symlinks and `..` included) right after parsing and, when it equals the resolved `~/bookvie-data`, prints "bookvie: --dev won't use your real library (~/bookvie-data). Leave out --data-dir to use ~/bookvie-data-dev, or pass a scratch folder." and exits 2, before `instance.py` takes the lock or the store opens. No test touches the real `~/bookvie-data`: they set `HOME` to a temporary folder.
- AR31 (AD-6, AD-8): `GET /api/views/app-info` (`views/app_info`, a Pydantic model, then `api:gen`) returns `{ version, mode: "dev" | "production", dataDir, commit }`. `version` is `bookvie.__version__`; `mode` is `dev` exactly when the server was started with `--dev` and is the only dev signal the client reads, never `import.meta.env.DEV`; `dataDir` is formatted by the server, `~` for the home folder and a full absolute path outside it; `commit` is the short git hash read once at startup and only with `--dev` (`git rev-parse --short HEAD` in the package's source folder), `null` in production and when git or a checkout isn't there, never an error. `/api/health` doesn't change.
- AR32 (AD-7): `app-info` is an ordinary view keyed `['view', 'app-info']`: invalidated after every intent and refetched on window focus. A failed fetch keeps the last data; with no data yet, the shell looks like production and shows no notice.
- AR33 (AD-16, Structural Seed): A dedicated `GET /favicon.svg` route, registered before the SPA catch-all, serves `favicon.svg` (sage) from a production server and `favicon-dev.svg` (amber) from a `--dev` one, as `image/svg+xml` with `Cache-Control: no-cache`. Both files live in `frontend/public/`; the build copies them into `http/static/`, the wheel ships them and the smoke test checks `/favicon.svg`. `index.html` links `/favicon.svg` once and the client never changes it. The Vite dev proxy forwards `/favicon.svg` with `/api` and `/media`.
- AR34 (AD-8): One version: the bundle bakes its version at build time from `frontend/package.json` (a Vite `define`, declared for `tsc -b`); `scripts/release.sh` sets every copy, and a test in `npm run check` fails unless `bookvie.__version__`, `backend/pyproject.toml`, `package.json` and `frontend/package.json` agree.

**Agent tools (Epic 12).** All from AD-21.
- AR35 (AD-21, AD-16): `create_app` builds a fresh `MCPServer` each time and mounts its streamable-HTTP app at `/mcp` exactly (no `/mcp/mcp`, no redirect), before the SPA catch-all, with `mcp` among the server prefixes; its session manager runs in the app's lifespan; stateless with JSON responses; on in production and `--dev`; the intents' 1 MB body cap. `/mcp` is behind the AD-16 guard and `Sec-Fetch-Site` check; the SDK's own Host/Origin check is off (`enable_dns_rebinding_protection=False`), so refusals are AD-16's 403.
- AR36 (AD-21): The tools, exactly: read `get_app_info`, `find_book`, `get_book`, `list_catalog`, `get_card_notes`, `get_home`, `get_stats`; write `start_reading`, `update_page`, `finish_reading`, `pause`, `set_up_next`, `edit_purpose`, `add_card_note`, `edit_card_note`, `mark_side_read`, `unmark_side_read`, `add_book`, `edit_book`; backup `export_backup`; Epic 13 adds `record_backup_upload`, `list_local_backups`, `preview_restore`, `restore_backup` (AR50, AR55–AR57). `delete-book`, `delete-card-note` and `set-spine-color` are never registered; restore is reachable only as `restore_backup`, behind its two gates (amended 2026-11-21: Epic 12's ban on restore is lifted for that tool alone). A test asserts the list (`AGENT_TOOL_NAMES`), and each registered description equals its text in this file (Epic 12, or Epic 13 for AD-22's tools). Epic 19 adds six tools and never registers `remove-sequence` (AR99).
- AR37 (AD-21, AD-8): One validator. A write tool's arguments are its intent's JSON body with the same camelCase keys (`add_book` and `edit_book` add optional `coverUrl`). Each tool advertises an input schema generated from its intent model by alias (plus `coverUrl`, `null` left out where the parser refuses it, no extra properties); the SDK neither validates nor coerces; `parse_*_intent` is the only validator; a test compares each advertised schema with its model.
- AR38 (AD-21, AD-9): Same handler, same answers. The tool body runs in one worker-thread call, passes the arguments to the route's `parse_*_intent` and calls the same handler. Success: the route's `OkResponse` by alias (`ids`, `reachedLastPage`) as structured content, same JSON as text. Failure: `isError` with one text content, the AD-9 `error` object as JSON (`kind`, `code`, `message`, `fields`, `duplicates`); any other exception becomes `couldnt_save`. Read tools return their view model by alias and refuse as their routes do; parsing or refusing they need that lives in `http/api.py` (stats range, not-found) moves into `views/` first; `agent/` never imports `http/api`. A contract test per write tool compares tool and route: stored result and error.
- AR39 (AD-21, AD-3): `edit_book` is a whole edit: its input schema requires every form key (only `removeCover`, `confirmDuplicate`, `coverUrl` optional) and the tool never merges with the stored Book. The stale-tab deviation is accepted for agent edits too.
- AR40 (AD-21): `find_book` (`views/find_book`, a tool only) matches title, subtitle, authors, normalized ISBN and title-word initials ("DDIA") and returns `[{id, title, subtitle, authors, edition, type, role}]`, empty when nothing matches. Every other tool takes `bookId`. Tool descriptions are part of the interface and are fixed by the stories' ACs.
- AR41 (AD-21, AD-12): Cover by URL (`intents/cover_fetch`), in order: take `coverUrl` out; `parse_*_intent` with `has_cover` when it was sent; `edit_book` checks the Book exists; download (before the AD-4 lock); the handler with an `UploadedCover`. Rules: `https` on every hop, redirects by hand (at most 3), every resolved address on every hop global (mapped, 6to4, NAT64, Teredo unwrapped), connect to the checked address with TLS verified against the hostname, proxy variables ignored, `Accept-Encoding: identity`, 30-second deadline, 20 MB cap while streaming, bytes sniffed for JPEG, PNG or WebP. Over 20 MB is `cover_too_large`, any other download failure `invalid_fields`, a handler `cover` refusal is reported on `coverUrl`; nothing is saved. No host allow-list.
- AR42 (AD-21, AD-14, AD-15): `export_backup` (`intents/backup_daily`, with the folder rule in `intents/backup_names`) builds the export zip under the AD-4 lock, releases it, writes `bookvie-backup-YYYY-MM-DD.zip` (date from the `Clock`) atomically (unique temp, fsync, rename replacing the day's file), then records `lastExportAt` and returns `{path, size, createdAt}`; read failure `couldnt_export`, write failure `couldnt_save`. The backup folder follows the data folder: `~/bookvie-backups` for the default `~/bookvie-data`, `~/bookvie-backups-dev` for the default `~/bookvie-data-dev`, a sibling `<data folder>-backups` otherwise; `cli.py` resolves it and passes it to `create_app`; no flag, no retention. Epic 13 (AD-22): an optional `forUpload` argument (true: `lastExportAt` isn't recorded), and the result adds `libraryHash` and `unchangedSinceUpload` (AR49); a non-default data folder whose sibling would be `~/bookvie-backups` or `~/bookvie-backups-dev` gets no backups folder (`backups_dir` is `None`), so only `~/bookvie-data` writes into `~/bookvie-backups` (AR48).
- AR43 (Stack, AD-21): `mcp` 2.3.x and `httpx2` 2.16.x become runtime dependencies, pinned in Story 12.1 after a fresh version check; `httpx` stays dev-only. pytest sets `HOME` to a temporary folder for every test and Playwright's servers get a temporary `HOME`, so no test writes a real backup folder.

**Daily Dropbox backup and agent restore (Epic 13).** All from AD-22 unless named; where `dropbox-backup-plan-2026-11-21.md` differs, AD-22 wins (plan §6).
- AR44 (AD-22, Structural Seed): Two processes. `bookvie_dropbox` (`backend/bookvie_dropbox/`, console script `bookvie-dropbox` with `auth` and `serve`) ships in the same wheel (`packages = ["bookvie", "bookvie_dropbox"]`; the smoke test checks the `bookvie-dropbox` command). It is a stdio MCP server Claude Code starts, added as `bookvie-dropbox` with `--scope user` and the command's absolute path. It calls only Dropbox, touches only backup files (writes only `from-dropbox/` inside a backups folder), never a data folder, never calls bookvie, logs to stderr and never logs a token. `bookvie` never imports `bookvie_dropbox`, `dropbox` or `keyring`; `bookvie_dropbox` never imports `bookvie`; `backend/tests/test_layers.py` enforces both. They meet only in the skills, through files in a backups folder.
- AR45 (AD-22): Copied contracts, once on each side, a test comparing the two copies: the daily-name regex `^bookvie-backup-(\d{4}-\d{2}-\d{2})\.zip$` with a valid calendar date (every unit that selects, counts, prunes, lists, downloads or accepts a daily backup matches it; a non-matching name is never counted or deleted); the folders `~/bookvie-backups`, `~/bookvie-backups-dev` and their `from-dropbox`; the cause enum (AR47); the Dropbox content hash (SHA-256 over the SHA-256 of each 4 MiB block, stdlib only).
- AR46 (AD-22): Dropbox scope and sign-in. An App-folder Dropbox app; backups in `/Apps/bookvie/.backups/`. `bookvie-dropbox auth` runs OAuth with PKCE (app key a constant in `bookvie_dropbox`, no secret) through a loopback redirect on a fixed registered port, and stores the refresh token only in the macOS Keychain through `keyring` (service `bookvie-dropbox`, account `refresh-token`). The SDK refreshes access tokens; a refused refresh, or a Keychain read that fails or is denied, is cause `dropbox_signin`. No token in any tool result or log. The seam is `build_server(connect=…)`, whose `connect()` returns the SDK's `dropbox.Dropbox` (there is no `DropboxApi` wrapper; Epic 13 retro item 89); tests pass a fake SDK client and never touch the network or the real Keychain.
- AR47 (AD-22): Dropbox tools, and no others (no delete tool, nothing outside `.backups`). `upload_backup(localPath)` accepts only a regular file with a daily name directly in the resolved `~/bookvie-backups/` (no `..`, no symlink out; anything else refused before any network call, so a dev or scratch backup never uploads); a chunked upload session finished directly to the final name with `WriteMode.overwrite` and `client_modified` = the backup time in UTC, each request carrying Dropbox's per-request content hash; then it checks the returned `size` and `content_hash` against the bytes sent (reworded 2026-11-23, Epic 13 retro item 89); only then deletes the oldest daily backups beyond 3 by the date in the name, never the name it just wrote; a failed upload deletes no older backup and returns its cause, and a mismatch found after the finish has already replaced that day's copy; a delete that fails in the prune after the check still returns the upload, with the `copies` it left, only the names it `deleted`, and `pruneFailed`, while a listing that fails there is `other`, since the count isn't known (Epic 13 retro item 91, 2026-11-23); keep fixed at 3, no argument; returns `{name, copies, deleted, contentHash}`, plus `pruneFailed` when the prune didn't finish. `list_backups()` returns the daily backups in `.backups` with time, size and `content_hash`. `download_backup(name, target)` takes only a daily name, `target` `bookvie` or `bookvie-dev` picks that folder's `from-dropbox/`, writes atomically (temp, fsync, rename) only once `content_hash` matches (a mismatch leaves no file), returns the local path; failures `dropbox_signin`, `download_incomplete`, `other`. Causes, one closed enum shared by `upload_backup` and `record_backup_upload`: `dropbox_signin`, `upload_incomplete` (mismatch, failed chunk, timeout), `dropbox_full`, `backup_write`, `other`.
- AR48 (AD-22, AD-20, amends AD-21 Backup): Backup time is one instant from the injected `Clock`: `build_export(store, now)` stamps the zip's `library.json` entry with `clock.now()` (its `date_time` and a 0x5455 extended-timestamp field with the UTC instant), and the daily name, `createdAt` and a safety copy's name use that same `now`; every tool reports a backup's time as ISO-8601 with an offset, and `bookvie_dropbox` reads it from that zip entry. Backups folder: a data folder that isn't one of the two defaults but whose sibling rule would give `~/bookvie-backups` or `~/bookvie-backups-dev` gets `backups_dir = None`.
- AR49 (AD-22, AD-15): Upload state in `local-state.json`: `autoBackup: {lastReport: {outcome: "uploaded" | "skipped" | "failed", at, cause?}, lastOk: {at, outcome}, lastUpload: {at, backupAt, name, copies, libraryHash}}`; `at` from the `Clock`, never from the agent; a failure replaces only `lastReport`, a skip also `lastOk`, an upload all three. Unchanged: the fingerprint is the SHA-256 of the backup's `library.json` bytes; `export_backup` returns `libraryHash` and `unchangedSinceUpload` (equal to `lastUpload.libraryHash`); bookvie compares, the skill only branches. `export_backup({forUpload: true})` doesn't record `lastExportAt`: a backup run never moves "Last export", an export never moves `autoBackup`, a restore touches neither.
- AR50 (AD-22, AD-9): `record_backup_upload({outcome, path?, copies?, contentHash?, cause?})`, a tool-only bookvie writer. `uploaded` needs `path` (a daily backup in this server's backups folder), `copies` and `contentHash`; bookvie checks the zip at `path` still has that Dropbox hash and stores its `library.json` hash itself. `failed` needs `cause`; `skipped` needs neither. A broken argument is `invalid_fields`; a write failure `couldnt_save`.
- AR51 (AD-22): The `bookvie-backup` project skill: `get_app_info`, stopping with nothing recorded on a `--dev` server, unreadable app info or an older bookvie; `export_backup({forUpload: true})`; unless `unchangedSinceUpload`, `upload_backup`; then exactly one `record_backup_upload` (skip and failure too). Uses only `mcp__bookvie__` and `mcp__bookvie-dropbox__` tools. It runs by hand in an interactive session and may start bookvie as the other skills do.
- AR52: *(Removed 2026-11-23: no scheduled job; see `sprint-change-proposal-2026-11-23.md`.)*
- AR53: *(Removed 2026-11-23: no scheduled job; see `sprint-change-proposal-2026-11-23.md`.)*
- AR54 (AD-22, AD-6, AD-20): The Dropbox backup line's data in `views/backup`: `dropboxBackup: {state, reportAt, lastUploadAt, copies, cause}`, with `state` one of `dev`, `none`, `uploaded`, `skipped`, `failed`, computed on the server from `local-state.json`'s upload state: `dev` on a `--dev` server; `none` when there is no report, or the state is missing or unreadable; otherwise the latest report's outcome. `lastUploadAt` is the upload's `backupAt`. The client only formats. No probe, no 26-hour rule. (Until 2026-11-23 this was the five-state auto-backup line with a launchd probe.)
- AR55 (AD-22, AD-14): Restore files. `preview_restore` and `restore_backup` take a `path` that must resolve to a regular file directly in this server's backups folder with a daily name or a safety-copy name (`bookvie-pre-restore-<YYYY-MM-DDTHHMM>.zip`, then `-2`, `-3`…), or directly in its `from-dropbox/` with a daily name; any other path, `..` or a symlink out is 422 `restore_outside_backups` (no `fields`) before anything is read. `list_local_backups()` (read tool) returns the daily backups, safety copies and `from-dropbox/` files, newest first, each with `path`, `kind` (`daily`, `safety`, `from_dropbox`), backup time, size and Dropbox content hash. `preview_restore(path)` takes the lock, stages and validates, applies nothing, and returns the backup's time and counts (Books, Card notes, covers), the current library's counts, the titles of Books whose ids are in the current library and not the backup, and the number of such Card notes on any Book; its refusals are AD-14's codes.
- AR56 (AD-22, AD-21): Gates. Gate 1 is Claude Code's `ask` permission rule on both `restore_backup` names in user settings (the guide's setting; bookvie can't see it). Gate 2 is MCP 2026-07-28 elicitation over the stateless JSON mount: a connection below 2026-07-28 (`ctx.protocol_version`) or a client without form elicitation (an empty `elicitation` object counts as form) is `unsupported`, checked first. A call without input responses computes the preview and returns an `InputRequiredResult` with one form elicitation whose message is EXPERIENCE.md's confirmation text and a `requestState` bookvie seals by hand (no SDK `RequestStateBoundary`): a process nonce and a single-use nonce plus `{resolved path, archive SHA-256, current library.json SHA-256, expiry 5 minutes}` under HMAC-SHA256 with a per-process key. Only an explicit accept on a valid token goes on; anything else is 409 `restore_not_confirmed` with `reason`: `declined`, `cancelled`, `unsupported`, `expired` (expiry passed, or unknown process nonce after a restart), `changed` (bad MAC, nonce reused, a retry whose `path` resolves elsewhere, or a moved library or archive hash), and nothing changes.
- AR57 (AD-22, AD-4, AD-12, AD-14): Apply, in one hold of the store lock: read the file once into the staging spool, whose SHA-256 must equal the sealed hash (`changed` otherwise), then stage and validate (a refusal writes nothing); write the safety copy with `write_export_zip` and the atomic file write (never `build_export`, `write_backup` or `record_export`; failure is 503 `safety_copy_failed`, kind `couldnt_save`, and nothing is restored); run `apply_staged` in the AD-12 order. Lock-free cores: `intents/export` gets `write_export_zip(store, out)` (wrapped by `build_export`), `intents/restore` splits into `stage_and_validate` and `apply_staged` (wrapped by `restore()`); each expects its caller to hold `store.lock`; a test with a timeout proves `restore_backup` finishes. Success returns `{restoredFrom, backupTime, safetyCopy}`; refusals equal the route's (a contract test compares tool and route); `local-state.json` stays byte-identical. `POST /api/intents/restore` doesn't change. Safety copies and `from-dropbox/` files are never pruned or uploaded.
- AR58 (AD-22): The `bookvie-restore` project skill: lists both sources (`list_local_backups`, `list_backups`, one row per content hash), suggests the newest and never picks; downloads a Dropbox pick; shows `preview_restore`; asks in the chat (not a gate); calls `restore_backup`; reports the outcome and the safety copy; gives the terminal-CLI advice only for `reason: unsupported`; never retries a refused or unconfirmed restore by itself; uses `bookvie-dev`'s tools and `download_backup` target `bookvie-dev` when asked to work on development.
- AR59 (AD-9): New error codes: 422 `restore_outside_backups`; 409 `restore_not_confirmed`, whose error object also carries `reason` (the one code with that key); 503 `safety_copy_failed` (kind `couldnt_save`). Each has an API or tool test (TR7).
- AR60 (Stack): `dropbox` 12.2.x and `keyring` 25.7.x, `bookvie_dropbox` only, pinned after a fresh version check; `mcp` 2.3.x supplies `InputRequiredResult` and the stdio server. Every test's `HOME` is temporary and `_on_the_machine` refuses any lookup or connection off the machine.
- AR61 (plan D12, Consistency Conventions → Testing): Docs ship with the code. `docs/dropbox-backup.md` (setup, how it works, troubleshooting, restoring) grows story by story, each story adding the docs for what it introduces as ACs; README → Agent tools gets a short "Backup to Dropbox" paragraph linking to it, and README → AI skills lists both skills. A pytest parses the guide's code blocks and checks each `bookvie`/`bookvie-dropbox` subcommand and flag against the CLI, and that every failure cause of the Dropbox backup line has a troubleshooting entry with its exact wording. The setup is checked by Oleg following it from scratch.

**Card note boxes (Epic 14).** From AD-6, AD-7 and AD-15 as updated on 2026-11-24; where `card-note-boxes-plan-2026-11-23.md` differs, the spine wins (AD-7 supersedes the plan's "router state" for the text).
- AR62 (AD-6, AD-11): The `card-notes` view's groups and its scope each carry `spineColor`, the Book's stored resolved color (AD-11) as stored; the scope carries it even when the scoped Book has no notes. `get_card_notes` returns the view as is, so it carries `spineColor` too. No other server change, no data change, no backup format change; `frontend/src/api/generated/schema.d.ts` is regenerated with `npm --prefix frontend run api:gen` and `check:api` compares it byte for byte.
- AR63 (AD-6): The Card notes page's Boxes and List render the view's groups in the view's order (title key, then Book id) and neither sorts. A Card note box's front and the open box strip use `spineColor` exactly, read or unread, never the `spine-unread-*` colors. One matcher in `lib/cardNotes.ts` decides what matches for the List's filter, the open box, each box's "M of N" and the shelf sentence's totals. The pile's height step, the count line's totals (a sum over the loaded groups), each box's accessible name and the match counts are computed in `lib/cardNotes.ts`, not in the page. One Book's box is `components/CardNoteBox`.
- AR64 (AD-15): The Card notes view is a UI preference in `localStorage` as `bookvie.cardNotesView`, `"boxes"` or `"list"`, read and written by `lib/cardNotesView.ts` inside try/catch like `lib/catalogView.ts`. A missing or junk value, or a read that throws, means Boxes; a failed write keeps the choice for the visit. It is never exported, and a restore neither brings nor replaces it.
- AR65 (AD-7): Carried Card notes search. The text lives only in React state of the route component `CardNotesPage`: never in the URL, in storage or in `history.state`. The page's body is keyed by `location.key` (a fresh view query without placeholder data, fresh pile, panels, pending count and focus maps), and each `location.key` change scrolls to the top (`behavior: 'auto'`) before the `h1` takes focus. Router state, built by the page, carries only a carry marker and, on a box link's push, `openedFrom` (the shelf entry's `location.key`, `"default"` included); the "In *X*" chip's push carries the marker; the marker is ignored on mount. The text is kept on a `location.key` change in two cases only: a PUSH carrying the marker, and a POP that lands on the `openedFrom` of the entry just left. Everything else starts empty (nav REPLACE, other links, Forward, other POPs, a reload, an arrival from another route); a bfcache restore keeps the page as left; while the view has no groups the text is dropped; switching Boxes ⇄ List is no navigation and keeps the text. The page decides during render (never in an effect, never by writing a ref in render), keeping the last handled `{ key, state }` in React state updated with the text in the same render (`HomePage`'s hand-off pattern); a unit test runs the decision under `<StrictMode>`. A carried search is announced once, from the new entry's view once it is `ready` and after the `h1` has focus, by an effect that cancels on cleanup.

**Catalog Publisher filter (Epic 15).** From AD-6 and AD-8 as updated on 2026-11-25; where `catalog-publisher-filter-plan-2026-11-25.md` and the spine differ, the spine wins.
- AR66 (AD-6, AD-8): The catalog view's `ShelfBook` carries `publisher`, the Book's stored, trimmed value, added in Python first, then `api:gen`. The Publisher chip compares it ignoring case like Language and Tag: each value once, keyed by `toLocaleLowerCase`, labelled with its first spelling in library order. The list is ordered by the value's Book count in the whole catalog view, most first, then collator order, and each value carries that count; the count and the order never depend on the other filters or Search titles. Within Publisher, values combine with OR; with the other groups and Search titles, with AND. `liveFilters` drops checked publishers that no Book has any more. Page state only, like every chip: never stored, never applied to Home's slice or the finished meter.

**Favourite Books (Epic 16).** From AD-3, AD-6, AD-7, AD-8, AD-9, AD-13, AD-18 and AD-21 as updated on 2026-11-25 (`6d86325`); where `favourite-books-plan-2026-11-25.md` and the spine differ, the spine wins (D1's default, D7's optimistic star).
- AR67 (AD-18, AD-13): Each Book stores `favourite`, a bool required in the store model with no default, like every field; no `check_invariants()` rule. `schemaVersion` goes from 3 to 4 with one migration step that sets `favourite: false` on every Book; `store/migrations` `CURRENT_VERSION` and `domain/model` `SCHEMA_VERSION` both become 4. A version 4 file or archive without `favourite` is refused (`restore_invalid` on restore); a library or backup from before Epic 16 loads and restores with no Book starred.
- AR68 (AD-3, AD-9, AD-18): `POST /api/intents/set-favourite`, multipart with a JSON `intent` part `{bookId, favourite}`, sets the value it is sent and never toggles. It is the only writer of `favourite`: `add-book` stores `false`; `edit-book` and every other intent keep the stored value. `favourite` is not an Edit form field, so it is never in the `book` view's `editForm` or `edit_book`'s input. Setting the current value is a 200 no-op that commits nothing (`store.UNCHANGED`), checked after `book_not_found` (409).
- AR69 (AD-6, AD-8): `ShelfBook` carries `favourite` (so the catalog and home views do) and `BookDetailView` carries it, as stored; added in Python first, then `api:gen`. Book detail, Tiles, List, the Bookcase, the Spine popover and Home's slice all read that one field.
- AR70 (AD-6): The Favourites chip (`lib/catalogFilter.ts`, `components/FilterChips.tsx`) is a lone on/off toggle that keeps only Books whose `ShelfBook.favourite` is true and counts as its own group for the AND rule with every other group and Search titles. `liveFilters` never turns it off: with nothing starred it stays on and the catalog shows its empty state. It counts as a filter for "Clear filters", which turns it off, and for the empty state. Page state only: never stored, reset when Catalog unmounts or a Book is added, never applied to Home's slice or the "X of Y finished" meter. When an unstar with the chip on hides that Book, `pages/CatalogPage` owns what follows, never the star's own flow or `useSpinePopover`'s fallback: once the refetched view renders, it moves focus to the next shown Book in sort order, else the previous, else Search titles, and announces the star line and the match count as one message.
- AR71 (AD-6): `spineNames` ends a starred Book's name with ", favourite", after the status. Twins are found on the name without it, so starring one Book never renames another. Tiles use the same builder, so the bookcase, Home's slice and Tiles give a Book the same name.
- AR72 (AD-7): No optimistic star. It changes only once `set-favourite` succeeds and the views have refetched; a failure leaves it as it was, with nothing to roll back.
- AR73 (AD-21): `get_book`, `list_catalog` and `get_home` carry `favourite` because they return their views as they are. `set-favourite` is never registered as a tool (`AGENT_TOOL_NAMES` doesn't change; the never-registered probes name `set_favourite`). Every tool description stays as Epic 12 fixed it; `find_book` neither returns nor matches `favourite`. Accepted gap: `preview_restore` doesn't report stars a restore would lose (spine Deferred).

**Stats finished books (Epic 17).** From AD-6, AD-7, AD-8, AD-11 and AD-21 as updated on 2026-11-27 (`bbf1789`); where `stats-finished-books-plan-2026-11-27.md` and the spine differ, the spine wins.
- AR74 (AD-6, AD-8, AD-11): `StatsView.finishes`: one `StatsFinish` per finished Reading the books count counts, so the rows always add up to `books`: `{ readingId, bookId, title, firstAuthor, authorCount, coverFile, spineColor, finishDate, finishedPages, rating }`, read as stored (`rating` null when unrated, `coverFile` null without a cover). `readingId` is the row's key, since one Book can finish twice on one day. `finishedPages` is a whole number: a stored null is sent as 0, as the counts already do, so a bar's rows add up to its pages. Side read marks are never in it. Order: `finishDate` newest first, then the server title key, then Book id, then the Readings' stored order. No paging: All time sends every finish; with no finishes it is `[]`. Added in Python first, then `api:gen`.
- AR75 (AD-6): The Stats finished list (`components/StatsFinishedList.tsx`, `lib/stats.ts`) renders the view's `finishes` in the view's order and never sorts or counts them. Everything under the range picker (numbers, bars, heading, list) renders from the one shown view and the range it was fetched for, never the address's range: while `keepPreviousData` shows the previous range's view, no bar is a button and the list isn't narrowed. A `period` is valid only when it equals the `period` of a bucket in the shown view with at least one book; only then does the list narrow, to the finishes whose `finishDate` starts with it; the heading's and the announcement's count is that bucket's `books`, never a count of rows. The heading, the row's `aria-label` and the announcements are built in `lib/stats`; the author line is the catalog's (`firstAuthor`, "and N others"), the stars are Book detail's (`lib/bookDetail` `starsLabel`), and a missing or failed cover gets the read typeset cover with no text. The image is the stored cover, loaded lazily. With no finishes there is no list. Amended by AR101 (Epic 20): each finish carries the Book's current `percent` for its re-ink.
- AR76 (AD-6): The Stats address. The committed range and the selected bar live only in the URL's search (`range`, `from`, `to`, `period`), never in storage; AD-15 is unchanged. `lib/stats` parses the address into `{ range, from, to, period }` and builds the whole search; `pages/StatsPage` reads it with `useSearchParams`, and every write replaces the whole search (never a merge) with AD-7's same-page marker, built once per user action. A plain `/stats` is This year with no bar and isn't rewritten until the first change. Custom's From and To text is page state seeded from the address; the address is written only for a complete range in order (after the silent swap) with dates the server accepts (`views/stats` `IsoDate`); until then the address, view and list keep the last committed range, and pressing Custom with empty fields writes nothing. Arrival (mount and every non-marker location change) gets the fallback: an unknown `range` or a Custom without two valid dates is This year with no `period`, a reversed Custom is put in order, and the address is replaced with what the page shows. The `period` is checked only against a settled view (`useStatsView` reports `fetching`; a failed refetch's kept copy counts as settled); whenever no bucket with books matches it, the bar is released, the list widens and the address is replaced, with no message, and if that took focus away, focus moves to the chart's Tab stop, else the `h1`. The `period` is never sent to the server. Changing the range (a preset or a committed Custom range, by the person) clears `period`; a preset's dates moving to a new local day doesn't. Stats announces only after the person's own press; `StatsPage` owns every announcement, `StatsBars` and `StatsFinishedList` none.
- AR77 (AD-7): Same-page address replace. A page that keeps its state in the address replaces it with a router-state marker from `lib/page`; only Stats does. A change is a same-page replace only when its navigation type is REPLACE and it carries the marker (ignored on mount, PUSH and POP); one `lib/page` function decides it, and `PageHeading`, `StatsPage`'s page key and scroll all call it. For a same-page replace `PageHeading` doesn't take focus and the page doesn't scroll; the `main.tsx` subscription stays subscribed and calls `markNavigated` only on a change that isn't one. Every other change is a route change: `StatsPage`'s body gets a new key (fresh roving Tab stop, no announcement) and scrolls to the top (`behavior: 'auto'`) before the `h1` takes focus, Back from a Book included. The Stats nav link (`components/AppShell.tsx`) replaces while the path is `/stats`, so from any Stats address it resets to a plain `/stats` without adding a history entry.
- AR78 (AD-6): Stats bars from story 17.2 (`components/StatsBars.tsx`). The chart is a `group` named "Finished by month" or "Finished by year", no longer `aria-hidden`; each bucket with at least one book is a toggle button with `aria-pressed`, named from the bucket in `lib/stats` ("March 2026, 3 books, 912 pages"), and the chart is one roving Tab stop. An empty bucket is drawn but isn't a button. At most one bar is selected; changing the range releases it and forgets the last focused bar. The visually hidden table (Period, Books, Pages) stays, with every bucket.
- AR79 (AD-21): `get_stats` returns the stats view as is, `finishes` included. Epic 17 changes only `get_stats`'s description, whose text is then Epic 17's in this file (Story 17.1); `backend/tests/agent_client.py` `_parse_descriptions` learns to read it there, as Story 13.3's `export_backup` replaced its Epic 12 line. `AGENT_TOOL_NAMES` doesn't change; no tool is added.

**Recent use (Epic 18).** From AD-4, AD-6, AD-8, AD-15, AD-20 and AD-21 as updated on 2026-11-29 (`6c75615`); where `home-recent-use-plan-2026-11-29.md` and the spine differ, the spine wins.
- AR80 (AD-6, AD-8): `views/shelf` `_slice_priority`. `HomeView.slicePriority` lists every Book: its head (the Main book if any, then Up next if any, so 0 to 2 ids) followed by every other Book by its last touch, newest first, ties by the server title key, then the Books' stored order in `books` (today's finishes tie by Book id; 18.1 replaces that). A Book's last touch is the latest of every Reading's `lastProgressUpdate`, `startDate`, `pausedAt` and `finishDate`, every Card note's `createdAt`, the Book's `createdAt` and, from story 18.2, its `recentEdits` stamp; a date-only value is 00:00 that day in the server's local zone, and times compare as instants. `HomeView.lastTouched` is `{"<bookId>": "<ISO-8601 with offset>"}` for exactly the ids after the head, so `slicePriority` = head + `lastTouched`'s keys, each id once. A stamp naming an id not in the library, or one that isn't a valid time, is ignored. Both fields go into Python first, then `api:gen`. In 18.1 a finish made from Book detail has only its `finishDate`, so it counts from 00:00 until 18.2 stamps it.
- AR81 (AD-6): Home's run (`lib/slice`, `pages/HomePage`, `pages/Bookcase` slice mode). The head (the ids not in `lastTouched`) keeps its places; every other Book gets the later of its `lastTouched` and, from story 18.3, its recently viewed time, and those are sorted newest first with a stable sort, so equal times keep the server's order. Times are parsed with `Date.parse` and compared in milliseconds, never as strings. The client never derives a touch. It packs the run into rows as the bookcase does and keeps the first 3 rows; ids not in the view are ignored. Home no longer reads `bookvie.catalogSort` or `bookvie.catalogSortReversed`, and filters never apply. The arrow keys follow the run; focus when a refetch moves or drops a spine follows EXPERIENCE.md (UX-DR118), in `pages/Bookcase` and `lib/useSpinePopover`.
- AR82 (AD-15, AD-4, AD-20): Edit stamps, story 18.2. A third `local-state.json` group, `recentEdits`, `{"<bookId>": "<ISO-8601 with offset>"}`. `intents/commit` is the one place that stamps: `commit(store, change, new_files, *, touch, clock)` takes the acted-on Book's id (the intent's `bookId`; `add_book` passes the id it mints; `delete_book` passes none; a start that pauses the previous Main book stamps only the started one) and the request's Clock; intents that take no Clock today get the app's Clock through their route and tool, never a `SystemClock` of their own. `Store.apply` reports whether it committed; a change returning `UNCHANGED`, or whose result equals the current library, writes nothing and stamps nothing. The stamp is written after the commit and before the intent answers, outside `commit`'s error mapping and the AD-4 lock, through `LocalStateWriter`; any failure is only logged. The writer keeps the later of the stored and new time per id, drops ids not in `store.library` on each write, and never replaces a malformed or unreadable file (it logs and skips, so `lastExportAt` and `autoBackup` survive). Export and restore never write the group; restore leaves it as is. `views/shelf` reads it once per view with `read_group`; a missing or damaged group reads as empty. The AD-15 test that records an upload, an export and an upload also records a stamp, and all three groups survive.
- AR83 (AD-15): Recently viewed, story 18.3. Browser `localStorage` `bookvie.recentlyViewed`, `{"<bookId>": "<ISO-8601>"}`, written as `new Date().toISOString()` through `lib/recentlyViewed.ts`, in `lib/catalogView.ts`'s try/catch style. `pages/BookDetailPage` records a view once per page key (AD-7's `useNavigatedHere`) when it shows a loaded Book: each navigation, Back and Forward included, and a reload; never a refetch on the same key, never a Book that can't load. No server call; not library data, not exported, never seen by an agent. A read that throws, a value that isn't an object, or an entry whose value `Date.parse` can't read as a finite time is ignored entry by entry. Home rewrites the key without ids not in its view, only from a view fetched since it mounted, and only when it actually drops an id: a missing key or one with nothing to drop is never written, so the storage-key leaves that visit Home keep their before-and-after reads.
- AR84 (AD-20): Recency tests. `FakeClock.now()` stays local noon on the fake day, so touches made inside one test tie. Tests that assert recency seed the earlier touches with explicit times (in the `LibraryBuilder` library or a seeded `local-state.json`), and a test comparing a browser view with a server touch sets `page.clock` to an explicit instant on the fake day, before or after noon on purpose.
- AR85 (AD-21): `get_home` returns the home view as is, so an agent sees `slicePriority` and `lastTouched` but never a browser's views. No tool is added, `AGENT_TOOL_NAMES` doesn't change, and every tool description stays as it is. Tests that an agent's change moves a Book use tools that exist; starring, Spine color and deleting a Card note have none and are tested through their UI routes.

**Reading sequences (Epic 19).** From AD-3, AD-6, AD-7, AD-8, AD-9, AD-13, AD-15, AD-18, AD-19, AD-21 and AD-22 as updated, and AD-23 as added, on 2026-12-18 (`a16fc4e`); where `reading-sequences-plan-2026-12-18.md` and the spine differ, the spine wins (AD-23's "Which story ships what" replaces the plan's split of progress and the next Book across stories).
- AR86 (AD-18, AD-13): Stored sequences, story 19.1. `library.json` gains a root `sequences`, each `{ id, name, bookIds[] }` and nothing else: in creation order, which is the order shown (a new one is appended, a rename keeps its place); `bookIds` is the reading order. Required in the store model with no default. No Book field, progress, next Book or date is stored. `check_invariants()`: unique sequence ids; `name` non-blank, trimmed and unique under `casefold()`; every `bookIds` entry references an existing Book; no Book twice, in one sequence or across them. Startup and restore share `validate_document`, so both refuse a file that breaks one. `schemaVersion` goes from 4 to 5 with one migration step that adds `sequences: []`.
- AR87 (AD-23, AD-3): Six intents, and only they and `delete-book` change `sequences` (restore replaces it with the library); all in `intents/sequences`, multipart with a JSON `intent` part. `create-sequence` `{name, bookIds}` appends a sequence with those Books in that order (`bookIds` required, may be empty) and answers `ids.sequenceId`; `rename-sequence` `{sequenceId, name}` (changing only the case of its own name is allowed); `add-to-sequence` `{sequenceId, bookId}` puts the Book at the end; `remove-from-sequence` `{sequenceId, bookId}` takes it out of that sequence only, never out of one it has moved to; `reorder-sequence` `{sequenceId, bookIds}` sends the whole order; `remove-sequence` `{sequenceId}`. None changes a Book, a Reading or a pointer. `delete-book` drops the Book from its sequence, which stays even when that empties it.
- AR88 (AD-23, AD-9): Their answers and refusals. `create-sequence` and `add-to-sequence` take a Book out of the sequence it was in and put it in the new one in one commit, and answer `movedFrom: [{bookId, sequenceId, name}]` in the order sent, left out when none moved; "Moved from *X*." is worded from that answer only. Checks, in order, inside the commit: 409 `sequence_not_found` ("This sequence isn't there anymore."), 409 `book_not_found`, the no-ops, then the fields. An empty name is 422 on `name`, a repeated id in `create-sequence`'s `bookIds` is 422 on `bookIds` (both reported together), and another sequence's name under `casefold()` is 409 `sequence_name_taken` with `fields` on `name`. `reorder-sequence` is the one intent with a precondition: unless `bookIds` holds exactly the sequence's Books now, each once, it is 409 `sequence_changed` and nothing changes; an order changed elsewhere with the same Books is last-write-wins. No-ops, 200 with nothing committed: adding a Book already in that sequence (it keeps its place), removing one that isn't in it, the current order, the current name, and removing a sequence already gone (`remove-sequence` has no refusal).
- AR89 (AD-23, AD-6): Counting, in `domain/sequences` and nowhere else. A Book is finished when any of its Readings is (`views/shelf` `_finished` calls the domain's rule from 19.1). Its pages read are all its pages (as they are now) when finished, else its current Reading's `currentPage`, else 0. A sequence's pages, pages read and finished Books are the sums; its percentage is `domain/progress` `percent` (null with no Books); its pages left are pages minus pages read; its next Book is the first one not finished. Nothing is stored, so a Pages edit or a re-read shows by itself.
- AR90 (AD-23, AD-6, AD-8): One view. `GET /api/views/sequences` returns `{ sequences: [{ id, name, books, booksFinished, pages, pagesRead, percent, pagesLeft, nextBookId }], measuredPace }`, sequences and Books in stored order; each Book row is `{ id, title, firstAuthor, authorCount, pages, pagesRead, coverFile, spineColor, finished, role, currentPage, sideRead }` with `ShelfBook`'s values and meanings. The Sequences page, an open sequence, Home's pane, the Add to sequence dialog and `list_sequences` all read it; no other view carries progress or rows. `ShelfBook` and the `book` view carry `sequence`, `{ id, name, place, bookCount }` (`place` from 1) or null. Python first, then `api:gen`. Amended by AR101 (Epic 20): each Book row adds `percent`.
- AR91 (AD-22, FR-30): Lost sequences in a restore, story 19.1. `RestorePreview` adds `sequencesAddedSince`: the names of the sequences whose ids are in the current library and not in the backup, in stored order; one in both, renamed or with other Books since, isn't named, and the counts don't count sequences. `confirmation_text` (`agent/restore_gate`), the `bookvie-restore` skill, the Backup page's dialog and `docs/dropbox-backup.md` carry EXPERIENCE.md's wording, so no release can drop a sequence unnamed.
- AR92 (AD-7): Sequence saves on the open sequence. Nothing is optimistic: a moved, added or removed Book shows only after the save and the refetch, and a drop never reorders the list early. One save at a time: from a press until its save has answered and the refetch has settled, further moves, drops, **Remove**, **Add** and **Move here** on that page are ignored (wider than EXPERIENCE.md, which names only a move being saved; the spine wins); if the save succeeded but the refetch failed, they stay off until a later fetch succeeds. A drop builds its `bookIds` from the list as shown at the drop; if the dragged Book has left it by then, nothing is sent. Not found: `/sequences/:sequenceId` shows the not-found page only when a `sequences` fetch that succeeded after the page mounted lacks its id, never from a cached copy or a failed refetch, nor while the page's own `remove-sequence` is out; its dialogs are hosted outside the content the not-found page replaces. The Add to sequence dialog waits for a `sequences` view fetched after it mounted, reads the Book's current sequence from that view, and its options follow later refetches; its "Choose a sequence." is the client's own copy, since with nothing chosen there is no intent to send.
- AR93 (AD-6, AD-23): The client's half, `lib/sequences`: segment widths from each Book's `pages` and fills from `pagesRead`, the numbers line, the bar's value text, a Book's status words, a card's line, and Add a Book's title search over the catalog view, which reads each Book's `sequence` to choose **Add**, **Move here** or no button. It never adds up pages, counts finished Books or picks the next Book. The Quick pace calculator takes the sequence's `pagesLeft` and the view's `measuredPace`. Drag is built on the browser's own features with no drag library, and a drop sends the same `reorder-sequence` as **Move up** and **Move down**.
- AR94 (AD-15): No touch. The six sequence intents pass `commit` no touch, so nothing is stamped, and a finish that fills Up next stamps only the finished Book.
- AR95 (AD-23): Home's pane, story 19.2. `HomeView.currentSequenceId` is the Main book's sequence, or with no Main book the Up next Book's, else null. The pane takes only which sequence to show from the home view, and everything it shows, the place included, from the `sequences` view. While that view is loading, has failed with no data or lacks the id, the pane isn't rendered, with no line of its own, and the rest of Home is unaffected.
- AR96 (AD-7): The finish visit on Home, story 19.2, only for a Main book that is in a sequence (after any other finish the pane follows `currentSequenceId`). The hold: it starts when Home's page field sends a save of the last page, not when the dialog opens; from then until the finish moment takes over, the pane stays on that Book's sequence and the Book's segment keeps the page saved before, while every number follows the view. It ends with the fill, on Cancel or Esc, or as soon as no Finish dialog will open (a failed save, a dropped or unloadable dialog); a last-page start holds nothing. One carrier: the opener gives the start page to the Finish dialog, and every Main finish, from Home or Book detail, hands it on in `FinishedState` as `fromPage`, beside `fromPercent`. The visit starts at the history entry **Done** makes, lives in `pages/HomePage` React state, and ends when Home unmounts, the entry changes or the home view has a Main book; it doesn't resume, and a reload replays nothing. Two views, one moment: the fill, the ring and the announcement wait until the `sequences` view is settled as well as the home view, the spine and the segment drawn at the fill they start from, never full; focus moves and the hand-off clears as soon as the home view is in. If the `sequences` fetch failed, the spine plays alone and the announcement leaves the sequence out; once started, a later refetch doesn't stop it. Amended by AR107 (Epic 20): a re-read's segment holds its re-ink at `fromReinkPercent`, and so does its spine on Home's slice, in a sequence or in none (Epic 20 retro item 135).
- AR97 (AD-18, AD-19, AD-13): Chosen by hand, story 19.3. `library.json` gains `upNextChosenByHand`, required with no default, false when `upNextBookId` is null (an invariant). `schemaVersion` goes from 5 to 6 with one step that sets it true exactly when `upNextBookId` isn't null. Only `domain/up_next` assigns `upNextBookId` and the flag, and always both; `start-reading`, `pause`, `set-up-next`, `finish-reading` and `delete-book` go through it. True only when `set-up-next` put the Book there or was used on it while it was there, through the app or a tool. A Main book that a start or a pause puts there isn't chosen; a start that leaves Up next as it is keeps the flag. `set-up-next` for the Book already Up next commits the choice when it wasn't chosen, and stays the no-op when it was. The `book` view carries `upNextChosenByHand`, true only for the Up next Book when it was chosen; the press on a parked Book settles when it turns true, since `role` doesn't change (`lib/useDetailSetUpNext`). (Amended 2026-12-19, Epic 19 retro item 126, Oleg's rule. The fill is recorded too: `library.json` gains `upNextFilledByFinish`, right after the flag, required with no default. It is true only while the Book that a fill put in Up next is still there because of that fill. It is false when Up next is empty and never true together with `upNextChosenByHand` (two invariants). `schemaVersion` goes from 6 to 7 with one step that sets it false, so a Book already in Up next keeps today's protection. `domain/up_next` assigns all three fields, always together. Only the fill makes it true; `set-up-next`, a start or a pause that puts a Book there makes it false; a start, or a finish, that leaves Up next as it is keeps it. The `book` view carries `upNextFilledByFinish`, true only for the Up next Book when a fill put it there.)
- AR98 (AD-19): The fill, story 19.3. When `finish-reading` finishes the Main book, the same commit puts the next Book of its sequence, the finished Book counted as finished, in Up next, not chosen by hand. It leaves Up next as it is when the Book is in no sequence, when nothing in it is unfinished, or when the slot holds a Book that was chosen by hand, is already that next Book, or is in no sequence and wasn't put there by a fill; otherwise the Book in the slot is displaced as FR-7 says. So a Book that a fill put there gives way once it is in no sequence, taken out of it or its sequence removed, while a standalone Book that a start or a pause parked keeps the slot (amended 2026-12-19, Epic 19 retro item 126, Oleg's rule; it was any Book in no sequence). No other finish, and no delete, pause, edit or sequence change, fills anything. One rule, two callers: `domain/up_next.fill_after_finish(library, book_id)` takes the library as it was before the finish, writes nothing, and no result means Up next stays as it is, never emptied. `finish-reading` applies it, and the `book` view sends it as `upNextAfterFinish`: `{ bookId, title, displaced: { bookId, title, paused, sideRead } | null }`, null when the Book isn't Main or Up next would stay. The client shows a line only when `displaced` isn't null, worded by the Start dialog's own displacement rules from the view the Finish dialog fetched at open.
- AR99 (AD-21): Agent tools, story 19.4 (each changed description lands in the story that changes what its tool does or returns). Read: `list_sequences`, the `sequences` view as is. Write: `create_sequence` (a whole order in one commit), `rename_sequence`, `add_to_sequence`, `remove_from_sequence`, `reorder_sequence`, over the same parsers and handlers as the routes, with one new `intents/answers` function for answers that carry `sequenceId` or `movedFrom`. `remove-sequence` is never registered. `AGENT_TOOL_NAMES` gains the six. Eleven description texts are Epic 19's in this file (`get_book` has two: Story 19.1's, which Story 19.3's replaces), and `_parse_descriptions` learns to read them here: the six new ones, and `finish_reading` (finishing the Main book can fill Up next), `set_up_next` (it also keeps the Book there through that fill, even when used on the Book already Up next), `get_book` (the Book's sequence, and what finishing it would put in Up next) and `preview_restore` (the sequences a restore would lose).
- AR100 (AD-23): Which story ships what. 19.1: `domain/sequences`, the `sequences` view with every field, `sequence` on `ShelfBook` and the `book` view, and everything a restore says about sequences. 19.2: `currentSequenceId`, the bar, Home's pane and the pace calculator. 19.3: the flag, the fill, `upNextAfterFinish` and `upNextChosenByHand`. 19.4: the six tools.
- AR101 (AD-24, AD-8): Two facts, the same everywhere. Every view row that draws a Book's cover or spine carries `finished` (the Book has a finished Reading: `domain/sequences` `is_finished`, the one function) and `percent` (its current Reading's `domain/progress` percent, `null` without one), with `ShelfBook`'s names and meanings. `ShelfBook` already has both. Added: `finished` to `HomeMainBook` (which has `percent`); `finished` and `percent` to `HomeUpNext`; `percent` to `SequenceBook`; `percent` at the top level of the `book` view, always equal to `currentReading.percent` when that is set; `percent` to `StatsFinish`, the Book's current Reading's, not the row's (a row carries no `finished`: every row is finished, and the list passes `true`). Python first, then `api:gen`. `HomeUpNext` gets no `spineColor`. The server never sends a look. Nothing new is stored: no field, intent, migration or `schemaVersion`.
- AR102 (AD-24): One derivation. `lib/finishedLook` turns `(finished, percent)` into faded (= `finished`), stamped (= `finished`, covers only) and the re-ink level: `percent` when finished and above 0, else none (0%, a re-read in Up next not started, a Book with no current Reading: no line). Every surface calls it; none reads `role`, `currentPage`, `pagesRead` or Readings for the look. Only spines, covers and sequence segments draw the re-ink; the List and popover glyphs and the legend swatch are faded only. A segment's fill stays `pagesRead`; its re-ink from the left is this level. Only the finish moment overrides it, on Home's slice and pane, and before it Home's hold of a re-read's re-ink (AR107; Epic 20 retro item 135).
- AR103 (AD-24): One fade. `color-mix(in srgb, …)` of the Book's color toward `var(--color-shelf-wall)` by the one fade token, in one shared CSS Module, `components/finished.module.css`, whose classes read the color from `--spine-color`. Spines, the List and popover glyphs, the legend swatch, typeset covers and sequence segments (on a surface card too) all use it. The label strip, its label, `spine-edge` and a typeset plate stay at full strength. Never `opacity`, never a `filter` on a fill, never a number in a component.
- AR104 (AD-24): One finished-cover layer, `components/FinishedCover`, used by `components/Cover`, `components/CoverThumb` and `pages/CatalogTiles`. Picture: the gray (`cover-filter`) and the `shelf-wall` wash; its re-ink is a full-color copy of the image clipped below the level, with `reink-line`. Typeset: the fade on its fill, plate at full strength; its re-ink is the full `spineColor` below the level. Placeholder: the stamp only. A picture that fails to load becomes its host's no-image cover and is treated as that kind: Tiles, Stats rows and sequence rows the typeset cover, `Cover` its placeholder (`Cover` gains the load state `CoverThumb` and `CatalogTiles` have). The host owns the load state and passes it in; nothing is drawn over a picture until it has loaded. The layer draws inside a frame that hugs the visible cover in every host.
- AR105 (AD-24): One stamp, `components/FinishedStamp`, `full` or `mini`: an inline SVG whose geometry (`viewBox`, rules, the word's `textLength`) is fixed in the component; colors and font from the tokens; `aria-hidden`; `forced-color-adjust: none` on the `svg` itself.
- AR106 (AD-24): Tokens. DESIGN.md's `components.finished` and `components.finished-stamp`, mirrored in `tokens.css` as `--finished-*` and `--finished-stamp-*`, all together, in the first story that draws any part of the look. No component hard-codes a fade, wash, rotation or the navy.
- AR107 (AD-7): The finish moment. Every Main finish fills the spine in full color from its current fill to the top over about 600 ms with the ring; a finished re-read fills its re-ink the same way from `fromReinkPercent` (replacing "a finished re-read plays the ring only"). The ring holds, and as it fades the spine and its segment fade with it to the finished fade. `fromReinkPercent` is the server's `percent` for the Book, captured when the last-page save is sent (the home view's `mainBook.percent`), else from the Finish dialog's `book` view; it rides in `Hold` and `FinishedState` beside `fromPage` and `fromPercent` (`fromPercent`, read at Done, is 100 after a last-page save, so a re-read never uses it). A re-read's segment holds its re-ink at `fromReinkPercent`, and so does its spine on Home's slice, in a sequence or in none (Epic 20 retro item 135). `useFinishPhase` has stages `from`, `filling`, `full`, `fading`, `settled`; one function maps a stage to what the spine or segment shows, both surfaces call it, the segment's moment says whether it fills an outline or a re-ink, and the pane keeps its moment until `settled`. While waiting, a first finish is drawn as an outline filled to its start, a re-read faded with its re-ink at `fromReinkPercent`. Under reduced motion the spine and segment land faded at once and the ring turns on and off without a transition.
- AR108 (AD-24, AD-21): Agents get the new fields because the tools return views as they are. No tool or intent changes; `get_stats`'s description gains one clause: a finish's `percent` is the Book's current re-read, not that finish's.
- AR109 (AD-24): Release order. First the facts, `lib/finishedLook`, `components/finished.module.css` and every finished token, before or with the first surface that draws any part of the look. The finish moment's change ships in the story that first fades a spine or a segment on Home. Whichever story first draws the stamp, on any cover, retires the ribbon in the same change (its code in `pages/CatalogTiles`, its rules in `CatalogTiles.module.css`, its `--catalog-tile-ribbon-*` lines in `tokens.css`, the comments that cite it), so no release shows both marks or neither. An e2e test that pins today's behavior changes in the story that changes it.
- AR110 (AD-24, AD-6, AD-11): Unchanged on purpose. AD-11's stored color and AD-12's cover stay as stored; Change color's swatches, the color line's swatch and the From cover dot show the full color; Card note boxes and the open box strip keep the full `spineColor`; the "X of Y finished" meter is unchanged; AD-17's accessible names don't change, and the stamp and the gray add no name or role.

**Phone layout (Epic 21, AD-25).**
- AR111 (AD-25, AD-6): One condition, `(width < 1024px) and (pointer: coarse)`, exported by `lib/phoneLayout` as `PHONE_LAYOUT` with the one hook `usePhoneLayout()`, live through `matchMedia` and `useSyncExternalStore`. CSS repeats the literal in `@media`. A `check:api` test fails when an `@media` rule under `src/` has another width or pointer condition, or when other code asks `matchMedia` about either. Container queries stay allowed (`SequenceList.module.css`). No user-agent check, setting or server field.
- AR112 (AD-25): One set of pages. Both layouts use the same routes, pages, components, hooks and senders; CSS under the condition rearranges. `usePhoneLayout()` only where content order, a role, a name, a default or a behavior differs, never for a size, color or position. DOM order follows what is seen. No component renders both versions and hides one.
- AR113 (AD-25): The desktop is the base. Its CSS stays outside the condition; phone rules only add. `body`'s `min-width` is lifted only under the condition. DESIGN.md's `components.phone`, `bottom-bar`, `bottom-sheet` and `full-screen-header` are mirrored in `tokens.css` as `--phone-*`, `--bottom-bar-*`, `--bottom-sheet-*` and `--full-screen-header-*`, all in the epic's first story.
- AR114 (AD-25): One source per list. The top nav, bottom bar and More sheet read one list of links in `components/AppShell`, with `StatsNavLink`'s rule kept in each. Book detail's buttons and its phone "⋯" menu read one list of the actions that apply, each with label, handler, hint and disabled reason; on the phone "⋯" is the opener of each, so focus returns there, and one region slot under that row shows any of their failure lines. The Filter chips and Filters sheet are two renderings of `pages/CatalogPage`'s one filter and sort state and `lib/catalogFilter`'s value lists.
- AR115 (AD-25): A layout change loses nothing. `main`, the page and every component that holds typed text or hosts a panel keep their place in the React tree in both layouts, so a flip never remounts them; a panel is one component whose buttons move. More details hides its fields with `hidden`, never unmounts them. If the condition flips, More and Filters close and the filters stay.
- AR116 (AD-7, AD-25): Back is a close request, never history. No overlay adds, replaces or goes back over a history entry, in either layout. Modal dialogs, panels and sheets are native `<dialog>`s opened with `showModal()`; both `cancel` and `close` reach the owner. More and Filters are one shared `components/BottomSheet`, which adopts the live regions while open.
- AR117 (AD-25): The "⋯" menu, the Spine popover and the Tags suggestions each hold a `CloseWatcher` while open on the phone, through one shared hook, and closing it runs the same function as Esc. While it is live, the overlay's own Escape keydown handler does nothing. The desktop creates none. Edit purpose and the search fields aren't overlays: Back with only these in use goes back a page.
- AR118 (AD-25): The pile on the phone is the same component, opened with `show()` and `closedby="closerequest"`, not `aria-modal`, in a host the shell always keeps, in both layouts, outside `main` and before the bottom bar. Host and bar stack above everything in `main`; the page behind doesn't scroll. The pile itself sets `inert` on `main` and the header in a layout effect and clears it in the cleanup, never through shell state. A press on any bar item first closes the pile, skipping the owner's focus return and scroll; then a link navigates, or More opens its sheet. How it was opened holds until it closes.
- AR119 (AD-25): The keyboard. `index.html`'s viewport carries `interactive-widget=resizes-content`. Full-screen panels keep Cancel and the save button in their header, and that button submits the panel's one form. Only the buttons move: the live-region slot and its alert line stay rendered inside the open `<dialog>`, on the phone directly under the header. Number-only fields keep `inputMode`; a Card note's Page doesn't get it, because it takes a range.
- AR120 (AD-25): The bottom bar's space. On the phone the usable window ends at the bar's top edge: the page's end padding, `scroll-padding-bottom`, Back to top, the Spine popover's placement and the finish moment's in-view check all use the bar's height from its token. The bar stays visible above the open keyboard.
- AR121 (AD-15): The Catalog view's default. `readCatalogView` returns `null` for a missing or junk value or a read that throws; `pages/CatalogPage` then shows Tiles on the phone and Bookcase on the desktop, and only a view the user picks is written. `lib/catalogView.test.ts` changes with it.
- AR122 (AD-25): Tests. A second Playwright project, `phone` (Chromium, `isMobile`, `hasTouch`, 412 × 760), runs only `e2e/phone-*.spec.ts`; `chromium` ignores those files. Existing e2e specs keep passing unedited. Phone specs tap, check 360px and sideways by resizing, and cover: no sideways scroll on every page at 360px, 412px and sideways on a library with long titles; each of the four jobs at 412px; a stored Catalog view winning over the Tiles default; dark theme and forced colors. Esc stands in for Back.
- AR123 (AD-25, AD-16): The check by hand on the A34, for each story, of what emulation can't show (Back, the keyboard, the first screen): USB, with Chrome DevTools port forwarding from the phone's port 8766 to a `bookvie --dev` server on 8766 with a built SPA. Same port on both sides. Nothing listens on a network, and the real library stays out of it.
- AR124 (AD-25): Release order. First story: the condition, hook, check, tokens, viewport key, shell (bar, More on `BottomSheet`, the pile's host), one column on every page, and the `CloseWatcher` hook with "⋯" and the Spine popover. Later: the card note panel and pile with Card notes (21.2); the Filters sheet with Catalog (21.3); full-screen New book and Edit book, and the Tags suggestions' watcher, in 21.4 (AD-25 names them with Catalog; split on 2026-12-25 to keep each story one build, Oleg). Until then those overlays work on the phone in their desktop form.
- AR125 (AD-25): No server code, no stored field, no change to an agent tool.

**Test harness and quality gates (TEA handoff).**
- TR1 (TC-1): `LibraryBuilder` fixture and pre-start seeding of a data folder.
- TR2 (TC-2): `--fake-today` Clock flag, only with `--no-browser`; TZ pinned to `Europe/Madrid`; browser clock and time zone matched in e2e.
- TR3 (TC-3): Filesystem seam in `store/` for fault injection.
- TR4 (TC-4): Worker-scoped Playwright server fixture.
- TR5 (TC-5): Per-worker e2e data dirs, a path guard that always refuses `~/bookvie-data`, and an isolated install smoke test.
- TR6 (R-16): One `npm run check` command (`check:py`, `check:api`, `check:e2e`, `check:smoke`, stopping at the first failure); `~/bookvie-data` is never touched.
- TR7: Per-epic gates: P0 = 100%, P1 ≥ 95%, every error code has an API test, `check:api` clean, coverage ≥ 90% on `domain/` and ≥ 80% on `intents/` + `store/`.
- TR8: The standard intent ACs in "Conventions for every story".
- TR9 (R-12): Every UI save surface keeps its values and shows "Couldn't save. Your data wasn't changed." on a routed 503.
- No CI provider is required; everything runs locally until one is chosen.

### UX Design Requirements

Each line names the UX section that holds the full requirement. D = DESIGN.md, E = EXPERIENCE.md.

**Foundation and tokens**
- UX-DR1: Design tokens as CSS custom properties (D → Colors, Typography, Layout & Spacing, Elevation & Depth, Shapes)
- UX-DR2: Theme toggle, Light / Dark / System (D → Components; E → Foundation)
- UX-DR3: App shell, nav, landmarks, page titles and focus on route change (E → Information Architecture, Accessibility Floor)
- UX-DR4: Live regions and their timing (E → Accessibility Floor)
- UX-DR5: Shared primitives: buttons, link, Text field, chip, focus and highlight rings, Failure message, Busy button (D → Components)
- UX-DR6: Overlay primitives: dialog, alertdialog, side panel, popover, menu (E → Overlays, Interaction Primitives)
- UX-DR7: Focus after close (E → Focus after close)
- UX-DR8: Reduced motion (E → Interaction Primitives)
- UX-DR9: Forced colors (D → Forced colors)
- UX-DR10: Relative dates in local calendar days (E → Foundation)
- UX-DR11: Controls that can't act use `aria-disabled` with a reason (E → Accessibility Floor)
- UX-DR12: Voice and Tone, and banned patterns (E → Voice and Tone; D → Do's and Don'ts)

**Catalog and entry**
- UX-DR13: New book / Edit book panel fields and buttons (E → New book panel, Agent Label Contract)
- UX-DR14: New book panel outcomes (E → New book panel)
- UX-DR15: Duplicate dialog (E → Duplicate dialog)
- UX-DR16: Tags combobox (E → Component Patterns)
- UX-DR17: Catalog page layout and toolbar (E → Pages, Component Patterns; D → Layout & Spacing)
- UX-DR18: Search titles (E → Component Patterns)
- UX-DR19: Sort select (E → Component Patterns, Bookcase)
- UX-DR20: Filter chips (D → Filter chips; E → Component Patterns)
- UX-DR21: Catalog view toggle and List view (E → Component Patterns) Amended by UX-DR159 (Epic 20, FR-33).
- UX-DR22: Empty state on Home and Catalog (E → State Patterns)
- UX-DR23: No-cover placeholder (D → Components) Amended by UX-DR154 (Epic 20, FR-33).

**Bookcase**
- UX-DR24: Spine visual (D → Spine) Amended by UX-DR150 (Epic 20, FR-33).
- UX-DR25: Spine semantics and accessible name (E → Book states, Bookcase) Amended by UX-DR150 (Epic 20, FR-33).
- UX-DR26: Bookcase container, planks and legend (D → Components; E → Bookcase) Amended by UX-DR159 (Epic 20, FR-33).
- UX-DR27: Bookcase keyboard (E → Bookcase)
- UX-DR28: Spine popover (D → Spine popover; E → Spine popover) Amended by UX-DR159 (Epic 20, FR-33).
- UX-DR29: Change color control (E → Spine popover, Book detail) Amended by UX-DR163 (Epic 20, FR-33).
- UX-DR30: Library meter (D → Components)
- UX-DR31: Home bookcase slice (E → Bookcase)

**Home and reading flow**
- UX-DR32: Home layout (D → Layout & Spacing; E → Pages)
- UX-DR33: Main book card (D → Main book card) Amended by UX-DR159 (Epic 20, FR-33).
- UX-DR34: Main book card empty state (E → State Patterns) Amended by UX-DR159 (Epic 20, FR-33).
- UX-DR35: Gauge (D → Components; E → Component Patterns)
- UX-DR36: Page field (E → Component Patterns)
- UX-DR37: Re-entry line (E → Component Patterns)
- UX-DR38: Section panes: Up next, Waiting for you, On the side (E → Section pane) Amended by UX-DR159 (Epic 20, FR-33).
- UX-DR39: Start dialog (E → Start dialog)
- UX-DR40: Pause flows (E → Flow 10, Focus after close)
- UX-DR41: Finish dialog (E → Finish dialog)
- UX-DR42: Finish moment (E → Finish dialog; D → Components) Amended by UX-DR161 (Epic 20, FR-33).

**Book detail**
- UX-DR43: Book detail page and its actions (D → Book detail; E → Book detail, Book states)
- UX-DR44: Edit Purpose inline (E → Book detail)
- UX-DR45: Mark as Side read limit (E → Book detail)
- UX-DR46: Delete book confirmation (E → Overlays, Focus after close)

**Card notes**
- UX-DR47: Card note panel and page parser (E → Card note panel)
- UX-DR48: Card notes page and search (E → Component Patterns)
- UX-DR49: Book detail Card notes block (E → Book detail)
- UX-DR50: Pile (E → Pile)

**Pace, Stats, Backup**
- UX-DR51: Pace calculator (E → Component Patterns, Flow 5)
- UX-DR52: Stats page (E → Component Patterns; D → Components)
- UX-DR53: Backup page (E → State Patterns, Component Patterns)

**Catalog tiles (FR-25)**
- UX-DR54: Catalog view toggle with three options, Bookcase · List · Tiles (D → Components; E → Component Patterns)
- UX-DR55: Tiles grid and cover box: 140px minimum, 24/32px gaps, 2:3 box, bottom-aligned covers, one-line caption, reserved reading-bar slot; values in `components.catalog-tile`, no new primitive tokens (D → Layout & Spacing → Tiles, Catalog tile)
- UX-DR56: Finished ribbon with its light halo, and the reading bar, including dark theme and forced colors (D → Catalog tile, Forced colors). The ribbon is retired by UX-DR158 (Epic 20, FR-33); the reading bar stays.
- UX-DR57: Typeset cover, read and unread, also used when a cover fails to load (D → Catalog tile; E → State Patterns: No cover) Amended by UX-DR153 (Epic 20, FR-33).
- UX-DR58: Tiles behavior: one link per tile with the spine's name, a list named "Tiles, N books", lazy covers with no layout shift, highlight after add, focus after delete, empty and no-match states (E → Tiles)

**Faster card note entry (FR-17)**
- UX-DR59: Keyboard save: Cmd+Enter or Ctrl+Enter in Note or Page saves exactly as **Save note**; `aria-keyshortcuts="Meta+Enter Control+Enter"` on **Save note**; while a save is out, **Save note** (and **Delete**) are `aria-disabled` described "Saving the card note.", and further presses, **Cancel** and Esc are ignored (E → Card note panel, Interaction Primitives)
- UX-DR60: Checkbox: the native checkbox, 16px, tinted with `accent` via `accent-color`, label in `body-sm`/`ink`, focus ring on the box, forced colors left to the system (D → Components → Checkbox, `components.checkbox`)
- UX-DR61: Add another (add mode only): after a save the panel stays open, Note empties, Page keeps what was typed, errors clear, focus returns to Note, `status` announces "Card note saved."; Cancel or Esc after saves keeps the saved notes; an edit save always closes; failures never close the panel (E → Card note panel, Focus after close, Flow 6 variant)
- UX-DR62: Running count: "N notes saved" in `meta`/`ink-tertiary` on the checkbox's line, right-aligned, plain text (not a live region), empty at each opening (D → Card note panel, `components.card-note.saved-count`; E → Card note panel)

**Descending catalog sort (FR-20)**
- UX-DR63: Sort direction toggle, visual: joined to the Sort select's right edge as one compound field (same height and border, the shared edge drawn once, the select's right corners square), `surface-inset` fill, an arrow in `ink-secondary` (↑ natural, ↓ reversed) then the order's text in `body-sm`/`ink`, minimum width of the key's wider label, no hover change, the focused half raised, forced colors as `ButtonFace`/`ButtonText` (D → Components → Sort direction toggle, `components.sort-direction-toggle`, Forced colors)
- UX-DR64: Sort direction toggle, behavior: a plain `button` named by its visible text ("A–Z" ⇄ "Z–A", "Newest first" ⇄ "Oldest first", "Fewest first" ⇄ "Most first"), no `aria-pressed`, the arrow `aria-hidden`, select and toggle in a `role="group"` labelled "Sort"; a press reorders bookcase, list and tiles in place, keeps focus, and `status` stays silent; next Tab stop after the select; hidden on an empty catalog (E → Component Patterns: Sort select, Sort direction toggle; Accessibility Floor → Names)

**Which bookvie you're looking at (FR-26, FR-27, NFR9)**
- UX-DR65: Favicon: our own drawing (MIT, noted in a comment in the file), SVG only, a 32-unit grid with three spines of different heights on one plank, path `M3 11a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v14H3z M12.5 5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v20h-8z M22 13a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v12h-7z M1 26h30v4H1z`, one flat fill, transparent elsewhere; production `accent` `#557059`, and `accent-dark` `#93B597` under `@media (prefers-color-scheme: dark)` inside the SVG; dev the same drawing in `#8C5E0E`, `#EBC27A` under the dark scheme (D → Components → Favicon, `components.favicon`; E → Favicon)
- UX-DR66: Dev amber only on a `--dev` server and only on the dev favicon and the DEV pill, as literals in `components.favicon` and `components.dev-pill`, not a `colors` primitive, so `tokens.css` and its `app-shell.spec.ts` comparison don't change; production never shows amber (D → Colors → Dev amber, Do's and Don'ts)
- UX-DR67: DEV pill, visual: "DEV" in `section-label` (12px, 600, 0.08em, uppercase), `#FFFFFF` on `#8C5E0E` (light) and `#191B18` on `#EBC27A` (dark), `rounded.sm`, `4px 7px` padding, `spacing.2` after the word "bookvie", centered on the wordmark's line, no hover; under forced colors `Canvas` with `CanvasText` text and a 1px `CanvasText` border (D → DEV pill, `components.dev-pill`, Forced colors)
- UX-DR68: DEV pill and tab title, behavior: the pill is plain text inside the wordmark, not a control, link or Tab stop, with a DOM space before it so the wordmark reads "bookvie DEV"; on a dev server every route's title is "DEV · *Page* — bookvie"; both appear once `app-info` says `mode: "dev"`, and the nav's one-time shift when the pill appears is accepted (E → Foundation, DEV pill, Tab title, Accessibility Floor → Structure)
- UX-DR69: Update notice, visual: a full-width `surface` band directly under the top nav with a 1px `line` bottom hairline, `10px {spacing.page-x}` padding, one sentence in `body-sm`/`ink`, then `spacing.4` later a compact **Reload** `button-secondary` (30px, `body-sm`, `0 {spacing.3}`); no icon, no close button, no amber or accent fill; it pushes the page down and never overlaps; under forced colors the border is `CanvasText` and Reload takes system button colors (D → Update notice, `components.update-notice`, Layout & Spacing, Forced colors)
- UX-DR70: Update notice, behavior: "bookvie was updated to *X*. Reload to use it." with the server's version, shown while the bundle's and the last successful `app-info`'s versions differ (newer or older), hidden when a refetch finds them equal again, unchanged by a failed fetch; no dismiss; **Reload** reloads at once without asking; inside the `header` landmark after the top bar, reached by Tab after the theme toggle and before the page, skipped by "Skip to content"; not a dialog, not an `alert`, not itself a live region; announced once through the polite `status` region each time it appears or names a new server version, unless another message is pending or the regions are emptied within the tick (by any later message, such as a save's when its own refetch found the version, or by a panel or dialog opening), in which case the band and **Reload** stay and the announcement is not retried (E → Update notice, Accessibility Floor → Keyboard, Live regions; Flow 12)
- UX-DR71: About this copy: the third `surface` card on Backup, under Export and Restore, a `section` labelled by its `h2` "About this copy" (shown in `section-label`/`ink-tertiary`); line 1 "bookvie 1.1.0", or on a dev server "bookvie 1.1.0 (a1b2c3d) · Development server" (no brackets when `commit` is null); line 2 "Data folder: ~/bookvie-data" as the server sends it; both in `body-sm`/`ink-secondary`, sans, wrapping anywhere, read-only with no copy button; the commit never shows in production; left out silently until `app-info` loads (D → Backup page, About this copy, `components.about-card`; E → About this copy; Flow 11)
- UX-DR72: `app-info` states: not loaded yet, or never loaded, means the header and title look like production, no notice and no About this copy card, and nothing says it failed; a refetch that fails after a success keeps the last data for the pill, the title, the card and any notice (E → State Patterns)

**Daily Dropbox backup and agent restore (FR-29, FR-30)**
- UX-DR73: Dropbox backup line, visual: `components.dropbox-backup-line`, a second `meta` line in the Export card directly under "Last export", same left alignment, wrapping inside the card; Failed in `ink` (`text-color-strong`), every other state in `ink-tertiary`; text only (no dot, glyph, icon, badge shape, tint or color, so no forced-colors rule); commands in a reason stay in the body font, not monospace (D → Components → Dropbox backup line, Do's and Don'ts)
- UX-DR74: Dropbox backup line, behavior: pattern "Dropbox backup: *detail*" from `views/backup`; plain text, not a control, link, Tab stop or live region; updates with the page's refetch on focus, unannounced, like "Last export"; only on Backup, never on Home's re-entry line; **Export all data** changes "Last export", never this line, an upload never changes "Last export", a restore changes neither; if `views/backup` can't load, the page shows "Couldn't load" (E → Pages: Backup page, Component Patterns → Dropbox backup line)
- UX-DR75: Dropbox backup line states, first match wins: Dev "Dropbox backup: never from a development server"; None (no report, or unreadable state) "Dropbox backup: none yet · run /bookvie-backup in Claude Code"; Failed "Dropbox backup: failed *when* · *reason and fix*" then " Last upload *when*." if there was one; Uploaded "Dropbox backup: last upload today at 09:02 · 3 copies in Dropbox"; Skipped "Dropbox backup: checked today at 09:02, nothing new · last upload on 19 Nov · 3 copies in Dropbox" (E → Dropbox backup line)
- UX-DR76: Dropbox backup line formats: "today at 09:02", "yesterday at 09:02", otherwise "on 19 Nov", local calendar days, recomputed on focus; "1 copy" / "2 copies" / "3 copies" (more than 3 after a prune whose deletes didn't finish; Epic 13 retro item 91, 2026-11-23), a skip keeping the last upload's count; short absolute dates day first ("19 Nov", "19 Nov 2025" outside the current year) and local 24-hour times; no time-out state (E → Dropbox backup line, Foundation → Dates)
- UX-DR77: Failed reasons by cause: `dropbox_signin` "Dropbox sign-in expired. Nothing in Dropbox was deleted. Run bookvie-dropbox auth in Terminal."; `upload_incomplete` "the last upload didn't finish or didn't match. No older backup in Dropbox was deleted, but that day's copy there may be damaged; run /bookvie-backup again." (Epic 13 retro item 91, 2026-11-23); `dropbox_full` "Dropbox is full. Nothing in Dropbox was deleted; free some space there."; `backup_write` "bookvie couldn't write the backup file. See docs/dropbox-backup.md → Troubleshooting."; `other` "the last run stopped with an error. See docs/dropbox-backup.md → Troubleshooting." The guide has one troubleshooting entry per cause with the same wording (E → Dropbox backup line)
- UX-DR78: Restore pick list (chat): "Backups you can restore:", numbered rows newest first by backup time, "*date, time* · daily backup | safety copy (before a restore) · this computer | Dropbox | this computer and Dropbox · *size*", one row per content hash (restored from this computer without a download), the 10 newest then "and N older. Say show all to see them.", "The newest is 1. Which one?"; never picks; Dropbox unreachable: local rows then "Couldn't reach Dropbox: *reason*." (sign-in: "Dropbox sign-in expired. Run bookvie-dropbox auth in Terminal."); none anywhere: "No backups found on this computer or in Dropbox. Nothing was changed." (E → Agent conversations → Restore, step 1)
- UX-DR79: Restore preview (chat): "Restore *file* (*source*, *date, time*)?", "This backup:" and "Now:" counts of books, card notes and covers, "You'd lose what was added since *date, time*:" with "N books: A; B; C" (up to 5 titles, then "and N more"; "1 book", "1 card note") and "N card notes", or "No books or card notes were added since *date, time*."; always "Everything else changed since *date, time*, such as pages reached, goes back to how it was then." and "A safety copy of your current library is saved first."; then the skill asks in its own words (not a gate) (E → Agent conversations → Restore, step 2) (Epic 19 adds the lost sequences: UX-DR146.)
- UX-DR80: bookvie's confirmation (gate 2's message), plain text, one paragraph, no markdown, always its own counts: "Replace all data with the backup from *date, time*? You'd lose N books added since (*titles*), N card notes, and every other change since then. A safety copy of your current library is saved first."; with nothing added: "Replace all data with the backup from *date, time*? Every change since then goes back, such as pages reached. A safety copy of your current library is saved first." Same title rule as the preview (E → Agent conversations → Restore, step 3) (Epic 19 adds the lost sequences: UX-DR146.)
- UX-DR81: Restore outcomes (chat): Restored "Restored from the backup of *date, time*. Safety copy: *~ path*"; `restore_not_confirmed` "Not restored. Nothing was changed." plus, for `unsupported` only, "Run it in the Claude Code terminal, not VS Code or claude -p."; `restore_invalid`/`restore_unsafe` "This file isn't a bookvie export, or it's damaged. Nothing was changed."; `restore_newer_version` "This export is from a newer version of bookvie. Nothing was changed."; `couldnt_save` "Couldn't save. Your data wasn't changed."; download failed "Couldn't download the backup from Dropbox: *reason*. Nothing was changed."; `safety_copy_failed` "Couldn't save a safety copy, so nothing was restored."; `restore_outside_backups` "bookvie restores only from its backups folder. Nothing was changed."; `download_incomplete` "The download didn't match the copy in Dropbox, so nothing was restored. Try again."; paths with `~`; never retried on its own (E → Agent conversations → Restore, step 4; Voice and Tone)
- UX-DR82: Backup run report, one line in the line's words: "Uploaded *name* · N copies in Dropbox, deleted *name*", "Nothing new since the last upload; skipped.", "Failed: *reason and fix*"; after a prune that didn't finish, the Uploaded line adds "Older copies remain: deleting them didn't finish, and a later upload deletes them." (Epic 13 retro item 91, 2026-11-23); in the chat (E → Agent conversations → Backup run report)

**Card note boxes (FR-19, Epic 14)**
- UX-DR83: Card notes view toggle: `role="group"` named "Card notes view", Boxes (default) · List, two toggle buttons with `aria-pressed`, the Catalog view toggle's visual (`components.card-notes-view-toggle`, text only), right after Search card notes in the toolbar; unscoped page only and only when at least one card note exists, never on the open box; a press switches in place, focus stays on the pressed button, the search text stays, `status` stays silent (D → Components; E → Card notes shelf → Two views)
- UX-DR84: Remembered view: stored as `bookvie.cardNotesView` as soon as it changes; unreadable, empty or other values open Boxes; a failed write still holds for the visit; never exported, a restore neither brings nor replaces it (Backup page's preference list names it). List view is the page as before Epic 14: groups, search, highlights, Edit, piles, Back to top (E → Card notes shelf → Remembered, List view; E → Backup page)
- UX-DR85: Shelf grid: one box per Book with at least one card note, in the List's group order; Books without notes get no box; `repeat(auto-fill, 216px)` on the plain `page` background, left-aligned, `spacing.6` column gap and `spacing.8` row gap, giving 4 columns at 1024px and 5 at 1280px and 1440px; every box the same size so a search never moves the grid; toolbar order Search card notes, then (unscoped) toggle and count line `spacing.4` apart; no notes at all keeps "No card notes yet." with no toggle, count line or boxes (D → Layout & Spacing → Card notes; E → Card notes shelf → Boxes view, State Patterns → No Card notes)
- UX-DR86: Card note box, visual (`components.card-note-box`): 216 × 196 frame; front the lower 116px, `6px 6px 12px 12px` corners, the Book's exact spine color read or unread, the box-front shadow (light and dark values), no edge line; label a `spine-label-strip` plate with 14px around it, `rounded.cover`, `10px 12px` padding, `spacing.1` gap, title in `book-title-sm`/`spine-label` up to 2 lines then an ellipsis, count "12 card notes" ("1 card note") in `meta` `#5F635C`; paper cards 176 × 96, `#FFFFFF` with `1px solid #E4DFD5`, `rounded.cover`, 20px from the left, behind the front; pile steps 1 note → 1 card, 2–5 → 3, 6–20 → 5, 21+ → 7; card *i* of *k* (0 at the back) tops at 70px − (*k* − 1 − *i*) × 8px; angles −1.6°, 1.2°, −0.6°, 1.8°, −1.2°, 0.8°, −1.8° from the back, a smaller pile using the first *k*; the label, cards, count and pill are fixed literals, the same in both themes (never the theme's custom properties); forced colors: front `forced-color-adjust: none` with `CanvasText`, label `Canvas`/`CanvasText`, cards `Canvas` with a 1px `CanvasText` border, pill `Canvas`/`CanvasText` with a 1px border and `CanvasText` dot (D → Card note box, Elevation & Depth, Forced colors)
- UX-DR87: Card note box, behavior: a link to `/card-notes?book=<id>`, one Tab stop per box in grid order, click or Enter opens it; accessible name "*Atomic Habits*, 12 card notes" with the full title even when the label cuts it; color and cards decorative; focus ring `2px solid accent` at 4px offset around the whole box with `rounded.lg` corners; no hover change apart from the pointer cursor (D → Card note box → Focus; E → Card notes shelf → A box)
- UX-DR88: Card notes count line: with an empty field, the toolbar ends with "139 card notes in 9 Books" ("1 card note in 1 Book"; "12 card notes in 1 Book") in `meta`/`ink-tertiary`; plain text, not a live region; Boxes view only, and only once the view has loaded; its text swaps in place so nothing below moves (D → Components; E → Card notes shelf → Card notes count line)
- UX-DR89: Open box: the scoped page as before Epic 14 (chip, Search card notes, Add card note, the notes, "Go through as a pile", Back to top) with no view toggle and the open box strip: an 8px full-width band in the Book's exact spine color directly under the app shell, above the page's top padding, no edge, label or shadow, the same in both themes, `aria-hidden`; it shows for a Book with no notes too, and only once the view has loaded (not before, not under "Couldn't load"); forced colors `CanvasText` with `forced-color-adjust: none` (D → Components → Open box strip, Layout & Spacing → Card notes; E → Card notes shelf → The open box)
- UX-DR90: Search on the shelf: the same field and matcher as the List (contains, ignoring case; blank or spaces-only is empty). With non-blank text a box with matches lifts by 6px (no shadow, no scale) and the pill "3 of 12" ("12 of 12") replaces its count (`meta` 600, `spine-label` on `#E3EBE2`, 22px tall, `0 spacing.2` padding, `rounded.full`, a 6px `#557059` dot `spacing.2` before the text, left-aligned where the count was); a box without a match fades to 0.38 through one inner wrapper holding cards and front, while the link and its focus ring stay full strength, stays in place, a link and a Tab stop; nothing is hidden. The count line becomes "14 card notes in 4 Books contain “habit”." ("1 card note in 1 Book contains “habit”."), or "No card notes contain “habit”." with every box faded, quoting the trimmed text, updated as the user types and announced by `status` once typing pauses (about 500 ms). Accessible names: "*Atomic Habits*, 3 of 12 card notes match", "*Atomic Habits*, 1 of 12 card notes matches", "*Refactoring*, 1 of 1 card note matches", "*Atomic Habits*, 12 of 12 card notes match", "*Refactoring*, 4 card notes, no match". Esc or an emptied field brings every box back and restores the count line. The lift and fade animate over 150ms ease-out only while the field's text changes; a carried search or a List → Boxes switch with text renders the search state at once; under `prefers-reduced-motion: reduce` they change at once (D → Card note box; E → Card notes shelf → Search on the shelf, Interaction Primitives → Motion)
- UX-DR91: Carried search: opening a box with non-blank text opens the open box with that text applied (only its matches, in `<mark>`); a faded box opens to "No card notes contain “habit”." and keeps "Go through as a pile". Browser Back from the open box, or removing its "In *X*" chip (whichever way the open box was entered; it pushes `/card-notes`, so Back from there returns to the open box with an empty field), returns to the unscoped page in the remembered view with the open box's text at that moment, boxes faded and lifted for it. Focus goes to the `h1`, the page opens at the top, and once focus has settled `status` announces the count once: "3 notes match." / "1 note matches." / "0 notes match." on the open box, the shelf sentence in Boxes, "N notes match." in List. Every other way in starts empty: the nav, a box opened with an empty field, "See card notes", "See all card notes", Back to the shelf from another page, a reload, Forward, a typed URL; the text never appears in the URL (E → Card notes shelf → Into a box, Back out, Starts empty; State Patterns → Carried search)
- UX-DR92 [Retired 2026-11-24, Epic 14 retro item 97: Story 14.4 removed the staging from the code and from EXPERIENCE.md]: Staging (temporary, until the Epic 14 retro): Story 14.2 ships both views without the shelf search; until Story 14.4 (EXPERIENCE.md still says 14.3, from the plan's three-story cut), Boxes view with non-blank text shows exactly the List view's results and announcements ("N notes match."), hides the count line, and shows the boxes again once the field is blank (E → Card notes shelf → Temporary)
- UX-DR93: Faded boxes, documented deviation from SC 1.4.3 (forced colors included): what still holds is a link and a Tab stop, a never-faded focus ring (`accent` vs `page` 4.96 light, 7.68 dark), "no match" in the accessible name, the matching box's pill and lift as well as opacity, and the count line's totals in text; the unfaded pairs meet their targets (title 12.97, count 5.78, pill text 11.30, count line 5.08 / 6.35) (D → Colors → Contrast; E → Accessibility Floor)

**Catalog Publisher filter (FR-20)**
- UX-DR94: Publisher ▾ chip: the fifth filter group, after Tag, a `{components.chip}` that opens the same `surface` checkbox list as Language and Tag (rows in `body-sm`/`ink`, at most 320px tall, scrolling beyond); the chip reads "Publisher: N" when N values are checked. Each row shows the publisher's Book count in the whole library after the name, one space apart, in `body-sm`/`ink-tertiary` ("Manning 49"), not a right-aligned column; Language and Tag rows have no count. Rows are ordered by that count, most first, then alphabetically; other chips and Search titles change neither the numbers nor the order. A row's accessible name is its visible text plus the noun: "Manning 49 books", "Apress 1 book". Values that differ only in case are one row (D → Filter chips; E → Component Patterns → Filter chips)

**Favourite Books (FR-31)**
- UX-DR95: Favourite star control: a `button` with `aria-pressed` (true when starred), the star icon `aria-hidden`, no visible text. Its name is "Favourite" on Book detail and in the Spine popover, "Favourite *Title*" on a Catalog tile and a List view row. e2e finds it by role and exact name (`exact: true`), since "Favourite" is a prefix of "Favourites" and of "Favourite *Title*"; twins' stars share a name (accepted), reached through their tile or row. One SVG star path, filled gold when starred, an outline with no fill when not; no glyph character (E → Favourite star → Control; D → Favourite star).
- UX-DR96: Book detail star: a plain icon button (`{components.favourite-star.button-size}` target, no border, fill or hover background) holding a `detail-size` star, `{spacing.3}` after the `h1`'s text and centered on its first line, always shown, starred or not; starred `on` (`on-dark` in dark), unstarred `off-stroke` outline; `{components.focus-ring}` on focus (D → Favourite star; E → Book detail → Heading).
- UX-DR97: Spine popover star: the same plain button with a `popover-size` star, right after the title, named "Favourite", the first control in the popover's DOM. On open, focus goes to the primary action, else the first link, never the star. Shift+Tab from the control focused on open reaches the star; Shift+Tab from the star, or Tab from the last control, closes the popover and returns focus to the spine (E → Spine popover).
- UX-DR98: Catalog tile star: no disc, the bare `tile-size` star `tile-inset` in from the 2:3 cover box's top and left edges with the paper `tile-halo`; placed on the box, not the visible cover (on a wide cover it sits on the page above the cover). The button is a sibling of the tile's link inside the list item, never inside it; Tab order the tile link, then its star. Starred: filled `tile-on`, always shown. Unstarred: `tile-off` outline drawn only on tile `:hover` or `:focus-within`, instantly; the button stays in the page and Tab order. Same colors and halo in both themes. Never covers the finished ribbon (D → Favourite star → Catalog tile; E → Favourite star → Where, Outline). Amended by UX-DR158 (Epic 20, FR-33).
- UX-DR99: List view row star: the same plain button with a `row-size` star, `{spacing.2}` after the title link in the title cell, with a `row-target` target that never makes the row taller; Tab order the title link, then its star; unstarred drawn only on row hover or focus within, instantly (D → Favourite star → List view row).
- UX-DR100: Spine favourite mark: on a starred Book, a `spine-mark-size` paper square with `spine-mark-radius` corners, centered, `spine-mark-bottom` above the plank, holding a filled `spine-mark-star` in `spine-mark-star-color`; same in both themes; over the fill on a Main book; not a marker dot, so a spine can show both. Not a control: the spine's name says ", favourite". In the Bookcase on Catalog and Home's slice alike. The bookcase legend adds "favourite" (a mini paper square with the gold star), always shown, even when nothing is starred (D → Spine → Favourite mark, Bookcase; E → Bookcase → Markers).
- UX-DR101: Favourite gold: Story 16.1 moves the pair from `{components.favourite-star}`'s literals (`on` `#9A7120`, `on-dark` `#D2A54E`) into `colors` and `tokens.css` together, so `e2e/app-shell.spec.ts`'s token comparison stays equal to DESIGN.md. Gold fills the star only: never text, borders, backgrounds, messages or a Reading's rating stars (those stay `accent`). On covers and spines the star is `#9A7120` in both themes. Forced colors: every star, the chip's included, uses `forced-color-adjust: none` with a `CanvasText` fill (starred) or stroke (unstarred), on a `Canvas` halo or square on covers and spines. No animation (D → Colors → Favourite gold, Forced colors, Do/Don't).
- UX-DR102: Star save: the star changes only after the save succeeds and the views have refetched; no optimistic star, no rollback. The save sends a value, not a toggle; a second press before the refetch sends the same value and changes nothing. The button is never disabled. Once it changes, `status` announces "*Dune* is a favourite." or "*Dune* is not a favourite." Couldn't save: the star stays as it was and `alert` says "Couldn't save. Your data wasn't changed.", under the title row on Book detail and in an open Spine popover; on Tiles and List, or when the popover has closed, once under the filter row above the results, without scrolling to it; emptied at the next save attempt or filter change; focus stays where it is (E → Favourite star → Shown once saved, Couldn't save; State Patterns).
- UX-DR103: Favourites chip: first in the filter row, before Status, a lone toggle button (not in a `role="group"`) with `aria-pressed`, named "Favourites" (its leading star `aria-hidden`), no popup; a normal chip with a leading `row-size` star filled gold on or off, and when on the usual selected chip (`accent-soft` fill, 2px `accent` border) with the check glyph before the star. Shown whenever the catalog has Books, even when none is starred; never hidden or disabled. On, only starred Books show, ANDed with every other group and Search titles, in the bookcase, the list and the tiles; "N books match." is announced. Nothing starred: "No books match these filters." with "Clear filters". "Clear filters" turns every chip off, Favourites included, and moves focus to the Favourites chip. Not remembered between visits; never applies to Home's slice or the library meter (E → Component Patterns → Filter chips; D → Filter chips; E → State rows).
- UX-DR104: Unstar with the chip on: the Book hides once the refetch renders, as with any filter. Focus moves to the next remaining Book in sort order (its tile link, its row's title link, or its spine), else the previous one, else Search titles, and `status` announces "*Dune* is not a favourite. 11 books match." From the Spine popover the popover closes with its spine and focus follows the same rule (Focus after close row) (E → Favourite star → With the Favourites chip on).

**Stats finished list (FR-16)**
- UX-DR105: What's listed: finished Readings only, one row per finish (a Book finished twice in the range has two rows), so the row count always equals the books count, the range's or the selected bar's. Back-filled finishes are listed; side read marks are not. Newest first, same-day finishes by title, in the server's order; the page neither sorts nor counts (E → Stats → What's listed).
- UX-DR106: Finished list row: one `li` in an `ol` with no markers, holding one link to the Book's page. Left to right, `{components.stats-finished-row.gap}` apart: a `thumbnail-width` × `thumbnail-height` (44 × 64) thumbnail with `thumbnail-radius` corners, the cover `object-fit: contain` at the bottom with a `thumbnail-edge` hairline, `alt=""`; a text column with the title (`book-title-sm`, 600, `ink`) and the author as the catalog writes it ("Kent Beck and 2 others"; `body-sm`, `ink-secondary`), each one line cut with an ellipsis; a right-aligned end column with "Finished 14 Mar 2026 · 611 pages" ("1 page") in `meta`, `ink-secondary`, tabular figures, and the rating as Book detail's five stars, one image named "4 stars" ("1 star"), `star-size` 14px `star-gap` 2px apart, filled `accent`, the rest outlined `input-border`, never gold. An unrated row shows no stars and no "No rating" text but keeps the line's height. With no author the author line is left out and the title is vertically centered. Rows are divided by `divider` with `padding-y` above and below. Name, by `aria-label`: "*Designing Data-Intensive Applications*, Martin Kleppmann, finished 14 Mar 2026, 611 pages, 4 stars", ending at the pages when unrated and without the author part when there is none. Hover and `:focus-visible` underline the title only (with a focus twin for the copy test); focus draws `{components.focus-ring}` around the whole row. Same layout in dark (D → Stats finished list → Row; E → Stats → The row). Amended by UX-DR159 (Epic 20, FR-33).
- UX-DR107: Finished list typeset cover: a missing or failed cover gets the read typeset cover at thumbnail size: the Book's exact spine color, `{components.stats-finished-row.typeset-edge}` all round, and a `typeset-plate` plate `typeset-plate-inset` (5px) in from the sides, `typeset-plate-top` (19px) from the top and `typeset-plate-height` (18px) tall with `{components.catalog-tile.typeset-plate-radius}` corners, holding no text; the same in both themes. Forced colors: `Canvas` with a `CanvasText` border, as on a tile; the stars follow Book detail's Readings (D → Stats finished list → Typeset cover; D → forced colors). Amended by UX-DR153 (Epic 20, FR-33).
- UX-DR108: Finished list heading: an `h2` in `panel-heading`, `ink`, directly above the list: "Finished this month", "Finished this year", "Finished last year", "Finished, all time"; Custom "Finished 1 February – 15 April 2026", "Finished 1 December 2025 – 15 January 2026" across a year end, "Finished 3 – 17 March 2026" inside one month, "Finished 14 March 2026" for a single day; with a bar selected "Finished in March 2026" or "Finished in 2024". An empty range has no heading and no list, only today's "No books finished in this range." or "No books finished yet." (E → Stats → Heading, Empty; State Patterns).
- UX-DR109: Bars as toggle buttons (story 17.2): each bar with at least one finish is a `button` with `aria-pressed`, named "March 2026, 3 books, 912 pages" ("2024, 1 book, 304 pages"; numbers grouped, "1,204 pages"), an accepted exception to "the name starts with the label" and to WCAG 2.5.3 (Label in Name): the short visible labels aren't one run in the name, so axe's `label-content-name-mismatch` is excluded for the chart's bar buttons only, and the visually hidden table gives the same numbers (Oleg, Story 17.2 option A, 2026-11-27; `frontend/e2e/stats.ts` `statsAxeViolations`); the whole column, value to period label, is the target. A bar with no finishes is drawn as before, isn't a button, can't be focused, and its value and period text are `aria-hidden`. The chart is a `group` named "Finished by month" or "Finished by year". One Tab stop (roving `tabindex`): Tab lands on the last focused bar if it is still in the chart, else the selected bar, else the latest bar with finishes; a range change forgets the last focused bar. Left and Right move to the previous and next bar with finishes, skipping empty ones, without wrapping; Home and End go to the first and last; Up and Down do nothing; Enter and Space press. Pressing selects the bar and narrows the list, releasing any other; pressing the selected bar widens the list; focus stays on the bar. The two big numbers keep the whole range (E → Stats → Choosing a bar; E → Accessibility → Keyboard, Names).
- UX-DR110: Bar states: the selected bar's track gets `{components.monthly-bar.selected-ring}` and its value and period labels turn `selected-label` (`ink`) at weight 600; the other bars with finishes keep `ink-secondary` labels at full contrast and only their fill drops to `dimmed-fill-opacity` (0.35); with no bar selected every bar is drawn as before. Focus: `{components.focus-ring}` around the track, moved out to `selected-focus-offset` (6px) on the selected bar so ring and focus both show. Hover: pointer cursor only. No motion. Forced colors: the dimming is dropped, the selected ring becomes a 2px `Highlight` outline at offset 0, and focus takes the system color at the 6px offset (D → Monthly bars; D → forced colors; D → Do/Don't).
- UX-DR111: **Show the whole range**: a `button` styled as a link, in `meta`, `{spacing.4}` after the heading's text on its baseline, a sibling of the `h2` (so the heading's name stays the period), shown only while a bar is selected. Pressing it widens the list to the range and moves focus to the bar that was selected, now unpressed and the chart's Tab stop (E → Stats → Show the whole range; D → Stats finished list → Heading).
- UX-DR112: Stats announcements, in the polite `status` region: selecting a bar announces "Finished in March 2026: 3 books." ("Finished in 2024: 1 book."), the count being the bar's books; widening, by the bar or by Show the whole range, announces the range line ("12 books, 4,310 pages."), as a range change does. Opening Stats (the nav, a reload, Back, a link with a range and bar), a fallback, and a release after a refetch announce nothing (E → Stats → Announcements; Microcopy).
- UX-DR113: Stats address: `/stats?range=thisMonth|thisYear|lastYear|allTime|custom`, Custom adding `from` and `to` (`YYYY-MM-DD`, in order), a selected bar adding `period=YYYY-MM` or `YYYY`; a preset kept by name. Every change replaces the history entry and never adds one: Back from Stats leaves Stats in one step; Back from a Book returns to the same range, bar and list. Nothing in `localStorage`. A replace on Stats doesn't move focus to the `h1` or scroll; arriving on Stats, Back from a Book included, focuses the `h1` and opens at the top. A plain `/stats` opens on This year with no bar and isn't rewritten until the first change; the Stats nav link opens a plain `/stats`, even from Stats. A bad address (an unknown `range`, a Custom without two valid dates, a `period` that isn't a bar with finishes in the shown range or is the wrong kind) falls back quietly with no message, and the address is replaced with what the page shows (E → Stats → Address; State Patterns → Stats, bad address).
- UX-DR114: Stats layout: one left-aligned column, `{spacing.5}` between blocks: `h1` "Stats"; the range picker (From and To under it for Custom); the two big numbers; the monthly bars at full width; the finished list's `h2` with Show the whole range; the list at full width. Mock `epic17-options.html`, row R2 and bar B2; where the mock and the spines differ, the spines win (D → Layout & Spacing → Stats).

**Home slice by recent use (FR-24, Epic 18)**
- UX-DR115: Home slice order (EXPERIENCE.md → Bookcase → Home slice): a run of Books, not rows cut from the bookcase: the Main book, then Up next, then every other Book by last touch, newest first; with no Main book or no Up next the run starts with the next Book; same-moment ties by title A–Z ignoring case and accents, then stored order. Packed into rows left to right as on Catalog; the first 3 rows (fewer when the library fills fewer). Filters never apply. Spines, markers, the star mark, the legend and the meter look as on Catalog; no label or help text about the order; the header keeps the meter and "See all in Catalog". Recomputes on resize, never scrolls internally. The `list` keeps its name "Bookcase slice, N rows". The key-home mock predates the order; the text wins. No new copy string, color or token.
- UX-DR116: Touch (EXPERIENCE.md → Home slice → Touch): a page logged; a Reading started, resumed, paused or finished; a Card note added, edited or deleted; the Book added or edited (details, cover, Spine color, favourite star, Purpose, a Side read mark added or removed, set as Up next); its Book detail opened. An agent's changes count as the app's; an agent only reading a Book, a restore and an export touch nothing. Each change counts from its moment; where only a date is known (start, pause or finish dates from before Epic 18, a restored file, a back-dated **Finished on**) from 00:00 that day, so any timed touch that day is more recent. (Epic 19: planning a sequence and the Up next fill aren't touches, AR94.)
- UX-DR117: Recently viewed (EXPERIENCE.md → Home slice → Recently viewed): remembered on this computer, in this browser only, like the Catalog's chosen view; not in the library, an export or a restore; another browser or cleared site data starts with none, and the slice orders by the other touches alone; unreadable stored values are ignored. Recorded when Book detail shows the Book: each navigation to it, Back and Forward included, and a reload; not a window-focus refetch; nothing when the page can't load the Book.
- UX-DR118: Live reorder (EXPERIENCE.md → Home slice → Live reorder; Focus after close): the slice reorders once the refetch renders: after a save in this tab (e.g. **Set as Up next** or the favourite star in the Spine popover) or, for a change made elsewhere (an agent's included), when the window regains focus; nothing moves before that. Focus on a spine, the Tab stop and the focus a closing popover returns to follow the Book. An open Spine popover stays open and moves with its spine, focus staying inside it. A Book pushed past row 3 leaves the slice; if its spine held focus or its popover was open (the popover closes), focus goes to the spine now standing in its old place, else the slice's last spine.
- UX-DR119: Slice keyboard (EXPERIENCE.md → Bookcase → Keyboard): the same roving model as Catalog, with Left/Right and Home/End following the slice's own order, not Catalog's sort.
- UX-DR120: Finish moment in the new order (EXPERIENCE.md → State Patterns → Finish moment): after **Done** for the Main book the slice is redrawn in its new order; the finished Book stands right after Up next (first if there is none) and the moment plays there, scrolling the spine into view if needed; re-read and the header line, meter and announcement as today. Until 18.2 a finish from Book detail counts from 00:00 (AR80), so 18.1 asserts the placement only on the page-field path. Amended by UX-DR161 (Epic 20, FR-33).
- UX-DR121: Flow 17 "The Books at hand" (EXPERIENCE.md → Key Flows): Tuesday's Home after Monday's view of *Refactoring*, an agent's Card note on *Thinking in Systems* and an agent-added *A Philosophy of Software Design*: *Atomic Habits*, *DDIA*, *Philosophy*, *Thinking in Systems*, *Refactoring*, all on row 1; **Set as Up next** on *Philosophy* puts it second with focus on its spine; Catalog is still by Author; in another browser only the view is missing.

**Reading sequences (FR-32, Epic 19).** From EXPERIENCE.md and DESIGN.md as updated on 2026-12-18 (`deded97`, `40b8ca7`). Mock: `mockups/epic19-sequences.html` (blocks A–E); where it differs, the spines win (the differences are listed in D → Sequences).
- UX-DR122: Nav and pages (E → Information Architecture, Accessibility Floor → Structure): **Sequences** sits right after Catalog: Home · Catalog · Sequences · Stats · Card notes · Backup, and is the `aria-current="page"` item on an open sequence too. Sequences has the `h1` "Sequences"; an open sequence is its own page, `/sequences/<id>`, with the sequence's name as `h1` and in the title ("Learn Rust — bookvie"). No Back to top on either.
- UX-DR123: Numbers line (E → Sequence progress): "2 of 5 Books · 840 of 1,900 pages · 44%": finished Books, pages read, percentage rounded down, numbers grouped; with one Book "0 of 1 Book · 120 of 300 pages · 40%". An empty sequence has none. A Book on its last page but not finished counts all its pages and isn't a finished Book.
- UX-DR124: Sequences page (E → The Sequences page): the `h1` with **New sequence** beside it, then one card per sequence in creation order, which never changes by itself. A card: the name as an `h2` holding a link to the open sequence, a "⋯" button "More actions for Learn Rust" with **Rename** and **Remove sequence**, the numbers line, the bar, and one line from the first match: holds the Main book, "Reading now *X* · p.160 of 400", no button; the next Book paused, "Next *X* · paused at p.90 of 310", **Resume**; the next Book with no Reading, "Next *X* · 220 pages", **Start reading**; all finished and none is Main, "All 3 Books finished. It stays here until you remove it." ("Its Book is finished. It stays here until you remove it."), **Remove sequence**; no Books, "No Books yet.", no button. The title in the line links to Book detail; the buttons carry the title in their name ("Resume Hard Conversations", "Remove sequence SQL refresher"); **Start reading** and **Resume** open the Start dialog.
- UX-DR125: Sequence card, visual (D → Sequences, `components.sequence-card`): a `surface` card with a `line` border, `rounded.xl`, `22px 24px` padding, cards `spacing.4` apart in one full-width column. The name in serif 22px/28px at weight 500, an `ink` link underlined on hover and focus only, one line with an ellipsis (the link's accessible name is always whole); the Main book card's "⋯" at the right; the numbers line in `body-sm`/`ink-secondary`, tabular; the bar; the last line in `body-sm`/`ink-secondary` with the title as a serif `book-title-sm` `ink` link and its button a 42px `button-secondary` at the right end. The line keeps that height without a button.
- UX-DR126: Open sequence, layout (E → The open sequence; D → Layout, Sequences): in order, the "← All sequences" link (arrow `aria-hidden`); the `h1` in `book-title-lg`, up to 3 lines, with **Rename** and **Remove sequence** as `button-secondary` at the right end; the progress card, full width, `surface`, `spacing.6` padding, the percentage in `gauge-figure` at the left, "2 of 5 Books finished · 840 of 1,900 pages" in `body`/`ink-secondary` at the right on the same baseline, then the bar with its numbers; `spacing.6` below, the list (fluid) beside a `spacing.side-column` column with "How long until…?" and Add a Book, `spacing.4` apart.
- UX-DR127: Books in order, content (E → The Books in order): an `ol` named "Books in *Learn Rust*". Each row: drag handle, number, cover or typeset cover (read or unread as on a tile), title linking to Book detail, "author · N pages", status, buttons. Status: "Finished", "Main book · p.160 of 400", "Up next", "Up next · paused at p.90 of 310", "Paused at p.90 of 310" or "Not started"; a finished Book starts with "Finished" and adds what else is true ("Finished · Main book, p.12 of 300", "Finished · paused at p.12 of 300", "Finished · Up next", "Finished · Up next, paused at p.12 of 300"); a Side read ends with ", on the side". The next Book's row alone has a compact **Start reading** or **Resume** before **Move up**, unless it is the Main book. Amended by UX-DR159 (Epic 20, FR-33).
- UX-DR128: Sequence row, visual (D → Sequences, `components.sequence-row`): one `surface` card, `rounded.xl`, rows divided by hairlines, `12px 18px 12px 14px` padding, 14px gaps: a six-dot handle in `input-border` with a 24px-wide target and a grab cursor; the number right-aligned in `body`/`ink-secondary`; a 44 × 64 cover or the Stats list's typeset cover (the unread variant is the tile's without text); the title in `book-title-md`, up to 2 lines; a 30px `button-secondary` for Start or Resume; then three 32px square icon buttons (up arrow, down arrow, ×), 6px apart. The Main book's row has a `surface-inset` background and an `accent` status at weight 600; other statuses are `ink-secondary`. In a list narrower than 840px every row's status moves to its own line under "author · N pages", so at 1024px the title still has about 200px. A disabled arrow keeps its shape with an `ink-tertiary` glyph.
- UX-DR129: Move up and Move down (E → The Books in order): icon buttons "Move up Ownership by Example" and "Move down Ownership by Example" that move the Book one place. At the ends they stay focusable with `aria-disabled="true"`, described "Already first." or "Already last." Focus stays on the pressed button, which moves with its Book. `status` announces "*Ownership by Example* is now Book 1 of 5." Presses while a save is out are ignored (AR92).
- UX-DR130: Drag (E → The Books in order → Drag, Interaction Primitives; D → Sequences → Dragging): the handle drags the row with the mouse; the row stays in place at 0.5 opacity and a 2px `accent` line runs the list's full width where it will land; no shadow, lift or sliding rows. Esc or a drop outside the list cancels; a drop in the same place changes and announces nothing; a drop announces the Move sentence. The handle is `aria-hidden` and no Tab stop, since the move buttons do the same job. This is the app's only drag and drop.
- UX-DR131: Remove a Book (E → The Books in order → Remove): an icon button "Remove Ownership by Example from the sequence" takes it out at once, with no confirm. `status` announces "*Ownership by Example* is out of *Learn Rust*." Focus goes to the next row's **Remove**, else the previous row's, else **Search titles**.
- UX-DR132: Add a Book (E → Adding Books; D → Sequences → Add a Book): a section pane "ADD A BOOK" with a **Search titles** field, its label above it. Results only for non-blank text: titles containing it, ignoring case, in title order, the first 8, then "and 12 more. Type more of the title."; none: "No titles match “query”."; `status` "N books match." after about 500 ms; Esc clears. Each row: title and "author · N pages" with **Add** ("Add Systems Programming Basics"); a Book in another sequence shows "In *Leadership*" instead and **Move here** ("Move here Systems for Managers"); one already here shows "In this sequence" and no button. A press puts the Book at the end, keeps the text, and the button reads **Added** ("Added Systems Programming Basics", `aria-disabled="true"`, described "In this sequence.", `ink-tertiary` text) with focus kept, until the text changes; if the Book is removed first it turns back into **Add**. `status`: "*X* is Book 6 of 6 in *Learn Rust*.", plus "Moved from *Leadership*." after a move.
- UX-DR133: Add to sequence dialog (E → Adding from Book detail; D → Components): **Add to sequence** opens a modal `dialog` "Add *X* to a sequence" ("Move *X* to another sequence" when it is in one), 440px. A radio group **Sequence** in the Sequences page's order, each with its size ("Learn Rust, 5 Books"), then **New sequence**; the Book's current sequence isn't listed; nothing preselected; opening focus on the first option; the list scrolls beyond 320px. **New sequence** shows a **Name** field; with no sequence to choose, the radios are left out and the dialog opens on **Name**. Creating and adding is one save. **Add** or **Move** confirms, **Cancel** or Esc changes nothing. Afterwards the place line and the button's label update and `status` speaks the Adding Books sentences.
- UX-DR134: Sequence name dialog (E → Naming and renaming, Validation messages; D → Components): a 440px modal `dialog` "New sequence" with **Name**, **Create sequence** and **Cancel**; Enter creates; then the empty sequence opens with focus in **Search titles** and `status` says "Created *Learn Rust*." **Rename** opens it as "Rename sequence", the name filled in and selected, with **Save**; "Renamed to *Learn Rust well*."; an unchanged name closes it and saves nothing. Messages: "Name is required.", "There is already a sequence named *Learn Rust*.", and in the Add to sequence dialog "Choose a sequence."; focus moves to **Name**, or to the first option.
- UX-DR135: Remove sequence (E → Removing a sequence): from a card's "⋯", a finished card or the open sequence, the Confirm dialog "Remove *Learn Rust*? Its 5 Books and their readings stay in your library." ("Its Book and its readings stay in your library."; "Remove *Learn Rust*? It has no Books."), with **Remove sequence** and **Cancel** (default focus); a failed save shows inside it. `status` announces "Removed *Learn Rust*." From the open sequence the app goes to Sequences.
- UX-DR136: Empty states (E → State Patterns; D → Sequences → Empty): no sequences, "No sequences yet. Line up Books to read one after another." with **New sequence** (`button-primary`) under it and none beside the `h1`; an empty open sequence, "No Books in this sequence yet. Find one by its title under Add a Book.", with no progress card and no pace calculator. Plain `body`/`ink-secondary` text in a `surface` card, no planks, no illustration.
- UX-DR137: Failures and changes elsewhere (E → The Books in order, Changed while you looked): a failed move, drag or **Remove** shows the couldn't-save line under that Book's row, a failed **Add** or **Move here** under that result. A stale order: `alert` "The new order wasn't saved, because it doesn't match the Books in this sequence now." (amended 2026-12-20, Epic 19 retro item 131), the list refetched; after a refused Move, focus stays on the button or goes to the `h1` if its Book is gone; a refused drag moves no focus. A sequence that is gone: "This sequence isn't there anymore.", above the buttons in a dialog, which stays open with its list refreshed; the open sequence becomes "Page not found". A deleted Book: "This book isn't in your catalog anymore." Already so counts as done, with the usual announcement.
- UX-DR138: Book detail (E → Book states → Book detail actions, Book detail; D → Book detail): under the metadata a Book in a sequence has the `body-sm` sans `link` "Book 3 of 5 in *Learn Rust*"; otherwise nothing. The action stack always has **Add to sequence** (**Move to another sequence** when it is in one) before **Add card note**. Being in a sequence changes no spine, marker, tile or accessible name.
- UX-DR139: Sequence bar, visual (E → Sequence bar; D → Sequence bar, `components.sequence-bar`): one segment per Book in order, 20px tall on a card and Home, 28px on the open sequence, 4px corners, `flex: <pages> 1 0`, `spacing.1` apart, at least 16px wide, the minimum giving way to an equal share when the Books don't all fit, so it never overflows or wraps. Finished: the exact spine color with a 1px `spine-edge`. Not finished: `spine-unread-fill` with a 1.5px `spine-unread-outline`, filled from the left to its page in the exact spine color and ending in a 2px `spine-edge` line; nothing at 0 pages; full on its last page but keeping the unread outline and the line. No text on a segment. On the open sequence only, each Book's number 6px under its segment in `meta`/`ink-tertiary`, the Main book's in `ink` at 600, all left out when segments go below the minimum. Same fills in both themes. Amended by UX-DR160 (Epic 20, FR-33).
- UX-DR140: Sequence bar, accessibility (E → Sequence bar): one progressbar named by the sequence's name, `aria-valuemin="0"`, `aria-valuenow` the pages read, `aria-valuemax` the total pages, `aria-valuetext` "2 of 5 Books, 840 of 1,900 pages, 44%"; segments not exposed, numbers `aria-hidden`. Read-only: no Tab stop, hover or popover. An empty sequence has no bar.
- UX-DR141: Pace calculator for a sequence (E → Component Patterns → Pace calculator; D → Components): a section pane on the open sequence, always expanded, the field and "pages/day" on one line, the result under it, then "1,060 pages left" ("1 page left") in `body-sm`/`ink-secondary` whenever the field shows, with or without a result; "Nothing left to read." replaces all of it when nothing is left.
- UX-DR142: Home's Sequence pane (E → Home's Sequence pane; D → Sequences → Sequence pane, `components.sequence-pane`): a `section` with the `h2` "Sequence" under the Main book card, `spacing.4` below it: the name in serif 20px at weight 500 as a link (one line, ellipsis), the place in `body-sm`/`ink-secondary`, the numbers line at the right end, wrapping under the name when narrow, and the bar. The place: a Main book, "Book 3 of 5"; right after a Main book in a sequence was finished, "*Async Rust in Practice* finished"; no Main book but an Up next Book, "Up next: Book 4 of 5". Hidden, with no placeholder or hint, when that Book is in no sequence or there is neither. After a finish it stays with the finished Book's sequence for that visit, until Oleg leaves Home, reloads or starts a Book.
- UX-DR143: The segment's finish fill (E → Home's Sequence pane → The fill, State Patterns → Finish moment, Motion; D → Finish fill): while the Finish dialog is open the segment keeps the page saved before the last page, and every number already counts the saved page. **Done** fills it left to right from there to full with the spine, the same 600 ms ease-out, with no ring; instant under reduced motion, never replayed. Cancel or Esc shows it full at once, still with its unread outline. Opened another way (**Mark finished**, or **Update** with the last page already saved), it starts at the saved page; if that is the last page, only the edge changes. `status` adds "*Learn Rust*: 3 of 5 Books." A re-read's segment is already full, so only the spine's ring plays. Amended by UX-DR161 (Epic 20, FR-33).
- UX-DR144: Finish dialog's Up next line (E → Finish dialog → Up next after a finish; D → Finish dialog): one plain line above the buttons, in `body` with titles in serif, part of the dialog's description, only when the fill pushes a Book out: "*Rust Under the Hood* becomes Up next. *Hard Conversations* moves to Waiting for you." (or "stays on the side.", or "returns to the catalog."). No line when the slot was empty, is kept or already holds the next Book.
- UX-DR145: Keeping a parked Book (E → Book detail → Keeping a parked Book): a Book of a sequence that is Up next but wasn't chosen by hand still shows **Set as Up next** on its Book detail, with the hint "Keeps it Up next when you finish a Book of a sequence." Pressing it makes the Book chosen by hand, and the button goes. The Spine popover doesn't offer it. A Book that a finish put in Up next and that is in no sequence any more gets the same button and hint, because the next fill can push it out too (amended 2026-12-19, Epic 19 retro item 126).
- UX-DR146: Lost sequences in restore wording (E → Agent conversations → Restore, Confirm dialog): amends UX-DR79 and UX-DR80. Preview: after books and card notes a line "1 sequence: SQL refresher", with up to 5 names then "and N more", in the Sequences page's order, only when one would be lost; nothing lost: "No books, card notes or sequences were added since *date, time*." bookvie's confirmation names only the kinds that would be lost, in that order, with "added since" after the first: "You'd lose 3 books added since (…), 18 card notes, 1 sequence (SQL refresher), and every other change since then."; only sequences: "You'd lose 1 sequence added since (SQL refresher), and every other change since then." "This backup:" and "Now:" still count only books, card notes and covers. The Backup page's dialog: "Replace all data with this file? Your current books, readings, card notes and sequences will be replaced."
- UX-DR147: Type, contrast and forced colors (D → Colors → Contrast, Forced colors, Typography): serif also for sequence names shown as names (card, Home's pane, the open sequence's `h1`), never elsewhere. No new color, typography, radius or spacing primitive: the four `sequence-*` components use existing tokens and literals, so `tokens.css` doesn't change. Under forced colors, fills use `forced-color-adjust: none` with `CanvasText`, every segment keeps a `CanvasText` outline with a `Canvas` fill, the fill line, handle and drop line are `CanvasText`, and the current row's tint is dropped.
- UX-DR148: Names, announcements and focus (E → Accessibility Floor, Focus after close): the list's icon buttons are exceptions to "every control has a visible label", named as in UX-DR129 and UX-DR131. The polite `status` region also carries a sequence created, renamed or removed and a Book added to, moved in or taken out of one. Focus after: created, **Search titles** on the new page; New sequence cancelled, **New sequence**; rename, its opener (the card's "⋯" or **Rename**); the Add to sequence dialog, its button; Remove sequence from a card, the next card's name link, else the previous card's, else **New sequence**; from the open sequence, the Sequences `h1`; any Confirm cancelled, the opener (the "⋯" when a menu item opened it). Esc also cancels a drag in progress.
- UX-DR149: Flow 18 "Learn Rust, in a row" (E → Key Flows): create *Learn Rust*, add five Books, drag one to second place, "2 of 5 Books finished · 680 of 1,900 pages"; start Book 3, which parks *Hard Conversations* from *Leadership* in Up next; finish it from p.372 and the dialog names the push-out; the spine and the third segment fill together, "3 of 5 Books · 1,080 of 1,900 pages · 56%", with *Rust Under the Hood* offered; after the last Book, remove the sequence. Failure path: an agent adds a Book mid-drag and the drop is refused. Variants: move a Book to a new sequence from Book detail, then rename it; keep *Hard Conversations* with **Set as Up next**.
- UX-DR150: Finished spine (D → Colors → Finished fade, Spine → Read; E → Book states): amends UX-DR24 and UX-DR25. A Book with a finished Reading (read-ever) fills its spine with its color faded `components.finished.spine-fade` (50%) toward the current theme's `shelf-wall`, `color-mix(in srgb, <color> 50%, <shelf-wall>)`, keeping its hue; the label strip, its label and `spine-edge` stay at full strength. Book states table, Spine column: "Faded" (finished, no Reading; finished, Up next) and "Faded, re-inked to %" (re-reading as Main; re-read paused). Names unchanged: "finished", "finished, Up next", "finished, re-reading, 12%", "finished, waiting for you, page 40". No stamp on spines.
- UX-DR151: Re-ink on a spine (D → Spine → Re-read; Colors → Finished fade → Re-ink): while a finished Book has an unfinished Reading (Main or paused), its full color fills the open part below the label strip from the plank up to its reading percentage, with `components.finished.reink-line` (`2px solid spine-edge`) at the level, exactly as a never-read Main book's fill; above it the spine stays faded. At 0% there is no re-ink and no line. The Main-book marker, or the paused marker (sand, sky if Up next), as before.
- UX-DR152: Finished picture cover (D → Finished covers and the stamp): `components.finished.cover-filter` (`grayscale(1)`), then a `cover-wash` (20%) wash of `cover-wash-color` (`shelf-wall` of the current theme) over the visible cover; the cover hairline stays. Re-ink on a re-read: the full picture below the reading percentage (0% at the visible cover's bottom edge, 100% at its top) and the gray, washed cover above, with `reink-line` across the visible cover's width. No motion: the gray and the stamp appear at once wherever the cover is next drawn after a finish.
- UX-DR153: Finished typeset cover (D → Finished covers and the stamp; Catalog tile → Typeset cover, read; Stats finished list → Typeset cover): amends UX-DR57 and UX-DR107. Its fill is the spine color faded as a spine's (re-inked on a re-read, full color below the level); the plate, title and author stay at full strength; it is not grayed or washed. The tile plate keeps its 34px top; the Stats and sequence-row plate holds no text. Stamped.
- UX-DR154: No-cover placeholder (D → Components → No-cover placeholder): amends UX-DR23. Unchanged on a finished Book except that it carries the FINISHED stamp; no color to fade. Used by the Main book card, the Up next row and suggestion, and Book detail; there a picture cover that fails to load also falls back to the placeholder, stamped when finished (Oleg, 2026-12-21, AR104).
- UX-DR155: The FINISHED stamp, full (D → Finished covers and the stamp; `components.finished-stamp`): a rectangle turned `rotate` (−12deg), centered on the visible cover, above the wash and the re-ink. Outside in: a `halo` (1.5px `spine-label-strip`) outside the paper; `paper` (`spine-label-strip`) with `paper-padding` 3px; a 2px `outer-rule` in `ink` inside the paper's edge (1px of paper between the two rules); a 1px `inner-rule` around the word with `word-padding` `5px 11px 4px`; the word FINISHED in `font-family` (system-ui stack), weight 800, 14px, line height 1, letter spacing 0.18em, in `ink`. No shadow, texture or rough edge. On covers 140px wide and up: Catalog tiles, the Main book card (200×300) and Book detail (200×300). Two sizes only, never scaled with the cover; it may overhang a short, wide cover. No stamp while a cover image is loading; it appears with the cover and never moves. A failed cover gets the fallback (UX-DR153/154), stamped. `aria-hidden`, never focusable, no motion. Never on spines, sequence segments, Card note boxes or the open box strip.
- UX-DR156: The mini stamp (D → Finished covers and the stamp → Sizes): on the 44×64 thumbnails (Up next row, the empty Main book card's Up next suggestion, Stats finished list rows, sequence rows), with `mini-font-size` 5.5px, `mini-letter-spacing` 0.06em, `mini-paper-padding` 1px, `mini-outer-rule` 1px, `mini-inner-rule` 1px, `mini-word-padding` `2px 2px 1px`, no halo; the two rules touching and reading as one 2px rule is accepted. It shows at every size, even where the word is hard to read (plan D10). It scales exactly with the thumbnail (SVG), so the browser's minimum font size can't enlarge the word.
- UX-DR157: Stamp navy and tokens (D → Colors → Stamp navy; frontmatter `components.finished`, `components.finished-stamp`): navy `#2F4A6D`, a literal in `components.finished-stamp.ink`, not a `colors` primitive, the same in both themes, used for the stamp's rules and word only; word and rules on the paper 8.53:1. Every finished token (the stamp's, the fade and the wash) is mirrored in `tokens.css` together, in the first story that draws any part of the look.
- UX-DR158: The finished ribbon is retired (D → Catalog tile; Direction history → Finished books fade): retires UX-DR56's ribbon and its `ribbon-*` tokens. A tile's marks are the FINISHED stamp on a gray cover (read-ever) and the reading bar (an unfinished Reading, to `percent`); a re-read shows the stamp, the re-ink and the bar at the same percentage. The favourite star stays at the cover box's top left, clear of the stamp, drawn above the stamp and the wash (amends UX-DR98); Tab order unchanged (tile link, then its star). The tile's `img` keeps empty `alt`; the stamp and the bar are `aria-hidden`.
- UX-DR159: Where the look applies (D → Colors → Finished fade → Where; E → Book states covers note): the Bookcase (Catalog and Home's slice); the List view's mini spine glyph (amends UX-DR21) and the Spine popover's status glyph (amends UX-DR28), faded only; the bookcase legend's "finished" swatch, a faded mini spine, with no legend item for a re-ink (amends UX-DR26); Tiles; Book detail's cover (Book detail has no status-line glyph to fade; Epic 20 retro item 142); Home's Main book card cover (amends UX-DR33), the Up next row and the empty card's Up next suggestion (amends UX-DR34, UX-DR38); Sequences' rows (amends UX-DR127) and bar segments; the Stats finished list (amends UX-DR106: every thumbnail faded and stamped, a re-read re-inked). Not on Card notes: a box's front and the open box strip keep the full spine color (UX-DR86, UX-DR89 unchanged).
- UX-DR160: Finished sequence segment (D → Sequence bar → Finished; E → Sequence bar → Segments): amends UX-DR139. A finished Book's segment is filled with its spine color faded as a spine's, toward `shelf-wall` even on a `surface` card, with `components.sequence-bar.read-edge` all round. While it is re-read, its full color fills from the left to the re-read's percentage, ending in `reink-line`; it still counts all its pages. Finished and full-but-not-finished still differ by outline. No stamp.
- UX-DR161: The finish moment, first finish (E → State Patterns → Finish moment, Motion; D → Finish fill): amends UX-DR42, UX-DR120 and UX-DR143. On Home's slice the spine fills with its full color from its current fill to the top, about 600 ms ease-out, with the highlight ring; the ring holds about 600 ms at full fill; then it fades out (about 600 ms) and the spine's color fades with it to the finished fade, where it stays. The Book's segment in Home's Sequence pane fills to full over the same 600 ms and fades in step (no ring). Under reduced motion the spine and segment land faded at once. Never replays. Covers of the finished Book show gray and stamped wherever they are next drawn, at once. Header line, meter and announcement unchanged.
- UX-DR162: The finish moment, re-read (E → State Patterns → Finish moment, re-read): the spine is faded and re-inked to its percentage; the re-ink fills to the top in full color with the ring over the same 600 ms, then fades with the ring, as on a first finish. Its segment, already counted full, does the same with its re-ink. The stamp was already there. Header line "Finished *X* again."; the meter doesn't change.
- UX-DR163: Change color shows full colors (D → Book detail → Change color block; Colors → Finished fade → Applied on top): amends UX-DR29. The Change color swatches, the "From cover" chip's dot and the color line's swatch show the full color, even on a finished Book whose spine is faded. Nothing stored changes.
- UX-DR164: Forced colors (D → Colors → Forced colors; E → Accessibility Floor): a read spine keeps its own fill (`forced-color-adjust: none`, `CanvasText` edge, as built since Epic 1), so it shows faded and re-inked as in normal mode, its re-ink line `CanvasText`; sequence segments fill with `CanvasText`, so the fade and the re-ink have no effect there (Oleg, 2026-12-21, correcting DESIGN.md); a typeset cover is already `Canvas` with a `CanvasText` border; a picture cover's gray, its wash (`forced-color-adjust: none`) and its re-ink stay as drawn, and the re-ink line becomes `CanvasText`. The stamp sets `forced-color-adjust: none` with its paper `Canvas` and its rules and word `CanvasText`, and never vanishes.
- UX-DR165: Contrast and names (D → Colors → Contrast; E → Accessibility Floor → Finished fade): the fade's fill pairs are under 3:1 by design and are not a deviation (faded vs unread fill 1.83 light / 1.55 dark; faded vs `shelf-wall` 1.57 / 1.70; re-ink line vs faded fill 3.03 / 2.02; full vs faded across the line 1.68 / 1.79): `spine-edge` (at least 3:1 against the wall) carries the shape, and the label strip, the unread outline and the name carry the state. Accessible names don't change; the stamp and the gray are `aria-hidden` decoration.
- UX-DR166: Dark theme (D → Brand & Style; Catalog tile → Dark theme; Stats finished list → Dark theme): finished fills fade toward the dark `shelf-wall` (`#1E201C`), and a picture cover's wash uses it, so a faded spine sinks into the wall; the stamp, its paper, its ink and the typeset plate are the same in both themes.
- UX-DR167: Flows (E → Key Flows 1, 4, 9 and 18): Flow 1's 18 new outlined spines stand out among the faded ones; Flow 4's teal spine fills from 58% to the top, then fades to pale teal with the ring, and its re-read variant shows no re-ink at p.0, the spine and the Main book card's cover re-inked to 40% at p.96 of 240 under a thin dark line with the stamp still on, and "Finished Thinking in Systems again." with the meter unchanged; Flow 9's *Dune* spine stands faded and its tile gray and stamped; Flow 18's two finished Books are faded at the left of the bar, and on the finish the spine and its segment fill with ochre and fade with the ring to a pale ochre.
- UX-DR168: When the phone layout applies (E → Phone layout → When it applies; D → Viewport): checked live by the browser alone, with no setting; held sideways it is the same layout, wider, and turning the phone keeps open sheets, panels and typed text. Amends the 1024px viewport rule for the phone only.
- UX-DR169: Page and control sizes (D → Phone layout → Page, Control size): one column; `phone.page-padding`, `block-gap` and `card-padding` (16px each); long titles wrap; buttons and fields 48px tall; every other control of the four jobs at least 44px high; spines stay 28px wide; no new colors. Anything not named keeps its desktop look, in one column.
- UX-DR170: Bottom bar (D → Bottom bar; E → Bottom bar and More): `nav` "Main", fixed, 64px, four equal items with an icon above a label: links Home, Catalog, Card notes, button More. Active: accent color, weight 600 and a 2px accent line on top; `aria-current="page"` on a link (Book detail marks Catalog); on Sequences, an open sequence, Stats and Backup, More is drawn active with `aria-current="true"`. After the page in Tab order; Skip to content stays first. Hidden on full-screen panels and under the Filters sheet.
- UX-DR171: More sheet (D → Bottom sheets → More; E → More sheet): **More** has `aria-haspopup="dialog"` and `aria-expanded`; modal `dialog` "More", as tall as its content, above the bar: rows for Sequences, Stats, Backup (the current one `aria-current="page"`), then Theme with its toggle. A link closes it and focuses the new page's `h1`; a theme applies at once and leaves it open. The DEV pill follows its heading.
- UX-DR172: Bottom sheet (D → `bottom-sheet`; E → Closing a sheet): heading left, 48px "×" ("Close") right, the desktop scrim. Closes by "×", a tap outside, Back or Esc, with focus back on its opener.
- UX-DR173: Android's Back (E → Sheets and full-screen panels): closes the topmost sheet, panel, pile, dialog, menu or popover exactly as Esc does and leaves the page where it was, dropping typed text without asking; with nothing open it goes back a page.
- UX-DR174: Page top (D → Page top): Home has the wordmark left and the date right on one line, with the DEV pill after the wordmark; other pages start with their `h1`, with no top bar; the update notice is a full-width band above.
- UX-DR175: Home on the phone (D → Home; E → Home): Main book card, Up next, Waiting for you, Sequence pane, On the side, bookcase slice with its meter. The card: 88 × 132px cover beside "MAIN BOOK", title and author, "⋯" at the top right (**Pause**, **Open book**); percentage and "p.N of M"; gauge; page row on `surface-inset` (label, 88px field, "of M", **Update** right); re-entry line; **Add card note** and the card notes button side by side, equal widths. That button's text and name: "4 card notes", "1 card note", "See card notes" with none. The page row and Update are on the first screen at 412 × 760px.
- UX-DR176: Full-screen panels (D → Add card note, New book; `full-screen-header`; E → Full-screen panels): full screen on `surface`, no scrim, no bar; a 64px header that stays put, with **Cancel** as plain text left, the heading in the middle and the save button (`button-primary`) right; no "×". Role, name, rules, messages and focus are the desktop panel's.
- UX-DR177: Add and edit a card note (D, E, same sections): Note fills the height left above the keyboard, with Page and **Add another** on one line under it; in edit mode **Delete** comes after the fields.
- UX-DR178: Card notes page (D → Card notes; E → Card notes): `h1`; Search card notes; the view toggle at full width; the count line; boxes one per row at the page's width, cards at 80% of the box, centered; box height, pile, pill, lift and fade unchanged. View remembered per browser, as on the desktop.
- UX-DR179: Pile (D → Pile; E → Pile): fills the screen above the bar. Header "Card notes" with the Book's title under it in serif italic and a square "×" right; one card fills the height left; then Order; then **Previous**, "N of M", **Next**, the two buttons 56px tall. No swipe. The bar still works; Tab goes from the pile to the bar and back.
- UX-DR180: Search fields (D → Search fields): Search titles and Search card notes have their visible label above the field, with no placeholder.
- UX-DR181: Catalog (D → Catalog; E → Catalog view): `h1` with **New book** (`button-secondary`) right; Search titles with **Filters** beside it; the view toggle at full width, Tiles · List · Bookcase; the books; then the library meter and "How long until…?". With no stored view, or an unreadable one, it opens in Tiles and stores nothing; a stored choice always wins.
- UX-DR182: Tiles and List (D → Tiles, List view; E → Favourite star): Tiles in three equal columns, 12px and 18px gaps, the caption the title alone on one line with an ellipsis; sideways as many columns as fit, never fewer than three. A List row stacks title, author, then the other facts in `meta`. A starred Book's star is a mark, not a button, and an unstarred Book shows none; the tile's name still ends ", favourite".
- UX-DR183: Filters button and sheet (D → Bottom sheets → Filters; E → Filters): the button's name is its text, "Filters" or "Filters · 2" (each chip or checkbox on counts one, Sort doesn't), with a filter glyph, `aria-haspopup="dialog"` and `aria-expanded`. The sheet covers the bar and stops 70px below the top. Sort with its direction toggle; Favourites; Status and Type as chips; Language, Tag and Publisher as `aria-expanded` rows that unfold 44px checkbox rows in place, no inner scroll; a closed row with picks shows the count, "Publisher, 1 selected". Values, order, counts and AND/OR rules are the desktop's.
- UX-DR184: Filters sheet behavior (E → Filters): each tap applies at once and `status` says "N books match."; the fixed footer button "Show 18 books" ("Show 1 book", "Show 0 books") counts what matches, Search titles included, closes the sheet and is never disabled; **Clear filters** shows beside "×" when a filter is on, keeps the sheet open, leaves Sort alone and focuses **Favourites**. The page's own "Clear filters" link, pressed with the sheet closed, clears the filters and focuses **Filters** (settled here on 2026-12-25; EXPERIENCE.md doesn't say it yet).
- UX-DR185: New book and Edit book (D → New book; E → New book): labels above fields. First screen: Title; Author(s); Pages and Edition; Publisher; Language and Type. **More details** (`aria-expanded`, its field names in `meta`): Subtitle, ISBN, Year, Finished on, Tags, Cover, Spine color; closed in a new form, open in Edit book when any of them has a value; a failed check inside it opens it before focus moves there. Save buttons and Cancel per UX-DR176.
- UX-DR186: Book detail (D → Book detail; E → Book detail): "‹ Catalog" link; first card with a 112 × 168px cover beside title, author, status and star, the `button-primary` at full width when there is one, then **Add card note** with a square "⋯" ("More actions") beside it; then the desktop's right column, one card each, "Details" first with one fact per row; card notes one per row. The menu holds every other action that applies, in the desktop's order, **Delete** last, with the same hints and dialogs. **Edit** closes the menu; when the panel closes, focus goes to "⋯".
- UX-DR187: Sequences (D → Sequences, Stats, Backup; E → Sequences): one column; the open sequence's side column under the list; a row's buttons under its text; no drag handle; **Move up** and **Move down** reorder.
- UX-DR188: Stats and Backup (same sections): one column. Bars that don't fit scroll inside their own box, which opens at the latest bar and scrolls a focused bar into view; the page doesn't scroll sideways. Everything on Backup works, Export and Restore included.
- UX-DR189: Other dialogs, menus and the Spine popover (D → same heading): at most the window's width minus 32px and never taller than the window; the content scrolls and the buttons stay in view.
- UX-DR190: Accessibility, forced colors and dark theme (E → Accessibility on the phone; D → Forced colors): the Accessibility Floor holds in full; no Reflow deviation on the phone; the bar and sheets get a `CanvasText` edge and the active item keeps its line; dark theme uses the existing dark tokens.
- UX-DR191: Flow 19, "The nightly page, on the phone" (E → Key Flows): 246 to 271 with one field and one button, nothing scrolled; a two-line card note with Page at 271, and Home's button then reads "5 card notes"; *Release It!* found in Tiles, 376 pages. Failure: 2711 shows "Page must be between 0 and 616." and nothing is saved. Variant: Filters, **Unread**, **Publisher**, Manning, "Show 18 books".

### FR Coverage Map

FR-1: Epic 1 - Book fields, create/edit/delete, Finished on back-fill, tags field, spine color; Epic 19 - a deleted Book leaves its sequence
FR-2: Epic 1 - Agent-friendly form (retired 2026-11-19; agents use FR-28)
FR-3: Epic 1 - Duplicate warning
FR-4: Epic 1 - Browse, search titles, open Book detail
FR-5: Epic 3 - Start dialog, start/resume/re-read, pausing the previous Main with "This pauses *Y*…"; Epic 4 - Up next displacement lines
FR-6: Epic 4 - Pause
FR-7: Epic 4 - Up next and Waiting for you; Epic 19 - whether Up next was chosen by hand, and keeping a parked Book there
FR-8: Epic 4 - Side reads
FR-9: Epic 3 - Purpose
FR-10: Epic 3 - Quick page update
FR-11: Epic 3 - Re-entry info and days left
FR-14: Epic 3 - Finishing the Main book, prompts, finish moment, re-read; Epic 4 - marking any non-Main Reading finished from Book detail; Epic 19 - finishing the Main book puts its sequence's next Book in Up next, with the Finish dialog's line; the segment fills with the spine; Epic 20 - the finish fills in full color, then fades with the ring; a re-read fills its re-ink
FR-15: Epic 6 - Quick pace calculator; Epic 19 - the sequence scope
FR-16: Epic 6 - Stats; Epic 17 - The finished list (`StatsView.finishes`), the bars as buttons, and the range and bar in the address; Epic 20 - the finished list's covers gray and stamped, a re-read re-inked
FR-17: Epic 5 - Add/edit/delete Card notes; Epic 9 - Keyboard save and Add another
FR-18: Epic 5 - Card notes pile
FR-19: Epic 5 - Card notes view and search; Epic 14 - Boxes · List, the Card note boxes and the open box strip, the shelf search, and the search carried into a box and back
FR-20: Epic 7 - Filter and sort; Epic 10 - Sort direction; Epic 15 - Publisher filter; Epic 16 - Favourites chip; Epic 18 - Home's slice no longer follows the sort; Epic 21 - the phone's Filters sheet
FR-21: Epic 3 - Cover on the main screen; Epic 20 - a finished Main book's cover gray, stamped and re-inked
FR-22: Epic 2 - Export; Epic 3 - Last export on Home; Epic 19 - sequences and the chosen-by-hand flag in the export
FR-23: Epic 2 - Restore; Epic 19 - they come back with a restore, and an older backup restores with no sequences
FR-24: Epic 1 - Catalog bookcase (spines, colors, meter, popover, keyboard); Epic 3 - Home slice and Main-book fill; Epic 4 - Up next / Waiting markers; Epic 18 - Home slice by recent use: the run, `lastTouched`, the `recentEdits` stamps and recently viewed; Epic 19 - planning a sequence and the Up next fill aren't touches; Epic 20 - finished spines faded, a re-read re-inked, the glyphs and the legend
FR-25: Epic 8 - Tiles view: grid, covers, ribbon, reading bar, typeset covers; Epic 20 - the ribbon retired; finished covers gray and stamped, typeset covers faded; Epic 21 - the default view on the phone, three tiles across, the star as a mark
FR-26: Epic 11 - Dev defaults and the real-library refusal, `app-info` mode, the amber favicon, the DEV pill and the `DEV · ` title
FR-27: Epic 11 - About this copy on Backup, the update notice and the one version
FR-28: Epic 12 - The agent tools at `/mcp`: read tools and `find_book`, daily-loop write tools, add and edit a Book with a cover URL, `export_backup`, and the two bookvie skills moved onto them; Epic 13 - restore through `restore_backup`, and `export_backup`'s `forUpload`; Epic 16 - `favourite` in `get_book`, `list_catalog` and `get_home`, with no tool to set it; Epic 17 - `finishes` in `get_stats`, with its new description; Epic 19 - six sequence tools, none that removes a sequence, and four changed descriptions
FR-29: Epic 13 - The `bookvie-dropbox` server and `upload_backup`, `record_backup_upload` and the upload state, the `bookvie-backup` skill (run by hand), the Dropbox backup line, and the guide
FR-30: Epic 13 - `list_local_backups`, `preview_restore`, `restore_backup` with its two gates and the safety copy, `list_backups` and `download_backup`, and the `bookvie-restore` skill; Epic 19 - the preview and bookvie's question name the sequences a restore would lose
FR-31: Epic 16 - The `favourite` field and its migration, the `set-favourite` intent, the star on Book detail, the Spine popover, tiles and List rows, the spine mark, and the Favourites chip; Epic 18 - starring or unstarring is a touch that moves the Book in Home's slice
FR-32: Epic 19 - Sequences: the stored list, its six intents, the Sequences and open sequence pages, adding from Book detail, the bar, Home's Sequence pane, the pace, the Up next fill and the agent tools; Epic 20 - finished segments faded and re-inked, sequence rows' covers stamped
FR-33: Epic 20 - Finished Books fade: the view facts, faded spines and segments, gray and stamped covers, the re-ink, the finish fill and fade, and the ribbon retired
FR-34: Epic 21 - Phone layout: the condition and shell, Home, card notes and the pile, Catalog and Book detail, and every other page and panel

## Conventions for every story

**Standard intent ACs (TR8).** Every story below that adds or changes an intent also satisfies: *Given* a failure injected through the store's filesystem seam at write, fsync or rename, *When* the intent runs, *Then* `library.json` is byte-identical to before and the response is 503 `couldnt_save` with "Couldn't save. Your data wasn't changed." (FND-API-001); *and* after every successful intent `check_invariants()` holds (FND-UNIT-002); *and* an intent naming a Book that no longer exists is refused with 409 `book_not_found` and changes nothing; *and* every new error `code` has an API test.

**Seeded states.** "Seeded" in an AC means the state is built with the `LibraryBuilder` fixture (TC-1) before the test, not clicked into place.

## Epic 1: Catalog the home library

The user, or their AI cataloging skill, can open bookvie, add, edit and delete Books through the agent-friendly form, get duplicate warnings, back-fill finished Books with Finished on, and browse and search the full bookcase on Catalog, with Book detail and the spine popover. The epic also lays the foundation every later epic builds on: skeleton, CLI, store, security guard, test harness and app shell.

**Gate:** FND-* P0 green; label-contract suite (CAT-E2E-001..005) green; `~/bookvie-data` untouched by `npm run check`; per-epic quality gates (TR7). Closes R-03, R-04, R-05, R-06, R-08, R-13, R-15, R-16.

### Story 1.1: Scaffold and install bookvie

As Oleg,
I want to install bookvie once and start it with one command,
So that it opens in my browser from a project laid out the way every later story expects.

**Requirements:** NFR1, AR20, AR22

**Acceptance Criteria:**

**Given** a fresh clone with `backend/` (uv, Python 3.14) and `frontend/` (Vite 8.3 `react-ts`, React 19.3, TypeScript pinned to 5.9)
**When** I run `npm run build` and then `uv tool install --reinstall ./backend`
**Then** a global `bookvie` command exists
**And** the built SPA is packaged from `backend/bookvie/http/static/` (gitignored, included as package data)
**And** there is no third-party starter: `backend/` is a uv-managed package with the console script `bookvie = bookvie.cli:main`, and `frontend/` starts from the Vite `react-ts` template with TanStack Query 5 and Playwright 1.64, TypeScript pinned to 5.9 instead of the template's TS 7 because openapi-typescript 7.13 requires TS ^5
**And** every dependency matches the pins in ARCHITECTURE-SPINE.md → Stack
**And** the backend packages follow the AD layer layout (`cli.py`, `http/`, `intents/`, `views/`, `domain/`, `store/`, `tests/`), and the frontend has `src/api/generated/`, `src/api/`, `pages/`, `components/` and `e2e/`
**And** the dependency direction holds: `http → intents, views → domain`; `intents, views → store`; `domain` imports no other layer; `store` imports only `domain` types; the frontend imports only `api/`.

**Given** the backend's `pyproject.toml`
**When** the wheel is built
**Then** the build backend is hatchling, with `[tool.hatch.build.targets.wheel] packages = ["bookvie"]` and `artifacts = ["bookvie/http/static/**"]`, so the gitignored built SPA ships in the wheel.

**Given** the template's `tsconfig` with TypeScript pinned to 5.9
**When** I run `tsc -b` in `frontend/`
**Then** it passes with no errors.

**Given** the frontend
**When** pages and styles are added
**Then** routing uses React Router 8.5 in library mode (`createBrowserRouter`)
**And** each component has its own CSS Module, and all of them read one `tokens.css` holding the DESIGN.md custom properties.

**Given** no bookvie is running
**When** I run `bookvie`
**Then** the server binds `127.0.0.1:8765`, creates the data folder (`--data-dir`, default `~/bookvie-data`) if missing, and opens the default browser at its URL (skipped with `--no-browser`)
**And** `/` serves the SPA, and any other path outside `/api` and `/media` falls back to `index.html`.

**Given** development mode
**When** I run `npm run dev` alongside `bookvie --dev --no-browser`
**Then** Vite on :5173 proxies `/api` and `/media` to :8765.

### Story 1.2: Run one safe instance

As Oleg,
I want bookvie to run as exactly one server per data folder, reachable only from my own machine,
So that two launches never fight over my library and nothing outside my machine can reach it.

**Requirements:** NFR1, AR19, AR20, AR21

**Acceptance Criteria:**

**Given** no bookvie is running
**When** I run `bookvie`
**Then** it writes `bookvie.lock` in the data folder with its PID and port.

**Given** a live `bookvie.lock`
**When** I run `bookvie` again
**Then** it opens the browser at the recorded URL and exits without starting a second server
**And** a lock counts as live only when its PID is alive and `GET /api/health` on the recorded port answers `{ "app": "bookvie", "dataDir": … }` for this data folder (AD-5).

**Given** a `bookvie.lock` whose PID is dead, or whose PID is alive but doesn't answer as bookvie for this folder
**When** I run `bookvie`
**Then** the new server takes the lock over (R-13).

**Given** two `bookvie` launches at the same moment with no lock
**When** both try to create `bookvie.lock`
**Then** exactly one succeeds, because the lock is created with exclusive-create
**And** the other polls the winner's `GET /api/health` every 100 ms for up to 5 s, then opens the browser at its URL and exits
**And** when the winner hasn't answered after 5 s, the other exits non-zero with "bookvie is starting in another window; try again."

**Given** port 8765 is held by a process that isn't bookvie
**When** I run `bookvie`
**Then** it exits non-zero with a message naming the port and the `--port` flag
**And** when `GET /api/health` on that port answers as bookvie for a different data folder, the message says bookvie is already running for that folder instead (AD-16).

**Given** a running server
**When** it receives SIGINT or SIGTERM
**Then** it waits for the AD-4 lock, removes `bookvie.lock`, and exits.

**Given** a running server
**When** a request arrives with a `Host` other than `127.0.0.1:<port>` or `localhost:<port>`, or with an `Origin` present that isn't one of those
**Then** it is rejected, with every combination in the FND-API-004 matrix covered by an API test
**And** with `--dev` the Vite dev origin is also accepted
**And** the server isn't reachable on any non-loopback interface (FND-API-005).

### Story 1.3: One check command guards the repo

As Oleg,
I want one command that runs every test and gate without touching my real library,
So that I know the repo is healthy before I trust it with my data.

**Requirements:** AR21, TR4–TR7

**Acceptance Criteria:**

**Given** the repository root
**When** I run `npm run check`
**Then** the root `package.json` runs, in order, `check:py` (`uv run --project backend pytest` with the coverage gate), `check:api` (`npm --prefix frontend run check:api`), `check:e2e` (the Playwright suite) and `check:smoke` (the isolated install smoke test), stopping at the first failure with a non-zero exit
**And** every check later stories add runs inside one of these four scripts (R-16).

**Given** `check:py`
**When** it runs
**Then** it enforces the coverage thresholds (≥ 90% line on `domain/`, ≥ 80% on `intents/` + `store/`) and fails below them (TR7).

**Given** the Playwright suite
**When** it starts
**Then** a worker-scoped fixture launches `bookvie --no-browser` on a free port with a data dir under `$TMPDIR/bookvie-e2e/<run-id>/worker-<n>/` (TC-4)
**And** a path guard refuses any data dir outside that root, and always refuses `~/bookvie-data` (TC-5).

**Given** `check:smoke`
**When** it runs
**Then** it builds the SPA, installs with `uv tool install` into a temporary tool dir, starts the installed `bookvie --no-browser` on a temporary data dir, and `GET /` returns the app HTML, proving the SPA is inside the installed tool.

**Given** `npm run check` has run
**When** I look at the home folder
**Then** `~/bookvie-data` is neither created nor modified
**And** the server makes no outbound network calls and logs only to stderr.

### Story 1.4: Keep the library in one safe file

As Oleg,
I want all my data kept in one folder that bookvie upgrades safely and never half-writes,
So that every browser on this machine sees the same library and a crash can never corrupt it.

**Requirements:** NFR1, NFR5, AR1–AR5, AR7, AR10, AR16, TR1–TR3

**Acceptance Criteria:**

**Given** an empty data folder
**When** the server starts
**Then** it creates `library.json` as `{ "schemaVersion": 1, "mainBookId": null, "upNextBookId": null, "sideReadBookIds": [], "books": [] }`, plus `covers/` and an empty `.staging/`
**And** at every startup leftover `library.json.tmp*` files are deleted, and an unwritable data folder makes the server exit non-zero with a message naming the path (AD-2)
**And** the bytes come only from `store.serialize()`: UTF-8, camelCase keys, nulls kept, keys in model order, 2-space indent
**And** the schema at `schemaVersion` 1 already includes Readings (with `pausedAt`), `upNextBookId` and `sideReadBookIds`, so Story 1.12 and later tests can seed them without a migration.

**Given** the store's commit path
**When** a commit runs
**Then** it writes a temp file in the same folder, fsyncs it and renames it over `library.json`
**And** one in-process lock (the AD-4 lock) covers apply → write files → commit → swap in-memory state, and views read only the committed in-memory state (AD-4).

**Given** the store's commit path
**When** a fault is injected through the filesystem seam (TC-3) at write, fsync or rename
**Then** the original file is byte-identical and the commit reports `couldnt_save` (R-03).

**Given** a `library.json` whose `schemaVersion` is newer than the server supports, or that isn't valid against the model
**When** the server starts
**Then** it exits non-zero with a message saying why, and the file is unchanged (FND-API-010, R-15).

**Given** a `library.json` at an older `schemaVersion` (a test fixture migration)
**When** the server starts
**Then** it copies the original to `library.v<N>.bak.json` before rewriting
**And** the upgrade runs through the single ordered chain in `store/migrations/`, the same chain restore will use, in memory, committed once.

**Given** a migration step that raises (a test fixture)
**When** the server starts
**Then** it exits non-zero with a message, and the original file and its backup are unchanged (AD-13).

**Given** `domain.check_invariants()`
**When** it is unit-tested with libraries built by the `LibraryBuilder` fixture (TC-1)
**Then** each AD-18 rule (pointers reference existing Books; Main is neither Up next nor a Side read; at most 3 Side reads; at most one unfinished Reading per Book; the Main book has an unfinished Reading; card-note and unfinished-Reading pages within the page count) has a failing and a passing case
**And** `LibraryBuilder` can also pre-seed a data folder before an e2e server starts.

**Given** `domain/`
**When** it needs the date or time
**Then** it receives an injected `Clock` (now, plus today as a local `YYYY-MM-DD` date) and never reads the system clock
**And** `--fake-today YYYY-MM-DD` sets that Clock but is refused at startup unless `--no-browser` is also given (TC-2)
**And** `check:py` and `check:e2e` run with `TZ=Europe/Madrid`, and the Playwright fixture sets the browser clock (`page.clock`) to the same date and `timezoneId: 'Europe/Madrid'`, so browser-side dates match the server (AD-20)
**And** DST boundary tests use the last Sundays of March and October.

### Story 1.5: Speak one API contract

As Oleg,
I want the server and the browser to share one checked contract for every request, view and error,
So that every save, refusal and failure is reported the same way and the browser can never drift from the server.

**Requirements:** NFR5, AR9, AR11–AR14, AR17, TR7

**Acceptance Criteria:**

**Given** the HTTP layer
**When** any request fails validation or is refused
**Then** the body has the AD-9 shape `{ "error": { "kind", "code", "message", "fields"? } }` with 422 for `invalid_fields`, 409 for state rules and 500/503 for `couldnt_save`
**And** FastAPI's default `{"detail": …}` never reaches the client, because a global `RequestValidationError` handler maps it
**And** error codes are an enum in the OpenAPI contract
**And** when `check_invariants()` fails after validation passed, nothing is committed, the failed rule is logged to stderr, and the response is 500 `couldnt_save` (AD-9), covered by an API test that forces the failure.

**Given** the views `GET /api/views/home` and `GET /api/views/catalog`
**When** the library is empty
**Then** each returns its Pydantic view model, with no Books and a library meter of 0 of 0.

**Given** the Pydantic models
**When** I run `npm run check:api`
**Then** `openapi-typescript` regenerates `frontend/src/api/generated/` from FastAPI's OpenAPI (alias names) and the command fails on any diff
**And** `npm run check` runs it as its `check:api` step (Story 1.3, R-18).

**Given** the frontend `api/` module
**When** any intent response arrives, success or refusal
**Then** every query keyed `['view', …]` is invalidated, all views also refetch on window focus and visibility change, and nothing is patched optimistically (AD-7)
**And** the fetch wrapper parses the AD-9 envelope into a typed success, refusal or `couldnt_save` result, and treats a network failure as `couldnt_save`.

**Given** a view query in the `api/` module
**When** its fetch fails
**Then** with no data received yet, it reports a failed-load state the page can show
**And** when it already holds data (a background refetch), it keeps the last data and reports nothing.

### Story 1.6: Open bookvie to an empty shelf

As Oleg,
I want a calm, accessible app frame with themes and an honest empty shelf,
So that bookvie feels like my own reading room from the first launch.

**Requirements:** NFR2, NFR3, NFR6, UX-DR1–UX-DR5, UX-DR8–UX-DR12, UX-DR22

**Acceptance Criteria:**

**Given** the frontend
**When** any page renders
**Then** every DESIGN.md token is available as a CSS custom property: colors and their dark twins, spine colors, typography roles, spacing, radii, elevation and the scrim (UX-DR1)
**And** UI text uses the sans system stack, and only book titles use the serif stack.

**Given** the top nav
**When** I look at it
**Then** it shows a "Skip to content" link first (visible on focus, moves focus to `main`), the wordmark, and the nav items for the pages that exist (only Catalog in this story), with later stories adding Home, Stats, Card notes and Backup in the order Home · Catalog · Stats · Card notes · Backup
**And** until Story 3.1 ships, `/` routes to Catalog and Home is not in the nav
**And** the active item has `aria-current="page"` and the 2px accent underline (UX-DR3).

**Given** the theme toggle
**When** I pick Light, Dark or System
**Then** the theme switches instantly, System follows the OS setting live, and the choice is remembered in `localStorage` (read and written inside try/catch, default System)
**And** the toggle is a `role="group"` named "Theme" with three toggle buttons using `aria-pressed` and the segmented-control selected style (UX-DR2).

**Given** any route
**When** it loads
**Then** the page has `header` (with `nav`) and `main` landmarks, exactly one `h1` (visually hidden "Home" on Home), and `document.title` "<Page> — bookvie"
**And** on a route change focus moves to the new page's `h1`.

**Given** any page
**When** it renders
**Then** it holds one polite `status` region and one `alert` region, with a shared helper that empties both, then sets text after about 100 ms (UX-DR4).

**Given** any page that shows server data
**When** its first view response hasn't arrived yet
**Then** only the header and nav render, with no spinner and no skeleton.

**Given** any page whose view fetch fails before any data has arrived (a routed failure in e2e)
**When** it renders
**Then** the page body shows "Couldn't load. Is bookvie still running?" in an `alert` region with a **Try again** button that refetches
**And** when a background refetch fails after data has loaded, the page keeps showing the last data with no message.

**Given** an empty library
**When** I open Catalog
**Then** it shows the `h1` "Catalog", the empty state (bare birch planks and "Your shelf is empty. Add your first book."), and a toolbar holding only **New book** (UX-DR22).

**Given** the shared primitives
**When** they render
**Then** `button-primary`, `button-secondary`, `link`, Text field (visible label, "(required)" outside the label element, accent focus with halo, invalid = 2px ink border plus a one-line message, never red), focus ring on `:focus-visible` and Failure message match DESIGN.md (UX-DR5)
**And** controls that can't act use `aria-disabled="true"` with a reason, never native `disabled` (UX-DR11).

**Given** OS settings
**When** `prefers-reduced-motion: reduce` is on
**Then** all transitions and animations are off (UX-DR8)
**And** under `forced-colors: active` the base forced-color rules from DESIGN.md apply (UX-DR9).

**Given** a viewport narrower than 1024px
**When** I view any page
**Then** the page scrolls horizontally instead of reflowing (NFR2, NFR3).

**Given** a date helper
**When** it formats relative dates
**Then** it counts local calendar days ("today", "yesterday", "N days ago", a future timestamp → "today", more than 365 days → "over a year ago") and recomputes on window focus and visibility (UX-DR10).

**Given** Catalog in both themes
**When** an automated axe check runs in Playwright
**Then** it reports no WCAG 2.2 AA violations.

**Given** every user-facing message, in server copy (AD-9 messages) and client copy
**When** a copy test scans them
**Then** none contains an exclamation mark, a greeting or praise, and no style uses red or warning colors for failures
**And** no character-key shortcuts, drag and drop, hover-only affordances or animations that play on load exist (UX-DR12, NFR6).

### Story 1.7: Accept a new book only when it is complete

As Oleg,
I want bookvie to save a new Book only when every required field is valid,
So that my catalog never holds half-entered books and the cataloging skill always gets a precise answer.

**Requirements:** FR-1, AR3, AR5, AR9, AR14

**Acceptance Criteria:**

**Given** a valid `POST /api/intents/add-book` (`multipart/form-data` with a JSON part named `intent`)
**When** it is sent
**Then** the Book is saved with a server-generated UUID, `createdAt`, `ownership: "owned"`, edition defaulting to 1, `coverFile: null`, its PRD fields, and empty `readings[]` and `cardNotes[]`
**And** the response is 200 `{ "ok": true, "ids": { "bookId": "<uuid>" } }`.

**Given** a Book being created
**When** it is saved
**Then** `spineColorCurated` is the next of Sage, Slate, Clay, Ochre, Plum, Teal, Moss, Stone in creation order
**And** `spineColorUser` is the entered `#RRGGBB` or null, and the resolved `spineColor` is user, else curated, stored rather than computed on read (AD-11).

**Given** input that breaks any rule in the Agent Label Contract validation table (required fields; Pages a whole number ≥ 1; Edition a whole number ≥ 1; Year four digits, not after next year; ISBN 10 or 13 digits after removing hyphens and spaces, last may be X; Finished on a valid date, not in the future; Spine color `#RRGGBB` or empty; Type exactly paperback, hardcover or ebook)
**When** add-book is sent
**Then** the response is 422 `invalid_fields` listing **every** failing field with the table's exact message ("Pages is required.", "ISBN must have 10 or 13 digits.", …) and nothing is saved (CAT-API-001)
**And** text fields are trimmed before validation, so a value of only spaces counts as empty ("Title is required.").

**Given** an Author(s) value such as "Ursula K. Le Guin; Brian Attebery"
**When** the Book is saved
**Then** authors are stored as a list of trimmed names, empty entries dropped, and at least one is required.

**Given** a Tags value such as "sci-fi, Classics, classics , "
**When** the Book is saved
**Then** tags are trimmed, empty entries dropped and duplicates merged ignoring case, keeping the first spelling (["sci-fi", "Classics"]).

**Given** a Finished on date
**When** the Book is saved
**Then** it holds one finished Reading with `startDate: null`, `finishDate` set to that local date, and `finishedPages` set to the Book's pages (a back-filled Reading) (CAT-API-004)
**And** with Finished on empty, the Book has no Readings.

**Given** saved Books
**When** I fetch the catalog view
**Then** each Book appears with title, authors, pages, read status (finished if any Reading is finished), `createdAt` and resolved spine color
**And** the view lists the library's existing tags for the Tags suggestions.

**And** the standard intent ACs (TR8) hold for add-book.

### Story 1.8: Add a book with the New book panel

As Oleg, or my AI cataloging skill,
I want a labeled New book panel and a searchable list of my Books,
So that a shelf can be cataloged unattended and every save can be confirmed by title.

**Requirements:** FR-1, FR-2, FR-4, NFR8, AR23, UX-DR6, UX-DR7, UX-DR13, UX-DR14, UX-DR16–UX-DR18, UX-DR21

**Acceptance Criteria:**

**Given** Catalog
**When** I activate **New book** (also on the empty state)
**Then** a modal side panel `dialog` named "New book" opens from the right with focus on **Title**, a scrim, and a sticky footer; the body sets `scroll-padding-bottom` so a focused field is never hidden (UX-DR6, UX-DR13).

**Given** the open panel
**When** Playwright looks up each Agent Label Contract entry for this panel by exact accessible name (`exact: true`)
**Then** Title, Subtitle, Pages, Author(s), Edition (prefilled 1), Language, Publisher, Type (empty first option, then Paperback, Hardcover, Ebook), ISBN, Year, Finished on, Tags, Spine color, the swatch buttons Sage, Slate, Clay, Ochre, Plum, Teal, Moss, Stone, **Add book**, **Cancel** and **Close** are found with the contract's roles, and "Title" never matches "Subtitle" (CAT-E2E-001)
**And** "(required)" sits outside each label, and required fields carry `required`.

**Given** the Tags field
**When** I type
**Then** a `combobox` with a `listbox` suggests existing tags that start with the typed text, arrow keys and Enter pick a suggestion, and any other text is always accepted (UX-DR16).

**Given** a swatch button
**When** I press it
**Then** Spine color is filled with that swatch's hex and the swatch shows `aria-pressed="true"`.

**Given** a complete form
**When** I press **Add book**
**Then** both live regions are emptied at the press, the panel closes, the `status` region reads "Added *Title*.", the new row is highlighted in the List view, and focus moves to the new row's title (CAT-E2E-002)
**And** if a search would hide the new Book, it is cleared first.

**Given** one or more invalid fields
**When** I press **Add book**
**Then** nothing is saved, the panel stays open with every value kept, each invalid field has `aria-invalid="true"` and a described-by message, the `alert` region reads "Not saved. 2 fields need attention: Pages, Language.", and focus moves to the first invalid field, with no red anywhere (UX-DR14).

**Given** the server answers `couldnt_save` (a routed 503 in e2e)
**When** I press **Add book**
**Then** the panel stays open with every typed value kept and the `alert` region reads "Couldn't save. Your data wasn't changed." in ink (CAT-E2E-005, TR9).

**Given** typed fields
**When** I press **Cancel**, **Close** or Esc
**Then** the panel closes without a prompt, nothing is saved, and focus returns to **New book**.

**Given** Books in the catalog
**When** I open Catalog
**Then** a List view table shows Title (serif), Author, Pages, Status and Date added in that fixed column order, sorted by first author string with `Intl.Collator`, then by title (UX-DR21).

**Given** the **Search titles** field (visible label, `searchbox`, no placeholder, the first control after the nav)
**When** I type
**Then** rows whose titles don't contain the text, ignoring case, are hidden, and after about 500 ms the `status` region reads "N books match."
**And** with no matches the list area shows "No titles match “query”." and "0 books match."
**And** Esc in a non-empty field clears it (UX-DR17, UX-DR18).

**Given** the cataloging skill has just saved "Dune"
**When** it types "Dune" into **Search titles**
**Then** it can confirm the save from a row whose title equals "Dune" exactly, even though "Dune Messiah" also matches.

**Given** I press **Add book**
**When** the request is in flight
**Then** **Add book** has `aria-disabled="true"` and further presses send nothing until the response arrives.

### Story 1.9: Get warned about duplicates

As Oleg,
I want bookvie to warn me before it adds a Book I already have,
So that a second copy or a skill's repeated entry doesn't clutter my catalog.

**Requirements:** FR-3, AR15, UX-DR15

**Acceptance Criteria:**

**Given** the `domain/` matching functions
**When** they are unit-tested
**Then** ISBNs match after removing hyphens and spaces and converting ISBN-10 to ISBN-13 ("0-441-17271-7" matches "9780441172719")
**And** titles match ignoring case and extra whitespace
**And** authors match as sets of semicolon-separated names, ignoring case and surrounding spaces, with at least one shared name required (R-08).

**Given** an existing Book with the same normalized ISBN
**When** add-book is sent without `confirmDuplicate`
**Then** the response is 409 `duplicate_book`, listing the matching Books (title, authors, ISBN), and nothing is saved (CAT-API-009).

**Given** the new Book or the existing Book has no ISBN, the titles match, and at least one author is shared
**When** add-book is sent
**Then** it is refused with `duplicate_book`
**And** two Books with different ISBNs never match on title and author alone.

**Given** a `duplicate_book` refusal
**When** the same intent is resent with `confirmDuplicate: true`
**Then** the Book is saved as normal.

**Given** an add-book payload that both has invalid fields and matches an existing Book
**When** it is sent
**Then** the response is 422 `invalid_fields`, because field validation runs first and the duplicate check runs only on a valid payload.

**Given** a refusal in the New book panel
**When** the response arrives
**Then** an `alertdialog` named "Possible duplicate" opens over the panel, its description naming up to three matching Books and "and N more"
**And** the panel behind is `inert`, so only **Don't add** and **Add anyway** are exposed, and there is no warning color and no "Open existing" (UX-DR15).

**Given** the Duplicate dialog
**When** I press **Don't add** (which has default focus)
**Then** the dialog closes, nothing is saved, every typed field is kept, and focus returns to **Title** (CAT-E2E-003).

**Given** the Duplicate dialog
**When** I press **Add anyway**
**Then** the intent is resent with `confirmDuplicate: true`, and the outcome is the same as a normal "Added *Title*." save.

**And** the standard intent ACs (TR8) hold for add-book with the duplicate check.

### Story 1.10: See the library as a bookcase

As Oleg,
I want my catalog drawn as birch shelves of spines, with read books in color and unread ones outlined,
So that I can see at a glance how much of my library I have read.

**Requirements:** FR-4, FR-24, NFR7, UX-DR21, UX-DR24–UX-DR27, UX-DR30

**Acceptance Criteria:**

**Given** Catalog with Books
**When** it opens
**Then** the Bookcase view is the default, and a `role="group"` "Catalog view" toggle (Bookcase · List, `aria-pressed`) switches views, remembered in `localStorage` (UX-DR21)
**And** Search titles applies to both views.

**Given** the catalog view
**When** the client renders spines
**Then** the server supplies per Book the resolved spine color, read status, title, first author and author count, plus the "X of Y finished" meter, with X counting Books that have at least one finished Reading (back-fills included) and Y counting all Books (AD-6).

**Given** a spine
**When** it renders
**Then** it is 28px wide, with height = 120px + 0.3 × the title's rendered one-line length in the spine-label style, rounded up to 8px and capped at 200px (Dune → 136px, The Left Hand of Darkness → 168px)
**And** a read spine shows its exact stored color with the `spine-edge` line on top and sides and the title on the label strip (max 96px, label one line with an ellipsis)
**And** an unread spine shows the unread fill, a 1.5px outline and unread text with no strip (UX-DR24).

**Given** a spine
**When** assistive tech reads it
**Then** it is a `button` in a list item, named "*Title* by *First author*, not read yet" or "…, finished", with "by *First author* and N others" for several authors, and the full title even when the label is cut (UX-DR25).

**Given** the bookcase
**When** it renders
**Then** it is a `shelf-wall` card of birch planks with a "BOOKCASE" header, the library meter (a progressbar with `aria-valuetext` "24 of 73 finished") and a footer legend for finished and not read yet
**And** it is a `list` named "Bookcase, N books", spines are packed into rows by viewport width and ordered by author then title, and the page scrolls normally (UX-DR26, UX-DR30).

**Given** a library of 500 seeded Books
**When** Catalog renders
**Then** all 500 spines are in the page (no lazy rows), so find-in-page and the keyboard reach every spine (NFR7).

**Given** keyboard focus on the bookcase
**When** I use the keys
**Then** the bookcase is one Tab stop with roving tabindex that remembers the last focused spine; Left and Right move in sort order across rows; Up and Down move to the nearest horizontal center in the adjacent row; Home and End go to the first and last spine; and there is no type-ahead (UX-DR27).

**Given** Search titles narrows the shelf
**When** the focused spine is hidden
**Then** non-matching spines are `hidden` and the shelf closes up, and focus moves to the nearest remaining spine in sort order, or to Search titles when none remain.

**Given** I just added a Book
**When** the panel closes in Bookcase view
**Then** the new spine is scrolled into view with the highlight ring (fading over about 2 s, instant under reduced motion) and receives focus.

**Given** the cataloging skill has just saved "Dune" and Catalog opens in Bookcase view (default or remembered)
**When** it types "Dune" into **Search titles**
**Then** it can confirm the save from a spine whose accessible name starts with "Dune by " (the UX-DR25 name pattern), which "Dune Messiah by …" never matches
**And** CAT-E2E-002 runs in both Bookcase and List view.

**Given** both themes and forced colors
**When** the bookcase renders
**Then** read and unread spines stay distinct, and axe reports no AA violations.

### Story 1.11: Open and edit a book

As Oleg,
I want a page for each Book where I can see and correct its details,
So that mistakes from cataloging and back-filled finish dates can be fixed.

**Requirements:** FR-1, FR-3, FR-4, UX-DR7, UX-DR43

**Acceptance Criteria:**

**Given** a Book
**When** I activate its title in the List view
**Then** its Book detail page opens: a surface card whose `h1` is the title (serif), with subtitle, author, a metadata grid (Pages, Edition only when it isn't 1, Language, Publisher, Type, ISBN, Year), Tags as non-interactive chips, and a Readings block (UX-DR43)
**And** a back-filled Reading shows as "Finished 14 Aug 2019" with no start date
**And** `document.title` is "*Title* — bookvie".

**Given** Book detail
**When** I press **Edit**
**Then** the panel opens as a `dialog` named "Edit book", prefilled, with **Save changes** as its submit
**And** on success it closes, the `status` region reads "Saved *Title*.", and focus returns to **Edit**.

**Given** `edit-book`
**When** it is sent
**Then** it applies the same field validation as add-book (422 `invalid_fields`)
**And** it runs the duplicate check only when the title, an author or the ISBN changed, with the same 409 / `confirmDuplicate` flow
**And** the duplicate check compares against every Book except the one being edited, so an API test that changes only an ISBN's hyphenation never gets `duplicate_book`.

**Given** a `duplicate_book` refusal for `edit-book`
**When** the response arrives
**Then** the same Possible duplicate `alertdialog` opens over the Edit book panel, with **Don't save** (default focus) and **Save anyway** (both in the Agent Label Contract)
**And** **Don't save** closes it with nothing saved and returns to the panel unchanged, with focus on **Save changes**
**And** **Save anyway** resends `edit-book` with `confirmDuplicate: true`, with the same outcome as a normal "Saved *Title*." save.

**Given** any `edit-book` refusal that carries `fields` (422 `invalid_fields`, or a 409 such as `pages_below_current_page`)
**When** the response arrives
**Then** the Edit book panel shows it exactly like the New book panel: each named field has `aria-invalid="true"` and a linked message, the `alert` region holds the summary, and focus moves to the first invalid field (AD-9).

**Given** a Book whose unfinished Reading is at page 300 (seeded with `LibraryBuilder`)
**When** I save Pages = 250
**Then** it is refused with 409 `pages_below_current_page` and the field message "Pages can't be less than 300, the page you're on." (CAT-API-006)
**And** finished Readings keep their `finishedPages` when Pages changes.

**Given** a Book with a Card note on page 270
**When** I save Pages = 260
**Then** it is refused with "Pages can't be less than 270, where a card note is."
**And** for a range the highest Card note page is its `pageEnd` when present, else its `pageStart` (a note on pp.268–272 refuses Pages = 270).

**Given** a Book with finished Readings
**When** the edit panel opens
**Then** Finished on shows the most recent finish date, and changing it changes that Reading's `finishDate` (not in the future)
**And** clearing it is refused with "A finish date can't be removed here."

**Given** the most recent finished Reading has a `startDate`
**When** Finished on is changed to a date before it
**Then** nothing is saved, and the response is 422 with "Finished on can't be before 12 March 2026, when this reading started." on Finished on (the same message as FIN-API-003).

**Given** a Book with no finished Reading
**When** I fill Finished on and save
**Then** a back-filled Reading is added
**And** on a Book with an active or paused Reading, the current Reading is left untouched.

**Given** a Book with an active or paused Reading that started on 1 October 2026
**When** Finished on is set or changed to a date after that start
**Then** nothing is saved, and the response is 422 with "Finished on can't be after 1 October 2026, when the current reading started." on Finished on; the start day itself is allowed (Epic 3 retro item 21, 2026-11-06).

**Given** a Book whose most recent finish is a back-fill on 1 June 2025 and another Reading finished on 14 August 2019
**When** Finished on is changed to a date before 14 August 2019
**Then** nothing is saved, and the response is 422 with "Finished on can't be before 14 August 2019, when an earlier reading finished." on Finished on; 14 August 2019 itself is allowed (spec-finished-on-keeps-readings-in-order, 2026-11-12).

**Given** an edit that changes Spine color
**When** it is saved
**Then** `spineColor` is resolved again, and edits that don't touch a color input leave it unchanged (AD-11).

**And** the standard intent ACs (TR8) hold for edit-book, and the panel's couldn't-save behavior matches Story 1.8.

### Story 1.12: Delete a book

As Oleg,
I want to delete a Book after an explicit confirmation,
So that an accidental duplicate can be removed without risking anything else.

**Requirements:** FR-1, NFR5, UX-DR46

**Acceptance Criteria:**

**Given** Book detail
**When** I press **Delete**
**Then** an `alertdialog` asks "Delete *X*? Its readings and card notes are deleted too.", with **Delete book** and **Cancel**, and **Cancel** has default focus
**And** when the Book is Main, Up next or Waiting for you (seeded in the test), the dialog adds "It is your Main book.", "It is Up next." or "It is waiting for you at p.120."

**Given** the Confirm dialog
**When** I press **Cancel** or Esc
**Then** nothing changes and focus returns to **Delete** (CAT-E2E-006).

**Given** the Confirm dialog
**When** I press **Delete book**
**Then** `delete-book` removes the Book with its Readings and Card notes, and clears `mainBookId`, `upNextBookId` and `sideReadBookIds` entries pointing at it, all in the same commit
**And** a vacated Main book or Up next stays empty, with nothing promoted (CAT-API-007)
**And** the app goes to Catalog with focus on **Search titles**, or on the empty state's **New book** when the deleted Book was the last one.

**Given** the Confirm dialog and a server that answers `couldnt_save` (a routed 503 in e2e)
**When** I press **Delete book**
**Then** the dialog stays open, "Couldn't save. Your data wasn't changed." appears in an `alert` line inside the dialog above its buttons, and the Book is unchanged (TR9).

**And** the standard intent ACs (TR8) hold for delete-book.

### Story 1.13: Add a cover

As Oleg,
I want to attach a photo of each Book's cover,
So that my Books are recognizable and their spines can take the cover's color.

**Requirements:** FR-1, AR6, UX-DR23

**Acceptance Criteria:**

**Given** the New book or Edit book panel
**When** I choose a file in **Cover** (`input type=file`, exact label "Cover")
**Then** add-book and edit-book send it as the multipart file part, still in one call and one commit.

**Given** an uploaded file
**When** the server receives it
**Then** Pillow re-decodes it, and anything that isn't an image (including a non-image with an image extension, and a decompression bomb over Pillow's `MAX_IMAGE_PIXELS`) is refused with 422 and "Cover must be an image file."
**And** uploads over 20 MB are refused while streaming, before the whole body is read, with 413 `cover_too_large` and the field message "Cover must be 20 MB or smaller." (R-14)
**And** a HEIC file, or any format Pillow can't decode without a plugin, is refused with 422 and "Cover must be a JPEG, PNG or WebP image." (AD-12)
**And** every cover message appears on **Cover** like any other field error and is listed in the Agent Label Contract.

**Given** a valid image
**When** it is stored
**Then** its EXIF orientation is applied, CMYK is converted to RGB, only the first frame of an animation is kept, and it is downscaled to a long edge of at most 1200px, keeping its aspect ratio
**And** it is re-encoded as JPEG, or PNG when it has transparency, and saved under a new server-minted name `covers/<book-id>-<uuid>.<ext>` recorded in `coverFile`, with `<ext>` from the output format, never from the uploaded file name
**And** replacing a cover writes a new name and never overwrites or reuses one.

**Given** any cover write
**When** the intent runs
**Then** the order is: new files (temp + rename), then the document commit, then deleting files no Book references.

**Given** a cover write
**When** a fault is injected at the document commit
**Then** the old document and its cover are intact and the new file is cleaned up (R-03).

**Given** a cover write whose document commit succeeded
**When** a fault is injected while deleting files no Book references
**Then** the response is still 200, the failure is logged to stderr, and the startup sweep removes the leftover file (AD-12).

**Given** a stored cover
**When** the browser requests `/media/covers/<file>`
**Then** it is served with immutable caching
**And** at startup the server deletes cover files that no Book references, and delete-book removes its cover after the commit.

**Given** a new or replaced cover
**When** it is stored
**Then** `spineColorFromCover` is computed once using the DESIGN.md cover rule (≈64px sample, near-neutral pixels ignored, 24 hue bins, average of the fullest bin, saturation capped at 0.45)
**And** a black-and-white cover gives none, so curated applies
**And** the resolved color stays user, else from cover, else curated.

**Given** Book detail
**When** a Book has no cover
**Then** the no-cover placeholder (surface-inset fill, dashed outline, two title bars) appears at the cover's size and isn't interactive (UX-DR23)
**And** the "From cover" swatch in the panel appears only when a cover exists, and pressing it empties Spine color.

**Given** the Edit book panel for a Book with a cover
**When** I press **Remove cover** (shown only when a cover exists) and save
**Then** `edit-book` is sent with `removeCover: true`, `coverFile` and `spineColorFromCover` are cleared, the file is deleted after the commit (AD-12), and the resolved spine color falls back to user, else curated (AD-11)
**And** Book detail shows the no-cover placeholder.

**And** the standard intent ACs (TR8) hold for the cover paths of add-book and edit-book.

### Story 1.14: Change a book's color from the shelf

As Oleg,
I want to open a spine and change its color,
So that each read book keeps the color I associate with it.

**Requirements:** FR-1, FR-24, UX-DR28, UX-DR29

**Acceptance Criteria:**

**Given** a spine
**When** I click it or press Enter or Space
**Then** a non-modal `dialog` popover labeled by the Book's title opens above the spine with a pointer (below on the top row, shifted inward at viewport edges, at most viewport width − 32px), the spine gets `aria-haspopup="dialog"` and `aria-expanded="true"`, and only one popover is open at a time (UX-DR28).

**Given** an open popover
**When** it opens
**Then** focus moves to its first actionable control, and Tab from the last control (or Shift+Tab from the first) closes it
**And** Esc, an outside click, × or focus leaving it close it, returning focus to the spine.

**Given** the popover
**When** I read it
**Then** it shows title, subtitle, authors, "N pages · year", the status line and the color line, plus an "Open book →" link to Book detail
**And** it has no primary action until Stories 3.2 and 4.4 add them.

**Given** the Change color block in the popover and on Book detail
**When** I pick "From cover" (only when a cover exists) or one of Sage, Slate, Clay, Ochre, Plum, Teal, Moss, Stone (toggle buttons with `aria-pressed`)
**Then** `set-spine-color` saves at once, with "From cover" clearing the user color, and the `status` region reads "Color set to Teal."
**And** the color line names where the color comes from ("Color: Teal, from cover", "Color: Sage", "Color: set by you")
**And** on an unread Book the block heading adds "· shown once read" (UX-DR29).

**Given** a color change that can't be saved
**When** the server answers `couldnt_save`
**Then** the failure line "Couldn't save. Your data wasn't changed." appears and the previous selection stays shown.

**And** the standard intent ACs (TR8) hold for set-spine-color.

## Epic 2: Keep the library safe

The user can export all data to one file with one click, see "Last export: N days ago", and restore onto a fresh machine, with damaged, hostile and newer files refused and nothing changed. Because export packages the data folder as a whole (AD-14), data added by later epics is covered without changes here.

**Gate:** byte-identical round trip (BKP-API-001); every refusal and fault test green (BKP-API-003..005); per-epic quality gates (TR7). Closes R-02, R-14.

### Story 2.1: Export all data with one click

As Oleg,
I want to export my whole library to one file with a single action,
So that a dead disk can never take my readings and notes with it.

**Requirements:** FR-22, AR8, AR18, UX-DR53

**Acceptance Criteria:**

**Given** the top nav
**When** Epic 2 ships
**Then** a **Backup** item is added at the end of the nav (Catalog · Backup until Home, Stats and Card notes arrive), leading to a Backup page whose `h1` is "Backup" (UX-DR53).

**Given** the Backup page
**When** it renders
**Then** it shows two surface cards: Export (**Export all data** as `button-primary`, with "Last export: N days ago" or "No export yet" below in meta / ink-tertiary) and Restore (**Restore from file…** as `button-secondary` with a one-line explanation).

**Given** a library with Books, back-filled Readings and covers
**When** I press **Export all data**
**Then** `GET /api/export` returns one `.zip` holding exactly `library.json` and `covers/` (a directory entry even when there are no covers) and nothing else, and the browser downloads it as `bookvie-export-<YYYY-MM-DD>.zip`
**And** under the AD-4 lock the zip is built into a spooled temp file (in memory up to about 10 MB, then on disk), so it never captures a half-written state; the lock is released, then the file is sent (AD-14).

**Given** an export that takes longer than about 300 ms
**When** it runs
**Then** the button reads "Exporting…" and is disabled until it finishes, at 60% opacity with no spinner (the one allowed native-disabled case).

**Given** an export download
**When** the server has sent the last byte with no client disconnect
**Then** the server records the time in `local-state.json` in the data folder (never inside the export) (AD-14, AD-15)
**And** a download the client aborts, or a HEAD request, records nothing (API tests for both)
**And** the line reads "Last export: today" in every browser on this machine.

**Given** an export that fails (for example, a cover can't be read)
**When** I press **Export all data**
**Then** the failure happens while the zip is built, before any response header is sent, and the response is 503 with the error kind and code `couldnt_export`, covered by an API test
**And** the page shows "Couldn't export. Your data wasn't changed." as a failure line, and "Last export" keeps its previous value.

### Story 2.2: Restore my library from an export

As Oleg,
I want to restore everything from an export file onto a fresh install,
So that a new laptop shows my library exactly as I left it.

**Requirements:** FR-23, AR7, AR18, UX-DR53

**Acceptance Criteria:**

**Given** the Backup page
**When** I press **Restore from file…** and pick a file
**Then** an `alertdialog` asks "Replace all data with this file? Your current books, readings and card notes will be replaced.", with **Replace all data** and **Cancel**, and Cancel has default focus.

**Given** the Confirm dialog
**When** I press **Cancel** or Esc
**Then** nothing changes and focus returns to **Restore from file…**.

**Given** I confirm with a valid export at the current `schemaVersion`
**When** `restore` runs (`POST /api/intents/restore`, multipart, one call)
**Then** `.staging/` is emptied and the archive is unpacked into it, the whole file is validated (schema, AD-18 invariants, every referenced cover present and decodable) before anything is replaced, and the result is applied in AD-12 order: archive covers in, then the `library.json` commit (AD-2), then covers the new document doesn't reference are deleted
**And** the whole operation holds the AD-4 lock.

**Given** a restore that succeeds
**When** it completes
**Then** the `status` region reads "Restored.", the app goes to the launch page `/` with the restored data, and focus is on that page's `h1`
**And** `local-state.json` ("Last export") and the browser's preferences (theme, Catalog view, sort) are left as they were.

**Given** a valid export at an older `schemaVersion` (test fixture)
**When** it is restored
**Then** it is migrated through the same `store/migrations/` chain used at startup, then replaces the current data.

**Given** a library exported and then restored at the same `schemaVersion`
**When** the files are compared
**Then** `library.json` and every cover are byte-identical to the originals (BKP-API-001).

**Given** a restore running
**When** it takes longer than about 300 ms
**Then** the button reads "Restoring…" and is disabled until it finishes.

**Given** the server starts
**When** `.staging/` holds leftovers from an interrupted restore
**Then** they are deleted
**And** `.staging/` is also emptied after every restore, whether it succeeded or was refused.

**Given** an export from a library with no covers
**When** it is restored
**Then** it succeeds, with a missing `covers/` treated as empty.

**Given** a restore whose document commit succeeded
**When** a fault is injected while deleting unreferenced covers or emptying `.staging/`
**Then** the response is still success and "Restored." is shown, the failure is logged to stderr, and the startup sweep removes the leftovers (AD-12).

### Story 2.3: Refuse damaged, hostile or newer files

As Oleg,
I want a wrong or broken file to be refused before anything changes,
So that a restore can never leave me with less than I had.

**Requirements:** FR-23, NFR5, AR18

**Acceptance Criteria:**

**Given** a file that isn't a zip, a zip without `library.json`, a truncated archive, or a `library.json` that fails the schema or AD-18 invariants
**When** I confirm the restore
**Then** it is refused with 422 `restore_invalid` and "This file isn't a bookvie export, or it's damaged. Nothing was changed.", and `library.json` and `covers/` are byte-identical to before (BKP-API-003)
**And** a `library.json` that references a missing or undecodable cover is refused the same way, with 422 `restore_invalid`.

**Given** an export whose `schemaVersion` is newer than the server supports
**When** I confirm the restore
**Then** it is refused with 422 `restore_newer_version` and "This export is from a newer version of bookvie. Nothing was changed." and nothing changes.

**Given** an archive with an entry other than `library.json`, the `covers/` directory or `covers/<name>`, an absolute path, a `..` component, a symlink, a duplicate name, more than 5,000 entries, an upload over 1 GiB, or more than 1 GiB extracted (counted on bytes written, including an archive whose headers understate its sizes)
**When** it is restored
**Then** it is refused with 422 `restore_unsafe` and the same message as `restore_invalid`, before anything is written outside `.staging/`, and nothing outside `.staging/` changes (BKP-API-004, R-14).

**Given** a valid archive, and a fault injected through the filesystem seam while covers are being copied in or at the document commit
**When** the restore runs
**Then** the previous `library.json` is intact and still references only covers that exist, and the response is 503 `couldnt_save` with "Couldn't save. Your data wasn't changed." (BKP-API-005, R-02).

**Given** any refusal
**When** it is shown on the Backup page
**Then** it appears as one ink failure line under Restore (no red, no icon), and focus returns to **Restore from file…**
**And** every refusal code (`restore_invalid`, `restore_newer_version`, `restore_unsafe`, `couldnt_save`) is in the AD-9 enum with an API test.

## Epic 3: Read a book with visible progress

The user can start a Book as the Main book with an optional Purpose, see it on Home with cover, gauge and page field, catch up in at most 2 interactions, see "Last updated…" and "~N days left", and finish it with the one-time spine fill, including re-reads. In this epic, starting a Book while another is Main pauses the previous one and says so; Epic 4 adds where the paused Book goes (Up next, Waiting for you).

**Gate:** PRG-E2E-001 (≤ 2 interactions) green; fake-Clock tests for re-entry and finish dates green; per-epic quality gates (TR7). Closes R-07, R-10, R-17 (with Epic 4: R-01).

### Story 3.1: See my Main book on Home

As Oleg,
I want Home to show my Main book with its cover and how far I am,
So that opening bookvie tells me where I am in one glance.

**Requirements:** FR-21, FR-22, AR11, UX-DR3, UX-DR22, UX-DR32–UX-DR35

**Acceptance Criteria:**

**Given** the top nav
**When** this story ships
**Then** **Home** is added as the first nav item (Home · Catalog · Backup until Stats and Card notes arrive), and `/` routes to Home, which becomes the launch page that `bookvie` opens (UX-DR3).

**Given** an empty library
**When** I open Home
**Then** the header line is today's date (for example "Wednesday, 28 October"), with no greeting
**And** an e2e test started with `--fake-today` asserts that the header shows that date (TC-2, AD-20)
**And** the empty state shows bare birch planks, "Your shelf is empty. Add your first book." and a **New book** button that navigates to Catalog and opens the New book panel (UX-DR22).

**Given** no Main book
**When** Home renders
**Then** "Last export: N days ago" (or "No export yet") appears muted at the right end of the Home header line, informational only and never a warning (FR-22).

**Given** Home in both themes, empty and with a Main book
**When** an automated axe check runs in Playwright
**Then** it reports no WCAG 2.2 AA violations.

**Given** a Main book (seeded with `LibraryBuilder`)
**When** I open Home
**Then** the layout is the date header, a two-column grid (a fluid Main book card beside a 320px side column) and room for the bookcase slice below (UX-DR32)
**And** the Main book card shows the 200×300 cover (or the no-cover placeholder), the "MAIN BOOK" eyebrow, the title in serif (3-line clamp) as a link to Book detail, the author, and the edition only when it isn't 1 (FR-21, UX-DR33).

**Given** the Main book at page 212 of 330
**When** the gauge renders
**Then** the home view supplies the percentage (64%, computed only on the server as floor(page × 100 ÷ pages), so it reads 100% only at the last page, AD-6), and the gauge shows "64%" in the gauge figure, "p.212 of 330", and ticks 0 · 165 · 330 (the half tick dropped under 4 pages)
**And** it is a progressbar with `aria-valuemin="0"`, `aria-valuenow="212"`, `aria-valuemax="330"` and `aria-valuetext` "64%, page 212 of 330" (UX-DR35).

**Given** a Main book at page 0
**When** Home renders
**Then** the gauge shows 0% and "p.0 of 330".

**Given** no Main book and at least one Book
**When** I open Home
**Then** the card frame shows "No Main book." and a link "Choose a book in the Catalog" (UX-DR34).

**Given** Book detail for the Main book or a paused Book
**When** it renders
**Then** the Current reading block shows the status, the gauge and the Purpose
**And** the spine's accessible name is "…, Main book, 64%" or "…, waiting for you, page 120" per the Book states table.

### Story 3.2: Start reading a book

As Oleg,
I want to start a Book as my Main book through a short confirmation where I can write why I'm reading it,
So that exactly one Book is tracked and I start it on purpose.

**Requirements:** FR-5, FR-9, AR4, UX-DR39, UX-DR44

**Acceptance Criteria:**

**Given** Book detail for a Book with no active or paused Reading that isn't Main
**When** I press **Start reading** (the page's single `button-primary`)
**Then** a modal Start dialog opens with the heading "Start *X*?" (*X* in serif), an optional one-line "Purpose (optional)" field, **Start reading** and **Cancel**
**And** the dialog is shown even when there is no Main book, because it carries the Purpose field (FR-5, FR-9, UX-DR39)
**And** focus starts in **Purpose (optional)** (Story 4.7 starts it in "Which page?" when that field is shown).

**Given** the Start dialog
**When** I press **Start reading**
**Then** `start-reading` makes the Book `mainBookId` and creates a Reading with `startDate` = today, `currentPage` 0, the Purpose (trimmed, null when empty) and `lastProgressUpdate` = now
**And** the app goes to Home with focus on the Main book title link.

**Given** a Book with a finished Reading and no unfinished one
**When** I start it
**Then** a new Reading is created for the re-read, and earlier Readings are unchanged.

**Given** the Main book
**When** `start-reading` is sent for it
**Then** it is refused with 409 `already_main` and nothing changes (AD-9).

**Given** a paused Reading (seeded, or paused by an earlier start)
**When** I press **Resume** on its Book detail
**Then** the dialog reads "Resume *X*?" with the existing Purpose prefilled, and confirming resumes the same Reading at its page, sets `lastProgressUpdate` to now and makes the Book Main (AD-19).

**Given** a Main book *Y* at p.120 of 187
**When** I open the Start dialog for another Book
**Then** it shows "This pauses *Y* at p.120 (64%)."
**And** confirming pauses *Y*'s Reading at its page, records `pausedAt` = today, and starts or resumes *X*, all in one intent and one commit (FR-5)
**And** this is interim behavior until Story 4.1, which also makes *Y* Up next (FR-7): tests here assert only *Y*'s `currentPage` and `pausedAt`, never `upNextBookId`.

**Given** the Start dialog
**When** I press **Cancel** or Esc
**Then** nothing changes and focus returns to the opener (RDG-E2E-003).

**Given** a spine popover
**When** the Book's row in the EXPERIENCE.md Book states table shows Start reading or Resume
**Then** it offers a "Start reading" link (or **Resume** as its primary for a paused Book), which closes the popover and opens the Start dialog
**And** a finished Book with no Reading in progress gets no start action in the popover; its re-read starts from Book detail.

**Given** Book detail with an active or paused Reading
**When** I use **Edit Purpose**
**Then** the Purpose line becomes a one-line field with **Save** and **Cancel**, where Enter saves and Esc cancels, and `edit-purpose` stores it (UX-DR44).

**Given** the Edit Purpose field and a server that answers `couldnt_save` (a routed 503 in e2e)
**When** I press **Save**
**Then** the field stays open with the typed Purpose kept, and "Couldn't save. Your data wasn't changed." appears in an `alert` line directly below it (TR9).

**And** the standard intent ACs (TR8) hold for start-reading and edit-purpose, and a couldn't-save keeps the dialog open with the Purpose kept.

### Story 3.3: Catch up with one page update

As Oleg,
I want to type the page I've reached and press Update,
So that catching up after a few days takes seconds.

**Requirements:** FR-10, NFR4, UX-DR36

**Acceptance Criteria:**

**Given** the Main book card
**When** it renders
**Then** it holds the page field: label "Page", a number input prefilled with the last saved page, "of 330" linked by `aria-describedby`, and **Update** pushed right
**And** focus isn't placed in the field automatically (UX-DR36).

**Given** a page from 0 to the page count, including a lower page than before
**When** I press **Update** or Enter
**Then** `update-page` saves `currentPage` and sets `lastProgressUpdate` to now
**And** the gauge, percentage and re-entry line update together after the views refetch, and the `status` region reads "Page 212 of 330, 64%." (FR-10).

**Given** an out-of-range or non-numeric page
**When** I press **Update**
**Then** nothing is saved, the field keeps the typed value with `aria-invalid="true"`, and "Page must be between 0 and 330." appears under it and in the `alert` region
**And** a page that isn't a whole number (such as 212.5) counts as non-numeric: the input uses `step="1"`, and the server refuses anything but an integer with the same message.

**Given** the Book's last page
**When** I press **Update**
**Then** the page is saved, the Reading stays unfinished, and the response carries `reachedLastPage: true` (PRG-API-002)
**And** until Story 3.6 adds the Finish dialog, the client ignores `reachedLastPage`.

**Given** a page update from a tab that still shows *X* as Main after another tab changed the Main book
**When** `update-page` is sent for *X*
**Then** it is refused with 409 `not_main_book`, nothing changes, and the refreshed views show the current state (AD-9).

**Given** a fresh app open with a Main book
**When** a Playwright test catches up
**Then** it takes at most 2 interactions (click the field and type, then press **Update**) and finishes in under 30 seconds (PRG-E2E-001, NFR4, R-17).

**Given** the server answers `couldnt_save`
**When** I press **Update**
**Then** the typed page stays in the field, the gauge doesn't move, and "Couldn't save. Your data wasn't changed." appears below (TR9).

**And** the standard intent ACs (TR8) hold for update-page.

### Story 3.4: See where I left off and how long is left

As Oleg,
I want a quiet line saying when I last updated and about how many days are left,
So that I can pick up again without guilt or arithmetic.

**Requirements:** FR-11, AR16, UX-DR37

**Acceptance Criteria:**

**Given** `domain/` Measured pace
**When** it is unit-tested with a fake Clock
**Then** it equals the total pages read in finished Readings with a start date (each segment's pages since its `startPage`: `endPage` − `startPage` for each of `earlierSegments`, `finishedPages` − `startPage` for the last, each at least 0) ÷ Σ(finishDate − startDate + 1)
**And** back-filled Readings are excluded, a same-day start and finish counts 1 day, and with no qualifying Reading there is no Measured pace (AR16).

**Given** a Main book
**When** the home view is computed
**Then** it supplies days left = ceil(pages left ÷ Measured pace), with a minimum of 1
**And** it omits days left when there is no Measured pace, when Measured pace is 0, or when no pages are left (FR-11, R-10).

**Given** the Main book card
**When** the re-entry line renders
**Then** it shows up to three muted facts separated by dots: "Last updated today / yesterday / N days ago" (local calendar days from `lastProgressUpdate`), "~N days left" ("~1 day left" at minimum), and "Last export: N days ago" or "No export yet"
**And** nothing in it is ever colored or styled as a warning (UX-DR37, NFR6).

**Given** a Main book with a "Last export" fact
**When** Home renders
**Then** "Last export" sits in the re-entry line, and returns to the Home header line when there is no Main book.

**Given** a Main book at its last page
**When** Home renders
**Then** the gauge shows 100% and "~N days left" is hidden.

**Given** a tab left open past midnight
**When** the window regains focus
**Then** "Last updated" and the Home date recompute.

### Story 3.5: See my reading on Home's shelf

As Oleg,
I want a slice of my bookcase on Home with my Main book's spine filling as I read,
So that progress is something I can see on the shelf, not only a number.

**Requirements:** FR-24, AR11, UX-DR24, UX-DR31

**Acceptance Criteria:**

**Given** the home view
**When** it is computed
**Then** the server supplies the slice priority: the Main book, then the Up next Book (when one exists), then Books by most recent finish, newest first (AD-6)
**And** the client packs the full bookcase into rows at the current width and shows up to 3 rows: the row holding the Main book, then the Up next Book's row, then rows with the most recent finishes, filled from the first rows when fewer qualify (UX-DR31).

**Given** chosen slice rows
**When** they display
**Then** the Main book's row comes first and the others follow in bookcase order (all in bookcase order when there is no Main book)
**And** the slice recomputes on resize, never applies Catalog filters, never scrolls internally, and is a `list` named "Bookcase slice, N rows" with the actual row count, using the bookcase keyboard model
**And** on Home the arrow keys and Home/End follow the rows as displayed (Main book row first), not the full bookcase order.

**Given** a never-finished Main book at 64%
**When** its spine renders
**Then** it has the unread body and outline with its exact color filled from the plank up to 64% of the area below the label strip, topped by a 2px `spine-edge` fill line, plus the Main-book marker dot (UX-DR24).

**Given** a re-read of a finished Book
**When** it is the Main book
**Then** its spine stays full color with the Main-book marker, and its accessible name ends "finished, re-reading, 12%".

**Given** the slice header
**When** it renders
**Then** it shows "BOOKCASE", the library meter and a "See all in Catalog" link
**And** the legend adds "Main book, filled to its %" on Home and Catalog.

**Given** a page update
**When** the views refetch
**Then** the Main book spine fill moves to the new percentage together with the gauge (instantly under reduced motion).

### Story 3.6: Finish my Main book

As Oleg,
I want to record finishing a Book, with the date, whether its Purpose was fulfilled and a rating,
So that every finished Book counts and I see whether reading it did what I wanted.

**Requirements:** FR-14, AR4, AR5, UX-DR41

**Acceptance Criteria:**

**Given** `update-page` returned `reachedLastPage`, or I press **Mark finished** on the Main book's Book detail
**When** the Finish dialog opens
**Then** it is a modal headed "Finished *X*" with **Finished on** prefilled with today, "Purpose fulfilled?" (yes · partly · not yet, none preselected, the Purpose quoted above) only when the Reading has a Purpose, and a Rating radio group ("No rating" by default, then "1 star"…"5 stars", stars changing shape when selected), plus **Done** and **Cancel** (UX-DR41)
**And** focus starts in **Finished on**.

**Given** the Finish dialog
**When** I press **Done**
**Then** `finish-reading` stores `finishDate` (local date), `finishedPages` = the Book's Pages value at the time of finishing, `purposeFulfilled` and `rating` (null when skipped), and clears `mainBookId`, in one commit (FR-14, FIN-API-001)
**And** the Book counts as read, so the meter increases.

**Given** a Finished on date in the future, or before the Reading's start date
**When** I press **Done**
**Then** nothing is saved, and the field shows "Finished on can't be in the future." or "Finished on can't be before 12 March 2026, when this reading started." (FIN-API-003).

**Given** the Finish dialog opened from the page field
**When** I press **Cancel** or Esc
**Then** nothing changes, the Reading stays active at the last page, focus returns to the page field, and pressing **Update** again with the same page reopens the dialog
**And** Home's gauge shows 100% with "~N days left" hidden (Story 3.4).

**Given** I press **Done**
**When** the request is in flight
**Then** **Done** has `aria-disabled="true"` and further presses send nothing until the response arrives.

**Given** a finished Main book
**When** **Done** succeeds
**Then** the app goes to Home, the Main book card switches to "No Main book.", and focus is on the "No Main book." heading (Story 4.1 amends this when an Up next exists)
**And** Book detail's Readings block lists the Reading with its start, finish, stars and Purpose fulfilled.

**Given** `update-page` and `finish-reading`
**When** they are tested together
**Then** only `finish-reading` ever sets `finishDate` (AD-19).

**Given** a Reading that is already finished (for example, finished in another tab)
**When** `finish-reading` is sent for it again
**Then** it is refused with 409 `reading_already_finished` and nothing changes (AD-9).

**And** the standard intent ACs (TR8) hold for finish-reading, and a couldn't-save keeps the dialog open with every answer kept.

### Story 3.7: See the finish on the shelf

As Oleg,
I want the finished Book's spine to fill with its color, once,
So that finishing feels like something on my shelf changed, without fuss.

**Requirements:** FR-14, NFR6, AR12, UX-DR42

**Acceptance Criteria:**

**Given** **Done** succeeds for the Main book in this tab
**When** Home renders
**Then** the slice first scrolls the finished spine into view if needed, then fills it from its current fill to full, bottom to top, over about 600 ms ease-out with the highlight ring, and it stays solid (UX-DR42)
**And** the bookcase header shows "Finished *X*.", the meter updates, and once focus has settled the `status` region reads "Finished *X*. 25 of 73 finished."

**Given** the finish moment has played
**When** I reload, revisit Home, or look at another tab or browser that only received refreshed views
**Then** the fill never plays again and the header line is gone (AD-7, NFR6).

**Given** a finished re-read
**When** **Done** succeeds
**Then** only the highlight ring plays (the spine is already full color), the header reads "Finished *X* again.", and the meter count doesn't change.

**Given** `prefers-reduced-motion: reduce`
**When** the finish moment happens
**Then** the fill and ring are instant and the scroll uses `behavior: 'auto'`.

**Given** the finish moment
**When** it plays
**Then** there is no sound, no confetti, no praise and no exclamation mark.

## Epic 4: Switch books without losing your place

An urgent Book can interrupt the current one with every consequence stated up front. The user can pause, set Up next, see and resume every paused Reading in Waiting for you, mark any non-Main Reading finished from Book detail, and keep up to 3 Side reads. This epic carries the product thesis (SM-3).

**Gate:** RDG-UNIT-002 property test green; every EXPERIENCE.md Book-states row has a Given/When/Then API test (RDG-API-001..003); per-epic quality gates (TR7). Closes R-01, R-11.

### Story 4.1: Keep the interrupted book as Up next

As Oleg,
I want the Book I was reading to become Up next when an urgent one takes over,
So that it is the first thing bookvie offers me once the urgent one is done.

**Requirements:** FR-5, FR-7, UX-DR34, UX-DR38, UX-DR39

**Acceptance Criteria:**

**Given** a Main book *Y* and no Up next
**When** I confirm starting another Book *X*
**Then** `start-reading` pauses *Y* (recording `pausedAt`) and sets `upNextBookId` = *Y*, in the same commit as starting *X* (FR-7).

**Given** a Main book *Y* and an Up next *Z* that isn't *X*
**When** the Start dialog opens for *X*
**Then** below "This pauses *Y* at p.120 (64%)." it adds "*Z* moves to Waiting for you." when *Z* has a paused Reading, "*Z* stays on the side." when *Z* has none and is a Side read, or "*Z* returns to the catalog." when *Z* has none and is not a Side read (FR-5, UX-DR39)
**And** confirming makes *Y* Up next and moves *Z* exactly as stated.

**Given** *X* is itself the Up next Book
**When** I start or resume it
**Then** it leaves Up next as it becomes Main, and no displacement line is shown.

**Given** a Main book and an Up next
**When** I open Home
**Then** the side column's Up next pane shows the Book with a 44×64 thumbnail (or placeholder), a serif title link, the author, and **Start reading** or **Resume** named with the title ("Resume The Left Hand of Darkness"), which opens the Start dialog (UX-DR38)
**And** with a Main book but no Up next, the pane reads "Nothing up next." with a link to Catalog.

**Given** no Main book and an Up next
**When** I open Home
**Then** the Up next pane is hidden, and the empty Main book card shows "No Main book." with the Up next Book (thumbnail, title, author) and **Start reading** or **Resume** (UX-DR34)
**And** this amends Story 3.6: after finishing the Main book, focus lands on that **Start reading** or **Resume** button when an Up next exists, and stays on the "No Main book." heading when none does, with the Story 3.6 e2e test updated to cover both cases.

**Given** two browser contexts on the same data
**When** one starts a Book and the other then regains focus
**Then** the second shows the new state after refetching, the last write wins, and no warning appears (R-11, A2).

**And** the standard intent ACs (TR8) hold for the extended start-reading.

### Story 4.2: See every paused book in Waiting for you

As Oleg,
I want every paused Book listed on Home with its page, oldest first,
So that nothing I put down is ever forgotten.

**Requirements:** FR-7, UX-DR38

**Acceptance Criteria:**

**Given** paused Readings
**When** the home view is computed
**Then** Waiting for you lists every paused Reading except the Up next Book's, ordered by `pausedAt`, oldest first, with no cap (FR-7, AD-6)
**And** Readings paused on the same day are ordered by the server title key (NFKD, combining marks stripped, casefolded), then by Book id, so the order is the same on every render (unit test with two pauses on one fake day, including titles that differ only by accents).

**Given** Waiting for you has entries
**When** Home renders
**Then** a pane headed "Waiting for you (N)" shows each row's serif title link, a 60×5 mini progressbar (labeled by the title, `aria-valuetext` "page 120 of 330, 36%"), "p.120 of 330" in tabular figures, and **Resume** named with the title
**And** the paused-at date is never shown (UX-DR38, NFR6).

**Given** no paused Readings outside Up next
**When** Home renders
**Then** the pane is hidden.

**Given** a library written under the Epic 3 behavior (Story 3.2), with a paused Reading that isn't Up next (seeded with `LibraryBuilder`)
**When** I open Home
**Then** that Book is listed in Waiting for you with **Resume**, and `check_invariants()` holds.

**Given** many paused Readings
**When** Home renders
**Then** all rows are shown, the side column grows and the page scrolls.

**Given** a row
**When** I press **Resume**
**Then** the Start dialog opens as "Resume *X*?" with its Purpose prefilled and the trade-off lines that apply, and confirming makes it Main at its page (FR-7).

**Given** a paused Book that is also Up next
**When** Home renders
**Then** it appears only in Up next with **Resume**, never also in Waiting for you, and the "(N)" count excludes it.

### Story 4.3: Pause my Main book

As Oleg,
I want to pause my Main book without starting another,
So that I can step away from reading entirely without losing my place.

**Requirements:** FR-6, FR-7, UX-DR6, UX-DR33, UX-DR40

**Acceptance Criteria:**

**Given** the Main book card
**When** I press "⋯" (accessible name "More actions", `aria-haspopup="menu"`)
**Then** a menu opens with **Pause** and **Open book**, arrow keys move between them, and Esc or an outside click closes it, returning focus to "⋯" (UX-DR33).

**Given** a Main book and no Up next
**When** I choose **Pause** (from the menu or the Main book's Book detail)
**Then** `pause` keeps the current page, records `pausedAt` = today, clears `mainBookId` and makes the Book Up next, in one commit (FR-6)
**And** the `status` region reads "Paused *X* at p.150. It's Up next."

**Given** a Main book and an Up next *Z*
**When** I choose **Pause**
**Then** a Confirm `alertdialog` first says "Pause *X* at p.150 (58%)? *Z* moves to Waiting for you." (or "*Z* stays on the side." or "*Z* returns to the catalog."), with **Pause** and **Cancel** (Cancel has default focus) (UX-DR40)
**And** confirming applies the pause and moves *Z* as stated, while **Cancel** or Esc changes nothing.

**Given** a Book that is no longer Main
**When** `pause` is sent for it
**Then** it is refused with 409 `not_main_book` and nothing changes (AD-9).

**Given** a completed pause
**When** focus settles
**Then** after a pause from Home, focus is on **Resume** in the empty Main book card, and after a pause from Book detail, it is on that page's **Resume** button.

**Given** a dialog opened from the "⋯" menu
**When** it opens
**Then** the menu closes first, so only one overlay level exists.

**Given** a paused Reading
**When** it is later resumed, and later still finished
**Then** its `pausedAt` is still the date of its last pause after each step; `pausedAt` is never cleared, only overwritten by the next pause (AD-19, SM-3).

**Given** a server that answers `couldnt_save` (a routed 503 in e2e)
**When** I confirm **Pause** in the Confirm dialog
**Then** the dialog stays open and "Couldn't save. Your data wasn't changed." appears in an `alert` line inside it, above its buttons
**And** when **Pause** applies at once (no Up next), the same `alert` line appears directly below the **Pause** button on Book detail, or below "⋯" on Home, with focus kept there, and nothing changes (TR9).

**And** the standard intent ACs (TR8) hold for pause.

### Story 4.4: Choose what to read next

As Oleg,
I want to set any Book as Up next,
So that the Book I mean to read next is ready when the current one is done.

**Requirements:** FR-7, UX-DR28

**Acceptance Criteria:**

**Given** a Book that isn't Main and isn't already Up next
**When** I press **Set as Up next** on its Book detail (a secondary action) or in its spine popover, where it is the primary action when the Book has no Reading
**Then** `set-up-next` makes it `upNextBookId` (FR-7)
**And** the `status` region reads "*X* is Up next.", and focus moves to Book detail's primary button (its `h1` when there is none), or back to the spine when set from a spine popover.

**Given** the current Up next Book
**When** `set-up-next` is sent for it again
**Then** the response is 200, nothing changes, and nothing is committed (AD-9).

**Given** a server that answers `couldnt_save` (a routed 503 in e2e)
**When** I press **Set as Up next**
**Then** "Couldn't save. Your data wasn't changed." appears in an `alert` line directly below the button, focus stays on the button, and nothing changes (TR9).

**Given** an existing Up next *Z*
**When** another Book becomes Up next
**Then** *Z* moves to Waiting for you if it has a paused Reading, stays on the side if it has none and is a Side read, otherwise it returns to the catalog.

**Given** an existing Up next
**When** a spine popover offers **Set as Up next**
**Then** the hint "Replaces the current Up next." appears under the button.

**Given** the Main book
**When** I look at its actions
**Then** **Set as Up next** isn't offered
**And** `set-up-next` sent for the Main book is refused with 409 `main_cannot_be_up_next` (AD-9).

**Given** a paused Book in Waiting for you
**When** I set it as Up next
**Then** it leaves Waiting for you and appears in Up next with **Resume**.

**Given** a finished Book with no unfinished Reading, or a Side read
**When** I set it as Up next
**Then** it becomes Up next like any other Book: a finished Book shows **Start reading**, which starts a re-read, and a Side read stays in On the side as well (EXPERIENCE.md Book states: "Finished, Up next" and "Any of the above, plus Side read").

**And** the standard intent ACs (TR8) hold for set-up-next.

### Story 4.5: Mark any book finished from its page

As Oleg,
I want to mark a paused or never-finished Book finished, including one that is Up next, without touching my Main book,
So that books I finished away from bookvie, or finished in a different way, close their loop.

**Requirements:** FR-14, UX-DR41

**Acceptance Criteria:**

**Given** a Book that isn't Main and either has a paused Reading or has never been finished (whether or not it is Up next)
**When** I press **Mark finished** on its Book detail
**Then** the same Finish dialog opens, with the Purpose question only when the Reading has a Purpose (FR-14)
**And** **Mark finished** is offered only for the Main book, a paused Book or a never-finished Book, so a finished Book with no Reading in progress (even one that is Up next) doesn't offer it.

**Given** a finished Book with no Reading in progress
**When** `finish-reading` is sent for it
**Then** it is refused with 409 `reading_already_finished` and nothing changes (AD-9).

**Given** a paused or Up next Reading
**When** I press **Done**
**Then** `finish-reading` finishes that Reading, leaves `mainBookId` unchanged, and removes the Book from Up next and Waiting for you (FIN-API-002)
**And** I stay on Book detail, no finish moment plays, the `status` region reads "Finished *X*.", and focus moves to the page `h1`.

**Given** a Book with no Reading
**When** I mark it finished with Finished on 14 August 2019
**Then** a back-filled Reading (`startDate: null`) is created, the Book counts as read, and its spine takes its color
**And** when that Book is Up next, the same commit clears `upNextBookId`, as for a paused Up next.

**Given** a non-Main finish
**When** the Finished on date is before the Reading's start
**Then** it is refused with the same message as in Story 3.6.

**And** the standard intent ACs (TR8) hold for the non-Main finish paths.

### Story 4.6: See each book's state on the shelf and its page

As Oleg,
I want spines and Book detail to show exactly the state each Book is in and only the actions that make sense,
So that I always know what is waiting and what to do with it.

**Requirements:** FR-24, UX-DR24–UX-DR26, UX-DR43

**Acceptance Criteria:**

**Given** the bookcase on Home and Catalog
**When** spines render
**Then** each carries at most one 7px marker with the `marker-ring`, by priority Main, then Up next (sky), then Waiting for you (sand), and Side reads have no marker
**And** the legend adds "up next" and "waiting for you" (UX-DR24, UX-DR26).

**Given** every row of the EXPERIENCE.md Book states table
**When** its state is seeded
**Then** the spine's accessible name uses that row's status string ("not read yet, Up next", "Up next, paused at page 120", "finished, waiting for you, page 40", …), the popover shows that row's primary action, and Home shows the Book in that row's pane
**And** each row has an API test of the state and an e2e check of the name (RDG-API-001..003).

**Given** Book detail
**When** it renders
**Then** the primary button is **Resume** when the Book's Reading is paused, or **Start reading** when the Book has no active or paused Reading and isn't Main (including a re-read of a finished Book). The Main book has no primary button
**And** the secondary actions appear only when they apply, in the order Set as Up next, Pause, Mark finished, Mark as Side read / Remove from side, Add card note, Edit, Delete (UX-DR43), with each later epic's action taking its slot in that order
**And** **Edit Purpose** is not in this stack; it stays a link beside the Purpose line in the Current reading block.

**Given** the property test (RDG-UNIT-002)
**When** random sequences of start-reading, pause, set-up-next, update-page, finish-reading and delete-book run against `domain/`
**Then** `check_invariants()` holds after every step, there is never more than one Main book, and no Reading's page is ever lost except by a page the user enters (`update-page`, or "Which page?" when starting a Side read) (R-01).

### Story 4.7: Keep a few side reads

As Oleg,
I want to mark up to three Books I dip into on the side,
So that they stay in view without competing with my Main book.

**Requirements:** FR-8, UX-DR38, UX-DR45

**Acceptance Criteria:**

**Given** a Book that isn't Main
**When** I press **Mark as Side read** on its Book detail
**Then** `mark-side-read` adds it to `sideReadBookIds`, and nothing else about the Book changes: no status change, no Reading, no progress (FR-8)
**And** **Remove from side** removes it again
**And** the `status` region reads "*X* is on the side." or "*X* is off the side.", and focus moves to Book detail's primary button (its `h1` when there is none).

**Given** a server that answers `couldnt_save` (a routed 503 in e2e)
**When** I press **Mark as Side read** or **Remove from side**
**Then** "Couldn't save. Your data wasn't changed." appears in an `alert` line directly below the button, focus stays on the button, and nothing changes (TR9).

**Given** three Side reads already
**When** I look at **Mark as Side read**
**Then** it stays focusable with `aria-disabled="true"` and the hint "Up to 3 side reads." (UX-DR45)
**And** the server refuses a fourth with 409 `side_reads_full` and "You already have 3 side reads. Remove one first." (AD-9)
**And** `mark-side-read` sent for the Main book is refused with 409 `main_cannot_be_side_read` (AD-9).

**Given** Side reads
**When** Home renders
**Then** an "On the side" pane lists them, each with a serif title link, the author and **Start reading** named with the title, and the pane is hidden when there are none
**And** their spines' accessible names add ", on the side", with no marker.

**Given** a Side read
**When** it is started by any route
**Then** the Start dialog shows a required "Which page?" field, prefilled with its paused page if it has one, and focus starts in it
**And** confirming starts tracking from that page and removes it from the Side reads
**And** a value equal to the last page returns `reachedLastPage`, and the Finish dialog opens right after confirming
**And** a value below the paused page is accepted, as with any page update (FR-10).

**Given** a Side read that is also Up next or Waiting for you
**When** Home renders
**Then** it appears in On the side and in its Up next or Waiting for you pane, and its spine shows only that role's marker (EXPERIENCE.md Book states, precedence rule 5).

**Given** the "Which page?" field
**When** it is empty, not a whole number, or outside 0 to the Book's page count
**Then** nothing is saved, and the field shows "Which page? is required." (empty) or "Page must be between 0 and 330." with `aria-invalid="true"`, also announced in the `alert` region
**And** `start-reading` refuses the same values with 422 `invalid_fields`, covered by an API test.

**Given** a Side read that is finished from Book detail
**When** **Done** succeeds
**Then** it also leaves the Side reads.

**And** the standard intent ACs (TR8) hold for mark-side-read and unmark-side-read, and the property test (Story 4.6) includes them, with generators that combine Side read with Up next, paused and finished states.

## Epic 5: Keep what a book gave you

The user can add, edit and delete Card notes with a page or range on any Book, go through a Book's notes as a pile, and search all notes or one Book's notes.

**Gate:** CRD-API-001 green; per-epic quality gates (TR7). Closes R-09 (with Story 1.11).

### Story 5.1: Add a card note while reading

As Oleg,
I want to jot down a quote or thought with the page it came from, from Home or any Book's page,
So that I keep what a book gave me without leaving what I was doing.

**Requirements:** FR-17, UX-DR47, UX-DR49

**Acceptance Criteria:**

**Given** the Main book card or any Book detail
**When** I press **Add card note**
**Then** a small modal styled as an index card (360px) opens, headed "Card note", with Note (multi-line, required) and Page, plus **Save note** and **Cancel** (UX-DR47), with focus starting in **Note**
**And** Page is prefilled with the Book's current page (at least 1), or empty when the Book has no Reading.

**Given** a Page value of "42", "42–45", "42-45", "42 – 45", "p.42" or "pp. 42–45"
**When** I press **Save note**
**Then** `add-card-note` parses it on the server into `pageStart` and `pageEnd` ("42–42" is stored as 42 with `pageEnd: null`) and stores `{ id, text, pageStart, pageEnd, createdAt }` on that Book (AD-18, FR-17).

**Given** a page outside 1 to the Book's page count, a reversed range, or more than one range
**When** I press **Save note**
**Then** nothing is saved, and the field shows "Page must be between 1 and 330.", "The first page must come before the last." or "Use one page or one range." with `aria-invalid`, the message also announced in the `alert` region (CRD-API-001)
**And** a Note that is empty or only whitespace is refused with "Note is required."

**Given** a successful save
**When** the panel closes
**Then** I stay on the page I was on, the `status` region reads "Card note saved.", and focus returns to **Add card note**.

**Given** Book detail
**When** the Book has Card notes
**Then** a "Card notes (N)" block shows the first three notes in page order, each as a card with its text and "p.42" or "pp.42–45" below in meta / ink-tertiary
**And** with no notes it reads "No card notes yet." (UX-DR49).

**And** the standard intent ACs (TR8) hold for add-card-note, and a couldn't-save keeps the panel open with the text kept.

### Story 5.2: Edit or delete a card note

As Oleg,
I want to fix or remove a Card note,
So that my notes stay accurate.

**Requirements:** FR-17, UX-DR47

**Acceptance Criteria:**

**Given** a Card note shown on Book detail
**When** I press its **Edit**
**Then** the panel opens as "Edit card note", prefilled, with **Delete** added at the left
**And** **Save note** runs `edit-card-note` with the same parsing and validation as Story 5.1.

**Given** the edit panel
**When** I press **Delete**
**Then** an `alertdialog` asks "Delete this card note?" with **Delete card note** and **Cancel** (Cancel has default focus), stacked over the Edit card note panel (one of the two allowed stacks)
**And** **Cancel** or Esc closes only the Confirm dialog and returns to the panel with focus on **Delete**
**And** confirming runs `delete-card-note`, closes both the dialog and the panel, and focus moves to the next note's **Edit**, else the block heading.

**Given** a server that answers `couldnt_save` (a routed 503 in e2e)
**When** I press **Save note** in the Edit card note panel, or **Delete card note** in the Confirm dialog
**Then** the panel or dialog stays open with every value kept, and "Couldn't save. Your data wasn't changed." appears in an `alert` line inside it, above its buttons, and nothing changes (TR9).

**Given** the Card note on page 270 is the Book's highest Card note page
**When** it is deleted
**Then** the Pages-below rule from Story 1.11 allows lowering Pages to the highest remaining Card note page, where a range counts by its `pageEnd` when present, else its `pageStart`.

**And** the standard intent ACs (TR8) hold for edit-card-note and delete-card-note.

### Story 5.3: Find a note across all my books

As Oleg,
I want one page with all my Card notes and a quick search,
So that I can find where in which Book a thought was written.

**Requirements:** FR-19, UX-DR48, UX-DR49

**Acceptance Criteria:**

**Given** the top nav
**When** Epic 5 ships
**Then** a **Card notes** item is added in its place in the order (Home · Catalog · Card notes · Backup until Stats arrives), leading to a page whose `h1` is "Card notes".

**Given** the Card notes page unscoped
**When** it renders
**Then** the card notes view lists every note grouped under its Book's serif title, in page order within each Book, each note with its page ref and **Edit**
**And** with no notes at all it reads "No card notes yet." (UX-DR48).

**Given** **Search card notes** (visible label, no placeholder)
**When** I type
**Then** only notes containing the text, ignoring case, remain, still grouped by Book with the Book title shown; matches are wrapped in `<mark>` (accent-soft, weight 600, 1px accent underline); and after about 500 ms the `status` region reads "N notes match." (FR-19)
**And** with no matches it reads "No card notes contain “query”.", and Esc clears the field.

**Given** the Main book card
**When** it renders
**Then** it shows **See card notes · 7** (accessible name "See card notes, 7 notes") when the Book has Card notes, or just **See card notes** when it has none, and either opens the Card notes page scoped to that Book
**And** Book detail's block adds the link "See all card notes", which opens the same scoped view.

**Given** the scoped view
**When** it renders
**Then** it shows only that Book's notes with a removable "In *X*" scope chip, its search covers that Book only, and clearing the chip widens to all Books
**And** with no notes it shows "No card notes yet." with **Add card note**.

**Given** Book detail's Card notes block
**When** I type in its **Search card notes** field
**Then** the block shows every matching note of that Book (not only three) with matches highlighted, and "No card notes contain “query”." when none match, and Esc clears it
**And** the field is absent when the Book has no notes.

### Story 5.4: Go through a book's notes as a pile

As Oleg,
I want to step through a Book's Card notes one at a time,
So that I can review what it gave me at my own pace.

**Requirements:** FR-18, FR-19, FR-23, UX-DR50

**Acceptance Criteria:**

**Given** a Book's notes, from its group on the Card notes page or its Book detail block
**When** I choose "Go through as a pile"
**Then** a modal named "Card notes pile, *X*" opens with the `page` background color over the scrim, showing one note at a time in pile-text with a faint stacked edge, a **Close** button (text) at the top right, Previous · "N of M" · Next, and an "Order" radio group (Page order · Shuffled) (FR-18, UX-DR50).

**Given** the pile
**When** I press **Next** or **Previous**
**Then** the note changes and a polite live region announces "Note 3 of 7, p.42: *text*."
**And** at the first and last notes the inactive button stays focusable with `aria-disabled="true"`, with no wrap; a pile of one note has both disabled.

**Given** the Order group
**When** I pick Shuffled
**Then** the notes are reshuffled once for that change, and "N of M" follows the current order
**And** picking Page order restores page order.

**Given** a search result on the Card notes page or in Book detail's block
**When** I open it
**Then** the pile opens in Page order at that note (FR-19).

**Given** any Card notes list (Book detail's block or the Card notes page, searched or not)
**When** I activate a note's page ref ("p.42" or "pp.42–45"), a compact chip-style `button` with the accessible name "Open p.42 in the pile"
**Then** the pile opens in Page order at that note (FR-18)
**And** the note's **Edit** stays a separate button.

**Given** the pile
**When** I press **Close** or Esc
**Then** it closes and returns to the list scrolled to the last viewed note, with focus on that note's **Edit**
**And** on Book detail, focus goes to that note's **Edit** if it is shown, else to "Go through as a pile"
**And** the pile has no search and no editing.

**Given** a library with Card notes, a paused Reading, an Up next Book and Side reads (seeded with `LibraryBuilder`)
**When** it is exported and then restored
**Then** `library.json` and every cover are byte-identical to the originals (BKP-API-001 re-run with full data).

## Epic 6: Know how long and how much

The user can see when a Book, or the whole unread library, will be finished at a given pace (prefilled with Measured pace), and see Stats for any period with monthly bars.

**Gate:** fake-Clock boundary tests for pace, ranges, month edges and local dates green; per-epic quality gates (TR7). Closes R-07, R-10 (with Epic 3).

### Story 6.1: See when this book will be finished

As Oleg,
I want to type a pages-per-day pace on a Book's page and see when I'd finish it,
So that I can judge whether a Book fits before a deadline.

**Requirements:** FR-15, AR11, UX-DR51

**Acceptance Criteria:**

**Given** the book view
**When** it is computed
**Then** the server supplies the Book-scope pages left: the pages left in its current (active or paused) Reading, or all its pages when it has never been started, plus Measured pace when there is one (FR-15, AD-6).

**Given** Book detail
**When** it renders
**Then** a "How long until…?" block shows a "pages/day" field (80px) prefilled with Measured pace rounded to one decimal, or empty when there is none, and an `output` element for the result (UX-DR51).

**Given** a positive number in the field
**When** I type
**Then** the result updates on every keystroke: days = ceil(pages left ÷ pages/day), finish date = today + days, using the same rounding as the server's days left (AD-6)
**And** it reads as a duration plus a date, in days below 60 days, in months below 24 months, and in years from 24 months on
**And** below 60 days the date is a day and month ("About 12 days · 10 November"), with the year added only when it isn't this year; months and years show month and year ("About 9 months · July 2027").

**Given** zero, a negative number, non-numeric text or an empty field
**When** I type
**Then** no result and no message are shown, with no error styling.

**Given** a Book with nothing left to read (finished, no unfinished Reading)
**When** the block renders
**Then** it reads "Nothing left to read."

**Given** fake-Clock unit tests
**When** the duration formatter runs at its edges (59/60 days, 23/24 months, a pace above the pages left, a day-and-month date that crosses into next year)
**Then** each case formats as specified.

### Story 6.2: See when my whole unread library will be finished

As Oleg,
I want the same calculator for my whole library on Catalog,
So that the unread shelves get an end date.

**Requirements:** FR-15, UX-DR51

**Acceptance Criteria:**

**Given** the catalog view
**When** it is computed
**Then** the server supplies the library-scope pages left: all pages of owned Books that have never been started, plus the pages left in every active or paused Reading, including re-reads
**And** finished Books without an unfinished Reading aren't counted, and Side read marks change nothing (FR-15).

**Given** Catalog
**When** it renders
**Then** a link "How long until…?" sits below the library meter, collapsed by default, and activating it expands the calculator inline with `aria-expanded` (UX-DR51).

**Given** the expanded calculator
**When** I type 30 with 8,100 pages left
**Then** it reads "About 9 months · <month year>", using the same field, prefill, arithmetic, formatting and invalid-input rules as Story 6.1 (UJ-5).

**Given** an API test with seeded Readings in every state
**When** library-scope pages left is computed
**Then** it matches the rule exactly, with no double counting of a Book that has both a finished and an unfinished Reading.

### Story 6.3: See what I finished in any period

As Oleg,
I want to choose a period and see how many Books and pages I finished,
So that I can look back on a month or a year of reading.

**Requirements:** FR-16, AR5, UX-DR52

**Acceptance Criteria:**

**Given** the top nav
**When** Epic 6 ships
**Then** a **Stats** item completes the order Home · Catalog · Stats · Card notes · Backup, leading to a page whose `h1` is "Stats".

**Given** the Stats page
**When** it opens
**Then** a segmented range picker offers This month · This year · Last year · All time · Custom, with This year as the default
**And** Custom reveals "From" and "To" date fields, swapping the two silently when To is before From (UX-DR52).

**Given** a range
**When** the browser requests `GET /api/views/stats?from=YYYY-MM-DD&to=YYYY-MM-DD` (both inclusive local dates; both omitted for All time)
**Then** the response is `{ books, pages, bucket: "month" | "year", buckets: [{ period, books, pages }] }` (AD-6)
**And** the browser resolves the presets: This month = the 1st..today, This year = 1 January..today, Last year = the full previous year.

**Given** a range
**When** the stats view is computed for it
**Then** the server returns the count of finished Readings and the sum of their `finishedPages`, counting each finish by its local `finishDate`, back-filled Readings in their Finished on period, and re-reads again (FR-16, AD-11)
**And** "All time" starts at the earliest finished Reading, back-fills included.

**Given** the result
**When** it renders
**Then** two big numbers show books finished and pages finished, and the `status` region reads "2 books, 610 pages." when the range changes
**And** an empty range shows 0 and 0 with "No books finished in this range."
**And** All time with no finished Readings returns 0 and 0 with no buckets, and the page reads "No books finished yet."

**Given** a Book whose Pages is edited after it was finished
**When** Stats render
**Then** the totals are unchanged, because they use the stored `finishedPages`.

**Given** fake-Clock boundary tests
**When** finishes fall on the first and last day of a month and year, on 1 January, and around a timezone offset
**Then** each is counted in the right period.

### Story 6.4: See my reading month by month

As Oleg,
I want a bar for each month in the period,
So that I can see when my reading happened.

**Requirements:** FR-16, UX-DR52

**Acceptance Criteria:**

**Given** a range up to 24 months
**When** the stats view is computed
**Then** it returns `bucket: "month"` and one bucket per month in the range (`period`, `books`, `pages`), counting only finishes inside the range, so a range starting 15 March counts March from the 15th (AD-6)
**And** a range over 24 months returns `bucket: "year"` and one bucket per year.

**Given** the buckets
**When** the chart renders
**Then** each bar's height is proportional to pages finished, with its value above in meta and the period below, in the accent fill on the accent-soft track (UX-DR52)
**And** the same data is exposed to assistive tech as a table (period, books, pages).

**Given** a 900-page Book finished on 2 December
**When** the year's bars render
**Then** all 900 pages are in December, with no smoothing across months.

**Given** a change of range
**When** I pick a preset or edit Custom
**Then** the numbers and bars update instantly (no animation under reduced motion).

## Epic 7: Organize the catalog

The user can sort the catalog (Author, Title, Date added, Pages) and filter it with chips (Read / Unread, Type, Language, Tag). The bookcase closes up around the result, and Home's slice follows the sort.

**Gate:** per-epic quality gates (TR7).

### Story 7.1: Sort my catalog

As Oleg,
I want to sort my catalog by author, title, date added or pages,
So that the shelf is arranged the way I want to look at it.

**Requirements:** FR-20, UX-DR19

**Acceptance Criteria:**

**Given** the Catalog toolbar
**When** it renders
**Then** a native `select` labeled "Sort" offers Author (default), Title, Date added and Pages (FR-20, UX-DR19).

**Given** a sort key
**When** it applies
**Then** Author sorts by the first listed author string with `Intl.Collator` and then by title; Title sorts A–Z; Date added sorts newest first by `createdAt`; Pages sorts fewest first; and ties always break by title, then by `createdAt`, then by Book id, so two editions with the same title keep a stable order
**And** both the bookcase spines and the List view rows reorder, and the bookcase keyboard order follows the new order.

**Given** a chosen sort
**When** I come back later or open Home
**Then** it is remembered in `localStorage` (try/catch, default Author) and Home's bookcase slice uses the same order.

**Given** Search titles text
**When** I change the sort
**Then** the search still applies.

### Story 7.2: Filter my catalog

As Oleg,
I want to narrow the shelf to read or unread Books, a type, a language or a tag,
So that I can find the right Book for the moment.

**Requirements:** FR-20, UX-DR20

**Acceptance Criteria:**

**Given** the Catalog toolbar's second row
**When** it renders
**Then** filter chips appear in labeled groups: Status (**Read**, **Unread**), Type (**Paperback**, **Hardcover**, **Ebook**), **Language ▾** and **Tag ▾**, each chip a toggle button with `aria-pressed`, and selected chips show the accent-soft fill, a 2px accent border and a check glyph (UX-DR20).

**Given** **Language ▾** or **Tag ▾**
**When** I open it
**Then** it lists checkboxes for the values that exist in the library (from the catalog view), in alphabetical order, and with values selected the chip reads "Language: 2".

**Given** active filters
**When** they apply
**Then** chips within a group combine with OR, and groups combine with each other and with Search titles with AND
**And** non-matching Books are hidden, not dimmed, the shelf closes up, and after the change the `status` region reads "N books match." (FR-20).

**Given** any filter on
**When** I look at the row
**Then** a "Clear filters" link at its end turns every filter off.

**Given** filters that match nothing
**When** the view renders
**Then** the shelf area shows "No books match these filters." with a "Clear filters" link.

**Given** the focused spine is filtered out
**When** filters change
**Then** focus moves to its nearest remaining neighbor in sort order, or to Search titles when none remain.

**Given** filters
**When** I leave Catalog and come back
**Then** they are off, because filters aren't remembered between visits
**And** Home's slice and the library meter never apply them.

**Given** I add a Book that the current filters would hide
**When** the panel closes
**Then** the filters are cleared first, so the new spine can be highlighted.

## Epic 8: See the catalog as covers

The user can switch the Catalog to Tiles, a third view next to the bookcase and the list: a grid of covers in the current sort and filters. Read Books carry a ribbon in their spine color, Books being read show a progress bar, and Books without a cover get a typeset cover. Each tile opens its Book.

**Gate:** per-epic quality gates (TR7), plus the 500-cover speed check in Story 8.1. If that check fails, a follow-up story for cover thumbnails (ARCHITECTURE-SPINE → Deferred, amending AD-12 and AD-14) is opened; it does not block the epic.

### Story 8.1: See my catalog as covers

As Oleg,
I want to switch the Catalog to a grid of covers,
So that I can find a Book by its cover rather than its title.

**Requirements:** FR-25, NFR7, AR24, AR25, AR26, UX-DR54, UX-DR55, UX-DR58

**Acceptance Criteria:**

**Given** the catalog view
**When** it is fetched
**Then** every `ShelfBook` carries `coverFile` (the stored cover file name, `null` without a cover), added to the Python model first and then to the generated schema with `api:gen`, and `check:api` passes (AR25).

**Given** the Catalog toolbar
**When** it renders
**Then** the "Catalog view" group offers Bookcase (default) · List · Tiles as three toggle buttons with `aria-pressed`, in the theme toggle's look (UX-DR54)
**And** choosing Tiles is remembered in `localStorage` under `bookvie.catalogView` (try/catch); an unknown stored value still falls back to Bookcase, and a restore neither brings nor replaces the choice (AR26).

**Given** Tiles is chosen
**When** the Catalog renders
**Then** the Books appear as a `list` named "Tiles, N books" on the plain page background, packed with `repeat(auto-fill, minmax(140px, 1fr))`, 24px between columns and 32px between rows, so a 1280px window shows 7 columns (UX-DR55)
**And** each tile is one link to Book detail, holding a 2:3 cover box, an 11px reserved reading-bar slot, the title in `book-title-sm` at weight 600 and the first author in `body-sm` `ink-secondary`, each on one line cut with an ellipsis
**And** the link's accessible name is the spine's name, built by the same function: "*Title* by *First author*, *status*", with the same "and N others" rule and twin disambiguation (AR24, UX-DR58).

**Given** a Book with a cover
**When** its tile renders
**Then** the cover is `/media/covers/<coverFile>` with `loading="lazy"`, `decoding="async"` and empty `alt`, shown whole (`object-fit: contain`) at the bottom of the box with 4px corners and a 1px `line` hairline, never cropped, dimmed or shadowed
**And** until it loads the box shows a flat `surface-inset` fill with the same hairline, and the box never changes size, so nothing in the grid moves as covers arrive.

**Given** a Book without a cover, or a cover that fails to load
**When** its tile renders
**Then** the box shows the existing no-cover placeholder at the box size (Story 8.3 replaces it with the typeset cover).

**Given** Search titles text, a sort or filter chips
**When** they change in Tiles
**Then** tiles follow the same sorted array as the bookcase and List, non-matching tiles are `hidden` and the grid closes up, and the `status` region reads "N books match." as in the other views (AR24)
**And** "No titles match “query”.", "No books match these filters." with "Clear filters", and the empty shelf with **New book** show in place of the grid.

**Given** Tiles is showing
**When** I add a Book with the New book panel
**Then** the new tile is scrolled into view in the current sort, focused and given the highlight ring around its cover box (instant under reduced motion), and a search or filter that would hide it is cleared first.

**Given** I delete a Book from its page
**When** I land back on the Catalog in Tiles
**Then** focus goes to **Search titles**, as in the other views.

**Given** a tile
**When** I Tab through the grid and press Enter
**Then** each tile is one Tab stop in sort order with the 2px accent focus ring around its cover box, and Enter opens Book detail.

**Given** a seeded library of 500 Books, each with a 1200px cover
**When** I switch to Tiles in Chromium at 1280px
**Then** the grid and the first screen of covers render in about 1 second, and scrolling to the end shows no layout shift (FR-25, NFR7)
**And** if this fails, the story records the measurement and a follow-up story for cover thumbnails is opened (AR26).

**Given** the existing unit and e2e tests that assume two view options
**When** this story lands
**Then** they cover the three options, and Bookcase and List behave as before.

### Story 8.2: See what I've read and what I'm reading on the tiles

As Oleg,
I want each tile to show whether I've read the Book and how far I am in it,
So that the grid of covers also tells me where my reading stands.

**Requirements:** FR-25, AR24, UX-DR56

**Acceptance Criteria:**

**Given** a Book whose catalog view has `finished: true`
**When** its tile renders
**Then** a bookmark ribbon 16×24px with a 6px V-notch hangs from the visible cover's top edge, 10px in from its right edge, filled with the Book's exact `spineColor`, with a 1px `spine-edge` line on its sides and notch and a 1.5px `spine-label-strip` halo outside that line, and no glyph or text on it (UX-DR56)
**And** it sits on the visible cover, not on the empty part of the box.

**Given** a Book whose catalog view has a non-null `percent`
**When** its tile renders
**Then** a 5px reading bar sits in the reserved slot 6px below the box, the box's width, `accent-soft` track and `accent` fill to `percent`, square ends; it is never recomputed from `currentPage` and `pages` (AR24)
**And** a Book with `percent: null` shows no bar, and the slot stays empty so captions still line up across the row.

**Given** a finished Book being re-read
**When** its tile renders
**Then** it shows both the ribbon and the bar.

**Given** an unread Book with no Reading
**When** its tile renders
**Then** it has no mark.

**Given** any tile
**When** a screen reader reads it
**Then** the ribbon and the bar are `aria-hidden`, and the status is in the link's name from Story 8.1 ("finished", "Main book, 64%", "finished, waiting for you, page 40"), so status never depends on color or shape alone.

**Given** the dark theme
**When** tiles render
**Then** the ribbon fill, its halo and the bar keep their meaning; only `spine-edge` and chrome colors take their dark twins.

**Given** `forced-colors: active`
**When** tiles render
**Then** the ribbon and the bar's fill use `forced-color-adjust: none` with `CanvasText`, the bar's track becomes `Canvas` with a `CanvasText` outline, the ribbon halo becomes `Canvas`, and the cover hairline becomes `CanvasText`.

### Story 8.3: Give books without a cover a typeset cover

As Oleg,
I want a Book without a cover to look like a book in the grid,
So that the tiles don't read as broken where a cover is missing.

**Requirements:** FR-25, UX-DR57

**Acceptance Criteria:**

**Given** a read Book without a cover
**When** its tile renders
**Then** the box is filled with the Book's exact `spineColor`, with a 1px `spine-edge` border and 4px corners, and a `spine-label-strip` plate inset 10px from the sides and starting 34px from the top holds the title (`book-title-sm` at weight 400, up to 4 lines, `spine-label` color) and the first author (`meta`, one line) (UX-DR57)
**And** no text sits straight on the Book's color, and the ribbon from Story 8.2 hangs clear of the plate.

**Given** an unread Book without a cover
**When** its tile renders
**Then** the box is `spine-unread-fill` with a 1.5px `spine-unread-outline` border, the title and author in `spine-unread-text`, and no plate, like an unread spine seen from the front.

**Given** a Book whose cover image fails to load
**When** its tile renders
**Then** the typeset cover for its read state replaces the image.

**Given** the dark theme or `forced-colors: active`
**When** typeset covers render
**Then** the read fill and plate are the same in both themes while `spine-edge` and the unread colors take their dark twins, and under forced colors the typeset cover is `Canvas` with a `CanvasText` border and `CanvasText` text.

**Given** the Main book card, the Up next thumbnail or Book detail
**When** a Book has no cover
**Then** they keep the existing no-cover placeholder; the typeset cover applies to catalog tiles only.

## Epic 9: Add card notes faster

The user can save a Card note from the keyboard and add several in a row: with **Add another** checked, the Card note panel stays open after each save with the page kept, and a running count shows how many notes this opening has saved.

**Gate:** per-epic quality gates (TR7), and the existing card note e2e specs pass unchanged with Add another off.

### Story 9.1: Save a card note with Cmd+Enter

As Oleg,
I want to save a card note from the keyboard while I'm typing it,
So that catching a line doesn't need a reach for the mouse.

**Requirements:** FR-17, UX-DR59

**Acceptance Criteria:**

**Given** the Card note panel in add or edit mode
**When** I press Cmd+Enter or Ctrl+Enter with focus in Note or in Page
**Then** the panel does exactly what **Save note** does: it sends `add-card-note` (or `edit-card-note`) with both values as typed, and on success it closes, focus returns to the opener and the `status` region reads "Card note saved."
**And** the keys submit the form through the same path as **Save note** (`requestSubmit()`), so there is one save path to test.

**Given** focus in Note
**When** I press Enter without Cmd or Ctrl
**Then** a new line is inserted and nothing is sent.

**Given** an empty Note, or a Page outside 1 to the Book's page count
**When** I press Cmd+Enter
**Then** nothing is saved, and the same field messages, `aria-invalid`, `alert` announcement and focus on the first invalid field appear as with **Save note**
**And** a couldn't-save keeps the panel open with both values kept and the line above the buttons, as with **Save note**.

**Given** a save is out
**When** I press Cmd+Enter again, hold it down, press **Save note**, **Cancel** or Esc
**Then** exactly one request is sent and the panel stays open until the result is in
**And** **Save note** (and **Delete** in edit mode) stay focusable with `aria-disabled="true"`, described "Saving the card note."

**Given** the Card note panel
**When** it renders
**Then** **Save note** carries `aria-keyshortcuts="Meta+Enter Control+Enter"`, and there is no on-screen hint.

### Story 9.2: Add several card notes in a row

As Oleg,
I want the card to stay open after a save when I'm catching several lines,
So that I can keep reading and noting without reopening the panel and retyping the page.

**Requirements:** FR-17, AR27, UX-DR60, UX-DR61, UX-DR62

**Acceptance Criteria:**

**Given** the Card note panel in add mode
**When** it renders
**Then** an **Add another** checkbox sits under Page, above the buttons: the native checkbox, 16px, tinted with `accent` through `accent-color`, its label "Add another" in `body-sm`/`ink` and clickable, with the focus ring on the box (UX-DR60)
**And** in edit mode there is no checkbox and no count.

**Given** I check or uncheck **Add another**
**When** the box changes
**Then** the choice is stored at once in `localStorage` under `bookvie.cardNoteAddAnother` by `lib/cardNoteAddAnother` (try/catch), and the next opening, also after a reload, shows the same state
**And** storage that is empty, holds anything else, or throws reads as off and the panel still works; a write that fails still toggles the box for this opening, with no message
**And** the choice is not in an export, and a restore neither brings nor replaces it (AR27).

**Given** **Add another** is on
**When** a save succeeds, from **Save note** or from Cmd+Enter
**Then** the panel stays open as the modal, Note empties, Page keeps exactly what was typed ("212–213" stays "212–213"), field errors and the couldn't-save line clear, and focus returns to Note
**And** the `status` region reads "Card note saved." after every save, announced again on the second save
**And** the counts behind the panel ("See card notes · N", Book detail's Card notes block) update as after any save (UX-DR61).

**Given** **Add another** is on
**When** the first save of this opening succeeds, then the second
**Then** a line on the checkbox's line, right-aligned in `meta`/`ink-tertiary`, reads "1 note saved", then "2 notes saved"
**And** the line is plain text, not a live region, and it is empty each time the panel opens (UX-DR62).

**Given** three notes saved in this opening and a fourth half typed
**When** I press **Cancel** or Esc
**Then** the panel closes, the three notes exist and the fourth doesn't, focus returns to the opener, and nothing more is announced
**And** the button is labelled **Cancel** throughout.

**Given** **Add another** is on
**When** a save is refused (422) or can't be written
**Then** the panel stays open with both values kept and the message shown as before, and the count doesn't change.

**Given** **Add another** is off, or the panel is in edit mode while the stored choice is on
**When** a save succeeds
**Then** the panel closes and focus returns to the opener, as before this story
**And** the existing card note e2e specs pass unchanged.

**Given** the dark theme or `forced-colors: active`
**When** the checkbox renders
**Then** it shows the dark unchecked box and the `accent` dark twin in the dark theme, and the system colors under forced colors, with no custom drawing.

## Epic 10: Reverse the catalog order

The user can reverse the Catalog's order: a toggle joined to the Sort select flips the current key's natural direction and says which order is in effect. The choice is remembered on this computer, resets when the key changes, and Home's slice follows it.

**Gate:** per-epic quality gates (TR7), and the existing catalog and home-slice e2e specs pass unchanged with the toggle not pressed.

### Story 10.1: Reverse the catalog order

As Oleg,
I want to flip the catalog's order and see which order is in effect,
So that I can find the longest book, my oldest additions, or authors from Z without scrolling to the end.

**Requirements:** FR-20, AR28, UX-DR63, UX-DR64

**Acceptance Criteria:**

**Given** a browser that stored only `bookvie.catalogSort = "dateAdded"` before this story (no reversal key)
**When** the Catalog opens
**Then** the order is newest first, exactly as before, and the toggle reads "↑ Newest first"
**And** with nothing stored, the order is Author A–Z and the toggle reads "↑ A–Z" (AR28).

**Given** a non-empty Catalog
**When** it renders
**Then** the Sort direction toggle is joined to the Sort select's right edge as one compound field: the same height and border, the shared edge drawn once, `surface-inset` fill, an `ink-secondary` arrow then the order's text in `body-sm`/`ink`, its minimum width that of the current key's wider label (UX-DR63)
**And** on an empty Catalog neither the select nor the toggle shows.

**Given** each of the four keys in its natural direction
**When** I press the toggle (click, Enter or Space)
**Then** the bookcase, the list and the tiles reorder to exactly the reversed key order, and the toggle's text changes: "A–Z" to "Z–A" (Author, Title), "Newest first" to "Oldest first", "Fewest first" to "Most first", with the arrow from ↑ to ↓
**And** pressing it again restores the natural order and text
**And** the controls to its right don't move when it's pressed.

**Given** two Books with the same first author, and two with the same title
**When** the order is reversed
**Then** the tied Books keep title A–Z, then the Book added earlier first, exactly as in the natural direction: only the key's own order flips (AR28).

**Given** Author reversed (Z–A)
**When** I choose Pages in the Sort select
**Then** the order is fewest first, the toggle reads "↑ Fewest first", and the stored reversal is not reversed, so a reload still shows fewest first.

**Given** the order reversed
**When** I reload the page, or open Home
**Then** the Catalog is still reversed, and Home's bookcase slice packs its rows in the reversed order before choosing them
**And** `bookvie.catalogSortReversed` holds the reversal, `bookvie.catalogSort` keeps its old format, and neither is in an export; a restore neither brings nor replaces them.

**Given** storage that throws, a junk `bookvie.catalogSortReversed`, or a stored key that isn't one of the four
**When** the Catalog opens
**Then** the order is the key's natural direction (Author A–Z for a bad key) and the Catalog still sorts
**And** a write that fails still reverses the order for this visit, with no message.

**Given** a screen reader or keyboard user
**When** they reach the toggle
**Then** it is a plain `button` with no `aria-pressed`, its accessible name is its visible text with the arrow `aria-hidden`, and the select and the toggle sit in a `role="group"` labelled by the visible "Sort" label
**And** it is the next Tab stop after the Sort select, a press keeps focus on it, and the `status` region stays silent
**And** the bookcase's arrow-key order follows the reversed order (UX-DR64).

**Given** the select or the toggle has focus
**When** it renders, in light, dark or `forced-colors: active`
**Then** the focused half is drawn above the other so its halo or focus ring isn't hidden by the shared edge, there is no hover change, and under forced colors the toggle is `ButtonFace` with `ButtonText` text, border and arrow, the shared edge still visible.

## Epic 11: Know which bookvie you're looking at

bookvie gets its own favicon, a sage shelf of three spines. A development server keeps to its own library and port, refuses the real library, and is marked in every tab: an amber favicon, a `DEV · ` title and a DEV pill in the header. The Backup page says which version is running and which data folder it uses, and a tab left open across an update says so quietly and offers Reload.

**Gate:** per-epic quality gates (TR7); the plan's P0 risks green (real library refused, including through a symlink or `..`, with `HOME` set to a temporary folder; dev defaults; `app-info` per mode; favicon by mode, also through Vite; the dev frame; the stale-tab notice); the version equality test in `npm run check`; the existing e2e specs pass unchanged on a production server; `~/bookvie-data` untouched by `npm run check`. Plan: `dev-prod-favicon-plan-2026-11-17.md`.

### Story 11.1: A favicon for bookvie

As Oleg,
I want bookvie's tab to carry its own icon,
So that I can find it among my other tabs at a glance.

**Requirements:** NFR9, AR33 (production file and route), UX-DR65 (production fills)

**Acceptance Criteria:**

**Given** the built app
**When** I look at `frontend/public/favicon.svg`
**Then** it is the F3 drawing on a `0 0 32 32` viewBox with exactly the DESIGN.md path, one flat fill and no outline or labels, and a comment names it as bookvie's own drawing under the repo's MIT license
**And** its fill is `#557059` (`accent`), and `#93B597` (`accent-dark`) under `@media (prefers-color-scheme: dark)` inside the SVG
**And** a test reads both fills and fails unless they equal DESIGN.md's `accent` and `accent-dark`, in the spirit of `app-shell.spec.ts`.

**Given** `frontend/index.html`
**When** any page loads
**Then** its head has exactly one icon link, `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`, and no PNG or `.ico` fallback (Chrome only, AGENTS.md).

**Given** a running production server
**When** the browser requests `/favicon.svg`
**Then** a dedicated route, registered before the SPA catch-all, answers 200 with the built `favicon.svg`, `Content-Type: image/svg+xml` and `Cache-Control: no-cache`
**And** a request for `/favicon.ico` or any other unknown top-level file behaves as before this story.

**Given** `npm run build`, then the wheel installed in isolation
**When** the smoke test runs (`scripts/smoke.mjs`)
**Then** `favicon.svg` is in `backend/bookvie/http/static/` and in the wheel, and the installed `bookvie` serves `/favicon.svg` as `image/svg+xml`.

**Given** Chrome's Mode set opposite to the OS
**When** Oleg looks at the tab once by hand
**Then** the fill matches the tab strip's scheme, as DESIGN.md → Favicon describes; the result is noted in the story.

**Given** the existing e2e suite
**When** it runs
**Then** every spec passes unchanged; nothing in the page looks different.

### Story 11.2: Keep development apart from the real library

As Oleg, and the agents that start bookvie for me,
I want a development server to keep to its own library and port and to look different in every tab,
So that a forgotten `--data-dir` or a habit can't touch my real library, and I always know which tab is which.

**Requirements:** FR-26, NFR5, AR29, AR30, AR31, AR32, AR33, UX-DR65 (dev fills), UX-DR66, UX-DR67, UX-DR68, UX-DR72

**Acceptance Criteria:**

**Given** `HOME` set to a temporary folder
**When** `bookvie --dev` starts with no `--data-dir` and no `--port`
**Then** it uses `~/bookvie-data-dev` and port `8766`
**And** `--dev --data-dir <scratch>` and `--dev --port <n>` use exactly what was given
**And** plain `bookvie` still uses `~/bookvie-data` and `8765`, and `--help` shows both defaults (AR29).

**Given** `HOME` set to a temporary folder
**When** `bookvie --dev` is started with `--data-dir` naming `~/bookvie-data` directly, through a symlink to it, or through a path with `..` that resolves to it
**Then** it prints "bookvie: --dev won't use your real library (~/bookvie-data). Leave out --data-dir to use ~/bookvie-data-dev, or pass a scratch folder." to stderr and exits 2
**And** no lock file is written, no store is opened, and nothing in that folder changes (AR30)
**And** no test reads or writes the real `~/bookvie-data`.

**Given** a server
**When** the client requests `GET /api/views/app-info`
**Then** the response is `{ version, mode, dataDir, commit }` from a Pydantic model in `views/app_info`, and `schema.d.ts` is regenerated so `check:api` passes
**And** `version` equals `bookvie.__version__`; `mode` is `"dev"` exactly when the server was started with `--dev`, else `"production"`
**And** `dataDir` is the resolved data folder with `~` for the home folder, and a full absolute path outside it
**And** `commit` is the short git hash read once at startup with `--dev`, `null` in production, and `null` (never an error or a failed start) when git isn't on the path or the package isn't in a checkout
**And** `/api/health` is unchanged (AR31).

**Given** a dev server and a production server
**When** each is asked for `/favicon.svg`
**Then** production serves the sage `favicon.svg` and the dev server serves `frontend/public/favicon-dev.svg`, both as `image/svg+xml` with `Cache-Control: no-cache`
**And** `favicon-dev.svg` is the same drawing with `#8C5E0E`, and `#EBC27A` under the dark scheme; a test checks both fills against DESIGN.md's `components.favicon.dev-fill` and `dev-fill-dark`
**And** the wheel ships `favicon-dev.svg` too (AR33).

**Given** `vite.config.ts`
**When** the Vite dev server runs
**Then** it proxies `/api`, `/media` and `/favicon.svg` to `http://127.0.0.1:8766`
**And** `dev-proxy.spec.ts` adds `/favicon.svg` to its inline `proxy` map and checks that a dev tab through Vite gets the backend's amber file, not Vite's own `public/` copy.

**Given** a page served by a `serverDev` server, whether through Vite or the built SPA
**When** `app-info` has loaded
**Then** the header's wordmark reads "bookvie DEV": the pill sits after the word with a space between them in the DOM, "DEV" in `section-label` on the dev amber fill, `rounded.sm`, `4px 7px` padding, `spacing.2` after the word (UX-DR67)
**And** the pill is not a link, button or Tab stop
**And** every route's title is "DEV · *Page* — bookvie", Book detail included ("DEV · Catalog — bookvie")
**And** the client reads dev only from `app-info.mode`; nothing uses `import.meta.env.DEV` for it (UX-DR68).

**Given** a production server
**When** any page renders
**Then** there is no DEV pill, titles are "*Page* — bookvie" as before, and no amber appears anywhere on the page.

**Given** a dev server whose `app-info` hasn't loaded yet, or never loads
**When** the shell renders
**Then** the header and title look like production and nothing says anything failed
**And** after a successful load, a refetch that fails keeps the pill and the `DEV · ` prefix (UX-DR72).

**Given** `forced-colors: active` on a dev server
**When** the pill renders
**Then** it is `Canvas` with `CanvasText` text and a 1px `CanvasText` border.

**Given** the dev amber values
**When** they are written
**Then** they live as literals in the favicon files and the pill's CSS Module, not in `tokens.css`, and `app-shell.spec.ts`'s token comparison passes unchanged (UX-DR66).

**Given** the README
**When** Oleg reads Development and Options
**Then** they say `bookvie --dev --no-browser` uses `~/bookvie-data-dev` on port 8766 and refuses the real library, `npm run dev` proxies to 8766, and the "stop any normal `bookvie` first" line is gone.

### Story 11.3: Show the version on the Backup page

As Oleg,
I want the Backup page to say which version is running and which folder it keeps my library in,
So that I can check I'm looking at the right copy before I export or restore.

**Requirements:** FR-27 (About this copy), UX-DR71, UX-DR72

**Acceptance Criteria:**

**Given** a production server with `app-info` loaded
**When** I open Backup
**Then** a third `surface` card follows Export and Restore, in the same frame: a `section` labelled by its `h2` "About this copy" (shown uppercase in `section-label`/`ink-tertiary`), then "bookvie 1.1.0" and "Data folder: ~/bookvie-data" on two lines in `body-sm`/`ink-secondary`, sans, with the version and folder taken from `app-info`
**And** no commit and no "Development server" appear.

**Given** a dev server with a commit
**When** I open Backup
**Then** line 1 reads "bookvie 1.1.0 (a1b2c3d) · Development server", with " · " as text (space, middle dot, space), and line 2 "Data folder: ~/bookvie-data-dev" (or the folder given)
**And** with `commit: null`, line 1 reads "bookvie 1.1.0 · Development server", with no brackets.

**Given** a data folder outside the home folder, such as an e2e temp folder
**When** the card renders
**Then** the folder shows as the full absolute path the server sends, wrapping anywhere inside the card (`overflow-wrap: anywhere`) and never cut short.

**Given** `app-info` not loaded yet, or failing
**When** I open Backup
**Then** the card is left out silently, nothing says it failed, and Export and Restore work as before
**And** a refetch that fails after a success keeps the card as it was.

**Given** the card
**When** a screen reader or keyboard user reaches it
**Then** it is plain read-only text, with no copy button and no Tab stop, and the page's headings run `h1` "Backup" then `h2` "About this copy"
**And** the axe check for Backup passes in light and dark.

**Given** the existing Backup e2e specs
**When** they run
**Then** they pass unchanged.

### Story 11.4: Tell me when a tab is older than the app

As Oleg,
I want an open tab to tell me when bookvie has been updated under it,
So that I reload when it suits me instead of remembering to hard-reload every tab after an install.

**Requirements:** FR-27 (update notice), AR32, AR34, UX-DR69, UX-DR70, UX-DR72

**Acceptance Criteria:**

**Given** the build
**When** the bundle is made
**Then** it bakes its own version from `frontend/package.json` through a Vite `define`, declared so `tsc -b` knows its type
**And** a test in `npm run check` fails unless `bookvie.__version__`, `backend/pyproject.toml`, `package.json` and `frontend/package.json` hold the same version (AR34).

**Given** a tab whose baked version equals `app-info.version`
**When** any page renders, and after any refetch
**Then** no update notice shows and nothing is announced.

**Given** a tab whose baked version differs from `app-info.version`, newer or older
**When** `app-info` loads or refetches (also on window focus)
**Then** a full-width `surface` band appears directly under the top nav with a `line` hairline at the bottom: "bookvie was updated to *X*. Reload to use it." in `body-sm`/`ink`, where *X* is the server's version, then **Reload** as a compact 30px `button-secondary` `spacing.4` after the sentence
**And** it has no icon, no close button, no amber and no accent fill; it pushes the page down and never overlaps content (UX-DR69).

**Given** the notice is showing
**When** I go to another route, or keep using the tab
**Then** the notice stays on every route until the tab reloads, nothing is blocked, and saving a page or a card note still works
**And** it is not a dialog, not an `alert`, and not itself a live region.

**Given** the notice
**When** I press **Reload** (click, Enter or Space)
**Then** the page reloads at once, without asking.

**Given** the notice first appears in a tab
**When** it is set
**Then** the polite `status` region announces its sentence once, after the usual tick
**And** a refetch that finds the same server version announces nothing
**And** a later, different server version updates the sentence and announces the new one once
**And** a refetch that finds the bundle's own version again hides the notice (UX-DR70).

**Given** another message is pending in the `status` tick, or a later message or an opening panel or dialog empties the regions within it (for example a save whose own refetch finds the new version)
**When** the notice appears
**Then** its sentence is not announced, the band and **Reload** stay, and a refetch that finds the same version does not retry the announcement (UX-DR70).

**Given** a tab with no notice
**When** the `app-info` refetch fails (for example while bookvie restarts)
**Then** no notice appears and nothing complains; with the notice showing, a failed refetch leaves it showing (UX-DR72).

**Given** the notice is showing
**When** a keyboard user tabs from the top
**Then** **Reload** is reached after the theme toggle and before the page's content; "Skip to content" skips it; the notice sits inside the `header` landmark, after the top bar.

**Given** `forced-colors: active`
**When** the notice renders
**Then** its bottom border is `CanvasText` and **Reload** takes the system button colors.

**Given** the README
**When** Oleg reads Updating
**Then** the "hard-reload open tabs" instruction is replaced by a line saying open tabs show a notice with Reload.

## Epic 12: Talk to bookvie from Claude Code

Claude Code connects to the running bookvie at `/mcp`, the real app and a development server each through their own entry. An agent finds a Book without guessing, reads the library, records reading and Card notes, adds and edits Books with a cover fetched from its web address, and writes a dated backup to disk, under the same rules as the UI and with no way to delete or restore anything. The two bookvie skills move onto the tools.

**Gate:** per-epic quality gates (TR7); the plan's P0 risks green (cross-origin refused on `/mcp`; mounted in production and `--dev`, the dev one on the dev data folder; same handler per write tool, errors included; no destructive tools; `find_book` candidates; the cover downloader's refusals, all against local fakes with no network; `export_backup` into a temporary `HOME`); every tool's registered description equals its story's AC text; existing pytest and e2e pass unchanged; `~/bookvie-data` and the real backup folders untouched by `npm run check`. Plan: `mcp-server-plan-2026-11-19.md`; spine AD-21.

**Tool descriptions (all stories).** Each tool's registered description is the exact text its story quotes under "Description:". A test in each story fails unless the registered text equals it. Changing a description is a change to `epics.md` first.

### Story 12.1: Mount the MCP server

As Oleg,
I want Claude Code to connect to the bookvie that's already running,
So that an agent can reach my library with nothing extra to start.

**Requirements:** FR-28, AR35, AR37, AR38, AR43

**Acceptance Criteria:**

**Given** `backend/pyproject.toml`
**When** this story lands
**Then** `mcp` and `httpx2` are runtime dependencies pinned to the versions current on the day (checked on PyPI and recorded in the spec), `httpx` stays dev-only, and `uv.lock` is updated.

**Given** a production server and a `--dev` server
**When** an MCP client connects to `http://127.0.0.1:<port>/mcp`
**Then** it initializes and lists tools on both, with no `/mcp/mcp` path and no redirect to `/mcp/`
**And** `create_app` builds a fresh MCP server each time (two apps in one pytest run both work), the session manager runs in the app's lifespan, the server is stateless with JSON responses, and a server restart needs no new session.

**Given** a request to `/mcp` with a foreign `Origin`, a foreign `Host`, or a `Sec-Fetch-Site` other than `same-origin` or `none`
**When** it arrives
**Then** the AD-16 guard refuses it with 403, as it does `/api`
**And** a request from the loopback address with no `Origin` (as Claude Code sends) is served
**And** the SDK's own Host/Origin check is off, so no refusal is a 421.

**Given** a GET to `/mcp/anything` or `/MCP`
**When** it reaches the server
**Then** the SPA catch-all doesn't answer it with `index.html` (`mcp` is a server prefix)
**And** an `/mcp` body over 1 MB is refused before it is read.

**Given** the tool-registration helper in `agent/`
**When** a tool is declared with an intent or argument model
**Then** its advertised input schema is generated from the model by alias, with no extra properties and `null` left out where the parser refuses it, and the SDK neither validates nor coerces the arguments
**And** the tool body runs in one worker-thread call
**And** a success returns its `OkResponse` (or view) by alias as structured content with the same JSON as text; an `IntentError` returns `isError` with one text content holding the AD-9 `error` object as JSON; any other exception returns `couldnt_save` with "Couldn't save. Your data wasn't changed."
**And** a test-only tool with an argument proves all four: a schema equal to its model's, a `"212"` sent for an integer refused by the model and not coerced, an `IntentError` as the AD-9 object without an "Error executing tool" prefix, and an unexpected exception as `couldnt_save`. The test-only tool isn't registered outside tests.

**Given** the tool list
**When** a client lists tools after this story
**Then** it holds exactly `get_app_info`
**And** `get_app_info` returns the `app-info` view (`version`, `mode`, `dataDir`, `commit`) by alias.
**Description:** "Which bookvie this is: its version, whether it is the real app (production) or a development server (dev), and the library folder it uses. Call it first to check you are talking to the bookvie you mean."

**Given** the pytest suite
**When** a later story writes an agent-tool test
**Then** a shared fixture gives it an MCP client connected to a real app (with its lifespan) on a temporary data folder, and this story's tests use it.

**Given** Claude Code with the `bookvie-dev` entry added while no server runs
**When** Oleg starts `bookvie --dev` after the session has started
**Then** the spec records what Claude Code does (connects on its own, needs `/mcp` reconnect, or needs a new session) and the start step the skills will use, verified by Oleg in a real session.

**Given** the README
**When** Oleg reads its new "Agent tools" section
**Then** it gives `claude mcp add --transport http --scope user bookvie http://127.0.0.1:8765/mcp` and the same for `bookvie-dev` on `8766`, says bookvie must be running for the tools to appear, and gives the reconnect step this story found.

### Story 12.2: Let an agent read my library

As Oleg,
I want an agent to find my books and read my reading,
So that I can ask it about my library and it never guesses which book I mean.

**Requirements:** FR-28, AR36, AR38, AR40

**Acceptance Criteria:**

**Given** a seeded library with "Designing Data-Intensive Applications" in two editions, and other Books
**When** the agent calls `find_book` with `query` "DDIA", "Designing", "Kleppmann", or an ISBN with or without hyphens
**Then** it returns every matching Book as `{id, title, subtitle, authors, edition, type, role}`, both editions included, each with its own edition and type
**And** a query that matches nothing returns an empty list, not an error, and an empty query is refused as `invalid_fields` on `query`.
**Description:** "Find Books in the library by a free-text query: part of a title or subtitle, an author, an ISBN, or a title's initials such as DDIA. Returns every likely match with its id, edition and type, or an empty list. Never pick a Book for the user: when more than one matches, ask which one, unless only one of them fits the request (update_page and pause work only on the Main book, whose role is main). Every other tool takes the Book's id from here."

**Given** a Book id
**When** the agent calls `get_book` with `bookId`
**Then** it returns the `book` view (the same model as `GET /api/views/book`, by alias)
**And** an unknown id is refused with `book_not_found`, as the route refuses it.
**Description:** "One Book in full: its fields, tags, its role (main for the Main book, upNext, waiting for a paused Book, or null), whether it is a Side read, its Readings, pages left, the user's measured pace, and its Card notes. Takes the Book's id from find_book."

**Given** the library
**When** the agent calls `list_catalog`
**Then** it returns the `catalog` view by alias.
**Description:** (amended 2026-12-20, Epic 19 retro item 131) "Every Book in the catalog with its title, authors, type, tags, role, current page, percent read and the sequence it is in with its place there (or null). Use it to answer questions across the library, such as which unread Books are about a topic."

**Given** Card notes on several Books
**When** the agent calls `get_card_notes` with no arguments, or with `bookId`
**Then** it returns the `card-notes` view for all Books, or for that Book, by alias
**And** an unknown `bookId` is refused with `book_not_found`.
**Description:** "The user's Card notes (quotes and notes with their pages), for every Book or for one Book's id."

**Given** the library
**When** the agent calls `get_home`
**Then** it returns the `home` view by alias.
**Description:** (amended 2026-12-20, Epic 19 retro item 131) "What the user is reading now: the Main book with its page and days left, Up next, the paused Books waiting, the Side reads, and when the library was last exported. books lists every Book with the sequence it is in and its place there (or null). currentSequenceId is the sequence Home shows: the Main book's, or the Up next Book's when there is no Main book (or null)."

**Given** finished Readings
**When** the agent calls `get_stats` with no range, or with `from` and `to` as `YYYY-MM-DD`
**Then** it returns the `stats` view by alias, as `GET /api/views/stats` does for the same range
**And** a half range, a value that isn't a date, or a `to` before `from` is refused with `invalid_fields` on `from` or `to` with the route's copy
**And** that parsing now lives in `views/`, and the route and the tool both use it.
**Description:** "Books and pages finished, overall or for a period given as from and to dates (YYYY-MM-DD, both or neither)."

**Given** `agent/`
**When** the import graph is checked
**Then** `agent/` imports nothing from `http/api`; the views' not-found refusal and the stats range parsing live in `views/`.

### Story 12.3: Let an agent record my reading

As Oleg,
I want to tell an agent "I'm on page 212 of DDIA" and have it saved,
So that I keep my reading up to date without opening the app.

**Requirements:** FR-28, AR36, AR37, AR38, TR8

**Acceptance Criteria:**

**Given** the ten write tools `start_reading`, `update_page`, `finish_reading`, `pause`, `set_up_next`, `edit_purpose`, `add_card_note`, `edit_card_note`, `mark_side_read`, `unmark_side_read`
**When** a client lists them
**Then** each one's input schema equals its intent model's by alias (`bookId`, `page`, `purpose`, `finishedOn`, `purposeFulfilled`, `rating`, `cardNoteId`, `text`), and the tool list holds exactly 12.1's and 12.2's tools plus these ten.

**Given** one parametrized contract test over the ten tools
**When** each case sends the same input through the tool and through `POST /api/intents/<verb>` on two identical seeded libraries
**Then** both give the same stored `library.json` and the same result: the same `ok`, `ids` and `reachedLastPage`, or the same `kind`, `code`, `message` and `fields`
**And** the cases include, per tool where it applies: success; a no-op success (`set_up_next` for the Book already Up next, `mark_side_read` for a Side read, `unmark_side_read` for a Book that isn't one); `book_not_found`; `invalid_fields` with its fields; a wrong JSON type, an unknown key and a missing key refused as the route refuses them; and the state refusals (`not_main_book`, `already_main`, `reading_already_finished`, `main_cannot_be_up_next`, `main_cannot_be_side_read`, `side_reads_full`, `card_note_not_found`)
**And** a filesystem fault at write gives `couldnt_save` and an unchanged `library.json` through the tool too (TR8).

**Given** the descriptions
**When** the tools are registered
**Then** each equals its text below.
- `start_reading` **Description:** "Make a Book the Main book and start or resume its Reading, with an optional one-sentence Purpose. This pauses the current Main book, and it may change Up next. Tell the user what will change and get a yes before you call it. When the Book is a Side read, also send page: the page the user is on."
- `update_page` **Description:** "Save the page the user has reached in the Main book: the page number they are on, from 0 to its page count, not the number of pages read. If the user says how many pages they read, add them to the current page from get_home. Use the Book's id from find_book; never guess a Book from its title. reachedLastPage means the user is at the last page: ask whether to finish the Book."
- `finish_reading` **Description:** "Finish a Book's current Reading, or record a past finish for a Book never read, on finishedOn (YYYY-MM-DD, not in the future). purposeFulfilled is yes, partly or notYet, and rating is 1 to 5; send null for either when the user doesn't say."
- `pause` **Description:** "Pause the Main book at its current page. It becomes Up next, in place of any Book that was Up next."
- `set_up_next` **Description:** "Choose the Book to read next: any Book except the Main book, including a finished one to re-read. It replaces the current Up next, which keeps its state."
- `edit_purpose` **Description:** "Change the Purpose of a Book's current Reading (active or paused): one sentence on what the user needs to be able to do with this Book. null clears it."
- `add_card_note` **Description:** "Add a Card note to a Book: text (a quote or a note, in the user's words; don't rewrite it) and the page or page range where the user found it, such as 212 or 212-214."
- `edit_card_note` **Description:** "Change a Card note's text and page. Takes the Book's id and the Card note's id from get_book or get_card_notes."
- `mark_side_read` **Description:** "Mark a Book as read on the side, next to the Main book. At most 3 Side reads; it doesn't start a Reading."
- `unmark_side_read` **Description:** "Stop reading a Book on the side. Its Readings and page don't change."

**Given** the tool list
**When** a client calls `delete_book`, `delete_card_note`, `restore` or `set_spine_color`
**Then** the call fails as an unknown tool and nothing changes, and a test asserts none of them is listed.

### Story 12.4: Let an agent add and edit a Book

As Oleg,
I want an agent to add a Book, or fix one, with the same checks as the New book panel,
So that cataloging from Claude Code can't create duplicates or half-filled Books.

**Requirements:** FR-28, FR-1, FR-3, AR36, AR37, AR38, AR39, TR8

**Acceptance Criteria:**

**Given** `add_book`
**When** a client lists it
**Then** its input schema equals the `add-book` intent model's by alias (every form key optional, as in the route, and `confirmDuplicate`), with no `coverUrl` yet.
**Description:** "Add a Book to the catalog. Every field is a string. Required: title, pages, authors (separated by semicolons), language, publisher, type (paperback, hardcover or ebook); edition defaults to 1. Optional: subtitle, isbn, year, tags (separated by commas), and finishedOn (YYYY-MM-DD, not after today) for a Book the user has already read. A likely duplicate is refused with duplicate_book and the matching Books: show them to the user, and send confirmDuplicate true only if the user says to add it anyway. Returns the new Book's id."

**Given** `edit_book`
**When** a client lists it
**Then** its input schema equals the `edit-book` intent model's by alias, except that every form key is required; only `removeCover` and `confirmDuplicate` are optional.
**Description:** "Replace a Book's fields. This is a whole edit: a field you leave empty is cleared. Call get_book first and send its editForm with bookId, changing only what the user asked for. A finishedOn you set or change can't be after today, before the start of the Reading it finishes, before an earlier Reading's finish, or after the current Reading's start, and it can't be emptied once the Book has been finished, even during a later Reading. removeCover true deletes the Book's cover: send it only when the user asks. A changed title, author or ISBN that makes it a likely duplicate is refused like add_book."

**Given** any Book
**When** `get_book` (or `GET /api/views/book`) answers
**Then** it carries `editForm`: the Edit book panel's 13 form fields as the panel prefills them, every one a string (authors joined by "; ", tags by ", ", Finished on from the latest finish date, and Spine color the user's own color or empty, never the curated or cover color), and `edit_book` with that `editForm` and the `bookId` alone commits the Book unchanged.

**Given** a contract test over both tools, as 12.3's
**When** the same input goes through the tool and through the intent route on identical seeded libraries
**Then** the stored result and the result or error are the same, for: success with the new `bookId`; `invalid_fields` with every failing field; `duplicate_book` with its `duplicates`, then success with `confirmDuplicate: true`; `pages_below_current_page`; `book_not_found` on edit; an unchanged edit that still commits; and a filesystem fault giving `couldnt_save` (TR8).

**Given** a Book with a subtitle, ISBN, tags and a chosen spine color
**When** `edit_book` is called with only `bookId` and `title`
**Then** it is refused as invalid arguments naming the missing keys, and the Book is unchanged.

### Story 12.5: Let an agent fetch a Book's cover from its address

As Oleg,
I want an agent to give bookvie a cover's web address and have bookvie fetch it,
So that a cover never has to pass through the conversation, and fetching it can't reach anything on my machine or network.

**Requirements:** FR-28, NFR1, AR21, AR41

**Acceptance Criteria:**

**Given** `add_book` and `edit_book`
**When** a client lists them
**Then** each also takes an optional `coverUrl` (a string), and the schema-equality tests include it.
**Description addition:** both tools' descriptions end with: "coverUrl is the https address of the front cover image; bookvie downloads it. If the download fails, nothing is saved: tell the user why."

**Given** `edit_book` with `removeCover: true` and a `coverUrl`
**When** it is called
**Then** it is refused as the route refuses `removeCover` with a cover file, before any download.

**Given** `edit_book` for a Book that doesn't exist, with a `coverUrl`
**When** it is called
**Then** it is refused with `book_not_found` and nothing is downloaded.

**Given** the downloader's resolver and connection seams, a local TLS fake server and a test resolver
**When** a `coverUrl` points at it
**Then** a JPEG served as `binary/octet-stream` is accepted and stored as the Book's cover through the existing cover path, as an uploaded JPEG would be
**And** these are refused with `invalid_fields` on `coverUrl` and nothing saved: an `http` URL; a host that resolves to a loopback, private, link-local, shared (`100.64.0.0/10`), unspecified or metadata address, including when any one of several records does, and including IPv4-mapped, 6to4, NAT64 and Teredo forms; a redirect from a public host to any of those; a redirect to `http`; a fourth redirect; a body that isn't JPEG, PNG or WebP whatever its `Content-Type`; a download past 30 seconds
**And** a body over 20 MB stops reading at the cap and is refused with `cover_too_large` on `coverUrl`
**And** an image the cover path can't decode is reported on `coverUrl`, not `cover`
**And** the connection goes to the address that was checked, with TLS verified against the hostname, `Accept-Encoding: identity`, and proxy variables ignored
**And** on a refused `add_book` no Book is added; on a refused `edit_book` the Book is unchanged.

**Given** the whole test suite
**When** it runs
**Then** no test opens a connection off the machine.

### Story 12.6: Let an agent back up my library to disk

As Oleg,
I want an agent to write a dated backup file,
So that a backup exists without me clicking Export, ready for a later upload.

**Requirements:** FR-28, FR-22, AR36, AR42, AR43

**Acceptance Criteria:**

**Given** a server on the default `~/bookvie-data`, a `--dev` server on the default `~/bookvie-data-dev`, and a server on any other `--data-dir` (with `HOME` a temporary folder)
**When** `export_backup` is called on 2026-11-19 (fake clock)
**Then** it writes `bookvie-backup-2026-11-19.zip` into `~/bookvie-backups/`, `~/bookvie-backups-dev/`, or `<data folder>-backups/` respectively, creating the folder
**And** returns `{path, size, createdAt}` with the absolute path.
**Description:** "Write a dated backup of the whole library (library.json and covers, the same file as the Backup page's Export) to the backups folder, and return its path, size and time. A second backup on the same day replaces that day's file. It counts as the library's last export."

(Superseded by Story 13.3's description once 13.3 lands.)

**Given** the backup file
**When** it is restored through the existing restore check
**Then** it is accepted and reproduces the library (AD-14 round trip).

**Given** a backup already written today
**When** `export_backup` runs again the same day
**Then** that day's file is replaced, no other file in the folder changes, and no temp file is left behind.

**Given** a successful backup
**When** the `backup` and `home` views are read
**Then** "Last export" is the backup's time; a failed backup leaves it unchanged.

**Given** a read failure while building the zip, or a write failure in the backup folder (filesystem seam)
**When** `export_backup` runs
**Then** it returns `couldnt_export` or `couldnt_save` respectively, the folder holds no partial file, and `lastExportAt` doesn't move.

**Given** pytest and Playwright
**When** `npm run check` runs
**Then** every pytest test has `HOME` set to a temporary folder and every Playwright server gets a temporary `HOME`, and no real `~/bookvie-backups*` folder is created or changed.

### Story 12.7: Summarize a book's notes through the agent tools

As Oleg,
I want `bookvie-notes-summary` to read my notes through the agent tools,
So that it uses the same interface as everything else and needs no HTTP calls.

**Requirements:** FR-28

**Acceptance Criteria:**

**Given** `.claude/skills/bookvie-notes-summary/`
**When** this story lands
**Then** it reads the Book through `find_book`, `get_book` and `get_card_notes` (or `get_home` for the Main book) and makes no `curl` or HTTP call to `/api/views/*` or `/api/intents/*`
**And** it keeps its start step: check `/api/health` and start `bookvie` when it isn't running, then the reconnect step Story 12.1 found
**And** the output (the one-page .docx) is unchanged in content and layout.

**Given** a title that matches two editions
**When** the skill runs
**Then** it asks which one, and never picks one itself.

**Given** a `--dev` server with a seeded Book that has a Purpose and Card notes
**When** Oleg runs the skill in a real Claude Code session
**Then** the summary is produced, and the spec records that run (manual verification).

**Note:** `get_book`'s `readings[]` carries each Reading's `purpose` (`null` when it has none), so a finished Book's Purpose comes from the tools (added in this story; Epic 12 retro item 83).

### Story 12.8: Add a book through the agent tools

As Oleg,
I want `bookvie-new-book` to add books through the agent tools,
So that it checks duplicates with the server's own rule and bookvie fetches the cover itself.

**Requirements:** FR-28, FR-3

**Acceptance Criteria:**

**Given** `.claude/skills/bookvie-new-book/`
**When** this story lands
**Then** it checks for the book with `find_book`, adds it with `add_book` and its `coverUrl`, and verifies it with `get_book`
**And** it no longer downloads the cover itself, and its multipart `add_book.py` post and its duplicate pre-check copy (`check_catalog.py`) are gone, closing that `deferred-work.md` entry
**And** it makes no `curl` or HTTP call to `/api/intents/*`
**And** the `added-by-skill` tag, the `not-finished` and `0-pages` rules, and the terminal report stay as they are.

**Given** `add_book` refuses with `duplicate_book`
**When** the skill gets that result
**Then** it shows the user the matching Books and adds with `confirmDuplicate: true` only on the user's say-so.

**Given** a cover download refused on `coverUrl`
**When** the skill gets that result
**Then** it tells the user why, and offers to add the Book without a cover.

**Given** a `--dev` server
**When** Oleg runs the skill in a real Claude Code session on a book from amazon.com and one from leanpub.com
**Then** both are added with their covers, and the spec records the runs (manual verification).

## Epic 13: Back up to Dropbox, and restore through an agent

An agent restores the library from a backup on this computer or in Dropbox, only after showing what the restore will lose and passing two confirmations it can't skip, and it saves a safety copy first. When Oleg runs the backup skill, the library goes to bookvie's own Dropbox folder: 3 copies, the oldest deleted only after a checked upload, an unchanged library skipped, a development library never uploaded. The Backup page says in words how the last Dropbox backup went. Setup and a fix for each failure ship in `docs/dropbox-backup.md`. (The 09:00 launchd job was dropped on 2026-11-23: the Mac's administration policy doesn't allow it; see `sprint-change-proposal-2026-11-23.md`.) Restore comes first (Story 13.1), because its second gate is the one part nobody has seen work.

**Gate:** per-epic quality gates (TR7), plus coverage ≥ 90% on `bookvie_dropbox/` and on `agent/`'s restore path; the plan's P0 risks green against fakes (verify then prune, prune scope, same-day rerun, dev refusal, token, skip reports, the Dropbox line's states, gates fail closed, the confirmation shows the truth, safety copy, allowed folders, same handler, `download_backup`, still banned); every new tool's registered description, in both servers, equals its story's AC text; the guide's commands match the CLI; no test touches the network, the real Keychain, `~/bookvie-data` or a real backups folder; Oleg's manual runs (13.1 gate 2, 13.4 first run, 13.8 restores) recorded in their specs, and a story whose manual AC isn't recorded stays in review (Epic 12 retro item 85). Plan: `dropbox-backup-plan-2026-11-21.md` (where it differs, spine AD-22 wins); spine AD-22.

**Before Story 13.1:** plan step 0, the spine reconciliation of any unresolved "spine drift" entry in `deferred-work.md` (AGENTS.md → Architecture spine).

**If gate 2 fails in Story 13.1:** when Claude Code's terminal CLI can't show bookvie's question, Stories 13.7 and 13.8 stop for Oleg's decision; 13.2–13.6 go on.

**Tool descriptions (all stories).** As in Epic 12: each new tool's registered description, in `bookvie` and in `bookvie-dropbox`, is the exact text its story quotes under "Description:", and a test under `backend/tests/` fails unless they are equal (the `bookvie-dropbox` test reads the tool list through its stdio server; nothing in `bookvie_dropbox` reads this file). Changing a description is a change to `epics.md` first.

### Story 13.1: Restore my library through an agent, with two confirmations

As Oleg,
I want an agent to restore a backup only after I've seen what I'd lose and said yes twice,
So that a bad afternoon can be undone from Claude Code, and no agent can wipe my library by itself.

**Requirements:** FR-30, FR-28, FR-23, NFR5, AR36, AR38, AR45, AR48, AR55, AR56, AR57, AR59, AR61, UX-DR80, TR8

**Acceptance Criteria:**

**Given** a server's backups folder (AD-21) holding daily backups, safety copies and files in `from-dropbox/`, and other files
**When** the agent calls `list_local_backups`
**Then** it returns the daily backups (names matching `^bookvie-backup-(\d{4}-\d{2}-\d{2})\.zip$` with a valid calendar date), the safety copies (`bookvie-pre-restore-<YYYY-MM-DDTHHMM>.zip`, with or without a `-2`, `-3`… suffix) and the `from-dropbox/` daily backups, newest first by backup time, each as `{path, kind, backupTime, size, contentHash}` with `kind` `daily`, `safety` or `from_dropbox`, `backupTime` ISO-8601 with an offset, and `contentHash` the Dropbox content hash (SHA-256 over the SHA-256 of each 4 MiB block, stdlib only)
**And** a file whose name matches neither pattern, a `.tmp*` file, a folder or a symlink is never listed
**And** with no backups folder, or an empty one, it returns an empty list.
**Description:** "The backups on this computer that a restore can use, newest first: the daily backups, the safety copies saved before a restore, and the backups downloaded from Dropbox. Each has its path, its kind (daily, safety or from_dropbox), the time the backup was made, its size and its Dropbox content hash. Show them to the user and let the user pick; never pick one yourself."

**Given** the export zip
**When** `build_export` writes it (fake clock)
**Then** its `library.json` entry is stamped with the same `clock.now()` that names the daily backup and gives `createdAt`, and `list_local_backups` reads `backupTime` from that entry (an older zip's entry time is read as local time).

**Given** a backup from yesterday and a current library with 3 Books and 18 Card notes added since, and other edits
**When** the agent calls `preview_restore` with its path
**Then** it returns the backup's time and counts (Books, Card notes, covers), the current library's counts, the titles of the Books whose ids are in the current library and not in the backup, and the number of Card notes (on any Book) whose ids are in the current library and not in the backup
**And** `library.json`, `covers/` and the backups folder are unchanged
**And** a damaged, unsafe or newer archive is refused with the restore intent's code (`restore_invalid`, `restore_unsafe`, `restore_newer_version`) and fields.
**Description:** "Check a backup from list_local_backups without changing anything, and say what restoring it would lose: the backup's time and counts, the current library's counts, the titles of the Books added since and the number of Card notes added since. Show this to the user before you ask about restoring. A file bookvie can't restore is refused with the same reason as the Backup page."

**Given** a `path` outside the backups folder and its `from-dropbox/`, one with `..`, a symlink pointing out of the folder, a folder, or a file whose name is neither a daily name nor a safety-copy name
**When** `preview_restore` or `restore_backup` is called with it
**Then** it is refused with 422 `restore_outside_backups` (no `fields`) before the file is opened, and nothing changes.

**Given** a client connected with MCP 2026-07-28 and form elicitation
**When** the agent calls `restore_backup` with a path and no input responses
**Then** bookvie computes the preview and returns an `InputRequiredResult` with one form elicitation, whose message is UX-DR80's confirmation text for that exact file and library (the counts and up to 5 titles from the preview, then "and N more"; the "nothing added" variant when nothing was added), plain text with no markdown
**And** its `requestState` is sealed by hand (HMAC-SHA256 with a per-process key, a process nonce, a single-use nonce, the resolved path, the archive's SHA-256, the current `library.json`'s SHA-256, and an expiry 5 minutes ahead); the SDK's `RequestStateBoundary` isn't installed
**And** nothing has changed yet.
**Description:** "Replace the whole library with a backup from list_local_backups. Call it only when the user has asked for this restore and said yes to its preview_restore summary; never on your own initiative, and never again after a refusal unless the user asks. bookvie then asks the user directly to confirm; anything but an explicit yes is restore_not_confirmed and nothing changes. Before replacing anything it saves a safety copy of the current library and returns its path."

**Given** the MCP test client answering bookvie's question
**When** it declines, cancels, sends a tampered `requestState`, reuses one already used, sends it after 5 minutes (fake clock) or after a server restart, sends it with a `path` that resolves elsewhere, or answers after the library or the archive changed
**Then** each is 409 `restore_not_confirmed` with `reason` `declined`, `cancelled`, `changed`, `changed`, `expired`, `expired`, `changed`, `changed` respectively, and `library.json`, `covers/`, `local-state.json` and the backups folder are byte-identical to before
**And** a client below MCP 2026-07-28, or one whose capabilities lack form elicitation, is `restore_not_confirmed` with `reason` `unsupported` before any preview is built (an empty `elicitation` object counts as form)
**And** only an explicit accept on a valid token goes on.

**Given** an accepted confirmation
**When** `restore_backup` applies
**Then** in one hold of the store lock it reads the file once into the staging spool and checks its SHA-256 against the sealed hash (`changed` otherwise), stages and validates it (a refusal writes nothing), writes the safety copy `bookvie-pre-restore-<YYYY-MM-DDTHHMM>.zip` (fake clock; `-2`, `-3`… when taken) into the backups folder with `write_export_zip` and the atomic file write, then runs `apply_staged` in the AD-12 order
**And** it returns `{restoredFrom, backupTime, safetyCopy}`, and restoring that safety copy the same way gives back the library as it was before
**And** the safety copy never replaces a `bookvie-backup-*.zip` (today's included), `lastExportAt` doesn't move, and `local-state.json` is byte-identical
**And** a test with a timeout proves `restore_backup` finishes (the store lock isn't reentrant: `write_export_zip`, `stage_and_validate` and `apply_staged` are lock-free cores that `build_export` and `restore()` now wrap).

**Given** a failure writing the safety copy (filesystem seam)
**When** `restore_backup` applies
**Then** it is 503 `safety_copy_failed` (kind `couldnt_save`), no partial safety copy is left, and the library isn't restored.

**Given** one contract test
**When** the same archive goes through `restore_backup` (accepted) and through `POST /api/intents/restore` on two identical seeded libraries
**Then** both give the same restored `library.json` and `covers/`, and every refusal the route gives has the same `kind`, `code`, `message` and `fields` through the tool
**And** `POST /api/intents/restore` and the Backup page's restore are unchanged (no safety copy, no new gate)
**And** a filesystem fault at write gives `couldnt_save` and an unchanged `library.json` through the tool too (TR8).

**Given** the tool list
**When** a client lists tools after this story
**Then** it holds exactly Epic 12's tools plus `list_local_backups`, `preview_restore` and `restore_backup` (`AGENT_TOOL_NAMES`)
**And** `delete_book`, `delete_card_note`, `set_spine_color` and `restore` are still unknown tools
**And** each new error code (`restore_outside_backups`, `restore_not_confirmed` with each `reason`, `safety_copy_failed`) has a test.

**Given** a `--dev` server with a seeded library and a backup in `~/bookvie-backups-dev/`
**When** Oleg, in a real Claude Code terminal session with the `ask` rule in place, asks for a restore and calls `restore_backup` once accepting, once declining bookvie's question, and once declining Claude Code's permission prompt
**Then** the accept restores and names the safety copy, both declines change nothing, and the spec records the runs, the message as shown, and what VS Code and `claude -p` do with the same call (manual verification). If bookvie's question can't be shown in the terminal CLI, the story stops for Oleg's decision (see the epic's gate).

**Given** `docs/dropbox-backup.md` (new) and the README
**When** Oleg reads them
**Then** the guide's Restoring section gives the `ask` rule for `~/.claude/settings.json` (`permissions.ask` for `mcp__bookvie__restore_backup` and `mcp__bookvie-dev__restore_backup`) and how to check it's active, what the two prompts look like, where the safety copy goes and how to restore it to undo a restore, and one troubleshooting entry each for `restore_not_confirmed` (declined, or a client that can't ask: use the Claude Code terminal, not VS Code or `claude -p`), a refused archive (each refusal code in plain words), a failed safety copy and a path outside the backups folder
**And** the README's Agent tools section gets a short "Daily backup to Dropbox, and restore" paragraph linking to the guide.

### Story 13.2: Upload a backup to my Dropbox

As Oleg,
I want a small Dropbox server of my own that uploads a backup and keeps the last 3,
So that a copy of my library lives off this computer, and a bad upload never costs me an older one. *(Reworded 2026-11-23, Epic 13 retro item 91: it said "never costs me one"; a mismatch after the finish replaces that day's copy.)*

**Requirements:** FR-29, NFR1, NFR5, AR44, AR45, AR46, AR47, AR60, AR61

**Acceptance Criteria:**

**Given** `backend/pyproject.toml`
**When** this story lands
**Then** `dropbox` and `keyring` are runtime dependencies pinned to the versions current on the day (checked on PyPI and recorded in the spec), the wheel's packages are `["bookvie", "bookvie_dropbox"]`, the console script `bookvie-dropbox` exists, `uv.lock` is updated, and the install smoke test checks that `bookvie-dropbox --help` runs from the installed tool.

**Given** `backend/tests/test_layers.py`
**When** the import graph is checked
**Then** nothing under `bookvie/` imports `bookvie_dropbox`, `dropbox` or `keyring`, and nothing under `bookvie_dropbox/` imports `bookvie`.

**Given** the copied contracts
**When** a test compares the two sides
**Then** `bookvie_dropbox`'s daily-name regex, its folders (`~/bookvie-backups`, `~/bookvie-backups-dev`, `from-dropbox`) and its content hash equal bookvie's (Story 13.1): both copies give the same hash on files across 4 MiB block boundaries, and Dropbox's published block digests give its published hash (the published image itself isn't hashed). *(Reworded 2026-11-23, Oleg's decision in the Epic 13 trace; it said "the content hash matches Dropbox's published test vector". Epic 13 retro item 89.)*

**Given** `bookvie-dropbox auth`
**When** it runs (against a fake OAuth server)
**Then** it runs OAuth with PKCE (the app key a constant, no secret) through a loopback redirect on the fixed registered port, opens the browser, and stores the refresh token only in the Keychain through `keyring` (service `bookvie-dropbox`, account `refresh-token`), replacing an old one
**And** no token is printed, logged, or written to any file.

**Given** the stdio server (`bookvie-dropbox serve`) with a fake Dropbox SDK client (`build_server(connect=…)`)
**When** a client lists tools
**Then** it holds exactly `upload_backup`.
**Description:** "Upload a daily backup from ~/bookvie-backups (the path export_backup returned) to bookvie's Dropbox folder, check that Dropbox's copy matches the file, and only then delete the oldest daily backups beyond 3. A failed upload deletes no older backup and returns its cause; a mismatch found after the upload has already replaced that day's copy. Returns the uploaded name, the number of copies, the names deleted and the content hash, plus pruneFailed when deleting older backups didn't finish; pass them to record_backup_upload."

**Given** a regular file with a daily name directly in the resolved `~/bookvie-backups/`, and 3 older daily backups in `/Apps/bookvie/.backups/`
**When** `upload_backup` is called with its path
**Then** it uploads through a chunked upload session finished directly to the final name with `WriteMode.overwrite` and `client_modified` set to the backup time in UTC (read from the zip's `library.json` entry), each request carrying Dropbox's per-request content hash
**And** it checks the returned `size` and `content_hash` against the bytes it sent, then deletes exactly the oldest daily backup by the date parsed from the name (not string order, not upload time), never the name it just wrote
**And** it returns `{name, copies, deleted, contentHash}` with `copies` 3.
*(Reworded 2026-11-23, Oleg's decision in the Epic 13 trace: it said the finish carried "the whole file's `content_hash`", which `CommitInfo` can't. Epic 13 retro item 89.)*

**Given** fewer than 3 daily backups in Dropbox, or files in `.backups` that don't match the daily name
**When** an upload succeeds
**Then** nothing is deleted while there are at most 3, and a non-matching file is never deleted or counted.

**Given** a fake Dropbox that refuses the hash, fails a chunk, times out, or returns a size or hash that doesn't match
**When** `upload_backup` runs
**Then** it deletes no backup and returns cause `upload_incomplete`, and a size or hash that doesn't match after the finish has already replaced that day's copy, which its message says *(reworded 2026-11-23, Epic 13 retro item 91: it said "it deletes nothing")*; an insufficient-space error is `dropbox_full`; a refused refresh or a Keychain read that fails or is denied is `dropbox_signin` with a message naming `bookvie-dropbox auth`; anything else is `other`.

**Given** today's backup already in Dropbox
**When** a second upload of today's file runs the same day
**Then** a second upload that fails before the finish leaves the first in place; the finish replaces that day's copy, so one whose copy doesn't match after the finish has already replaced the first, deletes nothing else, and says so *(reworded 2026-11-23, Epic 13 retro item 91: it said "that day's copy is replaced only once the new one verifies; a failed second upload leaves the first in place", which held only for faults before the finish)*.

**Given** a verified upload and more than 3 daily backups in Dropbox
**When** deleting the older ones fails
**Then** `upload_backup` still returns the upload, with `copies` the daily backups it listed and didn't delete plus the new one, `deleted` only what it deleted, and `pruneFailed` saying what didn't finish; the run is recorded as `uploaded`; a listing that fails there is still `other`, naming the verified upload, since the number of copies isn't known *(added 2026-11-23, Epic 13 retro item 91, Oleg's decision; a failed delete answered `other`)*.

**Given** a path in `~/bookvie-backups-dev/`, a `from-dropbox/` file, a safety copy, a path outside `~/bookvie-backups/`, `..`, a symlink out, or a missing file
**When** `upload_backup` is called with it
**Then** it is refused before any network call, and nothing in Dropbox changes.

**Given** a file over 150 MB (sparse, in a temporary `HOME`)
**When** it is uploaded to the fake
**Then** it goes through more than one chunk and verifies.

**Given** an expired access token
**When** a tool call needs Dropbox
**Then** the SDK refreshes it from the Keychain's refresh token, and the call succeeds.

**Given** the guide and the README
**When** Oleg follows them from scratch
**Then** `docs/dropbox-backup.md` gives the setup in order: registering the Dropbox app (App folder access, the name that makes the folder `/Apps/bookvie/`, the scopes it needs, the redirect URI), `bookvie-dropbox auth`, adding both MCP servers with `--scope user` (the exact `claude mcp add` line for `bookvie-dropbox` with the command's absolute path) and checking them with `claude mcp list`
**And** troubleshooting for an expired sign-in and for an MCP server shown as failed (bookvie not running or started after the session, a moved command path, `uv` not found)
**And** a pytest parses the guide's code blocks and checks every `bookvie` and `bookvie-dropbox` subcommand and flag shown against the CLI.

### Story 13.3: Record each upload in bookvie

As Oleg,
I want bookvie to know when the last upload happened and how it went,
So that the Backup page can tell me, and an unchanged library isn't uploaded again.

**Requirements:** FR-29, FR-28, FR-22, AR8, AR42, AR45, AR47, AR48, AR49, AR50, TR8

**Acceptance Criteria:**

**Given** `export_backup` with `forUpload: true`
**When** it writes the day's backup
**Then** `lastExportAt` doesn't move, and "Last export" on Backup and Home is unchanged
**And** without `forUpload`, or with `false`, it records `lastExportAt` as before
**And** both return `libraryHash` (the SHA-256 of the zip's `library.json` bytes) and `unchangedSinceUpload` (true exactly when it equals `autoBackup.lastUpload.libraryHash`).
**Description:** (replaces Story 12.6's, and the description test reads this one) "Write a dated backup of the whole library (library.json and covers, the same file as the Backup page's Export) to the backups folder, and return its path, size, time, libraryHash and unchangedSinceUpload. A second backup on the same day replaces that day's file. It counts as the library's last export, except when forUpload is true, which only a Dropbox backup run sends."

**Given** the tool list
**When** a client lists tools after this story
**Then** it holds Story 13.1's tools plus `record_backup_upload`.
**Description:** "Record how a Dropbox backup run ended, so the Backup page can show it: uploaded (with the path from export_backup, and copies and contentHash from upload_backup), skipped (when export_backup said unchangedSinceUpload), or failed (with its cause). Call it once at the end of every run, for a skip or a failure too."

**Given** `record_backup_upload({outcome: "uploaded", path, copies, contentHash})`
**When** `path` is a daily backup in this server's backups folder whose Dropbox content hash equals `contentHash`
**Then** bookvie stores `lastReport`, `lastOk` and `lastUpload` (`at` from the `Clock`, `backupAt` from the zip, `name`, `copies`, and the `libraryHash` bookvie computes from that zip) in `local-state.json` under `autoBackup`
**And** a hash that doesn't match, a path outside the backups folder or not a daily name, or a missing `copies` is `invalid_fields` on that argument, and nothing is stored.

**Given** `outcome: "skipped"` (no other argument), or `outcome: "failed"` with a `cause`
**When** it is recorded
**Then** a skip replaces `lastReport` and `lastOk`, a failure only `lastReport` (with its `cause`), and `lastUpload` stays as it was
**And** a `cause` outside `dropbox_signin`, `upload_incomplete`, `dropbox_full`, `backup_write`, `other`, a failure without one, or an unknown `outcome` is `invalid_fields`.

**Given** the cause enum
**When** a test compares the two sides
**Then** bookvie's equals `bookvie_dropbox`'s (Story 13.2).

**Given** `store/local_state`
**When** an upload, an export, then an upload are recorded
**Then** `lastExportAt` and `autoBackup` both survive each write: one writer under its own `threading.Lock` (not the AD-4 lock) read-modify-writes only the group it changes, `Store.record_export` calls it, and `local_state_bytes` is gone
**And** a malformed `local-state.json` is replaced with the written group alone and the loss is logged
**And** a write failure (filesystem seam) is `couldnt_save` for `record_backup_upload` and leaves the file as it was
**And** an export file and a restore (Story 13.1 and the route) never touch `autoBackup`.

**Given** a data folder that isn't one of the two defaults but whose sibling rule would give `~/bookvie-backups` or `~/bookvie-backups-dev` (for example `~/bookvie`)
**When** the server starts
**Then** it has no backups folder (`backups_dir` is `None`), `export_backup` is `couldnt_save` with no file written, and `list_local_backups` is empty; only `~/bookvie-data` writes into `~/bookvie-backups`.

### Story 13.4: Back up to Dropbox with one skill

As Oleg,
I want one skill that exports, uploads only when something changed, and records what happened,
So that a backup run is the same every time I start it.

**Requirements:** FR-29, AR49, AR51, AR61, UX-DR82

**Acceptance Criteria:**

**Given** `.claude/skills/bookvie-backup/SKILL.md` (new)
**When** it runs
**Then** it checks bookvie with `get_app_info`, then calls `export_backup({forUpload: true})`; unless `unchangedSinceUpload`, it calls `upload_backup` with the returned path; and it always ends with one `record_backup_upload`: `uploaded` with the upload's `copies` and `contentHash`, `skipped`, or `failed` with the cause (`backup_write` when `export_backup` failed, the upload's cause otherwise)
**And** it uses only `mcp__bookvie__` and `mcp__bookvie-dropbox__` tools: no Bash, no `curl`, no other tool, and its frontmatter lists exactly those tools.

**Given** a `--dev` server (`get_app_info` says `mode: "dev"`)
**When** the skill runs against it
**Then** it uploads nothing, records nothing, and says that a development library is never uploaded.

**Given** each outcome
**When** the run ends
**Then** the skill reports it in one line in UX-DR82's words ("Uploaded *name* · N copies in Dropbox, deleted *name*", "Nothing new since the last upload; skipped.", "Failed: *reason and fix*").

**Given** an interactive session with bookvie not running
**When** Oleg runs `/bookvie-backup`
**Then** the skill starts bookvie as the other skills do (step 1) and goes on.

**Given** the real library, the real Dropbox app and the guide's setup followed from scratch
**When** Oleg runs `/bookvie-backup` by hand twice, the second time with no change in between
**Then** the first uploads and the second skips, and the spec records both runs and the guide's corrections (manual verification).

**Given** the guide and the README
**When** this story lands
**Then** `docs/dropbox-backup.md` has the first manual run, "How it works" (a run started by hand with `/bookvie-backup` in an interactive session, with no schedule; export, verify then prune, keep 3, skip when unchanged, `--dev` never uploads), troubleshooting for a failed or mismatched upload (no older backup deleted, though a mismatch may have replaced that day's copy; rerun; what to check in Dropbox) *(reworded 2026-11-23, Epic 13 retro item 91: it said "nothing deleted")*, and a line that a Dropbox backup can always be restored by hand: download it from `~/Dropbox/Apps/bookvie/.backups/` and use the Backup page's Restore
**And** README → AI skills lists `bookvie-backup`.

*(2026-11-23: the morning job was dropped. Story 13.5 removed the skill's and the guide's mentions of it, and Epic 13 retro item 89 rewrote this story's "So that" line and its "How it works" clause, which said "09:00 launchd, headless `claude -p`".)*

### Story 13.5: Take out the morning job

As Oleg,
I want the 09:00 launchd job and everything built for it gone,
So that bookvie has no code, docs or UI for a job my Mac's policy won't run, and I back up by running /bookvie-backup.

**Requirements:** FR-29, AR21, AR51, AR61

**Acceptance Criteria:**

**Given** the `bookvie` CLI
**When** `bookvie autobackup install`, `uninstall` or `run` is run
**Then** it is not a command (argparse's usage error); `cli.py` has no launchd label, plist writer, `launchctl` seam, `claude` runner or tool-list constants.

**Given** `create_app` and `views/backup`
**When** the app is created and `views/backup` is read
**Then** `create_app` takes no `launchd_probe` keyword, nothing runs `launchctl`, and `views/backup` carries only `lastExportAt` (`AutoBackupView` is gone; `api:gen` regenerated)
**And** `local-state.json`'s `autoBackup` group, `record_backup_upload` and `export_backup`'s `unchangedSinceUpload` behave exactly as before (their tests pass unchanged).

**Given** the `bookvie-backup` skill
**When** it is read
**Then** its description and body say it runs by hand (`/bookvie-backup`) and never mention launchd, 09:00, `claude -p` or a headless run; the headless stop in step 1 is gone; the `upload_incomplete` line reads "Failed: the last upload didn't finish. Nothing in Dropbox was deleted; run /bookvie-backup again." *(since reworded by Epic 13 retro item 91, 2026-11-23: "Failed: the last upload didn't finish or didn't match. No older backup in Dropbox was deleted, but that day's copy there may be damaged; run /bookvie-backup again.")*
**And** its frontmatter tools, steps and other report lines are unchanged.
**And** in the same change, EXPERIENCE.md's Failed-reasons table drops its "Pending Story 13.5" note: its header becomes `After "failed *when* · "`, its `upload_incomplete` row takes the new wording, and `tests/helpers.py`'s `failing_reasons` reads the new header.

**Given** `docs/dropbox-backup.md` and the README
**When** this story lands
**Then** the guide has no "Install the daily job" step and no "Troubleshooting the daily job" section; "How it works" describes a run started by hand; "Uninstalling" has no job lines, and has one note for a Mac where the job was installed before (`launchctl bootout gui/$(id -u)/com.bookvie.autobackup`, then delete `~/Library/LaunchAgents/com.bookvie.autobackup.plist` and `~/Library/Logs/bookvie/`)
**And** README → AI skills no longer says the daily job runs the skill
**And** the docs pytest passes with no `autobackup` command in the guide.

**Given** the tests
**When** `npm run check` runs
**Then** `backend/tests/test_autobackup.py` is gone, no test refers to the `autobackup` command, `launchd` or `launchd_probe` (the stored `autoBackup` group is unchanged), and the check is green.

### Story 13.6: See on the Backup page how the last Dropbox backup went

As Oleg,
I want the Backup page to tell me in words when I last backed up to Dropbox and whether it worked,
So that I can tell at a glance how old my off-machine copy is, and what to fix when a run failed.

**Requirements:** FR-29, AR6, AR54, AR61, UX-DR73, UX-DR74, UX-DR75, UX-DR76, UX-DR77

**Acceptance Criteria:**

**Given** `views/backup`
**When** it is read
**Then** it carries `dropboxBackup: {state, reportAt, lastUploadAt, copies, cause}` (Pydantic, then `api:gen`), with `state` one of `dev`, `none`, `uploaded`, `skipped`, `failed`, computed on the server from `local-state.json`'s upload state; `dev` on a `--dev` server whatever is stored; `none` when there is no report or the state is missing or unreadable; `lastUploadAt` the upload's `backupAt`.

**Given** each state, seeded through `local-state.json` (fake clock)
**When** the Backup page renders
**Then** the Export card shows one line directly under "Last export", in UX-DR75's words: "Dropbox backup: never from a development server", "Dropbox backup: none yet · run /bookvie-backup in Claude Code", "Dropbox backup: last upload today at 09:02 · 3 copies in Dropbox", "Dropbox backup: checked today at 09:02, nothing new · last upload on 19 Nov · 3 copies in Dropbox", and "Dropbox backup: failed today at 09:02 · *reason* Last upload on 19 Nov." (the last sentence only when there has been an upload)
**And** each `cause` shows its UX-DR77 sentence
**And** "when" follows UX-DR76 ("today at 09:02", "yesterday at 09:02", "on 19 Nov", "19 Nov 2025" outside the current year) and recomputes on focus; copies read "1 copy", "2 copies", "3 copies".

**Given** the line
**When** it is inspected
**Then** it is `meta` text, `ink` for a failure and `ink-tertiary` otherwise, with no dot, icon, badge shape, tint or color, and a command in a reason in the body font (UX-DR73)
**And** it is plain text: not a control, link, Tab stop or live region, and a change found by the refetch on focus isn't announced (UX-DR74)
**And** it never appears on Home
**And** axe passes in both themes.

**Given** a manual **Export all data**
**When** it finishes
**Then** "Last export" moves and the line doesn't; a recorded upload moves the line and not "Last export"; a restore moves neither.

**Given** the guide
**When** this story lands
**Then** `docs/dropbox-backup.md` has one troubleshooting entry per failure cause quoting the line's exact words, and the docs pytest fails unless every cause has its entry.

### Story 13.7: Fetch a backup from my Dropbox

As Oleg,
I want an agent to list my Dropbox backups and download one,
So that I can restore from a copy that isn't on this computer anymore.

**Requirements:** FR-30, AR45, AR47, AR55

**Acceptance Criteria:**

**Given** the stdio server
**When** a client lists tools after this story
**Then** it holds exactly `upload_backup`, `list_backups` and `download_backup`, and still no tool that deletes, moves or reads outside `/Apps/bookvie/.backups/`.

**Given** daily backups and other files in `.backups` (fake Dropbox)
**When** the agent calls `list_backups`
**Then** it returns only the daily backups, newest first, each as `{name, backupTime, size, contentHash}`, with `backupTime` from the file's `client_modified` as ISO-8601 with an offset.
**Description:** "The daily backups in bookvie's Dropbox folder, newest first, each with its name, the time the backup was made, its size and its Dropbox content hash. A backup with the same content hash as one from list_local_backups is the same backup."

**Given** a daily name from `list_backups` and `target` `bookvie` or `bookvie-dev`
**When** the agent calls `download_backup`
**Then** it downloads into `~/bookvie-backups/from-dropbox/` or `~/bookvie-backups-dev/from-dropbox/` (creating it), through a temporary file, fsync and rename, only once the file's content hash matches Dropbox's, and returns the local path
**And** a same-day name never lands in the backups folder itself, and an existing `from-dropbox/` file of that name is replaced only by a verified download.
**Description:** "Download a daily backup from bookvie's Dropbox folder into this computer's backups, by its name from list_backups. target is bookvie for the real library or bookvie-dev for a development server: use the one you will restore into. The file appears only once it matches Dropbox's copy. Returns the local path; pass it to preview_restore."

**Given** a name that isn't a daily name (a safety-copy name, `..`, a path), or a `target` other than the two
**When** `download_backup` is called
**Then** it is refused before any network call, and no file is written.

**Given** a fake Dropbox that returns other bytes, or breaks the transfer
**When** `download_backup` runs
**Then** it is cause `download_incomplete`, no file and no temporary file are left; a sign-in failure is `dropbox_signin`; anything else is `other`.

**Given** a downloaded file
**When** Story 13.1's `list_local_backups` and `preview_restore` read it
**Then** it is listed as `from_dropbox` with the same `contentHash` as in `list_backups`, and previews like any daily backup.

### Story 13.8: Restore with one skill, from this computer or Dropbox

As Oleg,
I want one skill that shows me every backup, lets me pick, and walks me through the restore,
So that restoring is a conversation I can follow, and it never decides for me.

**Requirements:** FR-30, AR58, AR61, UX-DR78, UX-DR79, UX-DR80, UX-DR81

**Acceptance Criteria:**

**Given** `.claude/skills/bookvie-restore/SKILL.md` (new)
**When** it runs
**Then** it starts bookvie if needed (as the other skills do), calls `list_local_backups` and `list_backups`, and shows UX-DR78's pick list: newest first, one row per content hash (a backup both here and in Dropbox is one row, restored from this computer without a download), the 10 newest then "and N older. Say show all to see them.", and "The newest is 1. Which one?"
**And** it suggests the newest and waits; it never picks
**And** when Dropbox can't be reached it lists this computer's backups and "Couldn't reach Dropbox: *reason*."; with no backups anywhere it says "No backups found on this computer or in Dropbox. Nothing was changed."

**Given** a Dropbox pick
**When** the user picks it
**Then** the skill calls `download_backup` with the target of the bookvie it restores into, then `preview_restore` with the local path.

**Given** the preview
**When** the skill shows it
**Then** it uses UX-DR79's layout and words (the counts, up to 5 titles then "and N more", the "Everything else changed since…" line, the safety-copy line), asks in the chat in its own words, and calls `restore_backup` only after a yes.

**Given** each outcome of `restore_backup` or of the download
**When** the skill reports it
**Then** it uses UX-DR81's words, with paths written with `~`, adds the terminal-CLI advice only for `reason: unsupported`, and never retries a refused or unconfirmed restore by itself.

**Given** a request to work on development
**When** the skill runs
**Then** it uses the `bookvie-dev` tools and `download_backup` with target `bookvie-dev`, and never touches the real library.

**Given** a `--dev` server with real data downloaded into it
**When** Oleg runs the skill in a real Claude Code terminal session: one restore from a local backup, one from Dropbox, one declined in the chat, one declined at Claude Code's permission prompt, one declined at bookvie's question, and an undo from the safety copy
**Then** each behaves as above, and the spec records the runs (manual verification).

**Given** the guide and the README
**When** Oleg follows the Restoring section from scratch
**Then** `docs/dropbox-backup.md` describes the skill step by step, with Dropbox downloads and the manual fallback, and the Dropbox download troubleshooting (sign-in, a download that didn't match)
**And** README → AI skills lists `bookvie-restore`.

## Epic 14: See card notes as boxes

The Card notes page shows one box per Book, in its spine color with a pile of cards that grows with its notes. A remembered Boxes · List toggle keeps today's page as List. Opening a box opens that Book's notes under a strip in its spine color. A search on the shelf fades the boxes without a match and shows "3 of 12" on those with matches, and the search text goes into the box and comes back out, so Oleg can sit with one Book's ideas or hunt across all his cards without retyping. The page keeps its name, its `h1` "Card notes" and its route, and "Card note" stays the domain and agent-tool term. Five stories, each depending only on stories before it: 14.1 puts the spine color in the view, so the schema change and `api:gen`'s byte-for-byte check are green before anyone touches the shelf; 14.2 builds the two views and the boxes; 14.3 draws the open box strip; 14.4 adds the search on the shelf; 14.5 carries the search into a box and back out. The plan cut three stories; on 2026-11-24 Oleg split its 14.2 (the open box strip became 14.3) and its 14.3 (the shelf search became 14.4, the carried search 14.5) so that each fits one build session.

**Gate:** per-epic quality gates (TR7), plus the plan's P0 risks green: the existing Card notes e2e specs pass unchanged in List view, which one fixture sets in one place, with one exception: Story 14.5's AC-3 rewrote the Story 5.3 chip leaf in `card-notes.spec.ts`, because removing the chip now carries the search; the default and storage (nothing stored, junk, a read that throws, a reload, the key never in an export); `spineColor` on every group and on the scope, a Book without notes included; the shelf search (each box's "M of N" or fade, the sentences, the accessible names, a faded box's full focus ring, reduced motion); the carried search both ways (Back and the "In *X*" chip) and every other way in starting empty. UX-DR92's staging note is gone from EXPERIENCE.md and from the code by the Epic 14 retro. Plan: `card-note-boxes-plan-2026-11-23.md` (where it differs, the spine wins: AD-7 supersedes its "router state" for the text); spine AD-6, AD-7, AD-15.

**Before Story 14.1:** plan step 0, the spine reconciliation of any unresolved "spine drift" entry in `deferred-work.md` (AGENTS.md → Architecture spine). None was open on 2026-11-24.

**Mac checks:** none. Epic 14 is web UI in desktop Chrome and needs nothing from the Mac itself (no scheduler, system service, Keychain, fixed port, client feature or OS permission), so no story has a Mac check line (Epic 13 retro item 93).

**Out of scope:** boxes the user packs across Books (plan D1), renaming the page (D2), a pile button on the box itself, and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

### Story 14.1: Carry each Book's spine color in the card-notes view

As Oleg,
I want the Card notes page's data to say each Book's spine color,
So that its boxes and the open box can be drawn in that color without a second request.

**Requirements:** FR-19, AR62, AR63

**Acceptance Criteria:**

**Given** a seeded library with Books that have card notes, one with a user-chosen spine color, one whose color comes from its cover, one with the palette color, read and unread, and a Book without notes
**When** the client reads the unscoped `card-notes` view
**Then** every group carries `spineColor`, equal to that Book's stored resolved `spine_color` (AD-11) exactly as stored, the same value the `book` and `catalog` views give that Book
**And** the groups, their order (title key, then Book id), their notes and `scope: null` are otherwise unchanged
**And** the Book without notes still has no group.

**Given** a Book with card notes
**When** the client reads `card-notes?book=<id>`
**Then** `scope` carries `bookId`, `title` and `spineColor`, and the one group carries the same `spineColor`.

**Given** a Book without card notes
**When** the client reads `card-notes?book=<id>`
**Then** `scope.spineColor` is that Book's resolved color and `groups` is empty
**And** an unknown Book is still 404 `book_not_found`.

**Given** a Book's spine color changed (from the spine popover, or by editing the Book)
**When** the client reads the view again
**Then** the group and the scope carry the new color.

**Given** the changed view models
**When** `npm --prefix frontend run api:gen` runs
**Then** `frontend/src/api/generated/schema.d.ts` has `spineColor: string` on `CardNotesGroup` and `CardNotesScope`, and `check:api` passes with the regenerated file compared byte for byte
**And** no other file in the repository is reformatted.

**Given** the agent tool `get_card_notes`, for every Book and for one Book
**When** an agent calls it
**Then** its result is the view as is, with `spineColor` on each group and on the scope (AR36, AR38)
**And** its registered description is unchanged.

**Given** this story
**When** the Card notes page, Book detail and Home render
**Then** nothing visible changes, no stored data or backup format changes, and every existing Card notes test passes unchanged.

### Story 14.2: See my card notes as boxes

As Oleg,
I want the Card notes page to show each Book as a box of cards, with today's list one click away,
So that I can see at a glance which Books I've kept the most from and sit with one Book's ideas.

**Requirements:** FR-19, NFR3, AR63, AR64, UX-DR83, UX-DR84, UX-DR85, UX-DR86, UX-DR87, UX-DR88, UX-DR92

**Acceptance Criteria:**

**Given** the e2e suite after this story
**When** the existing Card notes specs run
**Then** one fixture in `frontend/e2e/fixtures.ts` stores `bookvie.cardNotesView = "list"` before each test (an option fixture a spec can turn off), and those specs pass with no edit to their files
**And** the specs this story adds turn it off, so they open with nothing stored.

**Given** nothing stored, an empty or junk `bookvie.cardNotesView`, or storage whose read throws
**When** the unscoped Card notes page opens with at least one card note
**Then** it opens in Boxes view and the Boxes button is pressed (AR64)
**And** a stored `"list"` opens List view.

**Given** at least one card note
**When** the unscoped page renders
**Then** the toolbar holds Search card notes, then the Card notes view toggle and the count line, `spacing.4` apart: a `role="group"` named "Card notes view" with two buttons, Boxes then List, with `aria-pressed`, in the Catalog view toggle's visual (`components.card-notes-view-toggle`, text only)
**And** pressing List (click, Enter or Space) shows the List view in place, keeps focus on the pressed button, keeps the search text, leaves `status` silent, and stores `"list"` at once; a reload opens List
**And** a write that throws still switches for this visit, with no message
**And** `bookvie.cardNotesView` never appears in an export, and a restore neither brings nor replaces it.

**Given** List view
**When** I use it
**Then** it is the unscoped page exactly as before this story: the groups, the search with its highlights and "N notes match.", Edit, "Go through as a pile" and Back to top.

**Given** a seeded library whose Books have 1, 2, 5, 6, 20 and 21 card notes, and Books without notes
**When** Boxes view renders
**Then** there is one Card note box per Book with notes, in the groups' order (title key, then Book id), and none for a Book without notes
**And** each box shows 1, 3, 3, 5, 5 and 7 cards respectively (the pile step, computed in `lib/cardNotes.ts`, AR63)
**And** each box's label shows the full title up to 2 lines, then an ellipsis, and "N card notes" ("1 card note")
**And** each box is a link to `/card-notes?book=<id>` (click or Enter opens the scoped page as it is before this story), one Tab stop per box in grid order, whose accessible name is "*Title*, N card notes" ("*Title*, 1 card note") with the full title even when the label cuts it.

**Given** Boxes view at 1024px, 1280px and 1440px wide
**When** it renders
**Then** the boxes form a left-aligned grid on the `page` background, `repeat(auto-fill, 216px)` with `spacing.6` column and `spacing.8` row gaps, giving 4, 5 and 5 columns, every box 216 × 196
**And** a box's front is the lower 116px with `6px 6px 12px 12px` corners and the box-front shadow, filled with the group's `spineColor` exactly whether the Book is read or unread (never a `spine-unread-*` color), with no edge line
**And** the label is a `spine-label-strip` plate with the title in `book-title-sm`/`spine-label` and the count in `meta` `#5F635C`, and the cards are 176 × 96 paper cards behind the front, card *i* of *k* topped at 70px − (*k* − 1 − *i*) × 8px and turned by the first *k* of −1.6°, 1.2°, −0.6°, 1.8°, −1.2°, 0.8°, −1.8°
**And** the label, cards and count look the same in dark theme, where only the page and the shadow's strength change (DESIGN.md → Card note box).

**Given** a box
**When** it has keyboard focus, in light or dark theme
**Then** it shows a `2px solid accent` ring at 4px offset around the whole box with `rounded.lg` corners, and there is no hover change apart from the pointer cursor
**And** under `forced-colors: active` the front is `CanvasText` (`forced-color-adjust: none`), the label `Canvas` with `CanvasText` text, each card `Canvas` with a 1px `CanvasText` border, and the focus ring takes the system color.

**Given** Boxes view with an empty search field and the view loaded
**When** it renders
**Then** the toolbar ends with the count line "139 card notes in 9 Books" ("1 card note in 1 Book", "12 card notes in 1 Book"), the totals summed over the loaded groups in `lib/cardNotes.ts`, in `meta`/`ink-tertiary`, plain text and not a live region
**And** the toggle and the count line don't show while the view loads or under "Couldn't load", and the count line doesn't show in List view.

**Given** no card notes at all
**When** the unscoped page opens
**Then** it shows "No card notes yet." as before, with no view toggle, no count line and no boxes.

**Given** Boxes view and text in Search card notes (UX-DR92's staging, until Story 14.4)
**When** the field holds non-blank text
**Then** the page shows exactly the List view's results and announcements ("N notes match."), and the count line is hidden
**And** once the field is blank the boxes show again
**And** EXPERIENCE.md → Card notes shelf → Temporary keeps its staging note.

**Given** the page in Boxes view and in List view
**When** it is scrolled more than one window height
**Then** Back to top shows and works as before this story, moving focus to Search card notes.

**Given** the new component tokens in DESIGN.md (`card-note-box`, `card-notes-view-toggle`, `card-notes-count-line`)
**When** the box, the toggle and the count line are styled
**Then** every value comes from DESIGN.md's components block, and any literal added to `frontend/src/styles/tokens.css`'s components block matches DESIGN.md character for character, so `e2e/app-shell.spec.ts` still passes.

### Story 14.3: See the open box in its Book's color

As Oleg,
I want a Book's card notes page to carry that Book's spine color across the top,
So that an open box still looks like the box I opened.

**Requirements:** FR-19, AR62, AR63, UX-DR89

**Acceptance Criteria:**

**Given** Boxes view
**When** I open a box (click or Enter)
**Then** the open box shows: the scoped page as before Epic 14 (the "In *X*" chip, Search card notes, Add card note, the notes, "Go through as a pile", Back to top) with no view toggle
**And** the open box strip, an 8px band the full width of the window directly under the app shell, above the page's top padding, in `scope.spineColor` exactly, with no edge, label or shadow, `aria-hidden`, the same in both themes, `CanvasText` under forced colors
**And** the strip shows also on the open box of a Book with no notes (reached from the Main book card's "See card notes"; Book detail links the Card notes page only when the Book has notes), only once the view has loaded, never before it and never under "Couldn't load"
**And** reaching the scoped page by "See card notes" or "See all card notes" gives the same open box
**And** Add card note, Edit, the pile and focus return work there as before Epic 14.

**Given** the open box
**When** it renders, scrolled more than one window height
**Then** Back to top shows and works as before Epic 14, moving focus to Search card notes.

**Given** the `open-box-strip` component token in DESIGN.md
**When** the strip is styled
**Then** its height comes from DESIGN.md's components block, and any literal added to `frontend/src/styles/tokens.css` matches DESIGN.md character for character, so `e2e/app-shell.spec.ts` still passes.

### Story 14.4: Search the boxes

As Oleg,
I want a search on the shelf to show which Books hold matches, and how many,
So that I can hunt across all my cards and see at a glance which boxes to open.

**Requirements:** FR-19, NFR3, AR63, UX-DR83, UX-DR90, UX-DR92, UX-DR93

**Acceptance Criteria:**

**Given** a seeded library where "habit" appears in 3 of *Atomic Habits*'s 12 notes, all of a Book's notes, one of a Book's 12, the only note of a one-note Book, and in no note of *Refactoring*
**When** I type "habit" in Search card notes in Boxes view
**Then** each box with matches lifts by 6px (no shadow, no scale) and shows the pill "3 of 12" ("12 of 12" when every note matches) where its count was: `meta` at 600, `spine-label` on `#E3EBE2`, 22px tall, `rounded.full`, with a 6px `#557059` dot `spacing.2` before the text
**And** each box without a match fades to 0.38 through one inner wrapper holding its cards and front, stays in place, stays a link and a Tab stop, and its focus ring stays at full strength
**And** nothing is hidden and the grid doesn't reflow
**And** what matches is decided by the same `lib/cardNotes.ts` matcher as the List (contains, ignoring case), and a spaces-only query counts as empty (AR63).

**Given** that search
**When** the boxes update
**Then** the count line reads "17 card notes in 4 Books contain “habit”." ("1 card note in 1 Book contains “habit”."), quoting the trimmed text, updated as I type
**And** `status` announces the same sentence once typing pauses (about 500 ms)
**And** the accessible names read "*Atomic Habits*, 3 of 12 card notes match", "*Title*, 1 of 12 card notes matches", "*Title*, 1 of 1 card note matches", "*Title*, 12 of 12 card notes match" and "*Refactoring*, 4 card notes, no match".

**Given** a query no note contains, such as "zettel"
**When** I type it in Boxes view
**Then** every box fades, the count line reads "No card notes contain “zettel”.", and `status` announces it the same way.

**Given** a search on the shelf
**When** I press Esc in the field, or empty it
**Then** every box comes back to full strength and its count, and the count line shows the totals again
**And** UX-DR92's staging is gone: Boxes view with text never shows the List's flat results, and EXPERIENCE.md → Card notes shelf → Temporary no longer holds the staging note.

**Given** the search changing as I type
**When** boxes lift or fade
**Then** they change over 150ms ease-out
**And** under `prefers-reduced-motion: reduce` they change at once
**And** when I switch from List to Boxes with text in the field, the boxes render in their search state at once, with no animation.

**Given** text in the field
**When** I switch Boxes ⇄ List
**Then** the field keeps the text, the other view applies it in its own way (List: grouped results with highlights; Boxes: lift, fade and pills), focus stays on the pressed button, and `status` stays silent.

**Given** the shelf during a search, in light, dark and `forced-colors: active`
**When** a faded box has keyboard focus
**Then** its focus ring is at full strength (`accent` vs `page` 4.96 light, 7.68 dark; the system color under forced colors), the pill under forced colors is `Canvas` with `CanvasText` text, a 1px `CanvasText` border and a `CanvasText` dot, and the fade and lift still apply (UX-DR93's documented deviation).

### Story 14.5: Keep the search when I open a box and come back

As Oleg,
I want the search I typed on the shelf to come with me into a box and back out,
So that I can move from box to box without retyping a word.

**Requirements:** FR-19, AR63, AR65, UX-DR90, UX-DR91

**Acceptance Criteria:**

**Given** "habit" typed on the shelf
**When** I open a matching box
**Then** the open box's field holds "habit", only its matching notes show with the matches in `<mark>`, focus goes to the `h1`, the page is at the top, and once focus has settled `status` announces "3 notes match." once ("1 note matches.")
**And** opening a faded box shows "No card notes contain “habit”.", keeps "Go through as a pile", and announces "0 notes match." once
**And** the URL is `/card-notes?book=<id>` with no search text in it.

**Given** I opened a box from the shelf with "habit", then changed the field to "habits"
**When** I press browser Back
**Then** the shelf returns in the remembered view with "habits" in the field and the boxes faded and lifted for "habits", focus on the `h1`, the page at the top, and `status` announces the shelf sentence once (in List view, "N notes match.")
**And** had I cleared the field on the open box, the shelf returns with an empty field and every box at full strength.

**Given** an open box with text in its field, however it was entered (a box, "See card notes", "See all card notes")
**When** I remove its "In *X*" chip
**Then** `/card-notes` is pushed and the shelf shows that text, faded and lifted for it, announced as after Back
**And** Back from there returns to the open box with an empty field.

**Given** text in the field
**When** I reach the Card notes page any other way: the nav link (from the shelf too), a box opened with an empty field, "See card notes", "See all card notes", Back to the shelf from another page, a reload of the same history entry, Forward, or a typed URL
**Then** the field is empty and nothing is announced for a search
**And** the text was never in the URL, in `localStorage` or in `history.state` (AR65).

**Given** the carried-search decision (AR65)
**When** its unit test runs it under `<StrictMode>`
**Then** the text is kept only on a PUSH carrying the page's marker and on a POP landing on the `openedFrom` of the entry just left, and every other `location.key` change starts empty
**And** the decision runs during render, never in an effect and never by writing a ref in render
**And** the page's body is keyed by `location.key`, so each history entry gets a fresh view query (no placeholder data) and fresh pile, panels, pending count and focus maps
**And** while the view has no groups, the text is dropped.

**Given** a carried search arriving on the shelf (by Back or the chip)
**When** the boxes render
**Then** they are in their search state at once, with no lift or fade animation (UX-DR90).

## Epic 15: See one publisher's shelf

A Publisher ▾ filter chip after Tag shows only the Books from the publishers Oleg picks, so he can see one publisher's shelf, such as everything from Manning, in the bookcase, the list or the tiles. The chip's list puts the biggest publishers first, each with its Book count in the whole library, and keeps that order while other filters change. Issue #4 asked for grouping by author, publisher or year; the plan narrowed it to this filter and closed author and year grouping (plan D1, D2). Story 15.1 adds the publisher to the catalog view first, with no visible change; Story 15.2 builds the chip on it.

**Gate:** per-epic quality gates (TR7), plus the plan's P0 risks green: Publisher filters the bookcase, the list and the tiles, ORs within the chip and ANDs with the other chips and Search titles; the list is ordered by library count with ties A–Z, and neither the counts nor the order move when other filters or the search change. The existing catalog-filter e2e specs pass unchanged with Publisher untouched, with one exception: Publisher ▾ is the row's new last chip, so the two leaves that Tab along the row include it. They are `catalog-filter.spec.ts` AC-4's Clear filters stop, now reached from Publisher ▾, and `bookcase-details.spec.ts`'s toolbar Tab sequence (Story 1.10). Every other assertion is unchanged; the Story 7.2 helpers moved from `catalog-filter.spec.ts` to `e2e/catalog-filter.ts`. Plan: `catalog-publisher-filter-plan-2026-11-25.md`.

**Before Story 15.1:** plan step 0, the spine reconciliation of any unresolved "spine drift" entry in `deferred-work.md` (AGENTS.md → Architecture spine). None was open on 2026-11-25.

**Mac checks:** none. Epic 15 is web UI in desktop Chrome and one field on an existing view; it needs nothing from the Mac itself (no scheduler, system service, Keychain, fixed port, client feature or OS permission), so no story has a Mac check line (Epic 13 retro item 93).

**Out of scope:** grouping the catalog under headings, by author, publisher or year (plan D1, D2); the publisher on Book detail as a link to the filtered Catalog, which needs filters in the URL; a Publisher filter on the MCP `list_catalog` tool; a search field inside the chip popups; and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

### Story 15.1: Carry the publisher in the catalog view

As Oleg,
I want the catalog to know each Book's publisher,
So that the Catalog can filter by it in Story 15.2.

**Requirements:** FR-20, AR66

**Acceptance Criteria:**

**Given** Books stored with publishers such as "Manning" and "O'Reilly Media"
**When** the client fetches the catalog view
**Then** every `ShelfBook` carries `publisher`, a string equal to the Book's stored, trimmed publisher (AR66)
**And** a Book edited to another publisher shows the new value on the next fetch.

**Given** the field added in Python
**When** `npm --prefix frontend run api:gen` runs
**Then** `schema.d.ts` gives `ShelfBook` a required `publisher: string`, and `check:api` compares it byte for byte and passes
**And** every `ShelfBook` fixture in the frontend unit tests and the e2e helpers carries `publisher`, built through the shared helpers rather than new copies.

**Given** the MCP `list_catalog` tool, which returns the same catalog view
**When** an agent calls it
**Then** each Book in the result carries `publisher` too, and the tool's description and arguments don't change.

**Given** the Catalog, Home and Card notes pages
**When** they render after this story
**Then** nothing visible changes, and the existing catalog, home-slice and catalog-filter e2e specs pass unchanged.

### Story 15.2: Filter the catalog by publisher

As Oleg,
I want to pick a publisher and see only its Books,
So that I can look at one publisher's shelf, such as everything from Manning.

**Requirements:** FR-20, AR66, UX-DR94

**Acceptance Criteria:**

**Given** a non-empty Catalog
**When** it renders
**Then** the filter row shows Status, Type, Language ▾, Tag ▾, then Publisher ▾, and Publisher ▾ opens the same checkbox list as Language and Tag: rows in `body-sm`/`ink`, at most 320px tall, scrolling beyond that (UX-DR94).

**Given** publishers with 84, 49, 49 and 1 Books
**When** I open Publisher ▾
**Then** the rows are ordered by Book count, most first, the two with 49 in alphabetical order with the Catalog's collator
**And** each row shows its count after the name, one space apart, in `body-sm`/`ink-tertiary` ("Manning 49"), and Language and Tag rows still show no count.

**Given** Unread and a Tag checked, or text in Search titles
**When** I open Publisher ▾
**Then** every count is still the publisher's Books in the whole library, and the order is the same as with no filters (AR66).

**Given** Manning checked
**When** the Catalog renders in the bookcase, the list and the tiles
**Then** only Manning's Books show, the others are hidden (not dimmed) and the shelf closes up, the chip reads "Publisher: 1", and the `status` region announces "N books match."
**And** with Manning and O'Reilly Media checked, the Books of both show (OR)
**And** with Manning checked plus Unread and a Search title, only the Books that match all three show (AND).

**Given** Books stored with "Manning" and "manning"
**When** I open Publisher ▾
**Then** they are one row labelled with the first spelling in library order, its count covers both, and checking it shows both.

**Given** Manning checked and the last Manning Book edited to another publisher
**When** the catalog view is fetched again
**Then** the stale check is dropped (`liveFilters`), Manning is no longer in the list, and the Catalog isn't left empty by it.

**Given** a publisher filter on
**When** I press "Clear filters", reload the page, or add a Book
**Then** Publisher is off again, as every chip is: it is never stored, never in an export, and never applied to Home's slice or the "X of Y finished" meter.

**Given** a screen reader or keyboard user
**When** they open Publisher ▾ and move through the rows
**Then** each row is a checkbox whose accessible name is its visible text plus the noun: "Manning 49 books", "Apress 1 book" (UX-DR94)
**And** the chip opens, closes on Esc and returns focus exactly as Language ▾ and Tag ▾ do.

## Epic 16: Remember the Books that mattered

Oleg stars a Book to remember that it had an impact on him: a verdict about the Book, not a tag and not a way to find it again, so any Book can have it, read or not (plan D1, D3). He sets it on the Book page next to the title, on a cover in Tiles, in a List row and in the Bookcase's Spine popover; a starred Book's spine carries a small star. One click on the ★ Favourites chip, first in the filter row, shows only the starred Books. Edits never touch the star, a backup carries it, and agents can read it but not set it. Story 16.1 adds the star end to end; Story 16.2 builds the chip on its `ShelfBook.favourite` (plan D12).

**Gate:** per-epic quality gates (TR7), plus the plan's P0 risks green: editing a starred Book on the web and with `edit_book` leaves it starred; a backup from before Epic 16 restores with every Book `favourite: false`, and a star survives an export and restore round trip; starring and unstarring work from Book detail, a tile, a List row and the Spine popover, show in the other views after the refetch, and setting the current value is a no-op success; the Favourites chip shows exactly the starred Books in the bookcase, the list and the tiles and ANDs with Unread, a Tag and a Search title. Existing tests pass unchanged except these leaves, which pin what the epic changes (grepped and opened on 2026-11-25, Epic 15 retro item 104):
- **Story 16.1, test data and schema version:** `backend/tests/builder.py`'s default Book gains `"favourite": False` (every backend test and e2e seed builds through it), and `tests/helpers.py`'s `EMPTY_LIBRARY` and `STORED_BOOK_KEYS` follow. The version 3 pins move to 4: `test_model.py:12`, `:52`; `test_store.py:33`, `:37` (golden bytes also gain `favourite`), `:216`; `test_store_commits.py:41`; `test_cli.py:669` (`:675`, `:779`); `test_migrations.py:245`, `:265`, `:340`, `:364`, `:377`. The tests that use 4 as "a newer version" use 5: `test_store.py:335`, `:394`, `test_cli.py:687`.
- **Story 16.1, field and route sets:** `test_model.py:22` (Book field order), `test_add_book.py:63` (the stored Book), `test_views.py:58` (`ShelfBook` dicts), `test_book_view.py:19` (`BookDetailView`), `test_catalog_publisher.py:142` (`ShelfBook`'s schema properties) and `:182`, `test_card_notes_spine_color.py:261` (`STORED_BOOK_KEYS`), `test_intent_routes.py:150` (the intent route set gains `set-favourite`), and the `BookDetailView` literal in `frontend/src/api/views.test.ts:124` (tsc).
- **Story 16.1, e2e:** `spine-popover.spec.ts:152` (Shift+Tab from "Open book →" now reaches the star; Shift+Tab again closes), `:208` (the button count adds the star), `:416` (the star is the first button in DOM order, before From cover); `catalog-tiles.spec.ts:469` (Tab from a tile lands on its star before the next tile); `book-states.spec.ts:276` (the legend has a sixth item, "favourite").
- **Story 16.1, outside the e2e suite (added by Epic 16 retro item 110):** the Hypothesis `_books` strategy behind `test_store.py`'s `test_serialize_round_trips` (`:203`) gains `favourite=st.booleans()`; `test_store_commits.py`'s `test_change_to_schema_version_commits_nothing` (`:201`) uses 5, not 4, as its newer version; and `frontend/scripts/copy.test.mjs`'s "nothing is red" check gains a `FAVOURITE_GOLD` exception for `#9A7120` and `#D2A54E` (hues 39.8° and 39.5°, under its 40° limit), in the shape of `DEV_AMBER`, because the gold fills only the star. Every other `copy.test.mjs` rule is unchanged.
- **Story 16.2, e2e:** "Clear filters" focuses Favourites, not Read, in `catalog-filter.spec.ts:231`, `:263`, `:430` and `:471`; `bookcase-details.spec.ts:71`'s toolbar Tab order has Favourites before Read; `catalog-publisher-filter.spec.ts:175`'s row button list starts with Favourites if the chip sits in that row element.

Checked and unchanged: the catalog toolbar Tab leaves in `catalog-sort.spec.ts`, `catalog-sort-direction.spec.ts` and `catalog-publisher-filter.spec.ts:495`; `catalog-list.spec.ts`'s cell text (the star has no text); the tile mark, typeset cover and tile count specs (the star sits outside the link); `bookcase.spec.ts` and `home-slice.spec.ts` legend lookups; `app-shell.spec.ts`'s token comparison, as long as DESIGN.md and `tokens.css` change together (UX-DR101); the agent tool lists (no tool is added); `test_restore*` (they use `CURRENT_VERSION` or `+1`). Plan: `favourite-books-plan-2026-11-25.md`.

**Before Story 16.1:** plan step 0, the spine reconciliation of any unresolved "spine drift" entry in `deferred-work.md` (AGENTS.md → Architecture spine). Epic 15's reconciliation landed in `d75b35e`.

**Mac checks:** none. Epic 16 is web UI in desktop Chrome plus one stored field and one intent; it needs nothing from the Mac itself (no scheduler, system service, Keychain, fixed port, client feature or OS permission), so no story has a Mac check line (Epic 13 retro item 93).

**Out of scope:** a favourites filter on Card notes or the Boxes shelf search (plan D10); an agent tool that sets the star (D11); a Favourites sort, a count of favourites in Stats, and a favourites page; reporting in `preview_restore` the stars a restore would lose (accepted, spine Deferred); an optimistic star with rollback (plan D7, superseded by AD-7); and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

### Story 16.1: Star a Book

As Oleg,
I want to star a Book from its page, its cover, its List row or its spine popover,
So that the Books that had an impact on me stand out wherever I look at my library.

**Requirements:** FR-31, FR-28, FR-22, FR-23, AR67, AR68, AR69, AR71, AR72, AR73, UX-DR95, UX-DR96, UX-DR97, UX-DR98, UX-DR99, UX-DR100, UX-DR101, UX-DR102, TR8

**Acceptance Criteria:**

**Given** a `library.json` at `schemaVersion` 3, at startup or inside a restored backup
**When** bookvie loads it
**Then** the migration chain takes it to version 4 with `favourite: false` on every Book, startup keeps `library.v3.bak.json`, and no Book is starred (AR67)
**And** `store/migrations` `CURRENT_VERSION` and `domain/model` `SCHEMA_VERSION` are both 4, and the chain test still proves it contiguous from 1
**And** a version 4 `library.json` or archive with a Book missing `favourite` is refused (`restore_invalid` on restore; startup exits non-zero with nothing changed), since the store model gives it no default.

**Given** a Book
**When** `POST /api/intents/set-favourite` sends `{bookId, favourite: true}`
**Then** the Book is stored with `favourite: true`, the response is the usual 200, and every view shows it after the refetch
**And** `{favourite: false}` stores `false`
**And** sending the value the Book already has is a 200 no-op that writes nothing: `library.json` is byte-identical (AR68)
**And** a deleted Book is 409 `book_not_found` before the no-op check, and a body missing `favourite` or with a non-boolean value is 422 `invalid_fields` on that field, with nothing changed
**And** the intent satisfies the standard intent ACs (TR8).

**Given** a starred Book
**When** it is edited with the Edit book panel's **Save changes**, or with the `edit_book` tool sending `get_book`'s `editForm` unchanged or with a new title
**Then** it is still starred; the `book` view's `editForm` has no `favourite` key and `edit_book`'s input schema has none either (AR68)
**And** a Book added with `add-book` or `add_book` is stored with `favourite: false`
**And** start, page update, pause, finish, Up next, Side read, Purpose, Card note and spine color intents leave `favourite` as it was.

**Given** a library with starred Books
**When** it is exported and restored
**Then** every star comes back exactly (FR-22, FR-23).

**Given** the fields added in Python
**When** `npm --prefix frontend run api:gen` runs
**Then** `schema.d.ts` gives `ShelfBook` and `BookDetailView` a required `favourite: boolean`, `check:api` passes, and frontend and e2e fixtures carry `favourite` through the shared builders (`backend/tests/builder.py` defaults it to `false`) (AR69)
**And** the existing tests the Epic 16 gate names for Story 16.1 are updated as it says, and no others change.

**Given** an agent in Claude Code
**When** it calls `get_book`, `list_catalog` or `get_home`
**Then** each Book carries `favourite` as stored, and no tool's description or arguments change (AR73)
**And** the tool list is unchanged: there is no `set_favourite` tool, and calling one by that name is refused like `set_spine_color` (`set_favourite` joins the never-registered names in `test_agent_write.py` `DESTRUCTIVE_TOOL_NAMES`, `test_agent_mount.py:480` and `test_agent_restore.py:675`)
**And** `find_book`'s results don't carry `favourite`.

**Given** Book detail for an unstarred Book
**When** it renders
**Then** a plain icon button named exactly "Favourite" with `aria-pressed="false"` follows the `h1` on its first line, showing an outline star, and the icon is `aria-hidden` (UX-DR95, UX-DR96)
**When** I press it
**Then** once the save succeeds and the views have refetched, it shows the gold star with `aria-pressed="true"` and `status` announces "*Dune* is a favourite."; pressing again unstars it and announces "*Dune* is not a favourite." (UX-DR102)
**And** nothing changes on screen before the save succeeds; there is no optimistic star (AR72)
**And** the button is never disabled, and a second press before the refetch sends the same value again, which changes nothing.

**Given** the save fails (a routed 503 or bookvie stopped)
**When** I press the star
**Then** it stays as it was and `alert` says "Couldn't save. Your data wasn't changed." under the title row on Book detail or in an open Spine popover, or once under the filter row on Tiles and List or when the popover has closed; the line is emptied at the next save attempt or filter change, and focus stays where it was (UX-DR102, TR9).

**Given** the Catalog in Tiles view with one starred and one unstarred Book
**When** it renders
**Then** the starred tile shows a gold star with its paper halo at the 2:3 cover box's top left, never over the finished ribbon, and the unstarred tile shows no star (UX-DR98)
**When** the pointer is over the unstarred tile, or focus is inside it
**Then** its outline star is drawn at once, and it hides again when both leave
**And** each star is a button named exactly "Favourite *Title*", a sibling after the tile's link in the list item, so Tab goes tile link, then its star, then the next tile's link; Enter or Space on it stars or unstars as on Book detail.

**Given** the Catalog in List view
**When** it renders
**Then** each row's title cell holds the title link, then the star button named "Favourite *Title*", with the same starred and hover-or-focus rules as tiles, and the row is no taller than before (UX-DR99).

**Given** the Bookcase on Catalog and Home's slice
**When** a Book is starred
**Then** its spine shows the paper square with the gold star at its foot, also over a Main book's fill and next to any marker dot; the mark is not a control; the spine's accessible name and the tile's name end with ", favourite" after the status (UX-DR100, AR71)
**And** twins are told apart on the name without ", favourite", so starring one twin changes no other Book's name
**And** the bookcase legend always shows a "favourite" item, a mini paper square with the gold star, even when nothing is starred.

**Given** a spine's popover
**When** it opens
**Then** a button named exactly "Favourite" sits right after the title, first in the popover's DOM; focus on open still goes to the primary action, else the first link, never the star; Shift+Tab from that control reaches the star, and Shift+Tab from the star closes the popover and returns focus to the spine (UX-DR97)
**And** pressing the star stars or unstars the Book, and the spine mark shows or hides after the refetch.

**Given** DESIGN.md's gold
**When** this story lands
**Then** `favourite` (`#9A7120`) and `favourite-dark` (`#D2A54E`) move from `{components.favourite-star}`'s literals into DESIGN.md's `colors` and `tokens.css` in the same change, and `e2e/app-shell.spec.ts`'s token comparison passes (UX-DR101)
**And** gold fills only the star; a Reading's rating stars stay sage
**And** under forced colors every star uses `forced-color-adjust: none` with a `CanvasText` fill (starred) or stroke (unstarred), on a `Canvas` halo or square on covers and spines.

**Given** a starred Book
**When** I look at Home's slice and the "X of Y finished" meter
**Then** only the spine mark is new; the slice's choice of rows and the meter's numbers don't change.

### Story 16.2: Show only my favourites

As Oleg,
I want one click to show only the Books I starred,
So that the Catalog becomes the shelf of Books that mattered, in any view.

**Requirements:** FR-31, FR-20, AR70, UX-DR103, UX-DR104

**Acceptance Criteria:**

**Given** a non-empty Catalog
**When** it renders
**Then** the filter row starts with the Favourites chip, before Status: a lone toggle button named exactly "Favourites" with `aria-pressed="false"`, not inside a `role="group"`, with no popup, showing a leading gold star that is `aria-hidden` (UX-DR103)
**And** it shows even when no Book is starred, and is never hidden or disabled.

**Given** three starred Books among many
**When** I press Favourites
**Then** it reads `aria-pressed="true"` with the selected chip style and the check glyph before the star, only the three starred Books show in the bookcase, the list and the tiles (the others are hidden, not dimmed, and the shelf closes up), and `status` announces "3 books match." (AR70)
**And** with Favourites plus Unread, only the starred unread Books show; with Favourites plus a Tag and a Search title, only the Books that match all three show (AND)
**And** pressing it again turns it off and shows every Book.

**Given** Favourites on and no Book starred
**When** the Catalog renders
**Then** it shows "No books match these filters." with "Clear filters", and the chip stays on: a refetch never turns it off (`liveFilters` leaves it alone) (AR70).

**Given** Favourites on, alone or with other chips
**When** I press "Clear filters"
**Then** every chip is off, Favourites included, and focus goes to the Favourites chip (UX-DR103).

**Given** Favourites on
**When** I reload the page, leave Catalog and come back, or add a Book
**Then** Favourites is off again, as every chip is: it is never stored and never in an export
**And** it never changes Home's bookcase slice or the "X of Y finished" meter (AR70).

**Given** Favourites on in Tiles or List view
**When** I unstar a Book from its tile or its row
**Then** once the refetched view renders, the Book is hidden, focus moves to the next remaining Book in sort order (its tile link or its row's title link), else the previous one, else Search titles, and `status` announces "*Dune* is not a favourite. 11 books match." as one message (UX-DR104)
**And** `pages/CatalogPage` decides that focus and that message; the star's own announcement doesn't also speak (AR70).

**Given** Favourites on in Bookcase view
**When** I unstar a Book from its Spine popover
**Then** once the refetched view renders, the popover closes with its spine, focus moves to the next remaining spine in sort order, else the previous, else Search titles, and the same single message is announced (UX-DR104).

**Given** a failed unstar with Favourites on
**When** the save fails
**Then** the Book stays shown and starred, and the couldn't-save line shows as Story 16.1 places it (UX-DR102).

**Given** the existing catalog filter e2e specs
**When** they run with Favourites off
**Then** they pass, except the leaves the Epic 16 gate names for Story 16.2 ("Clear filters" focuses Favourites; the toolbar Tab order and the row's button list start with Favourites), which are updated as it says.

## Epic 17: See the Books behind the numbers

Oleg sees which Books he finished in any range, not only how many: "I would like to see the exact books I read in any period (custom period as well)" (issue #8). Under the chart, a list shows one row per finish, newest first, with its cover, title, author, date, pages and rating, and each row opens its Book. Choosing a month's or year's bar narrows the list to that period; choosing it again, or **Show the whole range**, widens it. The range and the bar are in the address, so Back from a Book returns to the same list, and agents get the same finishes from `get_stats`. Story 17.1 lists the finishes for the range, with the range in the address; Story 17.2 makes the bars buttons, with the bar in the address (plan D17).

**Gate:** per-epic quality gates (TR7), plus the plan's P0 risks green: the list adds up (for every preset and a Custom range starting mid-month, the rows equal the books count, and with a bar selected they equal that bar's books; a Book finished twice in the range has two rows, a back-filled finish is listed and a side read isn't); Back restores it (Custom 1 February – 15 April 2026, March selected, a Book opened, then Back: the same range, bar and list; Back again leaves Stats in one step); and the bars are buttons (names such as "March 2026, 3 books, 912 pages", `aria-pressed`, one Tab stop, arrows that skip bars with no finishes, Home and End, and widening by the bar or by Show the whole range). Existing tests pass unchanged except these leaves, which pin what the epic changes (grepped and opened on 2026-11-27, Epic 15 retro item 104 and Epic 16 retro item 110):
- **Story 17.1, the view's shape:** `backend/tests/test_stats.py:253` (the empty view gains `"finishes": []`); `frontend/e2e/stats.spec.ts:119` (the response's key set gains `finishes`) and `:208` (the empty All time body gains `finishes: []`); `frontend/src/api/generated/schema.d.ts` is regenerated, never edited.
- **Story 17.1, the agent description:** `backend/tests/test_agent_read.py:390` (`DESCRIPTIONS["get_stats"]`) reads Story 17.1's text, and `backend/tests/agent_client.py` `_parse_descriptions` (`:151`) learns to read an Epic 17 line that replaces Epic 12's, as Epic 13's `export_backup` does. `AGENT_TOOL_NAMES` is unchanged.
- **Story 17.1, code the spine names (not tests):** `components/PageHeading.tsx`, `lib/page.ts`, the `main.tsx` subscription, the `components/AppShell.tsx` Stats `NavLink`, and `api/views.ts` `useStatsView` reporting `fetching`. `lib/page.test.ts` is unchanged (it tests only the title).
- **Story 17.2, e2e:** `frontend/e2e/stats-bars.spec.ts:77–81` (the `bars` helper finds the columns under `[aria-hidden="true"]`), `:182` (the "900" value under `aria-hidden`) and `:236` (no `aria-hidden` element in `main` with nothing finished): they find the chart through `[aria-hidden="true"]`, which 17.2 removes.
- **Story 17.2, found during the story (amended by Epic 17 retro item 113):** `frontend/e2e/stats.spec.ts:299` (Story 6.3's axe leaf) and `frontend/e2e/stats-finished.spec.ts:526` (Story 17.1 AC-16's axe leaf) run axe through `statsAxeViolations` (`frontend/e2e/stats.ts`), because a bar button exists whenever Stats shows finishes and Oleg's option A excludes `label-content-name-mismatch` for the bar buttons only (Story 17.2 Spec Change Log); and `stats-finished.spec.ts:531–535`, Story 17.1's "no period is read" check, which now asserts 17.2's narrowed list on that address and keeps the Last year press check. Planning couldn't list these: two are Story 17.1's own leaves, and the axe change followed from a mid-story decision. Each keeps what it asserts, and every other axe rule still runs on the whole page.

Checked and unchanged: in `stats.spec.ts`, `figure` (inside the Totals group) and `caption` (exact text), so a row's "611 pages" never matches; the h1 focus from the nav (`:59`) and none on a direct load (`:287`); every status line; `:426`'s mocked refetch, which overrides `books` but keeps the real `finishes` and asserts only silence. In `stats-bars.spec.ts`, the table leaves (`:48`, `:117`, `:260`, `:281`): the list is an `ol`, so the table stays the only one in `main`. The nav order leaves (`app-shell.spec.ts:70`, `home.spec.ts:55`, `card-notes.spec.ts:113`), `back-to-top.spec.ts:290` (Stats still has no Back to top), `update-notice.spec.ts:190`, and `lib/stats.test.ts`, which only gains cases. Guards: no stored field, schema version, golden bytes or Hypothesis strategy changes (the stats tests have none); `app-shell.spec.ts`'s token comparison reads only `colors`, `typography`, `rounded` and `spacing`, and Epic 17 adds only `components` entries, so `tokens.css` doesn't change; `frontend/scripts/copy.test.mjs` needs no exception (no new color; no "!", greeting or praise in the new strings; the row's `:hover` underline has its `:focus-visible` twin in the same selector list; the bar keys are handled on the chart, not `window`, by name such as `ArrowLeft`), and it runs in each story. Plan: `stats-finished-books-plan-2026-11-27.md`.

**Before Story 17.1:** plan step 0, the spine reconciliation of any unresolved "spine drift" entry in `deferred-work.md` (AGENTS.md → Architecture spine). Epic 16's landed with retro item 108 (resolved 2026-11-26), and none was open on 2026-11-27.

**Mac checks:** none. Epic 17 is web UI in desktop Chrome, one field on an existing view and one changed tool description; it needs nothing from the Mac itself (no scheduler, system service, Keychain, fixed port, client feature or OS permission), so no story has a Mac check line (Epic 13 retro item 93; Oleg, 2026-11-27).

**Out of scope:** side reads in the list (plan D1); the favourite star or "purpose fulfilled" on a row; new presets such as Last month; paging, sorting, filtering or exporting the list; a tooltip or popover on a bar; remembering the range between visits (D13); and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

### Story 17.1: See the Books finished in a range

As Oleg,
I want to see under the Stats chart every Book I finished in the range I chose, Custom included,
So that I can answer "what did I read then?" and get back to the same list after opening one of them.

**Requirements:** FR-16, FR-28, AR74, AR75, AR76, AR77, AR79, UX-DR105, UX-DR106, UX-DR107, UX-DR108, UX-DR112, UX-DR113, UX-DR114

**Acceptance Criteria:**

**Given** a library with finished Readings in 2026: a back-filled finish (no start date), a Book finished in February and again in April, a Book finished twice on the same day, a finish stored with `finishedPages` null, and a Book marked as a side read but never finished
**When** `GET /api/views/stats` is asked for a range
**Then** `finishes` holds one `StatsFinish` per finished Reading whose `finishDate` falls in the range, with `{ readingId, bookId, title, firstAuthor, authorCount, coverFile, spineColor, finishDate, finishedPages, rating }` read as stored (AR74)
**And** its length equals `books` and the sum of its `finishedPages` equals `pages`, for every preset's dates and for a Custom range starting mid-month
**And** the back-filled finish is in it, the Book finished twice has two entries with their two dates, the side read isn't in it, and the null `finishedPages` is sent as 0
**And** `rating` is null for an unrated finish and `coverFile` null for a Book without a cover.

**Given** the same library
**When** the view is fetched twice
**Then** `finishes` is ordered by `finishDate` newest first, then the server title key, then Book id, then the Readings' stored order, the same both times, so the two same-day finishes of one Book never swap (AR74)
**And** All time sends every finish with no paging, and a range with no finishes, or All time in an empty library, sends `"finishes": []`.

**Given** `StatsFinish` and `StatsView.finishes` added in Python
**When** `npm --prefix frontend run api:gen` runs
**Then** `schema.d.ts` gives `StatsView` a required `finishes: StatsFinish[]`, `check:api` passes, and the frontend and e2e fixtures carry `finishes`
**And** the existing tests the Epic 17 gate names for Story 17.1 are updated as it says, and no others change.

**Given** an agent in Claude Code
**When** it calls `get_stats` with no range or with `from` and `to`
**Then** it returns the stats view as the route does for the same range, `finishes` included, and the refusals are unchanged (AR79)
**And** the tool list is unchanged, and `get_stats`'s description equals the text below, which `backend/tests/agent_client.py` `_parse_descriptions` reads from this story in place of Story 12.2's.
**Description:** (replaces Story 12.2's, and the description test reads this one) "Books and pages finished, overall or for a period given as from and to dates (YYYY-MM-DD, both or neither), with every finish behind them, newest first: the Book's id, title and first author, the finish date, the pages that finish added, and its rating."

**Given** Stats on This year with finishes
**When** it renders
**Then** under the chart an `h2` reads "Finished this year", followed by an `ol` with one `li` per finish in the view's order, and the row count equals the books figure (UX-DR105, UX-DR108, UX-DR114)
**And** each row is one link to `/book/<bookId>`, showing the cover thumbnail (`alt=""`), the title, the author as the catalog writes it ("Kent Beck and 2 others"), "Finished 14 Mar 2026 · 611 pages" ("1 page"), and the rating as Book detail's five stars, one image named "4 stars" ("1 star") (UX-DR106)
**And** the link's name is "*Designing Data-Intensive Applications*, Martin Kleppmann, finished 14 Mar 2026, 611 pages, 4 stars"; unrated it ends at the pages, and with no author the author part is left out
**And** the page neither sorts nor counts the rows: the list renders the view's `finishes` as sent (AR75).

**Given** the presets and Custom ranges
**When** each is chosen with finishes in it
**Then** the heading reads "Finished this month", "Finished this year", "Finished last year" or "Finished, all time"; for Custom "Finished 1 February – 15 April 2026", "Finished 1 December 2025 – 15 January 2026" across a year end, "Finished 3 – 17 March 2026" inside one month and "Finished 14 March 2026" for a single day (UX-DR108)
**And** `lib/stats` builds the heading and the row name, and its unit tests cover each form.

**Given** a row for an unrated finish, a Book with no author, and a Book with no cover or whose cover fails to load
**When** the list renders
**Then** the unrated row shows no stars and no "No rating" text but keeps the line's height; the author-less row holds the title alone, vertically centered; and the coverless row shows the read typeset cover: the Book's exact spine color, the typeset edge, and a plate 5px in from the sides, 19px from the top and 18px tall, with no text (UX-DR106, UX-DR107)
**And** the row follows `{components.stats-finished-row}`: a 44 × 64 thumbnail with `cover` corners and a hairline, the title in `book-title-sm` 600 `ink` and the author in `body-sm` `ink-secondary` each cut to one line with an ellipsis, the date and pages in `meta` with tabular figures, and 14px stars 2px apart filled `accent` and outlined `input-border`, never gold
**And** hover and `:focus-visible` underline the title only, focus draws the focus ring around the whole row, and the same holds in the dark theme; under forced colors the typeset cover is `Canvas` with a `CanvasText` border.

**Given** a range with no finishes, or All time with nothing finished
**When** Stats renders
**Then** there is no `h2` and no list, only "No books finished in this range." or "No books finished yet." as today (UX-DR108).

**Given** a range change whose new view is still loading
**When** `keepPreviousData` shows the previous range's view
**Then** the numbers, the bars, the heading and the list all render from that one shown view and the range it was fetched for, never the address's range, until the new view arrives (AR75).

**Given** Stats opened from the nav
**When** I choose Last year, then Custom from 1 February 2026 to 15 April 2026
**Then** the address reads `/stats?range=lastYear`, then `/stats?range=custom&from=2026-02-01&to=2026-04-15`, each replacing the history entry (the history length doesn't grow) (AR76, UX-DR113)
**And** a reversed Custom is written in order after the silent swap, a Custom with an empty or half-typed field writes nothing and keeps the last committed range in the address, the view and the list, and pressing Custom with empty fields writes nothing
**And** a plain `/stats` opens on This year and isn't rewritten until the first change, and nothing is written to `localStorage`.

**Given** a range change on Stats, including one right after a direct load of `/stats`
**When** the address is replaced
**Then** focus stays on the control I used, the `h1` doesn't take focus and the page doesn't scroll, because the replace carries `lib/page`'s same-page marker and is a REPLACE (AR77)
**And** the `main.tsx` subscription stays subscribed through it, so the first later route change (opening a Book, the nav) still focuses that page's `h1`
**And** a REPLACE without the marker, a PUSH or a POP is a route change, and the marker coming back from `history.state` on Back, Forward or a reload is ignored.

**Given** Custom from 1 February 2026 to 15 April 2026, scrolled down the list
**When** I open a row's Book and press Back
**Then** Stats comes back on the same range with the same list, opened at the top with the `h1` focused, announcing nothing (UX-DR112, UX-DR113)
**And** pressing Back once more leaves Stats for the page I opened it from.

**Given** Stats at `/stats?range=lastYear`
**When** I press the Stats nav link
**Then** it opens a plain `/stats` on This year without adding a history entry, as a route change (AR77).

**Given** an address typed or pasted by hand
**When** Stats opens on `/stats?range=nextWeek`, `/stats?range=custom&from=2026-02-01` with no `to`, a Custom with a date that isn't one or that the server would refuse (such as `0000-01-01`), or a reversed Custom
**Then** the first three open This year and the reversed one opens in order, with no message and no announcement, and the address is replaced with what the page shows (AR76, UX-DR113)
**And** an address with `range=thisYear` opened in a later year shows that later year, since a preset is kept by name.

**Given** a range change by my own press
**When** the new view shows
**Then** `status` announces the range line as today ("2 books, 610 pages."), and arriving on Stats, by the nav, a reload, Back or a link with a range in it, announces nothing (UX-DR112).

**Given** Story 17.1
**When** it is built
**Then** it neither reads nor writes `period`, which Story 17.2 adds; the chart is unchanged
**And** `copy.test.mjs` and the axe checks on Stats pass with the list shown, in both themes.

### Story 17.2: Choose a month or year by its bar

As Oleg,
I want to press a month's or year's bar to see only the Books I finished then,
So that a tall bar tells me which Books made it tall, and Back brings me to the same bar.

**Requirements:** FR-16, AR75, AR76, AR78, UX-DR108, UX-DR109, UX-DR110, UX-DR111, UX-DR112, UX-DR113

**Acceptance Criteria:**

**Given** Custom from 1 February 2026 to 15 April 2026, with finishes in February, March and April and none in a month between
**When** the chart renders
**Then** it is a `group` named "Finished by month", no longer `aria-hidden`; each bar with at least one finish is a toggle `button` with `aria-pressed="false"`, named from its bucket ("March 2026, 3 books, 912 pages", numbers grouped as "1,204 pages") (AR78, UX-DR109)
**And** a bar with no finishes is drawn as before, isn't a button, can't be focused, and its value and period text are `aria-hidden`
**And** the visually hidden table still lists every period, empty ones included
**And** on a range over 24 months the group is "Finished by year" and a bar is named "2024, 1 book, 304 pages".

**Given** that chart and nothing focused in it yet
**When** I Tab into it
**Then** focus lands on the latest bar with finishes, and the chart is one Tab stop (roving `tabindex`) (UX-DR109)
**And** Left and Right move to the previous and next bar with finishes, skipping empty ones, without wrapping; Home and End go to the first and last; Up and Down do nothing
**And** Tab out and back lands on the last focused bar while it is still in the chart, else the selected bar, else the latest bar with finishes.

**Given** no bar selected
**When** I press the March bar with Enter, Space or a click anywhere in its column, from value to period label
**Then** it reads `aria-pressed="true"`, the heading reads "Finished in March 2026", and the list holds only the finishes whose `finishDate` starts with `2026-03`, as many as the bar's books (AR75, UX-DR108)
**And** the two big numbers still show the whole range, focus stays on the bar, and `status` announces "Finished in March 2026: 3 books." ("Finished in 2024: 1 book."), the count being the bucket's `books`, not a count of rows (UX-DR112)
**And** the address gains `period=2026-03` (`period=2024` for a year bar) by a same-page replace, so focus and scroll don't move (AR76).

**Given** March selected
**When** I press April
**Then** April is selected and March released, the list shows April's finishes, and at most one bar is ever pressed
**When** I press the selected bar again
**Then** it is released, the list widens to the range under the range's heading, focus stays on the bar, `status` announces the range line ("9 books, 2,410 pages."), and `period` leaves the address.

**Given** a bar selected
**When** the list renders
**Then** **Show the whole range** shows as a link-styled `button` in `meta`, `{spacing.4}` after the heading's text, as a sibling of the `h2` (whose name stays "Finished in March 2026"), and it isn't there while no bar is selected (UX-DR111)
**When** I press it
**Then** the list widens, focus moves to the bar that was selected, now unpressed and the chart's Tab stop, `status` announces the range line, and `period` leaves the address.

**Given** March selected
**When** the chart renders, in light and dark
**Then** March's track has the highlight ring and its value and period labels are `ink` at weight 600; the other bars with finishes keep `ink-secondary` labels at full contrast and only their fill drops to 0.35 opacity; with no bar selected every bar is drawn as before Epic 17 (UX-DR110)
**And** the focus ring on the selected bar sits 6px out, outside the highlight ring; hover changes only the cursor; selecting and dimming have no transition
**And** under forced colors the dimming is dropped and the selected bar shows a 2px `Highlight` outline at offset 0.

**Given** a bar selected
**When** I choose another preset or commit another Custom range, including one that turns a month chart into a year chart
**Then** the bar is released, `period` leaves the address, the last focused bar is forgotten, the list shows the new range, and `status` announces the range line (AR76, AR78).

**Given** Custom from 1 February 2026 to 15 April 2026 with March selected
**When** I open a row's Book and press Back
**Then** Stats comes back with the same range, March selected and the same three rows, the `h1` focused, announcing nothing; Tab into the chart lands on March
**And** pressing Back once more leaves Stats in one step (UX-DR113).

**Given** an address with a `period` that isn't a bar with finishes in the shown range: a month outside it, a month with no finishes, `period=2026` on a month chart, `period=2026-03` on a year chart, or text that isn't a period
**When** Stats opens on it
**Then** no bar is selected, the list shows the whole range, there is no message and no announcement, and the address is replaced without `period` (AR76, UX-DR113)
**And** the `period` is never sent to the server, which sees only `from` and `to`.

**Given** a range change whose new view is still loading
**When** `keepPreviousData` shows the previous range's view
**Then** no bar is a button and the list isn't narrowed until the new view has settled (AR75).

**Given** March selected, with the only finish in March, and focus on the March bar
**When** another context removes that finish and Stats regains focus and refetches (or a refetch fails and keeps its copy, which counts as settled)
**Then** once the settled view has no bucket with books for `2026-03`, the bar is released, the list widens and the address is replaced, with no message and no announcement
**And** focus, which the released bar held, moves to the chart's Tab stop, else the `h1` (AR76).

**Given** This month with a bar selected and a tab left open past midnight into the next day of the same month
**When** the preset's dates move to the new local day
**Then** that isn't a range change: the bar stays selected while it is still a bar with finishes (AR76).

**Given** the existing Stats e2e specs
**When** they run
**Then** they pass, except the `stats-bars.spec.ts` leaves the Epic 17 gate names for Story 17.2, which find the chart by another locator and keep what they assert
**And** `copy.test.mjs` and the axe checks on Stats pass with a bar selected, in both themes; `label-content-name-mismatch` is excluded for the chart's bar buttons alone, whose names spell out their short labels (UX-DR109's accepted exception; Oleg, 2026-11-27).

## Epic 18: Keep the Books in use at hand

Oleg finds the Books he is using right now on Home, not where Author order happens to put them: "the home bookcase should show the books I used recently" (issue #5). The slice keeps the Main book first and Up next second, then every other Book by its last touch, newest first, packed into its first 3 rows; the Catalog keeps its own sort, and the slice looks the same, with no label. Story 18.1 orders the slice by what the library already records (pages logged, Readings started, paused and finished, Card notes, Books added). Story 18.2 makes every change count, from the app or an agent, through edit stamps the server keeps outside the library. Story 18.3 makes opening a Book's page count, remembered in this browser only. Each story stands alone and ships on its own (plan D14); 18.2 and 18.3 only add inputs to 18.1's merge.

**Gate:** per-epic quality gates (TR7), plus the plan's P0 risks green: the order (with a seeded library and the fixed clock, Main, then Up next, then newest touch first; each derived source moves a Book to the front on its own: a page logged, a start, a pause, a finish, a Card note and a newly added Book); dates vs timestamps (a page logged at 09:00 beats a pause dated that day; a finish dated yesterday loses to a Card note from this morning); three rows (the slice ends after row 3 at every viewport width the bookcase tests use, the Main book always first); Catalog untouched (with any remembered sort and direction, Catalog's order is as before and Home's doesn't depend on it); stamps (18.2: an edit, a star, a Spine color change and a Card note delete each move the Book to the front, through the UI and, where a tool exists, the agent; a start that pauses another Book moves only the started one; an edit that changes nothing moves nothing); viewing (18.3: opening a Book's page moves it to the front of Home after Back; a refetch of the same page records nothing; `get_book` moves nothing; a Book viewed before a newer edit to another Book stands behind it). Recency tests follow AR84. Existing tests pass unchanged except these leaves, which pin what the epic changes (grepped and opened on 2026-11-29, Epic 15 retro item 104, Epic 16 retro item 110 and Epic 17 retro item 113):
- **Story 18.1, the server's order:** `backend/tests/test_home_slice.py:1–24` (the module docstring states the old rule), `:38` (AC-1: the expected `slicePriority` at `:74` gains the paused and never-read Books by their touches, and the no-Main and no-roles cases at `:86–97` move a re-read Book to its touch; `lastTouched` is asserted), `:120` (the second tie-break is stored order, so `["book-a","book-b"]` becomes `["book-b","book-a"]`); `backend/tests/test_views.py:18–27` (`HOME_EMPTY` gains `"lastTouched": {}`, read by `:45` and `:52`).
- **Story 18.1, the client:** `frontend/src/api/views.test.ts:28–37` (the `HomeView` literal gains `lastTouched: {}`); `frontend/src/lib/slice.test.ts:22–88` (every `sliceRows` case, `:25` to `:85`, is rewritten for "pack the run, keep the first 3 rows"); `frontend/src/api/generated/schema.d.ts` is regenerated, never edited.
- **Story 18.1, e2e:** the fixture `frontend/e2e/home.ts:176–195` (`expectedSlice` becomes "pack the priority run into rows, keep 3"); `frontend/e2e/home-slice.spec.ts:155` (AC-2, rewritten, its "older finish lost its place" at `:180` included), `:350` (`[['Dune','Emma','Kindred']]` by first author at `:364` becomes newest `createdAt` first, `[['Emma','Dune','Kindred']]`), `:369` (no Main book, rewritten: Up next is now first, not last), `:432` and `:488` (only the `expectedSlice` oracle at `:447` and `:507`; focus and popover placement stay); the Home halves of `frontend/e2e/catalog-sort.spec.ts:134`, `:201`, `:237` and `:271`, of `catalog-sort-direction.spec.ts:270` (`:300–316`) and of `catalog-sort-direction-automate.spec.ts:134` and `:165` are reversed, not deleted: Home's order no longer follows the sort, while the Catalog halves, `SORT_SHELF` and `:165`'s no-errors and no-alert checks stay; the Home slice `toEqual(BY_AUTHOR)` in `catalog-filter.spec.ts:309` (`:333`), `catalog-publisher-filter.spec.ts:444` (`:482`) and `favourites-chip.spec.ts:311` (`:357`) becomes the recency order; `frontend/e2e/finish-moment.spec.ts:57–70` (`MAIN_AT_300_LAST_ROW` assumes the finished spine in row 3 below the fold, and it now stands in row 1), so `:261` (AC-1), `:394` (AC-4) and `:545` (below the fold, `scrollY > 0`) use a window short enough that the slice itself is below the fold, and AC-1 also asserts the place right after Up next on the page-field path (UX-DR120).
- **Story 18.2:** `backend/tests/test_agent_backup_upload.py:365` (AD-15's groups test records a stamp between the writes, and `keys_after` at `:393` holds three groups; its malformed-file replace at `:428–440` is an upload write and stays); `backend/tests/test_agent_book_write.py:185` (`unchanged-fault-at-write`: an equal result now writes nothing, so the fault is never reached and it answers ok; re-expected) and `:183` with `test_agent_write.py:168` (the assertion holds; the label and the word "committed" are updated); `backend/tests/test_edit_card_note.py:293` (the comment "commits as normal" becomes "writes nothing, stamps nothing", asserted); `backend/tests/test_contract.py:83` (the probe route's `commit` passes `touch=None` and the app's Clock); `backend/tests/test_reading_state_machine.py:387`, `:417`, `:438` and `:459` (`set_up_next`, `mark_side_read`, `unmark_side_read` and `edit_purpose` take the Clock they now need), and `:743` only if `delete_book` gains one; `backend/tests/test_store_commits.py:29`, `:41`, `:48`, `:72` and `:150` only if reporting "committed" changes `Store.apply`'s return type (`:288`'s edit-nothing change becomes a no-op and still passes); `frontend/e2e/favourite-star.spec.ts:586` (AC-14: starring Book 150 now moves it right after Main, so `rowsBefore` at `:616` and the names at `:619` are re-expected; starring the Main book moves nothing).
- **Story 18.3:** no existing leaf opens a Book page and then checks Home's slice in the same test (`finish-moment.spec.ts:296` and `:472` do with two Books and assert only visibility and motion).

Checked and unchanged: `test_home_slice.py:108`, `:130`, `:138`, `:146`; `test_views.py:59` and `:393`; `test_agent_read.py:288` and `:726` (`get_home` equals the route, `lastTouched` included) and `:696`; `test_agent_backup_upload.py:732` (a home view with no `recentEdits` logs nothing, which 18.2's reader keeps); every local-state byte and malformed-file leaf around exports and uploads (`test_agent_backup_upload.py`, `test_agent_backup_upload_follow_ups.py:160–230`, `test_export.py:254–565`, `test_store.py:244–300`), since replacing a malformed file stays the rule for an export or an upload; every "local-state.json byte-identical across a restore" leaf (`test_restore.py:428`, `test_agent_restore.py:577` and `:584`, `test_agent_restore_follow_ups.py:260`, `restore_scene.py:133`, e2e `restore.spec.ts:104`, `dropbox-backup-line.spec.ts:339`); `test_agent_edit_form.py:42`; `test_agent_write.py:236–307`, `:473`; `test_cover.py:321` and `:727`; `test_favourite.py:216` and `:356`; `home-slice.spec.ts`'s Main-spine, header, popover and focus leaves (`:228` to `:541`, `:577–675`, `:678`); `bookcase.spec.ts:556`; `finish-moment.spec.ts:368`, `:425`, `:499`, `:598`; `favourite-star.spec.ts:367`; `spine-popover.spec.ts` (Catalog only: `useSpinePopover`'s Catalog fallback doesn't change, and no existing test drives a spine leaving the slice); `pause`, `side-reads`, `book-states`, `home`, `set-up-next`, `start-reading` and `finish-any-book` specs (panes, the Main card or Catalog, never slice order); the specs that delay, abort or fail `/api/views/home` without mocking a body; the fixtures `home.ts:139–175`, `library.ts`, `sort-direction.ts`, `bookcase.ts`; and the storage-key leaves that visit Home (`catalog-filter.spec.ts:601`, `favourites-chip.spec.ts:318–351`, `catalog-publisher-filter.spec.ts:451–493`, `restore.spec.ts:104`, `stats-finished.spec.ts:272`, `carried-search.spec.ts:171`), which stay green because Home writes `bookvie.recentlyViewed` only when it drops an id (AR83). Guards: no color, token, copy string or library field, so `frontend/scripts/copy.test.mjs`, `boundaries.test.mjs` (recently viewed is storage, not network), `api-contract.test.mjs`, `app-shell.spec.ts:38`'s token comparison, the golden bytes and Hypothesis strategies (`test_store.py:33`, `:37`, `:205`), `test_model.py:23`'s field order, the schema version 4 pins (`helpers.py:405`, `test_cli.py:697`), the round trips (`test_full_data_round_trip.py:181`, `test_restore.py:315`), `test_layers.py`, `test_clock.py:91`, `test_stack_pins.py` and `agent_client.py`'s `AGENT_TOOL_NAMES` and `DESCRIPTIONS` don't change. Plan: `home-recent-use-plan-2026-11-29.md`.

**Before Story 18.1:** plan step 0, the spine reconciliation of any unresolved "spine drift" entry in `deferred-work.md` (AGENTS.md → Architecture spine). Epic 17's landed with retro item 114 (resolved 2026-11-28), and none was open on 2026-11-29.

**Mac checks:** none. Epic 18 is web UI in desktop Chrome, two fields on an existing view, a new group in the `local-state.json` bookvie already writes, and a browser storage key; it needs nothing from the Mac itself (no scheduler, system service, Keychain, fixed port, client feature or OS permission), so no story has a Mac check line (Epic 13 retro item 93; Oleg, 2026-11-29).

**Out of scope:** a label, help text or setting for the order; an option to sort Home by Catalog's sort; syncing recently viewed between browsers or putting it in an export; a "recent" list or page of its own; counting an agent's reads as touches (plan D7, D13); a new agent tool or description; and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

### Story 18.1: Home puts the recently used Books first

As Oleg,
I want Home's bookcase slice to show the Main book, then Up next, then the Books I've touched most recently, whatever the Catalog is sorted by,
So that the Books I'm using right now are at hand without a search.

**Requirements:** FR-24, FR-20, AR80, AR81, AR84, AR85, UX-DR115, UX-DR116, UX-DR118, UX-DR119, UX-DR120, UX-DR121

**Accessible names (Epic 17 retro item 116):** none new. The spines keep their names ("*Title* by *First author*, *status*"), the slice keeps "Bookcase slice, N rows", and no control is added, so there is nothing to probe.

**Acceptance Criteria:**

**Given** a seeded library with a Main book, an Up next Book and Books whose only recent touch is, one per Book, a page logged, a Reading started, a pause, a finish, a Card note and the Book's being added, each seeded with its own time (AR84)
**When** `GET /api/views/home` is fetched
**Then** `slicePriority` is the Main book, then Up next, then every other Book newest touch first, and each of those sources alone moves its Book to the front of the others (AR80)
**And** `lastTouched` holds, for exactly the ids after the head, the latest of the Book's derived times as ISO 8601 with an offset, and `slicePriority` is the head followed by exactly `lastTouched`'s keys, each id once.

**Given** a page logged at 09:00 on one Book and a pause dated the same day on another, and a finish dated yesterday on one Book and a Card note from 08:00 this morning on another
**When** the home view is fetched
**Then** the page logged stands before the pause and the Card note before the finish, because a date-only value counts as 00:00 that day in the server's zone, including on the last Sundays of March and October (AR80, UX-DR116).

**Given** no Main book, no Up next, or neither
**When** the home view is fetched
**Then** the head holds only the roles that exist (0, 1 or 2 ids), none of them in `lastTouched`, and the run starts with the next Book (UX-DR115).

**Given** two Books touched at the same instant whose titles differ only in case or accents, and two with the same title key
**When** the home view is fetched
**Then** they go by the server title key, then by their stored order in `books`, never by Book id (AR80).

**Given** `HomeView.lastTouched` added in Python
**When** `npm --prefix frontend run api:gen` runs
**Then** `schema.d.ts` gives `HomeView` a required `lastTouched`, `check:api` passes, and the frontend fixtures carry it
**And** the existing tests the Epic 18 gate names for Story 18.1 are updated as it says, and no others change.

**Given** an agent in Claude Code
**When** it calls `get_home`
**Then** it returns the home view as the route does, `slicePriority` and `lastTouched` included, and the tool list and every description are unchanged (AR85).

**Given** Home with more Books than three rows hold
**When** it renders at every viewport width the bookcase tests already use
**Then** `lib/slice` packs the run into rows as the bookcase does and the slice shows the first 3 rows, the Main book's spine first; a library that fills fewer rows shows fewer, and filters never apply (AR81, UX-DR115)
**And** spines, markers, the star mark, the legend and the meter look as on Catalog, there is no label about the order, and the list is still named "Bookcase slice, N rows".

**Given** Catalog's sort remembered as Title reversed, then Pages, then Author
**When** Oleg opens Catalog and then Home under each
**Then** Catalog's order is exactly as before Epic 18, and Home's slice is the same recency order every time: Home never reads `bookvie.catalogSort` or `bookvie.catalogSortReversed` (AR81, FR-20).

**Given** `lib/slice`'s merge, with no recently viewed input yet
**When** its unit tests give it `lastTouched` times with different offsets and two equal times
**Then** it keeps the head, orders the rest by the instant (compared with `Date.parse` in milliseconds, never as strings), keeps the server's order for equal times, and ignores ids not in the view; it takes recently viewed times as an input that is empty in 18.1, so 18.3 only adds it (AR81).

**Given** Home with a never-read Book in the slice behind Up next
**When** Oleg presses **Set as Up next** in its Spine popover
**Then** once the refetch renders it stands second, the previous Up next moves back to where its last touch puts it, nothing moved before the refetch, and focus follows the moved spine (UX-DR118).

**Given** Home open with a Spine popover open, and an agent then adds a Card note to that Book through `add_card_note`
**When** the window regains focus and the refetch renders
**Then** the popover stays open and moves with its spine to its new place, and focus stays where it was inside it (UX-DR118).

**Given** Home whose slice is full, with focus on a spine in row 3, and an agent then adds enough Books to push that Book past row 3
**When** the window regains focus and the refetch renders
**Then** the Book leaves the slice, and focus goes to the spine that now stands in its old place, else the slice's last spine; with its popover open instead, the popover closes and focus goes the same way (`lib/useSpinePopover`; UX-DR118).

**Given** focus on a spine in the slice
**When** Oleg presses Left, Right, Home and End
**Then** they follow the slice's own order, not Catalog's sort, and Up and Down keep the nearest-center rule (UX-DR119).

**Given** a Main book one page from its end, an Up next Book, and other Books touched later, in a window short enough that the slice is below the fold
**When** Oleg logs the last page on the Main book card and presses **Done** in the Finish dialog
**Then** the slice is redrawn in its new order with the finished Book right after Up next, the slice scrolls it into view, and the finish moment plays there, with the header line, meter and announcement as before (UX-DR120)
**And** with no Up next it stands first, and a re-read's moment plays only the ring there
**And** this story doesn't assert where a finish made from Book detail stands, since it counts from 00:00 until Story 18.2 stamps it (AR80).

**Given** Flow 17's library seeded without the Monday view: *Atomic Habits* Main, *Designing Data-Intensive Applications* Up next, *Refactoring* paused in September, a Card note on *Thinking in Systems* and *A Philosophy of Software Design* added after it
**When** Oleg opens Home
**Then** the slice starts *Atomic Habits*, *Designing Data-Intensive Applications*, *A Philosophy of Software Design*, *Thinking in Systems*, all on the first row, with *Refactoring* where its pause puts it, while Catalog stays by Author (UX-DR121).

**Given** the changed Home
**When** axe runs on Home and `npm run check` runs
**Then** axe reports no violation, and the guards the Epic 18 gate lists pass with no edit: no copy string, color, token or library field is added.

### Story 18.2: Edits count as use

As Oleg,
I want any change to a Book, made in bookvie or by Claude, to move it forward on Home,
So that a Book I just edited, starred or wrote a note on is at hand too, not only one I read.

**Requirements:** FR-24, FR-28, FR-31, AR82, AR84, AR85, UX-DR116, UX-DR118, UX-DR120

**Accessible names (Epic 17 retro item 116):** none new; no control is added.

**Acceptance Criteria:**

**Given** a seeded library and the fixed clock
**When** each of these succeeds on a Book through its route: add, edit (details), cover, Spine color, star, update page, start, pause, finish, set Up next, mark and unmark Side read, edit Purpose, and add, edit and delete a Card note
**Then** `local-state.json`'s `recentEdits` holds that Book's id with the Clock's now as ISO 8601 with an offset, and Home's next view puts the Book right after the head (AR82)
**And** the same holds for each of these through its agent tool: `add_book`, `edit_book`, `update_page`, `start_reading`, `pause`, `finish_reading`, `set_up_next`, `mark_side_read`, `unmark_side_read`, `edit_purpose`, `add_card_note` and `edit_card_note`; starring, Spine color and deleting a Card note have no tool and are covered by their routes (AR85).

**Given** a start that pauses the previous Main book, and `delete_book`
**When** each succeeds
**Then** the start stamps only the started Book, and the delete stamps nothing; the deleted Book's stamp is dropped on the next write (AR82).

**Given** an edit that changes nothing (the same details, Purpose, Card note text or Spine color), a star set to its current value, and Up next set to the Book already Up next
**When** each is sent through its route or tool
**Then** it answers success as today, `library.json` isn't written (no temp file, no rename, through the filesystem seam), and nothing is stamped (AR82)
**And** a refusal (`invalid_fields`, `book_not_found`, a conflict) and a `couldnt_save` stamp nothing.

**Given** an intent that succeeds
**When** Home's view is fetched right after the response
**Then** it already reflects the stamp: the stamp is written before the intent answers (AR82).

**Given** a fault injected into the `local-state.json` write, or into the stamp itself
**When** an intent succeeds
**Then** it answers exactly as it would without the fault, the library change is committed, one `bookvie: …` line is logged, and the Book keeps its derived touch (AR82).

**Given** a stored stamp later than the Clock's now for a Book
**When** an intent stamps that Book
**Then** the stored later time is kept: a stamp never goes backwards (AR82).

**Given** a malformed `local-state.json`, then an unreadable one
**When** an intent succeeds
**Then** the stamp is skipped and logged and the file is left byte-identical, so `lastExportAt` and `autoBackup` survive; an export or an upload report still replaces a malformed file as AD-15 says (AR82).

**Given** an upload report, a stamp, an export and another upload, in that order
**When** `local-state.json` is read after each
**Then** all three groups survive every write (AR82; the gate's AD-15 test).

**Given** a restore and an export
**When** each runs
**Then** neither writes `recentEdits`; after a restore the group is byte-identical, and stamps for Books not in the restored library are ignored by the view (AR82).

**Given** no `local-state.json`, a file with no `recentEdits`, a malformed timestamp in the group and a stamp for an id not in the library
**When** the home view is fetched
**Then** each gives the derived order with no error, a missing group logs nothing, and the other stamps still count (AR82).

**Given** the intents that took no Clock before this story
**When** they run under `--fake-today`
**Then** they stamp with the app's fake noon, never the system time, because their routes and tools pass the app's Clock (AR82, AR84).

**Given** Home with a Book in row 2 and its Spine popover open
**When** Oleg presses the favourite star in the popover
**Then** once the refetch renders the Book stands right after the head, the popover stays open and moves with its spine, and focus stays on the star (UX-DR118, FR-31)
**And** starring the Main book moves nothing.

**Given** a Main book finished from Book detail (**Mark finished**, then **Done**) while another Book was touched earlier that day
**When** Oleg goes to Home
**Then** the finished Book stands right after Up next, ahead of the earlier touch, because the finish is stamped (UX-DR120).

**Given** the changes above
**When** `npm run check` runs
**Then** the existing tests the Epic 18 gate names for Story 18.2 are updated as it says, and no others change.

### Story 18.3: Viewing a Book counts as use, in this browser

As Oleg,
I want a Book I opened to move forward on Home, remembered in this browser only,
So that a Book I looked something up in yesterday is at hand today, without that ever reaching a backup.

**Requirements:** FR-24, AR81, AR83, AR84, UX-DR116, UX-DR117, UX-DR121

**Accessible names (Epic 17 retro item 116):** none new; no control is added.

**Acceptance Criteria:**

**Given** Home in a browser with `page.clock` set to an explicit instant after the server's noon (AR84), and a Book behind several others in the slice
**When** Oleg opens that Book's page from Catalog and goes Back to Home
**Then** the Book stands right after the head, and `bookvie.recentlyViewed` holds its id with that instant from `new Date().toISOString()` (AR83).

**Given** Book detail
**When** Oleg navigates to it, goes Back and Forward onto it, and reloads it
**Then** each records a view; a window-focus refetch on the same page records nothing, and a Book page that can't load (a deleted Book, a failed view) records nothing (AR83, UX-DR117).

**Given** a Book viewed at 10:00 and another Book edited at the server's noon, then a view at 13:00
**When** Home renders after each
**Then** the 10:00 view stands behind the noon edit and the 13:00 view ahead of it: the merge compares instants (AR81).

**Given** an agent calling `get_book` on a Book
**When** Home is fetched
**Then** the Book doesn't move: an agent's read isn't a view (AR83).

**Given** `bookvie.recentlyViewed` empty, storage that throws, a value that isn't an object, one bad entry among good ones, and an id not in the library
**When** Home renders
**Then** each gives the server's order plus the readable entries with no error and no alert, the bad entry alone is ignored, and the unknown id is pruned from the key (AR83)
**And** a missing key, or one with nothing to drop, is never written, and Home prunes only from a view fetched since it mounted, so a Book added a moment ago keeps its view.

**Given** a view recorded
**When** the network is watched and an export is made
**Then** recording sends no request, and the export holds no view; a second browser context sees no views and orders the slice by the other touches alone (UX-DR117).

**Given** Flow 17's library and a view of *Refactoring* seeded on Monday evening
**When** Oleg opens Home on Tuesday
**Then** the slice is *Atomic Habits*, *Designing Data-Intensive Applications*, *A Philosophy of Software Design*, *Thinking in Systems*, *Refactoring*, all on the first row
**And** **Set as Up next** on *A Philosophy of Software Design* puts it second with focus on its spine, Catalog is still by Author, and in a fresh browser context only *Refactoring* moves, back to where its pause puts it (UX-DR121).

**Given** the changes above
**When** `npm run check` runs
**Then** no existing test changes (the Epic 18 gate names none for Story 18.3), and the storage-key leaves that visit Home keep their before-and-after reads.

## Epic 19: Read Books in a row

Oleg lines up Books to read one after another, mostly to learn a skill thoroughly, and sees the progress of the whole line: "group books in a reading pile and see the progress of the pile" (2026-12-18). A sequence is a name and an ordered list of Books. It only groups them: it never changes a Reading, the Main book or Up next, with one thing following from it, the fill of Up next after the Main book is finished. There is still only one Main book, and a Book is in at most one sequence. Story 19.1 builds the sequences, their two pages and adding from a Book's page, with progress in numbers. Story 19.2 draws the bar there and on Home, fills it at the finish and adds the pace calculator. Story 19.3 makes Up next follow the sequence. Story 19.4 gives agents the tools. 19.1 comes first; 19.2, 19.3 and 19.4 each build on it, in this order, and bookvie is complete and releasable after each (AR100).

**Gate:** per-epic quality gates (TR7), plus the plan's P0 risks green: Readings untouched (creating, renaming and removing a sequence, and adding, moving, reordering and removing its Books, leave every Book, Reading, the Main book and Up next as they were); backups (one from before Epic 19 restores with no sequences and its Up next counted as chosen by hand, sequences survive an export and restore, and no restore through an agent drops a sequence unnamed); one sequence per Book (a move is one commit, and a library with a Book in two sequences, or a missing Book in one, is refused at startup and on restore); never backwards (starting a re-read of a finished Book changes neither progress nor pages left); the fill (every row of the plan's section 3, with a paused, a never-started and a Side read Book displaced, and a parked standalone Book that stays); the flag (each writer of Up next sets it as AR97 says, and Set as Up next on a parked Book commits it). Existing tests, meaning those from before Story 19.1 (Epic 17 retro item 113), pass unchanged except these leaves, which pin what the epic changes (grepped and opened on 2026-12-18; Epic 15 retro item 104, Epic 16 retro item 110):
- **Stories 19.1 and 19.3, the schema version,** each moving the same pins by one (4 to 5, then 5 to 6) and adding its field: `backend/tests/helpers.py:414` (`EMPTY_LIBRARY`); `backend/tests/builder.py` (the empty document and `as_v3`, from which `as_v2` and `as_v1` follow, plus an `as_v4` and an `as_v5`; `up_next()` and a partial seed with an Up next Book count it as chosen by hand unless told otherwise, so every seeded Up next keeps today's behavior); `test_model.py:12` and `:52`; `test_store.py` (the Book golden bytes, the Hypothesis `_libraries` strategy, and the newer-version cases at `:339`, `:364` and `:385`); `test_store_commits.py:200` (the newer version); `test_migrations.py:262`, `:287`, `:368`, `:386` and `:405`; `test_favourite.py:100` (its version 4 asserts become the current version, and its "adds favourite and nothing else" check compares the step alone); `test_cli.py:711`, `:736` and `:741`. `test_model.py:23`'s Book and Reading field order and `helpers.py` `STORED_BOOK_KEYS` don't change: no Book field is added.
- **Story 19.1, contract and views:** `test_contract.py:289` (three new error codes) and `:335` (`OkResponse` gains `movedFrom`); `test_intent_routes.py:41` (`INTENT_ROUTES` gains the six routes); `test_views.py:84–157` (each `ShelfBook` gains `"sequence": None`); `test_book_view.py:46` (the same); `test_catalog_publisher.py:154` and `:155` (the `ShelfBook` field set); `frontend/src/api/views.test.ts` (the `BookDetailView` literal); `frontend/src/api/generated/schema.d.ts` is regenerated, never edited.
- **Story 19.1, restore wording:** `helpers.py:603` (`confirmation_text` takes the sequence names as an optional last argument, so its three callers in `test_agent_restore.py` don't change); `test_agent_restore.py:741` (its `RestorePreview`s carry an empty `sequencesAddedSince`; both sentences stay); `test_agent_restore_follow_ups.py:263` (the whole preview gains the field); `test_restore_skill.py:223`, `:243`, `:422` and `:423` ("No books, card notes or sequences were added since…", and the new field named); `frontend/e2e/restore.spec.ts:38` (the Backup dialog's line). `agent_client.py` `_parse_descriptions` learns to read Epic 19's lines, as it did Epic 17's.
- **Story 19.1, e2e:** Sequences joins the nav list in `app-shell.spec.ts:72`, `backup.spec.ts:74`, `card-notes.spec.ts:112`, `home.spec.ts:54`, `stats.spec.ts:54` and the banner snapshot at `update-notice-automate.spec.ts:214`; **Add to sequence** joins the action stack before **Add card note** in `book-states.spec.ts`'s eleven rows (`:52–163`) and in `side-reads.spec.ts:88`.
- **Story 19.1, the drag guard:** `frontend/scripts/copy.test.mjs:115` forbids `draggable`, `onDrag*` and `onDrop` anywhere in `src`. It gains an exception for the one file that holds the sequence list's drag (UX-DR130), in the shape of `FAVOURITE_GOLD`; the rule still covers every other file, and its known-bad sample (`:185`) stays.
- **Story 19.2:** `test_views.py:18` (`HOME_EMPTY` gains `"currentSequenceId": None`) and `frontend/src/api/views.test.ts:28` (the `HomeView` literal). No e2e leaf changes: no existing seed has a sequence, so Home shows no pane.
- **Story 19.3, besides the version pins:** `test_reading_state_machine.py:384` (Set as Up next on the current Up next is a no-op only when it was chosen by hand; the model gains the flag); `test_book_view.py:46` and the `BookDetailView` literal in `views.test.ts` (`upNextAfterFinish`, `upNextChosenByHand`); `frontend/src/lib/setUpNext.test.ts:24` (`detailOffersSetUpNext` reads more than the role; its four answers stay). The no-op leaves `test_set_up_next.py:73`, `test_agent_write.py:263` and `test_recent_edits.py:413` pass unchanged, because the builder's Up next counts as chosen by hand.
- **Story 19.4:** `agent_client.py`'s `AGENT_TOOL_NAMES` gains the six tools; `remove_sequence` joins the never-registered probes at `test_agent_mount.py:482`, `test_agent_write.py`'s `DESTRUCTIVE_TOOL_NAMES` and `test_agent_restore.py:675`.

**Results an earlier story asserts and a later one feeds** (Epic 18 retro item 120). Story 19.3's fill is a new input to two:
- **Which sequence Home shows** (Story 19.2). After a finish, 19.2's pane stays on the finished Book's sequence because of the visit (AR96). From 19.3 on, the filled Up next Book is in that same sequence, so `currentSequenceId` alone would keep it there too. So 19.2's leaves for the visit seed an Up next Book that is in another sequence and was set by hand, or finish the sequence's last Book, and its leaves for what Home shows once the visit ends seed Up next explicitly, never an empty one.
- **What is in Up next after a Main finish,** which also sets the second Book of Home's slice (Epic 18) and a row's "Up next" status (Story 19.1). No existing leaf has a sequence, so none is confounded. 19.1's and 19.2's leaves that finish a Main book of a sequence don't assert an empty Up next, nor "Not started" for the Book after it.

Story 19.3's ATDD re-reads 19.1's and 19.2's leaves for both results (`bmad-testarch-atdd`'s "Name the earlier leaves" fact). Stories 19.2 and 19.4 add no input to a result an earlier story asserts.

Checked and unchanged: the round trips (`test_full_data_round_trip.py`, `test_restore.py:315`), which seed through the builder; `test_restore_refusals.py`; `test_side_reads.py:103` and `side-reads.spec.ts:106` (whole-library comparisons that change only Side reads); `pause.spec.ts:265` (reads Pause and Mark finished only); `set-up-next.spec.ts:240`; `home-views.spec.ts:412` (lets any view read through); the Finish dialog descriptions (`update-page.spec.ts:262`, `side-reads.spec.ts:500`, `home-slice.spec.ts:725`, `stale-hand-offs.spec.ts:322`), which name a line only when a Book is pushed out; the Tab leaves on Catalog, Home, Backup and the update notice, none of which crosses the nav or Book detail's stack; `home.spec.ts:87` and `:420` (no progressbar); `test_restore_skill.py:523` and `test_dropbox_backup_guide.py:274`. Guards: no color or token is added, so `copy.test.mjs`'s red-hue rule and `app-shell.spec.ts`'s token comparison don't change, and the planned copy passes its shouting, greeting and praise rules. Plan: `reading-sequences-plan-2026-12-18.md`.

**Before Story 19.1:** plan step 0, the spine reconciliation of any unresolved "spine drift" entry in `deferred-work.md` (AGENTS.md → Architecture spine). All 186 entries were resolved on 2026-12-18.

**Mac checks:** none. Epic 19 is web UI in desktop Chrome, two stored fields, seven routes and six more tools on the MCP server Claude Code already uses; it needs nothing new from the Mac itself (no scheduler, system service, Keychain, fixed port, client feature or OS permission), so no story has a Mac check line (Epic 13 retro item 93).

**Out of scope:** Marathon, Weekend sprint, deadlines and pages per day to a date (PRD §6.2); a Purpose, notes, dates or a recap on a sequence; a Book in several sequences; a history of removed sequences; a Sequence filter in the Catalog and sequences in Stats; a tool that removes a sequence; a drag library, and drag and drop anywhere else; issue #9 (Edit a Reading), which comes after this epic; and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

### Story 19.1: Put Books in a sequence

As Oleg,
I want to line up Books in a named sequence, in the order I'll read them, and see in numbers how far through it I am,
So that I can follow a plan for learning something without keeping the list in my head.

**Requirements:** FR-32, FR-1, FR-22, FR-23, FR-24, FR-28, FR-30, NFR5, NFR6, AR86, AR87, AR88, AR89, AR90, AR91, AR92, AR93, AR94, AR99, AR100, UX-DR122, UX-DR123, UX-DR124, UX-DR125, UX-DR126, UX-DR127, UX-DR128, UX-DR129, UX-DR130, UX-DR131, UX-DR132, UX-DR133, UX-DR134, UX-DR135, UX-DR136, UX-DR137, UX-DR138, UX-DR146, UX-DR147, UX-DR148, UX-DR149. Not yet: the bar wherever these name it, the numbers under it and the pace calculator (Story 19.2).

**Accessible names (Epic 17 retro item 116):** probed on 2026-12-18 with axe's `label-content-name-mismatch` on a sketch of each control (a deliberately wrong name failed, so the probe works). No violation: "Resume Hard Conversations", "Start reading Rust Under the Hood", "Remove sequence SQL refresher", "Add Systems Programming Basics", "Move here Systems for Managers" and "Added Systems Programming Basics" start with their visible text; the three icon buttons have none. "More actions for Learn Rust" comes back as needing a person's check, not as a violation, because its "⋯" is `aria-hidden`. The radios are named "Learn Rust, 5 Books" by their own label.

**Acceptance Criteria:**

*Storage and the six intents*

**Given** a version 4 `library.json`, or a backup of one
**When** bookvie starts on it or restores it
**Then** it becomes version 5 with `sequences: []` and nothing else changed (AR86, NFR6)
**And** a library with sequences comes back the same from an export and restore, names, order and Books included (FR-22, FR-23).

**Given** a version 5 file with a repeated sequence id, a blank or untrimmed name, two names equal ignoring case, an id of a missing Book, a Book twice in one sequence, or a Book in two sequences
**When** bookvie starts on it, and when it is restored
**Then** each is refused both times, and the stored library isn't changed (AR86).

**Given** a library with a Main book, an Up next Book, a paused Book, a Side read and a finished Book
**When** each of the six intents runs on sequences holding them
**Then** every Book, Reading and Card note, the Main book, Up next and the Side reads are the same before and after, only `sequences` changes, and no Book's last touch changes, so Home's slice keeps its order (AR87, AR94, FR-24).

**Given** a Book in *Leadership*
**When** `add-to-sequence` puts it in *Learn Rust*, and when `create-sequence` is sent with it in `bookIds`
**Then** one commit takes it out of *Leadership* and puts it in the new place, and the answer's `movedFrom` names *Leadership*; with nothing moved, `movedFrom` is left out; a failed write leaves the Book in *Leadership* (AR88).

**Given** the refusals and no-ops AR88 lists
**When** each is sent
**Then** it answers the code, message and `fields` named there, checked in that order, and changes nothing; each no-op answers 200 and commits nothing; changing only the case of a sequence's own name is saved.

**Given** `reorder-sequence` with a Book missing, added or repeated against the sequence's Books now
**When** it is sent
**Then** it is 409 `sequence_changed` and the stored order stays; the same Books in another order are saved.

**Given** a Book in a sequence
**When** it is deleted from the library
**Then** it leaves its sequence in the same commit, the Books after it move up, and a sequence it leaves empty stays (AR87, FR-1).

*Counting and the view*

**Given** a sequence with a finished Book being re-read, a Book on its last page but not finished, a Book in progress, and one never started
**When** `GET /api/views/sequences` is fetched
**Then** they count all pages, all pages, the current page and 0; only the first is a finished Book; `percent` is rounded down; and `nextBookId` is the first unfinished Book, even when a later one was read early (AR89, AR90)
**And** starting that re-read changed neither `pagesRead`, `booksFinished` nor `pagesLeft`, and editing a Book's Pages changes the totals at the next fetch.

**Given** no sequences, an empty sequence, and one whose Books are all finished
**When** the view is fetched
**Then** they answer an empty list, zeros with `percent` and `nextBookId` null, and 100 with `nextBookId` null.

**Given** the catalog, home and book views
**When** they are fetched
**Then** each Book carries `sequence` with its id, name, place from 1 and Book count, or null (AR90); `api:gen` is run; and the existing tests the Epic 19 gate names for Story 19.1 change as it says, and no others.

*The Sequences page*

**Given** any page
**When** Oleg looks at the nav
**Then** **Sequences** is right after **Catalog**, and it is the current item on `/sequences` and on an open sequence (UX-DR122).

**Given** no sequences
**When** Oleg opens Sequences
**Then** it says "No sequences yet. Line up Books to read one after another." over the only **New sequence** button (UX-DR136).

**Given** a sequence for each row of UX-DR124's list: the Main book in it, a paused next Book, a never-started one, all finished (several Books and one), and no Books
**When** the page renders
**Then** the cards stand in creation order, each with its name link, "⋯", numbers line ("2 of 5 Books · 840 of 1,900 pages · 44%"; none when empty) and the line and button of the first row that matches
**And** **Start reading** and **Resume** open the Start dialog, which works as everywhere, and the title opens Book detail.

**Given** **New sequence**
**When** Oleg types " Learn Rust " and presses Enter
**Then** *Learn Rust* is saved trimmed, its empty page opens with focus in **Search titles**, and `status` says "Created *Learn Rust*." (UX-DR134)
**And** an empty name says "Name is required.", and *learn rust* when *Learn Rust* exists says "There is already a sequence named *Learn Rust*.", each in `alert` with the text kept and focus on **Name**.

**Given** **Rename** on a card's "⋯" or on the open sequence
**When** Oleg saves a new name, and then saves an unchanged one
**Then** the first says "Renamed to *Learn Rust well*." and keeps the sequence's place, the second closes the dialog and sends nothing, and focus returns to the opener both times.

**Given** **Remove sequence** on a card's "⋯", on a finished card and on the open sequence
**When** Oleg opens it and confirms
**Then** the dialog has UX-DR135's words for five Books, one Book and none, with focus on **Cancel**; the sequence goes, its Books and Readings stay, `status` says "Removed *Learn Rust*.", and focus goes where UX-DR148 says
**And** Cancel or Esc changes nothing, and a failed save shows its line inside the dialog.

*The open sequence*

**Given** *Learn Rust* with five Books
**When** Oleg opens it
**Then** the page has UX-DR126's order, title and `h1`, with "44%" and "2 of 5 Books finished · 840 of 1,900 pages" in the progress card, and no Back to top; with no Books it says "No Books in this sequence yet. Find one by its title under Add a Book." and has no progress card.

**Given** Books in every state UX-DR127 names
**When** the list renders
**Then** each row has its number, cover, title link, "author · N pages" and that status, ", on the side" included, and only the next Book's row has **Start reading** or **Resume**, none when it is the Main book.

**Given** *Ownership by Example* second in the list
**When** Oleg presses its **Move up** with the keyboard
**Then** it is saved, the list shows it first, `status` says "*Ownership by Example* is now Book 1 of 5.", and focus is still on that button, now `aria-disabled` and described "Already first." (UX-DR129)
**And** presses, drops and **Remove** made before the refetch settles do nothing (AR92).

**Given** the same list
**When** Oleg drags a row by its handle with the mouse
**Then** a line shows where it will land, nothing else moves, the drop sends one `reorder-sequence` and is announced as a Move is; a drop in the same place, outside the list, or after Esc sends and announces nothing (UX-DR130)
**And** the handle is no Tab stop, and `copy.test.mjs` allows drag code in that one file and still refuses it in every other.

**Given** a Book in the list
**When** Oleg presses its remove button
**Then** it leaves at once with no confirm, `status` says "*Ownership by Example* is out of *Learn Rust*.", and focus goes to the next row's button, else the previous row's, else **Search titles** (UX-DR131).

**Given** Add a Book
**When** Oleg types "rust"
**Then** the first 8 matches show in title order with "and 12 more. Type more of the title.", `status` counts them once typing pauses, no match says "No titles match “rust”.", and Esc clears the field (UX-DR132)
**And** **Add** puts the Book at the end, says "*Systems Programming Basics* is Book 6 of 6 in *Learn Rust*.", keeps the text and leaves focus on the button, now **Added**; a Book in *Leadership* shows "In *Leadership*" and **Move here**, and its sentence adds "Moved from *Leadership*."; a Book already here has no button.

*From a Book's page*

**Given** a Book in no sequence and one that is third of five in *Learn Rust*
**When** Oleg opens each
**Then** the first has **Add to sequence** and no place line; the second has the link "Book 3 of 5 in *Learn Rust*" and **Move to another sequence**; and their spines, tiles and names are as before (UX-DR138).

**Given** the dialog that button opens
**When** Oleg picks a sequence, or **New sequence** with a name, and confirms
**Then** it has UX-DR133's title, options and sizes, without the Book's current sequence and with nothing preselected; one save puts the Book at the end, or creates the sequence with it; the place line and button follow, `status` speaks the Add a Book sentences, and focus returns to the button
**And** confirming with nothing chosen says "Choose a sequence.", and with no sequence to choose the dialog opens on **Name**.

*Changed elsewhere, and failures*

**Given** *Learn Rust* open and a Book added to it in another tab
**When** Oleg moves or drops a Book
**Then** nothing is lost: `alert` says "The new order wasn't saved, because it doesn't match the Books in this sequence now." (amended 2026-12-20, Epic 19 retro item 131), the new list shows, and focus follows UX-DR137.

**Given** a sequence or a Book removed in another tab
**When** Oleg adds, moves, renames or removes something that needs it
**Then** the messages and outcomes are UX-DR137's, and the open sequence becomes "Page not found" only when a fetch that succeeded after the page opened lacks it (AR92).

**Given** a save that fails
**When** it was a move, a drop, a removal, an **Add** or a dialog
**Then** the couldn't-save line shows where UX-DR137 says, the list stays as saved, and typed text is kept.

*Restore and agents*

**Given** a library with *SQL refresher*, created after the backup was made, and *Learn Rust*, in both but renamed since
**When** a restore is previewed and confirmed through an agent
**Then** `preview_restore` answers `sequencesAddedSince: ["SQL refresher"]`, and the skill's preview and bookvie's question name it in UX-DR146's words, for every mix of books, card notes and sequences, with more than five names cut to "and N more" (AR91, FR-30)
**And** a backup from before Epic 19 names every sequence, the Backup page's dialog says "Your current books, readings, card notes and sequences will be replaced.", and `docs/dropbox-backup.md` says the same as the skill.

**Given** the two tools whose answers change in this story
**When** their descriptions are read
**Then** they are, word for word, as below, and `_parse_descriptions` reads them here (AR99):

- `get_book` **Description:** (replaces Story 12.2's) "One Book in full: its fields, tags, its role (main for the Main book, upNext, waiting for a paused Book, or null), whether it is a Side read, the sequence it is in with its place there (or null), its Readings, pages left, the user's measured pace, and its Card notes. Takes the Book's id from find_book."
- `preview_restore` **Description:** (replaces Story 13.1's) "Check a backup from list_local_backups without changing anything, and say what restoring it would lose: the backup's time and counts, the current library's counts, the titles of the Books added since, the number of Card notes added since and the names of the sequences added since. Show this to the user before you ask about restoring. A file bookvie can't restore is refused with the same reason as the Backup page."

*Look and checks*

**Given** the two pages and every dialog, in light and dark, under forced colors, and at 1024px
**When** they render and axe runs
**Then** they look as UX-DR125, UX-DR126, UX-DR128 and UX-DR147 say, each row's status moves to its own line in a narrow list, `tokens.css` is unchanged, and axe reports no violation
**And** `npm run check` passes.

**Given** Flow 18's library
**When** Oleg creates *Learn Rust*, adds its five Books, drags *Ownership by Example* to second place and starts Book 3
**Then** the page reads "2 of 5 Books finished · 680 of 1,900 pages", the Start dialog names the pause of *Hard Conversations*, and the failure path and the "tidying up" variant end as the flow says (UX-DR149).

### Story 19.2: See the sequence's progress

As Oleg,
I want to see a sequence as one bar, with a segment per Book in its own spine color, on its page and on Home, and to see how long the rest will take,
So that I can tell at a glance how far I've come, and watch the bar grow when I finish a Book.

**Requirements:** FR-32, FR-14, FR-15, AR90, AR93, AR95, AR96, AR100, UX-DR123, UX-DR124, UX-DR125, UX-DR126, UX-DR139, UX-DR140, UX-DR141, UX-DR142, UX-DR143, UX-DR147, UX-DR149

**Accessible names (Epic 17 retro item 116):** none to probe. The bar is a progressbar, not a control, named by its sequence; the pane's link shows its whole name; and the pace field keeps its label.

**Acceptance Criteria:**

*The bar*

**Given** *Learn Rust* with a finished Book, one in progress, one on its last page but not finished, and one not started
**When** its card and its open page render
**Then** each has one segment per Book, in order, as wide as its share of the pages, drawn as UX-DR139 says: full, filled to its page with the end line, full but keeping the unread outline, and empty
**And** a finished Book being re-read stays full, and only the open page has each Book's number under its segment.

**Given** a 60-page Book beside a 1,200-page one, and a sequence with more Books than fit at the minimum width
**When** the bar renders at 1024px and wider
**Then** the short Book is at least 16px wide, the crowded bar gives every Book an equal share and drops its numbers, and neither wraps nor overflows (UX-DR139).

**Given** the bar
**When** a screen reader or the keyboard reaches it
**Then** it is one progressbar named "Learn Rust", from 0 to 1,900 at 840, with "2 of 5 Books, 840 of 1,900 pages, 44%", and it has no Tab stop, hover or popover (UX-DR140); an empty sequence has none.

*How long the rest takes*

**Given** *Learn Rust* with 1,060 pages left
**When** Oleg opens it
**Then** "How long until…?" is there, always expanded, above Add a Book, prefilled with the measured pace when there is one; its result follows Book detail's rules, and "1,060 pages left" shows with or without a result (UX-DR141, FR-15)
**And** it takes `pagesLeft` from the view, so starting a re-read doesn't raise it; with nothing left it says only "Nothing left to read.", and an empty sequence has no calculator.

*Home's pane*

**Given** a Main book, an Up next Book, or neither, each in a sequence or not
**When** `GET /api/views/home` is fetched
**Then** `currentSequenceId` is the Main book's sequence, or with no Main book the Up next Book's, else null; a Main book in no sequence gives null even when the Up next Book is in one (AR95)
**And** `api:gen` is run, and the existing tests the Epic 19 gate names for Story 19.2 change as it says, and no others.

**Given** Home with a Main book that is third of five in *Learn Rust*
**When** it renders
**Then** the **Sequence** pane stands under the Main book card with the name as a link to the open sequence, "Book 3 of 5", the numbers line and the bar (UX-DR142)
**And** with no Main book and an Up next Book that is fourth, it says "Up next: Book 4 of 5"; and with `currentSequenceId` null there is no pane, placeholder or hint.

**Given** the `sequences` view still loading, failed with no data, or without that id
**When** Home renders
**Then** there is no pane and no message about it, and the rest of Home works as before (AR95).

*The finish*

**Given** *Async Rust in Practice*, the Main book and third of five, saved at p.372 of 400, and *Hard Conversations* from *Leadership* in Up next, set there by hand
**When** Oleg enters 400 on Home
**Then** while the Finish dialog is open the pane's numbers count the saved page ("2 of 5 Books · 1,080 of 1,900 pages · 56%") and the segment still stands at p.372 (UX-DR143, AR96)
**And** after **Done** the segment fills to full together with the spine, over the same 600 ms, the pane says "*Async Rust in Practice* finished" and "3 of 5 Books · 1,080 of 1,900 pages · 56%", and `status` adds "*Learn Rust*: 3 of 5 Books."
**And** the pane stays on *Learn Rust* although Up next is in *Leadership*.

**Given** the same dialog
**When** Oleg presses Cancel or Esc, or the page save fails, or the dialog can't open
**Then** the segment stops waiting at once and shows the page the view holds, with its unread outline, and nothing is announced as finished.

**Given** the Finish dialog opened by **Mark finished** on Home or on Book detail, or by **Update** with the last page already saved
**When** Oleg presses **Done**
**Then** the fill starts at the saved page, carried to Home as `fromPage`; when that is the last page, only the segment's edge changes; and starting a Book at its last page holds nothing (AR96).

**Given** reduced motion, and separately a re-read being finished
**When** Oleg presses **Done**
**Then** under reduced motion the segment is full at once, and for the re-read only the spine's ring plays and the count of finished Books stays.

**Given** the `sequences` view still loading after **Done**, and separately failed
**When** Home shows
**Then** focus moves as soon as the home view is in; the spine and segment wait at their starting fill and play together once both views have settled; after a failure the spine plays alone and the announcement leaves the sequence out (AR96).

**Given** the pane showing a finished Book's sequence
**When** Oleg leaves Home and returns, reloads, or starts a Book
**Then** the visit is over: the pane follows `currentSequenceId` and nothing replays
**And** after the last Book of a sequence is finished, the pane stays for the visit at "5 of 5 Books", and then goes unless `currentSequenceId` names a sequence.

**Given** a Side read or a paused Book of a sequence finished from its Book detail while another Book is Main
**When** Home is next opened
**Then** no segment plays and the pane follows `currentSequenceId`.

*Look and checks*

**Given** the card, the open sequence and Home's pane, in light and dark, under forced colors and at 1024px
**When** they render and axe runs
**Then** the bar is 20px tall on the card and Home and 28px on the open page, uses the same fills in both themes and UX-DR147's forced colors, `tokens.css` is unchanged, and axe reports no violation
**And** `npm run check` passes.

**Given** this story's tests for the visit
**When** they are written
**Then** each seeds Up next from another sequence, set by hand, or finishes the sequence's last Book, so that only the visit can keep the pane where it is, as the Epic 19 gate says (Epic 18 retro item 120).

### Story 19.3: Up next follows the sequence

As Oleg,
I want finishing a Book of a sequence to put the sequence's next Book in Up next, unless I chose another Book myself,
So that the next step is ready on Home and a Book I picked on purpose is never pushed aside.

**Requirements:** FR-7, FR-14, FR-32, FR-24, FR-28, NFR6, AR94, AR97, AR98, AR99, AR100, UX-DR144, UX-DR145, UX-DR149

**Accessible names (Epic 17 retro item 116):** none to probe. **Set as Up next** keeps its name, and its new hint is a description; the Finish dialog's line is text.

**Acceptance Criteria:**

*Chosen by hand*

**Given** a version 5 library, or a backup of version 5 or older, with a Book in Up next, and one with none
**When** bookvie starts on it or restores it
**Then** it becomes version 6 with `upNextChosenByHand` true for the first and false for the second, and nothing else changed (AR97, NFR6)
**And** a version 6 file that says true with no Up next Book is refused at startup and on restore.

**Given** each way Up next can change
**When** it happens
**Then** the flag is: true after **Set as Up next** in the app or `set_up_next` by an agent; false after a pause or a start puts the former Main book there, after the fill, and whenever Up next becomes empty, a deleted Book included; and unchanged by a start that leaves Up next as it is (AR97).

**Given** a Book that a start or a pause put in Up next
**When** `set-up-next` is sent for it, and then sent again
**Then** the first commits the choice and counts as that Book's touch, and the second is the no-op it is today.

*The fill*

**Given** *Rust 2*, the Main book in a sequence whose next unfinished Book is *Rust 3*
**When** Oleg finishes it
**Then** the same commit clears Main and leaves Up next as this table says (AR98, FR-14):

| Up next before the finish | Up next after it |
|---|---|
| Empty | *Rust 3*, not chosen by hand |
| A Book of a sequence, put there by a start, a pause or a fill | *Rust 3*, not chosen by hand |
| Any Book chosen by hand | The same Book, still chosen by hand |
| A Book in no sequence that a start or a pause put there | The same Book |
| A Book that a fill put there, in no sequence any more (amended 2026-12-19, Epic 19 retro item 126) | *Rust 3*, not chosen by hand |
| *Rust 3* already | *Rust 3*, its flag as it was |

**And** the next Book is the first unfinished one from the top, even when a later one was read early, and it keeps its paused Reading if it has one; nothing starts by itself.

**Given** a Main book in no sequence, or the last unfinished Book of its sequence
**When** Oleg finishes it
**Then** Up next stays as it was, never emptied.

**Given** the Book the fill replaces, with a paused Reading, as a Side read without one, and with neither
**When** the fill has run
**Then** it is in Waiting for you, still on the side, or back in the catalog only, as FR-7 says; it keeps its place in its own sequence and its Readings; and only the finished Book is stamped as touched (AR94).

**Given** a Book of a sequence that isn't the Main book
**When** it is finished, or the Main book is paused, edited or deleted instead of finished
**Then** nothing is filled (AR98).

**Given** a finish whose save fails
**When** Oleg looks at Home
**Then** neither the finish nor the fill happened.

**Given** the backend's reading state machine test
**When** it runs with sequences and the flag in its model
**Then** every step keeps Up next and the flag as the model says, and the invariants hold.

*What the app says*

**Given** *Async Rust in Practice* as Main and *Hard Conversations*, a Book of *Leadership* that a start put in Up next
**When** the Finish dialog opens, from Home or Book detail
**Then** above its buttons it says "*Rust Under the Hood* becomes Up next. *Hard Conversations* moves to Waiting for you.", or "stays on the side.", or "returns to the catalog.", as the Start dialog would word it, and the line is part of the dialog's description (UX-DR144)
**And** there is no line when Up next is empty, stays, or already holds the next Book.

**Given** the `book` view of any Book
**When** it is fetched
**Then** `upNextAfterFinish` holds the next Book and the Book it would push out, if any, for the Main book only, and null when Up next would stay; the same rule as the finish's decides it (AR98); and `upNextChosenByHand` is true only for an Up next Book chosen by hand.

**Given** a Book of a sequence that is Up next but wasn't chosen by hand
**When** Oleg opens its Book detail
**Then** **Set as Up next** is there with the hint "Keeps it Up next when you finish a Book of a sequence." (UX-DR145)
**And** pressing it says "*Hard Conversations* is Up next.", the button goes once the refetch shows the choice, and focus goes to the page's primary button; a later finish then leaves the Book there
**And** the button isn't offered for an Up next Book that was chosen by hand, or that is in no sequence and was put there by a start or a pause, nor in the Spine popover. A Book that a finish put there keeps the button and the hint once it is in no sequence (amended 2026-12-19, Epic 19 retro item 126).

**Given** a finish that fills Up next
**When** Home shows
**Then** the Main book card suggests the new Up next Book with **Start reading**, or **Resume** when it is paused, which has focus, and Home's slice starts with it (FR-14).

*Agents*

**Given** the three tools whose behavior or answers change in this story
**When** their descriptions are read
**Then** they are, word for word, as below (AR99):

- `get_book` **Description:** (replaces Story 19.1's, and the description test reads this one; amended 2026-12-19, Epic 19 retro item 126) "One Book in full: its fields, tags, its role (main for the Main book, upNext, waiting for a paused Book, or null), whether it is a Side read, whether it was chosen by hand as Up next, whether a finish put it there, the sequence it is in with its place there (or null), its Readings, pages left, the user's measured pace, and its Card notes. For the Main book, upNextAfterFinish says which Book finishing it would put in Up next and which it would push out; null means Up next would stay. Takes the Book's id from find_book."
- `finish_reading` **Description:** (replaces Story 12.3's; amended 2026-12-19, Epic 19 retro item 126) "Finish a Book's current Reading, or record a past finish for a Book never read, on finishedOn (YYYY-MM-DD, not in the future). purposeFulfilled is yes, partly or notYet, and rating is 1 to 5; send null for either when the user doesn't say. Finishing the Main book puts the next unfinished Book of its sequence in Up next, unless the Book there was chosen by hand, or is in no sequence and was put there by a start or a pause."
- `set_up_next` **Description:** (replaces Story 12.3's) "Choose the Book to read next: any Book except the Main book, including a finished one to re-read. It replaces the current Up next, which keeps its state. A Book chosen this way stays in Up next when the user finishes a Book of a sequence; to keep the Book already there, call this with its id."

*Earlier stories and checks*

**Given** the leaves of Stories 19.1 and 19.2 for what is in Up next after a finish and for which sequence Home shows
**When** this story's acceptance tests are written
**Then** each is re-read first, and any that the fill alone could now make pass is fixed before the build (Epic 18 retro item 120)
**And** the existing tests the Epic 19 gate names for Story 19.3 change as it says, and no others.

**Given** the changed Finish dialog and Book detail, in light and dark
**When** axe runs on each and `npm run check` runs
**Then** axe reports no violation and the check passes.

**Given** Flow 18 from step 4
**When** Oleg starts Book 3, which parks *Hard Conversations* in Up next, and finishes it from p.372
**Then** the dialog names the push-out, *Rust Under the Hood* is Up next and *Hard Conversations* waits; and in the "keeping the other book close" variant *Hard Conversations* stays, with no line in the dialog (UX-DR149).

### Story 19.4: Build a sequence with an agent

As Oleg,
I want an agent in Claude Code to line up Books in a sequence for me, and to change one when I ask,
So that I can turn "what should I read to learn Rust?" into a plan in bookvie without clicking each Book in.

**Requirements:** FR-28, FR-32, FR-24, AR87, AR88, AR90, AR94, AR99, AR100, TR8

**Accessible names (Epic 17 retro item 116):** none; the story changes nothing on screen.

**Acceptance Criteria:**

**Given** a client connected to `/mcp`
**When** it lists the tools
**Then** `list_sequences`, `create_sequence`, `rename_sequence`, `add_to_sequence`, `remove_from_sequence` and `reorder_sequence` are there, the list is exactly Story 19.3's plus these six, and each write tool's input schema equals its intent model's by alias (`sequenceId`, `name`, `bookId`, `bookIds`) (AR99).

**Given** no sequences, an empty one, and *Learn Rust* half read
**When** an agent calls `list_sequences`
**Then** it answers the `sequences` view as the route does: every sequence with its progress, pages left, next Book and Books in order (AR90).

**Given** one parametrized contract test over the five write tools
**When** each case sends the same input through the tool and through its route on two identical seeded libraries
**Then** both give the same stored `library.json`, apart from new ids, and the same answer, `ids.sequenceId` and `movedFrom` included, or the same refusal with its code, message and `fields`
**And** the cases include, where they apply: success; each no-op; a move out of another sequence; `sequence_not_found`, `book_not_found`, `sequence_name_taken` and `sequence_changed`; an empty name; a repeated id in `bookIds`; malformed input; and a failed write, which gives `couldnt_save` and leaves `library.json` unchanged (TR8).

**Given** five Books, one of them in *Leadership*
**When** an agent calls `create_sequence` with the name and all five ids
**Then** one commit saves *Learn Rust* in that order and the answer's `movedFrom` names *Leadership*; if one id isn't in the catalog, nothing is saved and no sequence is created.

**Given** an agent that read *Learn Rust* before Oleg added a Book to it
**When** it calls `reorder_sequence` with the old list
**Then** it is refused with `sequence_changed`, nothing changes, and calling `list_sequences` again gives it the list to retry with.

**Given** a library with a Main book, an Up next Book, a paused Book and a Side read
**When** an agent builds, renames and changes sequences holding them
**Then** no Book, Reading, pointer or last touch changes (AR87, AR94, FR-24).

**Given** Oleg has Sequences, an open sequence or Home open
**When** an agent changes that sequence and the window regains focus
**Then** the change shows, with no announcement.

**Given** the tool list
**When** a client calls `remove_sequence`
**Then** the call fails as an unknown tool and nothing changes, and the never-registered tests the Epic 19 gate names for Story 19.4 include it: only Oleg removes a sequence (FR-28).

**Given** the six descriptions
**When** the tools are registered
**Then** they are, word for word, as below, and `_parse_descriptions` reads them here:

- `list_sequences` **Description:** "The user's sequences: named lists of Books to read in a row, each with its Books in order, how many are finished, pages read and left, and the next Book to read (the first unfinished one). Call it before you change a sequence; the other sequence tools take its ids."
- `create_sequence` **Description:** (amended 2026-12-20, Epic 19 retro item 131) "Create a sequence: a name no other sequence has, and the Books' ids from find_book in reading order (an empty list makes an empty sequence). A Book can be in one sequence only, so a Book that is in another one moves here, and movedFrom names the sequence it left: check list_sequences first, and ask the user before you move a Book. Returns the new sequence's id. It starts no Reading and doesn't change Up next. But once the Book in Up next is in a sequence, finishing the Main book can replace it, unless it was chosen by hand: if the user wants it kept, call set_up_next with its id."
- `rename_sequence` **Description:** "Change a sequence's name. No other sequence may have the same name, ignoring case."
- `add_to_sequence` **Description:** (amended 2026-12-20, Epic 19 retro item 131) "Add a Book to the end of a sequence. A Book already in this sequence keeps its place: nothing changes, though the answer is still ok. A Book that is in another sequence moves here, and movedFrom names the one it left: ask the user before you move a Book. Use reorder_sequence to put it elsewhere in the order. It doesn't change Up next. But once the Book in Up next is in a sequence, finishing the Main book can replace it, unless it was chosen by hand: if the user wants it kept, call set_up_next with its id."
- `remove_from_sequence` **Description:** (amended 2026-12-20, Epic 19 retro item 131; amended 2026-12-23, deferred from Epic 19 retro item 131) "Take a Book out of a sequence. If the Book isn't in this sequence, nothing changes, though the answer is still ok. The Book, its Readings and its Card notes stay in the library. The sequence stays too, even when it is empty: only the user can remove a sequence, in the app. If a finish put the Book in Up next, finishing the Main book can still replace it: if the user wants it kept, call set_up_next with its id."
- `reorder_sequence` **Description:** (amended 2026-12-20, Epic 19 retro item 131) "Change the order of a sequence's Books. Send every id in the sequence once, in the new order. If the ids aren't exactly the Books in the sequence now, it is refused with sequence_changed: call list_sequences again and redo the order."

**Given** the changes above
**When** `npm run check` runs
**Then** it passes, and the existing tests the Epic 19 gate names for Story 19.4 change as it says, and no others.

## Epic 20: Let finished Books step back

Oleg wants the eye on what's left to read: "I want to see finished books grayed and with a rectangle stamp "Finished" banked on them (over cover)" (2026-12-21). Finished Books fade wherever they appear, and the unread outlines stand out. A finished spine keeps its hue, paler, toward the wall. A finished cover goes gray, with a navy FINISHED stamp on its own paper, and the tiles' ribbon is retired. Re-reading inks a Book's color back in up to its percentage. A finish fills the spine in full color, then fades it with the ring. Nothing new is stored: the look follows from the Book's Readings (AR101, AR110). Story 20.1 sends the facts the look reads, fades every spine and segment, and changes the finish moment. Story 20.2 grays and stamps the big covers (Catalog tiles, Book detail, the Main book card) and retires the ribbon. Story 20.3 does the same for the 44×64 thumbnails with the mini stamp. They come in this order, and bookvie is complete and releasable after each (AR109): after 20.1 covers are still drawn as is, with the ribbon on tiles; after 20.2 the thumbnails are still drawn as is.

**Gate:** per-epic quality gates (TR7), plus: the look comes only from `finished` and `percent` through `lib/finishedLook` (AR102), with a leaf per surface for a finished Book, a re-read at its percentage, a re-read at 0% (no line) and a re-read queued in Up next (no re-ink); the faded fill is the `color-mix` toward the theme's wall in light and dark, and the label strip, its label, `spine-edge` and a typeset plate stay at full strength; Card note boxes, the open box strip, Change color's swatches, the From cover dot and the "X of Y finished" meter stay at full color or unchanged (AR110); accessible names don't change, and the stamp and the gray are `aria-hidden`; nothing animates on load (`app-shell.spec.ts:242`). Existing tests, meaning those from before Story 20.1 (Epic 17 retro item 113), pass unchanged except these leaves, which pin what the epic changes (grepped and opened on 2026-12-21; Epic 15 retro item 104, Epic 16 retro item 110). Each line's detail, what it asserts now and what it must assert, is in `epic-20-test-leaves-2026-12-21.md`:
- **How to read a faded fill:** Chromium reports a `color-mix()` background as `color(srgb r g b)`, never `rgb()` (probe, 2026-12-21), so a leaf asserts a faded fill against a probe element styled with the same `color-mix`, or from pixels, never as an `rgb()` string. Helpers that parse `rgb()` or find a fill by its exact Spine color learn the faded form: `e2e/tile-marks.ts` `rgbOf`, `e2e/sequence-bar.ts` `segmentsOf`, `fillsOf` and `paintOf`, `home-sequence-follow-ups.spec.ts` `recordPaneFrames`, `e2e/stats.ts` `thumbnailLook`, `e2e/typeset-covers.ts` `typesetOf`. A new `rgb()` constant in `e2e/library.ts` must join `library-colors.spec.ts:57`'s map, so faded expectations live elsewhere.
- **Story 20.1, backend views:** `test_views.py:421` (`mainBook` gains `"finished": True`), `test_up_next.py:287` (`upNext` gains `"finished": False, "percent": 29`), `test_sequences.py:655` (the row gains `"percent": 0`), `test_book_view.py:46` (`"percent": None`), `test_stats_finishes.py:193` (`"percent": None`) and `:41` `FINISH_KEYS` (which also feeds `:189`, `:299` and `:301`; `percent` is declared with no default, so it stays required in OpenAPI and `schema.d.ts`). `frontend/src/api/generated/schema.d.ts` is regenerated, never edited.
- **Story 20.1, `get_stats`'s description** (AR108): `test_stats_finishes.py:347` points at `story_descriptions("20.1")` instead of Story 17.1's (its helper at `:315–320`, its name at `:323` and the docstring at `:15–16` follow); `backend/tests/agent_client.py` `_parse_descriptions` reads Story 20.1's line as replacing Story 17.1's (generalizing `_EPIC_19_STORIES` at `:162`, applied at `:243–247`); Story 17.1's line in this file stays exactly as it is. The text is in `backend/bookvie/agent/read_tools.py:158–168`.
- **Story 20.1, unit literals:** `frontend/src/api/views.test.ts:126` (the `BookDetailView` literal gains `percent`) and `frontend/src/lib/sequences.test.ts:33` (the `SequenceBook` factory gains `percent`); their assertions don't change.
- **Story 20.1, static spines and segments:** `bookcase.spec.ts:87`, `bookcase-details.spec.ts:151`, `book-detail.spec.ts:415` (its Edit panel's Spine color value stays full), `spine-popover.spec.ts:249` and `:300` (their swatch checks stay), `home-slice.spec.ts:268` (a re-read Main book is faded and re-inked to 12% with the line, no longer full color), `sequence-bar.spec.ts:76` and `:314` (a finished segment faded, a re-read one re-inked from the left; `:314`'s forced-colors half stays `CanvasText`).
- **Story 20.1, the finish moment:** `e2e/finish-moment.ts` `isFill` tells the fill (`height`) from the fade. `finish-moment.spec.ts:87`, `:223` (reduced motion: lands faded at once), `:375`, `:416`, `:457` (forced colors: the read spine keeps its own fill, so it ends faded; Oleg, 2026-12-21) and `finish-moment-follow-ups.spec.ts:58` (dark) end faded, not in full color; `finish-moment.spec.ts:197` and `:563` and `finish-moment-follow-ups.spec.ts:150` (a re-read fills its re-ink, from `fromReinkPercent` or the `book` view's percent, then fades; no longer the ring only); `finish-moment-follow-ups.spec.ts:107` (one fill and one fade); `:192` (the paused clock pins only that filling ends on `transitionend`; the hold and the fade follow the ring).
- **Story 20.1, Home's Sequence pane:** `e2e/sequence-bar.ts` `recordSegmentMotion` tells the fill (`width`) from the fade. `home-sequence.spec.ts:175`, `:254`, `:283` (reduced motion lands faded; a re-read's spine and segment re-inks fill from 93%, then fade), `:314` (`:334`'s check while waiting becomes "an outline filled to its start"), `:358`, `:397`; `home-sequence-follow-ups.spec.ts:156`, `:200`, `:226` (both runs), `:437`, `:462` (both runs), `:511` (a re-read waits faded, re-inked at 93%, then both re-inks fill and fade), `:532`, `:564`, `:622`, `:659`, `:686`; `home-sequence-automate.spec.ts:80`, `:108`, `:130`, `:155`. `home-sequence-follow-ups.spec.ts:346` still passes, but only through the 93% re-ink, so it is renamed and pins the re-ink.
- **Story 20.1, tokens:** a new leaf pins `tokens.css`'s `--finished-*` and `--finished-stamp-*` against DESIGN.md's `components.finished` and `components.finished-stamp`, as `card-note-boxes.spec.ts:563` does for its component, because `app-shell.spec.ts:40`'s `designTokens()` reads only `colors`, `typography`, `rounded` and `spacing`.
- **Story 20.2, the ribbon retired:** `e2e/tile-marks.ts` (`RIBBON`, the ribbon fields of `TileLook`, `marksOf` returning `{ stamp, bar }`) and `e2e/typeset-covers.ts` (`belowRibbon`, the exact `sideFill`, `boxFacts.texts`, which now holds the stamp's `FINISHED`, and plate detection, which can lock onto the stamp's paper of the same color) change with it. `catalog-tile-marks.spec.ts:141`, `:240`, `:260`, `:295`, `:354`, `:382` (the bar and hairline halves stay), `:492`, `:527`, `:585`, `:613`; `catalog-tile-marks-automate.spec.ts:133`, `:188`, `:253` (the bar half stays), `:305`, `:321`, `:343`, `:385`; `catalog-typeset-covers.spec.ts:81`, `:184`, `:223`, `:270` (Book detail's coverless finished Good Omens is a stamped placeholder), `:314`, `:351`; `catalog-typeset-covers-automate.spec.ts:107`, `:149` (whether `LARGE_TEXT`'s user rule may enlarge the stamp's word), `:192`, `:217`, `:249`, `:279`, `:322`; `favourite-star.spec.ts:239` (the link's first `svg` is now the stamp; the star sits top left, above the stamp and the wash). `catalog-tile-marks.spec.ts:179` passes only while the stamp comes before the caption in DOM order.
- **Story 20.3, thumbnails:** `stats-finished.spec.ts:136` (Dune's and Piranesi's typeset thumbnails faded, plate full, mini stamp) and `sequences-follow-ups.spec.ts:551` (GROUND's). `e2e/stats.ts` `thumbnailLook` and `stats-finished-automate.spec.ts` `typesetLook` find the box and the plate by position and fill, so the finished-cover layer keeps the `img` (or the typeset box) the outermost 44×64 filled element and the plate its first filled child.

**New leaves, not edits:** no existing test covers the List glyph, the Spine popover's status glyph, the legend's "finished" swatch, a re-read Main book card cover, Book detail's cover of a finished Book, a stamped no-cover placeholder, a `Cover` whose picture fails, a finished or re-read Up next thumbnail or the empty card's finished suggestion, and there are no `useFinishMoment` or `HomePage` unit tests. Each story that ships one of these adds its leaves.

**Results an earlier story asserts and a later one feeds** (Epic 18 retro item 120): none in this epic. Each story draws the look on surfaces no earlier story of the epic draws it on, and 20.2 and 20.3 add no input to the finish moment or to a spine. The shared parts are fixed in 20.1 (the facts, `lib/finishedLook`, the tokens) and only read later. The one shared component is `components/Cover`: 20.2 gives it the load state and placeholder fallback at both sizes but draws the finished look only at `main`, so 20.3's leaves for the `thumb` size start from a `Cover` whose unfinished behavior 20.2 didn't change. Stories 20.2's and 20.3's ATDD still re-read the earlier stories' leaves for the cover hosts they touch (`bmad-testarch-atdd`'s "Name the earlier leaves" fact).

Checked and unchanged: Card note boxes and the open box strip keep the full color, and their seeds include finished Books (`card-note-boxes.spec.ts:315` and `:563`, `open-box.spec.ts:60` and `:211`, `open-box-automate.spec.ts:85`); Change color's swatches and the From cover dot (`spine-popover.spec.ts:206`, `:428`, `:508`, `:634`, `:667`, `cover.spec.ts:441`); the names and the meter (`book-states.spec.ts:278`, `catalog-tiles.spec.ts:126`, `stats-finished.spec.ts:46`, `bookcase.spec.ts:166`, `home-slice.spec.ts:300`); `bookcase.spec.ts:440` (read and unread fills still differ: 1.83 and 1.55); the never-finished Main fills in `home-slice.spec.ts`; `cover.spec.ts`, `home.spec.ts:163` and `up-next.spec.ts:440`, as long as the load state keeps the `img` named and sized; `catalog-tiles.spec.ts:235` (a never-read Dune keeps `filter: none`). Watch, per the inventory: the fade must be over when the ring is gone, or `finish-moment.spec.ts:125` and `:329` record a replay; a finish seen without a visit draws the segment faded with no transition (`home-sequence-follow-ups.spec.ts:383`, `:754`, `home-sequence-automate.spec.ts:224`); a re-ink's full-color image copy has `alt=""` or `aria-hidden`, or `getByRole('img', { name: 'Cover of …' })` and `stats-finished.spec.ts:73`'s `img[alt=""]` count break. Backend guards on stored data don't move: no stored field, `SCHEMA_VERSION` stays 7, and the golden bytes, `STORED_BOOK_KEYS` and the Hypothesis strategies are unchanged. Guards: navy `#2F4A6D` passes `copy.test.mjs`'s red-hue rule (hue about 214°, saturation about 0.40), and the word FINISHED isn't copy; `app-shell.spec.ts:40` doesn't read `components`, so master isn't red today; the axe runs on stamped Stats rows (`stats-finished.spec.ts:512`) and on Book detail (`book-detail.spec.ts:535`) are re-run. Plan: `finished-books-fade-plan-2026-12-21.md`.

**Before Story 20.1:** every "spine drift" entry in `deferred-work.md` is resolved (the last four on 2026-12-21, in the FR-33 spine update), and every Epic 19 retro item due before Epic 20 is done.

**Mac checks:** none. Epic 20 is CSS, an SVG and five view fields in desktop Chrome; it needs nothing new from the Mac itself (no scheduler, system service, Keychain, fixed port, client feature or OS permission), so no story has a Mac check line (Epic 13 retro item 93).

**Out of scope:** a cover that fills with color during a first reading, and a re-read badge (PRD Later; dropped); a stamp on spines, sequence segments or Card notes; a fade on Card note boxes or the open box strip; any change to the "X of Y finished" meter; a new legend item for a re-ink; and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

### Story 20.1: Finished spines step back

As Oleg,
I want every finished Book's spine and sequence segment to fade toward the wall, re-inked up to my percentage while I re-read it, and a finish to fill in full color before it fades,
So that the eye goes to what's left to read, and finishing still feels like an event.

**Requirements:** FR-33, FR-24, FR-14, FR-32, NFR6, AR101, AR102, AR103, AR106, AR107, AR108, AR109, AR110, UX-DR150, UX-DR151, UX-DR157, UX-DR159, UX-DR160, UX-DR161, UX-DR162, UX-DR163, UX-DR164, UX-DR165, UX-DR166, UX-DR167

**Accessible names (Epic 17 retro item 116):** none to probe. Spines, glyphs, the legend and the sequence bar keep their names ("*Dune*, finished", "finished, re-reading, 12%"); the fade and the re-ink are drawn, not named.

- `get_stats` **Description:** (replaces Story 17.1's, and the description test reads this one) "Books and pages finished, overall or for a period given as from and to dates (YYYY-MM-DD, both or neither), with every finish behind them, newest first: the Book's id, title and first author, the finish date, the pages that finish added, and its rating. A finish's percent is how far the Book's current re-read has got, not that finish's, and null when the Book isn't being read again."

**Acceptance Criteria:**

*The facts*

**Given** a seeded library with a finished Book re-read as the Main book at p.40 of 330, a finished Book in Up next not yet started, a never-read Book in Up next, and finished Books in a sequence and in the Stats finished list
**When** the `home`, `book`, `sequences` and `stats` views are fetched
**Then** `mainBook` carries `finished`; `upNext` carries `finished` and `percent`; every `SequenceBook` carries `percent`; the `book` view carries a top-level `percent` equal to `currentReading.percent`, and `null` without a current Reading; and every finish in `stats` carries `percent`, the Book's current Reading's, not the finish's (AR101)
**And** `finished` comes from `domain/sequences` `is_finished` and `percent` from `domain/progress`, `null` without a current Reading, with `ShelfBook`'s names and meanings; `HomeUpNext` gets no `spineColor`; the new fields have no default, so they are required in OpenAPI.

**Given** the same library
**When** it is saved and reloaded
**Then** nothing stored changes: `library.json`'s bytes, its `schemaVersion` (7) and the golden files are the same as before (AR101)
**And** `api:gen` is run, `schema.d.ts` is regenerated and not edited, and the existing tests the Epic 20 gate names for Story 20.1 change as it says, and no others.

**Given** an agent connected over MCP
**When** it lists the tools
**Then** `get_stats` has the description above and `get_home`, `get_book`, `list_sequences` and `get_stats` return the new fields as the views carry them; no tool or intent changes (AR108).

*One derivation, one fade*

**Given** `lib/finishedLook`
**When** it is called with `(false, 40)`, `(true, null)`, `(true, 0)` and `(true, 12)`
**Then** it gives nothing; faded and stamped with no re-ink; faded and stamped with no re-ink; and faded and stamped, re-inked to 12 (AR102)
**And** no surface reads `role`, `currentPage`, `pagesRead` or the Readings for the look.

**Given** `tokens.css`
**When** it is compared with DESIGN.md's `components.finished` and `components.finished-stamp`
**Then** every `--finished-*` and `--finished-stamp-*` property is there, character for character, all in this story, and a new leaf pins them (AR106, UX-DR157)
**And** the fade lives in `components/finished.module.css` as `color-mix(in srgb, var(--spine-color) …, var(--color-shelf-wall))` by the fade token; no component writes a fade, a wash, a rotation or the navy, and no fill uses `opacity` or a `filter` (AR103).

*Spines*

**Given** a finished *Dune* with no current Reading, in light and in dark
**When** the Catalog's Bookcase and Home's slice render
**Then** its spine is filled with its color mixed 50% toward that theme's `shelf-wall`, keeping its hue, and the label strip, its label and `spine-edge` stay at full strength (UX-DR150, UX-DR166)
**And** its name is unchanged, and a finished Book in Up next is faded with the Up next marker.

**Given** a finished Book re-read as the Main book at 12%, another paused at 40%, another re-read at p.0, and another in Up next not yet started
**When** the Bookcase renders
**Then** the first is faded above and its full color fills from the plank to 12%, ending in the 2px `reink-line`, with the Main-book marker; the second is re-inked to 40% with the paused marker; the third and fourth are faded with no re-ink and no line (UX-DR151, AR102).

**Given** the List view's mini spine glyph, the Spine popover's status glyph and the bookcase legend's "finished" swatch for a finished Book, re-read or not
**When** they render
**Then** each is faded only, never re-inked, and the legend has no item for a re-ink (UX-DR159).

**Given** a finished Book whose spine is faded
**When** Oleg opens Change color, Book detail's color line, a Card note box or the open box strip, or reads the "X of Y finished" meter
**Then** the swatches, the From cover dot, the color line's swatch, the box front and the strip show the full color, and the meter is unchanged (AR110, UX-DR163).

**Given** forced colors
**When** the Bookcase renders
**Then** a read spine keeps its own fill, faded, and re-inked on a re-read with the line in `CanvasText`, with a `CanvasText` edge (UX-DR164).

*Sequence segments*

**Given** *Learn Rust* with a finished Book, a finished Book re-read at 13%, a Book on its last page but not finished, and a Book in progress
**When** its card, its open page and Home's Sequence pane render, in light and dark
**Then** the finished Book's segment is faded toward `shelf-wall`, even on a `surface` card, with the read edge all round; the re-read one is full color from the left to 13%, ending in `reink-line`, faded beyond, and still counts all its pages; the full-but-unfinished one keeps its unread outline; and under forced colors finished segments stay `CanvasText` (UX-DR160, UX-DR164).

*The finish moment*

**Given** the Main book at p.192 of 330, never finished, third of five in *Learn Rust*
**When** Oleg enters 330 on Home and presses **Done**
**Then** the spine fills with its full color from its fill to the top over about 600 ms ease-out with the highlight ring; the ring holds about 600 ms at full; then it fades over about 600 ms and the spine fades with it to the finished fade, where it stays (UX-DR161, AR107, NFR6)
**And** the Book's segment in the pane fills to full over the same 600 ms and fades in step, and the header line, meter and announcement are unchanged.

**Given** a finished Book re-read as the Main book at p.96 of 240, faded and re-inked to 40%
**When** Oleg enters 240 on Home and presses **Done**, and separately presses **Mark finished** on its Book detail
**Then** the re-ink fills from 40% to the top in full color with the ring, then fades with it, and its segment does the same with its re-ink; the header says "Finished *Thinking in Systems* again." and the meter doesn't change (UX-DR162)
**And** the 40% is `fromReinkPercent`, captured when the last-page save is sent from the home view's `mainBook.percent`, or from the Finish dialog's `book` view, and carried in `Hold` and `FinishedState` beside `fromPage` and `fromPercent` (AR107).

**Given** reduced motion
**When** Oleg finishes a Book, first time or re-read
**Then** the spine and its segment land faded at once, and the ring turns on and off without a transition (AR107).

**Given** the `sequences` view still loading after **Done**
**When** Home shows
**Then** a first finish waits as an outline filled to its start, and a re-read waits faded with its re-ink at `fromReinkPercent`; spine and segment play together once both views have settled, and the pane keeps the moment until it is settled (AR107).

**Given** a finished Book's moment, and separately a Book finished from another tab, after a reload, or with the `sequences` view failed
**When** Home is shown again, or first shows that finish
**Then** nothing replays: the spine and segment are drawn faded at once, with no transition, and nothing animates on load (`app-shell.spec.ts:242`)
**And** `useFinishPhase`'s stages are `from`, `filling`, `full`, `fading` and `settled`, and one function maps a stage to what the spine and the segment show.

**Given** the changes above
**When** `npm run check` runs
**Then** it passes, and the existing tests the Epic 20 gate names for Story 20.1 change as it says, and no others.

### Story 20.2: Finished covers go gray and stamped

As Oleg,
I want a finished Book's big cover to go gray with a FINISHED stamp on it, on the Catalog tiles, Book detail and the Main book card, re-inked while I re-read it,
So that I can tell finished Books from the rest at a glance, with one mark instead of the ribbon.

**Requirements:** FR-33, FR-25, FR-21, AR104, AR105, AR109, AR110, UX-DR152, UX-DR153, UX-DR154, UX-DR155, UX-DR157, UX-DR158, UX-DR159, UX-DR164, UX-DR165, UX-DR166, UX-DR167

**Accessible names (Epic 17 retro item 116):** none to probe. Tile links, the favourite star, Book detail's "Cover of *Dune*" and the Main book card keep their names; the stamp, the gray, the wash and the re-ink copy are `aria-hidden` or `alt=""`.

**Acceptance Criteria:**

*Catalog tiles*

**Given** a finished *Dune* with a picture cover, a finished *Good Omens* with no cover, and a finished *Middlemarch* whose cover file fails to load, in light and in dark
**When** the Catalog's Tiles render
**Then** *Dune*'s visible cover is gray (`cover-filter`) under a 20% wash of that theme's `shelf-wall`, with its hairline; *Good Omens*' typeset cover is filled with its color faded as a spine's, its plate, title and author at full strength and its plate's 34px top kept, not gray or washed; *Middlemarch* gets the same faded typeset cover (UX-DR152, UX-DR153, UX-DR166)
**And** each carries the full FINISHED stamp, turned −12deg and centered on the visible cover, above the wash, the same in both themes; on a short, wide cover it may overhang the cover (UX-DR155).

**Given** a finished Book with a picture cover, re-read at 12%, and a finished typeset Book re-read at 40%
**When** the Tiles render
**Then** the picture shows in full color below 12% of the visible cover (0% at its bottom edge) and gray and washed above, with `reink-line` across the visible cover's width; the typeset cover is full `spineColor` below 40% and faded above; each keeps the stamp and shows the reading bar at the same percentage (UX-DR152, UX-DR153, UX-DR158)
**And** at 0% there is no re-ink and no line.

**Given** a finished Book's tile whose cover is still loading
**When** the cover loads
**Then** nothing is drawn over the box while it loads, and the gray, the wash and the stamp appear with the cover at once and never move (AR104, UX-DR155).

**Given** the ribbon
**When** this story ships
**Then** it is gone: its code in `pages/CatalogTiles`, its rules in `CatalogTiles.module.css`, its `--catalog-tile-ribbon-*` lines in `tokens.css` and the comments that cite it; no tile shows both marks or neither (AR109, UX-DR158)
**And** the favourite star stays at the cover box's top left, drawn above the stamp and the wash, and the Tab order is still the tile link, then its star.

*Book detail and the Main book card*

**Given** a finished Book with a picture cover, one with no cover, and one whose cover file fails to load
**When** its Book detail renders, and when it is the Main book on Home
**Then** the picture cover is gray, washed and stamped; the no-cover placeholder is unchanged but carries the stamp; and the failed picture falls back to the placeholder, stamped (UX-DR154, AR104)
**And** `components/Cover` has the load state `CoverThumb` and `CatalogTiles` have, at both its sizes: nothing is drawn over a picture until it has loaded, and its `img` keeps its name and size while loading.

**Given** *Thinking in Systems*, finished and re-read as the Main book at p.96 of 240
**When** Home renders
**Then** the Main book card's cover is re-inked to 40%, full color below a thin `reink-line` and gray above, with the stamp still on (UX-DR167)
**And** the re-ink's full-color copy has `alt=""` or is `aria-hidden`, so the cover has one named image.

**Given** a Book never finished, with a cover, at Book detail, on the Main book card and on the Tiles
**When** they render
**Then** its cover has no filter, no wash and no stamp, and opacity 1, as before; and the 44×64 `Cover` in Up next is drawn as before (Story 20.3 gives it the mini stamp).

*Shared rules*

**Given** `components/FinishedCover` and `components/FinishedStamp`
**When** a big cover is drawn finished
**Then** one layer draws it for `Cover` and `CatalogTiles`, inside a frame that hugs the visible cover, with a treatment per kind (picture, typeset, placeholder) and the host passing its load state in; the stamp is an inline SVG with its geometry (`viewBox`, rules, the word's `textLength`) fixed in the component and its colors and font from the `--finished-stamp-*` tokens (AR104, AR105).

**Given** forced colors
**When** the Tiles, Book detail and Home render a finished Book
**Then** the stamp keeps its `Canvas` paper and `CanvasText` rules and word and never vanishes; a picture's gray and wash stay as drawn and its re-ink line is `CanvasText`; a typeset cover is `Canvas` with a `CanvasText` border; the reading bar and hairline are as before (UX-DR164).

**Given** the Tiles and Book detail with finished Books, in both themes
**When** axe runs
**Then** it finds no new violation; the stamp adds no name or role, and names are unchanged (AR110, UX-DR165)
**And** nothing animates on load (`app-shell.spec.ts:242`), and covers that a finish turns gray are gray at once wherever they are next drawn.

**Given** the changes above
**When** `npm run check` runs
**Then** it passes, and the existing tests the Epic 20 gate names for Story 20.2 change as it says, and no others.

### Story 20.3: Finished thumbnails get the mini stamp

As Oleg,
I want the small 44×64 covers of finished Books, in Up next, the empty Main book card's suggestion, the Stats finished list and a sequence's rows, gray or faded with a small FINISHED stamp,
So that finished Books look the same everywhere they appear, down to the smallest cover.

**Requirements:** FR-33, FR-16, FR-32, AR104, AR105, AR110, UX-DR152, UX-DR153, UX-DR154, UX-DR156, UX-DR159, UX-DR164, UX-DR165, UX-DR166

**Accessible names (Epic 17 retro item 116):** none to probe. Up next, the suggestion's button, the Stats rows' `aria-label` and the sequence rows' title links keep their names; thumbnails stay `alt=""` or `aria-hidden`, and the mini stamp adds no name or role.

**Acceptance Criteria:**

*Home*

**Given** a finished Book in Up next, not yet started, with a picture cover, and separately one with no cover and one whose cover file fails to load
**When** Home renders with a Main book (the Up next pane), and with none (the empty card's suggestion)
**Then** the picture thumbnail is gray under the 20% `shelf-wall` wash with the mini stamp and no re-ink; the no-cover placeholder is unchanged but carries the mini stamp; and the failed picture falls back to the placeholder, stamped (UX-DR152, UX-DR154, UX-DR156)
**And** a finished Book paused at 40% and in Up next is re-inked to 40% with `reink-line`, and a never-finished Up next Book's thumbnail is drawn as before.

*The Stats finished list*

**Given** finishes in the chosen range of a Book with a picture cover, a Book with no cover, a Book whose cover file fails to load, and a Book finished last year and now re-read at 12%
**When** the Stats finished list renders, in light and in dark
**Then** every thumbnail carries the mini stamp: the picture gray and washed; the missing and the failed covers the typeset cover with its fill faded toward that theme's `shelf-wall` and its plate at full strength, holding no text; and every row of the re-read Book, the earlier finish's included, re-inked to 12%, because `percent` is the Book's current Reading's (UX-DR153, UX-DR159, UX-DR166, AR101)
**And** each row still has one cover image, and the row's name is unchanged.

*Sequence rows*

**Given** *Learn Rust*'s open page with a finished Book with a picture cover, a finished Book with no cover, a finished Book re-read at 13%, and a Book never finished
**When** its rows render
**Then** the first is gray, washed and mini-stamped; the second is a faded typeset cover with the mini stamp; the third is stamped and re-inked to 13%; and the fourth is drawn as before (UX-DR159).

*The mini stamp*

**Given** `components/FinishedStamp` at `mini`
**When** it is drawn on a 44×64 thumbnail
**Then** it uses the `--finished-stamp-mini-*` tokens (5.5px word, 0.06em spacing, 1px paper padding, 1px rules, `2px 2px 1px` word padding, no halo), turned −12deg and centered on the visible cover, the same in both themes, and it shows at every size (UX-DR156)
**And** it scales with the thumbnail as an SVG, so the browser's minimum font size can't enlarge the word.

**Given** a finished Book's thumbnail whose cover is still loading
**When** it loads
**Then** nothing is drawn over it while it loads, and the gray, the wash and the mini stamp appear with the cover at once (AR104)
**And** the `img`, or the typeset box, stays the outermost 44×64 filled element and the plate its first filled child, so the finished layer doesn't take the box's place.

*Shared rules*

**Given** forced colors
**When** the thumbnails of finished Books render
**Then** the mini stamp keeps its `Canvas` paper and `CanvasText` rules and word; a picture's gray and wash stay as drawn and its re-ink line is `CanvasText`; a typeset thumbnail is `Canvas` with a `CanvasText` border and a `Canvas` plate, and the cover hairline stays (UX-DR164).

**Given** the Stats finished list and Home with finished Books, in both themes
**When** axe runs
**Then** it finds no new violation, and the stamp adds no name or role (AR110, UX-DR165)
**And** nothing animates on load (`app-shell.spec.ts:242`).

**Given** the changes above
**When** `npm run check` runs
**Then** it passes, and the existing tests the Epic 20 gate names for Story 20.3 change as it says, and no others.

## Epic 21: Use bookvie on my phone

Oleg wants bookvie on his Galaxy A34: "i will host bookvie and want to access it using my samsung galaxy a34 mostly; so ui need a correct render" (2026-12-24). Four jobs come first there: log a page, make a note, read notes, look up a Book. Every other page is usable, not optimized. The desktop doesn't change. This reverses a founding Won't, on purpose. There is one set of pages and one condition, `(width < 1024px) and (pointer: coarse)`; CSS does the rearranging, and nothing on the server changes (AR111, AR112, AR125). Story 21.1 brings the condition, the bottom bar and More, Home, one column on every page, and Back for "⋯" and the Spine popover. Story 21.2 makes the card note and the pile full screen. Story 21.3 opens Catalog in Tiles, puts the filters in a sheet and rearranges Book detail. Story 21.4 makes New book and Edit book full screen and finishes Sequences, Stats and Backup. They come in this order, and bookvie is complete and releasable after each (AR124): until its story lands, a panel, the pile or the filter row works on the phone in its desktop form. The split is four stories, not the plan's three (Oleg, 2026-12-25), so AD-25's "with Catalog" for New book, Edit book and Tags reads as Story 21.4.

**Gate:** per-epic quality gates (TR7), plus: no page scrolls sideways at 360px, 412px or held sideways (860 × 340), on a library with long titles; each of the four jobs is done from start to finish by tapping at 412 × 760; dark theme and forced colors hold; no overlay adds a history entry; a flip of the condition loses no typed text; every `@media` rule under `src/` about width or pointer uses the one condition (AR111); and each story's check on the A34 is done and recorded in its spec. Existing tests, meaning those from before Story 21.1 (Epic 17 retro item 113), pass unchanged with one exception (grepped on 2026-12-25; Epic 15 retro item 104, Epic 16 retro item 110):
- **Story 21.3, the Catalog view's default** (AR121): `frontend/src/lib/catalogView.test.ts:23`, `:25`, `:33` and `:56`, in three tests, expect `'bookcase'` for a missing value, junk and a storage that throws; they expect `null`, and the test names and comments that say "falls back to Bookcase" follow. The stored-choice, write and order assertions stay. The desktop's fallback to Bookcase stays pinned in e2e by `bookcase.spec.ts:503` and `catalog-tiles-automate.spec.ts:248` and `:259`, unedited.
- **No existing e2e spec is edited.** The suite runs with a mouse, and no spec sets `hasTouch` or `isMobile`, so the condition never matches there, not even in the leaves that narrow the window: `app-shell.spec.ts:312` (800px, sideways scroll), `home-slice.spec.ts:145`, `:398`, `:443`, `:506` and `home-recency.spec.ts:140` (900px), `update-notice-automate.spec.ts:87` and `card-notes-pile-keys.spec.ts:414` (360px). No spec looks for the pile inside `main`, so its new host is free to be outside it. A story that finds it must edit an e2e spec is changing the desktop: it stops for Oleg's decision.
- **Config, not a test:** `playwright.config.ts` gains the `phone` project, and `chromium` ignores `e2e/phone-*.spec.ts` (AR122).

**Guards checked** (Epic 16 retro item 110): no new color, so `copy.test.mjs`'s red-hue rule has nothing new to judge; drag code stays only in `components/SequenceList.tsx`, hidden on the phone by CSS; no hover-only rule; `app-shell.spec.ts:40` reads only `colors`, `typography`, `rounded` and `spacing`, so the new `--phone-*`, `--bottom-bar-*`, `--bottom-sheet-*` and `--full-screen-header-*` lines don't move it, and Story 21.1 adds a leaf that pins them. `boundaries.test.mjs` still holds (no `data-testid`, no native-disabled control). No stored field: `SCHEMA_VERSION`, the golden bytes, the Hypothesis strategies, `schema.d.ts` and the agent tools don't move.

**Results an earlier story asserts and a later one feeds** (Epic 18 retro item 120):
- **Which view Catalog shows on the phone** (21.1's sideways-scroll sweep, fed by 21.3's Tiles default): with no stored view, 21.1's Catalog leaf would check Bookcase before 21.3 and Tiles after it. So 21.1's sweep stores each of the three views itself, and only 21.3's own leaves start with nothing stored.
- **What a press opens on the phone** (fed by 21.2, 21.3 and 21.4): 21.1's leaves that open a card note, the pile, New book or Book detail's actions assert only that they open, fit the window and close, never their desktop form.
- Each later story's ATDD re-reads the earlier `phone-*.spec.ts` leaves for the results it feeds (`bmad-testarch-atdd`'s "Name the earlier leaves" fact).

**Before Story 21.1:** done. No "spine drift" entry in `deferred-work.md` is open, every Epic 20 retro item is done, and AGENTS.md, the README, NFR2 and NFR3 name Chrome for Android on the phone (commit `959ee38`).

**Mac checks:** none (Oleg, 2026-12-25). The checks on the A34 use Chrome's USB port forwarding (AR123). If it doesn't work when Story 21.1 is checked, that story stops for Oleg's decision; nothing is worked around, and no server listens on a network.

**Out of scope:** hosting, login and any public address (their own plan, D9); Samsung Internet, other phones and tablets; swiping in the pile; dragging on the phone; wider spines; a setting for the layout; behavior only Safari or Firefox shows (AGENTS.md → Supported browser). Plan: `phone-layout-plan-2026-12-24.md`.

### Story 21.1: Log a page from my phone

As Oleg,
I want bookvie to fit my phone, with a bottom bar and the page field on Home's first screen,
So that I can log the night's page in bed with one hand.

**Requirements:** FR-34, FR-10, NFR2, NFR3, NFR4, AR111, AR112, AR113, AR114 (the links), AR115, AR116, AR117 ("⋯", Spine popover), AR118 (the host), AR119 (the viewport), AR120, AR122, AR123, AR124, AR125, UX-DR168, UX-DR169, UX-DR170, UX-DR171, UX-DR172, UX-DR173, UX-DR174, UX-DR175, UX-DR189, UX-DR190, UX-DR191 (steps 1 to 3)

**Accessible names (Epic 17 retro item 116; probed with axe `label-content-name-mismatch` on 2026-12-25):** the bar's items (hidden icon, visible label), "⋯" ("More actions") and "×" ("Close") pass. The card notes button's name is its text.

**Acceptance Criteria:**

*When the layout applies*

**Given** `lib/phoneLayout`
**When** the window is 412px or 860px wide with touch as the main pointer, 800px wide with a mouse, or 1100px wide with touch
**Then** the phone layout applies in the first two only, live as the window changes, with no setting, user-agent check or server field (AR111, UX-DR168)
**And** a `check:api` test fails on an `@media` rule under `src/` with any other width or pointer condition, and on other code that asks `matchMedia` about either; `SequenceList.module.css`'s container query passes.

**Given** `tokens.css`
**When** it is compared with DESIGN.md's `components.phone`, `bottom-bar`, `bottom-sheet` and `full-screen-header`
**Then** every property is there under its `--` prefix, all in this story, and a new leaf pins them (AR113).

**Given** the built `index.html` and the shell's markup, in either layout
**When** they are read
**Then** the viewport tag keeps `width=device-width, initial-scale=1.0` and adds `interactive-widget=resizes-content`, so the page shrinks above the phone's keyboard (AR119)
**And** each page has one version of its content in the DOM: only one `nav` "Main" is rendered, and nothing is drawn twice with one copy hidden (AR112).

**Given** a card note half typed on Home and an unsaved page number
**When** the window grows past the condition and shrinks back
**Then** the panel is still open, both texts are there, and nothing was remounted; an open More sheet closes (AR115).

*Every page fits*

**Given** a library with long titles, authors, tags, sequence names and a Purpose
**When** Home, Catalog (each of its three views stored in turn), Book detail, Card notes (Boxes, List and one Book), Sequences, an open sequence, Stats, Backup and the not-found page render at 360px, 412px and 860 × 340
**Then** none scrolls sideways, each is one column with 16px page padding, long titles wrap, and a chart that doesn't fit scrolls inside its own box (UX-DR169, FR-34)
**And** buttons and fields are 48px tall, every other control on Home used to log a page is at least 44px high, and spines are still 28px wide.

**Given** any dialog, menu, panel or the Spine popover, still in its desktop form
**When** it opens at 360 × 640
**Then** it is at most the window's width minus 32px, or the window's width for a side panel, never taller than the window; its content scrolls and its buttons can be reached (UX-DR189).

*The bottom bar and More*

**Given** any page on the phone
**When** it renders
**Then** the `nav` "Main" is a fixed 64px bar with Home, Catalog, Card notes and the button More, each an icon over its label, in place of the top nav; it comes after the page in Tab order, and Skip to content is still first (UX-DR170)
**And** the current link has `aria-current="page"` and the accent color, weight and top line; Book detail marks Catalog; on Sequences, an open sequence, Stats and Backup, More looks active with `aria-current="true"`.

**Given** the bar
**When** Oleg taps More
**Then** a modal `dialog` "More" rises above the bar with Sequences, Stats, Backup and the Theme toggle, More has `aria-expanded="true"`, and the current page's link has `aria-current="page"` (UX-DR171)
**And** a link closes the sheet, opens its page and focuses its `h1`; a theme applies at once and leaves the sheet open; "×", a tap outside or Esc closes it with focus back on More (UX-DR172).

**Given** the top nav, the bar and the More sheet
**When** their code is read
**Then** all three render one list of links in `components/AppShell`, with `StatsNavLink`'s rule kept in each, and More is built on `components/BottomSheet`, which adopts the live regions while open (AR114, AR116).

**Given** a page scrolled to its end, with Back to top shown
**When** Oleg looks at the last control
**Then** the bar covers neither; Back to top sits above the bar, a focused field scrolls clear of it, the Spine popover places itself above it, and the finish moment counts a spine behind it as out of view (AR120).

**Given** the phone's page top
**When** Home and any other page render, on the real app and on a development server, with and without the update notice
**Then** Home shows the wordmark at the left and the date at the right on one line; other pages start with their `h1`; the notice is a full-width band above; and the DEV pill follows the wordmark on Home and the heading in More (UX-DR174).

*Home*

**Given** a Main book at p.246 of 616 with 4 card notes, an Up next, two waiting Books, a sequence and a Side read
**When** Home renders at 412 × 760
**Then** the page field and Update are on the first screen, and the order, in the DOM too, is Main book card, Up next, Waiting for you, Sequence pane, On the side, bookcase slice with its meter (UX-DR175)
**And** the card shows the 88 × 132px cover beside "Main book", the title and author, "⋯" at the top right, the percentage and "p.246 of 616", the gauge, the page row, the re-entry line, then **Add card note** and "4 card notes" side by side; that button reads "1 card note" for one and "See card notes" for none, and its name is its text.

**Given** that Home
**When** Oleg taps the field, types 271 and taps Update
**Then** the gauge moves to 44% and the card reads "p.271 of 616", with nothing scrolled (UX-DR191, NFR4)
**And** the field has `inputMode` numeric, so the number keyboard opens; 2711 shows "Page must be between 0 and 616." under the field, keeps the typed value and saves nothing.

**Given** no Main book, and separately an empty library
**When** Home renders
**Then** the empty card with its Up next suggestion, "Last export", and the empty shelf with **New book** each fit the one column.

*Back*

**Given** the "⋯" menu or the Spine popover open on the phone
**When** Esc is pressed (the emulated Back)
**Then** it closes through its `CloseWatcher`, by the same function the desktop's Esc runs, focus goes back to its opener, the page stays, and no history entry was added or used; its own Escape handler does nothing meanwhile (AR117, AR116)
**And** on the desktop no `CloseWatcher` is created and Esc works as before.

**Given** a flow that ends with a finish on Home
**When** the finish moment plays on the phone
**Then** it plays once, as on the desktop, and opening and closing More or "⋯" never replays it (AR116).

*Look and tests*

**Given** dark theme, and separately forced colors
**When** Home, the bar and the More sheet render
**Then** they use the existing dark tokens; under forced colors the bar and sheet have a `CanvasText` edge and the active item keeps its line; axe finds nothing new (UX-DR190).

**Given** the pile's host
**When** the shell renders, in either layout
**Then** it is always there, outside `main` and before the bar, and the desktop pile looks and behaves as before (AR118).

**Given** the changes above
**When** `npm run check` runs
**Then** it passes with the new `phone` project (412 × 760, touch) running only `e2e/phone-*.spec.ts`, and no existing test is edited (AR122).

**Check on the A34, by hand (AR123), recorded in the story's spec:** the phone opens the `--dev` server over USB; the phone layout applies upright and sideways (write down both CSS widths and the display-size setting); the page row and Update are on the first screen; the number keyboard opens and covers neither the field nor Update; the bar sits above the keyboard, with room left when sideways; Back closes More, "⋯", the Spine popover and a dialog, and with nothing open goes back a page.

### Story 21.2: Make and read card notes on my phone

As Oleg,
I want a card note and the pile to fill the phone's screen, with their buttons clear of the keyboard,
So that I can keep an idea the moment I have it, and read my notes anywhere.

**Requirements:** FR-34, FR-17, FR-18, FR-19, AR115, AR116, AR118, AR119, UX-DR169, UX-DR173, UX-DR176, UX-DR177, UX-DR178, UX-DR179, UX-DR180 (Search card notes), UX-DR190, UX-DR191 (step 4)

**Accessible names (Epic 17 retro item 116):** "×" ("Close") passed the probe of 2026-12-25; **Cancel**, **Save note**, **Previous** and **Next** are named by their text. The pile's `dialog` keeps the desktop's name, "Card notes pile, *Title*", though its header shows "Card notes" over the title; a dialog's name isn't covered by the rule.

**Acceptance Criteria:**

*The card note*

**Given** Home with the Main book at p.271
**When** Oleg taps **Add card note**
**Then** the panel fills the screen with no scrim and no bottom bar: a 64px header that stays put with **Cancel** left, "Card note" in the middle and **Save note** right; Note fills the height left, with Page (271) and **Add another** on one line under it, and the cursor in Note (UX-DR176, UX-DR177)
**And** it is the desktop's component with the same role, name, rules, messages and focus; only its buttons moved, and **Save note** submits its one form (AR119).

**Given** two typed lines
**When** Oleg taps **Save note**
**Then** the note is saved, Home is back with focus on **Add card note**, `status` says "Card note saved.", and the card notes button reads one more, "5 card notes" (UX-DR191)
**And** with **Add another** on, the panel stays open, as on the desktop, with the count of notes saved shown.

**Given** a save that fails, and separately a missing Note or a bad Page
**When** Oleg taps **Save note**
**Then** "Couldn't save. Your data wasn't changed." shows directly under the header and is announced, from the live-region slot still inside the dialog, and the text stays; a field error shows at its field, which takes focus (AR119, NFR5).

**Given** a card note opened with **Edit**
**When** the panel shows
**Then** it has the same header with "Edit card note", no **Add another**, and **Delete** after the fields, which asks to confirm as on the desktop (UX-DR177).

**Given** typed text in the panel
**When** Oleg presses Back (Esc in emulation) or **Cancel**
**Then** the panel closes without asking and the page is where it was (UX-DR173)
**And** when the window flips past the condition and back instead, the text is still there (AR115).

**Given** the Page field
**When** it takes focus
**Then** the full keyboard opens, since Page also takes a range such as 12-14 (AR119).

*The Card notes page*

**Given** several Books with notes
**When** Card notes renders at 360px and 412px
**Then** in order come the `h1`, Search card notes with its label above the field and no placeholder, the view toggle at full width, the count line, and the boxes one per row at the page's width, with cards at 80% of the box, centered; the box's height, pile, pill, lift and fade are the desktop's (UX-DR178, UX-DR180)
**And** the search, the box links, the page-ref chips, **Edit** and "Go through as a pile" are at least 44px high.

**Given** a search on the shelf
**When** Oleg opens a box with matches and goes back
**Then** the search text goes into the box and comes back, as on the desktop, and the chosen view is remembered in this browser.

*The pile*

**Given** a Book with 12 notes
**When** Oleg opens its pile
**Then** it fills the screen above the bar: "Card notes" with the title under it, "×", one card filling the height left, Order, then **Previous**, "1 of 12" and **Next**, the two buttons 56px tall; a long note scrolls inside its card (UX-DR179)
**And** the content, order and announcements are the desktop's, and a swipe does nothing.

**Given** the open pile
**When** its element is examined
**Then** it is the desktop's component in the shell's host, opened with `show()` and `closedby="closerequest"`, with no `aria-modal`; `main` and the header are `inert` and don't scroll; it and the bar stack above everything in `main`; and Tab goes from the pile to the bar and back (AR118).

**Given** the open pile
**When** Oleg closes it with "×" or Back (Esc)
**Then** the page is where it was and focus goes to the last viewed note's **Edit** if shown, else "Go through as a pile", never to `body` (AR118)
**And** the desktop still opens the pile with `showModal()`.

**Given** the open pile
**When** Oleg taps Home, Catalog or Card notes in the bar, or More
**Then** the pile closes first, without its focus return or scroll; then the page opens with focus on its `h1`, or the More sheet opens; `main` and the header are no longer `inert` (AR118).

**Given** the pile open while the window flips past the condition
**When** it is then closed
**Then** it stays as it was opened until then, and nothing is left `inert` (AR118).

*Look and tests*

**Given** dark theme, forced colors and the window held sideways
**When** the panel, the pile and Card notes render
**Then** nothing scrolls sideways, the panel's fields scroll under its header, and axe finds nothing new (UX-DR190).

**Given** the changes above
**When** `npm run check` runs
**Then** it passes, with a phone leaf for each of the two jobs from start to finish (make a note, read notes), and no test from before Story 21.1 is edited.

**Check on the A34, by hand (AR123), recorded in the story's spec:** with the keyboard open, the cursor line, **Cancel** and **Save note** are visible, upright and sideways; Back closes the keyboard first, then the panel; Back closes the pile and leaves the page; the bar works while the pile is open.

### Story 21.3: Find a Book on my phone

As Oleg,
I want Catalog to open as covers, with one Filters button, and a Book's page in one column,
So that I can find a Book by its cover and check its details in a few taps.

**Requirements:** FR-34, FR-4, FR-20, FR-25, FR-31, AR114, AR115, AR116, AR121, UX-DR169, UX-DR172, UX-DR180 (Search titles), UX-DR181, UX-DR182, UX-DR183, UX-DR184, UX-DR186, UX-DR190, UX-DR191 (step 5 and the variant)

**Accessible names (Epic 17 retro item 116; probed on 2026-12-25):** "Filters · 2" is its own text; "Publisher, 1 selected" over the visible "Publisher" and "1" passes; the "‹ Catalog" link, named "Catalog" with "‹" hidden, passes; "⋯" passes. A tile's name keeps the desktop's builder ("*Dune*, finished, favourite") over a caption that is now the title alone, so the name still starts with its visible text; typeset covers keep the exclusion the Catalog specs already have.

**Acceptance Criteria:**

*Catalog*

**Given** a browser with no stored Catalog view, with junk stored, and with storage that throws
**When** Catalog opens on the phone and on the desktop
**Then** the phone shows Tiles and the desktop Bookcase, and nothing is written; `readCatalogView` returned `null` (AR121, UX-DR181)
**And** a stored Bookcase or List wins on the phone, and only a view Oleg picks is written.

**Given** Catalog on the phone
**When** it renders
**Then** in order, in the DOM too, come the `h1` with **New book** at its right, Search titles (label above, no placeholder) with **Filters** beside it, the view toggle at full width as Tiles · List · Bookcase, the books, then the library meter and "How long until…?" (UX-DR181, UX-DR180)
**And** the filter row and the Sort select aren't on the page.

**Given** Tiles at 360px, 412px and 860px wide
**When** it renders
**Then** there are three equal columns upright and as many as fit sideways, never fewer than three, 12px and 18px apart; the caption is the title alone on one line, cut with an ellipsis; the gray, the stamp, the re-ink and the reading bar are the desktop's (UX-DR182).

**Given** a starred and an unstarred Book in Tiles and in List
**When** they render on the phone
**Then** the starred one shows its star as a mark, not a button, the other shows none, a tap on the cover or row title opens the Book, and the tile's name still ends ", favourite"; a List row stacks title, author, then the rest (UX-DR182).

*Filters*

**Given** Catalog with no filter on, and separately with Unread and Manning on
**When** the button renders
**Then** it reads and is named "Filters", and "Filters · 2"; Sort doesn't count (UX-DR183).

**Given** Oleg taps **Filters**
**When** the sheet opens
**Then** a modal `dialog` "Filters" covers the bar and stops 70px below the top, with Sort and its direction toggle, Favourites, Status, Type, then Language, Tag and Publisher as rows with `aria-expanded` that unfold 44px checkbox rows in place, with no scroll inside them (UX-DR183)
**And** the values, their order and counts and the AND/OR rules come from the desktop's `lib/catalogFilter` lists and `CatalogPage`'s one state; a closed row with a value picked is named "Publisher, 1 selected".

**Given** the open sheet
**When** Oleg taps **Unread**, opens **Publisher** and ticks Manning
**Then** the page behind filters at each tap, `status` says "N books match.", and the fixed button at the bottom reads "Show 18 books", or "Show 1 book" or "Show 0 books", counting Search titles too (UX-DR184, UX-DR191)
**And** that button is never disabled; it closes the sheet, focus goes to **Filters**, and 18 covers show.

**Given** filters on
**When** Oleg taps **Clear filters** in the sheet
**Then** every filter goes off, Sort stays, the sheet stays open and focus goes to **Favourites** (UX-DR184)
**And** when Oleg closes the sheet on "Show 0 books" and taps "Clear filters" beside "No books match these filters.", the books come back and focus goes to **Filters**.

**Given** the open sheet
**When** it is closed by "×", a tap outside or Back (Esc), or the window flips past the condition
**Then** the sheet closes and the filters stay on (AR115, UX-DR172).

*Book detail*

**Given** an unread Book, the Main book, a paused Book and a finished Book, each with card notes
**When** Book detail renders at 412px
**Then** a "‹ Catalog" link comes first, then one column of cards: the first with a 112 × 168px cover beside the title, author, status and star, the state's primary at full width when there is one, and **Add card note** with a square "⋯" beside it; then the desktop's right column, one card each, "Details" first with one fact per row, and card notes one per row (UX-DR186)
**And** the star, those buttons and the link are at least 44px high.

**Given** "⋯" on Book detail
**When** it opens
**Then** it lists every other action that applies, in the desktop's order, **Delete** last, from the same list the desktop's buttons read, each with its label, hint and disabled reason: at three Side reads, **Mark as Side read** is `aria-disabled` with "Up to 3 side reads." (AR114, UX-DR186).

**Given** each action in that menu
**When** its dialog or panel is cancelled
**Then** focus goes to "⋯" (AR114)
**And** when a one-tap action fails, its line shows in the one slot under that row and is announced, focus stays on "⋯", and nothing changed; when it succeeds, focus and `status` are the desktop's.

*Look and tests*

**Given** Catalog in Tiles on the phone
**When** Oleg types "release" and taps the cover of *Release It!*
**Then** Book detail shows 376 pages and the 2018 edition, and Back returns to Catalog (UX-DR191).

**Given** dark theme, forced colors and the window held sideways
**When** Catalog, the Filters sheet and Book detail render
**Then** nothing scrolls sideways, the sheet has a `CanvasText` edge under forced colors, and axe finds nothing new (UX-DR190).

**Given** the changes above
**When** `npm run check` runs
**Then** it passes; `catalogView.test.ts` changes as the Epic 21 gate says, and no other test from before Story 21.1 is edited.

**Check on the A34, by hand (AR123), recorded in the story's spec:** three tiles across at the phone's real width; the Filters sheet scrolls, and its button stays in view; Back closes the sheet and "⋯" and leaves the page; Search titles isn't covered by the keyboard.

### Story 21.4: Do everything else on my phone

As Oleg,
I want to add and edit a Book, and use Sequences, Stats and Backup, on my phone,
So that I never have to wait for the desktop to finish something.

**Requirements:** FR-34, FR-1, FR-16, FR-22, FR-23, FR-32, AR115, AR116, AR117 (Tags), AR119, UX-DR173, UX-DR176, UX-DR185, UX-DR187, UX-DR188, UX-DR190

**Accessible names (Epic 17 retro item 116; probed on 2026-12-25):** **More details** is named by its text. Its field names stand on a line outside the button, tied to it with `aria-describedby`: with them inside a button labeled "More details", axe reports `label-content-name-mismatch`. **Move up** and **Move down** keep the desktop's names ("Move up *Dune*") on icon buttons with no visible text.

**Acceptance Criteria:**

*New book and Edit book*

**Given** Catalog on the phone
**When** Oleg taps **New book**
**Then** the panel fills the screen with **Cancel**, "New book" and the save button in a 64px header that stays put, no "×", no scrim and no bar; the first screen has Title, Author(s), Pages and Edition side by side, Publisher, then Language and Type side by side, labels above fields; then **More details**, closed, with its field names under it (UX-DR176, UX-DR185)
**And** Tab order follows what is seen, number fields open the number keyboard, and it is the desktop's `SidePanel` with only its buttons moved (AR119).

**Given** the form
**When** Oleg taps **More details**
**Then** Subtitle, ISBN, Year, Finished on, Tags, Cover and Spine color unfold with `aria-expanded="true"`; closing it hides them with `hidden`, so a chosen Cover file is still shown when it opens again (AR115)
**And** in Edit book it starts open when any of those fields has a value, else closed.

**Given** a save with a bad ISBN while **More details** is closed
**When** the check fails
**Then** **More details** opens, then focus goes to ISBN with its message (UX-DR185)
**And** a save that fails shows its line directly under the header and announces it, keeping every value; a likely duplicate opens the same dialog as on the desktop (AR119, NFR5).

**Given** the Tags suggestions open
**When** Oleg presses Back (Esc in emulation)
**Then** only the suggestions close, through their `CloseWatcher`, and the panel and its text stay; a second Back closes the panel without asking (AR117, UX-DR173).

**Given** Book detail
**When** Oleg chooses **Edit** in "⋯", then saves or cancels
**Then** the menu closed before the panel opened, and focus goes to "⋯" when the panel closes (UX-DR186).

**Given** a half-filled form with a Cover chosen
**When** the window flips past the condition and back
**Then** every value and the Cover are still there (AR115).

*Sequences*

**Given** an open sequence of five Books
**When** it renders at 360px and 412px
**Then** its side column is under the list, each row's buttons are under its text, no drag handle shows, and nothing can be dragged (UX-DR187)
**And** **Move up** and **Move down** reorder with the desktop's announcements and focus; adding, starting and removing a Book, and creating, renaming and removing a sequence, all work by tapping.

*Stats*

**Given** 24 months of finishes
**When** Stats renders at 412px
**Then** the bars scroll inside their own box, which opens at the latest bar, and the page doesn't scroll sideways; a bar that takes focus scrolls into view (UX-DR188)
**And** tapping a bar narrows the finished list as on the desktop, and Custom dates, the range picker and the list fit the column.

*Backup*

**Given** Backup on the phone
**When** Oleg exports, and separately restores a file through its dialog
**Then** both work in one column, with the same warnings, confirmation and messages as on the desktop (UX-DR188).

*Look and tests*

**Given** dark theme, forced colors and the window held sideways
**When** both panels and the three pages render
**Then** nothing scrolls sideways, the panels' fields scroll under their header, and axe finds nothing new (UX-DR190).

**Given** the changes above
**When** `npm run check` runs
**Then** it passes, and no test from before Story 21.1 is edited beyond the one the Epic 21 gate names.

**Check on the A34, by hand (AR123), recorded in the story's spec:** a Book added with a photo as its Cover; the save button and the focused field clear of the keyboard; Back closes the Tags suggestions, then the panel; a file chosen for Restore and an Export downloaded on the phone, both with the development library.
