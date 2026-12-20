---
title: 'Add card note waits for the current page before it fills Page'
type: 'bugfix'
created: '2026-12-20'
status: 'ready-for-dev'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** In a Book's open box with no notes, **Add card note** can fill Page with an old page. Page comes from the `book` view. When the app read that view earlier, the open box uses the old copy while it reads the view again, and the panel keeps the first page it gets. Example: Book detail is opened at p.120, p.150 is saved on Home, then "See card notes" and **Add card note** are pressed before the view has been read again. Page says "120" and stays "120", and the note is saved at the wrong page (`deferred-work.md`, "Deferred from: ATDD of spec-epic-19-retro-item-129").

**Approach:** Oleg's decision, 2026-12-20: fix it. The panel still opens at once, but Page stays empty until the Book's current page has arrived, then fills once unless the user has changed it, as it already does when no view is cached.

## Boundaries & Constraints

**Always:**
- The page counts as arrived only when the latest read of the `book` view has answered. While a read is out, or after one that failed, the open box gives the panel no page.
- That holds for every read of the view, not only the one when the open box opens. The window regaining focus reads it again, and the copy from before is just as old.
- Everything item 129's spec fixed about the fill stays: the panel opens on the press with focus on Note; one fill, by the first page that arrives, only if the user hasn't changed Page; a filled Page doesn't change again while the panel is open; a Book with no Reading leaves Page empty, and that is its one fill; nothing is announced and focus doesn't move.
- When no read is out, Page is filled at the press, as today.
- Home's and Book detail's **Add card note**, and edit mode, behave as today.
- EXPERIENCE.md → Card note panel → Fields says when Page waits: also when only an earlier page is known. Update the comments that describe the prefill where they are no longer true: `useOptionalBookView`, `CardNotesPage.tsx`, `useCardNoteFlow.tsx`.
- Mutation probes, each an edit reversed by hand, with no git command (AGENTS.md "Story pipeline"). Run one at a time, with the SPA rebuilt, and record each edit and its result here:
  1. A view counts once it has been read since the page opened, whether or not a newer read is out. AC-2 fails.
  2. A failed read gives the earlier copy. AC-3 fails.
- Format only the files you change, with the project's pinned tools.

**Never:**
- Don't hold back the panel, or disable **Add card note**, until the view has been read.
- No loading state or message in the panel.
- Don't change an assertion, a title or a seed in an existing leaf.
- No change under `backend/`. No `page.waitForTimeout` or any other hard wait.
- No edits to the spine. AD-3 and AD-7 describe the cached page as built: record both in `deferred-work.md` as spine drift (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Older copy at hand | Read at p.120, p.150 saved on Home; press while the new read is out | Page empty, then "150" when it arrives; focus and the text in Note stay | — |
| Back in the window | Open box read at p.120, p.150 saved in another tab; the window regains focus; press while the new read is out | Page empty, then "150" | — |
| Older copy, read fails | As the first row, `book` answers 500 | Page stays empty and can be typed in; the note saves | No message, as today |
| A later read fails | Open box read at p.120, then the read on focus answers 500; press | Page empty: the current page isn't known. A later read that answers fills it | No message |
| No read out | The latest read has answered; press | Page filled at once, as today | — |
| Page typed first | "42" typed before the page arrives | Page stays "42" | — |
| No Reading, older copy | The new read answers with no current Reading | Page stays empty; that is its one fill | — |

</frozen-after-approval>

## Code Map

- `frontend/src/api/views.ts`: `useOptionalBookView` returns `query.data`, the cached copy included. `CardNotesPage` is its only caller. `useFreshBookView` is the pattern for dialogs, but its `isFetchedAfterMount` doesn't cover a read on focus (probe 1). `createQueryClient` sets `retry: false` and refetches on window focus.
- `frontend/src/pages/CardNotesPage.tsx`: `scopedBook`, and the `initialPage` it gives `useCardNoteFlow`: `undefined` while the page isn't known, "" for a Book with no Reading.
- `frontend/src/lib/useCardNoteFlow.tsx`, `frontend/src/components/CardNotePanel.tsx`: the one late fill (item 129). No change of behavior expected.
- `frontend/e2e/open-box.spec.ts`: the new block at the end, and item 129's block before it.

## Tasks & Acceptance

**Execution:**
- [ ] `frontend/src/api/views.ts` -- give no view while a read is out or after a failed one -- the fix.
- [ ] `frontend/e2e/open-box.spec.ts` -- un-skip the three leaves, seen failing first, and replace the block's red-phase comment -- the red leaves.
- [ ] `EXPERIENCE.md` and the comments named above -- say what Page waits for.
- [ ] The two mutation probes, recorded here.
- [ ] `deferred-work.md` -- two spine-drift entries (AD-3, AD-7), and a `resolved:` line on the ATDD entry of item 129 that this spec closes.

**Acceptance Criteria:**
- AC-1: Given a Book whose `book` view was read before its page moved on, when **Add card note** is pressed in its empty open box while the view is being read again, then Page is empty until the Book's current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.
- AC-2: Given an empty open box whose view has loaded, when the Book moves on in another tab, the window regains focus and **Add card note** is pressed before the view has been read again, then Page is empty until the current page has arrived, then fills with it.
- AC-3: Given the older view of AC-1, when the view can't be read again, then Page stays empty, can be typed in, and the note saves at the page typed.
- AC-4: Given each mutation probe, when its leaf runs, then it fails at the assertion about the changed behavior. With the edit reversed by hand, `git status` shows only this spec's changes.
- AC-5: Given the whole suite, when `npm run check` runs, then it passes, and every existing leaf passes unchanged.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **One way to do it:** in `useOptionalBookView`, return `undefined` when `query.isFetching || query.isError`, else `query.data`. The ATDD run tried this line: the three leaves, item 129's block and Story 14.3's leaves passed, three times each. A name or comment should then say that the hook gives only the latest read's answer.
- **Back in the window (AC-2)** isn't in the report that led to the decision. It is the same fault by another route: the panel fills from a copy while a newer read is out. The decision's words, "until the Book's current page has arrived", cover it.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-add-card-note-waits-for-the-current-page.md`
- E2E tests: `frontend/e2e/open-box.spec.ts`, three leaves, AC-1 to AC-3, skipped; the build un-skips them
