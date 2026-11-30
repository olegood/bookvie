---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-11-30'
storyId: 'epic-18-retro-item-119'
storyKey: 'epic-18-retro-item-119-unmask-18-2-book-detail-leaves-and-test-another-tabs-view'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md (Always/Never, I/O matrix, Implementation Notes, Review Findings, Residual risks)
  - _bmad-output/test-artifacts/atdd-checklist-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md (Earlier leaves, TDD Red Phase)
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - frontend/src/pages/BookDetailPage.tsx (the once-per-page-key recording), frontend/src/api/intents.ts (invalidation after an intent)
  - frontend/e2e/home-edits.spec.ts, home-views.spec.ts, home.ts, library.ts, card-note-keys.ts, sort-direction.ts, book-detail.spec.ts
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md, fixture-architecture.md, network-first.md, playwright-cli.md (core and Traditional Patterns; no Playwright Utils, no Pact)
---

# Automation Summary: Epic 18 retro item 119, unmask 18.2's Book-detail leaves and test another tab's view

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`366f012`, the code review's commit) reads `status: 'done'`; the tree was clean. The item has no `development_status` key; its sprint entry is a retro action item.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`; `backend/pyproject.toml`).
- **Framework:** Playwright, Chromium only; `node --test` for unit cases; pytest (no target: the spec changes tests only).
- **Mode:** BMad-Integrated, from the spec, the ATDD checklist and the review's findings.
- **Config:** `tea_use_playwright_utils: true`, but `@seontechnologies/playwright-utils` isn't in `frontend/package.json`, so the Traditional Patterns apply; `tea_use_pactjs_utils: true`, no contract testing in this repo; `tea_browser_automation: auto`, `test_stack_type: auto`.

## Coverage plan

The ATDD checklist has no `[ ]` lines (`grep -cF '[ ]'`: 0): it recorded the red phase and left the setup edits and probes to the build, which did them. AC-1 to AC-4 are covered by the build's edits and the review's re-run probes.

**Gap found:** the three unmasked Book-detail leaves rest on one premise: Book detail records its view once per page key, so the refetch after an edit on that page records no second view. `home-views.spec.ts:117` (Story 18.3 AC-2) pins this for a window-focus refetch only. Nothing pinned it for the refetch a UI edit or a Card-note delete brings, which is exactly the path the two gate leaves take before `forgetViews`. A second record landing after `forgetViews` would mask them again with every leaf green. The build named this as its residual risk, and the review's Blind Hunter raised it.

| Target | Level | Priority | Leaf |
|---|---|---|---|
| An edit saved and a Card note deleted on Book detail record no second view | E2E | P2 | `home-edits.spec.ts:241`, new |

E2E, because the premise lives in the browser: the intent's `invalidateQueries`, Book detail's settled-view effect and localStorage together. No API or unit level holds it. P2: a guard for a test premise, no user-facing defect today.

**Execution mode:** sequential in this session (the 18.1 to 18.3 precedent): one small target, every helper already read.

## Files

- `frontend/e2e/home-edits.spec.ts`: the new leaf in the "Story 18.2 Edits count as use (automate)" describe. Book 001's page at 13:00 records its view; at 13:05 the leaf saves a subtitle in the Edit book panel, waits for the subtitle to render (it comes only from the refetch: intents only invalidate the views), checks the view still carries 13:00, then deletes the Card note and checks again.
- `frontend/e2e/home.ts`: `storedViews` moved here from `home-views.spec.ts` (`:227`), next to `VIEWED_KEY`, now that two specs need it (Epic 11 retro item 78).
- `frontend/e2e/home-views.spec.ts`: imports `storedViews` from `home.ts`; its local copy removed.

**Helpers added:** none new. `storedViews` moved, not written. Every other helper the leaf uses was reused: `openEdit` (library.ts), `cardNotesBlock`, `editOf`, `noteItem`, `editPanel` (card-note-keys.ts), `GATE_SHELF`, `NOTE_TEXT` (the spec's own).

## Verification

- `TZ=Europe/Madrid npx playwright test e2e/home-edits.spec.ts e2e/home-views.spec.ts`, the SPA built from HEAD's code: 22 passed (21 before, plus the new leaf).
- **Mutation probe:** `frontend/src/pages/BookDetailPage.tsx:473` (`if (settledOn.current === visit) return`, the once-per-page-key guard) saved to the scratchpad and commented out, SPA rebuilt, `-g "record no second view"`: 1 failed at `:259`, the check after the edit's refetch (stored `2026-10-28T12:05:00.000Z`, expected `12:00`). Restored with `cp`, SPA rebuilt; `git status --short` listed only the three e2e files.
- `prettier --write` left the three files unchanged; `tsc -b` and `oxlint` clean.
- `npm run check` from the repo root, run alone, after the edits: exit 0 — pytest 2601 passed, unit 487 passed, e2e 1025 passed (1024 before, plus the new leaf), smoke ok.

## Assumptions and risks

- The leaf reads the stored view right after the refetch's render, as `home-views.spec.ts:117` does after its focus refetch. The effect that would record runs after that render's commit, before the next Playwright round trip.
- No production defect found; no `deferred-work.md` entry.

## Playwright Utils deviations

None. The package isn't installed, so the Traditional Patterns apply (see Preflight).

## Next

- Mark the sprint entry `epic-18-retro-item-119-…` done (`docs:` on master, as item 112's `ff72d8d` did).
- Then item 122: `bmad-testarch-trace` for Epic 18, which waits for this item.
- The new unresolved spine-drift entry (AD-6, AD-15; `deferred-work.md`, the build-auto review of this item) stops `bmad-build`/`bmad-build-auto` at Epic 19's first story until a spine pass resolves it.
