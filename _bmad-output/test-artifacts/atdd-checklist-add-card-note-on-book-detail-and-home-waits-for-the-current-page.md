---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-20'
storyId: 'add-card-note-on-book-detail-and-home-waits-for-the-current-page'
storyKey: 'add-card-note-on-book-detail-and-home-waits-for-the-current-page'
storyFile: '_bmad-output/implementation-artifacts/spec-add-card-note-on-book-detail-and-home-waits-for-the-current-page.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-add-card-note-on-book-detail-and-home-waits-for-the-current-page.md'
generatedTestFiles:
  - 'frontend/e2e/add-card-note.spec.ts (new describe block "Add card note waits for the current page on Book detail and Home", 5 skipped leaves; no existing leaf changed)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-add-card-note-on-book-detail-and-home-waits-for-the-current-page.md'
  - '_bmad-output/implementation-artifacts/deferred-work.md ("Deferred from: build-auto review of spec-add-card-note-waits-for-the-current-page")'
  - '_bmad-output/implementation-artifacts/spec-add-card-note-waits-for-the-current-page.md'
  - '_bmad-output/test-artifacts/atdd-checklist-add-card-note-waits-for-the-current-page.md (format)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md (Card note panel)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'frontend/src/api/views.ts, frontend/src/api/queryClient.ts, frontend/src/pages/BookDetailPage.tsx, frontend/src/pages/HomePage.tsx, frontend/src/components/MainBookCard.tsx, frontend/src/components/CardNotePanel.tsx, frontend/src/lib/useCardNoteFlow.tsx'
  - 'frontend/e2e/add-card-note.spec.ts, open-box.spec.ts, open-box-current-page.ts, library.ts, intents.ts, home.ts, sequence-bar.ts, finish-moment.ts'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given a Book whose book view was read before its page moved on, when Add card note is pressed on Book detail while the view is being read again, then Page is empty until the Book''s current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.' }
  - { id: AC-2, idSource: supplied, text: 'Given Home with a Main book, when the Book moves on in another tab, the window regains focus and Add card note is pressed before Home has been read again, then Page is empty until the current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.' }
  - { id: AC-3, idSource: supplied, text: 'Given the older view of AC-1, when the view can''t be read again, then Page on Book detail stays empty, can be typed in, and the note saves at the page typed.' }
  - { id: AC-4, idSource: supplied, text: 'Given Home after the Book has moved on in another tab, when Home can''t be read again, then Page stays empty, can be typed in, and the note saves at the page typed.' }
  - { id: AC-5, idSource: supplied, text: 'Given the panel opened on Home while Home is being read again, when the answer has another Main book, then that Book''s page never fills Page, and the note saves to the Book the panel was opened for.' }
  - { id: AC-6, idSource: supplied, text: 'Given each mutation probe, when its leaves run, then they fail at the assertion about the changed behavior. With the edit reversed by hand, git status shows only this spec''s changes.' }
  - { id: AC-7, idSource: supplied, text: 'Given the whole suite, when npm run check runs, then it passes, and every existing leaf passes unchanged.' }
---

# ATDD Checklist: Add card note on Book detail and Home waits for the current page

## Preflight

- **Branch:** `master` at `c57ea49`, clean at the start. This run changed no git state.
- **Stack:** `fullstack`. Playwright (Chromium only) is in place.
- **Story:** a standalone spec through the story pipeline (its Design Notes `**Pipeline:**` line), status `ready-for-dev`, written in this run from the deferred entry and Oleg's word of 2026-12-20 to finish the deferred work before the release. Criteria AC-1 to AC-7 are used as supplied.
- **Epic gate:** not an epic story, so the spine-drift gate doesn't apply.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Generation Mode

AI generation, sequential, in this session: five e2e leaves. No recording was needed, since every locator already ships. The knowledge fragments were not read in full, only the headings of `test-quality.md` and `timing-debugging.md`; the suite's own leaves and helpers set the patterns.

## Test Strategy

