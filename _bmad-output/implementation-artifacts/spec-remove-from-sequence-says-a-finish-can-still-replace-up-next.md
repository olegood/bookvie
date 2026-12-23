---
title: 'remove_from_sequence says a finish can still replace Up next'
type: 'bugfix'
created: '2026-12-23'
status: 'ready-for-dev'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-epic-19-retro-item-131-word-the-sequence-notes-in-the-agent-tools.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the build-auto review of retro item 131 (`deferred-work.md`, 2026-12-20). `add_to_sequence` and `create_sequence` warn that a Book in Up next that is in a sequence can be replaced when the Main book is finished. An agent could read that the other way: that taking the Book out of its sequence protects it. It doesn't when a finish put the Book in Up next: `fill_after_finish` keeps an unchosen Book that is in no sequence only when no finish put it there (AR98, Epic 19 retro item 126). Oleg chose the wording on 2026-12-20.

**Approach:** Add Oleg's sentence to the end of `remove_from_sequence`'s description, word for word, in the code and in `epics.md`, and pin it in the description test.

## Boundaries & Constraints

**Always:**
- The sentence, exactly: "If a finish put the Book in Up next, finishing the Main book can still replace it: if the user wants it kept, call set_up_next with its id." It goes after the description's last sentence.
- `epics.md`'s quoted description for `remove_from_sequence` (Story 19.4) carries the same text, with an amendment note in the style of item 131's ("amended 2026-12-23, deferred from Epic 19 retro item 131"). The code's text equals `epics.md`'s (AR99), as `_parse_descriptions` checks.
- `test_agent_sequence_notes.py` pins the new sentence the way it pins the other notes.

**Never:**
- No change to what `remove_from_sequence` does or answers, or to any other tool's description.
- No edit to the spine or to `README.md`.

</frozen-after-approval>

## Code Map

- `backend/bookvie/agent/write_tools.py:314` -- `REMOVE_FROM_SEQUENCE`'s description.
- `_bmad-output/planning-artifacts/epics.md:4924` -- Story 19.4's quoted `remove_from_sequence` description, already amended once by item 131.
- `backend/tests/test_agent_sequence_notes.py:81` -- the descriptions' expected notes (AC-1 of item 131).
- `fill_after_finish` (AR98) -- why the sentence is true; read only.

## Tasks & Acceptance

**Execution:**
- [ ] `backend/tests/test_agent_sequence_notes.py` -- expect the new sentence in `remove_from_sequence`'s description -- red first.
- [ ] `backend/bookvie/agent/write_tools.py` and `_bmad-output/planning-artifacts/epics.md` -- add the sentence to both -- the fix.

**Acceptance Criteria:**
- AC-1: Given the agent tool list, when an agent reads `remove_from_sequence`, then its description ends with Oleg's sentence, and the rest of it is unchanged.
- AC-2: Given `epics.md`, when the description test compares the tools' texts with it, then they match.
- AC-3: Given the whole suite, when `npm run check` runs, then it passes.

## Design Notes

- **Approved** by Oleg, 2026-12-23, with the deferred-work clean-up (run order: this spec's place in "#6, #5, #4, #2", smallest first).
- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **Closes:** the `deferred-work.md` entry "Deferred from: build-auto review of spec-epic-19-retro-item-131-…", whose `decision:` line this spec builds. The review adds its `resolved:` line.
