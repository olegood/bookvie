---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-18'
storyId: '19.2'
storyKey: '19-2-see-the-sequence-s-progress'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-192-see-the-sequences-progress'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-19-2-see-the-sequence-s-progress.md'
generatedTestFiles:
  - 'backend/tests/test_current_sequence.py'
  - 'frontend/e2e/sequence-bar.spec.ts'
  - 'frontend/e2e/home-sequence.spec.ts'
  - 'frontend/e2e/sequence-bar.ts (helpers)'
  - 'frontend/e2e/library.ts (holdRoute, failView and the pace calculator, moved here)'
  - 'frontend/e2e/sequences.ts (SEQUENCES_VIEW, moved here)'
  - 'frontend/e2e/tile-marks.ts (rgbOf exported)'
  - 'frontend/e2e/sequences-follow-ups.spec.ts, pace-calculator.spec.ts (import what moved; no leaf changed)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 19 intro and gate, Story 19.2, FR-14, FR-15, FR-32, AR90 to AR100, UX-DR123 to UX-DR149)'
  - '_bmad-output/implementation-artifacts/epic-19-context.md, deferred-work.md'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md (components.sequence-*, Sequence bar, Sequences) and EXPERIENCE.md (Sequence bar, Home)'
  - '_bmad-output/test-artifacts/atdd-checklist-19-1-put-books-in-a-sequence.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie/views (models, shelf); frontend/src: FinishDialog, useFinishMoment, PaceCalculator, HomePage, BookDetailPage, api/intents, api/views'
  - 'backend/tests and frontend/e2e: the shared helpers and the specs named under Helper probes'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given *Learn Rust* with a finished Book, one in progress, one on its last page but not finished, and one not started when its card and its open page render then each has one segment per Book, in order, as wide as its share of the pages, drawn as UX-DR139 says: full, filled to its page with the end line, full but keeping the unread outline, and empty and a finished Book being re-read stays full, and only the open page has each Book''s number under its segment.' }
  - { id: AC-2, idSource: generated, text: 'Given a 60-page Book beside a 1,200-page one, and a sequence with more Books than fit at the minimum width when the bar renders at 1024px and wider then the short Book is at least 16px wide, the crowded bar gives every Book an equal share and drops its numbers, and neither wraps nor overflows (UX-DR139).' }
  - { id: AC-3, idSource: generated, text: 'Given the bar when a screen reader or the keyboard reaches it then it is one progressbar named "Learn Rust", from 0 to 1,900 at 840, with "2 of 5 Books, 840 of 1,900 pages, 44%", and it has no Tab stop, hover or popover (UX-DR140); an empty sequence has none.' }
  - { id: AC-4, idSource: generated, text: 'Given *Learn Rust* with 1,060 pages left when Oleg opens it then "How long until…?" is there, always expanded, above Add a Book, prefilled with the measured pace when there is one; its result follows Book detail''s rules, and "1,060 pages left" shows with or without a result (UX-DR141, FR-15) and it takes `pagesLeft` from the view, so starting a re-read doesn''t raise it; with nothing left it says only "Nothing left to read.", and an empty sequence has no calculator.' }
  - { id: AC-5, idSource: generated, text: 'Given a Main book, an Up next Book, or neither, each in a sequence or not when `GET /api/views/home` is fetched then `currentSequenceId` is the Main book''s sequence, or with no Main book the Up next Book''s, else null; a Main book in no sequence gives null even when the Up next Book is in one (AR95) and `api:gen` is run, and the existing tests the Epic 19 gate names for Story 19.2 change as it says, and no others.' }
  - { id: AC-6, idSource: generated, text: 'Given Home with a Main book that is third of five in *Learn Rust* when it renders then the **Sequence** pane stands under the Main book card with the name as a link to the open sequence, "Book 3 of 5", the numbers line and the bar (UX-DR142) and with no Main book and an Up next Book that is fourth, it says "Up next: Book 4 of 5"; and with `currentSequenceId` null there is no pane, placeholder or hint.' }
  - { id: AC-7, idSource: generated, text: 'Given the `sequences` view still loading, failed with no data, or without that id when Home renders then there is no pane and no message about it, and the rest of Home works as before (AR95).' }
  - { id: AC-8, idSource: generated, text: 'Given *Async Rust in Practice*, the Main book and third of five, saved at p.372 of 400, and *Hard Conversations* from *Leadership* in Up next, set there by hand when Oleg enters 400 on Home then while the Finish dialog is open the pane''s numbers count the saved page ("2 of 5 Books · 1,080 of 1,900 pages · 56%") and the segment still stands at p.372 (UX-DR143, AR96) and after **Done** the segment fills to full together with the spine, over the same 600 ms, the pane says "*Async Rust in Practice* finished" and "3 of 5 Books · 1,080 of 1,900 pages · 56%", and `status` adds "*Learn Rust*: 3 of 5 Books." and the pane stays on *Learn Rust* although Up next is in *Leadership*.' }
  - { id: AC-9, idSource: generated, text: 'Given the same dialog when Oleg presses Cancel or Esc, or the page save fails, or the dialog can''t open then the segment stops waiting at once and shows the page the view holds, with its unread outline, and nothing is announced as finished.' }
  - { id: AC-10, idSource: generated, text: 'Given the Finish dialog opened by **Mark finished** on Home or on Book detail, or by **Update** with the last page already saved when Oleg presses **Done** then the fill starts at the saved page, carried to Home as `fromPage`; when that is the last page, only the segment''s edge changes; and starting a Book at its last page holds nothing (AR96).' }
  - { id: AC-11, idSource: generated, text: 'Given reduced motion, and separately a re-read being finished when Oleg presses **Done** then under reduced motion the segment is full at once, and for the re-read only the spine''s ring plays and the count of finished Books stays.' }
  - { id: AC-12, idSource: generated, text: 'Given the `sequences` view still loading after **Done**, and separately failed when Home shows then focus moves as soon as the home view is in; the spine and segment wait at their starting fill and play together once both views have settled; after a failure the spine plays alone and the announcement leaves the sequence out (AR96).' }
  - { id: AC-13, idSource: generated, text: 'Given the pane showing a finished Book''s sequence when Oleg leaves Home and returns, reloads, or starts a Book then the visit is over: the pane follows `currentSequenceId` and nothing replays and after the last Book of a sequence is finished, the pane stays for the visit at "5 of 5 Books", and then goes unless `currentSequenceId` names a sequence.' }
  - { id: AC-14, idSource: generated, text: 'Given a Side read or a paused Book of a sequence finished from its Book detail while another Book is Main when Home is next opened then no segment plays and the pane follows `currentSequenceId`.' }
  - { id: AC-15, idSource: generated, text: 'Given the card, the open sequence and Home''s pane, in light and dark, under forced colors and at 1024px when they render and axe runs then the bar is 20px tall on the card and Home and 28px on the open page, uses the same fills in both themes and UX-DR147''s forced colors, `tokens.css` is unchanged, and axe reports no violation and `npm run check` passes.' }
  - { id: AC-16, idSource: generated, text: 'Given this story''s tests for the visit when they are written then each seeds Up next from another sequence, set by hand, or finishes the sequence''s last Book, so that only the visit can keep the pane where it is, as the Epic 19 gate says (Epic 18 retro item 120). ' }
