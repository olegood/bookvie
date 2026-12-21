---
title: 'Story 20.1: Finished spines step back'
type: 'feature'
created: '2026-12-21'
status: 'done'
baseline_revision: '46046fc63bec486c3f932d34bb1daa8d8ca1eed7'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-20-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-20-1-finished-spines-step-back.md'
  - '{project-root}/_bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-21), reconciled before the next epic: AD-21 still names Epic 17 as the source of get_stats's description, now Story 20.1's.
    evidence: |-
      read_tools.py GET_STATS now carries Story 20.1's line (AR108), and agent_client.py reads it as replacing Story 17.1's. AD-24 records the change; AD-21's Tools bullet ("Epic 17 for get_stats") is out of date. Appended to deferred-work.md.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md (AD-21)
    severity: low
---

<intent-contract>

## Intent

**Problem:** A finished Book's spine and sequence segment are drawn in full color, so the eye goes to what is done instead of what is left to read. Oleg wants finished Books to step back (epics.md → Epic 20, Story 20.1).

**Approach:** The server sends two facts (`finished`, `percent`) on every view row that draws a Book; one client derivation (`lib/finishedLook`) and one CSS fade (`components/finished.module.css`) fade every finished spine, glyph, legend swatch and segment toward the theme's `shelf-wall`, re-inking full color up to the re-read's percentage. The finish moment fills in full color with the ring, then fades with it.

## Boundaries & Constraints

