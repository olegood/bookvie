---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-25'
storyId: '21.1'
storyKey: '21-1-log-a-page-from-my-phone'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-211-log-a-page-from-my-phone'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-21-1-log-a-page-from-my-phone.md'
generatedTestFiles:
  - 'frontend/e2e/phone-shell.spec.ts'
  - 'frontend/e2e/phone-pages.spec.ts'
  - 'frontend/e2e/phone-home.spec.ts'
  - 'frontend/scripts/phone-layout.test.mjs'
  - 'frontend/e2e/phone.ts (new helpers)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 21 intro and gate, Story 21.1, Stories 21.2 to 21.4 for the boundary)'
  - '_bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md (AD-6, AD-25)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md and EXPERIENCE.md (the phone layout, Flow 19)'
  - '_bmad-output/test-artifacts/atdd-checklist-20-1-finished-spines-step-back.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'frontend/e2e helpers and frontend/src, read for names, sizes and shipped behavior'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given `lib/phoneLayout` when the window is 412px or 860px wide with touch as the main pointer, 800px wide with a mouse, or 1100px wide with touch then the phone layout applies in the first two only, live as the window changes, with no setting, user-agent check or server field (AR111, UX-DR168) and a `check:api` test fails on an `@media` rule under `src/` with any other width or pointer condition, and on other code that asks `matchMedia` about either; `SequenceList.module.css`''s container query passes.' }
  - { id: AC-2, idSource: generated, text: 'Given `tokens.css` when it is compared with DESIGN.md''s `components.phone`, `bottom-bar`, `bottom-sheet` and `full-screen-header` then every property is there under its `--` prefix, all in this story, and a new leaf pins them (AR113).' }
  - { id: AC-3, idSource: generated, text: 'Given the built `index.html` and the shell''s markup, in either layout when they are read then the viewport tag keeps `width=device-width, initial-scale=1.0` and adds `interactive-widget=resizes-content`, so the page shrinks above the phone''s keyboard (AR119) and each page has one version of its content in the DOM: only one `nav` "Main" is rendered, and nothing is drawn twice with one copy hidden (AR112).' }
  - { id: AC-4, idSource: generated, text: 'Given a card note half typed on Home and an unsaved page number when the window grows past the condition and shrinks back then the panel is still open, both texts are there, and nothing was remounted; an open More sheet closes (AR115).' }
  - { id: AC-5, idSource: generated, text: 'Given a library with long titles, authors, tags, sequence names and a Purpose when Home, Catalog (each of its three views stored in turn), Book detail, Card notes (Boxes, List and one Book), Sequences, an open sequence, Stats, Backup and the not-found page render at 360px, 412px and 860 × 340 then none scrolls sideways, each is one column with 16px page padding, long titles wrap, and a chart that doesn''t fit scrolls inside its own box (UX-DR169, FR-34) and buttons and fields are 48px tall, every other control on Home used to log a page is at least 44px high, and spines are still 28px wide.' }
  - { id: AC-6, idSource: generated, text: 'Given any dialog, menu, panel or the Spine popover, still in its desktop form when it opens at 360 × 640 then it is at most the window''s width minus 32px, or the window''s width for a side panel, never taller than the window; its content scrolls and its buttons can be reached (UX-DR189).' }
  - { id: AC-7, idSource: generated, text: 'Given any page on the phone when it renders then the `nav` "Main" is a fixed 64px bar with Home, Catalog, Card notes and the button More, each an icon over its label, in place of the top nav; it comes after the page in Tab order, and Skip to content is still first (UX-DR170) and the current link has `aria-current="page"` and the accent color, weight and top line; Book detail marks Catalog; on Sequences, an open sequence, Stats and Backup, More looks active with `aria-current="true"`.' }
  - { id: AC-8, idSource: generated, text: 'Given the bar when Oleg taps More then a modal `dialog` "More" rises above the bar with Sequences, Stats, Backup and the Theme toggle, More has `aria-expanded="true"`, and the current page''s link has `aria-current="page"` (UX-DR171) and a link closes the sheet, opens its page and focuses its `h1`; a theme applies at once and leaves the sheet open; "×", a tap outside or Esc closes it with focus back on More (UX-DR172).' }
  - { id: AC-9, idSource: generated, text: 'Given the top nav, the bar and the More sheet when their code is read then all three render one list of links in `components/AppShell`, with `StatsNavLink`''s rule kept in each, and More is built on `components/BottomSheet`, which adopts the live regions while open (AR114, AR116).' }
  - { id: AC-10, idSource: generated, text: 'Given a page scrolled to its end, with Back to top shown when Oleg looks at the last control then the bar covers neither; Back to top sits above the bar, a focused field scrolls clear of it, the Spine popover places itself above it, and the finish moment counts a spine behind it as out of view (AR120).' }
  - { id: AC-11, idSource: generated, text: 'Given the phone''s page top when Home and any other page render, on the real app and on a development server, with and without the update notice then Home shows the wordmark at the left and the date at the right on one line; other pages start with their `h1`; the notice is a full-width band above; and the DEV pill follows the wordmark on Home and the heading in More (UX-DR174).' }
  - { id: AC-12, idSource: generated, text: 'Given a Main book at p.246 of 616 with 4 card notes, an Up next, two waiting Books, a sequence and a Side read when Home renders at 412 × 760 then the page field and Update are on the first screen, and the order, in the DOM too, is Main book card, Up next, Waiting for you, Sequence pane, On the side, bookcase slice with its meter (UX-DR175) and the card shows the 88 × 132px cover beside "Main book", the title and author, "⋯" at the top right, the percentage and "p.246 of 616", the gauge, the page row, the re-entry line, then **Add card note** and "4 card notes" side by side; that button reads "1 card note" for one and "See card notes" for none, and its name is its text.' }
  - { id: AC-13, idSource: generated, text: 'Given that Home when Oleg taps the field, types 271 and taps Update then the gauge moves to 44% and the card reads "p.271 of 616", with nothing scrolled (UX-DR191, NFR4) and the field has `inputMode` numeric, so the number keyboard opens; 2711 shows "Page must be between 0 and 616." under the field, keeps the typed value and saves nothing.' }
  - { id: AC-14, idSource: generated, text: 'Given no Main book, and separately an empty library when Home renders then the empty card with its Up next suggestion, "Last export", and the empty shelf with **New book** each fit the one column.' }
  - { id: AC-15, idSource: generated, text: 'Given the "⋯" menu or the Spine popover open on the phone when Esc is pressed (the emulated Back) then it closes through its `CloseWatcher`, by the same function the desktop''s Esc runs, focus goes back to its opener, the page stays, and no history entry was added or used; its own Escape handler does nothing meanwhile (AR117, AR116) and on the desktop no `CloseWatcher` is created and Esc works as before.' }
  - { id: AC-16, idSource: generated, text: 'Given a flow that ends with a finish on Home when the finish moment plays on the phone then it plays once, as on the desktop, and opening and closing More or "⋯" never replays it (AR116).' }
  - { id: AC-17, idSource: generated, text: 'Given dark theme, and separately forced colors when Home, the bar and the More sheet render then they use the existing dark tokens; under forced colors the bar and sheet have a `CanvasText` edge and the active item keeps its line; axe finds nothing new (UX-DR190).' }
  - { id: AC-18, idSource: generated, text: 'Given the pile''s host when the shell renders, in either layout then it is always there, outside `main` and before the bar, and the desktop pile looks and behaves as before (AR118).' }
  - { id: AC-19, idSource: generated, text: 'Given the changes above when `npm run check` runs then it passes with the new `phone` project (412 × 760, touch) running only `e2e/phone-*.spec.ts`, and no existing test is edited (AR122).' }
