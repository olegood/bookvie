---
title: 'Story 18.2: Edits count as use'
type: 'feature'
created: '2026-11-30'
status: 'done'
baseline_revision: '1e42c967181728653a27536481f57f865b3a0e93'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-18-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-18-2-edits-count-as-use.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-2, AD-3, AD-9), reconciled before the next epic: the spine still says only a change returning store.UNCHANGED is a no-op and that edit-book and edit-card-note commit an unchanged edit, while the code (per AD-15 "Only a real change") now treats a result equal to the current library as the same no-op.
    evidence: |-
      ARCHITECTURE-SPINE.md AD-2 (about line 76), AD-3 (about line 82) and AD-9 (about lines 183-189); backend/bookvie/store/store.py _apply_locked returns Applied(self._library, committed=False) when new == self._library; test_agent_book_write.py unchanged-writes-nothing and test_edit_card_note.py:293 pin it.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md
    severity: low
  - summary: >-
      Spine drift (AD-15 Edit stamps), reconciled before the next epic: the spine says Store.apply reports whether it committed and views/shelf reads the group with read_group, while the code keeps apply's return type, adds Store.apply_reporting (Applied), and reads through local_state.read_recent_edits (built on read_group).
    evidence: |-
      ARCHITECTURE-SPINE.md AD-15 Edit stamps; backend/bookvie/store/store.py apply_reporting; backend/bookvie/store/local_state.py read_recent_edits; backend/bookvie/views/shelf.py home_for.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md
    severity: low
---

<intent-contract>

## Intent

**Problem:** Home's slice orders Books by what the library records (18.1), so a Book Oleg just edited, starred, recolored or wrote a note on (in the app or through an agent) doesn't move forward, and a finish from Book detail counts only from 00:00.

**Approach:** After every real commit, `intents/commit` stamps the acted-on Book with the Clock's now in a third `local-state.json` group, `recentEdits`, written through `LocalStateWriter`. `views/shelf` reads the group once per view and uses the later of each Book's derived touch and its stamp.

## Boundaries & Constraints

**Always:**
- `commit(store, change, new_files=None, *, touch, clock)`: `touch` and `clock` required keyword-only. `add_book` passes the id it mints, `start_reading` only the started Book, `delete_book` `touch=None`. Intents without a Clock gain one (`intent(store, clock, intent)`), passed by their route (`request.app.state.clock`) and tool (`state.clock`).
- Only a real change stamps: `Store.apply` reports whether it committed; a result equal to the current library writes nothing (as `UNCHANGED`: no temp, no rename, new files removed). `apply` keeps returning the `Library`.
- The stamp runs after `store.apply` returns, outside its lock and outside `commit`'s error mapping, before the intent answers. Any failure (writer, Clock, malformed or unreadable file) logs exactly one `bookvie: …` line and the intent answers as it would have.
- Writer: per id keep the later of stored and new instant (an unreadable stored value loses); drop ids not in `store.library`; never replace a malformed or unreadable file (log, skip). Export and upload keep replacing a malformed file (AD-15).
- Reader: missing file or group → empty, logs nothing; non-object group, a non-string or unparseable or offset-less time, or an unknown id → ignored.
- Change only the existing tests the Epic 18 gate names for Story 18.2 (epics.md, Epic 18 → Gate), as it says.
- AGENTS.md's git rule: no `git stash`, `git checkout -- <path>`/`<rev> -- <path>`, `git restore` (except `--staged`), `git reset`, `git clean` or branch change, for this run and every subagent it launches.

**Never:** a new copy string, color, token, library field, control, accessible name, agent tool or tool description; a stamp from restore, export, upload or any read; editing the spine or README; recently-viewed storage (18.3); Safari/Firefox-only behavior.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Edit stamps | any of the 16 routes / 12 tools succeeds | `recentEdits[book] = clock.now().isoformat()`; Book right after the head | — |
| No-op | same details, Purpose, note, color; same star; Up next again | 200, no `library.json` write, no stamp | — |
| Refusal / couldnt_save | 4xx or 503 | no stamp | — |
| Later stored stamp | stored > now | stored kept | — |
| Fault | local-state rename fails, Clock raises | 200 as usual, change committed | one `bookvie:` line |
| Malformed / unreadable file | `{not json` / a folder | file left as is | one `bookvie:` line |
| Delete | `delete_book` | group unchanged; next stamp drops the id | — |

