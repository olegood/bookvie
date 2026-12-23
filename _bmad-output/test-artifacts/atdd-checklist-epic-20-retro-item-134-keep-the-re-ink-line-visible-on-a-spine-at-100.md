---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-22'
storyId: 'epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine'
storyKey: 'epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine'
storyFile: '_bmad-output/implementation-artifacts/spec-epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine-at-100.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine-at-100.md'
generatedTestFiles:
  - 'frontend/e2e/finished-automate.spec.ts (new describe block "Epic 20 retro item 134 …", 3 skipped leaves, two local helpers; no existing leaf changed)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine-at-100.md'
  - '_bmad-output/implementation-artifacts/epic-20-retro-2026-12-22.md (E20-R1, action item 134)'
  - '_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md (format)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md (Spine: Main book, never finished; Re-read; Finish fill)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'frontend/src/pages/Bookcase.module.css, frontend/src/pages/Bookcase.tsx, frontend/src/components/finished.module.css'
  - 'frontend/e2e/finished-automate.spec.ts, finished-spines.spec.ts, home-slice.spec.ts, finish-moment.spec.ts, bookcase.ts, finished.ts, home.ts, library.ts, tile-marks.ts, dev-mode.ts'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given a finished Book re-read and paused at its last page, and one re-read as the Main book at its last page with the Finish dialog cancelled, when Catalog''s Bookcase renders, and Home''s slice for the Main book, in light and dark, then each spine shows its full color from the plank to the reink-line, whose 2px lie inside the body directly under the label strip, with nothing faded below the line.' }
  - { id: AC-2, idSource: supplied, text: 'Given a never-finished Main book saved at its last page with the Finish dialog cancelled, when the Bookcase and Home''s slice render, then its main-fill-line shows directly under the strip, its color below it.' }
  - { id: AC-3, idSource: supplied, text: 'Given forced colors, when a spine at 100% renders, then its line is CanvasText, inside the body.' }
  - { id: AC-4, idSource: supplied, text: 'Given levels that leave room for the line, and the finish moment, when they render or play, then they are drawn as before, and every existing leaf passes unchanged except home-slice.spec.ts:365, amended as Boundaries say.' }
  - { id: AC-5, idSource: supplied, text: 'Given each mutation probe, when its leaves run, then they fail at the line. With the edit reversed by hand, git status shows only this spec''s changes.' }
  - { id: AC-6, idSource: supplied, text: 'Given the whole suite, when npm run check runs, then it passes.' }
---

# ATDD Checklist: Epic 20 retro item 134, keep the re-ink line visible on a spine at 100%

## Preflight

- **Branch:** `master` at `ac71f4b`, clean at the start except this spec, written in this session from the retro's item and approved by Oleg. This run changed no git state.
- **Stack:** `fullstack`. Playwright (Chromium only) is in place.
- **Story:** a standalone spec through the story pipeline (its Design Notes `**Pipeline:**` line), status `ready-for-dev`. Criteria AC-1 to AC-6 are used as supplied.
- **Epic gate:** not an epic story, so the spine-drift gate doesn't apply.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Generation Mode

AI generation, sequential, in this session: three e2e leaves. No recording was needed, since every locator already ships. No knowledge file was read; the suite's own leaves and helpers set the patterns.

## Test Strategy

| AC | Level | Priority | Test | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | E2E | P1 | `finished-automate.spec.ts:280`, new, skipped | The re-read Main book's line on Catalog, light, is at least 2px. Then: color plus line fill the open area to within 1px; the Main-book marker; the paused re-read; Home's slice; then dark. |
| AC-2 | E2E | P1 | `finished-automate.spec.ts:310`, new, skipped | The never-finished Main book's line on Home's slice is at least 2px. Then: color plus line fill the area; the same on Catalog. |
| AC-3 | E2E | P2 | `finished-automate.spec.ts:326`, new, skipped | Under forced colors, the re-read Main book's `CanvasText` line is at least 2px. Then: color plus line fill the area; the paused re-read. |
| AC-4 | Existing leaves | — | `finished-spines.spec.ts:224`, `home-slice.spec.ts:205`, `finished-automate.spec.ts:96`, the finish-moment leaves | Unchanged. `home-slice.spec.ts:365` is the build's to amend. |
| AC-5 | Probe | — | none | The build runs the spec's three probes. |
| AC-6 | Command | — | none | `npm run check`. |

