# Reconcile review: Epic 19 amendments (reading sequences, FR-32)

Reviewed 2026-12-18. The uncommitted diff of `ARCHITECTURE-SPINE.md` (AD-3, AD-6, AD-7, AD-9, AD-13, AD-15, AD-18, AD-19, AD-21, AD-22, new AD-23, Conventions, Seed, Capability map, Deferred) and the Epic 19 lines of `.memlog.md`, checked against:

- `reading-sequences-plan-2026-12-18.md` (D1–D24, sections 3, 4 step 4, 5 and 6)
- PRD FR-32 and the Epic 19 amendments to FR-1, FR-7, FR-14, FR-15, FR-22, FR-24, FR-28 and FR-30 (`f7ac605`)
- EXPERIENCE.md (`deded97` and the uncommitted restore wording)

Current code was read where a finding depends on it. Nothing was run.

## Verdict

**Landed, with one medium fix.** Every plan decision the spine should carry is there, all six rows of the plan's section 3 come out right under the fill rule, and every datum the UX shows has a source. The one medium finding is in AD-7: after a standalone Main book is finished, its wording hides Home's Sequence pane where the UX shows the Up next Book's sequence. The nine lows are stale sentences and small gaps.

## Findings

### M1 (medium): AD-7's finish visit hides Home's pane after a standalone finish

- **Location:** AD-7 → Sequences → "The finish visit on Home": "Home's Sequence pane shows that Book's `sequence` instead of `currentSequenceId` until Home unmounts, the history entry changes or the home view has a Main book."
- **Source:** EXPERIENCE.md → Home's Sequence pane, the table: "Right after a Main book **in a sequence** was finished | The finished Book's", and "No Main book, an Up next Book | The Up next Book's | 'Up next: Book 4 of 5'". PRD FR-32, Where it shows: "without a Main book, the Up next Book's".
- **Problem:** The override has no condition. `HomePage` keeps a finish moment for every Main finish, so a Book in no sequence overrides `currentSequenceId` with null and the pane is hidden for the whole visit. This is section 3's row 4: he interrupts Rust 2 for a standalone work Book and finishes the work Book. Rust 2 is Up next, so Home should show "Up next: Book 2 of N". It would appear only after he leaves Home and comes back. The next bullet ("Two views, one moment") does have the condition, so the two bullets also disagree.
- **Fix:** "…and, **when that Book has a `sequence`**, Home's Sequence pane shows it instead of `currentSequenceId` until …. A finished Book in no sequence overrides nothing: the pane follows `currentSequenceId`."

### L1 (low): the held page has to cross a history-entry change

- **Location:** AD-7 → The finish visit on Home ("The page a last-page save started from is React state too … a finish from Book detail hands it over in the finish's router state").
- **Problem:** **Done** on Home also navigates to `/`, which is a new history entry, and `HomePage` drops its per-entry state there (`finishing`, `moment`). A held page kept the same way is gone before the fill starts. The spine names router state only for Book detail.
- **Fix:** Say that every Main finish hands the fill's start page over in the finish's router state, as `fromPercent` already is. React state holds it only while the dialog is open.

### L2 (low): the not-found rule and the page's own dialogs

- **Location:** AD-7 → Not found.
- **Source:** EXPERIENCE.md → Removing a sequence ("From the open sequence the app goes to Sequences"); Changed while you looked ("In a dialog the line shows above the buttons, the dialog stays open").
- **Problem:** `sendIntent` resolves only after the refetch. So after the page's own `remove-sequence`, or a **Rename** refused with `sequence_not_found`, the view is settled without the id before the page hears the answer. Read literally, the not-found page then replaces the page, and any dialog inside it, before the app navigates or the refusal line shows. `BookDetailPage` already handles both cases (its `deleting` flag, and the Finish dialog hosted outside the content).
- **Fix:** Add "While this page's own `remove-sequence` is out it renders no not-found page, and its dialogs are hosted outside the content that the not-found page replaces, as on Book detail."

### L3 (low): a failed refetch after a create reads as not found

- **Location:** AD-7 → Not found ("settled … (ready and not fetching)").
- **Problem:** AD-7 counts a failed refetch's kept copy as settled. If the refetch after `create-sequence` fails, the old copy lacks the new id, and a sequence that was just saved shows "Page not found".
- **Fix:** Require a successful fetch made after the page mounted. A failed one shows the couldn't-load state.

### L4 (low): the Add to sequence dialog's list must refresh

- **Location:** AD-7 → Dialogs read fresh views, which lists this dialog among those that fix their answers at open.
- **Source:** EXPERIENCE.md → Changed while you looked: "the dialog stays open and its list of sequences refreshes".
- **Fix:** Add "its options follow the refetched view; only the Finish dialog's line is fixed at open".

### L5 (low): which saves block a move

- **Location:** AD-7 → One save at a time ("while **a sequence save** is out … further moves, drops and **Remove** on that page are ignored").
- **Source:** EXPERIENCE.md → The Books in order: "While **a move** is being saved".
- **Problem:** Under the spine, a **Move up** pressed just after **Add** is ignored with no message; the UX covers only a move. The spine's version is the safer one, because the page's own Add would otherwise cause a `sequence_changed` refusal.
- **Fix:** Keep the spine. Align the UX sentence, or record the difference in the memlog.

### L6 (low): AD-19 still says `set-up-next` moves only the pointer

