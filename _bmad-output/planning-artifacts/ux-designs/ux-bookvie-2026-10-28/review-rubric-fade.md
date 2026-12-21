# Spine Pair Review — bookvie, finished books fade update (rubric walker)

Scope: the uncommitted "finished books fade" changes to `DESIGN.md` and `EXPERIENCE.md`, and the new static mock `mockups/finished-books-fade.html`. In DESIGN.md I checked the description, the colors comment, the `finished` and `finished-stamp` components, the removed `catalog-tile.ribbon-*` tokens, Brand & Style, the color table, Spine colors, the new Finished fade and Stamp navy sections, Contrast, Favourite gold, Forced colors, the Components rows, Main book card, Spine, Spine popover, Favourite star, the new Finished covers and the stamp section, Catalog tile, Card note box, Book detail, Stats finished list, Sequence bar, Sequences, Do's and Don'ts, and Direction history. In EXPERIENCE.md I checked the sources, Book states, the No-cover placeholder row, Favourite star, Bookcase, Tiles, Sequence bar, Home's Sequence pane, the two Finish moment rows, Motion, Accessibility Floor and Flows 1, 4, 8 and 9. I read the rest of both spines for leftover wording. I checked against `finished-books-fade-plan-2026-12-21.md` (D1–D15, §3 changes 1–7, §4) and the last 15 `.memlog.md` entries. I read the mock as markup and didn't render it. I read the code where a rule depends on it: `CatalogTiles.module.css`, `lib/useFinishMoment.ts`, `e2e/library.ts` and `e2e/app-shell.spec.ts`, plus the generated schema's `HomeUpNext`. No test was run. The plan's decisions, Oleg's three picks and the logged assumptions are settled, so I checked them only for consistency. Desktop Chrome only.

## Overall verdict

The update is buildable, with no critical or high findings. The reversal is recorded in one place, and every token resolves. All contrast numbers match a fresh calculation, and leftover "full color" wording is gone from the rules that matter. Three medium findings would make an ATDD writer guess: when and how fast the color fades after the finish fill, where the stamp goes while a tile's cover is still loading, and that the PRD still specifies the ribbon and colored read spines. The low findings are wording leftovers, missing component rows, small geometry details and gaps in the mock-differences list.

## 1. Flow coverage — adequate

Checked: Flow 1's climax (outlines standing out among faded spines), Flow 4's climax (fill, then fade with the ring), Flow 8 ("the shelf slice as it was") and Flow 9 (the *Dune* spine faded, tile gray and stamped) all match the new rules. The plan adds no journey of its own.

### Findings
- **low** Flow 18 still describes the old look in two places, and no flow shows a re-ink. Step 3 says "the two finished Books standing in their colors at the left of the bar", but they are now faded. Step 6's climax says the spine "fills with ochre" and the segment fills, then stops, with no fade. A re-read (stamp kept, re-ink filling and then fading) is the most visible new behavior and appears in no flow (EXPERIENCE.md → Flow 18 steps 3 and 6). *Fix:* step 3: "standing faded at the left of the bar"; step 6: add "then both fade with the ring". Optionally add a short Flow 4 variant for finishing a re-read.

## 2. Token completeness — strong

Checked by script: the YAML frontmatter parses. All 293 `{…}` references in DESIGN.md resolve; EXPERIENCE.md has none. No `ribbon-*` token is referenced anywhere. "Ribbon" is left only in the reversal and history text and in "as the ribbon was before it". `app-shell.spec.ts` AC-1 (`designTokens()` in `e2e/library.ts`) reads only `colors`, `typography`, `rounded` and `spacing`. So the navy literal in `components.finished-stamp.ink` and the removed `catalog-tile.ribbon-*` don't affect it, and no e2e helper reads a ribbon token from DESIGN.md.

