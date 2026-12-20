---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-20'
storyId: 'add-card-note-on-book-detail-and-home-waits-for-the-current-page'
storyKey: 'add-card-note-on-book-detail-and-home-waits-for-the-current-page'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-add-card-note-on-book-detail-and-home-waits-for-the-current-page.md (Intent, I/O matrix, Review Findings, Triage Log)
  - _bmad-output/test-artifacts/atdd-checklist-add-card-note-on-book-detail-and-home-waits-for-the-current-page.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/src/api/{views,queryClient,intents}.ts, frontend/src/lib/useCardNoteFlow.tsx, frontend/src/components/{CardNotePanel,MainBookCard}.tsx, frontend/src/pages/BookDetailPage.tsx
  - frontend/e2e/{add-card-note.spec,open-box.spec,open-box-automate.spec,open-box-current-page,card-note-keys,card-note-add-another,sequence-bar,library,home,finish-moment,stats}.ts
---

# Automation Summary: Add card note on Book detail and Home waits for the current page

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`6c3a11d`, the code review's commit) reads `status: 'done'`, and the tree was clean. It is a standalone spec with no `development_status` key.
- **Same session as the code review.** Every result below is from this step's own runs.
- **Stack:** fullstack. **Frameworks:** Playwright (Chromium), pytest, node:test. **Mode:** BMad-Integrated.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_execution_mode: auto`. No browser exploration: the change adds nothing to the pages. Of the generic knowledge fragments only the start of `test-quality.md` was read; the repo's own tests set the patterns.

## Coverage plan

Every criterion and every row of the matrix had a leaf. The cases below are the ones the code review left open.

| Target | Level | Priority | Test (`add-card-note-automate.spec.ts`) |
|---|---|---|---|
| Book detail back in the window: Page waits for the read on focus | E2E | P2 | `:40` |
| Home opened again from a cached view: Page waits, and the card still shows the copy | E2E | P2 | `:57` |
| Home while it is read again after **Update**: Page waits, then fills with the saved page; focus and the text in Note stay | E2E | P2 | `:78` |
| A read that fails while the panel is open: the older page never shows, the next read fills the current one, nothing is announced | E2E | P2 | `:108`, two leaves: Home and Book detail |
| Home: a Page filled after the press stays when the Book moves on again | E2E | P2 | `:139` |
| Book detail: a Page filled at the press stays when the view is read again | E2E | P2 | `:160` |
| Home: a late fill while Page has focus is selected | E2E | P2 | `:180` |
| Home: with the card emptied under the panel, a save moves focus to the page | E2E | P2 | `:203` |

**Scope:** selective. **Generation:** sequential, in this session, so no temp JSON was written. No API or unit test: the server isn't touched, and the rule is one condition per opener that the browser leaves drive.

**Considered and left out:**
- Where focus goes after a save when another Book has become Main: a leaf was written and dropped. The browser returns focus to the button, which is still there, so the leaf passed even without the app's own refocus. AC-5's leaf checks where the note is stored.
- **Add card note** pressed before the save of **Update** has answered: Page takes the older page. The spec records it as a residual risk and the review rejected a fix, so a test would pin behavior nobody asked for.

## Files

- **Added:** `frontend/e2e/add-card-note-automate.spec.ts` (9 leaves).
- **Updated:** `frontend/e2e/library.ts`, `open-box-current-page.ts`, `add-card-note.spec.ts` and `open-box-automate.spec.ts` (helpers only; no assertion, title or seed changed), the ATDD checklist, this summary.
- **ATDD checklist:** it has no task boxes; `grep -cF '[ ]'` gives 0. A line now says where its three open cases are covered.
- **Production code:** none changed. **Defects found:** none.

## Helpers

- **Added:** `openThenMoveOn`, local to the new file, with its two openers `HOME` and `BOOK_DETAIL`. It opens either page and then moves the Book on in another tab; `cacheOldPage` does it through Home's page field and ends on Home.
- **Moved:** `startReadingAgain`, from `add-card-note.spec.ts` to `open-box-current-page.ts`, so that both files use one copy.
- **Extended, defaults unchanged:** `holdRoute` takes an optional answer to give on release, which also replaces an inline copy in `open-box-automate.spec.ts`; `readAgain` takes an optional view.
- **Reused:** `addCardNote`, `cardNotePanel`, `SAVED`, `noteField`, `pageField`, `detailButton`, `mainNav`, `mainAt`, `mainBookCard`, `storedBook`, `noMainHeading`, `savePage`, `sendIntent`, `twoFrames`, `afterAnnounceDelay`.

## Validation

- **The new leaves** passed 5 of 5 each (`--repeat-each=5`, no retries).
- **Wrong versions,** each in its own scratch copy of the app, on the new leaves and the nine in `add-card-note.spec.ts`. An unchanged copy passed them all.

| Wrong behavior | New leaves that fail | Earlier leaves that fail too |
|---|---|---|
| a read that is out doesn't count | 7: all but `:160` and `:203` | 5 |
| a failed read gives the older copy | both failed-read leaves | 3 |
| a view counts once it has been read since the page opened | 6: all but `:57`, `:160` and `:203` | 4 |
| a later page replaces a filled one | `:139`, `:160` | 1 |
| a fill under focus isn't selected | `:180` | 0 |
| the app doesn't move focus after a save | `:203` | 0 |
| no fallback when the button is gone | `:203` | 0 |

- Prettier, `tsc -b` and oxlint: clean.
- `npm run check`, 2026-12-20, on the final tests: exit 0. pytest 3,124 passed, unit 541 passed, e2e 1,246 passed, smoke ok. That is the review's counts plus this run's 9 leaves.

## Assumptions and risks

- None new. The spec's residual risks stand.

## Next

The deferred work that Oleg wanted before 2.6.0 from this entry is done. `CHANGELOG.md` has nothing under `[Unreleased]` yet, and the release script needs entries there. The spine drift on AD-3 and AD-7 is due before Epic 20's first story.
