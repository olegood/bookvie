# Adversarial review: FR-33 spine update (AD-24; AD-3, AD-6, AD-7, AD-23 amendments)

- **Reviewed:** the uncommitted diff of `ARCHITECTURE-SPINE.md` (2026-12-21), against DESIGN.md (Finished fade; Finished covers and the stamp; Sequence bar; Stamp navy), EXPERIENCE.md (Book states; Finish moment and Finish moment, re-read; Home's Sequence pane → The fill), `finished-books-fade-plan-2026-12-21.md`, and the code it amends: `backend/bookvie/views/models.py`, `frontend/src/lib/useFinishMoment.ts`, `pages/HomePage.tsx`, `components/FinishDialog.tsx`, `components/SequencePane.tsx`, `components/SequenceBar.tsx`, `components/Cover.tsx` (+ `.module.css`), `components/CoverThumb.tsx`, `pages/CatalogTiles.tsx`, `pages/Bookcase.tsx`, `backend/bookvie/agent/read_tools.py`, `frontend/e2e/library.ts` (`designTokens`).
- **Method:** for each rule, build two units one level down (stories of the FR-33 epic, or two surfaces) that obey every AD to the letter and still diverge. Each such pair is a hole; each gets a proposed rule.
- **Verdict:** the server-side half holds. The two facts, the one derivation and the one fade rule close the "which percent, which finished" class of divergence. The client-side finish moment does not hold yet. The re-read segment's start value is named after a carrier that holds a different number on the main path (high), and the "one clock" doesn't say what the fade's phase is, so the slice and the pane can obey it and still fade 600 ms apart (high). There are six medium holes in cover geometry, load and fail states, reduced motion, release order and an agent-facing field. All are closable with tightened wording. None needs a new decision from Oleg except F3 (reduced motion) and F6 (a failed Cover's fallback).

## Findings

### F1 — HIGH — The re-read segment's hold names `fromPercent`, which on the page-field path is 100, not "the percent shown before the save"

**Rule text.** AD-7 → The hold: "A Book that was finished before is counted full all along, so its segment holds its re-ink instead, at the percent shown before the save (`fromPercent`, AD-24)." The memlog's call C says the same thing: "(FinishedState already carries it)".

**Why it breaks.** `FinishedState.fromPercent` is the Main fill's percent when **Done** is pressed. On Home it is `mainPercent`, which is "the refetched home view, not a `book` view cached from an earlier visit" (`HomePage.tsx:254`, passed at `:587`). After a last-page save the views refetch before the dialog opens, so on the page-field path `fromPercent` is 100. That is deliberate: the spine isn't held, only the segment is ("only the segment waits"). Also, the hold starts when the save is *sent*, before any `FinishedState` exists. `Hold` carries `fromPage` and `reread` only (`HomePage.tsx:84`), and `onLastPageSending(bookId, fromPage)` passes no percent (`MainBookCard.tsx:89`). Finally, `SegmentMoment` is `{ bookId, fromPage, filling }`, and `SequenceBar`'s `Segment` draws any segment with a moment as an **unread outline filled to `fromPage`** (`SequenceBar.tsx:27-36`).

**Divergent pair** (both obey AD-7 and AD-24 to the letter):
- *Story A (the moment)* reads `FinishedState.fromPercent` for the re-read segment, as AD-7 names. During the dialog nothing holds the segment, so it shows the refetched re-ink at 100%. On **Done** it "fills" from 100 to 100. The re-read's segment never visibly fills on the commonest finish path. If Story A also holds through the hand-off gap (`HomePage.tsx:502`), the held segment jumps to 100 at **Done**.
- *Story B (the hold)* derives the held re-ink from `fromPage`, the only number the hold has, with `segmentFill(fromPage, pages)`. That breaks AD-24 → One derivation ("none reads `currentPage` … for the look"). It also draws at an unfloored 40.4% where the settled view would say 40. Or Story B reuses `SegmentMoment` as is, and the finished segment turns into an unread outline during the dialog.