- **Location:** AD-19 → Pausing and Up next: "`set-up-next` moves only `upNextBookId`".
- **Problem:** The next bullet makes it set `upNextChosenByHand` too (plan D10).
- **Fix:** "moves only `upNextBookId` and sets its flag (below)".

### L7 (low): `set_up_next`'s description doesn't say it protects the Book

- **Location:** AD-21 → "Epic 19 adds its six tools' descriptions and changes three".
- **Source:** PRD FR-7: "Setting it as Up next, in the app or through an agent, counts as choosing", and Keeping a Book there.
- **Problem:** Today's text is "Choose the Book to read next … It replaces the current Up next, which keeps its state." An agent asked to keep the current Up next Book there has no reason to call the tool on a Book that is already Up next. The spine fixes the changed set at three, so the epics step won't add it.
- **Fix:** Make it four, with one sentence on `set_up_next`: using it on the Book already Up next keeps it there through the next fill.

### L8 (low): stale counts and lists in AD-21

- **Location:** AD-21 → Tools and Same handler, same answers.
- **Problem:** The description test's list of sources still reads "(Epic 12, Epic 13 …, or Epic 17 for `get_stats` …)", without Epic 19's nine texts. "The twelve routes that have a tool" becomes seventeen with the five new write tools.
- **Fix:** Add Epic 19 to the list, and update or drop the count.

### L9 (low): `sequencesAddedSince` has no story

- **Location:** AD-22 → `preview_restore` ("FR-30; Epic 19").
- **Problem:** The plan's section 5 predates FR-30's change and gives this work to no story. The memlog says 19.1, so that no sequence can be lost unnamed, but the spine doesn't, though it tags its neighbours by story.
- **Fix:** "(FR-30; Epic 19, story 19.1)".

## The plan's section 3 under AD-19's fill rule

| Row | Slot at the finish | Rule that applies | Result | Matches |
|---|---|---|---|---|
| 1. Rust 2 finished, Up next empty | empty | fill | Rust 3 | yes |
| 2. Hop from Rust 2 to Leadership 1, finish it | Rust 2, put there by a start, in a sequence | fill, displacing a paused Book | Leadership 2; Rust 2 in Waiting for you | yes |
| 3. As 2, then *X* set by hand | *X*, chosen | kept: chosen by hand | *X* | yes |
| 4. Rust 2 interrupted for a standalone Book, finish that | Rust 2, not chosen | kept: the finished Book is in no sequence | Rust 2 | yes (Home's pane: M1) |
| 5. Standalone novel interrupted for Rust 1, finish Rust 1 | the novel, not chosen | kept: its Book is in no sequence | the novel; `nextBookId` is Rust 2 | yes |
| 6. The last unfinished Book | any | kept: nothing unfinished | unchanged | yes |

The note under the table also holds: "The flag protects the Book only from the fill below, never from a later start or pause."

## Where each datum the UX shows comes from

| Shown | Source | OK |
|---|---|---|
| Numbers line, big percentage, "All 3 Books finished" | `booksFinished`, the `books` length, `pages`, `pagesRead`, `percent` | yes |
| Bar segments, the finished or unread edge | row `pages`, `pagesRead`, `finished`, `spineColor` | yes |
| Card line (Reading now, Next, paused at) | row `role`, `currentPage`, `pages`; `nextBookId` | yes |
| List row: cover or typeset cover, author, every status, "on the side" | `coverFile`, `spineColor`, `finished`, `firstAuthor`, `authorCount`, `role`, `currentPage`, `sideRead` | yes |
| Sequence pace, "1,060 pages left" | `pagesLeft`, `measuredPace` | yes |
| Add a Book: Add, Move here, "In *Leadership*" | catalog `ShelfBook.sequence` | yes |
| "Moved from *Leadership*." | `movedFrom` | yes |
| Add to sequence dialog: names and sizes | `sequences` view | yes |
| "Book 3 of 5 in *Learn Rust*" | `book` view `sequence` | yes |
| Home's pane: name, place, "Up next: Book 4 of 5" | `currentSequenceId`, `sequences` view, `ShelfBook.sequence` | yes (M1) |
| "*Learn Rust*: 3 of 5 Books." after a finish | settled `sequences` view | yes |
| Finish dialog's push-out line | `upNextAfterFinish` with `displaced` `paused` and `sideRead`, the Start dialog's own inputs | yes |
| **Set as Up next** on a parked Book | `upNextChosenByHand`, `role`, `sequence` | yes |
| Restore: the lost sequences' names | `sequencesAddedSince`, stored order | yes |

## Landed as written

- **Plan:** D1–D5, D7–D21 are in AD-6, AD-7, AD-13, AD-15, AD-18, AD-19, AD-21 and AD-23. D6's widths and fill are the client's, from server numbers (AD-6). D22–D24 are layout and copy, left to EXPERIENCE.md; D23's data is there.
- **Section 4 step 4:** every item is done. The intents' rules are in AD-23, with AD-3 pointing to it.
- **Section 6:** each server-side risk has a rule to test against. The parked **Set as Up next** is no longer a no-op, a re-read never lowers progress, a stale reorder is refused, and a file with a Book in two sequences is refused at startup and on restore.
- **PRD:** FR-1 (a deleted Book leaves its sequence), FR-7, FR-14, FR-15, FR-22 (through `library.json`), FR-24 (no touch), FR-28 and FR-30 agree with the spine.
- **Beyond the plan, on purpose, and breaking nothing:** `create-sequence` with a list of Books, `movedFrom`, one `sequences` view, `upNextAfterFinish`, no drag library.
