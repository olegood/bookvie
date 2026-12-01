---
stepsCompleted: ['step-01-load-context', 'step-02-discover-tests', 'step-03-map-criteria', 'step-04-analyze-gaps', 'step-05-gate-decision']
lastStep: 'step-05-gate-decision'
lastSaved: '2026-12-01'
workflowType: 'testarch-trace'
traceTarget: 'epic 18'
gateType: 'epic'
coverageBasis: 'acceptance_criteria'
oracleConfidence: 'high'
oracleResolutionMode: 'formal_requirements'
oracleSources:
  - '_bmad-output/planning-artifacts/epics.md (TR7 :260; AR80-AR85 :255-262; Epic 18 and its gate :4166-4183; Stories 18.1-18.3 :4185-4381)'
  - '_bmad-output/implementation-artifacts/spec-18-1-home-puts-the-recently-used-books-first.md'
  - '_bmad-output/implementation-artifacts/spec-18-2-edits-count-as-use.md'
  - '_bmad-output/implementation-artifacts/spec-18-3-viewing-a-book-counts-as-use-in-this-browser.md'
  - '_bmad-output/implementation-artifacts/spec-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md (supplementary, not counted)'
  - '_bmad-output/implementation-artifacts/epic-18-retro-2026-11-30.md (action 122; findings E18-V1, E18-V2, E18-R1 to R6, E18-P2)'
  - '_bmad-output/test-artifacts/atdd-checklist-18-1-*.md, atdd-checklist-18-2-*.md, atdd-checklist-18-3-*.md (AC priorities)'
externalPointerStatus: 'not_used'
collectionStatus: 'COLLECTED'
sourceSha: 'cfd0291'
---

# Traceability Matrix & Gate Decision: Epic 18, Keep the Books in use at hand

**Target:** Epic 18, Stories 18.1, 18.2 and 18.3 (gate type: epic). This is Epic 18 retro action 122 (`epic-18-retro-2026-11-30.md`, "Action items").
**Date:** 2026-12-01
**Evaluator:** Oleg (TEA Agent)
**Commit under trace:** `cfd0291`. It includes:
- retro item 119's plan (`c44d50d`), ATDD (`1a96d5e`), build (`08c6ca9`), review (`366f012`) and automate (`cfd0291`);
- item 121's spine reconciliation (`a36c01e`, docs only);
- items 120, 123 and 124 (process files only).

This session's full `npm run check` ran on `cfd0291` with a clean tree.

**Gate thresholds:**
- **Coverage:** TR7 (`epics.md:260`) requires P0 = 100% and P1 ≥ 95%. That is stricter than the workflow default of 90%, so TR7 applies. Overall must be ≥ 80%.
- **Other TR7 clauses:** an API test for every error code, `check:api` clean, and coverage ≥ 90% on `domain/` and ≥ 80% on `intents/` + `store/`.
- **Epic 18 gate** (`epics.md:4170`): TR7 plus the plan's P0 risks green:
  - **The order.** Main, then Up next, then newest touch first; each derived source (a page logged, a start, a pause, a finish, a Card note, a newly added Book) moves a Book to the front on its own.
  - **Dates vs timestamps.** A page logged at 09:00 beats a pause dated that day; a finish dated yesterday loses to a Card note from this morning.
  - **Three rows.** The slice ends after row 3 at every viewport width the bookcase tests use, the Main book first.
  - **Catalog untouched.** With any remembered sort and direction, Catalog's order is as before and Home's doesn't depend on it.
  - **Stamps (18.2).** An edit, a star, a Spine color change and a Card note delete each move the Book to the front, through the UI and, where a tool exists, the agent; a start that pauses another Book moves only the started one; an edit that changes nothing moves nothing.
  - **Viewing (18.3).** Opening a Book's page moves it to the front of Home after Back; a refetch of the same page records nothing; `get_book` moves nothing; a Book viewed before a newer edit to another Book stands behind it.
  - **Existing tests are unchanged** except the leaves the gate names.

**Machine-readable:** `epic-18-gate-decision.json` in this folder.

