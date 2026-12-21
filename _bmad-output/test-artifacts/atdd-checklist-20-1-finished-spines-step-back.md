---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-21'
storyId: '20.1'
storyKey: '20-1-finished-spines-step-back'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-201-finished-spines-step-back'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-20-1-finished-spines-step-back.md'
generatedTestFiles:
  - 'backend/tests/test_finished_facts.py'
  - 'frontend/e2e/finished-spines.spec.ts'
  - 'frontend/e2e/finished-segments.spec.ts'
  - 'frontend/e2e/finish-moment-fade.spec.ts'
  - 'frontend/src/lib/finishedLook.test.ts'
  - 'frontend/e2e/finished.ts (new helpers)'
  - 'frontend/e2e/bookcase.ts (spineColumn, measureFill, hasMainMarker moved from home-slice.spec.ts; edge and marker parameters)'
  - 'frontend/e2e/library.ts (designComponentKeys)'
  - 'frontend/e2e/finish-moment.ts (timedMotions, motionKind; recordMotion and fillStart extended)'
  - 'frontend/e2e/sequence-bar.ts (EVERY_STATE moved from sequence-bar.spec.ts; RUST_HEX exported; segmentKind, paintShareAt, doneOverACachedCopy)'
  - 'frontend/e2e/home-slice.spec.ts, sequence-bar.spec.ts, home-sequence-follow-ups.spec.ts (imports only: the moved helpers)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 20 intro and gate, Story 20.1, Stories 20.2 and 20.3 for the boundary, AR101 to AR110, UX-DR150 to UX-DR167)'
  - '_bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md (the existing leaves the epic changes, the pitfalls)'
  - '_bmad-output/planning-artifacts/finished-books-fade-plan-2026-12-21.md'
  - '_bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md (AD-7, AD-24)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md (components.finished, components.finished-stamp, colors)'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml'
  - '_bmad-output/test-artifacts/atdd-checklist-19-1-put-books-in-a-sequence.md, atdd-checklist-19-2-see-the-sequence-s-progress.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'frontend/e2e: library.ts, fixtures.ts, bookcase.ts, home.ts, home-slice.spec.ts, sequences.ts, sequence-bar.ts, tile-marks.ts, finish-moment.ts, card-note-boxes.spec.ts (the token leaf)'
  - 'backend/tests: agent_client.py, builder.py, helpers.py, conftest.py, test_stats_finishes.py'
  - 'knowledge (principles, headings and checklists only): data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, playwright-cli, fixture-architecture, network-first, test-levels-framework, test-priorities-matrix, ci-burn-in'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a seeded library with a finished Book re-read as the Main book at p.40 of 330, a finished Book in Up next not yet started, a never-read Book in Up next, and finished Books in a sequence and in the Stats finished list when the `home`, `book`, `sequences` and `stats` views are fetched then `mainBook` carries `finished`; `upNext` carries `finished` and `percent`; every `SequenceBook` carries `percent`; the `book` view carries a top-level `percent` equal to `currentReading.percent`, and `null` without a current Reading; and every finish in `stats` carries `percent`, the Book''s current Reading''s, not the finish''s (AR101) and `finished` comes from `domain/sequences` `is_finished` and `percent` from `domain/progress`, `null` without a current Reading, with `ShelfBook`''s names and meanings; `HomeUpNext` gets no `spineColor`; the new fields have no default, so they are required in OpenAPI.' }
  - { id: AC-2, idSource: generated, text: 'Given the same library when it is saved and reloaded then nothing stored changes: `library.json`''s bytes, its `schemaVersion` (7) and the golden files are the same as before (AR101) and `api:gen` is run, `schema.d.ts` is regenerated and not edited, and the existing tests the Epic 20 gate names for Story 20.1 change as it says, and no others.' }
  - { id: AC-3, idSource: generated, text: 'Given an agent connected over MCP when it lists the tools then `get_stats` has the description above and `get_home`, `get_book`, `list_sequences` and `get_stats` return the new fields as the views carry them; no tool or intent changes (AR108).' }
  - { id: AC-4, idSource: generated, text: 'Given `lib/finishedLook` when it is called with `(false, 40)`, `(true, null)`, `(true, 0)` and `(true, 12)` then it gives nothing; faded and stamped with no re-ink; faded and stamped with no re-ink; and faded and stamped, re-inked to 12 (AR102) and no surface reads `role`, `currentPage`, `pagesRead` or the Readings for the look.' }
  - { id: AC-5, idSource: generated, text: 'Given `tokens.css` when it is compared with DESIGN.md''s `components.finished` and `components.finished-stamp` then every `--finished-*` and `--finished-stamp-*` property is there, character for character, all in this story, and a new leaf pins them (AR106, UX-DR157) and the fade lives in `components/finished.module.css` as `color-mix(in srgb, var(--spine-color) …, var(--color-shelf-wall))` by the fade token; no component writes a fade, a wash, a rotation or the navy, and no fill uses `opacity` or a `filter` (AR103).' }
  - { id: AC-6, idSource: generated, text: 'Given a finished *Dune* with no current Reading, in light and in dark when the Catalog''s Bookcase and Home''s slice render then its spine is filled with its color mixed 50% toward that theme''s `shelf-wall`, keeping its hue, and the label strip, its label and `spine-edge` stay at full strength (UX-DR150, UX-DR166) and its name is unchanged, and a finished Book in Up next is faded with the Up next marker.' }
  - { id: AC-7, idSource: generated, text: 'Given a finished Book re-read as the Main book at 12%, another paused at 40%, another re-read at p.0, and another in Up next not yet started when the Bookcase renders then the first is faded above and its full color fills from the plank to 12%, ending in the 2px `reink-line`, with the Main-book marker; the second is re-inked to 40% with the paused marker; the third and fourth are faded with no re-ink and no line (UX-DR151, AR102).' }
  - { id: AC-8, idSource: generated, text: 'Given the List view''s mini spine glyph, the Spine popover''s status glyph, the bookcase legend''s "finished" swatch and Book detail''s status-line glyph for a finished Book, re-read or not when they render then each is faded only, never re-inked, and the legend has no item for a re-ink (UX-DR159).' }
  - { id: AC-9, idSource: generated, text: 'Given a finished Book whose spine is faded when Oleg opens Change color, Book detail''s color line, a Card note box or the open box strip, or reads the "X of Y finished" meter then the swatches, the From cover dot, the color line''s swatch, the box front and the strip show the full color, and the meter is unchanged (AR110, UX-DR163).' }
  - { id: AC-10, idSource: generated, text: 'Given forced colors when the Bookcase renders then a read spine keeps its own fill, faded, and re-inked on a re-read with the line in `CanvasText`, with a `CanvasText` edge (UX-DR164).' }
  - { id: AC-11, idSource: generated, text: 'Given *Learn Rust* with a finished Book, a finished Book re-read at 13%, a Book on its last page but not finished, and a Book in progress when its card, its open page and Home''s Sequence pane render, in light and dark then the finished Book''s segment is faded toward `shelf-wall`, even on a `surface` card, with the read edge all round; the re-read one is full color from the left to 13%, ending in `reink-line`, faded beyond, and still counts all its pages; the full-but-unfinished one keeps its unread outline; and under forced colors finished segments stay `CanvasText` (UX-DR160, UX-DR164).' }
  - { id: AC-12, idSource: generated, text: 'Given the Main book at p.192 of 330, never finished, third of five in *Learn Rust* when Oleg enters 330 on Home and presses **Done** then the spine fills with its full color from its fill to the top over about 600 ms ease-out with the highlight ring; the ring holds about 600 ms at full; then it fades over about 600 ms and the spine fades with it to the finished fade, where it stays (UX-DR161, AR107, NFR6) and the Book''s segment in the pane fills to full over the same 600 ms and fades in step, and the header line, meter and announcement are unchanged.' }
  - { id: AC-13, idSource: generated, text: 'Given a finished Book re-read as the Main book at p.96 of 240, faded and re-inked to 40% when Oleg enters 240 on Home and presses **Done**, and separately presses **Mark finished** on its Book detail then the re-ink fills from 40% to the top in full color with the ring, then fades with it, and its segment does the same with its re-ink; the header says "Finished *Thinking in Systems* again." and the meter doesn''t change (UX-DR162) and the 40% is `fromReinkPercent`, captured when the last-page save is sent from the home view''s `mainBook.percent`, or from the Finish dialog''s `book` view, and carried in `Hold` and `FinishedState` beside `fromPage` and `fromPercent` (AR107).' }
  - { id: AC-14, idSource: generated, text: 'Given reduced motion when Oleg finishes a Book, first time or re-read then the spine and its segment land faded at once, and the ring turns on and off without a transition (AR107).' }
  - { id: AC-15, idSource: generated, text: 'Given the `sequences` view still loading after **Done** when Home shows then a first finish waits as an outline filled to its start, and a re-read waits faded with its re-ink at `fromReinkPercent`; spine and segment play together once both views have settled, and the pane keeps the moment until it is settled (AR107).' }
  - { id: AC-16, idSource: generated, text: 'Given a finished Book''s moment, and separately a Book finished from another tab, after a reload, or with the `sequences` view failed when Home is shown again, or first shows that finish then nothing replays: the spine and segment are drawn faded at once, with no transition, and nothing animates on load (`app-shell.spec.ts:242`) and `useFinishPhase`''s stages are `from`, `filling`, `full`, `fading` and `settled`, and one function maps a stage to what the spine and the segment show.' }
  - { id: AC-17, idSource: generated, text: 'Given the changes above when `npm run check` runs then it passes, and the existing tests the Epic 20 gate names for Story 20.1 change as it says, and no others.' }
