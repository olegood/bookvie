# Adversarial review: FR-34 spine update (AD-25; AD-6, AD-7, AD-15, AD-16, Testing, seed, map and Deferred amendments)

- **Reviewed:** the uncommitted diff of `ARCHITECTURE-SPINE.md` (2026-12-24), against section 4 of `phone-layout-plan-2026-12-24.md`, the Phone layout sections of EXPERIENCE.md and DESIGN.md, and the code under `frontend/src` and `frontend/e2e`.
- **Method:** build pairs of stories or components that each obey every AD to the letter and still don't fit together, or that break the desktop or an existing check. Only holes with a concrete scenario are listed.
- **Probes:** two, run in the pinned Playwright's Chromium 156 with the repo's React and the real `usePileFlow` and `CardNotesPile`. They were temporary and are deleted. Everything else is read from code, not run. The e2e suite was not run.
- **Verdict:** the direction holds: one condition, one set of pages, Back never through history. No existing e2e spec was found that the rules force to change. Four high holes should be closed before Story 21.1 is written, and all close with wording.

## Findings

### F1 (HIGH): Esc can't stand in for Back on the menu, the popover and the Tags list, so phone specs pass with no `CloseWatcher` at all

**Rule text.** AD-25, Tests: "Emulation has no keyboard and no Back button; Esc stands in for the close request."

**Why it breaks.** That is true for native dialogs only. `MoreActionsMenu.onKeyDown`, `SpinePopover.keyDown` and `TagsCombobox.keyDown` already close on the Escape keydown and call `preventDefault()`. A prevented Escape keydown never becomes a close request.

**Probe.** A `CloseWatcher` was open and the focused item's keydown handler prevented Escape. The log shows only `keydown`; the watcher didn't fire. Without `preventDefault()` it fired. Calling `requestClose()` on the watcher fired it in both cases.

**Pair.** The story that owns the `CloseWatcher` hook forgets it on one component, or wires it wrongly. Its phone spec opens "⋯", presses Escape and passes, because the desktop handler closed the menu. On the A34, Back leaves the page. Only the check by hand can catch it, and nothing repeats that check later.

**Proposed wording.** "Esc stands in for the close request on native dialogs, sheets and the pile. For the '⋯' menu, the Spine popover and the Tags suggestions it doesn't, because their keydown handlers prevent it: their phone specs wrap `CloseWatcher` with `addInitScript`, call `requestClose()` on the open one, and expect the overlay closed, the page unchanged and no watcher left."

### F2 (HIGH): nothing says who makes `main` inert or when it ends, and the natural way loses focus when the pile closes

**Rule text.** AD-25, The pile on the phone: "while it is open `main` and the header are `inert`."

**Why it breaks.** `usePileFlow` returns focus to the note's **Edit** in a passive effect after the pile unmounts. That button is inside `main`. If the shell holds "pile open" as React state and renders `inert={open}`, the passive effect runs before the shell's re-render. The browser refuses to focus an inert element, and nothing tries again.

**Probe.** The same page and the real `usePileFlow`, with the pile portalled into a host outside `main`:

| Who sets `inert` | Focus after Esc |
|---|---|
| Shell state, set and cleared from the pile's layout effect | `body` (lost) |
| The layout effect sets `main.inert`, and its cleanup clears it | **Edit** (correct) |

**Pair.** Story 21.1 ships the host with an `inert` prop driven by shell state. Story 21.2 portals the pile and reuses `usePileFlow` unchanged. Both obey AD-25, and every close of the pile drops focus to `body`, against EXPERIENCE.md, Focus after close.

**Proposed wording.** "The pile sets `inert` on `main` and the header itself, on the elements, in a layout effect, and clears it in that effect's cleanup, never through shell state: `usePileFlow` returns focus into `main` in a passive effect right after the pile unmounts. A phone spec closes the pile and checks that the note's Edit has focus."

### F3 (HIGH): the `check:api` rule, taken literally, fails on the desktop's own CSS on day one

**Rule text.** AD-25, One condition: "A `check:api` test fails when a CSS file under `src/` has another width or pointer condition."

