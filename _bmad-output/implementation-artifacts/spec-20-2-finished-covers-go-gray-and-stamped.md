---
title: 'Story 20.2: Finished covers go gray and stamped'
type: 'feature'
created: '2026-12-21'
status: 'done'
baseline_revision: '4ff5f87369cd2a96eb3f1def4326f8ec86591b85'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-20-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-20-2-finished-covers-go-gray-and-stamped.md'
  - '{project-root}/_bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-24, AD-6), reconciled before the next epic: the Capability → Architecture Map's FR-25 row still says "the ribbon until FR-33 retires it", and the line before the table still calls FR-33's row planned.
    evidence: |-
      Story 20.2 retires the ribbon from code, CSS, tokens and comments and draws the finished covers on the Tiles, Book detail and the Main book card, as AD-24's release order requires of the story that first draws the stamp. AD-6's Tiles bullet already matches. Only the map's wording is out of date. Appended to deferred-work.md.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md (Capability → Architecture Map, FR-25 and FR-33 rows)
    severity: low
---

<intent-contract>

## Intent

**Problem:** A finished Book's big cover (Catalog tiles, Book detail, the Main book card) is drawn in full color, and the tiles mark it with a ribbon. Oleg wants finished covers to step back: gray under a light wall wash, with one navy FINISHED stamp, re-inked while he re-reads (epics.md → Epic 20, Story 20.2).

**Approach:** Two new components, `components/FinishedCover` (one layer per kind: picture, typeset, placeholder) and `components/FinishedStamp` (an inline SVG, `full` size here), drawn from `lib/finishedLook(finished, percent)` by `pages/CatalogTiles` and `components/Cover` (`main` size only), inside a frame that hugs the visible cover, once the host says the picture has loaded. `Cover` gains the load state and the placeholder fallback at both sizes. The ribbon is retired everywhere.

## Boundaries & Constraints

