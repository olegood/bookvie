---
title: 'Story 20.3: Finished thumbnails get the mini stamp'
type: 'feature'
created: '2026-12-22'
status: 'done'
baseline_revision: '5639052a606accf856fe966d26e90c046776577d'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-20-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-20-3-finished-thumbnails-get-the-mini-stamp.md'
  - '{project-root}/_bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-24), reconciled before the next epic: CoverThumb's finished typeset cover draws its own fade and re-ink (typeset.readFaded + fade.faded, a .reink span under a z-index plate), and FinishedCover kind="typeset" adds only the mini stamp, while AD-24 lists the typeset fade and re-ink as the shared layer's treatment.
    evidence: |-
      Spine-check layer, CoverThumb.tsx typeset branch and CoverThumb.module.css .plate/.reink against ARCHITECTURE-SPINE.md AD-24 (One way to draw, Covers). The same split as Story 20.2's tiles, already recorded at deferred-work.md:2421, whose entry says Story 20.3's CoverThumb would follow it. The code is right; the spine is out of date.
    location: >-
      frontend/src/components/CoverThumb.tsx (typeset branch)
    severity: low
  - summary: >-
      No leaf pins CoverThumb's typeset re-ink clamp at 100% (.reink height min(var(--reink-level), 100% - 2px)), so a re-read coverless thumbnail at 100% could lose its reink-line under the top edge unnoticed.
    evidence: |-
      Verification-gap layer: the only CoverThumb typeset re-ink leaves run at 30% and 70%; the 100% clamp is pinned only for Catalog tiles (finished-covers-automate.spec.ts:91, CatalogTiles.module.css .typesetReink). For bmad-testarch-automate, as 20.2 left the tiles' 100% edge to its automate step.
    location: >-
      frontend/src/components/CoverThumb.module.css .reink
    severity: low
  - summary: >-
      DESIGN.md records the Stats bar-button exception to label-content-name-mismatch (UX-DR109) but not the new one, the aria-hidden mini FINISHED stamp word inside a Stats row link, which lives only in the spec's change log and e2e/stats.ts statsAxeViolations' doc comment.
    evidence: |-
      Blind-hunter layer: DESIGN.md Stats finished list (names rule, ~line 1185) and Monthly bars (~line 1198). The product's names don't change (the exception is test-side), so the retro decides whether DESIGN.md should name it next to UX-DR109.
    location: >-
      _bmad-output/planning-artifacts DESIGN.md, Stats finished list
    severity: low
  - summary: >-
      statsAxeViolations blanks a snapshot of the stamp text nodes, so a stamp mounted between the blanking and the name-rule run (a picture thumbnail that finishes loading then, or a React remount) would keep its word and fail label-content-name-mismatch.
    evidence: |-
      Edge-case layer, e2e/stats.ts:339-368. Unverified: every caller waited for its covers and the full check passed twice (1,290 e2e). It would be settled by a caller whose list still has an unloaded picture when it calls the helper (flaky AC-7 or 17.1 AC-16 runs), or by blanking only after every list img is complete.
    location: >-
      frontend/e2e/stats.ts statsAxeViolations
    severity: medium (unverified)
---

<intent-contract>

## Intent

**Problem:** A finished Book's 44×64 thumbnail (Home's Up next pane and the empty Main book card's suggestion, the Stats finished list, a sequence's rows) is still drawn in full color, unlike its big cover since 20.2. Oleg wants every finished cover to step back the same way, down to the smallest (epics.md → Epic 20, Story 20.3).

**Approach:** `FinishedStamp` gains the `mini` size, and `FinishedCover` a `stamp` prop (`full` or `mini`). `components/Cover` draws the finished look at `thumb` too, with the mini stamp, and its two thumb hosts pass `upNext.finished`/`upNext.percent`. `components/CoverThumb` takes `finished` and `percent` and draws the look from `finishedLook`: a picture grayed under `FinishedCover`'s wash, re-ink and mini stamp in a frame over the visible picture; a typeset cover faded, re-inked under its plate, and mini-stamped.

## Boundaries & Constraints

