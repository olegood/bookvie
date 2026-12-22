---
stepsCompleted: ['step-01-load-context', 'step-02-discover-tests', 'step-03-map-criteria', 'step-04-analyze-gaps', 'step-05-gate-decision']
lastStep: 'step-05-gate-decision'
lastSaved: '2026-12-22'
workflowType: 'testarch-trace'
traceTarget: 'epic 20'
gateType: 'epic'
coverageBasis: 'acceptance_criteria'
oracleConfidence: 'high'
oracleResolutionMode: 'formal_requirements'
oracleSources:
  - '_bmad-output/planning-artifacts/epics.md (TR7 :310; Epic 20 and its gate :4931-4957; Stories 20.1-20.3 :4959, :5059, :5127)'
  - '_bmad-output/implementation-artifacts/spec-20-1-finished-spines-step-back.md'
  - '_bmad-output/implementation-artifacts/spec-20-2-finished-covers-go-gray-and-stamped.md'
  - '_bmad-output/implementation-artifacts/spec-20-3-finished-thumbnails-get-the-mini-stamp.md'
  - '_bmad-output/implementation-artifacts/epic-20-retro-2026-12-22.md (action 138; findings E20-V1 to V4, E20-C1, C2)'
  - '_bmad-output/test-artifacts/atdd-checklist-20-1-*.md to atdd-checklist-20-3-*.md (AC numbering and priorities)'
externalPointerStatus: 'not_used'
collectionStatus: 'COLLECTED'
sourceSha: '96bae45'
---

# Traceability Matrix & Gate Decision: Epic 20, Let finished Books step back

**Target:** Epic 20, Stories 20.1 to 20.3 (gate type: epic). This is Epic 20 retro action 138 (`epic-20-retro-2026-12-22.md`, "Action items").
**Date:** 2026-12-22
**Evaluator:** Oleg (TEA Agent)
**Commit under trace:** `96bae45`. It includes the three stories, the retro, and retro items 136 (tests), 137 (spine), 139 (tests; CI not yet run), 140 and 141 (process files) and 142 (planning docs).

The first pass at `96bae45` gave **FAIL**: six criteria each had a clause with no assertion, four of them P0. Oleg chose to add the tests and gate again. This is the second pass, on `96bae45` plus those tests, with no change to the app's code.

**Gate thresholds:**
- **Coverage:** TR7 (`epics.md:310`) requires P0 = 100% and P1 ≥ 95%, stricter than the workflow default of 90%, so TR7 applies. Overall must be ≥ 80%.
- **Other TR7 clauses:** an API test for every error code, `check:api` clean, and coverage ≥ 90% on `domain/` and ≥ 80% on `intents/` + `store/`.
- **Epic 20 gate** (`epics.md:4935`): TR7 plus one derivation through `lib/finishedLook` (AR102), a leaf per surface for a finished Book, a re-read at its percentage, a re-read at 0% and a re-read queued in Up next; the fade toward the theme's wall in light and dark with the label strip, label, `spine-edge` and a typeset plate at full strength; the full-color surfaces kept (AR110); names unchanged and the stamp and gray `aria-hidden`; nothing animating on load; and existing tests unchanged except the leaves it names.

**Machine-readable:** `epic-20-gate-decision.json` in this folder. As for Epics 15 to 19, there is no `e2e-trace-summary.json`.

**Live verification results:** none on file and none needed. Epic 20 has no Mac check (`epics.md`, Epic 20, "Mac checks").

**Waiver register:** `_bmad-output/test-artifacts/gate-waivers.md` holds no waiver against Epic 20, and this trace files none.

**Tests added by this trace:** four leaves and one assertion, all in Epic 20's own spec files. No product code or checklist was changed, and every mutation was reversed by hand.
- `finished-automate.spec.ts:155` (20.1 AC-16, P0): nothing animates on load where a finished Book is re-inked, grayed or stamped.
- `finished-covers-automate.spec.ts:370` (20.2 AC-1, P0): a finished tile's picture keeps its hairline, in light and dark.
- `finished-covers-automate.spec.ts:406` (20.2 AC-9, P1): Book detail's re-ink line under forced colors.
- `finished-thumbnails-automate.spec.ts:223` (20.3 AC-1, P0, and AC-7, P1): the empty card's suggestion with no cover, never finished, and under axe.
- `finish-moment-fade.spec.ts:155-156` (20.1 AC-12, P0): the ring's own fade lasts about 600 ms, inside the existing leaf at `:123`.

