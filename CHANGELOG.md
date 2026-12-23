# Changelog

All notable changes to bookvie are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

Nothing yet.

## [2.7.0] - 2026-12-23

### Added

- Finished Books step back, so the ones still to read stand out: a finished spine keeps its hue but fades toward the wall, in the bookcase, the list and a sequence's bar. A Book's spine color itself stays as you chose it (Epic 20).
- A finished Book's cover turns gray and carries a navy FINISHED stamp, on the tiles, the Book page, Home, Sequences and the Stats list, small thumbnails included. A Book without a cover fades like its spine (Epic 20).
- Reading a finished Book again brings its color back up to the page you've reached, on its spine, its cover and its sequence segment. The stamp stays (Epic 20).

### Changed

- The FINISHED stamp replaces the bookmark ribbon on the catalog's tiles (Epic 20).
- When you finish a Book, its spine fills in full color as before, then fades (Epic 20).
- The `get_stats` agent tool says how far the current re-read of a finished Book has got (Epic 20).

### Fixed

- The Rename dialog shows a sequence name that an agent saved with line breaks on one line, instead of running its words together.
- Set as Up next on a Book's page no longer says the Book is Up next when another tab changed that in the meantime, nor says so later.
- The `remove_from_sequence` agent tool says that finishing the Main book can still replace a Book that a finish put in Up next, and how to keep it there.

## [2.6.0] - 2026-12-20

### Added

- Line up Books to read one after another in a sequence, such as a plan for learning Rust: the new Sequences page lists them, and each has its own page, where you add, reorder and remove its Books. Reorder by dragging, or with Move up and Move down. A Book is in one sequence at most; adding it to another moves it, and bookvie says so (Epic 19).
- Add a Book to a sequence from its Book page, which then shows its place, such as "Book 3 of 5 in *Learn Rust*" (Epic 19).
- See how far through a sequence you are: one bar with a segment per Book in its spine color, the Books finished and the pages read, and "How long until…?" for the pages left (Epic 19).
- Home shows the sequence of the Main book, or of the Up next Book when there is no Main book, under the Main book card. When you finish a Book there, its segment fills together with its spine (Epic 19).
- Finishing the Main book puts the next unfinished Book of its sequence in Up next. A Book you set as Up next yourself stays, and so does a Book in no sequence that a start or a pause put there. The Finish dialog says when another Book gives way, and Set as Up next on that Book's page keeps it there (Epic 19).
- New agent tools: `list_sequences`, `create_sequence`, `rename_sequence`, `add_to_sequence`, `remove_from_sequence` and `reorder_sequence`. Only you can remove a whole sequence, in the app (Epic 19).

### Changed

- bookvie upgrades the library to store sequences the first time it starts. A backup made by this version can't be restored by an older bookvie, which refuses it and changes nothing.
- The Book that is Up next when you update counts as one you set yourself, so finishing a Book of a sequence doesn't replace it.
- Before a restore, the `preview_restore` agent tool, the `bookvie-restore` skill and bookvie's own question name the sequences you'd lose, along with the books and card notes.

### Fixed

- Add card note no longer fills Page with an old page while bookvie is reading the Book again, for example when you come back from another tab, or after it couldn't. Page stays empty until the current page is known, then fills unless you've typed one.
- Add card note pressed before a Book's empty card notes page has finished loading fills Page once the page is known, instead of leaving it empty.
- "How long until…?" follows your latest measured pace as long as you haven't typed one of your own.

## [2.5.0] - 2026-12-02

### Added

- Home's bookcase slice puts the Books you use first: after the Main book and Up next come the other Books by when you last used them, newest first, in up to 3 rows. Home no longer follows the Catalog's sort (Epic 18).
- Editing a Book counts as use: an edit, a star, a new spine color or a card note, in the app or through an agent, moves the Book forward on Home's slice (Epic 18).
- Opening a Book counts as use in this browser: a Book you just looked at moves forward on Home's slice (Epic 18).

### Fixed

- Edit book saves a Book whose finish date lies after today when you leave that date unchanged. Only a changed finish date after today is refused.
- The `add_book` and `edit_book` agent tools describe every finish-date rule they enforce, so an agent knows them before it sends a date.
- `update_page` and `start_reading` refuse a page that isn't a number with "Page must be a number."
- The page field's last-page Finish dialog no longer opens over a Start or Pause dialog.
- Home's finish moment starts its fill only once the finished spine is fully in view, not part-way down when an earlier scroll ends.
- Stats announces a typed Custom date range only once the date fields rest for half a second, not on every keystroke, and moves focus to the chart when it recovers and its Try again button goes away.
- bookvie refuses to start with or restore a library that has a blank or untrimmed subtitle, an ISBN without 10 or 13 digits, a year that isn't four digits or a malformed spine color.
- `bookvie-dropbox` refreshes its Dropbox sign-in before it uploads or downloads, so a revoked sign-in is reported as a sign-in problem before anything is sent.

