---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-11-29'
storyId: '18.1'
storyKey: '18-1-home-puts-the-recently-used-books-first'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-181-home-puts-the-recently-used-books-first'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-18-1-home-puts-the-recently-used-books-first.md'
generatedTestFiles:
  - 'backend/tests/test_home_recency.py'
  - 'frontend/e2e/home-recency.spec.ts'
  - 'frontend/e2e/home.ts (packRun)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 18 intro, gate, out of scope; Story 18.1; Stories 18.2 and 18.3 for the boundary; AR80, AR81, AR84, AR85; UX-DR115 to UX-DR121)'
  - '_bmad-output/planning-artifacts/home-recent-use-plan-2026-11-29.md (D1–D14, §4 story cut, §5 tests)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md (Flow 17)'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml (epic-18 backlog, 18-1 backlog)'
  - '_bmad-output/test-artifacts/atdd-checklist-17-1-see-the-books-finished-in-a-range.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie/views/shelf.py (_slice_priority, home), views/models.py (HomeView), domain/model.py (Reading, CardNote, Book times); backend/tests/test_home_slice.py, test_views.py, test_agent_read.py, agent_client.py, builder.py, helpers.py, conftest.py (TEST_TZ Europe/Madrid)'
  - 'frontend/src/lib/slice.ts, slice.test.ts, lib/catalog.ts (sortBooks), lib/catalogSort.ts, pages/HomePage.tsx (HomeSlice), components/SpinePopover.tsx'
  - 'frontend/e2e/home.ts, home-slice.spec.ts, finish-moment.spec.ts, fixtures.ts, library.ts (bookId, callTool), bookcase.ts, sort-direction.ts, update-notice.ts (focusWindow), stats.ts (AXE_TAGS), playwright.config.ts (TZ, Chromium)'
  - 'knowledge: data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, playwright-cli, fixture-architecture, network-first, test-levels-framework, test-priorities-matrix, ci-burn-in'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a seeded library with a Main book, an Up next Book and Books whose only recent touch is, one per Book, a page logged, a Reading started, a pause, a finish, a Card note and the Book''s being added, each seeded with its own time (AR84), when GET /api/views/home is fetched, then slicePriority is the Main book, then Up next, then every other Book newest touch first, and each of those sources alone moves its Book to the front of the others (AR80); and lastTouched holds, for exactly the ids after the head, the latest of the Book''s derived times as ISO 8601 with an offset, and slicePriority is the head followed by exactly lastTouched''s keys, each id once.' }
  - { id: AC-2, idSource: generated, text: 'Given a page logged at 09:00 on one Book and a pause dated the same day on another, and a finish dated yesterday on one Book and a Card note from 08:00 this morning on another, when the home view is fetched, then the page logged stands before the pause and the Card note before the finish, because a date-only value counts as 00:00 that day in the server''s zone, including on the last Sundays of March and October (AR80, UX-DR116).' }
  - { id: AC-3, idSource: generated, text: 'Given no Main book, no Up next, or neither, when the home view is fetched, then the head holds only the roles that exist (0, 1 or 2 ids), none of them in lastTouched, and the run starts with the next Book (UX-DR115).' }
  - { id: AC-4, idSource: generated, text: 'Given two Books touched at the same instant whose titles differ only in case or accents, and two with the same title key, when the home view is fetched, then they go by the server title key, then by their stored order in books, never by Book id (AR80).' }
  - { id: AC-5, idSource: generated, text: 'Given HomeView.lastTouched added in Python, when npm --prefix frontend run api:gen runs, then schema.d.ts gives HomeView a required lastTouched, check:api passes, and the frontend fixtures carry it; and the existing tests the Epic 18 gate names for Story 18.1 are updated as it says, and no others change.' }
  - { id: AC-6, idSource: generated, text: 'Given an agent in Claude Code, when it calls get_home, then it returns the home view as the route does, slicePriority and lastTouched included, and the tool list and every description are unchanged (AR85).' }
  - { id: AC-7, idSource: generated, text: 'Given Home with more Books than three rows hold, when it renders at every viewport width the bookcase tests already use, then lib/slice packs the run into rows as the bookcase does and the slice shows the first 3 rows, the Main book''s spine first; a library that fills fewer rows shows fewer, and filters never apply (AR81, UX-DR115); and spines, markers, the star mark, the legend and the meter look as on Catalog, there is no label about the order, and the list is still named "Bookcase slice, N rows".' }
  - { id: AC-8, idSource: generated, text: 'Given Catalog''s sort remembered as Title reversed, then Pages, then Author, when Oleg opens Catalog and then Home under each, then Catalog''s order is exactly as before Epic 18, and Home''s slice is the same recency order every time: Home never reads bookvie.catalogSort or bookvie.catalogSortReversed (AR81, FR-20).' }
  - { id: AC-9, idSource: generated, text: 'Given lib/slice''s merge, with no recently viewed input yet, when its unit tests give it lastTouched times with different offsets and two equal times, then it keeps the head, orders the rest by the instant (compared with Date.parse in milliseconds, never as strings), keeps the server''s order for equal times, and ignores ids not in the view; it takes recently viewed times as an input that is empty in 18.1, so 18.3 only adds it (AR81).' }
  - { id: AC-10, idSource: generated, text: 'Given Home with a never-read Book in the slice behind Up next, when Oleg presses Set as Up next in its Spine popover, then once the refetch renders it stands second, the previous Up next moves back to where its last touch puts it, nothing moved before the refetch, and focus follows the moved spine (UX-DR118).' }
  - { id: AC-11, idSource: generated, text: 'Given Home open with a Spine popover open, and an agent then adds a Card note to that Book through add_card_note, when the window regains focus and the refetch renders, then the popover stays open and moves with its spine to its new place, and focus stays where it was inside it (UX-DR118).' }
  - { id: AC-12, idSource: generated, text: 'Given Home whose slice is full, with focus on a spine in row 3, and an agent then adds enough Books to push that Book past row 3, when the window regains focus and the refetch renders, then the Book leaves the slice, and focus goes to the spine that now stands in its old place, else the slice''s last spine; with its popover open instead, the popover closes and focus goes the same way (lib/useSpinePopover; UX-DR118).' }
  - { id: AC-13, idSource: generated, text: 'Given focus on a spine in the slice, when Oleg presses Left, Right, Home and End, then they follow the slice''s own order, not Catalog''s sort, and Up and Down keep the nearest-center rule (UX-DR119).' }
  - { id: AC-14, idSource: generated, text: 'Given a Main book one page from its end, an Up next Book, and other Books touched later, in a window short enough that the slice is below the fold, when Oleg logs the last page on the Main book card and presses Done in the Finish dialog, then the slice is redrawn in its new order with the finished Book right after Up next, the slice scrolls it into view, and the finish moment plays there, with the header line, meter and announcement as before (UX-DR120); and with no Up next it stands first, and a re-read''s moment plays only the ring there; and this story doesn''t assert where a finish made from Book detail stands, since it counts from 00:00 until Story 18.2 stamps it (AR80).' }
  - { id: AC-15, idSource: generated, text: 'Given Flow 17''s library seeded without the Monday view: Atomic Habits Main, Designing Data-Intensive Applications Up next, Refactoring paused in September, a Card note on Thinking in Systems and A Philosophy of Software Design added after it, when Oleg opens Home, then the slice starts Atomic Habits, Designing Data-Intensive Applications, A Philosophy of Software Design, Thinking in Systems, all on the first row, with Refactoring where its pause puts it, while Catalog stays by Author (UX-DR121).' }
  - { id: AC-16, idSource: generated, text: 'Given the changed Home, when axe runs on Home and npm run check runs, then axe reports no violation, and the guards the Epic 18 gate lists pass with no edit: no copy string, color, token or library field is added.' }