**Proposed rule (AD-7 → The hold and One carrier; AD-24 → The finish moment):**
- A re-read's segment start is its own value, not `fromPercent`. Call it `fromReink`: the re-read's `percent` as shown before the save. The page field captures it from the home view's `mainBook.percent` when it sends the last page, beside `fromPage`. Any other opener captures it from the Finish dialog's fresh `book` view `percent`. `Hold` and `FinishedState` carry it beside `fromPage` (`null` for a first finish).
- The spine starts from `fromPercent` and the segment from `fromPage` (first finish) or `fromReink` (re-read). The two starts may differ, as they already do for a first finish on the page-field path.
- `SegmentMoment` names which it draws: `{ kind: 'fill', fromPage } | { kind: 'reink', fromPercent }`. A `reink` moment draws the finished segment (faded, re-inked), never the unread outline.
- Fix the memlog's "(FinishedState already carries it)".

### F2 — HIGH — "One clock for the fill, the ring and the fade" doesn't define the fade's phase, and the slice and the pane fade at different times

**Rule text.** AD-7: "The ring holds, and as it fades the spine fades with it … `useFinishPhase` … is the one clock the slice and the pane share, for the fill, the ring and the fade." AD-24 → The fade: "one shared CSS rule".

**Why it breaks.** `MomentPhase` has `fill: 'from' | 'to' | 'done'` and `ring`. At `fill: 'done'` the slice's `spineMoment` returns `fill: null` and the spine falls back to the view's look (`useFinishMoment.ts:207-216`). Under FR-33 that look is the faded spine, so the spine fades when the fill *ends*, not when the ring fades. Home also stops passing the segment its moment once `play.fill === 'done'` (`HomePage.tsx:517`), so the segment falls back to the view's faded look at the same instant. The durations are literals in four CSS modules (`600ms` in `Bookcase.module.css:228/346`, `SequenceBar.module.css:70`, `CatalogTiles`, `CatalogList`), and the fade adds two more. A CSS transition also needs the full and the faded color on the **same element and property**. The moment's fill is a child `.fill` span in a `.main` spine, while the settled read spine paints the button, so swapping classes can't transition.

**Divergent pair:**
- *Slice story* keys "full color" on `ring === true` and fades when the ring clears, 600 ms after the fill ends. That is EXPERIENCE's timing.
- *Pane story* keeps Home's `play.fill !== 'done'` guard and gets a segment that fades when the fill ends, 600 ms early.

Both say they "use `useFinishPhase`". Alternatively, both key correctly, but one transitions `background-color` at 600 ms ease-out and the other a registered `--finished-fade` at 500 ms.

