---
title: Epic 20 (FR-33) - existing test leaves the epic changes
created: 2026-12-21
source: read-only surveys of master 5639762 for bmad-create-epics-and-stories step 2 (Epic 15 retro item 104, Epic 16 retro item 110, Epic 17 retro item 113, Epic 18 retro item 120)
---

# Epic 20 - existing test leaves the epic changes

The Epic 20 gate in `epics.md` names these leaves; this file keeps the detail. Line numbers are at `5639762`.

- **Probe, 2026-12-21:** Chromium reports a `color-mix()` background as `color(srgb r g b)` with 0-1 floats (for example `color(srgb 0.582353 0.701961 0.762745)`), never `rgb()`, and a `color-mix()` with an undefined variable as `rgba(0, 0, 0, 0)`. Pitfall 1 below is confirmed.
- **Forced colors (Oleg, 2026-12-21):** a read spine keeps its own fill, as built since Epic 1, so `finish-moment.spec.ts:457` asserts the faded fill; sequence segments stay `CanvasText`. DESIGN.md is corrected to match (pitfall 7 below is settled).
- **`Cover` (Story 20.2 and 20.3):** 20.2 gives `components/Cover` its load state at both sizes but draws the finished look only at `main`; the `thumb` size gets it with the mini stamp in 20.3.

## Epic 20 (FR-33): frontend test leaves that pin behavior the epic changes

Read-only survey of `frontend/e2e/`, `frontend/src/**/*.test.ts(x)` and `frontend/scripts/*.test.mjs` on master (5639762), 2026-12-21.
Every file below was opened. Line numbers: the leaf's `test(` line, then the asserting line(s) in brackets.
"Must edit" means the leaf fails, or keeps pinning today's behavior, once the story lands. "Watch" means it should pass, but only if the implementation takes a particular shape (the reason is given).

---

### Cross-cutting pitfalls (read first)

1. **The computed form of `color-mix()`.** Chromium reports `getComputedStyle(...).backgroundColor` of a `color-mix(in srgb, …)` value as `color(srgb r g b)` with 0–1 floats, not `rgb(r, g, b)`. I'm fairly sure of this but didn't run it; check it with a probe in the first ATDD. It breaks:
   - every `toHaveCSS('background-color', 'rgb(…)')` on a faded fill;
   - `rgbOf()` in `tile-marks.ts:22`, which throws on anything but `rgb()`;
   - every `/\d+/g` parser: `home-slice.spec.ts:55` `rgb()`, `catalog-tile-marks.spec.ts:398`, `catalog-typeset-covers.spec.ts:67`.

   Assert a faded fill from pixels, or compare it with a probe element styled with the same `color-mix`.
2. **Exact-color fill finders read a faded segment as empty.** `sequence-bar.ts` `segmentsOf` (l.97), `fillsOf` (l.143) and `paintOf` (l.170) find a segment's fill by the Book's *exact* Spine color. So do `recordPaneFrames` (`home-sequence-follow-ups.spec.ts:84`, `fill` and `solid`) and `stats.ts` `thumbnailLook` / `typeset-covers.ts` `typesetOf` (`sideFill`). A faded finished segment or cover reads as fill 0 / "not that color".
3. **Motion recorders count the new fade.**
   - `finish-moment.ts` `isFill` (l.208) treats ANY non-ring property on the finished spine as the fill. The fade (a background or color transition as the ring goes) will count as a second "fill".
   - `sequence-bar.ts` `recordSegmentMotion` (l.256) records every transition in a segment, so the segment's fade is a second motion.
   - `recordFillScrollY` (`finish-moment.ts:166`) watches `height` only, so it is unaffected unless the fade animates `height`. But a re-read now fills its re-ink, which is a `height` transition, so `spineFills` is no longer `[]` for a re-read.
4. **Polls that stop too early.** `expect.poll(async () => (await segmentMotions(page)).length).toBe(1)` stops at the first 1. Leaves that then count again after the ring has gone see 2. Leaves that count right away see 1 or 2 depending on timing (about 1.2 s after the fill starts), so they become flaky.
5. **The stamp's word is a DOM text node.** `<svg aria-hidden><text>FINISHED</text></svg>` is in `textContent` and in TreeWalkers. It breaks:
   - `typeset-covers.ts` `boxFacts` `texts` (l.170): every `texts` equality and every "every text inside the plate" loop;
   - the "title = second-to-last text leaf" heuristics (`catalog-tile-marks.spec.ts:222`, `catalog-tiles-automate.spec.ts:442`);
   - Playwright's non-exact `getByText('finished')`, which is case-insensitive. No current leaf does this inside a cover; `bookcase.spec.ts:206` `getByText(/^finished$/i)` is safe only because the Bookcase view has no covers.

   `toContainText('finished')` is case-sensitive, so it is safe. `catalog-typeset-covers-automate.spec.ts`'s `LARGE_TEXT` rule (`a > [aria-hidden="true"] * { font-size: 120px !important }`) would also hit the stamp's SVG `<text>` (see 20.2).
6. **The stamp's paper is `spine-label-strip`, the plate's color.** `typesetOf` finds the plate as the first run of strip color down a column 13px in from the box's left, and the centered, rotated full stamp crosses that column. Its `plate` (and `catalog-tile-marks` `inOrder(... SPINE_LABEL_STRIP ...)`) can lock onto the stamp.
7. **Forced colors: the spec and the code disagree today.**
   - DESIGN.md → Forced colors (l.891, l.905) says read spine fills are `CanvasText`, "so the fade has no effect".
   - `Bookcase.module.css:489-494` gives `.read` `forced-color-adjust: none` and keeps `background: var(--spine-color)`.
   - `finish-moment.spec.ts:457` pins that the read spine "keeps its own color" under forced colors.

   Once `.read` becomes `color-mix(...)`, it is faded under forced colors too unless 20.1 overrides it. That needs a decision: either the leaf asserts faded, or `CanvasText` per DESIGN.md. Sequence segments already use `CanvasText` (`SequenceBar.module.css` forced block), so `sequence-bar.spec.ts` AC-15's forced half is unaffected.
8. **No tests exist for:**
   - `useFinishMoment` / `useFinishPhase` (unit), and no `HomePage` tests at all. There is no `*.test.tsx` in `src/`.
   - The List glyph, the Spine popover glyph, the legend's "finished" swatch, and Book detail's status-line glyph (e2e). The only legend leaves (`book-states.spec.ts:329/:376`, `favourite-star.spec.ts` legend) check the up next, waiting and favourite swatches and the item texts.

   All of these need NEW leaves, not edits.

---

### Story 20.1: spines, segments, the finish moment, view fields, tokens

#### Unit (`src/**/*.test.ts`): compile breaks once the fields are required

