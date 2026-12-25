---
title: "Hold a re-read's spine at its old re-ink"
type: 'bugfix'
created: '2026-12-24'
status: 'done'
baseline_commit: '959ee38'
baseline_revision: 'aad233d101ace85ab7bc2ebed9ff2ecf23011bda'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-7, AD-24, AD-6), reconciled before the next epic: Home now also holds a re-read's slice spine at fromReinkPercent.
    evidence: |-
      The code is right (Oleg, 2026-12-22, Epic 20 retro item 135). AD-7's hold names only the pane and the segment; AD-24 and AD-6 leave the hold out of what decides the finished look. Entry in deferred-work.md.
    location: >-
      ARCHITECTURE-SPINE.md:134, :160, :525
    severity: low
  - summary: >-
      Not caused by this item: home-sequence.spec.ts:262 (Story 19.2 AC-10) is flaky at :289.
    evidence: |-
      It failed 2 of 150 runs with this item's source files reversed, at the same line. The cause wasn't found. Entry in deferred-work.md.
    location: >-
      frontend/e2e/home-sequence.spec.ts:289
    severity: low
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
- [x] `frontend/e2e/finish-moment-fade.spec.ts` -- the red-phase leaves (ATDD), seen failing first. One records the spine's level on every frame from the save to the settled fade.
- [x] `frontend/src/pages/HomePage.tsx`, `frontend/src/pages/Bookcase.tsx` -- pass the held re-read to the slice, and draw its re-ink from it -- the fix.
- [x] `frontend/e2e/finished-automate.spec.ts` -- item 134's AC-4 re-read branch also reads the level at `from`: 91% (p.300 of 330). Its comment then says the spine is held there.
- [x] `_bmad-output/implementation-artifacts/deferred-work.md` -- resolve item 134's deferred entry on that branch, and add the AD-7 entry with the words "spine drift".
- [x] The three mutation probes, recorded here.

**Acceptance Criteria:**
- AC-1: Given a re-read Main book at 40%, in a sequence or in none, when its last page is saved from Home's page field, then its slice spine stays faded with its re-ink at 40% while the save is out and behind the Finish dialog.
- AC-2: Given that dialog, when **Done** is pressed, then the spine's level never falls below 40% or rises above it before the fill starts. It then only rises to the top, and fades to the finished fade. With the Book in a sequence, its segment starts from the same 40% together with the spine.
- AC-3: Given that dialog, when it is cancelled with Cancel or Esc, then the spine shows its re-ink at 100% with no transition. Given a save that fails, then it stays at 40%, and a later save of an earlier page draws that page's percentage.
- AC-4: Given a re-read at 0%, when its last page is saved, then its spine shows no re-ink and no line until the fill starts.
- AC-5: Given a first finish, a last-page start, **Mark finished** on Book detail and reduced motion, when they play, then they look as before, except that reduced motion's re-read is also held behind the dialog. Every existing leaf passes unchanged, apart from the branch in Tasks.
- AC-6: Given the whole suite, when `npm run check` runs, then it passes.

### Review Findings

`bmad-code-review`, 2026-12-25, a new session, on `959ee38..c8edf69`. Layers: Blind Hunter (B1 to B13), Edge Case Hunter (E1 to E3), Verification Gap (no findings), Acceptance Auditor (A1, A2), Spine Check (S1 to S3); none failed. 21 findings: 5 in four patches, 5 in two deferred entries, 11 in ten rejected entries. No decision needed.

