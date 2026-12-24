# Rubric and freshness review: FR-34 delta (AD-25 and amendments)

Reviewed 2026-12-24: the uncommitted diff of `ARCHITECTURE-SPINE.md` only, against `phone-layout-plan-2026-12-24.md`, the UX spines, `frontend/src`, `frontend/e2e` and the request guard.

**Verdict: pass with fixes.** The structure is sound and every technology claim that could be tested here holds. Two rules need changing before stories are written (1 and 2). Nothing was checked on a real Android device.

## Findings

### 1. High: the Esc stand-in can't test the `CloseWatcher`
- **Where:** AD-25 → Tests ("Esc stands in for the close request") and Closing and Back ("closing it runs the same function as Esc").
- **Evidence:** `SpinePopover.tsx:143-148`, `MoreActionsMenu.tsx:110-114` and `TagsCombobox.tsx:62-69` handle the Esc keydown with `preventDefault()`. Probe in the pinned Chromium 156.0.8078.4: with a live `CloseWatcher` and a prevented Esc keydown, only the keydown handler ran and the watcher never closed. The HTML spec says the same: a canceled Esc keydown ends there, while Android Back fires no key event and goes straight to the close watchers. So a phone spec that presses Esc passes with the hook missing or broken, and Back then leaves the page.
- **Fix:** add to the `CloseWatcher` bullet: "While its watcher is live, the overlay's own Esc keydown handler does nothing, so on the phone Esc and Back take the same path." Then the Tests line holds.

### 2. High: the non-modal pile loses the top layer, and nothing sets its stacking
- **Where:** AD-25 → The pile on the phone.
- **Evidence:** `show()` doesn't use the top layer (probe: `:modal` is false). `main` is not a stacking context (`AppShell.module.css`, `.main`). `BackToTop.module.css:16` is `z-index: 10` and is mounted on Card notes, where the pile opens; `SpinePopover` and `MoreActionsMenu` use 20. A pile with no `z-index` is painted under Back to top. `inert` stops the button working but doesn't hide it. This follows from the CSS; it was not rendered in the app.
- **Fix:** "The pile isn't in the top layer: the pile's host and the bottom bar stack above everything in `main` (above 20), and the page behind doesn't scroll."

### 3. Medium: the bar while the keyboard is open is undecided
- **Where:** AD-25 → The keyboard, and The bottom bar's space.
- **Evidence:** `resizes-content` shrinks the layout viewport, so a fixed 64px bar moves up and sits on top of the keyboard. Home's page field, Search titles, Search card notes and Edit purpose are used with the bar present. Sideways (about 360px high) the keyboard and the bar leave very little room. Neither the spine nor DESIGN.md says whether the bar stays, so two stories can choose differently. "Prevents" names this case.
- **Fix:** state one. For example: "The bar stays above the keyboard; `scroll-padding-bottom` keeps the focused field clear of it, checked on the A34 upright and sideways." Or hide it while a text field has focus.

### 4. Medium: closing the pile from the bar conflicts with its focus return
- **Where:** AD-25 → "A press on any bar item first closes the pile through its owner".
- **Evidence:** `usePileFlow.tsx` always answers a close by focusing the note's Edit (or a fallback) and calling `scrollIntoView`, in an effect after unmount. From More, that scrolls the page behind the sheet. For an ordinary close, the same effect needs `main` to have lost `inert` already, or `focus()` does nothing.
- **Fix:** "`inert` comes off in the same commit that unmounts the pile, before its owner returns focus. A close from the bar skips the owner's focus return and scroll."

### 5. Medium: the repo's instructions still say desktop only
- **Where:** AD-25 → Release order. The plan's §3 items 3 and 4 aren't carried anywhere in the spine.
- **Evidence:** `AGENTS.md` → Supported browser says "desktop Chrome only"; `README.md:44` lists phone layouts as out of scope; `epics.md:147` (NFR2) says "no phone layout". A build or review step reading AGENTS.md could reject an Android-only finding as out of scope.
- **Fix:** add to Release order: "Before the first story, AGENTS.md → Supported browser, README and epics.md's NFR2 and NFR3 name Chrome for Android."

### 6. Low: AD-6 points at a rule AD-25 doesn't have
- **Evidence:** AD-6 says "on the phone never fewer than three, AD-25". AD-25 has no Tiles column rule; DESIGN.md → Phone layout → Tiles does.
- **Fix:** cite DESIGN.md in AD-6, or add the rule to AD-25.