---

# ATDD Checklist: Story 19.2 See the sequence's progress

## Preflight

- **Branch:** `master` at `db75454`, clean at the start.
- **Stack:** `fullstack`: pytest and Playwright (Chromium only, Europe/Madrid).
- **Story:** 16 Given/When/Then criteria with no ids, numbered AC-1 to AC-16 in source order (registry above). No story spec file exists; the build writes it.
- **Epic gate:** 19.2 isn't its epic's first story, so the spine stop doesn't apply.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_execution_mode: auto`.
- **Not in this story:** the Up next fill (19.3) and the agents' sequence tools (19.4). No leaf asserts them.

## Generation Mode

**AI generation, sequential, in this session** (19.1 precedent), with no 4A or 4B subagent. There was no page to record.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | E2E | P0 | `frontend/e2e/sequence-bar.spec.ts:76` | the card has a progressbar named "Learn Rust" |
| AC-2 | E2E | P1 | `frontend/e2e/sequence-bar.spec.ts:133` | the card has a progressbar named "A booklet" |
| AC-3 | E2E | P0 | `frontend/e2e/sequence-bar.spec.ts:192` | its value text is "2 of 5 Books, 840 of 1,900 pages, 44%" |
| AC-4 | E2E | P1 | `frontend/e2e/sequence-bar.spec.ts:241` | "1,060 pages left" shows in "How long until…?" |
| AC-5 | API, 7 cases | P0 | `backend/tests/test_current_sequence.py:34` | `currentSequenceId` is the expected id or null |
| AC-6 | E2E | P0 | `frontend/e2e/home-sequence.spec.ts:83` | the pane says "Book 3 of 5" |
| AC-7 | E2E | P1 | `frontend/e2e/home-sequence.spec.ts:124` | the pane shows in an ordinary load |
| AC-8 | E2E | P0 | `frontend/e2e/home-sequence.spec.ts:175` | the pane reads "2 of 5 Books · 1,052 of 1,900 pages · 55%" |
| AC-9 | E2E | P0 | `frontend/e2e/home-sequence.spec.ts:215` | the same numbers, before **Cancel** |
| AC-10 | E2E | P1 | `frontend/e2e/home-sequence.spec.ts:254` | the pane reads "2 of 5 Books · 840 of 1,900 pages · 44%" |
| AC-11 | E2E | P1 | `frontend/e2e/home-sequence.spec.ts:283` | the pane reads "2 of 5 Books · 1,052 of 1,900 pages · 55%" |
| AC-12 | E2E | P0 | `frontend/e2e/home-sequence.spec.ts:314` | the pane reads "2 of 5 Books · 840 of 1,900 pages · 44%" |
| AC-13 | E2E | P0 | `frontend/e2e/home-sequence.spec.ts:358` | the pane reads "2 of 5 Books · 1,052 of 1,900 pages · 55%" |
| AC-14 | E2E | P1 | `frontend/e2e/home-sequence.spec.ts:397` | back on Home, the pane says "Book 3 of 5" |
| AC-15 | E2E | P1 | `frontend/e2e/sequence-bar.spec.ts:314` | the card's bar shows |
| AC-16 | E2E | P0 | `frontend/e2e/home-sequence.spec.ts:428` | the pane reads "4 of 5 Books · 1,890 of 1,900 pages · 99%" |