</intent-contract>

## Code Map

- `backend/bookvie/intents/commit.py` -- `commit`: add `touch`, `clock`; call `store.apply_reporting`; after success and if committed and `touch`, call the stamp guarded by `except Exception` → `log(...)`.
- `backend/bookvie/store/store.py:408` `apply` / `_apply_locked` -- add `apply_reporting(...) -> Applied(library, committed)`; `apply` returns `.library`; equal result (`new == self._library` after re-validation) → `undo()` and not committed.
- `backend/bookvie/store/local_state.py` -- `RECENT_EDITS_KEY = "recentEdits"`; `LocalStateWriter.stamp(book_id, when, keep)` (strict read: missing → `{}`, unreadable or non-object → raise `CouldntSave` with nothing written); `read_recent_edits(data_dir) -> dict[str, datetime]` via `read_group`. Update the module docstring (third group).
- `backend/bookvie/store/__init__.py` -- export what `commit` and `views/shelf` need.
- `backend/bookvie/views/shelf.py:157-196,265` -- `_slice_priority(library, stamps)` and `home(..., recent_edits=None)` use `max(_last_touch(book), stamp)`; `home_for` reads `read_recent_edits(store.data_dir)`.
- `backend/bookvie/intents/{add_book,add_card_note,delete_book,delete_card_note,edit_book,edit_card_note,edit_purpose,finish_reading,pause,set_favourite,set_spine_color,set_up_next,side_reads,start_reading,update_page}.py` -- pass `touch=<book id>`, `clock=`; the Clock-less ones (`delete_card_note`, `edit_card_note`, `edit_purpose`, `set_favourite`, `set_spine_color`, `set_up_next`, `mark_side_read`, `unmark_side_read`) gain `clock` as the 2nd parameter; `delete_book` passes `touch=None, clock=None` and keeps its signature.
- `backend/bookvie/http/api.py:450-735` and `backend/bookvie/agent/write_tools.py:144-224` -- pass the app's Clock to the intents that gained one.
- Gate leaves: `test_agent_backup_upload.py:365`, `test_agent_book_write.py:183/185`, `test_agent_write.py:168`, `test_edit_card_note.py:293`, `test_contract.py:83`, `test_reading_state_machine.py:387,417,438,459`, `frontend/e2e/favourite-star.spec.ts:586`.
- Red leaves to un-skip: `backend/tests/test_recent_edits.py`, `frontend/e2e/home-edits.spec.ts`.
- Helper reuse: none planned; follow `_bmad/custom/bmad-testarch-atdd.toml` "Reuse an e2e helper" before adding any.
- Deferred-work intake: none name story 18.2.

## Tasks & Acceptance

**Execution:**
- `backend/bookvie/store/store.py`, `backend/bookvie/store/local_state.py`, `backend/bookvie/store/__init__.py` -- `apply_reporting`, equal-result no-op, the `recentEdits` writer and reader -- AC-2, AC-3, AC-6, AC-7, AC-8.
- `backend/bookvie/intents/commit.py` -- new signature and the stamp -- AC-1, AC-4, AC-5, AC-14.
- The 15 intent modules, `http/api.py`, `agent/write_tools.py` -- `touch` and the app's Clock -- AC-1, AC-2, AC-11.
- `backend/bookvie/views/shelf.py` -- read and merge the stamps -- AC-1, AC-9, AC-10, AC-12, AC-13.
- Gate leaves above -- update exactly as the gate says -- AC-14.
- `backend/tests/test_recent_edits.py`, `frontend/e2e/home-edits.spec.ts` -- remove the skips -- AC-1 to AC-14.

**Acceptance Criteria:** Story 18.2's AC-1 to AC-14 in `_bmad-output/planning-artifacts/epics.md` (numbered in the ATDD checklist), each pinned by its leaf. In addition:
- Given the full suite, when `npm run check` runs, then it passes and no test outside the gate's list has changed.

### Review Findings

Code review, 2026-11-30 (bmad-code-review, new session; layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check). 22 findings: 1 decision-needed, 1 patch, 3 defer (2 already recorded by the build), 13 rejected (groups: B = Blind, E = Edge, V = Verification Gap, A = Acceptance, S = Spine).

