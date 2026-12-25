# Epic 21 Context: Use bookvie on my phone

<!-- Generated from planning artifacts. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Give bookvie a phone layout for Oleg's Samsung Galaxy A34 in Chrome for Android, where Oleg expects to use it most once it is hosted. Four jobs come first: log a page, make a card note, read notes, look up a Book. Every other page is usable, not optimized. The desktop doesn't change. This deliberately reverses the founding "no phone layout" rule, so a review shouldn't report the reversal as a bug.

## Stories

- Story 21.1: Log a page from my phone
- Story 21.2: Make and read card notes on my phone
- Story 21.3: Find a Book on my phone
- Story 21.4: Do everything else on my phone

## Requirements & Constraints

- No page scrolls sideways at 360px, 412px or held sideways (860 × 340), on a library with long titles. Long titles wrap; a wide chart may scroll inside its own box.
- Each of the four jobs can be done start to finish by tapping at 412 × 760. Home's page field and Update are on the first screen there.
- The keyboard never covers the focused field or its save button.
- Dark theme, forced colors, accessible names, announcements and focus rules hold as on the desktop; axe finds nothing new. No new colors.
- No server code, stored field, generated-schema change or agent-tool change.
- **Existing tests:** no e2e spec from before Story 21.1 is edited. Having to edit one means the desktop is changing: stop for Oleg's decision. The one unit-test exception is Story 21.3's `catalogView.test.ts`, where the fallback cases expect `null`.
- Each story ends with a by-hand check on the A34, recorded in its spec. If USB port forwarding fails in 21.1, stop for Oleg's decision; don't work around it, and never listen on a network.
- **Out of scope:** hosting, login, any public address; Samsung Internet, other phones, tablets; swiping in the pile; dragging on the phone; wider spines; a layout setting; Safari- or Firefox-only behavior.

## Technical Decisions

