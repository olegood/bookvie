---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-20'
storyId: 'add-card-note-waits-for-the-current-page'
storyKey: 'add-card-note-waits-for-the-current-page'
storyFile: '_bmad-output/implementation-artifacts/spec-add-card-note-waits-for-the-current-page.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-add-card-note-waits-for-the-current-page.md'
generatedTestFiles:
  - 'frontend/e2e/open-box.spec.ts (new describe block "Add card note waits for the current page …", 3 skipped leaves; no existing leaf changed)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-add-card-note-waits-for-the-current-page.md'
  - '_bmad-output/implementation-artifacts/deferred-work.md ("Deferred from: ATDD of spec-epic-19-retro-item-129", with Oleg''s decision of 2026-12-20)'
  - '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md'
  - '_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md (format)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md (Card note panel)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'resources/knowledge/timing-debugging.md (in part)'
  - 'frontend/src/api/views.ts, frontend/src/api/queryClient.ts, frontend/src/pages/CardNotesPage.tsx, frontend/src/lib/useCardNoteFlow.tsx, frontend/src/components/CardNotePanel.tsx'
  - 'frontend/e2e/open-box.spec.ts, open-box-automate.spec.ts, card-notes.spec.ts, card-note-add-another.ts, library.ts, intents.ts, home.ts, sequence-bar.ts, finish-moment.ts'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given a Book whose book view was read before its page moved on, when Add card note is pressed in its empty open box while the view is being read again, then Page is empty until the Book''s current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.' }
  - { id: AC-2, idSource: supplied, text: 'Given an empty open box whose view has loaded, when the Book moves on in another tab, the window regains focus and Add card note is pressed before the view has been read again, then Page is empty until the current page has arrived, then fills with it.' }
  - { id: AC-3, idSource: supplied, text: 'Given the older view of AC-1, when the view can''t be read again, then Page stays empty, can be typed in, and the note saves at the page typed.' }
  - { id: AC-4, idSource: supplied, text: 'Given each mutation probe, when its leaf runs, then it fails at the assertion about the changed behavior. With the edit reversed by hand, git status shows only this spec''s changes.' }
  - { id: AC-5, idSource: supplied, text: 'Given the whole suite, when npm run check runs, then it passes, and every existing leaf passes unchanged.' }
---

# ATDD Checklist: Add card note waits for the current page

## Preflight

- **Branch:** `master` at `d929b5c`, clean at the start. This run changed no git state.
- **Stack:** `fullstack`. Playwright (Chromium only) is in place.
- **Story:** a standalone spec through the story pipeline (its Design Notes `**Pipeline:**` line), status `ready-for-dev`, written in this run from Oleg's decision in `deferred-work.md`. Criteria AC-1 to AC-5 are used as supplied.
- **Epic gate:** not an epic story, so the spine-drift gate doesn't apply.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Generation Mode

AI generation, sequential, in this session: three e2e leaves. No recording was needed, since every locator already ships. Of the knowledge files, only part of `timing-debugging.md` was read; the suite's own leaves and helpers set the patterns.

## Test Strategy

| AC | Level | Priority | Test | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | E2E | P1 | `open-box.spec.ts:618`, new, skipped | Page is "" while the new read is held. Then: "150" after the release, focus still on Note, the typing goes on, and the note is stored at p.150. |
| AC-2 | E2E | P1 | `open-box.spec.ts:643`, new, skipped | Page is "" while the read on focus is held. Then: "150" after the release. |
| AC-3 | E2E | P2 | `open-box.spec.ts:666`, new, skipped | Page is "" after the new read has failed. Then: the note is stored at the typed p.42. |
| AC-4 | Probe | — | none | The build runs the spec's two probes. |
| AC-5 | Command | — | none | `npm run check`. |

**No leaf of their own:** a read on focus that fails after the view had loaded, a Page typed first with an older copy at hand, and an older copy of a Book whose new read has no Reading. All three are candidates for `bmad-testarch-automate`.

**Now covered (2026-12-20):** the build added the first and the third to `open-box.spec.ts` ("a later read that fails …", "… a new read with no current Reading is the one fill …"); `bmad-testarch-automate` added the second to `open-box-automate.spec.ts` ("a Page typed while an older book view is being read again …"). `cacheOldPage` now lives in `open-box-current-page.ts`.

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert; it takes one away, the older copy. The Page prefill of the empty open box is asserted by `open-box.spec.ts` (Story 14.3's AC-1 and item 129's block), `open-box-automate.spec.ts` (item 129's leaf) and `card-notes.spec.ts` (both AC-5 leaves on the empty scoped view). All of them start from a page load, so none has an older copy at the press except where it has read the view again and waited for it. `carried-search-automate.spec.ts:178` opens an empty open box from Home, but doesn't add a note there.

## Helper probes

Helpers reused: `test`, `expect` (fixtures.ts); `detailButton`, `holdRoute`, `failView` (library.ts); `sendIntent`, `UPDATE_PAGE` (intents.ts); `mainAt`, `mainBookCard`, `LEFT_HAND_ID`, `storedBook` (home.ts); `savePage` (sequence-bar.ts); `mainNav` (dev-mode.ts); `cardNotePanel`, `SAVED` (card-note-keys.ts); `noteField`, `pageField`, `seeCardNotes` (card-note-add-another.ts); `cardNotesPage` (card-note-boxes.ts); `twoFrames` (finish-moment.ts).

Helpers added: `cacheOldPage` (local to the new describe block): Book detail at p.120, then p.150 saved on Home, so the app holds an older `book` view. No existing helper sets that up. It measures nothing.

Helper probes: none added or changed.

Shipped numbers: none quoted by an AC. 120 and 150 come from the seed and the save.

Render-before-read: checked for the three leaves. Page is read only by `toHaveValue`. `storedBook` is read after `status` says the note is saved. In AC-3 nothing on screen shows that the read has failed, so the leaf waits for the answer and then for two frames. No leaf needed a fix.

Storage keys: no new localStorage key.

## TDD Red Phase

- **Red run** (2026-12-20, SPA built from `d929b5c`): a throwaway un-skipped copy, `e2e/current-page.probe.spec.ts`, `--repeat-each=5 --retries=0`. AC-1, AC-2 and AC-3 each failed 5 of 5 at their first Page assertion, expected "", received "120". Two earlier runs found mistakes in the leaves: the wrong role for Home's Page field, now `savePage`; and a `finished()` on a faked answer, which never resolves.
- **Trial fix** (the spec's "One way to do it", edited in `views.ts`, then the file restored and its checksum matched), `--repeat-each=3`: the three leaves, item 129's block and Story 14.3's leaves passed, 63 of 63.
- **Two wrong fixes, the spec's probes,** tried the same way: a view counted once it has been read since the page opened (probe 1) failed only AC-2; a failed read that gives the older copy (probe 2) failed only AC-3. Both at the Page assertion, 3 of 3. The build runs them again on its own code.
- **The files themselves:** `open-box.spec.ts`, `open-box-automate.spec.ts`, `card-notes.spec.ts` and `add-card-note.spec.ts`: 70 passed, 3 skipped. Prettier and `tsc -b` are clean; oxlint shows only warnings in files this run didn't touch.
- **Tree:** the throwaway copy was removed with `rm`.
- **Not run:** the full `npm run check` (AC-5), which is the build's.

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for waiting for the current page in Add card note`.
2. `bmad-build-auto` with the spec: fix it, un-skip the three leaves, run the two probes and record them in the spec, and run the full check.
3. `bmad-code-review` in a new session, then `bmad-testarch-automate`.
