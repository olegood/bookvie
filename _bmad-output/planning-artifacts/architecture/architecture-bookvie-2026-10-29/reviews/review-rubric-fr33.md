---
title: Rubric and freshness review — spine update for FR-33 (finished Books fade)
reviewed: ARCHITECTURE-SPINE.md, uncommitted diff (updated 2026-12-21): new AD-24; AD-3, AD-6, AD-7, AD-23 amended; Structural Seed, Capability map, Deferred
date: 2026-12-21
lenses: rubric walker, freshness
---

# Rubric and freshness review: FR-33 spine update

## Verdict

The delta is sound and mostly matches the code. Every claim about today's view models checks out against `backend/bookvie/views/models.py`. The three `<img>` cover renderers are exactly `Cover`, `CoverThumb` and `CatalogTiles`. `is_finished` is the one finished function. The SVG-ribbon and `forced-color-adjust` patterns exist already, and the four Add card note drift entries are folded into AD-3 and AD-7 correctly. The technology claims hold for desktop Chromium.

Fix two high findings before the epics step:

- The value AD-7 names for a re-read's segment hold doesn't exist when the hold starts, and isn't the value the spine describes.
- AD-24's `FinishedCover` bullet contradicts DESIGN.md, and AD-24 itself, about what a typeset cover and the placeholder get.

Five medium findings name divergence points the spine leaves open.

## Findings

### H1 (high): the re-read segment hold "at `fromPercent`" can't be built as written

- **Where:** AD-7 → Sequences → The hold. It reads "…so its segment holds its re-ink instead, at the percent shown before the save (`fromPercent`, AD-24)". AD-7 → Two views, one moment says "(a re-read's re-ink at `fromPercent`)". The memlog's call C says "FinishedState already carries it".
- **Evidence:**
  - The hold starts when Home's page field sends the last-page save. At that point the only carried value is `fromPage` (`PageField.tsx:39`, `MainBookCard.tsx:89`: `onLastPageSending(bookId, fromPage)`). There is no percent yet.
  - `fromPercent` is born later, in the Finish dialog: `HomePage.tsx:587` passes `fromPercent={mainPercent}`, and `HomePage.tsx:255` reads it from the live home view, `mainBook.percent`. After a last-page save has refetched, that value is 100, not "the percent shown before the save". On Book detail it falls back to `book.currentReading?.percent` at dialog open (`FinishDialog.tsx:169`).
  - The only other way to get the pre-save level is `floor(fromPage × 100 ÷ pages)`, and AD-6 and AD-24 ("none reads `currentPage`… for the look") forbid the client computing it.
  - So one builder would hold at 100%, so nothing visibly fills: call C fails. Another would compute the percent in the client, which breaks AD-6.