---

# ATDD Checklist: Story 21.1 Log a page from my phone

## Preflight

- **Branch:** `master` at `dba4fb8`, clean at the start.
- **Stack:** `fullstack`, auto-detected. Playwright (Chromium, Europe/Madrid) and `node --test` are the two frameworks this story needs.
- **Story:** 19 Given/When/Then criteria with no ids, numbered AC-1 to AC-19 in source order. The source is `epics.md`; no story spec exists yet, so the build writes it.
- **Epic gate:** `epics.md` records "Before Story 21.1: done".

## Generation Mode

AI generation, from the criteria and the source. The leaves were written in this session, one after the other, not by the parallel API and E2E subagents the config's `auto` allows: there is no API work (AR125: nothing on the server changes), and all leaves share one helper module.

## Test Strategy

One skipped leaf per criterion. Its first assertion is the criterion's own, so it is the first that can fail.

| AC | Level | Priority | File | First assertion |
|---|---|---|---|---|
| AC-1 | E2E | P0 | `phone-shell` | More is visible in the bar at 412px with touch |
| AC-2 | E2E | P1 | `phone-shell` | `--phone-button-height` is `48px` |
| AC-3 | E2E | P1 | `phone-shell` | the viewport tag has `interactive-widget=resizes-content` |
| AC-4 | E2E | P0 | `phone-shell` | More is visible, so its sheet can open and close on the flip |
| AC-5 | E2E | P0 | `phone-pages` | Home at 360px is no wider than the window |
| AC-6 | E2E | P1 | `phone-pages` | the Start dialog fits 360 × 640 |
| AC-7 | E2E | P0 | `phone-shell` | `nav` "Main" is the 412 × 64 band at y 696 |
| AC-8 | E2E | P0 | `phone-shell` | More has `aria-haspopup="dialog"` |
| AC-9 | Node | P1 | `phone-layout` | `components/BottomSheet.tsx` exists |
| AC-10 | E2E | P1 | `phone-shell` | Back to top ends above the bar |
| AC-11 | E2E | P1 | `phone-shell` | wordmark at 16px, date ending at 396px, one line |
| AC-12 | E2E | P0 | `phone-home` | Update is wholly on the first screen |
| AC-13 | E2E | P0 | `phone-home` | the page field is wholly on the first screen |
| AC-14 | E2E | P1 | `phone-home` | Home without a Main book is no wider than the window |
| AC-15 | E2E | P0 | `phone-home` | opening "⋯" makes one `CloseWatcher` |
| AC-16 | E2E | P1 | `phone-home` | More is visible (the finish itself ships) |
| AC-17 | E2E | P1 | `phone-shell` | the bar's background is dark `surface-inset` |
| AC-18 | E2E | P1 | `phone-shell` | the open pile's host comes after `main` |
| AC-19 | Node | P1 | `phone-layout` | the projects are `chromium` and `phone` |

