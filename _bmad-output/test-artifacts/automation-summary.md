---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-26'
storyId: '21.2'
storyKey: '21-2-make-and-read-card-notes-on-my-phone'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-21-2-make-and-read-card-notes-on-my-phone.md
  - _bmad-output/test-artifacts/atdd-checklist-21-2-make-and-read-card-notes-on-my-phone.md
  - _bmad-output/implementation-artifacts/deferred-work.md
  - _bmad/tea/config.yaml
---

# Automation Summary: Story 21.2, make and read card notes on my phone

## Step 1: Preflight and context

- **HEAD gate:** `21-2-make-and-read-card-notes-on-my-phone: done` at HEAD (`90f6cbc`), and the working tree was clean.
- **Session:** this run followed the code review in the same session. It re-ran every result it relies on.
- **Stack:** fullstack (React + Vite with Playwright, Python with pytest). The story changes only the frontend.
- **Mode:** BMad-integrated. `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`.
- **Knowledge fragments:** none loaded in this run. The leaves follow the story's existing phone specs.
- **Browser exploration:** skipped. The phone specs already have helpers and leaves to work from.

## Step 2: Targets and coverage plan

**Already covered** (no new leaf): AC-1 to AC-15, by the 15 ATDD leaves (`phone-card-note`, `phone-card-notes`, `phone-pile`) and the 17 leaves that the build and the review put in `phone-card-note-follow-ups.spec.ts`.

**Added**, six leaves in `frontend/e2e/phone-card-note-follow-ups.spec.ts` (all E2E: they are about focus, history, layout and scrolling):

| Target | Priority | Why it was open |
|---|---|---|
| Enter in Page (the keyboard's Go) refuses, then saves once | P1 | **Cancel** is now the form's first button, and no phone leaf pressed Enter |
| Back over the delete dialog closes only that dialog; Save note stores the edit | P1 | The leaves closed that dialog with Cancel, and none saved an edit on the phone |
| Card notes tapped in the bar where it already is, with the pile open | P1 | The review probed it and left no leaf |
| Leaving through the history with the pile or the card note open | P1 | No leaf checked that nothing stays inert or locked on this way out |
| A pile opened on the desktop layout, in a shrunk window | P2 | The phone styles of that form lost their leaf when the phone's pile got its own form |
| A link in More with Ctrl or Cmd | P2 | Deferred by the review; that entry is now resolved |

**Not added:** focus on the bar when the window grows past the layout (rejected twice as rare, and the A34 never does it); the real keyboard and Android's Back (Oleg's A34 checks, passed 2026-12-26); any API or pytest leaf (no server change).

## Step 3: Generation

- **Execution mode:** `auto`, which resolves to `subagent` here. Generated in this session instead, sequentially: six leaves in one file.

## Step 3C: Aggregation and helpers

- **Helpers reused:** the spec's own, plus `historyPlace`, `moreSheet` and `openMore` (`phone.ts`) and `viewButton` (`card-note-boxes.ts`).
- **Helpers added or changed:** none.

## Step 4: Validation and summary

**Runs** (2026-12-26):
- The six leaves: 30 of 30 passed with `--repeat-each=5`. Prettier and `tsc -b` are clean.
- **Mutations**, each reverted at once. These failed a leaf: Cancel as a submit button; Save note as a plain button; Back in the delete dialog closing the panel too; `inert` left after the pile; the desktop pile not laid out as a column on the phone; that pile letting Tab out; More closing on a modifier press.
- One mutation passed: with `leavePile()` removed from the bar's links, the pile still closes when Card notes is tapped where it already is. That leaf guards the `inert` cleanup, whose mutation it failed; AC-12's leaf is the one written for `leavePile()`.
- **Full check:** `caffeinate -i npm run check` from the repo root exited 0: pytest 3,133 passed, unit 549 passed, e2e 1,425 passed (1,419 before, plus these six), smoke ok.

**Production defects found:** none, and no production file changed.

**ATDD checklist:** it has no checkbox lines, so 0 `[ ]` remain. Its six green-phase follow-ups each name what covers them.

**Still open:** three Story 21.1 leaves in `phone-follow-ups.spec.ts` fail in CI on Linux (`deferred-work.md`), so CI is expected to stay red after a push.

**Next:** Story 21.3. Epic 21 has two stories left, so no epic step is due.