- **One condition:** `(width < 1024px) and (pointer: coarse)`, exported by `lib/phoneLayout` as `PHONE_LAYOUT` with one live hook, `usePhoneLayout()` (`matchMedia` + `useSyncExternalStore`). CSS repeats the literal. A `check:api` test rejects any other width or pointer `@media` under `src/`, and other code asking `matchMedia` about either. Container queries are allowed. No user-agent check.
- **One set of pages:** same routes, components, hooks and senders. CSS rearranges; the hook is used only where content order, a role, a name, a default or a behavior differs, never for size, color or position. DOM order follows what is seen. Never render both versions and hide one.
- **The desktop is the base:** its CSS stays outside the condition, phone rules only add, and `body`'s `min-width` is lifted only under the condition. DESIGN.md's phone, bottom-bar, bottom-sheet and full-screen-header tokens are mirrored in `tokens.css`, all in 21.1.
- **One source per list:** the top nav, bottom bar and More share one link list in `components/AppShell` (keeping `StatsNavLink`'s rule); Book detail's buttons and its "⋯" menu share one action list; the Filter chips and Filters sheet share `CatalogPage`'s state and `lib/catalogFilter`'s lists.
- **A flip loses nothing:** `main`, pages, and components holding typed text or hosting a panel keep their place in the React tree, so they never remount. A panel is one component whose buttons move. More and Filters close on a flip; the filters stay on.
- **Back is a close request, never history:** no overlay adds, replaces or goes back over a history entry, in either layout, since the finish moment and carried search are keyed to entries.
  - Modal dialogs, panels and sheets are native `<dialog>`s opened with `showModal()`. Handle both `cancel` and `close`, because Chrome may skip `cancel`.
  - More and Filters share `components/BottomSheet`, which adopts the live regions while open.
  - The "⋯" menu, Spine popover and Tags suggestions hold a `CloseWatcher` while open, on the phone only, through one shared hook that runs the same function as Esc. Their own Escape handler does nothing meanwhile.
- **The pile:** the same component in both layouts, rendered into a host the shell always keeps, outside `main` and before the bar. On the phone it opens with `show()` and `closedby="closerequest"`, without `aria-modal`; how it was opened holds until it closes.
  - It sets `inert` on `main` and the header in its own layout effect and clears it in the cleanup, never through shell state.
  - The host and bar stack above everything in `main`. A press on a bar item closes the pile first, skipping its focus return and scroll.
- **The keyboard:** the viewport tag adds `interactive-widget=resizes-content`. A full-screen panel's header button submits its one form; the live-region slot and alert line stay inside the dialog, directly under the header. Number-only fields use a numeric `inputMode`; a card note's Page doesn't, because it takes a range.
- **The bar's space:** the usable window ends at the bar's top edge. End padding, `scroll-padding-bottom`, Back to top, Spine popover placement and the finish moment's in-view check all use the bar-height token.
- **Catalog view default:** `readCatalogView` returns `null` for missing, junk or unreadable storage; `CatalogPage` then picks Tiles on the phone, Bookcase on the desktop. Only a view the user picks is written.
- **Tests:** a `phone` Playwright project (Chromium, `isMobile`, `hasTouch`, 412 × 760) runs only `e2e/phone-*.spec.ts`, which `chromium` ignores. Phone specs tap and resize for 360px and sideways. Esc stands in for Back; emulation has no keyboard.
- **A34 check:** Chrome DevTools forwards the phone's port 8766 to a `bookvie --dev` server on 8766 with a built SPA. The ports must match or the request guard refuses the `Host`. Never use the real library.

## UX & Interaction Patterns

- **Sizes:** one column with 16px page padding, block gaps and card padding. Buttons and fields are 48px tall, other controls for the four jobs at least 44px, spines still 28px wide. Search labels sit above their fields, with no placeholder.
- **Bottom bar:** the `nav` "Main", fixed, 64px: Home, Catalog, Card notes, More. It follows the page in Tab order; Skip to content stays first. Book detail marks Catalog; Sequences, Stats and Backup mark More. It is hidden on full-screen panels and under Filters, and stays usable while the pile is open.
- **Sheets:** "×", a tap outside, Back or Esc closes them, with focus back on the opener. Filters apply at once.
- **Full-screen panels** (card note, New book, their edit modes): Cancel, heading and save in a header that stays put; no "×" or scrim. Role, name, rules, messages and focus are the desktop's. Back drops typed text without asking.
- **Other dialogs, menus and the Spine popover:** at most the window's width minus 32px and never taller than the window; content scrolls and buttons stay reachable.
- **Page tops:** Home shows the wordmark and date; other pages start with their `h1` (Book detail with a "‹ Catalog" link first). The DEV pill follows the wordmark on Home and the heading in More.
- **Book detail:** the primary action, Add card note and "⋯" stay visible; every other action is in "⋯", which gets focus back from each.
- Stars on tiles and List rows are marks, not buttons. Sequences reorder with Move up and Move down only.
- If the mock and the written UX specs disagree, the specs win.

## Cross-Story Dependencies

- Stories land in order, and bookvie is releasable after each. Until its story lands, a panel, the pile or the filter row works on the phone in its desktop form.
- 21.1 supplies what the rest build on: the condition, hook and check, tokens, viewport key, bar, `BottomSheet`, the pile's host, one column on every page, the `CloseWatcher` hook, and the `phone` test project.
- 21.2 uses the pile's host and brings the full-screen panel header that 21.4 also needs. 21.3 reuses `BottomSheet` for Filters. 21.4 applies the `CloseWatcher` hook to the Tags suggestions; the architecture groups these and New book with Catalog, but the later four-story split puts them in 21.4.
- 21.1's sweep must store each Catalog view itself, since 21.3 changes the default. Its leaves that open a card note, the pile, New book or Book detail's actions assert only that they open, fit and close, since later stories change their form.
- Each later story re-reads the earlier `phone-*.spec.ts` leaves for results it feeds.
