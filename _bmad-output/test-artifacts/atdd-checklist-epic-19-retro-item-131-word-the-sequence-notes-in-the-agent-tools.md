---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-20'
storyId: 'epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools'
storyKey: 'epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools'
storyFile: '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools.md'
generatedTestFiles:
  - 'backend/tests/test_agent_sequence_notes.py (new: 2 skipped leaves with 3 cases, 1 active leaf with 4 cases)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools.md'
  - '_bmad-output/planning-artifacts/epics.md (Stories 12.2, 19.1 and 19.4, AR88, AR99, UX-DR137)'
  - '_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way.md (format and precedent)'
  - '_bmad/tea/config.yaml, _bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'backend/bookvie: agent/read_tools, agent/write_tools, intents/contract, intents/sequences, domain/up_next, views/models, views/shelf'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given the tool list, when a client reads it, then the six descriptions are the texts above, and they equal `epics.md`''s.' }
  - { id: AC-2, idSource: supplied, text: 'Given a Book already in the sequence, or one that isn''t in it, when an agent calls `add_to_sequence` or `remove_from_sequence`, then the answer is `ok` with no `movedFrom` and `library.json` is unchanged, as the descriptions say.' }
  - { id: AC-3, idSource: supplied, text: 'Given a standalone Book that a pause parked in Up next, when an agent puts it in a sequence with either tool and the Main book of another sequence with more to read is finished, then it is displaced; and with `set_up_next` on it before the finish, it stays.' }
  - { id: AC-4, idSource: supplied, text: 'Given `get_home` and `list_catalog`, when an agent calls them, then each Book carries `sequence` with its `place`, or null, and `currentSequenceId` is the Main book''s sequence, the Up next Book''s with no Main book, or null.' }
  - { id: AC-5, idSource: supplied, text: 'Given an unchanged sequence, when `reorder_sequence` leaves out or repeats a Book, then it is refused with `sequence_changed` and the new text, through the tool and the route alike, and nothing changes.' }
  - { id: AC-6, idSource: supplied, text: 'Given an open sequence changed in another tab, when Oleg moves or drops a Book, then `alert` has the new text, the new list shows, and focus follows UX-DR137.' }
  - { id: AC-7, idSource: supplied, text: 'Given the whole suite, when `npm run check` runs, then it passes.' }
---

# ATDD Checklist: Epic 19 retro item 131, word the sequence notes in the agent tools

## Preflight

- **Branch:** `master` at `3c22428`. The only change at the start was this item's new spec, written earlier in this session. This run changed no git state.
- **Stack:** `fullstack`: pytest and Playwright (Chromium only).
- **Story:** a standalone spec through the story pipeline, `ready-for-dev`. Criteria AC-1 to AC-7 are used as supplied.
- **Epic gate:** not an epic story, so the spine-drift gate doesn't apply.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Generation Mode

AI generation, sequential, in this session, with no 4A or 4B subagent (item 126 precedent). Nothing to record: no control changes. No knowledge fragment was loaded; the suite's own leaves and helpers set the patterns.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API | P1 | `test_agent_sequence_notes.py::test_ac1_p1_…`, new, skipped | the six descriptions are the spec's texts |
| AC-2 | API | P0 | none new: `test_agent_sequences.py::test_ac3_p0_…`, cases `add-already-there` and `take-out-not-in-it` | — |
| AC-3 | API, 4 cases | P1 | `test_agent_sequence_notes.py::test_ac3_p1_…`, new, active | Up next after the finish (the setup before it ships already) |
| AC-4 | API | P0 | none new: `test_sequences.py::test_ac10_p1_…`, `test_current_sequence.py::test_ac5_p0_…`, and `test_agent_read.py` (both tools equal their routes) | — |
| AC-5 | API, 2 cases | P1 | `test_agent_sequence_notes.py::test_ac5_p1_…`, new, skipped | the tool's message is the new text |
| AC-6 | E2E | P0 | none new: `open-sequence.spec.ts:375` and `:526`, through `STALE` (`:66`) | `alert` has the text |
| AC-7 | Command | — | none | `npm run check`, the build's to show |

**Why three criteria have no new leaf.** AC-2 and AC-4 say that the new sentences are true, and existing leaves already prove it. AC-6 changes one constant that two existing leaves read; a new leaf would repeat them.

