---
title: Phone layout — plan
status: agreed
created: 2026-12-24
source: party-mode session (Mary, John, Sally, Winston, Amelia, Murat) with Oleg
idea: Oleg, 2026-12-24 → "i will host bookvie and want to access it using my samsung galaxy a34 mostly; so ui need a correct render"
mockups: https://claude.ai/artifact/1uCkPQwFbo6zNCneq3Cf7P (Sally; five phone screens; Oleg, 2026-12-24: "perfect")
---

# Phone layout — plan

bookvie gets a phone layout for Oleg's Samsung Galaxy A34. On the phone he mostly logs a page, makes a note, reads notes, and looks up a book's details in Catalog. **The desktop experience doesn't change.**

This reverses a founding requirement: the PRD lists "phone support or phone layouts" as Won't, with a 1024px minimum viewport.

## 1. What already exists

Measured on 2026-12-24 in Chromium's phone emulation at 360 × 780, against the running app, read-only.

- **Every page is 1024px wide on a phone.** `body` has `min-width: var(--space-min-viewport)` (`frontend/src/styles/tokens.css:343`), so Home's page field is off the right edge.
- **Removing that minimum isn't enough.** The top bar still makes every page about 840px wide. On Home, the side column overlaps the Main book card. On Book detail, the title wraps one letter per line. The search boxes on Catalog and Card notes run off the edge.
- **Some of it already fits:** the bookcase packs its rows by width, filter chips wrap, Card note boxes go one per row, and the pile, the card note panel and the side panel cap their width to the window.
- **Targets are small for a thumb.** On Catalog, 570 of 573 targets are under 44px on a side; a spine is 28px wide.
- **The phone can't reach bookvie yet.** The server binds `127.0.0.1` and refuses any other `Host` (AD-16), and it has no login.

## 2. Decisions

| # | Decision | Why |
|---|---|---|
| D1 | **The desktop experience doesn't change:** same layout, behavior and shortcuts. | Oleg: "i'd assume nothing changes in desktop browser experience". |
| D2 | **Four jobs come first on a phone:** log a page, make a note, read notes, look up a book's details. Every other page must be usable, not optimized. | Oleg's list. |
| D3 | **A bottom bar: Home, Catalog, Card notes, More.** More holds Sequences, Stats, Backup and the theme. One list of links in `AppShell.tsx` feeds both layouts. | Oleg left it to the room. Sally's bar over Amelia's two-row header; the single list is Amelia's condition. |
| D4 | **Home:** the Main book's page field and Update are on the first screen, then Add card note and the link to its notes, then Up next and Waiting for you. | Logging a page is the nightly job. |
| D5 | **Add card note is full screen,** with Cancel and Save note at the top. | The keyboard covers the bottom of the screen. |
| D6 | **The pile is full screen,** with Previous, "N of M" and Next at the bottom. No swipe. | Large buttons do the job (John). |
| D7 | **Catalog opens in Tiles on a phone when no view was ever chosen in that browser.** Three tiles across, Search titles on top, and the filters behind one Filters button. List and Bookcase stay one tap away. | Mary: Oleg is there to find one book. The view is stored per browser, so the desktop's choice isn't affected. |
| D8 | **Book detail is one column.** The main actions stay visible; Edit, Delete and the rest move into More actions (⋯). | Six full-width buttons ending in Delete is too much (Amelia). |
| D9 | **Hosting and login are separate work, not in this epic. Nothing goes on a public address until that work is done.** | Oleg: a public URL that "will be secured", method undecided. The layout doesn't depend on it. |

### Defaults filled in while writing

These weren't discussed in the session, except D12, which Oleg confirmed. Oleg can veto the others.

| # | Default | Why |
|---|---|---|
| D10 | **The phone layout applies when the window is under 1024px wide and the main pointer is a finger:** `(width < 1024px) and (pointer: coarse)`. | It keeps D1 literally true: a narrowed desktop window, or a zoomed one, scrolls sideways exactly as today. It also covers the phone held sideways. |
| D11 | Controls for the four jobs are at least 44px high on a phone. Spines keep their width. | Widening spines would change the bookcase; Tiles is the phone's way to find a book. |
| D12 | Supported on the phone: Chrome for Android. Samsung Internet isn't tested. | Oleg, 2026-12-24: "Chrome". Keeps the "Chrome only" rule in AGENTS.md. |
| D13 | Dark theme, forced colors and accessible names work on a phone as on the desktop. | The mockups show the light theme only. |
| D14 | Dragging to reorder a sequence isn't required on a phone; Move up and Move down must work. | Not one of the four jobs. |

## 3. Spec changes

Record each as a deliberate reversal, so a later review doesn't flag it as a bug:

1. **PRD:** §5 Display and the Reflow deviation; remove phone layouts from §6.3 Won't; add an FR for the phone layout.
2. **DESIGN.md → Viewport** and **EXPERIENCE.md → Platform:** the D10 condition, the bottom bar, and the phone layout of each page. The Reflow deviation stays for the desktop.
3. **AGENTS.md → Supported browser** and **README → Out of scope:** desktop Chrome, plus Chrome for Android on a phone.
4. **epics.md:** NFR2 and NFR3.

## 4. Stories (Epic 21)

| Story | Oleg gets |
|---|---|
| **21.1** Shell and Home | The bottom bar and More; log a page on Home; every page in one column with no sideways scroll |
| **21.2** Card notes | Add, read and search card notes, with the full-screen note and pile |
| **21.3** Catalog and the rest | Tiles, search and filters; Book detail; Sequences, Stats and Backup usable |

21.1 includes the basic one-column pass on every page because removing the minimum width affects them all at once (Amelia).

## 5. Tests (Murat)

- **Desktop unchanged** (P0): the existing e2e specs pass unedited, including `app-shell.spec.ts:312`, which pins sideways scrolling below 1024px with a mouse.
- **No sideways scroll** (P0): every page at 360px and 412px wide with touch emulation, on a library with long titles.
- **The four jobs** (P0): each one done start to finish by tapping, at 412px.
- **Sideways** (P1): the phone held sideways has no sideways scroll.
- **Remembered view** (P1): a stored Catalog view wins over D7's default.
- **By hand:** Oleg on the A34 itself. Its exact CSS width is unconfirmed: similar Galaxy phones are listed at 412px, and the display-size setting changes it.

## 6. Open

- **Not drawn yet:** the More menu, the open filters, the shelf of Card note boxes, New book, the phone held sideways, and the dark theme. Settle them in bmad-ux.
- **Hosting (D9), for its own plan:** which login; AD-16's address and `Host` rules; `/mcp`, which can edit the library, must be behind the same protection; and if the server isn't this Mac, the backup and restore skills need rethinking, since they work with files on this computer.
- **Before Epic 21's first story:** the open Epic 20 retro items in `sprint-status.yaml`.
