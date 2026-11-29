# Epic 18 Context: Keep the Books in use at hand

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Home's bookcase slice stops following the Catalog's Author/sort order and instead puts the Books Oleg is using right now at hand: the Main book first, Up next second, then every other Book by its last touch, newest first, packed into rows and cut at 3 rows. The Catalog keeps its own sort, and the slice looks the same as before, with no label about the order. Story 18.1 orders by what the library already records, 18.2 adds server-kept edit stamps so any change (app or agent) counts, and 18.3 adds browser-only "recently viewed". Each story ships on its own; 18.2 and 18.3 only add inputs to 18.1's merge.

## Stories

- Story 18.1: Home puts the recently used Books first
- Story 18.2: Edits count as use
- Story 18.3: Viewing a Book counts as use, in this browser

## Requirements & Constraints

- **Order:** head = Main book (if any), then Up next (if any), so 0 to 2 ids. Then every other Book newest touch first; ties by the server title key (case and accent insensitive), then stored order in `books`, never Book id.
- **Touch sources:** derived ones are every Reading's `lastProgressUpdate`, `startDate`, `pausedAt` and `finishDate`, every Card note's `createdAt`, and the Book's `createdAt`. From 18.2 also the Book's `recentEdits` stamp, and from 18.3 (client only) its recently viewed time. A date-only value counts as 00:00 that day in the server's local zone (this must hold across DST changes), and times compare as instants. So a page logged at 09:00 beats a pause dated that day.
- **What counts as a touch:** a page logged; a start, resume, pause or finish; adding, editing or deleting a Card note; adding or editing the Book (details, cover, Spine color, star, Purpose, Side read mark on or off, set as Up next); opening Book detail. An agent's changes count like the app's. An agent's reads, a restore and an export touch nothing.
- **Slice shape:** the first 3 rows at every viewport width, packed as the bookcase packs; fewer when the library fills fewer. Filters never apply. Home never reads `bookvie.catalogSort` or `bookvie.catalogSortReversed`.
- **No new surface:** no new copy string, color, token, library field, control, accessible name, agent tool or tool description. The copy, boundaries, api-contract, token, golden-bytes, schema-version and tool-name guards must pass unedited.
- **Existing tests:** only the leaves the Epic 18 gate in `epics.md` names for each story may change. 18.3 changes none.
- **Recency tests:** `FakeClock.now()` is local noon on the fake day, so touches made in one test tie. Seed earlier touches with explicit times (in the `LibraryBuilder` library or a seeded `local-state.json`). A test comparing a browser view with a server touch sets `page.clock` to an explicit instant before or after noon.
- **Out of scope:** a label, help text or setting for the order; sorting Home by Catalog's sort; syncing or exporting recently viewed; a "recent" page; agent reads as touches; Safari/Firefox-only behavior. No Mac checks.

## Technical Decisions

