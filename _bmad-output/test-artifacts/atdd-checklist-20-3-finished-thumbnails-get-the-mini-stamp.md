---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-22'
storyId: '20.3'
storyKey: '20-3-finished-thumbnails-get-the-mini-stamp'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-203-finished-thumbnails-get-the-mini-stamp'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-20-3-finished-thumbnails-get-the-mini-stamp.md'
generatedTestFiles:
  - 'frontend/e2e/finished-thumbnails.spec.ts'
  - 'frontend/e2e/finished-thumbnails.ts (the seeds, thumbRect, expectMiniStamped, expectMiniPlaceholder, miniPaper, MINI_NAVY)'
  - 'frontend/e2e/finished.ts (stampsOver extended: wordSize, wordInside, size, halo; stampPaper added; spineEdge moved in)'
  - 'frontend/e2e/finished-covers.ts (recordTileFrames extended: a shown cover is also visible)'
  - 'frontend/e2e/stats.ts (typesetLook, moved from stats-finished-automate.spec.ts)'
  - 'frontend/e2e/stats-finished-automate.spec.ts, finished-covers-automate.spec.ts (imports only: the moved helpers)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 20 intro and gate, Story 20.3)'
  - '_bmad-output/planning-artifacts/epic-20-test-leaves-2026-12-21.md (cross-cutting pitfalls, the Story 20.3 leaves and watch list)'
  - '_bmad-output/implementation-artifacts/epic-20-context.md'
  - '_bmad-output/implementation-artifacts/deferred-work.md (the AD-24 typeset-host drift entry: 20.3''s CoverThumb follows 20.2''s split)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md (Finished fade, Forced colors, Finished covers and the stamp, Stats finished list, Sequence list, Section pane, Main book card — empty; components.finished, components.finished-stamp)'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml'
  - '_bmad-output/test-artifacts/atdd-checklist-20-2-finished-covers-go-gray-and-stamped.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'frontend/src: components/Cover.tsx, components/CoverThumb.tsx (and their .module.css), components/FinishedCover.tsx, components/FinishedStamp.tsx (and their .module.css), components/finished.module.css, components/typesetCover.module.css, lib/finishedLook.ts, components/UpNextPane.tsx, components/MainBookCard.tsx, components/StatsFinishedList.tsx, components/SequenceList.tsx, styles/tokens.css'
  - 'backend/bookvie/views/models.py (HomeUpNext: finished, percent, paused)'
  - 'frontend/e2e: finished.ts, finished-covers.ts, finished-covers.spec.ts, fixtures.ts, home.ts, library.ts, tile-marks.ts, typeset-covers.ts, bookcase.ts, stats.ts, stats-finished.spec.ts, stats-finished-automate.spec.ts, sequences.ts, sequences-follow-ups.spec.ts, up-next.spec.ts'
  - 'knowledge (principles, headings and checklists only): data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, playwright-cli, fixture-architecture, network-first'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a finished Book in Up next, not yet started, with a picture cover, and separately one with no cover and one whose cover file fails to load when Home renders with a Main book (the Up next pane), and with none (the empty card''s suggestion) then the picture thumbnail is gray under the 20% `shelf-wall` wash with the mini stamp and no re-ink; the no-cover placeholder is unchanged but carries the mini stamp; and the failed picture falls back to the placeholder, stamped (UX-DR152, UX-DR154, UX-DR156) and a finished Book paused at 40% and in Up next is re-inked to 40% with `reink-line`, and a never-finished Up next Book''s thumbnail is drawn as before.' }
  - { id: AC-2, idSource: generated, text: 'Given finishes in the chosen range of a Book with a picture cover, a Book with no cover, a Book whose cover file fails to load, and a Book finished last year and now re-read at 12% when the Stats finished list renders, in light and in dark then every thumbnail carries the mini stamp: the picture gray and washed; the missing and the failed covers the typeset cover with its fill faded toward that theme''s `shelf-wall` and its plate at full strength, holding no text; and every row of the re-read Book, the earlier finish''s included, re-inked to 12%, because `percent` is the Book''s current Reading''s (UX-DR153, UX-DR159, UX-DR166, AR101) and each row still has one cover image, and the row''s name is unchanged.' }
  - { id: AC-3, idSource: generated, text: 'Given *Learn Rust*''s open page with a finished Book with a picture cover, a finished Book with no cover, a finished Book re-read at 13%, and a Book never finished when its rows render then the first is gray, washed and mini-stamped; the second is a faded typeset cover with the mini stamp; the third is stamped and re-inked to 13%; and the fourth is drawn as before (UX-DR159).' }
  - { id: AC-4, idSource: generated, text: 'Given `components/FinishedStamp` at `mini` when it is drawn on a 44×64 thumbnail then it uses the `--finished-stamp-mini-*` tokens (5.5px word, 0.06em spacing, 1px paper padding, 1px rules, `2px 2px 1px` word padding, no halo), turned −12deg and centered on the visible cover, the same in both themes, and it shows at every size (UX-DR156) and it scales with the thumbnail as an SVG, so the browser''s minimum font size can''t enlarge the word.' }
  - { id: AC-5, idSource: generated, text: 'Given a finished Book''s thumbnail whose cover is still loading when it loads then nothing is drawn over it while it loads, and the gray, the wash and the mini stamp appear with the cover at once (AR104) and the `img`, or the typeset box, stays the outermost 44×64 filled element and the plate its first filled child, so the finished layer doesn''t take the box''s place.' }
  - { id: AC-6, idSource: generated, text: 'Given forced colors when the thumbnails of finished Books render then the mini stamp keeps its `Canvas` paper and `CanvasText` rules and word; a picture''s gray and wash stay as drawn and its re-ink line is `CanvasText`; a typeset thumbnail is `Canvas` with a `CanvasText` border and a `Canvas` plate, and the cover hairline stays (UX-DR164).' }
  - { id: AC-7, idSource: generated, text: 'Given the Stats finished list and Home with finished Books, in both themes when axe runs then it finds no new violation, and the stamp adds no name or role (AR110, UX-DR165) and nothing animates on load (`app-shell.spec.ts:242`).' }
  - { id: AC-8, idSource: generated, text: 'Given the changes above when `npm run check` runs then it passes, and the existing tests the Epic 20 gate names for Story 20.3 change as it says, and no others.' }
