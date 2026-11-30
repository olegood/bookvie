---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-11-30'
storyId: 'epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view'
storyKey: 'epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view'
storyFile: '_bmad-output/implementation-artifacts/spec-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md'
generatedTestFiles:
  - 'frontend/e2e/home-views.spec.ts (new describe block "Epic 18 retro item 119 Another tab’s view counts on a mounted Home (ATDD)", 1 skipped leaf; no existing leaf changed)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md'
  - '_bmad-output/implementation-artifacts/epic-18-retro-2026-11-30.md (E18-V1, E18-V2, action item 119)'
  - '_bmad-output/test-artifacts/atdd-checklist-epic-16-retro-item-107-clear-a-stuck-pending-unstar.md (format)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts, including Epic 18 retro item 120)'
  - 'frontend/src/pages/HomePage.tsx (HomeSlice), backend/bookvie/intents/commit.py (the stamp)'
  - 'frontend/e2e/home-views.spec.ts, home-edits.spec.ts, home.ts, update-notice.ts, sort-direction.ts, fixtures.ts, library.ts'
  - 'knowledge: data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, playwright-cli, fixture-architecture, network-first, test-levels-framework, test-priorities-matrix, ci-burn-in'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given each matrix row with the stamp on, when its leaf runs in Chromium, then the stated order holds.' }
  - { id: AC-2, idSource: supplied, text: 'Given the stamp disabled in commit.py, when npx playwright test e2e/home-edits.spec.ts runs, then every leaf in it fails. Reverted by hand afterwards, git status shows only this spec''s changes.' }
  - { id: AC-3, idSource: supplied, text: 'Given HomeSlice reading the views once per mount, when the new leaf runs, then it fails. Reverted by hand afterwards.' }
  - { id: AC-4, idSource: supplied, text: 'Given the whole suite, when npm run check runs, then it passes, and every other leaf in home-edits.spec.ts and home-views.spec.ts passes unchanged.' }
---

# ATDD Checklist: Epic 18 retro item 119, unmask 18.2's Book-detail leaves and test another tab's view

## Preflight

- **Branch:** `jasper-portal`, after the spec commit `c44d50d`. This run changed no git state.
- **Stack:** `fullstack`, auto-detected. Playwright (Chromium only) and pytest are both in place. The spec changes tests only, so every leaf is e2e.
- **Story:** a standalone spec through the story pipeline (its Design Notes `**Pipeline:**` line), status `ready-for-dev`. Its criteria come numbered AC-1 to AC-4, and those ids are used as supplied.
- **Epic gate:** this isn't an epic story, so the spine-drift gate doesn't apply. Item 121 has closed Epic 18's drift anyway (`a36c01e`).
- **Config:** `tea_use_playwright_utils: false`, so the Traditional Patterns apply. No Pact. `tea_browser_automation: auto`.
- **What exists today:**
  - `HomePage.tsx:80-86`: `HomeSlice` reads `readRecentlyViewed()` on every render and memoizes on its JSON, so a view written by another tab counts on the next render.
  - `commit.py:71-72`: `if applied.committed and touch is not None: _stamp(...)`, the stamp the AC-2 probe disables.
  - `home.ts:103` `serverAtFakeToday` pins `page.clock` at `FAKE_NOW` (10:00) before the leaf's first page loads.

## Generation Mode

**AI generation**, sequential, in this session, as item 107's ATDD ran. There is no API surface, so there's no worker A, and there's one new leaf. No recording was needed: every locator already ships.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion that can fail |
|---|---|---|---|---|
| AC-1 (another tab) | E2E | P1 | `home-views.spec.ts:707`, new | Book 001 is Main in `recentShelf(5)`, under the fake day at 13:00. Page A on Home shows `runAfter(5, ['Book 001'])`, and Book 002 is last. Page B in the same context opens `/book/<Book 002>` at 13:05, and its stored view is checked. Page B closes, and page A gets `focusWindow`. **Criterion:** page A's slice is Book 001, Book 002, then the rest. After that: page A's URL is unchanged and it had no main-frame navigation. **Passes today, by design:** it pins shipped behavior (see the TDD Red Phase below). |
| AC-1 (AC-13, details edit, Card note delete) | E2E | P0/P1 | `home-edits.spec.ts:96`, `:139`, `:174`, existing | Their assertions stay. Only their setup changes, as build work (see Earlier leaves). |
| AC-2 | Probe | — | none | A process criterion: the stamp-disabled run of `home-edits.spec.ts`. The build runs it after its edits. |
| AC-3 | Probe | — | none | A process criterion: the once-per-mount mutant against the new leaf. It ran here first (below), and the build runs it again. |
| AC-4 | Command | — | none | `npm run check`. |

