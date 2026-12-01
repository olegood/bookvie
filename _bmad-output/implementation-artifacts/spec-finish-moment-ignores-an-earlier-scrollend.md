---
title: "Home's finish moment ignores a scrollend that isn't its own scroll's"
type: 'bugfix'
created: '2026-12-01'
status: 'done'
route: 'dispatch'
review_loop_iteration: 0
baseline_revision: '2fa17174d25a011c1554175f17798b99b6c111ca'
followup_review_recommended: false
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
- [x] `frontend/e2e/finish-moment.spec.ts` -- (ATDD) add a leaf that sends a stray `scrollend` to `window` right after the finished spine's `scrollIntoView` (in the wrapped `scrollIntoView`), with a 360px window, and asserts the fill starts within 1px of the resting `scrollY`; set `BELOW_THE_FOLD` to 360 and update its comment -- the stray event makes the race deterministic; the 360px window is what 18.1 planned.
- [x] `frontend/src/lib/useFinishMoment.ts` -- ignore a `scrollend` while the spine isn't fully in view; update the effect's comment -- the fix.

**Acceptance Criteria:**
- Given the finished spine below the fold at a 360px window, when a `scrollend` reaches `window` during the moment's smooth scroll, then the fill starts only once the scroll has come to rest (`fillScrollY` within 1px of the settled `scrollY`, one fill).
- Given `BELOW_THE_FOLD` is 360, when the AC-1, AC-4 and scroll-order leaves each run 20 times (`--repeat-each=20`), then all pass.
- Given the change, when `npm run check` runs, then it passes, and every other `finish-moment.spec.ts` leaf passes unchanged.

### Review Findings

