---
title: "Story 19.2: See the sequence's progress"
type: 'feature'
created: '2026-12-18'
status: 'done'
baseline_revision: 'b2ca9fdc5e8bb17384e6f45c473c6ed89d07d4ee'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-19-2-see-the-sequence-s-progress.md'
  - '{project-root}/AGENTS.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-7, AD-23), reconciled before the next epic: an intent sent from Home now also waits for the `sequences` view, so for a finish made on Home focus moves only once both views are in.
    evidence: |-
      AD-7 says focus moves as soon as the home view is in, and AD-23 that the rest of Home is unaffected while the `sequences` view loads. AD-7 also has every intent wait for all the active views, and Home's pane makes `sequences` one of them, so **Done** and a page save stay busy until it answers. Both rules hold for an arrival from Book detail. The code follows the app-wide rule; the spine should say which one wins on Home.
    location: >-
      frontend/src/api/intents.ts, frontend/src/pages/HomePage.tsx
    severity: low
  - summary: >-
      Spine drift (AD-7, The hold), reconciled before the next epic: after **Done** on a last-page start, Home's pane stays on that Book's sequence until the new history entry is there.
    evidence: |-
      AD-7 says a last-page start holds nothing and the visit starts at the entry **Done** makes. The views refetch before that entry exists, so without this the pane would jump to Up next's sequence for a few frames. Its segment is at the last page either way. The code is right.
    location: >-
      frontend/src/pages/HomePage.tsx
    severity: low
  - summary: >-
      Spine drift (AD-6, sequences), reconciled before the next epic: the list of what the client derives lacks the place in Home's pane, when the bar's numbers are left out, and "N pages left".
    evidence: |-
      `panePlace` reads each row's `role` and its position (the Main book before Up next), `numbersFit` compares the bar's width with its Book count, and `pagesLeftLine` words the server's `pagesLeft`. The code is right.
    location: >-
      frontend/src/lib/sequences.ts
    severity: low
  - summary: >-
      Spine drift (Structural Seed and Capability Map, citing AD-6, AD-7 and AD-23), reconciled before the next epic: Story 19.2's modules and the calculator's new place aren't named.
    evidence: |-
      Missing: `SequenceBar`, `SequencePane`, and `useFinishPhase` in `lib/useFinishMoment`, which the slice and the pane share. The map's FR-14 row lists only `intents/finish_reading`, and its FR-15 row has `PaceCalculator` only on Book detail and Catalog, without the open sequence and the `sequences` view's `pagesLeft` and `measuredPace`. The code is right.
    location: >-
      frontend/src/components, frontend/src/lib/useFinishMoment.ts
    severity: low
---

<intent-contract>

## Intent

**Problem:** A sequence's progress shows only as numbers, and only on its own pages. Oleg can't see at a glance how far the line of Books has come, see it on Home, watch it grow when a Book is finished, or see how long the rest will take.

**Approach:** Draw one bar per sequence, a segment per Book in its Spine color, on the sequence card, the open sequence and a new Sequence pane on Home. `currentSequenceId` on the home view picks Home's sequence. After a Main book of a sequence is finished, its segment fills together with the spine and the pane stays on that sequence for the visit. The open sequence gets the pace calculator.

## Boundaries & Constraints

**Always:**
- The source of every string, number, name and look is Story 19.2 in `epics.md`, AR90, AR93, AR95, AR96, AR100 and UX-DR123 to UX-DR126, UX-DR139 to UX-DR143, UX-DR147, UX-DR149, then EXPERIENCE.md and DESIGN.md. Where the mock differs from the docs, the docs win.
- The server counts. The client takes pages, finished Books, percent and `pagesLeft` from the `sequences` view and never adds them up; it works out only widths and words.
- Home takes only which sequence to show from the home view. Everything in the pane, the place included, comes from the `sequences` view. While that view is loading, failed with no data or lacks the sequence, there is no pane and no word about it, and the rest of Home is unaffected.
- The bar is one read-only progressbar valued in pages, named by the sequence, with no Tab stop, hover, `title` or popover; its segments and numbers aren't exposed. It never overflows or wraps.
- Only the fill after a finish moves. Every other change of the bar is instant.
- **Hold:** from the moment Home's page field sends a save of the last page until the finish moment takes over, the pane stays on that Book's sequence and its segment keeps the page saved before, while every number follows the view. It ends at once on Cancel, Esc, a failed save, or when no Finish dialog will open. A last-page start holds nothing.
- **Carrier:** `FinishedState` carries `fromPage` beside `fromPercent` on every Main finish, from Home and from Book detail.
- **Visit:** for a finished Main book that is in a sequence, the pane stays on its sequence until Home unmounts, the history entry changes or the home view has a Main book. Once ended it doesn't resume. After any other finish the pane follows `currentSequenceId`.
- **Moment:** for that finish the fill, the ring and the announcement wait until the `sequences` view is settled as well as the home view, with the spine and the segment drawn at the fill they start from. Focus moves and the hand-off clears as soon as the home view is in. If the `sequences` fetch failed, the spine plays alone and the announcement leaves the sequence out. Once started, no refetch stops, hides or replays it.
- Existing tests change only as the Epic 19 gate names for Story 19.2: `backend/tests/test_views.py` `HOME_EMPTY` and the `HomeView` literal in `frontend/src/api/views.test.ts`.
- Un-skip each red leaf only after seeing it fail at its first assertion. If a leaf's selector or helper is wrong, fix that, keep what it asserts, and report it.
- Git: never run `git stash` in any form, `git checkout`, `git switch`, `git restore` (except `--staged`), `git reset` or `git clean`; don't commit. Undo a probe by reverting the same edit.
- Before adding a test helper, follow `_bmad/custom/bmad-testarch-atdd.toml`'s "Reuse an e2e helper before writing a new one", and report any helper added. One Playwright run at a time, finished before you return.
- Use the pinned formatters as AGENTS.md says.

