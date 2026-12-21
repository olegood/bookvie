---
title: Reconcile-inputs review: spine update for FR-33 (finished Books fade) and the AD-3/AD-7 drift fold-in
reviewed: ARCHITECTURE-SPINE.md, uncommitted diff of 2026-12-21
date: 2026-12-21
lens: reconcile inputs (what didn't land, what the spine now contradicts, code facts)
inputs:
  - _bmad-output/planning-artifacts/finished-books-fade-plan-2026-12-21.md (D1-D15)
  - PRD FR-33 and amendments (db8275e)
  - UX spines DESIGN.md / EXPERIENCE.md (3f05311) and the UX .memlog handoff
  - spine .memlog entries from "Update for FR-33" on (calls A-D, drift fold-in)
  - deferred-work.md, the 4 "Spine drift (AD-3)" / "Spine drift (AD-7)" entries of the two Add card note page specs
  - code: backend/bookvie/views/models.py, views/stats.py, views/sequences.py, agent/read_tools.py, agent/server.py; frontend Cover.tsx, CoverThumb.tsx, CatalogTiles.tsx, FinishDialog.tsx, HomePage.tsx, lib/useFinishMoment.ts, api/views.ts, CardNotesPage.tsx, BookDetailPage.tsx, styles/tokens.css, e2e/app-shell.spec.ts, e2e/finish-moment*.spec.ts, e2e/home-sequence-follow-ups.spec.ts
summary: 0 critical, 2 high, 3 medium, 7 low
---

# Reconcile-inputs review: FR-33 spine update

## Verdict

The update carries the plan, FR-33 and the four calls (A–D) faithfully in shape. The code facts it lists are right: the field gaps, the three cover renderers, the 7 ribbon lines in `tokens.css`, and `useFinishMoment.ts:81`. The AD-3/AD-7 fold-in matches the drift evidence. Two places contradict their inputs or the code, though, and both would mislead a build:

- AD-24's finished-cover layer grays and washes typeset covers and the placeholder, which DESIGN.md and plan D5 forbid.
- AD-7's re-read hold names `fromPercent` as "the percent shown before the save". In the code, `fromPercent` is the Main fill when the Finish dialog opened (100 on Home's page-field path), and the hold doesn't carry it.

## Findings

### H1 (high): AD-24 applies the gray and the wash to typeset covers and the placeholder, which contradicts DESIGN.md, plan D5 and AD-6

**Where:** AD-24, "One way to draw", the Covers bullet: "Over the image, the typeset cover or the placeholder, it draws the gray (`cover-filter`), the `shelf-wall` wash, the re-ink (the full cover below the level, with `reink-line`) and the stamp."

**Evidence:**
- Plan D5: "A typeset cover (no image) fades like a spine, 50% toward the wall, with its plate at full strength". Sally: "graying it would make it look unlike its own spine".
- DESIGN.md → Finished covers and the stamp gives a different treatment to each kind of cover:
  - Picture cover: `cover-filter` and then the wash.
  - Typeset cover: "its fill faded as a spine's; the plate, title and author at full strength".
  - No-cover placeholder: "unchanged, with the stamp", and the components table says "nothing else changes (it has no color to fade)".
- DESIGN.md → Direction history → mock differences says outright: "a typeset cover is faded, not washed".
- The spine's own AD-6 Tiles and Stats bullets say the typeset cover is "the `spineColor` faded by AD-24, with a plate at full strength". That contradicts AD-24's Covers bullet within the spine itself.
- The re-ink also differs by kind. Below the line, a picture shows the original image, a typeset cover shows its full `spineColor` (plate unchanged), and the placeholder has no re-ink.

**Risk:** a builder follows the AD that owns the layer, grays every typeset cover, and grays the plate and title with it, because a `filter` on the element would also reach the plate. That is the "simplification" the Direction history warns a review not to make. AD-24's own fade rule ("never a `filter` on a fill") is broken too.

**Fix:** in AD-24's Covers bullet, give the layer one treatment for each kind of cover:
- A picture gets `cover-filter` and the wash, and its re-ink is the original image below the level.
- A typeset cover gets the shared fade rule on its fill, never `filter` or the wash, with the plate, title and author at full strength; its re-ink is the full `spineColor` below the level.
- The placeholder gets the stamp only.

The stamp and the `reink-line` stay common to all three.

### H2 (high): AD-7's re-read hold names a carrier that neither exists during the hold nor means "before the save"

