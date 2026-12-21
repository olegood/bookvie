---
title: Finished books fade — plan
status: agreed
created: 2026-12-21
source: party-mode session (Mary, John, Sally, Winston, Amelia, Murat) with Oleg
idea: Oleg, 2026-12-21 → "I want to see finished books grayed and with a rectangle stamp "Finished" banked on them (over cover)"
mockups: https://claude.ai/artifact/DFu9fh3YURDVtzZ3cSR2uh (Sally; Oleg's calls on ink, fade and Stats applied 2026-12-21)
---

# Finished books fade — plan

Finished Books step back so the eye goes to what's left to read. Finished spines fade, picture covers go gray, and a tilted FINISHED stamp sits on every finished cover. Re-reading a finished Book brings its color back up to the reading percentage.

This reverses the founding image in DESIGN.md ("A finished book has its color; an unread book is an outline waiting to be colored in"). The reward is no longer more color on the shelf: it is the shrinking set of Books still waiting.

## 1. What already exists

- **DESIGN.md → Brand & Style** says a finished book has its color and uncovering the library "one spine at a time, is the visible reward".
- **DESIGN.md → Do/Don't** says "Show a tile's cover as is, with status by ribbon and bar" and Don't "Dim, desaturate, crop or tint covers to show status". It also says read spine fills are identical in both themes, and Don't "Red, orange, warning icons, or alarm styling anywhere".
- **Catalog tiles mark a finished Book with the ribbon** (`CatalogTiles.tsx`, `CatalogTiles.module.css`, `--catalog-tile-ribbon-*` in `tokens.css`). The favourite star sits at the top left, opposite it.
- **Covers render in** `CatalogTiles.tsx`, `BookDetailPage.tsx`, `StatsFinishedList.tsx`, `MainBookCard.tsx`, `UpNextPane.tsx`, `SequenceList.tsx` and `CoverThumb.tsx` (Amelia). A Book without an image gets a typeset cover filled with its spine color.
- **Read state is a separate part of the Book state** (EXPERIENCE.md → Book states: "read-ever"). A re-read today keeps the full-color spine and gets the Main marker.
- **Change color** (`ChangeColor.tsx`, `SwatchRow.tsx`, curated colors, From cover) exists to pick a finished spine's color.
- **Accessible names already carry the status** ("…, finished"), so no new text is needed for screen readers.

## 2. Decisions

