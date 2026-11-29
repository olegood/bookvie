---
title: Adversarial review of the Epic 18 spine amendments
reviewed: ARCHITECTURE-SPINE.md (uncommitted diff, 2026-11-29): AD-4, AD-6 Home slice order and the client slice bullet, AD-15 Edit stamps and Recently viewed, AD-21 get_home, seed, capability map
plan: _bmad-output/planning-artifacts/home-recent-use-plan-2026-11-29.md
date: 2026-11-29
method: pairs of units one level down that each obey every AD as written and still build incompatibly; claims checked against the code at the worktree's HEAD
---

# Adversarial review: Epic 18 (Home slice by recent use)

## Verdict

**Not yet safe to build from.** The amendments are coherent at the level of intent and hold to AD-1, AD-4 and AD-15's single-writer rule. But two of the pairs below would let 18.2 and 18.3 each pass their own review and still give an order that the plan's P0 tests can't observe or that contradicts them: the two clocks (F1) and the meaning of "no-op" (F2). Three more are shape gaps that two builders would fill differently (F3–F5). Each finding ends with a tightening that fits in one or two sentences of the spine.

| # | Severity | Pair | One line |
|---|---|---|---|
| F1 | high | server `FakeClock` stamps vs browser `page.clock` views (18.2 vs 18.3, under AD-20's e2e pinning) | every server stamp in e2e is the same instant (local noon), and every browser view is 10:00 or 2026-11-10 10:00, so "newest first" collapses into title order and an edit always beats a later view |
| F2 | high | `intents/commit` "never for `UNCHANGED`" vs intents that commit a same-value change (18.2 vs `edit_book`, `edit_purpose`, `edit_card_note`, `set_spine_color`, `update_page`) | only 3 intents return `UNCHANGED`; a Save with nothing changed commits and stamps, against plan D6 and its P0 test "a no-op edit moves nothing" |
| F3 | medium | client merge (`lib/slice`) vs server `lastTouched` / `recentlyViewed` time formats | "compares times only" doesn't say "as instants"; the browser writes `toISOString()` (`Z`), the server writes `+01:00` / `+02:00`, so a string compare orders wrongly |
| F4 | medium | client "Main and Up next keep their places at the head" vs a view with no Main book or no Up next | which entries are pinned is ambiguous: the first two ids, the ids that match `mainBook`/`upNext`, or the ids missing from `lastTouched` |
| F5 | medium | `intents/commit` (the stamp writer) vs the intents (which alone know the acted-on Book and the Clock) | `commit(store, change)` has neither a Book id nor a Clock; `add_book`'s id is made inside `change`; 8 intents take no Clock |
| F6 | medium | stamp write "after the commit" vs the mutation's refetch of `home` (18.2 vs TanStack invalidation) | the spine's precedent for writes outside the lock ("Last export") writes *after the response*; a builder copying it races the refetch |
| F7 | medium | `LocalStateWriter`'s malformed-file rule vs the backup groups, now that every intent writes | a damaged `local-state.json` is replaced "with the written group alone": the first page logged wipes `lastExportAt` and `autoBackup.lastUpload` |
| F8 | medium | Home's prune of `bookvie.recentlyViewed` vs Book detail's record (18.3, stale cached view or a second tab) | Home prunes against whatever view it renders, including a cached one that predates an add, and drops a fresh valid entry |
| F9 | low | restore keeps `recentEdits` vs a restored library with the same ids | edits the restore undid keep their stamps, and a stamp written just after a concurrent restore lands on the restored Book |
| F10 | low | server's derived date-only touch (00:00 local) vs a browser entry or `lastTouched` reader that sees `"YYYY-MM-DD"` | `recentlyViewed` is "ISO-8601" with no offset required; `Date.parse("2026-10-28")` is UTC midnight, the server's is local midnight |
| F11 | low | `home_for`'s two reads of `local-state.json` vs a concurrent stamp write | "Last export" and `recentEdits` can come from two different file versions in one view |

## Findings

### F1 (high): the server and browser clocks don't share a timeline in e2e

**Units.** 18.2's stamp writer (server, `Clock.now()`), and 18.3's `lib/recentlyViewed` (browser, `Date.now()`), merged by `lib/slice`.

**How each obeys the ADs.** AD-15 says stamps use "the Clock's now (AD-20)". AD-20 says the e2e fixture sets the browser clock to "the same date it passes as `--fake-today`". AD-6 says the client "compares times only". Plan D8 adds that "server and browser share one computer's clock".

**How they diverge.** Checked in code:

- `backend/bookvie/domain/clock.py` `FakeClock.now()` is `datetime.combine(today, time(12)).astimezone()`, a constant. Under `--fake-today`, every `recentEdits` stamp, every `lastProgressUpdate` written by `update_page`, every `CardNote.createdAt` and every new Book's `createdAt` within one test is the *same instant*. Two edits in a row tie, and the tie goes to the title key, so "the Book edited last comes first" can't hold in e2e unless the titles happen to sort that way.
- The browser clock is `FAKE_NOW = 2026-10-28T10:00:00+01:00` (`frontend/e2e/home.ts:11`, `setFixedTime`) or `2026-11-10T10:00:00+01:00` (`library.ts` `openPaused`), or the real time when a spec installs no clock. AD-20 only pins the *date*. So in e2e every view (10:00) loses to every server stamp of the same day (12:00), whatever the order they happened in; a spec using `openPaused` with `--fake-today 2026-10-28` records views 13 days in the future, which beat everything; a spec with no clock installed records today's real date, which also beats everything.
- Plan section 5's P0 tests ("each one moves it whether made through the UI or through the agent tool", "a Book viewed before a newer edit to another Book sits behind that Book") can then pass or fail by fixture choice, not by the rule.

**Tightening.** In AD-20: "`FakeClock.now()` is monotonic: local noon on the fake day plus one millisecond per call (or a test-advanced offset), so successive intents in one test have increasing times. When a spec compares a server time with a browser time, the browser clock is set to an instant (not only a date) and the fixture states which side is later." In AD-6's client bullet: "Server and browser times share one machine clock in production; in e2e they share only what AD-20 pins, so a test that orders a view against a stamp sets both."

### F2 (high): "no-op" means `UNCHANGED`, and most no-ops aren't `UNCHANGED`

**Units.** 18.2's stamp in `intents/commit`, and the existing intents.

**How each obeys the ADs.** AD-15: "writes it after `Store.apply` commits a change, never for `UNCHANGED`". The existing intents obey AD-9 as built: only `set_up_next`, `set_favourite` and `side_reads` return `UNCHANGED` (`grep -l UNCHANGED backend/bookvie/intents/*.py`). `edit_book` (`intents/edit_book.py:248`), `edit_purpose`, `edit_card_note`, `set_spine_color` and `update_page` commit whatever they get, even the values already stored.

**How they diverge.** Saving the Edit panel without changing a field, saving a Purpose unchanged, re-logging the same page, or an agent's `edit_book` with the `editForm` returned unchanged (AD-21 says `edit_book` accepts it back unchanged) all commit and stamp. The plan's P0 test "A no-op edit moves nothing" fails, or the builder makes `edit_book` return `UNCHANGED`, which changes AD-9 behavior for that intent inside a story about Home. Also `update_page` with the same page sets `lastProgressUpdate` to now, so the derived touch moves even with no stamp.

**A second, smaller gap.** `Store.apply` returns `self._library` for `UNCHANGED` (`store/store.py:455`), the same as for a commit. `commit` can't tell them apart without an API change. Comparing it with a `store.library` read before the call is racy, since that read is outside the lock.

**Tightening.** In AD-15: "A stamp is written only when the committed `library.json` bytes differ from the ones before (`Store.apply` reports it, decided under the AD-4 lock); a change that returns `UNCHANGED`, or one whose serialized document is equal, stamps nothing." Then decide in AD-9 whether a same-value `edit_book` and `update_page` still commit. If `update_page` with an equal page still refreshes `lastProgressUpdate`, say that it counts as a touch.

### F3 (medium): the client's time comparison and the two time formats

**Units.** `lib/slice`'s merge, `HomeView.lastTouched` (server), and `bookvie.recentlyViewed` (browser).

**How each obeys the ADs.** The server side says "times compare as instants". The client bullet says only "The client compares times only and never derives a touch". `recentlyViewed` is `"<ISO-8601>"`, `lastTouched` is `"<ISO-8601 with offset>"`.

**How they diverge.** The obvious browser write is `new Date().toISOString()`, `2026-10-28T09:00:00.000Z`. The server writes `isoformat()` of a local aware time, `2026-10-28T12:00:00+01:00` (pydantic serializes a UTC time as `Z`, and `lastTouched` can also carry a stored timestamp's own offset, `+02:00` from summer or from a library restored from another zone). A client that compares strings, which "compares times only" permits, orders `…09:00:00.000Z` after `…08:30:00+01:00` correctly only by accident. Python also writes microseconds; `Date.parse` accepts them in Chromium (the only supported browser) but truncates.

**Tightening.** In AD-6's client bullet: "`lib/slice` parses each `lastTouched` and recently viewed value with `Date.parse` and compares epoch milliseconds; a value that doesn't parse counts as absent." In AD-15 Recently viewed: "written as `new Date().toISOString()`; a valid time is any string `Date.parse` accepts that contains a `T` and an offset or `Z`."

### F4 (medium): which Books are pinned at the head

**Units.** The server's `slicePriority` (with `mainBookId`/`upNextBookId` possibly null, or naming a missing Book, which `_slice_priority` skips) and `lib/slice`'s merge.

**How each obeys the ADs.** The client bullet: "the Main book and Up next keep their places at the head of `slicePriority`". `lastTouched` holds "every Book except the Main book and Up next".

**How they diverge.** Three readings all fit: (a) pin the first two ids, which with no Main book pins Up next and the most recent other Book, freezing it against a newer view; (b) pin ids equal to `view.mainBook?.id` and `view.upNext?.id`; (c) pin ids missing from `lastTouched`, which makes a server bug (a missing entry) silently pin a Book. 18.1 and 18.3 can pick different ones, and the unit tests for `lib/slice` and the server pass either way, because the common fixture has both roles.

**Tightening.** "The client pins exactly the ids equal to `view.mainBook?.id` and `view.upNext?.id`, in that order; every other id has a `lastTouched` entry (the server guarantees it, and a test asserts the key set), and a missing one sorts as the oldest."

### F5 (medium): the stamp writer has neither the Book nor the Clock

**Units.** `intents/commit` (named as the writer) and the 16 intent call sites.

**How each obeys the ADs.** AD-15: "`intents/commit` writes it … stamping the Book the intent acted on with the Clock's now". But `commit(store, change, new_files)` (`intents/commit.py:31`) gets neither. `add_book` makes the new Book's id inside its `change`. `delete_card_note`, `edit_card_note`, `edit_purpose`, `set_favourite`, `set_spine_color`, `set_up_next`, `mark_side_read` and `unmark_side_read` take no Clock today.

**How they diverge.** One builder adds `book_id=` and `clock=` to `commit` and threads `app.state.clock` through every route and agent tool. Another constructs a `SystemClock()` in `commit` for the intents that lack one, which under `--fake-today` stamps the real date and beats every derived touch (see F1). A third stamps from each intent after `commit` returns, so a new intent that forgets is silently unstamped, from the UI and the agent alike. All three meet the letter.

**Tightening.** "`commit` takes the acted-on Book id (or a callable that reads it from the committed library, for `add_book`) and the request's `Clock`, the same instance as `app.state.clock`; no intent constructs a Clock. A test parametrized over every `commit` call site asserts which Book each one stamps (the D6 table)." Put D6's table in the spine: pause stamps the Main book it pauses, `set_up_next` the new Up next, card note intents their Book, `delete_book` nothing.

### F6 (medium): the stamp can land after the refetch

**Units.** The stamp write and the client's post-mutation refetch of `home` (and the agent's next `get_home`).

**How each obeys the ADs.** AD-4 groups the stamp with "Last export", which is written "after the download has gone out". The stamp is "written after its commit", outside the lock.

**How they diverge.** A builder who follows the "Last export" precedent writes the stamp in a background task after the response. The client invalidates `home` on the mutation's success and refetches; `views/shelf` reads `recentEdits` before the write lands, and the edited Book stays in place until some later refetch. An e2e test of "an edit moves the Book to the front" flakes.

**Tightening.** In AD-4 and AD-15: "The stamp is written synchronously after the commit and before the intent returns, so its response, and any read that follows it, sees the stamp. Only its failure is swallowed."

### F7 (medium): a damaged `local-state.json` now loses backup state on the first intent

**Units.** 18.2's stamp writes, and the backup groups (`lastExportAt`, `autoBackup`) through the same `LocalStateWriter`.

**How each obeys the ADs.** `store/local_state.py`'s documented rule: "a malformed one is logged and read as empty, and the next write replaces it with the written group alone". AD-15 keeps it.

**How they diverge.** Before Epic 18 the next write was an export or a backup report, which writes the group the user cares about. After it, the next write is almost always a stamp: logging a page wipes "Last export" (Home then nags that you never exported) and `autoBackup.lastUpload.libraryHash` (`export_backup` then reports `unchangedSinceUpload: false` and the backup skill uploads a duplicate). Also, `LocalStateWriter.update` raises `CouldntSave` when the file can't be read; the stamp must catch it, and a `change` that gets a non-object `recentEdits` (a hand-edited file) must replace it rather than raise `TypeError`.

**Tightening.** In AD-15: "When `local-state.json` is malformed, a `recentEdits` write is skipped (logged), so only an export or a backup report replaces the file. A `recentEdits` value that isn't an object is replaced by `{}` before the stamp is added." Or: move the stamps to their own file, `recent-edits.json`, with the same atomic writer, so a damaged stamp file can never take the backup state with it; that also removes F11.

### F8 (medium): Home prunes against a stale view

**Units.** Home's rewrite of `bookvie.recentlyViewed` "without ids not in its view" and Book detail's record of a view.

**How each obeys the ADs.** AD-15: "Home rewrites the key without ids not in its view."

**How they diverge.** Home renders TanStack Query's cached `home` first and refetches in the background. Add a Book on another tab or through the agent, open its page (recorded), then go Back: Home renders the cached view that doesn't have the new Book and prunes its fresh entry. The same happens with two tabs: tab A's older view prunes what tab B just recorded, and the two read-modify-writes of one `localStorage` key overwrite each other.

**Tightening.** "Home prunes only from a view fetched in this mount (`isFetchedAfterMount`, not placeholder or cached data), and Book detail's record re-reads the key immediately before writing."

### F9 (low): restore and stamps

**Units.** Restore (`replace_all`, leaves `local-state.json` as is) and the stamp writer.

**How they diverge.** Restoring yesterday's backup of the same library keeps today's stamps for the same ids, so Books whose edits the restore undid still lead the slice. And because the stamp is written outside the lock, an intent that commits just before a restore can write its stamp just after it, onto the restored Book. This obeys "restore leaves it as is" and "readers ignore ids the restored library lacks"; it only breaks the user's sense that the restore took the library back.

**Tightening.** Either accept it in the spine in one line ("a restore keeps stamps for Books it keeps; the order may reflect undone edits"), or say that readers ignore a stamp older than the Book's `createdAt` or newer than the library's last commit time. The first is enough.

### F10 (low): date-only values on the browser side

**Units.** The server's "date-only value counts as 00:00 that day in the server's local zone", and the browser's recently viewed validity rule.

**How they diverge.** `recentlyViewed` admits any ISO-8601, so a hand-edited or test-seeded `"2026-10-28"` parses as UTC midnight in the browser (01:00 Madrid), an hour later than the server's 00:00 for the same date. Also, `lastTouched` now sends synthetic "00:00+01:00" times for date-only touches; a later unit that displays "last touched at" would show a time nobody touched it (the plan rules display out of scope, but the spine doesn't say the time is synthetic).