**Where:**
- AD-7 → Sequences → The hold: "A Book that was finished before is counted full all along, so its segment holds its re-ink instead, at the percent shown before the save (`fromPercent`, AD-24)."
- AD-7 → Two views, one moment: "(a re-read's re-ink at `fromPercent`)", applied to both the spine and the segment.

**Evidence (code):**
- In `FinishDialog.tsx:13-20`, `fromPercent` is "where the Main fill stood when the dialog opened", and `fromPage` is "the saved page the Book's segment … fills from". Line 169 sets `fromPercent: fromPercent ?? book.currentReading?.percent`.
- In `HomePage.tsx:252` and `:587`, Home passes `mainPercent`, the home view's `mainBook.percent` as rendered when **Done** is pressed. After a page-field save of the last page, the refetch has already landed, so that value is **100**, not the percent from before the save. The memlog's "FinishedState already carries it" holds only after **Done**.
- The hold runs from sending the save until **Done**, and it carries only `fromPage` (`type Hold = { bookId, fromPage, reread }`, `HomePage.tsx:84-89`; `holdLastPage`, `:388`). For a re-read it holds nothing (`if (!held.reread) segment = …`, `:516`). No pre-save percent exists anywhere in the hold.
- EXPERIENCE.md → Home's Sequence pane → The fill: the segment "keeps showing the page saved before it", and Done "fills it from there to full".

**Consequences as written:**
- Either an implementer adds a percent to `Hold` from the pre-save view, which isn't the `fromPercent` the spine names, or the hold re-inks at 100 after the refetch, which shows no hold at all.
- On Home's page-field path the segment's re-ink fill would start at 100, so nothing would visibly fill. The first-finish segment, by contrast, fills from `fromPage`.
- "The percent shown before the save" is a new definition. Today's `fromPercent` doesn't mean that.

Call C was answered as "Hold re-ink at fromPercent", but on a premise that the code doesn't bear out on the page-field path.

**Fix (needs Oleg's confirmation, because it changes the stated basis of call C):** pick one of these and word AD-7 to match.
- **(a) Hold and fill the segment's re-ink from `fromPage`.** This is the carrier the first-finish segment already uses, and the segment already draws its fill as a page fraction (AD-23). The spine's re-ink still starts from `fromPercent`. This needs no new carrier. AD-24's "re-ink level is `percent`" then needs a carve-out for the moment's start level.
- **(b) Add a pre-save percent to `Hold` and `FinishedState`.** Use the home view's `mainBook.percent` captured when the save is sent, and name it, for example `holdPercent`. Then say that it, not `fromPercent`, is what the segment holds.

Either way, drop "the percent shown before the save (`fromPercent`)", because it contradicts `FinishDialog.tsx`'s definition.

### M1 (medium): the release order leaves out the finish moment, so a release can snap from full color to faded

**Where:** AD-24 → Release order.

**Evidence:**
- Today `useFinishPhase` ends at `fill: 'done'`, "the solid read spine", with the ring held for 600 ms (`useFinishMoment.ts:39-44`, `:57`, `:93-101`).
- If a story ships the spine fade first, a finished spine is drawn faded from the view the moment `fill` reaches `done`. The fill would run in full color and then jump to faded while the ring is still on, which EXPERIENCE.md → Finish moment rules out ("the ring holds … then it fades out and the spine's color fades with it").
- A re-read would keep "ring only" (`useFinishMoment.ts:81`) on a spine that is now faded with a re-ink.
- Tests that pin the old moment aren't named in the release order: `e2e/finish-moment.spec.ts:592` ("A re-read plays the ring only"), `e2e/finish-moment-follow-ups.spec.ts:150`, and `e2e/home-sequence-follow-ups.spec.ts:346` and `:511` (a re-read's segment "stays full", "only its ring waits"). The release order names only "the ribbon or a full-color read spine".

**Fix:** add to AD-24's Release order that `useFinishPhase`'s fill-then-fade, and the re-read fill, ship in the same story that first fades spines or segments on Home. Also name the finish-moment and Home-sequence re-read tests among those that change with it. Optionally, list the `tokens.css:223` comment ("like the ribbon") with the ribbon lines.

### M2 (medium): AD-24 doesn't say that the cover layer sits on the visible cover, not on the cover box

**Where:** AD-24 → Covers.

**Evidence:**
- DESIGN.md → Finished covers and the stamp:
  - the wash goes "over the visible cover";
  - the re-ink line runs "across the visible cover's width";
  - the stamp is "centered on the visible cover (not the empty part of a tile's box)".