| AC | Level | Priority | Test | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | E2E | P1 | `add-card-note.spec.ts:560`, new, skipped | Page is "" while the new read is held. Then: "150" after the release, focus still on Note, the typing goes on, and the note is stored at p.150. |
| AC-2 | E2E | P1 | `add-card-note.spec.ts:587`, new, skipped | Page is "" while the read on focus is held. Then: as AC-1. |
| AC-3 | E2E | P2 | `add-card-note.spec.ts:616`, new, skipped | Page is "" after the new read has failed. Then: the note is stored at the typed p.42. |
| AC-4 | E2E | P2 | `add-card-note.spec.ts:639`, new, skipped | As AC-3, on Home. |
| AC-5 | E2E | P1 | `add-card-note.spec.ts:664`, new, skipped | Page is "" while the read is held. Then: still "" once the card shows Dune, the note is stored on The Left Hand of Darkness at the typed p.42, and Dune has none. |
| AC-6 | Probe | — | none | The build runs the spec's three probes. |
| AC-7 | Command | — | none | `npm run check`. |

**No leaf of their own:** a later read that answers after a failed one, a Page typed before the page arrives, and Home's card emptied (no Main book) under an open panel. All three are candidates for `bmad-testarch-automate`.

**Now covered (2026-12-20):** the build added all three to `add-card-note.spec.ts`, on Home ("a page typed before the current page arrives …", "after a read that failed, a later read …", "when the read answers with no Main book …"). `bmad-testarch-automate` added the cases the reviews left open in `add-card-note-automate.spec.ts`. `startReadingAgain` now lives in `open-box-current-page.ts`.

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert; it takes one away, the older copy. The trial fix passed every spec that uses **Add card note**, and `home`, `stale-home-view` and `stale-hand-offs` (see TDD Red Phase).

## Helper probes

Helpers reused: `test`, `expect` (fixtures.ts); `detailButton`, `failView`, `holdRoute` (library.ts); `sendIntent`, `START_READING`, `UPDATE_PAGE` (intents.ts); `mainAt`, `mainBookCard`, `storedBook`, `DUNE`, `LEFT_HAND_ID` (home.ts); `BOOK_VIEW`, `cacheOldPage` (open-box-current-page.ts); `HOME_VIEW` (sequence-bar.ts); `twoFrames` (finish-moment.ts); `cardNotePanel`, `addCardNote`, `SAVED` (local to add-card-note.spec.ts).

Helpers added: `openFromHome` and `startReadingAgain`, both local to the new describe block. `startReadingAgain` resolves once the request is out; `refocus` (sequence-bar.ts) and `readAgain` (open-box-current-page.ts) wait for the answer, which these leaves hold or fail. Neither measures anything. The focus helpers are to be merged later (`deferred-work.md`, "Deferred from: code review of spec-19-2-see-the-sequence-s-progress").

Helper probes: none added or changed.

Shipped numbers: none quoted by an AC. 120, 150, 77 and 42 come from the seed, the saves and the typing.

Render-before-read: checked for the five leaves. Page is read only by `toHaveValue`. `storedBook` is read after `status` says the note is saved. In AC-3 and AC-4 nothing on screen shows that the read has failed, so the leaf waits for the answer and then for two frames. AC-5 waits for the card's title link "Dune": a first draft waited for "Dune" anywhere on Home, which Waiting for you already shows, and was fixed before the red run.

Storage keys: no new localStorage key.

## TDD Red Phase

- **Red run** (2026-12-20, SPA built from `c57ea49`): a throwaway un-skipped copy, `e2e/current-page.probe.spec.ts`, `--repeat-each=3 --retries=0`. All five leaves failed 3 of 3 at their first Page assertion, expected "", received "120". This is also the first time the deferred fault was run and not only read in the code.
- **Trial fix** (the spec's "One way to do it", in five files under `src/`, then reversed; all five checksums matched), `--repeat-each=3`: 15 of 15 passed.
- **Three wrong fixes, the spec's probes,** tried the same way, `--repeat-each=2`: no Book check (probe 1) failed only AC-5, received "77"; a failed read that gives the older copy (probe 2) failed only AC-3 and AC-4; a read that is out and doesn't count (probe 3) failed only AC-1, AC-2 and AC-5. The build runs them again on its own code.
- **Existing leaves with the trial fix:** the 14 specs that use **Add card note**, with `home`, `stale-home-view`, `stale-hand-offs` and the throwaway copy: 237 passed, 5 skipped (the new leaves in their own file; the copy ran them un-skipped).
- **Tree:** the throwaway copy was removed with `rm`.
- **Not run:** the full `npm run check` (AC-7), which is the build's.

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for waiting for the current page in Add card note on Book detail and Home`.
2. `bmad-build-auto` with the spec: fix it, un-skip the five leaves, run the three probes and record them in the spec, and run the full check.
3. `bmad-code-review` in a new session, then `bmad-testarch-automate`.