**Tightening.** "A recently viewed value without a time and offset is ignored. `lastTouched` is for ordering only; a date-only touch's 00:00 isn't a real time and is never shown."

### F11 (low): two reads in one Home view

**Units.** `home_for` (already reads `lastExportAt` via `read_last_export`, and will read `recentEdits` via `read_group`) and a concurrent stamp write.

**How they diverge.** Two separate file reads can straddle a write. Harmless today (the groups are independent), but it doubles the reads on every Home request, and it defeats a test that writes both groups and expects one consistent view.

**Tightening.** "`views/shelf` reads `local-state.json` once per view and takes both groups from that read."

## Checked and found sound

- One writer of `local-state.json`: every write goes through `Store.local_state` (`store/store.py:254`, `record_export`, `intents/backup_upload.py:158`); the stamp joins it, under its own lock, so a stamp, an export and an upload in any order keep all three groups.
- Export and restore don't read or write `recentEdits`, and `local-state.json` isn't in the zip, so the export byte checks and `libraryHash` (`intents/backup_daily.py`) are unaffected by stamps.
- The agent and the UI commit through the same intent functions (AD-21), so both stamp once the stamp is in the commit path. `get_home` and `/api/home` both call `views.home_for` (`http/api.py:354`, `agent/read_tools.py:81`), so their `slicePriority` and `lastTouched` are equal for the same state.
- Server ties (`title_key`, then id) and the client's stable sort agree when nothing is viewed, provided the client compares instants (F3) at the precision the server rounds to; microsecond differences that collapse to one millisecond keep the server's order under a stable sort.
