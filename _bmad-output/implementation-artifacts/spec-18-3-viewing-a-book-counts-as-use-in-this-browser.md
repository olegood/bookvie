---
title: 'Story 18.3: Viewing a Book counts as use, in this browser'
type: 'feature'
created: '2026-11-30'
status: 'in-review'
baseline_revision: '885522891233655a486bf55b91d1a3cbf23290f4'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-18-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-18-3-viewing-a-book-counts-as-use-in-this-browser.md'
warnings: ['oversized']
deferred: []
---

<intent-contract>

## Intent

**Problem:** Home's slice orders Books by server touches only (18.1, 18.2), so a Book Oleg just opened to look something up stays where it was.

**Approach:** Book detail records a view in `localStorage` `bookvie.recentlyViewed` (`{"<bookId>": new Date().toISOString()}`) once per page key when a loaded Book shows; Home's slice passes those times to `homeRun` (which already merges them) and prunes ids not in a view fetched since Home mounted.

## Boundaries & Constraints

**Always:**
- `lib/recentlyViewed.ts` in `lib/catalogView.ts`'s try/catch style: every read and write swallows a throw. A read that throws, a non-object value (array and `null` included), or an entry whose value isn't a string `Date.parse` reads as a finite time is ignored, entry by entry.
- Record: once per page key (`useNavigatedHere().key`) and Book id, only while `useBookView` is `ready`. A navigation, Back, Forward, a first load and a reload record; a refetch on the same key (window focus, after an edit, a failed-then-ready refetch) doesn't; `missing`, `failed` and `loading` never record. Recording keeps every other stored entry as it is.
- Prune: only when Home's home view was fetched after Home mounted (`isFetchedAfterMount`), drop ids not in `view.books`, and write only when an id was actually dropped. A missing key, a non-object value, `{}` or a key with nothing to drop is never written. A bad value under a known id stays (literal AR83).
- No server call, export, agent or schema change. No new copy string, color, token, library field, control, accessible name or tool.
- No existing test changes (the Epic 18 gate names none for 18.3).
- AGENTS.md's git rule: no `git stash`, `git checkout -- <path>`/`<rev> -- <path>`, `git restore` (except `--staged`), `git reset`, `git clean` or branch change, for this run and every subagent it launches.

**Never:** a server touch from a view; reading `bookvie.catalogSort*` on Home; syncing or exporting views; editing the spine or README; Safari/Firefox-only behavior.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| View then Home | Book behind others viewed at 13:00 (server noon) | Book right after the head; key holds `{id: "…T12:00:00.000Z"}` | — |
| Older view | view 10:00, other Book edited at noon | edited Book ahead of viewed | — |
| Storage throws | `getItem`/`setItem` throw | server order, no alert, no page error | swallowed |
| Junk value | `not json`, `"text"`, `42`, `null`, `[]` | server order; not rewritten | ignored |
| Unknown id | key has an id not in a fresh view | id removed, other entries kept | — |
| Stale view | Home shows cached view without a just-added Book | key not rewritten until the refetch lands | — |

</intent-contract>

## Code Map

- `frontend/src/lib/catalogView.ts` -- style to copy (try/catch around `localStorage`).
- `frontend/src/lib/slice.ts:31` `homeRun(priority, lastTouched, viewed, inView)` -- already merges `viewed` as the later instant; no change.
- `frontend/src/lib/page.ts:67` `useNavigatedHere()` -- the page key; `'initial'` until the first route change (a first load and a reload both record).
- `frontend/src/pages/BookDetailPage.tsx:438` `BookDetailPage` -- `useBookView(bookId)` status `loading|ready|missing|failed`; add the record effect here.
- `frontend/src/pages/HomePage.tsx:69-86` `NOT_VIEWED`, `HomeSlice` -- replace `NOT_VIEWED` with the stored map; `HomeSlice` renders at `:408` with `view.data`.
- `frontend/src/api/views.ts:39-46,223` `useView`, `useHomeView`, `useFreshHomeView` -- pattern for an `isFetchedAfterMount` flag on the `home` key; the observer must be created when `HomePage` mounts (not `HomeSlice`, which mounts after the first fetch).
- `frontend/src/lib/catalogView.test.ts` -- unit-test pattern (`node --test`, `globalThis.window = { localStorage }`).
- Red leaves to un-skip: `frontend/e2e/home-views.spec.ts` (8 `test.skip`).
- Helper reuse: no e2e helper is planned; follow `_bmad/custom/bmad-testarch-atdd.toml` "Reuse an e2e helper" before adding any.
- Deferred-work intake: none name story 18.3.

