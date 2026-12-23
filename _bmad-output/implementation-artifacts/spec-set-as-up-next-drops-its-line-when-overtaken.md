---
title: 'Set as Up next drops its line when another tab overtakes it'
type: 'bugfix'
created: '2026-12-23'
status: 'done'
review_loop_iteration: 0
followup_review_recommended: false
baseline_revision: '5fe10f52cc400d836f60eb4a677f2f93d65edc40'
deferred:
  - summary: >-
      Spine drift (AD-19), reconciled before the next epic: AD-19 still says that Book detail's Set as Up next press settles when `role` or `upNextChosenByHand` differs from what it was at the press.
    evidence: |-
      `ARCHITECTURE-SPINE.md:351`. The code is right: the press now settles on the view its refetch brings, told by the `book` query's fetch time, and the line is said only if that view shows the Book as Up next, chosen by hand.
    location: >-
      frontend/src/lib/useDetailSetUpNext.ts
    severity: low
  - summary: >-
      The same stale line may remain in Mark as Side read / Remove from side and in Pause on Book detail: a press that another tab undoes before the refetch keeps its line, and a later change says it and moves focus.
    evidence: |-
      From reading the code, not reproduced. `useDetailSideRead.ts` waits until `sideRead` differs from its value at the press; `useDetailPause.ts` waits while `role` is `main`. Both are older than this spec, which covers Set as Up next only. The fix here (settle on `useBookFetchedAt`) would fit both.
    location: >-
      frontend/src/lib/useDetailSideRead.ts, frontend/src/lib/useDetailPause.ts
    severity: low
  - summary: >-
      When another tab starts the very Book whose Set as Up next was pressed, before the refetch, the button leaves the page with focus on it, so focus falls to the page body.
    evidence: |-
      From reading the code, not reproduced. The refetched view shows the Book as Main, which has no Set as Up next, and the settle returns without moving focus. The code before this spec did the same. `useOneClickFlow` already moves focus to the fallback when a refusal's refetch removes the button.
    location: >-
      frontend/src/lib/useDetailSetUpNext.ts
    severity: low
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-19-3-up-next-follows-the-sequence.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the automate run of Story 19.3 (`deferred-work.md`, 2026-12-19, severity low; Story 4.4's rule had it too). On Book detail, a press of **Set as Up next** keeps its "*X* is Up next." line until the refetched `book` view shows the Book with a different role or choice (`useDetailSetUpNext.ts`). If another tab or an agent overtakes the press before the refetch, the view can come back with the Book in the role it had at the press, such as `waiting`. The line then keeps waiting. When something later makes that Book Up next, the page says "*X* is Up next." and moves focus to the primary button, though the person pressed nothing then. A parked Book's line is already dropped, as it should be.

**Approach:** The press settles on the first view the refetch brings, whatever it shows. If that view shows the Book as Up next, focus and the line follow as today. Otherwise the line is dropped. A later change says nothing and moves no focus.

## Boundaries & Constraints

**Always:**
- The plain press is unchanged. The refetched view shows the Book Up next, focus goes to the primary (else the `h1`), then `status` says "*X* is Up next.". The same holds when the view renders a tick after `sendIntent` resolves, which is why the settle waits today.
- An overtaken press, whose refetched view still shows the Book where it was, says nothing and leaves focus where it is. So does any later refetch that makes the Book Up next.
- A refused press keeps today's failure path (`useOneClickFlow`: the `alert` line, focus on the button).
- The parked Book's case stays as `up-next-fill-automate.spec.ts` pins it.

**Never:**
- No change to the server, the views, the button's hint or when it is offered.
- No hard waits in leaves. Hold and release the `book` view with `holdRoute`, and overtake through the API or `sendIntent`, as the probe did.

## I/O & Edge-Case Matrix

| Scenario | State at the press | What the refetch shows | Expected |
|----------|-------------------|------------------------|----------|
| Plain press | *Strategy in Plain Words* waiting | it Up next | focus to primary, then "Strategy in Plain Words is Up next." |
| Overtaken | the same, `book` view held, another Book started through the API | it still waiting | nothing said, focus stays |
| Later change | after the overtaken press | a later `set-up-next` from another tab, then a refetch | nothing said, focus stays |
| View a tick late | plain press, view renders after `sendIntent` resolves | it Up next | as the plain press |

</frozen-after-approval>

## Code Map

- `frontend/src/lib/useDetailSetUpNext.ts` -- `setUpNextLine` and the settle effect (`role`/`chosen` compared with the press).
- `frontend/src/lib/useOneClickFlow.ts` -- `onDone` after `sendIntent` resolves, the failure path.
- `frontend/src/api/` -- the `book` view's query. Its `dataUpdatedAt` moves on every refetch, even when structural sharing keeps the same object.
- `frontend/e2e/up-next-fill-automate.spec.ts` -- the parked Book's leaf. `deferred-work.md`'s entry describes the probe (`settle.probe.spec.ts`, removed).

## Tasks & Acceptance

**Execution:**
- [x] A new e2e leaf for the overtaken press and the later change -- red first, as the probe saw it: the line and the focus move.
- [x] `frontend/src/lib/useDetailSetUpNext.ts` -- settle on the refetch's first view, not on a change of role or choice -- the fix.

**Acceptance Criteria:**
- AC-1: Given a press overtaken before its refetch, when the refetched view still shows the Book where it was, then nothing is said and focus stays. When a later change makes the Book Up next, nothing is said and focus doesn't move.
- AC-2: Given a plain press, and one whose view renders a tick late, when the view shows the Book Up next, then focus goes to the primary and `status` says the line, as today. Every existing Set as Up next leaf passes unchanged.
- AC-3: Given the whole suite, when `npm run check` runs, then it passes.

### Review Findings

Code review of 2026-12-23, in a new session, on `5fe10f5^..183d574`. Five layers, none failed: Blind Hunter (B1 to B11), Edge Case Hunter (E1 to E3), Verification Gap (V1 to V3), Acceptance Auditor (A1, A2), Spine Check (S1). 20 findings: 2 became 1 decision, 6 became 4 patches, 3 became 2 deferrals (both already in `deferred-work.md`), 9 rejected.

- [x] [Review][Decision] A saved press whose `book` refetch fails never gets its line (A2+B1, low) — before this change the next good refetch said the line and moved focus. Now the press is dropped, and the new P2 leaf pins that. The I/O matrix has no row for it, and the Design Note that allows it was added by the build, outside the frozen block. It fits "a later change says nothing", but not "the plain press is unchanged". **Decided by Oleg, 2026-12-23:** keep the silence; rejected, no code change.
- [x] [Review][Patch] An overtaken press loses focus to the page body when its refetched view has no button (B2+E1, medium) [frontend/src/lib/useDetailSetUpNext.ts:85] — probed on *Systems Programming Basics*, in no sequence: with another tab's start, and with a start and a pause, `document.activeElement` is `<body>` and nothing is said. The start case is older than this change (the build deferred it). The start-and-pause case is new: the old rule moved focus to **Resume** and said the line. On a settle that says nothing, if the button is gone and focus fell with it, move focus to the fallback, silently, as `useOneClickFlow` does after a refusal. Add a leaf for each case.
- [x] [Review][Patch] No leaf notices when the settle stops running on `updatedAt` (V1+V3, medium) [frontend/e2e/up-next-fill-automate.spec.ts:283] — with the deps changed back to `[setUpNexts, role, chosen]`, the existing Set as Up next leaves all passed, and the overtaken, parked and late-tick leaves passed 25 of 25. A probe of an overtaken press whose view renders late failed: the later change moved focus. That is this spec's bug. Add that leaf. The build's triage rejected this gap as `[false]`; it is real.
- [x] [Review][Patch] The settle comment says the view kept after a failed refetch "doesn't show the choice" (B6, low) [frontend/src/lib/useDetailSetUpNext.ts:80] — a window-focus refetch that lands after the save, before the press's own refetch fails, can show it, and the line is then said. The behavior is right; correct the comment.
- [x] [Review][Patch] Comments left behind by the change (B11, low) [frontend/src/lib/useDetailSetUpNext.ts:9, frontend/src/pages/BookDetailPage.tsx:461, frontend/src/lib/useOneClickFlow.ts:5] — two aren't re-wrapped, and `useOneClickFlow`'s header says the owner always moves focus and announces on `ok`.
- [x] [Review][Defer] Spine drift (AD-19), reconciled before the next epic (S1, low) [ARCHITECTURE-SPINE.md:351] — deferred: the code is right; already in `deferred-work.md` from the build's review.
- [x] [Review][Defer] Mark as Side read / Remove from side and Pause still settle on a changed value (B7+V2, low) [frontend/src/lib/useDetailSideRead.ts, frontend/src/lib/useDetailPause.ts] — deferred: pre-existing; already in `deferred-work.md` from the build's review.

**Rejected:**

- A1, low: the press settles on the newest `book` view when it resolves, not strictly the first. It needs a slow second view, a refocus and another tab's change within one press, and the fix adds state.
- B3, low: the "says nothing" leaves read `status` before the 100 ms delay, so a line said without a focus move could pass. The settle always moves focus before it speaks, and the leaves check focus; the fix is a wait in every leaf.
- B4, low: the late-tick leaf doesn't assert that the render was late. The same timer override made the late probe above fail on the mutation, so it works with the installed TanStack; only a change of its scheduler would undo it.
- B5 and E2, low (two findings): a system clock that steps back during one press makes the old view settle it. Very rare, and `useQuery` doesn't expose the count that would replace the time.
- E3, low: two more intents sent from the page while the press's refetch is out make it resolve early (`query.js:452`), and the line is dropped. It takes two more presses within one local refetch, and the fix adds state.
- B8, low: `useBookFetchedAt` resembles `useSequencesFetchState`. Each has one use and needs different fields.
- B9, low: no unit tests for `updatedAt` and `useBookFetchedAt`. The e2e leaves drive both on the real client, the deep-equal and failed refetches included.
- B10, false: the leaf labels are inconsistent. Titles are unique and nothing selects by these labels, so nothing goes wrong.

**After the patches:**

- The two focus leaves failed on focus before the fix and pass after it. The late, overtaken leaf fails 3 of 3 with the deps changed back to `[setUpNexts, role, chosen]`, and passes as the code is.
- Full check, 2026-12-23, after the last patch: `caffeinate -i npm run check` exited 0 (pytest 3133 passed, unit 545 passed, e2e 1324 passed, smoke ok).
- CI: run 51304061612 on b9a6ba9 passed (2026-12-23). It is older than this spec's first commit (`5fe10f5`), which isn't pushed, so CI hasn't run on this change.

## Design Notes

- **Approved** by Oleg, 2026-12-23, with the deferred-work clean-up (run order: this spec's place in "#6, #5, #4, #2", smallest first).
- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **One way:** note the `book` query's `dataUpdatedAt` in `onSet`. Settle in the effect once the rendered view is that refetch or a later one. An object-identity check fails here: the overtaken view is deep-equal to the old one, so TanStack hands back the same object.
- **A failed refetch:** if the press is saved but its `book` refetch fails, no new view arrives, so the line is dropped. The button and focus stay, and the later refetch that shows the Book Up next says nothing.
- **Row 4's guard:** settling as soon as `sendIntent` resolves passed every plain-press leaf in one run; only the last press of the overtaken parked Book's leaf caught it, and not every time. `up-next-fill-automate.spec.ts` has a leaf that makes the late tick certain by slowing the page's 0 ms timers, which TanStack notifies through; it failed 5 of 5 on that mutation.
- **Closes:** the `deferred-work.md` entry "Deferred from: automate of spec-19-3-up-next-follows-the-sequence". The review adds its `resolved:` line.

## Review Triage Log

### 2026-12-23 — Review pass
- verdicts: 24 findings — high 0, medium 3, low 17, false 4, maybe-false 0
- findings:
  - `[low]` `[defer]` Spine check: AD-19 describes the old settle rule — real; spine drift, the code is right. Added to deferred-work.md.
  - `[medium]` `[patch]` Intent audit: a parked Book that comes back Up next but not chosen by hand is announced — real: `set-up-next` always stores the choice, so that view means an overtaken press; the code before this spec stayed silent. The settle now also requires `upNextChosenByHand`, with a new leaf seen red first.
  - `[low]` `[reject]` Intent audit: the failed-refetch drop goes beyond the matrix — real, but it follows "a later change says nothing"; recorded in Design Notes and below for Oleg.
  - `[false]` `[reject]` Intent audit: `api/views.ts` changed despite "no change to the views" — only fetch metadata is exposed; no view payload or fetch changes, and the spec's "One way" asks for `dataUpdatedAt`.
  - `[false]` `[reject]` Intent audit: no leaf overtakes through the agent tools — the intent says to overtake through the API or `sendIntent`.
  - `[false]` `[reject]` Intent audit: no new test for a refused press — that path is unchanged and existing `set-up-next.spec.ts` leaves cover it.
  - `[low]` `[patch]` Blind: a later failed `book` fetch, while another view is out, drops a good press's line and focus — real from the code; the `failed` guard caused it and was redundant after the first patch. Guard and `failed` field deleted. Not reproduced by a test.
  - `[low]` `[reject]` Blind: the press settles on the latest fetch when it resolves, not strictly the first — real only if a focus refetch and another tab's change both land while another view is still loading; telling them apart needs more state.
  - `[low]` `[defer]` Blind: an overtaking start of this same Book leaves focus on the body — real and older than this change. Added to deferred-work.md.
  - `[low]` `[reject]` Blind: a saved press whose refetch fails gives no feedback — real; needs a failed read from the local server, and a new message would be a new behavior. See below for Oleg.
  - `[low]` `[reject]` Blind: the failed-refetch leaf covers only a parked Book — real, but no code path depends on the role there.
  - `[low]` `[reject]` Blind: the late-tick leaf doesn't prove the tick was late — real only after a TanStack change; it failed 5 of 5 on the mutation, and Design Notes name the timer.
  - `[false]` `[reject]` Blind: the `updatedAt` dependency is untested without a late, overtaken leaf — the late-tick leaf needs the effect to run again on `updatedAt`, its only dependency that moves then.
  - `[low]` `[reject]` Blind: `useBookFetchState` nearly duplicates `useSequencesFetchState` — after the second patch it returns one time only; a shared reader would add more than it saves.
  - `[low]` `[reject]` Blind: no unit tests for the new API surface — the e2e leaves exercise it on the real client, the deep-equal refetch included.
  - `[low]` `[reject]` Blind: comments and labels lag — the settle comment now covers the failed refetch; the rest is wording.
  - `[low]` `[reject]` Edge: after a failed refetch, a later one that removes the focused button leaves focus on the body — needs a failed read from the local server; the fix adds state.
  - `[low]` `[defer]` Edge: an overtaking start of this same Book leaves focus on the body — same entry as the Blind row above.
  - `[low]` `[reject]` Edge: a clock stepping back makes the older view settle the press — needs a clock change within one press.
  - `[low]` `[reject]` Edge: a failed refetch gives the press no confirmation — same as the Blind row above.
  - `[medium]` `[patch]` Edge: a parked Book back Up next but not chosen is announced — same entry as the Intent audit row above; fixed.
  - `[medium]` `[patch]` Verification gap: no leaf returns a parked Book exactly as it was at the press — pre-verified; same entry; the new leaf covers it.
  - `[low]` `[defer]` Verification gap: AD-19 spine drift — same entry as the spine check's row.
  - `[low]` `[defer]` Verification gap: Mark as Side read and Pause have the same pattern — older than this change. Added to deferred-work.md.

## Auto Run Result

Status: in-review

**Summary:** On Book detail, a press of Set as Up next settles on the view its refetch brings, told by when that view was fetched. If the view shows the Book as Up next, chosen by hand, focus and the line follow as before. Otherwise the line is dropped, and a later change says nothing.

**Files changed:**
- `frontend/src/lib/useDetailSetUpNext.ts`: the new settle rule.
- `frontend/src/api/views.ts`, `frontend/src/api/index.ts`: `useBookView` also returns `updatedAt`; new `useBookFetchedAt`.
- `frontend/src/pages/BookDetailPage.tsx`: passes `updatedAt` through; doc comment.
- `frontend/e2e/up-next-fill-automate.spec.ts`: the red leaf un-skipped, and three leaves added (view a tick late, parked Book started and paused elsewhere, failed refetch).
- `_bmad-output/implementation-artifacts/deferred-work.md`: three deferred entries.

**Review:** 24 findings. Patched entries: 1 medium, 1 low. Deferred entries: 3, all low. Every rejected finding is in the triage log above with its reason.

**Follow-up review recommended:** false (one medium patched, no high).

**Verification:** `caffeinate -i npm run check` exited 0 twice: on the first implementation, and on the patched code. The new parked leaf failed before its fix and passes after it. Every matrix row has a leaf that ran and passed: plain press (`set-up-next.spec.ts`, `up-next-fill.spec.ts`), overtaken and later change (AC-1), view a tick late (AC-2).

**Helpers added:** no e2e helper. The late-tick leaf slows 0 ms timers inline, because no existing helper controls that tick.

**Residual risks:**
- For Oleg: a press that is saved but whose `book` refetch fails gets no line, then or later. Before, the line came with the next good refetch.
- The later failed fetch that the second patch fixes has no leaf.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
