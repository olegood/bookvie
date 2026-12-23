---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-23'
storyId: 'epic-20-retro-item-134'
storyKey: 'epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine-at-100.md (Intent, I/O matrix, Boundaries, Review Findings with its Rejected list, Auto Run Result)
  - _bmad-output/test-artifacts/atdd-checklist-epic-20-retro-item-134-keep-the-re-ink-line-visible-on-a-spine-at-100.md
  - _bmad-output/implementation-artifacts/deferred-work.md (the item 134 review's entry)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/playwright.config.ts, backend/tests/conftest.py
  - knowledge: test-levels-framework, test-priorities-matrix, data-factories, selective-testing, ci-burn-in, test-quality, fixture-architecture, network-first, playwright-cli
---

# Automation Summary: Epic 20 retro item 134, keep the re-ink line visible on a spine at 100%

## Step 1: Preflight and context

- **HEAD gate:** a standalone spec with no `development_status` key. Its frontmatter at HEAD reads `status: 'done'` (review commit `a3b3f5b`), and the working tree was clean.
- **Stack:** fullstack. `frontend/` is React + Vite with Playwright (Chromium only, `frontend/playwright.config.ts`); `backend/` is Python with pytest (`backend/tests/conftest.py`). The spec changes no backend.
- **Mode:** BMad-integrated, from the spec, its ATDD checklist and the review's findings.
- **Config:** `tea_use_playwright_utils: false`, not installed. `tea_use_pactjs_utils: false`, and there are no Pact artifacts, so the contract branch is closed. `tea_browser_automation: auto`.
- **Knowledge:** the six core fragments, plus `fixture-architecture`, `network-first` and `playwright-cli` (Playwright runner).

## Step 2: Targets and coverage plan

Every target is a rendered pixel of a spine's fill, so all are E2E. There is no unit-level logic: the fix is one CSS clamp (`Bookcase.module.css` `.fill { max-height: calc(100% - 2px) }`) and the class that lifts it for the moment's fill.

**Already covered** (no new leaf):
- **AC-1:** a re-read Main book and a paused re-read at 100% on Catalog, and the Main book on Home's slice, in light and dark (`finished-automate.spec.ts`, item 134 ATDD describe).
- **AC-2:** a never-finished Main book at 100% on Home's slice and Catalog, in light.
- **AC-3:** re-reads under forced colors on Catalog; a never-finished Main book under forced colors on Home's slice.
- **AC-4:** the finish moment at `from`, `full` and the fade (the review's patch), and the 98% never-finished Main book. Levels with room for the line: `finished-spines.spec.ts:224` (12%, 40%, 0%) and 20.1's 12% leaves.
- **AC-5, AC-6:** the build's probes and the full check.

**Added** (P2, edge cases on the same clamp):

| Target | Why it was open | Leaf |
|---|---|---|
| A paused re-read at 100% on Home's slice, light and dark | The Always bullet asks for Home's slice; AC-1 reads the paused re-read on Catalog only (the review's Rejected A3) | `finished-automate.spec.ts:507` |
| A re-read Main book at 100% keeps its Main-book marker on Home's slice, light and dark | The matrix row "with the Main-book marker; on Home's slice too"; AC-1 checks the marker on Catalog only (Rejected A4) | `finished-automate.spec.ts:522` |
| A never-finished Main book at 100% in dark, Home's slice and Catalog | AC-2 reads light only; the dark `spine-edge-dark` line is another input to the same clamp | `finished-automate.spec.ts:537` |
| A paused re-read just under 100% (p.410 of 412, 99.5%) on Catalog | The near range was read only for a never-finished Main book (98%); a re-ink's `reink-line` is a different border | `finished-automate.spec.ts:557` |

**Not added:** a re-read under forced colors on Home's slice (one `.fill` rule and one forced block draw both views, and both views are read under forced colors already); the 2px step at `from` → `filling` (rejected by the review, as below the rise's first frame).

## Step 3: Generation

- **Execution mode:** `auto` in config, which resolves to `subagent` here. This run generated in this session instead, sequentially: one E2E worker's worth of targets (four leaves in one existing spec and a helper move), so a worker's hand-off would have cost more than it saved. No API or backend worker: no candidate (the spec's Never list keeps `backend/` out).
- **Output:** written directly into `frontend/e2e/finished-automate.spec.ts`, in a new describe, `Epic 20 retro item 134: the line stays visible on a spine at 100% (automate)`.

## Step 3C: Aggregation and helpers

- **Moved:** `shelfSpine(page, title)` into `frontend/e2e/bookcase.ts`, exported next to `spine`, the Catalog twin of `home.ts` `sliceSpine`. It replaces two local copies, as the ATDD checklist left for this step: `finished-automate.spec.ts`'s `shelfSpine` and `finished-spines.spec.ts`'s `spineStarting` (its one caller passed `${title} by `, so it reads the same spine). `bookcase` is no longer imported by either spec.
- **Added:** none. The leaves reuse `expectLineUnderStrip` (spec-local, item 134), `spineColumn`, `measureFill`, `hasMainMarker`, `SPINE_EDGE`, `finished` (`bookcase.ts`), `sliceSpine`, `mainAt`, `LEFT_HAND` (`home.ts`), `designColor`, `rgbOf` (`library.ts`), `tupleOf` (`tile-marks.ts`), and the item 134 seeds `LEFT_HAND_AT_LAST`, `DUNE_PAUSED_AT_LAST`, `PAUSED_HEX`.

## Step 4: Validation and summary

**Runs** (2026-12-23):
- `finished-automate.spec.ts` and `finished-spines.spec.ts`: 21 passed.
- **Probe 1**, the clamp commented out in `Bookcase.module.css`: the paused re-read on Home's slice failed ("light Home paused: line"), the dark Main book failed ("dark Home: line"), and the 99.5% leaf failed ("Catalog at 99.5%: line", 1px, expected at least 2). The marker leaf passed, as it should: the clamp doesn't draw the marker.
  - At p.400 (97%) the near-range leaf passed without the clamp: there the line is clipped by under a pixel and still reads 2px. So it was moved to p.410, where it fails.
- **Probe 2**, `.marker { visibility: hidden; }` appended: the marker leaf failed ("light Home marker").
- Both probes were edits reversed by hand; `shasum -c` matched `Bookcase.module.css` after each.
- **Full check:** `caffeinate -i npm run check` from the repo root, exit 0: check:api, pytest 3,130 passed, unit 545 passed, e2e 1,311 passed (1,307 before, plus these four), smoke ok.

**Quality:** no hard waits; each leaf reads pixels only after a web-first `toBeVisible` or `toHaveAccessibleName` on its spine; seeded servers per test; one subject per leaf; the new describe groups them.

**ATDD checklist:** it has no `[ ]` lines (`grep -cF '[ ]'`: 0). Its open note, `shelfSpine` and `spineStarting` left for this step to share, is done (Step 3C).

**Production code:** none changed. The probes edited `Bookcase.module.css` and reversed it.

**Next:** item 134 is through its pipeline. Retro item 135 next, which the review's deferred entry tells to switch the re-read AC-4 leaf's `from` read to `expectLineUnderStrip`.
