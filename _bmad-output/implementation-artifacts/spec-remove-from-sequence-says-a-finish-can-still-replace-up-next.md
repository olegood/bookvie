---
title: 'remove_from_sequence says a finish can still replace Up next'
type: 'bugfix'
created: '2026-12-23'
status: 'done'
baseline_revision: '9aa599c5fff840bf4c1fb333558422ac31248ac6'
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
- [x] `backend/tests/test_agent_sequence_notes.py` -- expect the new sentence in `remove_from_sequence`'s description -- red first.
- [x] `backend/bookvie/agent/write_tools.py` and `_bmad-output/planning-artifacts/epics.md` -- add the sentence to both -- the fix.

**Acceptance Criteria:**
- AC-1: Given the agent tool list, when an agent reads `remove_from_sequence`, then its description ends with Oleg's sentence, and the rest of it is unchanged.
- AC-2: Given `epics.md`, when the description test compares the tools' texts with it, then they match.
- AC-3: Given the whole suite, when `npm run check` runs, then it passes.

### Review Findings

`bmad-code-review`, 2026-12-23, a new session, on `9aa599c..9b08f7d`. Layers: Blind Hunter (B1 to B10), Edge Case Hunter (E1), Verification Gap (no gaps), Acceptance Auditor (no findings), Spine Check (no findings); none failed. 11 findings: 3 in two patches, 0 deferred, 8 rejected.

- [x] [Review][Patch] Low. The ATDD checklist still describes the leaf as it was before the build: the AC-1 row says "new, skipped" and that the description equals item 131's text plus the sentence, and "Earlier leaves" cites a comment that is gone. The leaf runs, and checks only the ending; `SAYS` holds the whole text (E1, B4) [_bmad-output/test-artifacts/atdd-checklist-remove-from-sequence-says-a-finish-can-still-replace-up-next.md:29]
- [x] [Review][Patch] Low. The comment above the constants says "The spec's texts, as literals", and the docstring gives AC-1 as item 131's six descriptions "word for word", but `SAYS["remove_from_sequence"]` now holds item 131's text and this spec's sentence (B5) [backend/tests/test_agent_sequence_notes.py:53]

Full check after the patches, 2026-12-23: `caffeinate -i npm run check` from the repo root, exit 0 — pytest 3,131 passed, unit 545 passed, e2e 1,312 passed, smoke ok.