**Why it breaks.** `components/SequenceList.module.css:178` has `@container (width < 840px)`, which stacks a sequence row by the list's width (DESIGN.md, `sequence-row.status-inline-min: 840px`). It is a width condition in a CSS file under `src/`.

**Pair.** Story 21.1 writes the check as worded, so `npm run check` fails. To get green it removes or rewrites the container rule, which changes the desktop's open sequence. Or it limits the check to `@media`, and Story 21.3 then adds its own `@container (width < 420px)` as a second, unchecked breakpoint. Both read the same sentence.

**Proposed wording.** "…fails when an `@media` rule in a CSS file under `src/` has another width, height, orientation or pointer condition. Container queries are allowed, because they follow a component's own width and not the layout (today `SequenceList.module.css`'s 840px); they never decide which layout applies."

### F4 (HIGH): moving SidePanel's buttons to the header can take the live regions with it, so a failed save shows and says nothing

**Rule text.** AD-25: "Full-screen panels keep Cancel and the save button in their header", and "a panel is one component whose buttons move".

**Why it breaks.** The two panels aren't built alike. In `CardNotePanel` the region slot is its own element in the form. In `SidePanel` (New book, Edit book) the slot is inside the footer, beside the buttons, and the adopted `alert` region is also the only visible couldn't-save line (`.regions[data-show-alert] [role='alert']`).

- If the phone renders no footer, `regionSlot.current` is null and `if (slot) adoptRegions(slot)` is skipped. The regions stay in `body`, inert under `showModal()`.
- If CSS hides the footer with `display: none`, the slot goes with it.

**Scenario.** On the phone Oleg taps **Save changes** and the server can't save. `NewBookPanel` sets `showAlert` and announces. Nothing appears and TalkBack says nothing, against AD-9 and EXPERIENCE.md's "A save that fails is never silent".

**Also.** The plan names no story for New book: 21.2 has "the full-screen note" and 21.3 lists other pages. The panel most at risk has no owner.

**Proposed wording.** "Only the buttons move. The live-region slot and its visible alert line stay rendered inside the open `<dialog>` in both layouts, outside the part that moves, and on the phone the line shows directly under the header." Name the story that makes New book and Edit book full screen.

### F5 (MEDIUM): one list of actions isn't enough for Book detail's "⋯", because each action's focus, hint and failure line hang on its button

**Rule text.** AD-25, One source per list: "Book detail's buttons and its phone '⋯' menu read one list of the actions that apply."

**Why it breaks.** `MenuItem` is `{ label, onSelect }`, and `choose()` closes the menu before calling `onSelect`. The flows need more than that, and on the phone their button refs are null:

| Action on the phone | What the current code does | What EXPERIENCE.md wants |
|---|---|---|
| **Mark finished**, then Cancel | `finishButton.current ?? #main`: focus on `main` | The opener, "⋯" |
| **Add to sequence**, any close | `sequenceButton.current ?? h1`: focus on the `h1` | Its button, so "⋯" |
| **Mark as Side read**, save fails | `useOneClickFlow` finds no opener: focus on the primary or `h1` | Focus kept on the opener, line below it |
| **Mark as Side read** at three | An item can't be `aria-disabled` or carry "Up to 3 side reads." | "The same hints" |

The failure slots also sit under buttons that aren't there, so where each line shows is left to the story.

**Pair.** Story 21.1 adds the phone's `CloseWatcher` to `MoreActionsMenu` and keeps its item type, which Home and the sequence cards use. Story 21.3 builds the shared list from labels and handlers, as that type allows. It obeys AD-25 and misses four behaviors.

**Proposed wording.** "Each entry of that list carries its label, handler, hint and disabled reason. A menu item can show a hint and be `aria-disabled`. On the phone the opener of every action in the menu is '⋯': focus after a cancel or a failure goes there, and one region slot under the '⋯' row shows the failure line of any of them."

### F6 (MEDIUM): "a layout change loses nothing" binds the panel but not what it is mounted in

**Rule text.** AD-25: "an open form stays mounted with its text: a panel is one component whose buttons move, never two that swap", and turning the phone "keeps the phone layout, since it is under 1024px wide both ways".

**Three ways to obey it and still lose something:**

