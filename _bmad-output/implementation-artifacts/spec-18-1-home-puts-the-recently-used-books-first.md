---
title: 'Story 18.1: Home puts the recently used Books first'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_revision: 'f26b1e464786f7aa6fb8bce5e14da99407825153'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-18-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-18-1-home-puts-the-recently-used-books-first.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (Consistency Conventions "Title ordering (server)"; AD-6 Home slice order), reconciled before the next epic: the row says server title orderings tie by Book id and names only find_book as an exception, while AD-6 and the code tie Home's slice by stored order.
    evidence: |-
      ARCHITECTURE-SPINE.md Consistency Conventions row "Title ordering (server)" (about line 468) says "ties by Book id"; AD-6 Home slice order says "then the Books' stored order in books"; backend/bookvie/views/shelf.py _slice_priority sorts stably by title_key, then by instant, keeping stored order; test_home_slice.py pins ["book-b", "book-a"].
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md
    severity: low
---

<intent-contract>

## Intent

**Problem:** Home's bookcase slice shows rows cut from Catalog's remembered sort, chosen by Main, Up next and recent finishes, so the Books Oleg is using right now are often not on it (issue #5).

**Approach:** The server orders every Book after the head (Main, then Up next) by its derived last touch, newest first, and sends each one's time as `HomeView.lastTouched`. The client merges those times (with a recently-viewed input that stays empty until 18.3) into a run, packs the run into rows as the bookcase does, and keeps the first 3 rows. Home stops reading Catalog's sort.

## Boundaries & Constraints

**Always:**
- Last touch = latest of every Reading's `lastProgressUpdate`, `startDate`, `pausedAt`, `finishDate`, every Card note's `createdAt`, and the Book's `createdAt`. A date counts as 00:00 that day in the server's local zone, with that moment's own offset (DST-correct). Times compare as instants (AR80).
- Ties go by `title_key`, then stored order in `library.books`, never Book id. `slicePriority` = head + exactly `lastTouched`'s keys, each id once. A role naming a missing Book is skipped.
- Client (AR81): the head (priority ids not in `lastTouched`) keeps its places; the rest are sorted by `Date.parse` milliseconds, newest first, with a stable sort; ids not in the view are ignored; no touch is derived on the client.
- Focus (UX-DR118): focus, the Tab stop and an open popover follow their Book across a refetch. When a Book leaves the slice and its spine held focus or its popover was open (the popover closes), focus goes to the spine now at the same index in the slice's display order, else the slice's last spine.
- Change only the existing tests the Epic 18 gate names for Story 18.1 (epics.md, Epic 18 → Gate), as it says. Add `HomeView.last_touched` in Python, then run `npm --prefix frontend run api:gen`. Never hand-edit `schema.d.ts`.
- AGENTS.md's git rule: no `git stash`, `git checkout -- <path>`/`<rev> -- <path>`, `git restore` (except `--staged`), `git reset`, `git clean` or branch change, for this run and every subagent it launches.

**Never:** a label, help text, setting, copy string, color, token, library field, control, accessible name, agent tool or tool description; Catalog behavior changes; reading `bookvie.catalogSort`/`bookvie.catalogSortReversed` on Home; edit stamps (18.2) or recently-viewed storage (18.3); editing the architecture spine or README.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Order | Main, Up next, Books each touched once | `slicePriority` Main, Up next, newest touch first | No error expected |
| Date vs timestamp | pause dated D, page logged D 09:00 | page logged first (pause = D 00:00 local) | DST Sundays use that midnight's offset |
| No roles | no Main and/or no Up next | head 0–1 ids, none in `lastTouched` | missing-role Book skipped |
| Ties | equal instants | title key, then stored order | — |
| Client merge | `lastTouched` with mixed offsets, equal times, unknown id | head kept, by instant, equal = server order, unknown ignored | an unparseable time sorts last (NaN → -Infinity) |
| Spine leaves slice | focused spine or open popover pushed past row 3 | popover closes; focus at same index, else last spine | — |

</intent-contract>

## Code Map

- `backend/bookvie/views/shelf.py:157` `_slice_priority` -- replace with head + run by last touch; also return the `lastTouched` map; `home()` at `:221` fills `last_touched`.
- `backend/bookvie/views/models.py:156` `HomeView.slice_priority` -- update its docstring; add `last_touched: dict[str, AwareDatetime]` right after it (camelCase alias via `_View`).
- `backend/bookvie/domain/model.py:42-97` -- `Reading` dates/`last_progress_update`, `CardNote.created_at`, `Book.created_at` (read only).
- Local zone: `datetime.combine(day, time()).astimezone()` (the same idiom as `domain/clock.py:39`); the tests run with `TZ=Europe/Madrid` (`tests/conftest.py`).
- `frontend/src/lib/slice.ts` -- `sliceRows(ids, k, priority, mainId)` → becomes `sliceRows(run, k)` (pack, keep `SLICE_ROWS`); add `homeRun(priority, lastTouched, viewed, inView)`.
- `frontend/src/lib/useSliceRows.ts` -- drop `priority`/`mainId`; `books` arrive in run order.
- `frontend/src/pages/HomePage.tsx:69` `HomeSlice` -- drop `readCatalogSort`/`readCatalogSortReversed`/`sortBooks`; pass `books` in `homeRun` order; doc comment at `:97`.
- `frontend/src/pages/Bookcase.tsx` -- `SliceProps.slice` no longer carries `priority`; the Tab stop keeps its index so a stop that left the slice falls to the same index (slice mode only); the `sliceFocused` refocus effect then focuses it.
- `frontend/src/lib/useSpinePopover.ts` -- `vanished` effect: in slice mode, focus the spine at the open spine's last index, else the last spine; Catalog's fallback unchanged.
- `frontend/src/lib/useFinishMoment.ts` -- already scrolls the finished spine wherever it is (read only).
- Tests: `backend/tests/test_home_recency.py`, `frontend/e2e/home-recency.spec.ts` (red, un-skip); the gate's leaves in `test_home_slice.py`, `test_views.py`, `api/views.test.ts`, `lib/slice.test.ts`, `e2e/home.ts` `expectedSlice` (reuse `packRun`), `home-slice.spec.ts`, `catalog-sort*.spec.ts`, `catalog-filter.spec.ts`, `catalog-publisher-filter.spec.ts`, `favourites-chip.spec.ts`, `finish-moment.spec.ts`.
- Helper reuse: `packRun` (home.ts) is the e2e oracle, with no new helper planned; follow `_bmad/custom/bmad-testarch-atdd.toml` "Reuse an e2e helper" before adding any.
- Deferred-work intake: none name story 18.1.

## Tasks & Acceptance

**Execution:**
- `backend/bookvie/views/models.py`, `backend/bookvie/views/shelf.py` -- `_last_touch(book)` and the new order, plus `last_touched` -- AC-1 to AC-4, AC-6.
- `frontend/src/api/generated/schema.d.ts` -- regenerate with `npm --prefix frontend run api:gen` -- AC-5.
- `frontend/src/lib/slice.ts`, `slice.test.ts` -- `homeRun` and the new `sliceRows`; unit cases for the head kept, mixed offsets, equal times, unknown ids, empty and non-empty viewed input -- AC-7, AC-9.
- `frontend/src/lib/useSliceRows.ts`, `frontend/src/pages/HomePage.tsx`, `frontend/src/pages/Bookcase.tsx` -- run order, no Catalog sort, Tab stop by index -- AC-7, AC-8, AC-10, AC-12, AC-13.
- `frontend/src/lib/useSpinePopover.ts` -- old-place focus when the open spine leaves the slice -- AC-11, AC-12.
- `backend/tests/test_home_recency.py`, `frontend/e2e/home-recency.spec.ts` -- remove the skips -- AC-1 to AC-16.
- The gate's existing leaves -- update exactly as epics.md Epic 18 → Gate says for Story 18.1 -- AC-5.

**Acceptance Criteria:** Story 18.1's AC-1 to AC-16 in `_bmad-output/planning-artifacts/epics.md` (numbered in the ATDD checklist), each pinned by its leaf in `test_home_recency.py` or `home-recency.spec.ts`. In addition:
- Given the full suite, when `npm run check` runs, then it passes and no test outside the gate's list has changed.

## Spec Change Log

## Review Triage Log

### 2026-11-29 — Review pass
- verdicts: 30 findings — high 0, medium 3, low 14, false 13, maybe-false 0
- findings:
  - `[low]` `[patch]` (blind) `HomePage.tsx` imports `../lib/slice.ts` out of path order — fixed: moved between `relativeDay.ts` and `today.ts`.
  - `[medium]` `[patch]` (blind) `catalog-sort.spec.ts` (Pages leaf) and `catalog-sort-direction.spec.ts` AC-6 build Home's expected run from `byPages`/`fewestFirst`, so the oracle follows the sort the test says Home ignores (it passes only because pages run opposite to creation) — fixed: the rest is built from creation order, newest first.
  - `[low]` `[reject]` (blind) the `front`/`rest` construction is repeated across specs — a shared helper would add surface in fixtures the gate leaves unchanged; with the oracle fix above each copy derives from creation order.
  - `[low]` `[reject]` (blind) `BY_TOUCH` and an inline recency literal are duplicated across specs — `sort-direction.ts`, where they would be shared, is on the gate's unchanged list; each is a local constant seeded from the same shelf, so a seed change fails in each spec loudly.
  - `[false]` `[reject]` (blind) the added `not.toEqual(BY_TITLE…)` lines can never fail — they pin that the recency order differs from the sort order in the rendered DOM, which is the criterion's point; no bad outcome.
  - `[false]` `[reject]` (blind) the throwing-storage tests no longer test storage — they still guard no alert and no errors with throwing storage, and their titles now say "by last touch".
  - `[low]` `[reject]` (blind) the Start dialog's Cancel falls back to the shelf or `main` when the spine left the slice meanwhile — needs an agent change refetched while the modal is open; UX-DR118's old-place rule names a focused spine or an open popover, not the Start dialog; the fix would add a branch.
  - `[false]` `[reject]` (blind) `openIndex` -1 sends focus to the first spine; never reset; closure behind the lint disable — a popover opens only from a spine in `ids`, and the effect records its index on that commit, before any later render can drop it; a new open overwrites it; the vanish effect reads `ids` of the render that dropped the spine, which is the one wanted.
  - `[medium]` `[patch]` (blind, grouped with verification-gap AC-12) no test distinguishes "the spine now at its old index" from "the slice's last spine" — fixed: see the verification-gap row.
  - `[low]` `[patch]` (blind) `Bookcase.tsx` re-sets the Tab stop on Catalog whenever its index changes — fixed: the index is tracked only in slice mode, so Catalog's stop updates exactly as before.
  - `[low]` `[reject]` (blind) `_midnight` is ill-defined where DST starts at 00:00 (America/Santiago, Havana) — Python picks a valid instant an hour off; it only reorders date-only touches against timed ones within that hour on one day a year, in zones bookvie isn't used in; a fix adds zone-gap handling.
  - `[false]` `[reject]` (blind) `lastTouched` key order as contract — AR80 states "head + `lastTouched`'s keys"; Python and JS preserve insertion order and the client never relies on it; the AC-1 leaf checks the set.
  - `[low]` `[patch]` (blind) `test_home_slice.py` AC-1's name still says "most recent finishes" — fixed: renamed for last-touch order (a leaf the gate lets change).
  - `[false]` `[reject]` (blind) the spec's status and sprint-status weren't updated — the review was in progress; Finalize sets both.
  - `[false]` `[reject]` (blind) the Code Map line numbers are stale — the fix edits this build's spec.
  - `[false]` `[reject]` (blind) `byId.get(id)!` in `HomeSlice` — safe by construction: `homeRun`'s `inView` is `byId.has`, two arguments earlier in the same expression.
  - `[low]` `[reject]` (edge) `_midnight` in a zone with no local 00:00 — same root cause and reason as the blind DST row.
  - `[false]` `[reject]` (edge) popover opens and its spine leaves in the same batched render — opening needs a click on a rendered spine; the index is recorded on that commit.
  - `[false]` `[reject]` (edge) `openIndex` -1 goes to the first spine, not the last — unreachable, as above.
  - `[medium]` `[patch]` (verification-gap) AC-12 pushes only the last spine out, so "same index" and "last" coincide — fixed: AC-12 also adds two Books with focus on, then the popover open on, a spine that isn't last, and asserts the spine now at its old index, not the last, gets focus.
  - `[low]` `[patch]` (verification-gap) no Book has its newest touch on an earlier stored Reading or Card note — fixed: `test_home_recency.py` AC-1 adds a Book with a back-filled finish stored after a newer page logged, and one with two Card notes newest first, asserting their `lastTouched` and places.
  - `[low]` `[patch]` (intent) AC-7 reads "every viewport width the bookcase tests use", and `bookcase-details.spec.ts` uses 1024 and 1440 too — fixed: AC-7's leaf also repacks at 1024 and 1440.
  - `[false]` `[reject]` (intent) edits, resume and a Book-detail finish don't move a Book — out of scope for 18.1 by the epic's own cut (18.2).
  - `[false]` `[reject]` (intent) the client merge does no work on a real 18.1 response — by design (AR81), proven by AC-9 and the unit cases; 18.3 feeds it.
  - `[low]` `[patch]` (intent) Catalog's Tab-stop refactor has no Catalog-targeted test — grouped with the `Bookcase.tsx` slice-mode-only fix, so Catalog's code path is as before; the unchanged Catalog specs run in `npm run check`.
  - `[false]` `[reject]` (intent) markers, the star and the meter look as on Catalog are asserted only indirectly — the diff doesn't touch spine rendering; the unchanged specs cover it.
  - `[false]` `[reject]` (intent) leaf titles renamed and constants added — the gate lets those leaves change.
  - `[low]` `[defer]` (spine) Spine drift (Consistency Conventions "Title ordering (server)"; AD-6 Home slice order), reconciled before the next epic: the row says ties by Book id and names only `find_book` as an exception, while AD-6 and the code tie Home's slice by stored order.
  - `[low]` `[patch]` (spine) `test_home_slice.py`'s docstring cites ARCHITECTURE-SPINE "Title ordering" for stored-order ties — fixed: it cites AD-6.
  - `[low]` `[patch]` (spine) `domain/ordering.py` `title_key`'s docstring says callers tie by Book id — fixed: it names Home's slice as the stored-order exception.

## Design Notes

- The server sorts stably twice: first by `title_key` (stored order kept by stability), then by instant descending. `lastTouched` is built in run order.
- `homeRun`: head = `priority.filter(id => inView(id) && !(id in lastTouched))`, keeping their places. The rest are `priority` ids in the view that are in `lastTouched`, with `t = max(Date.parse(lastTouched[id]), Date.parse(viewed[id] ?? NaN))` (NaN → -Infinity), stable-sorted descending. `viewed` is `{}` in 18.1.
- The head always comes first in the server's priority, so "keeps its places" means it is emitted first.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_home_recency.py tests/test_home_slice.py tests/test_views.py tests/test_agent_read.py` -- expected: pass.
- `cd frontend && npx playwright test e2e/home-recency.spec.ts e2e/home-slice.spec.ts e2e/finish-moment.spec.ts` -- expected: pass.
- `npm run check` -- expected: pass.

## Auto Run Result

Status: in-review

**Summary.** Home's bookcase slice is now a run: the Main book, then Up next, then every other Book by its last touch, newest first, packed into rows as the bookcase does, the first 3 kept. The server derives each Book's last touch from what the library records (every Reading's `lastProgressUpdate`, `startDate`, `pausedAt`, `finishDate`, every Card note's `createdAt`, the Book's `createdAt`; a date is 00:00 local with that moment's offset), orders `slicePriority` by it (ties by title key, then stored order) and sends `HomeView.lastTouched`. The client merges those times (`homeRun`, with an empty recently-viewed input until 18.3) and no longer reads Catalog's sort. When a refetch pushes a focused spine, or the spine of an open popover, out of the slice, focus goes to the spine now at its old index, else the slice's last.

**Files changed.**
- `backend/bookvie/views/shelf.py` — `_midnight`, `_last_touch`, the new `_slice_priority` returning the order and `last_touched`; `home()` fills it.
- `backend/bookvie/views/models.py` — `HomeView.last_touched`; `slice_priority`'s docstring.
- `backend/bookvie/domain/ordering.py` — `title_key` docstring names Home's slice's stored-order tie.
- `frontend/src/api/generated/schema.d.ts` — regenerated by `api:gen`.
- `frontend/src/lib/slice.ts` — `homeRun` (the merge) and `sliceRows(run, k)` (pack, keep 3).
- `frontend/src/lib/useSliceRows.ts` — no priority or Main id; packs `books` as given.
- `frontend/src/pages/HomePage.tsx` — `HomeSlice` passes Books in `homeRun` order; no Catalog sort.
- `frontend/src/pages/Bookcase.tsx` — `slice: true`; the Tab stop keeps its index in slice mode and falls to the old index, else the last.
- `frontend/src/lib/useSpinePopover.ts` — `sliceMode`; the open spine's index, for the old-place focus when it leaves the slice.
- Tests: `backend/tests/test_home_recency.py` and `frontend/e2e/home-recency.spec.ts` un-skipped and extended (AC-1 multi-Reading/multi-note case, AC-7 at 1024/1440, AC-12 mid-slice cases); `frontend/src/lib/slice.test.ts` rewritten with `homeRun` cases; the gate's leaves in `test_home_slice.py`, `test_views.py`, `api/views.test.ts`, `e2e/home.ts` (`expectedSlice` removed, callers use `packRun`), `home-slice.spec.ts`, `catalog-sort.spec.ts`, `catalog-sort-direction.spec.ts`, `catalog-sort-direction-automate.spec.ts`, `catalog-filter.spec.ts`, `catalog-publisher-filter.spec.ts`, `favourites-chip.spec.ts`, `finish-moment.spec.ts`.

**Helpers added.** No new helper functions. Spec-local constants: `BY_TOUCH` in `catalog-sort.spec.ts` and `catalog-sort-direction-automate.spec.ts` (SORT_SHELF's recency order; `home-recency.spec.ts`'s `SORT_SHELF_BY_TOUCH` isn't exported and `sort-direction.ts` is on the gate's unchanged list), `BELOW_THE_FOLD` in `finish-moment.spec.ts` (the window height), and a leaf-local `addTwo` closure in AC-12 (no helper adds two Books and refocuses the window).

**Review findings.** 30 findings (high 0, medium 3, low 14, false 13); see the Review Triage Log.
- Patched (11 rows, 9 entries; by entry verdict: medium 2, low 7): the catalog-sort oracles built from the Pages sort; AC-12's old-index vs last-spine case (two rows grouped); the AC-1 multi-Reading/multi-note case; AC-7 at 1024/1440; `Bookcase.tsx` index tracking in slice mode only (two rows grouped); the import order; AC-1's test name; two docstrings.
- Deferred (1): spine drift in the Consistency Conventions "Title ordering (server)" row (AD-6), recorded in `deferred-work.md`.
- Rejected (18): 13 false, each with its refutation in the log; 5 low not worth the added code (the repeated `front`/`rest` construction and duplicated constants, the gate keeping `sort-direction.ts` unchanged; the Start dialog's Cancel after the spine left; `_midnight` in zones whose DST starts at 00:00, twice).

**Follow-up review recommended: true.** Two medium entries were patched on a first pass. The named risk: the slice's focus fallback lives in render-time state (`Bookcase.tsx` `stopAt`, `useSpinePopover.ts` `openIndex`), and its "else the slice's last spine" branch (an old index past the new slice's end) has no test.

**Verification.**
- `cd backend && uv run pytest tests/test_home_recency.py tests/test_home_slice.py tests/test_views.py tests/test_agent_read.py` — 57 passed (before the patches; re-run inside `check:py` after).
- `npm run check` before the review patches — exit 0.
- `npm run check` after the review patches — exit 0: `check:api`, `check:py`, `check:e2e` (999 passed), `check:smoke`.

**Residual risks.**
- `finish-moment.spec.ts`'s leaves use a 480px window, not the checklist's 360px: at 360px the scroll-order leaf was flaky because `useFinishMoment` can take an earlier scroll's `scrollend` for its own. That race is pre-existing in `useFinishMoment.ts`, which this story kept read-only.
- Of the ATDD checklist's green-phase follow-ups, only AC-9's unit cases were done; AC-10's "nothing moved before the refetch" (holding the refetch) and AC-12's "else last spine" branch remain.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").

### Review Findings

Code review, 2026-11-29 (new session; layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check; none failed). Follow-up risk carried: the slice's "else the slice's last spine" fallback (`Bookcase.tsx` `stopAt` clamp, `useSpinePopover.ts` `openIndex` clamp). Verdicts: 21 findings — high 0, medium 1, low 8, false 12.

- [x] [Review][Patch] AC-12's "else the slice's last spine" branch has no leaf (medium; verification-gap+acceptance-auditor+blind-hunter+edge-case-hunter) — every AC-12 case adds Books to a full slice, so the old index never passes the new end and neither `Math.min(…, ids.length - 1)` clamp is reached. Probe in this session (`e2e/home-lastspine.probe.spec.ts`, one-row slice of 5, the last spine's Book deleted via `DELETE_BOOK`, then the same with the new last spine's popover open): passes as built; with the `Bookcase.tsx:190` clamp removed it fails at the focus assertion (no spine focused), and with the `useSpinePopover.ts:140` clamp removed it fails at the popover case's focus assertion. Fixed: a new AC-12 leaf in `home-recency.spec.ts` drives both cases; the probe was removed with `rm`. [frontend/e2e/home-recency.spec.ts:449]
- [x] [Review][Patch] AC-10's "nothing moved before the refetch" isn't asserted (low; acceptance-auditor) — the leaf polls only the order after the refetch. Fixed: the leaf holds the `/api/views/home` refetch after Set as Up next, asserts the slice order unchanged, then releases it. [frontend/e2e/home-recency.spec.ts:272]
- [x] [Review][Defer] `useFinishMoment` can take an earlier scroll's `scrollend` for its own (blind-hunter, from the build's Residual risks) [frontend/src/lib/useFinishMoment.ts] — deferred: pre-existing in a file this story keeps read-only; it made `finish-moment.spec.ts`'s scroll-order leaf flaky at a 360px window, so the leaves use 480px.

- Follow-up risk: the slice's "else the slice's last spine" fallback (`Bookcase.tsx:190` `stopAt` clamp, `useSpinePopover.ts:140` `openIndex` clamp); covered by frontend/e2e/home-recency.spec.ts:449; added, and the same steps as a probe failed with each clamp removed in turn (the clamp edit reverted after each run).
- Full check after the patches, 2026-11-30: `npm run check` exit 0 — pytest 2546 passed, unit 474 passed, e2e 1000 passed, smoke passed.

**Rejected**
- `false` (blind) the two clamps differ for index -1 — `stopAt.index` is always `ids.indexOf` of an id in `ids` (render path and `onFocus`), so it is never -1.
- `false` (blind) `openIndex` -1 sends focus to the first spine — a popover opens only from a rendered spine, and the effect records its index on that commit.
- `low` (blind) `onFocus` sets a new `stopAt` object on every focus, one extra render — invisible to the user; the fix adds a guard.
- `false` (blind) the vanish effect reads `ids` from its closure behind the lint disable — it reads the `ids` of the render that dropped the spine, which is the one wanted; no bad outcome.
- `false` (blind, edge) `homeRun` drops Books missing from `slicePriority` and keeps duplicates — the server lists every Book once (AD-6), pinned by `test_home_recency.py` AC-1 (head + `lastTouched`'s keys, no repeat).
- `low` (blind, acceptance) `finish-moment.spec.ts` AC-1 asserts "first" (no Up next), not "right after Up next" as the gate words it — the page-field placement right after Up next is pinned by `home-recency.spec.ts` AC-14, and this leaf pins AC-14's no-Up-next clause; adding an Up next would rework a fixture its other leaves share.
- `low` (blind) AC-7's 1024/1440 loop repeats its comparison unpolled — correct and passing; cosmetic.
- `false` (blind) the rewritten oracles depend on the builder's one-minute stamps — a fixture change that moves a Book fails the oracle loudly.
- `false` (blind) the inline recency literals in `catalog-filter`, `catalog-publisher-filter` and `favourites-chip` lack a `not.toEqual(BY_AUTHOR)` — each literal differs from its spec's author order, so the poll fails if Home followed Catalog.
- `low` (blind) the touch-source list is written in four docstrings — docs next to their code; 18.2 edits them with its own change.
- `false` (blind) `review_loop_iteration` and `epic-18-context.md` "None was open on 2026-11-29" are stale — the first is the build's own field (a fix would edit the spec under review); the second is a dated statement true when written, and the drift is in `deferred-work.md`.
- `false` (blind) the 480px window and the `scrollend` race aren't tracked — the window still asserts the slice below the fold before the finish, as the gate asks; the race is now deferred above.
- `low` (edge) the Start dialog's Cancel falls back to the shelf or `main` when a refetch pushed its spine out meanwhile — needs an agent change refetched while the modal is open; UX-DR118 names a focused spine or an open popover; the fix adds a branch (as the build's review found).
- `false` (edge) a narrower resize sends the stop to its old index or the last spine, not the first — UX-DR118's rule, applied the same way; no spec or test asks for the first.
- `low` (acceptance) AC-14's re-read placement isn't asserted — the max over a Book's Readings is pinned at API level (`test_home_recency.py` AC-1's back-filled finish) and the client places by `lastTouched` alone, the path AC-14's leaf already drives.
- `false` (acceptance) `expectedSlice` was deleted, not rewritten — its callers use `packRun`, which is the rule the gate names, as the Code Map planned.
- `false` (spine) the "Title ordering (server)" row vs AD-6 — already deferred as spine drift by the build; no new entry.