---

# ATDD Checklist: Story 20.1 Finished spines step back

## Preflight

- **Branch:** `master` at `0e9b39b`, clean at the start.
- **Stack:** `fullstack`, auto-detected: pytest and Playwright (Chromium only, Europe/Madrid); unit tests run with `node --test` over `src/**/*.test.ts`.
- **Story:** 17 Given/When/Then criteria with no ids, numbered AC-1 to AC-17 in source order (registry above). The source is `epics.md`; no story spec file exists yet, so the build writes it.
- **Epic gate:** 20.1 is Epic 20's first story. `epics.md` records that every "spine drift" entry in `deferred-work.md` was resolved on 2026-12-21, and that every Epic 19 retro item due before Epic 20 is done.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_browser_automation: auto`, `tea_execution_mode: auto`, `tea_capability_probe: true`.
- **Not in this story:** big covers, the stamp and the retired ribbon (20.2); thumbnails and the mini stamp (20.3). No leaf asserts them. The `--finished-stamp-*` tokens are this story's (AR106, AR109), even though nothing draws the stamp yet.

## Generation Mode

**AI generation.** The criteria name every state, color and timing, and the selectors are the shipped ones (spine names, the progressbar named by its sequence, the dialogs). There was no new page to record. Execution resolves to **subagent**: the backend facts (AC-1 to AC-3, AC-17) and the finish moment's journeys (AC-12 to AC-16) go to two workers, and this session writes the static look (AC-4 to AC-11) and the shared helpers the finish-moment worker reuses. Each worker writes its own new file; no two write the same file.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API | P0 | `backend/tests/test_finished_facts.py:130` | the home view's `mainBook.finished` is `True` for a finished Book re-read at p.40 of 330 |
| AC-2 | API | P1 | `backend/tests/test_finished_facts.py:205` | the generated `schema.d.ts` declares `HomeUpNext.percent` as a required `number \| null` |
| AC-3 | API (MCP) | P1 | `backend/tests/test_finished_facts.py:236` | `get_stats`'s listed description is Story 20.1's line |
| AC-4 | Unit | P0 | `frontend/src/lib/finishedLook.test.ts:25` | `finishedLook(true, 12)` is faded, stamped and re-inked to 12 |
| AC-5 | E2E (tokens) | P1 | `frontend/e2e/finished-spines.spec.ts:146` | `:root`'s computed `--finished-spine-fade` is DESIGN.md's `50%` |
| AC-6 | E2E | P0 | `frontend/e2e/finished-spines.spec.ts:196` | finished *Dune*'s Catalog spine fill is its color mixed 50% toward the light `shelf-wall` |
| AC-7 | E2E | P0 | `frontend/e2e/finished-spines.spec.ts:236` | the re-read Main spine's full color reaches 12% of the open area from the plank |
| AC-8 | E2E | P1 | `frontend/e2e/finished-spines.spec.ts:282` | the List view's mini spine glyph of finished *Dune* is filled with the faded color |
| AC-9 | E2E | P1 | `frontend/e2e/finished-spines.spec.ts:333` | with the spine faded, Change color's chosen swatch is the full color |
| AC-10 | E2E | P1 | `frontend/e2e/finished-spines.spec.ts:365` | under forced colors finished *Dune*'s spine fill is still the faded color |
| AC-11 | E2E | P0 | `frontend/e2e/finished-segments.spec.ts:35` | the finished Book's segment on the card is painted in the faded color across its width |
| AC-12 | E2E | P0 | `frontend/e2e/finish-moment-fade.spec.ts:119` | after the ring has gone, the finished spine's fill is the faded color |
| AC-13 | E2E | P0 | `frontend/e2e/finish-moment-fade.spec.ts:175` | the re-read's spine fill starts its one `height` fill at about 40% of the open area |
| AC-14 | E2E | P1 | `frontend/e2e/finish-moment-fade.spec.ts:229` | under reduced motion the spine is faded as soon as the finish shows, with no motion |
| AC-15 | E2E | P1 | `frontend/e2e/finish-moment-fade.spec.ts:272` | while the `sequences` view is held, the re-read's spine is faded with its re-ink at 40% |
| AC-16 | E2E | P0 | `frontend/e2e/finish-moment-fade.spec.ts:349` | after a reload, the finished spine is drawn faded and no transition runs |
| AC-17 | Meta (pytest) | P2 | `backend/tests/test_finished_facts.py:280` | `test_stats_finishes.FINISH_KEYS` holds `percent` |