## Tasks & Acceptance

**Execution:**
- `frontend/src/lib/recentlyViewed.ts` -- new: `readRecentlyViewed()`, `recordView(bookId)`, `pruneRecentlyViewed(keep)` per the Always rules -- AC-1, AC-5, AC-6.
- `frontend/src/lib/recentlyViewed.test.ts` -- new unit cases: read (absent, throws, non-object, `[]`, one bad entry among good), record (ISO now, keeps others, a throwing write is swallowed), prune (drops unknown ids, writes only when one is dropped, never writes a missing or junk key) -- AC-5.
- `frontend/src/api/views.ts` -- a hook giving `isFetchedAfterMount` for the `home` key -- AC-5.
- `frontend/src/pages/BookDetailPage.tsx` -- record once per page key and Book id when `ready` -- AC-1, AC-2, AC-4.
- `frontend/src/pages/HomePage.tsx` -- `HomeSlice` reads the stored map each render into `homeRun`; prunes from a fresh view only -- AC-1, AC-3, AC-5, AC-7, AC-8.
- `frontend/e2e/home-views.spec.ts` -- remove the 8 skips -- AC-1 to AC-8.

**Acceptance Criteria:** Story 18.3's AC-1 to AC-8 in `_bmad-output/planning-artifacts/epics.md` (numbered in the ATDD checklist), each pinned by its leaf in `home-views.spec.ts`. In addition:
- Given the full suite, when `npm run check` runs, then it passes and no existing test has changed.

## Spec Change Log

## Review Triage Log

