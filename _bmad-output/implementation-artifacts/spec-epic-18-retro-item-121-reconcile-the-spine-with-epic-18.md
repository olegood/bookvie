---
title: 'Reconcile the architecture spine with as-built Epic 18'
type: 'chore'
created: '2026-11-30'
status: 'done'
route: 'oneshot'
baseline_commit: 'edc4c2c67fa0a649eaaa9a27a2a70dd0efb1b806'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-18-retro-2026-11-30.md'
  - '{project-root}/_bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Epic 18 left four unresolved "spine drift" entries in `deferred-work.md` (Epic 18 retro item 121; sprint item `epic-18-retro-item-121-reconcile-the-spine-with-epic-18`):
- `:1966` (Consistency Conventions "Title ordering (server)", AD-6): the row says server title orderings tie by Book id, but Home's slice ties by stored order.
- `:1982` (AD-2, AD-3, AD-9): the spine says only `UNCHANGED` is a no-op and that an unchanged edit commits; a result equal to the current library is now a no-op too.
- `:1985` (AD-15, Edit stamps): `Store.apply` keeps its return type and `apply_reporting` returns `Applied`; `views/shelf` reads through `read_recent_edits`, not `read_group` directly.
- `:1991` (Structural Seed `store/` line, AD-15): `RECENT_EDITS_KEY`, `LocalStateWriter.stamp`, `read_recent_edits`, `Applied` and `apply_reporting` aren't named.

**Approach:** Edit `ARCHITECTURE-SPINE.md` so each named place says what the code does at the baseline. Then add a `resolved:` line to each of the four entries, naming what changed, as Epic 17 retro item 114 did.

</frozen-after-approval>

## Implementation Notes

- **Scope:** the four entries the retro lists. No entry was added after the retro.
- **Drift scan:** every `deferred-work.md` entry containing "spine drift" (any case) with no `resolved:` line. 4 before, 0 after.
- **Code facts at the baseline, checked:**
  - `views/shelf` `_slice_priority` sorts the run newest touch first, then by `title_key`, then stored order in `books` (stable sort).
  - `store.py` `_apply_locked` returns `Applied(self._library, committed=False)` for `UNCHANGED` and for `new == self._library` after `Library.model_validate`, removing new files in both; `check_invariants(new)` runs only in `_commit_and_swap`.
  - `Store.apply` returns `apply_reporting(...).library`; `intents/commit.py` calls `apply_reporting`.
  - `local_state.py` has `RECENT_EDITS_KEY`, `LocalStateWriter.stamp`, and `read_recent_edits` built on `read_group` (drops entries that aren't an ISO time with an offset, keeps unknown ids); `store/__init__.py` exports `Applied` and `read_recent_edits`.
  - `views/shelf` `home_for` calls `read_last_export` and `read_recent_edits`.
- **Spine edits** (`ARCHITECTURE-SPINE.md`, `updated:` 2026-11-30):
  - AD-2's rule: an equal result writes nothing, like `UNCHANGED`.
  - AD-3's rule and AD-9's no-op list: an edit that changes nothing is a 200 no-op (story 18.2 replacing story 5.2's commit).
  - AD-15's Edit stamps: "Only a real change" names `apply_reporting` and `Applied`; the reader is `read_recent_edits`.
  - Consistency Conventions "Title ordering (server)": Home's slice tie rule.
  - Structural Seed `store/` line.
  - No AD changes its decision; the wording follows the code.
- **Not changed:** code, EXPERIENCE.md, DESIGN.md, `epics.md` and README.
- `deferred-work.md`: a `resolved:` line on each of the four entries.
- `sprint-status.yaml`: item 121 set to `done`.
- **Verification:** the drift scan above gives 0. Only Markdown and YAML change, so no formatter applies.
