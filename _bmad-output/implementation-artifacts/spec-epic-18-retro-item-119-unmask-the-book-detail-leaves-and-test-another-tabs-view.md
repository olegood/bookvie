---
title: "Unmask Story 18.2's Book-detail leaves and test another tab's view"
type: 'chore'
created: '2026-11-30'
status: 'done'
baseline_commit: '1a96d5e79f2adad6ba701ce7496dd162eb61397e'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-6, AD-15), reconciled before the next epic: the spine doesn't say that Home reads `bookvie.recentlyViewed` on every render, so a view recorded in another tab counts on a mounted Home's next render.
    evidence: |-
      Spine Check, bmad-build-auto review of epic 18 retro item 119. `frontend/src/pages/HomePage.tsx:81` (`HomeSlice` reads the key each render) is pinned by `frontend/e2e/home-views.spec.ts:704`; AD-6 names only "the later of its lastTouched and its recently viewed time", and AD-15 only who writes and prunes the key. The code behaved this way before this change; specs don't edit the spine.
    location: >-
      ARCHITECTURE-SPINE.md AD-6 (the slice's run) and AD-15 (Recently viewed)
    severity: low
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

## Implementation Notes

Build, 2026-11-30 (`bmad-build-auto`, from `1a96d5e`).

**Edits (tests only):**
- `frontend/e2e/home.ts`: `VIEWED_KEY` moved here from `home-views.spec.ts` (both specs need it; Epic 11 retro item 78), and a new `forgetViews(page)`: it polls until `bookvie.recentlyViewed` holds a recorded view, then removes the key. No existing helper removes a storage key on its own (`home-views.spec.ts`'s `reloadWith` is a local closure that also reloads; `sort-direction.ts` has `stored` and `storeOnce` only).
- `frontend/e2e/home-views.spec.ts`: imports `VIEWED_KEY` from `home.ts`; the item-119 leaf is un-skipped (now `:704`), its red-phase comment replaced.
- `frontend/e2e/home-edits.spec.ts`: setup only, no title, assertion or expected order changed.
  - AC-13 (now `:97`): `page.clock.setFixedTime(2026-10-28T08:00:00+01:00)` before `page.goto(.../book/<Left Hand>)`, so the view loses to Noted Today's 09:00 note.
  - Gate details edit (now `:143`) and Card-note delete (now `:180`): `await forgetViews(page)` after the edit on Book detail and before `page.goto(server.url)`. One way for both.

**Known good:** SPA rebuilt (`npm run build`), `TZ=Europe/Madrid npx playwright test e2e/home-edits.spec.ts e2e/home-views.spec.ts`: 21 passed.

**Probe 1 (AC-2), stamp disabled:** `backend/bookvie/intents/commit.py` saved to the scratchpad, line 71 changed to `if False and applied.committed and touch is not None:`. `TZ=Europe/Madrid npx playwright test e2e/home-edits.spec.ts`: 6 failed, 0 passed, each at its criterion poll: AC-12 `:54`, AC-13 `:97` (Dune, Noted Today, The Left Hand of Darkness, Noted Monday: Left Hand behind Noted Today), details edit `:143` (the server's `GATE_RUN`, Book 001 last), Spine color `:164`, Card-note delete `:180` (`GATE_RUN`), automate star `:212`. Restored with `cp` from the saved copy; `git status --short` then listed only the spec and the three e2e files.

**Probe 2 (AC-3), views read once per mount:** `frontend/src/pages/HomePage.tsx` saved to the scratchpad, line 81 changed to `const [viewedJson] = useState(() => JSON.stringify(readRecentlyViewed()))`; SPA rebuilt. `TZ=Europe/Madrid npx playwright test e2e/home-views.spec.ts -g "retro item 119"`: 1 failed at its criterion (Book 001, Book 005, Book 004, Book 003, Book 002: Book 002 still last). Restored with `cp`, SPA rebuilt; `git status --short` no longer listed it. Both specs re-run after the revert: 21 passed.

**Full check (AC-4):** `npm run check` from the repo root after both reverts, run alone (no other Playwright process): exit 0. check:api, check:py (pytest 2601 passed), check:e2e (1024 passed, none skipped), check:smoke ok. Formatting: `npx prettier --write` on the three e2e files left them unchanged.

## Tasks & Acceptance

**Execution:**
- [x] `frontend/e2e/home-views.spec.ts` -- add the another-tab leaf -- E18-V2.
- [x] `frontend/e2e/home-edits.spec.ts` -- neutralize the Book-detail view in `:96`, `:139` and `:174`, setup only -- E18-V1.
- [x] Run both mutation probes and record them in this spec.

**Acceptance Criteria:**
- **AC-1:** Given each matrix row with the stamp on, when its leaf runs in Chromium, then the stated order holds.
- **AC-2:** Given the stamp disabled in `commit.py`, when `npx playwright test e2e/home-edits.spec.ts` runs, then every leaf in it fails. Reverted by hand afterwards, `git status` shows only this spec's changes.
- **AC-3:** Given `HomeSlice` reading the views once per mount, when the new leaf runs, then it fails. Reverted by hand afterwards.
- **AC-4:** Given the whole suite, when `npm run check` runs, then it passes, and every other leaf in `home-edits.spec.ts` and `home-views.spec.ts` passes unchanged.

### Review Findings

`bmad-code-review`, 2026-11-30, a new session. Diff `c44d50d..HEAD` (the ATDD's `1a96d5e` and the build's `08c6ca9`), so the new leaf's body was reviewed too. Layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check; none failed.

**Probes re-run by this review, against the final code** (the build's records predate its own review patches):
- Probe 1 (AC-2): `backend/bookvie/intents/commit.py:71` saved to the scratchpad, changed to `if False and applied.committed and touch is not None:`, SPA rebuilt, `TZ=Europe/Madrid npx playwright test e2e/home-edits.spec.ts`: 6 failed, 0 passed (`:55`, `:98`, `:144`, `:165`, `:181`, `:213`). AC-13 failed at its criterion `:137` (Dune, Noted Today, The Left Hand of Darkness, Noted Monday); the details edit at `:162` and the Card-note delete at `:204` with Book 001 last. Restored with `cp`; `git status --short` empty.
- Probe 2 (AC-3): `frontend/src/pages/HomePage.tsx:81` saved, changed to `const [viewedJson] = useState(() => JSON.stringify(readRecentlyViewed()))`, SPA rebuilt, `-g "retro item 119"`: 1 failed at its criterion `home-views.spec.ts:741` (Book 001, Book 005, Book 004, Book 003, Book 002). Restored with `cp`, SPA rebuilt; `git status --short` empty.

- [x] [Review][Patch] The new leaf reads as if page B had its own clock: Playwright's `page.clock` is the browser context's clock, so `other.clock.setFixedTime(at('13:05:00'))` moves page A to 13:05 too. The criterion still holds; say so in a comment [frontend/e2e/home-views.spec.ts:728]
- [x] [Review][Patch] The new spine-drift entry cites the leaf at `home-views.spec.ts:704`, a comment line; the `test(` is at `:705`. The reconciliation pass reads this entry [_bmad-output/implementation-artifacts/deferred-work.md:2008]
- [x] [Review][Defer] Spine drift (AD-6, AD-15): the spine doesn't say Home reads `bookvie.recentlyViewed` on every render [frontend/src/pages/HomePage.tsx:81] — deferred: already recorded under the build-auto review's heading in `deferred-work.md` (spine drift, reconciled before the next epic); not duplicated. Item 121 had already closed Epic 18's drift, so this entry stops `bmad-build`/`bmad-build-auto` at Epic 19's first story until it gets a `resolved:` line.

- Full check after the patches, 2026-11-30: `npm run check` from the repo root, run alone, exit 0 — pytest 2601 passed, unit 487 passed, e2e 1024 passed, smoke ok.

**Rejected:**
- `low` Probe evidence predated the build review's patches (Blind Hunter, Acceptance Auditor) — the fix is a spec edit; settled instead by this review's re-run of both probes, above.
- `low` The Review Triage Log's counts are wrong: its findings tally low 9 / false 6, not "low 8, false 7", and the rejected breakdown is 6 false and 5 low (Blind Hunter, Edge Case Hunter) — the fix edits the spec; recorded here.
- `low` Line numbers in the Implementation Notes, Auto Run Result and `deferred:` front matter are one short since the review patches: the leaves are at `home-edits.spec.ts:55/98/144/165/181/213` and `home-views.spec.ts:705` (Blind Hunter, Verification Gap, Acceptance Auditor, Edge Case Hunter) — spec edit; recorded here, and `deferred-work.md` is patched above.
- `low` The Residual risks line says a change to Book detail's once-per-page-key recording "would show in probe 1", which nothing runs in CI (Blind Hunter) — spec edit; the build's review already rejected the guard leaf as beyond setup-only.
- `low` `forgetViews` polls for any non-null key, not for the Book's own view (Blind Hunter) — both callers first load Home, which never writes a missing key (`pruneRecentlyViewed` returns early on null), so the poll can only pass on Book detail's view; the fix adds a parameter for a hypothetical caller.
- `low` `catalog-filter.spec.ts:54` still spells `'bookvie.recentlyViewed'` (Blind Hunter) — pre-existing (Story 18.3), and `APP_STORAGE_KEYS` lists every app key as a literal by design.
- `low` `at()` in `home-views.spec.ts:51` hard-codes `2026-10-28` (Blind Hunter) — pre-existing; not touched by this change.
- `low` A re-render before `focusWindow` could pass the leaf without the focus path (Edge Case Hunter) — the leaf's point is the per-render read, which probe 2 proves; asserting nothing moves before focus could flake on a visibility re-render. The build's review rejected the same (its Edge 1).
- `false` The new spine-drift entry blocks Epic 19 and nothing says so (Blind Hunter) — that stop is AGENTS.md "Architecture spine" working as designed; the entry carries the "Spine drift" marker the gate reads, and the defer line above names the effect.
- `false` Which render picks up the other tab's view is unrecorded, so the leaf could fail for an unrelated reason (Blind Hunter, Verification Gap) — if focus stopped re-rendering `HomeSlice`, another tab's view would no longer count on focus, which is exactly what the intent asks the leaf to pin; that failure would be a real regression.
- `false` The ATDD checklist still says one skipped leaf and no helpers (Blind Hunter) — it records the red phase as committed in `1a96d5e`; its Next steps (`:108`) say the build un-skips the leaf, and its "key's name" bullet says the build moves `VIEWED_KEY`.
- `false` AC-13's 08:00 clock stays in force on Home and skews its output (Edge Case Hunter) — no assertion reads Home's time; 08:00 is the same fake day, so the date header and Noted Today are unchanged, and the leaf passes with the stamp on (the build's review rejected the same as Intent 2).

## Spec Change Log

## Review Triage Log

### 2026-11-30 — Review pass
- verdicts: 15 findings — high 0, medium 0, low 8, false 7, maybe-false 0
- findings:
  - `[low]` `[defer]` Spine 1: the spine (AD-6, AD-15) doesn't say Home reads `bookvie.recentlyViewed` on every render, which the new leaf pins — spine drift; the code already behaved so and specs don't edit the spine. Appended to `deferred-work.md`.
  - `[low]` `[patch]` Blind 1: `forgetViews` read the key with its own `page.evaluate(... getItem ...)`, a copy of `stored` in `sort-direction.ts` (Epic 11 retro item 78) — now polls `stored(page, VIEWED_KEY)`.
  - `[false]` `[reject]` Blind 2: `forgetViews`' non-null poll could pass on a leftover key — no path writes the key before Book detail does: the fixture seeds only `cardNotesView`, and Home never writes a missing key (`pruneRecentlyViewed` returns early on null).
  - `[low]` `[reject]` Blind 3: the gate leaves don't assert on Home that the view is still gone — today Book detail records once per page key (`BookDetailPage.tsx:470-476`) and the stamp-disabled probe proves the leaves depend on the stamp; a guard against a hypothetical future re-record adds an assertion the spec keeps out ("setup only").
  - `[low]` `[patch]` Blind 4: AC-13 hard-coded `2026-10-28` — now built from `FAKE_TODAY` (`home.ts`).
  - `[low]` `[reject]` Blind 5: AC-13 doesn't assert the stored view's time — the stamp-disabled probe shows the 08:00 view loses (the leaf fails with Left Hand behind Noted Today); an extra assertion goes beyond setup-only.
  - `[low]` `[reject]` Blind 6: the Code Map's line numbers and `VIEWED_KEY :49` are stale — the fix is a spec edit, rejected by rule; Implementation Notes give the current lines.
  - `[low]` `[patch]` Blind 7: the new leaf's comment said "probed by the build" — now names this spec's AC-3 as where the probe is recorded.
  - `[low]` `[reject]` Blind 8: the Implementation Notes don't say the ATDD left the setup edits to the build — a spec edit, rejected by rule; the ATDD checklist's Earlier leaves section records it.
  - `[false]` `[reject]` Blind 9: the `baseline_commit` change is unexplained — step-03 sets it to HEAD at the build's start by rule; the ATDD's commit `1a96d5e` precedes it and is the red phase, outside the build's diff by design.
  - `[false]` `[reject]` Intent 1: the gate leaves isolate the cause by deleting a localStorage key, not through the UI — the intent names exactly this ("remove `bookvie.recentlyViewed` … after the edit"); the edit itself still goes through the UI.
  - `[false]` `[reject]` Intent 2: AC-13's 08:00 clock holds for the rest of the leaf — no outcome depends on it: the stamp and the derived touches use the server's clock, and the leaf passes with its assertions unchanged (re-run by the orchestrator: 21 passed).
  - `[false]` `[reject]` Intent 3: the probes live in prose, not in committed tests — the intent asks for exactly that ("record each probe … in the spec"); the orchestrator re-ran probe 1 (6 of 6 failed).
  - `[false]` `[reject]` Intent 4: the leaf is un-skipped here, not added — it was added by this spec's ATDD (`1a96d5e`), as the Design Notes plan.
  - `[low]` `[reject]` Edge 1: a re-render of the mounted Home before `focusWindow` would move the Book without focus — the leaf's point is that the read happens on a later render, not once per mount, which probe 2 proves; asserting nothing moves before focus pins behavior no one promised and could flake on a visibility re-render.

## Auto Run Result

Status: in-review

**Summary.** Tests only. Story 18.2's three Book-detail leaves no longer pass on the Book-detail view alone: AC-13 pins the browser at 08:00 on the fake day before the visit, and the two gate leaves call `forgetViews` after the edit. The ATDD's another-tab leaf is un-skipped. With the stamp disabled every leaf in `home-edits.spec.ts` fails; with `HomeSlice` reading views once per mount the new leaf fails.

**Files changed.**
- `frontend/e2e/home.ts` — `VIEWED_KEY` moved here from `home-views.spec.ts`; new `forgetViews(page)`: polls `stored(page, VIEWED_KEY)` until Book detail's view is recorded, then removes the key. No existing helper only removes a storage key (`reloadWith` is local and reloads; `sort-direction.ts` has `stored` and `storeOnce`).
- `frontend/e2e/home-edits.spec.ts` — setup only: AC-13's `page.clock.setFixedTime` at `${FAKE_TODAY}T08:00:00+01:00`; `forgetViews` in the details-edit and Card-note-delete gate leaves.
- `frontend/e2e/home-views.spec.ts` — imports `VIEWED_KEY`; the item-119 leaf un-skipped, its comment naming this spec's AC-3.
- This spec — Implementation Notes, ticked tasks, triage log, this result.

**Review findings.** 15 (low 8, false 7). Patched 3 (all low): `stored` reused in `forgetViews`, `FAKE_TODAY` in AC-13, the leaf's comment. Deferred 1: spine drift (AD-6, AD-15), appended to `deferred-work.md`. Rejected 11, each with its reason in the Review Triage Log: 7 false, and 4 low (three spec edits rejected by rule, two extra assertions beyond setup-only, one focus-only guard).

**Follow-up review recommended: false.** Only low entries were patched (low 3).

**Verification.**
- Orchestrator, after the build: SPA rebuilt, `TZ=Europe/Madrid npx playwright test e2e/home-edits.spec.ts e2e/home-views.spec.ts` — 21 passed.
- Orchestrator, probe 1 re-run: `commit.py:71` saved, changed to `if False and …`, `npx playwright test e2e/home-edits.spec.ts` — 6 failed (`:54`, `:97`, `:143`, `:164`, `:180`, `:212`); restored with `cp`, `git status` showed only this run's files.
- Build subagent: probe 2 (once-per-mount `HomeSlice`) failed the new leaf; reverted with `cp`, SPA rebuilt. The ATDD's own probe 2 run gave the same.
- After the patches, `npm run check` run alone (no other Playwright process): exit 0 — check:api passed, check:py 2601 passed, check:e2e 1024 passed, check:smoke ok.

**Residual risks.** None named. The leaves' independence from the view rests on Book detail recording once per page key (`BookDetailPage.tsx:470-476`); a change there would show in probe 1, not in these leaves.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
