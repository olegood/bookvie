---
title: "Home's finish moment ignores a scrollend that isn't its own scroll's"
type: 'bugfix'
created: '2026-12-01'
status: 'ready-for-dev'
route: 'dispatch'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-18-1-home-puts-the-recently-used-books-first.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the code review of Story 18.1 (`deferred-work.md:1973`). When the finished spine is below the fold, Home's finish moment (`useFinishMoment`) smooth-scrolls it into view and starts the fill on the first `window` `scrollend` after it starts listening. A `scrollend` from an earlier scroll (a focus move, the dialog closing, a scroll to the Update button) can arrive during the smooth scroll and start the fill part-way down. A probe on 2026-12-01 set `BELOW_THE_FOLD` to 360 and ran the scroll-order leaf (`finish-moment.spec.ts:569`) 20 times: 1 run failed with the fill starting 163px before the scroll came to rest. That is why Story 18.1's leaves use a 480px window.

**Approach:** The moment ignores a `scrollend` that ends while its spine isn't yet fully in view, so only the end of its own scroll (or the existing `SCROLL_FALLBACK_MS` timer) starts the fill. Then the three leaves go back to the 360px window the 18.1 ATDD checklist asked for.

## Boundaries & Constraints

**Always:** Keep every behavior the finish moment has today: one `scrollIntoView` (`block: 'nearest'`, smooth, or `auto` under reduced motion); no wait when the spine is already in view or motion is reduced; the 800ms scroll fallback and the 1000ms fill fallback; no replay after a refetch, a repack or a remount. Under the default, nothing from Story 3.7 or Story 18.1 changes for the user.

**Never:** Don't change Home's focus moves, the Finish dialog, or Bookcase. Don't add a `scroll` listener that runs on every frame, and don't add a new fallback timer. Don't loosen any assertion in `finish-moment.spec.ts`. Treat Safari and Firefox `scrollend` behavior as out of scope (AGENTS.md "Supported browser").

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Own scroll ends | Spine below the fold, smooth scroll runs, its `scrollend` fires with the spine fully in view | Fill and ring start then, at the resting `scrollY` | N/A |
| Stray `scrollend` mid-scroll | A `scrollend` reaches `window` while the smooth scroll is still moving and the spine isn't fully in view | Ignored; the fill waits for the next `scrollend` | N/A |
| Spine never fully fits | The smooth scroll stops with the spine still not fully in view (taller than the window) | Fill starts on the `SCROLL_FALLBACK_MS` timer, as today | Existing fallback |
| Already in view or reduced motion | As today | Begins a frame after the `scrollIntoView`, no `scrollend` wait | N/A |

</frozen-after-approval>

## Code Map

- `frontend/src/lib/useFinishMoment.ts:83-120` -- the scroll-then-begin effect. `begin` is both the `scrollend` listener and the fallback; `fullyInViewport` (`:35`) is the check to reuse. Give the `scrollend` path its own handler that calls `begin` only when the spine is fully in view; the fallback and the in-view/reduced paths keep calling `begin` directly. The cleanup (`:113-119`) must remove that handler.
- `frontend/e2e/finish-moment.spec.ts:86-91` -- `BELOW_THE_FOLD` (480) and its doc comment ("probed for Story 18.1"); `:72` names it in `MAIN_AT_300_AMONG_120`'s comment. Used by the AC-1 leaf (`:285`), the AC-4 reduced-motion leaf (`:421`) and the scroll-order leaf (`:587`).
- `frontend/e2e/finish-moment.spec.ts:117-160` -- `recordMotion` wraps `Element.prototype.scrollIntoView` and records `window.scrolls`; the scroll-order leaf's `transitionrun` recorder (`:575-586`) records `window.fillScrollY`. Extend these instead of writing a new recorder (`_bmad/custom/bmad-testarch-atdd.toml`, "Reuse an e2e helper before writing a new one").
- Don't change: `pages/Bookcase.tsx`, `pages/HomePage.tsx`, `lib/motion.ts`.

## Tasks & Acceptance

**Execution:**
- [ ] `frontend/e2e/finish-moment.spec.ts` -- (ATDD) add a leaf that sends a stray `scrollend` to `window` right after the finished spine's `scrollIntoView` (in the wrapped `scrollIntoView`), with a 360px window, and asserts the fill starts within 1px of the resting `scrollY`; set `BELOW_THE_FOLD` to 360 and update its comment -- the stray event makes the race deterministic; the 360px window is what 18.1 planned.
- [ ] `frontend/src/lib/useFinishMoment.ts` -- ignore a `scrollend` while the spine isn't fully in view; update the effect's comment -- the fix.

**Acceptance Criteria:**
- Given the finished spine below the fold at a 360px window, when a `scrollend` reaches `window` during the moment's smooth scroll, then the fill starts only once the scroll has come to rest (`fillScrollY` within 1px of the settled `scrollY`, one fill).
- Given `BELOW_THE_FOLD` is 360, when the AC-1, AC-4 and scroll-order leaves each run 20 times (`--repeat-each=20`), then all pass.
- Given the change, when `npm run check` runs, then it passes, and every other `finish-moment.spec.ts` leaf passes unchanged.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Built with bmad-build at the user's request, 2026-12-01 (planning only; the build is `bmad-build-auto`).
- Why "fully in view" rather than "after my call": the stray event is dispatched after the moment's `scrollIntoView`, so its time can't tell it apart. With `block: 'nearest'` a smooth scroll stops exactly when the spine becomes fully in view, so that is the end of the moment's own scroll. Allow 1px in the check so a fractional resting position doesn't push the fill onto the fallback timer.

## Verification

**Commands:**
- `cd frontend && npx playwright test e2e/finish-moment.spec.ts --repeat-each=20` -- expected: all pass at 360px.
- `npm run check` -- expected: exit 0, run alone (no other Playwright process; Epic 18 retro item 123).
