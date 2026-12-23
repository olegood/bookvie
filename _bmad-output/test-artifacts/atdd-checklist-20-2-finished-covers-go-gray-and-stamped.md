---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-21'
storyId: '20.2'
storyKey: '20-2-finished-covers-go-gray-and-stamped'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-202-finished-covers-go-gray-and-stamped'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-20-2-finished-covers-go-gray-and-stamped.md'
generatedTestFiles:
  - 'frontend/e2e/finished-covers.spec.ts'
  - 'frontend/e2e/finished.ts (washShare, washedGrayRgb, stampInk, Stamp, stampsOver, pixelsIn, coverColumn)'
  - 'frontend/e2e/tiles.ts (tileItemStarting, moved from favourite-star.spec.ts)'
  - 'frontend/e2e/library.ts (coverImage, moved from cover.spec.ts and given a scope)'
  - 'frontend/e2e/favourite-star.spec.ts, cover.spec.ts (imports only: the moved helpers)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 20 intro and gate, Story 20.2, Story 20.3 for the boundary, AR101 to AR110, UX-DR150 to UX-DR167)'
  - '_bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md (the pitfalls, the Story 20.2 leaves and watch list)'
  - '_bmad-output/implementation-artifacts/epic-20-context.md'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md (Finished covers and the stamp, Catalog tile, components.finished, components.finished-stamp, components.catalog-tile)'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml'
  - '_bmad-output/test-artifacts/atdd-checklist-20-1-finished-spines-step-back.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'frontend/src: components/Cover.tsx, components/CoverThumb.tsx, pages/CatalogTiles.tsx, lib/finishedLook.ts, components/finished.module.css, styles/tokens.css'
  - 'frontend/e2e: library.ts, fixtures.ts, tiles.ts, tile-marks.ts, typeset-covers.ts, finished.ts, bookcase.ts, home.ts, intents.ts, favourite.ts, dev-mode.ts, catalog-tile-marks.spec.ts, catalog-typeset-covers-automate.spec.ts, favourite-star.spec.ts, catalog-pace-calculator.spec.ts (the Tiles axe run), finished-spines.spec.ts'
  - 'knowledge (principles, headings and checklists only): data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, playwright-cli, fixture-architecture, network-first'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a finished *Dune* with a picture cover, a finished *Good Omens* with no cover, and a finished *Middlemarch* whose cover file fails to load, in light and in dark when the Catalog''s Tiles render then *Dune*''s visible cover is gray (`cover-filter`) under a 20% wash of that theme''s `shelf-wall`, with its hairline; *Good Omens*'' typeset cover is filled with its color faded as a spine''s, its plate, title and author at full strength and its plate''s 34px top kept, not gray or washed; *Middlemarch* gets the same faded typeset cover (UX-DR152, UX-DR153, UX-DR166) and each carries the full FINISHED stamp, turned −12deg and centered on the visible cover, above the wash, the same in both themes; on a short, wide cover it may overhang the cover (UX-DR155).' }
  - { id: AC-2, idSource: generated, text: 'Given a finished Book with a picture cover, re-read at 12%, and a finished typeset Book re-read at 40% when the Tiles render then the picture shows in full color below 12% of the visible cover (0% at its bottom edge) and gray and washed above, with `reink-line` across the visible cover''s width; the typeset cover is full `spineColor` below 40% and faded above; each keeps the stamp and shows the reading bar at the same percentage (UX-DR152, UX-DR153, UX-DR158) and at 0% there is no re-ink and no line.' }
  - { id: AC-3, idSource: generated, text: 'Given a finished Book''s tile whose cover is still loading when the cover loads then nothing is drawn over the box while it loads, and the gray, the wash and the stamp appear with the cover at once and never move (AR104, UX-DR155).' }
  - { id: AC-4, idSource: generated, text: 'Given the ribbon when this story ships then it is gone: its code in `pages/CatalogTiles`, its rules in `CatalogTiles.module.css`, its `--catalog-tile-ribbon-*` lines in `tokens.css` and the comments that cite it; no tile shows both marks or neither (AR109, UX-DR158) and the favourite star stays at the cover box''s top left, drawn above the stamp and the wash, and the Tab order is still the tile link, then its star.' }
  - { id: AC-5, idSource: generated, text: 'Given a finished Book with a picture cover, one with no cover, and one whose cover file fails to load when its Book detail renders, and when it is the Main book on Home then the picture cover is gray, washed and stamped; the no-cover placeholder is unchanged but carries the stamp; and the failed picture falls back to the placeholder, stamped (UX-DR154, AR104) and `components/Cover` has the load state `CoverThumb` and `CatalogTiles` have, at both its sizes: nothing is drawn over a picture until it has loaded, and its `img` keeps its name and size while loading.' }
  - { id: AC-6, idSource: generated, text: 'Given *Thinking in Systems*, finished and re-read as the Main book at p.96 of 240 when Home renders then the Main book card''s cover is re-inked to 40%, full color below a thin `reink-line` and gray above, with the stamp still on (UX-DR167) and the re-ink''s full-color copy has `alt=""` or is `aria-hidden`, so the cover has one named image.' }
  - { id: AC-7, idSource: generated, text: 'Given a Book never finished, with a cover, at Book detail, on the Main book card and on the Tiles when they render then its cover has no filter, no wash and no stamp, and opacity 1, as before; and the 44×64 `Cover` in Up next is drawn as before (Story 20.3 gives it the mini stamp).' }
  - { id: AC-8, idSource: generated, text: 'Given `components/FinishedCover` and `components/FinishedStamp` when a big cover is drawn finished then one layer draws it for `Cover` and `CatalogTiles`, inside a frame that hugs the visible cover, with a treatment per kind (picture, typeset, placeholder) and the host passing its load state in; the stamp is an inline SVG with its geometry (`viewBox`, rules, the word''s `textLength`) fixed in the component and its colors and font from the `--finished-stamp-*` tokens (AR104, AR105).' }
  - { id: AC-9, idSource: generated, text: 'Given forced colors when the Tiles, Book detail and Home render a finished Book then the stamp keeps its `Canvas` paper and `CanvasText` rules and word and never vanishes; a picture''s gray and wash stay as drawn and its re-ink line is `CanvasText`; a typeset cover is `Canvas` with a `CanvasText` border; the reading bar and hairline are as before (UX-DR164).' }
  - { id: AC-10, idSource: generated, text: 'Given the Tiles and Book detail with finished Books, in both themes when axe runs then it finds no new violation; the stamp adds no name or role, and names are unchanged (AR110, UX-DR165) and nothing animates on load (`app-shell.spec.ts:242`), and covers that a finish turns gray are gray at once wherever they are next drawn.' }
  - { id: AC-11, idSource: generated, text: 'Given the changes above when `npm run check` runs then it passes, and the existing tests the Epic 20 gate names for Story 20.2 change as it says, and no others.' }
