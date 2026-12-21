# Epic 20 Context: Let finished Books step back

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Oleg wants his eye drawn to what is left to read, so finished Books now fade wherever they appear and the unread outlines stand out. A finished spine or sequence segment keeps its hue but fades halfway toward the wall. A finished cover goes gray under a light wall-colored wash, with a navy FINISHED stamp on its own paper, and the tiles' finished ribbon is retired. Re-reading a finished Book brings its full color back up to the reading percentage. A finish fills the spine in full color, then fades it along with the highlight ring. This deliberately reverses the old rule that "a finished book has its color". Nothing new is stored: the whole look comes from two facts each view already knows.

## Stories

- Story 20.1: Finished spines step back
- Story 20.2: Finished covers go gray and stamped
- Story 20.3: Finished thumbnails get the mini stamp

## Requirements & Constraints

- **Where it shows:** every place a finished Book's spine or cover appears. That covers the Bookcase (Catalog and Home's slice), the List glyph, the Spine popover's glyph, the legend's "finished" swatch, Tiles, Book detail, the Main book card, Up next and the empty card's suggestion, sequence cards, rows and segments, and the Stats finished list.
- **Re-ink:** applies while a finished Book has an unfinished Reading (Main or paused). Its full color returns up to `percent`, with a 2px `reink-line` at that level. At 0%, for a re-read queued in Up next, or with no current Reading, there is no re-ink and no line. Only spines, covers and segments re-ink; the List and popover glyphs and the legend swatch are faded only.
- **Stays at full color or unchanged:** Card note box fronts, the open box strip, Change color's swatches, the From cover dot, Book detail's color-line swatch and the "X of Y finished" meter. The label strip, its label, `spine-edge` and a typeset cover's plate stay at full strength.
- **Accessibility:** accessible names don't change, because they already say "finished" and "re-reading". The stamp, the gray, the wash and any full-color re-ink image copy are `aria-hidden` or `alt=""`, so each cover keeps exactly one named image. axe must find no new violation. Faded fills sit below 3:1 on purpose; the shape comes from `spine-edge` and the state from the label strip and the name.
- **Motion:** nothing animates on load, and a finish never replays (reload, another tab, a revisit, or a failed `sequences` view all draw it faded at once). Under reduced motion everything lands faded at once.
- **Stored data:** nothing stored changes. There is no new field, intent or migration, `schemaVersion` stays 7, and the golden files are byte-identical.
- **Releasable after each story:** after 20.1, covers are still drawn as before, ribbon included. After 20.2, thumbnails are still drawn as before.
- **Tests:** existing tests change only where the epic's gate names them; the per-leaf detail is in `epic-20-test-leaves-2026-12-21.md`. Chromium reports a `color-mix()` background as `color(srgb r g b)`, never `rgb()`. Assert a faded fill against a probe element styled with the same `color-mix`, or from pixels. A new `rgb()` constant in `e2e/library.ts` must join `library-colors.spec.ts`'s map.
- **Out of scope:** a stamp on spines, segments or Card notes; any fade on Card notes; changes to the meter; a legend item for a re-ink; covers filling with color during a first reading; behavior seen only in Safari or Firefox.

## Technical Decisions