E2E files are `frontend/e2e/<file>.spec.ts`; `phone-layout` is `frontend/scripts/phone-layout.test.mjs`, which `check:api` runs.

## Spec questions and assumptions

1. **AC-13 says 44%; the app shows 43%.** 271 of 616 is 43.99%, and the server rounds down (AD-6, `backend/bookvie/domain/progress.py:14`). This story changes nothing on the server, so the leaf expects 43%. The same slip is in EXPERIENCE.md, Flow 19, step 3. Either correct both texts to 43%, or type 272 (44.16%). **For Oleg to decide; the build shouldn't change the rounding.**
2. **AC-10, "counts a spine behind the bar as out of view".** `useFinishMoment` always calls `scrollIntoView`, and `fullyInViewport` doesn't know the bar. With only `scroll-padding`, the page would scroll but the fill would start during the scroll. The leaf checks that the page moves and the spine ends above the bar; the order is a follow-up below.
3. **AC-15** expects exactly one `CloseWatcher` for one opening of "⋯".
4. **AC-9** counts each of `/sequences`, `/stats` and `/backup` written once as a link target under `components/`, in `AppShell.tsx`, and one user of `BottomSheet`. Story 21.3 adds a second user (the filters) and must update that count.
5. **AC-16:** "⋯" isn't on Home after a finish with no Main book, so the leaf opens and closes More only.
6. **AC-17:** the active item's line under forced colors may be `CanvasText` or `Highlight` (the top nav uses `Highlight`).

## Green-phase follow-ups

Parts of the criteria that no leaf covers:

