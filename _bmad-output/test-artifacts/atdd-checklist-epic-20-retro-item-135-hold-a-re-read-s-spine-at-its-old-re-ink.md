---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-24'
storyId: 'epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink'
storyKey: 'epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink'
storyFile: '_bmad-output/implementation-artifacts/spec-epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink.md'
generatedTestFiles:
  - 'frontend/e2e/finish-moment-fade.spec.ts (new describe block "Epic 20 retro item 135 …", 4 skipped leaves; no existing leaf changed)'
  - 'frontend/e2e/finish-moment.ts (new helpers recordSpineLevels and spineLevels)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-epic-20-retro-item-135-hold-a-re-read-s-spine-at-its-old-re-ink.md'
  - '_bmad-output/implementation-artifacts/epic-20-retro-2026-12-22.md (E20-R2, action item 135)'
  - '_bmad-output/test-artifacts/atdd-checklist-epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine-at-100.md (format)'
  - '_bmad/tea/config.yaml, _bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'frontend/src/pages/HomePage.tsx, Bookcase.tsx, Bookcase.module.css; frontend/src/lib/useFinishMoment.ts, finishedLook.ts; frontend/src/components/PageField.tsx, FinishDialog.tsx, SequenceBar.tsx'
  - 'frontend/e2e/finish-moment-fade.spec.ts, finish-moment-follow-ups.spec.ts, finished-automate.spec.ts, home-sequence.spec.ts, finish-moment.ts, sequence-bar.ts, bookcase.ts, library.ts'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given a re-read Main book at 40%, in a sequence or in none, when its last page is saved from Home''s page field, then its slice spine stays faded with its re-ink at 40% while the save is out and behind the Finish dialog.' }
  - { id: AC-2, idSource: supplied, text: 'Given that dialog, when **Done** is pressed, then the spine''s level never falls below 40% or rises above it before the fill starts. It then only rises to the top, and fades to the finished fade. With the Book in a sequence, its segment starts from the same 40% together with the spine.' }
  - { id: AC-3, idSource: supplied, text: 'Given that dialog, when it is cancelled with Cancel or Esc, then the spine shows its re-ink at 100% with no transition. Given a save that fails, then it stays at 40%, and a later save of an earlier page draws that page''s percentage.' }
  - { id: AC-4, idSource: supplied, text: 'Given a re-read at 0%, when its last page is saved, then its spine shows no re-ink and no line until the fill starts.' }
  - { id: AC-5, idSource: supplied, text: 'Given a first finish, a last-page start, **Mark finished** on Book detail and reduced motion, when they play, then they look as before, except that reduced motion''s re-read is also held behind the dialog. Every existing leaf passes unchanged, apart from the branch in Tasks.' }
  - { id: AC-6, idSource: supplied, text: 'Given the whole suite, when `npm run check` runs, then it passes.' }
---

# ATDD Checklist: Epic 20 retro item 135, hold a re-read's spine at its old re-ink

## Preflight

- **Branch:** `master` at `959ee38`, clean at the start except this spec, written in this session from the retro's item and approved by Oleg (2026-12-24). This run changed no git state.
- **Stack:** `fullstack`. Playwright (Chromium only) is in place.
- **Story:** a standalone spec through the story pipeline, status `ready-for-dev`. Criteria AC-1 to AC-6 are used as supplied.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Generation Mode

AI generation, sequential, in this session: four e2e leaves. No recording was needed, since every locator already ships. No knowledge file was read; the suite's own leaves and helpers set the patterns.

## Test Strategy

| AC | Level | Priority | Test in `finish-moment-fade.spec.ts` | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | E2E | P0 | `:519`, new, skipped | With the save still out and the view at 100%, the only level recorded is 40%. Then: behind the dialog, with its 2px line; the same for a Book in no sequence. |
| AC-2 | E2E | P0 | `:560`, new, skipped | From the save to the settled fade, the level drops once, to 0, at the fade. Then: it starts at 40% and passes the body's top; one fill and one fade each for spine and segment, the segment from 40%, together. |
| AC-3 | E2E | P1 | `:598`, new, skipped | While the dialog is open the only level is 40%. Then: one step to the full re-ink on Cancel and on Esc, with no motion; a failed save stays at 40%; a later save of p.120 draws 50%. |
| AC-4 | E2E | P1 | `:644`, new, skipped | Behind the dialog every frame has no full color and no line. Then: on **Done** it fills from the plank and drops only at the fade. |
| AC-5 | Existing leaves | — | none | The finish-moment, finished-spine and Home sequence leaves stay as they are, except item 134's AC-4 re-read branch. |
| AC-6 | Command | — | none | `npm run check`. |

