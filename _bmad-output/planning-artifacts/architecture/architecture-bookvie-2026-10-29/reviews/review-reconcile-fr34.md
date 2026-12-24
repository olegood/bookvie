---
title: Reconcile-inputs review: spine update for FR-34 (phone layout)
reviewed: ARCHITECTURE-SPINE.md, uncommitted diff of 2026-12-24
date: 2026-12-24
lens: reconcile inputs (what didn't land, what the inputs contradict)
inputs:
  - phone-layout-plan-2026-12-24.md (D1-D14, sections 3 to 6)
  - PRD FR-34, FR-25, section 5 Display and Accessibility, UJ-8 (uncommitted diff)
  - EXPERIENCE.md and DESIGN.md, Phone layout sections (uncommitted diffs)
  - spine .memlog entries from "Update for FR-34" on
  - code, read only: AppShell, SequenceList, CatalogTiles, CatalogList, page.ts, announce.ts, e2e/app-shell.spec.ts
summary: 0 critical, 0 high, 3 medium, 3 low
---

# Reconcile-inputs review: FR-34 spine update

## Verdict

The update carries the plan, FR-34 and the UX rules faithfully. No input decision is reversed. Three medium gaps: one claim about turning the phone that the plan doesn't support, required test coverage that AD-25 leaves out, and a CSS check whose wording catches a desktop rule that must stay. No tests were run; this is a document and code read.

## Findings

### 1. Medium: "under 1024px wide both ways" is not established

- **Spine:** AD-25, "A layout change loses nothing": turning the phone keeps the phone layout, "since it is under 1024px wide both ways". A flip is attributed only to connecting a mouse, and it closes More and Filters.
- **Inputs:** plan section 5 says the A34's exact CSS width is unconfirmed and the display-size setting changes it. EXPERIENCE.md, Held sideways: same layout, and open sheets stay open.
- **Why it matters:** at about 412px upright the long side is about 890px, so it holds. For a 1080 x 2340 screen (my figure, not from the inputs), the long side reaches 1024px once the upright width is about 473px. A small display size could therefore flip the layout on turning, closing the sheets. The condition itself is right (D10); the stated guarantee isn't.
- **Fix:** "Turning the phone keeps the phone layout while its long side is under 1024px, as at the expected 412px width; the A34 check confirms it at Oleg's display size."

### 2. Medium: AD-25's Tests bullet drops required coverage

- **Inputs:** plan section 5 asks for no sideways scroll on every page at 360px and 412px, on a library with long titles (P0); each of the four jobs start to finish by tapping at 412px (P0); a stored Catalog view beating the phone default (P1). FR-34 repeats long titles and sideways. D13 keeps the dark theme, forced colors and names on the phone.
- **Spine:** says only that phone specs tap and check 360px and sideways by resizing. Neither "every page", long titles, the four jobs nor the stored view is named.
- **Fix:** add "They cover: every page without sideways scroll at 360px, 412px and sideways, on a library with long titles; each of the four jobs start to finish at 412px; a stored Catalog view winning over the Tiles default; and dark theme and forced colors."

### 3. Medium: the CSS check, as worded, fails on a desktop rule that must stay

- **Spine:** the `check:api` test fails when a CSS file under `src/` "has another width or pointer condition".
- **Conflict:** `components/SequenceList.module.css:178` has `@container (width < 840px)`, from DESIGN.md's `status-inline-min: 840px`. FR-34 and D1 say the desktop doesn't change, so this rule stays.
- **Fix:** "...has another width or pointer condition in an `@media` rule (container queries are allowed)...".

### 4. Low: the seed still says the star is a button on tiles and List rows

- **Inputs:** FR-34 and EXPERIENCE.md, Favourite star: on the phone, a tile's or List row's star is a mark, not a button, so a tap on a cover always opens the Book.
- **Spine:** the Structural Seed's FavouriteStar line describes the button on "a tile and a List row" without a phone exception, and AD-25 and the FR-34 map row don't mention it. AD-25's hook rule allows the difference ("a role") but doesn't state it.
- **Fix:** in the seed line add "on the phone, tiles and List rows draw `StarIcon` as a mark instead (AD-25)", and add `FavouriteStar` to the FR-34 map row.

### 5. Low: the release order leaves Home's overlays without Back in the first story

- **Inputs:** plan section 4 puts Home in story 21.1. Home has the Main book card's "⋯" menu and the slice's Spine popover. EXPERIENCE.md: Back closes the topmost menu or popover and leaves the page where it was.
- **Spine:** "the `CloseWatcher` hook follow[s] in the stories that need them". Story 21.1 already needs it, but the sentence reads as a later story.
- **Fix:** move the `CloseWatcher` hook, with "⋯" and the Spine popover, into the first story's list. Keep the Tags suggestions with New book.

### 6. Low: the supported browser (D12) isn't stated

- **Inputs:** D12 and FR-34: Chrome for Android is supported on the phone.
- **Spine:** Deferred lists what isn't tested, but nothing says what is supported. AGENTS.md, Supported browser, still says desktop Chrome only, and code reviews cite it to reject findings.
- **Fix:** in AD-25: "Supported on the phone: Chrome for Android only (D12)." In its release order: "AGENTS.md's Supported browser section is updated before the first story."

## Outside the spine, still open from plan section 3

AGENTS.md (Supported browser), README.md (lines 44 and 46) and epics.md (NFR2 and NFR3, lines 147 and 149) still rule out a phone layout.

## The three assumptions

No input clearly contradicts one.

- **Bar above the keyboard:** the inputs don't say. They require only that the keyboard not cover the field or the save button.
- **Card note Page keeps the full keyboard:** EXPERIENCE.md says "Number fields open the number keyboard", but its Page format accepts ranges, so Page isn't a plain number field.
- **More tapped over the pile:** "the bottom bar still works" supports it.

## Checked and carried

| Input | Where it landed |
|---|---|
| D1 desktop unchanged | AD-25: base CSS outside the condition, existing specs unedited, no `CloseWatcher` on the desktop |
| D3 one list of links | AD-25, One source per list |
| D5 full-screen note, buttons at the top | AD-25, The keyboard |
| D6 pile, bar live | AD-25, The pile on the phone |
| D7 Tiles default, stored choice wins, default not stored | AD-15, AD-25 |
| D8 More actions | AD-25, One source per list |
| D9 hosting and login out, nothing public | Deferred; AD-16 unchanged; USB check stays on loopback |
| D10 condition, live, no setting | AD-25, One condition |
| D11, D14 sizes; no dragging | Sizes through the mirrored tokens. The drag handle is the only draggable element, so hiding it (DESIGN.md) is enough |
| Back acts as Esc on overlays, else goes back a page | AD-7, AD-25 |
| Tiles never fewer than three | AD-6 |
| First story covers one column on every page | AD-25, Release order |