- **AC-1:** the `check:api` guard on `@media` and `matchMedia` about width or pointer. The build writes it; it should be shown to fail on a wrong rule. (done: `phone-layout.test.mjs:55`)
- **AC-9:** `StatsNavLink`'s replace rule in the bar and in More (a second press on Stats adds no history entry). (done: `phone-follow-ups.spec.ts:71`)
- **AC-10:** the fill starts only after the scroll that brings the spine out from behind the bar. (done: `phone-follow-ups.spec.ts:96`)
- **AC-11:** the update notice together with the DEV pill. (done: `phone-follow-ups.spec.ts:121`)
- **AC-12:** the re-entry line's place when the percentage has two or three digits. (done: `phone-follow-ups.spec.ts:134`)
- **AC-19:** the full `npm run check`, which is the build's and the review's to run. (done: the full `npm run check` of the automate run, 2026-12-25)

## Earlier leaves

- **This story adds no input to a result that existing leaves assert.** The suite runs with a mouse, so the condition never matches there. No existing test was edited, and none should need to be (epic gate).
- **Fed by later stories:** AC-5 stores each Catalog view itself, so 21.3's Tiles default doesn't change it. AC-4, AC-6 and AC-14 open the card note, the pile, New book and Book detail's dialogs, and assert only that they open, fit and can be reached. AC-6 keeps its 32px gap for the card note and the pile: when 21.2 makes them full screen, its ATDD must give them a gap of 0. AC-18 needs the open pile fully in the window.

## Helper probes

Helpers reused: from `library.ts`, `home.ts`, `sequences.ts`, `bookcase.ts`, `finish-moment.ts`, `back-to-top.ts`, `dev-mode.ts`, `update-notice.ts`, `pile.ts`, `card-note-keys.ts`, `card-note-boxes.ts`, `sort-direction.ts`, `stats.ts`, `tiles.ts`, `tile-marks.ts`, all unchanged.
Helpers added: `frontend/e2e/phone.ts` (window sizes, `onDesktop`, `mainBar`, `moreButton`, `moreSheet`, `openMore`, `nightly`, `LONG_LIBRARY`, `sidewaysOverflow`, `pageMargins`, `fitOf`, `misfits`, `topRowsIn`, `paintedOver`, `watchClosers`, `closers`, `historyPlace`).

Shipped numbers: a spine is 28px wide; Home at 412px is 612px too wide, and at 360px 664px; the Start dialog and the Spine popover are 424px wide in a 360px window; p.246 of 616 reads 39% and p.271 reads 43%.
Widths: 360, 412 and 860px with touch, 1100px with touch, 800 and 1280px with a mouse; device scale 1.
Storage keys: no new localStorage key.

The probes ran from temporary `*.probe.spec.ts` files under a temporary `phone` project (412 × 760, `isMobile`, `hasTouch`), with `TZ=Europe/Madrid npx playwright test -c phone.probe.config.ts phone-helpers.probe`. All were removed afterwards. Results:

| Helper | Conditions | Input | Returned | Wrong value refused |
|---|---|---|---|---|
| `sidewaysOverflow` | 360, 412, 860 | a page that fits; one 7px too wide | 0; 7 | yes |
| `pageMargins` | 360, 412, 860 | 16px padding, an inner scroller and a clipped helper; then a -1px shift | 16 and 16; 15 and 16 | yes |
| `fitOf`, `misfits` | 360, 412, 860 | an exact fit; 1px too wide; partly outside; full width with gap 0 | none; 1 reason; 3 reasons; none | yes |
| `topRowsIn` | light, dark, forced colors | a 2px top line | 2 | 0 for a color one step off |
| `paintedOver` | light, dark, forced colors | `Highlight`, `rgba(5, 0, 73, 0.8)` over white | `[55, 51, 109]`, found on 2 rows | throws on another color form |
| the condition | 412 and 1100 touch, 800 mouse | the media query | true, false, false | yes |
| `watchClosers`, `closers` | 412 | a page that makes one, then Esc | made 0 to 1, closed 0 to 1 | yes |
| `historyPlace` | 412 | Esc on a watcher; then `pushState` | unchanged; length and index up by 1 | yes |

Render before read: every one-shot read follows a web-first wait on the shipped UI it needs, or is itself polled.

## TDD Red Phase