**Live verification results:** none on file and none needed. Epic 18 has no manual AC and no Mac check (`epics.md:4181`).

**Waiver register:** `_bmad-output/test-artifacts/gate-waivers.md` holds no waiver against Epic 18, and none is needed.

**Tests added by this trace:** none. No product code, test or checklist was changed. The E18-V1 probe below edited `commit.py` and reverted that same edit by hand.

---

## Gate Decision: PASS

**Rationale:**
- **Coverage is 100% at every level:** P0 6/6, P1 29/29, P2 3/3, overall 38/38 of the Story 18.1, 18.2 and 18.3 ACs. TR7's P0 = 100% and P1 ≥ 95% hold, and overall is above 80%. By the workflow's rule 4, the derived decision is **PASS**. No live evidence and no waiver are involved.
- **Every gate P0 risk is green** against tests that ran green in this trace (see "Epic 18 P0 risks" and "Run evidence").
- **E18-V1, weighed against the stamps risk, is closed.** Item 119 (`done`) unmasked the Book-detail leaves. This trace re-ran the retro's probe: with the stamp disabled, all six stamp leaves in `home-edits.spec.ts` fail at their criterion. So the stamps risk holds in the browser again, not only at the route level.
- **E18-V2 is closed** by item 119's another-tab leaf, `home-views.spec.ts:700`.
- **Every existing test the epic changed** is one the gate names, a helper, or a new leaf (see "Existing tests changed by the epic").

### TR7 criteria and the Epic 18 gate

| Clause | Status | Evidence |
|---|---|---|
| P0 = 100% | MET (6/6) | "Coverage Summary" |
| P1 ≥ 95% | MET (29/29) | "Coverage Summary" |
| Every error code has an API test | MET, nothing new | Epic 18 adds no error code. A stamp never changes an answer (AR82): a refusal and a `couldnt_save` stamp nothing (`test_recent_edits.py:417`, `test_recent_edits_follow_ups.py:84`), and a stamp fault answers as without it (`test_recent_edits.py:493`) |
| `check:api` clean | MET | exit 0 in this session's full check (Prettier, oxlint, `tsc -b`, 487 unit tests, `schema.d.ts` byte comparison) |
| Coverage ≥ 90% `domain/`, ≥ 80% `intents/` + `store/` | MET | `coverage_gate.py`: domain 100.00% (468/468), intents + store 97.12% (2601/2678) |
| Plan's P0 risks green | MET | Next table |

### Epic 18 P0 risks

