---
title: "Unmask Story 18.2's Book-detail leaves and test another tab's view"
type: 'chore'
created: '2026-11-30'
status: 'ready-for-dev'
baseline_commit: 'a36c01e'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-18-retro-2026-11-30.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-18-2-edits-count-as-use.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-18-3-viewing-a-book-counts-as-use-in-this-browser.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** This is Epic 18 retro item 119 (E18-V1, E18-V2; sprint item `epic-18-retro-item-119-unmask-18-2-book-detail-leaves-and-test-another-tabs-view`). It is due before Epic 19's first story, and item 122 (trace and gate Epic 18) waits for it.

Story 18.3 made opening a Book's page count as use. Three of Story 18.2's leaves open `/book/<id>`, edit the Book there, and assert that the Book moves forward on Home. Since 18.3, the visit records a view of the same Book, and that view alone gives the asserted order (E18-V1):
- `frontend/e2e/home-edits.spec.ts:96`, AC-13: a Main book finished from Book detail stands right after Up next, ahead of Noted Today. `serverAtFakeToday` pins the browser clock at `FAKE_NOW` (10:00), so the view at 10:00 beats Noted Today's 09:00 Card note without any stamp.
- `:139`, gate: a details edit saved in the Edit book panel moves the Book to the front.
- `:174`, gate: a Card note deleted from Book detail moves its Book to the front.

The retro's probe disabled the stamp (`backend/bookvie/intents/commit.py:71` changed to `if False and …`): these three passed, and only `:158` (Spine color, set on Home) failed. So the gate's P0 "an edit … and a Card note delete each move the Book to the front, through the UI" is not verified in the browser any more.

Also, no test records a view in another tab while Home stays mounted (E18-V2). `HomeSlice` reads `bookvie.recentlyViewed` on every render, as its docstring promises, but a change that reads it once per mount would pass every leaf.

**Approach:**
- In each of the three leaves, keep the Book-detail visit from placing the Book, so only the 18.2 stamp can give the asserted order. Change the setup only, never the assertions.
- Add one `home-views.spec.ts` leaf: Home open in page A, a later view of a Book in page B of the same browser context, then focus page A. The Book then stands right after the head.
- Prove both with mutation probes.

## Boundaries & Constraints

**Always:**
- **AC-13 (`:96`):** set the browser clock before 09:00 that day (for example 08:00) before the Book-detail visit, so the view loses to Noted Today's 09:00 note. The finish's stamp at the server's noon is then the only thing that puts the Main book ahead of Noted Today. The leaf's title, assertions and expected order stay as they are.
- **Gate leaves (`:139`, `:174`):** remove `bookvie.recentlyViewed` (or pin the browser clock before every seeded touch) after the edit on Book detail and before `page.goto(server.url)`, so Home sees no view of Book 001. Use one way for both. Their titles, assertions and expected orders stay as they are.
- **Read the key through the existing helpers** in `home-views.spec.ts` (`VIEWED_KEY`, `storedViews`) or `frontend/e2e/home.ts`. If both files need one, move it into `home.ts` and import it from both; never copy it (Epic 11 retro item 78).
- **The new leaf (E18-V2):** one browser context, page A on Home and page B opened with `context.newPage()`. With the clock pinned, page A shows the server's order; page B opens a Book from the run that isn't first, at a later pinned time than every seeded touch; then page A gets a window focus (`focusWindow` from `update-notice.ts`). The Book stands right after the head in page A, and page A was never reloaded or navigated.
- **Mutation probes, each an edit reverted by hand, with no git command** (AGENTS.md "Story pipeline", Epic 8 retro item 64):
  1. With the stamp disabled in `commit.py` (the retro's `if False and …` at the stamp's `if`), every leaf in `home-edits.spec.ts` fails: AC-12 (both leaves), AC-13 and the three gate leaves.
  2. With `HomeSlice` reading `bookvie.recentlyViewed` once per mount (for example a `useState` initializer or a `useMemo` with no dependencies), the new leaf fails.
  Record each probe, its edit and its result in the spec.
- Every other leaf in `home-edits.spec.ts` and `home-views.spec.ts` passes unchanged.
- Format only the files you change, with the project's pinned tools.