**Never:** the Up next fill, `upNextChosenByHand`, `upNextAfterFinish` or the Finish dialog's Up next line (19.3); agent tools or changed tool descriptions (19.4); a **Mark finished** control on Home (see Design Notes); a new color, token, typography or radius primitive; a localStorage key; edits to `tokens.css`, `schema.d.ts` by hand, ARCHITECTURE-SPINE.md, EXPERIENCE.md, DESIGN.md, epics.md or README.md; workarounds for Safari or Firefox; a change to what the spine's finish moment does when the Book is in no sequence.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| `currentSequenceId` | Main book, Up next, or neither, each in a sequence or not | the Main book's; with no Main book, Up next's; else null. A Main book in none gives null | — |
| Segment states | finished; finished and re-read; in progress; last page unfinished; not started | full with read edge; the same; filled to its page with the 2px line; full with unread outline and line; empty outline | — |
| Narrow segments | a short Book; more Books than fit at 16px | at least 16px; equal share, numbers left out | no overflow |
| Empty sequence | no Books | no bar, no calculator | — |
| Nothing left | every Book finished | calculator says only "Nothing left to read." | — |
| Pane, view not usable | `sequences` loading, failed with no data, or without the id | no pane, no message | Home works |
| Last page saved on Home | p.372 of 400, 400 entered | numbers count p.400, segment at p.372 until **Done** | failed save: segment and numbers at p.372 |
| Dialog cancelled or can't open | Cancel, Esc, `book` view fails, hand-off dropped | segment full at once, unread outline, no motion | nothing said as finished |
| Last-page start | a Side read started at its last page opens the Finish dialog | nothing is held; **Done** changes only the edge | — |
| Done from the last page | `fromPage` is the last page | only the edge changes, no motion | — |
| Reduced motion / re-read | **Done** | full at once / only the spine's ring, count unchanged | — |
| `sequences` late or failed after **Done** | held; failed | both wait, then start together; spine alone, shorter announcement | focus doesn't wait |
| Refetch during the fill | window focus refetch, failed or not | the fill goes on and doesn't replay | — |
| Visit ends | leave, reload, a Main book again | the pane follows `currentSequenceId`, nothing replays | — |

</intent-contract>

## Code Map

Backend paths are under `backend/bookvie/`, client paths under `frontend/src/`. "E" is EXPERIENCE.md, "D" is DESIGN.md, both in `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/`.

**What to read:** `epics.md` (in `_bmad-output/planning-artifacts/`) :4445-4453 (gate), :4629-4721 (the story), :277-278 (AR95, AR96), :473-481 (UX-DR139 to UX-DR147); ARCHITECTURE-SPINE.md :154-158 (the finish visit, AD-7), :497-499 (AD-23); E :491-500, :572-584, :651-652; D :578-616, :844, :885, :969, :1119-1152.

**Backend**
- `views/models.py:147` `HomeView` -- add `current_sequence_id: str | None` with a docstring. `views/shelf.py:278` `home` builds it; `ShelfBook.sequence` there already finds a Book's sequence (19.1), so reuse that lookup. `views/sequences.py` needs no change: it already sends `pagesRead`, `finished`, `currentPage`, `spineColor`, `percent`, `pagesLeft` and `measuredPace`.
- `npm --prefix frontend run api:gen` writes `schema.d.ts`. `agent/read_tools.py:137` `get_home` returns the same model; its description stays.