---

## Gate Decision: PASS

**Rationale:**
- **Coverage is 100% at every level:** P0 15/15, P1 18/18, P2 3/3, overall 36/36 of the Story 20.1 to 20.3 ACs. TR7's P0 = 100% and P1 ≥ 95% hold, and overall is above 80%. By the workflow's rule 4, the derived decision is **PASS**. No live evidence and no waiver are involved.
- **The first pass was a FAIL** on P0 11/15 and P1 16/18. The app was right in every case, but a broken version passed every test. Each gap is closed by a test that fails under a mutation of its behavior (see "The six gaps of the first pass").
- **Every Epic 20 gate clause is met** against tests that ran green in this trace (next section).
- **E20-V1 and E20-V2, weighed here, are closed** by item 136 (`96bae45`). E20-V3, which the retro deferred, is closed too, by `finished-automate.spec.ts:155`.

### TR7 criteria and the Epic 20 gate

| Clause | Status | Evidence |
|---|---|---|
| P0 = 100% | MET (15/15) | "Coverage Summary" |
| P1 ≥ 95% | MET (18/18) | "Coverage Summary" |
| Every error code has an API test | MET (none new) | Epic 20 adds no route, intent or error code. `test_finished_facts.py:227` shows no tool changed, and `test_intent_routes.py` pins the routes |
| `check:api` clean | MET | exit 0 in the second pass's full check (Prettier, oxlint, `tsc -b`, the unit tests, the `schema.d.ts` byte comparison) |
| Coverage ≥ 90% `domain/`, ≥ 80% `intents/` + `store/` | MET | `coverage_gate.py`: domain 100.00% (578/578), intents + store 97.76% (2791/2855) |
| Epic 20 gate clauses | MET | Next table |

### Epic 20 gate clauses