- [x] [Review][Patch] The gate's P0 "through the UI" stamps are browser-tested only for the star (B1+A1, medium; decision 2026-11-30: Oleg chose to add browser leaves for a details edit, a Spine color change and a Card-note delete in `frontend/e2e/home-edits.spec.ts`) [frontend/e2e/home-edits.spec.ts] — epics.md Epic 18 Gate: "an edit, a star, a Spine color change and a Card note delete each move the Book to the front, through the UI and, where a tool exists, the agent". Only the star (`favourite-star.spec.ts` AC-14, `home-edits.spec.ts` AC-12) and the Book-detail finish (AC-13) have browser leaves; a details edit, a Spine color change and a Card-note delete are pinned at the route (`test_recent_edits.py` AC-1). ARCHITECTURE-SPINE.md AD-21 reads it as "their stamps are tested through the UI routes". The build review rejected it and handed it to automate. Fixed: three browser leaves in `frontend/e2e/home-edits.spec.ts:139` (details edit in the Edit book panel), `:158` (a swatch in the Spine popover on Home) and `:174` (a Card-note delete from Book detail); with the stamp disabled in `intents/commit.py` (`if False:`) all three failed, and the edit was reverted by hand.
- [x] [Review][Patch] No leaf re-stamps a Book whose stored stamp is earlier than the Clock's now (V1, medium) [backend/bookvie/store/local_state.py:109] — mutating `if stored is None or stored < when:` to `if stored is None:` passed the whole backend suite (2589), so a repeat edit could keep the old stamp unnoticed. Fixed: `backend/tests/test_recent_edits.py:760` `test_ac6_a_stored_stamp_earlier_than_the_clocks_now_is_replaced_by_it` (Dune's 15 Oct stamp becomes the Clock's now and Dune passes Sapiens' 20 Oct stamp); with line 109 mutated to `if stored is None:` it failed, and the edit was reverted by hand.
- [x] [Review][Defer] Spine drift (AD-2, AD-3, AD-9): equal-result no-op (S1+S2+S3) [backend/bookvie/store/store.py] — deferred: already recorded by the build-auto review in `deferred-work.md` (spine drift, reconciled before the next epic).
- [x] [Review][Defer] Spine drift (AD-15 Edit stamps): `apply_reporting` and `read_recent_edits` (S4+A3) [backend/bookvie/store/store.py, backend/bookvie/store/local_state.py] — deferred: already recorded by the build-auto review in `deferred-work.md`.
- [x] [Review][Defer] Spine drift (Structural Seed, AD-15): the seed's `store/` line lacks the new symbols (S5) [backend/bookvie/store/__init__.py] — deferred: new `deferred-work.md` entry under "code review of spec-18-2-edits-count-as-use (2026-11-30)".

Follow-up risk: the view's merge (`shelf._touch`) and the writer's time parsing (`local_state._instant`); covered by existing leaves, each run in this session with its guard removed and the edit reverted by hand:
- `_touch` made stamp-always-wins (`return derived if stamp is None else stamp`) → `backend/tests/test_recent_edits.py:723` `test_ac10_a_stamp_older_than_the_derived_touch_loses_to_it` failed.
- `_touch` made stamp-ignored (`return derived`) → 19 leaves in `test_recent_edits.py` failed (AC-1 and others).
- `_instant`'s offset check removed (`if False:`) → `test_recent_edits.py:683` (AC-10 damaged inputs) and `:745` `test_ac6_a_stored_stamp_without_an_offset_loses_to_the_clocks_now` failed.

