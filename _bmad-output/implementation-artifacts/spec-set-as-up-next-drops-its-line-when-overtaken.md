---
title: 'Set as Up next drops its line when another tab overtakes it'
type: 'bugfix'
created: '2026-12-23'
status: 'ready-for-dev'
review_loop_iteration: 0
followup_review_recommended: false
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
- [ ] A new e2e leaf for the overtaken press and the later change -- red first, as the probe saw it: the line and the focus move.
- [ ] `frontend/src/lib/useDetailSetUpNext.ts` -- settle on the refetch's first view, not on a change of role or choice -- the fix.

**Acceptance Criteria:**
- AC-1: Given a press overtaken before its refetch, when the refetched view still shows the Book where it was, then nothing is said and focus stays. When a later change makes the Book Up next, nothing is said and focus doesn't move.
- AC-2: Given a plain press, and one whose view renders a tick late, when the view shows the Book Up next, then focus goes to the primary and `status` says the line, as today. Every existing Set as Up next leaf passes unchanged.
- AC-3: Given the whole suite, when `npm run check` runs, then it passes.

## Design Notes

- **Approved** by Oleg, 2026-12-23, with the deferred-work clean-up (run order: this spec's place in "#6, #5, #4, #2", smallest first).
- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **One way:** note the `book` query's `dataUpdatedAt` in `onSet`. Settle in the effect once the rendered view is that refetch or a later one. An object-identity check fails here: the overtaken view is deep-equal to the old one, so TanStack hands back the same object.
- **Closes:** the `deferred-work.md` entry "Deferred from: automate of spec-19-3-up-next-follows-the-sequence". The review adds its `resolved:` line.