Contrast, recomputed (WCAG luminance; fade = sRGB 50% mix of each of the eight curated colors with the theme's `shelf-wall`; unread fill `#FDFCF9` / `#252822`; edge `#5E584D` / `#858A7F`):

| Pair (lowest over the eight) | Light | Dark | Spine |
|---|---|---|---|
| Faded vs unread fill | 1.83 | 1.55 | match |
| Faded vs `shelf-wall` | 1.57 | 1.70 | match |
| `spine-edge` vs faded | 3.03 (3.04 unrounded) | 2.02 | match |
| Full vs faded across the re-ink line | 1.68 | 1.79 | match |
| Plan §4 at 45 / 55 / 65% | 1.92 / 1.75 / 1.60 (1.59 unrounded) | 1.64 / 1.46 / 1.30 | match |
| Navy `#2F4A6D` on `#FBF8F1` | 8.53 | 8.53 | match |

No findings.

## 3. Component coverage — adequate

Checked: every place DESIGN.md says a cover or spine appears has a finished variant. That covers spine, typeset cover, picture cover, the no-cover placeholder, mini spine glyphs, the legend swatch, Up next row, the empty Main card's suggestion, Main book card, Book detail, Stats row, sequence row and sequence segment. The code's cover renderers (`Cover`, `CoverThumb`, `CatalogTiles`) are used only on those surfaces. Card notes are excluded in both places they could be.

### Findings
- **medium** The finish moment doesn't say when the color fade starts or how long it takes. Both spines say that "as the ring fades over its ~2 s, the fill fades with it". The Highlight ring row says the ring "fades over about 2 s". The shipped ring holds 600 ms after the fill and then fades over 600 ms (`RING_HOLD_MS`; `transition: box-shadow 600ms ease-out`), about 1.8 s in all. A builder could fade the color for 2 s after the fill, for 600 ms after the hold, or across the whole ring. An ATDD that samples the spine between the fill's end and the faded state can't know what to expect, and the segment, which has no ring, has nothing to follow (DESIGN.md → Finish fill; EXPERIENCE.md → State Patterns → Finish moment, Finish moment re-read; Home's Sequence pane → The fill). *Fix:* give the timeline in numbers once, for example: "full color holds while the ring holds (600 ms after the fill); the fill then fades to the finished fade over 600 ms ease-out, as the ring fades. The segment follows the same clock." Then point the other rows to it.
- **low** The stamp has no row of its own in either component list. DESIGN.md → Components sends other subsections (Catalog tile, Favourite star) through a table row, but "Finished covers and the stamp" has none. EXPERIENCE.md → Component Patterns has no "FINISHED stamp" row, so its behavior (read-ever, `aria-hidden`, appears at once, never on spines) is spread across Book states, Tiles and Finish moment. *Fix:* add a DESIGN row "**FINISHED stamp** — see Finished covers and the stamp below" and an EXPERIENCE row "FINISHED stamp | every cover of a finished Book | Read-ever mark; `aria-hidden`; no motion; never on spines, segments or Card notes."
- **low** The stamp's rules have two readings. "A 2px rule along the paper's edge" could sit inside the 3px paper padding, as in the mock (`outline-offset: -2px`, leaving 1px of paper between the rules), or outside it. The two give stamps 4px apart in size. For the mini, the mock's 1px rule inside 1px padding meets the 1px inner rule, so its double rule draws as one 2px line (DESIGN.md → Finished covers and the stamp → The stamp, Sizes). *Fix:* "the outer rule is drawn inside the paper padding; on the mini the two rules touch and read as one 2px rule", or change the mini tokens if a visible double rule is wanted.

## 4. State coverage — adequate

Checked: first finish, re-read as Main and paused, re-read Up next, a finished Book Up next with no Reading, reduced motion, forced colors (spine, typeset cover, picture cover, stamp), dark theme, a failed cover load (falls to the typeset cover, which fades), Change color on a finished Book, and a finish made off Home (no moment; covers change at once).

### Findings
- **medium** The stamp's place isn't defined while a tile's cover is still loading, or when the visible cover is smaller than the stamp. The stamp is "centered on the visible cover", but tile covers load lazily. Until then the box shows the loading fill, and in code the frame that hugs the visible cover is 0×0 (`CatalogTiles.module.css`, `.frame`). So, for most of a 500-Book catalog, the stamp either centers on nothing or has to be placed some other way. A test that counts stamps on finished tiles, or checks their centers, has to guess. The full stamp is also about 130px wide once turned. A tall, narrow cover in a 140px column (about 105px visible) or a short, wide one is smaller than that, and nothing says whether the stamp spills over, as the ribbon's clamp rule used to decide (DESIGN.md → Finished covers and the stamp → The stamp; Catalog tile → Cover box). *Fix:* "Until the image arrives, the stamp is centered on the cover box, over the loading fill, and moves to the visible cover's center when it loads. On a visible cover smaller than the stamp, the stamp keeps its size and may overhang onto the box."
- **low** The re-ink line at 0% isn't defined for covers and segments. Start reading on a finished Book gives a re-read at p.0. Spines are covered ("exactly as a never-read Main book's fill", whose line always shows). A cover has "the line" at 0%, which would sit on its bottom hairline. The sequence bar's unfinished rule says "At 0 pages there is no fill and no line", and a re-read segment's rule says nothing (DESIGN.md → Finished covers → Re-ink; Sequence bar → Finished). *Fix:* one line each, for example: "At 0% a cover and a segment show no re-ink and no line."

## 5. Visual reference coverage — adequate

Checked: DESIGN.md links `finished-books-fade.html` from Finished fade, Finished covers and Direction history, and says the spines win. Of the seven listed differences, six match the markup: whole-height re-ink, `page`-colored wash (`#F6F4EF` at 0.2), no dark tiles board, 140×210 Main cover with a 12px stamp, 40×60 Stats thumbnails with plateless typeset covers, a 40px plate top, and a sketched Stats board. The stamp's height is listed for tiles and Home only; see the second finding.