---

# ATDD Checklist: Story 20.3 Finished thumbnails get the mini stamp

## Preflight

- **Branch:** `master` at `191093e`, clean at the start.
- **Stack:** `fullstack`, auto-detected: pytest and Playwright (Chromium only, Europe/Madrid); unit tests run with `node --test` over `src/**/*.test.ts`. This story changes no server code: every fact it reads shipped in Story 20.1 (`finished` and `percent` on `HomeUpNext`, `percent` on `SequenceBook` and `StatsFinish`).
- **Story:** 8 Given/When/Then criteria with no ids, numbered AC-1 to AC-8 in source order (registry above). The source is `epics.md`; no story spec file exists yet, so the build writes it.
- **Epic gate:** 20.3 isn't the first story of Epic 20, so the spine-drift stop doesn't apply. Stories 20.1 and 20.2 are `done` in `sprint-status.yaml`, and 20.2's automate commit is `191093e`. It is the epic's last story: automate, the retro, the trace and gate and the spine reconciliation follow it.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_browser_automation: auto`, `tea_execution_mode: auto`, `tea_capability_probe: true`.
- **Two hosts, two drawings.** Up next and the empty card's suggestion draw `components/Cover` at `thumb`: a picture `img` named "Cover of *Title*" with `object-fit: cover`, or the dashed "No cover" placeholder (`role="img"`). Neither host passes `finished` or `percent` today, and `Cover` draws no finished look at `thumb` (`look = thumb ? null : …`). The Stats finished list and sequence rows draw `components/CoverThumb`: an `alt=""` `img` contained at the bottom with a hairline, or, with no cover or a failed file, the typeset cover with no text (read: the Book's exact color with a plate; unread: the tile's unread look). Everything in it is `aria-hidden`.
- **What already ships:** `lib/finishedLook`, `finished.module.css` (`.faded`, `.wash`, `.reinkLine`, `.reinkTypeset`), `components/FinishedCover` (picture, typeset, placeholder; full stamp only) and `components/FinishedStamp` (`size: 'full'` only), and every `--finished-stamp-mini-*` token in `tokens.css` since 20.1. Following the AD-24 drift entry, a typeset host draws its own faded fill and re-ink with `finished.module.css`'s classes and the layer adds the stamp; `CoverThumb` follows the same split.

## Generation Mode

**AI generation.** The criteria name every state, color and size, and the selectors are the shipped ones: the Up next pane and the Main book card by their regions, "Cover of *Title*" and "No cover" images, the Stats row links by their `aria-label`, and the sequence rows by their title links. There's no new page to record.

**Execution: sequential, in this session.** The API worker has nothing to generate, because 20.3 changes no server code, view field or MCP tool. The e2e leaves and their helpers are written here, against the shipped helpers this session has already read. There's one spec file, so no two workers would write the same file.

## Test Strategy

One new spec, `frontend/e2e/finished-thumbnails.spec.ts`, with one leaf per criterion. Its seeds and shared checks live in `frontend/e2e/finished-thumbnails.ts`, as 20.2's live in `finished-covers.ts`. As in 20.2, the look is read from pixels at device scale 2, and the stamp is found as the inline SVG whose text is `FINISHED` (`stampsOver`).

**The hosts:**
- Home: 2 servers. One has a Main book and one doesn't. The Up next Book is switched between them with the `set-up-next` intent, an unasserted setup step.
- Stats: one `serverAtFakeToday` server, read at `range=allTime` so last year's and earlier finishes are listed.
- Sequences: one server holding *Learn Rust*.

**The seeds:**
- The flat-color PNGs of 20.2: `PORTRAIT`, `WIDE_COVER`, `KINDRED_COVER`, `EMMA_COVER` and `TIS_COVER`.
- 20.2's Books: *Dune* (picture), *Good Omens* (no cover), *Middlemarch* (broken file), *Kindred* (never read) and *Emma* (the never-finished Main book).

**Percentages** (`domain/progress` floors them):
- Up next re-read: p.132 of 330, 40%.
- Stats re-read: p.40 of 330, 12%.
- Sequence re-read: p.29 of 220, 13%.

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | E2E | P0 | `frontend/e2e/finished-thumbnails.spec.ts:121` | the Up next pane's finished, not-started *Dune* thumbnail, sampled clear of the stamp, is its color grayed and washed 20% toward the light `shelf-wall` |
| AC-2 | E2E | P0 | `finished-thumbnails.spec.ts:208` | the Stats row of finished *Dune* shows its picture grayed and washed (light first) |
| AC-3 | E2E | P0 | `finished-thumbnails.spec.ts:278` | *Learn Rust*'s first row, a finished picture, is grayed and washed |
| AC-4 | E2E | P1 | `finished-thumbnails.spec.ts:340` | the mini stamp's word is drawn at DESIGN.md's `mini-font-size` (5.5px) |
| AC-5 | E2E | P1 | `finished-thumbnails.spec.ts:387` | in the first frame a held Stats thumbnail shows its cover, the mini stamp is already drawn |
| AC-6 | E2E | P1 | `finished-thumbnails.spec.ts:443` | under forced colors the mini stamp's word is filled with `CanvasText` |
| AC-7 | E2E | P1 | `finished-thumbnails.spec.ts:503` | the stamped thumbnails are shown for axe to check: the Stats *Dune* row carries one mini stamp |
| AC-8 | Meta (e2e sources) | P2 | `finished-thumbnails.spec.ts:552` | `stats-finished.spec.ts` no longer pins *Dune*'s thumbnail as its exact `DUNE_SPINE` |

**Why these first assertions.** Each one fails on master today and is the exact new promise. Three criteria needed a choice:
- **AC-5** is about timing. Its first assertion uses the transition (the held cover arriving), not "no stamp while loading". Master passes the latter, because it draws no stamp at all.
- **AC-7**'s axe run and the names pass on master too. Its first assertion is the precondition the criterion is about, a stamped thumbnail shown for axe to check. This follows Story 17.1's AC-16 (`stats-finished.spec.ts:512`).
- **AC-8** is about the suite. Its first assertion pins the gate's named edit to `stats-finished.spec.ts:136`, as 20.2's AC-11 pinned its helper edits.

## Earlier leaves

- **Earlier leaves:** 20.3 adds two inputs, the thumbnail's finished look (the gray, the fade, the re-ink) and the mini stamp, to a result that existing leaves assert: a 44×64 thumbnail's look. None of those leaves can pass on the new input alone:
  - The gate names `stats-finished.spec.ts:136` and `sequences-follow-ups.spec.ts:551`. Both pin a finished typeset thumbnail in its exact spine color. The fade breaks them, and the build rewrites them, so they can't pass by accident.
  - Three leaves seed only Books that were never finished or not yet finished, so no stamp or gray reaches them: `up-next.spec.ts:130`, `:183` and `:441`; `catalog-typeset-covers.spec.ts:270`; and `finished-covers.spec.ts:532` and `finished-covers-automate.spec.ts:307` (*Kindred*, never read).
  - `stats-finished-automate.spec.ts:115` pins the forced `Canvas`, `CanvasText` and `Canvas` plate of *Dune*'s typeset thumbnail. A typeset thumbnail is already `Canvas` there (UX-DR164), and the fade doesn't change that. The stamp can't produce those three values, because `typesetLook` reads the box's own fill, its border and its first child.
- **Watch, not confounded:**
  - `stats-finished.spec.ts:73` counts DDIA's `img[alt=""]`. DDIA isn't re-read in `FINISHED`, so a re-ink copy never reaches it.
  - `up-next.spec.ts:453` and `:468` find "Cover of The Left Hand of Darkness" by name. A re-ink copy must stay `alt=""`. That Book is paused and never finished, so it gets no layer anyway.

## What each leaf covers after its first assertion

- **AC-1.**
  - *Up next pane, Main book* Emma:
    - *Dune* (finished, not started): gray and washed at all four corners. One mini stamp, at the `mini-*` size with no halo, aria-hidden, turned −12deg and centered. No re-ink, so its 40%-column fill is 0. The pane still holds one image.
  - Then three more Books are made Up next with the `set-up-next` intent:
    - *Good Omens* (no cover) and *Middlemarch* (broken file): the 44×64 dashed `surface-inset` placeholder, mini-stamped, with no "Cover of …" left.
    - *Bleak House*, paused at 40%: full color from its bottom to 40% under a 1.5–3px line, read 92% across. Its top corner is gray and washed, it is stamped, and the pane still holds one named image.
    - *Kindred*, never read: `filter: none`, opacity 1, no stamp, its own color.
  - *The empty card* (no Main book): *Dune* is suggested gray, washed and mini-stamped, with no re-ink. *Middlemarch*'s broken file falls back to the stamped placeholder.
- **AC-2.** At All time, in light and dark:
  - *Dune*'s row: gray and washed toward that theme's wall, mini-stamped.
  - *Good Omens* and *Middlemarch*: the typeset box's fill is exactly `fadedFill` (`color-mix` toward that theme's wall). Its plate is at 5/5/19/18 in `spine-label-strip` with no text, and the box is mini-stamped.
  - Both *Thinking in Systems* rows (2024's and 2025's finishes): full color to 12% under the theme's `spine-edge` line, gray and washed above, stamped.
  - The five row names are unchanged, and no image is exposed in the list. The stamp is the same size in both themes.
- **AC-3.** *Learn Rust*'s four rows, in order:
  - The picture: gray, washed and stamped.
  - The coverless Book: faded olive, plate full, stamped.
  - The re-read at 13%: full color to 13% under the line, gray above, stamped.
  - The never-read Book: the unread typeset cover (`spine-unread-fill`, `spine-unread-outline`, no plate), with no stamp.
- **AC-4.** In both themes:
  - The word: 0.33px letter spacing (0.06em of 5.5px), the navy ink, the token's weight.
  - The SVG: a numeric `viewBox` whose aspect matches the SVG's own size, and a `textLength` with the word's box inside the `viewBox`.
  - The paper and placement: sized `stampPaper('mini', textLength)` to ±0.5px, no halo, turned and centered.
  - Light and dark give the same markup and the same size.
- **AC-5.**
  - *Dune*'s Stats row, its cover held: no frame before the cover shows has a stamp, and every frame from then on has the stamp at the same rectangle. The thumbnail is gray once shown.
  - The `img` is still the 44×64 box `thumbnailLook` finds, with a transparent background, for *Dune* and for the re-read *Thinking in Systems*, whose re-ink must not take its place.
  - *Good Omens*' typeset box is the faded 44×64 box. Its plate is at 5/5/19/18 and is the box's first element child, in `spine-label-strip`.
- **AC-6.** Forced colors:
  - The stamp's `svg` has `forced-color-adjust: none` and paints both `Canvas` and `CanvasText`.
  - *Dune*'s picture stays gray and washed, and its hairline is `CanvasText`.
  - *Thinking in Systems*' re-ink line is `CanvasText` at 12%.
  - *Good Omens* is `Canvas` with a `CanvasText` border and a `Canvas` plate, and is stamped `CanvasText`.
  - Home's Up next stamp is `CanvasText` too.
- **AC-7.**
  - Stats: axe passes in both themes, run as `statsAxeViolations` runs it. The names are unchanged, no image is exposed in the list, and no animation runs in it.
  - Home's Up next pane, *Dune* stamped: axe passes in both themes, the pane's one image is "Cover of Dune", and nothing animates.
- **AC-8.**
  - `stats-finished.spec.ts` no longer pins *Piranesi* as `rgbOf(PIRANESI_SPINE)` or says "in its exact spine color".
  - `sequences-follow-ups.spec.ts` no longer pins GROUND as `rgbOf('#749076')`.

`npm run check` is the build's job, as are the gate's edits and the re-runs of `app-shell.spec.ts:242` ("nothing animates on load") and `stats-finished.spec.ts:512`.

## Existing tests this story changes (for the build)

This run changes no assertion in an existing test. Two shared helpers gain fields or a condition, and two spec-local helpers move, unchanged (Helper probes). So `stats-finished-automate.spec.ts` and `finished-covers-automate.spec.ts` change in their imports only. Both pass, as do `finished-covers.spec.ts` and `catalog-tile-marks-automate.spec.ts`, which use the extended `stampsOver` and `recordTileFrames`.

The build edits the leaves the Epic 20 gate names for Story 20.3 (`epic-20-test-leaves-2026-12-21.md`):
- **`stats-finished.spec.ts:136`** (AC-7 of Story 17.1):
  - *Dune*'s typeset thumbnail becomes `fadedFill(page, DUNE_SPINE, 'light')`, plate unchanged, mini stamp. The comment "in its exact spine color" is reworded.
  - *Piranesi*'s broken file becomes `fadedFill(page, PIRANESI_SPINE, 'light')`.
  - DDIA's `[44, 64, true]` stays.
- **`sequences-follow-ups.spec.ts:551`:**
  - GROUND becomes faded `#749076` with the plate unchanged and a mini stamp.
  - OWNERSHIP (`image: true`) and HOOD (unread) are unchanged.
