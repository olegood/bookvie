---
title: Rubric and reality review — Epic 19 spine amendments (Reading sequences, FR-32)
reviewed: ARCHITECTURE-SPINE.md, uncommitted diff of 2026-12-18 (new AD-23; AD-3, 6, 7, 9, 13, 15, 18, 19, 21, 22; conventions, Structural Seed, Capability map, Deferred)
against: reading-sequences-plan-2026-12-18.md (D1–D24, sections 3 to 6); EXPERIENCE.md (Sequences, Finish dialog, Home's Sequence pane); code in backend/bookvie (domain, intents, views, store/migrations, agent, http/api) and frontend/src (HomePage, BookDetailPage, FinishDialog, StartDialog, useFinishMoment, lib/page, api)
date: 2026-12-18
---

# Verdict

**Pass with fixes.** The change settles the decisions the four stories share: the stored shape, one view, one counting rule, one writer of Up next, one fill rule with two callers, and a move as one commit. The rules can be built on today's code, and almost every claim about existing behavior is true. Four medium findings should be closed before the epic's stories are written. Two are about Home's finish visit, one is about when the fill function runs, and one is about older sentences the change makes false.

No critical or high finding. Nothing was run: this is a read of the spine, the plan, the UX spine and the code.

# Findings: medium

## F1: Delaying the finish moment for the `sequences` view breaks how the moment works today

- **Location:** AD-7, "Two views, one moment".
- **Evidence:**
  - `HomePage.tsx:214-221` takes the moment during render, "so the slice's first render of the finished spine is the moment's". `useFinishMoment.ts` sets its phase during render for the same reason.
  - `HomePage.tsx:338-348` is one effect that runs once per history entry (`handledFinish`). It moves focus, clears the hand-off, and announces only if `moment` is already set.
- **Problem:** The rule says the moment and its announcement wait until `sequences` is settled. A finish from Book detail reaches Home with no active `sequences` query, so the home view can be ready first. Holding back `moment` until then has two effects. The slice draws the spine solid, then drops it to the old fill and refills it. The once-only effect also runs without a moment, so the line is never announced. The rule doesn't say whether focus waits either.
- **Fix:** Add to the bullet: "The moment is still taken in the first render that shows the Book finished, and the spine and the segment hold their old fill until both views are settled. Focus moves and the hand-off is cleared at once, as today. Only the start of the fill and the announcement wait."

## F2: The held page has two carriers, and the React-state one doesn't survive Done

- **Location:** AD-7, "The finish visit on Home".
- **Evidence:**
  - `FinishDialog.tsx:143-149` builds one `FinishedState` for every Main finish, from Home or Book detail, and navigates to `/` with it. The opener passes `fromPercent` as a prop.
  - That navigation is a new history entry. `HomePage.tsx:190` and `:223` drop `finishing` and `moment` when the key changes.
  - `api/intents.ts:49` resolves only after the active views have refetched, and `PageField` calls `onReachedLastPage` after that.
- **Problem:** The rule keeps the starting page in React state for a last-page save and in router state for a finish from Book detail. It also ends the visit when "the history entry changes". Done itself changes the entry, so state dropped by the usual pattern is gone just when the fill needs it. The hold is also tied to "while the Finish dialog is open", but the refetched view can render before the dialog opens, so the segment can jump to full and back.
- **Fix:** Use one carrier. "The opener passes the starting page to the Finish dialog, and every Main finish carries it in `FinishedState` beside `fromPercent`. Home holds the segment from the press of **Update** until the dialog closes. The visit starts at the entry Done creates and ends at the next one."

## F3: `fill_after_finish` doesn't say which library it is given

- **Location:** AD-19, "The fill" and "One rule, two callers".
- **Evidence:** `finish_reading.py:163-166` stores the finished Reading, then clears `main_book_id` and `up_next_book_id`.
- **Problem:** The result is null "when the Book isn't Main". The `book` view calls it before the finish, while the Book is Main. If `finish-reading` calls it where the pointers are cleared today, the Book is no longer Main and the fill silently never happens. A build could instead drop the Main check from the function and put it in each caller, which is the split this rule prevents. The text also doesn't say that null means "leave the slot", not "empty it".
- **Fix:** Add: "Both callers pass the library as it is before the finish, with the Book still Main. The function counts `book_id` as finished itself and writes nothing. Null means Up next stays as it is."

## F4: Older sentences are now false, and one leaves the new answers without an owner

- **Location and evidence:**
  - AD-21, "Same handler, same answers": "The twelve routes that have a tool answer through it", with the closed list `ok`, `page_answer`, `card_note_answer`, `book_answer`. With five new write tools it is seventeen. No listed function can answer `movedFrom`, and none returns `ids.sequenceId` (`intents/answers.py`). Five of today's routes without a tool build `OkResponse` themselves (`http/api.py:465`, `:488`, `:511`, `:695`, `:758`), so a story could copy either pattern.
  - AD-19, "Pausing and Up next": "`set-up-next` moves only `upNextBookId`". The next bullet says the flag is always assigned with it, and AD-9 says the intent can commit the flag alone.
  - AD-21, the tool descriptions: "each registered description equals its text in `epics.md` (Epic 12, Epic 13 …, or Epic 17 …)" leaves out Epic 19, whose nine texts the sentence before it adds. `_parse_descriptions` in `backend/tests/agent_client.py` reads only those three epics.
- **Fix:**
  - AD-21: "The seventeen routes …", and name the new function, for example `sequence_answer(sequence_id, moved_from)`, used by `create-sequence` and `add-to-sequence`. The other three answer `ok`.
  - AD-19: "`set-up-next` moves only `upNextBookId` and its flag (below)".
  - AD-21: add Epic 19 to the parenthetical and to what `_parse_descriptions` must learn to read.

# Findings: low

- **L1, AD-23 Counting:** "`domain/sequences`, the only place" isn't true yet. `views/shelf.py:45` `_finished` holds the same rule, and `ShelfBook.finished` and the meter use it. Say that `views/shelf` calls the domain function from story 19.1.
- **L2, AD-21 descriptions:** the spine fixes the changed descriptions at three, without `set_up_next`. Its text says only that it replaces the current Up next. An agent isn't told that the call also protects the Book from the fill, or that calling it on the Book already there now does something. Make it four, or record why not.
- **L3, AD-23 Checks:** `create-sequence`'s 422 for a repeated id has no place in the order, and a blank name is reported only after `book_not_found`. Say where the repeated-id check goes, and that the two field failures are reported together (AD-9, "`fields` lists every failing field").
- **L4, AD-7 Not found:** "settled" includes a failed refetch that kept the old copy (AD-7, One-shot reads). If the refetch after `create-sequence` fails, a sequence that exists can show the not-found page. Require that the last fetch succeeded, as `useBookView`'s `fetchFailed` already allows.
- **L5, AD-7 Dialogs:** the Add to sequence dialog is listed under dialogs that fix their answers at open, but EXPERIENCE.md (Changed while you looked) refreshes its list after a refusal. Say that it opens on a fresh view and then keeps the list current, as the Start dialog does with the home view.
- **L6, Structural Seed:** the `domain/` line was updated, but `views/` doesn't list `sequences`, and `intents/` doesn't say whether the six intents are six modules or one, like `side_reads`.
- **L7, Binds:** AD-19 holds the fill but doesn't bind FR-32. AD-23 doesn't list AD-8, AD-13 or AD-22, which its rules rely on.
- **L8, Home's Sequence pane:** nothing says what it shows while the `sequences` view is loading or has failed and the home view is ready. Suggest no pane until it is ready, and no separate failure line.
- **L9, Keeping a parked Book:** `lib/useDetailSetUpNext.ts:76` finishes its flow when the Book's `role` changes. On a parked Book the role stays `upNext`, so focus and the status line would never come. Note in AD-19 that this flow waits for `upNextChosenByHand`.
- **L10, AD-22 `sequencesAddedSince`:** no story is named. The memlog assumes 19.1, so that no release can drop a sequence unnamed. Put "story 19.1" in the spine, as the migrations do.

# Reality check

| Claim | Result |
|---|---|
| `start-reading`, `pause`, `set-up-next`, `finish-reading` and `delete-book` are the writers of `upNextBookId` | True, and there are no others (`start_reading.py:152`, `pause.py:65`, `set_up_next.py:47`, `finish_reading.py:166`, `delete_book.py:45`) |
| A start with no Main book leaves Up next as it is, except for the started Book | True (`start_reading.py`, the `up_next` branches) |
| `commit` with no touch stamps nothing; a finish stamps only the finished Book | True (`commit.py`, `touch is not None`; `delete_book` already passes `touch=None, clock=None`) |
| Sequence Book rows use values `ShelfBook` has | True for every field except `pagesRead`, which is new (`views/models.py` `ShelfBook`) |
| `percent` can take a sequence's totals | True. `pages` is at least 1 per Book, and an unfinished Reading can't pass its Book's pages, so it never exceeds 100. The spine handles the empty sequence as null |
| `measured_pace` and `PaceCalculator` work for a third scope | True. The component takes `pagesLeft` and `measuredPace` |
| The Finish dialog reads a fresh `book` view, fixed at open | True (`useFreshBookView`, `opened` state) |
| The finish moment is React state, dropped on another history entry | True (`HomePage.tsx:182`, `:223`). F1 and F2 cover what the new text adds |
| Displacement wording can be reused from `paused` and `sideRead` | True (`lib/pause.ts` `displacementOutcome`) |
| Migration steps 5 and 6 fit the chain | True. `STEPS` and `CURRENT_VERSION` are at 4 |
| `RestorePreview` and `confirmation_text` can carry the sequence names | True. Both already do this for Books. The `bookvie-restore` skill's text needs the same change |
| No drag library | True. `frontend/package.json` has four runtime dependencies and none is for dragging |
| Stack | Unchanged. The change names no new technology or version, so no web check was needed |

# Checklist

| Item | Result |
|---|---|
| Divergence points for 19.1 to 19.4 fixed | Mostly. Open: F1, F2, F3, and the answer function in F4 |
| Rules enforceable | Yes, once F1 to F3 are fixed |
| Anything under Deferred that lets two stories diverge | No. Timed sequences are out of scope, and the Finish line's stale gap is recorded with the Stale confirmation guard |
| Older text still true | Three sentences aren't (F4). The success envelope, the no-op list, the top-level document shape and the vacated-pointer sentence were updated correctly |
| Plan D1 to D24 covered | Yes. D6, D16 and D22 to D24 are mostly UX, and the spine gives them the data they need |
