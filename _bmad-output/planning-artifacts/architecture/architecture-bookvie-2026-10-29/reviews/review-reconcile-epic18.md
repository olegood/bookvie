# Reconcile review: Epic 18 amendments (recent-use Home slice)

Reviewed 2026-11-29. The uncommitted diff of `ARCHITECTURE-SPINE.md` (AD-4, AD-6 Home slice order and the client slice bullet, AD-15 Edit stamps and Recently viewed, AD-21 `get_home`, Structural Seed, Capability map FR-4/FR-20/FR-24 row) and the last 9 `.memlog.md` lines, checked against `home-recent-use-plan-2026-11-29.md` (D1–D14, sections 4 and 5), EXPERIENCE.md (Bookcase → Home slice, Touch, Recently viewed, Live reorder, Keyboard; Focus after close; Finish moment row; Flow 17), PRD FR-24, FR-20 and FR-31, and the code the stories will change.

## Verdict

**Mostly landed. Fix before Story 18.2 starts.** D1, D2, D5, D7, D8, D10, D12 and D13 are in the spine and say the same as the plan. The old wording is gone where the diff touched it: Catalog sort feeding Home, "finishes newest first" and the Seed's "both key groups". Two high findings are in the AD-15 Edit stamps rule. It names `intents/commit` as the stamping seam, but the code can't support the rule as written: `commit()` doesn't know the Book, has no Clock, and can't tell a no-op from a change. Nothing in the spine says how that changes. Several intents also commit a real write when nothing changed, so "never for `UNCHANGED`" doesn't give the plan's "a no-op edit moves nothing". Two medium findings are contradictions between the inputs themselves (the tie-break, and restore). The spine follows the plan on both, but the PRD and UX say otherwise, and the spine check will flag it. The AD-15 main rule still has stale text outside the diff.

## Findings

### H1 (high): AD-15 Edit stamps. `intents/commit` can't stamp as written

- **Location:** AD-15 → Edit stamps ("`intents/commit` writes it after `Store.apply` commits a change, never for `UNCHANGED`, stamping the Book the intent acted on with the Clock's now"). Same claim in AD-4 and in the memlog decision ("commit() is already the one path every intent takes").
- **Problem:** The seam is right: all 16 Book intents call `commit(store, change[, new_files])`, from both the UI routes and the agent tools, and restore goes through `apply_staged`/`replace_all`, not `commit`. But `backend/bookvie/intents/commit.py` `commit(store, change, new_files=None) -> Library` has none of the three inputs the rule needs:
  1. **The Book.** Nothing names it. The id lives in each intent's closure (`intent.book_id`; `add_book` mints it before the commit).
  2. **The Clock.** `commit` gets none, and `Store` holds none (`store.py` has no clock). Nine intents don't take a Clock at all: `delete_book`, `set_spine_color`, `set_favourite`, `edit_purpose`, `set_up_next`, `edit_card_note`, `delete_card_note`, `mark_side_read` and `unmark_side_read`.
  3. **Whether it changed anything.** `Store.apply` returns `self._library` for `UNCHANGED` and the new library otherwise. The only way to tell them apart afterwards is an identity check outside the lock.

  Without these, a builder will invent the shape, and each story's spine check will argue about it.
- **Fix:** Name the shape in AD-15:
  - `commit(store, change, new_files=None, *, touched: str | None = None, clock: Clock | None = None)`. Every Book intent passes its `book_id` and the Clock. `delete_book` passes `None`.
  - `commit` wraps `change` to record whether it returned `UNCHANGED`, so `Store.apply` stays as it is.
  - The nine Clock-less intents gain a `clock` parameter. Their routes in `http/api` (`request.app.state.clock`) and their agent tools pass it.
  - The stamp runs outside `commit`'s `try`, so a failure of any kind (`CouldntSave`, or anything else) is only logged and never becomes `couldnt_save`.
  - It is written before `commit` returns, so the refetch that follows the intent's answer already sees it (EXPERIENCE.md Live reorder).

### H2 (high): "never for `UNCHANGED`" doesn't give "a no-op edit moves nothing"

- **Location:** AD-15 → Edit stamps; plan D6 ("a no-op (`store.UNCHANGED`) stamps nothing") and §5 Stamps ("A no-op edit moves nothing").
- **Problem:** Only `set_up_next`, `side_reads` and `set_favourite` ever return `UNCHANGED`. `edit_book`, `set_spine_color` (same color), `edit_purpose` (same text) and `edit_card_note` (same text and page) always commit, even when nothing differs. So an Edit panel saved with nothing changed, or an agent's `edit_book` sent back with `get_book`'s own `editForm`, would stamp the Book and move it to the front. The P0 test in plan §5 then fails, or a builder adds a no-op check in only one place.
- **Fix:** Choose one rule and write it into AD-15:
  - (a) *Recommended:* stamp only when the committed library differs from the one before. The `commit` wrapper compares the draft's `model_dump` with `store.library`'s under the AD-4 lock, inside the change call. A new cover's files always count as a change.
  - (b) Those four intents return `UNCHANGED` when nothing differs. AD-9 already allows that (200, no write), but it also changes their write behaviour and their tests.

  Under either rule, the spine should say that a no-op means no change to the library, not only an `UNCHANGED` result.