- **Ancestors.** `MainBookCard` renders the Card note panel and sits in Home's `.grid > .main`. The phone's order (Main book card, Up next, Waiting for you, Sequence pane, On the side) crosses the two columns, and DOM order must follow it. If 21.1 returns a different tree for the phone, the flip remounts `MainBookCard`, and the open panel, its text and an unsaved page number go. 21.2's panel is still "one component".
- **The pile's host.** If 21.1 renders the host together with the bottom bar only on the phone, a flip removes it while 21.2's pile is open. The pile vanishes with `main` still inert or, with F2's fix, still marked open with nothing on screen.
- **The Cover field.** A file input can't be refilled from state. If **More details** unmounts its fields when closed, or a flip remounts them, `NewBookPanel` still holds the chosen `File` while the field reads "No file chosen". The save then uploads a cover the form doesn't show. Closing **More details** is enough to cause this; no flip is needed.

**How likely is a flip.** The width claim is an assumption. The A34's screen is 1080 × 2340, so it is 1024px or wider when held sideways once the display-size setting gives about 473px or more in portrait. The plan says the exact width is unconfirmed and that this setting changes it. A tablet can also cross 1024px when turned.

**Proposed wording.** "`main`, the page and every component that holds typed text or hosts a panel keep their place in the React tree in both layouts; only siblings that hold no input may be reordered. The pile's host is always rendered. More details hides its fields with `hidden` and never unmounts them. A phone spec types in Add card note on Home, resizes past 1024px and back, and finds the text." Change "since it is under 1024px wide both ways" to "at the A34's default display size (checked by hand)".

### F7 (MEDIUM): two sheets, two stories, no shared component

**Rule text.** AD-25 says More and Filters are native dialogs opened with `showModal()`. The capability map lists "More sheet" under AppShell and "a Filters sheet" for CatalogPage.

**Pair.** 21.1 builds More, which announces nothing, so it has no reason to take in the live regions. 21.3 copies it for Filters. Each tap calls `announce('status', …)`, but the regions are in `body`, inert under the modal, so "N books match." is never heard. A tap outside can also differ: `closedby="any"` in one, a pointer handler in the other.

**Proposed wording.** "Both sheets are one `components/BottomSheet`, shipped in the first story and built on `useAlertDialog` (`role: 'dialog'`, live regions adopted): it owns the heading, ×, the tap outside, Back and Esc, and focus back to the opener."

### F8 (LOW): the page's own Clear filters link has nowhere to send focus on the phone

`CatalogPage.clearFilters` focuses `favouritesChipRef`. "No books match these filters. Clear filters" stays on the page after the sheet closes on "Show 0 books". On the phone the Favourites chip lives in the closed sheet, so the ref is null, and the pressed link unmounts: focus falls to `body`. **Wording:** "Clear filters pressed on the page, with the sheet closed, moves focus to **Filters**."

### F9 (LOW): AD-15 requires editing an existing test, and AD-25 can read as forbidding it

`src/lib/catalogView.test.ts` asserts `'bookcase'` for a missing value, junk and a storage that throws (two tests, plus a line in a third). AD-15 now wants `null` for all of them. AD-25 says a story that has to edit an existing spec "is changing the desktop". It means the e2e specs, but an unattended build could keep the old return value and detect "nothing stored" elsewhere. **Wording:** "The existing e2e specs keep passing unedited…; `lib/catalogView.test.ts` changes with AD-15."

## Tried, and held

- **Double close on Esc.** The three keydown handlers prevent the event, so the `CloseWatcher` doesn't also run. This is the good side of F1.
- **A close that skips `cancel`.** `useAlertDialog` and `SidePanel` both route a native `close` to the owner, and the in-flight guards that reopen a dialog still apply.
- **Overlays and history.** No overlay in the code adds an entry, so the finish moment, the last-page start and the carried search keep their keys.
- **Existing narrow-window specs.** `app-shell` (800px), `home-slice` (900px), `update-notice-automate` (360px) and `card-notes-pile-keys` (360px) resize a mouse window, so the condition doesn't match them.
- **Tokens.** `designTokens()` reads only colors, typography, rounded and spacing, so new `--phone-*` and `--bottom-bar-*` properties don't break `app-shell.spec.ts`.