- **Server view (`views/shelf` `_slice_priority`):** `HomeView.slicePriority` lists every Book (head + run). The new `HomeView.lastTouched` is `{"<bookId>": "<ISO-8601 with offset>"}` for exactly the ids after the head, so `slicePriority` = head + `lastTouched`'s keys, each id once. Add the field in Python first, then run `npm --prefix frontend run api:gen`. Never hand-edit `schema.d.ts`. `get_home` returns the view unchanged.
- **Client merge (`lib/slice`, `pages/HomePage`, `pages/Bookcase` slice mode):** the head (ids not in `lastTouched`) keeps its places. Every other Book gets the later of `lastTouched` and its recently viewed time (an input that stays empty until 18.3). They are sorted newest first with a stable sort, so equal times keep the server's order. Parse with `Date.parse` and compare milliseconds, never strings. Ignore ids not in the view. The client never derives a touch itself.
- **Edit stamps (18.2):** a third `local-state.json` group, `recentEdits`, `{"<bookId>": "<ISO-8601 with offset>"}`, written through `LocalStateWriter`.
  - **Where it stamps:** `intents/commit` is the only place. Its signature becomes `commit(store, change, new_files, *, touch, clock)`. `touch` is the acted-on Book's id: `add_book` passes the id it mints, `delete_book` passes none, and a start that pauses the previous Main book stamps only the started Book.
  - **Clock:** intents that had no Clock get the app's Clock through their route and tool, never their own `SystemClock`, so `--fake-today` holds.
  - **Only a real change:** `Store.apply` reports whether it committed. A change that returns `UNCHANGED` or equals the current library writes nothing and stamps nothing.
  - **Timing:** the stamp is written after the commit and before the response, outside `commit`'s error mapping and the AD-4 lock. Any stamp failure is only logged, and the intent answers as it would have.
  - **Writer rules:** keep the later of the stored and new time per id, and drop ids not in `store.library` on each write. A stamp write never replaces a malformed or unreadable file: it logs and skips, so `lastExportAt` and `autoBackup` survive. Replacing a malformed file stays the rule for an export or an upload only.
  - **Reading:** export and restore never write the group, and restore leaves it as is. `views/shelf` reads it once per view with `read_group`. A missing or damaged group reads as empty, and a bad or unknown-id entry is ignored.
- **Recently viewed (18.3):** `localStorage` key `bookvie.recentlyViewed`, `{"<bookId>": "<ISO-8601>"}` from `new Date().toISOString()`, via a new `lib/recentlyViewed.ts` in `lib/catalogView.ts`'s try/catch style.
  - **Recording:** `pages/BookDetailPage` records once per page key (`useNavigatedHere`) when a loaded Book shows. Back, Forward and a reload count. A refetch on the same key doesn't, and neither does a Book that can't load. There is no server call, so an agent and an export never see it.
  - **Bad values:** a read that throws, a non-object value, or an entry `Date.parse` can't read is ignored entry by entry.
  - **Pruning:** Home rewrites the key only from a view fetched since it mounted, and only when it actually drops an id. A missing key, or one with nothing to drop, is never written.

## UX & Interaction Patterns

- Spines, markers, star, legend, meter and header ("See all in Catalog") look as before. The list keeps its name "Bookcase slice, N rows". The slice recomputes on resize and never scrolls internally.
- **Live reorder:** nothing moves until the refetch renders, whether after a save in this tab or, for a change made elsewhere (an agent's included), when the window regains focus.
  - Focus, the Tab stop and the focus a closing popover returns to all follow the Book.
  - An open Spine popover stays open and moves with its spine, and focus stays inside it.
  - When a Book is pushed past row 3, its popover closes and focus goes to the spine now in its old place, else the slice's last spine. This lives in `pages/Bookcase` and `lib/useSpinePopover`.
- **Keyboard:** Left/Right and Home/End follow the slice's own order. Up/Down keep the nearest-center rule.
- **Finish moment:** after **Done** on the Main book, the slice is redrawn in its new order. The finished Book stands right after Up next (first if there is no Up next), the slice scrolls it into view, and the moment plays there. Header line, meter and announcement are unchanged. 18.1 asserts this placement only on the page-field path, because a Book-detail finish counts from 00:00 until 18.2 stamps it.
- **Flow 17 ("The Books at hand"):** *Atomic Habits* (Main), *Designing Data-Intensive Applications* (Up next), *A Philosophy of Software Design* (agent-added), *Thinking in Systems* (agent Card note), and *Refactoring* (viewed Monday) all sit on row 1. **Set as Up next** on *Philosophy* puts it second with focus on its spine. Catalog stays by Author, and another browser lacks only the view.

## Cross-Story Dependencies

- 18.1 is the base: the server order, `lastTouched`, and the client merge with an empty recently-viewed input.
- 18.2 adds the `recentEdits` stamp to the server's touch. It also makes a Book-detail finish place correctly.
- 18.3 feeds recently viewed into 18.1's merge without changing the server.
- Before 18.1, any unresolved "spine drift" entry in `deferred-work.md` must be reconciled. None was open on 2026-11-29.