- **Two facts, sent by the server:** `finished` comes from `domain/sequences` `is_finished`, and `percent` (the current Reading's percent from `domain/progress`, `null` without one) is the same field `ShelfBook` has. The epic adds:
  - `finished` to `HomeMainBook`;
  - `finished` and `percent` to `HomeUpNext`, which gets no `spineColor`;
  - `percent` to `SequenceBook`;
  - a top-level `percent` to the `book` view, equal to `currentReading.percent`;
  - `percent` to `StatsFinish`. This is the Book's current Reading's percent, not the finish's, and the list passes `finished = true`.

  The new fields have no default, so they are required in OpenAPI. Add them in Python first, then run `api:gen`; never edit `schema.d.ts` by hand. The server never sends a look.
- **One derivation:** `lib/finishedLook(finished, percent)` returns faded (= finished), stamped (= finished, covers only) and a re-ink level (= `percent` when finished and above 0, otherwise none). No surface reads `role`, `currentPage`, `pagesRead` or Readings for the look. A segment's fill stays `pagesRead`, and its re-ink grows from the left. Only the finish moment overrides the derivation, and only on Home's slice and pane.
- **One fade:** the fade lives in `components/finished.module.css` as `color-mix(in srgb, var(--spine-color) …, var(--color-shelf-wall))`, by the one fade token (50%). Never use `opacity`, a `filter` on a fill, or a literal number in a component. Segments fade toward `shelf-wall` even on a `surface` card.
- **Tokens:** DESIGN.md's `components.finished` (`spine-fade` 50%, `cover-filter: grayscale(1)`, `cover-wash` 20% of `shelf-wall`, `reink-line: 2px solid spine-edge`) and `components.finished-stamp` (navy `#2F4A6D` ink on `spine-label-strip` paper, −12deg, plus the full and `mini-*` sizes). They are mirrored character for character in `tokens.css` as `--finished-*` and `--finished-stamp-*`, all in Story 20.1, and a new leaf pins them, because `app-shell.spec.ts`'s token check doesn't read `components`. The navy is a literal, not a `colors` primitive. No component hard-codes a fade, wash, rotation or the navy.
- **Covers (20.2, 20.3):** one layer, `components/FinishedCover`, used by `components/Cover`, `components/CoverThumb` and `pages/CatalogTiles`. It draws inside a frame that hugs the visible cover, with one treatment per kind:
  - picture: gray plus the wash; its re-ink is a full-color copy clipped below the level, with the line;
  - typeset: the faded fill, plate at full strength; its re-ink is full `spineColor` below the level;
  - placeholder: the stamp only;
  - failed load: falls back to the host's no-image cover and is treated as that kind.

  The host owns the load state and passes it in, and nothing is drawn over a picture until it has loaded. `Cover` gains the load state at both sizes in 20.2 but draws the finished look only at `main`; `thumb` gets it in 20.3.
- **Stamp:** `components/FinishedStamp` (`full` or `mini`) is an inline SVG. Its geometry (`viewBox`, rules, the word's `textLength`) is fixed in the component; its colors and font come from the tokens. It is `aria-hidden`, with `forced-color-adjust: none` on the `svg`, and is centered on the visible cover. Because the mini stamp scales as an SVG, the browser's minimum font size can't enlarge it. The ribbon is removed in the same story that first draws the stamp (20.2): its code, its CSS rules, its `--catalog-tile-ribbon-*` tokens and the comments that cite it.
- **Thumbnails (20.3):** the `img` (or the typeset box) stays the outermost 44×64 filled element, and the plate stays its first filled child. Test helpers find them by position.
- **Finish moment (20.1):** `useFinishPhase` in `lib/useFinishMoment` has the stages `from`, `filling`, `full`, `fading` and `settled`. One function maps a stage to what the spine and the segment show. A re-read fills from `fromReinkPercent`, which is captured when the last-page save is sent (from `mainBook.percent`) or taken from the Finish dialog's `book` view. It is carried in `Hold` and `FinishedState` beside `fromPage` and `fromPercent`; `fromPercent` is already 100 after a last-page save, so a re-read never uses it.
- **Agents:** tools return the views as they are, so the new fields flow through. Only `get_stats`'s description changes: Story 20.1's text replaces Story 17.1's in `agent/read_tools.py`, and the description test reads 20.1's line.
- **Forced colors:** a read spine keeps its own fill, faded and re-inked, with the re-ink line and the edge in `CanvasText`. Sequence segments stay `CanvasText`, so the fade has no effect on them. The stamp keeps `Canvas` paper with `CanvasText` rules and word. A typeset cover is `Canvas` with a `CanvasText` border, and a picture's gray and wash stay as drawn.

## UX & Interaction Patterns

- **Spine:** a finished spine is a solid fill faded 50% toward the theme's `shelf-wall`, with the read edge and the label strip. A re-read fills the open part below the label strip from the plank up to its percentage in full color, ending in `reink-line`, and carries the Main or paused marker.
- **Cover:** gray plus a 20% `shelf-wall` wash, with the hairline kept. A typeset cover fades like a spine. The stamp sits centered and turned −12deg, above the wash and the re-ink, and the same in both themes; on a short, wide tile it may overhang. A re-read cover shows full color below the percentage (0% at the bottom edge) and gray above, with the line across the visible cover's width. Tiles keep the reading bar and the favourite star, at top left above the stamp and wash. Tab order is still the tile link, then its star.
- **Finish moment:** the spine fills to the top in full color over about 600 ms ease-out, with the ring. The ring holds about 600 ms, then fades over about 600 ms, and the spine fades with it to the finished fade. The segment in Home's Sequence pane fills left to right in step. A re-read fills its re-ink instead, and its header line reads "Finished *X* again." with the meter unchanged. While the `sequences` view loads, a first finish waits as an outline filled to its start, and a re-read waits faded and re-inked at `fromReinkPercent`. Spine and segment play together once both views have settled. Covers don't move; they are gray wherever they are next drawn.

## Cross-Story Dependencies

- 20.1 ships the shared base: the view facts, `lib/finishedLook`, `finished.module.css` and every `--finished-*` and `--finished-stamp-*` token. 20.2 and 20.3 only read them and add no input to spines or the finish moment.
- `components/Cover` is shared: 20.2 adds the load state and placeholder fallback at both sizes, and 20.3 adds the `thumb` finished look and the mini stamp. The ATDD for 20.2 and 20.3 must re-read the earlier stories' leaves for the cover hosts they touch.
- The finish moment changes with the first story that fades a spine or segment on Home (20.1).