### 7. Low: "existing specs" should say e2e
- **Evidence:** AD-15 makes `readCatalogView` return `null`; `frontend/src/lib/catalogView.test.ts` tests that function's current contract, whose default is `'bookcase'`. That unit test should change; the e2e specs shouldn't.
- **Fix:** "The existing e2e specs keep passing unedited."

### 8. Low: nothing checks the `--phone-*` tokens against DESIGN.md
- **Evidence:** `designTokens()` (`frontend/e2e/library.ts:349`) reads colors, typography, rounded and spacing, and skips `components`. The new groups can drift silently.
- **Fix:** have a phone spec compare them, or accept it in words.

## Checklist

| Item | Result |
|---|---|
| Real divergence points fixed | Mostly; findings 2, 3 and 4 are the gaps |
| Rules enforceable and prevent what they name | Yes, except the Back test (1) |
| Deferred can't cause divergence | Yes. Hosting is isolated from AD-25 |
| Tech verified current | Yes, with the device limits below |
| Ratifies the existing code | Yes. No current CSS has a width or pointer condition, and the only `matchMedia` call is reduced motion, so the new check starts clean |
| Covers the plan (D1 to D14) | Yes with the UX spines; plan §3 items 3 and 4 are missing (5) |
| No conflict with another AD | None found beyond the AD-6 pointer (6) |
| Environment and operations | Covered: USB check, dev server, hosting deferred |

## Freshness

| Claim | Result | Source |
|---|---|---|
| `closedby="closerequest"` with `show()` | **Holds** in Chromium 156: Esc fires a cancelable `cancel`, then `close`, also with focus on the bar. Without the attribute, `show()` ignores Esc. Shipped in Chrome and Chrome for Android 134. Back on a non-modal dialog on a device was not tested | Probe; [web search of compat data](https://web-platform-dx.github.io/web-features-explorer/features/dialog-closedby) |
| `CloseWatcher` available | **Holds.** Chrome and Android 126 (first shipped in 120, then disabled) | [Chrome 126](https://developer.chrome.com/blog/new-in-chrome-126), probe |
| Grouping without activation | **Holds.** Watchers created without new activation are grouped and close together. A panel, then a field tap and typing that opens a second watcher, closed one at a time | [MDN](https://developer.mozilla.org/en-US/docs/Web/API/CloseWatcher), probe |
| Chrome may skip `cancel` | **Holds in effect.** With `cancel` always prevented and no input between, the first Esc was cancelable and the second was not. The existing `close` handlers cover this | Probe |
| Android Back is a close request | **Holds** by spec and Chrome's notes | [HTML spec](https://html.spec.whatwg.org/multipage/interaction.html), [Chrome 120](https://developer.chrome.com/blog/new-in-chrome-120) |
| `interactive-widget=resizes-content` | **Holds.** Resizes the layout and visual viewports; Chrome 108+; Android's default is `resizes-visual` | [Chrome blog](https://developer.chrome.com/blog/viewport-resize-behavior), [CSS Viewport](https://www.w3.org/TR/css-viewport-1/) |
| Desktop ignores it | **Holds** in the probe: a desktop context ignored the whole viewport tag (`width=300` had no effect), with no console warning. No document found that says so | Probe |
| Effect on `dvh` | **Not settled.** Sources disagree. The delta doesn't name `dvh`, so nothing depends on it; confirm any `dvh` use on the A34 | Web search |
| `isMobile` and `hasTouch` match `(pointer: coarse)` | **Holds.** `hasTouch` alone is enough. The whole condition matches at 412 × 760 and after resizing to 780 × 360 | Probe |
| USB port forwarding and `Host` | **Holds.** The phone opens `localhost:<device port>`; Chrome listens on the device's IPv4 loopback and relays raw bytes, so the server sees the phone's own `Host` | [Chrome docs](https://developer.chrome.com/docs/devtools/remote-debugging/local-server), [tethering_handler.cc](https://chromium.googlesource.com/chromium/src/+/main/content/browser/devtools/protocol/tethering_handler.cc) |
| Dev server on 8766 serves a built SPA, same port needed | **Holds.** App built with `dev=True, port=8766`: `localhost:8766` and `127.0.0.1:8766` give 200; `localhost:8767` and a LAN address give 403 | In-process test of `create_app` |

## Not checked

- Anything on a real phone: Back, the keyboard and the first screen.
- The app itself was not run; probes used small test pages and an in-process server with no store.
