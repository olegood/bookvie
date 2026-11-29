---
title: Home bookcase ordered by recent use — plan
status: agreed
created: 2026-11-29
source: party-mode session (Mary, John, Sally, Winston, Amelia, Murat) with Oleg
idea: GitHub issue olegood/bookvie#5, "Home bookcase ordered by recent use"; Oleg, 2026-11-29 → touch is "all of this and opening too"; the shape was left to the room ("make your own choice"); "recently viewed information is ok to store in browser's local storage; it is kind of a temporary information"
---

# Home bookcase ordered by recent use — plan

Put the Books in use right now first on Home. Home's bookcase slice stops being three rows cut from the Catalog's order. It becomes a run of Books: the Main book, then Up next, then every other Book by when it was last touched, newest first. The slice keeps the same shelf look and is cut off at 3 rows. The Catalog doesn't change.

## 1. What already exists

- **The server already orders the slice** (AD-6). `views/shelf.py:157` `_slice_priority` returns Book ids: the Main book, then Up next, then Books with finishes, newest finish first (ties by `title_key`, then id). `HomeView.slice_priority` carries the list (`views/models.py:156`).
- **The client cuts rows from the Catalog's order.** `pages/HomePage.tsx:68–76` sorts `view.books` by Catalog's remembered sort and direction (`readCatalogSort`, `readCatalogSortReversed`), and `pages/Bookcase.tsx` packs them into rows and keeps the up to 3 rows that `slicePriority` picks. The Main book's row comes first, the others in bookcase order (FR-24). FR-20 says "Home's bookcase slice follows the same order."
- **The library already records most touches** (Amelia). `Reading.last_progress_update` (a timestamp), `Reading.start_date`, `paused_at` and `finish_date` (dates), `CardNote.created_at` and `Book.created_at` (timestamps) are all in `domain/model.py`. They're library data that already exists and is already exported, so ordering by them adds no new library data.
- **Nothing records opening or editing.** No Book has an edit timestamp, and opening a Book's page leaves no trace.
- **Side information already has a home on the server** (Winston). `local-state.json` in the data folder holds "Last export" and the upload state (AD-15, AD-22). It's outside the export, restore never touches it, and `store/local_state` `LocalStateWriter` read-modify-writes one key group at a time. `views/shelf` (Home) already reads it.
- **Agent tools change the library without the browser.** `update_page`, `add_card_note`, `edit_book`, `start_reading` and the rest go through the same intents as the UI (AD-21), and never touch the browser's storage.
- **The browser already keeps small conveniences.** `lib/catalogView.ts` (the Tiles choice, FR-25) and `lib/catalogSort.ts` read and write `localStorage` inside try/catch, so storage that throws or holds garbage falls back to a default.

## 2. Decisions