- **Fix:** In AD-7's hold, say that the opener captures the view's `percent` for the Main book when it sends the last-page save, beside `fromPage` (`onLastPageSending` carries both; `HomeMainBook.percent` equals the `SequenceBook` row's). That captured value is what the hold and the moment's re-ink start from. It is never computed from `fromPage`. Either rename it (say `fromReinkPercent`) or redefine `FinishedState.fromPercent` as captured at save time on Home. Correct the memlog's "FinishedState already carries it".

### H2 (high): `FinishedCover`'s layer list contradicts DESIGN.md and AD-24 itself

- **Where:** AD-24 → One way to draw → Covers. It reads "Over the image, the typeset cover or the placeholder, it draws the gray (`cover-filter`), the `shelf-wall` wash, the re-ink … and the stamp."
- **Evidence:**
  - DESIGN.md → Finished covers and the stamp gives each cover base its own treatment:
    - **Picture cover:** `cover-filter` plus the wash.
    - **Typeset cover:** "its fill faded as a spine's … graying it would make it look unlike its own spine".
    - **No-cover placeholder:** "unchanged, with the stamp".
  - AD-24's own Fade bullet puts typeset covers on the `color-mix` rule ("never a `filter` on a fill").
  - AD-24's facts bullet says the placeholder "only takes the stamp".
  - The Covers sentence reads as if all three layers apply to all three bases. A story building `CoverThumb` or Tiles could gray typeset covers. A story building `Cover` could gray or re-ink the placeholder.
- **Fix:** Give one line per base:
  - **Image:** `cover-filter` and the wash above the re-ink level, the full image below it, `reink-line`, the stamp.
  - **Typeset:** the fade rule above the level, the full `spineColor` below it, the plate at full strength, the stamp.
  - **Placeholder:** the stamp only.
  - **A cover that fails to load:** the typeset treatment, stamped.

### M1 (medium): `var(--shelf-wall)` names a property that doesn't exist

- **Where:** AD-24 → The fade: "toward `var(--shelf-wall)`".
- **Evidence:** `tokens.css` names colors `--color-<key>` (`--color-shelf-wall` at lines 30, 260 and 294). An undefined `var()` inside `color-mix()` makes the declaration invalid at computed-value time. `background-color` then falls back to its initial value, `transparent`, so a faded spine would silently draw nothing.
- **Fix:** Write `var(--color-shelf-wall)`. Name the mirrored token properties too (`--finished-spine-fade`, `--finished-cover-filter`, `--finished-cover-wash`, `--finished-reink-line`, `--finished-stamp-*`), following the existing `--<component>-<key>` form (`--catalog-tile-ribbon-width`).

### M2 (medium): "one shared CSS rule" has no home and no shared input

- **Where:** AD-24 → The fade, "in one shared CSS rule".
- **Evidence:**
  - Styles are CSS Modules. A rule can be shared only by `composes:` or a shared module, as `components/typesetCover.module.css` is.
  - `tokens.css` mirrors DESIGN.md's tokens and shouldn't grow rules (AGENTS.md).
  - Today's inputs differ: `SequenceBar` uses `--spine-color` (`SequenceBar.tsx:20`), and the typeset cover uses `--typeset-color` (`CoverThumb.tsx:31`).
  - Without a named file and one input property, the five fade surfaces (spines, the List and popover glyphs, the legend, typeset covers, segments) each write their own `color-mix`, which is the divergence the AD prevents.
- **Fix:** Name the file, for example `styles/finished.module.css` (or `components/finished.module.css`). Name its class, for example `.faded`, which sets one output such as `--finished-fill` from one input property such as `--spine-color`. Every faded surface composes it.

### M3 (medium): AD-24 doesn't say when the finish moment overrides `finishedLook`

- **Where:** AD-24 → One derivation ("Every surface calls it") against AD-7 → Two views, one moment ("drawn at the fill they start from …, never full or faded").
- **Evidence:** During the moment the refetched view already says `finished: true` with `percent: null`, so `finishedLook` says faded with no re-ink. AD-7 needs full color. The slice (`pages/Bookcase` through `useFinishMoment`) and the pane (`components/SequenceBar`, `SegmentMoment`) must both apply the same precedence. The spine leaves the order implicit, which is how the old "re-read plays the ring only" rule split.
- **Fix:** Add one sentence to AD-24's One derivation: "While `useFinishPhase` has a phase for a Book, that phase decides its spine's and its segment's fill and fade; otherwise `finishedLook` does."

### M4 (medium): `FinishedCover` doesn't say who owns the load state and the visible-cover frame

- **Where:** AD-24 → Covers ("It draws no stamp while the image loads").
- **Evidence:**
  - `Cover.tsx` has no load or failure state. `CoverThumb.tsx` and `CatalogTiles.tsx` (`TileCover`) each keep their own `loading | loaded | failed` state.
  - Covers are `object-fit: contain`. DESIGN.md wants the wash, the re-ink line and the stamp on the visible cover, not the box. Only `TileCover` has a frame that hugs the `img` (`styles.frame`, line 118).
  - Graying only above the line needs either a second clipped copy of the image or a `backdrop-filter` overlay. Two stories could pick different techniques.
- **Fix:** State that `FinishedCover` sits inside a frame that hugs the visible cover (TileCover's pattern). State that it takes the host's `loaded` state (or owns the `img` and its state). Fix one re-ink technique in the component (a clipped duplicate `img` or a `backdrop-filter: var(--finished-cover-filter)` overlay).

### M5 (medium, process): the folded drift entries aren't marked resolved

- **Evidence:** AD-3 and AD-7 now carry the four Add card note drift entries correctly. In `_bmad-output/implementation-artifacts/deferred-work.md`, though, the entries at about lines 2371, 2375, 2389 and 2393 have no `resolved:` line, and `git status` shows that file unchanged. `bmad-build-auto` will still stop at Epic 20's first story (AGENTS.md → Architecture spine).
- **Fix:** In the same pass, add `resolved: 2026-12-21, spine update for FR-33 …` to each of the four entries.

### L1 (low): the ribbon removal list is incomplete

- **Evidence:** AD-24 → Release order names `pages/CatalogTiles` and the `--catalog-tile-ribbon-*` lines.
- **Also needed:**
  - The ribbon is also in `pages/CatalogTiles.module.css`: the `.ribbon*` rules at lines 121–150, and the forced-colors block at 270–285.
  - Stale "like the ribbon" comments remain in `tokens.css:223` and `FavouriteStar.module.css:5`.
  - The e2e helpers `e2e/tile-marks.ts` and `e2e/typeset-covers.ts` pin the ribbon, and so do five specs.
- **Fix:** Say "its code and CSS in `pages/CatalogTiles`". The comments can go with the same change.

### L2 (low): the `book` view would carry the same percent twice

- **Evidence:** AD-24 adds a top-level `percent` beside `currentReading.percent`, which keeps its own.
- **Fix:** State that both come from one computation in `views/shelf`, or add a parity assertion, so they can't drift.

### L3 (low): Capability map rows don't name AD-24

- **Evidence:** The FR-14, FR-25, FR-16/Stats and FR-32 rows now include drawing the look, but their "Governed by" columns don't name AD-24. The FR-33 row does.
- **Fix:** Add AD-24 to those rows.

### L4 (low): the Deferred line overclaims

- **Evidence:** "…change only `lib/finishedLook`". A first-read cover fill would also need `FinishedCover` to gray an unfinished Book above the line.
- **Fix:** Say "starts in `lib/finishedLook` and `FinishedCover`".

## Rubric checklist

| Check | Result |
|---|---|
| Fixes the real divergence points (facts, derivation, fade, cover layer, stamp, moment, release order) | Yes, except the open points in H1, H2, M2, M3 and M4 |
| Every Rule is enforceable and prevents its divergence | Mostly. M1 and M2 make "one fade" unenforceable as written |
| Deferred can't let units diverge | Yes (L4 is wording) |
| Ratifies the code | Yes. Verified: `ShelfBook` has `finished` and `percent`. `HomeMainBook` has an int `percent` and no `finished`. `HomeUpNext` has neither. `StatsFinish` has no `percent`. `SequenceBook` has no `percent`. `BookDetailView` has `finished` and `current_reading.percent`. `useFinishMoment.ts:81` makes a re-read instant. Only three `<img>` cover renderers exist. The `designTokens()` comparison covers only colors, typography, rounded and spacing, so the new component tokens can't break `app-shell.spec.ts` AC-1 |
| Covers FR-33 §4.13 | Yes. Every "Everywhere" surface is mapped, including the empty Main card's Up next suggestion, through `HomeUpNext`. "Not included" (Card notes, the meter) is stated. The names are unchanged. Nothing is stored |
| No amended AD contradicts another | One clash inside AD-24 (H2), and a value mismatch between AD-7 and the code (H1) |
| Terse, no rationale, no stale sentences | No stale "ring only", "exact `spineColor`" or current-ribbon sentences remain. The parenthetical "this replaces 'a finished re-read plays the ring only'" in AD-7 is history: consider moving it to the memlog |

## Freshness (desktop Chrome/Chromium; Playwright 1.64.1, Vite 8.3.5 with `cssMinify: false`)

| Claim | Status | Note |
|---|---|---|
| `color-mix(in srgb, …)` | Verified | Chromium 111+, Baseline widely available since May 2023 (MDN). The build doesn't minify CSS, so nothing lowers or precomputes it. CSS Color 5 now lets the method be omitted, defaulting to **oklab**. Always write `in srgb`, or the measured contrasts (plan §4) change. To avoid `calc(100% - var(…))`, put the token on the wall operand: `color-mix(in srgb, var(--spine-color), var(--color-shelf-wall) var(--finished-spine-fade))` |
| `filter: grayscale(1)` on covers | Verified | Long-standing in Chromium. Forced colors don't touch `filter` (CSS Color Adjust 1 lists no `filter`), and images aren't forced. If the re-ink uses `backdrop-filter`, it has been in Chromium since 76 |
| Forced colors: "the stamp stays visible" | Verified, with a caveat | The spec forces `fill`, `stroke` and `background-color`, keeping its alpha, and sets `box-shadow` to `none`. Chromium's UA stylesheet gives `svg` the value `forced-color-adjust: preserve-parent-color`, so put `forced-color-adjust: none` on the stamp's `<svg>` element itself, not only an ancestor, and draw CanvasText on Canvas (plan D13). The cover wash is a `background-color` with alpha, so in forced colors it becomes a 20% Canvas tint. That is harmless, but DESIGN.md's forced-colors table could mention it |
| Inline SVG mini stamp "scales exactly" | Verified | Chromium ignores the minimum font size for SVG text (Chromium review 2575863002). The `system-ui` glyph widths still vary by OS, so the 0.18em-spaced word can overflow its inner rule at 44px. Consider `textLength` with `lengthAdjust="spacingAndGlyphs"`, or outlined paths (low) |
| No new package | Verified | Everything is CSS and inline SVG |

Sources: [MDN color-mix()](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix), [CSS Color Adjust 1](https://www.w3.org/TR/css-color-adjust-1/), [csswg-drafts #6310 (SVG preserve-parent-color)](https://github.com/w3c/csswg-drafts/issues/6310), [Chromium: Ignore minimum font-size for SVG text](https://codereview.chromium.org/2575863002).
