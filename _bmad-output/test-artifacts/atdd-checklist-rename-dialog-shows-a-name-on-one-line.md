---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-23'
storyId: 'rename-dialog-shows-a-name-on-one-line'
storyKey: 'rename-dialog-shows-a-name-on-one-line'
storyFile: '_bmad-output/implementation-artifacts/spec-rename-dialog-shows-a-name-on-one-line.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-rename-dialog-shows-a-name-on-one-line.md'
generatedTestFiles:
  - 'frontend/e2e/agent-sequences-automate.spec.ts (two leaves in a new describe, skipped until the build)'
acceptanceCriteria:
  - { id: 'AC-1', idSource: 'supplied', text: 'Given a sequence an agent named "Systems\n\nand services", when Rename opens, then Name reads "Systems and services", selected.' }
  - { id: 'AC-2', idSource: 'supplied', text: 'Given that dialog, when it is saved unchanged, then nothing is sent and it closes; when "!" is typed and it is saved, then the stored name is "Systems and services!".' }
  - { id: 'AC-3', idSource: 'supplied', text: 'Given the whole suite, when npm run check runs, then it passes, with every existing Rename leaf unchanged.' }
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-rename-dialog-shows-a-name-on-one-line.md'
  - '_bmad-output/implementation-artifacts/deferred-work.md (Deferred from: automate of spec-19-4)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - '.claude/skills/bmad-testarch-atdd/resources/knowledge/test-quality.md (in part)'
  - 'frontend/src/components/SequenceNameDialog.tsx, frontend/e2e/agent-sequences-automate.spec.ts, frontend/e2e/sequences.ts, frontend/e2e/sequences.spec.ts'
---

# ATDD Checklist: the Rename dialog shows a sequence name on one line

## Preflight

- **Branch:** `master` at `b9a6ba9`, clean. The spec is approved and `ready-for-dev`.
- **Stack:** fullstack; this change is frontend only, in one component. No API leaf: the server and the agent tools don't change.
- **Config:** `tea_use_playwright_utils: false`. No Pact. The leaves were written inline, without worker subagents or a recording: two leaves on UI that already ships.

## Test Strategy

| AC | Level | Priority | Test | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | E2E | P1 | `agent-sequences-automate.spec.ts:189`, new (skipped until the build) | **Name** has the value "Systems and services". Then: focused, and selected from 0 to its end. |
| AC-2 | E2E | P1 | `agent-sequences-automate.spec.ts:205`, new (skipped until the build) | After "!" and Enter, the stored name is "Systems and services!". Then: the dialog is gone, the card shows the name, one request. Then the matrix's third row: "A\t  B" opens as "A B", and saving it sends nothing. |
| AC-2, saved unchanged | E2E | P2 | `agent-sequences-automate.spec.ts:153`, existing | Enter on the untouched "Systems\n\nand services" sends nothing. Green today; it must stay green, unedited. |
| AC-3 | Command | — | none | `npm run check`. |

The matrix's "Plain name" row is `sequences.spec.ts:258` (AC-15), existing.

**The "!" goes at the end.** The field opens selected, so a bare "!" would replace the whole name. The leaf presses ArrowRight first. End doesn't move the caret on a Mac (found by the probe below).

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert. It changes what "unchanged" is measured against, which `agent-sequences-automate.spec.ts:153` guards: a fix that collapses the field's text but still compares with the stored name would send a rename there.

## Helper probes

- Helpers reused: `chooseCardAction`, `sequenceDialog`, `nameField`, `cardLink`, `storedSequences`, `THREE_SEQUENCES` (`sequences.ts`), `callTool` (`library.ts`), `requestsTo`, `RENAME_SEQUENCE` (`intents.ts`), `test`, `expect` (`fixtures.ts`).
- Helpers added: none. `stored` in the AC-2 leaf only maps `storedSequences` to the two agent-made names.
- Shipped numbers: none quoted.
- Helper probes: none added or changed. Three reads were probed anyway, in `e2e/rename-selection.probe.spec.ts` (removed with `rm`), run with `npx playwright test e2e/rename-selection.probe.spec.ts` under the default Desktop Chrome settings the leaves use:
  - Selection through `toHaveJSProperty`, on the shipped "Learn Rust": start 0, end 10; it refused end 9.
  - The caret key: End left the caret at 0 on macOS, so the leaf was changed to ArrowRight, which put it at 10; typing "!" then gave "Learn Rust!".
  - "A\t  B" is reached by its shown name "A B"; its field reads "A\t  B" today and is refused as "A B".
- Render before read: confirmed for both leaves. Every read is web-first or polled, except `renames` and the last `stored()`, which follow the dialog's `toHaveCount(0)`.
- Storage keys: no new localStorage key.

## TDD Red Phase

- **Red run** (2026-12-23, after the probes passed): a throwaway un-skipped copy (`e2e/rename-red.probe.spec.ts`, removed with `rm`). 5 passed, 2 failed, each at its first criterion assertion:
  - AC-1: expected "Systems and services", received "Systemsand services".
  - AC-2: expected "Systems and services!", received "Systemsand services!".
- **Not seen red:** AC-2's tab half comes after that first failure, so the red run didn't reach it. The probe shows its field reads "A\t  B" today.
- **The file itself:** 5 passed, 2 skipped. Prettier, oxlint and `tsc -b` are clean. `npm run check` was not run in this step.

## Implementation checklist (for `bmad-build-auto`)

- [x] Un-skip both leaves; see them red. (done: frontend/e2e/agent-sequences-automate.spec.ts:192, :237, live and green; seen red in the Red run above)
- [x] `frontend/src/components/SequenceNameDialog.tsx:30`: `before` is `renaming.name` with each run of white space as one space. The field's first value and the "unchanged" check already read `before`. (done: frontend/e2e/agent-sequences-automate.spec.ts:192)
- [x] Choose the white space to collapse with care: HTML collapses spaces, tabs and line breaks, but not a no-break space, which JavaScript's `\s` also matches. `/[ \t\n\r\f]+/g` matches what the card shows. (done: frontend/e2e/agent-sequences-automate.spec.ts:219, a no-break space stays; the code leaves `\f` out, because Chromium draws it, by the build's measurement)
- [x] Update the comments on `before` and on the component, which say "as it was when the dialog opened". (done: SequenceNameDialog.tsx, both comments, read)
- [x] Mutation probe: compare with `renaming.name` instead of `before`, see `:153` and AC-2's tab half fail, then revert that same edit by hand. (done: frontend/e2e/agent-sequences-automate.spec.ts:156, :237 and :275 failed on it in the automate run)
- [x] Leave every existing Rename leaf unchanged. (done: git diff ecd9b82^ HEAD changes no existing Rename leaf)
- [x] `npm run check`, awake. (done: exit 0 in the automate run, 1,317 e2e)

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for showing a sequence name on one line in the Rename dialog`.
2. `bmad-build-auto` with the spec.
3. `bmad-code-review` in a new session (it adds the `resolved:` line to `deferred-work.md`), then `bmad-testarch-automate`.