- **Watch:**
  - `stats.ts` `thumbnailLook` and `typesetLook` find the box and the plate by position. The `img` or the typeset box must stay the outermost 44×64 filled element, and the plate its first child (AC-5 pins both).
  - `stats-finished.spec.ts:73`: DDIA's `img[alt=""]` count of 1. DDIA isn't re-read.
  - `stats-finished.spec.ts:512` and `app-shell.spec.ts:242` are re-run.
  - `stats-finished-automate.spec.ts:115`'s forced `{ Canvas, CanvasText, Canvas }` stays.
  - `up-next.spec.ts:130`, `:183` and `:441`, `catalog-typeset-covers.spec.ts:270`, `finished-covers.spec.ts:532` and `finished-covers-automate.spec.ts:307` pin unfinished thumbnails and stay as they are.
  - `Cover.tsx`'s comments "(not yet at `thumb`)" and "draws the finished look only at `main`" go with the change.

## Spec questions and assumptions for the build and review

1. **"Each row still has one cover image" (AC-2).** A Stats row's thumbnail is all `aria-hidden` (`CoverThumb`), so no row exposes a cover image to assistive tech. The leaf therefore reads the criterion as "no image is exposed in the list, and the names are unchanged". It doesn't count `img` elements, so a re-ink copy drawn as an `img alt=""` inside the hidden thumbnail passes. `stats-finished.spec.ts:73` counts DDIA's only, and DDIA isn't re-read. If the review reads "one cover image" as one `img` element, the re-ink copy must be drawn some other way.
2. **"The browser's minimum font size can't enlarge the word" (AC-4).** Playwright can't set Chromium's minimum font size: there's no flag or CDP call for it. The leaf pins the precondition instead:
   - an SVG with a numeric `viewBox` whose aspect matches its size;
   - the word's `textLength`, with its `getBBox` inside the `viewBox`;
   - the 5.5px token.

   A hand check in Chrome (Settings → Appearance → Customize fonts → Minimum font size) is the review's.