**What the new leaf pins (the build's contract):** a view recorded in another tab of the same browser counts on a mounted Home's next render, with no reload or navigation.

**For the build:**
- Un-skip `home-views.spec.ts:707` after re-running the AC-3 probe.
- Make the three setup edits under Earlier leaves.
- Run the AC-2 probe.
- Record both probes in the spec.

## Earlier leaves

The shared result is Home's slice order. Story 18.2 asserts it through stamps, and Story 18.3 added browser views as a second input to the same merge (`lib/slice.ts` `homeRun`). Sweep: every spec that reads the slice order (`sliceTitles`, `sliceRows`, `sliceSpines`, `spineOrder`), split by leaf, checked for a visit to a Book page (`/book/`, "Open book", `openFromCatalog`). These seven specs were checked: `catalog-sort-direction`, `catalog-sort`, `favourite-star`, `finish-moment`, `home-edits`, `home-recency` and `home-slice`. Only the three leaves the retro named do both. `finish-moment.spec.ts:296` and `:472` visit Book pages but assert only visibility and motion.

- `home-edits.spec.ts:96` (Story 18.2, AC-13) could pass on the 10:00 view of Left Hand alone. `serverAtFakeToday` pins the browser at `FAKE_NOW`, after Noted Today's 09:00 note. **Neutralized by** setting `page.clock` to 08:00 on the fake day (`2026-10-28T08:00:00+01:00`) before `page.goto(.../book/...)`. The view then loses to the 09:00 note, and only the finish's stamp at the server's noon puts Left Hand ahead. This is **build work**, done by the build. **Probe:** disable the stamp at `backend/bookvie/intents/commit.py:71` (`if False and applied.committed …`), run the leaf, and expect it to fail with Left Hand behind Noted Today.
- `home-edits.spec.ts:139` (Story 18.2, gate: details edit) could pass on the real-clock view of Book 001 alone, which is later than every `recentShelf` add. **Neutralized by** removing `bookvie.recentlyViewed` after "Saved Book 001." and before `page.goto(server.url)`. This is **build work**. **Probe:** disable the stamp at `commit.py:71`, run the leaf, and expect it to fail with the server's `GATE_RUN`.
- `home-edits.spec.ts:174` (Story 18.2, gate: Card note delete) could pass on the real-clock view of Book 001 alone. **Neutralized by** the same key removal, after the note is gone and before `page.goto(server.url)`. This is **build work**. **Probe:** disable the stamp at `commit.py:71`, run the leaf, and expect it to fail.
- **The key's name:** `VIEWED_KEY` is local to `home-views.spec.ts:49`. Both specs need it, so the build moves it to `home.ts` and imports it in both, never a copy (Epic 11 retro item 78).
- **The rest of AC-2:** the same disabled-stamp run must also fail `home-edits.spec.ts:53` (AC-12), `:158` (Spine color) and `:204` (the automate star leaf). They are set on Home and aren't confounded. They are listed so the probe covers the whole file, as AC-2 asks.
- The retro's probe (2026-11-30) showed the masking before any edit: with the stamp disabled, `:96`, `:139` and `:174` passed, and only `:158` failed.

## Helper probes

Helpers reused: `test`, `expect` (fixtures.ts); `recentShelf`, `runAfter`, `serverAtFakeToday`, `slice`, `sliceTitles`, `stopAndRemove` (home.ts); `bookId` (library.ts); `focusWindow` (update-notice.ts); `at`, `storedViews`, `bookHeading` (local to home-views.spec.ts, reused in the same file).

Helpers added: none. The leaf's navigation counter is two lines of `page.on('framenavigated', …)` inline, not a helper.

Helper probes: none added or changed.

Shipped numbers: none quoted. The orders come from `recentShelf` and `runAfter`.

Render-before-read: the new leaf was checked.
- The first `sliceTitles` read is an `expect.poll`, after `toHaveAccessibleName('Bookcase slice, 1 row')`.
- `storedViews(other)` is an `expect.poll`, after the Book's `h1` is visible.
- The criterion read is an `expect.poll`.
- `page.url()` and the navigation count are read after the criterion has passed.
- No leaf needed a fix.

Storage keys: no new localStorage key. `bookvie.recentlyViewed` is already on `APP_STORAGE_KEYS`.

## TDD Red Phase

- **Leaf:** 1 e2e leaf, `home-views.spec.ts:707`, `test.skip`, with a `// Red phase:` reason above it. It pins behavior Story 18.3 ships, so it isn't red against today's code. Its red evidence is the mutant below, as item 112's midnight and nav-link leaves were.
- **Known good** (2026-11-30, the SPA built from `c44d50d`): a throwaway un-skipped copy, `e2e/home-views-119.probe.spec.ts`. `TZ=Europe/Madrid npx playwright test e2e/home-views-119.probe.spec.ts -g "retro item 119"`: 1 passed.
- **Refusal (AC-3, first run):**
  - The mutation: `HomePage.tsx:81` became `const [viewedJson] = useState(() => JSON.stringify(readRecentlyViewed()))`, which reads the key once per mount.
  - The original was saved to the scratchpad first, then the SPA was rebuilt.
  - The same copy failed at its criterion. The poll timed out with Book 002 still last.
  - `HomePage.tsx` was restored from the saved copy with `cp`, with no git command, and the SPA rebuilt. `git status` no longer listed it.
- **The spec itself:** `TZ=Europe/Madrid npx playwright test e2e/home-views.spec.ts e2e/home-edits.spec.ts` gave 20 passed and 1 skipped. `prettier --check`, `oxlint` and `tsc -b` are clean.
- **Tree:** the throwaway copy was removed with `rm`. `git status` lists only `frontend/e2e/home-views.spec.ts` (modified) and this checklist (new).

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for counting another tab's view on a mounted Home (epic 18 retro item 119)`.
2. `bmad-build-auto` with the spec. It makes the Earlier-leaves edits, re-runs the AC-3 probe, un-skips the leaf and runs the AC-2 probe.
3. `bmad-code-review` in a new session, then `bmad-testarch-automate`.