AC-5 and AC-6 have no red leaf: they ask that nothing else changes, so a leaf for them would pass today.

**Left to the build or the automate step:** the last-page start's gap after **Done** (100% until it fills), a second save after Cancel (held at 100%), a Finish dialog dropped because another dialog is open, and reduced motion behind the dialog.

## Helper probes

Added to `finish-moment.ts`:

- `recordSpineLevels` (read back with `spineLevels`): on every frame, the height of the spine's full color as a percentage of its body, the line's width, whether a dialog is open, and the spine's name. It reads boxes because the Finish dialog's backdrop covers the spine, so `spineColumn`'s pixels can't be used there.
  - **Input:** a `page.setContent` spine whose body is 100px high, with a 40% content-box fill and a 2px line, at 1280×1000, light, no forced colors, device scale 1, as the leaves run.
  - **Returned, as expected:** 40 with line 2, then 41 after one more px; the dialog opening and closing; line 0 once the border went; and a 300 ms height transition as more than 5 steps, ending at 90.
  - **Refused:** a fill in `rgb(1, 2, 4)` when asked for `rgb(1, 2, 3)`: level 0, line 0.
  - **Command:** `npx playwright test e2e/item-135-helper.probe.spec.ts`, 1 passed; removed with `rm`. The helper hasn't changed since.

`levelsOf`, local to the spec, only drops repeats from a record.

Reused unchanged, so not probed: `ringed`, `timedMotions`, `motions`, `twoFrames` (finish-moment.ts); `fadedFill` (finished.ts); `segmentMotions`, `savePage`, `finishDialog`, `doneWithAGap`, `sequencePane` (sequence-bar.ts); `holdRoute`, `routeCouldntSave` (library.ts); `sliceSpine`, `mainBookCard` (home.ts).

Render-before-read: checked for the four leaves. Each starts its record after a web-first `toHaveAccessibleName` on the spine, and reads it after a web-first wait on the dialog, the spine's name, the ring or the failure line, plus two frames. No leaf needed a fix.

Storage keys: no new localStorage key.

## TDD Red Phase

- **Red run** (2026-12-24, SPA built from `959ee38`): a throwaway un-skipped copy, `e2e/item-135.probe.spec.ts`. All four failed at their criterion:
  - AC-1, "while the save is out": expected `[40]`, received `[40, 95.3]`.
  - AC-2: `[40, 95.3, 0, 40, 51.6, …, 290.9, 0]`, expected one drop. The 0 before the second 40 is the gap between **Done**'s refetch and the new history entry, held open by `doneWithAGap`.
  - AC-3, "Cancel": expected `[40]` behind the dialog, received `[95.3]`.
  - AC-4, "behind the dialog": expected no color and no line, received 95.3 with a 2px line.
- **The leaves can pass:** a trial fix along the spec's "One way to do it" passed all four, 12 of 12 with `--repeat-each 3`. It was then reversed by the same edits, and both source files' checksums match. It isn't part of this step's output, and the build starts from unchanged sources.
- **The files themselves:** `finish-moment-fade.spec.ts`, `finish-moment.spec.ts`, `finish-moment-follow-ups.spec.ts` and `finished-automate.spec.ts`: 40 passed, 4 skipped. `npm run check:api` ends with 545 unit tests passed.
- **Tree:** both probe files were removed with `rm`.
- **Not run:** the full `npm run check` (AC-6), the mutation probes, and the existing leaves against the trial fix. Those are the build's.

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for holding a re-read's spine at its old re-ink (epic 20 retro item 135)`.
2. `bmad-build-auto` with the spec: fix it, un-skip the four leaves, update item 134's AC-4 re-read branch, handle the two `deferred-work.md` entries, run the three probes and record them in the spec, and run the full check.
3. `bmad-code-review` in a new session, then `bmad-testarch-automate`.

## Automate

- 2026-12-25, `bmad-testarch-automate`: three leaves were added in `finish-moment-fade.spec.ts`'s item 135 automate describe; no helper was added. The cases left to the build or this step are all covered by the build's leaves. See `automation-summary.md`.
