---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-11-30'
storyId: '18.3'
storyKey: '18-3-viewing-a-book-counts-as-use-in-this-browser'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-183-viewing-a-book-counts-as-use-in-this-browser'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-18-3-viewing-a-book-counts-as-use-in-this-browser.md'
generatedTestFiles:
  - 'frontend/e2e/home-views.spec.ts'
  - 'frontend/e2e/home.ts (FLOW_17, FLOW_17_RUN, FLOW_17_BY_AUTHOR moved from home-recency.spec.ts)'
  - 'frontend/e2e/home-recency.spec.ts (imports the moved Flow 17 constants; no leaf changed)'
  - 'frontend/e2e/catalog-filter.spec.ts (APP_STORAGE_KEYS gains bookvie.recentlyViewed)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 18 intro, gate, out of scope; Story 18.3; AR81, AR83, AR84; FR-24; UX-DR116, UX-DR117, UX-DR121)'
  - '_bmad-output/implementation-artifacts/epic-18-context.md (Recently viewed, Client merge, Flow 17)'
  - '_bmad-output/planning-artifacts/home-recent-use-plan-2026-11-29.md (D4, D7, D8, D12, §5 Viewing and Empty and broken browser state)'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml (18-1 and 18-2 done, 18-3 backlog)'
  - '_bmad-output/test-artifacts/atdd-checklist-18-1-home-puts-the-recently-used-books-first.md and atdd-checklist-18-2-edits-count-as-use.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'frontend/src/lib/slice.ts (homeRun), lib/catalogView.ts, lib/page.ts (useNavigatedHere, pageKey), pages/HomePage.tsx (HomeSlice, NOT_VIEWED), pages/BookDetailPage.tsx (view states), pages/NotFoundPage.tsx, api/views.ts (useHomeView, useFreshHomeView, isFetchedAfterMount), components/SpinePopover.tsx (Open book →), components/AppShell.tsx (the alert region)'
  - 'frontend/e2e/home.ts, home-recency.spec.ts, home-edits.spec.ts, fixtures.ts, library.ts, bookcase.ts, intents.ts, sort-direction.ts, catalog-filter.ts, catalog-filter.spec.ts, card-note-add-another.ts, card-note-boxes.spec.ts, restore.ts, dev-mode.ts, stats.ts, update-notice.ts'
  - 'backend/bookvie/agent/read_tools.py (get_book takes bookId)'
  - 'knowledge: data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, playwright-cli, fixture-architecture, network-first, test-levels-framework, test-priorities-matrix, ci-burn-in'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given Home in a browser with page.clock set to an explicit instant after the server''s noon (AR84), and a Book behind several others in the slice, when Oleg opens that Book''s page from Catalog and goes Back to Home, then the Book stands right after the head, and bookvie.recentlyViewed holds its id with that instant from new Date().toISOString() (AR83).' }
  - { id: AC-2, idSource: generated, text: 'Given Book detail, when Oleg navigates to it, goes Back and Forward onto it, and reloads it, then each records a view; a window-focus refetch on the same page records nothing, and a Book page that can''t load (a deleted Book, a failed view) records nothing (AR83, UX-DR117).' }
  - { id: AC-3, idSource: generated, text: 'Given a Book viewed at 10:00 and another Book edited at the server''s noon, then a view at 13:00, when Home renders after each, then the 10:00 view stands behind the noon edit and the 13:00 view ahead of it: the merge compares instants (AR81).' }
  - { id: AC-4, idSource: generated, text: 'Given an agent calling get_book on a Book, when Home is fetched, then the Book doesn''t move: an agent''s read isn''t a view (AR83).' }
  - { id: AC-5, idSource: generated, text: 'Given bookvie.recentlyViewed empty, storage that throws, a value that isn''t an object, one bad entry among good ones, and an id not in the library, when Home renders, then each gives the server''s order plus the readable entries with no error and no alert, the bad entry alone is ignored, and the unknown id is pruned from the key (AR83); and a missing key, or one with nothing to drop, is never written, and Home prunes only from a view fetched since it mounted, so a Book added a moment ago keeps its view.' }
  - { id: AC-6, idSource: generated, text: 'Given a view recorded, when the network is watched and an export is made, then recording sends no request, and the export holds no view; a second browser context sees no views and orders the slice by the other touches alone (UX-DR117).' }
  - { id: AC-7, idSource: generated, text: 'Given Flow 17''s library and a view of Refactoring seeded on Monday evening, when Oleg opens Home on Tuesday, then the slice is Atomic Habits, Designing Data-Intensive Applications, A Philosophy of Software Design, Thinking in Systems, Refactoring, all on the first row; and Set as Up next on A Philosophy of Software Design puts it second with focus on its spine, Catalog is still by Author, and in a fresh browser context only Refactoring moves, back to where its pause puts it (UX-DR121).' }
  - { id: AC-8, idSource: generated, text: 'Given the changes above, when npm run check runs, then no existing test changes (the Epic 18 gate names none for Story 18.3), and the storage-key leaves that visit Home keep their before-and-after reads.' }
