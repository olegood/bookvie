---
title: 'Reconcile the architecture spine with as-built Epic 19'
type: 'chore'
created: '2026-12-19'
status: 'done'
route: 'oneshot'
baseline_commit: '6a2db93'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Epic 19 left fifteen unresolved "spine drift" entries in `deferred-work.md` (Epic 19 retro item 127): AD-6, AD-7, AD-19, AD-21, AD-23, the Structural Seed and the Capability Map. Oleg also accepted E19-R2, which AD-19 should state.

**Approach:** Edit `ARCHITECTURE-SPINE.md` so each named place says what the code does at the baseline, then add a `resolved:` line to each entry.

</frozen-after-approval>

## Implementation Notes

- **Drift scan:** every `deferred-work.md` entry containing "spine drift" (any case) with no `resolved:` line. 15 before, 0 after.
- **Spine edits** (`updated:` 2026-12-19):
  - AD-6: the typeset cover's three places, `useSearchCount`'s `null` line, and what the client derives for sequences, the **Added** state included.
  - AD-7: the two pages' hand-offs; the hold after a last-page start and for a re-read; the end of the visit winning over the moment; a finish made on Home waiting for both views (Oleg, 2026-12-18).
  - AD-19: what settles a press on a parked Book; a reorder after a fill leaves Up next as it is (E19-R2).
  - AD-21: story 19.4's tools as built, `sequence_answer`, and `_parse_descriptions`.
  - AD-23: Counting's callers, and the wait on Home.
  - Structural Seed (`api/`, `lib/`, `pages/  components/`) and Capability Map (FR-14, FR-15, FR-16, FR-25, FR-32, and the lead-in).
- **Also corrected:** AD-7 said a last-page save has no other-dialog guard. `28b5ac6` added one before Epic 19 (`HomePage` `lastPageSave`).
- **Decisions:** no AD changes its decision, apart from the two rulings of Oleg's named above.
- **Left for item 126:** the rule for a filled Book that left its sequence (AD-19, The fill).
- **Not changed:** code, EXPERIENCE.md, DESIGN.md and `epics.md`.
- **Verification:** the drift scan gives 0. The backend test files that read the planning documents, the README or `_bmad/` pass (1,290 tests), and so do the `frontend/scripts` tests (10). The full `npm run check` was not run: this item changes only Markdown.
