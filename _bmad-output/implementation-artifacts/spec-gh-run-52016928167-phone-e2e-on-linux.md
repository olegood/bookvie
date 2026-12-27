---
title: 'Phone e2e tests pass on Linux: a swipe that scrolls, layout tests free of the runner fonts'
type: 'bugfix'
created: '2026-12-26'
status: 'done'
baseline_revision: '796a2f9f942020e0c7b2f689615d82ac28f909fd'
review_loop_iteration: 0
followup_review_recommended: true
context: ['{project-root}/AGENTS.md', '{project-root}/frontend/e2e/README.md']
warnings: []
deferred:
  - summary: >-
      In CI run 52016928167, shard 2 failed on `e2e-count`, not on a test: it discovered 479 tests and 469 ran.
    evidence: |-
      Playwright itself announced 469 tests for shard 2 of 3, and `playwright test --list --shard=2/3` in a clean Linux
      checkout lists 469 too, so no test was skipped; the script's own listing after the run gave 479. Shard 1 matched
      (481). Run 52018496936 gave the same 479 and 469. The cause isn't known. To settle it: run shard 2 and then `scripts/e2e-count.mjs --shard=2/3` on Linux.
    location: >-
      scripts/e2e-count.mjs
    severity: medium
    resolved: >-
      2026-12-27, `scripts/e2e-count.mjs`. It listed through `npm --prefix frontend exec`, which stays in the repo root,
      where Playwright finds no config; without the `phone` project the shards split differently (shard 3 too, 465
      against 475). It now lists through `npm run e2e`, as the run does.
---

<intent-contract>

## Intent

**Problem:** Nine phone e2e tests fail in CI run 52016928167 on Linux and pass on the Mac, so master is red. In six, `swipe()` in `frontend/e2e/phone.ts` scrolls nothing on Linux; in three, the layout under test depends on which fonts the machine has.

**Approach:** Make `swipe()` send touch events that scroll on Linux and macOS alike, and make the three layout tests measure the same layout on both. Reproduce on Linux first, and prove the fix there.

## Boundaries & Constraints

**Always:** Every assertion in the nine tests stays, with its bounds. A test that expects a swipe to leave the page still must be able to fail on Linux. `swipe()` keeps its signature and meaning: `times` touch swipes from the middle of `target`, each about `x` and `y` px, no fling, and nothing still scrolling when it returns.

**Never:** No change to app code (`frontend/src`, `backend`), CI workflow, retries, timeouts or `playwright.config.ts`. No skip, platform branch, widened bound, wheel or `scrollTo` in place of touch, `waitForTimeout`, or font file added to the repo.

</intent-contract>

## Code Map

- `frontend/e2e/phone.ts:342` `swipe()` -- uses CDP `Input.synthesizeScrollGesture` with `gestureSourceType: 'touch'`. Probed in Chromium 156: on Linux it sends `touchstart` and `touchend` but no `touchmove`, at any speed; on macOS it sends the moves.
- `frontend/e2e/finish-moment.ts:310` `twoFrames(page)` -- reuse to let the scroll reach the main thread.
- `frontend/e2e/library.ts:349` `designTokens()` -- `light` maps `--font-<role>-family` to its value; the sans ones start `system-ui`. Reuse to know which properties to override. `tokens.css` holds them on `:root`.
- `frontend/e2e/phone-card-note-follow-ups.spec.ts:306` "Edit card note fits at 360px…" and `frontend/e2e/phone-follow-ups.spec.ts:134` "the re-entry line stays under the page row…" -- `system-ui` is DejaVu Sans on the runner, about 20% wider than the Mac's or the A34's font; the heading, and Update, wrap at 360px.
- `frontend/e2e/phone-follow-ups.spec.ts:229` "held sideways, a dialog's buttons stay in view…" -- not the sans font: `ui-serif` falls back to the narrow Liberation Serif, so the Finish title takes one line, not two, and the dialog is no longer tall enough for Rating to start behind the buttons (233 vs 249).
- `frontend/e2e/phone.ts` `LONG_MAIN` -- a title that takes several lines in any font.
- Swipe tests that failed: `phone-pile.spec.ts:70`; `phone-card-note-follow-ups.spec.ts:404`, `:627`, `:656`; `phone-follow-ups.spec.ts:549`, `:576`. Tests where a swipe must move nothing: `phone-card-note-follow-ups.spec.ts:140` and `phone-pile.spec.ts:159`.
- `_bmad-output/implementation-artifacts/deferred-work.md:2637` -- the entry this closes.
- Linux: the container `bookvie-linux-e2e` is running (ubuntu:26.04 as in CI, CI's install steps, HEAD's files in `/w`, `CI=true`). All nine fail there with CI's exact values. Copy changed files in with `docker cp`; run with `docker exec -w /w/frontend bookvie-linux-e2e npx playwright test … --retries=0`.

