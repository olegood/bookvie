---
stepsCompleted: ['step-01-load-context', 'step-02-discover-tests', 'step-03-map-criteria', 'step-04-analyze-gaps', 'step-05-gate-decision']
lastStep: 'step-05-gate-decision'
lastSaved: '2026-11-28'
workflowType: 'testarch-trace'
traceTarget: 'epic 17'
gateType: 'epic'
coverageBasis: 'acceptance_criteria'
oracleConfidence: 'high'
oracleResolutionMode: 'formal_requirements'
oracleSources:
  - '_bmad-output/planning-artifacts/epics.md (TR7 :260; Epic 17 and its gate :3955-3970; Stories 17.1-17.2 :3974-4145)'
  - '_bmad-output/implementation-artifacts/spec-17-1-see-the-books-finished-in-a-range.md'
  - '_bmad-output/implementation-artifacts/spec-17-2-choose-a-month-or-year-by-its-bar.md'
  - '_bmad-output/implementation-artifacts/spec-epic-17-retro-item-112-rescue-focus-from-any-removed-stats-control.md (supplementary, not counted)'
  - '_bmad-output/implementation-artifacts/epic-17-retro-2026-11-27.md (action 115; findings E17-R1, E17-V1 to V4, E17-P2)'
  - '_bmad-output/test-artifacts/atdd-checklist-17-1-*.md, atdd-checklist-17-2-*.md (AC priorities)'
externalPointerStatus: 'not_used'
collectionStatus: 'COLLECTED'
sourceSha: '7617f3e'
---

# Traceability Matrix & Gate Decision: Epic 17, See the Books behind the numbers

**Target:** Epic 17, Stories 17.1 and 17.2 (gate type: epic). This is Epic 17 retro action 115 (`epic-17-retro-2026-11-27.md`, "Action items").
**Date:** 2026-11-28
**Evaluator:** Oleg (TEA Agent)
**Commit under trace:** `7617f3e`. It includes:
- retro item 112's fix (`cf537cf`), review (`c6eb8f9`) and automate (`57ee387`);
- item 113's gate amendment (`3791c4b`);
- items 116 to 118 (process files only);
- item 114's spine reconciliation (`7617f3e`, docs only).

This session's full `npm run check` ran on `7617f3e` with a clean tree.

**Gate thresholds:**
- **Coverage:** TR7 (`epics.md:260`) requires P0 = 100% and P1 ≥ 95%. That is stricter than the workflow default of 90%, so TR7 applies. Overall must be ≥ 80%.
- **Other TR7 clauses:** an API test for every error code, `check:api` clean, and coverage ≥ 90% on `domain/` and ≥ 80% on `intents/` + `store/`.
- **Epic 17 gate** (`epics.md:3958`): TR7 plus the plan's P0 risks green:
  - **The list adds up.** For every preset and for a Custom range starting mid-month, the rows equal the books count. With a bar selected, they equal that bar's books. A Book finished twice in the range has two rows, a back-filled finish is listed, and a side read isn't.
  - **Back restores it.** Choose Custom 1 February – 15 April 2026, select March, open a Book, then press Back: the same range, bar and list come back. Back again leaves Stats in one step.
  - **The bars are buttons.** They have names such as "March 2026, 3 books, 912 pages", `aria-pressed`, and one Tab stop. The arrows skip bars with no finishes, and Home and End work. The list widens by pressing the bar again or by Show the whole range.
  - **Existing tests are unchanged** except the leaves the gate names, as amended by item 113.

**Machine-readable:** `epic-17-gate-decision.json` in this folder.

**Live verification results:** none on file and none needed. Epic 17 has no manual AC and no Mac check (`epics.md:3970`).

**Waiver register:** `_bmad-output/test-artifacts/gate-waivers.md` holds no waiver against Epic 17, and none is needed.

**Tests added by this trace:** none. No product code, test or checklist was changed.

---

## Gate Decision: PASS

**Rationale:**
- **Coverage is 100% at every level:** P0 9/9, P1 17/17, P2 3/3, overall 29/29 of the Story 17.1 and 17.2 ACs. TR7's P0 = 100% and P1 ≥ 95% hold, and overall is above 80%. By the workflow's rule 4, the derived decision is **PASS**. No live evidence and no waiver are involved.
- **Every gate P0 risk is green** against tests that ran green in this trace (see "Epic 17 P0 risks" and "Run evidence").
- **The retro's E17-R1 is fixed, and the gaps E17-V1 to V3 and the finding E17-R2 are pinned.** Item 112 (`done`) moves focus from any removed Stats control to the chart's Tab stop, else the `h1`. It also clears the status region on a drop after a shown period. Its 10 leaves ran green here.
- **The retro's E17-P2 is closed.** Item 113 named the three leaves the gate missed (`epics.md:3964`), and the diff below shows no other changed leaf.
- **Every other retro item before Epic 18 is `done`:** 113, 114 (0 unresolved "spine drift" entries), 116, 117 and 118. This trace is 115.