- Tiles and `CoverThumb` both draw with `object-fit: contain` at the bottom of a fixed box (DESIGN.md → Catalog tile; `CoverThumb.tsx`), so a wide cover leaves part of the box empty.
- `CatalogTiles.tsx:118` already keeps a frame that is "Exactly the img's rectangle, so the ribbon can hang from the visible cover", and the shared layer has to reuse that idea.
- Only a "short, wide cover" may overhang with the stamp ("Fit").

**Fix:** add one clause: the layer is sized to the visible cover, as the ribbon's frame in `CatalogTiles` is (the loaded `img`'s rectangle, or the box for a typeset cover and the placeholder). The wash, the re-ink and the stamp's centre follow that frame, never the box.

### M3 (medium): the drift fold-in doesn't add `resolved:` lines to the four deferred-work entries

**Where:** `_bmad-output/implementation-artifacts/deferred-work.md:2371`, `:2375`, `:2389`, `:2393`. These are the build-auto entries of the two specs `spec-add-card-note-waits-for-the-current-page` and `spec-add-card-note-on-book-detail-and-home-waits-for-the-current-page`. None of them has a `resolved:` line, and `deferred-work.md` isn't in the diff.

**Evidence:** AGENTS.md → Architecture spine: "one pass edits the spine and adds a `resolved:` line to each drift entry it closes". `bmad-build-auto` stops at an epic's first story while any entry is unresolved. The memlog records the fold-in as decided (Oleg) and the purpose as unblocking Epic 20. Without these lines it still blocks.

**Fix:** add `resolved: 2026-12-21, spine update for FR-33. AD-3 …` and `… AD-7 …` lines to all four entries, in the same pass that commits the spine. Skip this if it's already planned for the finalize step. The wording itself checks out (see "Checked and found consistent").

### L1 (low): "Two facts, the same everywhere" says every row carries `finished`, but `StatsFinish` gets only `percent`

**Where:** AD-24 → Two facts: "every view row that draws a Book's cover or spine carries `finished` … and `percent`". The list that follows then says `StatsFinish` gets `percent` because "a row is finished by definition".

**Risk:** the rule and its list disagree. The Stats list then passes `true` itself, which is the kind of "surface deciding finished its own way" that the Prevents line rules out. It's harmless but inconsistent.

**Fix:** either add `finished` to `StatsFinish` (always `true`, from `is_finished`), or write the exception into the rule: "… except `StatsFinish`, where every row is finished and the client passes `true`".

### L2 (low): AD-7's "never full or faded" misstates a re-read's starting look

**Where:** AD-7 → Two views, one moment: "the spine and the segment are drawn at the fill they start from (a re-read's re-ink at `fromPercent`), never full or faded".

**Evidence:** a re-read's starting look is faded above its re-ink line (DESIGN.md → Spine → Re-read). So the spine is partly faded while it waits.

**Fix:** "…never in their finished end state (full, or faded with no re-ink)".

### L3 (low): `Cover` has no load state, so the rule "no stamp while the image loads" has no defined outcome for it

**Where:** AD-24 → Covers: "It draws no stamp while the image loads."

**Evidence:**
- `Cover.tsx`, used on the Main book card, Book detail, the Up next row and the empty card's suggestion, renders a bare `<img>` with no `onLoad` or `onError` and no fallback.
- DESIGN.md: "A cover that fails to load becomes the typeset cover, stamped". That holds in Tiles and `CoverThumb` only. `Cover` keeps the placeholder, and `HomeMainBook` and `HomeUpNext` carry no `spineColor`.
- FR-33: "every cover of a finished Book carries a FINISHED stamp".

**Risk:** if `FinishedCover` waits for `load`, a failed image on Book detail is never stamped.

**Fix:** say what `Cover` does on a failed load under the layer. One option: fall back to the stamped placeholder, which is the only treatment it can draw without a color. That adds a load state to `Cover` and changes nothing in the views.

### L4 (low): `get_stats` rows gain a `percent` that isn't the finish's, while AD-24 says no description changes

**Where:** AD-24 → Agents: "No tool, description or intent changes."

**Evidence:**
- `agent/read_tools.py:159-165` lists what each finish row carries ("the Book's id, title and first author, the finish date, the pages that finish added, and its rating").
- `agent/server.py:109` returns views with nulls kept. A `percent: 40` on a 2019 finish row is easy for an agent to misread as that finish's progress.

**Fix:** pick one and write it into AD-24:
- leave the description as it is, and say so on purpose;
- or add a clause to it ("percent is the Book's current Reading's, for a re-read in progress").

