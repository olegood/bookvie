---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-11-30'
storyId: '18.2'
storyKey: '18-2-edits-count-as-use'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-18-2-edits-count-as-use.md (Intent, Always/Never, I/O matrix, Review Findings, Review Triage Log)
  - _bmad-output/test-artifacts/atdd-checklist-18-2-edits-count-as-use.md (green-phase follow-ups, implementation checklist)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - backend/bookvie/intents/commit.py, store/local_state.py, store/store.py (apply_reporting, lock), intents/restore.py
  - backend/tests/test_recent_edits.py, helpers.py, restore_scene.py, agent_client.py, conftest.py, test_cover_fetch.py, test_agent_backup_upload.py
  - frontend/e2e/home-edits.spec.ts, finish-moment.spec.ts, home.ts, bookcase.ts, favourite.ts, library.ts
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md, fixture-architecture.md, network-first.md, playwright-cli.md (core and Traditional Patterns; no Playwright Utils, no Pact)
---

# Automation Summary: Story 18.2, Edits count as use

## Preflight

- **Done at HEAD:** `sprint-status.yaml` at HEAD (`5da7f3c`, the code review's commit) reads `18-2-edits-count-as-use: done`; the tree was clean.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`; `backend/pyproject.toml`).
- **Framework:** Playwright, Chromium only; pytest (`tests/conftest.py`, `TZ=Europe/Madrid`).
- **Mode:** BMad-Integrated, from the spec and the ATDD checklist.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`, `tea_browser_automation: auto`, `test_stack_type: auto`.

## Coverage plan

**Already covered** (re-read this run): AC-1 to AC-11 and AC-14 in `backend/tests/test_recent_edits.py`, with the review's leaves (an earlier stored stamp, an offset-less one, a stamp older than the derived touch); AC-12, AC-13 and the gate's three UI edits in `frontend/e2e/home-edits.spec.ts`; favourite-star AC-14.

**Targets:** the ATDD checklist's nine open green-phase follow-ups.

| # | Target | Level | Priority | Leaf |
|---|---|---|---|---|
| 1 | A cover fetched from `coverUrl` (`add_book`, `edit_book`) stamps the Book | API (MCP) | P2 | `backend/tests/test_recent_edits_follow_ups.py:63` |
| 2 | A conflict and a `couldnt_save` through a tool stamp nothing | API (MCP) | P2 | `:84` |
| 3 | The stamp is written after the AD-4 lock is released (AR82) | API | P1 | `:104` |
| 4 | A fault creating `local-state.json`'s temp file is logged once; the star commits | API | P2 | `:129` |
| 5 | An upload report still replaces a malformed file after a skipped stamp | API (MCP) | P2 | `:153` |
| 6 | `restore_backup` leaves `recentEdits` byte-identical; the view ignores a stamp for a Book the backup lacks | API (MCP) | P2 | `:177` |
| 7 | The writer's rules: the later time, unknown ids dropped, other groups kept, missing file created | Unit | P2 | `:203` |
| 8 | The writer refuses a malformed, non-object or unreadable file and leaves it as it is | Unit | P2 | `:223` |
| 9 | The star pressed with Space keeps focus while the refetch moves the Book to the front | E2E | P2 | `frontend/e2e/home-edits.spec.ts:204` |
| 10 | A finish from Book detail plays the fill and ring at the finished spine's new place, after Up next | E2E | P2 | `frontend/e2e/finish-moment.spec.ts:623` |

**Scope:** selective: only the follow-ups no leaf reached. Safari and Firefox are out of scope (AGENTS.md "Supported browser").

**Execution mode:** sequential in this session (the 17.x and 18.1 precedent; epic 16 retro item 112): ten small targets, every helper already read.

## Results

- **Tests added:** 8 pytest leaves (11 cases) in a new module `backend/tests/test_recent_edits_follow_ups.py`; 1 e2e leaf in a new `(automate)` describe at the end of `frontend/e2e/home-edits.spec.ts`; 1 e2e leaf in `frontend/e2e/finish-moment.spec.ts`'s `(automate)` describe, where the motion recorder lives.
- **Why a new module:** the leaves first went at the end of `test_recent_edits.py`, which took it to 1056 lines, and the TEA hook refused it (H5, limit 1000). They moved unchanged into the follow-ups module (the `test_agent_restore_follow_ups.py` pattern); `test_recent_edits.py` is byte-identical with HEAD.
- **Mutations, each reverted by hand** (a temporary edit of production code restored from its saved text; `git status` then showed only test files):
  - stamp run under `store.lock` in `commit` → `:104` failed;
  - no stamp when `new_files` is set → both `:63` cases failed;
  - `keep` filter removed in `LocalStateWriter.stamp` → `:203` failed;
  - a non-object file read as `{}` → `:223` failed;
  - a stamp before re-raising `CouldntSave`, and before re-raising `IntentError` → `:84` failed;
  - `restore`'s `apply_staged` writing `recentEdits` → `:177` failed;
  - the stamp disabled in `commit` (`if False:`) → both e2e leaves failed.
- **Findings while writing (no production defect):**
  - `:84` first used `FaultyFs("replace")`, which also fails the stamp's own write, so a stamp after a `couldnt_save` went unnoticed (its mutation passed). It now fails `library.json` only (`only="library.json"`). The existing route-half leaf `test_recent_edits.py` AC-3 has the same weakness; it isn't changed here, since the route and tool share `commit` and `:84` now pins that path.
  - The keyboard leaf first also asserted that the popover moved more than 20px. On the five-Book shelf it moved 0px: Book 003 and the front slot are both near the left edge, where the popover is clamped. The move belongs to the existing AC-12 leaf (row 2 to row 1); the bound was dropped here.
- **Burn-in:** the two e2e leaves `--repeat-each=5 --retries=0`: 10 passed.
- **Runs this session:** `test_recent_edits.py` and `test_recent_edits_follow_ups.py`: 54 passed. `npm run check`: exit 0, see Full check below.
- **Production code:** none changed.
- **ATDD checklist:** every line resolved; `grep -cF '[ ]'` is 0. The nine follow-ups are ticked with their leaves; the seven implementation lines with the leaves this run ran green.

## Helpers

- **Helpers reused:** `RecordingLock`, `RecordingFs`, `FaultyFs` (its `only`), `seeded_store`, `library_bytes`, `stored_book`, `stored_books`, `post_set_favourite`, `VALID`, `DUNE_FORM` (helpers.py); `Scene`, `confirm`, `DAILY`, `PIRANESI_ID`, `ADDED_IDS` (restore_scene.py); `RecordingFetcher` (test_cover_fetch.py); `_connect`, `_uploaded`, `_state`, `STEP`, `TODAY_BACKUP` (test_agent_backup_upload.py); `UPDATE` (test_agent_write.py); `LOCAL_STATE` (test_agent_backup.py); `_instants` (test_home_recency.py); `_seeded`, `_folder`, `_stamps`, `_home`, `_ok`, `_bookvie_lines`, `_write_state` and the seed's ids (test_recent_edits.py). e2e: `GATE_SHELF`, `GATE_RUN`, `toFront` (home-edits.spec.ts); `popover`, `favouriteStar`, `sliceSpine`, `sliceTitles` (bookcase.ts, favourite.ts, home.ts); `finishFromBookDetail`, `motions`, `isFill`, `ringed`, `finishedSpine`, `homeBookcase`, `SPINE_COLOR`, `EARLIER` (finish-moment.spec.ts); `serverAtFakeToday`, `stopAndRemove`, `sliceSpines`, `LEFT_HAND`, `DUNE` (home.ts).
- **Helpers added:** `WRITER_NOW` (test_recent_edits_follow_ups.py), the writer leaves' fixed time; none else.

## Assumptions and risks

- `test_recent_edits.py` AC-3's route-half `couldnt_save` uses an unscoped `FaultyFs("replace")` (see Findings); a `test-review` could scope it to `library.json` as `:84` does.
- `RecordingFetcher` is imported from another test module (`test_cover_fetch.py`), as the ATDD run imported `_post` from `test_cover.py`; if a third module needs it, it belongs in `helpers.py`.

## Full check

`npm run check` exit 0, run after the split into the follow-ups module: unit 474 passed, pytest 2601 passed (2590 before), e2e 1009 passed (1007 before), smoke ok. `check:api` (Prettier, oxlint, `tsc -b`) and `check:py` (ruff) clean.

## Next

Story 18.2 is not Epic 18's last story (18.3 is `backlog`), so next is Story 18.3's pipeline: `bmad-testarch-atdd` for 18.3. Optional: `bmad-testarch-test-review` on the follow-ups module.