**The bar**
- Spine drawing to match: `pages/Bookcase.module.css:185-229` (read edge, unread outline and fill, the 2px line, `height 600ms ease-out`), `:360-375` (reduced motion), `:463-556` (forced colors).
- `components/SequenceCard.tsx:56` the numbers line, the bar goes under it. `pages/SequencePage.tsx` `.progress` card (a wrapping flex row: the bar needs its own full-width line); `SequencePage.module.css`.
- `lib/sequences.ts:17-31` `numbersLine`, `progressLine`: add the value text ("2 of 5 Books, 840 of 1,900 pages, 44%"), the place words, "1,060 pages left" and the announcement's "*Learn Rust*: 3 of 5 Books." here, unit-tested in `sequences.test.ts`.
- Width measuring precedent for leaving the numbers out: `lib/useSliceRows.ts:45-55` (`ResizeObserver`).
- The leaves find a segment as the outermost 4px-cornered element inside the progressbar, its fill by the exact Spine color as `background-color`, and the numbers beside the progressbar under the same parent (`e2e/sequence-bar.ts`).

**The calculator**
- `components/PaceCalculator.tsx` (Book detail `pages/BookDetailPage.tsx:339-344`, Catalog `pages/CatalogPage.tsx:151` use it unchanged) -- add the stacked form with the pages-left line. `lib/pace.ts` stays. Section pane to copy: `pages/AddBookPane.tsx` and its CSS. It goes above `AddBookPane` in `SequencePage`'s side column, `spacing.4` apart; `measuredPace` is on the `sequences` view, not on the sequence.

**Home and the finish**
- `pages/HomePage.tsx`: `finishMoment` (hand-off parser), the `moment`, `dropped`, `finishing`, `lastPageSave` states, `cancelFinish`, the after-a-finish effect (focus, clear and announce are one effect today), the grid (the Main book card needs a column with the pane `spacing.4` under it; `MainBookCard` returns a fragment with a panel beside its section).
- `api/views.ts` `useSequencesView` -- `fetching`, `fetchFailed`, `status`; `sendIntent` (`api/intents.ts`) resolves only after active views refetched, so on Home the views change before the save or the finish resolves.
- `components/PageField.tsx` `save` -- `onReachedLastPage` fires after the refetch, too late for the hold; the early return when the field has unmounted must release the hold too.
- `components/FinishDialog.tsx:21` `FinishedState`, `:46` `fromPercent` prop (copy its pattern for `fromPage`), `confirm` builds the state; `gone` calls `onCancel`, which covers a dialog that can't open.
- `lib/useFinishMoment.ts` -- phases `from`, `to`, `done`; `begin` starts the fill after the scroll. `pages/Bookcase.tsx:153-182`, `:259-285` uses it. Unit-tested nowhere; e2e in `finish-moment*.spec.ts`.
- `lib/catalog.ts:191` `finishStatus`. `components/WaitingPane.module.css` the section pane; D → Sequences → Sequence pane for this one's padding and type.

**Guards:** `frontend/scripts/copy.test.mjs` (each `:hover` needs a `:focus` twin, no red), `boundaries.test.mjs` (no `fetch` outside `src/api/`, no test ids), `e2e/app-shell.spec.ts` (tokens).

**Deferred-work intake:** none name story 19.2.

## Tasks & Acceptance

**Execution:**
- `backend/bookvie/views/{models,shelf}.py`, `backend/tests/test_views.py`, `backend/tests/test_current_sequence.py`, then `api:gen` and `frontend/src/api/views.test.ts` -- `currentSequenceId` -- AC-5
- `frontend/src/lib/sequences.ts`, `sequences.test.ts` -- the new words as pure functions, singular and plural tested -- AC-3, AC-4, AC-6, AC-8
- `frontend/src/components/SequenceBar.tsx` and its CSS module -- the bar, its numbers, its forced colors, and the look of a segment while it is held, filling and finished -- AC-1 to AC-3, AC-15
- `frontend/src/components/SequenceCard.tsx`, `frontend/src/pages/SequencePage.tsx` and CSS -- place the bar -- AC-1 to AC-3
- `frontend/src/components/PaceCalculator.tsx` and CSS, `SequencePage.tsx` -- the calculator's pane -- AC-4
- `frontend/src/components/SequencePane.tsx` and its CSS module, `frontend/src/pages/HomePage.tsx` and CSS -- Home's pane -- AC-6, AC-7
- `frontend/src/components/{PageField,FinishDialog}.tsx`, `frontend/src/lib/useFinishMoment.ts`, `frontend/src/pages/{Bookcase,HomePage}.tsx` -- the hold, `fromPage`, the visit, the shared start -- AC-8 to AC-14, AC-16
- `frontend/e2e/{sequence-bar,home-sequence}.spec.ts` -- un-skip all 15 leaves
- `frontend/e2e/home-sequence-follow-ups.spec.ts` -- the matrix rows no leaf covers: a last-page start holds nothing; a refetch during the fill, succeeding and failing, neither stops nor replays it; a hand-off dropped because another Book became Main ends the hold