- [x] [Review][Patch] Low. AC-2's leaf doesn't pin "never rises above 40% before the fill starts": levels of 40, 95.3 in the gap after **Done**, then a fill from 95.3 pass its three level checks. The "home view fails after Done" leaf has the same hole once the view is back, though its title says it fills from 40% (B3, B4) [frontend/e2e/finish-moment-fade.spec.ts:561]
- [x] [Review][Patch] Low. The new comment in `spineMoment` sits on a branch a held re-read never takes: its `book.finished` is already true, and while Home holds it there is no moment (`own` is `null`) (B8) [frontend/src/lib/useFinishMoment.ts:276]
- [x] [Review][Patch] Low. `Hold`'s own doc still names only the segment and the pane, and the last-page-start branch of `held` explains only the pane, though both now also place a re-read's spine (B9) [frontend/src/pages/HomePage.tsx:89]
- [x] [Review][Patch] Low. `recordSpineLevels` skips a frame in which the spine isn't in the page, and its comment doesn't say so (B6) [frontend/e2e/finish-moment.ts:393]
- [x] [Review][Defer] Low. Spine drift (AD-7, AD-24, AD-6), reconciled before the next epic: the spine leaves out the hold of a re-read's slice spine (S1, S2, S3) [ARCHITECTURE-SPINE.md:134, :160, :525] — deferred: the code is right; the build's `deferred-work.md` entry already covers all three, so no second entry was added.
- [x] [Review][Defer] Low. The planning docs leave the hold out too: `EXPERIENCE.md:591` says "only the segment waits", and `epics.md` AR96 holds only the pane and the segment, while AR102 says "Only the finish moment overrides it" (B1, B2) [EXPERIENCE.md:591, epics.md:287, :293] — deferred: the fix edits other specs; it fits the planned `docs:` commit.

The patches, 2026-12-25: both leaves read the fill's start (`fillStart`, 40% of the body within 3px), and AC-2's also reads `[40]` in the gap after **Done**; the other three change comments only. Item 135's 11 leaves passed 33 of 33 (`--repeat-each 3`). Probes, each an edit reversed by hand, the sources' checksums matching afterwards: a re-read's moment started from `fromPercent` failed both leaves at the fill's start (55 of 55px), after the gap check had passed; with the spine also at 100% in the gap, AC-2 failed at "in the gap after Done" (`[40, 96.4]`).

Full check after the patches, 2026-12-25: `caffeinate -i npm run check` from the repo root, exit 0 — pytest 3,133 passed, unit 545 passed, e2e 1,338 passed, smoke ok.

CI: run 51747205622 on c8edf69 passed (2026-12-25). It includes this spec's commits (`aad233d`, `c8edf69`), not the review's patches.

Rejected:
- `low` The last page sent again before the Finish dialog has loaded, with that second save failing, releases the hold, so the spine shows 100% and **Done** drops to 40% (E1) — real from the code, but it needs a second save in the time one local view loads, and that save failing; the fix adds a branch.
- `low` An earlier page saved before the Finish dialog has loaded leaves the spine held (E2) — real, but in the same short window; Cancel releases it, and the fix adds a callback.
- `low` If the same re-read is made Main again after **Done**, before Home's first successful refetch, its spine stays at the old re-ink until the history entry changes (E3, A1) — real from the code, and the window is longer when that refetch fails. It still needs another tab or an agent to restart the Book just finished; the segment does the same, and the fix adds a guard.
- `low` No spine leaf for Cancel or a failed save in no sequence, or for a Finish dialog that can't load (A2) — `heldReink` doesn't read the sequence, and that dialog closes through the `cancelFinish` that AC-3 reads.
- `low` No leaf for a **Done** that fails (B5) — nothing on that path touches the hold: `FinishDialog` calls neither `onCancel` nor `navigate`.
- `low` `recordSpineLevels` can't tell "no fill" from a wrong color (B7) — both lookups are by constants in the same list, and probe 7 failed the leaf that rests on zeros; a check in the helper is new surface.
- `low` Item 134's 91% read has little margin (B10) — the comment gives both distances, and probe 5 failed it by 2.8px.
- `low` Item 134's AC-4 title doesn't name the start level (B11) — the first finish shares that title, which the Boundaries keep; the assertion's own message says "from, at 91%".
- `low` The frontmatter has two baselines (B12) — the fix edits this spec.
- `low` The ATDD notes cite old lines and call the leaves skipped (B13) — the fix edits this spec.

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

### Mutation probes

2026-12-24. Each edit was made alone, with the SPA rebuilt, run against the item 134 and item 135 leaves (19), and reversed by hand. The sources' checksums matched afterwards.

