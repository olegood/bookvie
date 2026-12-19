---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-19'
storyId: '19.4'
storyKey: '19-4-build-a-sequence-with-an-agent'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-19-4-build-a-sequence-with-an-agent.md (Intent, I/O matrix, Review Findings, Triage Log, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-19-4-build-a-sequence-with-an-agent.md (criteria, Green-phase follow-ups)
  - _bmad-output/planning-artifacts/epics.md (Story 19.4, the Epic 19 gate)
  - _bmad-output/implementation-artifacts/deferred-work.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - backend/bookvie/agent/{read_tools,write_tools,tools,restore_gate}.py, intents/{answers,sequences}.py, domain/up_next.py
  - frontend/src/components/{AddToSequenceDialog,SequenceNameDialog,SequenceList}.tsx
  - backend/tests/{test_agent_sequences,test_agent_sequences_follow_ups,test_sequences,test_up_next_fill_follow_ups}.py, frontend/e2e/{agent-sequences,sequences-follow-ups,home-sequence}.spec.ts
---

# Automation Summary: Story 19.4 Build a sequence with an agent

## Preflight

- **Done at HEAD:** `sprint-status.yaml` at HEAD (`54c1f65`, the code review's commit) reads `19-4-build-a-sequence-with-an-agent: done`, and the tree was clean.
- **Same session as the code review.** Every result below is from this step's own runs.
- **Stack:** fullstack. **Frameworks:** pytest, node:test, Playwright (Chromium).
- **Mode:** BMad-Integrated.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_execution_mode: auto`. No CLI browser exploration: the pages were read from the specs and the source. The generic knowledge fragments were not read; the repo's own specs set the patterns.

## Coverage plan

The ATDD leaves, the build's tests and the review's already cover the 10 criteria, and 4 of the 5 "Green-phase follow-ups" were done by the build. Open were the fifth (a change while a dialog is open or a row is held), which the build's summary named as a candidate for this step, and what several calls in a row lead to, since each earlier test calls one tool against its route.

| Target | Level | Priority | Test |
|---|---|---|---|
| AC-4, AC-5: a plan built, reordered and read from; the finish puts its next Book in Up next | API | P1 | `test_agent_sequences_automate.py:50` |
| AC-3: a backup from before the agent's changes, restored through it; its new id is refused | API | P1 | `:90` |
| AC-4: a sequence that takes every Book of two others leaves them there, empty | API | P2 | `:121` |
| AC-7: the sequence chosen in the dialog is renamed, and another is added | E2E | P1 | `agent-sequences-automate.spec.ts:43` |
| AC-7: the agent puts the Book in the chosen sequence first | E2E | P1 | `:70` |
| AC-7: a Book added while a row is held, then dropped | E2E | P1 | `:99` |
| AC-7: Home's pane comes and goes with the Main book's sequence | E2E | P1 | `:128` |
| AC-3: a name with line breaks on the pages and in Rename | E2E | P2 | `:153` |

**Scope:** selective. **Generation:** sequential, in this session, so no temp JSON was written.

## Files

- **Added:** `backend/tests/test_agent_sequences_automate.py` (3 tests), `frontend/e2e/agent-sequences-automate.spec.ts` (5 tests).
- **Updated:** `frontend/e2e/catalog-filter.ts` and `agent-sequences.spec.ts` (one helper moved, no assertion changed), the ATDD checklist, `deferred-work.md`, this summary.
- **ATDD checklist:** all 11 open lines ticked with their tests; `grep -cF '[ ]'` gives 0.
- **Production code:** none changed.

## Helpers

- **Moved, not new:** `expectNothingSaid`, from `agent-sequences.spec.ts` to `catalog-filter.ts`, beside the `recordStatus` it reads, because the new spec needs it too.
- **Reused:** pytest: `structured_of`, `error_of` (`agent_client.py`), `confirm`, `structured`, `SetClock`, `NOW` (`restore_scene.py`), `_library`, `_seed`, `_layout` and the Books (`test_sequences.py`), `library_bytes`, `assert_invariants`. e2e: `callTool`, `detailButton` (`library.ts`), `recordStatus`, `focusWindow`, `sequencePane`, `requestsTo`, and from `sequences.ts` the Books and sequences, `sequenceDialog`, `nameField`, `chooseCardAction`, `cardLink`, `listTitles`, `bookRow`, `bookList`, `dragTo`, `beforeRow`, `linesAcross`, `storedSequences`.
- **Added:** none shared. Local to `test_agent_sequences_automate.py`: `_call`, a shorthand for `structured_of(client.call_tool(…))` with keyword arguments.

## Defect found

One, severity low: the Rename dialog runs the words of a name with line breaks together ("Systemsand services"), and saving an edit stores it that way. Only an agent can send such a name. Logged in `deferred-work.md` under "automate of spec-19-4"; the code is unchanged and no failing test is kept.

## Validation

- The new e2e spec 5 times over: 25 of 25 passed.
- **Mutations:** 11, all caught, each in a copy of the repo outside the checkout: a reorder that saves nothing; `movedFrom` grouped by sequence; an emptied sequence dropped; a fill with the last unfinished Book; a restore that keeps the current sequences; the dialog's options frozen at opening; a stale choice sent; a drag ended by a new row; Home's pane only during a finish visit; line breaks shown on the card; an unchanged name with line breaks sent.
- Prettier, `tsc`, oxlint, ruff: clean.
- `npm run check`, 2026-12-19, on the final tests: exit 0. pytest 3066 passed, unit 541 passed, e2e 1195 passed, smoke ok, none skipped. That is the review's 3063 pytest and 1190 e2e plus this run's 3 and 5.

## Assumptions and risks

- **Not tested:** two writers at the same moment (the tools add no state of their own, and `test_store_commits.py:266` covers concurrent commits), and a real Claude Code session using the six tools. The epic plans no manual check.

## Next

19.4 is Epic 19's last story. Before the next epic's first story come the Epic 19 retrospective (`bmad-retrospective`), the epic's trace and gate, and the spine reconciliation.