---

# ATDD Checklist: Story 18.3 Viewing a Book counts as use, in this browser

## Preflight

- **Branch:** `jasper-portal` at `8c95efe`, clean at the start (a git worktree of the bookvie repo). This run stays on that branch.
- **Stack:** `fullstack`, auto-detected. Playwright (`frontend/playwright.config.ts`, Chromium only, `TZ` and `timezoneId` Europe/Madrid) and pytest are in place. The story is frontend only: a new `lib/recentlyViewed.ts`, a record in `pages/BookDetailPage`, and the recently viewed input and pruning in `pages/HomePage` (`homeRun` already takes the input since 18.1). No server change.
- **Story:** `epics.md` Story 18.3 has 8 Given/When/Then criteria with no ids. They are numbered AC-1 to AC-8 in source order (registry above). Each "And" line belongs to the criterion above it. No story spec file exists yet; as for 18.1 and 18.2, the build writes `spec-18-3-…` and the story text in `epics.md` is the source.
- **Epic gate:** 18.3 is not Epic 18's first story, so the spine-drift stop doesn't apply. `sprint-status.yaml` reads `done` for 18.1 and 18.2, and `backlog` for 18.3. 18.3 closes Epic 18: after its automate step come the Epic 18 retro and its before-next-epic items (AGENTS.md → Epic boundaries).
- **Config:** `tea_use_playwright_utils: false` (Traditional Patterns), no Pact, `tea_browser_automation: auto`, `tea_execution_mode: auto`.
- **What exists today:**
  - `homeRun(priority, lastTouched, viewed, inView)` (`lib/slice.ts`) already merges a `viewed` map as the later of the two instants. `HomeSlice` passes `NOT_VIEWED`, an empty object.
  - `useHomeView` is the plain `useView('home')`: a remount shows the cached view first and refetches. `useFreshHomeView` shows only a view fetched after mount (`isFetchedAfterMount`), the hook pattern AR83's pruning rule needs.
  - `useNavigatedHere()` (`lib/page.ts`) gives the page key: the location key of the last route change, `'initial'` until the first. A POP (Back, Forward) and a reload are route changes; a same-page replace isn't.
  - `BookDetailPage` shows `loading`, `ready`, `missing` (`NotFoundPage`, "Page not found") or `failed` (`FailedBook`: an `h1` "Book", the alert, **Try again**). Window focus refetches every view (`refetchOnWindowFocus: true`).
  - Nothing reads or writes `bookvie.recentlyViewed`.

## Generation Mode

**AI generation, sequential, in this session** (16.2, 17.1, 18.1 and 18.2 precedent). The run already held every selector and helper the leaves need, so no 4A or 4B subagent was launched and no recording was made: the controls are shipped (the Spine popover's "Open book →", Book detail's `h1`, the slice), only the order and the stored key are new.

**No unit leaves, no API leaves.** A skipped `lib/recentlyViewed.test.ts` that imports a module that doesn't exist yet would break `tsc -b` (15.2, 16.2, 17.1, 18.1 precedent), so its unit cases are green-phase work for the build (below). The story has no server change; AC-4's agent read goes through `/mcp` from the e2e leaf (`callTool`).

