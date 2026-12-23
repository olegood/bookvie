---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-23'
storyId: 'remove-from-sequence-says-a-finish-can-still-replace-up-next'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-remove-from-sequence-says-a-finish-can-still-replace-up-next.md (Intent, Boundaries, ACs, Review Findings with its Rejected list)
  - _bmad-output/implementation-artifacts/spec-epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools.md
  - _bmad-output/test-artifacts/atdd-checklist-remove-from-sequence-says-a-finish-can-still-replace-up-next.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one", its pytest half)
  - frontend/playwright.config.ts, backend/tests/conftest.py
  - knowledge: test-levels-framework, test-priorities-matrix, data-factories, selective-testing, ci-burn-in, test-quality
---

# Automation Summary: remove_from_sequence says a finish can still replace Up next

## Step 1: Preflight and context

- **HEAD gate:** a standalone spec with no `development_status` key. Its frontmatter at HEAD reads `status: 'done'` (review commit `f7ac9b2`), and the working tree was clean.
- **Stack:** fullstack (React + Vite with Playwright, Python with pytest). The spec changes one agent tool's description, so everything here is pytest.
- **Mode:** BMad-integrated, from the spec, its ATDD checklist and the review's findings.
- **Config:** `tea_use_playwright_utils: false`. `tea_use_pactjs_utils: false`, and there are no Pact artifacts, so the contract branch is closed.
- **Knowledge:** the six core fragments. The Playwright fragments stay closed, because no test here runs on its runner.

## Step 2: Targets and coverage plan

**Already covered** (no new leaf):
- **AC-1:** the whole text (`test_ac1_p1_…`, `SAYS`) and its ending (`test_remove_from_sequence_p1_says_…`) in `test_agent_sequence_notes.py`.
- **AC-2:** `test_agent_sequences.py` `test_ac9_p1_the_six_descriptions_are_the_storys_text`.
- **The rule itself, through the routes:** `test_filled_up_next.py:283` (a filled Book that left its sequence gives way) and its AC-4 leaves (every other Book in no sequence stays, one that left a sequence included).
- **The preview, through the tools:** `test_agent_sequences_automate.py` `test_item_126_p1_…`. It reads the replacement in `get_book`, then keeps the Book by hand, so only the kept side goes through a real finish.

**Added:**

| Target | Level | Priority | Why it was open | Leaf |
|---|---|---|---|---|
| An agent takes a filled Book out of its sequence, then the Main book is finished: replaced when left there, kept after `set_up_next` | API (MCP) | P1 | The sentence promises both outcomes to an agent, and no tool-level leaf finished the replaced side. Item 131's own warning has this leaf (`test_ac3_p1_…`). The build's triage left it to this step. | `test_agent_sequence_notes.py:131`, two cases |

**Not added:** the parked Book that stays (`STAYS` covers it at route level, and the sentence is only about a finish); any E2E leaf (no UI change).

## Step 3: Generation

- **Execution mode:** `auto`, which resolves to `subagent` here. Generated in this session instead, sequentially: one leaf in one existing file, so a worker's hand-off would have cost more than it saved. No E2E candidate.
- **Output:** written directly into `backend/tests/test_agent_sequence_notes.py`, after the spec's description leaf. The module docstring names both leaves.

## Step 3C: Aggregation and helpers

- **Helpers reused:** `McpClient`, `structured_of` (`agent_client.py`), `connect_mcp` (`conftest.py`), `assert_invariants` (`helpers.py`), `_shelf`, `_slot`, `_start`, `_finish`, `Slot` and the Book ids (`test_up_next_fill.py`).
- **Helpers added:** none.

## Step 4: Validation and summary

**Runs** (2026-12-23):
- `test_agent_sequence_notes.py`: 14 passed (12 before, plus these two cases). `ruff format` and `ruff check` are clean.
- **Probe 1**, `fill_after_finish` ignoring the finish's mark (`domain/up_next.py`): `left-there` failed.
- **Probe 2**, `fill_after_finish` ignoring the hand choice: `kept-with-set_up_next` passed. `set_up_next` also clears the finish's mark, and a Book in no sequence without the mark stays, so either is enough to keep it. Item 131's leaf pins the hand choice.
- **Probe 3**, `set_up_next` writing nothing for a Book that is already Up next: `kept-with-set_up_next` failed.
- Each probe was an edit reversed by hand; `shasum -c` matched both files afterwards.
- **Full check:** `caffeinate -i npm run check` from the repo root, exit 0: check:api, pytest 3,133 passed (3,131 before, plus these two), unit 545 passed, e2e 1,312 passed, smoke ok.

**Quality:** no waits; its own library folder per case; one subject; every state is reached through the agent tools.

**ATDD checklist:** it has no `[ ]` lines (`grep -cF '[ ]'`: 0).

**Production code:** none changed, and no defect found.

**Risks:** CI hasn't run on this spec's commits, which aren't pushed.

**Next:** this spec is through its pipeline. The next one in Oleg's run order ("#6, #5, #4, #2") can start.