**Always:**
- The acceptance criteria are Story 20.1's in `_bmad-output/planning-artifacts/epics.md` (search "### Story 20.1"), AC-1 to AC-17 as numbered in the ATDD checklist's frontmatter. They are binding, word for word, including the `get_stats` description text.
- Facts (AR101): `HomeMainBook.finished`; `HomeUpNext.finished` and `percent`; `SequenceBook.percent`; top-level `BookDetailView.percent` (= `currentReading.percent`, `None` without one); `StatsFinish.percent` (the Book's current Reading's, not the finish's). `finished` from `domain/sequences.is_finished`, `percent` from `domain/progress.percent(reading.current_page, book.pages)` or `None` without a current Reading, as `ShelfBook` does (`backend/bookvie/views/shelf.py:97`). No defaults, so required in OpenAPI. Then `npm --prefix frontend run api:gen`; never edit `schema.d.ts` by hand.
- Look (AR102): `finishedLook(finished: boolean, percent: number | null)` returns `null` when not finished, else `{ faded: true, stamped: true, reink: percent > 0 ? percent : null }`. Every surface takes the look from it; none reads `role`, `currentPage`, `pagesRead` or Readings for the look.
- Fade (AR103): only `components/finished.module.css` writes `color-mix(in srgb, var(--spine-color) calc(100% - var(--finished-spine-fade)), var(--finished-fade-target))` (the leaf's regex in `e2e/finished-spines.spec.ts` AC-5 must match). Its classes read the color from `--spine-color`; hosts set `--spine-color`. No `opacity`, no `filter` on a fill. No other file under `frontend/src` contains `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D`.
- Tokens (AR106): every key of DESIGN.md `components.finished` and `components.finished-stamp` (`_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md:350`) as `--finished-<key>` / `--finished-stamp-<key>` in `frontend/src/styles/tokens.css`, value as DESIGN.md writes it (YAML quotes dropped), `{colors.x}` written `var(--color-x)`. All of them, in this story. Never run a formatter on `tokens.css`.
- The faded fill of a spine, the List glyph and the swatches is the element's own `background-color`. The label strip, its label, `spine-edge` and the read edge stay full strength. The re-ink is full color from the plank (a segment: from the left) to the level, ending in `--finished-reink-line`; 0% or `null` → no re-ink, no line.
- Unchanged (AR110): Change color swatches, the From cover dot, Book detail's color line swatch, Card note boxes, the open box strip, the "X of Y finished" meter, every accessible name. Covers, the ribbon and thumbnails are unchanged (Stories 20.2, 20.3).
- Forced colors (UX-DR164): a read spine keeps its own fill (faded, re-inked), its re-ink line and edge `CanvasText`; segments stay `CanvasText`, so the fade and re-ink have no effect there.
- Finish moment (AR107, UX-DR161/162): `useFinishPhase` stages are `from`, `filling`, `full`, `fading`, `settled`; one exported pure function maps `(stage, moment)` to what a spine and a segment show, and both the slice and the pane call it. `filling`: full color rises from the start level to the top, `height` (spine) / `width` (segment) 600 ms ease-out, ring on. `full`: ring holds 600 ms. `fading`: the ring's `box-shadow` fades 600 ms ease-out and the fill fades to the finished fade in step (one fade motion per element). `settled`: the static look from the view. A first finish starts from the outline filled to `fromPercent`; a re-read starts faded with its re-ink at `fromReinkPercent` and fills that re-ink. Reduced motion: spine and segment are drawn faded as soon as the moment shows (unless waiting), the ring turns on and off with no transition. Waiting for the `sequences` view: stage `from`, nothing moves or is announced. Never replays: a remount, a refetch, a reload, another tab's finish or a failed `sequences` view draws the settled look with no transition.
- `fromReinkPercent` (AR107): captured when Home's last-page save is sent, from the home view's `mainBook.percent`, carried in `Hold`, passed to the Finish dialog, and put in `FinishedState` beside `fromPage` and `fromPercent`; on Book detail's **Mark finished** it comes from the Finish dialog's `book` view (`percent`). The hand-off parse in `HomePage.tsx` requires it like the other fields.
- Existing tests change only as `epic-20-test-leaves-2026-12-21.md` (Story 20.1 sections and the backend section) and epics.md's Epic 20 gate say; no others. Reuse e2e helpers before adding one (`_bmad/custom/bmad-testarch-atdd.toml`, "Reuse an e2e helper before writing a new one"); the ATDD run already added `finished.ts`, `motionKind`, `timedMotions`, `segmentKind`, `paintShareAt`, `doneOverACachedCopy`.
- Git: never run `git stash`, `git checkout`, `git restore` (except `--staged`), `git reset`, `git clean` or `git switch`. One Playwright run at a time in `frontend/`.

**Never:** a stored field, intent, migration or `schemaVersion` change (stays 7; golden files and `STORED_BOOK_KEYS` untouched); `spineColor` on `HomeUpNext`; a stamp, a gray or any cover change; retiring the ribbon; a legend item for a re-ink; re-ink on the List glyph, the popover glyph or the legend swatch; a new Book detail glyph (Book detail has no status-line glyph today, so AC-8 has nothing to fade there; ATDD checklist question 1); edits to `README.md` or the architecture spine; workarounds for Safari/Firefox-only behavior.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Never finished | `finishedLook(false, 40)` / `(false, null)` | `null`: today's look (outline, Main fill) | — |
| Finished, no Reading | `(true, null)` | faded, stamped, no re-ink | — |
| Re-read at 0% / queued in Up next | `(true, 0)` | faded, stamped, no re-ink, no line | — |
| Re-read | `(true, 12)`, `(true, 1)`, `(true, 100)` | faded, stamped, re-ink 12 / 1 / 100 | — |
| Finish with `sequences` view failed | first finish on Home | spine plays alone; segment drawn settled | no replay on later refetch |

</intent-contract>

## Code Map

Backend:
- `backend/bookvie/views/models.py:82` `HomeMainBook`, `:105` `HomeUpNext`, `:324` `BookDetailView`, `:449` `StatsFinish`, `:491` `SequenceBook` -- add the fields, docstrings saying the meaning, no defaults.
- `backend/bookvie/views/shelf.py:146` `_main_book`, `:170` `_up_next`, `:426` book view builder -- fill them; `:97` is `ShelfBook`'s `percent` (the pattern).
- `backend/bookvie/views/sequences.py:23` `_row`; `backend/bookvie/views/stats.py:71` `_finish` (takes `book`, so use `current_reading(book)`).
- `backend/bookvie/agent/read_tools.py:158` `GET_STATS` description -- replace with Story 20.1's text.
- Backend leaves to change: see `epic-20-test-leaves-2026-12-21.md` → "Story 20.1 (FR-33 view facts): backend test leaves" (A1–A4): `test_views.py:421`, `test_up_next.py:287`, `test_sequences.py:655`, `test_book_view.py:46`, `test_stats_finishes.py:41,193,347` (+ helper/name/docstring), `backend/tests/agent_client.py:162,243` `_parse_descriptions` (Story 20.1's `get_stats` line replaces 17.1's; generalize `_EPIC_19_STORIES`).

Frontend, new:
- `frontend/src/lib/finishedLook.ts` -- the derivation (shape pinned by `finishedLook.test.ts`).
- `frontend/src/components/finished.module.css` -- the fade class(es) and the re-ink fill/line class(es), forced-colors rules for the re-ink line.

Frontend, changed:
- `frontend/src/styles/tokens.css` -- the finished tokens (add `--finished-fade-target: var(--color-shelf-wall);` etc.; `--color-shelf-wall` differs per theme, so the mix follows the theme).
- `frontend/src/pages/Bookcase.tsx:265` `spineButton` and `pages/Bookcase.module.css:186` `.read`, `:203` `.main`, `:212` `.body`, `:219` `.fill`, `:356` finish rules, legend `.swatchRead` (~`:440`), forced colors (~`:463`) -- read spine: faded own background + optional re-ink in the open area below the strip; mind CSS Module order (a `.read { background }` must not override the fade class: drop it or raise specificity).
- `frontend/src/pages/CatalogList.tsx:86` + `CatalogList.module.css:84,111` -- List glyph faded (Book color), never re-inked.
- `frontend/src/components/SpinePopover.tsx:217` + `SpinePopover.module.css:130,241` -- status glyph faded sage (`--spine-color: var(--color-spine-sage)`).
- `frontend/src/components/SequenceBar.tsx:22` `Segment`, `SequenceBar.module.css` -- finished segment faded with read edge; re-ink from the left to `percent` with `reink-line`; `SegmentMoment` replaced by the stage-mapped moment (fill an outline or a re-ink).
- `frontend/src/lib/useFinishMoment.ts` -- `useFinishPhase` five stages, timers (`RING_HOLD_MS`, fallbacks), the one mapping function, re-reads no longer instant; `spineMoment` from the mapping.
- `frontend/src/pages/HomePage.tsx:51` `HandOff`, `:56` parse, `:84` `Hold`, `:343`/`:364` hold capture (add `fromReinkPercent` from `view.data.mainBook.percent`), `:506-521` segment moment from the stage -- also `SequencePane.tsx` passes the moment to `SequenceBar`.
- `frontend/src/components/FinishDialog.tsx:22` `FinishedState` + props `:51`, `:164` -- `fromReinkPercent` (prop, else `book.percent`).
- Unit literals: `frontend/src/api/views.test.ts:126`, `frontend/src/lib/sequences.test.ts:33` (add `percent`).
- E2E leaves to change: the list in `epic-20-test-leaves-2026-12-21.md` → "Story 20.1: spines, segments, the finish moment…" and epics.md's gate (Story 20.1 lines), incl. `e2e/finish-moment.ts` `isFill` and `e2e/sequence-bar.ts` `recordSegmentMotion`; rename `home-sequence-follow-ups.spec.ts:346` to pin the re-ink.
- Red leaves to un-skip (17): `backend/tests/test_finished_facts.py` (4), `frontend/src/lib/finishedLook.test.ts` (1; make the import static and typed), `frontend/e2e/finished-spines.spec.ts` (6), `finished-segments.spec.ts` (1), `finish-moment-fade.spec.ts` (5). A leaf detail may be corrected when the fade lands (ATDD "Can they go green?"); never weaken its criterion, and record each correction under Auto Run Result.

Deferred-work intake: none name story 20.1. Entries naming Epic 20 ("before Epic 20") all carry `resolved:` lines (spine reconciliation, 2026-12-20/21).

## Tasks & Acceptance

**Execution:**
- `backend/bookvie/views/*.py`, `read_tools.py` -- the facts and the description -- AC-1, AC-3.
- `frontend/src/api/generated/schema.d.ts` -- `npm --prefix frontend run api:gen` -- AC-2.
- `backend/tests/*` -- gate's backend edits; un-skip `test_finished_facts.py` -- AC-1–3, AC-17.
- `frontend/src/lib/finishedLook.ts` + test -- AC-4.
- `tokens.css`, `components/finished.module.css` -- AC-5.
- `Bookcase.tsx/.module.css`, `CatalogList`, `SpinePopover` -- spines, glyphs, legend, forced colors -- AC-6–10.
- `SequenceBar.tsx/.module.css` -- segments -- AC-11.
- `useFinishMoment.ts`, `HomePage.tsx`, `SequencePane.tsx`, `FinishDialog.tsx` -- the moment -- AC-12–16.
- Gate's unit and e2e edits; un-skip the e2e leaves, seeing each red first -- AC-17.

**Acceptance Criteria:**
- Given the changes, when `npm run check` runs, then it passes with all 17 ATDD leaves un-skipped and passing, and only the gate-named existing tests changed.
- Given any frontend file other than `finished.module.css` and `tokens.css`, when grepped, then it has no `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D`, and no surface reads `role`/`currentPage`/`pagesRead` to choose the finished look.

### Review Findings

Code review of 2026-12-21, in a new session, on `46046fc..c43b467`. The reviewers got the diff without `_bmad-output`, so the build's verdicts couldn't sway them. Five layers ran and none failed: Blind Hunter (B1 to B13), Edge Case Hunter (E1, E2), Verification Gap (V1, and one other note, V2), Acceptance Auditor (A1 to A4) and Spine Check (S1, S2). 23 findings: 0 decisions, 2 to patch, 2 deferred, 19 rejected. The product code meets AC-1 to AC-16, with AC-8's Book detail glyph decided by the spec's Never list. Both patches are about AC-17 and the Epic 20 gate's test scope.

- [x] [Review][Patch] Two existing leaves the gate doesn't name were changed (A1, low) [frontend/e2e/home-sequence-follow-ups.spec.ts:459] — `:401` "when the home view fails after Done … both fill once it is back" (now lines 459 to 460, baseline 422 to 423) and `:722` "finished from Book detail, the moment waits for the sequences view" (now lines 801 to 802, baseline 736 to 737) now count `segmentMotions(page, 'fill')`. AC-2 says the gate-named tests change "and no others". `epic-20-test-leaves-2026-12-21.md:130` puts both on the watch list as "Fine, but don't add a later count". Revert the four calls to `segmentMotions(page)`. Applied: both tests are now identical to the baseline's.
- [x] [Review][Patch] No segment leaf for a re-read at 0% or a finished Book queued in Up next (A3, low) [frontend/e2e/finished-segments.spec.ts:100] — the Epic 20 gate asks for "a leaf per surface for … a re-read at 0% (no line) and a re-read queued in Up next (no re-ink)". `finished-spines.spec.ts` covers both for spines. The segment leaf seeds only `EVERY_STATE` (a re-read at 13%), and the `finished.reink !== null` branch of `SequenceBar.tsx:63` at 0% has no leaf. The review's 0% case in `finish-moment-fade.spec.ts` checks the waiting moment, not the static look. Add a leaf where both segments are faded across, with no full color and no line. Applied: `finished-segments.spec.ts:106` "[P1] AC-11 a finished segment re-read at p.0 and a finished one queued in Up next …". It fails when `SequenceBar.tsx` draws a re-ink at 0% (`fillsOf` gives 0.02, not 0); the mutation was reverted by copying back the saved file.
- [x] [Review][Defer] Spine drift (AD-21): its Tools bullet still names Epic 17 as the source of `get_stats`'s description (S1, low) [ARCHITECTURE-SPINE.md AD-21] — deferred: the code follows AD-24. It is already in `deferred-work.md` from the build's review (line 2403) and is reconciled before the next epic.
- [x] [Review][Defer] Spine drift (AD-7, "One carrier"): the spine doesn't name a last-page start's source for `fromReinkPercent` (S2, low) [ARCHITECTURE-SPINE.md:159] — deferred: AD-7 names the home view's `mainBook.percent` for a last-page save, and otherwise the Finish dialog's `book` view. Since the build review's patch, a last-page start passes the home view's `mainBook.percent` to the dialog (`HomePage.tsx:357`). Both are the server's `percent` for the Book's current Reading (AD-24), so the code is right and the spine's wording is out of date. Reconciled before the next epic.

Rejected:
- B1 `low` A first finish's segment keeps a 2px line at its right end through `full` and `fading`, and it vanishes at `settled`. True, but the line is `spine-edge` beside the segment's own `spine-edge` hairline, so settling only thins the right edge by 2px. The fix changes the moment's fill geometry, which the `segmentsOf` reach leaves measure.
- B2 `false` `BookDetailView.percent` can be set while `currentReading` is `null`. `_role_reading` (`views/shelf.py:332`) gives every unfinished current Reading a role (`main`, `upNext`, or `waiting` via `reading_status`'s `paused`), so `_current_reading` is `None` exactly when `current_reading(book)` is.
- B3 `false` The percent expression is repeated five times, and `HomeMainBook.percent`'s "computed only here (AD-6)" is out of date. The spec asks for `ShelfBook`'s pattern by name ("as `ShelfBook` does"). The docstring is older than this story, and "only here" means the server rather than the client (AD-6), which still holds.
- B4 `low` `momentLook` has no unit test and lives in a hook module. The e2e leaves for each stage pin it (finish-moment, fade and pane leaves), and a new module and test file are more than a direct correction.
- B5 `false` The two fallbacks for `fromReinkPercent` disagree (`?? 0` against `book.percent`). The `?? 0` branch (`HomePage.tsx:528`) runs only when `finishing.fromPage` is set. Both `setFinishing` calls that set it set `fromReinkPercent` from the same source (`:356` to `:357`, `:378` to `:379`), so the fallback never applies.
- B6+E2 `low` A `history.state` written by an earlier bundle, which has no `fromReinkPercent`, drops the hand-off. The spec requires the parse to demand the field "like the other fields". It would take an app update between **Done** and Home's render, and a reload never replays the moment anyway.
- B7 `false` `StatsFinish.percent` is a per-Book value under a per-finish name. AR101 and the binding `get_stats` description fix the name and its meaning, so the fix would edit the spec.
- B8 `low` No backend leaf pins `mainBook.finished` as `False`, or an Up next paused re-read. `_main_book` and `_up_next` take `is_finished(book)` and the current Reading's percent, as `ShelfBook` does. A new fixture is more than a direct correction.
- B9 `low` `home-sequence.spec.ts`'s 50 ms `asyncFill` poll could miss the full-color window on a slow machine. The window is the 600 ms hold plus the fill's end, and both full checks passed. Rewriting it on recorded frames is more than a direct correction (the build's review said the same).
- B10 `low` `recordPaneFrames` matches the faded segment itself, so it can't tell a re-read's re-ink from a full fill. True, but every leaf that uses it (`:182`, `:227`, `:588`, `:720`) finishes a Book for the first time, where the base is an outline until `full`.
- B11 `false` `finishedLook`'s comment names "queued in Up next" as a reason for no re-ink. It uses the spec's own words (I/O matrix: "Re-read at 0% / queued in Up next → `(true, 0)`"), which mean a finished Book in Up next that hasn't started again.
- B12 `false` `CatalogList` and `SpinePopover` call `finishedLook(...) === null` rather than reading `book.finished`. AR102 requires every surface to take the look from `finishedLook`, and setting `--spine-color` on an unread glyph is harmless.
- B13 `low` `.read` repeats `.main`'s flex declarations. This is cosmetic, and the strip-position and pixel leaves pass.
- E1 `false` A re-read whose spine isn't in the slice stays at `from`. `homeRun` (`lib/slice.ts:30`) puts touched Books after the untouched head, newest first, so the just-finished Book is first among them. First finishes have used the same `inSlice` gate since Story 3.7.
- V1 `low` No leaf drives a finished Book's last-page start through `doneWithAGap`, so the build review's `fromReinkPercent: lastPageMain.percent` line is unpinned. The gap holds, but it needs a re-read Side read resumed at its last page and the refetch window, which is rare. The leaf needs a new reading of the re-ink share (`recordPaneFrames` can't, see B10). It is a candidate for `bmad-testarch-automate`.
- V2 `false` `transitionEnd`'s `background-color` branch and `FADE_FALLBACK_MS` aren't told apart. The reviewer named no regression: `fading` and `settled` paint the same, so losing the branch only settles about 400 ms later.
- A2 `false` AC-8's "Book detail's status-line glyph" isn't faded. Book detail has none (ATDD checklist question 1), and the spec's Never list forbids adding one, so the fix would edit the spec. It is noted for Oleg under Residual risks.
- A4 `low` `segmentsOf`, `fillsOf` and `tile-marks.ts` `rgbOf` didn't learn the faded form. `segmentsOf` and `fillsOf` take the color list, so a caller passes `fadedCss` as `paintOf`'s callers do. `rgbOf` throws on a `color(srgb …)` string instead of misreading it, and its tiles are Story 20.2's.

Full check after the patches, 2026-12-21: `caffeinate -i npm run check` exit 0 (3,128 pytest, 542 unit with 0 skipped, 1,259 e2e, smoke).

## Spec Change Log

## Review Triage Log

### 2026-12-21 — Review pass
- verdicts: 29 findings — high 0, medium 1, low 16, false 12, maybe-false 0
- findings:
  - `[low]` `[defer]` (spine-check) Spine drift (AD-21): its Tools bullet still names Epic 17 as the source of `get_stats`'s description, now Story 20.1's — AD-24 records the change, so the code follows the decision; deferred to `deferred-work.md` as spine drift, reconciled before the next epic.
  - `[false]` `[reject]` (intent) `sprint-status.yaml` not set to review in the diff — Finalize sets `development_status` to `review` before the commit; the review read the tree before Finalize.
  - `[false]` `[reject]` (intent) AC-8's "Book detail's status-line glyph" not faded — Book detail has no status glyph (`BookDetailPage.tsx:317` is a text line) and DESIGN.md/EXPERIENCE.md define none, so nothing is drawn unfaded; noted under residual risks for Oleg.
  - `[false]` `[reject]` (intent) `HomeMainBook.finished`, `HomeUpNext.finished/percent`, `StatsFinish.percent` and the stamp tokens are not read by any surface yet — by design: AR101/AR109 ship the facts and tokens in 20.1 for Stories 20.2 and 20.3.
  - `[false]` `[reject]` (intent) the perceptual outcome isn't asserted, only colors and motions — descriptive; the leaves measure the fill against the `color-mix` probe and pixels as the gate says.
  - `[low]` `[patch]` (intent) a re-read's last-page start leaves `fromReinkPercent` to the dialog — grouped with the edge-case fallback finding below.
  - `[false]` `[reject]` (intent) `role`/`pagesRead` are still read — only for an unfinished Main fill and an unfinished segment, never for the finished look (AR102).
  - `[false]` `[reject]` (intent) the diff goes beyond spines — the story's ACs include segments, the moment and the facts.
  - `[false]` `[reject]` (intent) `SequencePane.tsx` unchanged — it passes `SegmentMoment` through untouched; no edit needed.
  - `[low]` `[patch]` (verification-gap) no finish-moment leaf starts a re-read from 0%, so the "no line at 0%" branches in `Bookcase.tsx` and `SequenceBar.tsx` are unpinned, and the Epic 20 gate asks for a 0% re-read leaf — patched: a 0% re-read case in `finish-moment-fade.spec.ts` AC-15.
  - `[low]` `[patch]` (blind) the reload/return no-replay leaf in `home-sequence.spec.ts` now counts only fills, so a fade replayed after a reload would pass — patched: the reload case asserts no segment motion at all; the return case keeps the fill count (its fade may still be running).
  - `[low]` `[reject]` (blind) `home-sequence.spec.ts`'s `asyncFill` poll at 50 ms can miss the full-color window on a slow machine — the window is the 600 ms ring hold plus the fill's end, polled every 50 ms; the full check passed; a rewrite to recorded frames is more than a direct correction for an unlikely flake.
  - `[low]` `[patch]` (blind) `home-sequence.spec.ts` imports `./bookcase.ts` twice — patched: one import.
  - `[medium]` `[patch]` (blind) on a first finish the spine and segment keep the unread outline through the ring hold and the fade, then snap to the read edge when the fade ends (the old code switched at the fill's end) — patched: `momentLook` gives a first finish the faded base with the read edge from `full` on.
  - `[low]` `[patch]` (blind) the last-page start's `fromReinkPercent` is `undefined`, so the held segment shows no re-ink (fallback 0) and then the hand-off's 100 — grouped with the edge-case finding below; patched there.
  - `[low]` `[reject]` (blind) `momentLook` and the hand-off parse have no unit test — no defect; the mapping is pinned by the finish-moment e2e leaves of every stage, and a new test file is more than a direct correction.
  - `[low]` `[reject]` (blind) `FinishDialog` takes `fromPercent` from `currentReading.percent` and `fromReinkPercent` from `book.percent` — equal by AR101, pinned by `test_finished_facts.py` AC-1; no caller can diverge.
  - `[false]` `[reject]` (blind) the spec names a `SequencePane.tsx` that doesn't exist — `frontend/src/components/SequencePane.tsx` exists; the spec gives no folder. Its fix would also edit this spec.
  - `[false]` `[reject]` (blind) the spec has no Auto Run Result and records no leaf corrections — Finalize writes `## Auto Run Result`, including the corrections the build made to gate-named leaves.
  - `[low]` `[reject]` (blind) the spec's Always bullet on forbidden strings doesn't exempt `tokens.css` while its AC does — true wording slip, but the fix edits this build's spec; the code meets the AC (only `finished.module.css` and `tokens.css` hold them).
  - `[low]` `[reject]` (blind) `moment.fill!` in `Bookcase.tsx` relies on `fill` being set with `look` — `spineMoment` sets both from the same `look` in one expression; no caller can diverge, cosmetic.
  - `[low]` `[reject]` (blind) `.read` repeats `.main`'s three layout declarations and changes every finished spine's layout — a lone strip centers the same in a row with `justify-content: center` as in a column with `align-items: center`; the strip-position and pixel leaves pass; sharing a selector is cosmetic.
  - `[low]` `[reject]` (blind) `CatalogList.tsx` casts the style `as CSSProperties` and sets `--spine-color` on unfinished glyphs — the unfinished glyph never reads it; cosmetic.
  - `[low]` `[reject]` (blind) `RING_HOLD_MS` is mirrored by hand in `e2e/finish-moment.ts` — the file's existing pattern (`SCROLL_FALLBACK_MS`); a cross-check is more than a direct correction.
  - `[false]` `[reject]` (edge) after a last-page start `FinishDialog` falls back to `book.percent` = 100, so a re-read's re-ink shows no visible fill — the Book does stand at its last page, so 100 is its true percent (AR107: the server's percent, else the Finish dialog's `book` view); there is nothing to fill.
  - `[low]` `[patch]` (edge) the held segment for a last-page start uses `finishing.fromReinkPercent ?? 0` and then jumps to the hand-off's 100 — patched: the last-page start's `setFinishing` takes `fromReinkPercent: lastPageMain.percent`, so both agree.
  - `[false]` `[reject]` (edge) a re-read whose spine is never in the slice stays at `from` forever — a finish touches the Book, so `homeRun` puts it right after the head (Main, Up next: at most one remains after a finish), within the slice's first two rows (`lib/slice.ts` `homeRun`, `sliceRows`).
  - `[low]` `[patch]` (edge) `motionKind`'s comment in `e2e/finish-moment.ts` says `isFill` counts the fade — patched: corrected.
  - `[false]` `[reject]` (edge) `frontend/e2e/finished.ts` contains `color-mix(` against the AC's "any frontend file" — the rule is about `frontend/src` (the Always bullet and the AC-5 leaf scan `src`); the e2e probe must style a `color-mix` to compare with.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").

A Chromium computed `color-mix()` is `color(srgb …)`, not `rgb()`: assert faded fills with `finished.ts` (`fadedFill`, `fadedRgb`), never an `rgb()` string. The fade must be over when the ring is gone, or `finish-moment.spec.ts:125` and `:329` record a replay; a finish seen without a visit draws the segment faded with no transition.

Suggested mapping shape (names free): `momentLook(stage, { reread, fromLevel }) → { level: number | 'top', faded: boolean, motion: 'fill' | 'fade' | null }`, where `level` is the full-color fill (`fromPercent` for a first finish, `fromReinkPercent` for a re-read, at `from`), `'top'` at `filling`/`full`/`fading`, and `faded` true from `fading` on.

## Verification

**Commands:**
- `cd backend && TZ=Europe/Madrid uv run pytest` -- expected: all pass, incl. `test_finished_facts.py`.
- `cd frontend && node --test 'src/**/*.test.ts'` -- expected: all pass, none skipped for 20.1.
- `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished-spines.spec.ts e2e/finished-segments.spec.ts e2e/finish-moment-fade.spec.ts` -- expected: pass.
- `caffeinate -i npm run check > <scratchpad>/check.log 2>&1` from the repo root (alone, no Playwright running) -- expected: exit 0.

## Auto Run Result

Status: in-review

**Summary.** Finished Books step back on every spine and segment. The `home`, `book`, `sequences` and `stats` views carry `finished` and `percent` (AR101); `lib/finishedLook` derives the look (AR102); `components/finished.module.css` holds the one fade and the re-ink classes (AR103); `tokens.css` mirrors every `--finished-*` and `--finished-stamp-*` token (AR106). Bookcase spines (Catalog and Home), the List glyph, the popover glyph, the legend swatch and sequence segments fade toward the theme's wall and re-ink up to a re-read's percentage. The finish moment has five stages (`from`, `filling`, `full`, `fading`, `settled`) mapped by one function, `momentLook`, for the spine and the segment; a re-read now fills its re-ink from `fromReinkPercent`, carried in `Hold` and `FinishedState`. `get_stats` has Story 20.1's description.

**Files changed.**
- `backend/bookvie/views/models.py`, `shelf.py`, `sequences.py`, `stats.py` — the new fields, no defaults.
- `backend/bookvie/agent/read_tools.py` — `get_stats`'s description.
- `backend/tests/agent_client.py` — `_REPLACING_STORIES` (`19.1`, `19.3`, `20.1`) replaces `_EPIC_19_STORIES`.
- `backend/tests/test_views.py`, `test_up_next.py`, `test_sequences.py`, `test_book_view.py`, `test_stats_finishes.py` — the gate's backend leaves; `test_finished_facts.py` un-skipped.
- `frontend/src/api/generated/schema.d.ts` — regenerated by `api:gen`.
- `frontend/src/lib/finishedLook.ts` (new) and its test, now a static import.
- `frontend/src/components/finished.module.css` (new) — `.faded`, `.reinkUp`, `.reinkRight`, forced-colors line.
- `frontend/src/styles/tokens.css` — the finished tokens, unformatted.
- `frontend/src/lib/useFinishMoment.ts` — the stages, `momentLook`, the fade's end and fallback.
- `frontend/src/pages/Bookcase.tsx`, `Bookcase.module.css` — faded read spines, re-ink, legend swatch, the moment's fill and fade (`.rising`, `.fading`, `.mainFill`).
- `frontend/src/components/SequenceBar.tsx`, `SequenceBar.module.css` — faded segments, re-ink from the left, the moment by stage.
- `frontend/src/pages/HomePage.tsx`, `frontend/src/components/FinishDialog.tsx` — `fromReinkPercent`.
- `frontend/src/pages/CatalogList.tsx`, `frontend/src/components/SpinePopover.tsx`, `SpinePopover.module.css` — the glyphs, faded only.
- `frontend/src/api/views.test.ts`, `frontend/src/lib/sequences.test.ts` — `percent` literals.
- E2E: the gate-named leaves in `bookcase.spec.ts`, `bookcase-details.spec.ts`, `book-detail.spec.ts`, `spine-popover.spec.ts`, `home-slice.spec.ts`, `sequence-bar.spec.ts`, `finish-moment.spec.ts`, `finish-moment-follow-ups.spec.ts`, `home-sequence.spec.ts`, `home-sequence-follow-ups.spec.ts`, `home-sequence-automate.spec.ts`, and helpers `finish-moment.ts`, `sequence-bar.ts`; the three ATDD specs un-skipped.

**Leaf corrections and helpers.** No ATDD leaf's assertion changed; AC-15 gained a case for a re-read finished from 0% (review patch). In the gate-named leaves: `finish-moment-follow-ups.spec.ts:192`'s premise is now "the clock moved less than the 1,000 ms fallback" (was 500 ms), because the paused clock now runs the 600 ms ring hold too (the gate: "the hold and the fade follow the ring"); `home-sequence-follow-ups.spec.ts:346` is renamed and pins the 93% re-ink. Helpers added: `segmentMotions(page, kind?)` extended (no `kind`: as before) so leaves can count fills only without repeating a filter; `fadedPaintAt` and `FADED_ACROSS` in `sequence-bar.ts`, a wrapper on `paintShareAt` with `fadedCss` that replaced one poll written about 12 times; `RING_HOLD_MS` in `finish-moment.ts`, mirroring the app's constant as `SCROLL_FALLBACK_MS` does, for the paused-clock leaf; `recordPaneFrames` taught the faded form (the gate asks for it). No existing helper counted motions by kind or read a faded share.

**Review.** 29 findings: 1 medium and 6 low patched (the read edge from the end of a first finish's fill, `fromReinkPercent` on a last-page start, the reload no-replay assertion, a duplicated import, a stale helper comment, a 0% re-read finish-moment case); 1 deferred (AD-21 spine drift, in `deferred-work.md`); 21 rejected, each with its reason in the Review Triage Log. Follow-up review recommended: false (patched: high 0, medium 1, low 6).

**Verification.** `caffeinate -i npm run check` from the repo root, run alone, exit 0, twice: after the build (check:api passed, 0 unit tests skipped; check:py 3,128 passed; check:e2e 1,258 passed; check:smoke passed), and again after the review patches with the same counts. The implementer's narrow runs: 109 passed over the ten finish-moment, sequence and spine specs after the patches. No `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D` under `frontend/src` outside `finished.module.css` and `tokens.css`.

**Residual risks.**
- AC-8 names "Book detail's status-line glyph"; Book detail has none and DESIGN.md defines none, so nothing was added (ATDD checklist question 1). Oleg may want a design line for one.
- The gate lists `tile-marks.ts` `rgbOf`, `segmentsOf` and `fillsOf` as helpers that learn the faded form; no 20.1 leaf needed that, so they are unchanged.
- `home-sequence-automate.spec.ts`'s `FULL` checks near lines 203 and 244 (not on the gate list) still pass, because a faded segment has no empty part and keeps its edge; they now check less than "full color".
- A pane leaf in `home-sequence.spec.ts` polls the full-color window (about 600 ms) every 50 ms; a very slow machine could miss it.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