## Tasks & Acceptance

**Execution:**
- `frontend/e2e/phone.ts` -- rewrite `swipe()` with `Input.dispatchTouchEvent` as in Design Notes; add `pinSans(page)`, which makes every `system-ui` token Arial for each page loaded after it; update the file's header comment.
- `frontend/e2e/phone-card-note-follow-ups.spec.ts`, `frontend/e2e/phone-follow-ups.spec.ts` -- call `pinSans(page)` first in `:306` and `:134`. In `:229`, give the Main book `LONG_MAIN.title`, so the Finish dialog is taller than the window in any font. Change no assertion.
- `_bmad-output/implementation-artifacts/deferred-work.md` -- add a `resolved:` line to the entry at 2637, with both causes, correcting its guess that `:229` came from a wider font.

**Acceptance Criteria:**
- Given the Linux container, when the nine tests run with retries off, then all pass, three times in a row.
- Given the Linux container and the Mac, when the whole `phone` project runs with retries off, then every test passes.
- Given the Linux container with the page's scroll lock taken out of the app, when the two "moves nothing" tests run, then their stillness assertions can fail; revert after.
- Given `swipe(target, { y: -200 })` on a scroller with room, when it returns, then the scroller has moved 170 to 230px on both platforms and does not move again.

## Spec Change Log

## Review Triage Log

### 2026-12-26 — Review pass
- verdicts: 20 findings — high 0, medium 5, low 12, false 3, maybe-false 0
- findings:
  - `[medium]` `[patch]` blind: timestamps can go backwards between two `swipe()` calls — real: a call spanned 0.776s of event time from a start in the past. Each swipe now starts at the current time and spans 0.188s, less than sending it takes.
  - `[medium]` `[patch]` blind: `swipe()` can't tell that no touch move reached the page — real: that is how the bug hid in the "moves nothing" tests. It now throws unless the page saw moves in the direction asked.
  - `[low]` `[reject]` blind: stillness on return is assumed — two probes, four times each per platform, saw no movement after any return; waiting for equal offsets adds a loop for a case not seen.
  - `[low]` `[reject]` blind: no automated test pins the 170 to 230px contract — callers check what they need, and the new error catches a swipe that isn't delivered; a test of the helper is added surface.
  - `[low]` `[patch]` blind: probed distances don't fit "about x and y px" — the docstring now gives the shortfall with numbers.
  - `[low]` `[reject]` blind: `swipe(target, {})` gives NaN — no caller does this, and it fails loudly.
  - `[low]` `[reject]` blind: the start point may be outside the window — no caller does this, and a touch that misses the page now throws.
  - `[low]` `[patch]` blind: a failed send leaves the session open — `swipe()` now cleans up in `finally`, which the listener needed too.
  - `[low]` `[reject]` blind: `pinSans()` doesn't check the font, no fallback — CI installs Liberation Sans through `playwright install-deps`; a width check is added complexity for a machine nobody runs.
  - `[false]` `[reject]` blind: "a failed save's line…" has the same serif problem — it passes on Linux with the narrow serif, in CI and in the container.
  - `[low]` `[patch]` blind: the long title's comment names the wrong condition — it now names Rating starting behind the buttons.
  - `[low]` `[reject]` blind: bookkeeping ahead of the evidence, and numbers that differ in the spec — the fix is to edit this spec; the results are below.
  - `[medium]` `[patch]` edge: timestamps across calls, or after a tap — same entry as the first row.
  - `[low]` `[reject]` edge: zero-length swipe — as above.
  - `[low]` `[patch]` edge: a short swipe moves about half — same docstring fix.
  - `[low]` `[reject]` edge: Arial missing — as above.
  - `[false]` `[reject]` edge (claim): "only go forward" is wrong across calls — true of the old comment, which went with the timestamp fix; no separate defect left.
  - `[false]` `[reject]` edge (claim): `:229` doesn't measure the same layout on both — its assertions check that the dialog overflows and Rating starts behind the buttons, and both hold on both platforms.
  - `[medium]` `[patch]` gap: the sideways swipes could send nothing and still pass — covered by the new error, which checks x and y; probes left and right threw with the old gesture.
  - `[medium]` `[patch]` gap (other): timestamps across calls — same entry as the first row.
