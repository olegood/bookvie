---
title: "Hold a re-read's spine at its old re-ink"
type: 'bugfix'
created: '2026-12-24'
status: 'ready-for-dev'
baseline_commit: '959ee38'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-20-retro-2026-12-22.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-20-1-finished-spines-step-back.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine-at-100.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** This is Epic 20 retro item 135 (E20-R2; sprint item `epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink`). It is due before Epic 21's first story.

When Home's page field saves the last page of a re-read, the refetched view says 100%, so the slice spine behind the Finish dialog jumps to a full re-ink. On **Done** the finish moment starts from `fromReinkPercent`, the percentage before the save, so the spine drops and fills again. The retro measured it on *Thinking in Systems* at p.96 of 240: 45% of the body before the save, 105% behind the dialog, 44% at the first frame after **Done**, then up to the top. The Book's segment in the Sequence pane doesn't do this: Home holds it at `fromReinkPercent` from the moment the save is sent.

**Approach:** Hold the slice spine the same way, from the same hold. While Home holds a re-read's segment, its spine is drawn faded with its re-ink at `fromReinkPercent`, so **Done** fills from there with no drop. A first finish is unchanged.

## Boundaries & Constraints

**Always:**
- The spine's hold starts and ends with the segment's. It starts when the page field sends a save of the last page. It ends when the finish moment takes over, on Cancel or Esc, or as soon as no Finish dialog will open (a failed save, a dropped dialog).
- It covers the time between **Done**'s refetch and the moment's first render, when the view already shows the Book finished with no current Reading. The spine doesn't lose its re-ink there.
- It applies to a re-read in no sequence too, where there is no pane or segment.
- When the hold ends without a finish, the spine is drawn from the view at once, with no transition: at 100% after a save that landed, at the old percentage after one that failed.
- Only the re-ink's level is held. The spine's name, marker and place in the slice, the popover, the Main book card and every number follow the view.
- From 0% the held spine shows no re-ink and no line, as `finishedLook` draws 0%.
- Mutation probes, each an edit reversed by hand, with no git command (AGENTS.md "Story pipeline", Epic 8 retro item 64). Run one at a time, with the SPA rebuilt, and record each edit and its result here:
  1. The spine's hold taken out: the new leaf fails at the level behind the dialog.
  2. The hold kept only while the dialog is open, not after **Done**: a leaf fails, or say here why none can see it.
  3. The hold not released on Cancel: a leaf fails.
- Format only the files you change, with the project's pinned tools.

**Never:**
- No change to a first finish: its Main fill still rises to 100% on the save, and its moment starts from there.
- No change to the Main book card's cover. Its re-ink follows the view, and the card goes on **Done**, so nothing drops.
- No change to the moment's stages or timings, to `fromReinkPercent`'s value or carriers, to the segment, or to Catalog's Bookcase.
- Don't move the hold out of `HomePage.tsx`. The retro asks for a hook only if the change moves the hold, and this one only passes it to the slice.
- Don't change an assertion, a title or a seed in an existing leaf, except item 134's AC-4 re-read branch, as Tasks say.
- No change under `backend/`. No `page.waitForTimeout` or any other hard wait.
- No edits to `ARCHITECTURE-SPINE.md` inside the story (AGENTS.md → Architecture spine). The AD-7 change the retro asks for goes to `deferred-work.md` as spine drift, and lands in its own `docs:` commit once the story is `done`, before Epic 21's first story.
- Only Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

*Thinking in Systems*, finished and re-read as the Main book at p.96 of 240 (40%), unless a row says otherwise.

| Scenario | Input / State | Expected spine on Home's slice |
|----------|--------------|--------------------------------|
| Save in flight, then the dialog open | p.240 saved from the page field | Re-ink at 40%, though its name says 100% |
| **Done** | From that dialog | 40% until the fill starts, then up to the top, never lower, then the fade |
| Cancel or Esc | From that dialog | Re-ink at 100% at once, its line under the strip |
| Saved again after Cancel | p.240 saved at 100% | Held at 100%; the moment fills from there |
| Save fails | `update-page` fails | 40%, as the view says |
| Another dialog open when the save lands | The Finish dialog is dropped | Re-ink at 100%, as the view says |
| Re-read from 0% | p.0, then p.240 saved | Faded, no re-ink and no line, until the fill starts |
| In no sequence | The same Book, no Sequence pane | As the rows above |
| Last-page start, then **Done** | A Side read started at its last page | 100% behind the dialog and until the fill starts |
| Reduced motion | **Done** | 40% behind the dialog, then faded at once |
| First finish | A never-finished Main book | As today |

