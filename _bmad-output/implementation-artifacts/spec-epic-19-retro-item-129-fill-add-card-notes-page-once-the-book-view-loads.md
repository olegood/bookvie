---
title: 'Fill Add card note''s Page once the book view loads'
type: 'bugfix'
created: '2026-12-19'
status: 'ready-for-dev'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** This is Epic 19 retro item 129 (E19-C1; sprint item `epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads`). It is due before the next release.

A Book's open box with no notes has **Add card note**, which fills Page with the Book's current page. That page comes from the `book` view, which the open box requests only after its own view has loaded. The panel reads it once, when it opens. Pressed before the `book` view has arrived, Page is empty and stays empty. `open-box.spec.ts`, Story 14.3's AC-1 leaf, hits this in CI: it failed all three attempts on 2026-11-28, 2026-12-02 (the 2.5.0 release commit) and 2026-12-13.

**Approach:** Open the panel at once, as today. When the `book` view arrives while the panel is open, fill Page if the user hasn't changed it.

## Boundaries & Constraints

**Always:**
- The panel opens on the press, with focus on Note, whether or not the view has loaded.
- Page is filled once, by the first `book` view that arrives while the panel is open, and only if the user hasn't changed the field. A Page typed and then emptied counts as changed.
- The fill moves no focus, changes nothing in Note, and announces nothing.
- A Page that was filled when the panel opened, or by that one fill, doesn't change again while the panel is open.
- Tell "not loaded yet" apart from "loaded, and the Book has no Reading". For a Book with no Reading, Page stays empty, and that counts as its one fill.
- Home's and Book detail's **Add card note** behave as today. Both have their Book before the button shows.
- Edit mode behaves as today.
- Update the comments that say Page is read when the panel opens: `useCardNoteFlow.tsx`'s head comment and its `initialPage` option, `CardNotePanel.tsx`'s `initialPage` prop, and `CardNotesPage.tsx`'s docstring.
- Mutation probes, each an edit reversed by hand, with no git command (AGENTS.md "Story pipeline", Epic 8 retro item 64). Run one at a time, with the SPA rebuilt, and record each edit and its result here:
  1. The fill ignores whether the user changed Page. AC-2 fails.
  2. Page follows the view for as long as the panel is open and the field is unchanged. AC-3 fails.
- Format only the files you change, with the project's pinned tools.

**Never:**
- Don't hold back the panel, or disable **Add card note**, until the view loads. A view that fails to load would then block adding a note.
- No loading state or message in the panel.
- Don't change an assertion, a title or a seed in an existing leaf. Story 14.3's AC-1 leaf must pass as it is.
- Don't fix the old page shown from a cached `book` view (`deferred-work.md`, "Deferred from: ATDD of spec-epic-19-retro-item-129"). Oleg decides on that one.
- No change under `backend/`. No `page.waitForTimeout` or any other hard wait.
- No edits to the spine or `README.md`. Spine drift goes to `deferred-work.md` (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| View already loaded | Main at p.120, no notes; press | Page "120" on open, as today | — |
| Pressed first | Same, the `book` view still out | Page empty, then "120" when it arrives; focus and the text in Note stay | — |
| Page typed first | "42" typed before the view arrives | Page stays "42" | — |
| Page typed and emptied | Emptied before the view arrives | Page stays empty | — |
| No Reading | The view arrives with no current Reading | Page stays empty | — |
| View fails to load | `book` answers 500 | Page stays empty and can be typed in; the note saves | No message, as today |
| Saved before the view arrives | Page empty, **Save note** | Refused, "Page is required."; the view then fills the unchanged Page, and the message stays until the next save, as it does while typing | The 422 path, unchanged |
| Book moves on elsewhere | Page filled "120"; another tab saves p.150; the view is read again | Page stays "120"; the next opening has "150" | — |

</frozen-after-approval>

## Code Map

- `frontend/src/pages/CardNotesPage.tsx`: `scopedBook` (`useOptionalBookView`, `undefined` until loaded or on a failed load, `null` when the Book is gone) and the `initialPage` it gives `useCardNoteFlow`. `notePrefill(scopedBook?.currentReading?.currentPage ?? null)` gives "" both while loading and with no Reading.
- `frontend/src/lib/useCardNoteFlow.tsx`: `open` copies `initialPage` into `opened`, so a later value never reaches the panel.
- `frontend/src/components/CardNotePanel.tsx`: `page` is `useState(initialPage)`, and `setPage` runs only from the field's `onChange`.
- `frontend/src/lib/cardNotes.ts`: `notePrefill`.
- `frontend/src/components/MainBookCard.tsx`, `frontend/src/pages/BookDetailPage.tsx`: the flow's other two callers.
- `frontend/e2e/open-box.spec.ts`: the new block at the end, and Story 14.3's AC-1 leaf, which fails in CI.
- Leaves that read the same prefill: `add-card-note.spec.ts`, `card-notes.spec.ts` (both AC-5 leaves on the empty scoped view), `card-note-add-another*.spec.ts`, `card-note-keyboard-save-automate.spec.ts`.

## Tasks & Acceptance

**Execution:**
- [ ] `CardNotesPage.tsx`, `useCardNoteFlow.tsx`, `CardNotePanel.tsx` -- fill an unchanged Page when the view arrives -- the fix.
- [ ] `frontend/e2e/open-box.spec.ts` -- un-skip AC-1, seen failing first, and replace its red-phase comment -- the red leaf.
- [ ] The two mutation probes, recorded here -- AC-2 and AC-3 pass before the fix, so only a probe shows they catch anything.

**Acceptance Criteria:**
- AC-1: Given an open box with no notes whose `book` view hasn't loaded, when **Add card note** is pressed and the view then arrives, then Page goes from empty to the Book's current page, focus and the text in Note stay, and the note saves at that page.
- AC-2: Given the same press, when Page is typed, or typed and emptied, before the view arrives, then it stays as the user left it.
- AC-3: Given a Page already filled, when the Book's page changes in another tab and the view is read again, then Page stays as it was, and the next opening has the new page.
- AC-4: Given each mutation probe, when its leaf runs, then it fails at the assertion about the changed behavior. With the edit reversed by hand, `git status` shows only this spec's changes.
- AC-5: Given the whole suite, when `npm run check` runs, then it passes, and every existing leaf passes unchanged.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **One way to do it:** `CardNotesPage` passes `undefined` while the view hasn't loaded. The flow keeps the first value that isn't `undefined`, from the press or after it. The panel keeps `page` as `null` until the field changes, and shows the prefill while it is `null`.
- **Why fill and not wait:** the retro allowed either. Waiting makes the button seem dead for a moment, and dead for good when the view can't be loaded.
- **The CI proof comes with the next push.** Locally Story 14.3's AC-1 leaf already passes, because the view arrives before the press. AC-1 here makes the same race certain.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md`
- E2E tests: `frontend/e2e/open-box.spec.ts`, three leaves: AC-1, skipped, un-skipped by the build; AC-2 and AC-3, active