- intent alignment: descriptive only; it reads the diff as the literal intent, and notes that CI itself is unproven until a push. Spine check: no findings.

## Design Notes

Probed on both platforms, with equal results: 190px for 200, 22 for 40, 400 for 400, no fling, no wait on the clock.

```ts
// 16px first, which Chromium takes as touch slop, then the distance in ten steps
let timestamp = Date.now() / 1000 - 1
touchStart; touchMove × 11, each 0.016s later; touchEnd 0.2s after the last (a finger at rest: no fling)
await twoFrames(page)
```

Event timestamps set the speed, so a slow runner can't turn a swipe into a fling.

Arial on macOS and Liberation Sans on Linux (what fontconfig gives for Arial, installed by `playwright install-deps`) have the same widths: the heading's 600 18px sample measures 390.1 on both, against 382.3 for the Mac's system font, 368.1 for Roboto, the A34's font, and 467.7 for DejaVu. So the pin is no looser than the phone. `document.adoptedStyleSheets` in an init script overrides the `:root` tokens on every load.

## Verification

**Commands:**
- in the container: the nine tests with `--retries=0 --repeat-each=3`, then `--project=phone --retries=0` -- expected: all pass
- `caffeinate -i npm run check > <log in the scratchpad> 2>&1` -- expected: exit 0

## Auto Run Result

Summary: `swipe()` sends its own touch events, so it scrolls on Linux as on the Mac, and throws when they don't reach the page. Two layout tests pin the sans font to Arial; the third uses a title that takes several lines in any font. No app code, config, assertion or bound changed.

Files changed:
- `frontend/e2e/phone.ts` -- `swipe()` rewritten; `pinSans()` added, since no helper overrode font tokens.
- `frontend/e2e/phone-card-note-follow-ups.spec.ts` -- "Edit card note fits at 360px…" pins the sans font.
- `frontend/e2e/phone-follow-ups.spec.ts` -- the re-entry line test pins the sans font; "held sideways, a dialog's buttons…" has a long title.
- `_bmad-output/implementation-artifacts/deferred-work.md` -- the entry on the nine tests is resolved, its guess about `:229` corrected.

Review: 4 entries patched (2 medium, 2 low, plus the `finally` that came with the second), 1 item deferred (the shard 2 count, found during planning), the rest rejected with reasons in the triage log.

Follow-up review: recommended. The unverified risk is the patched `swipe()` on GitHub's x86 runner: its new error and timestamps have run only in an arm64 container and on the Mac.

Verification:
- Before the fix, in the Linux container: all nine fail, with CI's values.
- After the review fixes, in the container, retries off: the nine tests pass three times each; the `phone` project passes 84 of 84.
- With the old gesture back in, in the container, `swipe()` throws in both "moves nothing" tests.
- With the page's holds removed, in the container, both "moves nothing" tests fail at their stillness check. "While a save is out" needs two holds removed, the lock in `base.css` and `overscroll-behavior` in `CardNotePanel.module.css`; its `overflow-y` assertion catches the first alone.
- `npm run check`: passed before the review fixes, and again after them (exit code 0).