## [2.4.0] - 2026-11-28

### Added

- See which Books you finished in a range: Stats lists them under the chart, newest first, each with its author, rating and finish date, and links to the Book (Epic 17).
- Choose a month or year by its bar: pressing a bar on the Stats chart narrows the list to that period under "Finished in March 2026", and pressing it again or Show the whole range widens it. The bars are one Tab stop, moved with the arrow keys, Home and End (Epic 17).
- Stats keeps the range and the chosen bar in the address, so Back from a Book returns to the same list, and a Stats link opens that range (Epic 17).
- The `get_stats` agent tool returns the Books finished in the range too (Epic 17).

## [2.3.0] - 2026-11-26

### Added

- Filter the catalog by publisher: a Publisher ▾ chip after Tag ▾ lists each publisher with its number of Books, most first, and filters like the other chips. Publishers that differ only in letter case are one row (Epic 15).
- Star the Books that mattered to you: a Favourite star on the Book page, Catalog tiles, List rows and the spine popover. Starred spines carry a gold mark (Epic 16).
- Show only your favourites with the Favourites chip, first in the Catalog's filter row (Epic 16).
- The catalog view carries each Book's publisher, so the `list_catalog` agent tool returns it too (Epic 15).

### Changed

- bookvie upgrades the library to store the favourite star the first time it starts. A backup made by this version can't be restored by an older bookvie, which refuses it and changes nothing.

## [2.2.0] - 2026-11-24

### Added

- See your card notes as boxes: the Card notes page has a Boxes · List toggle, and Boxes shows one box per Book, in its spine color, with a pile of cards that grows with its notes. The page remembers your choice and starts as Boxes; List is the page as it was (Epic 14).
- Open a box to read that Book's card notes under a strip in its spine color (Epic 14).
- Search the boxes: a search on the shelf fades the boxes without a match and shows how many of each box's notes match, such as "3 of 12" (Epic 14).
- The search goes with you into a box and comes back out, with Back or by removing the "In *Book*" chip, so you don't have to type it again (Epic 14).

## [2.1.0] - 2026-11-23

### Added

- Back up the library to bookvie's own Dropbox App folder with the `bookvie-backup` skill: it exports today's daily backup, uploads it unless nothing changed since the last upload, checks Dropbox's copy and keeps the 3 newest daily copies. It never uploads from a `--dev` server. Run it by hand with `/bookvie-backup` (Epic 13).
- A second command, `bookvie-dropbox`, is installed with bookvie: sign in once with `bookvie-dropbox auth`, and Claude Code starts it as an MCP server that uploads, lists and downloads backups. The sign-in is kept only in the macOS Keychain (Epic 13).
- Restore the library from a backup on this computer or in Dropbox with the `bookvie-restore` skill. It lists both as one pick list, newest first, shows what the restore would lose and restores only after your yes, Claude Code's permission prompt and bookvie's own question. bookvie saves a safety copy of the current library first, so a restore can be undone (Epic 13).
- New agent tools: `list_local_backups`, `preview_restore`, `restore_backup` and `record_backup_upload`; `export_backup` can export for an upload without changing "Last export" (Epic 13).
- The Backup page shows how the last Dropbox backup went (Epic 13).

### Changed

- To back up to Dropbox and restore, restart a running bookvie and follow [Backing up to Dropbox, and restoring](docs/dropbox-backup.md): it sets up the Dropbox app, the sign-in, both MCP servers and the permission rule.

## [2.0.1] - 2026-11-21

### Fixed

- The agent tools now tell an agent the type of each value they take: `update_page` lists `page` as a whole number; `start_reading` lists `page` as a whole number or nothing; and `finish_reading` lists `rating` as a whole number or nothing, `purposeFulfilled` as yes, partly or not yet, or nothing, and `finishedOn` as a date written as text. Claude Code had sent the page as text, so `update_page` refused every page it was asked to save.

## [2.0.0] - 2026-11-20

### Added

- AI agents can use bookvie through its agent tools, an MCP server at `/mcp` on the running app: read the library, record reading, and add and edit Books (Epic 12).
- An agent can add a Book's cover by giving its https address; bookvie downloads and checks the image (Epic 12).
- An agent can back up the library to disk with `export_backup` (Epic 12).
- A back to top button on Catalog and Card notes.

### Changed

- The `bookvie-new-book` and `bookvie-notes-summary` skills work through the agent tools instead of bookvie's HTTP API (Epic 12).
- Both skills recognize an older bookvie that has no agent tools, and ask you to stop it and start the new one.
- To use the agent tools after updating, restart a running bookvie, and add the agent-tools entry to Claude Code once with the README's `claude mcp add` line.

## [1.2.0] - 2026-11-17

### Added