Rejected:
- B2 `low` `commit`'s `clock: Clock | None` lets `touch` with no Clock type-check — the spec has `delete_book` pass `clock=None`; a missing Clock with a `touch` is logged as one `bookvie:` line; an overload adds surface for a case no caller has.
- B3 `false` `stamp` doesn't check that `when` is aware — the `Clock` protocol returns an aware time (`domain/clock.py`: `SystemClock.now()` and `FakeClock.now()` both `.astimezone()`), and `commit` is the only caller.
- B4 `low` `keep` read outside the writer lock; an add committing between could have its stamp pruned — needs two intents racing within microseconds; the proposed `applied.library` snapshot has the same window; the real fix adds a callable parameter.
- B5 `low` `stamp` rewrites the file when nothing changes — one small atomic write per commit; no user-visible gain (as the build review found).
- B6 `low` `Store.apply` has no production caller — the spec's Always list keeps `apply` returning the `Library`; tests use it; folding it in is the spine reconciliation's call (AD-15 drift entry).
- B7 `false` no store-level test of the equal-result no-op — the Verification Gap layer ran the matching mutation and a leaf failed (AC-3 through `commit`: no write, no stamp).
- B8 `low` under `--fake-today` every stamp is the same noon, so two edited Books tie — AC-11 requires the fake noon; ties fall to the title key deterministically, so nothing flakes.
- B9 `false` favourite-star AC-14 trims the expected names to the actual length — the `sliceRows` equality just above pins every row's size, so the trim only drops the name pushed out of row 3; JS evaluates `slice(taken, (taken += n))` left to right by spec.
- B10 `reject` stale verification evidence and `review_loop_iteration: 0` — the fix edits the spec under review; this review re-runs its own evidence.
- B11 `low` docstring gaps (`home_for`'s two-line summary, `commit` not naming the missing-Clock log, two log lines for a malformed file) — cosmetic.
- E1 `false` a restore keeps stamps for edits it undid — AD-15 Edit stamps accepts it ("keeps stamps for edits the restore undid, which can leave those Books further forward (accepted)"), and AC-9 requires the group byte-identical after a restore.
- A2 `low` favourite-star AC-14's title changed beyond the gate's lines — the old title ("leaves Home's slice rows … as they were") is false once the gate re-expects `rowsBefore`; renaming is part of that re-expectation.
- A4 `low` `home_for` opens `local-state.json` twice per view — `recentEdits` is read once, as AR82 says; the two groups are independent, and the double log needs a hand-damaged file.

Full check after the patches, 2026-11-30: `npm run check` exit 0 — pytest 2590 passed, unit 474 passed, e2e 1007 passed, smoke ok.

Follow-up risk: the view's merge (`shelf._touch`) and the writer's time parsing (`local_state._instant`); covered by `backend/tests/test_recent_edits.py:723` and `:683`/`:745`; existing, failed with `_touch`'s `stamp <= derived` guard removed and with `_instant`'s offset check removed.

## Spec Change Log

## Review Triage Log

### 2026-11-30 — Review pass
- verdicts: 27 findings — high 0, medium 2, low 17, false 8, maybe-false 0
- findings:
  - `[low]` `[defer]` (spine) AD-3 still says edit-book and edit-card-note commit an unchanged edit — spine drift (code follows AD-15 "Only a real change"); deferred with AD-2/AD-9 to `deferred-work.md`.
  - `[low]` `[defer]` (spine) AD-9's no-op list and "an edit is not a no-op" are stale — same root cause, same deferred entry.
  - `[low]` `[defer]` (spine) AD-2 names only `store.UNCHANGED` as the no-op — same root cause, same deferred entry.
  - `[low]` `[reject]` (intent) the gate's P0 "through the UI" for edit, Spine color and Card-note delete is tested at the route only; the star is the only browser path — each UI form posts the same route the leaves drive, so the stamp path is the same; adding three browser leaves is more than a direct correction; left to `bmad-testarch-automate` (Residual risks).
  - `[false]` `[reject]` (intent) the equal-result no-op applies to every intent, beyond AC-3's list — AR82 says "a change that returns UNCHANGED or equals the current library writes nothing"; no bad outcome.
  - `[false]` `[reject]` (intent) a deleted Book's stamp is dropped only by the next stamp, not by an export or upload — AC-2 says "dropped on the next write" of the group, and AC-9 forbids an export writing `recentEdits`.
  - `[low]` `[defer]` (intent) AR82 says `Store.apply` reports and the view uses `read_group`; the code adds `apply_reporting` and `read_recent_edits` — grouped with the blind spine-drift row below (AD-15).
  - `[false]` `[reject]` (intent) the story isn't reviewed or done yet — this is the build step; the pipeline's review runs next.
  - `[low]` `[reject]` (edge) `keep` is read from `store.library` outside the writer lock, so a concurrent delete can leave its id until the next stamp — the stale id is ignored by the view and dropped by the next stamp; needs two intents racing within microseconds; the fix adds a callable parameter.
  - `[false]` `[reject]` (edge) a deleted Book's stamp survives export/upload writes — as the intent row above: AC-2 and AC-9.
  - `[low]` `[reject]` (edge) a malformed `local-state.json` logs two lines per Home view (`read_last_export` and `read_group`) — only for a hand-damaged file; the fix needs a quiet-read parameter.
  - `[false]` `[reject]` (edge) model equality compares aware datetimes as instants, so an offset-only edit isn't written — no intent can change only an offset: every time an intent sets comes from `clock.now()` or a date, and the edit form carries dates only.
  - `[low]` `[reject]` (edge) `favourite-star.spec.ts` AC-14 assumes rows keep their sizes after Book 150 moves — the 180-Book seed's spines are fixed, the leaf passes, and a repack would fail it loudly, not pass it falsely.
  - `[false]` `[reject]` (edge) the oracle puts Book 150 at index 1, ahead of an Up next — the leaf's seed has no Up next (`rowsBefore[0][0]` is the Main book and the leaf passes).
  - `[low]` `[patch]` (blind) `edit_card_note.py:8` docstring still says an unchanged edit commits — fixed: it writes nothing and stamps nothing.
  - `[low]` `[patch]` (blind) `UNCHANGED`'s docstring names only UNCHANGED as the no-op — fixed: one sentence for an equal result.
  - `[low]` `[defer]` (blind) spine drift: AD-15 says `Store.apply` reports and the view uses `read_group` — deferred to `deferred-work.md` (AD-15), with the intent row above.
  - `[low]` `[patch]` (blind) `commit` skips the stamp silently when `touch` is set but `clock` is None — fixed: it stamps whenever `touch` is set, and `_stamp` raises inside its try on a missing Clock, so it is logged.
  - `[low]` `[reject]` (blind) no direct test of `apply_reporting` — both values are pinned through `commit`: AC-3 (no write, no stamp) and AC-1 (a stamp after every real commit); `test_store_commits.py:288` still passes as the gate says.
  - `[false]` `[reject]` (blind) an equal result with `new_files` removes them — the same as `UNCHANGED` already does, and no intent sends files without changing the library (a new cover always gets a minted name, AD-12).
  - `[low]` `[reject]` (blind) `keep` read outside the writer lock — same as the edge row; same reason.
  - `[false]` `[reject]` (blind) a delete never prunes its own stamp — AC-2: "the delete stamps nothing; the deleted Book's stamp is dropped on the next write".
  - `[low]` `[reject]` (blind) the stamp rewrites the file when nothing changes (a kept later stamp) — one small atomic write per commit; the fix adds a branch for no user-visible gain.
  - `[low]` `[patch]` (blind) the stamp's log line lacks the exception type — fixed: `{type(exc).__name__}: {exc}`.
  - `[low]` `[patch]` (blind) `home`'s docstring left an unreflowed line; `home_for`'s two-line summary; favourite-star's `taken +=` oracle; the fault case doesn't show the hook wasn't hit — `home`'s paragraph reflowed; the rest rejected as cosmetic (the oracle and the `"unchanged"` expectation are correct and pass).
  - `[medium]` `[patch]` (verification-gap) no case has a stamp older than the derived touch (a stamp-always-wins mutation passed) — fixed: `test_ac10_a_stamp_older_than_the_derived_touch_loses_to_it`; the mutation now fails it.
  - `[medium]` `[patch]` (verification-gap) no offset-less time in `recentEdits` is tested (removing `_instant`'s offset check passed) — fixed: an offset-less entry in AC-10's damaged loop and `test_ac6_a_stored_stamp_without_an_offset_loses_to_the_clocks_now`; the mutation now fails both.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- The stamp writer reads strictly (unlike `update`, which replaces a malformed file), so `lastExportAt` and `autoBackup` survive a damaged file; one `CouldntSave` → one log line in `commit`.
- AC-1's "right after the head" can't hold for update page, start, pause and set Up next (the Book is in the head); the leaf asserts the stamp and head membership (ATDD spec question 1).

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_recent_edits.py tests/test_home_recency.py tests/test_store_commits.py tests/test_agent_backup_upload.py` -- expected: pass.
- `cd frontend && npx playwright test e2e/home-edits.spec.ts e2e/favourite-star.spec.ts` -- expected: pass.
- `npm run check` -- expected: pass.

## Auto Run Result

Status: in-review

**Summary.** Every intent that really changes a Book now stamps it in `local-state.json`'s new `recentEdits` group with the Clock's now, and Home's view takes the later of each Book's derived touch and its stamp. `commit(store, change, new_files, *, touch, clock)` stamps after `Store.apply_reporting` reports a commit, outside the AD-4 lock and the error mapping, before the answer; any stamp failure is one `bookvie:` line. A result equal to the current library is now a no-op like `UNCHANGED` (no write, no stamp). The writer keeps the later time per id, drops ids not in the library, and never replaces a malformed or unreadable file. The eight intents that had no Clock take the app's Clock through their routes and tools.

**Files changed.**
- `backend/bookvie/store/store.py` — `Applied`, `apply_reporting`; equal result is a no-op; `UNCHANGED` docstring.
- `backend/bookvie/store/local_state.py` — `RECENT_EDITS_KEY`, `LocalStateWriter.stamp`, `read_recent_edits`, `_instant`; module docstring.
- `backend/bookvie/store/__init__.py` — exports `Applied`, `read_recent_edits`.
- `backend/bookvie/intents/commit.py` — new signature and `_stamp`.
- 15 intent modules — `touch` and `clock`; `delete_card_note`, `edit_card_note`, `edit_purpose`, `set_favourite`, `set_spine_color`, `set_up_next`, `mark_side_read`, `unmark_side_read` gain `clock`; `edit_card_note`'s docstring.
- `backend/bookvie/http/api.py`, `backend/bookvie/agent/write_tools.py` — pass the app's Clock.
- `backend/bookvie/views/shelf.py` — `_touch`, stamps in `_slice_priority`, `home`, `home_for`.
- Tests: `test_recent_edits.py` un-skipped plus 2 review leaves and an offset-less case; `home-edits.spec.ts` un-skipped; the gate's leaves in `test_agent_backup_upload.py`, `test_agent_book_write.py`, `test_agent_write.py`, `test_contract.py`, `test_edit_card_note.py`, `test_reading_state_machine.py`, `favourite-star.spec.ts`.

**Helpers added.** None.

**Review findings.** 27 findings (high 0, medium 2, low 17, false 8); see the Review Triage Log.
- Patched (8 rows, by verdict medium 2, low 6): the older-stamp and offset-less verification gaps (two new leaves, one loop case; each failed its mutation); `commit` logging a missing Clock instead of skipping; the stamp log line's exception type; three docstrings.
- Deferred (5 rows, 2 entries): spine drift in AD-2/AD-3/AD-9 (equal-result no-op) and AD-15 (`apply_reporting`, `read_recent_edits`), recorded in `deferred-work.md`.
- Rejected (14): 8 false, each refuted in the log; 6 low not worth added code (UI-path leaves for edit/color/note-delete, `keep` read outside the writer lock twice, two log lines for a malformed file, favourite-star's row-size oracle, the stamp's unchanged rewrite).

**Follow-up review recommended: true.** Two medium entries were patched on a first pass. The named risk: the view's merge (`shelf._touch`) and the writer's time parsing (`local_state._instant`) were pinned only after review, by leaves written in the same pass as the patches.

**Verification.**
- `cd backend && uv run pytest tests/test_recent_edits.py tests/test_home_recency.py tests/test_store_commits.py tests/test_agent_backup_upload.py` — 91 passed (before the patches).
- `npm run check` before the review patches — exit 0.
- `npm run check` after the review patches — exit 0: `check:api`, `check:py` (2589 passed), `check:e2e` (1004 passed), `check:smoke`.

**Residual risks.**
- The gate's P0 "through the UI" for a details edit, a Spine color change and a Card-note delete is pinned at the route level only; the star (AC-12, favourite-star AC-14) and the Book-detail finish (AC-13) are the browser paths. Candidates for `bmad-testarch-automate`, with the ATDD checklist's green-phase follow-ups.
- `favourite-star.spec.ts` AC-14's oracle assumes Book 150's move keeps the row sizes (true for the seed).

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