The server's facts are proven through the views and the MCP tools. The derivation is a unit. The look is read in the browser, from computed styles compared with a probe element styled with the same `color-mix`, or from pixels. The finish moment is read from recorded transitions.

**Red-phase unit leaf.** A skipped `src/lib/*.test.ts` that imports a module that doesn't exist yet breaks `tsc -b` (15.2, 16.2, 18.3 precedent). AC-4's leaf imports `./finishedLook.ts` dynamically through a variable specifier, which `tsc` doesn't resolve, so it compiles today and is skipped. The build turns it into a static import when the module lands.

**Assumed contract of `lib/finishedLook`** (AR102 names three outputs but no shape): `finishedLook(finished: boolean, percent: number | null): { faded: true; stamped: true; reink: number | null } | null`, `null` for "nothing". The build may rename the fields; the leaf then changes with it, not its meaning.

## What each leaf covers after its first assertion

- **AC-1.** One library: *The Left Hand of Darkness* finished in 2025 and re-read as Main at p.40 of 330; *Dune* finished and in Up next; *Piranesi* never read; *Kindred* paused at p.90 of 264, never finished; all four in one sequence. A second data folder puts *Piranesi* in Up next. Checks `upNext.finished` and `percent` for both Up next Books, and every `SequenceBook.percent`. Checks the `book` view's top-level `percent` against `currentReading.percent`, and `None` without one. Every `StatsFinish.percent` is the Book's current Reading's, so the 2025 row of the re-read Book carries 12. `mainBook` and `upNext` match the same Book's `ShelfBook` row. In OpenAPI the new fields are in `properties` and `required`, and `HomeUpNext` has no `spineColor`.
- **AC-2.** The other new fields in `schema.d.ts`, each required. Fetching the four views leaves `library.json`'s bytes unchanged, and so does opening the store again. `schemaVersion`, `SCHEMA_VERSION` and `CURRENT_VERSION` are all 7, and every stored Book has exactly `STORED_BOOK_KEYS`.
- **AC-3.** `get_home`, `get_book`, `list_sequences` and `get_stats` answer what their views answer, and the tool list is `AGENT_TOOL_NAMES`.
- **AC-4.** `(false, 40)` and `(false, null)` give nothing; `(true, null)` and `(true, 0)` are faded and stamped with no re-ink; the edge cases 1 and 100 re-ink.
- **AC-5.** Every key of both components is a `--finished-*` or `--finished-stamp-*` custom property in `tokens.css`, both ways (no extra one, none missing). Each value is written as in DESIGN.md, with a `{colors.x}` reference written `var(--color-x)`. `components/finished.module.css` mixes `var(--spine-color)` toward the wall (`--color-shelf-wall` or `--finished-fade-target`) by `--finished-spine-fade`, with no `opacity` or `filter`. No other file under `src` writes `color-mix(`, `grayscale(`, `rotate(-12deg)` or `#2F4A6D`.
- **AC-6.** The label strip, its label and the edge, in both themes. The Up next marker on a faded *Emma*. Home's slice, under the same name.
- **AC-7.** The 2–3px line and the faded pixel above it. The Main-book marker. A paused re-read at 40% with the sand marker. A re-read paused at p.0 and a finished Book in Up next: faded over the whole open area, with no full color and no line.
- **AC-8.** The re-read Book's List glyph is faded with nothing inside it. The legend's six items are unchanged, and its "finished" swatch is faded sage. The popover's status glyph is faded sage, for *Dune* and for the re-read Book.
- **AC-9.** The color line's dot in the popover; Book detail's pressed Teal swatch and its dot.
- **AC-10.** CanvasText edges on *Dune* and on the re-read spine; the re-read's own color to 12% under a CanvasText line, faded above.
- **AC-11.** The card, the open sequence and Home's pane, in light and dark. The finished segment has none of its full color, the read edge at both ends, and nothing empty. The re-read (*Ownership by Example*, p.50 of 380) is full color to 13%, then the 2px line, then faded with nothing empty. The Main book and the full-but-unfinished one keep their outline. Under forced colors the finished and re-read segments are CanvasText across.
- **AC-12.** One `height` fill, 600 ms ease-out, with the ring. The ring holds, and its fade starts 1,100 to 1,500 ms after the fill. Exactly one fade motion, in step with the ring's fade. The segment has one `width` fill and one fade and ends faded with its edges. The finish line, the meter (6 to 7) and the announcement are as before.
- **AC-13.** Both paths: **Done** on Home, and **Mark finished** on Book detail. The fill starts at 40%. The header says "Finished *Thinking in Systems* again.", the meter is unchanged, and the segment fills from its re-ink and fades.
- **AC-14.** A first finish and a re-read under reduced motion. The spine and segment record no motion; the ring turns on and off; the spine and segment end faded.
- **AC-15.** While the view is held: the re-read's segment is at 40% with faded beyond, nothing has moved, and nothing has been said. After release: one fill each, faded at the end, the pane on *Learn Rust*, and the announcement. The first-finish branch waits as an outline filled to 40% (the unread fill above), then plays.
- **AC-16.** A reload, a return to Home from Catalog, a Book finished from another tab, and a failed `sequences` view followed by a later fetch. Each draws the spine and segment faded with no new motion.