| Risk | Status | Tests (all green in this trace) |
|---|---|---|
| **The order:** Main, Up next, newest touch first; each derived source alone moves a Book to the front | GREEN | `test_home_recency.py:151` (the nine-Book order, `lastTouched` for exactly the ids after the head, and a loop over every source moving the oldest Book to the front alone, a newly added Book included); `test_home_slice.py` (the gate's rewritten leaves); `home-recency.spec.ts:121` (the browser run) |
| **Dates vs timestamps:** 09:00 page before a same-day pause; this morning's note before yesterday's finish | GREEN | `test_home_recency.py:227` (both pairs, plus the CEST and CET midnights on the last Sundays of October and March) |
| **Three rows** at every bookcase width, Main first | GREEN | `home-recency.spec.ts:121` (1280, 900, 1024 and 1440 px, the widths `bookcase-details.spec.ts:210-228` uses; `Book 170` Main first; filters never apply); unit `slice.test.ts:23` to `:55` |
| **Catalog untouched** under any remembered sort and direction | GREEN | `home-recency.spec.ts:171` (Title reversed, Pages, Author: Catalog as before, Home one recency order); the reversed Home halves of `catalog-sort.spec.ts`, `catalog-sort-direction.spec.ts`, `catalog-sort-direction-automate.spec.ts`; automate `home-views.spec.ts:631` (a view doesn't touch Catalog's order) |
| **Stamps:** an edit, a star, a Spine color and a Card note delete move the Book, through the UI and the agent; a start that pauses another moves only the started one; a no-op moves nothing | GREEN | Routes and tools: `test_recent_edits.py:331` (16 routes and 12 tools, each stamping the Clock's now and putting the Book right after the head), `:359` (start pausing Main; delete), `:417` (no-ops write and stamp nothing). Browser: `home-edits.spec.ts:56` (star), `:145` (details edit), `:166` (Spine color), `:182` (Card-note delete), `:99` (finish from Book detail), automate `:214` and `:241`. **E18-V1 re-probed here:** with the stamp disabled every one of them fails (see "Run evidence") |
| **Viewing:** a view moves the Book after Back; a refetch records nothing; `get_book` moves nothing; a view older than another Book's edit stands behind it | GREEN | `home-views.spec.ts:84` (Catalog → Book → Back), `:117`, `:178`, `:205` (a focus refetch, a deleted Book and a failed refetch record nothing), `:271` (`get_book`), `:240` (10:00 view behind the noon edit, 13:00 view ahead); item 119's `:700` (another tab's view on a mounted Home) |
| **Existing tests unchanged** except the named leaves | GREEN | "Existing tests changed by the epic": every changed leaf is named in the gate (`epics.md:4172-4175`) or is a helper |

### Run evidence

Run in this session on 2026-12-01, at `cfd0291` with a clean tree:

| Run | Result |
|---|---|
| `TZ=Europe/Madrid npm run check` (full) | exit 0: 487 unit, 2601 pytest with the coverage gate, 1025 e2e (none failed, flaky or skipped), smoke |
| E18-V1 probe: `backend/bookvie/intents/commit.py:71` changed to `if False and applied.committed and touch is not None:`, then `TZ=Europe/Madrid npx playwright test e2e/home-edits.spec.ts` | 6 failed, 1 passed. Each failure is at its criterion poll: AC-12 `:80`, AC-13 `:138` (finish from Book detail), the details edit `:163`, the Spine color `:179`, the Card-note delete `:205` and the automate star `:230`. The one pass is `:241`, which asserts that no second view is recorded and doesn't depend on the stamp. `commit.py` was restored from a saved copy, and `git status --short` then listed only this matrix |

---

## Oracle and scope

- **Oracle:** formal acceptance criteria in `epics.md`: Story 18.1 has 16 ACs, Story 18.2 has 14 and Story 18.3 has 8. They are numbered AC-1 onward, as the specs and ATDD checklists number them. Priorities come from the ATDD checklists' Test Strategy tables.
- **Counted:** the 38 story ACs.
- **Supplementary, not counted:** retro item 119's spec (4 ACs). It is a post-epic fix, not an Epic 18 story. It is traced below because it closes E18-V1 and E18-V2, which the retro's verdict listed as open.
- **Out of scope** (`epics.md:4183`, and AGENTS.md → Supported browser):
  - a label, help text or setting for the order, or an option to sort Home by Catalog's sort;
  - syncing recently viewed between browsers or putting it in an export;
  - a "recent" list or page of its own;
  - counting an agent's reads as touches;
  - a new agent tool or description;
  - behavior only Safari or Firefox shows.

---

## PHASE 1: REQUIREMENTS TRACEABILITY

### Coverage Summary

| Priority | ACs | FULL | Coverage |
|---|---|---|---|
| P0 | 6 | 6 | 100% |
| P1 | 29 | 29 | 100% |
| P2 | 3 | 3 | 100% |
| **Total** | **38** | **38** | **100%** |

### Detailed Mapping

#### Story 18.1: Home puts the recently used Books first

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 `slicePriority` is Main, Up next, then every other Book newest touch first, and each source alone moves its Book to the front; `lastTouched` holds exactly the ids after the head | P0 | FULL | `test_home_recency.py:151`; `test_home_slice.py:42` (the gate's rewritten leaf) |
| AC-2 a date-only value counts from 00:00 in the server's zone: the 09:00 page before the same-day pause, the 08:00 note before yesterday's finish, across both DST Sundays | P0 | FULL | `test_home_recency.py:227` |
| AC-3 with no Main, no Up next or neither, the head holds only the roles that exist, none in `lastTouched` | P1 | FULL | `test_home_recency.py:347`, `:435` (a role naming a missing Book); `test_home_slice.py` no-Main and no-roles cases |
| AC-4 equal instants go by the title key, then stored order, never Book id | P1 | FULL | `test_home_recency.py:367`; `test_home_slice.py:144` (the gate's re-expected tie) |
| AC-5 `schema.d.ts` gives `HomeView` a required `lastTouched`, `check:api` passes, fixtures carry it, and only the gate's leaves change | P1 | FULL | `test_home_recency.py:390`; `check:api` byte comparison; `test_views.py:18-27`, `views.test.ts:28-37` (the gate's named edits); "Existing tests changed by the epic" |
| AC-6 `get_home` returns the route's view, `slicePriority` and `lastTouched` included, with tools and descriptions unchanged | P1 | FULL | `test_home_recency.py:407`; unchanged `test_agent_read.py:288`, `:726` |
| AC-7 `lib/slice` packs the run into rows and keeps the first 3 at every bookcase width, Main first; fewer rows for a small library; filters never apply; no label | P0 | FULL | `home-recency.spec.ts:121`; unit `slice.test.ts:23`, `:31`, `:35`, `:43`, `:51`, `:55` |
| AC-8 under Title reversed, Pages and Author, Catalog's order is as before and Home's is one recency order; Home never reads the sort keys | P0 | FULL | `home-recency.spec.ts:171`; the reversed Home halves of `catalog-sort.spec.ts:134`, `:201`, `:237`, `:271`, `catalog-sort-direction.spec.ts:270`, `catalog-sort-direction-automate.spec.ts:134`, `:165` |
| AC-9 the merge keeps the head, orders by instant (not string), keeps the server's order for equal times, ignores unknown ids, and takes an empty recently viewed input | P1 | FULL | unit `slice.test.ts:67`, `:77`, `:91`, `:101`, `:112`, `:135`; `home-recency.spec.ts:209` |
| AC-10 Set as Up next on a never-read Book puts it second after the refetch, the old Up next goes back by its touch, and focus follows | P1 | FULL | `home-recency.spec.ts:249` |
| AC-11 an agent's Card note on a Book whose popover is open: on focus the popover moves with its spine, and focus stays inside it | P1 | FULL | `home-recency.spec.ts:315` |
| AC-12 a spine pushed past row 3 leaves the slice; focus goes to the spine now in its place, else the last one; an open popover closes the same way | P1 | FULL | `home-recency.spec.ts:346`, `:426` |
| AC-13 Left, Right, Home and End follow the slice's order; Up and Down keep the nearest-center rule | P1 | FULL | `home-recency.spec.ts:460`; automate `:590` (the roving Tab stop follows its Book) |
| AC-14 after Done on the page field, the finished Book stands right after Up next, scrolled into view, with the moment, header line and status; first with no Up next; a re-read plays only the ring | P1 | FULL | `home-recency.spec.ts:493`; `finish-moment.spec.ts:281` (AC-1), `:417` (AC-4), `:569` (below the fold) (the gate's named edits) |
| AC-15 Flow 17 without the Monday view: Atomic Habits, DDIA, A Philosophy of Software Design, Thinking in Systems on row 1, Refactoring by its pause, Catalog by Author | P1 | FULL | `home-recency.spec.ts:547` |
| AC-16 axe on Home has no violation, and the guards pass with no edit | P2 | FULL | `home-recency.spec.ts:565`; automate `:619` (forced colors, scoped to the Bookcase; see `deferred-work.md` on the shared primary Button); the guards in this session's full check |

#### Story 18.2: Edits count as use

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 every route (add, edit, cover, Spine color, star, update page, start, pause, finish, set Up next, mark and unmark Side read, edit Purpose, add, edit and delete a Card note) and every tool stamps its Book with the Clock's now, and Home puts it right after the head | P0 | FULL | `test_recent_edits.py:331` (28 cases); `test_recent_edits_follow_ups.py:63` (a cover from a URL); browser `home-edits.spec.ts:56`, `:145`, `:166`, `:182` (star, details edit, Spine color, Card-note delete), automate `:214`; the E18-V1 probe |
| AC-2 a start that pauses Main stamps only the started Book; a delete stamps nothing and its stamp drops on the next write | P1 | FULL | `test_recent_edits.py:359` |
| AC-3 a no-op edit, a star at its value and Up next on the Up next Book answer success, write no `library.json` and stamp nothing; a refusal and a `couldnt_save` stamp nothing | P1 | FULL | `test_recent_edits.py:417`; `test_recent_edits_follow_ups.py:84`; `test_agent_book_write.py:185`, `test_edit_card_note.py:293` (the gate's re-expected leaves) |
| AC-4 the home view fetched right after the answer already reflects the stamp | P1 | FULL | `test_recent_edits.py:455`; `test_recent_edits_follow_ups.py:104` (stamped after the store lock is released) |
| AC-5 a fault in the local-state write or in the stamp answers as without it, commits, logs one line, and keeps the derived touch | P1 | FULL | `test_recent_edits.py:493`; `test_recent_edits_follow_ups.py:129` |
| AC-6 a stored stamp later than now is kept | P1 | FULL | `test_recent_edits.py:528`, `:745`, `:760`; `test_recent_edits_follow_ups.py:203` |
| AC-7 a malformed, then an unreadable `local-state.json` is left byte-identical and the skip logged; an export or upload still replaces a malformed file | P1 | FULL | `test_recent_edits.py:550`; `test_recent_edits_follow_ups.py:153`, `:223` |
| AC-8 an upload, a stamp, an export and an upload keep all three groups | P1 | FULL | `test_recent_edits.py:590`; `test_agent_backup_upload.py:365` (the gate's AD-15 test) |
| AC-9 a restore and an export never write `recentEdits`; after a restore the view ignores stamps for Books it lacks | P1 | FULL | `test_recent_edits.py:628`; `test_recent_edits_follow_ups.py:177` (restore through the agent) |
| AC-10 no file, no group, a bad time and an unknown id give the derived order with no error; a missing group logs nothing | P1 | FULL | `test_recent_edits.py:683`, `:723`; unchanged `test_agent_backup_upload.py:732` |
| AC-11 the intents that took no Clock stamp with `--fake-today`'s noon | P1 | FULL | `test_recent_edits.py:809` (a real process, 8 routes and 5 tools); `test_reading_state_machine.py:387`, `:417`, `:438`, `:459` (the gate's named edits) |
| AC-12 starring a row-2 Book in its popover moves it right after the head; the popover moves and focus stays on the star; starring Main moves nothing | P1 | FULL | `home-edits.spec.ts:56`; automate `:214` (Space); `favourite-star.spec.ts:586` (the gate's re-expected leaf) |
| AC-13 a Main book finished from Book detail stands right after Up next, ahead of a Book touched earlier that day | P1 | FULL | `home-edits.spec.ts:99` (unmasked by item 119: the visit's view is pinned at 08:00, before the 09:00 note); 18.2's automate `finish-moment.spec.ts:623` (the moment plays on the finished spine); the E18-V1 probe |
| AC-14 only the gate's named leaves change; `commit` takes `touch` and `clock` keyword-only | P2 | FULL | `test_recent_edits.py:851`; `test_contract.py:83` (the gate's named edit); "Existing tests changed by the epic" |

#### Story 18.3: Viewing a Book counts as use, in this browser

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 opening a Book from Catalog and going Back puts it right after the head, and the key holds its id with the browser's instant | P0 | FULL | `home-views.spec.ts:84`; automate `:553` (views of the head move nothing); unit `recentlyViewed.test.ts:61`, `:70` |
| AC-2 a navigation, Back and Forward, and a reload each record a view; a focus refetch, a deleted Book and a failed view record nothing | P1 | FULL | `home-views.spec.ts:117`, `:178`, `:205`; `home-edits.spec.ts:241` (an edit on Book detail records no second view) |
| AC-3 a 10:00 view stands behind another Book's noon edit and a 13:00 view ahead of it | P1 | FULL | `home-views.spec.ts:240`; unit `slice.test.ts:117`, `:129` |
| AC-4 an agent's `get_book` moves nothing | P1 | FULL | `home-views.spec.ts:271` |
| AC-5 empty, throwing, non-object, one bad entry and an unknown id: the server's order plus the readable entries, no error or alert, the unknown id pruned; a key with nothing to drop is never written; only a view fetched since mount prunes | P1 | FULL | `home-views.spec.ts:289`; automate `:512` (a failed refetch prunes nothing), `:582` (no `setItem` at all); unit `recentlyViewed.test.ts:35` to `:115` |
| AC-6 recording sends no request, an export holds no view, and a second context sees none | P1 | FULL | `home-views.spec.ts:399`; automate `:631` |
| AC-7 Flow 17 with Monday's view of Refactoring; Set as Up next; a fresh context moves only Refactoring back | P1 | FULL | `home-views.spec.ts:444` |
| AC-8 no existing test changes, and the storage-key leaves keep their before-and-after reads | P2 | FULL | `home-views.spec.ts:482`; the storage-key leaves (`catalog-filter.spec.ts:601`, `favourites-chip.spec.ts:318-351`, `catalog-publisher-filter.spec.ts:451-493`, `restore.spec.ts:104`, `stats-finished.spec.ts:272`, `carried-search.spec.ts:171`) green in the full check |

#### Supplementary: Epic 18 retro item 119, unmask the Book-detail leaves and test another tab's view (not counted)

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 each leaf's stated order holds with the stamp on, and another tab's view counts on a mounted Home after focus | P1 | FULL | `home-views.spec.ts:700`; `home-edits.spec.ts:99`, `:145`, `:182` |
| AC-2 with the stamp disabled, every `home-edits.spec.ts` leaf fails | — | FULL | probed at the build and the review, and **re-run in this trace** (see "Run evidence") |
| AC-3 the once-per-mount mutant fails the another-tab leaf | — | FULL | probed at the ATDD, the build and the review (spec, Verification). This trace doesn't re-run it: no Epic 18 gate risk depends on it |
| AC-4 `npm run check` passes and the other leaves pass unchanged | — | FULL | this session's full check |

### Coverage heuristics

- **Error paths:**
  - a refusal, a conflict and a `couldnt_save` stamp nothing (`test_recent_edits.py:417`, `test_recent_edits_follow_ups.py:84`);
  - a fault in the stamp or the local-state write (`test_recent_edits.py:493`, `test_recent_edits_follow_ups.py:129`);
  - malformed and unreadable `local-state.json` (`test_recent_edits.py:550`);
  - damaged groups, bad times and unknown ids, on the server and in the browser (`test_recent_edits.py:683`, `home-views.spec.ts:289`);
  - a Book that can't load, a failed refetch, and a failed home refetch (`home-views.spec.ts:178`, `:205`, `:512`).
- **Accessibility:** axe on Home in both themes and under forced colors (`home-recency.spec.ts:565`, `:619`); the slice's keyboard model and focus after a refetch moves or drops a spine (18.1 AC-10 to AC-13, 18.2 AC-12).
- **Known accepted risks from the retro, not ACs:**
  - defer: E18-R1 (a future stamp pins its Book), E18-R4 (a prune during an in-flight refetch), E18-R5 (the Start dialog's focus fallback);
  - accept: E18-R2, E18-R3, E18-R6, E18-A2, E18-A3;
  - watch: E18-A1, and E18-A4's finish-moment width.

  None leaves a stated scenario untested.

### E18-V1 weighed against the stamps risk

The retro found that Story 18.3's view recording masked three of 18.2's browser leaves: the visit to Book detail recorded a view, and that view alone gave the asserted order. With the stamp disabled, only the Spine color leaf failed. The stamps risk then held at the route level only.

Item 119 pinned the views out of the way: AC-13 sets `page.clock` to 08:00 before the visit, and the gate leaves clear the visit's view before returning to Home. Its automate leaf (`home-edits.spec.ts:241`) pins the premise: an edit on Book detail records no second view. This trace re-ran the retro's probe at `cfd0291` (see "Run evidence"). Every leaf in `home-edits.spec.ts` fails without the stamp, so the browser half of the stamps risk is verified again. E18-V2 is closed by `home-views.spec.ts:700`.

### Existing tests changed by the epic

`git diff c4bbbe4 cfd0291` over `backend/tests`, `frontend/e2e`, `frontend/scripts` and the unit tests in `frontend/src`. These files existed before the epic and changed in it:

- **Named in the gate (`epics.md:4172-4175`):**
  - Story 18.1: `test_home_slice.py` (docstring, `:42`, `:144`), `test_views.py` (`HOME_EMPTY`), `views.test.ts`, `slice.test.ts`; `home-slice.spec.ts` (`:155`, `:350`, `:369`, and the oracle at `:432` and `:488`); the Home halves of `catalog-sort.spec.ts`, `catalog-sort-direction.spec.ts`, `catalog-sort-direction-automate.spec.ts`; the slice oracle of `catalog-filter.spec.ts`, `catalog-publisher-filter.spec.ts`, `favourites-chip.spec.ts`; `finish-moment.spec.ts` (`MAIN_AT_300_LAST_ROW`, AC-1, AC-4, below the fold);
  - Story 18.2: `test_agent_backup_upload.py:365`, `test_agent_book_write.py:183-185`, `test_agent_write.py:168`, `test_edit_card_note.py:293`, `test_contract.py:83`, `test_reading_state_machine.py:387`, `:417`, `:438`, `:459`, and `favourite-star.spec.ts:586`.
- **New leaves in an existing file:** `finish-moment.spec.ts:623` (18.2's automate, `8c95efe`).
- **Helpers, no leaf:** `backend/tests/helpers.py` (`FaultyFs` gains an optional `only`; the schema version 4 pin, now at `:414`, is untouched) and `frontend/e2e/home.ts` (fixtures and slice helpers).
- **Regenerated, never edited:** `frontend/src/api/generated/schema.d.ts`.

`test_store_commits.py` and `delete_book`'s leaf (`test_reading_state_machine.py:743`) didn't change, as the gate allows. Story 18.3 changed no existing test, as its gate says. No other existing test changed.

### Rejected evidence

None. Every test cited above ran green in this session.

### ATDD checklists

| Checklist | `[ ]` before | `[ ]` after |
|---|---|---|
| `atdd-checklist-18-1-home-puts-the-recently-used-books-first.md` | 0 | 0 |
| `atdd-checklist-18-2-edits-count-as-use.md` | 0 | 0 |
| `atdd-checklist-18-3-viewing-a-book-counts-as-use-in-this-browser.md` | 0 | 0 |
| `atdd-checklist-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md` (supplementary) | 0 | 0 |

No open line remains, so no checklist gap is carried into the gate.

---

## PHASE 2: GATE

### Gaps and recommendations

- **Coverage gaps:** none.
- **Open before Epic 19:**
  - **One unresolved "spine drift" entry,** added by item 119's review after item 121 had run: `deferred-work.md:2009` (AD-6, AD-15: Home reads `bookvie.recentlyViewed` on every render). `bmad-build` and `bmad-build-auto` stop at Epic 19's first story until it is reconciled (AGENTS.md → Architecture spine). It doesn't affect this gate.
  - **Sprint status:** item 119 reads `open` in `sprint-status.yaml`, but its spec is `done` and its review (`366f012`) and automate (`cfd0291`) have landed. Item 122 is this trace.
- **Outside the gate:**
  - Nothing from Epic 18 is pushed (E18-P2), so item 117's `e2e-count.mjs` change is still unexercised in CI.
  - The retro's deferred risks E18-R1, R4 and R5 stay recorded in the retro, with no action item.

### Waiver register review

No waiver is filed or needed.

### Next actions

1. Mark retro items 119 and 122 `done` in `sprint-status.yaml`.
2. Reconcile the spine for `deferred-work.md:2009` (AD-6, AD-15) before Epic 19's first story.
3. Then Epic 19's planning and first story may start.

---

## Gate summary

**PASS.**
- All 38 ACs have FULL coverage: P0 6/6, P1 29/29, P2 3/3.
- Every TR7 clause is met, and every Epic 18 P0 risk is green.
- The retro's E18-V1 is closed and re-probed here, and E18-V2 is closed.
