---
title: Rubric review — Epic 18 spine amendments (Home slice by recent use)
reviewed: ARCHITECTURE-SPINE.md, uncommitted diff of 2026-11-29 (AD-4, AD-6 Home slice order and slice bullet, AD-15 Edit stamps and Recently viewed, AD-21 get_home, Structural Seed, Capability map FR-24 row)
against: home-recent-use-plan-2026-11-29.md (D1–D14, section 4 story cut, section 5 tests); code at backend/bookvie/intents/commit.py, store/store.py, store/local_state.py, domain/clock.py, domain/model.py, views/shelf.py, frontend/src/lib/slice.ts, pages/HomePage.tsx
date: 2026-11-29
---

# Verdict

**Pass with fixes.** The amendment puts the slice order on the server's side of AD-6 and gives the client a narrow, compare-only merge. It places `recentEdits` correctly beside the existing `local-state.json` groups (one writer, outside the AD-4 lock, tolerant reads), and it states the shapes of `slicePriority`, `lastTouched` and `bookvie.recentlyViewed`. It covers D1–D14. It ratifies the code: `_slice_priority`, `LocalStateWriter.update`/`read_group`, the 16 intents that all call `intents/commit.commit`, and `Clock.now()` being timezone-aware all exist as the text assumes. It names no new technology or version.

Two gaps could still let the stories, or the server and the tests, diverge. Both should be closed before Story 18.1's ATDD:

1. The test clock makes every intent-made touch the same instant (high).
2. `commit` has no way to know which Book to stamp, or whether the change was a no-op (medium-high).

The other findings are medium or low.

# Findings

## F1 (high): `FakeClock` gives every intent-made touch the same instant, so the ordering tests can't be written as the plan states

- **Location:** AD-6 "Home slice order"; AD-15 "Edit stamps" ("the Clock's now (AD-20)"); AD-20.
- **Problem:** `domain/clock.py` `FakeClock.now()` is always local noon on the `--fake-today` day, and every e2e leaf that pins the date runs on it. Under that clock:
  - every `update_page` (`lastProgressUpdate`), every `start_reading`, every `createdAt` of an added Book or Card note, and (from 18.2) every `recentEdits` stamp made within one test is the same instant;
  - two Books touched in sequence then tie, and the server title key, not recency, decides their order. So the plan's P0 checks ("each derived source moves a Book to the front", "an edit … moves the Book to the front", "a page logged at 09:00 beats a pause dated the same day") hold only by accident of title order, or need seeded times;
  - in 18.3 the browser's recently viewed time comes from `page.clock`, which AD-20 pins only to the same *date*, so whether a view beats a noon stamp depends on the time each spec picks.

  The ATDD, the build and the review could each settle this differently: a ticking fake clock, seeded timestamps, or assertions that lean on the title key.
- **Fix:** Add one sentence to AD-6 "Home slice order" (or AD-20):
  > Under `--fake-today` every intent-made touch is local noon (`FakeClock`), so touches made within one test tie and fall to the title key. A test that needs an order between touches seeds the times in the library (or in `local-state.json`), and 18.3's specs set `page.clock` before or after noon on purpose.

  Alternatively, decide explicitly that `FakeClock.now()` advances (for example, 1 ms per call) and say so in AD-20. Either way, decide in the spine and not in each story.

## F2 (medium-high): `intents/commit` can't learn the stamped Book or the no-op outcome from its current signature

- **Location:** AD-15 "Edit stamps": "`intents/commit` writes it after `Store.apply` commits a change, never for `UNCHANGED`, stamping the Book the intent acted on".
- **Problem:** `commit(store, change, new_files)` gets no Book id, and `Store.apply` returns `self._library` for `UNCHANGED`, the same type as a real commit. So `commit` can't tell a no-op from a change without a race-prone identity check against a library read before the call. `add_book` creates its id inside `change`, so the id isn't known before the call. Story 18.2 would have to invent the mechanism. One build might stamp in each of the 16 intent modules, another might change `Store.apply`'s return, a third might compare identities, and the "never for UNCHANGED" test might pass for different reasons.
- **Fix:** State the seam in AD-15:
  > `commit` takes the acted-on Book's id (a value, or a callable read after the change, for `add_book`), and `Store.apply` reports whether it committed (for example, it returns `(library, committed)`, or `commit` compares the returned object with `UNCHANGED`'s result inside the lock).

  Also say that any exception from the stamp is caught and logged, not only `CouldntSave`, so a stamp bug never turns a committed intent into an error.

## F3 (medium): the client's "head" of `slicePriority` is not pinned to how it is identified

- **Location:** AD-6 slice bullet: "the Main book and Up next keep their places at the head of `slicePriority`".
- **Problem:** With no Main book, no Up next, or both, the head is 0, 1 or 2 ids. A client that slices `slicePriority[0..2]` as the head misorders the libraries that lack one of them. The rule doesn't say how the client knows which ids form the head.
- **Fix:** Add:
  > The head is the ids that `lastTouched` lacks, which is exactly `mainBook.id` and `upNext.id` when present. Every id in `lastTouched` takes part in the sort.

  Also add the server-side guarantee that `slicePriority` = the head + exactly the keys of `lastTouched`, so a unit test can assert it.

## F4 (medium): "on each navigation … never on a refetch" names no mechanism