### Findings
- **low** EXPERIENCE.md never links the mock. The memlog says it is "linked from both spines" (EXPERIENCE.md → Book states, Tiles → Status marks, State Patterns → Finish moment). *Fix:* add "Mock: [finished-books-fade](mockups/finished-books-fade.html)" under Book states rule 1 or Tiles.
- **low** The differences list misses some details a developer could copy from the markup. The Main-book marker is a sage 10px dot with a 2px ring (the spine: 7px, `spine-unread-text`, 1.5px `marker-ring`). Each spine's label strip runs its whole height (the spine: top only, capped at 96px). The Stats typeset thumbnail is washed as well as faded (the spine: the wash is for picture covers only). The mini stamps on Stats also sit at 44%. The tile plate is inset 12px (the spine: 10px), and the tile reading bar is 4px (the spine: 5px) (DESIGN.md → Direction history → Finished books fade, last list). *Fix:* add them to the list, or add one catch-all line: "the mock's spines, markers and tile bars are sketched; take their geometry from Components."

## 6. Bloat & overspecification — strong

Checked: the fade, wash and stamp are tokens, and the prose names them rather than repeating pixel values. The reversals table is what plan §3 asks for, so a later review doesn't file the old rules as bugs. The "Where" list in Finished fade and the per-component lines overlap, but each component line is what an ATDD for that component reads. No findings.

## 7. Inheritance discipline — adequate

Checked: the new source path resolves, and all of D1–D15 land: D12 in Book states, D13 in Forced colors, D14 in the tokens with mirroring left to the shipping story as logged, and D15 in "Kept on purpose". Oleg's three picks appear where they apply. The navy-as-literal change matches the AC-1 reasoning in the memlog. The plan's "40px Stats thumbnails" (D10) is kept at the spine's 44×64 and listed as a mock difference. Names are consistent: "FINISHED stamp", "Finished fade", "re-ink", "read-ever".

### Findings
- **medium** The PRD still specifies the old look, and the plan has no PRD step. Glossary "Bookcase" says "read Books show their spine color" (prd.md l.74). FR-24 says the same (l.180). FR-25 says "a read Book carries a bookmark ribbon in its spine color… A re-read shows both" and "on its spine color if read" for the typeset cover (l.275–276). The addendum repeats "full-color read Books" (l.95). Epics and ATDD trace FR-24 and FR-25, so a story written from the PRD would rebuild the ribbon (prd.md; addendum.md; plan §3 lists only bmad-ux changes). *Fix:* run a PRD update for FR-24, FR-25, the glossary and the addendum before the epics step. Or have the plan name that update as a step, and in the meantime add a line to DESIGN.md → Direction history: "Supersedes FR-24's 'read Books show their spine color' and FR-25's ribbon until the PRD catches up."
- **low** One Do row still says "exact colors" for every segment: "Draw a sequence's segments in the books' exact colors, with the edge line or the unread outline". A finished segment is now faded (DESIGN.md → Do's and Don'ts, the sequence segments row). *Fix:* "Draw a sequence's segments in the books' colors, finished ones faded as their spines, with the edge line or the unread outline."

## 8. Shape fit — strong

Checked: the new Colors subsections (Finished fade, Stamp navy) sit inside Colors, and Finished covers and the stamp sits with the other component specs, before Catalog tile. Direction history stays after Do's and Don'ts, as before. EXPERIENCE.md has no new sections. The section order is unchanged in both files. No findings.

## Mechanical notes

- `updated: 2026-12-21` in both files. No Mermaid. The memlog matches the text, except "linked from both spines" (section 5).
- The script couldn't resolve `{components.favourite-star.on}`. This predates the update: PyYAML (YAML 1.1) reads the key `on:` as a boolean. The repo's line-based readers are unaffected. Quoting the key (`'on':`) would make any YAML 1.1 consumer resolve it.
- `tokens.css` and `CatalogTiles` still carry the ribbon, as logged; the shipping story removes them. Tests that encode the old rules and will need changing: ribbon in `catalog-tile-marks.spec.ts`, `catalog-tile-marks-automate.spec.ts`, `tile-marks.ts`, `catalog-typeset-covers*.spec.ts`, `typeset-covers.ts` and `favourite-star.spec.ts`; full-color or solid finished fills in `finish-moment.spec.ts`, `bookcase.spec.ts`, `home-slice.spec.ts`, `sequence-bar.spec.ts` and `catalog-tiles-automate.spec.ts`. `card-notes.spec.ts` should keep passing, since Card notes are excluded. `useFinishMoment.ts` skips the fill for a re-read today; the new rule needs it.
- **Architecture step must carry:** the views behind each cover need read-ever and the current percentage. `HomeUpNext` today has neither, and no spine color, which the Up next row and the empty Main card's suggestion need (a paused re-read Up next is re-inked). Stats finished rows and sequence rows need the percentage of a re-read in progress. `tokens.css` must mirror navy, the fade and the wash (plan D14).
- **Epics step:** plan §5 leaves the story cut open. The spines don't say which story brings what. The tile ribbon's removal and the stamp have to land together, or a tile shows two finished marks or none.