**Always:**
- The acceptance criteria are Story 20.2's in `_bmad-output/planning-artifacts/epics.md` (search "### Story 20.2"), AC-1 to AC-11 as numbered in the ATDD checklist's frontmatter. The 11 red leaves in `frontend/e2e/finished-covers.spec.ts` are their executable form; read each leaf before building its part.
- The look comes only from `finishedLook(book.finished, book.percent)` (AR102): tiles from the catalog view's `ShelfBook`, Book detail from the `book` view's `finished` and top-level `percent`, the Main book card from `mainBook.finished` and `mainBook.percent`. Nothing reads `role`, `currentPage`, `pagesRead` or Readings for it.
- Picture: `filter: var(--finished-cover-filter)` plus a wash of `--finished-cover-wash` of `--finished-cover-wash-color` over the visible cover; hairline kept. Re-ink: a full-color copy of the image (`alt=""`, inside the `aria-hidden` layer, opacity 1) clipped to the bottom `reink`% of the visible cover, under a `--finished-reink-line` at that level across the cover's width. No re-ink and no line when `reink` is `null`.
- Typeset (tiles only): the fill is the typeset element's own background faded by `finished.module.css` `.faded` (host sets `--spine-color`); plate, title and author at full strength and above any re-ink; plate top stays 34px. Re-ink: full `spineColor` from the bottom to `reink`%, ending in the line. Mind CSS Module order: `typesetCover.module.css` `.read { background }` must not beat the fade.
- Placeholder (`Cover`): unchanged (dashed outline, `surface-inset`, title bars, `role="img"` "No cover"), plus the stamp.
- Stamp (AR105, DESIGN.md → Finished covers and the stamp): `FinishedStamp` is an inline `<svg aria-hidden="true" focusable="false">` with a fixed numeric `viewBox` (`0 0 W H`), its rules and the word FINISHED in a `<text>` with a `textLength`, all geometry fixed in the component; colors and font from `--finished-stamp-*` (paper, ink, halo, font-family, font-weight, font-size, letter-spacing); turned by `var(--finished-stamp-rotate)`; centered on the visible cover (±1.5px); above the wash and the re-ink; `forced-color-adjust: none` on the `svg`. Its markup is identical in every host (no ids, no per-host attributes on the `svg`). It never grows or shrinks with the cover and may overhang a short, wide cover.
- Load state: the host owns it and passes it in. Nothing (stamp, wash, gray, re-ink) is drawn over a picture until it has loaded; then all of it appears in the same frame, with no transition or animation, and never moves. A picture that fails to load becomes the host's no-image cover (tiles: the typeset cover; `Cover`: the placeholder) and gets that kind's treatment, with no `img` left.
- `Cover` at both sizes: the `img` stays in the tree with its name ("Cover of *Title*") and its 200×300 or 44×64 size while loading (no placeholder swapped in while loading); `onError` → placeholder. It always wraps the picture in its frame (finished or not), so the `img`'s parent is a frame exactly the cover's rectangle with no transitions, and a finish never remounts the `img`. The finished look is drawn at `main` only.
- Forced colors (UX-DR164): the stamp keeps `Canvas` paper and `CanvasText` rules and word (it must never vanish); a picture's gray and wash stay as drawn (the wash layer needs `forced-color-adjust: none`) and its re-ink line is `CanvasText`; a typeset cover, re-ink included, is `Canvas` with a `CanvasText` border (careful: `.reinkUp` has `forced-color-adjust: none`); the reading bar and hairline as before.
- Accessibility (AR110): names don't change; the stamp, the wash and the re-ink copy add no name or role; each cover keeps exactly one named image; axe finds nothing new.
- The ribbon is gone: `Ribbon` and `RIBBON_SIDES` in `CatalogTiles.tsx`, `.ribbon*` rules, `--catalog-tile-ribbon-*` in `tokens.css` (lines 187–192), and every comment that names it (`tokens.css:223`, `FavouriteStar.module.css:5`, `CatalogTiles` comments). No file under `frontend/src` contains "ribbon" in any case. The favourite star stays at the box's top left, above the stamp and wash; Tab is link, then star.
- Only `components/finished.module.css` and `tokens.css` contain `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D` under `frontend/src` (20.1's AC-5 leaf). Edit `tokens.css` by hand, never format it.
- Existing tests change only as the Epic 20 gate's Story 20.2 lines say (Code Map); no others. Reuse an e2e helper before writing one (`_bmad/custom/bmad-testarch-atdd.toml`, "Reuse an e2e helper before writing a new one"); `e2e/finished.ts` already has `stampsOver`, `washedGrayRgb`, `stampInk`, `pixelsIn`, `coverColumn`.
- Git: never run `git stash`, `git checkout`, `git restore` (except `--staged`), `git reset`, `git clean` or `git switch`. One Playwright run at a time in `frontend/`.

**Never:** a backend, view, stored-data or `schema.d.ts` change; any change to `CoverThumb` or the 44×64 finished look (Story 20.3: thumbnails stay as drawn, and `CoverThumb` doesn't import `FinishedCover` yet); the mini stamp; a stamp on spines, segments or Card notes; a second finished mark; motion on the stamp or the gray; `opacity` or a `filter` on a typeset fill; a literal fade, wash, turn or navy in a component; `data-testid`; README or architecture-spine edits; workarounds for Safari/Firefox-only behavior.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Never finished | `finishedLook` → `null` | cover as is: no filter, opacity 1, no wash, no stamp | — |
| Finished picture | `(true, null)` / `(true, 0)` | gray + wash + stamp, no re-ink, no line | — |
| Re-read picture | `(true, 12)` | full picture below 12% of the visible cover, line, gray above, stamp | — |
| Finished, no cover | tile / `Cover` | faded typeset + stamp / placeholder + stamp | — |
| Picture still loading | any finished Book | `img` named and sized, nothing over it | stamp and gray arrive with the load, same frame |
| Picture fails | finished Book | tile: faded typeset, stamped; `Cover`: placeholder, stamped | no `img` left |
| Finish on Book detail | Mark finished → Done | cover gray and stamped at once, no transition | — |

</intent-contract>

## Code Map

New:
- `frontend/src/components/FinishedStamp.tsx` (+ `.module.css`) -- the full stamp (`size` prop with `full`; `mini` is 20.3's). Geometry from DESIGN.md (outside in: 1.5px paper halo, paper with 3px padding, 2px outer ink rule inside the paper's edge, 1px inner rule around the word, word padding 5px 11px 4px, word 14px weight 800, letter spacing 0.18em). Measure the word's width in Chromium once and fix it as `textLength`. Mock: `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/mockups/finished-books-fade.html` `.stamp`.
- `frontend/src/components/FinishedCover.tsx` (+ `.module.css`, or classes in `finished.module.css`; the wash's `color-mix` may only live in `finished.module.css`) -- the layer: props for kind, the look, the load state, the picture's `src` (for the re-ink copy); draws wash, re-ink, line and stamp inside the host's frame. Imported by `Cover.tsx` and `CatalogTiles.tsx` only (AC-8 pins the import list); it alone imports `FinishedStamp`.

Changed:
- `frontend/src/pages/CatalogTiles.tsx:28-47,101-134` -- drop `Ribbon`; `TileCover` draws `FinishedCover` in `.frame` once loaded, and on the typeset branch; `TypesetCover` faded via `.faded`/`--spine-color` when finished, plus its re-ink. Doc comments at `:91-99`, `:149-161` lose the ribbon. `.frame` (`CatalogTiles.module.css:80`) already hugs the loaded `img`.
- `frontend/src/pages/CatalogTiles.module.css:120-151,153-158,270-284` -- remove ribbon rules and mentions; keep `.star` `z-index: 1` above the layer.
- `frontend/src/components/Cover.tsx` / `Cover.module.css` -- load state (`CoverThumb.tsx:22-50` is the pattern: `useState`, `imageRef` for cached images, `onLoad`, `onError`), the frame, the fallback, new optional `finished`/`percent` (or a look) props; placeholder gets `position: relative` for the stamp.
- `frontend/src/pages/BookDetailPage.tsx:211` -- pass `book.finished`, `book.percent`. `frontend/src/components/MainBookCard.tsx:151` -- pass `book.finished`, `book.percent` (the `:115` and `UpNextPane.tsx:46` thumbs pass nothing).
- `frontend/src/components/finished.module.css` -- add the cover classes it must hold (wash, picture re-ink line), with forced-color rules.
- `frontend/src/styles/tokens.css:187-192,223` and `frontend/src/components/FavouriteStar.module.css:5` -- the ribbon tokens and comments.

E2E (the gate's Story 20.2 lines in epics.md and `epic-20-test-leaves-2026-12-21.md` → "Story 20.2", detailed in the ATDD checklist's "Existing tests this story changes"):
- Helpers: `e2e/tile-marks.ts` (`RIBBON`, `TileLook`'s ribbon fields, `lookOf`'s ribbon sampling, `marksOf` → `{ stamp, bar }`; `stampsOver` can be the stamp check) and `e2e/typeset-covers.ts` (`belowRibbon`, the exact `sideFill` → callers pass the faded color, `boxFacts.texts` now holding `FINISHED`, plate detection that can lock onto the stamp's paper, the `:61` comment).
- Leaves: `catalog-tile-marks.spec.ts:141,240,260,295,354,382,492,527,585,613`; `catalog-tile-marks-automate.spec.ts:133,188,253,305,321,343,385`; `catalog-typeset-covers.spec.ts:81,184,223,270,314,351`; `catalog-typeset-covers-automate.spec.ts:107,149,192,217,249,279,322` (at `:249` replace `:268`'s `near(sideFill, OLIVE.rgb)` false with a comparison against faded OLIVE; probe: pass `'#6B8E23'` instead of `book.spineColor` at `CatalogTiles.tsx` and see the leaf fail, then revert the edit by hand); `favourite-star.spec.ts:232` (was `:239`).
- Watch: `catalog-tile-marks.spec.ts:179` (stamp before the caption in DOM order), `cover.spec.ts`, `home.spec.ts:163`, `up-next.spec.ts:440`, `catalog-tiles.spec.ts:235`, `book-detail.spec.ts:535`, `catalog-pace-calculator.spec.ts:265`, `app-shell.spec.ts:242`, and `tiles.ts` `coversShown` (a re-ink copy `img` must be complete at opacity 1).
- Red leaves to un-skip (11): `frontend/e2e/finished-covers.spec.ts`. A leaf detail may be corrected when the stamp lands (checklist "Can they go green?"); never weaken its criterion, and record each correction under Auto Run Result.

Deferred-work intake: none name story 20.2.

## Tasks & Acceptance

**Execution:**
- `components/FinishedStamp.tsx`, `FinishedCover.tsx`, styles, `finished.module.css` -- the layer and the stamp -- AC-1, AC-2, AC-8, AC-9.
- `pages/CatalogTiles.tsx/.module.css` -- tiles, typeset fade and re-ink, ribbon removed -- AC-1 to AC-4, AC-7.
- `tokens.css`, `FavouriteStar.module.css` -- ribbon tokens and comments -- AC-4.
- `components/Cover.tsx/.module.css`, `BookDetailPage.tsx`, `MainBookCard.tsx` -- load state, fallback, finished look at `main` -- AC-5, AC-6, AC-7, AC-10.
- E2E helpers and gate-named leaves; un-skip the 11 leaves, seeing each red first -- AC-11 and the gate.

**Acceptance Criteria:**
- Given the changes, when `npm run check` runs, then it passes with the 11 ATDD leaves un-skipped and passing, and only the gate-named existing tests changed.
- Given `frontend/src`, when grepped, then no file contains "ribbon" (any case), and only `finished.module.css` and `tokens.css` contain `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D`.

### Review Findings

Code review of 2026-12-22, in a new session, on `4ff5f87..2683d59`. Five layers ran and none failed: Blind Hunter (B1 to B14), Edge Case Hunter (E1 to E4), Verification Gap (V1, V2), Acceptance Auditor (A1 to A5) and Spine Check (S1, S2). 27 findings: 0 decisions, 3 to patch, 3 deferred, 16 rejected. The product code meets AC-1 to AC-11. The patches are a test that pins an earlier review fix, a token comment, and e2e helper reuse. The spec's `followup_review_recommended` is `false`, so the review carried no follow-up risk.

- [x] [Review][Patch] The `key={coverFile}` fix (build review B1) has no test (V1+B2, low) [frontend/e2e/finished-covers.spec.ts:376] — the AC-5 step that the Review Triage Log cites for B1 replaces Middlemarch's *broken* file. `Cover` is on its placeholder branch there, so a new `img` mounts with or without the key. With the key removed from `Cover.tsx:58`, React reuses a loaded `img` and only changes its `src`. The state falls back to `loading`, so the gray class comes off and `FinishedCover` draws nothing. Chromium keeps painting the old picture until the new one loads, so it shows in full color with no stamp, and every leaf still passes. Add a step that replaces a loaded, finished picture (Dune on Book detail) with a differently colored file while the new file's request is held. While it is held, the old picture's full color must not show at the corners and there must be no stamp. Once the file is released, the new picture must be gray, washed and stamped once. Check that the step fails with the key removed. Applied: AC-5 now replaces Dune's loaded cover on Book detail with a green file (`KINDRED_RGB`) through Edit book while `covers/<Dune id>-*` is held. While the file is held, the corners must not be the old `PORTRAIT_RGB` and there must be no stamp. Once it is released, they must be gray and washed with one stamp. Mutation: with `key={coverFile}` removed from `Cover.tsx`, the step failed at the held check (`200,60,40`: the old picture in full color). The key was then put back by hand, and `Cover.tsx` has no diff.
- [x] [Review][Patch] The stamp-token comment leaves out the tokens that `textLength` overrides (E4+B7, low) [frontend/src/styles/tokens.css:242] — `textLength="88" lengthAdjust="spacing"` fixes the word's width. So `--finished-stamp-letter-spacing` can't change it, and `--finished-stamp-font-size` and `--finished-stamp-font-family` only resize or reshape the glyphs inside the fixed width and rules. The comment names only the geometry tokens that "do nothing", so someone editing these three would expect a change they won't get. Extend the comment by hand (never format `tokens.css`). Applied: the comment now says that `textLength` fixes the word's width, so letter-spacing can't change it, and that font-size and font-family only reshape the glyphs inside that width and the fixed rules.
- [x] [Review][Patch] Three e2e helpers are re-implemented instead of reused (B9, low) [frontend/e2e/catalog-tile-marks.spec.ts:56] — (1) `catalog-tile-marks.spec.ts:56` adds its own `centerOf`, which `finished-covers.ts:195` already exports. (2) `expectStampedOnce` (`finished-covers.ts`) re-implements `centeredOn`'s 1.5px check. (3) `catalog-tile-marks-automate.spec.ts:234` re-implements `stampTurn()` inline. (4) `catalog-tile-marks-automate.spec.ts:364` and `catalog-tile-marks.spec.ts:255` re-implement `ratioOf(page)` inline. This goes against "Reuse an e2e helper before writing a new one" (`_bmad/custom/bmad-testarch-atdd.toml`), which the spec's Always list names. Use the existing helpers. No assertion changes. Applied: `catalog-tile-marks.spec.ts` imports `centerOf` and `ratioOf`, `catalog-tile-marks-automate.spec.ts` imports `stampTurn` and `ratioOf`, and `expectStampedOnce` calls `centeredOn` (same 1.5px tolerance). The three spec files ran 31 of 31 passing.
- [x] [Review][Defer] Spine drift (AD-24): a typeset cover's fade and re-ink are drawn by its host, not by the finished-cover layer (S1+A1, low) [frontend/src/pages/CatalogTiles.tsx:57] — deferred: AD-24 lists "typeset: the fade on its fill … its re-ink is the full `spineColor` below the level" as a treatment of `FinishedCover`. In the code, `TypesetCover` applies `fade.faded` and draws its own `.typesetReink` (geometry in `CatalogTiles.module.css`, color in `finished.module.css` `.reinkTypeset`), and the layer's typeset kind draws only the stamp. The spec's Always list requires this: the fill is the typeset element's own background, and the plate stays above the re-ink, which a layer on top can't do. The code is right; AD-24 should say that a typeset host draws its own fill and re-ink with `finished.module.css`'s classes and the layer adds the stamp. Story 20.3's `CoverThumb` will meet this. Reconciled before the next epic.
- [x] [Review][Defer] Spine drift (AD-24, AD-6): the Capability → Architecture Map still names the ribbon and calls FR-33 planned (S2, low) [ARCHITECTURE-SPINE.md:668] — deferred: already in `deferred-work.md` from the build's review ("Deferred from: build-auto review of spec-20-2-…"). Nothing new to add. Reconciled before the next epic.
- [x] [Review][Defer] The ATDD checklist's `finished-covers.spec.ts` line numbers are stale after the split into the spec and `finished-covers.ts` (B13, low) [_bmad-output/test-artifacts/atdd-checklist-20-2-finished-covers-go-gray-and-stamped.md] — deferred: the fix edits another document. The build listed the gap only under Residual risks. `bmad-testarch-automate`, which reads the checklist next, should look leaves up by name, not line, or refresh the numbers.

Rejected:
- V2 `low` No leaf covers a re-read at 100%, where `.level` and `.typesetReink` clamp the line to `100% - 2px`. The gap is real, but the state is rare (a re-read saved at its last page with the Finish dialog dismissed), and the leaf is new pixel geometry, not a direct correction. It is a candidate for `bmad-testarch-automate`.
- E1+B1 `false` A finished main cover paints in full color before it turns gray. A temporary probe (`e2e/cover-flash.probe.spec.ts`, removed with `rm`) held Dune's file on Book detail, released it, and recorded each animation frame. In 5 of 5 runs no frame had the picture complete with `filter: none`: the gray and the stamp arrived in the frame the picture did. A partial, progressive paint needs a slow network, and bookvie serves covers from local disk.
- E2 `false` `coverFile` going X → null → X reuses a stale load state. A `coverFile` is minted once and never reused (`backend/bookvie/intents/cover.py:76`, `covers/<book-id>-<uuid>.<ext>`), so the same X can't come back after another file or none.
- E3 `low` On a very short, wide tile picture, the centered stamp overhangs into the reading bar. It takes a cover more than about 2.7 times as wide as it is tall, and DESIGN.md allows the stamp to overhang a short, wide cover. Clamping it adds geometry.
- B3 `low` (maybe-false) The re-ink copy's `decoding="sync"` has no frame test. If the copy arrived a frame late, that one frame would be cosmetic, and a frame recorder for the re-ink region is more than a direct correction.
- B4+A4 `low` The `2px` in the two `min(…, 100% - 2px)` rules repeats the width inside `--finished-reink-line`. A width token would have to be added to DESIGN.md and copied into `tokens.css` character for character, and both rules already say where the 2px comes from.
- B5 `low` The `> 50` navy counts (`expectStampedOnce`, `marksOf`, the forced-colors leaf) are satisfied by the rules alone, so a word that didn't paint would pass. Counting only inside the word's own box is a new measurement, not a direct correction. It is a candidate for `bmad-testarch-automate`, with the forced-colors word first.
- B6 `low` No leaf measures the word's box against the inner rule. The baseline was measured on the supported target (desktop Chrome on Oleg's Mac, AGENTS.md → Supported browser) and is recorded under Residual risks. A `getBBox()` leaf is a candidate for `bmad-testarch-automate`.
- B8 `false` `typesetOf`'s plate search can lock onto the stamp's halo outside its rectangle. Turned −12deg, the paper's lowest corner sits 54.5px left of center. On a 140px tile that is x = 15.5, and the halo outside the bounding rectangle lies within 1.5px of that corner. The plate column at x = 13 meets the stamp only inside its rectangle, which the search skips.
- B10 `low` `.typesetReink` and `.reinkTypeset` are near-mirror names in two modules. Each follows its own module's family (`finished.module.css`'s `reinkUp`, `reinkRight`, `reinkTypeset`; `CatalogTiles.module.css`'s `typeset*`). Who owns the typeset re-ink is the AD-24 drift above.
- B11 `low` The Auto Run Result's review counts mix entries and groups. The fix edits this spec.
- B12 `low` Design Notes give the stamp as about 130×35, not 118×31. The fix edits this spec, and the smaller stamp only widens the corner samples' clearance.
- B14 `low` The Code Map's Changed list leaves out `typesetCover.module.css` and the new `e2e/finished-covers.ts`. The fix edits this spec, and both files are listed under Auto Run Result.
- A2 `low` The tile hairline is grayed and washed, and under forced colors its `CanvasText` border gets the 20% wash. The hairline is still drawn and visible (DESIGN.md: "The cover hairline stays"). The build review rejected this too (B5).
- A3 `low` The gate's question on whether `LARGE_TEXT` may enlarge the stamp's word is answered only in code (`FinishedStamp.module.css` `.full { overflow: hidden }`, with its comment). Recording it edits this spec.
- A5 `false` The word FINISHED is now in a tile link's `textContent`. It sits inside the `aria-hidden` box, so the accessible names don't change (AR110). The gate allows the two leaf edits, and the build review rejected this as B11.

Full check after the patches, 2026-12-22: `caffeinate -i npm run check` exit 0 (3,130 pytest, 545 unit with 0 skipped, 1,273 e2e, smoke).

## Spec Change Log

## Review Triage Log

### 2026-12-21 — Review pass
- verdicts: 30 findings — high 0, medium 2, low 23, false 5, maybe-false 0
- findings:
  - `[low]` `[patch]` (spine-check S1) AD-24 puts the gray in the finished-cover layer, but each host grays its own `img` with its own copy of the rule — grouped with intent (a) and blind B8; patch: one gray class, defined in `FinishedCover.module.css` and taken by both hosts from `FinishedCover` (patched: `.grayed { filter: var(--finished-cover-filter) }` lives only in `FinishedCover.module.css`; `FinishedCover.tsx` exports `GRAYED_PICTURE`, which `Cover.tsx` and `CatalogTiles.tsx` put on their own loaded `img`; `Cover.module.css` `.finished` and `CatalogTiles.module.css` `.coverFinished` are gone; AC-8's import list unchanged).
  - `[low]` `[defer]` (spine-check S2) Spine drift (AD-24, AD-6), reconciled before the next epic: the Capability → Architecture Map's FR-25 row still says "the ribbon until FR-33 retires it", and the line before it calls FR-33's row planned — the code follows AD-24's release order and AD-6; only the map's wording is stale; deferred to `deferred-work.md`.
  - `[low]` `[patch]` (intent a) R2 vs R2′: the gray and the typeset fade live in the hosts, not the layer, and no leaf pins who owns the gray — grouped with S1; the gray moves into the layer's module (above). The typeset fade stays on `TypesetCover`'s own fill, which the spec's Always list requires (the fade is the typeset element's own background, plate above the re-ink).
  - `[false]` `[reject]` (intent b) the 44×64 `Cover` gains a frame and a placeholder fallback, a change under a strict "drawn as before" — AC-5's "And" gives `Cover` the load state "at both its sizes" and the gate (epics.md Epic 20) says 20.2 adds the fallback at both sizes; a loaded thumbnail is drawn as before (AC-7 leaf: 44×64, no filter, opacity 1, its own color).
  - `[false]` `[reject]` (intent c) no leaf uses photographic covers or a live library — descriptive; the leaves read the rendered pixels the ACs describe, on seeded servers as every e2e leaf does; flat colors make the gray computable (`washedGrayRgb`).
  - `[false]` `[reject]` (intent d) `sprint-status.yaml` still reads `backlog` and nothing is committed — Finalize sets `review` and commits; the review read the tree before Finalize.
  - `[low]` `[reject]` (intent e1) under forced colors a re-read typeset cover shows a `CanvasText` line on its `Canvas` re-ink, which AC-9 doesn't name — AC-9 names the picture's line as `CanvasText` and a read spine's re-ink line is `CanvasText` too (20.1); the line keeps the re-read's level visible, consistent with both; no change worth making.
  - `[false]` `[reject]` (intent e2) DESIGN.md line 1142 still mentions the ribbon — DESIGN.md records why the 34px plate top was kept ("a value kept from when it cleared the finished ribbon"); AC-4 names the code, its rules, tokens and comments, not the design document.
  - `[low]` `[patch]` (edge E1) at a re-read of 100% (`domain/progress.percent` is 100 at the last page) the picture's 2px line sits at `bottom: 100%`, above the visible cover — grouped with E2; patched: the picture's `.level` is `bottom: min(var(--reink-level), 100% - 2px)` and the typeset `.typesetReink` is `height: min(var(--reink-level), 100% - 2px)`, both fed by `--reink-level`, so the 2px line stays inside the cover at 100% and above the level elsewhere.
  - `[low]` `[patch]` (edge E2) a typeset re-ink at 99–100% is content-box plus a 2px border, so `.typeset`'s `overflow: hidden` clips its line — grouped with E1; patched: the picture's `.level` is `bottom: min(var(--reink-level), 100% - 2px)` and the typeset `.typesetReink` is `height: min(var(--reink-level), 100% - 2px)`, both fed by `--reink-level`, so the 2px line stays inside the cover at 100% and above the level elsewhere.
  - `[low]` `[patch]` (edge E3) the re-ink copy decodes on its own, so its full color can arrive a frame after the gray and the stamp — grouped with blind B2; patched: the re-ink copy `img` has `decoding="sync"`.
  - `[low]` `[patch]` (edge E4) `lookOf` `countIn` clamps `left`/`top` to 0 without shrinking `width`/`height`, so a rectangle starting outside the clip counts a shifted window — no current seed hits it (the turned stamp is about 122px wide inside a 152px tile plus margin), but the fix is a direct correction; patched: `countIn` clamps left and top and takes width and height to the rectangle's real right and bottom edges, capped at the image.
  - `[low]` `[patch]` (edge E5) `tile-marks.ts` `inOrder` has no caller left after the ribbon checks went (grep: only its definition) — dead export; patched: `inOrder` deleted after a grep found no caller.
  - `[low]` `[patch]` (verification-gap 1) no leaf measures the re-ink on Book detail; dropping `percent={book.percent}` at `BookDetailPage.tsx:211` would pass every test — patched: AC-6 also opens Thinking in Systems' Book detail and measures full color to 40% (±3px), a 1.5–3px line, gray and washed above, and one stamp; probe: removing `percent={book.percent}` at `BookDetailPage.tsx:211` made AC-6 fail at its new Book detail check, then the prop was put back by hand.
  - `[low]` `[patch]` (verification-gap 2) `Cover`'s per-file load-state reset is unpinned; replacing a broken cover on Book detail is untested — grouped with blind B1 (the defect the reset leaves); patched: `Cover` keys its frame by `coverFile`, so a new file starts with a fresh `img`; AC-5 gains a step that replaces Middlemarch's broken file through Edit book (`openEdit`, `COVER_PNG`) and expects no "No cover" placeholder, the four corners gray and washed, and one stamp.
  - `[low]` `[reject]` (verification-gap 3) the placeholder fallback at `thumb` size has no leaf — the code is right today (one branch for both sizes, AC-5's leaf exercises it at `main`); Story 20.3 reopens the 44×64 `Cover` and the ATDD checklist already lists the thumb-size load state as a green-phase follow-up for it; a new seed and leaf here is more than a direct correction.
  - `[medium]` `[patch]` (verification-gap 4) XUI-E2E-002's spine-color leg (`catalog-tile-marks-automate.spec.ts:253`) can no longer fail: Bleak House is a finished picture, so no spine color shows in its tile — grouped with blind B3; a removed verification in a gate-named leaf; patched: the leaf seeds a finished, coverless Good Omens (olive) and the other context recolors it blue; after the focus refetch its typeset box's fill must become faded blue and no longer faded olive, with the stamp kept; the bar half (45% → 64%) is unchanged.
  - `[low]` `[reject]` (verification-gap 5) the stamp's 1.5px paper halo is unchecked — cosmetic, and a turned-edge pixel probe is more than a direct correction; noted as a candidate for `bmad-testarch-automate`.
  - `[low]` `[patch]` (blind B1) when a finished Book's cover changes on Book detail, `Cover` keeps the same `img`, which paints the old picture ungrayed and unstamped while the new file loads (`TileCover` and `CoverThumb` are keyed by `coverFile`; `Cover` isn't) — patched: `Cover` keys its frame by `coverFile`, so a new file starts with a fresh `img`; AC-5 gains a step that replaces Middlemarch's broken file through Edit book (`openEdit`, `COVER_PNG`) and expects no "No cover" placeholder, the four corners gray and washed, and one stamp.
  - `[low]` `[patch]` (blind B2) the re-ink copy can arrive a frame after the gray, wash and stamp — grouped with E3; patched: the re-ink copy `img` has `decoding="sync"`.
  - `[medium]` `[patch]` (blind B3) XUI-E2E-002's spine-color half can no longer fail — grouped with verification-gap 4; patched: the leaf seeds a finished, coverless Good Omens (olive) and the other context recolors it blue; after the focus refetch its typeset box's fill must become faded blue and no longer faded olive, with the stamp kept; the bar half (45% → 64%) is unchanged.
  - `[low]` `[reject]` (blind B4) on a long title the turned stamp covers part of the typeset plate's text — DESIGN.md puts the one stamp centered on the visible cover, above everything, and the plate stays at full strength under it; the title is also in the caption under the box and in the link's name. Moving the stamp or the plate is a design change, not a correction.
  - `[low]` `[reject]` (blind B5) the wash and the gray tint the tile's hairline — the hairline is still drawn (DESIGN.md: "The cover hairline stays"); `line` grayed and washed 20% stays a visible light edge, and under forced colors the `CanvasText` edge is still drawn; cosmetic.
  - `[false]` `[reject]` (blind B6) `textLength="88"` and `y="21"` are tuned to one machine's `system-ui` — bookvie supports desktop Chrome only and Oleg uses it on his Mac (AGENTS.md → Supported browser), where the word was measured; AR105 requires the word's `textLength` fixed in the component.
  - `[low]` `[patch]` (blind B7) the stamp's geometry tokens are mirrored in `tokens.css` but `FinishedStamp.tsx` fixes that geometry, and nothing says so (the ribbon tokens had such a note) — patched: one hand-written comment in `tokens.css` says the word, line-height, paper-padding, outer-rule, inner-rule and word-padding tokens mirror DESIGN.md only and are fixed in `FinishedStamp.tsx`'s SVG (not formatted).
  - `[low]` `[patch]` (blind B8) the gray filter is defined twice, and `finished.module.css`'s and `typesetCover.module.css`'s headers are no longer true — the duplication grouped with S1 (patched: `.grayed { filter: var(--finished-cover-filter) }` lives only in `FinishedCover.module.css`; `FinishedCover.tsx` exports `GRAYED_PICTURE`, which `Cover.tsx` and `CatalogTiles.tsx` put on their own loaded `img`; `Cover.module.css` `.finished` and `CatalogTiles.module.css` `.coverFinished` are gone; AC-8's import list unchanged); headers reworded: patched: `finished.module.css` says a fade or fill never uses `opacity` or a filter and a picture's gray is the one filter, on its `img`, from FinishedCover; `typesetCover.module.css` says the read fill is exact on a thumbnail and faded on a tile.
  - `[low]` `[patch]` (blind B9) `centeredOn` is copied into four specs, against "Reuse an e2e helper before writing a new one" — patched: one `centeredOn` exported from `e2e/finished.ts`, imported by the four specs; the local copies are gone. The in-page stamp finders in `lookOf`, `boxFacts` and `stampsOver` stay separate: each runs inside its own `evaluate`, where an imported function can't be called.
  - `[low]` `[patch]` (blind B10) `FinishedCover` sets `--reink-level` through `Record<string, string>`, so any key type-checks — patched: narrowed to `CSSProperties & Record<'--reink-level', string>`. The two re-ink mechanisms (an inline height on the typeset re-ink, a custom property on the picture's) stay: both draw from the same level, and merging them is a refactor, not a correction.
  - `[low]` `[reject]` (blind B11) the stamp's word is selectable text in the link, and a leaf now expects `FINISHED…` in the link's `textContent` — the word is inside the `aria-hidden` box, so names don't change (the AC-10 and AC-5 leaves check names and roles); selecting a tile's text is not an everyday use, and the leaves pin the text exactly, so a new visible word would still fail them.
  - `[low]` `[reject]` (blind B12) `lookOf`'s top-left corner sample lands on a drawn favourite star — no seed that reads the corners stars a finished Book, and the one leaf that focuses a tile already samples the top right; a doc note is optional.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").

How the leaves read the look: pixels from screenshots at device scale 2 (`washedGrayRgb` is `grayscale(1)` then 20% wall; probes matched Chromium's filter plus a 20% overlay), and the stamp as an `svg` whose text is `FINISHED` (`stampsOver`: turn = CSS `transform`/`rotate` up to `body` plus the first child's SVG `transform`, so turn it once). AC-10 listens for `transitionrun`/`animationstart` inside the Book detail `img`'s parent: if `Cover` rendered an unfinished `img` straight into `.side`, the action buttons' transitions would be counted. The full stamp is about 130×35 CSS px; turned −12deg it spans roughly 135×60, so the corner samples at 12% in and 10%/90% down stay clear of it on 152×228 tiles and 200×300 covers.

## Verification

**Commands:**
- `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished-covers.spec.ts` -- expected: 11 pass.
- `cd frontend && TZ=Europe/Madrid npx playwright test e2e/catalog-tile-marks.spec.ts e2e/catalog-tile-marks-automate.spec.ts e2e/catalog-typeset-covers.spec.ts e2e/catalog-typeset-covers-automate.spec.ts e2e/favourite-star.spec.ts e2e/cover.spec.ts e2e/finished-spines.spec.ts` -- expected: pass.
- `caffeinate -i npm run check > <scratchpad>/check.log 2>&1` from the repo root (alone, no Playwright running) -- expected: exit 0.

## Auto Run Result

Status: in-review

**Summary.** A finished Book's big cover steps back. On the Catalog's Tiles, Book detail and the Main book card a finished picture is gray (`--finished-cover-filter`) under a 20% wash of the theme's wall; a tile's typeset cover is faded as a spine's with its plate at full strength; the "No cover" placeholder is unchanged; each carries one FINISHED stamp, an inline `aria-hidden` SVG centered on the visible cover and turned −12deg. A re-read is re-inked from the cover's bottom up to its percentage under the `reink-line` (a full-color `alt=""` copy of the picture, or the full `spineColor` on a typeset cover). Everything is drawn from `finishedLook(finished, percent)` by `components/FinishedCover` inside a frame that hugs the visible cover, only once the host says the picture has loaded, with no motion. `Cover` gained the load state and the placeholder fallback at both sizes (finished look at `main` only). The ribbon is gone from code, CSS, tokens and comments.

**Files changed.**
- `frontend/src/components/FinishedStamp.tsx`, `FinishedStamp.module.css` (new) — the full stamp: fixed geometry (`viewBox="0 0 118 31"`, two rules, `textLength="88"` measured in Chromium), token colors, font and turn, `forced-color-adjust: none`, Canvas/CanvasText under forced colors.
- `frontend/src/components/FinishedCover.tsx`, `FinishedCover.module.css` (new) — the layer: wash, re-ink copy (`decoding="sync"`), line, stamp; exports `GRAYED_PICTURE`, the one gray class the hosts put on their `img`.
- `frontend/src/components/finished.module.css` — `.wash`, `.reinkLine`, `.reinkTypeset` and their forced-color rules; header reworded.
- `frontend/src/components/Cover.tsx`, `Cover.module.css` — load state, frame keyed by `coverFile`, placeholder fallback, `finished`/`percent` props, stamped placeholder.
- `frontend/src/pages/CatalogTiles.tsx`, `CatalogTiles.module.css` — ribbon removed; `TileCover` and `TypesetCover` draw the finished look (faded typeset fill and its re-ink under the plate).
- `frontend/src/components/typesetCover.module.css` — `.readFaded` (border and text, no background) beside `.read`; header reworded.
- `frontend/src/pages/BookDetailPage.tsx`, `frontend/src/components/MainBookCard.tsx` — pass `finished` and `percent` to `Cover`.
- `frontend/src/styles/tokens.css` (by hand, unformatted) — the six `--catalog-tile-ribbon-*` lines removed, the star comment now says "like the stamp", a note that the stamp's geometry tokens are fixed in `FinishedStamp.tsx`. `frontend/src/components/FavouriteStar.module.css` — comment.
- E2E helpers: `tile-marks.ts` (ribbon fields gone; `stamp`, `stampInk`, `coverCorners`, `aboveCover`; `marksOf` → `{ stamp, bar }`; `inOrder` deleted; `countIn` fixed), `typeset-covers.ts` (`belowRibbon` → `abovePlate`; `stamp`; `texts` skips the stamp's word; plate search skips the stamp), `finished.ts` (`centeredOn`).
- E2E leaves (the gate's Story 20.2 list): `catalog-tile-marks.spec.ts`, `catalog-tile-marks-automate.spec.ts`, `catalog-typeset-covers.spec.ts`, `catalog-typeset-covers-automate.spec.ts`, `favourite-star.spec.ts`.
- `frontend/e2e/finished-covers.spec.ts` — the 11 ATDD leaves un-skipped; AC-5 and AC-6 gained review steps; its seeds and shared checks moved to `frontend/e2e/finished-covers.ts` (new) so the spec stays under the TEA 1,000-line limit (760 and 279 lines).

**Leaf corrections and helpers.** No ATDD leaf's assertion was weakened or corrected. Two review patches added checks: AC-5 replaces Middlemarch's broken file through Edit book and expects the new picture gray, washed and stamped with no placeholder; AC-6 also measures the 40% re-ink on Thinking in Systems' Book detail (probe: removing `percent` at `BookDetailPage.tsx:211` made it fail, then restored by hand). In the gate-named leaves, XUI-E2E-002 (`catalog-tile-marks-automate.spec.ts`) now watches a finished, coverless Good Omens turn from faded olive to faded blue, since a gray picture shows no spine color; `catalog-typeset-covers-automate.spec.ts`'s Change color leaf compares with faded olive (probe: `'#6B8E23'` in place of `book.spineColor` made it fail, reverted by hand). Helpers added: `centeredOn` in `finished.ts` (no helper compared two centers; it replaced four spec-local copies) and the `finished-covers.ts` module (moved from the spec, not new). The stamp finders inside `lookOf`, `boxFacts` and `stampsOver` stay separate, since each runs in its own `evaluate`.

**Review.** Five layers (Blind Hunter, Edge Case Hunter, Verification Gap, Intent Alignment, Spine Check), 30 findings: high 0, medium 2, low 23, false 5. Patched 11 entries (1 medium: XUI-E2E-002's spine-color leg; 10 low: the re-ink line at 100%, the re-ink copy's decoding, `Cover` keyed by `coverFile`, Book detail's re-ink leaf, the gray defined once in the layer, header comments, the stamp-token note, the `--reink-level` type, `centeredOn`, `inOrder`, `countIn`). Deferred 1: spine drift (AD-24, AD-6) in the Capability → Architecture Map, appended to `deferred-work.md`. Rejected 12, each with its reason in the Review Triage Log. Follow-up review recommended: false (patched entries: high 0, medium 1, low 10).

**Verification.**
- After the build: the spec's narrow set (`finished-covers` plus the gate-named specs, `cover`, `finished-spines`) 76 passed, 0 skipped; `caffeinate -i npm run check` exit 0 (545 unit, 0 skipped; 3,130 pytest; 1,273 e2e; smoke).
- After the review patches: narrow set 76 passed; `npm run check` exit 0 (545 unit, 0 skipped; 3,130 pytest; 1,273 e2e; smoke).
- After splitting `finished-covers.spec.ts` (the TEA hook's 1,000-line limit): narrow set 76 passed; `caffeinate -i npm run check` exit 0 (545 unit, 0 skipped; 3,130 pytest; 1,273 e2e; smoke).
- `frontend/src` has no "ribbon" in any case, and only `finished.module.css` and `tokens.css` hold `color-mix(`, `grayscale(`, `rotate(-12deg` or `#2F4A6D`.

**Residual risks.**
- The stamp's `textLength` and baseline were measured with macOS Chrome's `system-ui` at weight 800; another system font would keep the word's width but could sit it differently inside the inner rule (desktop Chrome on Oleg's Mac is the supported target).
- On a typeset tile with a long title, the turned stamp covers part of the plate's text; DESIGN.md centers the stamp above everything, and the title is in the caption and the name.
- The stamp's 1.5px paper halo and a broken file at the 44×64 `Cover` size have no leaf (candidates for `bmad-testarch-automate` and Story 20.3).
- `finished-covers.spec.ts`'s line numbers in the ATDD checklist predate the split.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