- bookvie has its own favicon in the browser tab (Epic 11).
- Run a development copy with `bookvie --dev`: it keeps its own data folder and port, refuses the real library, and shows a DEV pill and an amber favicon (Epic 11).
- See bookvie's version on the Backup page (Epic 11).
- A tab that is older than the running app shows a notice to reload it (Epic 11).

### Fixed

- `bookvie --dev` refuses a case or Unicode variant of the real data folder even before it exists, and a second `--dev` from another checkout is refused instead of joining the running one.
- The page itself is served with `Cache-Control: no-cache`, so a new version reaches open tabs.

## [1.1.0] - 2026-11-17

### Added

- See the catalog as a grid of covers (Epic 8).
- Cover tiles show which Books are read and which one is being read (Epic 8).
- Books without a cover get a typeset cover (Epic 8).
- Save a card note with Cmd+Enter or Ctrl+Enter (Epic 9).
- Add several card notes in a row: with Add another on, the Card note panel stays open after a save (Epic 9).
- Reverse the catalog's sort order (Epic 10).

### Fixed

- The dropdown arrow lines up with the field's text inset.

## [1.0.0] - 2026-11-12

The first complete version: all seven v1 epics (41 stories) are done.

### Added

#### Catalog the home library (Epic 1)

- Install and run bookvie as one local process that refuses to start a second copy.
- Keep the whole library in one local file that is written safely.
- Add a Book with the New book panel. A Book is saved only when its required fields (title, pages, author, edition, language, publisher and type) are complete.
- Get a warning about a possible duplicate, matched by ISBN or by title and author.
- See the library as a bookcase of spines, open a Book to edit it, or delete it.
- Add a cover, and change a Book's spine color from the shelf.

#### Keep the library safe (Epic 2)

- Export all data to a single file with one click.
- Restore the library from an export.
- Damaged, hostile or newer-version files are refused on restore, and the library is left unchanged.

#### Read a book with visible progress (Epic 3)

- See the Main book on Home, and start reading a Book with a confirmation that shows the trade-off.
- Catch up with one page update, and see the percentage and gauge move.
- See where you left off and about how long is left.
- See your reading on Home's shelf, finish the Main book, and see the finish on the shelf.

#### Switch books without losing your place (Epic 4)

- An interrupted Book becomes Up next. All other paused Books wait in Waiting for you, oldest first.
- Pause the Main book and choose what to read next.
- Mark any Book finished from its own page.
- See each Book's state on the shelf and on its page.
- Keep up to three untracked Side reads.

#### Keep what a book gave you (Epic 5)

- Add a card note, with a page or page range, while you read.
- Edit or delete a card note.
- Search notes across all Books.
- Go through a Book's notes as a pile and step through it with the arrow keys.

#### Know how long and how much (Epic 6)

- See when a Book will be finished at a given pages-per-day pace.
- See when the whole unread library will be finished.
- See the Books and pages you finished in any date range, with a bar for each month (each year for ranges over 24 months).

#### Organize the catalog (Epic 7)

- Sort the catalog. Numbers in titles and authors sort by value.
- Filter the catalog by status (read or unread), type, language and tag.

#### Agent skills

- `bookvie-new-book` adds a book to the catalog through the add-book API. It checks the catalog first and looks up the metadata and cover online.
- `bookvie-notes-summary` turns a Book's card notes into a one-page Word summary you can print.

### Fixed

- Measured pace counts only the pages read in each resume.
- Spine names tell editions of the same title apart.
- Finish opens for the Book whose last page was saved.
- The Start and Pause dialogs wait for a fresh Home view.
- A running bookvie that reports no process ID keeps its lock.
- The curated spine color rotates from the last Book added.
- Finished Readings stay in order when Finished on is edited.
- Restore refuses covers that point to missing files, and Book field values the app could not have saved.
- Blank or untrimmed language and tag values are refused.
- The Change color refusal is still announced after its popover closes.
- The pace calculator agrees with Home's days-left figure.

[Unreleased]: https://github.com/olegood/bookvie/compare/v2.7.0...HEAD
[2.7.0]: https://github.com/olegood/bookvie/compare/v2.6.0...v2.7.0
[2.6.0]: https://github.com/olegood/bookvie/compare/v2.5.0...v2.6.0
[2.5.0]: https://github.com/olegood/bookvie/compare/v2.4.0...v2.5.0
[2.4.0]: https://github.com/olegood/bookvie/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/olegood/bookvie/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/olegood/bookvie/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/olegood/bookvie/compare/v2.0.1...v2.1.0
[2.0.1]: https://github.com/olegood/bookvie/compare/v2.0.0...v2.0.1
[2.0.0]: https://github.com/olegood/bookvie/compare/v1.2.0...v2.0.0
[1.2.0]: https://github.com/olegood/bookvie/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/olegood/bookvie/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/olegood/bookvie/releases/tag/v1.0.0