**Never:**
- No change under `frontend/src` or `backend/`. This spec changes tests only.
- Don't change an assertion, a title, or an expected order in an existing leaf. Only the three leaves' setup changes.
- Don't add a `page.waitForTimeout` or any other hard wait.
- No edits to the spine or `README.md`. Spine drift goes to `deferred-work.md` (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| AC-13, stamp on | Left Hand is Main, Dune is Up next, Noted Today's note at 09:00; browser clock 08:00; finish from Book detail | Slice: Dune, Left Hand, Noted Today, Noted Monday | — |
| AC-13, stamp off | As above, with the stamp disabled | The leaf fails: Left Hand stands behind Noted Today | — |
| Details edit, stamp on | `GATE_SHELF`; edit Book 001's subtitle on Book detail; no stored view | Book 001 first | — |
| Details edit, stamp off | As above, with the stamp disabled | The leaf fails: the server order | — |
| Card note delete, stamp on / off | As the details edit, deleting Book 001's note | Book 001 first / the leaf fails | — |
| Another tab's view | Page A on Home; page B views a run Book at a later pinned time; focus page A | That Book right after the head in page A | — |
| Views read once per mount | As above, with `HomeSlice` reading the key once per mount | The new leaf fails | — |

</frozen-after-approval>

## Code Map

- `frontend/e2e/home-edits.spec.ts`:
  - `:96-137` AC-13, with `serverAtFakeToday` (`home.ts:103`, which sets `page.clock` to `FAKE_NOW`);
  - `:139-156` the details-edit gate leaf;
  - `:158-172` the Spine color gate leaf, set on Home (already unmasked; it must keep failing with the stamp disabled);
  - `:174-197` the Card-note-delete gate leaf;
  - `:53` AC-12 and `:204` the automate star leaf, both on Home.
- `frontend/e2e/home-views.spec.ts`: `VIEWED_KEY` (`:49`) and `storedViews` (`:59`); `focusWindow` (`:46`, from `update-notice.ts`); AC-6 (`:406`) and AC-7 (`:451`) open second pages and contexts; `at(...)` for pinned times.
- `frontend/e2e/home.ts`: `recentShelf`, `runAfter`, `sliceTitles`, `serverAtFakeToday`, `FAKE_NOW`, `SERVER_NOW`.
- `frontend/src/pages/HomePage.tsx:80` `HomeSlice`, which reads `lib/recentlyViewed` on each render: the read the second probe changes, then reverts.
- `backend/bookvie/intents/commit.py:71`: the stamp's `if`, which the first probe disables, then reverts.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **The work splits like this.** The new leaf pins behavior that already ships, so it won't be red: the ATDD writes it and records that it passes today, as item 112's midnight and nav-link leaves did. The ATDD's "Earlier leaves" fact (Epic 18 retro item 120) applies here directly: its `## Earlier leaves` section names the three confounded leaves and how each is neutralized. The build makes those edits, unless the ATDD already made them, and runs both mutation probes.

## Tasks & Acceptance

**Execution:**
- [ ] `frontend/e2e/home-views.spec.ts` -- add the another-tab leaf -- E18-V2.
- [ ] `frontend/e2e/home-edits.spec.ts` -- neutralize the Book-detail view in `:96`, `:139` and `:174`, setup only -- E18-V1.
- [ ] Run both mutation probes and record them in this spec.

**Acceptance Criteria:**
- **AC-1:** Given each matrix row with the stamp on, when its leaf runs in Chromium, then the stated order holds.
- **AC-2:** Given the stamp disabled in `commit.py`, when `npx playwright test e2e/home-edits.spec.ts` runs, then every leaf in it fails. Reverted by hand afterwards, `git status` shows only this spec's changes.
- **AC-3:** Given `HomeSlice` reading the views once per mount, when the new leaf runs, then it fails. Reverted by hand afterwards.
- **AC-4:** Given the whole suite, when `npm run check` runs, then it passes, and every other leaf in `home-edits.spec.ts` and `home-views.spec.ts` passes unchanged.

## Spec Change Log

## Review Triage Log