| # | Decision | Why |
|---|---|---|
| D1 | **Finished Books fade.** The job is to make the unread Books stand out, not to celebrate the finished ones. | Oleg: "Fade". John: gray answers "step back", the stamp answers "trophy"; Oleg picked step back. |
| D2 | **Everywhere a finished Book's cover or spine appears:** Bookcase, List, Tiles, Book detail, Home (Main book card, Up next), Sequences (cards and segments) and the Stats finished list. | Oleg: "everywhere", and "faded too for consistency" for Stats, over Mary's "trophy shelf" objection. |
| D3 | **A finished spine fades 50% toward the wall color of the current theme.** It keeps its hue. The label strip, the title and `spine-edge` stay at full strength. | Oleg: "Spines paler". Sally: sun-faded, not gray, so Change color still matters. Winston: toward the wall, so in dark mode a faded spine sinks rather than glows. 50% is the room's pick (Oleg: "you choose"), from Murat's measurements in §4. |
| D4 | **A picture cover of a finished Book is grayscale with a light wall-colored wash** (about 20% in the mockup). | Oleg's original ask: "grayed". |
| D5 | **A typeset cover (no image) fades like a spine,** 50% toward the wall, with its plate at full strength. | Sally: a typeset cover is a wide spine; graying it would make it look unlike its own spine. |
| D6 | **The FINISHED stamp:** a rectangle tilted about −12°, on its own paper ground (`spine-label-strip`, #FBF8F1), with a double rule and the word FINISHED in heavy, letter-spaced capitals. Ink is **navy #2F4A6D** (8.5:1 on the paper). It sits over the middle of the visible cover, above the wash and the re-ink, and is `aria-hidden`. | Oleg: rectangle stamp; ink "Navy" (red would break the no-red rule). Murat: text never sits straight on a cover, so the stamp brings its own paper. |
| D7 | **The stamp means read-ever:** it shows on every Book with a finished Reading, including one being re-read. | Oleg: re-reads are "both" faded and stamped. Amelia: this matches the read-ever part of the Book state. |
| D8 | **Re-ink:** while a finished Book has an unfinished Reading (Main or paused), its full color returns up to the reading percentage. A spine fills from the bottom, as a never-read Main spine fills its outline today, with the fill line in `spine-edge`. A cover shows full color below the line and gray above it. | Winston's idea; Oleg: "yes". Sally: covers fill bottom-up. |
| D9 | **The finished ribbon is retired.** Tiles keep the reading bar and the favourite star. | Oleg: "Retire". Sally: one finished mark, not three. |
| D10 | **The stamp shows at every size,** the 40px Stats thumbnails included, as a miniature. | Oleg: "stamp anyway", over Sally's proposal to leave it off where the word can't be read. |
| D11 | **Change color still works** for finished Books, and its swatches show the full color. The fade is applied on top. | Amelia: the reason for paler over gray. Write it down so no one "simplifies" it later. |

### Defaults filled in while writing

These weren't discussed in the session. Oleg can veto any of them.

| # | Default | Why |
|---|---|---|
| D12 | Accessible names don't change. | They already say "finished" and "re-reading". |
| D13 | In forced colors, the stamp draws its rules and word in `CanvasText` on `Canvas`, with `forced-color-adjust: none`, like the ribbon did. ~~Read spines already draw in `CanvasText` there, so the fade has no effect in forced colors.~~ Corrected 2026-12-21 (Oleg, Epic 20 planning): a read spine keeps its own fill in forced colors, as built since Epic 1, so it shows faded and re-inked there too; sequence segments draw in `CanvasText`, so the fade has no effect on them (DESIGN.md → Colors → Forced colors; UX-DR164). | Murat: filters can vanish in forced colors; the stamp must not. |
| D14 | One fade token (50%) and one cover-wash token, mirrored in `tokens.css`. | Murat: one number to measure and to change. |
| D15 | The Bookcase's "X of Y finished" meter is unchanged. | Out of scope. |

## 3. Spec changes (for bmad-ux)

Record each as a deliberate reversal, with its reason, so a later review doesn't flag it as a bug (Winston):

1. **DESIGN.md → Brand & Style:** the bookcase image. Finished Books fade, the unread stand out, and re-reading inks a Book back in.
2. **DESIGN.md → Do/Don't:** replace "Show a tile's cover as is, with status by ribbon and bar" and the Don't on dimming covers with the fade and the stamp.
3. **DESIGN.md:** finished read fills are no longer identical in both themes (they fade toward each theme's wall). The label strip stays identical.
4. **DESIGN.md → Catalog tile:** remove the finished ribbon and its tokens. Add the stamp component and its tokens.
5. **EXPERIENCE.md → Book states:** the Spine column for finished states becomes "Faded" and "Faded, re-inked to %". Status marks on tiles: the stamp replaces the ribbon.
6. **DESIGN.md → Sequence bar:** a finished segment is drawn faded.
7. **The contrast table and the forced-colors rules** gain the faded fill, the stamp and the cover wash.

## 4. Measurements (Murat)

The lowest contrast, over the eight curated spine colors, between a faded finished spine fill and an unread spine fill:

| Fade toward the wall | Light | Dark |
|---|---|---|
| 45% | 1.92:1 | 1.64:1 |
| 55% | 1.75:1 | 1.46:1 |
| 65% | 1.60:1 | 1.30:1 |

None of these needs 3:1. The shape is carried by `spine-edge`, which is unchanged and at least 3:1 against the wall. The state is also carried by the label strip (read spines only), the unread outline and the accessible name. At 50% a finished spine stays clearly paler without merging with unread outlines in dark mode. Navy on the stamp's paper is 8.5:1.

## 5. Open for the epic

- **Story cut:** John counts at least three (spines and re-ink; covers and stamp; the spec reversal and tokens). Amelia says two. Settle it in bmad-create-epics-and-stories.
- **Mockups:** approve as drawn in bmad-ux. The canvas has sliders for the fade, the wash and the re-ink percentage.