That clause is a description change under AD-21's "each text changes in the story that changes its tool".

### L5 (low): AD-3 names the hooks behind two openers but not the one behind Book detail

**Where:** AD-3 → Concurrency across tabs: "(`lib/useCardNoteFlow`, `api/views` `useOptionalBookView` and `useHomeView`; …)".

**Evidence:**
- Book detail derives `upToDate` from `useBookView`'s `fetching` and `fetchFailed` (`BookDetailPage.tsx:613`, `api/views.ts:226`).
- The deferred entry at `:2384` cites `upToDate`, `BookDetailPage.tsx` and `MainBookCard.tsx`.
- Also, the open box's **Add card note** exists only in a scoped view with no notes (`CardNotesPage.tsx:293`, `:408-421`), not in every open box.

**Fix:** add "`useBookView` (`fetching`, `fetchFailed`)". Optionally write "an open box with no notes".

### L6 (low): the FR-33 map row says `HomeMainBook` gains `finished` and `percent`

**Where:** Capability map, FR-33 row: "(`finished` and `percent` on `HomeMainBook`, `HomeUpNext` and the `book` view)".

**Evidence:** `HomeMainBook.percent` already exists (`models.py:94`), and the `book` view already has `finished` (`:349`). AD-24's own list is exact.

**Fix:** reword to "`finished` on `HomeMainBook`, both on `HomeUpNext`, top-level `percent` on the `book` view". Optionally, add AD-24 to the FR-24 and FR-14 rows' "Governed by".

### L7 (low): the fade rule doesn't say which parts of a spine stay at full strength

**Where:** AD-24 → The fade.

**Evidence:**
- Plan D3: "The label strip, the title and `spine-edge` stay at full strength."
- FR-33: "Its title stays as readable as on any other spine."
- DESIGN.md → Finished fade repeats it, and DESIGN.md → Do/Don't forbids "gray a spine instead of fading it".

The rule ("a `color-mix` of the Book's color …, never `opacity`") implies this, but the AD never says what it leaves alone.

**Fix:** one clause: "only the Book's color is mixed; `spine-edge`, the label strip and its label, the typeset plate and the stamp stay at full strength".

## Checked and found consistent

**Code facts.** The memlog's "Code read" entry matches the code:
- `ShelfBook` has `finished` and nullable `percent` (`models.py:57`, `:62`).
- `HomeMainBook` has `percent: int` and no `finished`.
- `HomeUpNext` has neither, and no `spineColor`.
- `StatsFinish` has no `percent`.
- `SequenceBook` has `finished` and `currentPage` but no `percent` (`models.py:491-512`).
- `BookDetailView` has `finished` and `current_reading`.
- Covers render only through `Cover`, `CoverThumb` and `CatalogTiles`: no other `coverSrc` or `/media/` user.
- `useFinishMoment.ts:81` makes a re-read instant.
- `tokens.css:187-192` holds the ribbon lines.
- `e2e/app-shell.spec.ts` AC-1 checks DESIGN tokens one way, so the extra ribbon lines don't fail it until they're removed.

**The AD-3/AD-7 fold-in.** It matches all four drift entries:
- the panel opens at once;
- the page is known only when the latest read has answered with none out, and a failed or in-flight read counts as unknown even with a cached copy;
- a late page fills Page once, only for the panel's own Book and only if untouched;
- the pages still show their copy;
- with no read out, the latest answer fills Page at the press.

This matches `useOptionalBookView` (`api/views.ts:279-293`), `useHomeView` `upToDate` (`:100-102`) and `useCardNoteFlow.tsx:53`.

**Plan D1–D15, FR-33 and the UX that did land:**
- read-ever (`is_finished`);
- nothing stored, with AD-11 and AD-12 untouched;
- the fade toward the theme's `shelf-wall` by `color-mix`, one token, segments on cards included;
- re-ink "Main or paused", none at 0% or without a Reading;
- the stamp on covers only, every size, `full` and `mini` as SVG, `aria-hidden`, visible in forced colors;
- the ribbon retired in the stamping story;
- Change color's swatches, the color line's swatch and the From cover dot at full color;
- Card notes and the meter unchanged;
- names unchanged;
- the finish fill then fade on one clock, instant under reduced motion;
- covers don't animate;
- `HomeUpNext` gets no `spineColor` (the placeholder takes only the stamp);
- Deferred records the first-reading cover fill (PRD Later);
- the `binds`, sources and AD-6/AD-7 Binds are updated;
- `color-mix` in Chromium is confirmed, and no new package is needed.
