---
title: 'Story 21.1: Log a page from my phone'
type: 'feature'
created: '2026-12-25'
status: 'done'
baseline_revision: '06ba6764755c56c625f94546fcda6572ac22a853'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/AGENTS.md'
  - '{project-root}/_bmad-output/implementation-artifacts/epic-21-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-21-1-log-a-page-from-my-phone.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-24), reconciled before the next epic: the finished stamp has a third size on the phone, `full` scaled to 66% on Home's Main book cover.
    evidence: |-
      AD-24 allows `full` and `mini` only. `MainBookCard.module.css` sets `--finished-stamp-scale: 0.66` in its phone block and `FinishedStamp.module.css` reads it, because the unscaled stamp is wider than the 88px cover. The property isn't in `tokens.css` and the size isn't in DESIGN.md, so Oleg may want to decide it.
    location: >-
      frontend/src/components/FinishedStamp.module.css
    severity: low
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: some phone sizes are literals, where the spine says that they come from DESIGN.md's phone tokens.
    evidence: |-
      `MainBookCard` (88 and 132px cover, 22px title, 14 and 10px gaps), `Gauge` (40px), `PageField` (88px), `StatsBars` (44px), `CardNotesPile` (64px) and `CatalogList` (200 and 140px). DESIGN.md's prose gives only the cover and the field.
    location: >-
      frontend/src/components/MainBookCard.module.css
    severity: low
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: the usable window ends one `--space-1` above the bar, not at its edge, and is read from the root's scroll padding.
    evidence: |-
      `base.css` sets `scroll-padding-bottom` to the bar's height plus `--space-1`, for the focus ring. `lib/usableWindow` `bottomInset()` reads it back for the Spine popover, the finish moment and the "⋯" menu.
    location: >-
      frontend/src/lib/usableWindow.ts
    severity: low
  - summary: >-
      Spine drift (AD-7, AD-25), reconciled before the next epic: `StatsNavLink` no longer exists; `PageLink` in `components/AppShell` keeps its replace rule.
    evidence: |-
      The spine names `StatsNavLink` in AD-7's "Same-page address replaces", AD-25's "One source per list" and the FR-16 row.
    location: >-
      frontend/src/components/AppShell.tsx
    severity: low
  - summary: >-
      Spine drift (AD-7), reconciled before the next epic: app info's readers and the update notice's place changed.
    evidence: |-
      The pill is `components/DevPill`; `components/Wordmark` (the desktop's top bar, and Home on the phone) and `AppShell`'s bottom bar read the mode. The phone has no top bar, so there the notice is the top band. The FR-26 row is out of date too.
    location: >-
      frontend/src/components/DevPill.tsx
    severity: low
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: the FR-34 row and the Structural Seed don't list the phone layout's new modules.
    evidence: |-
      Missing from the row: `lib/pileHost`, `lib/usableWindow`, `lib/usePileFlow`, `components/Wordmark`, `components/DevPill` and `components/dialogActions.module.css`. The Seed also lacks `phoneLayout`, `useCloseWatcher` and `BottomSheet`.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md
    severity: low
  - summary: >-
      The phone layout hasn't been checked on Oleg's Galaxy A34; everything so far is emulated in desktop Chromium.
    evidence: |-
      What would settle it: the five unticked A34 checks at the end of the spec, which only Oleg can do (the number keyboard, Android's Back, upright and sideways with the CSS widths).
    location: >-
      Galaxy A34, Chrome for Android
    severity: medium (unverified)
---

<intent-contract>

## Intent

**Problem:** On Oleg's Galaxy A34 every page is laid out 1024px wide, so Home's page field is off the screen and logging the night's page needs zooming and scrolling. bookvie has no phone layout.

**Approach:** Add the phone layout's foundation: one media condition with its hook and check, the phone tokens, a bottom bar with a More sheet, one column on every page, Home rearranged so the page field and Update are on the first screen, and Android's Back closing "⋯" and the Spine popover. The desktop doesn't change.

The story's 19 acceptance criteria are in `_bmad-output/planning-artifacts/epics.md`, "Story 21.1: Log a page from my phone" (line 5258). They all apply; the checklist numbers them AC-1 to AC-19 in source order.

## Boundaries & Constraints

**Always:**
- One condition, `(width < 1024px) and (pointer: coarse)`, exported by `lib/phoneLayout` as `PHONE_LAYOUT` with the one hook `usePhoneLayout()` (live, `matchMedia` + `useSyncExternalStore`). CSS repeats the literal in `@media`.
- `usePhoneLayout()` only where content order, a role, a name, a default or a behavior differs, never for a size, color or position. DOM order follows what is seen. Nothing is rendered twice with one copy hidden.
- Desktop CSS stays outside the condition; phone rules only add. Desktop markup may gain wrappers only if its look, names, order and behavior stay the same.
- A flip of the condition never remounts `main`, the page, `MainBookCard`, `PageField` or an open panel. An open More sheet closes and stays closed after flipping back.
- No overlay adds, replaces or goes back over a history entry to open or close.
- Phone sizes come from the new tokens. No new colors.

**Never:**
- No change to the server, stored fields, `schema.d.ts` or the agent tools. The percentage keeps rounding down (AD-6): 271 of 616 is 43.99%, so it shows **43%**, not the story's 44%. The committed leaf expects 43%; the slip in the story text is Oleg's to correct.
- No existing test from before this story is edited. If one seems to need it, the desktop is changing: stop and report.
- Not here: full-screen card note and pile, `show()` and `inert` for the pile (21.2); the Filters sheet, Tiles default, Catalog and Book detail rearranged, stars as marks (21.3); full-screen New book, Tags watcher, sequence rows rearranged, the drag handle hidden, the Stats chart opening at its latest bar (21.4). Those surfaces only have to fit and work in their desktop form.
- No user-agent check, setting, `data-testid` or native `disabled`. No spine edit (`ARCHITECTURE-SPINE.md`), no README edit. Nothing for Safari, Firefox or Samsung Internet.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Condition | 412 or 860px with touch; 800px with a mouse; 1100px with touch | Phone layout; desktop; desktop. Live on resize | None |
| Guard | An `@media` rule under `src/` with another width or pointer condition, or `matchMedia` asked about either outside `lib/phoneLayout` | `check:api` fails, naming the file. Container queries, `prefers-*` and `forced-colors` pass | None |
| Flip | Card note half typed, page field unsaved, or More open; the window grows past the condition and back | Panel open, both texts kept, same DOM nodes; More closed | None |
| Log a page | 246 of 616, type 271, Update | "p.271 of 616", 43%, nothing scrolled | None |
| Bad page | 2711, Update | Nothing saved, value kept | "Page must be between 0 and 616." under the field |
| Card notes button | 4, 1 or 0 notes, phone | "4 card notes", "1 card note", "See card notes"; its name is its text. The desktop keeps its label and name | None |
| Close More | "×", tap outside, Esc | Closed, focus on More, page and history unchanged | A native close that skips `cancel` still closes it |
| Link in More | Sequences, Stats or Backup, also for the page already open | Sheet closes, page opens, its `h1` has focus; Stats on Stats adds no history entry | None |
| Back on "⋯" or the Spine popover | Phone, Esc | Closes through its one `CloseWatcher` by the same function as the desktop's Esc; opener focused | A bare Escape keydown with no close request does nothing |
| Same, desktop | Esc | Closes as before; no `CloseWatcher` made | None |
| Finished spine behind the bar | Finish on Home, phone | The page scrolls it clear first, then the fill starts, once | The existing fallback timer still starts it |

</intent-contract>

## Code Map

All paths are under `frontend/` unless they start with `_bmad-output/`.

**Red-phase tests (committed, skipped; un-skip them, bodies unchanged):**
- `e2e/phone-shell.spec.ts`, `e2e/phone-pages.spec.ts`, `e2e/phone-home.spec.ts`, `scripts/phone-layout.test.mjs` -- 17 e2e and 2 node leaves. `e2e/phone.ts` has the helpers and libraries. The checklist's "Implementation checklist" gives the order and "Green-phase follow-ups" lists what no leaf covers.

**Shell:**
- `src/components/AppShell.tsx` -- header (skip link, wordmark with DEV pill, `nav` "Main", `ThemeToggle`, `UpdateNotice`), `main`, then the live regions portalled to `regionHost()`. `StatsNavLink` replaces the entry when already on `/stats`. AC-9's node leaf requires each of `/sequences`, `/stats` and `/backup` written once as a link target under `components/`, in `AppShell.tsx`.
- `src/components/BackToTop.module.css` -- fixed at `bottom: var(--space-6)`, z-index 10; popover and menu are 20.
- `src/components/PageHeading.tsx`, `src/lib/page.ts` -- the `h1` takes focus after a navigation. While a modal dialog is open the page is inert and can't take focus, and a sheet's own focus return would steal it: More must be closed, without its focus return, before the navigation renders.
- `src/lib/useAlertDialog.ts` -- the modal lifecycle to reuse in `BottomSheet` (showModal, adopts regions, `cancel` and `close` both routed to `onDismiss`). Its Tab cycle selects `button, input, textarea` and leaves out links, so More's links need handling without changing existing dialogs.
- `src/lib/announce.ts` -- `adoptRegions`/`releaseRegions`, and `regionHost`/`registerRegion`, a pattern for the pile's host.
- `index.html` -- the viewport tag.

**Tokens and base:**
- `src/styles/tokens.css` -- mirrors DESIGN.md's `components.*` (`_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md:661-698`). References become `var(--color-*)`, `var(--space-*)`, `var(--radius-*)`. `body`'s `min-width` is at the end. Never run a formatter on it.
- `src/styles/base.css` -- loaded after tokens. `--button-height` and `--space-page-x` are used across modules, so redefining them on `:root` under the condition here reaches most buttons, fields and page paddings at once.

**Home:**
- `src/pages/HomePage.tsx:~545-640` -- header line (date, "Last export" with no Main book), then `.grid` > `.main` (card, Sequence pane) and `.side` (Up next, Waiting, On the side), then the slice. For the phone's DOM order, only `SequencePane` needs another slot (between Waiting and On the side); the card stays where it is.
- `src/components/MainBookCard.tsx` -- `.side` (cover, two actions) and `.info` (eyebrow row with "⋯", pause slot, title, authors, edition, `Gauge`, `PageField`, `ReentryLine`). On the phone the actions come last in the DOM. `cardNoteButton` is a ref, so the button itself may move.
- `src/lib/cardNotes.ts` -- `seeCardNotesLabel`, `seeCardNotesName`; add the phone's label beside them, with a unit test.
- `src/components/PageField.*`, `Gauge.*`, `ReentryLine.*` -- field 110px on the desktop, 88px on the phone; `inputMode="numeric"` is already there.

**Overlays:**
- `src/components/MoreActionsMenu.tsx` -- `close()` is Esc's function; also used by `SequenceCard`.
- `src/components/SpinePopover.tsx` -- `keyDown` calls `onClose(true)`; placed by `placePopover` (`src/lib/spineColor.ts:107`) from the root's client size. Its `.pointer` hangs outside the box, so scrolling content needs an inner scroller or the pointer is clipped.
- `src/lib/useFinishMoment.ts:110` -- `fullyInViewport` uses `window.innerHeight`; `scrollIntoView({ block: 'nearest' })` already respects `scroll-padding`.
- `src/components/CardNotesPile.tsx`, `src/lib/usePileFlow.tsx` -- rendered by Book detail and Card notes inside `main`; keeps `showModal()` in both layouts here.
- Dialogs: `ConfirmDialog`, `DuplicateDialog`, `StartDialog`, `FinishDialog`, `SequenceDialogs`, `CardNotePanel`, `SidePanel` modules.

**Pages with fixed columns or widths:** `SequencePage`, `BookDetailPage`, `CardNotesPage`, `CatalogPage`, `CatalogList`, `CatalogTiles`, `SearchTitles`, `AddBookPane`, `BackupPage`, `StatsPage`, `Bookcase` modules; `StatsBars`, `StatsFinishedList`, `SequenceList`, `SequenceCard`, `FilterChips`, `UpNextPane`, `WaitingPane`, `UpdateNotice`, `CardNoteBox` modules.

**Deferred-work intake:** none name story 21.1 or Epic 21 with an open entry; no "spine drift" entry is open (checked 2026-12-25).

## Tasks & Acceptance

**Execution:**
- `playwright.config.ts` -- add the `phone` project (Chromium, 412 × 760, `isMobile`, `hasTouch`, only `phone-*.spec.ts`), and have `chromium` ignore those files -- first, or the phone leaves run with a mouse.
- `src/lib/phoneLayout.ts`, `scripts/phone-layout.test.mjs` -- the condition, the hook, and the guard. Cover `min-`/`max-`, range syntax, `device-width`, `inline-size`, `any-pointer` and `hover`. Prove the guard on sample wrong rules inside the test, and on the allowed ones.
- `index.html`, `src/styles/tokens.css`, `src/styles/base.css` -- viewport key; the four token groups; page width, page padding, control heights and `scroll-padding-bottom` under the condition.
- `src/components/AppShell.*`, new `BottomSheet.*` and any small shell parts -- one list of links; top nav or bar; More on `BottomSheet`; Book detail marks Catalog on the phone only; the pile's host after `main` and before the bar, in both layouts; the header on the phone holds only the skip link and the notice; the bar above everything in `main`.
- `src/lib/useCloseWatcher.ts`, `MoreActionsMenu.tsx`, `SpinePopover.tsx` -- the shared hook. One watcher per opening, not one per render. While it is live the overlay's Escape handler returns without `preventDefault`, or Chrome drops the close request.
- `CardNotesPile.tsx` or `usePileFlow.tsx` -- render the pile into the host.
- `HomePage.*`, `MainBookCard.*`, `PageField.module.css`, `Gauge`, `ReentryLine`, `src/lib/cardNotes.ts` (+ test) -- Home's top line, pane order, card layout and card notes label.
- `BackToTop.module.css`, `SpinePopover.*`, `src/lib/useFinishMoment.ts` -- the usable window ends at the bar's top edge. One shared helper reads that inset from the token's effect (for example the root's computed `scroll-padding-bottom`), so the desktop gets 0.
- Every page and dialog module listed above -- one column, 16px page padding, wrapping titles, no sideways scroll; dialogs fit the window, their content scrolls and their buttons stay in view.
- `e2e/phone-*.spec.ts` -- un-skip the leaves, and add leaves for the follow-ups: a second press on Stats in More adds no history entry; the fill starts only after the scroll that clears the bar; the notice together with the DEV pill; the re-entry line below the page row at a one- and a three-digit percentage. Reuse helpers.

**Acceptance Criteria:**
- Given the story's criteria AC-1 to AC-19, when the un-skipped leaves and the added ones run in the `phone` project, then all pass with the ATDD bodies unchanged.
- Given buttons (the `Button` component) and text, number, search and select fields on any page, when they render on the phone, then they are 48px tall, and "⋯", "×", the title link's row and the theme options on the way to logging a page are at least 44px high. Icon buttons in sequence rows may keep their size until 21.4.
- Given Home whose view failed to load on the phone, when it renders, then the wordmark still starts the page and the failure line and **Try again** fit the column.
- Given the desktop, when every e2e spec from before this story runs in `chromium`, then all pass unedited.

## Spec Change Log

## Review Triage Log

### 2026-12-25 — Review pass
- verdicts: 52 findings — high 0, medium 9, low 33, false 6, maybe-false 4
- findings:
  - `[maybe-false]` `[defer]` The number keyboard on the A34 is untested (Intent) — needs the phone itself. Oleg's A34 check, unticked in this spec, settles it.
  - `[maybe-false]` `[defer]` Android's Back on the A34 is untested, "nothing open, goes back a page" included (Intent) — needs the phone itself. Oleg's A34 check, unticked in this spec, settles it.
  - `[maybe-false]` `[defer]` The layout on the A34, upright and sideways, is only emulated (Intent) — needs the phone itself. Oleg's A34 check, unticked in this spec, settles it.
  - `[maybe-false]` `[defer]` The A34 check is in the spec as a blank form (Intent) — needs the phone itself. Oleg's A34 check, unticked in this spec, settles it.
  - `[false]` `[reject]` The gauge reads 43%, the story says 44% (Intent) — 271 of 616 is 43.99% and AD-6 rounds down; the committed AC-13 leaf expects 43%. The story's text is Oleg's to correct.
  - `[false]` `[reject]` `cardNotes.test.ts` was touched though "no existing test is edited" (Intent) — it gained one import and one test; no existing assertion changed.
  - `[false]` `[reject]` Catalog's List scrolls sideways in its own box (Intent) — the page itself never scrolls sideways, which is what the criterion asks; List only has to fit in its desktop form.
  - `[low]` `[patch]` AC-6 leaves out the Duplicate dialog, the filter popups and More at 360 × 640 (Intent) — leaves added for the Duplicate dialog and the Tag and Publisher popups; More is checked at 412 × 760 only.
  - `[low]` `[patch]` Wrapping is asserted on Home's panes only (Intent) — leaf added for the Sequence pane, the Sequence card and Stats at 360px.
  - `[low]` `[reject]` "One column" is asserted directly on Home and an open sequence only (Intent) — no page fails it: the sideways-overflow and margin checks cover every page, and the screenshots taken in this review show one column.
  - `[medium]` `[patch]` Sequence rows' icon buttons stay 32px, an exemption the story doesn't make (Intent) — now 48 × 48px on the phone, with a size check.
  - `[low]` `[reject]` "Last control not covered" is checked on Card notes only (Intent) — one rule in `base.css` pads every page's end; no page overrides it.
  - `[false]` `[reject]` AC-16 never opens "⋯" after a finish (Intent) — Home shows no "⋯" after a finish with no Main book, so there is nothing to open.
  - `[low]` `[reject]` axe doesn't run on More in forced colors (Intent) — More runs axe in light and dark, and its forced-colors edge has its own check; forced colors change no names or roles.
  - `[low]` `[reject]` Live regions over More are checked by source only (Intent) — `BottomSheet` uses the same `useAlertDialog` as every other dialog, which has behavioral tests.
  - `[low]` `[reject]` No test looks for a user-agent check (Intent) — the code has none; a wider guard is more code against a branch nobody wrote.
  - `[false]` `[reject]` Desktop markup changed: links, skip link, wrappers, stamp scale (Intent) — the desktop suite passes unedited; the wrappers use `display: contents` or keep the layout, and `scale` defaults to `none`.
  - `[false]` `[reject]` Work beyond the criteria: failed-load wordmark, focus to `main`, title-row target, pile CSS (Intent) — each serves a stated criterion and none takes over a later story, as the finding itself says.
  - `[low]` `[defer]` AD-24: the stamp has a third size, 66% on the phone's Main book cover (Spine) — an unscaled `full` stamp is wider than the 88px cover; the code is right and the spine is out of date; deferred for the per-epic reconciliation.
  - `[low]` `[defer]` AD-25: some phone sizes are literals, not tokens (Spine) — the code is right and the spine is out of date; deferred for the per-epic reconciliation.
  - `[low]` `[defer]` AD-25: the usable window ends one `--space-1` above the bar, read from the scroll padding (Spine) — the code is right and the spine is out of date; deferred for the per-epic reconciliation.
  - `[low]` `[defer]` AD-7, AD-25: `StatsNavLink` no longer exists (Spine) — the code is right and the spine is out of date; deferred for the per-epic reconciliation.
  - `[low]` `[defer]` AD-7: the DEV pill and app info moved, and the notice is the phone's top band (Spine) — the code is right and the spine is out of date; deferred for the per-epic reconciliation.
  - `[low]` `[defer]` AD-25: the FR-34 row and Structural Seed lack the new modules (Spine) — the code is right and the spine is out of date; deferred for the per-epic reconciliation.
  - `[low]` `[patch]` The side panel's footer outgrows its reserved 74px (Blind) — the 7px claim is wrong: `SidePanel.tsx` reserves the measured height. The 4px focus ring did end under the footer; fields now have an 8px scroll margin, with a leaf that fails without it.
  - `[medium]` `[patch]` A dialog reserves one row of buttons, but the row can wrap (Blind) — measured at 360px: Edit card note took two rows. The three buttons now share one row and the reserve covers the ring; leaf added.
  - `[low]` `[reject]` A flip with More closed drops focus to `body` (Blind) — real but rare: upright and sideways on the A34 are both inside the condition, so turning the phone never flips the layout; the fix adds focus or state handling for a flip only a resized window makes.
  - `[low]` `[reject]` `MainBookCard` remounts its two actions on a flip (Blind) — real but rare: upright and sideways on the A34 are both inside the condition, so turning the phone never flips the layout; the fix adds focus or state handling for a flip only a resized window makes.
  - `[low]` `[reject]` `SequencePane` remounts on a flip (Blind) — real but rare: upright and sideways on the A34 are both inside the condition, so turning the phone never flips the layout; the fix adds focus or state handling for a flip only a resized window makes.
  - `[low]` `[reject]` Home has no wordmark while it loads on the phone (Blind) — real for the moment before the first answer; a loading branch for it is not worth its code.
  - `[low]` `[reject]` The guard misses `innerWidth`, touch and user-agent checks (Blind) — no code branches the layout that way; the guard covers the forms the code uses.
  - `[low]` `[patch]` The guard test is labelled AC-3 (Blind) — now AC-1.
  - `[low]` `[patch]` Comments in `StatsBars` and `Gauge` contradict the CSS (Blind) — both corrected.
  - `[low]` `[patch]` The Stats chart clips the outer bars' focus outline (Blind) — 2px of side padding on the phone.
  - `[low]` `[patch]` The Stats-in-More leaf doesn't check focus (Blind) — the `h1`'s focus is asserted.
  - `[medium]` `[patch]` Dialogs with a stuck button row are barely tested when short (Blind) — the sideways leaf now covers Start, Finish, Move to another sequence and Duplicate too.
  - `[low]` `[patch]` The `phone` project's comment calls it the A34 (Blind) — the comment now says desktop Chrome with touch at the A34's size.
  - `[medium]` `[patch]` A `CloseWatcher` left alive after a touch close would go unnoticed (Gap) — leaf added; it fails without `watcher.destroy()`.
  - `[low]` `[patch]` A watcher per render would go unnoticed for the popover (Gap) — the same leaf asserts exactly one per opening.
  - `[low]` `[patch]` Focus after growing with More open is unchecked (Gap) — leaf asserts `main` is focused.
  - `[medium]` `[patch]` A tap over the bar with More open is untested (Gap) — leaf added: the sheet closes and the address stays.
  - `[low]` `[patch]` The desktop nav could mark Catalog on Book detail (Gap) — leaf asserts no mark.
  - `[medium]` `[patch]` Stuck buttons are checked in one dialog only (Gap) — see the Blind row on short dialogs.
  - `[low]` `[patch]` Cut names on three surfaces would go unnoticed (Gap) — leaf added at 360px.
  - `[low]` `[patch]` Filter popups are never opened on the phone (Gap) — leaf added for Tag and Publisher.
  - `[low]` `[patch]` Add in a sequence's search results has no size check (Gap) — added to the size leaf.
  - `[medium]` `[patch]` The pile's next note opens at the last one's scroll (Edge) — the card is keyed by note; the leaf fails without the key.
  - `[medium]` `[patch]` Edit card note's buttons wrap over the focused field (Edge) — see the Blind row on wrapping.
  - `[low]` `[patch]` The side panel's scroll padding is 7px short (Edge) — see the Blind row on the side panel: only the ring was hidden.
  - `[medium]` `[patch]` "⋯" just above the bar hides its last item (Edge) — the whole menu scrolls clear on open; the leaf fails without it.
  - `[low]` `[patch]` Content shows through the Spine popover's "×" (Edge) — the phone's "×" is opaque.
  - `[low]` `[reject]` A flip unmounts the focused control (Edge) — real but rare: upright and sideways on the A34 are both inside the condition, so turning the phone never flips the layout; the fix adds focus or state handling for a flip only a resized window makes.

### Review Findings

Code review, 2026-12-25, in a new session. Five layers (Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check), none failed. "Measured" means a temporary probe in the `phone` project, removed afterwards.

- [x] [Review][Decision] Three phone sizes have no source in DESIGN.md — the Main book title at 22px (`book-title-lg` is 34px), the gauge figure at 40px (`gauge-figure` is 44px, and Book detail's gauge changes too) and the FINISHED stamp at 66%. DESIGN.md's Phone layout keeps the desktop's type for anything it doesn't name. 22px and 40px are the mock's; the unscaled stamp is wider than the 88px cover. Keep them and add them to DESIGN.md, or go back to the desktop's sizes. **Oleg, 2026-12-25: keep all three.** Deferred: adding them to DESIGN.md, before the next epic.
- [x] [Review][Patch] Medium. In a dialog that overflows, the couldn't-save line lands wholly behind the stuck buttons, so a failed save looks like nothing happened. Measured in Card note, Start and Finish at 860 × 340 and 412 × 380: the line is at y 241 to 262, the opaque row starts at 241 [frontend/src/components/dialogActions.module.css:6]
- [x] [Review][Patch] Medium. "Page must be between 0 and 616." lands behind the bottom bar when the window is as short as with the keyboard open. Measured at 412 × 380, 420 and 450: the message starts 4px below the bar's top edge. The couldn't-save line has the same place [frontend/src/components/PageField.tsx:134]
- [x] [Review][Patch] Medium. A filter popup can open behind the bar. Measured held sideways: Tag opens at y 275.5 with the bar at 276, and with 20 tags and no matching Book its last 50px can't be reached at all [frontend/src/components/FilterChips.module.css:162]
- [x] [Review][Patch] Low. The Spine popover opens scrolled past the start of a long title when held sideways, because focus scrolls the new inner scroller. Measured: 32px [frontend/src/components/SpinePopover.tsx:144]
- [x] [Review][Patch] Low. A swipe past the end of the More sheet or the Spine popover scrolls the page behind it. Measured: 152px and 75px [frontend/src/components/BottomSheet.module.css:60]
- [x] [Review][Patch] Test gap: no leaf opens More held sideways, where its body has to scroll to reach Theme (it works: measured) [frontend/e2e/phone-follow-ups.spec.ts]
- [x] [Review][Patch] Test gap: no leaf opens the Spine popover in a window short enough for its content to scroll [frontend/e2e/phone-follow-ups.spec.ts]
- [x] [Review][Patch] Test gap: no leaf sees the live regions inside the open More sheet; AC-9 only matches source text (it works: measured) [frontend/e2e/phone-follow-ups.spec.ts]
- [x] [Review][Patch] Test gap: no leaf checks the FINISHED stamp on Home's 88px cover (it fits: measured) [frontend/e2e/phone-follow-ups.spec.ts]
- [x] [Review][Patch] Test gap: no leaf checks that a search label sits above its field (it does: measured) [frontend/e2e/phone-follow-ups.spec.ts]
- [x] [Review][Defer] Medium. Android's Back with a Language, Tag or Publisher popup open leaves Catalog: the popups hold no `CloseWatcher` (measured: none made) [frontend/src/components/FilterChips.tsx:84] — deferred: AD-25 names the overlays that hold one and leaves these out, and Story 21.3 replaces them with the Filters sheet
- [x] [Review][Defer] Low to medium (unverified). Larger text in Chrome for Android could wrap a dialog's button row, and the reserve in `base.css` is for one row [frontend/src/styles/base.css:146] — deferred: open Edit card note on the A34 with Oleg's own text size and look for one row
- [x] [Review][Defer] Spine drift (AD-7, AD-24, AD-25), reconciled before the next epic: the build's six entries hold, but three leave places out [_bmad-output/implementation-artifacts/deferred-work.md] — deferred: the missing places are listed there

How the patches work: `lib/usableWindow` `bringIntoView()` scrolls an element clear of the bar or of a dialog's stuck buttons, on the phone only. `lib/announce` calls it for an alert line inside a dialog or a form, `PageField` for its message, `FilterChips` for an opened popup, and the "⋯" menu for itself. Eight leaves were added to `phone-follow-ups.spec.ts`; each was seen to fail with its guard removed.

- Follow-up risk: the "⋯" menu's scroll on open; covered by `phone-follow-ups.spec.ts` ("⋯" just above the bar opens with its whole menu clear of the bar); existing, failed with the scroll removed.
- Follow-up risk: the shared dialog buttons and their reserved space; covered by `phone-follow-ups.spec.ts` (held sideways, a dialog's buttons stay in view; Edit card note keeps its buttons on one row); existing, failed with `position: sticky`, the reserve and the tighter padding removed in turn. The failed-save bug above was in this patch, and has its own leaf.
- Follow-up risk: the 48px sequence buttons; covered by `phone-follow-ups.spec.ts` (the panes' buttons are 48px); existing, failed with the size removed.
- Full check, 2026-12-25, after the last patch: `caffeinate -i npm run check` exited 0. pytest 3133 passed, unit 549 passed, e2e 1382 passed.
- CI: run 51771371829 on 74d7ae8 passed (2026-12-25). It is older than this story's first commit (06ba676), so CI hasn't run on this story yet.

Rejected:
- `false` A refused field's message can hide under a dialog's buttons (Edge): measured with a refused Page at 860 × 340 and 412 × 380; the message ends 28px or more above the row.
- `false` Back while editing a Purpose leaves the page (Blind): AD-25 says so on purpose ("Not overlays: Edit purpose and the search fields").
- `false` `usePileFlow` renders nothing without a host (Blind): only a press opens the pile, and the shell registers the host when it first commits.
- `false` A layout flip could break `useCloseWatcher` (Blind): measured with "⋯" open; after growing, and after growing and shrinking, one Esc closes it.
- `false` The guard lets a height condition pass (Blind): AC-1 is about width and pointer only.
- `low` The guard skips `lib/phoneLayout.ts` itself (Blind): one small file whose only job is the condition; a check of it is more code than the risk.
- `low` Opening More empties an error shown on the page (Blind): real (measured), but the line was already read out and shown, every modal does this, and the fix adds an option to `useAlertDialog`.
- `low` `bottomInset()` reads the scroll padding back (Blind): the spec's own suggestion, already logged as spine drift, and the bar leaves (AC-10) fail if it stops matching.
- `low` A flip remounts Home's Sequence pane and two card buttons, and drops focus there (Auditor, Edge): the A34 is inside the condition both ways up, and what AR115 protects is kept.
- `low` Book detail and an open sequence don't start with their `h1` (Auditor): Book detail's order is Story 21.3's, and DESIGN.md puts "All sequences" first.
- `low` Home has no wordmark while it loads (Auditor, Edge): a moment before the first answer; a loading branch isn't worth its code.
- Not a code finding: AC-13's 44% (the app's 43% is right) is the story text's slip, for Oleg to correct. The A34 check follows the manual-AC rule below.

## Design Notes

- **Rules for whoever implements this, and any subagent:**
  - Never run `git stash`, `git checkout`, `git switch`, `git restore`, `git reset` or `git clean`, and don't commit. To undo a mutation, reverse that same edit.
  - Before adding any helper, type, constant or locator to `e2e/`, run `grep -n '^export' frontend/e2e/*.ts` (`library.ts` first) and look for inline copies in the specs. Import or extend with an optional parameter; a general helper goes in `library.ts`. Report any helper you added and why.
  - One Playwright process at a time in `frontend/`; finish it before returning and never leave one in the background. Run Playwright after `npm run build` from the repo root if the suite's global setup doesn't build.
  - Any run of the full check or the whole e2e suite is `caffeinate -i <command> > <log in the scratchpad> 2>&1` with nothing after it: no `; echo`, no pipe, no `|| true`. Read the counts from the log in a separate command.
  - Format only changed files, with `npx prettier --write <file>` inside `frontend/`.
- **UX sources:** DESIGN.md → Phone layout (line 996) and EXPERIENCE.md → Phone layout (line 820), both under `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/`. The spines win over the mock.
- **Bar and scrim:** More is modal, so the bar is inert behind the scrim, and a tap anywhere outside the sheet, the bar included, only closes it. Close on `click`, not `pointerdown`, so the tap doesn't land on what is underneath.
- **Flip with More open:** its opener is gone, so focus goes to `main`, not `body`.

## Verification

**Commands:**
- `npm run check:api` -- expected: exit 0, with AC-9, AC-19 and the guard un-skipped.
- `cd frontend && TZ=Europe/Madrid npx playwright test --project=phone` -- expected: every leaf passes, none skipped.
- `caffeinate -i npm run check > <scratchpad>/check.log 2>&1` from the repo root, with no other Playwright run going -- expected: exit 0.
- `git diff --stat <baseline> -- backend frontend/src/api/generated` and `git diff --name-only <baseline> -- 'frontend/e2e/*.spec.ts'` -- expected: the first is empty; the second lists only `phone-*.spec.ts`.

**Manual checks (Oleg, on the A34; AR123). Not run by the build:**
- [x] The phone opens the `--dev` server on 8766 over USB port forwarding. If it doesn't, stop for Oleg's decision.
- [x] The phone layout applies upright and sideways. CSS widths and display-size setting: not noted.
- [x] The page row and Update are on the first screen.
- [x] The number keyboard opens and covers neither the field nor Update; the bar sits above it, with room left when sideways.
- [x] Back closes More, "⋯", the Spine popover and a dialog; with nothing open it goes back a page.

Result, 2026-12-25: Oleg ran the five checks on the Galaxy A34 and reported that all passed. The run was on the build (`8093d36`), before the code review's patches.

## Auto Run Result

Status: in-review

**Summary.** bookvie has a phone layout under one condition, `(width < 1024px) and (pointer: coarse)`: a bottom bar with a More sheet, one column on every page, Home with the page field and Update on the first screen, and Back closing "⋯" and the Spine popover. The desktop's look and behavior don't change.

**Files changed** (under `frontend/`)
- `src/lib/phoneLayout.ts`, `useCloseWatcher.ts`, `pileHost.ts`, `usableWindow.ts` (new): the condition and its hook, Back for non-modal overlays, the pile's place, the space above the bar.
- `src/components/BottomSheet`, `Wordmark`, `DevPill`, `dialogActions.module.css` (new): the sheet, the brand parts used twice, and dialog buttons that stay in view.
- `src/components/AppShell`: one list of pages for the top nav, the bar and More.
- `src/pages/HomePage`, `src/components/MainBookCard`, `PageField`, `Gauge`: Home's phone order and sizes.
- `src/components/MoreActionsMenu`, `SpinePopover`, `CardNotesPile`, `src/lib/usePileFlow`, `useFinishMoment`: overlays and the finish moment clear of the bar.
- `src/styles/tokens.css`, `src/styles/base.css`, `index.html`: phone tokens, page padding, the viewport key.
- The other changed CSS modules: phone rules only. `src/lib/cardNotes.ts`: the short card notes label, with a test.
- `playwright.config.ts`, `scripts/phone-layout.test.mjs`: the `phone` project and the guard on the condition.
- `e2e/phone-shell`, `phone-pages`, `phone-home`: the red-phase leaves switched on, bodies unchanged. `e2e/phone-follow-ups.spec.ts` (new): the follow-ups and the review's gaps.

**Review findings.** 52 findings from five reviewers; 25 were patched, 10 deferred as 7 entries, 17 rejected. Patched by verdict: high 0, medium 9, low 16. Rejected:
  - The gauge reads 43%, the story says 44% (Intent): 271 of 616 is 43.99% and AD-6 rounds down; the committed AC-13 leaf expects 43%. The story's text is Oleg's to correct.
  - `cardNotes.test.ts` was touched though "no existing test is edited" (Intent): it gained one import and one test; no existing assertion changed.
  - Catalog's List scrolls sideways in its own box (Intent): the page itself never scrolls sideways, which is what the criterion asks; List only has to fit in its desktop form.
  - "One column" is asserted directly on Home and an open sequence only (Intent): no page fails it: the sideways-overflow and margin checks cover every page, and the screenshots taken in this review show one column.
  - "Last control not covered" is checked on Card notes only (Intent): one rule in `base.css` pads every page's end; no page overrides it.
  - AC-16 never opens "⋯" after a finish (Intent): Home shows no "⋯" after a finish with no Main book, so there is nothing to open.
  - axe doesn't run on More in forced colors (Intent): More runs axe in light and dark, and its forced-colors edge has its own check; forced colors change no names or roles.
  - Live regions over More are checked by source only (Intent): `BottomSheet` uses the same `useAlertDialog` as every other dialog, which has behavioral tests.
  - No test looks for a user-agent check (Intent): the code has none; a wider guard is more code against a branch nobody wrote.
  - Desktop markup changed: links, skip link, wrappers, stamp scale (Intent): the desktop suite passes unedited; the wrappers use `display: contents` or keep the layout, and `scale` defaults to `none`.
  - Work beyond the criteria: failed-load wordmark, focus to `main`, title-row target, pile CSS (Intent): each serves a stated criterion and none takes over a later story, as the finding itself says.
  - A flip with More closed drops focus to `body` (Blind): real but rare: upright and sideways on the A34 are both inside the condition, so turning the phone never flips the layout; the fix adds focus or state handling for a flip only a resized window makes.
  - `MainBookCard` remounts its two actions on a flip (Blind): real but rare: upright and sideways on the A34 are both inside the condition, so turning the phone never flips the layout; the fix adds focus or state handling for a flip only a resized window makes.
  - `SequencePane` remounts on a flip (Blind): real but rare: upright and sideways on the A34 are both inside the condition, so turning the phone never flips the layout; the fix adds focus or state handling for a flip only a resized window makes.
  - Home has no wordmark while it loads on the phone (Blind): real for the moment before the first answer; a loading branch for it is not worth its code.
  - The guard misses `innerWidth`, touch and user-agent checks (Blind): no code branches the layout that way; the guard covers the forms the code uses.
  - A flip unmounts the focused control (Edge): real but rare: upright and sideways on the A34 are both inside the condition, so turning the phone never flips the layout; the fix adds focus or state handling for a flip only a resized window makes.

**Test helpers added.** None; the new leaves reuse the existing ones.

**Follow-up review recommended: true.** More than one medium finding was patched, and no reviewer has seen those patches: the "⋯" menu's scroll on open, the shared dialog buttons and their reserved space, and the 48px sequence buttons. `bmad-code-review` is that review.

**Verification.** `caffeinate -i npm run check` on the final tree exited 0: e2e 1374 passed (6.0m), pytest 3133 passed, node tests: pass 549,fail 0,skipped 0. An earlier start of it was stopped on purpose, to add the side panel's fix. The review's patches were checked by undoing five of them, plus the side panel's; the matching leaf failed each time.

**Residual risks.** The A34 check isn't done. The story and EXPERIENCE.md's Flow 19 say 44% where the app shows 43%; the text is Oleg's to correct. The 66% stamp isn't in DESIGN.md. No test covers the Stats chart's 2px.