Checked in this session:
- The sentence taken out of `write_tools.py`, then that edit reversed: 3 failed, 100 passed (the new leaf, item 131's AC-1 leaf and `test_ac9_p1_the_six_descriptions_are_the_storys_text`). With it back, 103 passed.
- `and not library.up_next_filled_by_finish` taken out of `fill_after_finish`, then reversed: `test_item_126_p1_…` and `test_ac9_p0_random_intents_…` failed, so the behavior the sentence describes is pinned.

CI: run 51271996189 on d1c83da passed (2026-12-23). It is older than this spec's commits, which aren't pushed, so CI hasn't run on this change.

Rejected:
- `false` The new leaf can't fail on its own, and a wrong `STILL_REPLACED` passes both leaves (B1) — it overlaps item 131's AC-1 leaf on purpose, and names this spec's AC-1 when it fails. A wrong constant fails both leaves, because they compare it with the tool's text, and `test_ac9_p1_…` compares that with `epics.md`.
- `false` No test finishes the Main book after an unprotected removal (B2) — `test_filled_up_next.py:283` `test_ac3_p0_a_filled_book_that_left_its_sequence_gives_way_to_the_next_sequences_book` does: a finish fills Up next, the Book leaves its sequence, and the next finish replaces it. The agent tools run the same intents.
- `low` The rewritten assertion has no recorded red run (B3) — the fix edits this spec's run record. This review saw it red (above).
- `low` Implementation Notes put `get_book`'s two-note line under Story 19.4; it is under 19.3 (B6) — the fix edits this spec, and nothing depends on it.
- `low` The Code Map's `test_agent_sequence_notes.py:81` is stale (B7) — the fix edits this spec.
- `low` The build's log paths are cut short (B8) — the fix edits this spec. The counts are recorded.
- `false` The sentence doesn't say how to check whether a finish put the Book there (B9) — `get_book`'s description says that it tells you. The sentence is Oleg's, word for word.
- `false` `CHANGELOG.md` has no entry (B10) — entries are added in one pass before a release (`d36543c`, `10c0e61`), and `[Unreleased]` is still empty for Epic 20 too.

## Implementation Notes

- **Red first:** the ATDD leaf was un-skipped and `STILL_REPLACED` appended to `SAYS["remove_from_sequence"]` (moved above `SAYS` so it can be used there) before any code changed. Both that leaf and item 131's AC-1 leaf failed on the old text, at the one assertion each: the description ended "… in the app.".
- The sentence was added to `write_tools.py` and `epics.md` by a script that held it once, so it wasn't retyped. `epics.md`'s line keeps item 131's note and adds "; amended 2026-12-23, deferred from Epic 19 retro item 131" in the same parentheses, as Story 19.4's `get_book` line joins two notes with a semicolon.
- The `deferred-work.md` entry is left open: the review adds its `resolved:` line (Design Notes).

## Design Notes

- **Approved** by Oleg, 2026-12-23, with the deferred-work clean-up (run order: this spec's place in "#6, #5, #4, #2", smallest first).
- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **Closes:** the `deferred-work.md` entry "Deferred from: build-auto review of spec-epic-19-retro-item-131-…", whose `decision:` line this spec builds. The review adds its `resolved:` line.

## Review Triage Log

### 2026-12-23 — Review pass
- verdicts: 9 findings — high 0, medium 0, low 7, false 2, maybe-false 0
- findings:
  - `[false]` `[reject]` Blind Hunter: the spec is `in-review` with no Verification commands, triage log or Auto Run Result, so nothing shows AC-3 ran — the build was mid-review: Finalize writes this log and `## Auto Run Result` with the full check's exit code and counts, and the fix would edit this build's spec.
  - `[low]` `[patch]` Blind Hunter: the new leaf kept a third copy of item 131's text in `before`, repeating item 131's AC-1 assertion, so a reword would touch three places — the leaf now asserts only that the description ends with "in the app. " + `STILL_REPLACED`; the whole text stays item 131's AC-1 leaf's (`SAYS`).
  - `[low]` `[patch]` Blind Hunter: the module docstring and banners describe only item 131 — the docstring gained a paragraph naming this spec, `STILL_REPLACED` and its leaf.
  - `[low]` `[reject]` Blind Hunter: no tool-level test shows a finish still replacing a Book taken out of its sequence — `test_agent_sequences_automate.py:160-188` already drives finish → `remove_from_sequence` → the preview shows it replaced → `set_up_next` keeps it; a finish-level leaf is adding tests, which is `bmad-testarch-automate`'s step, not a defect in this diff.
  - `[low]` `[patch]` Blind Hunter: the ATDD checklist's Implementation checklist was unticked after the build — ticked, with an "Earlier leaves" line that the build appended `STILL_REPLACED` to `SAYS` as planned.
  - `[false]` `[reject]` Blind Hunter: AD-21 names only item 131 as rewording `remove_from_sequence`, and the build records no spine check — AD-21's rule says "A text can also be reworded with no change in its tool, in `epics.md` and the code together", which this does; the spine-check layer found no finding (AD-21, AD-19, AD-23, AD-8).
  - `[low]` `[reject]` Blind Hunter: the Code Map's `test_agent_sequence_notes.py:81` is stale — the fix edits this build's spec.
  - `[low]` `[reject]` Blind Hunter: the rewritten section banner is 101 columns — E501 is ignored and the file already has 101- and 102-column lines (:183, :223, :233); negligible.
  - `[low]` `[reject]` Edge Case Hunter: Implementation Notes call `epics.md:4852`'s semicolon-joined `get_book` line Story 19.4's; it is under Story 19.3 (heading :4761) — a real slip, but the fix edits this build's spec, which triage rejects; no code or test depends on it.
- Verification Gap: no gaps (5 passed on its re-run of the ac1, ac9 and new leaves). Spine Check: no findings. Intent Alignment: descriptive only; the diff implements the literal reading and breaks no "Never".

## Auto Run Result

Status: in-review

- **Change:** `remove_from_sequence`'s description ends with Oleg's sentence, "If a finish put the Book in Up next, finishing the Main book can still replace it: if the user wants it kept, call set_up_next with its id.", in the code and in `epics.md` Story 19.4, and the description tests pin it. What the tool does and answers is unchanged.
- **Files:**
  - `backend/bookvie/agent/write_tools.py` -- `REMOVE_FROM_SEQUENCE`'s description gains the sentence.
  - `_bmad-output/planning-artifacts/epics.md` -- Story 19.4's quoted description gains it, with "; amended 2026-12-23, deferred from Epic 19 retro item 131" in item 131's parentheses.
  - `backend/tests/test_agent_sequence_notes.py` -- the ATDD leaf un-skipped and asserting the description ends with the sentence; `STILL_REPLACED` above `SAYS`, which ends `remove_from_sequence` with it; the docstring names this spec.
  - `_bmad-output/test-artifacts/atdd-checklist-remove-from-sequence-says-a-finish-can-still-replace-up-next.md` -- Implementation checklist ticked.
- **Review:** 9 findings. 3 patched (low: the leaf's third copy of item 131's text, the docstring, the checklist). 0 deferred. 6 rejected, each with its reason in the triage log: 3 would edit this spec (the run record, the Code Map lines, the 19.3/19.4 slip), AD-21's general clause covers the reword, the behavior is already driven at preview level in `test_agent_sequences_automate.py:160-188` (a finish-level leaf is automate's), and a 101-column banner in a file with longer lines.
- **Follow-up review recommended:** false (patched: 0 high, 0 medium, 3 low).
- **Helpers:** none added.
- **Verification:**
  - Red: the implementer saw the un-skipped leaf and item 131's AC-1 leaf fail on the old text before changing code.
  - Before the patches, the implementer's full check (`check-remove-from-sequence.log`): exit 0.
  - After the patches, `caffeinate -i npm run check > …/check-6-patched.log 2>&1`: exit 0. pytest 3,131 passed, unit 545 passed and 0 failed, check:api passed, e2e 1,312 passed, smoke ok.
- **Residual risks:** an agent sees the new text only after the `bookvie` server restarts on this version. The `deferred-work.md` entry this spec closes gets its `resolved:` line at `bmad-code-review`, as the Design Notes say.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