Each leaf ran from a temporary un-skipped copy against the shipped app. **19 of 19 failed, each at its first assertion** (17 E2E, 2 node). The copies were removed.

| AC | First assertion | Shipped result |
|---|---|---|
| AC-1 | More is visible in the bar at 412px with touch | not found |
| AC-2 | `--phone-button-height` is `48px` | `""` |
| AC-3 | the viewport tag has `interactive-widget=resizes-content` | `width=device-width, initial-scale=1.0` |
| AC-4 | More is visible, so its sheet can open and close on the flip | not found |
| AC-5 | Home at 360px is no wider than the window | 664px too wide |
| AC-6 | the Start dialog fits 360 × 640 | at x 356px and y 680px, outside the window |
| AC-7 | `nav` "Main" is the 412 × 64 band at y 696 | the top nav's box |
| AC-8 | More has `aria-haspopup="dialog"` | not found |
| AC-9 | `components/BottomSheet.tsx` exists | missing |
| AC-10 | Back to top ends above the bar | 21,940px below the nav's top (the nav is still the top bar) |
| AC-11 | wordmark at 16px, date ending at 396px, one line | other positions, two lines |
| AC-12 | Update is wholly on the first screen | outside the window |
| AC-13 | the page field is wholly on the first screen | outside the window |
| AC-14 | Home without a Main book is no wider than the window | 612px too wide |
| AC-15 | opening "⋯" makes one `CloseWatcher` | none made |
| AC-16 | More is visible (the finish itself ships) | not found |
| AC-17 | the bar's background is dark `surface-inset` | transparent |
| AC-18 | the open pile's host comes after `main` | inside `main` |
| AC-19 | the projects are `chromium` and `phone` | `chromium` only |

**How far the later assertions were exercised.** The E2E leaves also ran against a throwaway stand-in (injected CSS, a fake bar and a fake More sheet), with soft assertions:

- **Passed in full:** AC-1, AC-4, AC-7, AC-8, AC-14, AC-16 and AC-17.
- **Partly passed:** AC-3, AC-5, AC-6, AC-10, AC-11, AC-12, AC-13, AC-15 and AC-18. The rest failed where the stand-in lacks the feature (the pane order, the wordmark on Home, the `CloseWatcher`, the pile's host and so on), so those assertions have not been seen to pass. AC-6 stopped at Finish, so its overlays after that haven't been opened by the leaf.
- **Nothing to learn from it:** AC-2 failed throughout, with no tokens to read. AC-9 and AC-19 read the source and the config, so they weren't run against it.

The stand-in runs found five leaf defects, now fixed: AC-16 counted the Main book's own fill, AC-10 counted `scrollIntoView` calls that move nothing, `pageMargins` counted a clipped table, AC-17 couldn't read a color with alpha, and AC-14 asked for more than its criterion.

## Implementation checklist

1. Add the `phone` project to `playwright.config.ts` (412 × 760, `isMobile`, `hasTouch`, `phone-*.spec.ts`) and make `chromium` ignore those files. **Do this first:** until then the phone leaves run in `chromium`, with a mouse. Un-skip AC-19.
2. `lib/phoneLayout`, the `check:api` guard, the tokens and the viewport tag: AC-1, AC-2, AC-3.
3. The one list of links, the bar, `BottomSheet` and More: AC-4, AC-7, AC-8, AC-9, AC-17.
4. One column on every page, and the overlays' widths: AC-5, AC-6, AC-14.
5. Home's order and card: AC-11, AC-12, AC-13.
6. The bar's space and the finish moment: AC-10, AC-16.
7. The `CloseWatcher` for "⋯" and the Spine popover, and the pile's host: AC-15, AC-18.
8. The check on the A34 by hand (AR123), recorded in the story's spec.

Un-skip a leaf when its task starts, and see it fail before making it pass. From `frontend/`:

- `npx playwright test --project=phone`
- `npx playwright test --project=phone -g "AC-12"`
- `node --test scripts/phone-layout.test.mjs`

## Suite

- Skipped as committed: 17 E2E and 2 node leaves; no failures.
- Prettier, `tsc -b` and oxlint pass (oxlint's warnings are in files this story didn't touch).
- The full `npm run check` was not run.
