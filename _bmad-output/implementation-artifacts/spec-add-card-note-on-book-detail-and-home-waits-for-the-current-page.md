---
title: 'Add card note on Book detail and Home waits for the current page before it fills Page'
type: 'bugfix'
created: '2026-12-20'
status: 'ready-for-dev'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-add-card-note-waits-for-the-current-page.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** On Book detail and Home, **Add card note** can fill Page with an old page. Both show the view they already have while the app reads it again, and give its page to the panel, which keeps it. Example: Book detail is opened at p.120, p.150 is saved on Home, then Book detail is opened again and **Add card note** is pressed before the view has been read again. Page says "120" and stays "120", and the note is saved at the wrong page. The same happens on Home after the Book moves on in another tab. The open box had this fault and no longer does (`deferred-work.md`, "Deferred from: build-auto review of spec-add-card-note-waits-for-the-current-page").

**Approach:** Oleg, 2026-12-20: finish the deferred work before the 2.6.0 release, so fix it with the open box's rule. The panel still opens at once, but Page stays empty until the Book's current page has arrived, then fills once unless the user has changed it.

## Boundaries & Constraints

**Always:**
- The page counts as arrived only when the latest read of the opener's view (`book` on Book detail, `home` on Home) has answered. While a read is out, or after one that failed, the opener gives the panel no page. That holds for every read: the one on opening the page, the one when the window regains focus, and the one after an intent.
- A late page fills Page only if it belongs to the Book the panel was opened for. Home's Main book can change while the panel is open, and the panel stays open then. The open box and Book detail can't change Book under an open panel, so nothing changes there.
- Everything the open box's fill does holds here too: the panel opens on the press with focus on Note; one fill; a filled Page doesn't change again while the panel is open; a Book with no Reading leaves Page empty, and that is its one fill; a fill while Page has focus is selected; nothing is announced and focus doesn't move.
- When no read is out and the last one answered, Page is filled at the press, as today.
- The pages themselves still show the view they have while it is read again. Only the panel's Page waits.
- The open box and edit mode behave as today.
- EXPERIENCE.md → Card note panel → Fields gives the waiting rule for the open box only: make it the rule for every **Add card note**. Update the comments that describe the prefill where they are no longer true: `useCardNoteFlow.tsx`, `CardNotePanel.tsx`, `MainBookCard.tsx`, `BookDetailPage.tsx`.
- Mutation probes, each an edit reversed by hand, with no git command (AGENTS.md "Story pipeline"). Run one at a time, with the SPA rebuilt, and record each edit and its result here:
  1. The late fill doesn't check the Book. AC-5 fails with Dune's "77".
  2. A failed read gives the copy from before it. AC-3 and AC-4 fail.
  3. A read that is out doesn't count. AC-1, AC-2 and AC-5 fail.
- Format only the files you change, with the project's pinned tools.

**Never:**
- Don't hold back the panel, or disable **Add card note**, until the view has been read.
- No loading state or message in the panel or on the page.
- Don't change an assertion, a title or a seed in an existing leaf.
- No change under `backend/`. No `page.waitForTimeout` or any other hard wait.
- No edits to the spine. If AD-3 or AD-7 no longer describes the code, record it in `deferred-work.md` as spine drift (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Book detail, older copy | Read at p.120, p.150 saved on Home; press while the new read is out | Page empty, then "150" when it arrives; focus and the text in Note stay | — |
| Home, back in the window | Home read at p.120, p.150 saved in another tab; press while the new read is out | Page empty, then "150" | — |
| The read fails, either page | As above, the view answers 500 | Page stays empty and can be typed in; the note saves | No message, as in the open box |
| A later read answers | Panel open after a failed read; the next read answers | Page fills, unless the user has changed it | — |
| Another Main book | Panel open on Home; the read answers with another Main book, or none | Page stays empty; the note saves to the Book it was opened for | — |
| No read out | The latest read has answered; press | Page filled at once, as today | — |
| Page typed first | "42" typed before the page arrives | Page stays "42" | — |

</frozen-after-approval>

## Code Map

- `frontend/src/pages/BookDetailPage.tsx`: `useBookView` already gives `fetching` and `fetchFailed`; `BookDetail` gets only `view.data`, and gives its page to `useCardNoteFlow`. It is keyed by the Book's id.
- `frontend/src/pages/HomePage.tsx`, `frontend/src/components/MainBookCard.tsx`: the card gives `book.currentPage` to `useCardNoteFlow`. It renders the panel in both of its branches, so a refetch that changes or empties the card keeps it open.
- `frontend/src/api/views.ts`: `useHomeView` gives no `fetching` or failure. `useHomeViewFetchedAfterMount` doesn't cover a read on focus.
- `frontend/src/lib/useCardNoteFlow.tsx`: the one late fill, which doesn't compare `opened.bookId` with the opener's `bookId`.
- `frontend/e2e/add-card-note.spec.ts`: the new block at the end. `frontend/e2e/open-box-current-page.ts`: `cacheOldPage`, `BOOK_VIEW`.

## Tasks & Acceptance

**Execution:**
- [ ] `views.ts`, `HomePage.tsx`, `MainBookCard.tsx`, `BookDetailPage.tsx` -- give the panel no page while a read is out or after a failed one -- the fix.
- [ ] `useCardNoteFlow.tsx` -- a late page fills only the Book the panel was opened for.
- [ ] `frontend/e2e/add-card-note.spec.ts` -- un-skip the five leaves, seen failing first, and replace the block's red-phase comment.
- [ ] `EXPERIENCE.md` and the comments named above -- say what Page waits for.
- [ ] The three mutation probes, recorded here.
- [ ] `deferred-work.md` -- a `resolved:` line on the entry this spec closes, and any spine drift.

**Acceptance Criteria:**
- AC-1: Given a Book whose `book` view was read before its page moved on, when **Add card note** is pressed on Book detail while the view is being read again, then Page is empty until the Book's current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.
- AC-2: Given Home with a Main book, when the Book moves on in another tab, the window regains focus and **Add card note** is pressed before Home has been read again, then Page is empty until the current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.
- AC-3: Given the older view of AC-1, when the view can't be read again, then Page on Book detail stays empty, can be typed in, and the note saves at the page typed.
- AC-4: Given Home after the Book has moved on in another tab, when Home can't be read again, then Page stays empty, can be typed in, and the note saves at the page typed.
- AC-5: Given the panel opened on Home while Home is being read again, when the answer has another Main book, then that Book's page never fills Page, and the note saves to the Book the panel was opened for.
- AC-6: Given each mutation probe, when its leaves run, then they fail at the assertion about the changed behavior. With the edit reversed by hand, `git status` shows only this spec's changes.
- AC-7: Given the whole suite, when `npm run check` runs, then it passes, and every existing leaf passes unchanged.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **One way to do it:** `useHomeView` also says whether its data is the latest read's answer (`!isFetching && status === 'success'`). Each opener gives `undefined` when it isn't, else `notePrefill(…)`. The late fill in `useCardNoteFlow` also needs `opened.bookId === bookId`. The ATDD run tried this: the five leaves and the existing leaves around them passed.
- **Another Main book (AC-5)** isn't in the deferred entry. Today Page is filled at the press, so it can't take another Book's page. Waiting makes that possible: in the trial without the Book check, Page filled with Dune's "77" for a note on *The Left Hand of Darkness*.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-add-card-note-on-book-detail-and-home-waits-for-the-current-page.md`
- E2E tests: `frontend/e2e/add-card-note.spec.ts`, five leaves, AC-1 to AC-5, skipped; the build un-skips them