`bmad-code-review`, 2026-12-01, a new session. Diff `2fa1717..d58811d` (the build commit, the spec's `baseline_revision` onward). Layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check; none failed. 23 findings: 2 patch entries (3 findings), 1 defer, 19 rejected. Spine Check: none (AD-7, AD-6, AD-17 checked).

- [x] [Review][Patch] The stray-`scrollend` premise says the stray "came while the scroll was still moving", but the check only shows it came before the scroll came to rest: one frame after `scrollIntoView` the smooth scroll may not have moved yet (Blind Hunter, Edge Case Hunter). The leaf still discriminates, since the old code would fill at the stray's `scrollY`; reword the two comments to what is asserted [frontend/e2e/finish-moment.spec.ts:785, :137]
- [x] [Review][Patch] `recordMotion`'s `scrollIntoView` wrapper names its parameter `options`, shadowing `recordMotion`'s own `options` (`{ strayScrollendAfter }`); a later edit reading `options?.strayScrollendAfter` inside the wrapper would get the `ScrollIntoViewOptions` (Blind Hunter). Rename the inner one [frontend/e2e/finish-moment.spec.ts:182]
- [x] [Review][Defer] The 1px slack on the `scrollend` gate is unpinned: no leaf rests the spine at a fractional position, so dropping the slack would most likely stay green at 1280×360, DPR 1 [frontend/src/lib/useFinishMoment.ts:127] — deferred: Verification Gap's filed disposition; a fractional-scale leaf costs more than this low risk, and P1's 500ms bound already catches a dead `scrollend` path at whole-pixel scale.

- Full check after the patches, 2026-12-01: `npm run check` from the repo root, run alone, exit 0 — pytest 2601 passed, unit 487 passed, e2e 1027 passed, smoke ok.

**Rejected:**
- `low` A spine that never fits now fills on the 800ms fallback, against the Always clause's "as today" (Acceptance Auditor, Blind Hunter) — the frozen matrix row prescribes the fallback for this case; the fix would edit the spec, and it needs a window under ~130px.
- `low` The spec's Verification count ("240/240 … 11+1 leaves") is hard to follow (Blind Hunter) — the fix edits the spec.
- `low` The Auto Run Result's "Next:" line doesn't mention the `deferred-work.md` `resolved:` line (Blind Hunter) — the fix edits the spec; this review writes that line when it marks the spec done.
- `low` `deferred-work.md`'s 2026-11-29 entry has no `resolved:` line (Acceptance Auditor) — this review's own bookkeeping; written with the `done` status.
- `low` `scrollEnded` keeps the spine element it found; a repack that remounts the button mid-scroll leaves a zero rect that passes `fullyInViewport`, so a stray `scrollend` could start the fill (Acceptance Auditor, Blind Hunter, Edge Case Hunter) — real, but it needs a remount inside a ~250ms scroll and only falls back to the pre-change behavior; the fix adds a guard for a state not demonstrated (the build's review rejected it the same way).
- `low` The spec-local `SCROLL_FALLBACK_MS = 800` isn't tied to the hook's (Blind Hunter) — a lower hook value fails P1's 500ms bound loudly; a higher one leaves P2's `>= 750` still true, only looser. Importing the hook into Playwright would pull React into the test process for one constant.
- `low` A user scroll during the smooth scroll makes the moment's own `scrollend` arrive with the spine out of view, so the fill waits for the fallback (Edge Case Hunter) — the fill is off-screen either way, as before the change, only up to 800ms later; a user scroll inside ~250ms of finishing is rare, and the fix adds a branch.
- `low` P2 never checks that the spine's own `scrollend` fired at 120px, so it would stay green if none did (Edge Case Hunter) — a test-strength gap for a browser change; the fix adds a recorder for an unlikely regression.
- `low` The two in-view checks use different slack: the first `fullyInViewport(spine)` has none (Blind Hunter) — unchanged by this diff: a spine 0.5px off before the moment scrolls behaved the same before; at most low, and unshown that Chromium reaches it.
- `low` (maybe-false) A smooth scroll longer than 800ms lets the fallback start the fill mid-scroll (Edge Case Hunter, twice: as a guard and as a claim) — pre-existing (the fallback is unchanged, and the spec's Never clause forbids a new timer); with `nearest` the distance is one row's worth. Would be settled by timing a long `nearest` scroll in Chromium; low if true.
- `false` The stray is sent a frame after `scrollIntoView`, not "right after" (Acceptance Auditor) — the hook adds its listener after `scrollIntoView` returns, so a synchronous dispatch would reach no listener; one frame is the earliest a stray can test the fix.
- `false` The scroll-order leaf was edited though AC 3 says the other leaves pass "unchanged" (Acceptance Auditor) — its assertions are identical; only its inline recorder moved to `recordFillScrollY`, as the Code Map asks.
- `false` P2's `- 50` is a bare number and P2 has no upper bound (Blind Hunter) — the margin is the timer-jitter tolerance and reads as such; no path starts the fill later than the 800ms fallback (`FILL_FALLBACK_MS` ends the fill, it doesn't start it), so an upper bound pins nothing.
- `false` `OWN_SCROLLEND_MARGIN_MS` (300) is hard to read against "a bound of 500ms" (Blind Hunter) — its comment says what it is (how far short of the fallback the fill lands) and derives the 500ms bound from it; the leaf uses it as `SCROLL_FALLBACK_MS - OWN_SCROLLEND_MARGIN_MS`.
- `false` `fillScrollY(page)` has no doc comment (Blind Hunter) — its neighbours `motions(page)` and `scrolls(page)` have none either; it is a one-line reader of the documented `recordFillScrollY`.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- Built with bmad-build at the user's request, 2026-12-01 (planning only; the build is `bmad-build-auto`).
- Why "fully in view" rather than "after my call": the stray event is dispatched after the moment's `scrollIntoView`, so its time can't tell it apart. With `block: 'nearest'` a smooth scroll stops exactly when the spine becomes fully in view, so that is the end of the moment's own scroll. Allow 1px in the check so a fractional resting position doesn't push the fill onto the fallback timer.

## Verification

**Commands:**
- `cd frontend && npx playwright test e2e/finish-moment.spec.ts --repeat-each=20` -- expected: all pass at 360px.
- `npm run check` -- expected: exit 0, run alone (no other Playwright process; Epic 18 retro item 123).

## Review Triage Log

### 2026-12-01 — Review pass
- verdicts: 18 findings — high 0, medium 1, low 13, false 4, maybe-false 0
- findings:
  - `[low]` `[reject]` (edge) `scrollEnded` keeps the spine element it found; if a repack remounts the button mid-scroll, the detached element's zero rect passes `fullyInViewport` and any `scrollend` starts the fill — real (the effect's deps don't change on a remount), but it only falls back to the pre-change behavior (begin on any `scrollend`), needs a remount inside a ~250ms scroll, and the fix adds a guard.
  - `[low]` `[patch]` (edge) the P2 leaf measured from the last `scrollIntoView` on any element, not the spine's — patched: `scrollAndFillTimes(page, label)` takes the `scrolledAt` entry at the spine's index in `scrolls`.
  - `[low]` `[reject]` (intent) a spine taller than the window now fills on the 800ms fallback where it used to fill on its own `scrollend` (23ms in a mutation run), against "as today" and "nothing changes for the user" — the intent's Approach and its matrix row both prescribe the fallback for this case, so there is one reading; it only happens in a window shorter than a spine (under ~130px at 1280 wide).
  - `[low]` `[patch]` (intent) the P1 leaf's synthetic stray `scrollend` only covers an early stray, and nothing shows it arrived mid-scroll — grouped with the P1-premise entry below; patched there.
  - `[false]` `[reject]` (intent) a stray `scrollend` within 1px of rest would still start the fill (reading B not implemented) — the fill would then start within 1px of the resting `scrollY`, which is the intended place; the spec's Design Notes choose "fully in view" because event time can't tell a stray apart.
  - `[false]` `[reject]` (intent) the in-view check also tests the horizontal axis — `fullyInViewport` has always checked both axes and `scrollIntoView({block: 'nearest'})` also brings the spine into view horizontally; no wrong outcome follows.
  - `[false]` `[reject]` (intent) the AC-4 reduced-motion leaf adds nothing about the fix at 360px — the spec asks for it at 360px only as a layout check (AC 2); not a defect.
  - `[medium]` `[patch]` (verification-gap) no test pins that a spine that fits fills on its own `scrollend` before the 800ms fallback, so a gate that never passes would stay green — patched: P1 asserts the fill started under `SCROLL_FALLBACK_MS - OWN_SCROLLEND_MARGIN_MS` (500ms) after the spine's `scrollIntoView`; measured gaps 185–267ms over 20 runs; fails at 804ms with the gate forced false (mutation, reverted).
  - `[low]` `[patch]` (verification-gap) the P1 leaf doesn't check that the stray came while the scroll still moved — patched: the `strayScrollendAfter` hook records `window.strayScrollY`, and P1 asserts it is defined and more than 1px from the settled `scrollY`.
  - `[low]` `[reject]` (blind) the matrix and the Always clause disagree on the spine that never fits — same as the intent row above; rejected for the same reason.
  - `[low]` `[patch]` (blind) the P1 leaf never checks its own premise — same root cause as the verification-gap premise row; patched there.
  - `[low]` `[patch]` (blind) P2's literal 750 copies `SCROLL_FALLBACK_MS` silently — patched: a spec-local `SCROLL_FALLBACK_MS = 800` documented as mirroring the hook's, asserted as `>= SCROLL_FALLBACK_MS - 50`; a mutation run of the old behavior filled at 23ms, so the leaf discriminates.
  - `[low]` `[patch]` (blind) P2 takes the last `scrollIntoView` timestamp, not the spine's — same as the edge row; patched there.
  - `[low]` `[reject]` (blind) `scrollEnded` keeps a possibly replaced spine element — same as the edge row; rejected for the same reason.
  - `[low]` `[reject]` (blind) the 1px slack is untested for a fractional resting place — a leaf at a fractional device scale adds complexity for an unlikely regression; the new P1 timing bound already fails if the `scrollend` path goes dead at 360px.
  - `[false]` `[reject]` (blind) the `MAIN_AT_300_AMONG_120` comment wasn't revisited for 360px — a shorter window keeps the slice further below the fold, so "a window of `BELOW_THE_FOLD` keeps the slice itself below the fold" still holds, and the scroll-order and P1 leaves assert it.
  - `[low]` `[reject]` (blind) the spec records no verification evidence for its ACs — the fix is to edit this build's spec; Finalize writes it under Auto Run Result.
  - `[low]` `[patch]` (blind) the `BELOW_THE_FOLD` comment ends in a history fragment, and `deferred-work.md:1973` gets no `resolved:` line — comment patched to "It is 360px, the window the Story 18.1 ATDD checklist planned."; the `resolved:` line is left to `bmad-code-review`, which marks this spec done (deferred-work intake applies to story work only).

## Auto Run Result

Status: in-review

**Summary.** Home's finish moment now starts the fill on a `scrollend` only when the finished spine is fully in view (1px slack), so a `scrollend` from an earlier scroll that arrives mid-scroll no longer starts the fill part-way down. The 800ms scroll fallback, the in-view and reduced-motion paths, and the 1000ms fill fallback are unchanged. The finish-moment leaves run at the 360px window Story 18.1 planned.

**Files changed:**
- `frontend/src/lib/useFinishMoment.ts` — `fullyInViewport` takes an optional `slack`; the `scrollend` path has its own handler that calls `begin` only when the spine is fully in view; the comment explains why.
- `frontend/e2e/finish-moment.spec.ts` — `BELOW_THE_FOLD` 480 → 360; new describe with a P1 leaf (stray `scrollend` one frame into the smooth scroll; fill within 1px of rest, before the fallback, stray premise checked) and a P2 leaf (spine taller than a 120px window fills on the fallback); recorders extended; spec-local `SCROLL_FALLBACK_MS` and `OWN_SCROLLEND_MARGIN_MS`.
- This spec — status, baseline, tasks ticked, triage log, this result.

**Helpers added or extended** (Epic 14 retro item 100): `recordMotion` gained an optional `{ strayScrollendAfter }` and now records `scrolledAt` and `strayScrollY`; `recordFillScrollY` (moved out of the scroll-order leaf's inline init script, no other copy existed) now also records `filledAt`; `fillScrollY(page)` and `scrollAndFillTimes(page, label)` are new readers. No existing helper recorded the scroll position or time of a fill, or sent a stray event; each was extended rather than copied.

**Review findings:** 18 — 7 rows patched (grouped into 4 fixes: the P2 leaf measures from the spine's own scroll with a named fallback constant; the P1 leaf checks its stray-premise; the P1 leaf pins the fill before the fallback; the `BELOW_THE_FOLD` comment), 0 deferred, 11 rejected (reasons in the triage log). Patched by verdict: medium 1, low 6.

**Follow-up review recommended:** false (one medium patched, no high).

**Verification:**
- `cd frontend && npx playwright test e2e/finish-moment.spec.ts --repeat-each=20` — 240/240 passed (before patches, 11+1 leaves after adding the P2 leaf), and again 240/240 after the review patches.
- Mutations (each reverted by hand): with the gate removed, P1 failed (fill 77px from rest) and P2 failed (fill 23ms after the scroll); with the gate forced false, P1 failed (fill at 804ms).
- `npm run check` — exit 0 before the review (1027 e2e passed) and exit 0 after the patches (1027 e2e passed), each run alone.
- Matrix audit: own scroll ends — scroll-order and AC-1 leaves; stray mid-scroll — new P1; spine never fits — new P2; already in view / reduced motion — AC-5 and AC-4 leaves. All ran and passed.

**Residual risks:** a spine taller than the window now waits 800ms for its fill (prescribed by the intent's matrix, though the row says "as today"); the stray-event leaf uses a synthetic early stray, not a real earlier scroll's `scrollend`; the implementer's first `npm run check` had one unrelated failure (`back-to-top.spec.ts:290`, passed 10/10 alone) — neither of this run's checks reproduced it.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