**Always:**
- The acceptance criteria are Story 20.3's in `_bmad-output/planning-artifacts/epics.md` ("### Story 20.3"), AC-1 to AC-8 as the ATDD checklist numbers them. The 8 skipped leaves in `frontend/e2e/finished-thumbnails.spec.ts` are their executable form. Read each one before building its part.
- The look comes only from `finishedLook(finished, percent)` (AR102). Up next and the suggestion read `upNext.finished` and `upNext.percent`. Stats passes `finished` true and `finish.percent`, the current Reading's percent, so every row of a re-read Book is re-inked. A sequence row passes `book.finished` and `book.percent`. Nothing reads `role`, `currentPage`, `pagesRead` or Readings for the look.
- Mini stamp (AR105, DESIGN.md → Finished covers and the stamp, `components.finished-stamp` `mini-*`): the same inline `<svg aria-hidden="true" focusable="false">` as the full stamp, with its own fixed geometry in `FinishedStamp.tsx`. Its `viewBox` is numeric (`0 0 W H`), and W and H are also its `width` and `height`, so one user unit is one CSS px. That gives `W = textLength + 8` and `H = 12.5`: 1px paper padding, a 1px outer rule drawn over it, a 1px inner rule, `2px 2px 1px` word padding, and the word 5.5px × line height 1. Measure the word's advance in Chromium once, at 5.5px, weight 800 and 0.33px spacing (expected about 29.3), and fix it as `textLength`. The word's `getBBox` stays inside the `viewBox`. The font size and letter spacing come from `--finished-stamp-mini-*`, and the colors, family, weight and turn from the shared tokens. There is no halo (`box-shadow: none`). It is centered on the visible cover, with `forced-color-adjust: none` and `Canvas` paper with `CanvasText` rules and word under forced colors. The markup is identical in every host.
- `Cover` at `thumb`: the same finished look as at `main` (gray `img`, wash, re-ink copy and line, a stamped placeholder), with the mini stamp. Its frame already hugs the 44×64 `img`. The `img` keeps its name "Cover of *Title*", and the pane still holds one named image.
- `CoverThumb` picture: the `img` stays the first element and the outermost 44×64 filled element: `object-fit: contain` at the bottom, its hairline, and `visibility: hidden` until loaded. It gets `GRAYED_PICTURE` once loaded and finished. The layer goes in a frame placed after the `img`, over the visible picture. That is the `img`'s content box reduced to the picture's contain rectangle at the bottom center, computed on load from `naturalWidth`/`naturalHeight` and the `img`'s `clientWidth`/`clientHeight`/`clientLeft`/`clientTop`. So for a short, wide cover the wash, the line, the 0% edge and the stamp's center are the picture's, not the empty box's. The re-ink copy fills that frame (`imageClassName` = a class with `display: block; width: 100%; height: 100%`), clipped from its bottom to the level. Nothing is drawn until the picture has loaded. Then the gray, the frame and the stamp come in the same render as the `img` turning visible, with no transition.
- `CoverThumb` typeset (no cover, or a failed file) for a finished Book: `typeset.typeset` + `typeset.readFaded` + `fade.faded`, with `--spine-color` = `spineColor`. The plate is its first child, at full strength and drawn above the re-ink (`z-index`). A re-read adds a `fade.reinkTypeset` span after the plate, from the bottom to `min(level, 100% - 2px)` (20.2's `.typesetReink` geometry). `FinishedCover kind="typeset" stamp="mini"` comes after the typeset box, inside the `.thumb` span. A never-finished Book keeps `typeset.unread` with no plate, no layer and no stamp.
- AR110 and AC-7: names don't change. Everything in `CoverThumb` stays `aria-hidden`, and the re-ink copy is `alt=""` inside the hidden layer. axe finds nothing new, and nothing animates. The stamp stays inside the Stats row link (Oleg, 2026-12-22, "keep it in"). axe's `label-content-name-mismatch` reads the `aria-hidden` stamp word as the link's visible text, so `e2e/stats.ts` `statsAxeViolations` sets aside the mini stamp's word, and only that: for its `label-content-name-mismatch` run it blanks the text of each stamp `svg` (found as `stampsOver` finds it, by the word `FINISHED`) inside the Stats finished list, runs the rule, and puts the text back in a `finally`. Every other rule and every other name stays checked, the bar-button exclusion stays, and the helper's doc comment names this second exception.
- Only `finished.module.css` and `tokens.css` contain `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D` under `frontend/src` (20.1's leaf). Never edit or format `tokens.css`: the mini tokens already ship.
- Existing tests change only as the gate says: `stats-finished.spec.ts:136` and `sequences-follow-ups.spec.ts:551` (Code Map). There are two forced exceptions. 20.2's AC-8 import list (`finished-covers.spec.ts:640`): AD-24 and the epic context name `CoverThumb` as a third `FinishedCover` host, so add `'components/CoverThumb.tsx'` to that list and change nothing else in the leaf. And the shared helper `e2e/stats.ts` `statsAxeViolations`, by Oleg's decision above. Record both under Auto Run Result.
- Reuse an e2e helper before writing a new one (`_bmad/custom/bmad-testarch-atdd.toml`, "Reuse an e2e helper before writing a new one"). Name any helper you add, and why, in Auto Run Result.
- Git: never run `git stash`, `git checkout`, `git restore` (except `--staged`), `git reset`, `git clean` or `git switch`. Revert a probe edit by hand. One Playwright run at a time in `frontend/`.

**Never:** a backend, view, stored-data or `schema.d.ts` change; a stamp or fade on spines, segments or Card notes; any change to the full stamp's geometry or markup (20.2's leaves compare it); motion on the stamp or the gray; `opacity` or a `filter` on a typeset fill; a literal fade, wash, turn or navy in a component; `data-testid`; weakening an ATDD leaf's criterion; README or architecture-spine edits; workarounds for behavior only Safari or Firefox shows.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Never finished | `finishedLook` → `null` | thumbnail as before: no filter, no wash, no stamp; typeset unread | — |
| Finished picture | `(true, null)` / `(true, 0)` | gray + wash + mini stamp, no re-ink, no line | — |
| Re-read picture | `(true, 40)` | full color below 40% of the visible picture, line, gray above, stamp | — |
| Finished, no cover | `Cover` / `CoverThumb` | stamped placeholder / faded typeset, plate full, stamped | — |
| Re-read typeset | `CoverThumb`, `(true, 30)` | full `spineColor` from the bottom to 30% under the line, faded above, plate on top and first | — |
| Picture loading | any finished thumbnail | nothing drawn over it | gray, wash and stamp arrive in the frame it shows |
| Picture fails | finished Book | `Cover`: placeholder, stamped; `CoverThumb`: faded typeset, stamped | no `img` left |

</intent-contract>

## Code Map

Changed (`frontend/src`):
- `components/FinishedStamp.tsx` (32 lines) -- `size: 'full' | 'mini'`, with one geometry record per size (full: 118×31, rules at 1/3.5, word x 15, y 21, `textLength` 88, unchanged). For mini, the outer rule is a 1px stroke at 0.5 and the inner rule a 1px stroke at 1.5, and the word's x is 4. Measure its baseline y and `textLength`. The doc comment covers both sizes.
- `components/FinishedStamp.module.css` -- `.mini` shares `.full`'s placement rules but has `box-shadow: none`, and `.mini .word` reads `--finished-stamp-mini-font-size` and `--finished-stamp-mini-letter-spacing`. The forced-colors block covers `.mini`.
- `components/FinishedCover.tsx` -- new `stamp: 'full' | 'mini'` prop on both union members, passed to `FinishedStamp`. Doc: drawn by `Cover`, `CoverThumb` and the tiles. `FinishedCover.module.css` is unchanged.
- `components/Cover.tsx:18,29-34,50,68,80` -- `look = finishedLook(finished, percent)` at both sizes, with `stamp={thumb ? 'mini' : 'full'}`. Drop the "(not yet at `thumb`)" and "only at `main`" wording.
- `components/UpNextPane.tsx:46`, `components/MainBookCard.tsx:115` -- pass `finished={upNext.finished} percent={upNext.percent}`.
- `components/CoverThumb.tsx` (52 lines) and `CoverThumb.module.css` -- a new `percent: number | null` prop; `finished` now means the view's `finished` (read = finished). The picture's load state also holds the visible picture rectangle. The typeset branch follows the Always list: `.plate` gets `z-index: 1`, and there are a new `.reink` (geometry as `CatalogTiles.module.css:146` `.typesetReink`), `.frame` (absolute, placed by inline px) and `.reinkPicture` (fills the frame). Use `CatalogTiles.tsx:32` `reinkLevel` as the pattern for `--reink-level`.
- `components/StatsFinishedList.tsx:93` -- pass `percent={finish.percent}`. `components/SequenceList.tsx:160` -- pass `percent={book.percent}`.
- `components/typesetCover.module.css` -- `.read` (an exact fill) loses its last user, `CoverThumb`: delete it, and reword the header and the `.read, .readFaded` comment.

E2E:
- Un-skip the 8 leaves in `frontend/e2e/finished-thumbnails.spec.ts`, seeing each one red first. A leaf detail may be corrected once the stamp lands (the checklist's "Can they go green?": the ±0.5px paper, the 40-pixel navy count, the 2px re-ink tolerance, the 92% column). Never weaken a criterion, and record each correction.
- Gate edits (`epic-20-test-leaves-2026-12-21.md` → Story 20.3):
  - `stats-finished.spec.ts:155-174`: Dune's thumbnail `background` becomes `await fadedFill(page, DUNE_SPINE, 'light')`, the comment loses "in its exact spine color", and Piranesi's becomes `fadedFill(page, PIRANESI_SPINE, 'light')`. Add a mini-stamp check (`expectMiniStamped(row, await thumbRect(row), …)` from `finished-thumbnails.ts`). DDIA's `[44, 64, true]` stays.
  - `sequences-follow-ups.spec.ts:567-574`: GROUND's thumbnail becomes `fadedFill(page, '#749076', 'light')`, its plate is unchanged, and it gets a mini-stamp check. OWNERSHIP and HOOD are unchanged.
  - The AC-8 leaf (`finished-thumbnails.spec.ts:552`) pins the removed strings.
- The forced exceptions: `finished-covers.spec.ts:640`, and `e2e/stats.ts` `statsAxeViolations` (the stamp word set aside for the name rule; Always list). Its callers `stats.spec.ts:366`, `stats-bars-select.spec.ts:841`, `stats-finished.spec.ts:534` and `finished-thumbnails.spec.ts:521` must all pass, unchanged.
- Watch:
  - `stats-finished.spec.ts:73` (DDIA's `img[alt=""]` count of 1), `:512` (axe on stamped rows);
  - `stats-finished-automate.spec.ts:115` (the forced `{Canvas, CanvasText, Canvas}`: the plate first child);
  - `up-next.spec.ts:130,183,441`, `catalog-typeset-covers.spec.ts:270`, `finished-covers.spec.ts:532`, `finished-covers-automate.spec.ts:311` (unfinished thumbs);
  - `app-shell.spec.ts:242`;
  - `finished-spines.spec.ts:175` (the source grep);
  - every `finished-covers*` leaf that compares the full stamp's markup.

Deferred-work intake:
- `deferred-work.md:2420-2422` (Spine drift, AD-24: a typeset host draws its own fade and re-ink, and the layer adds the stamp). Not in this story: it is spine drift, reconciled before the next epic. 20.3's `CoverThumb` follows the same split, which the entry already says.
- No other open entry names story 20.3.

## Tasks & Acceptance

**Execution:**
- `FinishedStamp.tsx/.module.css`, `FinishedCover.tsx` -- the mini stamp and the `stamp` prop; the tiles pass `stamp="full"` -- AC-4, AC-6.
- `Cover.tsx`, `UpNextPane.tsx`, `MainBookCard.tsx` -- the `thumb` finished look -- AC-1.
- `CoverThumb.tsx/.module.css`, `StatsFinishedList.tsx`, `SequenceList.tsx`, `typesetCover.module.css` -- the thumbnail look, the typeset fade and re-ink, the visible-picture frame -- AC-2, AC-3, AC-5, AC-6.
- E2E: un-skip the leaves, make the gate edits and the AC-8 import-list exception, then run the full check -- AC-7, AC-8.
- `frontend/e2e/finished-thumbnails.spec.ts` -- one more leaf, outside the 8 AC leaves (title without an `AC-n` id, e.g. `[P1] a re-read typeset thumbnail …`): a coverless Book finished and re-read (paused) at about 30%, seeded in the leaf itself, on the Stats list at All time; its typeset box is faded above, the full `spineColor` below the level (±2px) under the `spine-edge` line, the plate first child in `spine-label-strip`, and one mini stamp -- the matrix's "Re-read typeset" row, which no ATDD leaf covers.

**Acceptance Criteria:**
- Given the changes, when `npm run check` runs, then it passes with the 8 ATDD leaves un-skipped and passing, and only the gate-named tests plus `finished-covers.spec.ts:640` changed.
- Given a finished `CoverThumb` with a re-read typeset cover, when it renders, then the full `spineColor` fills from the bottom to the level under the line, the fill above is faded, and the plate is the box's first child, drawn on top.
- Given `frontend/src`, when grepped, then only `finished.module.css` and `tokens.css` contain `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D`, and `CoverThumb.tsx` imports `FinishedCover` but not `FinishedStamp`.

### Review Findings

Code review of 2026-12-22, in a new session, on `5639052..991f857`, with `_bmad-output/` left out of the diff. Five layers ran and none failed: Blind Hunter (B1 to B10), Edge Case Hunter (E1 to E3), Verification Gap (V1, V2), Acceptance Auditor (A1 to A3) and Spine Check (S1 to S3). That makes 21 findings: 0 decisions, 3 to patch, 6 deferred (4 of them already in `deferred-work.md`) and 10 rejected entries. The full check added one more deferred item, an unrelated flaky test.

The product code meets AC-1 to AC-8 and the Always and Never lists. The patches are test-side: a re-ink check on the empty card's suggestion, the gate's mini stamp on Piranesi, and the navy floor's doc wording. A re-run of `finished-thumbnails.spec.ts` in this session gave 10 of 10 passing. The Acceptance Auditor's interpretation note (a re-read row's second `img` is the `alt=""` re-ink copy inside the hidden layer) matches the epic context and AR110, so it is not a finding.

Follow-up risk: `CoverThumb`'s visible-picture frame, the plate's paint order over the typeset re-ink, and no gray on a never-finished picture. It is covered by `frontend/e2e/finished-thumbnails.spec.ts:635` (frame, gray) and `:570` (plate). These are existing leaves, and each failed with its guard removed, re-run in this session and reverted by hand each time:
- with the frame placed over the whole 42×62 content box instead of `load.picture`, `:635` failed at "Bleak House: centered";
- with `z-index: 1` removed from `.plate`, `:570` failed at "on the plate: 107,142,35";
- with `GRAYED_PICTURE` put on every loaded thumbnail, `:635` failed at "Kindred" (`toHaveCSS`).

- [x] [Review][Patch] The empty Main book card's suggestion never checks a re-ink, so dropping `percent={upNext.percent}` there would pass (V1, medium) [frontend/e2e/finished-thumbnails.spec.ts:194] — `MainBookCard.tsx:120` passes `percent` to `Cover size="thumb"`, where `percent` is optional (`Cover.tsx:20`). AC-1's suggestion block checks only not-started Dune (fill 0) and Middlemarch's placeholder. The 40% re-ink check runs only through `UpNextPane`. Without the prop it still compiles, and a re-read suggestion would show no re-ink with the suite green. In AC-1's `noMain` block, make Bleak House (in `NO_MAIN_SHELF`, paused at 40%) Up next and reuse the pane's 40% fill, line and gray-above checks on the card's image. Applied: AC-1's `noMain` block now makes Bleak House Up next and checks its suggestion thumbnail: the 40% fill at 92% across within 2px, a 1.5–3px line, the washed gray above, and one mini stamp. Mutation: with `percent={upNext.percent}` removed from `MainBookCard.tsx`, AC-1 failed at "suggestion fill 0". The line was put back by hand, and `MainBookCard.tsx` has no diff.
- [x] [Review][Patch] Piranesi's gate edit has no mini-stamp check (A2, low) [frontend/e2e/stats-finished.spec.ts:170] — the gate row for `stats-finished.spec.ts:136` (`epic-20-test-leaves-2026-12-21.md:228`) covers Dune and Piranesi: "Faded toward the wall, plate full, mini stamp." Only Dune got `expectMiniStamped`. Add the same call for Piranesi's row (the broken-file typeset path), with `MINI_NAVY_AT_SCALE_1`. Applied: Piranesi's row now gets `expectMiniStamped(piranesiRow, await thumbRect(piranesiRow), 'Piranesi', MINI_NAVY_AT_SCALE_1)`, and the leaf passes.
- [x] [Review][Patch] The navy floors' docs say "the fewest navy pixels", but the check is `toBeGreaterThan(navy)` (B9, low) [frontend/e2e/finished-thumbnails.ts:181] — each value is an exclusive bound, so a stamp showing exactly 12 at scale 1 fails. Reword the three doc comments (`navy`, `MINI_NAVY`, `MINI_NAVY_AT_SCALE_1`) to "more than N", with no change to the assertion. Applied: all three comments now say "more than".
- [x] [Review][Defer] Spine drift (AD-24): `CoverThumb`'s typeset cover draws its own fade and re-ink, and the layer only the stamp (S1, low) [frontend/src/components/CoverThumb.tsx] — deferred: already in `deferred-work.md` from the build's review (spec-20-3, AD-24), next to 20.2's entry for the tiles. Reconciled before the next epic.
- [x] [Review][Defer] Spine drift (AD-24, AD-6): the Capability → Architecture Map still calls FR-33 planned, though 20.3 draws its last surface (S2, low) [ARCHITECTURE-SPINE.md:668] — deferred: already in `deferred-work.md` from 20.2's build review. Reconciled before the next epic.
- [x] [Review][Defer] Spine drift (AD-6): the typeset-cover sentence gives every read typeset cover "a plate at full strength holding the title and first author", but the thumbnail's plate has no text (S3, low) [ARCHITECTURE-SPINE.md:125] — deferred: AD-6's Stats bullet (line 136) already says "a plate with no text", and so does the code (`CoverThumb.tsx`, `sequences-follow-ups.spec.ts` GROUND `text: ''`). The code is right; the line-125 sentence should limit the plate text to Tiles. Reconciled before the next epic.
- [x] [Review][Defer] No leaf pins `CoverThumb`'s typeset re-ink clamp at 100% (V2, low) [frontend/src/components/CoverThumb.module.css:86] — deferred: already in `deferred-work.md` from the build's review, for `bmad-testarch-automate`.
- [x] [Review][Defer] `statsAxeViolations` blanks a snapshot of the stamp words, so a stamp mounted after it would keep its word (B3, maybe-false, medium if true) [frontend/e2e/stats.ts:33] — deferred: already in `deferred-work.md` from the build's review, with what would settle it. B3 suggests the fix: wait inside the same `evaluateHandle` until every list `img` is complete, then collect the text nodes.
- [x] [Review][Defer] `restore-automate.spec.ts:133` (BKP-E2E-001) is flaky: its `mainText` reads Book detail before the "Replaces the current Up next." hint has settled (full check, low) [frontend/e2e/restore-automate.spec.ts:118] — deferred: this wasn't a reviewer finding but the first full check's one failure, and neither this story nor the review touched that test or the hint's code (`useDetailSetUpNext.ts`). Run alone, it failed 1 of 5 (`--repeat-each=5`). Recorded in `deferred-work.md` with a fix.
- [x] [Review][Defer] EXPERIENCE.md's Names paragraph says "The only other control that skips the rule is a Catalog tile link" and doesn't mention the stamp word set aside on Stats rows (B7, low) [_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md:703] — deferred: the same documentation gap as the DESIGN.md entry from the build's review; the retro should fix both documents together.

Follow-up risk: `CoverThumb`'s visible-picture frame, the plate's paint order over the typeset re-ink, and no gray on a never-finished picture; covered by `frontend/e2e/finished-thumbnails.spec.ts:635` and `:570`; existing, failed with the frame on the whole content box, with `.plate`'s `z-index` removed, and with `GRAYED_PICTURE` on every loaded thumbnail, each removed and reverted by hand in this session.

Full check after the patches, 2026-12-22, `caffeinate -i npm run check`:
- run 1: exit 1. 3,130 pytest and 545 unit passed; e2e 1,290 passed and 1 failed (`restore-automate.spec.ts:133`, the flake deferred above, unrelated to the story); no sleep in `pmset -g log`.
- run 2: exit 0. 3,130 pytest, 545 unit with 0 skipped, 1,291 e2e and the smoke test passed.

Rejected:
- E1 `false` `visiblePicture` freezes a 0×0 frame when the `img` has no layout. No host renders `CoverThumb` under `display: none` (`SequenceList`, `StatsFinishedList`, `StatsPage` have no hidden container), and the `img` is a fixed 44×64 box with a 1px border, laid out while `visibility: hidden`.
- E2 `false` On a very short, wide picture the centered mini stamp overhangs the 44×64 box. This is by design: DESIGN.md and the epic context let the stamp overhang a short, wide cover, and `FinishedStamp.tsx`'s doc says so.
- E3+B1 `low` The frame's corners: the layer and wash use `--radius-cover` (4px), and the re-ink copy rounds all four corners at 3px, while a contained picture's top (or side) corners are square. The slivers are a few px² on a 44×64 thumbnail, and the fix needs per-corner logic, not a direct correction.
- A1 `false` The mini word's baseline `y: 8` sits about 0.7px high. Probed in this session in the test Chromium at device scale 1 and 2: a line-height-1 box with the stamp's font puts the baseline 12px down at 14px (the full stamp's `y` 21 = 9 + 12) and 4px down at 5.5px (so 4 + 4 = 8, as shipped). Chromium rounds the font metrics, so the auditor's linear 0.857em extrapolation doesn't hold.
- A3+B10 `low` `MINI_NAVY_AT_SCALE_1 = 12` rests on one reading (21), and at scale 1 the count can't separate the rules from the word. The word's presence is pinned by `stampsOver`'s text match, and its painting by AC-4 at scale 2. A word-box ink measurement is new geometry, not a direct correction.
- B2 `false` The axe exception blanks any `FINISHED` svg in the list, with no `aria-hidden` filter. Every `CoverThumb` is inside an `aria-hidden` span, and `expectMiniStamped` asserts `stamp.hidden` (`finished-thumbnails.ts:190`), so a stamp that lost `aria-hidden` fails those leaves first.
- B4 `low` The `finally` restore can mask the first error if the page is gone. That only happens on a test that has already failed, and the fix adds nested try blocks.
- B5 `low` The `--reink-level` style builder appears in `CoverThumb.tsx`, `CatalogTiles.tsx` and `FinishedCover.tsx`. The spec named `CatalogTiles.tsx:32` as the pattern, and the property's name also lives in three CSS files, so one TS export wouldn't make it a single source. It adds a shared export.
- B6 `false` `visiblePicture` forces a layout per load. It reads four client metrics in a `load` event, after layout, on a fixed box. That is no measurable cost, and the frozen-frame half is E1.
- B8 `false` The wide-picture leaf computes the frame with the code's own formula. Its pixel checks anchor the rectangle independently: the gray read 2px under the computed top, and the row background across the box above it. A rectangle placed wrongly by both would sample picture pixels as empty, or the background as gray, and fail.

## Spec Change Log

- **2026-12-22, blocked run resolved by Oleg.** The first build run halted `blocked` (intent gap): the mini stamp inside a Stats row link failed axe's `label-content-name-mismatch` in `finished-thumbnails.spec.ts:505` (AC-7, 5 nodes) and `stats-finished.spec.ts:520` (17.1 AC-16, 9 nodes), because axe counts the `aria-hidden` stamp word as the link's visible text. Oleg answered "keep it in": the stamp stays inside the link, and the name rule sets aside the stamp's word. Changed: the Always list (AR110 line and the existing-tests line) and the Code Map's forced exceptions. Avoids: moving the stamp out of the `<a>` (against AD-24's one layer) and dropping the name rule for whole rows (it would stop checking that a row's name holds its title, author and date). KEEP: the stamp drawn by `CoverThumb` inside the link; every other axe rule and name check unchanged. The blocked run's report, kept for the review:

  > Status: blocked
  > Blocking condition: intent gap. The mini stamp inside a Stats row link fails axe's `label-content-name-mismatch`, so "names don't change, axe finds nothing new" (AR110, AC-7) and "the existing tests change only as the gate says, and no others" (AC-8) can't both hold with the stamp drawn by `CoverThumb` inside the link.
  >
  > **Evidence (re-run by the orchestrator, 2026-12-22).** `TZ=Europe/Madrid npx playwright test e2e/stats-finished.spec.ts e2e/finished-thumbnails.spec.ts -g "AC-16|AC-7 with stamped"` gives 2 failed:
  > - `finished-thumbnails.spec.ts:505` (AC-7): `stats light: label-content-name-mismatch (5)`;
  > - `stats-finished.spec.ts:520` (Story 17.1 AC-16): `list light: label-content-name-mismatch (9)`.
  >
  > A Stats row is one `<a aria-label="Dune, Frank Herbert, finished 20 Mar 2026, 330 pages">`. axe builds the link's visible text from every text node on screen, `aria-hidden` ones included, so the stamp's `<text>FINISHED</text>` comes first. "FINISHED Dune Frank Herbert …" is not a run of words in the name. The test-leaves doc's watch list assumed `aria-hidden` would exclude it. Sequence rows and Home's Up next have no named link around the cover, and axe passes on them.
  >
  > **Questions for Oleg** (each gives an observably different result):
  > 1. Set the rule aside for the Stats row links, as the Tiles leaves do for tile links since Story 8.1? Either drop it for the rows in `e2e/stats.ts` `statsAxeViolations`, or strip the stamp's word before the name check. Both change a test the gate doesn't name, and the first also drops the check that a row's name holds its visible title, author and date.
  > 2. Or restructure `StatsFinishedList` so the stamp is drawn outside the `<a>` (in the `li`, over the thumbnail)? That keeps every test as it is but splits the stamp from `CoverThumb` on Stats only, against AD-24's one layer and the spec's Always list.
  > 3. Something else? Drawing the word as outlines breaks AR105 (`textLength`) and the AC-4 leaf, so the build ruled it out. Hiding the text from axe with `<use>` or `clip-path` tricks would only evade the check.
  >
  > **State of the tree (uncommitted, left as is).** The build is otherwise complete, and its implementation subagent reports:
  > - the mini stamp: measured `textLength` 31.5, so 39.5×12.5. The spec estimated ~29.3; the same probe reproduces the full stamp's 88 and y 21.
  > - `FinishedCover`'s `stamp` prop;
  > - `Cover` at `thumb`;
  > - `CoverThumb`'s picture frame over the visible picture, and the faded typeset with its re-ink. `.typesetRead { isolation: isolate }` is added so the plate's `z-index` doesn't paint over the stamp.
  > - `.read` removed from `typesetCover.module.css`;
  > - the 8 ATDD leaves un-skipped, and a new re-read typeset leaf;
  > - the gate edits in `stats-finished.spec.ts` and `sequences-follow-ups.spec.ts`;
  > - the forced exception at `finished-covers.spec.ts:640`, which now lists `components/CoverThumb.tsx`;
  > - `expectMiniStamped` gaining an optional `navy` parameter, plus `MINI_NAVY_AT_SCALE_1 = 12`, because the gate-edited leaves run at device scale 1 (21 navy pixels there against 133 at scale 2).
  >
  > Its narrow runs: 49 passed and 2 failed (the two axe leaves above) across `finished-thumbnails`, `stats-finished` and `sequences-follow-ups`; the watch-list suites passed; `tsc -b` and Prettier are clean. The orchestrator hasn't yet read the full diff, run `npm run check`, run the matrix audit or the step-04 review.
  >
  > **To resume:** answer the question above, set this spec's `status` back to `in-progress`, and run `bmad-build-auto` with this spec's path.

## Review Triage Log

### 2026-12-22 — Review pass
- verdicts: 27 findings — high 0, medium 5, low 13, false 6, maybe-false 3
- findings:
  - `[low]` `[defer]` (spine-check) Spine drift (AD-24), reconciled before the next epic: CoverThumb's typeset cover draws its own fade and re-ink, the layer only the stamp — the same split deferred-work.md:2421 records for 20.2's tiles and says 20.3 follows; the code is right, the spine out of date.
  - `[medium]` `[patch]` (verification-gap) CoverThumb's visible-picture frame is tested only with 2:3 pictures, within 0.67px of the whole box — patched: new leaf "a finished re-read short, wide picture's thumbnail …" seeds WIDE_COVER (120×80) re-read at 20% in a sequence row and checks the stamp centered on the contain rectangle, the level and line from the visible picture's bottom, the gray above, and the empty part of the box unwashed and unstamped; a whole-box frame fails it ("centered", "fill 10", "empty part"). 20%, not 40%: at 40% the line lies under the stamp on a 28px-tall picture.
  - `[medium]` `[patch]` (verification-gap) No test keeps a never-finished CoverThumb picture ungrayed — patched: the same new leaf seeds never-read Kindred with a cover and checks `expectAsIs` and no stamp; graying every loaded thumbnail fails it.
  - `[low]` `[defer]` (verification-gap) CoverThumb's typeset re-ink clamp at 100% is unpinned — for automate, as 20.2 left the tiles' 100% edge; deferred.
  - `[false]` `[reject]` (verification-gap, other) `finishedList` matches every list in main, wider than the doc says — the helper blanks only svgs whose text is FINISHED, so what it blanks is exactly the stamp word, as the doc says.
  - `[low]` `[patch]` (blind) The re-ink copy in CoverThumb's frame has square corners on a rounded img — patched: `.reinkPicture` gets `border-radius: calc(var(--radius-cover) - 1px)`, the img's content-box radius.
  - `[false]` `[reject]` (blind) `visiblePicture` has no guard for a zero natural or client size and never re-measures — covers are re-encoded as JPEG or PNG (backend/bookvie/intents/cover.py), so a loaded cover has a natural size; the img is laid out at a fixed 44×64 while `visibility: hidden`, so its client size is never 0 and never changes.
  - `[medium]` `[patch]` (blind) No leaf seeds the short, wide cover the frame exists for — same root cause and patch as the verification-gap row above.
  - `[low]` `[reject]` (blind) The re-read typeset leaf checks only light, and not the stamp over the plate — the faded fill in both themes and under forced colors is pinned by AC-2 and AC-6; a plate painted over the stamp would cut its navy count under `expectMiniStamped`'s floor; more themes on this leaf add checks, not behavior.
  - `[false]` `[reject]` (blind) The spec's Auto Run Result is empty — Finalize writes it, after triage.
  - `[low]` `[reject]` (blind) Tasks & Acceptance still lists only the gate tests plus finished-covers.spec.ts:640 — its fix edits this build's spec; Auto Run Result lists every changed test and helper.
  - `[low]` `[reject]` (blind) Verification's "8 pass" is stale (now 9 AC-and-extra leaves, then 10) — its fix edits this build's spec; Auto Run Result gives the real counts.
  - `[low]` `[reject]` (blind) The Always list keeps the 29.3 estimate — its fix edits this build's spec; the measured 31.5 (39.5×12.5) is in Auto Run Result.
  - `[low]` `[patch]` (blind) `MINI_NAVY_AT_SCALE_1`'s doc sentence doesn't parse, and the floor rests on one reading — patched: the comment now says the gate-edited 17.1 and 19.1 leaves run at device scale 1, so they check against this floor; the word itself is pinned by `stampsOver`'s text match and AC-4 at scale 2.
  - `[low]` `[reject]` (blind) `statsAxeViolations` copies `stampsOver`'s word match and could leak handles — the predicate runs in the page and can't be imported into `evaluateHandle` without a new helper; a leak needs `evaluateHandle` to throw, which fails the test anyway.
  - `[low]` `[defer]` (blind) DESIGN.md doesn't record the stamp-word exception next to UX-DR109's bar buttons — a planning-document decision for the retro; deferred.
  - `[low]` `[patch]` (blind) The halo is set on `.full, .mini` and undone by `.mini { box-shadow: none }` — patched: the halo is a `.full`-only rule, the override and the forced-colors `.mini` are gone; no visible change.
  - `[false]` `[reject]` (intent-alignment A) `textLength` 31.5 may be a 6px (minimum font size) measurement, the real 5.5px advance being 29.3 — probed in Chrome 159: an SVG `<text>` at 5.5px, weight 800, 0.33px spacing has `getComputedTextLength()` 31.48 (87.88 at 14px; 34.10 at 6px), the same as HTML.
  - `[medium]` `[patch]` (intent-alignment B) The frame's short, wide case is not seeded at any CoverThumb host — same root cause and patch as the verification-gap frame row.
  - `[medium]` `[patch]` (intent-alignment C) The plate drawn over the typeset re-ink is never exercised (30% stays below the plate) — patched: the re-read typeset leaf adds Ownership by Example re-read at 70%: full olive beside the plate, `SPINE_LABEL_STRIP` on it; removing `.plate`'s `z-index` fails it ("on the plate: 107,142,35").
  - `[false]` `[reject]` (intent-alignment D) The gate-edited leaves loosen `expectMiniStamped`'s navy floor to 12 — the gate names the call with open arguments (`expectMiniStamped(row, await thumbRect(row), …)`); those leaves run at device scale 1, where a drawn mini stamp shows 21 navy pixels and 40 is unreachable; the ATDD leaves keep 40 at scale 2.
  - `[false]` `[reject]` (edge-case) `onLoad` doesn't guard `naturalWidth`/`naturalHeight` 0 — covers are stored only as JPEG or PNG (cover.py re-encodes), which always have a natural size once loaded.
  - `[maybe-false]` `[defer]` (edge-case) A picture whose stamp mounts after `statsAxeViolations` blanks the words would fail the name rule — medium if true; would be settled by a caller with an unloaded list picture at call time, or by blanking only after every list img is complete; every caller waits for its covers and two full checks passed.
  - `[maybe-false]` `[defer]` (edge-case) A React remount during the name run leaves an unblanked stamp — same root cause as the row above (blanking a snapshot of nodes); the Stats page is settled when callers call it; deferred with it.
  - `[low]` `[patch]` (edge-case) A fractional device pixel ratio makes `4 * ratio` a fractional index — patched: `Math.round(4 * ratio)`.
  - `[low]` `[reject]` (edge-case) The spec's acceptance criterion names only the gate tests plus :640 — same as the Tasks & Acceptance row: its fix edits this build's spec.
  - `[maybe-false]` `[reject]` (edge-case) The mini word's baseline `y: 8` sits about 0.7–1px high — two Chromium probes disagree: Chrome 159 on a blank page puts a line-height-1 5.5px baseline 5px under the box top (so 9), the test Chromium on the Stats page 4px (so 8, as shipped); settling it needs the same probe in Oleg's Chrome on the app; if true it is a 1px shift of a 5.5px word, low, so rejected with this note.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").

The visible picture in `CoverThumb`: for a 120×180 seed inside the 42×62 content box, contain gives 41.33×62 at x 1.33, y 1. Its center is the box's, and its 12% level is 0.8px off the box's. The leaves' 1.5px and 2px tolerances allow this, and a wide real cover gets the right level. A sketch:

```ts
const s = Math.min(img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight)
const width = img.naturalWidth * s, height = img.naturalHeight * s
const frame = { left: img.clientLeft + (img.clientWidth - width) / 2, top: img.clientTop + img.clientHeight - height, width, height }
```

## Verification

**Commands:**
- `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished-thumbnails.spec.ts` -- expected: 8 pass.
- `cd frontend && TZ=Europe/Madrid npx playwright test e2e/stats-finished.spec.ts e2e/stats-finished-automate.spec.ts e2e/sequences-follow-ups.spec.ts e2e/finished-covers.spec.ts e2e/finished-covers-automate.spec.ts e2e/up-next.spec.ts e2e/finished-spines.spec.ts e2e/catalog-typeset-covers.spec.ts` -- expected: pass.
- `caffeinate -i npm run check > <scratchpad>/check.log 2>&1` from the repo root, with no other Playwright run going -- expected: exit 0.

## Auto Run Result

Status: in-review

**Summary.** A finished Book's 44×64 thumbnail now steps back like its big cover. `FinishedStamp` has a `mini` size (39.5×12.5, no halo, from the `mini-*` tokens), and `FinishedCover` a required `stamp` prop. `Cover` draws the finished look at `thumb` too (Up next and the empty Main book card's suggestion), with the mini stamp. `CoverThumb` (Stats finished list, sequence rows) takes `percent` and draws, from `finishedLook` only: a loaded picture grayed, with the wash, re-ink and mini stamp in a frame over the visible picture (its contain rectangle, computed on load), and a missing or failed cover as the faded typeset cover, re-inked under its full-strength plate, mini-stamped. The stamp stays inside the Stats row link (Oleg, "keep it in"); the Stats axe helper sets aside only the stamp's word for the name rule.

**Files changed:**
- `frontend/src/components/FinishedStamp.tsx` -- one geometry record per size; the full stamp's markup unchanged; mini 39.5×12.5, rules at 0.5 and 1.5, word at x 4, y 8, `textLength` 31.5.
- `frontend/src/components/FinishedStamp.module.css` -- `.mini` placement shared with `.full`, the halo on `.full` only, `.mini .word` on the `mini-*` tokens, forced colors for both.
- `frontend/src/components/FinishedCover.tsx` -- the `stamp: 'full' | 'mini'` prop; doc names its three hosts.
- `frontend/src/components/Cover.tsx` -- the finished look at both sizes, the mini stamp at `thumb`.
- `frontend/src/components/UpNextPane.tsx`, `MainBookCard.tsx` -- pass `upNext.finished` and `upNext.percent` to the thumb `Cover`.
- `frontend/src/components/CoverThumb.tsx`, `CoverThumb.module.css` -- `percent`; the visible-picture frame (`.frame`, `.reinkPicture` with the content box's radius); the faded typeset cover with `.plate` on top (`z-index`, `.typesetRead { isolation: isolate }` so the plate stays under the stamp) and a `.reink` span.
- `frontend/src/components/StatsFinishedList.tsx`, `SequenceList.tsx` -- pass `finish.percent` / `book.percent`.
- `frontend/src/components/typesetCover.module.css` -- `.read` (its last user was `CoverThumb`) deleted, comments reworded.
- `frontend/src/pages/CatalogTiles.tsx` -- passes `stamp="full"`.
- `frontend/e2e/finished-thumbnails.spec.ts` -- the 8 ATDD leaves un-skipped with their bodies unchanged (no leaf-detail corrections were needed), plus two leaves: "a re-read typeset thumbnail …" (30%, and 70% to pass under the plate) and "a finished re-read short, wide picture's thumbnail … and a never-finished picture's thumbnail is as before" (review patch).
- `frontend/e2e/finished-thumbnails.ts` -- `expectMiniStamped` gains an optional `navy` floor (default `MINI_NAVY`), and `MINI_NAVY_AT_SCALE_1 = 12`.
- `frontend/e2e/stats-finished.spec.ts`, `sequences-follow-ups.spec.ts` -- the gate edits: Dune, Piranesi and GROUND compared with `fadedFill`, plus a mini-stamp check each.
- `frontend/e2e/finished-covers.spec.ts:640` -- forced exception 1: the AC-8 import list adds `components/CoverThumb.tsx`.
- `frontend/e2e/stats.ts` `statsAxeViolations` -- forced exception 2 (Oleg, 2026-12-22): for the `label-content-name-mismatch` run only, the text of each stamp `svg` in the finished list is blanked and put back in a `finally`; callers unchanged.

**Helpers.** None added. `expectMiniStamped` was extended with an optional parameter, and `MINI_NAVY_AT_SCALE_1` added, because the two gate-edited leaves run at device scale 1, where a drawn mini stamp shows 21 navy pixels and `MINI_NAVY` (40, set for scale 2) can't be reached; no existing helper took a floor. The new leaves reuse existing helpers only; the wide leaf computes the contain rectangle and the row background inline.

**Mini stamp measurement.** `textLength` 31.5, not the spec's estimated ~29.3: Chrome's SVG advance for FINISHED at 5.5px, weight 800, 0.33px spacing is 31.48 (87.88 at 14px, matching the full stamp's 88), re-probed in review. So the paper is 39.5×12.5.

**Review findings.** 27 findings (high 0, medium 5, low 13, false 6, maybe-false 3); see the Review Triage Log.
- Patched (7 entries: 3 medium, 4 low): the wide-picture frame leaf and the never-finished picture check (medium; one leaf), the plate-over-re-ink check at 70% (medium), the re-ink copy's corner radius, the halo moved to `.full` only, the `MINI_NAVY_AT_SCALE_1` comment, `Math.round(4 * ratio)` (low).
- Deferred (4, also in `deferred-work.md`): AD-24 spine drift (the typeset split, as for 20.2's tiles); the 100% typeset re-ink clamp in `CoverThumb` for automate; recording the stamp-word axe exception in DESIGN.md; a possible race in `statsAxeViolations`'s blanking (unverified, medium if true).
- Rejected: `finishedList`'s wider scope (blanking is limited to the stamp word); `visiblePicture` degenerate sizes and `onLoad`'s zero natural size (covers are stored only as JPEG or PNG; the img box is fixed and laid out); the light-only typeset leaf (themes pinned by AC-2 and AC-6); the empty Auto Run Result (written here); stale spec text in Tasks & Acceptance, Verification ("8 pass") and the Always list's 29.3 (fixes would edit this build's spec; the real figures are recorded here); `statsAxeViolations`'s copied predicate and handle leak (in-page code, leak only on a failing call); the `textLength` claim (measured 31.48); the navy floor of 12 in the gate leaves (the gate leaves the arguments open; 40 is unreachable at scale 1); the mini baseline `y: 8` (two Chromium probes disagree, 4 vs 5px; a 1px shift, low if true).

**Follow-up review recommended: true.** First pass with 2 medium entries patched (plus 1 more, 3 in all; 0 high). The unverified risk: the new leaves are the only evidence for `CoverThumb`'s visible-picture frame and the plate's paint order over the re-ink, and they and their mutation probes (whole-box frame, no `z-index`, gray on every thumbnail) were written and run only by this build's implementation agent; bmad-code-review should re-run those mutations.

**Verification.**
- Narrow runs after the resume: 144 passed (`finished-thumbnails`, `stats-finished`, `stats-finished-automate`, `sequences-follow-ups`, `finished-covers`, `finished-covers-automate`, `up-next`, `finished-spines`, `catalog-typeset-covers`, `stats`, `stats-bars-select`), covering all four `statsAxeViolations` callers.
- `caffeinate -i npm run check` before review: exit 0 (check:api, check:py 3,130 passed, check:e2e 1,290 passed, check:smoke).
- After the review patches: the implementation agent's covering suites, 49 passed; then `caffeinate -i npm run check` again: exit 0 (check:py 3,130 passed, check:e2e 1,291 passed, check:smoke).
- Matrix audit: every I/O row has a passing leaf (never finished: AC-1, AC-3, the wide leaf's Kindred; finished picture: AC-1 to AC-3; re-read picture: AC-1, AC-2, AC-3, the wide leaf; finished no cover: AC-1, AC-2; re-read typeset: the re-read typeset leaf; loading: AC-5; fails: AC-1, AC-2).
- Grep: only `finished.module.css` and `tokens.css` under `frontend/src` contain `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D`; `CoverThumb.tsx` imports `FinishedCover`, not `FinishedStamp`.
- The axe exception's mutation (no blanking) fails the two leaves the blocked run named; its restore probe left the list's markup byte-identical.

**Residual risks.** The mini word's baseline is 1px uncertain between Chromium builds (see the rejected row). The blanking race in `statsAxeViolations` is unverified (deferred). Epic 20 closes with this story: automate, the retrospective, the trace and gate, and the spine reconciliation come before Epic 21.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