**Seeds** set the state with the Finish dialog cancelled directly: a Reading at its last page and not finished is what the cancelled dialog leaves (the retro's own probe used *Good Omens* paused at p.330 of 330).

**The never-finished Main book under forced colors isn't read:** AC-3 is read on re-reads, whose own fill forced colors keep (`finished.module.css`, `.reinkUp`), as `finished-spines.spec.ts:362` reads them at 12%.

## Earlier leaves

Earlier leaves that read a spine's fill at 100%:

- **`home-slice.spec.ts:365`** (Story 3.5 AC-3, "at the last page the fill reaches the strip's lower end") asserts `fillPx >= areaPx - 1` for a never-finished Main book at p.330. It holds only while the line is clipped, so the fix fails it by 1px. Oleg chose to fix the Main book too and amend this leaf (2026-12-22, recorded in the spec's Boundaries). The build amends it, so the red commit leaves it as it is.
- **`finish-moment.spec.ts:103` and `:323`** read the moment's fill starting "from 100% of its body", within 3px (`fillStart`). The settled fill at 100% becomes 2px shorter, inside that tolerance. The build re-runs them.
- **The moment's full stage** has no pixel leaf at 100%. The spec's third mutation probe asks the build to show one fails, or to add one.

No other leaf seeds a spine at its last page (grepped `frontend/e2e` for `100%`, `areaPx -` and last-page seeds).

## Helper probes

Helpers reused: `test`, `expect` (fixtures.ts); `bookcase`, `finished`, `hasMainMarker`, `measureFill`, `SPINE_EDGE`, `spineColumn` (bookcase.ts); `systemColor` (dev-mode.ts); `LEFT_HAND_REREAD`, `MAIN_HEX` (finished.ts); `LEFT_HAND`, `LEFT_HAND_ID`, `mainAt`, `sliceSpine` (home.ts); `designColor`, `rgbOf` (library.ts); `rgbOf`, `Rgb` (tile-marks.ts).

Helpers added, local to the new block:
- `shelfSpine`: a Catalog spine by its title, whatever its status. `finished-spines.spec.ts` has the same as a local `spineStarting`; two local copies, left for the automate step to share.
- `expectLineUnderStrip`: asserts on `measureFill`'s result: the line is 2 to 3px, and `fillPx + linePx` is within 1px of `areaPx`. It measures nothing itself, but it is a new check, so it was probed:
  - **Accepts** a Main book at p.315 of 330 (95%), whose line fits below the strip today, at device scale 1 in light: `{fillPx: 48, linePx: 2, areaPx: 51}`, passed.
  - **Refuses** the re-read Main book at 12% (`LEFT_HAND_REREAD` on Catalog): `{fillPx: 7, linePx: 2, areaPx: 52}`, refused by 43px.
  - The first accept input, p.326 (98.8%), read `linePx: 1`: the line was already half clipped there. The open area is only about 51px, so the line is clipped above about 96%.
  - Command: `npx playwright test e2e/item-134.probe.spec.ts --grep 'helper probe'`, a throwaway copy, removed.

Shipped numbers: none quoted by an AC. The 2px line is `reink-line` and `main-fill-line` (DESIGN.md), as `finished-spines.spec.ts:224` reads it.

Render-before-read: checked for the three leaves. Each reads a spine's pixels only after a web-first `toHaveAccessibleName` or `toBeVisible` on that spine. The paused *Dune* on Catalog waits on `toBeVisible`, and in AC-3 the paused spine is read after the Main book's on the same page. No leaf needed a fix.

Storage keys: no new localStorage key.

## TDD Red Phase

- **Red run** (2026-12-22, SPA built from `ac71f4b`): a throwaway un-skipped copy, `e2e/item-134.probe.spec.ts`.
  - AC-1 failed at its criterion: "light Catalog main: line", expected ≥ 2, received 0.
  - AC-2 failed at its criterion: "Home: line", expected ≥ 2, received 0.
  - AC-3 failed at its criterion: "forced main: line", expected ≥ 2, received 0.
- **The files themselves:** `finished-automate.spec.ts` and `home-slice.spec.ts`: 28 passed, 3 skipped. Prettier, oxlint and `tsc -b` are clean.
- **Tree:** the throwaway copy was removed with `rm`.
- **Not run:** the full `npm run check` (AC-6) and the mutation probes (AC-5), which are the build's.

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for keeping the re-ink line visible on a spine at 100% (epic 20 retro item 134)`.
2. `bmad-build-auto` with the spec: fix it, un-skip the three leaves, amend `home-slice.spec.ts:365`, run the three probes and record them in the spec, and run the full check.
3. `bmad-code-review` in a new session, then `bmad-testarch-automate`.

## Automate

- 2026-12-23, `bmad-testarch-automate`: `shelfSpine` now lives in `frontend/e2e/bookcase.ts`, exported, and replaces this spec's local copy and `finished-spines.spec.ts`'s `spineStarting`. Four P2 leaves were added in the item 134 automate describe; see `automation-summary.md`.