| Leaf | Now | Must become |
|---|---|---|
| `src/api/views.test.ts:126` `const dune: BookDetailView = {…}` (used by `describe('the book view')` l.177-206) | Literal without top-level `percent` | Add `percent: null` (`tsc -b` fails otherwise). Assertions unchanged. |
| `src/lib/sequences.test.ts:33` `book()` factory returning `SequenceBook` (used by every `describe` in the file) | No `percent` | Add `percent: null` (or a value). Assertions unchanged. |

Unaffected: `views.test.ts:28` `HomeView` literal (`mainBook: null`, `upNext: null`). `markFinished.test.ts:6` casts through `unknown`. `stats.test.ts`, `startReading.test.ts`, `setUpNext.test.ts` and `slice.test.ts` use partial structural objects or none.

#### E2E: static spines

| Leaf | Now | Must become |
|---|---|---|
| `bookcase.spec.ts:87` AC-3 [l.120] | Finished Dune's spine `fill` = `PALE_YELLOW.rgb` exactly ("read in exact color") | Faded `color-mix(PALE_YELLOW 50%, SHELF_WALL)`. Edge, strip and label stay full (l.121-125 unchanged). Rename. |
| `bookcase-details.spec.ts:151` AC-3 [l.160-164] | Finished `#111111` and `#FFFFFF` spines `toHaveCSS('background-color', exact)` | Faded toward the wall. Or move "shown exactly" to an unfinished or re-ink surface; the epic keeps exactness only for full-strength draws. |
| `book-detail.spec.ts:415` CAT-E2E-007 [l.455] | After a back-fill finish plus Clay, the Catalog spine is `CLAY.rgb` | Faded Clay. The Edit panel's Spine color value (l.431/446) stays full (AR110). |
| `spine-popover.spec.ts:249` AC-4 [l.272] | Finished Dune's spine `toHaveCSS(bg, TEAL)` after the swatch pick | Faded teal. The swatch `aria-pressed` assertions stay (Change color shows full colors, UX-DR163). |
| `spine-popover.spec.ts:300` AC-5 [l.323] | Finished Dune's spine `toHaveCSS(bg, SAGE)` | Faded sage. |
| `home-slice.spec.ts:268` AC-4 [l.293-296] | "A re-read Main book keeps its full-color spine": `measureFill` ≥ the whole area, no line, plus the marker | Faded above, full color from the plank to 12% (40/330), then the 2px `reink-line`, plus the marker. Rename. The `measureFill`/`fillStyle` helpers work for the re-ink (`fillStyle` finds the absolutely placed 2px-top child). |
| `sequence-bar.spec.ts:76` AC-1 [l.103-108] | `ground` (finished) and `ownership` (finished, re-read paused at p.50/380): `color ≥ width-4`, `edge` both ends | `ground`: faded fill (exact-color count 0), `edge` both ends, `empty: 0`. `ownership`: full color to about 13% from the left, ending in `reink-line`, faded beyond, `edge` both ends. `paintOf` needs a faded-color input or a new measure. |
| `sequence-bar.spec.ts:314` AC-15 [l.364-367] | `paint.map(color > 0)` = `[true, true, true, true, false]` in light and dark, card, open sequence and Home's pane | `ground` → `false` (faded), or pass faded colors to `paintOf`. Dark: faded toward the dark wall even on a `surface` card (UX-DR160). The forced half (l.395-410, finished = `CanvasText` full) is unchanged. |

#### E2E: the finish moment (`finish-moment*.spec.ts`)

The helper `finish-moment.ts:208` `isFill` needs splitting into fill (`height`) and fade (background or color). Otherwise every "one fill" count below counts the fade.

| Leaf | Now | Must become |
|---|---|---|
| `finish-moment.spec.ts:87` AC-1 [l.113] | After the ring goes: `toHaveCSS(bg, SPINE_COLOR.rgb)` ("stays solid in its color") | Ends faded. Optionally pin the fade's motion beside the ring's fade. |
| `finish-moment.spec.ts:197` AC-3 [l.212, l.213] | Re-read: `isFill` = `[]` ("plays only the ring"), then bg full | The re-ink fills from `fromReinkPercent` (300/330 ≈ 91%) to the top in full color with the ring, then fades. Assert one `height` fill starting at about 91% of the body (`fillStart`), and a faded end. Rename. |
| `finish-moment.spec.ts:223` AC-4 reduced [l.244] | `toHaveCSS(bg, SPINE_COLOR.rgb)`, instant | Lands faded at once: no motion, bg faded. |
| `finish-moment.spec.ts:375` scroll order [l.398] | Ends `SPINE_COLOR` | Ends faded. `fills` (`height` only, l.404) unchanged. |
| `finish-moment.spec.ts:416` Story 18.2 AC-13 [l.450] | Ends `SPINE_COLOR` | Ends faded. |
| `finish-moment.spec.ts:457` forced colors [l.473] | "The finished spine keeps its own color" = `SPINE_COLOR` | Decide (pitfall 7): faded, or `CanvasText` per DESIGN.md. |
| `finish-moment.spec.ts:563` re-read, stray scrollend [l.593] | "A re-read plays the ring only: no fill" (`isFill` `[]`) | The re-ink fill starts once the scroll has come to rest, like the ring. Assert one `height` fill. |
| `finish-moment-follow-ups.spec.ts:58` dark [l.72] | Ends `SPINE_COLOR` | Ends faded toward the dark wall `#1E201C`. |
| `finish-moment-follow-ups.spec.ts:107` couldn't-save then retry [l.143] | `motions.filter(isFill)` `toHaveLength(1)` after the ring goes | The fade is a second non-ring motion: count `height` fills only, or 1 fill and 1 fade. |
| `finish-moment-follow-ups.spec.ts:150` re-read from Book detail [l.160, l.165] | `isFill` `[]`, ends `SPINE_COLOR` | The re-ink fills from the `book` view's percent, then fades. Ends faded. |
| `finish-moment-follow-ups.spec.ts:192` paused clock [l.224-229] | The fill ends on `height` `transitionend` alone. `--percent` becomes `''` and bg = `SPINE_COLOR` while the clock is paused | Rethink. With stages `filling → full (hold about 600ms) → fading → settled`, the hold and the fade are likely timer- or ring-driven, and the paused clock stops them. Pin only that `filling → full` happens on `transitionend`, with the end state checked after resuming the clock. `--percent` emptying may no longer mean "done". |

#### E2E: the finish in Home's Sequence pane (`home-sequence*.spec.ts`)