**Acceptance Criteria:** Story 19.2's AC-1 to AC-16, numbered in the ATDD checklist, each pinned by its leaf. In addition:
- Given a Main book in no sequence, when it is finished on Home, then the spine plays and `status` speaks as before this story, without waiting for the `sequences` view.
- Given a finish whose `sequences` view is still loading with no cached copy, when it arrives, then the pane appears with the segment at `fromPage` and the fill starts with the spine's.
- Given `npm run check`, when it runs, then it passes and no test outside the gate's list has changed.

### Review Findings

Code review, 2026-12-18 (bmad-code-review, new session; layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check; the diff, db75454..9dbc3c4, left out `_bmad-output`). 33 findings: 1 decision-needed (2 findings), 7 patch (11 findings), 4 defer (6 findings), 14 rejected (B = Blind, E = Edge, V = Verification Gap, A = Acceptance, S = Spine). "Probed" means measured in this session with a temporary e2e spec, since removed. No AC needs a manual run by Oleg.

- [x] [Review][Decision] On Home, **Done** and every page save wait for the `sequences` view (A2+S2, low) [frontend/src/pages/HomePage.tsx:202, frontend/src/api/intents.ts:49] — probed: with that view held, **Update** stays busy and "Page N of M" unsaid. AC-12 and AR96 say focus moves as soon as the home view is in, AC-7 that the rest of Home works as before; AD-7's app-wide rule says an intent waits for every view on screen. The view answers in about 2 ms here, and a failed one ends the wait. The build deferred it as spine drift, but the story's own ACs disagree with the code, so it is Oleg's call. Oleg, 2026-12-18: keep the wait; AD-7's app-wide rule wins on Home. No code change; the spine drift entry in `deferred-work.md` carries the decision.
- [x] [Review][Patch] The pane's place wraps in the story's own example (B1+B2+V3, medium) [frontend/src/components/SequencePane.module.css:71] — probed at 1024, 1280 and 1440px: "Async Rust in Practice finished" is 186px wide on two lines, so the pane grows by 21px (42px at 1024px) just as the fill starts. `max-width: 60%` is of `.about`, which shrinks to its content, not of the line. No test covers the place's layout, nor a long finished title. Fix the CSS; add a leaf for both.
- [x] [Review][Patch] The open sequence's pace field keeps an outdated Measured pace (B3+E5, medium) [frontend/src/components/PaceCalculator.tsx:39] — probed: open *Learn Rust*, finish a paused Book from its Book detail, go Back: the field stays empty though the view says 4.58, until a reload. The prefill is read once, from the cached copy. Fix: an untouched field follows `measuredPace`; typed text stays. Add a leaf.
- [x] [Review][Patch] Clearing the pace field moves the side column (B4, low) [frontend/src/components/PaceCalculator.module.css:59] — probed: Add a Book jumps up 23px with no result, and back with the next digit. Fix: the stacked result keeps one line's height.
- [x] [Review][Patch] A re-read finished from Book detail while the `sequences` view loads is untested (V1, medium) [frontend/src/lib/useFinishMoment.ts:81] — without the `reread` half of `instant` a full spine and segment would empty and fill again, with every test green. Add a leaf.
- [x] [Review][Patch] "Full at once" under reduced motion is tested only as an end state (V2, medium) [frontend/src/lib/useFinishMoment.ts:171] — left to the 1000 ms fallback, both tests would still pass. Add a leaf that would not.
- [x] [Review][Patch] The visit ending by a new history entry alone is untested (B9, low) [frontend/src/pages/HomePage.tsx:299] — probed: **Home** pressed while on Home works today. Add a leaf.
- [x] [Review][Patch] The place while the view is on its way over a cached copy is untested (V5+A3, low; the build's follow-up risk) [frontend/src/pages/HomePage.tsx:528] — probed: after **Done** on Book detail the pane reads "Book 3 of 5" beside the copy's "2 of 5 Books · 840 of 1,900 pages · 44%" until the view arrives, then both change together. UX-DR142 would name the Book at once, but AR95 takes "the place included" from the `sequences` view, and naming it would contradict the numbers beside it. The code is right; add a leaf that pins it.
- [x] [Review][Defer] Three spine drift items: AD-7's last-page start, AD-6's client derivations, the Structural Seed and Capability Map (S3, S4, S5) — deferred: the code is right; already in `deferred-work.md` from the build's review.
- [x] [Review][Defer] Spine drift (AD-7, The hold; Two views, one moment): no exception for a re-read (S1, low) [frontend/src/pages/HomePage.tsx:516] — deferred: the code follows EXPERIENCE.md, reconciled before the next epic.
- [x] [Review][Defer] Spine drift (AD-7, The visit; Two views, one moment): a Main book that appears during the moment (S6, low) [frontend/src/pages/HomePage.tsx:301] — deferred: the spine doesn't say which rule wins, reconciled before the next epic.
- [x] [Review][Defer] The e2e "window regains focus" helper is written in many specs, with two different events (B13, low) [frontend/e2e/home-sequence-follow-ups.spec.ts:67] — deferred: most copies are pre-existing, in specs the Epic 19 gate doesn't let this story change.

Follow-up risk: while the `sequences` view is still on its way after **Done** and an older copy is cached, the pane's place reads that copy's "Book 3 of 5"; covered by `frontend/e2e/home-sequence-follow-ups.spec.ts:502`; added, failed with the title taken from the hand-off instead of the shown sequence's row.

The six added tests (`home-sequence-follow-ups.spec.ts:502`, `:519`, `:540`, `:572`, `:660`, `:693`) were checked by undoing each guard in turn: all 9 changes made one fail. Each passed 8 of 8 repeats. `recordPaneFrames` now also records whether the spine is solid and whether a dialog is open.

The pane after a finish (light at 1440px, dark at 1024px) and the open sequence (light at 1440px) were looked at again on the patched code: the place is on one line, with the numbers at the right end or, at 1024px, under the name. With no pace the calculator keeps one blank line above the pages left.

Full check after the patches, 2026-12-18: `npm run check` exit 0 — pytest 2845 passed, unit 539 passed, e2e 1157 passed, smoke ok.

Rejected:
- B5 `false` "N pages left" isn't tied to the field for a screen reader — it is plain text right after the field, and no doc asks for it in the description; Book detail's field works the same way.
- B6 `low` the fill can play out of sight — probed at 1440px wide: with 8 waiting Books the bar is wholly in view when the fill starts, at 700, 800 and 900px high. A much longer list could hide it, but EXPERIENCE.md has the slice scroll its spine into view first.
- B7 `false` Home shifts when the `sequences` view arrives — that is AR95: no pane and no placeholder until then. It answers in about 2 ms here.
- B8 `false` a hand-off without `fromPage` drops the whole moment — nothing makes one: `FinishDialog` is the only writer and always sets a number.
- B10 `false` Home's finish logic has no unit tests — no wrong outcome is named, and the e2e specs cover its branches. Worth weighing when 19.3 changes the same flow.
- B11 `low` no way out when the finished spine isn't in the slice — a finish stamps the Book's last touch, so it stands right after Up next; the fix is another branch.
- B12 `false` two helpers named `rgbOf` — one returns a string and the other a tuple, so `tsc` refuses the wrong import.
- E1 `low` another tab cuts the Book's pages, so nothing is held — needs a save typed against a page count no refetch has corrected yet; only the motion is lost.
- E2 `false` the visited sequence is removed, or the Book taken out of it, elsewhere — AR95 and EXPERIENCE.md: the pane stays on that sequence for the visit, and without its id in the view there is none.
- E3 `low` the wait for the `sequences` view has no time limit — AR96 asks for the wait, a failed fetch ends it, and the server is local.
- E4 `false` the pane keeps the held sequence when another Book becomes Main behind the open dialog — AR96 holds it until the moment takes over or the dialog closes, and Cancel ends it.
- V4 `low` the shrinking gap isn't reached by a test — it starts at about 90 to 110 Books in one sequence.
- A1 `low` after **Done** on Home the spine is solid for a moment, then drops back to fill — probed and true, but the page is saved at 100% by then, so only the edge and the line differ, for the milliseconds `sequences` trails the home view, behind the dialog's backdrop. The fix is another hold.
- A4 `false` Home has no **Mark finished** — EXPERIENCE.md puts it on Book detail only; AC-10 covers the dialog wherever it opens. The wording in `epics.md` is loose, not the code.

## Spec Change Log

## Review Triage Log

### 2026-12-18 — Review pass
- verdicts: 37 findings — high 0, medium 5, low 27, false 5, maybe-false 0
- findings:
  - `[low]` `[defer]` Intent: on Home a slow `sequences` view keeps the Finish dialog open after **Done**, so focus doesn't move when the home view is in — `sendIntent` (`api/intents.ts`) resolves after every active view has refetched, and the pane makes `sequences` active on Home. That is AD-7's app-wide rule, which here disagrees with its own focus rule. Recorded as spine drift (AD-7, AD-23).
  - `[false]` `[reject]` Intent: after a last-page save the spine fills from 100% and the segment from p.372 — The docs ask for one start and one duration, which they have; `fromPercent` is the Main fill when **Done** is pressed, as since Story 3.7, and `fromPage` is AR96's page.
  - `[medium]` `[patch]` Intent: after a failed `sequences` fetch the pane says "*X* finished" beside the cached copy's old numbers — True: the title came from the hand-off, against AR95. The place now comes from the shown sequence's row (`HomePage.tsx`); pinned in the follow-ups spec.
  - `[false]` `[reject]` Intent: Home has no **Mark finished** control — EXPERIENCE.md puts it on Book detail only; decided in Design Notes. Nothing is missing on Home.
  - `[low]` `[reject]` Intent: the minimum width, crowding and full progressbar semantics are tested on the card and the open page, not in Home's pane — Same component and CSS at full width on all three, so a fault would show in the tested two; more tests for it aren't worth it.
  - `[low]` `[patch]` Intent: the pane's name ellipsis and the wrapping numbers line have no test — True. Covered by the new long-name test at 1024px.
  - `[low]` `[reject]` Intent: the 4px gap shrinks for very long sequences, and the 90-Book test doesn't reach it — It starts at about 112 Books in one sequence, which a personal library is unlikely to have; it only keeps the bar from overflowing.
  - `[false]` `[reject]` Intent: `get_home` now also returns `currentSequenceId` — Intended: AD-21 returns the view as is, and the gate leaves tool descriptions to 19.4.
  - `[low]` `[defer]` Spine (AD-7, AD-23): Home's intents now wait for the `sequences` view — Same defect as the first row; recorded as spine drift.
  - `[low]` `[patch]` Spine (AD-7): a re-read Book paused in another tab with its dialog open reads "*X* finished" — True: `finished` was already set and the role is Up next. Named now only when the row's role is null, which a finish always leaves. Its second half, the pane held after a last-page start, changes nothing: a paused Book is Up next, so `currentSequenceId` is the same sequence. Pinned in the follow-ups spec.
  - `[low]` `[defer]` Spine (AD-7): after **Done** on a last-page start the pane is held until the new entry exists — Deliberate, to stop a jump to Up next's sequence for a few frames; the spine doesn't describe it. Recorded as spine drift (AD-7, The hold).
  - `[low]` `[patch]` Spine (AD-23): the finished title comes from the hand-off, not the `sequences` view — Same defect as the cached-copy row; the title is now the row's.
  - `[low]` `[defer]` Spine (AD-6): the list of client derivations lacks the place, the numbers' fit and "N pages left" — The code is right. Recorded as spine drift (AD-6).
  - `[low]` `[defer]` Spine (Structural Seed, Capability Map): Story 19.2's modules and the calculator's new place aren't named — The code is right. Recorded as spine drift.
  - `[low]` `[reject]` Edge: a finished spine outside the slice's three rows never starts, so the segment stays at `fromPage` — A finish stamps the Book's last touch (`commit(touch=book_id)`), which puts it first after Up next. It needs a failed stamp write, a backdated finish and a large library together; the fix is another branch in the phase.
  - `[low]` `[reject]` Edge: another tab lowers the page while a last-page start's dialog is open, so the segment jumps to full without filling — Needs two tabs in that one dialog; the end state is right and only the motion is missing.
  - `[low]` `[reject]` Edge: another tab cuts the Book's pages, so the last-page save isn't recognised and nothing is held — A focus refetch updates the field first, so it needs a save typed against a stale page count; only the motion is lost.
  - `[false]` `[reject]` Edge: the pane goes when the visited sequence is removed in another tab — That is the contract: the pane stays on the visited sequence, and without that id in the view there is no pane.
  - `[low]` `[patch]` Edge: "*X* finished" stands over a sequence X was taken out of, and an emptied one shows a blank numbers paragraph — True. The row lookup covers the title, and `SequencePane.tsx` renders the numbers only when there is a line.
  - `[low]` `[reject]` Edge: a Start dialog opened before a slow `sequences` view settles has the spine fill and the announcement behind it — Needs a slow local request and a press within it; nothing is lost, and the fix adds a second hold.
  - `[low]` `[reject]` Blind: the finish moment has no way out when the spine isn't in the slice — Same as the edge row above. The route given doesn't work: a backdated finish still gets a new last touch.
  - `[medium]` `[patch]` Blind: after a failed `sequences` fetch the pane contradicts itself — Same defect as the intent audit's row; fixed and pinned there.
  - `[low]` `[patch]` Blind: the visit never checks that X is still in the visited sequence; an emptied one renders an empty `<p>` — Fixed with the row lookup and the numbers guard.
  - `[low]` `[reject]` Blind: the wait for the `sequences` view has no upper limit — AR96 asks for the wait, a failed fetch ends it, and the request is to the local server; the home view's wait has no limit either.
  - `[false]` `[reject]` Blind: under forced colors a finished segment and a full unfinished one look the same — DESIGN.md → Forced colors accepts exactly this: "the numbers line and the list's status tell them apart".
  - `[low]` `[reject]` Blind: the hold and visit logic sits inline in `HomePage.tsx` with no unit tests — The e2e specs cover its branches. Moving it out is a refactor, not a correction; worth weighing when 19.3 touches Home.
  - `[medium]` `[patch]` Blind: the "field has gone" release path isn't tested — True. Two new tests: a failed save and then a good one, and a pause in another tab during the save.
  - `[low]` `[patch]` Blind: re-measuring the bar on resize isn't tested — True. A new test resizes an open 50-Book sequence both ways.
  - `[low]` `[reject]` Blind: the minimum width and gap are in both the CSS and `lib/sequences.ts`, and the branch past 100 Books isn't tested — They are DESIGN.md literals, and each file names the other. Reading them from CSS adds machinery for a value that rarely changes. The branch: see the gap row above.
  - `[low]` `[patch]` Blind: the pane's long-text behavior isn't tested — True for a long name, now tested at 1024px. The numbers going under a long name is what UX-DR142 asks.
  - `[low]` `[reject]` Blind: the section-pane styles are copied twice more — The repo already does this, with an "in step with" comment; a shared module would change four older panes.
  - `[low]` `[patch]` Blind: a 108-column docstring line and an outdated `PaceCalculator.module.css` header — Both corrected.
  - `[medium]` `[patch]` Gap: `PageField`'s release of the hold can be deleted with no test failing — Two new tests, each seen failing under its mutation.
  - `[medium]` `[patch]` Gap: nothing checks that a re-read's segment stays full while the dialog is open — A new test reads the segment's paint before **Done**; it fails without the `!held.reread` guard.
  - `[low]` `[patch]` Gap: the open sequence's numbers are never tested across a live resize — A new test; it fails with one measurement instead of the observer.
  - `[low]` `[patch]` Gap: Home's pane is never rendered with a long name — A new test at 1024px.
  - `[low]` `[reject]` Gap: the shrinking gap isn't reached by the crowded-bar test — Same as the gap row above: about 112 Books in one sequence is unlikely here.

## Design Notes

- **"Mark finished on Home"** (the checklist's question 1). Home has no such control: E :176 and :295 put **Mark finished** on Book detail only, and nothing in the story asks for a new one. The phrase covers the Finish dialog wherever it is opened; the leaf uses Book detail. No control is added.
- **One start for two places.** The spine's fill begins only after its scroll into view, inside `useFinishMoment`. The segment has to start in the same commit, so the hook should report its beginning (or the phase should live above both) instead of the pane timing its own. The wait for the `sequences` view is an input to the hook, latched once released.
- **Waiting and reduced motion.** Today a new moment under reduced motion is solid on its first render. While it waits for the `sequences` view it must be drawn at its starting fill, then be full at once. A re-read stays solid and only its ring waits.
- **The gap around Done.** On Home the views refetch before `finish-reading` resolves, so for a moment the old history entry renders with no Main book. The hold covers it: same sequence, same segment, the numbers already moved on. If the home refetch failed, the moment is taken later; until it is taken or dropped, the hand-off's `fromPage` keeps the segment back.
- **Which sequence during the visit.** The home view's entry for the finished Book says which sequence it is in; `currentSequenceId` doesn't.
- **After a failed `sequences` fetch** with a cached copy the pane may show that copy. It plays nothing then or when a later fetch succeeds.
- **The e2e leaves have never run past their first assertion** (checklist, "Can they go green?"), so a wrong detail in a helper is possible. A leaf's expectation isn't changed to fit the code.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_current_sequence.py tests/test_views.py` -- expected: pass, none skipped
- `cd frontend && npx playwright test e2e/sequence-bar.spec.ts e2e/home-sequence.spec.ts e2e/home-sequence-follow-ups.spec.ts` -- expected: pass, none skipped
- `npm run check` (repo root, no other Playwright run) -- expected: exit 0

**Manual checks:**
- Screenshots of a card, the open sequence and Home with the pane, light and dark, at 1440px and 1024px, compared with `mockups/epic19-sequences.html` and D → Sequence bar and Sequences.

## Auto Run Result

Status: in-review (built and reviewed once by the build; `bmad-code-review` in a new session is next)

**Summary.** Each sequence has its bar, a segment per Book in its Spine color, on the sequence card, the open sequence and Home's new Sequence pane. `currentSequenceId` on the home view picks Home's sequence. When a Main book of a sequence is finished, its segment waits at the page saved before, fills together with the spine, and the pane stays on that sequence for the visit. The open sequence has the pace calculator with the pages left.

**Files changed**
- `backend/bookvie/views/{models,shelf}.py` -- `currentSequenceId` on the home view; `frontend/src/api/generated/schema.d.ts` regenerated.
- `frontend/src/components/SequenceBar.tsx`, `SequencePane.tsx` and their CSS (new) -- the bar and Home's pane.
- `frontend/src/lib/sequences.ts` -- the bar's value text, fill and number fit, the place, the pages left and the announcement's words.
- `frontend/src/lib/useFinishMoment.ts`, `frontend/src/pages/Bookcase.tsx` -- the moment's phase is split out (`useFinishPhase`) so the spine and the segment share it.
- `frontend/src/pages/HomePage.tsx` and CSS -- the hold, the visit, the wait for both views, the pane's place.
- `frontend/src/components/{PageField,MainBookCard,FinishDialog}.tsx` -- the hold's start and release, and `fromPage` in `FinishedState`.
- `frontend/src/components/{SequenceCard,PaceCalculator}.tsx`, `frontend/src/pages/SequencePage.tsx` and their CSS -- the bar on the card and the open page, and the calculator's stacked form.
- Tests: `test_current_sequence.py`, `sequence-bar.spec.ts` and `home-sequence.spec.ts` un-skipped with no assertion changed; `test_views.py` and `views.test.ts` changed as the Epic 19 gate names; `sequences.test.ts` extended; `home-sequence-follow-ups.spec.ts` (new, 17 tests).

**Review findings.** 37 findings: 0 high, 5 medium, 27 low, 5 false. Every one, with its reason, is in the Review Triage Log.
- Patched (15 findings, 7 entries; by verdict 3 medium, 4 low): the pane's place now comes from the `sequences` view's row, with no empty numbers paragraph; a re-read paused elsewhere isn't called finished; tests for the hold's release, a re-read's full segment, a live resize and a long name; two comments.
- Deferred (5 findings, 4 entries): spine drift on AD-7 and AD-23 (Home's intents wait for both views), AD-7 (the last-page start's gap), AD-6 (client derivations), and the Structural Seed and Capability Map. In `deferred-work.md`.
- Rejected (17):
  - Not a defect: the spine's own starting fill, no **Mark finished** on Home, `get_home`'s new field, no pane for a removed sequence, and the forced-colors look DESIGN.md accepts.
  - Too unlikely for the branch it would add: a finished spine outside the slice (2 findings), a page lowered or pages cut in another tab during the save or dialog, a Start dialog opened before a slow view settles, and no limit on the wait for the `sequences` view.
  - Not worth the change: the bar's checks repeated in Home's pane, the gap past about 112 Books (2 findings), the sizes kept in both CSS and TypeScript, the copied pane styles, and moving Home's finish logic out of `HomePage.tsx`.

**Follow-up review recommended: true** (3 medium entries patched). The unverified risk: while the `sequences` view is still on its way after **Done** and an older copy is cached, the pane's place now reads that copy's "Book 3 of 5" under an empty Main card until the view arrives. That is read from the code; no test pins the words.

**Verification**
- `npm run check` on the patched tree: exit 0 (2,845 pytest, 539 node, 1,151 e2e, smoke ok). It includes the spec's two narrower commands.
- Red phase: the implementer saw each of the 16 leaves fail before un-skipping it, and checked 6 of the 7 tests added in review against the mutation each is for, the long-name one against a mutation of its own. All reverted.
- Screenshots of the cards, the open sequence and Home, light and dark, at 1440px and 1024px, compared with the mock: they match. They were taken before the review fixes, which change no styles.

**E2e helpers added** (all local to `home-sequence-follow-ups.spec.ts`)
- `recordPaneFrames` and `paneFrames` record what the pane paints in each frame; no existing helper does. `doneWithAGap` holds **Done**'s refetch open. `fillAt` and `paintAt` read one segment through the shared `sequence-bar.ts` helpers.
- `refocus` is close to `refocusWindow` in `sequences-follow-ups.spec.ts`, which the gate doesn't let this story change. Share them in a later test change.

**Residual risks**
- On Home, a slow `sequences` view keeps **Done** and a page save busy until it answers (deferred as spine drift; it needs a decision).
- The finish announcement is its own effect now, so "Finished *X*." may be said once a fresh view arrives where it was skipped before, also for a Book in no sequence. Read from the code, not tested.
- The gap that shrinks past about 112 Books in one sequence, and the pane of a visited sequence emptied in another tab, have no test.