The server decides one thing, which sequence Home shows, and that is proven through the API. The rest is what Oleg sees, so it is read in the browser. No unit leaves.

## What each leaf covers after its first assertion

- **AC-1.** Card (20px) and open page (28px): widths by pages, 4px gaps, and from pixels the edge or outline, the fill's reach, the 2px line and the empty part, for a Book in each state, a paused re-read included. Numbers on the open page only: 6px under, centered, 13px, the Main book's in `ink` at 600.
- **AC-2.** 60 pages beside 1,500, and 90 Books, on both pages at 1024px and 1440px: 16px, an equal share, no numbers when crowded, one row, no sideways scroll.
- **AC-3.** 0, 840 and 1,900; no focusable, tooltip, `title` or exposed text; none for an empty sequence.
- **AC-4.** Pace 20 prefilled, the order on the page, a typed pace, invalid text, a re-read, "1 page left", "Nothing left to read.", none for an empty sequence.
- **AC-5.** Main wins over Up next; a Main book in no sequence gives null though Up next is in one; the generated type.
- **AC-6.** Position 16px under the card and as wide, the link, "Up next: Book 4 of 5", and no pane or word of it for a Main book in no sequence.
- **AC-7.** Held, failed, and answered without the id; the pane comes when the view does; a page still saves.
- **AC-8.** Numbers and segment with the dialog open; 600 ms ease-out from 0.93; within 100 ms of the spine; `status`; focus; the pane stays with Up next in *Leadership*.
- **AC-9.** **Cancel**, Esc, a dialog that can't open, a failed save. No motion, and nothing said as finished.
- **AC-10.** From **Mark finished** at p.160 the fill starts at 0.4; from p.400 only the edge changes.
- **AC-11.** Reduced motion; a re-read's ring with no fill.
- **AC-12.** Focus while the view is held, nothing started and nothing said; both start together after it; the spine alone after a failure.
- **AC-13.** Leaving and returning, a reload, and starting *Hard Conversations*.
- **AC-14.** A paused Book of *Learn Rust* and a Side read of *Leadership*.
- **AC-15.** Three surfaces, light and dark, 1440px and 1024px, forced colors, axe; the pane's card and type.
- **AC-16.** The last Book, with Up next in no sequence and in *Leadership*.

`npm run check` and an unchanged `tokens.css` (AC-15) are the build's to show: `app-shell.spec.ts` already compares the tokens.

## Existing tests this story changes (for the build)

This run changes no assertion in them. The gate names two, `test_views.py:18` (`HOME_EMPTY`) and `frontend/src/api/views.test.ts:28`. The backend suite, run on a throwaway implementation in a copy outside the repo, broke only `test_empty_library_functions` and `test_empty_library_over_http[home]`, both through `HOME_EMPTY`. `test_dev_mode.py`'s commit test also failed there; it passes in the repo, and the copy has no `.git`. The frontend literal wasn't run.

## Spec questions and assumptions for the build and review