| Leaf | Now | Must become |
|---|---|---|
| `home-sequence.spec.ts:175` AC-8 [l.203, l.212] | Segment fill > 0.97 (poll), then `segmentMotions` `toHaveLength(1)` at the end | Fill to full, then fade in step with the ring. Count fill (`width`) plus fade, or filter by property, and assert a faded end. As written, l.212 passes or fails on timing. |
| `home-sequence.spec.ts:254` AC-10 [l.278-280] | Last page saved earlier: "only the edge changes", paint FULL, `segmentMotions` `[]` | The full segment still fades with the ring (AR107), so a fade motion is expected. `[]` holds only if read before about 1.2 s. Pin the fade. |
| `home-sequence.spec.ts:283` AC-11 [l.294, l.310-311] | Reduced: fill > 0.97 (exact color). Re-read: `segmentMotions` `[]` and `spineFills` `[]` ("plays only the spine's ring") | Reduced: lands faded at once, so the exact-color fill reads 0. Re-read (at p.372/400): the spine's re-ink and the segment's re-ink fill from 93% with the ring, then fade. Rename. |
| `home-sequence.spec.ts:314` AC-12 [l.334, l.353] | l.334 `not.toHaveCSS(bg, RUST)` while waiting. l.353: after "the spine alone", `toHaveCSS(bg, RUST)` | l.353: faded end. l.334 becomes vacuous (never RUST); replace it with "outline filled to its start" (UX-DR AR107 waiting rule). |
| `home-sequence.spec.ts:358` AC-13 ×3 [l.393] | `segmentMotions` `toHaveLength(how === 'reload' ? 0 : 1)` after leaving or starting | 2 when the fade ran before the visit ended (a timing race). Count fills by property. |
| `home-sequence.spec.ts:397` AC-14 [l.424] | Paused HOOD finished from Book detail: its segment fill > 0.97 | HOOD is finished, so its segment is faded and the exact-color fill reads 0. Assert faded. |
| `home-sequence-follow-ups.spec.ts:156` Side read at last page [l.192-195] | After Done, pane frames never show `fill < 0.97` | After the finish the segment is faded (the exact-color fill is 0 in `recordPaneFrames`), so the filter is non-empty. Rework the frame predicate (full-or-faded). |
| `home-sequence-follow-ups.spec.ts:200` [l.212, l.219-221] | Last frame fill > 0.97, fills monotonic | The fade makes the fill drop to 0 at the end, so the sort check breaks. Stop the monotonic check at the fade, or track faded separately. |
| `home-sequence-follow-ups.spec.ts:226` ×2 (`succeeds`, `fails`) refetch during the fill [l.268] | `segmentMotions` `toHaveLength(1)` at the end | The fade adds one. (`running` = `['width']` at l.260 is fine.) |
| `home-sequence-follow-ups.spec.ts:437` [l.458] | `toHaveLength(1)` after another tab starts a Book | The fade may have been recorded (a race). |
| `home-sequence-follow-ups.spec.ts:462` ×2 (`no-preference`, `reduce`) late sequences view [l.477, l.482, l.485] | Spine ends `RUST`. Reduced: `[[], []]` | Faded end. Reduced: still `[[], []]`, but bg faded. l.477 becomes vacuous. |
| `home-sequence-follow-ups.spec.ts:511` re-read waits [l.518, l.528] | Re-read spine bg = `RUST` while waiting. `[segmentMotions, spineFills]` = `[[], []]` ("only its ring waits") | While waiting: faded, re-inked at 93%. After release: both re-inks fill, then fade. Rename. |
| `home-sequence-follow-ups.spec.ts:532` reduced [l.543-561] | `looks` = `['part false', 'full true']`, `[[true, true]]` | Lands faded at once: exact-color `fill` 0 and `solid` false. Redefine `recordPaneFrames` (for example, a "faded" state). |
| `home-sequence-follow-ups.spec.ts:564` Home pressed [l.582-583] | `segmentMotions` 1, `spineFills` 1 | The fade adds a segment motion (`spineFills` stays 1, since it counts `height` only). |
| `home-sequence-follow-ups.spec.ts:622` retro 125 AC-1 [l.653] | After the ring goes: `segmentMotions` `toHaveLength(1)` | 2 (fill plus fade). Deterministic. |
| `home-sequence-follow-ups.spec.ts:659` [l.671, l.680] | Last frame > 0.97, monotonic | Same as `:200`. |
| `home-sequence-follow-ups.spec.ts:686` retro 125 AC-2 [l.714, l.724] | `toHaveLength(1)` twice | The fade is recorded by then: 2. |
| `home-sequence-automate.spec.ts:80` [l.104] | `fills` `toHaveLength(1)` after paint FULL | A race with the fade. Filter `width`. |
| `home-sequence-automate.spec.ts:108` p.0 [l.125] | Same | Same. |
| `home-sequence-automate.spec.ts:130` AC-10 after Cancel [l.151] | `segmentMotions` `[]` after Done ("only the edge changes") | The fade is expected. As written it passes only by reading early. |
| `home-sequence-automate.spec.ts:155` AC-16 [l.186] | `toHaveLength(1)` after two refetch rounds | 2. |

#### 20.1 watch list (should pass; the reason it might not)

