---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-01'
storyId: 'finish-moment-ignores-an-earlier-scrollend'
storyKey: 'spec-finish-moment-ignores-an-earlier-scrollend'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-finish-moment-ignores-an-earlier-scrollend.md (Intent, Always/Never, I/O matrix, Review Triage Log, Review Findings, Auto Run Result)
  - _bmad-output/implementation-artifacts/deferred-work.md (the Story 18.1 deferral and this spec's review deferral)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/src/lib/useFinishMoment.ts, frontend/src/pages/Bookcase.module.css (the highlight ring: on at once, fading off)
  - frontend/e2e/finish-moment.spec.ts, home.ts, bookcase.ts, library.ts
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md, fixture-architecture.md, network-first.md, playwright-cli.md (core and Traditional Patterns; no Playwright Utils, no Pact)
---

# Automation Summary: Home's finish moment ignores a scrollend that isn't its own scroll's

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`261db30`, the code review's commit) reads `status: 'done'`; the tree was clean. The spec is standalone (deferred from Story 18.1), with no `development_status` key.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`; `backend/pyproject.toml`).
- **Framework:** Playwright, Chromium only; pytest (no target: the change is client-only).
- **Mode:** BMad-Integrated, from the spec, its review findings and the deferral.
- **Config:** `tea_use_playwright_utils: true`, but `@seontechnologies/playwright-utils` isn't in `frontend/package.json`, so the Traditional Patterns apply; `tea_use_pactjs_utils: true`, no contract testing in this repo; `tea_browser_automation: auto`, `test_stack_type: auto`.
- **ATDD checklist:** none for this spec (its red-phase leaf was written into the spec's own task list), so there are no checklist lines to tick.

## Coverage plan

Every I/O matrix row already had a leaf: own scroll ends (the scroll-order and AC-1 leaves), stray mid-scroll (P1), spine never fits (P2), already in view or reduced motion (AC-5, AC-4). Two gaps remained:

1. **P2 never showed its premise.** It asserted the fill waited for the 800ms fallback, but not that the spine's own `scrollend` arrived at all, so it would stay green if no `scrollend` fired, without exercising the gate (the review's Edge Case Hunter, rejected there as a review patch; a test-only strengthening fits here).
2. **The ring-only moment never met the gate.** A re-read plays only the ring, and the ring starts in the same `begin` the gate guards. AC-3 (`:521`) runs at the default window, where the spine needs no scroll, so no leaf ever had a re-read scroll, stray `scrollend` or not.

| Target | Level | Priority | Leaf |
|---|---|---|---|
| A spine that never fits: its own `scrollend` reached `window` before the fallback fill, and was passed over | E2E | P2 | `finish-moment.spec.ts:852`, extended (premise at `:880`) |
| A re-read below the fold: the ring comes on once, at the resting `scrollY`, despite a stray `scrollend`; no fill | E2E | P3 | `finish-moment.spec.ts:887`, new |

E2E, because the behavior is the browser's `scrollend` against React's commit and computed styles; `fullyInViewport` isn't exported and has no unit seam. P3 for the re-read: a ring shown mid-scroll is cosmetic, and the gate's logic is already pinned by P1.

**Execution mode:** sequential in this session (the 18.1 to 18.3 precedent): one spec file, every helper already read.

## Files

- `frontend/e2e/finish-moment.spec.ts`:
  - `REREAD_AT_300_AMONG_120` (`:132`): `REREAD_AT_300`'s Book with `MAIN_AT_300_AMONG_120`'s 120 others, built from both, not copied.
  - `recordMotion` (`:152`) also records each `window` `scrollend` time into `window.scrollendAt`; `scrollAndFillTimes` (`:237`) returns it. Existing callers ignore the new field.
  - `recordRingScrollY` (`:268`) and `ringScrollY` (`:284`), new.
  - P2 gains the premise assertion; the new P3 leaf sits in the same describe.

**Helpers reused:** `recordMotion` (extended, probed), `scrollAndFillTimes` (extended, probed), `scrolls`, `motions`, `isFill`, `ringed`, `finishedSpine`, `homeBookcase`, `finishFromPageField`, `BELOW_THE_FOLD` (the spec's own); `slice`, `serverAtFakeToday`, `stopAndRemove`, `LEFT_HAND_ID` (`home.ts`); `ACCENT` (`library.ts` via `bookcase.ts`).

**Helpers added:** `recordRingScrollY` / `ringScrollY` (spec-local): `recordFillScrollY` listens for the fill's `transitionrun`, but the ring comes on with no transition (`.spine.highlight` has none; only the fade off has one), so it can't see the ring start. `ringed` reads the ring only when polled, not the `scrollY` at the moment it came on. The new recorder watches class changes with a `MutationObserver` and applies `ringed`'s own test. It is tied to this spec's moment, so it stays local rather than in `library.ts`.

## Verification

- `npx playwright test e2e/finish-moment.spec.ts -g "ignores a scrollend"`: 3 passed; `--repeat-each=20`: 60 passed.
- `npx playwright test e2e/finish-moment.spec.ts`: 13 passed (12 before, plus the new leaf).
- **Mutation probe:** `frontend/src/lib/useFinishMoment.ts` saved to the scratchpad, the gate `if (fullyInViewport(spine, 1)) begin()` changed to `begin()`, `-g "[P2] a spine taller|[P3] a finished re-read below"`: 2 failed. P2 at `:879` (fill 17ms after the scroll, expected >= 750); P3 at `:914` (ring 166px from the resting `scrollY`, expected <= 1). Restored with `cp`; `git status --short` listed only `finish-moment.spec.ts`.
- `prettier --write` left the file unchanged; `tsc -b` and `oxlint` clean.
- `npm run check` from the repo root, run alone, after the edits: exit 0 — pytest 2601 passed, unit 487 passed, e2e 1028 passed (1027 before, plus the new leaf), smoke ok.

## Assumptions and risks

- `recordRingScrollY` reads `scrollY` in the `MutationObserver` callback, a microtask after React's commit, the same render that turns the ring on; no scroll frame runs in between.
- The 1px slack stays unpinned (deferred by the review, `deferred-work.md`, "code review of spec-finish-moment-ignores-an-earlier-scrollend"); this run doesn't change that.
- No production defect found; no `deferred-work.md` entry.

## Playwright Utils deviations

None. The package isn't installed, so the Traditional Patterns apply (see Preflight).

## Next

- The spec's pipeline is complete (ATDD, build, review, automate). Epic 19 can start once its own gates are clear.