`npm run check`, the gate's edits to existing tests, the source guards of AC-4's second clause and AC-16's `useFinishPhase` stages are the build's and the review's (below).

## Existing tests this story changes (for the build)

This run changes no assertion in an existing test. It moves three helpers out of specs into shared modules (Helper probes), so `home-slice.spec.ts`, `sequence-bar.spec.ts` and `home-sequence-follow-ups.spec.ts` change in their imports only. Their 87 leaves, run with the new files, pass.

The build edits the leaves the Epic 20 gate names for Story 20.1, as `epic-20-test-leaves-2026-12-21.md` details:
- **Backend:** `test_views.py:421`, `test_up_next.py:287`, `test_sequences.py:655`, `test_book_view.py:46`, `test_stats_finishes.py:193` and `:41` (`FINISH_KEYS`), and `test_stats_finishes.py:347` with its helper and names. `agent_client.py` `_parse_descriptions` learns that Story 20.1's line replaces Story 17.1's. AC-17's leaf pins `FINISH_KEYS` and the description; AC-3's pins the tool's text.
- **Unit:** `views.test.ts:126` and `sequences.test.ts:33`.
- **Spines and segments:** `bookcase.spec.ts:87`, `bookcase-details.spec.ts:151`, `book-detail.spec.ts:415`, `spine-popover.spec.ts:249` and `:300`, `home-slice.spec.ts:268` (now `:204` after the helper move), and `sequence-bar.spec.ts:76` and `:314` (now `:61` and `:299`).
- **The finish moment:** the `finish-moment*.spec.ts` and `home-sequence*.spec.ts` leaves the gate lists.