---

# ATDD Checklist: Story 18.1 Home puts the recently used Books first

## Preflight

- **Branch:** `jasper-portal` at `c4bbbe4`, clean at the start (a git worktree of the bookvie repo). This run stays on that branch.
- **Stack:** `fullstack`, auto-detected. Playwright (`frontend/playwright.config.ts`, Chromium only, `TZ` and `timezoneId` Europe/Madrid) and pytest (`tests/conftest.py` sets `TZ=Europe/Madrid`) are in place. The story touches both: `views/shelf` `_slice_priority` and `HomeView` (backend), and `lib/slice`, `pages/HomePage`, `pages/Bookcase` slice mode and `lib/useSpinePopover` (frontend).
- **Story:** `epics.md` Story 18.1 has 16 Given/When/Then criteria with no ids. They are numbered AC-1 to AC-16 in source order (registry above). Each "And" line belongs to the criterion above it. No story spec file exists yet; as for 17.1, the build writes `spec-18-1-…` and the story text in `epics.md` is the source.
- **Epic gate:** 18.1 is Epic 18's first story. The epic's intro records that no "spine drift" entry was open on 2026-11-29 (Epic 17's were resolved by retro item 114). The stop belongs to `bmad-build-auto`. `sprint-status.yaml` reads `backlog` for 18.1.
- **Config:** `tea_use_playwright_utils: false` (Traditional Patterns), no Pact, `tea_browser_automation: auto`, `tea_execution_mode: auto`.
- **What exists today:**
  - `_slice_priority` lists the Main book, Up next, then only Books with a finish, newest `finishDate` first, ties by title key then Book id. `HomeView` has no `lastTouched`.
  - `HomeSlice` sorts `view.books` by Catalog's remembered sort (`readCatalogSort`, `readCatalogSortReversed`), and `sliceRows` (`lib/slice.ts`) picks up to 3 rows of the packed bookcase by `slicePriority`, the Main row first.
  - The library already holds every derived time: `Reading.lastProgressUpdate` (timestamp), `startDate`, `pausedAt`, `finishDate` (dates), `CardNote.createdAt` and `Book.createdAt` (timestamps). `LibraryBuilder` and the e2e seed accept each of them as an override.
  - An agent's `add_card_note` and `add_book` stamp the server's now, later than every seeded time, so the e2e leaves need no fake clock for them (AR84).

## Generation Mode

**AI generation, sequential, in this session** (16.2 and 17.1 precedent). The run already held every name, string and helper the leaves need, so no 4A or 4B subagent was launched. Selectors come from the shipped slice (`slice`, `sliceRows`, `sliceSpine` in home.ts) and the Spine popover, not from a recording: the order is new, the controls are not.

**No unit leaves.** AC-9 asks for `lib/slice` unit tests of the merge. A skipped `slice.test.ts` case that imports a function `lib/slice` doesn't export yet would break `tsc -b` (15.2, 16.2, 17.1 precedent), so those cases are green-phase work for the build. The AC-9 e2e leaf pins the same rule through the browser, with the home view edited in flight.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API (pytest) | P0 | `backend/tests/test_home_recency.py:154` | `slicePriority` is Main, Up next, then Paged (27 Oct 09:00), Started (26 Oct), Paused (25 Oct), Finished (24 Oct), Noted (23 Oct 18:00), Added (22 Oct 08:00), Never Read |
| AC-2 | API (pytest) | P0 | `:206` | eight Books by instant: the 24 Oct 22:30 UTC log before the 25 Oct pause (CEST midnight), the 09:00 log before the same-day pause, the 08:00 note before yesterday's finish, the 29 Mar pause (CET midnight) before the 28 Mar 22:30 UTC log |
| AC-3 | API (pytest, 3 cases) | P1 | `:327` | per case, `slicePriority` = the roles that exist, then Noted, then the rest by touch |
| AC-4 | API (pytest) | P1 | `:350` | `["book-b", "book-a", "book-1", "book-0"]`: Émile and emile in stored order (Book id would put book-a first), EMMA, Zola |
| AC-5 | API (pytest, OpenAPI) | P1 | `:374` | `"lastTouched"` is in `HomeView`'s `required` |
| AC-6 | API (MCP) | P1 | `:392` | `get_home`'s first three ids are Main, Up next, Paged |
| AC-7 | E2E | P0 | `frontend/e2e/home-recency.spec.ts:143` | (poll) at 1280px the slice is `packRun(run, k)`: Book 170 (Main), Book 090 (Up next), then Book 180 down |
| AC-8 | E2E | P0 | `:180` | (poll) under Title reversed, Home's spines are SORT_SHELF by touch: Beloved, Dune (finished), Emma, Dune, Kindred |
| AC-9 | E2E | P1 | `:218` | (poll) with a routed view, the slice is Main, Bravo (09:30 UTC, its string sorting first), Alpha, Charlie (equal to Alpha, server order), Delta |
| AC-10 | E2E | P1 | `:258` | (poll) after Set as Up next on New Idea: Main, New Idea, Paged, Noted, Old Up Next, Oldest |
| AC-11 | E2E | P1 | `:310` | (poll) after the agent's Card note and a window focus, Book 001 stands first |
| AC-12 | E2E | P1 | `:341` | the slice's last spine is the run's last shown Book, the one an add pushes out |
| AC-13 | E2E | P1 | `:389` | (poll) End from the Main spine focuses the run's last shown Book |
| AC-14 | E2E | P1 | `:422` | (poll) after Done, the slice reads Dune, The Left Hand of Darkness, Noted Today, Noted Monday |
| AC-15 | E2E | P1 | `:476` | (poll) the slice is one row: Atomic Habits, DDIA, A Philosophy of Software Design, Thinking in Systems, The Pragmatic Programmer, Clean Code, Refactoring, Sapiens |
| AC-16 | E2E | P2 | `:494` | (poll) the slice axe checks is Flow 17's run |

**AC-5** is partly meta (`api:gen`, `check:api`, the gate's leaves). Its leaf pins what `api:gen` reads, the OpenAPI schema `create_app().openapi()` serves. The regenerated `schema.d.ts` and `check:api` are checked by `npm run check`; the gate's leaves are listed below.

**AC-12's first assertion** is the precondition the criterion needs (the Book about to be pushed out is the slice's last spine). Today's slice shows other Books there, so the leaf fails at it, as 17.1's AC-12 failed at "no row to press". The criterion's focus checks follow.

**AC-14** reads where the finish lands. A finish from Home's page field is a page logged at the server's noon (`update-page` sets `lastProgressUpdate`), so the finished Book stands right after Up next. The motion (fill, ring) is `finish-moment.spec.ts`'s, which the gate re-windows; this leaf doesn't copy its spec-local motion recorder.

**AC-16** "the guards pass with no edit" is checked by `npm run check`.

## What each leaf covers after its first assertion

- **AC-1.** `lastTouched` has exactly the 7 ids after the head, the head plus `lastTouched` has no repeat, and each value parses with an offset to its expected instant: Paged's timestamp, the start, pause and finish dates at 00:00 Madrid, the note's and the add's timestamps, and Never Read's own `createdAt`. Then each derived source alone (a page logged, a start, a pause, a finish, a Card note), given to the oldest Book, puts it right after the head, and so does a Book added after every touch.
- **AC-2.** The 25 October pause is `2026-10-25T00:00+02:00`, the 29 March pause `2026-03-29T00:00+01:00`, and the same-day pause and yesterday's finish are 00:00 Madrid. The two DST pairs are built so that a midnight read with the day's other offset flips them.
- **AC-3.** `lastTouched` is exactly the run, and holds no head id.
- **AC-4.** All four `lastTouched` values are the same instant.
- **AC-5.** `lastTouched` is an object of `date-time` strings; `slicePriority` is still required.
- **AC-6.** The tool's answer equals the route's whole view; `lastTouched` holds 7 ids; the tool names equal `AGENT_TOOL_NAMES` and every description equals `DESCRIPTIONS`.
- **AC-7.** At least 10 spines a row at 1280px; row 1 starts Book 170, Book 090, Book 180; at 900px the same run repacks; back to 1280px; a Catalog search ("Book 01") doesn't reach the slice; no text matching "recent" in the Bookcase region; the legend's "Main book, filled to its %" shows.
- **AC-8.** No `localStorage.getItem` of `bookvie.catalogSort` or `bookvie.catalogSortReversed` while Home renders (an init script records the keys read). Then Pages, then Author: Catalog shows `BY_PAGES` and `BY_AUTHOR`, Home the same recency order each time, with no read of either key.
- **AC-9.** Five spines: the unknown id adds nothing.
- **AC-10.** New Idea's spine has focus and is named "…, Up next".
- **AC-11.** The popover is still open and Set as Up next still has focus; it moved more than 20px with its spine, and a scroll event (a fresh placement) doesn't move it again.
- **AC-12.** After an agent's `add_book`, the new Book shows, the pushed Book is gone, and the spine now in its old place has focus. Then with that spine's popover open, a second `add_book` closes the popover and focus goes to the spine now in its old place.
- **AC-13.** Home focuses the Main spine; Right goes to Up next's neighbour in the run (`run[1]`); Right from row 1's end reaches row 2's first spine, Left goes back; Down lands in row 2 and Up in row 1.
- **AC-14.** The finished spine is in the viewport, the page scrolled (`scrollY > 0`, it was 0 with the slice off-screen), "Finished *The Left Hand of Darkness*." shows in the header, and `status` reads "Finished *The Left Hand of Darkness*. 1 of 4 finished."
- **AC-15.** Catalog's spines, by title, are in Author order: The Pragmatic Programmer (Andrew Hunt), Thinking in Systems, Atomic Habits, A Philosophy of Software Design, Refactoring, DDIA, Clean Code, Sapiens.
- **AC-16.** axe (`AXE_TAGS`) reports no violation, in light and in dark.

## Existing tests this story changes (for the build)

The gate's list (Epic 18 intro), checked in this run against the shipped files. None is changed by this run: each would fail today if updated, so the build updates them with the feature.

- **Server:** `backend/tests/test_home_slice.py:1–24` (the module docstring), `:38` (AC-1's expected `slicePriority` at `:74` gains the paused and never-read Books by their touches; the no-Main and no-roles cases at `:86–97` move the re-read Book to its touch; `lastTouched` is asserted), `:120` (stored order: `["book-a","book-b"]` becomes `["book-b","book-a"]`); `backend/tests/test_views.py:18–27` (`HOME_EMPTY` gains `"lastTouched": {}`).
- **Client:** `frontend/src/api/views.test.ts:28–37` (the `HomeView` literal gains `lastTouched: {}`); `frontend/src/lib/slice.test.ts:22–88` (every `sliceRows` case rewritten for "pack the run, keep the first 3 rows"); `frontend/src/api/generated/schema.d.ts` regenerated by `npm --prefix frontend run api:gen`, never edited.
- **e2e:** `frontend/e2e/home.ts:187–205` (the gate's `:176–195` before this run added `packRun`; `expectedSlice` becomes "pack the priority run into rows, keep 3"; this run added `packRun` just above it, which is that rule, so the build can make `expectedSlice` call it or replace it); `home-slice.spec.ts:155` (AC-2, rewritten, its "older finish lost its place" at `:180` included), `:350` (`[['Dune','Emma','Kindred']]` becomes `[['Emma','Dune','Kindred']]`), `:369` (no Main book: Up next is now first), `:432` and `:488` (only the `expectedSlice` oracle at `:447` and `:507`); the Home halves of `catalog-sort.spec.ts:134`, `:201`, `:237`, `:271`, of `catalog-sort-direction.spec.ts:270` (`:300–316`) and of `catalog-sort-direction-automate.spec.ts:134` and `:165` reversed, not deleted; the Home slice `toEqual(BY_AUTHOR)` in `catalog-filter.spec.ts:309` (`:333`), `catalog-publisher-filter.spec.ts:444` (`:482`) and `favourites-chip.spec.ts:311` (`:357`) becomes the recency order; `finish-moment.spec.ts:57–70` (`MAIN_AT_300_LAST_ROW`), so `:261`, `:394` and `:545` use a window short enough that the slice itself is below the fold (this run measured 360px for a 4-Book library at 1280px wide: see Shipped numbers), and `:261` also asserts the place right after Up next.
- **Code the spine names (not tests):** `views/shelf.py` `_slice_priority` and `home`, `views/models.py` `HomeView.lastTouched`, `lib/slice` (the merge with an empty recently-viewed input, and the packing), `pages/HomePage.tsx` (stop reading Catalog's sort), `pages/Bookcase.tsx` slice mode, `lib/useSpinePopover` (the fallback when a spine leaves the slice).

## Spec questions for the build and review

1. **"The spine that now stands in its old place" (AC-12).** The leaf reads it as the same index in the slice's display order: after one new Book enters at the front, the Book that stood just before the pushed one. If the build reads "old place" as a screen position (the same row and column), it's the same spine here, since the slice keeps its rows.
2. **The routed view in AC-9.** Its `slicePriority` deliberately disagrees with `lastTouched`'s order, to prove the client sorts by instant (AR81) rather than trusting the list. In 18.1 the server's two always agree; the client still sorts, so 18.3's recently viewed times can merge in.
3. **Seeds that break a reading-plan invariant (backend).** AC-1's Paged and Started, AC-2's three Logged Books and AC-3's Main Book (when it isn't Main) have an unfinished, unpaused Reading without being Main. `LibraryBuilder` doesn't check invariants, and the order reads only the times. If the build's `_slice_priority` starts to depend on a Book's role beyond Main and Up next, these seeds need a `pausedAt`.
4. **`lastTouched`'s key order.** AR80 says `slicePriority` is the head followed by exactly `lastTouched`'s keys. The AC-1 leaf checks the same ids and no repeats, not the JSON key order, which a client must not rely on.
5. **AC-10's "nothing moved before the refetch".** The leaf checks the order after the refetch and focus; holding the refetch to prove nothing moved first is a green-phase follow-up below.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] AC-3: a role naming a missing Book is skipped, and the run starts with the next Book (today's `test_home_slice.py:146` covers the head; extend it to `lastTouched`). (done: backend/tests/test_home_recency.py:435, through the view, since the store refuses such a library on load)
- ~~AC-7: a library that fills fewer rows shows fewer (the gate rewrites `home-slice.spec.ts:350` to `[['Emma','Dune','Kindred']]`); the star mark, Up next and Waiting markers and the meter look as on Catalog.~~ **Retired:** fewer rows is pinned by `frontend/e2e/home-slice.spec.ts:369` (`[['Emma', 'Dune', 'Kindred']]`) and the one-row slices in `home-recency.spec.ts`; the slice renders the same spine as Catalog, which the story didn't touch, and the unchanged marker, star and meter leaves in `home-slice.spec.ts` and `book-states.spec.ts` run green in `npm run check` (code review of Story 18.1, Rejected).
- [x] AC-9: `lib/slice.test.ts` cases for the merge: the head kept; different offsets compared with `Date.parse`; equal times in the server's order; unknown ids ignored; a recently-viewed input that's empty in 18.1 and, given a time, merges as the later of the two. (done: frontend/src/lib/slice.test.ts, the `homeRun` cases, run green in this run's `check:api`)
- [x] AC-10: hold the home view refetch after Set as Up next and check the order hasn't moved before it lands. (done: frontend/e2e/home-recency.spec.ts:272, added by the code review)
- [x] AC-12: the "else the slice's last spine" branch (the old place is past the new slice's end, for example after a delete shrinks the library). (done: frontend/e2e/home-recency.spec.ts:449, added by the code review)
- [x] AC-13: the roving Tab stop follows the Book after a refetch reorders the slice. (done: frontend/e2e/home-recency.spec.ts:729)
- [x] AC-14: with no Up next the finished Book stands first; a re-read's moment plays only the ring there; the fill and ring motion at the new place (`finish-moment.spec.ts`'s recorder). (done: frontend/e2e/finish-moment.spec.ts:281 asserts the finished Book first with no Up next and records the fill and ring there; :391 plays only the ring for a re-read, whose Book stands first in its two-Book slice)
- [x] AC-16: axe under forced colors. (done: frontend/e2e/home-recency.spec.ts:758, scoped to Home's Bookcase; the shared primary Button's dark forced-colors contrast is in deferred-work.md)

## Helper probes

- **Helpers reused:** `test`, `expect` (fixtures.ts, with the `seededServer` fixture); `slice`, `sliceRows`, `sliceSpine`, `sliceSpines`, `rowCapacity`, `serverAtFakeToday`, `stopAndRemove`, `LEFT_HAND`, `LEFT_HAND_ID`, `DUNE` (home.ts); `bookId`, `callTool` (library.ts); `bookcase`, `popover` (bookcase.ts); `SORT_SHELF`, `SORT_KEY`, `REVERSED_KEY`, `REVERSED`, `spineOrder`, `storeOnce`, `TITLE_Z_A`, `BY_PAGES`, `BY_AUTHOR` and the five spine names (sort-direction.ts); `focusWindow` (update-notice.ts); `AXE_TAGS` (stats.ts). Pytest: `LibraryBuilder` (builder.py), `api_client` (helpers.py), `TEST_TZ` and the `connect_mcp` fixture (conftest.py), `McpClient`, `AGENT_TOOL_NAMES`, `DESCRIPTIONS`, `structured_of` (agent_client.py), `create_app` (bookvie.http.app, as test_stats_finishes.py does), `home` (bookvie.views). None of these was changed, so none was probed.
- **Helpers added:**
  - `packRun` (home.ts): the new slice rule, the run cut into rows of `k` with the first 3 kept. `expectedSlice` chooses rows out of the packed bookcase and is the old rule, which the gate rewrites; it stays unchanged until the build does that.
  - `sliceTitles` (home-recency.spec.ts): `sliceRows(page).flat()`, the display order without the rows.
  - `focusedSliceTitle` (home-recency.spec.ts): the title of the slice spine that has focus, `''` when focus is elsewhere. Used inside polls where the expected spine is computed and may not exist; `toBeFocused` on a locator needs that spine to exist.
  - `recordStorageReads`, `storageReads`, `resetStorageReads` (home-recency.spec.ts): every `localStorage.getItem` key the page reads. No helper records reads: `stored` (sort-direction.ts) and `storageKeys` (catalog-filter.ts) read what's stored, not what the app reads.
  - `recentShelf`, `runAfter` (home-recency.spec.ts): seed data, Books added a minute apart, and the run they make. `shelfOf` (bookcase.ts) gives no `createdAt`, and the builder's stamps interleave with Readings', so the touches wouldn't be explicit (AR84).
  - `SORT_SHELF_BY_TOUCH`, `FLOW_17`, `FLOW_17_RUN`, `FLOW_17_BY_AUTHOR`, `SHORT_WINDOW` (home-recency.spec.ts): spec-local seed and expectations.
  - Pytest: `_midnight` (00:00 on a day in the server's zone), `_instants` (`lastTouched` parsed, refusing a value without an offset), `_home_body`, `_one_touch_each`, `SOURCES`, `_with_roles`, `OLD`, `MADRID` (test_home_recency.py). No shared module parses a time map or builds a zone midnight.
- **Shipped numbers:**
  - At least 10 spines a row at 1280px (AC-7): the shipped `home-slice.spec.ts:178` asserts the same bound on the same slice; measured again by the red run (`rowCapacity` returned a value the poll used, and the leaf failed at the order, not at the bound).
  - AC-14's window, 1280 × 360: measured on the running app with the AC-14 seed (probe below): the slice's top is at 675px before the finish and 403px after it (the empty card is shorter), so at 360px it is below the fold both times; 400px would leave 3px. Asserted as measured.
  - "1 of 4 finished" (AC-14): the seed has 4 Books, the finished one the only finish.
  - The viewport widths 1280 and 900 (AC-7): the ones `home-slice.spec.ts` and `bookcase.spec.ts` use (grepped), the only widths "the bookcase tests already use".
- **Widths:** no border or outline width is asserted; E10-R1 doesn't apply.
- **Storage keys:** no new localStorage key. `bookvie.recentlyViewed` is Story 18.3's; this story only stops reading `bookvie.catalogSort` and `bookvie.catalogSortReversed`, which stay on `APP_STORAGE_KEYS` (Catalog still writes them). `APP_STORAGE_KEYS` unchanged.
- **e2e probes** (Chromium Desktop Chrome, `deviceScaleFactor` 1, light; 1280 × 720 default and 1280 × 400; `npx playwright test e2e/home-recency.probe.spec.ts`; removed with `rm`): 3 passed.
  - `packRun`: 8 items in rows of 3 gave `[[a,b,c],[d,e,f],[g,h]]`; 10 items gave 3 rows and refused a 4th row `[j]`; one item in rows of 30 gave `[[a]]`.
  - `focusedSliceTitle` on the app (Dune and Emma): `''` with nothing focused, `'Emma'` after focusing Emma's spine, not `'Dune'`.
  - `storageReads` on the app: today's Home read `bookvie.catalogSort` (the recorder sees the read the AC-8 leaf forbids); after a reset, one `getItem('probe.key')` gave exactly `['probe.key']`, not `'other.key'`.
  - AC-14's window: the slice's top before and after the finish (the numbers above); `scrollY` 204 after it at 400px.
- **pytest probes** (`uv run pytest tests/test_home_recency_probe.py`, TZ Europe/Madrid; removed with `rm`): 2 passed. `_midnight('2026-10-25')` has offset +02:00 and equals `2026-10-24T22:00Z`, and refuses `2026-10-25T00:00+01:00`; `_midnight('2026-03-29')` has +01:00 and refuses `+02:00`; `_midnight('2026-10-26')` has +01:00. `_instants` reads `+02:00` and `Z` forms of one instant as equal, and raises on a value without an offset.
- **Render-before-read:** every leaf waits web-first on shipped UI (the slice's name "Bookcase slice, N rows", Catalog's spine order in a poll, the popover's focused button) or reads inside the criterion poll before a one-shot read. `rowCapacity` runs only after the slice's name shows 3 rows (AC-7, AC-12, AC-13); `sliceRows` and `focusedSliceTitle` run inside polls, or after one passed; `storageReads` runs after the criterion poll; `dialog.boundingBox()` runs after the popover's control is focused and, again, after the poll and `toBeVisible`; AC-14's first `scrollY` read follows the slice's name, and its second follows `toBeInViewport`. Fixed while writing: none needed fixing.

## TDD Red Phase

16 skipped leaves (18 cases with AC-3's three): 6 in `backend/tests/test_home_recency.py` (`@pytest.mark.skip`) and 10 in `frontend/e2e/home-recency.spec.ts` (`test.skip`), each with a red-phase reason.

**Red today**, run after the probes above last passed, from throwaway un-skipped copies (`test_home_recency_redcopy.py`, the skip markers stripped; `home-recency.redcopy.spec.ts` with the same line numbers, `--timeout=20000`), both removed with `rm`: 8 failed and 10 failed.

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `test_home_recency.py:165` | `slicePriority` is Main, Up next, Finished: only finishes follow the head |
| AC-2 | `:285` | `slicePriority` is only Finished Yesterday |
| AC-3 | `:338` (3 cases) | the run holds no unfinished Book; neither case lists Noted |
| AC-4 | `:365` | `[] ==` the four ids: nothing is finished |
| AC-5 | `:379` | `'lastTouched'` isn't in `HomeView`'s `required` |
| AC-6 | `:405` | the third id is Finished, not Paged |
| AC-7 | `home-recency.spec.ts:158` | the rows are cut from the bookcase by Author, not the run |
| AC-8 | `:193` | Home follows Title reversed |
| AC-9 | `:253` | the slice is in Author order |
| AC-10 | `:304` | the order after the refetch is Author order |
| AC-11 | `:329` | Book 001 doesn't move |
| AC-12 | `:355` | the slice ends with Book 105, not the run's Book 076 |
| AC-13 | `:405` | End focuses Book 070 (the bookcase rows' last), not Book 076 |
| AC-14 | `:464` | the slice after Done is in Author order |
| AC-15 | `:486` | the slice is in Author order |
| AC-16 | `:501` | the slice is in Author order |

## Implementation checklist (for `bmad-build-auto`)

- [x] `views/shelf.py` `_slice_priority`: the head (Main if any, then Up next if any and not Main), then every other Book by the latest of its derived times (each date at 00:00 in the server's local zone, with that moment's offset), newest first, ties by `title_key`, then stored order; `views/models.py` `HomeView.last_touched` for exactly the ids after the head. (AC-1 to AC-4) (done: backend/tests/test_home_recency.py AC-1 to AC-4, green in this automate run)
- [x] `npm --prefix frontend run api:gen`; the gate's leaves above. (AC-5) (done: `check:api` exit 0 in this automate run, the gate's leaves green in its `npm run check`)
- [x] `get_home` needs no change beyond the view; the tool list and descriptions stay. (AC-6) (done: backend/tests/test_home_recency.py AC-6, green in this automate run)
- [x] `lib/slice`: the merge (head kept, the rest by `Date.parse` instant, newest first, stable; ids not in the view ignored; a recently-viewed input, empty in 18.1) and the packing (rows of `k`, first 3 kept); unit cases. (AC-7, AC-9) (done: frontend/src/lib/slice.test.ts and frontend/e2e/home-recency.spec.ts:143, green in this automate run)
- [x] `pages/HomePage.tsx`: stop reading Catalog's sort; pass the books in the merged order. `pages/Bookcase.tsx` slice mode: pack the run, keep 3 rows; the keys follow the run. (AC-7, AC-8, AC-13) (done: frontend/e2e/home-recency.spec.ts AC-7, AC-8, AC-13 and :729, green in this automate run)
- [x] Focus and the popover across a refetch that moves or drops a spine (`pages/Bookcase`, `lib/useSpinePopover`). (AC-10 to AC-12) (done: frontend/e2e/home-recency.spec.ts AC-10 to AC-12 and :449, green in this automate run)
- [x] The finish moment at the finished Book's new place. (AC-14) (done: frontend/e2e/home-recency.spec.ts:516 and finish-moment.spec.ts:281, green in this automate run)
- [x] Un-skip the 16 leaves and run `npm run check`. (AC-15, AC-16) (done: no skip left in either file; `npm run check` exit 0 in this automate run)

## Suite

- `npx playwright test e2e/home-recency.spec.ts`: 10 skipped (inside the red-run commands above).
- `uv run pytest tests/test_home_recency.py`: 8 skipped.
- `npx tsc -b` and oxlint on `home-recency.spec.ts` and `home.ts`: clean. Prettier on both and ruff format and check on `test_home_recency.py`: pass. The full `npm run check` wasn't run.
- `git status` after the run: only `backend/tests/test_home_recency.py`, `frontend/e2e/home-recency.spec.ts`, `frontend/e2e/home.ts` and this checklist; no `*.probe.*` file or throwaway copy.