**Proposed rule:**
- `useFinishPhase` exposes the look stage explicitly: `from` (waiting or first frame) → `filling` → `full` (the ring holds, full color) → `fading` (the ring and the color fade together) → `settled` (the view's look; the moment draws nothing).
- One exported function maps `(play, bookId)` to the stage, and both the slice and the pane call it. No consumer reads `fill` or `ring` to decide the color.
- The pane receives the moment until `settled`, not until `done`.
- The shared fade rule owns the transition. One duration token (for example `--finish-moment-duration: 600ms`, mirrored from EXPERIENCE's timings) is used by the fill, the ring's fade and the color fade on the spine and the segment.
- In `full` and `fading` the finished color is drawn on the element and property it settles on, so the fade is a transition of that one property.

### F3 — MEDIUM — Reduced motion: "instant" fade vs a ring that still holds 600 ms

**Rule text.** AD-7: "Under reduced motion the fill, the fade and the ring are instant." EXPERIENCE.md → Finish moment and Motion: "the spine lands faded at once", "the spine and segment land faded". Today's code under reduced motion turns the ring on at once, holds it `RING_HOLD_MS`, then turns it off at once (`useFinishMoment.ts:81, 95-104, 156`).

**Divergent pair:**
- *Slice:* "the fade is instant, with the ring", so the spine is full for the 600 ms ring hold and then snaps to faded.
- *Pane:* "lands faded at once", so it is faded in the first frame.

For 600 ms the spine is full and its segment faded. `home-sequence-follow-ups.spec.ts:532` ("the spine and the segment are full in one frame") pins today's behavior and must change in some story.

**Proposed rule:** under reduced motion the moment goes straight from `from` to `settled` for the color: both draw faded in the first frame the moment begins. The ring is on instantly for its hold and off instantly, or not shown. Pick one (Oleg). State it in AD-7 and name the test that changes with it.

### F4 — MEDIUM — The re-read moment's drawing path and "never … faded" contradict each other

**Rule text.** AD-7 → Two views, one moment: "while it waits, the spine and the segment are drawn at the fill they start from (a re-read's re-ink at `fromPercent`), never full or faded."

**Why it breaks.** A re-read's start look *is* faded above the re-ink line, so "never faded" can't hold for a re-read. Separately, the slice's only moment path draws "the finished spine as a filling Main spine" (`Bookcase.tsx:264-277`: `styles.main`, the outline in the Book's color, no label strip). AD-24 → One derivation says every surface calls `lib/finishedLook` and nothing reads anything else for the look, but the moment necessarily overrides it for one Book. Neither AD says how.

**Divergent pair:**
- *Slice story* routes the re-read through the existing `momentFill` path. At the moment's first frame the spine jumps from faded, label strip and re-ink to an outlined Main spine filling, which is a visible change of state at the moment's start.
- *Pane story* draws the re-read segment through the re-ink path, faded with full color rising.

**Proposed rule:** the moment never draws its own look. It only substitutes the inputs of `lib/finishedLook` for its one Book:
- **a first finish** draws the Main fill from `fromPercent` (unchanged);
- **a re-read** draws `finishedLook(true, level)`, with `level` going from `fromPercent` (`fromReink` for the segment, F1) to the top through the re-ink drawing;
- **the `full` stage** draws the read spine unfaded.

Reword "never full or faded" to "never full; a first finish is never faded, and a re-read keeps its faded part above its re-ink".

### F5 — MEDIUM — `FinishedCover` "draws the gray, the wash, the re-ink and the stamp over the image, the typeset cover or the placeholder": wrong for two of the three, and "the visible cover" has two geometries

**Rule text.** AD-24 → One way to draw → Covers. DESIGN.md: a typeset cover is *faded like a spine* (not grayed or washed), with its plate at full strength. The placeholder is "unchanged, with the stamp". The wash, the re-ink line and the stamp go on "the visible cover", and the stamp is "centered on the visible cover (not the empty part of a tile's box)".

**Why it breaks.**
- Read literally, the layer grays and washes a typeset cover, which turns its color gray, and puts a wash and a re-ink line on the placeholder.
- The three hosts draw the visible cover differently. `Cover` uses `object-fit: cover`, so the element is the visible cover (`Cover.module.css`). `CoverThumb` contains the image at the bottom of a 44×64 span, so the `img` box is not the visible cover. `CatalogTiles` has a frame that hugs the loaded `img`.

**Divergent pair:**
- The Up next row (`Cover` thumb) and a Stats row (`CoverThumb`) show the same wide cover at 44×64. One centers the mini stamp and draws the wash and the line across the whole 44×64. The other draws them across the letterboxed image.
- The Main book card's placeholder for a re-read at 40% gets a wash and a line at 40%. The Up next placeholder gets the stamp only.

**Proposed rule:**
- `FinishedCover` takes the cover's kind:
  - `picture`: gray, then wash; the re-ink is the ungrayed image clipped below the level.
  - `typeset`: the shared fade rule; the re-ink is full `spineColor` below the level; the plate stays on top at full strength.
  - `placeholder`: the stamp only, never a re-ink.
- `FinishedCover` wraps an element whose box *is* the visible cover. Every host uses a frame that hugs the image, as Tiles already does. `CoverThumb` moves from `object-fit: contain` on a fixed box to that frame. `Cover`'s `object-fit: cover` already qualifies.

### F6 — MEDIUM — "No stamp while the image loads" needs a load state that `Cover` doesn't have, and a failed `Cover` has no defined look

**Rule text.** AD-24: "It draws no stamp while the image loads." DESIGN.md → Fit: "A cover that fails to load becomes the typeset cover, stamped." AD-6: "The Main book card, the Up next thumbnail and Book detail keep the no-cover placeholder."

**Why it breaks.** `Cover.tsx` is a bare `<img>` with no `onLoad` or `onError` and no fallback. `CoverThumb` and `CatalogTiles` each keep their own `CoverState`.

**Divergent pair:**
- *Story X* gives `FinishedCover` a `loaded` prop. `Cover` never sets it, so Book detail and the Main card never stamp a picture cover, or always stamp it, broken image included.
- *Story Y* adds load tracking to `Cover` and falls back to the placeholder on error. Tiles fall back to typeset. The same broken file looks different on Book detail and in Tiles.

`HomeUpNext` has no `spineColor`, so a typeset fallback there is impossible, as the spine itself notes.

**Proposed rule:** one load-state owner (`FinishedCover`, or a shared `useCoverLoad` that all three hosts use) with `loading | loaded | failed`. The stamp, the gray and the re-ink draw only in `loaded`, or on a typeset cover or placeholder. A failed picture falls back to the typeset cover where the row has `spineColor` (Tiles, `CoverThumb`), and to the placeholder with the stamp in `Cover`. Write that exception beside DESIGN's "becomes the typeset cover", or ask Oleg.

### F7 — MEDIUM — Release order has four holes

**Rule text.** AD-24 → Release order.

1. **The moment isn't placed.** If the story that fades spines ships before the moment changes, a first finish fills in full color and snaps to faded at the end of the fill while the ring still holds (F2). A re-read's re-ink also vanishes at the finish: the view's `percent` becomes `null`, and today's code gives a re-read the ring only. That is a visible "un-ink" on the reward moment. **Fix:** the story that first draws a faded spine or segment on Home also ships the phase change (F2), the re-read fill and the re-read hold (F1).
2. **The token timing conflicts with DESIGN.md.** DESIGN.md → Stamp navy says "The story that ships the stamp mirrors the stamp's tokens in tokens.css, *with the fade and wash tokens*." AD-24 says the tokens ship "before, or with, the first surface that draws the look", which can be a spines-only story that comes before the stamp. **Fix:** each token ships with its first consumer. Amend DESIGN's sentence, or have AD-24 say it overrides it.
3. **"The story that stamps the tiles" leaves a gap.** A story that stamps Book detail or the thumbnails before tiles ships the stamp alongside the ribbon, which goes against plan D9's "one finished mark". **Fix:** the first story that renders `FinishedStamp` anywhere removes the ribbon.
4. **The e2e clause covers only "the ribbon or a full-color read spine".** These tests also pin the old behavior: `finish-moment.spec.ts:197` and `:563/592`, and `finish-moment-follow-ups.spec.ts:150` ("a finished re-read plays only the ring"); `home-sequence-follow-ups.spec.ts:532` (reduced motion: full in one frame); `sequence-bar.ts`, `typeset-covers.ts`, `stats.ts` and `cover.spec.ts`, which compare exact `spineColor` or `--typeset-color`. **Fix:** "every test that pins the old finished look (ribbon, exact read color on a spine, segment, typeset cover or thumbnail) or the ring-only re-read changes in the story that changes that behavior."

### F8 — MEDIUM — `StatsFinish.percent` reaches agents with a meaning that contradicts its row, and AD-24 forbids fixing the description

**Rule text.** AD-24: "`percent` to `StatsFinish`. It is the Book's current Reading's, not the row's Reading's"; "Agents get the new fields … No tool, description or intent changes."

**Why it breaks.** `get_stats` returns the view as is (AD-21). Its description lists each finish's fields ("the finish date, the pages that finish added, and its rating", `read_tools.py`). A 2019 finish row now carries `percent: 40` because the Book is being re-read today. An agent will read it as that finish's percent. `list_sequences` rows also gain a Book `percent` (null for a finished Book not being re-read) next to the sequence's own `percent`.

**Divergent pair:** the client reads `percent` as the re-ink level (correct). `get_stats` reports "finished *Dune* on 2019-08-14 at 40%" (wrong). Both obey the spine.

**Proposed rule:** either name the Stats field for what it is (`rereadPercent`; the client maps it into `finishedLook`), or allow `get_stats`'s and `list_sequences`' descriptions one clause ("`percent` is the Book's current re-read, null when none"), and drop "no description changes". Also state the exception to "every view row … carries `finished`": `StatsFinish` omits it because every row is finished, and the client passes `true`.

### F9 — LOW — `var(--shelf-wall)` doesn't exist, and the token mirror isn't enforced

`tokens.css` names it `--color-shelf-wall` (lines 30, 260, 294). A builder who writes AD-24's `color-mix(…, var(--shelf-wall))` to the letter gets an invalid value, and the background silently becomes transparent. Separately, the memlog says "e2e app-shell AC-1 checks DESIGN tokens exist as custom properties", but `designTokens()` (`e2e/library.ts:311-339`) parses only `colors`, `typography`, `rounded` and `spacing`. `--finished-*` and `--finished-stamp-*` are unchecked, as the ribbon's were. **Fix:** write `var(--color-shelf-wall)` (or `var(--finished-fade-target)`, defined on the same element as the theme switch). Either extend `designTokens()` to `components.finished` and `components.finished-stamp`, or say the mirror is checked by hand.

### F10 — LOW — Which surfaces draw the re-ink is unstated

`lib/finishedLook` returns a re-ink level and "every surface calls it". The List glyph (`CatalogList.tsx:86`), the popover glyph (`SpinePopover.tsx:217`) and the legend swatch are binary today. One story re-inks the List glyph at 8 px, and another leaves the popover glyph plain. **Fix:** "The re-ink is drawn on spines, covers and segments only; glyphs and the legend take only the fade."

### F11 — LOW — The SVG stamp's geometry can't read CSS tokens

An inline SVG's `viewBox` geometry (rules, paddings, word box) is in attributes, not CSS. The word's width in `system-ui` at 0.18em tracking depends on the font, and SVG can't size a rect to its text without measuring. **Fix:** `FinishedStamp` holds its geometry as constants derived from the tokens, with `textLength` on the word. Ink, rotation and forced colors come from CSS variables. The geometry tokens in `tokens.css` are documentation, as `--catalog-tile-ribbon-notch` was. That keeps "no component hard-codes a fade, wash, rotation or the navy" true.

### F12 — LOW — Two percents on the `book` view

The `book` view now has a top-level `percent` and `currentReading.percent`, which are equal by construction. `FinishDialog` reads the second for `fromPercent` (`FinishDialog.tsx:169`), and the cover will read the first. **Fix:** have a backend test pin `percent == currentReading.percent` whenever `currentReading` is set, so they can't drift.

### F13 — LOW (accepted, note only) — The slice and the pane read different fetches

The slice reads the home view and the pane reads `sequences`. A focus refetch that lands in one before the other briefly shows a spine re-inked at 41% beside its segment at 40%. This is AD-7's model, and the "two views, one moment" wait covers only the moment. Record it as accepted so a review doesn't raise it.

## Rules checked and found sound

- The two facts, with `ShelfBook`'s meanings. `finished` from `is_finished`, `percent` null without a current Reading. A re-read queued in Up next (no Reading), at 0%, paused, or paused while Up next all resolve the same way on every surface through `finishedLook`.
- `HomeUpNext` without `spineColor` (placeholder, stamp only). Covered once F5 and F6 are applied.
- The segment's fill stays `pagesRead`, and its re-ink is the level. AD-23's counting is unchanged.
- Nothing stored, no migration, no intent. Card note boxes and the open box strip keep the full color. The meter is unchanged.
- The folded AD-3/AD-7 Add card note text agrees with itself and with the two 2026-12-20 specs.
