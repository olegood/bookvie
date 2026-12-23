---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-23'
storyId: 'remove-from-sequence-says-a-finish-can-still-replace-up-next'
storyFile: '_bmad-output/implementation-artifacts/spec-remove-from-sequence-says-a-finish-can-still-replace-up-next.md'
generatedTestFiles:
  - 'backend/tests/test_agent_sequence_notes.py (one leaf, skipped until the build, and the STILL_REPLACED literal; the build added it to SAYS, which an existing leaf compares)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-remove-from-sequence-says-a-finish-can-still-replace-up-next.md'
  - '_bmad-output/implementation-artifacts/deferred-work.md (the item 131 build-auto review entry and its decision line)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'backend/tests/test_agent_sequence_notes.py, backend/tests/test_agent_sequences.py, backend/tests/agent_client.py'
---

# ATDD Checklist: remove_from_sequence says a finish can still replace Up next

## Preflight

- **Branch:** `master` at `be88b47`, clean. The spec is approved and `ready-for-dev`.
- **Stack:** the change is backend-only (a tool description), so the leaf is pytest at the API level. No browser leaf: no UI changes.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Test Strategy

| AC | Level | Priority | Test | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | API (MCP) | P1 | `test_agent_sequence_notes.py` `test_remove_from_sequence_p1_says_a_finish_can_still_replace_a_book_it_put_in_up_next`, new (skipped until the build) | `remove_from_sequence`'s description ends with item 131's last words, a space, then Oleg's sentence. The whole text is `SAYS`'s, in item 131's AC-1 leaf. |
| AC-2 | API (MCP) | P1 | `test_agent_sequences.py:424` `test_ac9_p1_the_six_descriptions_are_the_storys_text`, existing | It compares the tools with `epics.md` Story 19.4's quoted descriptions, so a change to the code alone fails it. It stays green in the red phase. |
| AC-3 | Command | — | none | `npm run check`. |

## Earlier leaves

- `test_agent_sequence_notes.py` `test_ac1_p1_the_six_descriptions_say_what_an_agent_cant_see_in_an_answer` compares the whole of six descriptions with `SAYS`. The fix changes `remove_from_sequence`'s, so when the build un-skips the new leaf it appends `" " + STILL_REPLACED` to `SAYS["remove_from_sequence"]`. That changes the literal, not the assertion.
- No other leaf reads `remove_from_sequence`'s description (`grep -rn "Take a Book out of a sequence" backend/tests`).
- Build (2026-12-23): `SAYS["remove_from_sequence"]` now ends with `" " + STILL_REPLACED`, as planned, and `STILL_REPLACED` moved above `SAYS` so it can be used there.

## Helper probes

No helper, measuring or otherwise, was added. Reused: `McpClient` and the `mcp_client` fixture. Storage keys: none.

## TDD Red Phase

- **Red run** (2026-12-23): a throwaway un-skipped copy (`tests/test_red_probe_remove.py`, removed with `rm`). The new leaf failed at its one assertion: the description ends "… in the app.", expected "… with its id.".
- **The file itself:** 11 passed, 1 skipped. `ruff format` and `ruff check` are clean.

## Implementation checklist (for `bmad-build-auto`)

- [x] Un-skip the leaf; see it red.
- [x] `backend/bookvie/agent/write_tools.py` `REMOVE_FROM_SEQUENCE`: append the sentence.
- [x] `_bmad-output/planning-artifacts/epics.md:4924`: the same text, with "(amended 2026-12-23, deferred from Epic 19 retro item 131)" in the style of item 131's note.
- [x] `SAYS["remove_from_sequence"]` += `" " + STILL_REPLACED`.
- [x] `npm run check`, awake.

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for saying in remove_from_sequence that a finish can still replace Up next`.
2. `bmad-build-auto` with the spec.
3. `bmad-code-review` in a new session, then `bmad-testarch-automate`.