3. **The mini paper's size (AC-4).** The width is `textLength` plus the word padding's sides plus 2 × (paper padding + inner rule). The height is font size × line height, plus the word padding's top and bottom, plus 2 × (paper padding + inner rule). The outer rule is drawn over the padding (DESIGN.md: "on the mini they touch"). The same formula gives the shipped full stamp's 118×31 for its `textLength` of 88 (probe). If the build reads the geometry another way, say so in the story.
4. **The Up next re-ink (AC-1)** is read 92% across the 44×64 thumbnail, where the turned mini stamp ends above the 40% line. The gray above is read at the top-right corner sample, because 4px above the line lands on the stamp (probe).
5. **A re-read in Up next.**
   - *Bleak House*, paused at 40%, is re-inked.
   - *Dune* is finished and not started, so it has no current Reading and no re-ink (`finishedLook`'s `reink: null`). That matches "a re-read queued in Up next" in the epic context.
6. **Stats at All time (AC-2).** The criterion's "a Book finished last year" with "the earlier finish's included" needs both of *Thinking in Systems*' finishes (2024 and 2025) in range. The shipped-half run matched the five names.
7. **Sequence rows (AC-3)** are four Books of this story's own (ids 21 to 24), in a *Learn Rust* with the criterion's four kinds in order. `sequences.ts`'s *Learn Rust* has no picture and no re-read.
8. **The mini stamp's navy count** must be above 40, with one pixel per CSS pixel. The probe stamp showed 125.
9. **Typeset re-ink on a thumbnail** isn't in any criterion's leaf, because every re-read the criteria name has a picture. It is a green-phase follow-up (below). As 20.2's typeset tiles do (AD-24), the host draws the faded fill and the re-ink with `finished.module.css`'s classes and keeps the plate first.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] AC-1: the empty card's suggestion of a paused re-read at 40% (re-inked), and the Up next thumbnails in dark. (done: frontend/e2e/finished-thumbnails.spec.ts:125, AC-1's `noMain` block, Bleak House at 40%, added by the code review; the dark half is **Retired:** `Cover` at `thumb` draws the same `FinishedCover` wash, already pinned in dark at `CoverThumb` by AC-2 and at `Cover` `main` by `finished-covers-automate.spec.ts` (20.2), see `automation-summary.md` Step 2)
- [x] AC-2: a typeset re-read thumbnail: full `spineColor` below the level under the line, faded above, the plate on top and first. (done: frontend/e2e/finished-thumbnails.spec.ts:570, at 30% and 70%; its 100% edge in frontend/e2e/finished-thumbnails-automate.spec.ts:57)
- ~~AC-3: a sequence in dark, and a sequence row whose cover file fails (the faded typeset cover, stamped).~~ **Retired:** a sequence row is `CoverThumb` with the props AC-3 pins; its dark and failed-file paths are pinned on Stats by AC-2 (Piranesi, Middlemarch), see `automation-summary.md` Step 2.
- [x] AC-4: the mini stamp's markup is the same in `Cover` at `thumb` and in `CoverThumb`. (done: frontend/e2e/finished-thumbnails-automate.spec.ts:138; and the word paints apart from its rules, frontend/e2e/finished-thumbnails-automate.spec.ts:182)
- [x] AC-5: a held Up next (`Cover` at `thumb`) finished picture: nothing over it while loading, and its `img` named and 44×64. A held sequence row. (done: frontend/e2e/finished-thumbnails-automate.spec.ts:207 for Up next; the held sequence row is **Retired:** `CoverThumb`'s held load is pinned by AC-5 on Stats)
- ~~AC-6: Home's Up next re-ink line in `CanvasText`, and a sequence's rows under forced colors.~~ **Retired:** the line is `FinishedCover`'s `.reinkLine`, pinned `CanvasText` by AC-6 (Thinking in Systems) and by `finished-covers-automate.spec.ts` AC-9 (the Main book card); `CoverThumb` under forced colors is pinned by AC-6, see `automation-summary.md` Step 2.
- [x] AC-7: `app-shell.spec.ts:242` and `stats-finished.spec.ts:512` re-run; axe on a sequence page with stamped rows. (done: both re-ran green in the code review's full check and this run's; the sequence page in frontend/e2e/finished-thumbnails-automate.spec.ts:105)
- [x] AC-8: `npm run check`. (done: this run's full check, see `automation-summary.md` Step 4)

## Helper probes

- **Helpers reused:**
  - `fixtures.ts`: `test`, `expect`.
  - `bookcase.ts`: `finished`, `measureFill`, `SPINE_UNREAD_FILL`, `SPINE_UNREAD_OUTLINE`.
  - `dev-mode.ts`: `systemColor`.
  - `finished-covers.ts`:
    - seeds: `BLEAK_HOUSE`, `DUNE`, `EMMA`, `GOOD_OMENS`, `KINDRED`, `MIDDLEMARCH` and their ids; `KINDRED_RGB`, `PORTRAIT`, `PORTRAIT_RGB`, `TIS_COVER`, `TIS_RGB`, `WIDE_RGB`; `E2E`;
    - functions: `coverLoaded`, `cornersOf`, `coverServer`, `expectAsIs`, `holdCover`, `ownRect`, `ratioOf`, `stampTurn`, `tileFrames`.
  - `finished.ts`: `centeredOn`, `coverColumn`, `fadedFill`, `pixelsIn`, `Scheme`, `stampInk`, `washedGrayRgb`.
  - `home.ts`: `mainBookCard`, `stopAndRemove`, `upNextPane`.
  - `intents.ts`: `SET_UP_NEXT`, `sendIntent`.
  - `library.ts`: `AXE_TAGS`, `bookId`, `coverImage`, `designComponentValue`, `rgbOf`, `SPINE_LABEL_STRIP`, `SURFACE_INSET`.
  - `sequences.ts`: `bookRow`, `LEARN_RUST`, `listTitles`, `sequence`, `sequenceUrl`.
  - `stats.ts`: `finishedLink`, `finishedLinks`, `finishedList`, `labelsOf`, `statsAxeViolations`, `thumbnailLook`.
  - `tile-marks.ts`: `near`, `OLIVE`, `PURPLE`, `Rect`, `Rgb`, `rgbOf` (as `tupleOf`).
  - `typeset-covers.ts`: `count`, `pixelsAt`.
  - **Extended, probed:**
    - `finished.ts` `stampsOver`: the `Stamp` type gains `wordSize`, `wordInside`, `size` and `halo`, as new top-level fields, so `finished-covers.spec.ts:595`'s `toEqual` on `word` is unchanged.
    - `finished-covers.ts` `recordTileFrames`: a frame is `shown` only if the `img` is also `visibility: visible`, since `CoverThumb` hides its `img` until it loads. Tiles keep their `img` visible, so 20.2's callers see the same frames, and their leaves pass.
- **Helpers added:**
  - `finished.ts` `stampPaper`: a stamp's paper size from DESIGN.md's tokens. No helper derives a size from them.
  - `finished-thumbnails.ts`:
    - `thumbRect`: a list row's 44×64 thumbnail as a rectangle relative to the row. `thumbnailLook` finds the same box but returns its look, not where it is.
    - `expectMiniStamped`: one stamp over a scope, centered on a rectangle inside it, at the mini size with no halo and 40 navy pixels. It differs from 20.2's `expectStampedOnce`, which centers on its own target, checks no size or halo and wants more than 50 navy pixels.
    - `expectMiniPlaceholder`: `expectStampedPlaceholder` at 44×64 with the mini check.
    - `miniPaper` and `MINI_NAVY`.
    - The Story 20.3 seeds: `HOME_SHELF`, `NO_MAIN_SHELF`, `STATS_SHELF` with `TIS_REREAD`, `RUST_SHELF` with its four Books, `STATS_ALL_TIME` and `STATS_ROW_NAMES`.
  - **Spec-local in `finished-thumbnails.spec.ts`:** `PLATE` (Story 17.1's plate geometry), `rowImage` (a row's first `img`) and `expectWashed` (four corners grayed and washed).
  - **Moved, not new:**
    - `typesetLook`, unchanged, from `stats-finished-automate.spec.ts` to `stats.ts`.
    - `spineEdge`, unchanged, from `finished-covers-automate.spec.ts` to `finished.ts`.
- **Shipped numbers:**
  - The thumbnail: 44×64, measured by the probe on a Stats row (`thumbRect` 44×64 at the `img`'s own position) and on the Up next `img` (44×64). Asserted as measured.
  - The typeset plate: Story 17.1's 5/5/19/18, measured by the probe on this story's *Good Omens* row. Asserted as measured.
  - The mini tokens (5.5px, 0.06em, 1px, 1px, `2px 2px 1px`), the −12deg turn, the 20% wash and the 50% fade: read from DESIGN.md in the leaves. `tokens.css` matches them, which 20.1's token leaf pins.
  - The 12%, 13% and 40% come from the seeds, which `domain/progress` floors: p.40/330, p.29/220, p.132/330.
- **Widths:** no fractional border or outline width is read as computed. The placeholder's 1.5px dashed outline is checked by its style only.
- **Storage keys:** no new localStorage key.
- **Probes.** Each ran in a temporary `*.probe.spec.ts` under Desktop Chrome at 1280×900, device scale 2, as the leaves run, and was removed with `rm`. Command: `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished-thumbnails.probe.spec.ts`.
  - **`stampsOver`'s new fields, on a `setContent` mini stamp** (`viewBox="0 0 37.3 12.5"`, a 5.5px 800 word with 0.06em spacing, no shadow), with forced colors off and on:
    - Returned `wordSize` `{ 5.5px, 0.33px }`, `size` 37.2969×12.5 (Chromium's 1/64px layout), `halo` `none`, `wordInside` true, a −12 turn, and 125 navy pixels.
    - Correctly refused a stamp with a 1.5px shadow (halo `rgb(251, 248, 241) 0px 0px 0px 1.5px`), a word enlarged to 20px (`wordInside` false), a 118×31 stamp, and a target shifted 3px. `expectMiniStamped` rejected each of the last three.
    - The probe's own first width check (to 0.0005px) failed on the 37.2969. That was the probe's precision, not the helper. The leaves allow 0.5px.
  - **`stampsOver`'s new fields and `stampPaper`, on the shipped full stamp** (a 20.2 Catalog tile): size 118×31, `wordSize` `{ 14px, 2.52px }`, halo `… 1.5px`, `wordInside` true. `stampPaper('full', 88)` gave 118×31, and `('mini', 29.3)` gave 37.3×12.5. 117×31 was refused.
  - **`recordTileFrames`**, on a `setContent` row whose `img` is complete but `visibility: hidden`:
    - With the stamp added in the frame the `img` turns visible, it was seen in the first shown frame (frame 5).
    - Added 3 frames later, it was not.
    - No frame before showed the cover or a stamp.
  - **Corner sampling on 44×64**, with a grayscale `img` under a 20% wall overlay: light `[118, 117, 115]` against 118/117/115 expected; dark `[76, 76, 76]` against 77/77/76. The ungrayed `img` was refused.
  - **`coverColumn` with `measureFill` on 44×64** (a flat fill, a 2px `spine-edge` line and a centered mini stamp):
    - 40% read at 92%: 24.5px plus a 2px line, 0.4px off.
    - 12% and 13% read at 12%: 0.3px off.
    - A 20% fill measured against 40% was refused (12.6px off).
    - At 40%, the pixel 4px above the line is navy, the stamp's, so AC-1 reads the gray at the top corner instead (question 4).
  - **`thumbRect` on the running app** (Stats, All time): *Dune*'s returned 44×64 at the `img`'s position. *Good Omens*' returned 44×64. A heading with no thumbnail threw "no 44 × 64".
  - **The shipped halves**, in a second temporary spec, `finished-thumbnails.shipped.probe.spec.ts`, which takes today's look as the expected one. It passed:
    - AC-1's flows: the Up next switches and reloads, the placeholders at 44×64, the broken file, *Kindred* as is, and the empty card.
    - The Stats names, plates and forced typeset colors, and no image exposed in the list.
    - Axe on Stats and Home in both themes, and no animation.
    - AC-3's rows.
    - AC-5's held cover: the first shown frame was frame 7.
- **Render-before-read:** every one-shot read in the 8 leaves comes after a web-first wait on shipped UI it depends on: the row count (`finishedLinks` 5), `listTitles`, the pane's title link or the card's heading after a reload, `coverLoaded` on the named or first `img`, the placeholder's visibility, or the frame record's length. The polls on a typeset background are web-first. The red run found one leaf bug: in AC-5 the held cover arrived before the recorder's first frame (it showed at frame 0). The leaf now waits for 4 recorded frames before releasing the file, and the shipped-half run then saw the cover arrive at frame 7.

## TDD Red Phase

There are 8 skipped leaves, all in `frontend/e2e/finished-thumbnails.spec.ts`.

**Red today.** Each leaf ran from a throwaway un-skipped copy, removed with `rm`, after the probes it depends on last passed. The copy ran again after the AC-5 fix. Each leaf failed at its first assertion:

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `finished-thumbnails.spec.ts:135` | the Up next *Dune* corner is its full `[200, 60, 40]`, not `[118, 117, 115]` |
| AC-2 | `:227` | the Stats *Dune* corner is its full `[200, 60, 40]` |
| AC-3 | `:292` | *Learn Rust*'s first row is its full `[200, 60, 40]` |
| AC-4 | `:359` | no stamp, so no word at 5.5px |
| AC-5 | `:408` | the cover's first shown frame (7) has no stamp |
| AC-6 | `:458` | no stamp, so no `CanvasText` word |
| AC-7 | `:514` | no stamp over the Stats *Dune* thumbnail |
| AC-8 | `:557` | `stats-finished.spec.ts` still pins `background: rgbOf(DUNE_SPINE)` |

**Can they go green?** The shipped half of every journey passed against today's look (Helper probes). No leaf has run past its first assertion against a mini stamp, because there isn't one yet. Expect to correct a detail when it lands, and say so in the story. The likely places are the ±0.5px paper size, the 40-pixel navy count, the 2px re-ink tolerance on a 64px cover and the 92% column.

## Implementation checklist (for `bmad-build-auto`)

- [x] `components/FinishedStamp` at `mini`: the same inline `aria-hidden` SVG, built from the `--finished-stamp-mini-*` tokens, with its `textLength` measured in Chromium at 5.5px, weight 800 and 0.06em. No halo (`box-shadow: none`). `forced-color-adjust: none` with the forced `Canvas` and `CanvasText` rules. (AC-4, AC-6) (done: `frontend/src/components/FinishedStamp.tsx` and `.module.css`, 39.5×12.5; pinned by frontend/e2e/finished-thumbnails.spec.ts AC-4 and AC-6)
- [x] `components/FinishedCover`: draws the mini stamp on a thumbnail. The picture, typeset and placeholder treatments are unchanged. (AC-1 to AC-3) (done: `FinishedCover.tsx` `stamp` prop; pinned by frontend/e2e/finished-thumbnails.spec.ts AC-1 to AC-3)
- [x] `components/Cover` at `thumb`: the finished look from `finishedLook(finished, percent)`, as at `main`, with the mini stamp. `UpNextPane` and `MainBookCard`'s suggestion pass `upNext.finished` and `upNext.percent`. (AC-1) (done: `Cover.tsx`, `UpNextPane.tsx`, `MainBookCard.tsx`; pinned by frontend/e2e/finished-thumbnails.spec.ts AC-1)
- [x] `components/CoverThumb`: takes `finished` and `percent` from its host: Stats' `finish.percent` with `finished` true, and a sequence row's `book.finished` and `book.percent`. (done: `CoverThumb.tsx`, `StatsFinishedList.tsx`, `SequenceList.tsx`; pinned by frontend/e2e/finished-thumbnails.spec.ts AC-2, AC-3, AC-5 and :570, :635)
  - A picture gets the layer: gray, wash, re-ink copy and line, stamp.
  - A typeset cover draws the `finished.module.css` `.faded` fill and `.reinkTypeset` below the level, keeps the plate its first child, and gets the stamp.
  - A failed file is the faded typeset cover, stamped.
  - Nothing is drawn over a picture until it has loaded.

  (AC-2, AC-3, AC-5)
- [x] Forced colors, axe and names. (AC-6, AC-7) (done: pinned by frontend/e2e/finished-thumbnails.spec.ts AC-6 and AC-7, and frontend/e2e/finished-thumbnails-automate.spec.ts:105)
- [x] The gate's e2e edits (Existing tests above). Un-skip each leaf as its part lands, seeing it red first; then run `npm run check`. (AC-8) (done: the build's commit `991f857`; AC-8's leaf, frontend/e2e/finished-thumbnails.spec.ts:556)

**Run:** `cd frontend && TZ=Europe/Madrid npx playwright test e2e/finished-thumbnails.spec.ts`

There is no `data-testid`: the leaves select by role and name, and find the stamp by its word. No external service is mocked: covers are held with `page.route` on the app's own `/media/` path.

## Suite

- **Frontend checks:** `tsc -b` passes. oxlint reports nothing on the changed files, and Prettier passes on every changed file.
- **e2e:** 47 passed, 8 skipped, across `finished-thumbnails`, `finished-covers`, `finished-covers-automate`, `stats-finished`, `stats-finished-automate`, `catalog-tile-marks-automate` and `library-colors`. The rest of the e2e suite and the full `npm run check` weren't run, because the other shared files only gained exports or fields.
- **Validation (step 5):**
  - Every leaf is `test.skip` with exactly one declared id in its title, and each criterion has exactly one leaf.
  - Each leaf's first assertion that can fail is its criterion, after waits on shipped UI.
  - AC-5's leaf runs its transition (the held cover arriving).
  - No probe, red copy or shipped-half copy is left in the tree, and no Playwright CLI session was opened.
