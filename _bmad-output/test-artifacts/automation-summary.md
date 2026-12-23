---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-23'
storyId: 'set-as-up-next-drops-its-line-when-overtaken'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-set-as-up-next-drops-its-line-when-overtaken.md (Intent, matrix, ACs, Review Findings with its Rejected list, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-set-as-up-next-drops-its-line-when-overtaken.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - knowledge, the openings only (principles, not the code examples): test-levels-framework, test-priorities-matrix, data-factories, selective-testing, ci-burn-in
---

# Automation Summary: Set as Up next drops its line when another tab overtakes it

## Step 1: Preflight and context

- **HEAD gate:** a standalone spec with no `development_status` key. Its frontmatter at HEAD reads `status: 'done'` (review commit `54694a2`), and the working tree was clean.
- **Session:** this run followed the code review in the same session. It re-ran every result it relies on.
- **Stack:** fullstack (React + Vite with Playwright, Python with pytest). The spec changes one frontend hook and what feeds it, so everything here is E2E.
- **Mode:** BMad-integrated, from the spec, its ATDD checklist and the review's findings.
- **Config:** `tea_use_playwright_utils: false`. `tea_use_pactjs_utils: false`, and nothing here concerns a contract.
- **Browser exploration:** skipped. `playwright-cli` isn't installed, and the page already has helpers and leaves to work from.

## Step 2: Targets and coverage plan

**Already covered** in `frontend/e2e/up-next-fill-automate.spec.ts` unless said (no new leaf):
- **AC-1:** `:307` (overtaken, then the later change), `:417` (the same, the view a tick late), `:361` (a parked Book started and paused elsewhere), `:272` (a parked Book overtaken by another).
- **AC-2:** `:344` (the view a tick late); the plain press in `set-up-next.spec.ts:84` and `up-next-fill.spec.ts:117`.
- **The button gone from the overtaken view:** `:454`, two cases. **A failed refetch:** `:388`.
- **A refused press:** `set-up-next.spec.ts:116`, `:378`.

**Added:**

| Target | Level | Priority | Why it was open | Leaf |
|---|---|---|---|---|
| Focus the person moved while the press was out stays there, though the overtaken view has no button | E2E | P2 | The review's fix moves focus only if it fell to the page body. No leaf had focus anywhere else. | `:480` |
| An overtaken press whose button is still there moves no focus, even when nothing has it | E2E | P2 | The same fix acts only if the button is gone. No leaf had the button there and focus nowhere. | `:505` |
| A press whose view is in says its line, though a later fetch of the Book fails before Home's view is in | E2E | P2 | The build fixed this in its own review and named it as a residual risk with no leaf. | `:528` |

**Not added:** the cases the review rejected as too rare (a clock that steps back, two more intents during the refetch, a second change while another view loads); Mark as Side read and Pause, which are open in `deferred-work.md`; any pytest leaf (the server doesn't change).

## Step 3: Generation

- **Execution mode:** `auto`, which resolves to `subagent` here. Generated in this session instead, sequentially: three leaves in one existing file, so a worker's hand-off would have cost more than it saved. No API or backend candidate.

## Step 3C: Aggregation and helpers

- **Helpers reused:** `detailButton`, `failView`, `holdRoute`, `refocusWindow`, `statusSeen`, `watchStatus` (`library.ts`), `HOME_VIEW` (`sequence-bar.ts`), `sendIntent`, `SET_UP_NEXT`, `START_READING` (`intents.ts`), `twoFrames` (`finish-moment.ts`), `PROGRAMMING`, `STRATEGY` (`sequences.ts`), `test`, `expect` (`fixtures.ts`), and the spec's own `setUpNext`, `PARKED`, `REPLACES`.
- **Helpers added:** none.

## Step 4: Validation and summary

**Runs** (2026-12-23):
- `up-next-fill-automate.spec.ts`: 19 leaves, 57 of 57 passed with `--repeat-each 3`. Prettier, oxlint and `tsc -b` are clean.
- **Probe 1**, the settle moves focus whenever the button is gone: only `:480` failed.
- **Probe 2**, the settle moves focus whenever focus is on the body: only `:505` failed.
- **Probe 3**, a failed fetch makes the view on the page count as old: `:528` and `:388` failed.
- **Probe 4**, the ATDD checklist's: the press settles as soon as it resolves. `:344` failed 3 of 3 and `:272` 1 of 3.
- Each probe was an edit reversed at once; `shasum -c` matched both files afterwards.
- **Full check:** `caffeinate -i npm run check` from the repo root, exit 0: pytest 3,133 passed, unit 545 passed, e2e 1,327 passed (1,324 before, plus these three), smoke ok.

**Quality:** no waits; each leaf has its own library folder; other tabs act through the API, not the UI. No production defect found.

**ATDD checklist:** every line is ticked; 0 `[ ]` lines remain.
