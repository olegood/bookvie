---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-20'
storyId: 'epic-19-retro-item-131'
storyKey: 'epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools.md (Intent, I/O matrix, Review Findings, Triage Log)
  - _bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - backend/bookvie/agent/{read_tools,write_tools}.py, backend/bookvie/intents/sequences.py, backend/bookvie/domain/{up_next,sequences}.py, backend/bookvie/views/shelf.py
  - backend/tests/{test_agent_sequences,test_agent_sequences_follow_ups,test_agent_sequences_automate,test_agent_sequence_notes,test_agent_read,test_sequences,test_current_sequence}.py, frontend/e2e/open-sequence.spec.ts
---

# Automation Summary: Epic 19 retro item 131, word the sequence notes in the agent tools

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`b13c67d`, the code review's commit) reads `status: 'done'`, and the tree was clean. The item has no `development_status` key; its sprint entry is a retro action item.
- **Same session as the code review.** Every result below is from this step's own runs.
- **Stack:** fullstack. **Frameworks:** Playwright (Chromium), pytest, node:test. **Mode:** BMad-Integrated.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_execution_mode: auto`. No browser exploration: the item changes no page. The generic knowledge fragments were not read; the repo's own tests set the patterns.

## Coverage plan

After the code review, every criterion and every row of the matrix has a test. Each reads one answer, or the same tools before and after one change. One path was open.

| Target | Level | Priority | Test |
|---|---|---|---|
| `get_home` and `list_catalog` between an agent's own changes: create, add, move, reorder and take out, with both no-ops. After each, the two tools agree on every Book's sequence and place, and `get_home` names the sequence Home shows, none while only the Up next Book is in one (AC-2, AC-4) | API | P1 | `test_agent_sequences_automate.py:192` |

**Scope:** selective. **Generation:** sequential, in this session, so no temp JSON was written. No browser test: the page's only change is the refusal's text, which `open-sequence.spec.ts` reads in five places.

**Considered and left out:**
- `reorder_sequence` refused, the list read again and the order redone: `test_agent_sequences.py`'s AC-5 test has it.
- The refusal's text for an extra, deleted or missing Book: one comparison and one constant message, and the tool's answer is already compared with the route's for each.
- A Book that a finish put in Up next and that is in no sequence: `test_agent_sequences_automate.py`'s item 126 test has the behavior. `deferred-work.md` has the wording for Oleg to decide.

## Files

- **Updated:** `backend/tests/test_agent_sequences_automate.py` (1 test, and a line in the docstring; no existing test changed), the ATDD checklist, this summary.
- **ATDD checklist:** its five open lines are ticked; `grep -cF '[ ]'` gives 0.
- **Production code:** none changed. **Defects found:** none.

## Helpers

- **Added:** none.
- **Reused:** `_call`, `_library`, the Books' ids, `connect_mcp`, `assert_invariants`.

## Validation

- **Mutations,** one at a time on the 512 tests of the agent, sequence, Up next and catalog modules, each undone and the files' checksums matching. The new test fails under all four, and so do earlier ones:

| Wrong behavior | Earlier tests that fail too |
|---|---|
| `list_catalog` keeps its first answer | 1 |
| a Book already in the sequence goes to its end | 3 |
| a Main book in no sequence falls back to the Up next Book's | 1 |
| `remove_from_sequence` takes the Book out of another sequence | 2 |

- ruff: clean.
- `npm run check`, 2026-12-20, twice on the final tests:
  - First run: exit 1. 7 browser tests timed out and 1,214 passed; pytest 3,124 and unit 541 passed. The Mac slept from 08:19:06 to 08:22:20 (`pmset -g log`), 23 seconds after the run started. It had started in a DarkWake with the display off, and `caffeinate -i` didn't stop that sleep.
  - Second run, awake throughout: exit 0. pytest 3,124 passed, unit 541 passed, e2e 1,221 passed, smoke ok. That is the review's counts plus this run's 1 backend test.

## Assumptions and risks

- **The check can still sleep** when it starts while the display is off (above). Epic 19 retro item 132's rule relies on `caffeinate -i` alone.

## Next

The item's sprint entry is still `open`. The open spine drift entries (AD-21 from this item among them) are due before Epic 20's first story.