1. **The spine's hold taken out** (`HomePage.tsx`, `heldReink` always `null`): 8 failed, all of item 135's leaves. AC-1 failed at the level while the save is out, AC-3, AC-4 and the reduced-motion leaf at the level behind the dialog, and AC-2 on the drop `40, 95.3, 0, 40, …`.
2. **The hold kept only while there is a Main book, so not after Done** (`heldReink` also needs `mainBook !== null`): 3 failed. AC-2 recorded `40, 0, 40, …`; "saved again after Cancel" and "a finished Side read started at its last page" failed on the same gap.
3. **The hold not released on Cancel** (`setHold(null)` taken out of `cancelFinish`): 2 failed, AC-3 at "Cancel" and "saved again after Cancel".
4. Extra: **the hold not released when the Finish dialog is dropped** (the `else setHold(null)` after a last-page save taken out): 1 failed, "a last-page save that lands behind another dialog", still at 40%.
5. Extra, for item 134's changed branch: **a re-read's moment started from `fromPercent`** (`useFinishMoment.ts`): 1 failed, that branch, 2.8px above 91%.

2026-12-24, after the build's review: three more leaves in the "(build)" describe, each shown to fail with its break. Same method, run against item 135's 11 leaves.

6. **The hand-off left out of the spine's hold** (`HomePage.tsx`, `heldReink` also needs `handed === null`): 1 failed, "when the home view fails after Done", which recorded 95.3 after 40.
7. **The id guard dropped** (`Bookcase.tsx`, any Book takes `heldReink.percent`): 1 failed, "another finished spine in the slice", at 40% with a 2px line.
8. **A first finish held too** (`held !== null` in place of `held?.reread`): 1 failed, "a first finish's spine is not held", at 40% with a 2px line.

## Review Triage Log

### 2026-12-25 — Review pass
- verdicts: 22 findings — high 0, medium 3, low 17, false 2, maybe-false 0
- findings:
  - `[low]` `[reject]` (blind) The spine stays at the old level if another tab makes the same Book Main again after **Done**, before Home's first refetch — real from the code (`landedElsewhere` needs another Book, the moment needs no Main book), but it needs a start in another tab within that one refetch. The segment already does this, and the fix adds a branch to the hand-off.
  - `[low]` `[patch]` (blind) Two build leaves pass even if the spine never fills — fixed: both also assert a level above 100.
  - `[low]` `[patch]` (blind) The reduced-motion leaf can't see the gap after **Done** — fixed: it presses **Done** through `doneWithAGap` and reads `[40]` in the gap.
  - `[low]` `[reject]` (blind) No spine leaf for a Finish dialog that can't load — it closes through the same `cancelFinish` that AC-3 reads, and `home-sequence.spec.ts` reads the segment's release from the same hold on that path ("can't open").
  - `[low]` `[patch]` (blind) Comments in `finishedLook.ts` and `useFinishMoment.ts` leave the hold out — fixed.
  - `[low]` `[patch]` (blind) The `heldReink` comments name only one end of the hold — fixed in `Bookcase.tsx`: it also ends when no finish follows.
  - `[low]` `[patch]` (blind) The 91% read has little margin and doesn't say so — 1px was tried and failed 4 of 4 (it reads 1.18px low), so 2px stays, and the comment now gives both distances. Probe 5 shows that 2px still catches the wrong start.
  - `[low]` `[reject]` (blind) The spec records no passing full check — the fix edits this build's spec; recorded below under Verification.
  - `[low]` `[reject]` (blind) The ATDD notes still call the leaves skipped — the fix edits this build's spec, and the checklist is the red phase's record as it stood.
  - `[false]` `[reject]` (edge) With the Finish dialog open, another tab's change to the re-read leaves the spine at the old re-ink until Cancel — it does, by design: the frozen intent ends the spine's hold with the segment's, which AD-7 keeps "whatever the refetched views say".
  - `[low]` `[reject]` (edge) Another tab restarts the same re-read after **Done** — the first row's defect.
  - `[low]` `[reject]` (edge) An earlier page saved before the Finish dialog has loaded leaves the spine held — real, but it takes a second save in the time one local `book` view loads, and Cancel releases it. The segment does the same; the fix adds a guard.
  - `[medium]` `[patch]` (verification-gap) No leaf reads a held re-read's spine when the home view fails after **Done** — fixed: a leaf added, shown to fail with the hand-off left out (probe 6).
  - `[medium]` `[patch]` (verification-gap) Nothing checks that only the held Book's spine takes the held percentage — fixed: a leaf added, shown to fail with the id guard dropped (probe 7).
  - `[medium]` `[patch]` (verification-gap) Nothing checks that a first finish's spine isn't held — fixed: a leaf added, shown to fail with `held !== null` (probe 8).
  - `[low]` `[reject]` (intent) The dropped-dialog leaf uses only the Start dialog — the Pause dialog and a changed Main book take the same `else setHold(null)`, which probe 4 covers.
  - `[low]` `[reject]` (intent) In no sequence, Cancel, a failed save and the every-frame **Done** record aren't read — `heldReink` doesn't read the sequence, and AC-1 and item 134's branch read the hold there.
  - `[low]` `[reject]` (intent) The marker, place, popover, card cover and numbers aren't asserted during the hold — none of them reads `heldReink`, and the leaves check the spine's name.
  - `[low]` `[patch]` (intent) The hand-off branch has no spine leaf — probe 6's leaf covers it. From **Mark finished**, AC-13 and AC-15 read the start at 40%.
  - `[false]` `[reject]` (intent) No later passing `npm run check` — there were two before the patches and one after, below.
  - `[low]` `[defer]` (spine) AD-7's hold leaves out the slice spine — spine drift, already in `deferred-work.md`.
  - `[low]` `[defer]` (spine) AD-24 and AD-6 leave out the hold too, and the drift entry didn't name them — spine drift; both added to that entry.