**The new helpers already split the moment's motions** for the build's edits: `motionKind` (ring, `height` fill, or fade) and `timedMotions` in `finish-moment.ts`, and `segmentKind` in `sequence-bar.ts`. The gate's `isFill` and `recordSegmentMotion` edits can use them rather than add their own.

## Spec questions and assumptions for the build and review

1. **"Book detail's status-line glyph" (AC-8, UX-DR159).** Book detail has no status-line glyph. The only status glyph is the Spine popover's ("finished" under "N pages · year", DESIGN.md → Spine popover), and DESIGN.md → Colors → Finished fade → Where doesn't name one on Book detail. The leaf covers the List glyph, the popover glyph and the legend swatch only. If Oleg means a new glyph on Book detail, it needs a design line first.
2. **The popover glyph and the legend swatch are sage (AC-8).** Both are drawn in `--color-spine-sage` today, not in the Book's color, and the leaf expects that sage, faded. The List glyph is the Book's own color, faded.
3. **The tokens (AC-5).** `tokens.css` mirrors no `{colors.x}` reference today, so this run decides how they are mirrored: `var(--color-x)`, everything else as written. That includes `--finished-stamp-word: FINISHED`, which no CSS reads (the SVG's text is fixed in `FinishedStamp`). If the build drops `word`, it changes the leaf and says why.
4. **`lib/finishedLook`'s shape (AC-4)** is assumed: `null`, or `{ faded, stamped, reink }` (Test Strategy).
5. **AC-12's fill starts at the top.** A finish from the page field saves p.330 first, so the fill starts at 100% of the body (Story 3.7 AC-1), not at 192/330. The leaf doesn't assert where it starts; the re-read's 40% (AC-13) is asserted.
6. **Seeds adapted (AC-12 to AC-16).** *Async Rust in Practice* has 330 pages at p.192 for AC-12. *Thinking in Systems* (Donella H. Meadows, 240 pages, finished, re-read at p.96) takes Learn Rust's third slot for AC-13 to AC-15. AC-15's first finish uses `asyncAt(160)`. AC-16 puts *Rust Under the Hood* in Up next, so the pane stays on *Learn Rust*.
7. **AC-1's derivations.** That `finished` comes from `is_finished` and `percent` from `domain/progress` is checked through values only. The golden files are pinned by `test_store.py` as they are.
8. **Card note boxes, the open box strip and the meter (AC-9)** aren't re-tested here. The unchanged leaves the gate names already seed finished Books: `card-note-boxes.spec.ts:315` and `:563`, `open-box.spec.ts:60` and `:211`, `open-box-automate.spec.ts:85`, and `bookcase.spec.ts:166` for the meter. AC-12 and AC-13 check the meter around a finish.

## Green-phase follow-ups (secondary branches, not red leaves)

- ~~AC-4: a source guard that no surface reads `role`, `currentPage`, `pagesRead` or Readings for the look, and that each one calls `finishedLook` (a `copy.test.mjs`-style scan, or a review check).~~ **Retired:** settled by the review check this line allows, run twice. The build review's triage (spec `## Review Triage Log`, "`role`/`pagesRead` are still read — only for an unfinished Main fill and an unfinished segment") and the code review's Spine Check (AD-24, spec `### Review Findings`) both found every surface takes the look from `finishedLook`. A text scan can't tell the unfinished Main fill's legitimate `role` read from a look read, so it would pin nothing a reader can't see.
- [x] AC-9: the From cover dot on a finished Book with a cover shows `spineColorFromCover` at full strength (`cover.spec.ts:441`'s setup with a finish). (done: frontend/e2e/finished-automate.spec.ts:120)
- [x] AC-6: Home's slice in dark for a re-read spine, re-inked toward the dark wall. (done: frontend/e2e/finished-automate.spec.ts:94)
- [x] AC-11: a re-read segment at 0% (no re-ink, no line) and one in Up next not started. (done: frontend/e2e/finished-segments.spec.ts:106, added by the code review)
- [x] AC-16: `app-shell.spec.ts:242` re-run once the fade ships ("nothing animates on load"); `useFinishPhase`'s stages and the one mapping function, for the review. (done: frontend/e2e/app-shell.spec.ts:242 re-run green in automate; `momentLook` pinned by frontend/src/lib/useFinishMoment.test.ts)

## Earlier leaves

- **Earlier leaves:** this story adds two inputs, the fade and the re-ink, to results existing leaves assert: a spine's fill, a segment's paint and the finish's motions. The gate names every leaf that pins today's look, for the build to change. Of the rest, `bookcase.spec.ts:440` (read and unread fills differ) holds because of the read state. `spine-popover.spec.ts:387` compares the spine with its own fill before and after From cover, and faded Teal and faded Clay still differ. Neither can pass on the new input alone.
- **One checked closely:** `home-sequence-follow-ups.spec.ts:346` (now `:339`) ("a re-read's segment stays full") will see color through the 93% re-ink. It also asserts `empty: 0`, though, which only a segment counted full passes. With a finished Book's `pagesRead` set to its current page in `backend/bookvie/views/sequences.py:31`, the part beyond 93% is empty and the leaf fails. So it isn't confounded. The gate still has the build rename it and pin the re-ink.

## Helper probes

- **Helpers reused:**
  - **e2e:** `test`, `expect`, `seededServer` (`fixtures.ts`); `spine`, `bookcase`, `bookRows`, `viewToggle`, `popover`, `look`, `finished`, `PALE_YELLOW`, `SPINE_EDGE`, `SPINE_LABEL_STRIP`, `INK`, `SPINE_UNREAD_FILL` (`bookcase.ts`); `LEFT_HAND`, `LEFT_HAND_ID`, `sliceSpine`, `mainBookCard` (`home.ts`); `bookId`, `designColor`, `designComponentValue`, `rgbOf`, `holdRoute`, `failView`, `detailButton` (`library.ts`); `near`, `rgbOf` (`tile-marks.ts`); `systemColor`, `TOKENS_CSS`, `mainNav` (`dev-mode.ts`); `main` (`catalog-filter.ts`); `recordMotion` (extended, probed), `motions`, `resetMotion`, `ringed`, `twoFrames`, `finishLine`, `meter`, `fillStart` (extended, probed) (`finish-moment.ts`); `rustShelf`, `asyncAt`, `ASYNC_AT`, `ASYNC_SPINE`, `RUST_COLORS`, `sequenceBar`, `sequencePane`, `finishDialog`, `savePage`, `refocus`, `recordSegmentMotion`, `segmentMotions`, `segmentsOf`, `paintOf`, `barPalette` (`sequence-bar.ts`); `LEARN_RUST`, `RUST_TITLES`, `sequenceCard`, `sequenceUrl`, `SEQUENCES_VIEW`, `ASYNC`, `HOOD` (`sequences.ts`); `sendIntent`, `FINISH_READING` (`intents.ts`).
  - **pytest:** `McpClient`, `AGENT_TOOL_NAMES`, `DESCRIPTIONS`, `LIST_SEQUENCES`, `story_descriptions`, `structured_of`, `_epic`, `_DESCRIPTION`, `_story_at` (`agent_client.py`); `api_client`, `library_bytes`, `schema_block`, `STORED_BOOK_KEYS` (`helpers.py`); `LibraryBuilder` (`builder.py`); `connect_mcp` (`conftest.py`); `FINISH_KEYS` (`test_stats_finishes.py`).
- **Helpers added:**
  - `finished.ts` (new module for the epic): `wallShare`, `shelfWall`, `fadedMix`, `fadedFill`, `fadedRgb`, `fadedCss`. No helper gave a `color-mix` fill in the form Chromium computes, or as pixels.
  - `library.ts`: `designComponentKeys`. The DESIGN.md readers return one value by key; none lists a component's keys.
  - `finish-moment.ts`: `timedMotions` and `TimedMotion` (a spine motion's start time; only `height` fills had one) and `motionKind` (`isFill` counts the fade as a fill).
  - `sequence-bar.ts`: `segmentKind` (`width` against the fade); `paintShareAt` (the share of a pane segment painted in a given color; `paintAt` takes only the full colors); `doneOverACachedCopy` (`home-sequence-follow-ups.spec.ts`'s `finishOverACachedCopy` for any title; the spec-local helper now calls it and keeps only its two extra waits).
  - **Moved, not new:** `spineColumn`, `measureFill` and `hasMainMarker` from `home-slice.spec.ts` to `bookcase.ts`. `measureFill` gains an optional `edge` and `hasMainMarker` an optional `marker`; both default to today's value, so they count as extended and were probed. `EVERY_STATE` moved from `sequence-bar.spec.ts` to `sequence-bar.ts`, and `RUST_HEX` is exported.
  - **pytest, private to `test_finished_facts.py`:** `_library` and `_seed` (this story's library), `_views` (the four views fetched together) and `_schema_line` (one top-level field line of `schema.d.ts`, so a `percent?:` or a nested line can't match).
- **Shipped numbers:**
  - The fill: `height` 600 ms ease-out; the segment's fill: `width` 600 ms ease-out. The ring's fade: `box-shadow`, 600 ms ease-out, starting 1,204 ms after the fill. The leaves assert 1,100 to 1,500 ms. All measured on shipped Home.
  - The 50% fade, the 2px line and the 13%, 12% and 40% levels are this story's own values: the token is read from DESIGN.md, and the levels from the seeds.
- **Widths:** no fractional border or outline width is read computed.
- **Storage keys:** no new localStorage key.
- **Probes** (temporary `*.probe.spec.ts` files, removed with `rm`; Desktop Chrome, 1280×720 at scale 1 unless noted):
  - **`fadedFill` and `fadedRgb`** (`finished.ts`), against a `page.setContent` block styled `color-mix(in srgb, #F2D35B 50%, <wall>)`, in light and dark, each with forced colors off and on. `fadedFill` matched the block exactly: `color(srgb 0.943137 0.872549 0.617647)` light, `color(srgb 0.533333 0.476471 0.233333)` dark. `fadedRgb` matched the painted pixel: `[241, 223, 158]` and `[136, 122, 60]`. Both correctly refused a 55% mix, the full color, and the other theme's fill. Command: `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished.probe.spec.ts`.
  - **`spineColumn`, `measureFill` and `hasMainMarker`** (`bookcase.ts`), on a hand-drawn 28×200 spine: an open area of 140px, 17px of `#4F7096` under a 2px line, faded above. It read `{ fillPx: 17, linePx: 2, areaPx: 140 }`, with `above` the faded `[159, 173, 187]` and the marker found. It correctly refused another color (`fillPx` 0), a 3px line (`linePx` 3) and the wrong marker. Under forced colors, `measureFill` with the CanvasText edge read `linePx` 2, and the default edge did not. Same command. The first run's fixture was wrong (a border outside its content height); the helper was unchanged.
  - **`designComponentKeys`** (`library.ts`). `finished` gave its six keys in order. `finished-stamp` gave 20, from `paper` to `mini-word-padding`, none from the next component. A missing component threw. Command: `npx playwright test e2e/keys.probe.spec.ts`. The probe's first expected count (21) was miscounted; the helper was unchanged.
  - **The finish-moment worker's helpers**, at 1280×1000, light, no reduced motion or forced colors:
    - `fillStart` with a label, on a shipped **Mark finished** at p.160 of 400: `{ from: 22, body: 55 }`, 0.4. It refused 0.5 of the body and the whole body. Under reduced motion it timed out after 1.5 s.
    - `timedMotions` and `motionKind`, on a shipped first finish: `['fill', 'ring']`, the ring's fade 1,204 ms after the fill, and `motions()` unchanged. `background-color` and `--percent` classify as a fade.
    - `segmentKind`: `['fill']`, within 100 ms of the spine's fill.
    - `paintShareAt`: 0.99 of a shipped full segment in the full color and 0 in the faded one. On a `setContent` `color-mix` segment, 1 in the faded color and 0 in the full one.
    - `doneOverACachedCopy`: the held moment didn't play for 1.5 s; after release, the ring and the status came.
- **Render-before-read:** every one-shot read in the 12 new e2e leaves follows a web-first wait on shipped UI it depends on. Those waits are the spine by its name, the bar, the pane, the List rows' count, the pressed swatch, the finish line or the ring going off. Each first criterion read is itself web-first (`toHaveCSS`, `expect.poll`) or comes right after one of those waits. No leaf needed a fix.

## TDD Red Phase

17 skipped leaves: 4 in `test_finished_facts.py`, 1 in `finishedLook.test.ts`, 6 in `finished-spines.spec.ts`, 1 in `finished-segments.spec.ts` and 5 in `finish-moment-fade.spec.ts`.

**Red today.** Each ran from a throwaway un-skipped copy, removed with `rm`, after the probes it depends on last passed. Each failed at its first assertion:

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `test_finished_facts.py:137` | `KeyError: 'finished'` on `mainBook` |
| AC-2 | `test_finished_facts.py:207` | `HomeUpNext` in `schema.d.ts` ends at `sideRead: boolean;` |
| AC-3 | `test_finished_facts.py:243` | `get_stats`'s text lacks the clause about a finish's percent |
| AC-4 | `finishedLook.test.ts:33` | no module: `actual: undefined` |
| AC-5 | `finished-spines.spec.ts:161` | `--finished-spine-fade` is `""` |
| AC-6 | `finished-spines.spec.ts:208` | *Dune*'s spine is `rgb(242, 211, 91)`, full |
| AC-7 | `finished-spines.spec.ts:251` | the full color fills the whole open area: 44.76px off 12% |
| AC-8 | `finished-spines.spec.ts:295` | the List glyph is full |
| AC-9 | `finished-spines.spec.ts:347` | the spine is full, like the swatch |
| AC-10 | `finished-spines.spec.ts:376` | the forced-colors spine is full |
| AC-11 | `finished-segments.spec.ts:61` | no faded pixel in the finished segment (0 of ≥176) |
| AC-12 | `finish-moment-fade.spec.ts:137` | the spine ends `rgb(46, 90, 136)`, full |
| AC-13 | `finish-moment-fade.spec.ts:193` | no `height` fill: `fillStart` times out (a re-read plays the ring only) |
| AC-14 | `finish-moment-fade.spec.ts:251` | the spine lands full |
| AC-15 | `finish-moment-fade.spec.ts:286` | the held re-read waits solid: 32.6px off 40% |
| AC-16 | `finish-moment-fade.spec.ts:375` | after a reload the spine is full |

**The shipped half of each journey was proven.**
- For AC-6 to AC-11, a second throwaway copy with "faded" shimmed to today's full color ran each journey. AC-6, AC-8, AC-9 and AC-11 passed through to the end. AC-7 and AC-10 stopped only at their re-ink. AC-7's later names and markers were checked separately: "…, finished, waiting for you, page 120" (sand), "…, finished, waiting for you, page 0", and "…, finished, Up next" (sky).
- The backend worker ran the later parts of its leaves that rely only on today's code, and they pass.
- The finish-moment worker probed its journeys' shipped halves.

**Can they go green?** No leaf has run past its first assertion against a fade, because there is none yet. Expect to correct a detail when the fade lands, and say so in the story when you do. The likely places are AC-11's re-ink tolerances and AC-12's 1,100 to 1,500 ms window.

## Implementation checklist (for `bmad-build-auto`)

- [x] The facts: `HomeMainBook.finished`, `HomeUpNext.finished` and `percent` (no `spineColor`), `SequenceBook.percent`, the `book` view's `percent`, and `StatsFinish.percent` (the current Reading's), with no defaults. Then `api:gen`, and `get_stats`'s clause in `read_tools.py`. (AC-1 to AC-3) (done: backend/tests/test_finished_facts.py:125, :199, :227; backend/tests/test_finished_facts_automate.py:19, :46)
- [x] The gate's backend and unit edits, including `_parse_descriptions`. (AC-17) (done: backend/tests/test_finished_facts.py:268; the full `npm run check`)
- [x] `lib/finishedLook`; the leaf's import becomes static and typed. (AC-4) (done: frontend/src/lib/finishedLook.test.ts)
- [x] Every `--finished-*` and `--finished-stamp-*` token in `tokens.css`; `components/finished.module.css`. (AC-5) (done: frontend/e2e/finished-spines.spec.ts:146)
- [x] The fade and re-ink on Bookcase spines (Catalog and Home), the List glyph, the popover glyph and the legend swatch; forced colors. (AC-6 to AC-10) (done: frontend/e2e/finished-spines.spec.ts:196 to :365; frontend/e2e/finished-automate.spec.ts:94, :120)
- [x] The fade and re-ink on sequence segments. (AC-11) (done: frontend/e2e/finished-segments.spec.ts:38, :106)
- [x] `useFinishPhase`'s five stages and one mapping function; `fromReinkPercent` in `Hold` and `FinishedState`; the re-read fill; the waits; reduced motion; no replay. (AC-12 to AC-16) (done: frontend/e2e/finish-moment-fade.spec.ts:123 to :384; frontend/e2e/finished-automate.spec.ts:53; frontend/src/lib/useFinishMoment.test.ts)
- [x] The gate's e2e edits (Existing tests above). Un-skip each leaf as its part lands, seeing it red first; then `npm run check`. (AC-17) (done: the full `npm run check` of the code review and of automate)

**Run:**
- `cd backend && TZ=Europe/Madrid uv run pytest tests/test_finished_facts.py`
- `cd frontend && node --test src/lib/finishedLook.test.ts`
- `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished-spines.spec.ts e2e/finished-segments.spec.ts e2e/finish-moment-fade.spec.ts`

No `data-testid`: the leaves select by role and name. The look is read from computed styles and pixels; `[data-marker]` and `[aria-hidden="true"]` are the shipped hooks the existing leaves use. No external service is mocked.

## Suite

- **Backend:** `test_finished_facts.py` and `test_stats_finishes.py`: 5 passed, 4 skipped. `ruff format --check` and `ruff check` pass on the new file.
- **Unit:** `node --test 'src/**/*.test.ts'`: 532 tests, 531 passed, 1 skipped.
- **Frontend checks:** `tsc -b` passes. oxlint has no new warning (two in `usePauseFlow.tsx` were there before). Prettier passes on every changed file.
- **e2e:** `home-slice`, `sequence-bar`, `home-sequence`, `home-sequence-follow-ups`, `finish-moment` and `finish-moment-follow-ups`, with the three new files: 87 passed, 12 skipped. The rest of the e2e suite and the full `npm run check` weren't run; the other shared files only gained exports.