## Test Strategy

| AC | Level | Priority | Leaf (`frontend/e2e/home-views.spec.ts`) | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | E2E | P0 | `:91` | (poll, `:117`) after Catalog → Book 002 → Back → Back, the slice is Book 001 (Main), Book 002, then Book 008 down to Book 003 |
| AC-2 | E2E | P1 | `:125` | (poll, `:140`) after the navigation, the key is `{Book 002: 13:00 CET as ISO}` |
| AC-3 | E2E | P1 | `:182` | (poll, `:195`) after the 10:00 view, the slice is Book 001, Book 004, Book 003, Book 002 |
| AC-4 | E2E | P1 | `:214` | (poll, `:227`) after a browser view of Book 001 and `get_book` on Book 002, the slice is Book 001, Book 004, Book 003, Book 002 (Book 002 where the server puts it) |
| AC-5 | E2E | P1 | `:233` | (poll, `:249`) with Book 001 good, Book 002 `"not a time"` and an unknown id stored, the slice is Book 001, Book 004, Book 003, Book 002 |
| AC-6 | E2E | P1 | `:335` | (poll, `:357`) after the view, `{viewed: {Book 001: 13:07:11.123Z}, sent: []}`: recorded, and no request but view reads |
| AC-7 | E2E | P1 | `:381` | (poll, `:395`) the slice is one row: Atomic Habits, DDIA, A Philosophy of Software Design, Thinking in Systems, Refactoring, The Pragmatic Programmer, Clean Code, Sapiens |
| AC-8 | E2E | P2 | `:420` | (poll, `:442`) `{run: [Book 002, Book 004, Book 003, Book 001], keys: before, raw}`: the view counts, and the stored keys and the key's bytes are as before |

**AC-1** opens the Book from Catalog through the Spine popover's "Open book →" and reads "goes Back to Home" as two Backs (Book → Catalog → Home), the way the story's path runs.

**AC-4**'s criterion holds today for Book 002 alone (nothing moves), so its leaf also records a browser view of Book 001: the run it asserts is the merge with the view (red today) and Book 002 unmoved. A `get_book` that recorded a view would put Book 002 second.

**AC-6**'s first assertion pairs the stored view (red today) with the requests seen while recording, so it can't pass on "nothing recorded, nothing sent". The red run showed `sent: []` today.

**AC-8** is partly meta: "no existing test changes" is checked by `npm run check` and the review (see Spec questions 6). Its leaf pins the reason the storage-key leaves stay green: Home counts a stored view and writes nothing, the key's bytes stay as stored (spaced, so even a rewrite of the same entries would show) and no key appears or goes.

## What each leaf covers after its first assertion

- **AC-1.** The key holds exactly `{Book 002: "2026-10-28T12:00:00.000Z"}` (13:00 CET from `new Date().toISOString()`).
- **AC-2.** Back then Forward records again at 13:05; a reload at 13:10. A window-focus refetch at 13:15, after an edit renames the Book (the new `h1` proves the refetch rendered), leaves 13:10. A deleted Book's page ("Page not found") and a failed view (**Try again** shows) add nothing.
- **AC-3.** After Book 002 is edited at the server's noon (`editBook`, `--fake-today`) and the window regains focus: Book 002, Book 001, Book 004, Book 003. After a 13:00 view of Book 001: Book 001, Book 002, Book 004, Book 003.
- **AC-4.** `get_book` answered without error; the key holds only Book 001.
- **AC-5.** The unknown id is pruned and Book 001's entry stays (the bad entry's fate isn't pinned: Spec question 1). Then, each after a reload: `not json`, `"text"`, `42`, `null` and `[]` give the server's order; `{}` gives it and stays `{}`; a spaced entry with nothing to drop puts Book 003 first and keeps its bytes; a missing key stays missing. A second tab whose storage throws on the key opens a Book page and Home with the server's order, an empty alert region and no page error. Last, an agent adds "Freshly Added", Oleg opens it from Catalog, and Home's refetch is held: while the cached view (4 Books, no Freshly Added) shows, the key still holds the new Book's view; once the refetch lands, Freshly Added is first and its view is still stored. No page error, empty alert region.
- **AC-6.** The export's entries hold no `recentlyViewed` and no `13:07:11`. This browser's Home puts Book 001 first; a second context's Home shows the server's order and has no key.
- **AC-7.** **Set as Up next** on Philosophy: Atomic Habits, Philosophy, Thinking in Systems, Refactoring, Pragmatic, Clean Code, Sapiens, DDIA (DDIA goes back by its January add), with focus on Philosophy's spine. Catalog by Author (`FLOW_17_BY_AUTHOR`). A fresh context: the same with Refactoring between Clean Code and Sapiens, where its 15 September pause puts it.
- **AC-8.** (All in the one poll.)

