---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-25'
storyId: '21.1'
storyKey: '21-1-log-a-page-from-my-phone'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-21-1-log-a-page-from-my-phone.md
  - _bmad-output/test-artifacts/atdd-checklist-21-1-log-a-page-from-my-phone.md
  - _bmad/tea/config.yaml
  - knowledge, test-priorities-matrix; the headings only of test-levels-framework, data-factories, selective-testing, ci-burn-in, fixture-architecture, network-first, playwright-cli
---

# Automation Summary: Story 21.1, log a page from my phone

## Step 1: Preflight and context

- **HEAD gate:** `21-1-log-a-page-from-my-phone: done` at HEAD (`8900dd7`), and the working tree was clean.
- **Session:** this run followed the code review in the same session. It re-ran every result it relies on.
- **Stack:** fullstack (React + Vite with Playwright, Python with pytest). The story changes only the frontend.
- **Mode:** BMad-integrated. `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`.
- **Browser exploration:** skipped. The phone specs already have helpers and leaves to work from.

## Step 2: Targets and coverage plan

**Already covered** (no new leaf): AC-1 to AC-19, by the ATDD leaves (`phone-shell`, `phone-home`, `phone-pages`, `scripts/phone-layout.test.mjs`) and the 24 leaves of `phone-follow-ups.spec.ts`.

**Added**, in `frontend/e2e/phone-messages.spec.ts` (all E2E: they are about layout, scrolling and focus):

| Target | Priority | Why it was open |
|---|---|---|
| A page is logged held sideways and over the keyboard, with Update or Enter | P1 | AC-13 logs one only at 412 × 760 |
| A refused Page in a short Card note dialog shows its message above the buttons | P1 | The review's leaf covers a failed save, not a refused field |
| A star that couldn't save, far down Catalog's List, leaves the page where it is | P1 | No leaf held the rule's limit: a far-away line scrolls nothing |
| The couldn't-save line of Edit Purpose and of the Spine popover is brought into view | P2 | No leaf for a form in the page, or for the popover |
| On the desktop, a refused and a couldn't-save page scroll nothing | P2 | The phone-only half of the rule had no leaf |
| "⋯" open while the layout grows and shrinks stays open, and one Esc closes it | P2 | AC-4's leaf covers a panel and More, not a menu with a CloseWatcher |

**Not added:** a failed save in the other dialogs with the same stuck buttons, and the Publisher and Language popups (the same code as the leaves above); Back with a filter popup open (deferred to Story 21.3); any pytest leaf (no server change).

## Step 3: Generation

- **Execution mode:** `auto`, which resolves to `subagent` here. Generated in this session instead, sequentially: six leaves in one file.

## Step 3C: Aggregation and helpers

- **Helpers reused:** from `phone.ts`, `library.ts`, `bookcase.ts`, `card-note-keys.ts`, `finish-moment.ts`, `home.ts`, `intents.ts`, `sort-direction.ts` and `fixtures.ts`.
- **Helpers added:** none shared. The spec has its own `expectAboveBar`, `scrollY`, `pageField` and `update`; the last two repeat `phone-home.spec.ts`'s local ones.
- **Helpers changed**, for the flake below: `pixelsAt` (`typeset-covers.ts`), `paintOf` and `paintShareAt` (`sequence-bar.ts`) take an optional `animations`, and `fadedPaintAt` passes `'allow'`.

## Step 4: Validation and summary

**Runs** (2026-12-25):
- The six leaves: 30 of 30 passed with `--repeat-each 5`. Prettier, oxlint and `tsc -b` are clean.
- **Probes**, each reversed afterwards: the alert rule without its limit, without `form` and without `dialog` (`announce.ts`); the scroll on the desktop too (`usableWindow.ts`); a CloseWatcher that ignores a layout change (`useCloseWatcher.ts`); a refused field focused without a scroll (`CardNotePanel.tsx`); no scroll padding for the bar (`base.css`). Each failed a leaf. The `CardNotePanel.tsx` one passed at first, because Playwright's `tap()` can scroll by itself; the leaf now touches a point, and the probe fails it.
- **Full check**, `caffeinate -i npm run check` from the repo root, three runs:
  1. Failed: `home-sequence-follow-ups.spec.ts:238`, 1 failed and 1,387 passed.
  2. Failed: `home-sequence-follow-ups.spec.ts:167`, 1 failed and 1,387 passed.
  3. After the helper change, exit 0: pytest 3,133 passed, unit 549 passed, e2e 1,388 passed (1,382 before, plus these six), smoke ok.

**The flake:** both failures were the known missing `fade` record. The tests' polling screenshot ended the running fade before the recorder saw it; the app draws the fade as it should. The two leaves passed 90 of 90 in a scratch copy with the screenshot changed, and 23 of 90 failed with it put back. After the change here, the specs that use `fadedPaintAt`, with `finish-moment-fade` and `sequence-bar`, passed 558 of 558. They also failed before the story: 24 of 180 at `74d7ae8`, 49 of 180 at `8093d36`, 57 of 180 at `8900dd7`. Why the rate rose isn't confirmed. The three `deferred-work.md` entries are resolved.

**Production defects found:** none, and no production file changed.

**ATDD checklist:** it has no checkbox lines, so 0 `[ ]` remain. Its six green-phase follow-ups each name what covers them.

**Next:** Story 21.2. Epic 21 has three stories left, so no epic step is due.
