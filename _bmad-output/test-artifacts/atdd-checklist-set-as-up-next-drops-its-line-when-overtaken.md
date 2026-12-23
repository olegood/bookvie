---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-23'
storyId: 'set-as-up-next-drops-its-line-when-overtaken'
storyKey: 'set-as-up-next-drops-its-line-when-overtaken'
storyFile: '_bmad-output/implementation-artifacts/spec-set-as-up-next-drops-its-line-when-overtaken.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-set-as-up-next-drops-its-line-when-overtaken.md'
generatedTestFiles:
  - 'frontend/e2e/up-next-fill-automate.spec.ts (one leaf in a new describe, skipped until the build)'
acceptanceCriteria:
  - { id: 'AC-1', idSource: 'supplied', text: "Given a press overtaken before its refetch, when the refetched view still shows the Book where it was, then nothing is said and focus stays. When a later change makes the Book Up next, nothing is said and focus doesn't move." }
  - { id: 'AC-2', idSource: 'supplied', text: 'Given a plain press, and one whose view renders a tick late, when the view shows the Book Up next, then focus goes to the primary and status says the line, as today. Every existing Set as Up next leaf passes unchanged.' }
  - { id: 'AC-3', idSource: 'supplied', text: 'Given the whole suite, when npm run check runs, then it passes.' }
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-set-as-up-next-drops-its-line-when-overtaken.md'
  - '_bmad-output/implementation-artifacts/deferred-work.md (Deferred from: automate of spec-19-3)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'frontend/src/lib/useDetailSetUpNext.ts, frontend/src/lib/useOneClickFlow.ts, frontend/src/api/views.ts (in part)'
  - 'frontend/e2e/up-next-fill-automate.spec.ts, frontend/e2e/set-up-next.spec.ts (in part), library.ts, intents.ts, sequences.ts (in part)'
---

# ATDD Checklist: Set as Up next drops its line when another tab overtakes it

## Preflight

- **Branch:** `master` at `1d0b012`, clean. The spec is approved and `ready-for-dev`.
- **Stack:** fullstack; this change is frontend only, in one hook. No API leaf: the server doesn't change.
- **Config:** `tea_use_playwright_utils: false`. No Pact. The leaf was written inline, without worker subagents or a recording: one leaf on UI that already ships.

## Test Strategy

| AC | Level | Priority | Test | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | E2E | P1 | `up-next-fill-automate.spec.ts:282`, new (skipped until the build) | After the later change, **Edit** still has focus. Then: `status` has said nothing. |
| AC-1, the overtaken press itself | E2E | P1 | the same leaf, first half | Nothing said, focus stays on the button. Green today; it must stay green. |
| AC-2, plain press | E2E | P0, P1 | `set-up-next.spec.ts:84`, `:552` (a no-op press), `up-next-fill.spec.ts:117`, existing | Green guard, unedited. |
| AC-2, parked Book | E2E | P2 | `up-next-fill-automate.spec.ts:247`, existing | Green guard, unedited. |
| AC-3 | Command | — | none | `npm run check`. |

**A view that renders a tick late** (matrix row 4) has no leaf of its own: a test can't choose that tick from outside the page. The build shows with a mutation that the plain-press leaves cover it (below).

**The later half focuses Edit first.** Set as Up next leaves the page when the Book becomes Up next, so focus on that button would fall with it, whatever the hook does.

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert. It changes when a press settles, which the AC-2 leaves above guard.

## Helper probes

- Helpers reused: `holdRoute`, `watchStatus`, `statusSeen`, `refocusWindow`, `detailButton` (`library.ts`), `sendIntent`, `SET_UP_NEXT`, `START_READING` (`intents.ts`), `twoFrames` (`finish-moment.ts`), `storedLibrary` (`home.ts`), `PROGRAMMING`, `STRATEGY`, `ASYNC` (`sequences.ts`), and the spec's own `setUpNext`, `PARKED`, `REPLACES`.
- Helpers added: none.
- Shipped numbers: none quoted.
- Helper probes: none added or changed.
- Render before read: confirmed. `statusSeen` and `storedLibrary` are read only after a web-first wait on the button's state (`aria-disabled` gone, or the button gone) and `twoFrames`.
- Storage keys: no new localStorage key.

## TDD Red Phase

- **Red run** (2026-12-23): a throwaway un-skipped copy (`e2e/overtaken-red.probe.spec.ts`, removed with `rm`), `--repeat-each=2 --retries=0`. The leaf failed both times at the later change: **Edit** expected focused, received inactive.
- **Control 1**, today's behavior asserted instead: passed. Focus moves to **Start reading** and `status` says "Strategy in Plain Words is Up next.", which is the defect.
- **Control 2**, the same later change with no press before it: passed. Focus stays on **Edit** and nothing is said, so the leaf can go green.
- **The existing leaves:** the five specs with Set as Up next leaves on Book detail (`up-next-fill-automate`, `set-up-next`, `up-next-fill`, `up-next-fill-follow-ups`, `filled-up-next`): 48 passed, 1 skipped (the new leaf). Prettier, oxlint and `tsc -b` are clean. `npm run check` was not run in this step.

## Implementation checklist (for `bmad-build-auto`)

- [x] Un-skip the leaf; see it red. (done: `up-next-fill-automate.spec.ts:307` runs and passes; the red run is recorded above)
- [x] `frontend/src/lib/useDetailSetUpNext.ts`: settle on the first view the refetch brings, not on a change of `role` or `chosen`. The spec's "One way" is the `book` query's `dataUpdatedAt`; `frontend/src/api/views.ts` already reads it for the sequences view (`updatedAt`), but the hook gets only `book` (`BookDetailPage.tsx:175`). (done: `useDetailSetUpNext.ts:85`, on `updatedAt`; `up-next-fill-automate.spec.ts:307`, `:417`)
- [x] Update the comments on `setUpNextLine` and the settle effect, which describe waiting for another role or choice. (done: `useDetailSetUpNext.ts:50`, `:74-82`)
- [x] Mutation probe: drop the line as soon as `sendIntent` resolves, without waiting for the refetched view, and see a plain-press leaf fail. If none does, say so in the spec: matrix row 4 then has no guard. Revert that same edit by hand. (done: repeated in the automate run: `up-next-fill-automate.spec.ts:344`, the view a tick late, failed 3 of 3; the other plain-press leaves of that file passed; in the spec's Design Notes, "Row 4's guard")
- [x] Say in the spec what happens to the line when the refetch itself fails: no new view arrives, and a later one must not say it as if it were new. (done: the spec's Design Notes, "A failed refetch"; kept by Oleg in the review; `up-next-fill-automate.spec.ts:388`)
- [x] Leave every existing Set as Up next leaf unchanged. (done: the build and the review only added leaves; `up-next-fill-automate.spec.ts:344` now calls the shared `renderViewsLate`)
- [x] `npm run check`, awake. (done: the automate run's full check, `automation-summary.md` Step 4)

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for dropping an overtaken Set as Up next line (Set as Up next drops its line when another tab overtakes it)`.
2. `bmad-build-auto` with the spec.
3. `bmad-code-review` in a new session (it adds the `resolved:` line to `deferred-work.md`), then `bmad-testarch-automate`.