| Clause | Status | Tests (all green in this trace) |
|---|---|---|
| **One derivation:** the look comes only from `finished` and `percent` through `lib/finishedLook` (AR102) | GREEN | `finishedLook.test.ts:14` (the four cases and more). No source scan checks the surfaces: the ATDD retired it to the review (`atdd-checklist-20-1-*.md:142`). Behavior tells the cases apart instead: every surface has a 0% re-read, a paused re-read in Up next and a not-started one (next table). Item 136 re-ran E20-V1's mutation (`CoverThumb.tsx` drawing from `percent`), which now fails `finished-segments.spec.ts:116` |
| **A leaf per surface** for finished, re-read at its percentage, at 0% and queued in Up next | GREEN | "Surfaces" table below |
| **The fade toward the wall** in light and dark; the label strip, label, `spine-edge` and a typeset plate at full strength | GREEN | `finished-spines.spec.ts:184` (Catalog and Home, both themes); `finished-segments.spec.ts:48`; `finished-covers.spec.ts:109`; `finished-thumbnails.spec.ts:231`; `finished-covers-automate.spec.ts:251` (dark re-inks) |
| **AR103:** no fill through `opacity` or a `filter` | GREEN | `finished-spines.spec.ts:134` (the module scan); `:270` with `drawnThrough` on the List glyph, the popover glyph and the legend swatch (item 136, E20-V2) |
| **Full color kept (AR110):** Card note boxes, the open box strip, Change color's swatches, the From cover dot, the meter | GREEN | `finished-spines.spec.ts:330`; `finished-automate.spec.ts:122`; `card-note-boxes.spec.ts:315`; `open-box.spec.ts:60`; `bookcase.spec.ts:167`; the meter around a finish, `finish-moment-fade.spec.ts:123`, `:182` |
| **Names unchanged;** the stamp and the gray `aria-hidden` | GREEN | `finished-spines.spec.ts:184`; `finished-covers.spec.ts:707`; `finished-thumbnails.spec.ts:526`; `finished-thumbnails-automate.spec.ts:119`, `:223`; the axe runs on Tiles, Book detail, Stats, Home's pane and suggestion, and a sequence page |
| **Nothing animates on load** | GREEN | `app-shell.spec.ts:242`; `finished-automate.spec.ts:155` (**added by this trace**: every page with a re-inked spine, segment, picture or thumbnail); `finish-moment-fade.spec.ts:387` (no replay); `finished-covers.spec.ts:248` (a tile's picture after it loads) |
| **Existing tests unchanged except the named leaves** | GREEN | "Existing tests changed by the epic" |

### Surfaces

| Surface | Finished | Re-read at its percentage | Re-read at 0% | Queued in Up next, not started |
|---|---|---|---|---|
| Bookcase spines, Catalog and Home | `finished-spines.spec.ts:184` | `:224` (12% Main, 40% paused); `home-slice.spec.ts:205`; `finished-automate.spec.ts:96` (dark) | `finished-spines.spec.ts:224` (third) | `finished-spines.spec.ts:224` (fourth), `:184` (with the marker) |
| List glyph, popover glyph, legend swatch | `finished-spines.spec.ts:270` | faded only, never re-inked (`:270`) | the same | the same |
| Sequence segments: card, open page, Home's pane | `finished-segments.spec.ts:48` | `:48` (13%) | `:116` | `:116` |
| Catalog tiles: picture and typeset | `finished-covers.spec.ts:109` | `:188` (12% picture, 40% typeset); `finished-covers-automate.spec.ts:73` (100%), `:251` (dark) | `finished-covers.spec.ts:188` (Middlemarch) | a tile gets `finished` and the catalog view's `percent`, null with no current Reading, the same input as a finished tile (`:109`) |
| Book detail and the Main book card | `finished-covers.spec.ts:358` | `:475` (40%); `finished-covers-automate.spec.ts:334` (no picture), `:406` (forced colors) | `finished-covers.spec.ts:358` (the card's re-reads at p.0) | Book detail as a finished Book (`:358`) |
| Thumbnails in Up next and the suggestion | `finished-thumbnails.spec.ts:125`; `finished-thumbnails-automate.spec.ts:223` | `finished-thumbnails.spec.ts:125` (40%, both) | a re-read at p.0 is the Main book, never in Up next | `finished-thumbnails.spec.ts:125` (Dune, not started) |
| Thumbnails in Stats and a sequence's rows | `finished-thumbnails.spec.ts:231`, `:301` | `:231` (12%), `:301` (13%), `:589`; `finished-thumbnails-automate.spec.ts:71` (100%) | `finished-segments.spec.ts:116` (GROUND's typeset thumbnail; item 136, E20-V1) | Stats lists finishes; a sequence row is read as above |

### Run evidence

Run in this session on 2026-12-22, at `96bae45`:

| Run | Result |
|---|---|
| **Second pass:** `npm run check` (full, under `caffeinate -i`), with the trace's tests as the only change outside this folder | exit 0: 545 unit, 3130 pytest with the coverage gate, 1300 e2e (none failed, flaky or skipped), smoke |
| The four new leaves and the extended `:123`, unchanged app code, `--repeat-each=10` | 50 passed |
| Ring mutation: `Bookcase.module.css`, `.spine:not(.highlight)`'s `box-shadow` transition 600 → 200 ms; `finish-moment-fade.spec.ts:123` | failed at `:155`, "the ring's fade" (received 200) |
| Load mutation: `FinishedCover.module.css`, `.grayed` gets `transition: filter 300ms`; `finished-automate.spec.ts:155` and `app-shell.spec.ts:242` | `:155` failed on `/` (two `transitionrun … filter`, the Main card and Up next pictures); `app-shell.spec.ts:242` passed, so the gap was real |
| Hairline mutation: `.grayed` gets `border-width: 0 !important`; `finished-covers-automate.spec.ts:370` | failed in light ("1px" became "0px") |
| Forced-colors mutation: `finished.module.css`, the forced `.reinkLine` keeps its own color (`forced-color-adjust: none` for `border-top-color: CanvasText`); `finished-covers-automate.spec.ts:406` | failed: no CanvasText line (0 px) |
| Placeholder mutation: `Cover.tsx`, no finished layer on the placeholder at `thumb`; `finished-thumbnails-automate.spec.ts:223` | failed at the suggested Good Omens: no stamp (0 of 1) |
| Axe mutation: `FinishedCover.tsx`, the layer `role="img"` in place of `aria-hidden`; the same leaf | failed: "Good Omens light: role-img-alt (1)" |
| First pass: `npm run check` (full, clean tree) | exit 0: 545 unit, 3130 pytest with the coverage gate, 1296 e2e (none failed, flaky or skipped), smoke |

The SPA was rebuilt by the e2e global setup for each mutation and after the last one. Each edit was reversed by hand: the four app files' checksums are the ones from before, and `git status` shows `frontend/src` clean.

---

## Oracle and scope

- **Oracle:** formal acceptance criteria in `epics.md`: Story 20.1 has 17 ACs, 20.2 has 11 and 20.3 has 8, numbered as the ATDD checklists number them, one per Given/When/Then block. Priorities come from the checklists' Test Strategy tables.
- **Counted:** the 36 story ACs, with item 142's edits (Book detail has no status-line glyph, `epics.md` 20.1 AC-8).
- **Supplementary, not counted:** retro items 136 and 139, traced where they close E20-V1, V2 and C1.
- **Out of scope:** the list in `epics.md`, Epic 20, "Out of scope", and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

---

## PHASE 1: REQUIREMENTS TRACEABILITY

### Coverage Summary

| Priority | ACs | FULL | Coverage |
|---|---|---|---|
| P0 | 15 | 15 | 100% |
| P1 | 18 | 18 | 100% |
| P2 | 3 | 3 | 100% |
| **Total** | **36** | **36** | **100%** |

### Detailed Mapping

#### Story 20.1: Finished spines step back

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 `mainBook.finished`, `upNext.finished` and `percent`, `SequenceBook.percent`, the `book` view's `percent`, and each finish's current `percent`; no `spineColor` on `upNext`; required in OpenAPI | P0 | FULL | `test_finished_facts.py:125` (every view, the 2025 finish carrying 12); `test_finished_facts_automate.py:19`, `:46` |
| AC-2 nothing stored changes; `schema.d.ts` regenerated | P1 | FULL | `test_finished_facts.py:199` (bytes after a fetch, a restart and a reload; `schemaVersion` 7; stored keys); `test_store.py`'s golden files; `check:api`'s byte comparison |
| AC-3 `get_stats`'s description; the four read tools answer as the views; no tool or intent changes | P1 | FULL | `test_finished_facts.py:227` (full equality with each view); `test_stats_finishes.py:315`; `test_intent_routes.py` |
| AC-4 `finishedLook`'s four cases; no surface reads `role`, `currentPage`, `pagesRead` or the Readings for the look | P0 | FULL | `finishedLook.test.ts:14`; the surfaces through behavior (gate table, "One derivation") |
| AC-5 the `--finished-*` tokens character for character; the fade in `finished.module.css`; no component writes the fade, wash, rotation or navy; no `opacity` or `filter` | P1 | FULL | `finished-spines.spec.ts:134` (tokens both ways, the module, the source scan); `:270` (`drawnThrough`, item 136) |
| AC-6 finished *Dune* faded 50% toward the wall on Catalog and Home, light and dark; strip, label and edge full; name unchanged; Up next faded with its marker | P0 | FULL | `finished-spines.spec.ts:184`; `bookcase.spec.ts:88` |
| AC-7 re-read at 12% with the line and the Main marker; 40% paused with its marker; p.0 and queued faded with no re-ink | P0 | FULL | `finished-spines.spec.ts:224`; `home-slice.spec.ts:205`; `finished-automate.spec.ts:96` (dark) |
| AC-8 the List glyph, popover glyph and legend swatch faded only; no legend item for a re-ink | P1 | FULL | `finished-spines.spec.ts:270` |
| AC-9 swatches, the From cover dot, the color line, box fronts and the strip at full color; the meter unchanged | P1 | FULL | `finished-spines.spec.ts:330`; `finished-automate.spec.ts:122`; `card-note-boxes.spec.ts:315`; `open-box.spec.ts:60`; `bookcase.spec.ts:167` |
| AC-10 forced colors: the read spine's own fill faded, re-inked with a `CanvasText` line and edge | P1 | FULL | `finished-spines.spec.ts:362` |
| AC-11 segments faded with the read edge, re-inked to 13% under the line, full-but-unfinished outlined, `CanvasText` under forced colors; on the card, open page and pane, light and dark | P0 | FULL | `finished-segments.spec.ts:48`, `:116`; `sequence-bar.spec.ts:65`; `test_sequences.py:619` (pages counted) |
| AC-12 the finish fills in full color over 600 ms with the ring, the ring holds, **then fades over about 600 ms** with the spine; the segment in step; header, meter and announcement unchanged | P0 | FULL | `finish-moment-fade.spec.ts:123` (**ring duration added by this trace**, `:155-156`); `finish-moment.spec.ts:88` |
| AC-13 a re-read's re-ink fills from 40% and fades, from Home and Book detail; "again."; the meter; `fromReinkPercent` | P0 | FULL | `finish-moment-fade.spec.ts:182`; `finish-moment.spec.ts:198`; `finish-moment-follow-ups.spec.ts:158`; `finished-automate.spec.ts:55` |
| AC-14 reduced motion lands faded at once; the ring has no transition | P1 | FULL | `finish-moment-fade.spec.ts:236`; `finish-moment.spec.ts:228` |
| AC-15 while `sequences` loads: an outline filled to its start, a re-read faded at its re-ink; both play together; the pane keeps the moment | P1 | FULL | `finish-moment-fade.spec.ts:279` |
| AC-16 nothing replays after a reload, a return, another tab or a failed view; **nothing animates on load**; `useFinishPhase`'s five stages and one mapping | P0 | FULL | `finish-moment-fade.spec.ts:387`; `app-shell.spec.ts:242`; `finished-automate.spec.ts:155` (**added by this trace**); `useFinishMoment.test.ts` (`momentLook`) |
| AC-17 `npm run check` passes; only the gate's leaves change | P2 | FULL | this session's two full checks; `test_finished_facts.py:268`; "Existing tests changed by the epic" |

#### Story 20.2: Finished covers go gray and stamped

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 a picture tile gray under the 20% wash **with its hairline**; a typeset one faded with its plate and text full; a broken one the same; one stamp, −12deg, centered on the visible cover, above the wash, the same in both themes; it may overhang | P0 | FULL | `finished-covers.spec.ts:109`; `finished-covers-automate.spec.ts:370` (**hairline, added by this trace**), `:209` (halo); `catalog-tile-marks.spec.ts:624` (overhang); `catalog-tile-marks-automate.spec.ts:196` (stamp size) |
| AC-2 a re-read picture full below 12% under the line, gray above; typeset full to 40%; stamp and bar kept; no re-ink and no line at 0% | P0 | FULL | `finished-covers.spec.ts:188`; `finished-covers-automate.spec.ts:73`, `:251` |
| AC-3 nothing over a loading tile; the gray, wash and stamp arrive with the cover and never move | P1 | FULL | `finished-covers.spec.ts:248`; `catalog-tile-marks.spec.ts:523` (item 139 narrowed its scan to the cover box) |
| AC-4 the ribbon gone from code, rules, tokens and comments; one mark per tile; the star top left above the stamp and wash; Tab order | P1 | FULL | `finished-covers.spec.ts:286`; `favourite-star.spec.ts:232` |
| AC-5 Book detail and the Main card: picture gray, washed, stamped; placeholder stamped; broken file → placeholder, stamped; `Cover`'s load state at both sizes | P0 | FULL | `finished-covers.spec.ts:358`; `finished-covers-automate.spec.ts:293` (`thumb`) |
| AC-6 a re-read Main card at 40% under the line, stamped, one named image | P0 | FULL | `finished-covers.spec.ts:475`; `finished-covers-automate.spec.ts:334` |
| AC-7 a never-finished cover has no filter, wash or stamp; Up next's `Cover` as before | P1 | FULL | `finished-covers.spec.ts:532`; `catalog-tiles.spec.ts:235` |
| AC-8 one layer for `Cover` and `CatalogTiles`, in a frame hugging the visible cover; the stamp an inline SVG with fixed geometry and token colors | P1 | FULL | `finished-covers.spec.ts:579`; `finished-covers-automate.spec.ts:157` |
| AC-9 forced colors: the stamp's paper, rules and word; a picture's gray and wash kept, its line `CanvasText`; typeset `Canvas` with a `CanvasText` border; bar and hairline as before; on the Tiles, **Book detail** and Home | P1 | FULL | `finished-covers.spec.ts:651`; `finished-covers-automate.spec.ts:134`, `:406` (**Book detail, added by this trace**), `:440` (Home); `catalog-tile-marks.spec.ts:404` |
| AC-10 axe on Tiles and Book detail in both themes; no name or role from the stamp; nothing animates on load; gray at once after a finish | P1 | FULL | `finished-covers.spec.ts:707`; `book-detail.spec.ts:536`; `app-shell.spec.ts:242`; `finished-automate.spec.ts:155` |
| AC-11 `npm run check` passes; only the gate's leaves change | P2 | FULL | this session's two full checks; `finished-covers.spec.ts:788`; "Existing tests changed by the epic" |

#### Story 20.3: Finished thumbnails get the mini stamp

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 in the Up next pane and **the empty card's suggestion**: a picture gray, washed, mini-stamped, no re-ink; **no cover** and a broken file the placeholder, stamped; paused at 40% re-inked; never finished as before | P0 | FULL | `finished-thumbnails.spec.ts:125`; `finished-thumbnails-automate.spec.ts:223` (**the suggestion with no cover and never finished, added by this trace**), `:271` |
| AC-2 Stats: pictures gray and washed, missing and broken covers faded typeset with a full, empty plate, both rows of a re-read at 12%, in light and dark; no image exposed; names unchanged | P0 | FULL | `finished-thumbnails.spec.ts:231`; `stats-finished.spec.ts:138` |
| AC-3 a sequence's rows: picture, typeset, re-read at 13%, never finished | P0 | FULL | `finished-thumbnails.spec.ts:301`, `:654`; `sequences-follow-ups.spec.ts:552` |
| AC-4 the mini stamp's tokens, −12deg and centered, the same in both themes, at every size; an SVG the minimum font size can't enlarge | P1 | FULL | `finished-thumbnails.spec.ts:363`; `finished-thumbnails-automate.spec.ts:152`, `:196`. The minimum font size can't be set from Playwright; the leaf pins the means (`viewBox`, `textLength`; `atdd-checklist-20-3-*.md:169`) |
| AC-5 nothing over a loading thumbnail; all at once; the `img` or box the outermost 44×64 filled element, the plate its first filled child | P1 | FULL | `finished-thumbnails.spec.ts:410`; `finished-thumbnails-automate.spec.ts:271` |
| AC-6 forced colors: the mini stamp, a picture's gray and line, typeset `Canvas` with a `Canvas` plate, the hairline | P1 | FULL | `finished-thumbnails.spec.ts:466`; `finished-thumbnails-automate.spec.ts:196`; `stats-finished-automate.spec.ts:91` |
| AC-7 axe on Stats and Home in both themes, **the suggestion included**; no name or role from the stamp; nothing animates on load | P1 | FULL | `finished-thumbnails.spec.ts:526`; `finished-thumbnails-automate.spec.ts:119`, `:223` (**the suggestion, added by this trace**); `finished-automate.spec.ts:155` |
| AC-8 `npm run check` passes; only the gate's leaves change | P2 | FULL | this session's two full checks; `finished-thumbnails.spec.ts:575`; "Existing tests changed by the epic" |

### The six gaps of the first pass

Three read-only agents mapped each story's criteria clause by clause; each gap below was re-read in the test files before it was counted.

- **P0, 20.1 AC-12:** "the ring holds about 600 ms at full; **then it fades over about 600 ms**". `finish-moment-fade.spec.ts:123` timed when the ring's fade started, and the spine's fade, but not how long the ring's took; no other leaf did either. Now `:155-156` do.
- **P0, 20.1 AC-16:** "nothing animates on load (`app-shell.spec.ts:242`)". That leaf seeds one finished Book with no cover and no re-read, so no re-inked spine or segment, grayed picture or picture thumbnail was ever loaded with motion allowed. This is the retro's E20-V3, which it deferred for thumbnails. `finished-automate.spec.ts:155` loads all nine pages that draw them. A transition on the gray fails it on Home, and `app-shell.spec.ts:242` passes under that mutation.
- **P0, 20.2 AC-1:** "*Dune*'s visible cover is gray … **with its hairline**". `coverColumn` steps 1.5px in to skip the hairline, and the only finished hairline check was under forced colors (`catalog-tile-marks.spec.ts:481`). `finished-covers-automate.spec.ts:370` reads it in both themes.
- **P0, 20.3 AC-1:** "with none (the empty card's suggestion) … **the no-cover placeholder** is unchanged but carries the mini stamp". The suggestion was read for a picture, a broken file and a re-read; Good Omens (no cover) only in the pane. `finished-thumbnails-automate.spec.ts:223` reads it, and the never-finished suggestion as before.
- **P1, 20.2 AC-9:** "When the Tiles, **Book detail** and Home render … its re-ink line is `CanvasText`". Tiles and Home were read; Book detail only for the stamp's word. `finished-covers-automate.spec.ts:406` reads its line, its gray and its stamp's paper and word.
- **P1, 20.3 AC-7:** "the Stats finished list and Home with finished Books … axe runs". Home's axe ran on the Up next pane only, never on the suggestion of a finished Book. `finished-thumbnails-automate.spec.ts:223` runs it with the stamped placeholder and the stamped picture, in both themes.

### E20-V1 to V3 weighed

- **E20-V1** (no typeset re-read at 0%): closed by item 136. `finished-segments.spec.ts:116` reads GROUND's row thumbnail faded with no line, and the retro's `CoverThumb.tsx` mutation now fails it (item 136's run). A typeset *tile* at 0% has no leaf; `CatalogTiles.tsx` draws the typeset re-ink only from `look.reink` (`:65`), the same rule the picture leaf at `finished-covers.spec.ts:188` exercises.
- **E20-V2** (AR103 only in `finished.module.css`): closed by item 136. `drawnThrough` on the List glyph, the popover glyph and the legend swatch; the retro's `opacity: 0.6` and a `saturate` filter each fail `finished-spines.spec.ts:270`.
- **E20-V3** (load motion on thumbnails, deferred): closed by this trace's `finished-automate.spec.ts:155`.

### Coverage heuristics

- **Endpoints:** no new route or intent. The five new view fields are compared view by view and tool by tool (`test_finished_facts.py:125`, `:227`).
- **States:** finished, re-read at a percentage, at 0%, at 100% and queued; picture, no cover and a broken file; loading; light, dark and forced colors; reduced motion; a held `sequences` view, a reload, another tab and a failed view.
- **Accessibility:** axe on Tiles, Book detail, Stats, Home's pane and suggestion, and a sequence page; names compared before and after; `aria-hidden` and `alt=""` on every finished layer.
- **Weak but held:** several leaves count the stamp's ink with word and rules together, so a rule drawn wrong under forced colors could pass while the word paints (`finished-covers-automate.spec.ts:134` and `finished-thumbnails-automate.spec.ts:196` read the word alone). No criterion names the rules apart, and the stamp's markup is one component, compared host by host (`finished-thumbnails-automate.spec.ts:152`). Not counted as a gap.
- **Accepted or deferred by the retro, not ACs:** E20-A2 and P2 watch; E20-R3 and R5 defer; the re-ink copy's same-frame leaf (`deferred-work.md:2430`) and the `statsAxeViolations` race (`:2449`) stay deferred. None leaves a stated scenario untested.

### Existing tests changed by the epic

`git diff 46046fc^ c7dd6b5` over `backend/tests`, `frontend/e2e` and the unit tests in `frontend/src`. Every changed file that existed before the epic is named in the gate, except these:

- **`cover.spec.ts`:** its local `coverImage` moved to `library.ts`; its assertions are the same.
- **`stats-finished-automate.spec.ts`:** its local `typesetLook` moved to `stats.ts`, which the gate names; its assertions are the same.
- **Helpers, no leaf:** `bookcase.ts`, `library.ts`, `tiles.ts`.

Since the retro, retro items 136 and 139 changed `finished-segments.spec.ts`, `finished-spines.spec.ts`, `library.ts`, `catalog-tile-marks.spec.ts`, `tile-marks.ts` and `restore-automate.spec.ts`, each as its item says. None weakens an assertion from before the epic. `catalog-tile-marks.spec.ts:523` now counts the stamp's navy only inside the cover box, and the mutation that draws the stamp while loading still fails it (item 139).

### Rejected evidence

- `finished-thumbnails.spec.ts:292` doesn't count `img` elements per row, so it isn't read as "one `img` per row": a re-read row has its re-ink copy as a second, hidden `img alt=""`. The criterion is read as the ATDD read it, no cover image exposed and the names unchanged (`atdd-checklist-20-3-*.md:168`).
- `open-box.spec.ts:211`, which the gate cites, checks the strip's height and tokens, not its color; `open-box.spec.ts:60` carries AC-9's strip.
- The 20.3 mini stamp's paddings and rules aren't read from `--finished-stamp-mini-*` tokens: AR105 fixes the geometry in `FinishedStamp.tsx`, and the leaves compare the drawn size with DESIGN.md's values.

### ATDD checklists

| Checklist | `[ ]` before | `[ ]` after |
|---|---|---|
| `atdd-checklist-20-1-finished-spines-step-back.md` | 0 | 0 |
| `atdd-checklist-20-2-finished-covers-go-gray-and-stamped.md` | 0 | 0 |
| `atdd-checklist-20-3-finished-thumbnails-get-the-mini-stamp.md` | 0 | 0 |

The ATDD leaf lines in the checklists predate the review and automate commits (for example 20.2's `:271` is now `finished-covers.spec.ts:109`); this matrix gives the lines at `96bae45`.

---

## PHASE 2: GATE

### Gaps and recommendations

- **Coverage gaps:** none.
- **Open before Epic 21, outside this gate:**
  - **Item 139:** CI hasn't run on `96bae45`: master is ahead of `origin` by every commit from `4743e30` on. The fix to `catalog-tile-marks.spec.ts:523` is proven on macOS only.
  - **Items 134 and 135** (the spine's line at 100%, the re-read's hold): standalone specs, each through the full story pipeline.
  - **Item 143:** before the next release.
- **Optional hand check:** with Chrome's minimum font size raised (Settings → Appearance → Customize fonts), the mini stamp's word stays inside its paper (20.3 AC-4). No automation can set it.

### Waiver register review

No waiver is filed or needed.

### Next actions

1. Push master and watch CI on HEAD (item 139).
2. Run items 134 and 135, one at a time, each through the four pipeline steps.
3. Build the `remove_from_sequence` sentence (item 143) before the next release.

---

## Gate summary

**PASS,** on the second pass.
- All 36 ACs have FULL coverage: P0 15/15, P1 18/18, P2 3/3.
- The six clauses the first pass found untested now have tests, and each fails when its behavior is broken.
- Every TR7 clause and every Epic 20 gate clause is met, and E20-V1 to V3 are closed.
