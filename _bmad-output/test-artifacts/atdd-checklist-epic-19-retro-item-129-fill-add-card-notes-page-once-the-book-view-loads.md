---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-19'
storyId: 'epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads'
storyKey: 'epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads'
storyFile: '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md'
generatedTestFiles:
  - 'frontend/e2e/open-box.spec.ts (new describe block "Epic 19 retro item 129 …", 1 skipped leaf and 2 active; no existing leaf changed)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md'
  - '_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md (E19-C1, action item 129)'
  - '_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md (format)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md (Card note panel)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'frontend/src/pages/CardNotesPage.tsx, frontend/src/lib/useCardNoteFlow.tsx, frontend/src/components/CardNotePanel.tsx, frontend/src/api/views.ts'
  - 'frontend/e2e/open-box.spec.ts, card-notes.spec.ts, card-note-keys.ts, card-note-add-another.ts, library.ts, intents.ts, home.ts, finish-moment.ts'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given an open box with no notes whose book view hasn''t loaded, when Add card note is pressed and the view then arrives, then Page goes from empty to the Book''s current page, focus and the text in Note stay, and the note saves at that page.' }
  - { id: AC-2, idSource: supplied, text: 'Given the same press, when Page is typed, or typed and emptied, before the view arrives, then it stays as the user left it.' }
  - { id: AC-3, idSource: supplied, text: 'Given a Page already filled, when the Book''s page changes in another tab and the view is read again, then Page stays as it was, and the next opening has the new page.' }
  - { id: AC-4, idSource: supplied, text: 'Given each mutation probe, when its leaf runs, then it fails at the assertion about the changed behavior. With the edit reversed by hand, git status shows only this spec''s changes.' }
  - { id: AC-5, idSource: supplied, text: 'Given the whole suite, when npm run check runs, then it passes, and every existing leaf passes unchanged.' }
---

# ATDD Checklist: Epic 19 retro item 129, fill Add card note's Page once the book view loads

## Preflight

- **Branch:** `master` at `38c16f5`, clean at the start. This run changed no git state.
- **Stack:** `fullstack`. Playwright (Chromium only) is in place.
- **Story:** a standalone spec through the story pipeline (its Design Notes `**Pipeline:**` line), status `ready-for-dev`, written in this run from the retro's item. Criteria AC-1 to AC-5 are used as supplied.
- **Epic gate:** not an epic story, so the spine-drift gate doesn't apply.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Generation Mode

AI generation, sequential, in this session: three e2e leaves. No recording was needed, since every locator already ships. No knowledge file was read; the suite's own leaves and helpers set the patterns.

## Test Strategy

| AC | Level | Priority | Test | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | E2E | P1 | `open-box.spec.ts:232`, new, skipped | Page is "120" after the held view is released. Then: focus is still on Note, the typing goes on where it was, and the note is stored at p.120. |
| AC-2 | E2E | P1 | `open-box.spec.ts:261`, new, active | Page is "42", then in a second round "", once the released view has arrived. Then: the next opening has "120". |
| AC-3 | E2E | P2 | `open-box.spec.ts:289`, new, active | Page is still "120" after the view is read again. Then: the next opening has "150". |
| AC-4 | Probe | — | none | The build runs the spec's two probes. |
| AC-5 | Command | — | none | `npm run check`. |

**AC-2 and AC-3 are active, not skipped.** They pass on today's code, since today nothing ever fills Page after the panel opens. They guard against two wrong ways to fix AC-1, and only the build's probes show that they catch them.

**No leaf of their own,** because the matrix rows add no new path: a Book with no Reading (`card-notes.spec.ts`, AC-5 on Emma), a `book` view that fails to load, and a save refused before the view arrives. The last two are candidates for `bmad-testarch-automate`.

## Earlier leaves

Earlier leaves: the Page prefill on the empty scoped view is asserted by `open-box.spec.ts:57` (Story 14.3, AC-1) and `card-notes.spec.ts` (Story 5.3, both AC-5 leaves). The late fill is a new way to reach the same value, and the two leaves that expect a page are meant to pass through it. AC-5 on Emma expects "" and has no Reading, so the fill can't change it.

## Helper probes

Helpers reused: `test`, `expect` (fixtures.ts); `holdRoute` (library.ts); `sendIntent`, `UPDATE_PAGE` (intents.ts); `mainAt`, `LEFT_HAND_ID`, `storedBook` (home.ts); `cardNotePanel`, `SAVED` (card-note-keys.ts); `noteField`, `pageField` (card-note-add-another.ts); `cardNotesPage` (card-note-boxes.ts); `twoFrames` (finish-moment.ts).

Helpers added: `opener` (local to the new describe block): the open box's own **Add card note**. `addCardNote` (card-note-keys.ts) is the Main book card's, so it finds nothing here; the first draft used it and timed out. It measures nothing.

Helper probes: none added or changed.

Shipped numbers: none quoted by an AC. 120 and 150 come from the seed and the intent.

Render-before-read: checked for the three leaves. Page is read only by `toHaveValue`. `storedBook` is read after `status` says the note is saved. In AC-2 and AC-3 nothing on screen shows that the view has arrived, so each waits for its response to finish and then for two frames, and the next opening's page proves that the view was in. No leaf needed a fix.

Storage keys: no new localStorage key.

## TDD Red Phase

- **Red run** (2026-12-19, SPA built from `38c16f5`): a throwaway un-skipped copy, `e2e/item-129.probe.spec.ts`, `--repeat-each=5`.
  - AC-1 failed 5 of 5, at its criterion: Page expected "120", received "".
  - AC-2 and AC-3 passed 5 of 5.
- **Found on the way:** the same copy opened the panel while an older `book` view was cached. Page read "120" with p.150 stored, and stayed "120" after the fresh view arrived; the next opening read "150". Recorded in `deferred-work.md`, not fixed here.
- **The files themselves:** `open-box.spec.ts`, `card-notes.spec.ts` and `add-card-note.spec.ts`: 45 passed, 1 skipped. Prettier, oxlint and `tsc -b` are clean.
- **Tree:** the throwaway copy was removed with `rm`.
- **Not run:** the full `npm run check` (AC-5) and the mutation probes (AC-4), which are the build's.

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for filling Add card note's Page once the book view loads (epic 19 retro item 129)`.
2. `bmad-build-auto` with the spec: fix it, un-skip AC-1, run the two probes and record them in the spec, and run the full check.
3. `bmad-code-review` in a new session, then `bmad-testarch-automate`.