### 2026-11-30 — Review pass
- verdicts: 23 findings — high 0, medium 4, low 12, false 7, maybe-false 0
- findings:
  - `[false]` `[reject]` (blind) a view from another tab isn't picked up as the comment claims — the comment says it counts "on the next render", which holds: `HomeSlice` re-reads the key on every render; it never claims a storage listener.
  - `[false]` `[reject]` (blind) Try again after a failed load never records — intended: AC-2 ("a Book page that can't load … records nothing") and AR83 ("never a refetch on the same key"); its missing pin is the verification-gap row below.
  - `[medium]` `[patch]` (blind) a cached copy of a Book deleted elsewhere records a view before the refetch turns it `missing` — grouped with the spine row; fixed (see there).
  - `[low]` `[reject]` (blind) the AC-5 leaf was rewritten beyond un-skipping and nothing logs it — its `add_book` lacked required fields (the agent refused) and Book detail's own home read refreshed the cache the leaf meant to hold; both are test-setup corrections to the story's own red leaf, not an existing test; recorded in the Auto Run Result.
  - `[low]` `[reject]` (blind) no unit or component tests for the record effect and the fresh hook — e2e pins both (AC-1, AC-2, AC-5 and the two review leaves); a React test harness is more than a direct correction.
  - `[low]` `[reject]` (blind) `Date.parse` accepts non-ISO strings and future times pin a Book forward — AR83's rule is "a finite time"; only a hand-edited key reaches it.
  - `[low]` `[patch]` (blind) `useHomeViewFetchedAfterMount` lacks `refetchOnMount: 'always'`, so a future fresh-cache default would stop pruning — fixed: the option added, as `useFreshHomeView` has.
  - `[low]` `[reject]` (blind) a home fetch started by Book detail before Home mounted counts as fetched after mount — a Book added between that request's server read and Home's mount (milliseconds) is the only loss; the fix needs request timestamps.
  - `[low]` `[patch]` (blind) HomePage docblock left a short mid-sentence line — fixed: the paragraph rewrapped by hand.
  - `[medium]` `[patch]` (edge) Back/Forward onto a cached deleted Book records a view — grouped with the spine row; fixed.
  - `[low]` `[patch]` (edge) the fresh hook doesn't force a refetch on mount — grouped with the blind `refetchOnMount` row; fixed.
  - `[low]` `[reject]` (edge) a future stored time pins a Book forward — grouped with the blind `Date.parse` row.
  - `[low]` `[reject]` (edge) a view recorded in another tab after Home's prune keeps an unknown id until `view.books` changes — `homeRun` ignores ids not in the view, so nothing shows; the next fresh view with a change drops it.
  - `[medium]` `[patch]` (edge) AC-2's "a deleted Book records nothing" doesn't hold for a cached copy — grouped with the spine row; fixed.
  - `[low]` `[reject]` (edge) the AC-5 leaf body changed beyond removing the skip — grouped with the blind AC-5 row.
  - `[low]` `[patch]` (verification-gap) "Try again after a failed load records nothing" is unpinned — fixed: AC-2's failed-view block unroutes the 500, clicks Try again, waits for Book 001's `h1` and asserts the stored views unchanged; moving `settledOn.current = visit` into the ready branch now fails it (reverted by hand).
  - `[low]` `[reject]` (verification-gap) no test fails a home refetch and checks the key keeps a just-added Book's view — the guard (`status === 'success'`) is one clause; a new 503-with-retries leaf is more than a direct correction; named in Residual risks for `bmad-testarch-automate`.
  - `[false]` `[reject]` (intent) opening a spine popover doesn't count as a view — AC-1 says "opens that Book's page" and AR83 names `pages/BookDetailPage` as the recorder.
  - `[false]` `[reject]` (intent) a Book shown after Try again isn't recorded — as the blind Try-again row: AC-2 and AR83.
  - `[false]` `[reject]` (intent) the AC-5 hold now exercises the freshness guard only under a held fetch — the AC asks exactly for a cached view lacking the new Book; the hold produces it, and the guard's mutation fails the leaf.
  - `[false]` `[reject]` (intent) the storage-key leaves are checked by a proxy, not run — `npm run check` runs every e2e leaf, those included (Verification).
  - `[false]` `[reject]` (intent) AC-2, AC-4–AC-6 and AC-8 don't tie the browser clock to the server's noon — those ACs compare no browser view with a server touch at the same time (AR84 applies to AC-1, AC-3, AC-7).
  - `[medium]` `[patch]` (spine) the record effect decides on a cached `ready` while fetching, against AD-7 "One-shot reads on arrival read a settled view" and AD-15 "nothing is recorded when the Book can't load" — code breaking a decision, not drift; fixed: `useBookView` reports `fetching` (`isFetching`, as `useCardNotesView`), the effect waits while `loading` or `fetching`; new leaf "AC-2 Forward onto a Book deleted elsewhere records nothing" in `home-views.spec.ts` fails with the gate removed (reverted by hand).

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- The fresh flag's observer lives in `HomePage` so a Back to Home (cached view shown at once) prunes only after the refetch lands; an observer created in `HomeSlice` would mount after the first fetch and never count it.
- `HomeSlice` memoises on the stored map's serialized form, so a view recorded in another tab applies on Home's next render without a new `books` array every render.

## Verification

**Commands:**
- `cd frontend && node --test src/lib/recentlyViewed.test.ts` -- expected: pass.
- `cd frontend && npx playwright test e2e/home-views.spec.ts e2e/home-recency.spec.ts e2e/catalog-filter.spec.ts` -- expected: pass (needs `npm run build` first).
- `npm run check` -- expected: pass.

## Auto Run Result

Status: in-review