1. **"Mark finished on Home" (AC-10).** Home has no such control; only Book detail does (`BookDetailPage.tsx:235`). The leaf uses Book detail. Whether the story means to add one is Oleg's call; nothing else in it asks for one.
2. **The story's example (AC-2).** A 60-page Book beside one 1,200-page Book never reaches the 16px minimum on these pages, so the leaf puts it beside four of 1,500 pages.
3. **Segments.** They are hidden from assistive technology, so the leaves find them as the outermost elements inside the progressbar with 4px corners, and a fill as the element whose background is the exact Spine color. A bar drawn another way (SVG, one gradient) would need the helper changed, not the leaves.
4. **The numbers (AC-1).** Expected outside the progressbar, beside it under the same parent, and `aria-hidden`.
5. **The held view (AC-12).** Reached from Book detail. On Home, `sendIntent` waits for every view on screen to refetch, so a held `sequences` view would hold **Done** itself.
6. **The announcement while held (AC-12).** AR96 has it wait for both views, so `status` is expected empty until then.
7. **A re-read's announcement (AC-11).** The leaf expects "*Learn Rust*: 3 of 5 Books." after it too, since UX-DR143 makes no exception.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] AC-4: no Measured pace leaves the field empty. (done: `frontend/e2e/home-sequence-automate.spec.ts:321`)
- [x] AC-6: a long sequence name in the pane. (done: `frontend/e2e/home-sequence-follow-ups.spec.ts:624`)
- [x] AC-10: starting a Book at its last page holds nothing (AR96). (done: `frontend/e2e/home-sequence-follow-ups.spec.ts:153`)
- [x] AC-12: a later refetch doesn't stop a fill that has started (AR96). (done: `frontend/e2e/home-sequence-follow-ups.spec.ts:223`, 2 cases)
- [x] AC-16: a failed `sequences` refetch during the visit. (done: `frontend/e2e/home-sequence-automate.spec.ts:155`)

## Earlier leaves

- **Inputs this story feeds:** none. The gate says 19.2 adds no input to a result an earlier story asserts, and no earlier Home leaf seeds a sequence with a finish.
- **Story 19.3:** every leaf for the visit (AC-8 to AC-13) seeds Up next from *Leadership*, and AC-16 finishes the last Book with Up next seeded both times. No leaf asserts an empty Up next. AC-14 seeds none in its second half, where the Main book decides the pane.

## Helper probes

- **Helpers reused:** pytest: `LibraryBuilder`, `api_client`, `schema_block`. e2e: `serverAtFakeToday`, `stopAndRemove`, `mainBookCard`, `startDialog`, `upNextPane`, `slice`, `sliceSpine`, `fontFamily`, `recordFillScrollY`, `ringed`, `twoFrames`, `recordStatus`, `routeCouldntSave`, `detailButton`, `topOf`, `bottomOf`, `designColor`, `designComponentValue`, `systemColor`, `mainNav`, `sendIntent`, `finished`, `focusablesIn`, `pixelsAt`, `near`, `frameOf` and 19.1's Books, sequences and locators.
- **Helpers added:**
  - `sequence-bar.ts`: seeds (`rustShelf`, `asyncAt`), locators, `savePage`, and the measures `segmentsOf`, `fillsOf`, `paintOf`, `numbersUnder` and `recordSegmentMotion`. `savePage` stops at the open dialog; `finishFromPageField` presses **Done** at once. `recordMotion` reads spines only.
  - Moved, not new: `holdRoute`, `failView` and the pace calculator's three locators to `library.ts`, `SEQUENCES_VIEW` to `sequences.ts`; `rgbOf` in `tile-marks.ts` is exported.
- **Shipped numbers:**
  - The finish: spine fill after **Done**, focus on **Resume Hard Conversations**, "Finished Async Rust in Practice. 7 of 13 finished.", measured on the shipped Home.
  - The calculator at 28 October: 1,060 pages at 20 a day is "About 53 days · 20 December", at 10 "About 3 months · February 2027", 1 page "About 1 day · 29 October", and invalid text gives an empty result, read on Book detail.
  - A card's inner width: 902px at 1024px, 1,318px at 1440px. So 60 of 6,060 pages is under 16px, and 90 Books get about 11px each at most.
- **Widths:** 1.5px is never read computed (Chromium floors it to 1px); the declared value is read from the stylesheets.
- **Storage keys:** no new localStorage key.
- **Probes** (temporary files, removed with `rm`):
  - A hand-drawn bar at 1280px, 1440px and 1024px, in light and in dark at 1440px: fills 1, 1, 0.4, 1, 0; a 2px line; numbers 6px under. Refused: wrong colors, a 3px line, 1px outlines, numbers 4px off, swapped line colors, a bar that isn't there. Forced colors at 1024px: the shares 1, 1, 0.4, 1, 0 in `CanvasText`.
  - `recordSegmentMotion`: one fill, 600 ms ease-out, nothing for a bar outside the pane. It first read a start of 0.428 for 0.40, a frame late; it now reads the animation at its start, 0.401 with the page blocked for 120 ms.
  - Every journey's shipped half, AC-9's four endings included. AC-16's caught a wait on an Up next pane that Home doesn't have without a Main book, fixed here.