## Existing tests this story changes (for the build)

None. The Epic 18 gate names none for Story 18.3: no existing leaf opens a Book page and then checks Home's slice in the same test (`finish-moment.spec.ts:296` and `:472` assert only visibility and motion). The storage-key leaves that visit Home stay green because Home writes the key only when it drops an id (AR83), which AC-5 and AC-8 pin.

This run touched two existing spec files, neither a leaf: `home-recency.spec.ts` imports `FLOW_17`, `FLOW_17_RUN` and `FLOW_17_BY_AUTHOR` from `home.ts` (moved there unchanged, Epic 11 retro item 78), and `catalog-filter.spec.ts`'s `APP_STORAGE_KEYS` and its comment gain `bookvie.recentlyViewed` (Epic 10 retro item 71). Both files pass unchanged in behavior (run below).

**Code the spine names (not tests):** `lib/recentlyViewed.ts` (new), `pages/BookDetailPage.tsx` (record once per page key on a loaded Book), `pages/HomePage.tsx` (`HomeSlice` reads the key instead of `NOT_VIEWED`, and prunes from a fresh view only).

## Spec questions for the build and review

1. **The bad entry when pruning (AC-5).** AR83 says Home rewrites the key "without ids not in its view". The leaf asserts the unknown id goes and the good entry stays, and doesn't pin whether a bad value for a known id survives the rewrite. Keeping it is the literal reading.
2. **A value that isn't an object (AC-5).** The leaf pins only the order. Whether Home rewrites such a value is open; AR83's "only when it actually drops an id" suggests it doesn't.
3. **A first load counts.** AC-3, AC-4 and AC-5 open Book pages with `page.goto`. AR83 counts a reload; a first load is the same page key (`'initial'`), so it records too.
4. **"Goes Back to Home" (AC-1).** Read as two Backs; one Back from the Book page lands on Catalog.
5. **Storage that throws (AC-5).** The leaf throws for `bookvie.recentlyViewed` only, on both read and write, so the other keys keep working as they do in the shipped app.
6. **"No existing test changes" (AC-8)** and this run's two edits to existing spec files (above): neither changes a leaf or an expectation. The review should read them as test infrastructure required by the retro items, not as changed tests.
7. **The never-written checks (AC-5).** `stored` is read once, right after the poll that saw the merged order: a rewrite in an effect after that render would usually land before the read but isn't forced to. A recorder of `setItem` calls (like home-recency's `recordStorageReads`) would close that gap: green-phase follow-up below.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] `lib/recentlyViewed.test.ts` unit cases: read (absent, throws, non-object, `[]`, one bad entry among good ones), record (writes `new Date().toISOString()`, keeps other entries, a write that throws is swallowed), prune (drops ids not in a set, writes only when one is dropped, never writes a missing key). (done: `frontend/src/lib/recentlyViewed.test.ts`, 12 cases from `:35`, run green in the automate run)
- [x] AC-1: a view of the Main book or of Up next moves nothing (the head keeps its places). (done: `frontend/e2e/home-views.spec.ts:560` "AC-1 a view of the Main book, then of Up next, moves nothing")
- ~~AC-2: a client-side navigation from one Book page straight to another records both; a same-page replace on Book detail (if any) records nothing.~~ **Retired:** Book detail has no link to another Book page, so every path between two Book pages passes Catalog or Home (AC-2's navigation, Back and Forward leaves, `home-views.spec.ts:124`); its only `replace` navigation goes to `/catalog` after a delete (`frontend/src/pages/BookDetailPage.tsx:519`), not to the same page.
- [x] AC-3: a view at exactly the server's `lastTouched` instant keeps the server's order (the stable sort). (done: `frontend/src/lib/slice.test.ts:129`, at the unit level, where `homeRun` decides it; it fails with a tie-break that favours viewed Books)
- [x] AC-5: record `setItem` calls on the key while Home renders a missing key, `{}` and a key with nothing to drop, and assert none (Spec question 7). (done: `frontend/e2e/home-views.spec.ts:589` "AC-5 Home never writes a missing key, an empty one or one with nothing to drop")
- [x] AC-6: Catalog's order is unchanged by a view. (done: `frontend/e2e/home-views.spec.ts:638` "AC-6 Catalog’s order is unchanged by a view recorded in this browser")

## Helper probes

- **Helpers reused:** `test`, `expect` (fixtures.ts, with `seededServer`); `serverAtFakeToday`, `stopAndRemove`, `recentShelf`, `runAfter`, `slice`, `sliceRows`, `sliceSpine`, `sliceSpines`, `sliceTitles` (home.ts); `bookId`, `callTool` (library.ts); `bookcase`, `popover` (bookcase.ts); `DELETE_BOOK`, `editBook` (intents.ts); `stored`, `storeOnce`, `spineOrder` (sort-direction.ts); `storageKeys` (catalog-filter.ts); `zipEntries` (card-note-add-another.ts); `exportOf` (restore.ts); `mainNav` (dev-mode.ts); `focusWindow` (update-notice.ts); `FLOW_17`, `FLOW_17_BY_AUTHOR` (moved unchanged from home-recency.spec.ts to home.ts, with `FLOW_17_RUN`). The throwing-storage init script follows `card-note-boxes.spec.ts:147`'s pattern. None of these was changed, so none was probed.
- **Helpers added:**
  - `storedViews` (home-views.spec.ts): `stored(page, VIEWED_KEY)` parsed as JSON, `null` when absent. `stored` returns the raw string; no helper parses this key.
  - `openFromCatalog` (home-views.spec.ts): from Catalog, a spine's popover, "Open book →", then the Book's `h1`. No shared helper opens a Book page through Catalog (the specs that do it inline it).
  - `bookHeading`, `navLink`, `at` (home-views.spec.ts): the Book page's `h1`; `mainNav`'s Home or Catalog link; an instant on the fake day in CET. `home-recency.spec.ts`'s own `navLink` uses `getByRole('navigation')` without the banner; this one goes through the shared `mainNav`.
  - `VIEWED_KEY`, `SERVER_RUN_4`, `FLOW_17_VIEWED_RUN`, `FLOW_17_UP_NEXT_RUN`, `FLOW_17_UP_NEXT_ELSEWHERE` (home-views.spec.ts): spec-local key and expectations.
- **Shipped numbers:** none quoted. The slice names ("Bookcase slice, 1 row" for 4 and 8 Books at 1280 × 720 and for Flow 17 at 1280 × 900) and Catalog's ("Bookcase, 3 books", "4 books", "5 books") are preconditions the red run passed before each leaf's criterion failed.
- **Widths:** no border or outline width is asserted; E10-R1 doesn't apply.
- **Storage keys:** added `bookvie.recentlyViewed` to `APP_STORAGE_KEYS` (`frontend/e2e/catalog-filter.spec.ts:47`), with lib/recentlyViewed named as its owner in the comment above the list.
- **e2e probe** (Chromium Desktop Chrome, `deviceScaleFactor` 1, light, 1280 × 720; `npx playwright test e2e/home-views.probe.spec.ts`; removed with `rm`): 1 passed. `storedViews` (an exact copy) on the app returned `null` with no key; with `{ "a-1" : "2026-10-28T12:00:00.000Z" }` stored it returned `{"a-1":"2026-10-28T12:00:00.000Z"}`, and was not equal to `…00.001Z` or to the same time under `a-2`.
- **Render-before-read:** every one-shot read follows a web-first wait on shipped UI or a passed poll. `storedViews` is read inside polls (AC-2, AC-6) or after the criterion poll (AC-1, AC-4), after the renamed `h1` (AC-2's focus refetch), "Page not found" and **Try again** (AC-2), and after the slice's 4 spines (AC-5's held refetch); `stored` after a passed order poll (AC-5, AC-6's second context); `storageKeys` "before" after Catalog's bookcase name (AC-8); `page.url()` after the Book's `h1` (AC-5). Fixed while writing: none needed fixing.

## TDD Red Phase

8 skipped leaves in `frontend/e2e/home-views.spec.ts` (`test.skip`), each with a red-phase reason comment.

**Red today**, run after the probe above passed, from a throwaway un-skipped copy (`home-views.redcopy.spec.ts`, the same line numbers, `--timeout=30000`), removed with `rm`: 8 failed, each at its first assertion, with every precondition before it passing.

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `home-views.spec.ts:117` | Book 002 stays last: no view is recorded or merged |
| AC-2 | `:140` | the key is `null` |
| AC-3 | `:195` | Book 001 stays last |
| AC-4 | `:227` | Book 001 stays last |
| AC-5 | `:249` | Book 001 stays last: Home reads no stored view |
| AC-6 | `:357` | `viewed` is `null` (`sent` was `[]`) |
| AC-7 | `:395` | Refactoring stands where its pause puts it, after Clean Code |
| AC-8 | `:442` | Book 002 stays third |

## Implementation checklist (for `bmad-build-auto`)

- [x] `lib/recentlyViewed.ts`, in `lib/catalogView.ts`'s try/catch style: read the key as `{id: ISO}` ignoring a throw, a non-object value and each entry `Date.parse` can't read as a finite time; record `new Date().toISOString()` under an id; prune ids not in a given set, writing only when one is dropped. Unit cases (follow-ups above). (AC-5, AC-6) (done: `frontend/src/lib/recentlyViewed.test.ts` and AC-5 `home-views.spec.ts:296`, green in the automate run)
- [x] `pages/BookDetailPage.tsx`: record once per page key (`useNavigatedHere`) when a loaded Book shows; never on a refetch with the same key, never for `missing` or `failed`. (AC-1, AC-2, AC-4) (done: AC-2 `home-views.spec.ts:124`, `:185` and `:212`, green in the automate run)
- [x] `pages/HomePage.tsx` `HomeSlice`: pass the read map to `homeRun` instead of `NOT_VIEWED`, read again on each mount and render; prune only from a view fetched since mount (`isFetchedAfterMount`). (AC-1, AC-3, AC-5, AC-7, AC-8) (done: AC-1 `:91`, AC-5 `:296` and `:519`, AC-8 `:489`, green in the automate run)
- [x] No server call, export or agent change. (AC-4, AC-6) (done: AC-4 `home-views.spec.ts:278`, AC-6 `:406`)
- [x] Un-skip the 8 leaves and run `npm run check`. (AC-8) (done: no `test.skip` left in `home-views.spec.ts`; `npm run check` exit 0 in the automate run)

## Suite

- `npx playwright test e2e/home-views.spec.ts e2e/home-recency.spec.ts e2e/catalog-filter.spec.ts`: 8 skipped, 38 passed (the moved Flow 17 constants and the storage-key list).
- Prettier on the four changed e2e files: unchanged. `npx tsc -b` and oxlint on them: clean. The full `npm run check` wasn't run.
- `git status` after the run: only `frontend/e2e/home-views.spec.ts` (new), `frontend/e2e/home.ts`, `frontend/e2e/home-recency.spec.ts`, `frontend/e2e/catalog-filter.spec.ts` and this checklist; no `*.probe.*` file or throwaway copy.
