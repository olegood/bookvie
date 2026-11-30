---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-11-30'
storyId: '18.3'
storyKey: '18-3-viewing-a-book-counts-as-use-in-this-browser'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-18-3-viewing-a-book-counts-as-use-in-this-browser.md (Always/Never, I/O matrix, Review Findings, Residual risks)
  - _bmad-output/test-artifacts/atdd-checklist-18-3-viewing-a-book-counts-as-use-in-this-browser.md (green-phase follow-ups, implementation checklist, spec question 7)
  - _bmad-output/implementation-artifacts/deferred-work.md ("code review of spec-18-3-…" entry)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/src/lib/recentlyViewed.ts, lib/slice.ts, api/views.ts, pages/HomePage.tsx, pages/BookDetailPage.tsx
  - frontend/src/lib/recentlyViewed.test.ts, lib/slice.test.ts
  - frontend/e2e/home-views.spec.ts, home.ts, bookcase.ts, sort-direction.ts, library.ts, update-notice.ts
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md, fixture-architecture.md, network-first.md, playwright-cli.md (core and Traditional Patterns; no Playwright Utils, no Pact)
---

# Automation Summary: Story 18.3, Viewing a Book counts as use, in this browser

## Preflight

- **Done at HEAD:** `sprint-status.yaml` at HEAD (`f1df3e2`, the code review's commit) reads `18-3-viewing-a-book-counts-as-use-in-this-browser: done`; the tree was clean.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`; `backend/pyproject.toml`).
- **Framework:** Playwright, Chromium only; `node --test` for unit cases; pytest (no target this run: Story 18.3 has no server change).
- **Mode:** BMad-Integrated, from the spec, the ATDD checklist and the review's deferred entry.
- **Config:** `tea_use_playwright_utils: true`, but `@seontechnologies/playwright-utils` isn't in `frontend/package.json`, so the Traditional Patterns apply; `tea_use_pactjs_utils: true`, no contract testing in this repo; `tea_browser_automation: auto`, `test_stack_type: auto`.

## Coverage plan

**Already covered** (re-read this run): AC-1 to AC-8 in `frontend/e2e/home-views.spec.ts` (the ATDD leaves and the review's two AC-2 leaves, `:185` and `:212`); the storage module's rules in `frontend/src/lib/recentlyViewed.test.ts` (12 cases); `homeRun`'s merge in `frontend/src/lib/slice.test.ts`.

**Targets:** the ATDD checklist's six open green-phase follow-ups and the code review's deferred leaf.

| # | Target | Level | Priority | Leaf |
|---|---|---|---|---|
| 1 | A failed home refetch prunes nothing: a Book added and viewed a moment ago keeps its view (the review's deferred entry) | E2E | P1 | `frontend/e2e/home-views.spec.ts:519` |
| 2 | A view of the Main book, then of Up next, moves nothing (AC-1) | E2E | P2 | `:560` |
| 3 | Home never calls `setItem`/`removeItem` on the key for a missing key, `{}` or one with nothing to drop (AC-5, spec question 7) | E2E | P2 | `:589` |
| 4 | Catalog's order is unchanged by a view recorded live (AC-6) | E2E | P2 | `:638` |
| 5 | A view at exactly its Book's touch, written in another offset, keeps the server's order (AC-3) | Unit | P2 | `frontend/src/lib/slice.test.ts:129` |
| — | The `recentlyViewed` unit cases (follow-up 1) | Unit | — | already there: `recentlyViewed.test.ts`, ticked |
| — | Book-to-Book navigation and a same-page replace (AC-2 follow-up) | — | — | retired: no such path (see the checklist) |

**Scope:** selective: only the follow-ups no leaf reached. AC-3's tie is a unit case, since `homeRun` alone decides it (duplicate-coverage guard). Safari and Firefox are out of scope (AGENTS.md "Supported browser").

**Execution mode:** sequential in this session (the 18.1 and 18.2 precedent): five small targets, every helper already read.

## Results

- **Tests added:** 4 e2e leaves in a new `(automate)` describe at the end of `frontend/e2e/home-views.spec.ts` (now 676 lines); 1 unit case in `frontend/src/lib/slice.test.ts`.
- **Mutations, each reverted by hand** (the file saved to the scratchpad first and copied back; `cmp` showed each restored; `git status` then showed only test files):
  - `useHomeViewFetchedAfterMount` without `&& query.status === 'success'` → `:519` failed;
  - `pruneRecentlyViewed` without its "nothing dropped" return → `:589` failed;
  - `homeRun` sorting viewed head ids with the rest → `:560` failed;
  - `homeRun`'s tie broken in favour of a viewed Book → `slice.test.ts:129` failed, and only it.
  - An unstable comparator (`b.at >= a.at ? 1 : -1`) failed nothing, `:91` included: V8's sort keeps equal neighbours with it, so it doesn't model the risk; the viewed-wins tie above does.
  - AC-6's leaf has no mutation: Catalog doesn't read the key, so the guard is an absence; the leaf fails if Catalog ever orders by it.
- **Settle points (no hard wait):** `:519` asserts after a later successful refetch, so a prune on the failed one has already dropped the id; `:589` clicks Catalog after the slice's order, which makes React flush the render's passive effects (the prune) before it handles the click; `:212`'s review leaf uses a second Book's recorded view.
- **Burn-in:** the five e2e leaves of this story's later runs (`:212` and the four above) `--repeat-each=5 --retries=0`: 25 passed.
- **Runs this session:** `home-views.spec.ts` automate leaves: 4 passed; `slice.test.ts`: 16 passed. `npm run check`: exit 0, see Full check below.
- **Production code:** none changed.
- **ATDD checklist:** every line resolved; `grep -cF '[ ]'` is 0. Five follow-ups ticked with their leaves, one retired (no Book-to-Book path); the five implementation lines ticked with leaves this run ran green.
- **Deferred work:** the code review's entry ("code review of spec-18-3-…") has a `resolved:` line naming `:519`.

## Helpers

- **Helpers reused:** `storedViews`, `openFromCatalog`, `bookHeading`, `navLink`, `at`, `VIEWED_KEY`, `SERVER_RUN_4` (home-views.spec.ts); `recentShelf`, `runAfter`, `slice`, `sliceSpines`, `sliceTitles` (home.ts); `bookcase` (bookcase.ts); `stored`, `spineOrder` (sort-direction.ts); `bookId`, `callTool` (library.ts); `focusWindow` (update-notice.ts); `seededServer` (fixtures.ts).
- **Helpers added:** none. `:589`'s write recorder is an init script inline in the leaf, like AC-5's throwing storage (`:352`); no shared helper records `setItem` calls (`grep -rn "setItem" frontend/e2e/*.ts`).

## Playwright Utils deviations

None. The mandate doesn't apply: the package isn't installed, so the run used the Traditional Patterns (`page.route`, `page.waitForResponse` registered before the navigation).

## Assumptions and risks

- `:589` relies on React flushing pending passive effects before it handles a discrete event (the Catalog click). A future React that defers them further would let the read come early; the leaf would then pass vacuously, not fail.
- `:519` lets Book detail's own home read fail too (it reads the home view for Set as Up next); nothing on Book detail asserts on it.

## Full check

`npm run check` exit 0, run after every leaf and the checklist and deferred-work edits: unit 487 passed (486 before), pytest 2601 passed, e2e 1023 passed (1019 before), smoke ok. `check:api` (Prettier, oxlint, `tsc -b`) and `check:py` (ruff) clean.

## Next

Story 18.3 closes Epic 18 (18.1, 18.2 and 18.3 are `done`), so the next epic doesn't start yet: run `bmad-retrospective` for Epic 18, then its before-next-epic items (the trace and gate, and the spine reconciliation of the open "spine drift" entries in `deferred-work.md`). Optional: `bmad-testarch-test-review` on `home-views.spec.ts`.