**AC-3 is active, not skipped.** It passes today, because only the wording is new. `test_up_next_fill_follow_ups.py` already has the `add-to-sequence` half through the route, from a seeded state. New here: `create_sequence`, a Book that a real pause parked, the choice with `set_up_next` afterwards, and all of it through the tools.

## Notes for the build and the review

1. **`STALE` changes with the refusal,** in the same commit. Changing it in this red phase would turn two active browser leaves red on `master`.
2. **AC-1 holds the texts as literals,** against this skill's rule of reading descriptions from `epics.md`. `epics.md` and the code change in the same commit, so comparing only those two passes today. `test_agent_sequences.py::test_ac9_p1_…` and `test_agent_read.py` compare them.
3. **`_parse_descriptions` needs no change.** With "(amended 2026-12-20, Epic 19 retro item 131)" before each text, Epic 12's unbulleted lines included, it read all six.

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert. It changes words only.

## Helper probes

- **Helpers reused:** pytest: `McpClient`, `error_of`, `structured_of` (agent_client.py); `assert_invariants`, `library_bytes`, `REORDER_SEQUENCE` (helpers.py); `_post` (test_cover.py); `_shelf`, `_slot`, `_start`, `_finish`, `Slot` and the shelf's ids (test_up_next_fill.py); the fixtures `connect_mcp` and `mcp_client` (conftest.py).
- **Helpers added:** none.
- **Helper probes:** none added or changed.
- **Shipped numbers:** none quoted.
- **Storage keys:** no new localStorage key.
- **Render-before-read:** no browser leaf is new or changed.

**Probes of the leaves,** on a temporary implementation in this checkout, reverted afterwards with nothing left in `git diff`:

- The new leaves and the seven modules in the spec's Verification: 328 passed. `open-sequence.spec.ts`: 10 passed.
- One wrong rule at a time in `domain/up_next.py`, each edit reverted:

| Wrong rule | Cases of AC-3 that fail |
|---|---|
| an unchosen Book no finish put there keeps the slot, in a sequence or not | both `left-there` |
| a Book chosen by hand gives way | both `kept-with-set_up_next` |

## TDD Red Phase

2 skipped leaves (3 cases). **Red today,** in a throwaway un-skipped copy, removed with `rm`: 3 failed, 4 passed (AC-3), each failure at its first assertion.

| AC | Fails because |
|---|---|
| AC-1 | the descriptions are Story 12.2's and Story 19.4's |
| AC-5 | the message is "This sequence was changed somewhere else, so the new order wasn't saved. This is the order now." |
| AC-6 | with `STALE` new and the refusal old, `open-sequence.spec.ts:375` and `:526` fail on the `alert` text; the other 8 pass |

## Implementation checklist (for `bmad-build-auto`)

- [x] The six descriptions, in `epics.md`, `read_tools.py` and `write_tools.py` together. (AC-1) (done: backend/tests/test_agent_sequence_notes.py:95)
- [x] The refusal, in `contract.py`, `epics.md` (two places) and `EXPERIENCE.md` (two places), with `STALE` in `open-sequence.spec.ts`. (AC-5, AC-6) (done: backend/tests/test_agent_sequence_notes.py:208, frontend/e2e/open-sequence.spec.ts:375 and :526; no match for the old text outside history)
- [x] Un-skip AC-1 and AC-5, each seen failing first. (done: backend/tests/test_agent_sequence_notes.py:95, :208, no skip left; the spec's Implementation Notes record that both were seen failing in one run)
- [x] `deferred-work.md`: two `resolved:` lines and the AD-21 drift entry. (done: deferred-work.md:2276, :2298 and the build-auto section of 2026-12-20)
- [x] `npm run check`. (AC-7) (done: exit 0, 2026-12-20, in the automate run)

**Run:** `cd backend && uv run pytest tests/test_agent_sequence_notes.py`; `npm --prefix frontend run e2e -- e2e/open-sequence.spec.ts`.

## Suite

`npm run check`, the whole of it under `caffeinate -i`, with AC-1 and AC-5 skipped: exit 0.

- `check:py`: 3116 passed, 3 skipped.
- `check:api`: 541 unit tests pass.
- `check:e2e`: 1,221 passed.
- `check:smoke`: ok.