</frozen-after-approval>

## Code Map

- `frontend/src/pages/HomePage.tsx`: `hold` and `holdLastPage` (`fromReinkPercent` captured before the save); `held` in the render (the hold, then the hand-off until its moment is taken, then a last-page start after **Done**); `segment`, built from `held`; `HomeSlice`, which passes only `finishing={play}` to the Bookcase.
- `frontend/src/pages/Bookcase.tsx` `spineButton`: the moment's look when there is one, else `finishedLook(book.finished, book.percent)`.
- `frontend/src/lib/finishedLook.ts`: 0% gives no re-ink and no line.
- `frontend/src/components/PageField.tsx:151`: sends the hold and releases it when no dialog opens. It doesn't depend on a sequence.
- `frontend/src/lib/useFinishMoment.ts`: `momentLook`'s `from` stage, which the held look must match.
- Tests: `finish-moment-fade.spec.ts` (`REREAD_AT_96`, `REREAD_AT_0`, AC-13), `finished-automate.spec.ts` (item 134's AC-4 leaves), `finish-moment.ts` (`REREAD_AT_300`, in no sequence; `fillStart`), `bookcase.ts` (`spineColumn`, `measureFill`).

## Tasks & Acceptance

**Execution:**
- [ ] `frontend/e2e/finish-moment-fade.spec.ts` -- the red-phase leaves (ATDD), seen failing first. One records the spine's level on every frame from the save to the settled fade.
- [ ] `frontend/src/pages/HomePage.tsx`, `frontend/src/pages/Bookcase.tsx` -- pass the held re-read to the slice, and draw its re-ink from it -- the fix.
- [ ] `frontend/e2e/finished-automate.spec.ts` -- item 134's AC-4 re-read branch also reads the level at `from`: 91% (p.300 of 330). Its comment then says the spine is held there.
- [ ] `_bmad-output/implementation-artifacts/deferred-work.md` -- resolve item 134's deferred entry on that branch, and add the AD-7 entry with the words "spine drift".
- [ ] The three mutation probes, recorded here.

**Acceptance Criteria:**
- AC-1: Given a re-read Main book at 40%, in a sequence or in none, when its last page is saved from Home's page field, then its slice spine stays faded with its re-ink at 40% while the save is out and behind the Finish dialog.
- AC-2: Given that dialog, when **Done** is pressed, then the spine's level never falls below 40% or rises above it before the fill starts. It then only rises to the top, and fades to the finished fade. With the Book in a sequence, its segment starts from the same 40% together with the spine.
- AC-3: Given that dialog, when it is cancelled with Cancel or Esc, then the spine shows its re-ink at 100% with no transition. Given a save that fails, then it stays at 40%, and a later save of an earlier page draws that page's percentage.
- AC-4: Given a re-read at 0%, when its last page is saved, then its spine shows no re-ink and no line until the fill starts.
- AC-5: Given a first finish, a last-page start, **Mark finished** on Book detail and reduced motion, when they play, then they look as before, except that reduced motion's re-read is also held behind the dialog. Every existing leaf passes unchanged, apart from the branch in Tasks.
- AC-6: Given the whole suite, when `npm run check` runs, then it passes.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **Decided** by Oleg, 2026-12-22, in the retro: hold the spine at its old re-ink while the dialog is open. He approved this spec on 2026-12-24, with the hold left in `HomePage.tsx`, the AD-7 change made after the story, and item 134's re-read leaf reading 91%.
- **One way to do it:** give the Bookcase the held Book's id and `fromReinkPercent` when `held.reread`, and pass that percentage to `finishedLook` in place of `book.percent`. The settled re-ink has no height transition, so neither the hold nor its release animates.
- **The deferred entry has the wrong direction.** It says the moment will start from 100% after a last-page save, and asks for `fromTop: true` in item 134's re-read leaf. The retro's decision is the opposite: the spine is held at the old percentage and fills from there. So `fromTop` stays `false`, and the leaf reads 91% instead.
- **Why the leaf samples every frame:** `fillStart` reads only the fill's first keyframe, which is already 40% today. The drop is the change from the level behind the dialog, so only a record that starts before **Done** can see it.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink.md`.
- Red leaves, skipped, in `frontend/e2e/finish-moment-fade.spec.ts`: `:519` (AC-1), `:560` (AC-2), `:598` (AC-3), `:644` (AC-4). Un-skipped, each failed at its criterion.
- Today's levels from the save through **Done**, in % of the body: 40, 95.3, 0, 40, then the fill. The 0 is the gap between **Done**'s refetch and the new history entry, so the hold must cover it too.