- `home-sequence-follow-ups.spec.ts:346` [l.358-359]: "a re-read's segment stays full with the finished edge" still passes (`color > 0` via the 93% re-ink, `edge`, `empty: 0`), but for a weaker reason. Rename it and pin the re-ink at about 0.93 with faded beyond.
- `home-sequence-follow-ups.spec.ts:383` [l.405], `:754` [l.770, l.778], `home-sequence-automate.spec.ts:224` [`[[], []]` l.240]: a finish seen without a visit (failed or late view, another tab) must draw the segment faded with **no** transition. A `transition: background-color` on `.finished` that fires on a class change would be recorded.
- `home-sequence-follow-ups.spec.ts:408` [l.422 poll toBe(1)], `:729` [l.739 poll toBe(1)]: the poll stops at 1 before the fade. Fine, but don't add a later count.
- `finish-moment.spec.ts:125` AC-2, `:329`, `finish-moment-follow-ups.spec.ts:79`: `resetMotion` comes after `ringed` turns false, then "nothing replays". The fade must be over by the time the ring is gone (UX-DR161 fades them together), or its tail is recorded as a replay.
- Unchanged: `finish-moment.spec.ts:255` AC-5 (fill count > 0, `body innerText` has no "!"), `:302` cached view (`fillStart` ≈ body), `:486`, `:528` (`fillScrollY` counts `height` only), `finish-moment-follow-ups.spec.ts:171`, `:239`.
- `bookcase.spec.ts:440` AC-11 (read ≠ unread fill in both themes and forced colors, axe): faded vs unread still differ (1.83 / 1.55). Passes.
- `bookcase-details.spec.ts:115` AC-3 6px band [l.140-148]: assumes the label strip is the spine button's *only* painted descendant. It breaks if the fade or re-ink is drawn by a child element rather than the button's own background.
- `bookcase-details.spec.ts:386` dark: no read-fill assertion. Passes.
- `home-slice.spec.ts:241`, `:408`, `:425`, `:514`, `:616`, `:639`: never-finished Main fills, unchanged. But the re-ink must not reuse `.main`'s unread body and outline, or `:241`'s `near(fill.above, UNREAD_FILL)` logic changes for re-reads only.
- `app-shell.spec.ts:242` AC-14 "nothing animates on load" seeds a finished Dune and visits Home, Tiles, List, Book detail and Stats. No fade, re-ink or cover-load transition may run on first render (this applies to 20.2 and 20.3 too).
- `home-recency.spec.ts:~600` (forced-colors axe on Home's Bookcase): passes if forced colors stay as DESIGN.md says.
- `spine-popover.spec.ts:387` AC-4 [l.409, l.421]: compares the spine's bg before and after with itself (both faded), so it still passes, but no longer proves the From cover color.

---

### Story 20.2: big covers (Catalog tiles, Book detail, Main book card), ribbon retired, `Cover` load state

#### Helpers that change with it

- `e2e/tile-marks.ts`: `RIBBON` (l.47), `TileLook.ribbon*`/`aboveRibbon`/`aboveApex`/`notch`/`scan*` (l.76-95), and `lookOf`'s ribbon sampling (l.131-216). `marksOf` (l.247) returns `{ ribbon, bar }`. Retire these and add a stamp and gray check.
- `e2e/typeset-covers.ts`: imports `RIBBON`. `TypesetLook.belowRibbon` (l.253-254, l.266, l.275). `sideFill` is compared with the exact color everywhere. `boxFacts.texts` will include the stamp's `FINISHED` (pitfall 5). `plate` detection can catch the stamp's paper (pitfall 6). The comment at l.61 says "and the ribbon".

#### `catalog-tile-marks.spec.ts`: 10 leaves

| Leaf | Now | Must become |
|---|---|---|
| `:141` AC-1 | The finished tile carries a ribbon in its spine color, hanging from the visible cover's top (wide cover; typeset Good Omens) | The FINISHED stamp, centered on the visible cover, plus the gray (`grayscale(1)`) and the 20% `shelf-wall` wash. On a typeset cover: faded fill, plate full, stamp. |
| `:240` AC-3 | A re-read shows ribbon plus bar | Stamp, re-ink (full color below 12%, `reink-line`) and the bar at 12%. |
| `:260` AC-4 [l.272-284] | `marks` map `{ ribbon, bar }` per tile | `{ stamp, bar }` (plus gray). |
| `:295` AC-5 | The ribbon and bar are `aria-hidden` and the status is in the name | The stamp SVG and bar are `aria-hidden`; the `img` keeps `alt=""`; names unchanged. |
| `:354` AC-6 dark | The ribbon is the same spine color in dark, and its halo | Stamp the same in both themes; the wash uses the dark wall. |
| `:382` AC-7 forced colors | The ribbon is `CanvasText` with a `Canvas` halo. The bar is in `CanvasText`/`Canvas`. Hairline. | The stamp `forced-color-adjust: none`: paper `Canvas`, rules and word `CanvasText`. Gray and wash stay as drawn. The bar part (l.410-440) and the hairline (l.443-445) are unchanged. |
| `:492` spec matrix AC-1 | No ribbon while the cover loads; it appears with the cover; the box doesn't move | No stamp and no gray while loading; they appear with the cover (UX-DR155). |
| `:527` | A broken cover file gets the ribbon at the box's top | Broken picture → typeset cover, faded, stamped. |
| `:585` | Narrow cover: the ribbon stays inside the cover's left edge | The stamp may overhang a short or wide cover (UX-DR155). New geometry. |
| `:613` [l.664] | Villette (finished, tall cover) `marksOf(...).ribbon` true | Stamp present. The geometry part (l.651-663) is unchanged. |

Watch: `:179` AC-2 [l.212-222] picks each caption's title as "the second-to-last text leaf in the link". The stamp's `<text>` is a leaf (Bleak House, Dune and Good Omens are finished), so this holds only if the stamp comes before the caption in DOM order. `:551` (bar only): unchanged.

#### `catalog-tile-marks-automate.spec.ts`: 7 leaves

| Leaf | Now | Must become |
|---|---|---|
| `:133` AC-1 | After a cover change, the ribbon hangs from the new cover | The stamp and gray follow the new cover. |
| `:188` AC-1 | Ribbon 16px with a left leg, notch apex 18px | Delete, or replace with the stamp's geometry (fixed `viewBox`, `rotate(-12deg)`, centered). |
| `:253` XUI-E2E-002 | From another context: the bar follows the page, the ribbon follows the new spine color | Bar unchanged. On a picture cover the color change no longer shows on the tile (gray); on a typeset cover the faded fill follows the new color. |
| `:305` AC-2 | Up next paused: `{ ribbon: false, bar: true }` | `{ stamp: false, bar: true }` (helper rename). |
| `:321` AC-3 | Re-read as Main: ribbon plus bar, and the ribbon on the typeset cover's top | Stamp plus re-ink at 12% plus bar. |
| `:343` AC-4 | Map of `{ ribbon, bar }` | Map of `{ stamp, bar }`. |
| `:385` AC-1 | The focus ring and the highlight ring run around the box with the ribbon on it, without clipping it (`ringed` has `ribbonTop`/`ribbon`) | Rings around the box with the stamp, and the stamp not clipped. |

Unchanged: `:228` (not finished).

#### `catalog-typeset-covers.spec.ts`: 6 leaves

| Leaf | Now | Must become |
|---|---|---|
| `:81` AC-1 | Good Omens `sideFill` = exact OLIVE. `texts` = `['Good Omens', 'Terry Pratchett']`. Ribbon order and `belowRibbon` (l.122-126). Jekyll's texts inside the plate. | Faded OLIVE. `texts` gains `FINISHED` unless excluded. The stamp replaces the ribbon checks. The plate stays full strength at a 34px top. Rename ("clear of the ribbon"). |
| `:184` AC-3 | Middlemarch (finished, broken file) is exact RED with `texts` = `[title, author]`. Bleak House (finished, loaded) `texts` = `[]`. | Faded RED. `texts` include the stamp. Bleak House `texts` = `['FINISHED']`, or filter SVG. |
| `:223` AC-4 | Dark: Good Omens `sideFill` = OLIVE and `texts` colors = 2× `SPINE_LABEL`. Forced: `texts` colors = 2× `canvasText`. | Dark: faded toward the dark wall. The stamp text (navy, or `CanvasText` under forced colors) adds a third entry. |
| `:270` AC-5 [l.287-298] | The tile probe `'typeset'` = `sideFill` near the exact OLIVE | Faded, so it reads `'placeholder'`; the probe needs the faded color. The placeholder sizes are unchanged. Book detail for Good Omens is now a stamped placeholder (role and size unchanged). |
| `:314` loading | Bleak House loaded: `texts` = `[]` | The stamp text is present after load (it must be absent while loading: `backgrounds` = `[]`, `texts` = `[]`, as now). |
| `:351` empty author | `texts` = `['Good Omens']`, every text inside the plate | Plus `FINISHED`, which is outside the plate. |

Unchanged: `:143` AC-2 (unread Kindred, Nostromo, Emma).

#### `catalog-typeset-covers-automate.spec.ts`: 7 leaves (every one seeds a finished Book)

| Leaf | Now | Must become |
|---|---|---|
| `:107` text spacing | `readTypeset(OLIVE)` (exact `sideFill`), `look.texts` `toHaveLength(2)` for Good Omens and Jekyll | Faded. 3 texts, or filter the stamp. |
| `:149` larger font | `readTypeset` poll. `LARGE_TEXT` sets every `a > [aria-hidden] *` to 120px, which now includes the stamp's SVG `<text>` | Faded probe. Decide whether the stamp is exempt (UX-DR156 says the SVG scales with the thumbnail, but an `!important` user rule on `text` still applies). `hitsBelowBox` and the `aboveBar` pixels may catch an enlarged stamp word. |
| `:192` network failure | Bleak House → typeset, exact PURPLE, `texts` = 2 | Faded PURPLE. Stamp text. |
| `:217` Remove cover | Before: `texts` = `[]` (finished Bleak House with a cover). After: exact PURPLE plus 2 texts. | Before: the stamp text. After: faded plus the stamp text. |
| `:249` Change color | `readTypeset(TEAL)` exact. l.271 `near(sideFill, OLIVE)` false | Faded TEAL. l.271 would pass for the wrong reason (it is faded anyway). |
| `:279` Mark finished | Unread Kindred → read typeset, exact PURPLE, 2 texts. The ribbon at l.315-316. | Faded PURPLE, stamped, no ribbon. Rename. |
| `:322` pale | `sideFill` near the exact PALE. The hairline is distinct from the PALE fill. | Faded pale (even closer to the wall); keep the `spine-edge` checks. |

#### Other

| Leaf | Now | Must become |
|---|---|---|
| `favourite-star.spec.ts:239` AC-9 [l.268-277] | `emmaLink.locator('svg').first()` is "the ribbon"; the star button's right edge ≤ the ribbon's x | The first SVG in the link is now the stamp (centered, so it overlaps a top-left star's x range). Assert the star at the top left, drawn above the stamp and wash (UX-DR158 amends UX-DR98), and Tab order. Rename "clear of the ribbon". The l.43 comment says "has the ribbon". |

#### 20.2 watch list

- `cover.spec.ts` (Dune never finished, Book detail): `:129`, `:149`, `:199`, `:268`, `:312`, `:441`. `coverImage` is `getByRole('img', { name: 'Cover of Dune' })`; `toBeVisible` auto-waits through the new load state. A load state that keeps the `img` `visibility: hidden` or out of the tree until `load` is fine. One that swaps in the placeholder while loading would make `noCover(page)` `toHaveCount(0)` at l.276 flaky. There are no e2e tests today for a failing picture on `Cover` (the placeholder fallback is new; add a leaf).
- `home.spec.ts:163` [l.182-184] (Main card cover, never finished, 200×300) and `up-next.spec.ts:440` [l.453, l.468] (44×64 thumbnails of an unfinished Up next): unchanged if the load state keeps the `img` named and sized.
- A re-ink "full-color copy of the image": if it is a second `<img alt="Cover of X">`, every `getByRole('img', { name: 'Cover of X' })` on a re-read hits strict mode. If it is an `img` inside a tile, `tiles.ts:66` `coversShown` requires it to be complete and at opacity 1. The present seeds have no re-read with a picture except `catalog-tile-marks.spec.ts` MARK_SHELF Dune (paused re-read, `DUNE_COVER`), which goes through `coversLoaded`. Use `alt=""` or `aria-hidden`, at opacity 1.
- `catalog-tiles.spec.ts:235` AC-4 [l.297 `filter: 'none'`, `opacity: '1'`]: Dune is never read, so unchanged. The gray must go on finished covers only.
- `catalog-tiles.spec.ts:126`, `:311`, `catalog-tiles-automate.spec.ts:*` (no finished seeds), `covers-loaded.spec.ts:*`: unchanged.
- `book-detail.spec.ts:535` (axe in both themes on a finished, coverless Dune: placeholder plus stamp), `catalog-pace-calculator.spec.ts:265` (axe on Tiles with a finished Fahrenheit 451; `label-content-name-mismatch` is already disabled on tile links, l.286/294), `catalog-typeset-covers.spec.ts` (no axe). axe `color-contrast` may evaluate the stamp's `aria-hidden` SVG `<text>` (navy on paper 8.53:1, so it should pass or come back incomplete).
- No existing leaf pins a re-read Main book card cover, Book detail's cover or status glyph, or a stamped no-cover placeholder. These need new leaves.

---

### Story 20.3: thumbnails (Up next row and suggestion, Stats finished rows, sequence rows), mini stamp

| Leaf | Now | Must become |
|---|---|---|
| `stats-finished.spec.ts:136` AC-7 [l.155-168, l.170-174] | Dune's typeset thumbnail `background` = exact `DUNE_SPINE` (the comment says "in its exact spine color"). Piranesi's (broken file) `background` = exact `PIRANESI_SPINE`. | Faded toward the wall, plate full, mini stamp. Rename the comment. |
| `sequences-follow-ups.spec.ts:551` [l.567-574] | `GROUND` (finished) typeset thumbnail `background` = `rgbOf('#749076')`, plate at 5/19/18 | Faded `#749076`, plate unchanged, mini stamp. (`OWNERSHIP`, picture: `image: true` only; HOOD, unread: unchanged.) |

#### 20.3 watch list

- `stats.ts:362` `thumbnailLook` picks the box as "the outermost 44×64 element that is an IMG or has a fill", and the plate as "the first narrower descendant with a fill". A `FinishedCover` frame or wash `div` at 44×64 with a background, placed before the `img`, becomes the "box". That makes `image` false (`stats-finished.spec.ts:175` DDIA `[44, 64, true]`) or makes `background` the wash. The mini stamp's SVG has no `background-color`, so it isn't the plate unless it is wrapped in a filled `div`. The same helper backs `sequences-follow-ups.spec.ts:551`.
- `stats-finished-automate.spec.ts:94` `typesetLook`: `plate = box.firstElementChild`. A fade, re-ink or stamp child placed before the plate breaks `:115` AC-7's forced check `{ background: canvas, border: canvasText, plate: canvas }`. The forced values themselves stay (UX-DR164: a typeset cover is already `Canvas`). The DDIA cover hairline (l.135-138) is unchanged ("the cover hairline stays").
- `stats-finished.spec.ts:46` AC-5 [l.73] `ddia.locator('img[alt=""]')` `toHaveCount(1)`: DDIA isn't re-read in `FINISHED` (`stats.ts:218`), so it passes. A re-read row's re-ink copy as an `img[alt=""]` would make it 2.
- `stats-finished.spec.ts:512` AC-16 axe in both themes on 9 stamped rows, and `stats.ts:24` `statsAxeViolations` runs `label-content-name-mismatch` on row links (`aria-label` names). The stamp is `aria-hidden`, so it should be ignored. Re-run.
- `up-next.spec.ts:130` AC-4 [l.149], `:183` AC-5 [l.197] (`No cover` 44×64, unfinished Up next), and `catalog-typeset-covers.spec.ts:270` [l.279] (Up next Kindred, unread): unchanged.
- No existing leaf pins a finished Up next row, a re-read Up next thumbnail, or the empty card's finished suggestion. These need new leaves.

---

### Related leaves that stay unchanged (on purpose, AR110), and why

- Card note boxes keep the full `spineColor`. The seeds include finished Books, so these guard AR110:
  - `card-note-boxes.spec.ts:315` AC-6 [l.320-367]: front = the card-notes view's `spineColor`; `card-note-boxes.ts:53-88` seeds finished Books.
  - `card-note-boxes.spec.ts:563` (component values).
  - `card-note-boxes-automate.spec.ts`, `card-note-boxes-dark-theme.spec.ts`.
  - `open-box.spec.ts:60` (open box strip in `spineColor` exactly), `open-box.spec.ts:211`, `open-box-automate.spec.ts:85` (Dubliners, unfinished).
- Change color shows full colors (UX-DR163): `spine-popover.spec.ts:206`/`:428`/`:508`/`:634`/`:667` (swatch `aria-pressed`, the color line); `cover.spec.ts:441` [l.458] (From cover dot = `spineColorFromCover` exactly); `book-detail.spec.ts:415` [l.431, l.446] (Spine color field value).
- Accessible names unchanged: `book-states.spec.ts:278` table (names, markers, panes, action stack), `catalog-tiles.spec.ts:126` (tile names = spine names), `stats-finished.spec.ts:46` `THIS_YEAR_ROWS`, `finish-moment*` name `…, finished`.
- The "X of Y finished" meter is unchanged: `bookcase.spec.ts:166` AC-5, `finish-moment.spec.ts` meter checks, `home-slice.spec.ts:300`.
- Legend texts: `book-states.spec.ts:329` [l.355-372] and `favourite-star.spec.ts` legend [l.400-414] list the item texts and the up next, waiting and favourite swatches only. The "finished" swatch is never asserted, so it needs a new leaf.
- `catalog-filter.spec.ts:164`/`:711` `background-color` on the "Read" filter chip (`accent-soft`). This is a chip, not a spine.
- `waiting-for-you.spec.ts:529` (gauge fill), `sequences.spec.ts:410`/`:484` (row background), `stats-bars*.spec.ts` (bar fills, `opacity`): not Book colors.

---

### `scripts/*.test.mjs`

- `copy.test.mjs:131` AC-14 `redColors`: flags a hex only when saturation > 0.55 AND hue < 40° or > 345°. Navy `#2F4A6D` has hue ≈ 214° and saturation ≈ 0.40, so it passes (it would pass on either count). Other checks:
  - The new CSS can't trip the `RED_NAMES` check (`red`, `orange`, …) unless a comment-free declaration names one; `color-mix` and `shelf-wall` vars are fine.
  - The stamp word `FINISHED` is not "copy" (`clientCopy` needs a letter and a space) and has no `!`.
  - No edit needed.
- `api-contract.test.mjs`: compares generated types with the backend models. It passes once the Python fields land and `api:gen` is run. No edit.
- `boundaries.test.mjs` (network only in `src/api`, no `data-testid`, Busy is the only native-disabled control) and `version.test.mjs`: unaffected.

---

### The token check: is master already red?

No.
- `app-shell.spec.ts:40` AC-1 compares `designTokens()` (`e2e/library.ts:311`) with computed custom properties. `designTokens()` reads only the `colors`, `typography`, `rounded` and `spacing` frontmatter sections. `components` is never read.
- DESIGN.md already has `components.finished` (l.350-358) and `components.finished-stamp` (l.359+). `tokens.css` has no `--finished-*` (`grep -c finished` = 0), and nothing compares the two.
- The `colors` section gained only comment lines (DESIGN.md l.58-59), and `designTokens` skips `#` lines. The navy is a literal in `components.finished-stamp.ink`, not a `colors` key (UX-DR157).
- DESIGN.md has also already dropped the `catalog-tile` `ribbon-*` tokens, while `tokens.css:187-192` still has `--catalog-tile-ribbon-*`. No test compares those either (`tile-marks.ts` hard-codes `RIBBON`), so that isn't red.
- The only "tokens.css copies DESIGN.md character for character" leaves are per component: `card-note-boxes.spec.ts:563` and `open-box.spec.ts:211`. Nothing pins `--finished-*` / `--finished-stamp-*`; AR106 / UX-DR157 need a new leaf in 20.1.
- `library-colors.spec.ts:57`: any new `rgb(…)` constant exported from `e2e/library.ts` (for example a stamp navy or a faded expected color) must be added to its `CONSTANTS` map with a `tokens.css` property in `:root`, or that leaf fails. Put computed faded expectations in another module, or as non-`rgb` values.

---

### Counts

- **20.1:** 2 unit leaves (compile) + 8 static spine/segment e2e leaves + 11 finish-moment leaves + 21 Home Sequence-pane leaf declarations (24 runs, since `:226` and `:462` run twice each). That is 42 test declarations, 45 runs. Helpers: `finish-moment.ts` `isFill`; `sequence-bar.ts` `segmentsOf`/`fillsOf`/`paintOf`/`recordSegmentMotion`; `home-sequence-follow-ups.spec.ts` `recordPaneFrames`.
- **20.2:** 10 + 7 + 6 + 7 + 1 = 31 leaves. Helpers: `tile-marks.ts`, `typeset-covers.ts`.
- **20.3:** 2 leaves (helpers `stats.ts` `thumbnailLook`, `stats-finished-automate.spec.ts` `typesetLook` on the watch list).

## Story 20.1 (FR-33 view facts): backend test leaves

Read-only inventory, made 2026-12-21. I grepped every file below and opened each candidate. Line numbers are as of HEAD `5639762`, where only `epics.md` was modified.

The change: add `HomeMainBook.finished`, `HomeUpNext.finished` and `HomeUpNext.percent`, `SequenceBook.percent`, `StatsFinish.percent` (the Book's current Reading's percent), and a top-level `BookDetailView.percent` (equal to `currentReading.percent`). Nothing is stored.

### A. Leaves that must change

#### A1. Whole-dict equality on a view or row (one key to add in each)

| # | file:line | Test | What it asserts | Edit |
|---|---|---|---|---|
| 1 | `backend/tests/test_views.py:421` (dict at 421–434) | `test_home_view_main_book_card_fields` | `body["mainBook"] == {id, title, authors, edition, coverFile, hasCover, pages, currentPage, percent: 64, daysLeft, lastProgressUpdate, cardNoteCount}` | Add `"finished": True`. The Left Hand of Darkness has a back-filled finish from 2025, so this is a finished Book being re-read, with percent 64. |
| 2 | `backend/tests/test_up_next.py:287` (dict at 287–295) | `test_ac7_p1_the_home_view_carries_up_next_with_whether_it_is_paused` | `body["upNext"] == {id, title, authors, coverFile, hasCover, paused: True, sideRead: False}` | Add `"finished": False` and `"percent": 29`. `_paused_dune` (`:74`) puts Dune at p.120 of 412, and floor(12000/412) = 29. |
| 3 | `backend/tests/test_sequences.py:655` (dict at 655–668) | `test_ac8_p0_a_sequence_counts_a_finished_book_whole_even_while_it_is_re_read` | `counted["books"][0] == {id, title, firstAuthor, authorCount, pages, pagesRead: 272, coverFile, spineColor, finished: True, role: "main", currentPage: 0, sideRead}` | Add `"percent": 0`: Piranesi, re-read, has just started at p.0. The value sent is 0. Under AR102 the client then draws no re-ink line. |
| 4 | `backend/tests/test_book_view.py:46` (dict at 46–96, after `readings` is popped) | `test_book_view_returns_the_book_and_its_latest_finish` | The whole `GET /api/views/book` body, every top-level key | Add `"percent": None`. Dune is finished twice and has no current Reading (`currentReading: None`). |
| 5 | `backend/tests/test_stats_finishes.py:193` (dict at 193–204) | `test_ac1_p0_finishes_hold_one_entry_per_finished_reading_in_the_range_read_as_stored` | The DDIA `StatsFinish` row as a whole dict | Add `"percent": None`. DDIA's only Reading is finished, so it has no current Reading. Nothing in `_seed` (`:74–159`) is a re-read in progress, so every row gets `None`. |

#### A2. Field-set checks

| # | file:line | What | Edit |
|---|---|---|---|
| 6 | `backend/tests/test_stats_finishes.py:41–52` `FINISH_KEYS` | The 10 keys of a StatsFinish | Add `"percent"`. This one constant feeds three assertions: |
| 6a | `test_stats_finishes.py:189` | `all(set(f) == FINISH_KEYS for f in finishes)` | Follows from the constant. |
| 6b | `test_stats_finishes.py:299` | `set(schemas["StatsFinish"]["properties"]) == FINISH_KEYS` (OpenAPI) | Follows from the constant. |
| 6c | `test_stats_finishes.py:301` | `set(schemas["StatsFinish"]["required"]) == FINISH_KEYS` | Follows from the constant, if `percent: int \| None` is declared without a default (required and nullable, like ShelfBook's). A default of `None` would drop it from `required`, fail this check, and give `percent?` in `schema.d.ts`, because `api-contract.mjs` uses `defaultNonNullable: false`. The comment at `:300` ("Every key is always sent; rating and coverFile may be null") could also name `percent`. |

#### A3. The `get_stats` description pin

| # | file:line | What it asserts | Edit |
|---|---|---|---|
| 7 | `backend/tests/test_stats_finishes.py:347` | `DESCRIPTIONS["get_stats"] == _story_17_1_description()` | Fails once `DESCRIPTIONS` reads Story 20.1's line. Point it at Story 20.1's quote (`story_descriptions("20.1")["get_stats"]`), or drop it. Test 19.1's AC-29 is the precedent: `test_sequences.py:856–863` notes "Story 19.3 replaces this story's get_book line" and checks only the description that wasn't replaced. |
| 7a | `test_stats_finishes.py:315–320` `_story_17_1_description`, `:323` (the test name ends `…_and_story_17_1s_description`), `:344–347`, module docstring `:15–16` ("its description is Story 17.1's") | The helper, the name and the wording | Retire or rename these with #7. The `_DESCRIPTION`, `_epic` and `_story_at` imports at `:29–35` become unused if the helper goes, and oxlint doesn't cover Python, but `ruff` F401 does. |

#### A4. Test helper, not a leaf, but it must change for #7 and to keep `test_agent_read.py:390` green

`backend/tests/agent_client.py` `_parse_descriptions` (`:174–254`) builds `DESCRIPTIONS`:

- Epic 12's lines.
- Epic 13's lines (`_EPIC_13_STORY_OF`, `:148–155`).
- Epic 17's `get_stats` (`_EPIC_17_STORY_OF = {"get_stats": "17.1"}`, `:159`, which replaces Story 12.2's).
- The replacing stories `_EPIC_19_STORIES = ("19.1", "19.3")` (`:162`), applied at `:243–247` through `story_descriptions` (`:257–270`).
- Story 19.4's six new tools.

Nothing reads Epic 20 yet, so without a change `DESCRIPTIONS["get_stats"]` stays 17.1's text. The code's new description then fails `test_agent_read.py:390` and `test_stats_finishes.py:345`.

Edit: put `"20.1"` in a tuple of replacing stories. Either generalize `_EPIC_19_STORIES` into something like `_REPLACING_STORIES = ("19.1", "19.3", "20.1")`, or add a 20.1 step after the 19.x loop. `story_descriptions` only counts **bulleted** lines that name the tool (`match.group(1)` must be set, `:268`), so Story 20.1 in `epics.md` must quote the line as:

    - `get_stats` **Description:** (replaces Story 17.1's) "…"

The `_DESCRIPTION` regex (`:122–124`) allows a parenthesized note before the quote. A note after the quote must not contain `"`.

Also update the prose that names the stories that replace descriptions: the `_parse_descriptions` docstring (`:174–186`) and the `DESCRIPTIONS` docstring (`:290–293`, "Epics 12, 13, 17 and 19 … and the four that Stories 19.1 and 19.3 replace").

`_epic(20)` (`:130–135`) works for the last epic: `find` returns -1 and the section runs to the end of the file.

The Epic 12 and Epic 13 line counts (`:189–203`) and the Epic 17 single-line check (`:204–216`) are unaffected, as long as Story 17.1's line stays as it is in `epics.md`.

### B. Where the `get_stats` description text lives (edit sites for the clause)

- **Code:** `backend/bookvie/agent/read_tools.py:158–168` (`GET_STATS`, `description=(…)` at `:160–165`). The added clause: a finish's `percent` is the Book's current re-read, not that finish's (AR108).
- **epics.md (the source the tests read):**
  - `_bmad-output/planning-artifacts/epics.md:4112`: Story 17.1's line ("(replaces Story 12.2's, and the description test reads this one)"). Leave it as it is, because `_parse_descriptions` still asserts exactly one line in 17.1.
  - `epics.md:2975`: Story 12.2's original line. Stays.
  - `epics.md:265`: AR79, which says the text "is then Epic 17's in this file (Story 17.1)". It may need an "amended by AR108" note.
  - `epics.md:298`: AR108.
  - Story 20.1 (not written yet) must carry the new bulleted line (see A4).
- **Tests that read it:**
  - `test_agent_read.py:389–390` (`tool["description"] == DESCRIPTIONS["get_stats"]`): unchanged, through `agent_client`.
  - `test_stats_finishes.py:344–347` (A3).
  - `agent_client.py` (A4).
  - No skill test pins `get_stats`. The `get_stats` grep across tests hits only `agent_client.py`, `test_agent_read.py` and `test_stats_finishes.py`.
- **Not the tool description, so don't edit:**
  - `backend/bookvie/http/api.py:412` (the stats route docstring, which reaches `schema.d.ts:186`).
  - `backend/bookvie/views/stats.py:1`.
  - The `frontend/e2e/stats-bars.spec.ts:266/287` table captions.

### C. Related leaves that stay unchanged, and why

**Tool output equals the route's view.** Both sides gain the fields together:

- `test_agent_read.py:217/222` (get_book), `:295` (get_home), `:375–382` (get_stats)
- `test_stats_finishes.py:337/341`
- `test_agent_sequences.py:146` (`structuredContent == view`) and `:166`
- `test_sequences.py:757–758`

**Subset or tuple checks on the touched views:**

- `test_views.py:451–476` (`fields()` tuple), `:479–507` (attributes), `:510–560` (`currentReading` dict, a different model, unchanged)
- `test_up_next.py:296–315` (attribute tuples)
- `test_sequences.py:645/649/653/669–674` (lists of single keys), `:612` `TOTALS` (sequence-level, not row)
- `test_agent_sequences.py:154`, `test_agent_sequences_automate.py:146`
- `test_book_states.py:136–167` (picked keys)
- `test_home_view.py:62–97` (cardNoteCount)
- `test_reentry.py:149/243/339/499` (daysLeft)
- `test_full_data_round_trip.py:200`
- `test_pause.py:134–135`, `test_set_up_next.py:128/224/238`
- `test_side_reads.py:439–441`
- `test_up_next_fill.py:438–440/498/508/604`
- `test_waiting_for_you.py:110/162` (HomeWaiting, which isn't touched)
- `test_stats_finishes.py:174/197–214/263–270/336`

**`HOME_EMPTY` and `CATALOG_EMPTY`** (`test_views.py:18–31`, used at `:49–50`, `:54–57`): `mainBook` and `upNext` are `None`, and no row type is touched. `test_stats.py:253` and `test_stats_finishes.py:~280` (the empty stats view): `finishes: []`.

**`find_book` candidates:** `test_agent_read.py:34` `CANDIDATE_KEYS`, `:164/:173`. BookCandidate isn't touched.

**OpenAPI and `schema.d.ts` substring or subset checks:**

- `test_catalog_publisher.py:146–154`: ShelfBook's exact field set via `SHELF_BOOK_FIELDS_BEFORE`. ShelfBook already has both fields and gains nothing.
- `test_favourite.py:321–327` (ShelfBook and BookDetailView `favourite` substring/required)
- `test_filled_up_next.py:260`, `test_up_next_fill.py:925–927`, `test_sequences.py:760–761`: `schema_block("BookDetailView")` substrings.
- `test_home_recency.py:~394–397` (HomeView `lastTouched`)
- `test_stats_finishes.py:305–312`: pins the StatsBucket.period description only.
- `test_contract.py:285–406`: error enums and envelope. `test_openapi_is_cached_and_stable` lists schema names only and adds no new model.
- `test_dev_mode.py:256` (AppInfo set)
- `test_duplicate_book.py:214–215`, `test_edit_book.py:274`

**No agent tool `outputSchema`:** `grep outputSchema` finds nothing in `backend/bookvie/agent` or in the tests. Input schemas are unchanged.

**The tool list:** `AGENT_TOOL_NAMES` (`agent_client.py:99–105`) and `test_agent_mount` / `test_agent_sequences_follow_ups.py:205`. No tool is added.

**Other tools' description tests:**

- `test_sequences.py:851–863` (19.1, preview_restore only)
- `test_up_next_fill.py:937–947` and `test_filled_up_next.py:415–417` (19.3: get_book, finish_reading, set_up_next)
- `test_agent_sequences.py:426` (19.4)

These are unaffected as long as Story 20.1 quotes only `get_stats`. If Story 20.1 also re-quoted `get_book`, it would break the 19.3 checks the same way #7 breaks.

**AST and source guards:**

- `test_layers.py`: views may import domain. `is_finished` is in `bookvie.domain`, and `domain.progress.percent` is at `domain/progress.py:13`.
- `test_up_next_rule.py:180–215`: watches only the `up_next_*` fields, and its `BookDetailView(` keyword exemption is unaffected.
- `test_agent_read.py:416–443`: the stats copy lives in views/.

**Hypothesis state machines:**

- `test_reading_state_machine.py:~840–890`: attribute checks on `home()`, `catalog()` and `book_detail()`. No dict equality, so the new fields are ignored.
- `test_up_next_fill.py:616+` `UpNextPlan`: `:603` is a before/after `_view == home` comparison.
- `test_store.py:197/211` `_libraries` and `test_add_book.py:636/686` `_forms`: stored models and forms only.

### D. Guards on stored data: none moves

- **Stored key sets:** `helpers.py:713` `STORED_BOOK_KEYS` (used at `test_catalog_publisher.py:200`, `test_card_notes_spine_color.py:277`). `test_model.py:13–58`: Library.empty dump and the alias order of Book, Reading and ReadingSegment. `test_edit_form_parity.py:26–52`: STORED_KEYS against `editForm.cases.json`.
- **Golden bytes:** `helpers.py:420–421` and `test_cli.py:711–712` (empty `library.json` bytes), `test_store.py:68/105`, and `library_bytes(...) == before` everywhere: read-only views leave the file untouched.
- **Schema version:** `SCHEMA_VERSION = 7` (`bookvie/domain/model.py:19`) and `CURRENT_VERSION = 7` (`store/migrations/__init__.py:11`). Pinned at `test_migrations.py:25`, `test_favourite.py:115`, `test_cli.py:737` (7→8) and `helpers.py:420`. No migration.
- **No golden JSON for views:** there's no `.json` fixture under `backend/tests/`, and no backend test byte-compares `schema.d.ts`.

### E. The API contract (frontend scripts)

- `frontend/scripts/api-contract.mjs`: `check:api` regenerates the types from `backend/scripts/openapi.py` and string-compares them with `frontend/src/api/generated/schema.d.ts`. Run `npm --prefix frontend run api:gen` after the Python change. Never edit or format `schema.d.ts`.
- `frontend/scripts/api-contract.test.mjs` (`:28`, `:34`): generic pass and drift tests. Unchanged.
- Out of the backend's scope, but `check:api` runs `tsc -b`. Any frontend or e2e fixture typed as `HomeMainBook`, `HomeUpNext`, `SequenceBook`, `StatsFinish` or `BookDetailView` stops compiling until it carries the new required keys. Inventory those separately.