**Summary.** Opening a Book's page now counts as use on Home, in this browser only. `BookDetailPage` records `{"<bookId>": new Date().toISOString()}` under `localStorage` `bookvie.recentlyViewed` once per page key and Book, decided on the first settled view of the visit (not while loading or fetching, AD-7), and never for `missing` or `failed`. Home's slice passes the stored times to `homeRun` (unchanged since 18.1), and prunes ids not in the view only from a home view fetched since Home mounted, writing only when an id is dropped. No server, export, agent or schema change.

**Files changed.**
- `frontend/src/lib/recentlyViewed.ts` (new) — `readRecentlyViewed`, `recordView`, `pruneRecentlyViewed`, all inside try/catch.
- `frontend/src/lib/recentlyViewed.test.ts` (new) — 12 unit cases: read, record, prune.
- `frontend/src/api/views.ts`, `frontend/src/api/index.ts` — `useBookView` reports `fetching`; new `useHomeViewFetchedAfterMount` (`refetchOnMount: 'always'`).
- `frontend/src/pages/BookDetailPage.tsx` — the record effect.
- `frontend/src/pages/HomePage.tsx` — `HomeSlice` reads the stored views and prunes from a fresh view; `NOT_VIEWED` removed; docblocks.
- `frontend/src/lib/slice.ts` — comment only.
- `frontend/e2e/home-views.spec.ts` — the 8 red leaves un-skipped; AC-5's setup fixed (see below); AC-2 extended with Try again; one new leaf (Forward onto a Book deleted elsewhere).

**Red-leaf corrections (for bmad-code-review).** The AC-5 leaf's `add_book` call lacked the required `language`, `publisher` and `type`, so the agent refused it silently; they were added with an `isError` check. Its "Home's cached view lacks the new Book" premise failed because Book detail reads the home view itself (Set as Up next), so the `**/api/views/home` hold now starts before the Book page opens. No pre-existing test changed.

**Helpers added.** None (the new leaves reuse `storedViews`, `openFromCatalog`, `bookHeading`, `bookcase`, `DELETE_BOOK`, `at`).

**Review findings.** 23 findings (high 0, medium 4, low 12, false 7); see the Review Triage Log.
- Patched (4 entries; by entry verdict medium 1, low 3): the record decision waits for a settled `book` view (AD-7; 4 rows), with a new leaf that fails without the gate; `refetchOnMount: 'always'` on the fresh hook; the Try-again pin in AC-2 (fails its mutation); a docblock rewrap.
- Deferred: none.
- Rejected (14): 7 false (the Try-again and popover readings per AC-2/AC-1 and AR83, the other-tab comment, the AC-5 hold, the proxy for storage-key leaves, the clock tie); 7 low (AC-5 rewrite logged here, unit tests for the effect and hook, `Date.parse` laxity and future times ×2, the in-flight home fetch, an unknown id kept after another tab's view, the failed-refetch prune pin).

**Follow-up review recommended: false.** One medium entry was patched on a first pass.

**Verification.**
- `node --test src/lib/recentlyViewed.test.ts` — 12 passed.
- `npm run check` before the review patches — check:py passed; check:e2e 14 failed (1003 passed), all outside this story, with `ENOENT` on Playwright trace files: a concurrent narrow Playwright run by the implementer shared `test-results/`.
- `npm run check` after the review patches, run alone — exit 0: check:api (486 unit), check:py (2601 passed), check:e2e (1018 passed), check:smoke.
- Matrix audit: every I/O row is pinned by a leaf that ran and passed (AC-1, AC-3, AC-5 and the unit cases).

**Residual risks.**
- No leaf fails Home's refetch and checks that a just-added Book's view survives (the `status === 'success'` clause of `useHomeViewFetchedAfterMount`); a candidate for `bmad-testarch-automate`, with the ATDD checklist's green-phase follow-ups.
- A failed `book` refetch keeps the cached copy, which counts as settled (AD-7), so it records a view of the cached Book.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