- **Render-before-read:** every one-shot read (`segmentsOf`, `paintOf`, `numbersUnder`, `boundingBox`, `topOf`, `frameOf`, the motion records) follows a web-first wait on the bar, the numbers line, the dialog or a polled motion.

## TDD Red Phase

16 skipped leaves (22 cases, counting AC-5's 7): 1 in `test_current_sequence.py`, 5 in `sequence-bar.spec.ts`, 10 in `home-sequence.spec.ts`.

**Red today,** from throwaway un-skipped copies, removed with `rm`: 7 failed and 15 failed, each at its first assertion.

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `sequence-bar.spec.ts:88` | no bar |
| AC-2 | `sequence-bar.spec.ts:161` | no bar |
| AC-3 | `sequence-bar.spec.ts:201` | no bar |
| AC-4 | `sequence-bar.spec.ts:269` | the open sequence has no calculator |
| AC-5 | `test_current_sequence.py:52` | the key is missing |
| AC-6 | `home-sequence.spec.ts:90` | Home has no Sequence pane |
| AC-7 | `home-sequence.spec.ts:131` | Home has no Sequence pane |
| AC-8 | `home-sequence.spec.ts:182` | Home has no Sequence pane |
| AC-9 | `home-sequence.spec.ts:223` | Home has no Sequence pane |
| AC-10 | `home-sequence.spec.ts:260` | Home has no Sequence pane |
| AC-11 | `home-sequence.spec.ts:290` | Home has no Sequence pane |
| AC-12 | `home-sequence.spec.ts:322` | Home has no Sequence pane |
| AC-13 | `home-sequence.spec.ts:371` | Home has no Sequence pane |
| AC-14 | `home-sequence.spec.ts:418` | Home has no Sequence pane |
| AC-15 | `sequence-bar.spec.ts:340` | no bar |
| AC-16 | `home-sequence.spec.ts:442` | Home has no Sequence pane |

**Can they go green?** AC-5 can: its 7 cases pass against the throwaway implementation. **The 15 e2e leaves have never run past their first assertion,** because there is no bar or pane yet. Only their helpers and the shipped half of their journeys were proven. Expect to correct a detail there, and say so in the story when you do.

## Implementation checklist (for `bmad-build-auto`)

- [x] `HomeView.currentSequenceId`, `api:gen`, the gate's two tests. (AC-5) (done: `backend/tests/test_current_sequence.py:34`, `backend/tests/test_views.py:28`, `frontend/src/api/views.test.ts:38`)
- [x] The bar on the card and the open page, its numbers, its accessible value. (AC-1 to AC-3) (done: `frontend/e2e/sequence-bar.spec.ts:76`, `:133`, `:192`)
- [x] The pace calculator on the open sequence, from `pagesLeft`. (AC-4) (done: `frontend/e2e/sequence-bar.spec.ts:241`)
- [x] Home's pane. (AC-6, AC-7) (done: `frontend/e2e/home-sequence.spec.ts:83`, `:124`)
- [x] The hold and the finish: `fromPage`, the visit, two views and one moment. (AC-8 to AC-14, AC-16) (done: `frontend/e2e/home-sequence.spec.ts:175` to `:428`)
- [x] The look, forced colors, axe. (AC-15) (done: `frontend/e2e/sequence-bar.spec.ts:314`)
- [x] Un-skip each leaf as its part lands, seeing it red first; `npm run check`. (done: none of the 16 leaves is skipped in this run's `npm run check`, which passes)

**Run:** `cd backend && uv run pytest tests/test_current_sequence.py`; `cd frontend && npx playwright test e2e/sequence-bar.spec.ts e2e/home-sequence.spec.ts` (`--headed` or `--debug` to watch).

No `data-testid`: this repo selects by role and name. No external service to mock.

## Suite

- `npm run check:py`: 2,838 passed, 7 skipped; format, lint and the coverage gate pass.
- `npm run check:api`: passes, 532 node tests.
- e2e: every sequence spec and `pace-calculator.spec.ts`, which the moved helpers touch: 79 passed, 15 skipped. The rest of the e2e suite and the full `npm run check` weren't run: the other shared files only gained exports.