- **Location:** AD-15 "Recently viewed".
- **Problem:** The spine already has the mechanism for this distinction, AD-7's page key (`lib/page` `useNavigatedHere`, `markNavigated`), but the bullet doesn't point at it. Story 18.3 could record a view in a `useEffect` on `data` (which fires on refetch) or on the route `key`, and a reload has no navigation mark. The plan's P0 "a refetch … doesn't record again" check would then be met in different ways.
- **Fix:** Add:
  > It records once per page key (`useNavigatedHere`, AD-7), and once on first load after a reload, when the `book` view first succeeds for that key.

## F5 (low): the recently viewed time format and "valid time" are loose

- **Location:** AD-15 "Recently viewed": `{"<bookId>": "<ISO-8601>"}`, "an entry that isn't a valid time is ignored".
- **Problem:**
  - `Date.parse` accepts many non-ISO strings (`"2026"`, `"Nov 29"`), so "valid" could mean "parses" in one build and "matches ISO with offset or Z" in another.
  - The server sends `lastTouched` with microseconds (`datetime.isoformat()`). Chromium parses that and truncates to milliseconds, which is harmless because the stable sort keeps the server's order for sub-millisecond ties. That holds only because the browser is Chromium (AGENTS.md → Supported browser), which is worth one clause.
- **Fix:** Say that the value is written as `new Date().toISOString()` and an entry counts when it is a string `Date.parse` reads as a finite number. Note that comparisons are at millisecond precision, with sub-millisecond ties kept in the server's order.

## F6 (low): which Book `set_up_next`, `pause` and the card note intents stamp is clear in the code but not in the spine

- **Location:** AD-15 "Edit stamps": "the Book the intent acted on".
- **Problem:** Every intent body carries `bookId` (checked: `delete_card_note`, `edit_card_note`, `set_up_next`, `pause`, and the rest), so "the intent's `bookId`" is unambiguous. "Acted on" is vaguer: a `pause` also changes Up next to that Book, and `start_reading` can pause or clear others.
- **Fix:** Write "stamps the intent's `bookId` (the new Book's id for `add_book`)". That leaves the "start that pauses another Book" sentence as a consequence rather than a special case.

## F7 (low): the 18.1 interim and the Book detail finish

- **Location:** AD-6 "Home slice order" (cites stories 18.1 and 18.2).
- **Problem:** AD-4 says `views/shelf` reads `recentEdits` since 18.2, so 18.1 reads no stamps. That much is implied. What isn't stated: until 18.2, a finish made from Book detail counts from 00:00 on its date, because `finish_reading` doesn't set `lastProgressUpdate` (plan section 5). A spine-check during 18.1 may flag the resulting order as wrong.
- **Fix:** Add one clause:
  > Story 18.1 uses the derived times alone, so a finish without a page logged counts from 00:00 that day until 18.2 stamps it.

## F8 (low): AD-15 header and Prevents

- **Location:** AD-15 Binds and Prevents.
- **Problem:**
  - Binds now lists FR-24 twice ("FR-24 (the edit stamps …)" and "FR-20, FR-24 and FR-25").
  - Prevents names nothing for the new groups, for example an agent's edit not counting as use, stamps entering an export, or recently viewed reaching the server or an agent.
- **Fix:** Merge the FR-24 mentions and add those divergences to Prevents.

## F9 (low): a damaged `local-state.json` is now rewritten on every intent

- **Location:** AD-15 "Damaged files" together with "Edit stamps".
- **Problem:** The existing rule says a malformed file is replaced by the written group alone. Before Epic 18 that happened on the next export or upload. Now the next page update replaces the file, so a damaged file loses `lastExportAt` and `autoBackup` almost at once. That is acceptable, since the file is malformed anyway, but it's a behaviour change worth one clause so the 18.2 review doesn't raise it as a bug.
- **Fix:** Add "(since Epic 18, usually the next intent's stamp)" to the damaged-file sentence.

# Checklist

| Item | Result |
|---|---|
| Real divergence points for 18.1, 18.2 and 18.3 fixed | Mostly. Open: test-clock ties (F1), the commit seam (F2), the client's head (F3), the refetch mechanism (F4) |
| Amended rules enforceable and preventing their divergence | Yes, once F1–F4 are fixed. The shapes, tie-break chain, date-as-local-midnight, compare-only client and tolerance rules are all testable |
| Shape and semantics of `lastTouched` and `slicePriority` | Stated (every Book; `lastTouched` excludes Main and Up next; ISO with offset). F3 adds the invariant between the two |
| Time format and comparison | Server: ISO with offset, compared as instants, dates at local 00:00. Browser: F5 |
| Who stamps and when | `intents/commit`, after a non-no-op commit, outside the AD-4 lock, through `LocalStateWriter`. F2 gives the mechanism, F6 the id |
| What the client may and may not compute (AD-6) | Clear: it compares times only, never derives a touch; Catalog's sort, reversal and filters never apply |
| 18.1-before-18.2 interim | Implied by AD-4's "since story 18.2". F7 makes it explicit |
| Ratifies the code | Yes. `_slice_priority`, `HomeView.slice_priority`, `LocalStateWriter`/`read_group`, the 16 `commit(` callers, the aware `Clock.now()` and the aware `created_at`/`last_progress_update` all match. `sliceRows` in `lib/slice.ts` is replaced, as the amendment says |
| D1–D14 covered | D1, D5, D8, D10–D12 in AD-6; D2 in the catalog-sort bullet; D6, D7, D9, D12 in AD-15; D13 in AD-21; D14 via the story citations. D3 and D4 are UX (EXPERIENCE.md) and are covered by "every intent" |
| Freshness | No new technology, library or version. Only `localStorage`, Python `datetime` and the existing generator are used. No binding needs a web check |