### TR7 criteria and the Epic 17 gate

| Clause | Status | Evidence |
|---|---|---|
| P0 = 100% | MET (9/9) | "Coverage Summary" |
| P1 ≥ 95% | MET (17/17) | "Coverage Summary" |
| Every error code has an API test | MET, nothing new | Epic 17 adds no error code: `backend/bookvie` gains `StatsFinish`, `finishes` and `get_stats`'s description only. `get_stats`'s refusals are unchanged and tested (`test_agent_read.py:367`) |
| `check:api` clean | MET | exit 0 in this session's full check (Prettier, oxlint, `tsc -b`, unit tests, `schema.d.ts` byte comparison) |
| Coverage ≥ 90% `domain/`, ≥ 80% `intents/` + `store/` | MET | `coverage_gate.py`: domain 100.00% (468/468), intents + store 97.33% (2548/2618) |
| Plan's P0 risks green | MET | Next table |

### Epic 17 P0 risks

| Risk | Status | Tests (all green in this trace) |
|---|---|---|
| **The list adds up** for every preset and a mid-month Custom; with a bar, it equals the bar's books; a re-read gives two rows, a back-fill is listed, and a side read isn't | GREEN | `test_stats_finishes.py:162` (This month, This year, Last year, All time and Custom 15 February – 20 September: `len(finishes) == books`, `sum(finishedPages) == pages`; back-fill in, Kindred twice, the side read out); `stats-finished.spec.ts:46` (9 rows equal the books figure); `stats-bars-select.spec.ts:217` (March's 3 rows, as many as its bucket's books; 2024's 1 row) |
| **Back restores it:** Custom 1 Feb – 15 Apr 2026, March, a Book, Back, then Back again | GREEN | `stats-bars-select.spec.ts:496` (the same address, March pressed, the same three rows, the `h1` focused, `status` empty; Back once more lands on Home); `stats-finished.spec.ts:372` (17.1's range-only Back); automate `stats-bars-select-automate.spec.ts:310` (reload and Back/Forward) |
| **The bars are buttons:** names, `aria-pressed`, one Tab stop, skipping arrows, Home and End, widening by the bar and by Show the whole range | GREEN | `stats-bars-select.spec.ts:70` (the names, "1,335 pages" grouped, `aria-pressed="false"`, empty bars not focusable), `:149` (one Tab stop, the arrows skip, no wrap, Home and End), `:217` (Enter, Space, a click), `:280` (pressing the selected bar widens), `:318` (Show the whole range widens); unit `stats.test.ts:367` |
| **Existing tests unchanged** except the named leaves | GREEN | "Existing tests changed by the epic": every changed leaf is named in the gate (`epics.md:3960-3964`) or is a helper |

### Run evidence

Run in this session on 2026-11-28, at `7617f3e` with a clean tree:

| Run | Result |
|---|---|
| `TZ=Europe/Madrid npm run check` (full) | exit 0: 469 unit, 2538 pytest with the coverage gate, 989 e2e (none flaky or skipped), smoke |
| Of those, the Epic 17 e2e specs | 54 passed: `stats-finished.spec.ts` (12), `stats-finished-automate.spec.ts` (6), `stats-bars-select.spec.ts` (18), `stats-bars-select-automate.spec.ts` (8), `stats-bars-focus.spec.ts` (10); with `stats.spec.ts` and `stats-bars.spec.ts`, 29 more |

The retro's last full check (971 e2e, at the 17.2 review `874db5d`) predates item 112's leaves.

---

## Oracle and scope

- **Oracle:** formal acceptance criteria in `epics.md`: Story 17.1 has 16 ACs and Story 17.2 has 13. They are numbered AC-1 onward, as the specs and ATDD checklists number them. Priorities come from the ATDD checklists' Test Strategy tables.
- **Counted:** the 29 story ACs.
- **Supplementary, not counted:** retro item 112's spec (4 ACs). It is a post-epic fix, not an Epic 17 story. It is traced below because it closes E17-R1 and the held-view gaps, which the retro's verdict listed as open.
- **Out of scope** (`epics.md` FR-16 "Not included", and AGENTS.md → Supported browser):
  - the favourite star or "purpose fulfilled" on a row;
  - new presets;
  - paging, sorting, filtering or exporting the list;
  - a popup on a bar;
  - behavior only Safari or Firefox shows.

---

## PHASE 1: REQUIREMENTS TRACEABILITY

### Coverage Summary

| Priority | ACs | FULL | Coverage |
|---|---|---|---|
| P0 | 9 | 9 | 100% |
| P1 | 17 | 17 | 100% |
| P2 | 3 | 3 | 100% |
| **Total** | **29** | **29** | **100%** |

### Detailed Mapping

#### Story 17.1: See the Books finished in a range

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 `finishes` holds one `StatsFinish` per finished Reading in the range, read as stored. Its length equals `books` and its pages sum to `pages` for every preset and a mid-month Custom. The back-fill is in, a re-read gives two entries, the side read is out, and a null `finishedPages` is sent as 0 | P0 | FULL | `test_stats_finishes.py:162` |
| AC-2 the order is newest first, then the title key, Book id and stored order, the same on every fetch. All time has no paging, and an empty range or library gives `"finishes": []` | P0 | FULL | `test_stats_finishes.py:226`; `test_stats.py:253` (the gate's named edit) |
| AC-3 `schema.d.ts` gives `StatsView` a required `finishes: StatsFinish[]`, and `check:api` passes | P1 | FULL | `test_stats_finishes.py:288`; `check:api` byte comparison; `stats.spec.ts:119`, `:208` (the gate's named edits) |
| AC-4 `get_stats` returns the route's view with `finishes`, its refusals are unchanged, and its description is Story 17.1's text | P1 | FULL | `test_stats_finishes.py:313`; `test_agent_read.py:367` (refusals), `:390` (the description, via `agent_client.py` `_parse_descriptions`) |
| AC-5 This year shows the "Finished this year" `h2` over an `ol` of one row link per finish, in the view's order, as many rows as books. The row's content and its one-piece name are as specified, and the page neither sorts nor counts | P0 | FULL | `stats-finished.spec.ts:46`; unit `stats.test.ts:316` (`finishRowName`, `finishMeta`) |
| AC-6 the heading for each preset and each Custom form, built in `lib/stats` with unit cases | P1 | FULL | `stats-finished.spec.ts:99`; unit `stats.test.ts:300` |
| AC-7 an unrated, an author-less and a coverless row keep the layout. The typeset cover, the `stats-finished-row` tokens, the title-only underline and the forced-colors look are as specified | P1 | FULL | `stats-finished.spec.ts:136`; automate `stats-finished-automate.spec.ts:115` (light, dark, forced colors) |
| AC-8 an empty range shows no `h2` and no list, only the empty line | P1 | FULL | `stats-finished.spec.ts:213`; automate `:179` (All time with nothing finished) |
| AC-9 while the next range loads, the numbers, bars, heading and list stay the shown view's | P1 | FULL | `stats-finished.spec.ts:233`; automate `:197` |
| AC-10 a preset or a committed Custom replaces the address and never adds history. A reversed, half or empty Custom is handled as specified, a plain `/stats` isn't rewritten, and nothing is stored | P0 | FULL | `stats-finished.spec.ts:271` |
| AC-11 a range change keeps focus and scroll through the same-page marker, and the next route change still focuses its `h1`. Without the marker, a PUSH, a POP or a restored marker counts as a route change | P1 | FULL | `stats-finished.spec.ts:330`; unit `samePage.test.ts:6`, `:10`, `:17`, `:22`, `:27` |
| AC-12 Back from a Book returns to the same Custom range and list, at the top, `h1` focused and silent, and Back again leaves Stats | P0 | FULL | `stats-finished.spec.ts:372`; automate `stats-finished-automate.spec.ts:234` (Forward, reload) |
| AC-13 the Stats nav link on a ranged address opens a plain `/stats` without adding history | P1 | FULL | `stats-finished.spec.ts:417`; item 112's `stats-bars-focus.spec.ts:297` (from an address with `period`) |
| AC-14 a hand-typed address falls back quietly and is replaced, and a preset is kept by name in a later year | P1 | FULL | `stats-finished.spec.ts:441`; automate `stats-finished-automate.spec.ts:281`; unit `stats.test.ts:172`, `:212`, `:236` |
| AC-15 only my own range change is announced, and arriving by any route announces nothing | P1 | FULL | `stats-finished.spec.ts:483`; automate `stats-finished-automate.spec.ts:316` |
| AC-16 `period` is neither read nor written, and `copy.test.mjs` and axe pass with the list shown in both themes | P2 | FULL | `stats-finished.spec.ts:512` (axe and the Last year press; its `period` check was amended by 17.2, as the gate names, `epics.md:3964`); `copy.test.mjs` in the check |

#### Story 17.2: Choose a month or year by its bar

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 the chart is a "Finished by month" or "Finished by year" `group` of toggle bars named from their buckets. Empty bars are not buttons, can't be focused and have `aria-hidden` text, and the table still lists every period | P0 | FULL | `stats-bars-select.spec.ts:70`, `:130` (no finishes: no group); unit `stats.test.ts:367` |
| AC-2 one Tab stop on the latest bar. Left and Right skip empty bars without wrapping, Home and End work, and Up and Down do nothing. Tab back returns to the last focused bar, else the selected one, else the latest | P0 | FULL | `stats-bars-select.spec.ts:149`; automate `stats-bars-select-automate.spec.ts:42`, `:93` |
| AC-3 pressing March by Enter, Space or a click anywhere in its column narrows the list to its finishes, as many as its books. The numbers stay, focus stays, `status` announces the bucket's books, and `period` is written by a same-page replace | P0 | FULL | `stats-bars-select.spec.ts:217`; automate `stats-bars-select-automate.spec.ts:147`; unit `stats.test.ts:374`, `:412` |
| AC-4 pressing April moves the selection, and pressing it again widens the list, announces the range line and drops `period` | P1 | FULL | `stats-bars-select.spec.ts:280` |
| AC-5 Show the whole range sits beside the heading as a sibling of the `h2`, only while a bar is selected. Pressing it widens the list and focuses the released bar | P1 | FULL | `stats-bars-select.spec.ts:318`; automate `stats-bars-select-automate.spec.ts:188` |
| AC-6 the selected bar's ring and `ink` labels, the others' dimmed fill, no motion, the 6px focus ring, dark, and forced colors | P1 | FULL | `stats-bars-select.spec.ts:355`; automate `stats-bars-select-automate.spec.ts:238` |
| AC-7 another preset or Custom range, a year chart included, releases the bar, drops `period`, forgets the last focused bar and announces the range line | P1 | FULL | `stats-bars-select.spec.ts:455`, `:616`; automate `stats-bars-select-automate.spec.ts:280` |
| AC-8 Back from a Book returns to the same range, March selected and its three rows, `h1` focused and silent. Tab lands on March, and Back again leaves Stats | P0 | FULL | `stats-bars-select.spec.ts:496`; automate `stats-bars-select-automate.spec.ts:310` |
| AC-9 a `period` that isn't a bar with finishes is dropped quietly and never sent to the server | P1 | FULL | `stats-bars-select.spec.ts:540`, `:588`; unit `stats.test.ts:382`, `:236` (`arrivalSearch`) |
| AC-10 while the next range loads, no bar is a button and the list isn't narrowed | P1 | FULL | `stats-bars-select.spec.ts:636` |
| AC-11 a settled refetch that empties the selected bar releases it, widens the list and replaces the address, quietly. Focus moves to the chart's Tab stop, else the `h1`, and a failed refetch with a kept copy counts as settled | P1 | FULL | `stats-bars-select.spec.ts:673`, `:725`, `:769`; item 112's leaves (below) |
| AC-12 This month past midnight is not a range change, so the bar stays selected | P2 | FULL | `stats-bars-select.spec.ts:802`; automate `stats-bars-select-automate.spec.ts:360` (New Year); item 112's `stats-bars-focus.spec.ts:210` (focused through the hold) |
| AC-13 the existing Stats specs pass except the gate's named leaves, and `copy.test.mjs` and axe pass with a bar selected, in both themes, excluding `label-content-name-mismatch` for the bar buttons alone | P2 | FULL | `stats-bars-select.spec.ts:828`; `stats-bars.spec.ts` (the gate's named edits); this session's full check |

#### Supplementary: Epic 17 retro item 112, rescue focus from any removed Stats control (not counted)

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 each matrix row's focus, address, status and alert hold | P1 | FULL | `stats-bars-focus.spec.ts:90`, `:114`, `:138`, `:161`, `:187`, `:210`, `:255`, `:297`; automate `:327`, `:353`; unit `announce.test.ts:89`, `:97`, `:105`, `:115`; `stats.test.ts:236` to `:276` |
| AC-2 the midnight-focused leaf fails without the `:204` same-selection clause, or with `lostBar` cleared before the `settled` check | P1 | FULL | the first mutation was probed at the build and the review. The second is equivalent, and Oleg accepted it (spec's Review Findings). This trace doesn't re-run probes |
| AC-3 after a failed new-day fetch, the recovery leaves focus on the `h1` | P1 | FULL | `stats-bars-focus.spec.ts:255`, automate `:353` |
| AC-4 `npm run check` passes and every existing Stats leaf passes unchanged | — | FULL | this session's full check; `git diff cf537cf~1 7617f3e` changes no earlier Stats leaf |

### Coverage heuristics

- **Error paths:**
  - a failed refetch that keeps its copy (`stats-bars-select.spec.ts:769`);
  - a failed new-day fetch with no kept copy (`stats-bars-focus.spec.ts:255`, `:353`);
  - hand-typed and malformed addresses (17.1 AC-14, 17.2 AC-9);
  - the server's unchanged range refusals (`test_agent_read.py:367`).
- **Accessibility:**
  - axe in both themes, with the list shown (`stats-finished.spec.ts:512`) and with a bar selected (`stats-bars-select.spec.ts:828`), through `statsAxeViolations`, whose only exclusion is the bar buttons' `label-content-name-mismatch` (UX-DR109);
  - forced colors (17.1 AC-7, 17.2 AC-6);
  - the bars' keyboard model (17.2 AC-2);
  - focus after every removal (17.2 AC-11, item 112).
- **Known accepted risks from the retro, not ACs:**
  - accept: E17-R3, the one-frame flash on `?range=bogus&period=…` with a cached view;
  - accept: E17-V4, the `main.tsx` subscription has no unit test and is covered by e2e;
  - watch: E17-A1 to A3, E17-P5 and E17-P8.

  None leaves a stated scenario untested.

### Existing tests changed by the epic

`git diff 96897ab 7617f3e` over `backend/tests`, `frontend/e2e`, `frontend/scripts` and the unit tests in `frontend/src`. These files existed before the epic and changed in it:

- **Named in the gate (`epics.md:3960-3964`):**
  - `backend/tests/test_stats.py:253` (gains `"finishes": []`);
  - `backend/tests/agent_client.py` `_parse_descriptions`;
  - `frontend/e2e/stats.spec.ts:119` and `:208` (Story 17.1), and `:299` (axe through `statsAxeViolations`, named by item 113);
  - `frontend/e2e/stats-bars.spec.ts:77–81`, `:182` and `:236`, as the gate lists them (now at `:84`, `:185–188` and `:242`, each finding the chart through its group);
  - `stats-finished.spec.ts:526` and `:531–535` (Story 17.1's own leaves, named by item 113).
- **Only gains cases (no line removed):** `frontend/src/lib/stats.test.ts` and `frontend/src/lib/announce.test.ts`. The gate expects this of `lib/stats.test.ts` (`epics.md:3966`); `announce.test.ts` gains item 112's `clearStatus` cases.
- **Helpers, no leaf:** `frontend/e2e/stats.ts` (fixtures, `statsAxeViolations`, bar and row helpers).
- **Regenerated, never edited:** `frontend/src/api/generated/schema.d.ts`.

No other existing test changed. E17-P2's gap is closed.

### Rejected evidence

None. Every test cited above ran green in this session.

### ATDD checklists

| Checklist | `[ ]` before | `[ ]` after |
|---|---|---|
| `atdd-checklist-17-1-see-the-books-finished-in-a-range.md` | 0 | 0 |
| `atdd-checklist-17-2-choose-a-month-or-year-by-its-bar.md` | 0 | 0 |

Item 112 ran as a standalone spec with no ATDD checklist of its own (its leaves are listed in the spec). No open line remains, so no checklist gap is carried into the gate.

---

## PHASE 2: GATE

### Gaps and recommendations

- **Coverage gaps:** none.
- **Open before Epic 18:** none once this trace lands. Items 112 to 114 and 116 to 118 are `done`, and the drift scan finds 0 unresolved "spine drift" entries.
- **Outside the gate:**
  - `origin/master` is still at the red `0f2803f` until Oleg pushes (retro "Open questions"). Item 117's `e2e-count.mjs` change is in the local history.
  - The flake E17-P5 (`search-boxes-automate.spec.ts:195`) is on watch. It passed in this run.

### Waiver register review

No waiver is filed or needed.

### Next actions

1. Mark retro item 115 `done` in `sprint-status.yaml` with this trace.
2. Epic 18's planning and first story may start. The spine gate is clear.

---

## Gate summary

**PASS.**
- All 29 ACs have FULL coverage: P0 9/9, P1 17/17, P2 3/3.
- Every TR7 clause is met, and every Epic 17 P0 risk is green.
- The retro's E17-R1 is fixed and tested, and its E17-P2 gap is closed.