### M1 (medium): stamps written outside the AD-4 lock can go backwards or drop a new Book's stamp

- **Location:** AD-15 → Edit stamps ("each write drops ids not in the library"); AD-4.
- **Problem:** Stamps are written after the commit, under `LocalStateWriter`'s own lock, so two intents can stamp in either order.
  - **Going backwards:** intent A commits at t1 and intent B at t2, both on the same Book. If B's stamp is written first, A's then overwrites it with the older t1.
  - **A lost stamp:** a writer that prunes against a library snapshot taken before a concurrent `add_book` committed can drop the stamp `add_book` has just written.
- **Fix:** In AD-15:
  - A stamp keeps the later of the stored and the new time for its id.
  - Pruning reads `store.library` inside `LocalStateWriter.update`'s change function, under the writer's lock, not before it.
  - Take the time from the Clock inside the change, under the AD-4 lock, so commit order and stamp order agree. Or rely on max() alone.

### M2 (medium): the tie-break disagrees with the PRD and the UX

- **Location:** AD-6 → Home slice order ("ties by the server title key …, then Book id"); plan D11.
- **Problem:** PRD FR-24 says "Books touched at the same moment go by title A–Z, then in the order they're stored". EXPERIENCE.md → Home slice says "title A–Z, ignoring case and accents, then in the order the Books are stored". Book ids are uuid4, so "then Book id" is a fixed order but not stored order. The spine matches the plan and contradicts the two documents it binds.
- **Fix:** Ask Oleg. Either amend the PRD and EXPERIENCE.md to "then a fixed order" (keeping the server's title key, then Book id convention, as Waiting for you uses), or have the spine break ties by title key, then the Book's place in `library.books` (a stable sort over the library order). The first keeps one server convention and is the smaller change.

### M3 (medium): restore and the PRD's "after a restore" sentence

- **Location:** AD-15 → Edit stamps ("restore leaves it as is, so it can name ids the restored library lacks: readers ignore them"); PRD FR-24 → Kept outside the library ("After a restore (FR-23), the slice orders by what the library records: Readings, Card notes and when each Book was added").
- **Problem:** Restoring a backup of the same library, the usual case, keeps every Book id, so every `recentEdits` stamp and every browser view still counts after the restore. The slice does not then order "by what the library records". The spine follows plan D6 and D12 and the "local-state.json isn't changed by the restore" test, so the conflict is between the PRD and the plan, and the spine inherits it.
- **Fix:** Ask Oleg. Either reword the PRD ("edit stamps and views aren't restored. Those for Books still in the library keep counting, and the rest are ignored"), or decide that restore clears `recentEdits`. That would break AD-15's "restore never touches local-state.json" and plan §5's Restore test.

### M4 (medium): "UI routes and agent tools … stamp alike" holds only for registered tools

- **Location:** AD-15 → Edit stamps; AD-21 ("`delete-book`, `delete-card-note`, `set-spine-color` and `set-favourite` are never registered"); plan §5 Stamps ("an edit, a favourite toggle, a spine colour change and a card note delete each move the Book … whether made through the UI or through the agent tool").
- **Problem:** The spine's statement is true, but the plan's P0 test can't be written for three of its four examples: there is no agent tool for favourite, spine color or card-note delete. The epics and ATDD steps will copy the impossible case unless the spine says otherwise.
- **Fix:** Add to AD-15: "an agent stamps through the write tools AD-21 registers; favourite, spine color and card-note delete are UI-only, so only their route path is tested." Pass the same note to the epics step.

### M5 (medium): AD-15's main rule still describes two groups

- **Location:** AD-15 → Rule, first paragraph (outside the diff): "Its readers are `views/backup`, `views/shelf` (home, story 3.1) and `export_backup` …" and "A test records an upload, an export, then an upload, and both groups survive." Also AD-15 → Prevents.
- **Problem:** The Seed line was changed to "every key group", but this paragraph still says two groups and their readers. Plan §5's "Other groups survive" test extends that test to three groups. Prevents doesn't name the new risks: a stamp or a view leaking into an export, or browser views reaching the server.
- **Fix:**
  - Readers: "`views/shelf` (home: `lastExportAt` since story 3.1, `recentEdits` since story 18.2)".
  - Test: "a stamp, an export and an upload in any order, and all three groups survive (story 18.2)".
  - Prevents: add "edit stamps or browser views entering the library or an export".
  - Binds: FR-24 now appears twice. Merge the two mentions.

### L1 (low): Live reorder and the focus rules have no home in the spine

- **Location:** AD-6, client slice bullet. EXPERIENCE.md → Live reorder, and Focus after close ("Spine popover (Home slice) | Its spine left the slice after a refetch | The spine that now stands in its old place, else the slice's last spine"). Plan §5 lists `lib/useSpinePopover.ts`'s fallback as changing.
- **Problem:** The spine already names `useSpinePopover`'s fallback (in the Catalog unstar rule), which is "the shelf, else `main`". For Home that fallback changes. Focus follows the Book to its new place, and an open popover stays open and moves with its spine. None of this is in the spine.
- **Fix:** Add one clause to the client slice bullet: "after a refetch, focus, the roving Tab stop and an open popover follow the Book. A spine that leaves the slice closes its popover, and focus goes to the spine now in its old place, else the slice's last spine (`lib/useSpinePopover`)".

### L2 (low): keyboard order on Home

- **Location:** AD-6 → catalog sort bullet ("The bookcase spines, the List rows and the bookcase keyboard order all follow one sorted array").
- **Problem:** EXPERIENCE.md → Keyboard says Home's arrow keys and Home/End follow the slice's own order. The spine says it only for Catalog.
- **Fix:** In the slice bullet, add "the slice's spines and its keyboard order follow the run".

### L3 (low): how a date becomes an instant, and how stamps are validated

- **Location:** AD-6 → Home slice order ("A date-only value counts as 00:00 that day in the server's local zone (AD-20)"; "one that isn't a valid time, is ignored").
- **Problem:** `views/shelf.home(library, last_export_at)` has no Clock, and `Clock` exposes no zone. A builder might take the offset from `clock.now()`, which is wrong on the other side of a DST change. "Valid time" also doesn't say whether a time without an offset is accepted. `read_last_export` rejects one.
- **Fix:** State the conversion: `datetime.combine(d, time()).astimezone()`, the system local zone, as `FakeClock` already does. State the check: a stamp must be an ISO-8601 time with an offset, as `lastExportAt` must be.

### L4 (low): the Capability map row and the Seed leave out the files 18.1 changes

- **Location:** Capability map, FR-4/FR-20/FR-24 row.
- **Problem:** Plan §4 story 18.1 changes `pages/Bookcase.tsx`'s slice mode (pack the run, keep 3 rows, in place of choosing rows) and `lib/useSpinePopover` (L1). The row lists `lib/slice` and the pages but neither of these. It also misses `domain/clock`, if L3 is adopted.
- **Fix:** Add `pages/Bookcase` (slice mode) and `lib/useSpinePopover` to the row.

### L5 (low): recording a view

- **Location:** AD-15 → Recently viewed.
- **Problem:** The rule ("on each navigation …, Back and Forward included, and on a reload; never on a refetch") is right but names no mechanism. `BookDetailPage` gets its data from `useBookView`, which refetches on window focus.
- **Fix:** Name the mechanism: record once per mount and location key, when `useBookView` first reports the Book loaded. `lib/page`'s `useNavigatedHere` key already exists. Persisting a seen-keys set would wrongly skip Back.

### L6 (low): how the client finds the head and compares times

- **Location:** AD-6, client slice bullet.
- **Problem:** "The Main book and Up next keep their places at the head of `slicePriority`" doesn't say how the client knows which entries form the head. `lastTouched` leaves them out, and the view also carries the Main book and `upNext`. Nor does it say that the browser's `toISOString()` times (Z) and the server's offset times compare as instants, or what happens to an unparsable `lastTouched` value.
- **Fix:** Add: "the head is the Main book's and Up next's ids from the view. Every time is compared with `Date.parse` as an instant, and a value that doesn't parse counts as missing."

## Checked and fine

- start_reading really pauses another Book: `pause_main(library, clock)` pauses the current Main book's Reading and makes it Up next. Stamping only the started Book matches D6 and the code's single `book_id`.
- Every intent named in D6 goes through `intents/commit`: add, edit (and cover, which is `edit_book`'s and `add_book`'s `new_files`), spine color, favourite, update page, start, pause, finish, set Up next, mark and unmark Side read, Purpose, and add, edit and delete card note. `delete_book` also calls `commit` and must pass no Book. Restore doesn't call `commit`.
- `views/shelf.home_for` is the one entry point for the route and the agent's `get_home`, so `read_group(store.data_dir, "recentEdits")` there gives D13 for free.
- Every Book has `createdAt`, so `lastTouched` is never missing for a Book outside the head.
- No other place in the spine still says Home follows Catalog's sort, finishes newest first, or "both key groups", except the AD-15 paragraph in M5.