| # | Decision | Why |
|---|---|---|
| D1 | **Shape (b): Home's slice is a run of Books in recency order.** The Main book first, Up next second, then every other Book by last touch, newest first. The Books are packed into shelf rows as today, and the slice keeps the first 3 rows. | The room's choice (Oleg left it to the room). Sally: "at hand" means the first thing your eye lands on, and the row-picking shape (a) still makes you hunt along a row. Murat: one exact order is easier to test than which row won. Winston argued for (a) and gave way. |
| D2 | **The Catalog doesn't change.** It's still the full bookcase in the chosen sort and direction. Home no longer reads Catalog's sort. | Sally: Home is your desk, the Catalog is your library. Winston: FR-20's "Home follows the same order" line must be amended, or the spine check flags it. |
| D3 | **Same look, no explanation.** Spine colours, outlines, the Main-book fill, the Up next and Waiting markers, the meter and the spine popover stay as they are. Home shows no "Recently used" label or help text. | Sally: if the Book you just used isn't obviously first, the feature has failed, and a label won't save it. |
| D4 | **A touch is any of these:** a page logged, a Reading started, resumed, paused or finished, a card note added or edited, the Book added, the Book edited (metadata, cover, spine colour, favourite, Purpose, Side read mark, Up next), and the Book's page opened in the app. | Oleg's call: "all of this and opening too". Editing is part of "all of this". |
| D5 | **Last touch = the latest of three sources.** (1) **Derived** from the library on every Home view: `last_progress_update`, `start_date`, `paused_at`, `finish_date` of every Reading, every `CardNote.created_at`, and `Book.created_at`. (2) **Edit stamps** on the server, in `local-state.json` under a new `recentEdits` group, `{"<bookId>": "<ISO-8601 with offset>"}` (D6). (3) **Recently viewed** in the browser's `localStorage` (D7). The server merges (1) and (2), and the browser merges in (3). | Derived covers every Book's history from day one, and a restored library. Edits need the server so that agent edits count. Viewing is a browser event, and Oleg's call is that it belongs in the browser. |
| D6 | **Every successful intent that names a Book stamps it in `recentEdits`**, from the UI and from an agent alike: add, edit, cover, spine colour, favourite, update page, start, pause, finish, set Up next, Side read mark and unmark, Purpose, and add, edit and delete card note. Only the Book the user acted on is stamped. A start that pauses another Book doesn't stamp the paused one, and a no-op (`store.UNCHANGED`) stamps nothing. Restore and export stamp nothing. | This closes the gap the room accepted in the chat ("an `edit_book` through Claude doesn't count"). Because the intents stamp on the server, agent changes count. Some of these are already dated in the library (D5 (1)); stamping every intent keeps the rule simple. |
| D7 | **Recently viewed lives in the browser.** When the Book page loads a Book, it writes the time under its id in `localStorage` key `bookvie.recentlyViewed` (`{"<bookId>": "<ISO-8601>"}`), through a new `lib/recentlyViewed.ts` in the same try/catch style as `lib/catalogView.ts`. No server call. It isn't exported, isn't part of the library, and stays with this browser: another browser, or cleared site data, starts with nothing viewed. Reading the Book through the agent (`get_book`) doesn't count as viewing it. | Oleg's call: "recently viewed information is ok to store in browser's local storage; it is kind of a temporary information". Asking Claude about a Book isn't the same as having it in hand. |
| D8 | **The browser does the final order.** `HomeView` gains `lastTouched`, `{"<bookId>": "<ISO-8601 with offset>"}`: the later of D5 (1) and (2) for every Book except the Main book and Up next. Home takes `slicePriority` (already in the server's order), gives each remaining Book the later of its `lastTouched` and its recently viewed time, and sorts them newest first with a stable sort, so ties keep the server's order (D11). The Main book and Up next stay first and second. | The server can't see the browser's storage, and the browser can't see edit stamps, so the two halves meet on the client. The client compares times and doesn't count or derive anything, which keeps AD-6. Server and browser share one computer's clock (bookvie is a local app). |
| D9 | **`recentEdits` writes are like "Last export" writes.** They happen outside the AD-4 lock, through `LocalStateWriter` and its own lock, after the commit. A failed write is only logged: the change itself has already succeeded, and the Book just keeps its derived touch. The group keeps every other group's keys as it read them. | AD-4 and AD-15's existing rule for `local-state.json`. |
| D10 | **Dates count as local midnight.** `start_date`, `paused_at` and `finish_date` have no time, so each counts as 00:00 server-local time on that day. A page logged at 9am beats a pause from the same day. | Murat. |
| D11 | **Ties go by `title_key`, then the Books' stored order** (as the PRD's FR-24 and EXPERIENCE.md say; today's finishes tie by Book id, which 18.1 replaces). The server breaks them in `slicePriority`, and the browser's stable sort keeps that order. | The server can't see Catalog's remembered sort (it's in the browser), so the chat's "ties fall back to the catalog sort" was dropped. Every Book has at least `created_at`, so ties are rare. |
| D12 | **It works with nothing stamped and nothing viewed.** On the server, a missing or unreadable `local-state.json`, a missing `recentEdits` group, a malformed timestamp or an id that isn't in the library is ignored, and the order comes from the derived touches alone. A stamp for a deleted Book is dropped the next time the group is written. In the browser, storage that throws, holds anything but an object of ids to valid timestamps, or names ids that aren't in `view.books` is ignored entry by entry, and Home rewrites the key without the unknown ids. | The issue: "the app has to work when it's empty". `local-state.json` survives a restore, so it can name ids that the restored library lacks. The browser's key can outlive a deleted Book. |
| D13 | **The agent sees the server's half.** `get_home` returns the same `HomeView`, so `slicePriority` and `lastTouched` say what was changed lately, but not what was only viewed in the browser. No new agent tool. | Winston, Mary. Recently viewed is the browser's, by D7. |
| D14 | **Epic 18, three stories, FR-24 and FR-20 amendments.** 18.1 orders the slice by the derived touches. 18.2 adds the server's `recentEdits` stamps. 18.3 adds recently viewed in the browser. | John's split, a sixth time: each story stands alone, and 18.3 is frontend only. It's a change to the Bookcase's Home slice (FR-24), not a new requirement. |

Out of scope:
- A "Recently used" sort on the Catalog, or a Home-only sort option (shape c).
- Showing when a Book was last touched, anywhere.
- Counting `get_book`, `find_book` or any other agent read as a touch.
- Syncing recently viewed between browsers or computers (D7).

## 3. Changes, in order

Each step is its own skill run, in a fresh context. Docs and planning commits go straight to master.

| Step | Artifact | Change | Skill |
|---|---|---|---|
| 0 | Spine | Before Epic 18's first story, confirm that `deferred-work.md` has no unresolved "spine drift" entries (AGENTS.md → Architecture spine). Checked 2026-11-29: none, because Epic 17's were resolved on 2026-11-28 (retro item 114). | — |
| 1 | EXPERIENCE.md | Home → Bookcase slice: the run of Books in recency order (D1–D3); what counts as a touch (D4); recently viewed stays in this browser (D7). Catalog → Sort: drop "Home's slice follows the same order". | `bmad-ux` (update) |
| 2 | PRD | Amend **FR-24: Bookcase**: the slice is the Main book, then Up next, then the other Books by last touch, newest first, packed into up to 3 rows. Replace "rows with the most recent finishes … others in bookcase order". Amend **FR-20**'s Sort direction: delete "Home's bookcase slice follows the same order." Add what counts as a touch, and say that it's side information kept outside the library and never exported, with recently viewed kept in this browser only. Bump `updated:`. | `bmad-prd` (update) |
| 3 | Architecture spine | AD-6: `slicePriority` covers every Book in the new order (D1, D5, D10, D11), `HomeView.lastTouched` (D8), and the client's merge with recently viewed and its row packing (D8). AD-15: the `recentEdits` group, its writer, its reader (`views/shelf`), and its tolerance (D9, D12). AD-21: agent intents stamp (D6), and what `get_home` shows (D13). The Seed's `lib/` line gains `recentlyViewed` (D7). Capability map row for FR-24. | `bmad-architecture` (update) |
| 4 | Epics (`epics.md`) | New **Epic 18: Keep the Books in use at hand**, covering the FR-24 and FR-20 amendments, with the three stories below. Add it to the Epic List and the FR coverage map. Following Epic 16 retro item 110, the gate names each guard and existing leaf that changes (section 5). | `bmad-create-epics-and-stories` |
| 5 | Sprint status | Add Epic 18 and Stories 18.1, 18.2 and 18.3. | `bmad-sprint-planning` |
| 6 | Stories 18.1–18.3 | Each: ATDD → `bmad-build-auto` → `bmad-code-review` (new session) → `bmad-testarch-automate` (AGENTS.md → Story pipeline). Then the Epic 18 retro, since 18.3 closes the epic. | per story |

## 4. Story cut (Epic 18)

**18.1 Home puts the recently used Books first.** D1–D3, D5 (the derived source only), D10–D11, D13:

- `views/shelf.py` `_slice_priority`: Main, Up next, then every other Book by its derived last touch (D5 (1), D10), ties by D11. `HomeView.lastTouched` (D8), derived only for now.
- `npm --prefix frontend run api:gen` (AD-8). Frontend and e2e fixtures gain `lastTouched`.
- `pages/HomePage.tsx`: stop sorting by Catalog's sort. Pass `view.books` in `slicePriority` order. Keep the merge step from D8 as a function in `lib/`, so 18.3 only adds its input.
- `pages/Bookcase.tsx`, slice mode: pack the Books in that order and keep the first 3 rows, in place of choosing rows out of the full bookcase. The finishing moment (Story 3.7) still plays on the finished spine.

**18.2 Edits count as use.** D4 (edits), D5 (2), D6, D9, D12 (server):

- `store/local_state`: the `recentEdits` group, read and written through `LocalStateWriter`. Unknown ids are dropped on write.
- The intent pipeline: after a successful commit that isn't a no-op, stamp the acted-on Book (D6). This covers the UI routes and the agent tools, since both go through the same intents.
- `views/shelf.py`: last touch = the later of the derived touch and the stamp, in both `slicePriority` and `lastTouched`, tolerant of a bad group (D12).

**18.3 Viewing a Book counts as use, in this browser.** D4 (opening), D7, D8, D12 (browser):

- `lib/recentlyViewed.ts`: read, record and prune the `bookvie.recentlyViewed` key, in try/catch like `lib/catalogView.ts`.
- The Book page records a view once per Book it loads (not on every re-render or refetch).
- `pages/HomePage.tsx`: feed recently viewed into 18.1's merge (D8), and prune unknown ids (D12).

## 5. Tests

Murat's risks, for the ATDD:

- **The order** (P0): with a fixed clock and a seeded library, the slice shows the Main book, then Up next, then the others newest touch first. Each derived source moves a Book to the front on its own: a page logged, a start, a pause, a finish, a card note and a newly added Book.
- **Dates vs timestamps** (P0): a page logged at 09:00 beats a pause dated the same day. A finish dated yesterday loses to a card note from this morning.
- **Three rows** (P0): with more Books than three rows hold, the slice ends after the third row at every viewport width the bookcase tests already use. The Main book is always first.
- **Catalog is untouched** (P0): with any Catalog sort and direction remembered, Catalog's order is the same as before, and Home's order doesn't depend on it.
- **Stamps** (P0, 18.2): an edit, a favourite toggle, a spine colour change and a card note delete each move the Book to the front. Each one moves it whether made through the UI or through the agent tool. A start that pauses another Book moves only the started one. A no-op edit moves nothing.
- **Viewing** (P0, 18.3): opening a Book's page moves it to the front of Home after Back. A refetch of the same Book page doesn't record again. `get_book` through the agent doesn't move it. A Book viewed before a newer edit to another Book sits behind that Book (the merge compares times).
- **Empty and broken server state** (P1, 18.2): no `local-state.json`, no `recentEdits` group, a malformed timestamp and a stamp for a deleted Book all give the derived order with no error. A failed `recentEdits` write still reports the intent's success.
- **Empty and broken browser state** (P1, 18.3): an empty key, storage that throws, a non-object value, a bad timestamp in one entry (the other entries still count) and an id that isn't in the library all give the server's order with no error. The unknown id is pruned from the key.
- **Other groups survive** (P1): a stamp, an export and an upload in any order keep all three groups (AD-15's existing test, extended).
- **Restore** (P1): after a restore, stamps for Books not in the restored library are ignored, and `local-state.json` isn't changed by the restore itself.
- **Agent** (P1): `get_home`'s `slicePriority` and `lastTouched` equal the route's.

Existing leaves that change (grepped on 2026-11-29; the epic's gate should name them, per Epic 15 retro item 104 and Epic 16 retro item 110):

- **18.1:** `backend/tests/test_home_slice.py` and the slice cases in `backend/tests/test_views.py` (finishes-only priority becomes every Book by last touch). `frontend/e2e/home-slice.spec.ts` (rows chosen from the bookcase become a run), and any slice assertions in `frontend/e2e/bookcase.spec.ts`, `finish-moment.spec.ts`, `spine-popover.spec.ts`, `pause.spec.ts`, `side-reads.spec.ts`, `favourite-star.spec.ts` and the fixtures `frontend/e2e/home.ts` and `library.ts`, which expect Home in Catalog's order. `frontend/e2e/sort-direction.ts`, `catalog-sort.spec.ts` and `catalog-sort-direction*.spec.ts` where they check that Home follows the Catalog sort: those checks are reversed, not deleted. `frontend/src/api/views.test.ts` (`slicePriority`). Found by the Epic 18 UX rubric walker: `frontend/e2e/finish-moment.spec.ts`'s `MAIN_AT_300_LAST_ROW` relies on the finished spine sitting in the third row below the fold, but in the new order it is always in the first row, so "scrolls into view if needed" needs a window short enough that the slice itself is below the fold. `home-slice.spec.ts` AC-2 and its no-Main-book case are rewritten, not kept. `frontend/src/lib/useSpinePopover.ts`'s "The spine is gone" fallback (the shelf, else `main`) changes for a popover whose spine leaves the slice: focus goes to the spine that now stands where it stood, else the slice's last spine (EXPERIENCE.md → Bookcase → Live reorder; Focus after close). Until 18.2 stamps the finish, a finish made from Book detail counts only from 00:00 on its date, because `finish_reading` doesn't set `last_progress_update`; 18.1 asserts the Finish moment's place (right after Up next) only on the page-field path, as in Flow 4, and 18.2 adds the Book detail path. `frontend/src/api/generated/schema.d.ts` regenerated. The empty `HomeView` in the backend tests gains `"lastTouched": {}`. `backend/tests/test_agent_read.py`'s `get_home` description check, if the description names the slice.
- **18.2:** AD-15's two-group test for `local-state.json` (now three groups). The agent tools' contract tests, if they compare `local-state.json` bytes around an intent. The restore tests that check `local-state.json` stays byte-identical (it still does, because restore doesn't stamp).
- **18.3:** every e2e spec that opens a Book's page and then checks Home's slice. After 18.3 the Book it opened moves to the front. Playwright starts each test with empty storage, so only specs that open a Book page within the same test are affected. Grep for them in the epic's gate.
- **Guards:** no colour or token is added, and no library field. `library.json`'s shape (AD-18) doesn't change, so the export and restore byte checks stand. No new copy strings.