## Auto Run Result

Status: in-review

- **Change:** while Home holds a re-read's finish, its slice spine is drawn with its re-ink at `fromReinkPercent`, from the same `held` value as the segment. So **Done** fills from there, with no jump to 100% behind the dialog and no drop. A first finish isn't held.
- **Files:**
  - `frontend/src/pages/HomePage.tsx` -- passes the held re-read to the slice as `heldReink`.
  - `frontend/src/pages/Bookcase.tsx` -- gives the held percentage to `finishedLook` for that Book only.
  - `frontend/src/lib/finishedLook.ts`, `frontend/src/lib/useFinishMoment.ts` -- comments only.
  - `frontend/e2e/finish-moment-fade.spec.ts` -- the four ATDD leaves un-skipped; seven build leaves added: saved again after Cancel, a dropped dialog, a last-page start, reduced motion, the home view failing after **Done**, another finished spine, and a first finish.
  - `frontend/e2e/finished-automate.spec.ts` -- item 134's AC-4 re-read branch also reads 91% at `from`.
  - `_bmad-output/implementation-artifacts/deferred-work.md` -- item 134's entry resolved; the spine drift and the flaky leaf added.
- **Test helpers:** the build added none. `recordSpineLevels` and `spineLevels` are the ATDD step's.
- **Review:** 22 findings: 9 patched (3 medium, 6 low), 2 deferred (spine drift), 11 rejected with reasons in the triage log.
- **Follow-up review recommended:** false. The three medium patches are test leaves, each shown to fail with its break, so no unverified risk is left to name.
- **Verification:** the ATDD red run; eight mutation probes; `npm run check`:
  - first run (build subagent): exit 1, on the flaky `home-sequence.spec.ts:262` alone;
  - second run (build subagent): exit 0;
  - third run (before the review patches): exit 0, pytest 3,133 and e2e 1,335 passed;
  - fourth run (2026-12-25, on the final code): exit 0, pytest 3,133 and e2e 1,338 passed, smoke ok.
- **Residual risk:**
  - `home-sequence.spec.ts:262` is flaky without this change too, and can turn a check or CI red.
  - If another tab makes the same re-read Main again after **Done**, before Home's first refetch, its spine stays at the old level until the history entry changes, as its segment already does.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