---

# ATDD Checklist: Story 20.2 Finished covers go gray and stamped

## Preflight

- **Branch:** `master` at `d9e264b`, clean at the start.
- **Stack:** `fullstack`, auto-detected: pytest and Playwright (Chromium only, Europe/Madrid); unit tests run with `node --test` over `src/**/*.test.ts`. This story changes no server code: the facts it reads (`finished`, `percent` on the catalog, `book` and home views) shipped in Story 20.1.
- **Story:** 11 Given/When/Then criteria with no ids, numbered AC-1 to AC-11 in source order (registry above). The source is `epics.md`; no story spec file exists yet, so the build writes it.
- **Epic gate:** 20.2 isn't the first story of Epic 20, so the spine-drift stop doesn't apply. Story 20.1 is `done` in `sprint-status.yaml`, with its automate commit `d9e264b`.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_browser_automation: auto`, `tea_execution_mode: auto`, `tea_capability_probe: true`.
- **Not in this story:** the 44×64 thumbnails and the mini stamp (20.3). No leaf asserts a stamp, a gray or a fade on a thumbnail, and no leaf pins a finished Up next thumbnail as unstamped either, because 20.3 changes it. The `--finished-stamp-mini-*` tokens shipped in 20.1 and aren't read here.
- **What already ships from 20.1:** `lib/finishedLook` (`{ faded, stamped, reink }` or `null`), `components/finished.module.css` (`.faded`, `.reinkUp`, `.reinkRight`) and every `--finished-*` and `--finished-stamp-*` token. 20.1's AC-5 leaf (`finished-spines.spec.ts:146`) already forbids any other file under `src` from writing `color-mix(`, `grayscale(`, `rotate(-12deg)` or `#2F4A6D`, so the gray, the turn and the navy must come from the tokens.

## Generation Mode

**AI generation.** The criteria name every state, color and size, and the selectors are the shipped ones: tile links by name, "Cover of *Title*" and "No cover" images, the Main book card, the favourite star. There's no new page to record.

**Execution: sequential, in this session.** The API worker has nothing to generate, because 20.2 has no server change, no new view field and no MCP change. The e2e leaves and their helpers are written here, against the shipped helpers this session has already read. One spec file, so no two workers would write the same file.

## Test Strategy

One new spec, `frontend/e2e/finished-covers.spec.ts`, one leaf per criterion. The look is read from pixels in a screenshot at device scale 2, as `catalog-tile-marks.spec.ts` reads the marks, so the leaves don't care how the build layers the gray, the wash and the re-ink. The stamp is found as the inline SVG whose text is `FINISHED` (AR105), and placed by its rectangle against the visible cover.

Line numbers refreshed 2026-12-23 against HEAD, after the build split the spec into `finished-covers.spec.ts` and `finished-covers.ts` (deferred-work.md, the 20.2 review's entry). The red-run table below keeps the numbers of that run.

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | E2E | P0 | `frontend/e2e/finished-covers.spec.ts:109` | finished *Dune*'s visible cover, sampled clear of the stamp, is its color grayed and washed 20% toward the light `shelf-wall` |
| AC-2 | E2E | P0 | `finished-covers.spec.ts:188` | the re-read *Dune*'s picture shows its full color from the visible cover's bottom up to 12% of its height |
| AC-3 | E2E | P1 | `finished-covers.spec.ts:248` | in the first frame the held cover shows, the stamp is already drawn |
| AC-4 | E2E | P1 | `finished-covers.spec.ts:286` | `:root` no longer defines `--catalog-tile-ribbon-width` |
| AC-5 | E2E | P0 | `finished-covers.spec.ts:358` | finished *Dune*'s Book detail cover, sampled clear of the stamp, is grayed and washed |
| AC-6 | E2E | P0 | `finished-covers.spec.ts:475` | the Main book card's cover shows full color from its bottom up to 40% of its height |
| AC-7 | E2E | P1 | `finished-covers.spec.ts:532` | the tiles that carry a stamp are exactly the finished Books' tiles |
| AC-8 | E2E | P1 | `finished-covers.spec.ts:579` | the finished tile's stamp is an `svg` with a numeric `viewBox` |
| AC-9 | E2E | P1 | `finished-covers.spec.ts:651` | under forced colors the stamp's word is filled with `CanvasText` |
| AC-10 | E2E | P1 | `finished-covers.spec.ts:707` | right after **Mark finished** on Book detail, the cover is gray and washed |
| AC-11 | Meta (e2e sources) | P2 | `finished-covers.spec.ts:788` | `e2e/tile-marks.ts` no longer exports `RIBBON` |

**Why these first assertions.** Each one fails on master today and is the exact new promise. Three criteria needed a choice:
- **AC-3** is about timing. Its first assertion uses the transition (the held cover arriving), not "no stamp while loading", which master passes since it draws no stamp at all.
- **AC-7** describes behavior that's "as before". Its first assertion compares the stamped tiles with the finished ones, which fails today (no tile is stamped) and fails again if the stamp ever lands on a never-finished Book. The "as before" checks follow it.
- **AC-10** names a state transition, so its leaf runs the transition: **Mark finished** on a Book with a picture cover, then the cover is gray at once, on Book detail and then on the Tiles. The axe runs and the name checks follow.

## What each leaf covers after its first assertion

- **AC-1.** In light and dark: *Dune* grayed and washed toward the theme's own wall, with no full color left away from the stamp. *Good Omens*' fill is faded *Olive*; its plate is `spine-label-strip` starting 34px from the top, and its title and author are `spine-label`. *Middlemarch* (broken file) is faded *Purple*. Each finished tile has exactly one stamp: `aria-hidden`, turned −12deg (±0.5), centered on the visible cover (±1.5px), with navy pixels in it, so it is drawn above the wash. *Bleak House*'s short, wide cover gets its stamp centered on the visible cover, not the box. The stamp is the same size in both themes.
- **AC-2.** *Dune* (picture, Main, p.40 of 330) shows a 2px `spine-edge` line above the full color and the gray, washed cover above that. *Good Omens* (typeset, paused at p.132 of 330) shows full *Olive* from the bottom to 40%, the line, then faded *Olive*. Each keeps its stamp, and its bar reads 12% and 40%. *Middlemarch* (picture, paused at p.0) is gray and washed down to its bottom edge, with no full color and no line.
- **AC-3.** No frame shows the stamp before the cover. Every frame from the cover's arrival on shows the stamp at the same rectangle. No CSS animation or transition runs in the tile once the cover is in.
- **AC-4.** No file under `src` mentions a ribbon. Every finished tile has one stamp and the others none. The starred finished tile's star sits at the box's top left (`tile-inset`), clear of the stamp; the point at its center hits the star button; and its gold is unwashed. Tab goes from the tile link to its star.
- **AC-5.** On Book detail and as the Main book (each a re-read at p.0, so no re-ink): *Dune*'s picture is gray, washed and stamped. *Good Omens*' "No cover" placeholder keeps its dashed outline and `surface-inset` fill and carries the stamp. *Middlemarch*'s broken file falls back to "No cover", stamped, with no "Cover of Middlemarch" left. With *Bleak House*'s cover held on Book detail (a picture not yet in the browser's cache), its `img` stays in the page as "Cover of Bleak House", the same size as once loaded, with no stamp over it; once it loads, it is stamped.
- **AC-6.** The 2px line above 40% and the gray, washed cover above it. The stamp over the cover. The card holds one named image, "Cover of Thinking in Systems", and every other `img` in it has `alt=""` or sits under `aria-hidden`.
- **AC-7.** *Kindred* (never read, picture) on the Tiles, *Emma* (Main, never finished, picture) on the card and on Book detail: `filter: none`, opacity 1, no stamp over the cover, and the cover pixel is its own color, unwashed. *Kindred*'s 44×64 Up next thumbnail: an `img` 44×64, `filter: none`, opacity 1, no stamp.
- **AC-8.** The tile's stamp and Book detail's have the same `viewBox`, the same word `textLength` and the same markup. The word is filled with the `--finished-stamp-ink` navy, in the token's font family and weight. Each stamp sits inside an element that is exactly the visible cover's rectangle: *Bleak House*'s short, wide `img` on the tile, and the 200×300 cover on Book detail. `components/FinishedCover.tsx` and `components/FinishedStamp.tsx` exist. `Cover.tsx` and `CatalogTiles.tsx` import `FinishedCover`, and only `FinishedCover` imports `FinishedStamp`.
- **AC-9.** On the Tiles, Book detail and Home: the stamp's `svg` has `forced-color-adjust: none`, and its pixels hold both the forced `Canvas` and `CanvasText`. The re-read *Dune*'s picture keeps its gray and wash above the re-ink, and its line is `CanvasText`. *Good Omens*' typeset box is `Canvas` with a `CanvasText` border.
- **AC-10.** No animation runs on the cover once it has turned gray. On the Tiles, *Kindred*'s tile is gray and stamped. Axe finds no violation on the Tiles or on Book detail in either theme, with `label-content-name-mismatch` handled as `catalog-pace-calculator.spec.ts:285` does. No `img` is named after the stamp, and the tile names are the shipped ones.
- **AC-11.** `TileLook` has no `ribbon` field, `marksOf` returns a `stamp`, and `typeset-covers.ts` has no `belowRibbon`.

`npm run check`, the gate's edits to the 31 existing leaves and `app-shell.spec.ts:242` ("nothing animates on load") are the build's and the review's (below).

## Existing tests this story changes (for the build)

This run changes no assertion in an existing test. It moves two spec-local helpers into shared modules (Helper probes), so `favourite-star.spec.ts` and `cover.spec.ts` change in their imports only; both pass with the moved helpers.

The build edits the leaves the Epic 20 gate names for Story 20.2, as `epic-20-test-leaves-2026-12-21.md` details:
- **Helpers:** `e2e/tile-marks.ts` (`RIBBON`, the ribbon fields of `TileLook`, `lookOf`'s ribbon samples, `marksOf` returning `{ stamp, bar }`) and `e2e/typeset-covers.ts` (`belowRibbon`, the exact `sideFill`, `boxFacts.texts` now holding the stamp's `FINISHED`, plate detection that can lock onto the stamp's paper). AC-11's leaf pins the first and the last of these. `finished.ts`'s `stampsOver` can serve as the stamp check `marksOf` needs.
- **Leaves:** `catalog-tile-marks.spec.ts:141`, `:240`, `:260`, `:295`, `:354`, `:382` (the bar and hairline halves stay), `:492`, `:527`, `:585`, `:613`; `catalog-tile-marks-automate.spec.ts:133`, `:188`, `:253` (the bar half stays), `:305`, `:321`, `:343`, `:385`; `catalog-typeset-covers.spec.ts:81`, `:184`, `:223`, `:270`, `:314`, `:351`; `catalog-typeset-covers-automate.spec.ts:107`, `:149`, `:192`, `:217`, `:249`, `:279`, `:322`; `favourite-star.spec.ts:239` (now `:232`, after the helper move).
- **Watch:** `catalog-tile-marks.spec.ts:179` passes only while the stamp comes before the caption in DOM order. `cover.spec.ts`, `home.spec.ts:163` and `up-next.spec.ts:440` stay green only if the load state keeps the `img` named and sized. `catalog-tiles.spec.ts:235` (a never-read *Dune* keeps `filter: none`). A re-ink copy that is an `img` inside a tile must be complete and at opacity 1, or `tiles.ts` `coversShown` never settles.

## Spec questions and assumptions for the build and review

1. **How the stamp is found (AC-1, AC-8).** The leaves find the stamp as an inline `svg` whose text content is `FINISHED`, the word in a `text` (or `tspan`) element with a `textLength`. That follows AR105's "inline SVG with the word's `textLength`". If the build draws the word as a path instead, `stampsOver` finds nothing and the leaves need a different hook; say so in the story.
2. **The gray, as pixels (AC-1, AC-5, AC-10).** The expected pixel is `grayscale(1)` with its standard channel weights, then 20% of the theme's wall over it (`washedGrayRgb`). The probe matched Chromium's `filter: grayscale(1)` under a 20% wall overlay exactly in light and within 1 in dark. A wash drawn some other way (a `color-mix` overlay, a blend mode) gives the same pixel if it means the same thing.
3. **The Main book card's plain finished cover (AC-5).** A Book is the Main book only while it has a current Reading, so a finished Book on the card is always a re-read. The leaf seeds each kind re-read at p.0, where `finishedLook` gives no re-ink, so the card shows the plain finished cover.
4. **"The 44×64 `Cover` in Up next is drawn as before" (AC-7)** is checked on a never-read Up next Book. No leaf pins a finished Up next thumbnail unstamped, since 20.3 stamps it; that would only make a leaf for 20.3 to flip.
5. **"The host passing its load state in" (AC-8)** can't be seen from the page. The leaf pins what can be seen: one stamp markup on both hosts, the frame, and the imports. The review checks the prop.
6. **The stamp's halo (1.5px) and the placeholder's 1.5px dashed outline** aren't read as computed widths. AC-5 checks the outline's style only.
7. **Where the samples sit.** The probe measured a tile's box at 152×228 at 1280px, and the full stamp turned −12deg spans almost all of that width. The gray is sampled at 12% in from the visible cover's sides and 10% and 90% down, above and below the stamp's band. AC-2's typeset column is 3px in from the left edge, clear of the stamp's turned corner where the 40% line falls. AC-2's 0% check reads the bottom 30% of the cover only.
8. **AC-4's "comments that cite it"** includes `FavouriteStar.module.css:5` and `tokens.css:223`, which compare the star with the old mark. The leaf finds no `ribbon`, in any letter case, in any `.css`, `.ts` or `.tsx` file under `src`.
9. **The axe runs (AC-10)** cover the Tiles (with `label-content-name-mismatch` handled as `catalog-pace-calculator.spec.ts:285` does) and Book detail of a finished picture. `book-detail.spec.ts:535` already runs axe on a finished, coverless *Dune*, which will now be stamped; the build re-runs it.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] AC-2: the re-ink in dark: the picture's gray toward the dark wall above a dark `spine-edge` line, and the typeset re-ink's faded part toward the dark wall. (done: frontend/e2e/finished-covers-automate.spec.ts:265 "[P2] AC-2 in dark …")
- [x] AC-5: the load state at `Cover`'s `thumb` size: an Up next thumbnail held in flight keeps its `img`, its name and its 44×64, with nothing over it (unfinished in 20.2). (done: frontend/e2e/finished-covers-automate.spec.ts:307 "[P2] AC-5 an Up next thumbnail …", which also covers a broken file at 44×64)
- [x] AC-6: a re-read Main book with no cover and with a broken file: the placeholder, stamped, with no re-ink. (done: frontend/e2e/finished-covers-automate.spec.ts:348 "[P2] AC-6 a re-read Main book at 40% …")
- [x] AC-9: the bar and the hairline under forced colors stay as `catalog-tile-marks.spec.ts:382`'s halves pin them; Home's re-ink line in `CanvasText`. (done: frontend/e2e/catalog-tile-marks.spec.ts:404 "[P2] AC-7 under forced colors …" for the bar and hairline, run green in this run's full check; frontend/e2e/finished-covers-automate.spec.ts:382 "[P2] AC-9 under forced colors the Main book card's re-ink line …" for Home's line)
- [x] AC-10: `app-shell.spec.ts:242` ("nothing animates on load"), `book-detail.spec.ts:535` and `catalog-pace-calculator.spec.ts:265` re-run once the stamp ships. (done: app-shell.spec.ts:242, book-detail.spec.ts:536 and catalog-pace-calculator.spec.ts:265 green in `npm run check` exit 0 on 2026-12-22 (3,130 pytest, 545 unit, 1,281 e2e, smoke))
- [x] AC-11: `npm run check`. (done: `npm run check` exit 0 on 2026-12-22 (3,130 pytest, 545 unit, 1,281 e2e, smoke))

## Earlier leaves

- **Earlier leaves:** this story adds two inputs, the gray and the stamp, to a result existing leaves assert: a finished cover's pixels and marks. The gate names every leaf that pins today's finished cover, and the build rewrites each. One assertion among them could pass on the new input alone:
  - `catalog-typeset-covers-automate.spec.ts:268` (Story 8.3, AC-1, the leaf at `:249`) could pass on the fade alone: it asserts that *Good Omens*' typeset fill is no longer full *Olive* after Change color, and a faded fill is never full *Olive*, whatever its color. It is neutralized by the build, which compares the fill with faded *Olive* instead of full *Olive*, beside the leaf's `readTypeset` of faded *Teal*. Probe: hold the tile's color at the old one, by passing `'#6B8E23'` instead of `book.spineColor` at `frontend/src/pages/CatalogTiles.tsx:191`. Expect the leaf to fail, then revert the edit by hand.
- **Checked and not confounded:** `catalog-typeset-covers-automate.spec.ts:279` (Mark finished on Book detail, then the tile is the read typeset cover) gets its stamp and its fade from the finish it runs. `catalog-tile-marks.spec.ts:260`'s `{ stamp, bar }` map follows each Book's own state. The 20.1 leaves read spines and segments, never covers.

## Helper probes

- **Helpers reused:** `test`, `expect`, `startSeededServer` (`fixtures.ts`); `finished`, `measureFill`, `Column` (`bookcase.ts`); `systemColor` (`dev-mode.ts`); `favouriteStar` (`favourite.ts`); `twoFrames` (`finish-moment.ts`); `fadedRgb`, `Scheme`, `wallShare` (`finished.ts`); `mainBookCard`, `stopAndRemove`, `upNextPane` (`home.ts`); `starBook` (`intents.ts`); `AXE_TAGS`, `bookId`, `designComponentValue`, `FAVOURITE`, `holdRoute`, `rgbOf`, `SURFACE_INSET` (`library.ts`); `barPercent`, `BLUE`, `LIGHT`, `lookOf`, `near`, `OLIVE`, `PURPLE`, `RED`, `Rect`, `Rgb`, `rgbOf` (as `tupleOf`), `solidPng`, `SPINE_LABEL_STRIP` (`tile-marks.ts`); `BROKEN_COVER`, `coverBox`, `navigateToCatalog`, `openTiles`, `sameRect`, `storeTiles`, `tileLinks`, `tileNames`, `WIDE_COVER` (`tiles.ts`); `boxFacts`, `count`, `pixelsAt`, `SPINE_LABEL`, `typesetOf` (`typeset-covers.ts`). `wallShare` now reads its percentage through a private `finishedShare` shared with `washShare`; its answer is unchanged, and the 20.1 leaves that use it pass.
- **Helpers added:**
  - `finished.ts`: `washShare`, `washedGrayRgb` (the expected pixel of a finished picture; no helper grays or washes a color); `stampInk` (the navy as a pixel, read from DESIGN.md; not an `rgb()` constant, so `library-colors.spec.ts` needs nothing); `Stamp` and `stampsOver` (the stamps over a target, with their turn, rectangle, ancestors and word style; no helper finds a mark by its word or reads a turn); `pixelsIn` (a grid of pixels over a rectangle; `pixelsAt` takes points, and this builds them); `coverColumn` (a device-pixel column down any rectangle, shaped for `measureFill`; `spineColumn` reads only a spine's center column).
  - **Moved, not new:** `tileItemStarting`, unchanged, from `favourite-star.spec.ts` to `tiles.ts`. `coverImage` from `cover.spec.ts` to `library.ts`, extended with a scope: a page is searched in its `main`, as before, and a locator within itself. `cover.spec.ts` passes with it.
  - **Spec-local in `finished-covers.spec.ts`, each for this story only:** `coverServer` (this story's shelves and five cover files; `markServer` and `typesetServer` seed others); `coverLoaded` (waits for one named cover: visible, complete, two frames painted; `tiles.ts` `coversLoaded` waits for the whole Tiles grid); `recordTileFrames` and `tileFrames` (a per-frame record of one tile's cover, stamp and animations; `finish-moment.ts` records spine transitions, not a cover's arrival); the inline `transitionrun`/`animationstart` listener in AC-10; `holdCover` (`holdRoute` on a cover path); `expectStampedOnce`, `expectStampedPlaceholder` and `expectAsIs` (the leaves' shared checks); `cornersOf`, `centerOf` (a point; `bookcase.ts` `centre` gives x only), `ownRect`, `ratioOf`, `stampTurn` and `mainAtZero`.
- **Shipped numbers:**
  - The Book detail and Main book card cover: 200×300 (`--space-cover-main-width` and `-height`), measured 200×300 on both by the probe. The leaf compares the size while loading with the size once loaded, not with the number.
  - The Up next thumbnail: 44×64, measured 44×64 by the probe; asserted as measured in AC-7.
  - The typeset plate's top: DESIGN.md's `typeset-plate-top` is 34px; the probe measured 34 on a shipped finished typeset tile; asserted as quoted.
  - The favourite star's `tile-inset`: DESIGN.md's 8px; the probe measured 8 from the box's top and left on a shipped tile; asserted as quoted.
  - The 20% wash, the −12deg turn and the navy `#2F4A6D` ship in `tokens.css` since 20.1 (`--finished-cover-wash`, `--finished-stamp-rotate`, `--finished-stamp-ink`) and match DESIGN.md. The leaves read them from DESIGN.md. The 12% and 40% levels come from the seeds.
- **Widths:** no fractional border or outline width is read computed (question 6).
- **Storage keys:** no new localStorage key.
- **Probes** (temporary `*.probe.spec.ts` files, removed with `rm`; Desktop Chrome, 1280×900, device scale 2, as the leaves run):
  - **`washedGrayRgb`**, against a `page.setContent` `img` of flat `rgb(200, 60, 40)` with `filter: grayscale(1)` under the wall at 20%, light and dark, with forced colors off and on. It expected `[118, 117, 115]` light and `[77, 77, 76]` dark, and the page painted `[118, 117, 115]` and `[76, 76, 76]`. It correctly refused a 30% wash (`[133, 132, 129]`, `[70, 71, 69]`), the full color and the other theme's gray. Command: `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished-covers.probe.spec.ts`.
  - **`stampsOver` and `pixelsIn`**, on a `setContent` 200×300 cover holding a 140×40 `svg` (viewBox `0 0 140 40`, `textLength` 120) turned by `rotate: -12deg`. It returned one stamp: turn −12, centered on the cover to 0.5px, `aria-hidden`, the 200×300 frame among its ancestors, the word's fill `rgb(47, 74, 109)`, DESIGN.md's font family and weight 800, and `forced-color-adjust: none`. It refused a stamp outside the target, another word (`DONE`) and a `+12deg` turn, and reported an un-hidden stamp turned by its parent as `hidden: false`. `pixelsIn` counted 379 navy pixels over a 30×10 navy block plus the word (at least 300), and no red. Under forced colors the word's fill read `CanvasText` where a rule sets it. Same command. The first run failed only because the fixture's inline `fill` beat its own forced-colors rule; the helper was unchanged.
  - **`coverColumn` with `measureFill`**, on 180×270 `setContent` boxes with a 12% flat fill: a 2px line inside the fill read 29.5px plus a 2px line, 1.4px off 12%. A line outside the fill read 31.5px plus 2px, 0.6px off. A 20% fill was refused (20.6px off) and a 4px line read as 4px. The pixel above was the gray. All of this held with forced colors on and the line in `CanvasText`. Same command.
  - **`recordTileFrames`** (the spec's recorder, run as a copy in the probe), on a `setContent` tile: a stamp added in the frame the cover shows was seen in its first shown frame (frame 6); one added 3 frames later was not. No frame before showed a stamp. The **AC-10 motion listener** saw `transitionrun opacity` inside the frame and nothing for a transition outside it.
  - **The shipped halves**, on the running app: AC-2's bars read 11.8% and 40.1% (re-reads at p.40 and p.132 of 330). AC-4's star sits 8px in, its center hits the button, its pixel is the gold `[154, 113, 32]`, and Tab goes from the link to the star. AC-9's typeset box under forced colors is `[255, 255, 255]` inside a `[0, 0, 0]` edge, the forced `Canvas` and `CanvasText`. AC-6's card holds one image named "Cover of …".
- **Render-before-read:** every one-shot read in the 11 leaves comes after a web-first wait on shipped UI it depends on. Those waits are the Tiles grid with its count and its covers loaded, a named cover loaded plus two frames, the "No cover" placeholder visible, the held `img` counted, the status after **Mark finished**, or the frame record showing the cover. The first criterion reads are web-first (`expect.poll`) or come right after one of those waits. The shipped-half run found one leaf bug: AC-10 reached the Catalog through the app's navigation without storing the Tiles view, so the Bookcase opened. The leaf now stores it first. No read needed a new wait.

## TDD Red Phase

11 skipped leaves, all in `frontend/e2e/finished-covers.spec.ts`.

**Red today.** Each ran from a throwaway un-skipped copy, removed with `rm`, after the probes it depends on last passed. The copy ran again after the AC-10 fix and the helper moves. Each failed at its first assertion:

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `finished-covers.spec.ts:287` | *Dune*'s corner is its full `[200, 60, 40]`, not `[118, 117, 115]` |
| AC-2 | `:364` | the full picture fills the whole visible cover: 158.7px off 12% |
| AC-3 | `:431` | no stamp in the cover's first shown frame |
| AC-4 | `:464` | `--catalog-tile-ribbon-width` is `16px` |
| AC-5 | `:533` | Book detail's *Dune* is full `[200, 60, 40]` |
| AC-6 | `:609` | the full picture fills the whole card cover: 178.5px off 40% |
| AC-7 | `:647` | no tile carries a stamp |
| AC-8 | `:693` | no stamp, so no `viewBox` |
| AC-9 | `:762` | no stamp, so no word in `CanvasText` |
| AC-10 | `:838` | Book detail's *Kindred* stays its full color after the finish |
| AC-11 | `:890` | `tile-marks.ts` still exports `RIBBON` |

**The shipped half of each journey was proven.** A second throwaway copy treated today's look as the expected one: the gray and the fade were the full colors, and the stamp checks were off. AC-1, AC-5, AC-7 and AC-10 then ran to their end, with two parts set aside because this story changes them. One was AC-1's top-right sample, which lands on today's mark. The other was AC-5's broken file, which isn't a placeholder yet. That run passed AC-10's **Mark finished** flow, the tile names and axe on the Tiles and Book detail in both themes, and every never-finished check of AC-7. The shipped halves of AC-2, AC-4, AC-6 and AC-9 were probed separately (Helper probes).

**Can they go green?** No leaf has run past its first assertion against a stamp, because there isn't one yet. Expect to correct a detail when the stamp lands, and say so in the story when you do. The likely places are the ±1.5px centering, the ±0.5deg turn, the navy pixel count and the re-ink tolerances.

## Implementation checklist (for `bmad-build-auto`)

- [x] `components/FinishedStamp` (`full` here; `mini` is 20.3's): an inline `aria-hidden` SVG, its geometry fixed and its colors and font from the `--finished-stamp-*` tokens, with `forced-color-adjust: none` on the `svg`. (AC-1, AC-8, AC-9) (done: frontend/src/components/FinishedStamp.tsx; frontend/e2e/finished-covers.spec.ts:109 AC-1, :579 AC-8, :651 AC-9, and frontend/e2e/finished-covers-automate.spec.ts:134, :157, :209)
- [x] `components/FinishedCover`: picture (the gray and the wash, the re-ink copy clipped below the level with `reink-line`), typeset (the fade, the full color below the level, the plate full) and placeholder (the stamp only), drawn inside a frame that hugs the visible cover, from the host's load state. (AC-1, AC-2, AC-8) (done: frontend/src/components/FinishedCover.tsx; the typeset fade and re-ink are drawn by the tile host, deferred as AD-24 spine drift in deferred-work.md; frontend/e2e/finished-covers.spec.ts:109 AC-1, :188 AC-2, :579 AC-8)
- [x] `pages/CatalogTiles`: draws `FinishedCover` from `finishedLook(book.finished, book.percent)`; the old mark's code, rules, tokens and comments are gone; the star stays on top. (AC-1 to AC-4, AC-7) (done: frontend/src/pages/CatalogTiles.tsx; frontend/e2e/finished-covers.spec.ts:109 AC-1 to :286 AC-4, :532 AC-7)
- [x] `components/Cover`: the load state at both sizes, the fallback to the placeholder, and the finished look at `main` only, fed by the `book` view's and the home view's `finished` and `percent`. (AC-5, AC-6, AC-7) (done: frontend/src/components/Cover.tsx; frontend/e2e/finished-covers.spec.ts:358 AC-5, :475 AC-6, :532 AC-7, and frontend/e2e/finished-covers-automate.spec.ts:293)
- [x] Forced colors, axe and names. (AC-9, AC-10) (done: frontend/e2e/finished-covers.spec.ts:651 AC-9, :707 AC-10)
- [x] The gate's e2e edits (Existing tests above), with `catalog-typeset-covers-automate.spec.ts:268`'s neutralization and its probe (Earlier leaves). Un-skip each leaf as its part lands, seeing it red first; then `npm run check`. (AC-11) (done: build commit 2683d59 and review commit 4743e30; the 11 leaves un-skipped and green in `npm run check` exit 0 on 2026-12-22 (3,130 pytest, 545 unit, 1,281 e2e, smoke))

**Run:** `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished-covers.spec.ts`

No `data-testid`: the leaves select by role and name, and find the stamp by its word. No external service is mocked; covers are held with `page.route` on the app's own `/media/` path.

## Suite

- **Frontend checks:** `tsc -b` passes. oxlint reports nothing on the changed files. Prettier passes on every changed file.
- **e2e:** `finished-covers`, `favourite-star`, `cover`, `library-colors`, `finished-spines`, `finished-segments` and `finished-automate`: 38 passed, 11 skipped. The rest of the e2e suite and the full `npm run check` weren't run; the other shared files only gained exports or moved helpers.
- **Validation (step 5):** every leaf is `test.skip` with exactly one declared id in its title, and each criterion has exactly one leaf. Each leaf's first assertion is its criterion, and the transition criteria (AC-3, AC-10) run their transition. No probe or throwaway copy is left in the tree.
