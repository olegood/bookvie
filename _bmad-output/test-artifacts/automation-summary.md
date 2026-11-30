---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-11-30'
storyId: '18.1'
storyKey: '18-1-home-puts-the-recently-used-books-first'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-18-1-home-puts-the-recently-used-books-first.md (Intent, Always/Never, I/O matrix, Review Triage Log, Review Findings)
  - _bmad-output/implementation-artifacts/epic-18-context.md
  - _bmad-output/test-artifacts/atdd-checklist-18-1-home-puts-the-recently-used-books-first.md (green-phase follow-ups)
  - _bmad/tea/config.yaml
  - frontend/playwright.config.ts
  - frontend/src/pages/Bookcase.tsx, frontend/src/lib/useSpinePopover.ts, frontend/src/lib/slice.ts, frontend/src/components/Button.module.css
  - frontend/e2e/home-recency.spec.ts, home.ts, home-slice.spec.ts, finish-moment.spec.ts, book-states.spec.ts; backend/tests/test_home_recency.py, test_home_slice.py
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md, fixture-architecture.md, network-first.md, playwright-cli.md (core and Traditional Patterns; no Playwright Utils, no Pact)
---

# Automation Summary: Story 18.1, Home puts the recently used Books first

## Preflight

- **Done at HEAD:** `sprint-status.yaml` at HEAD (`dd5e50f`, the code review's commit) reads `18-1-home-puts-the-recently-used-books-first: done`; the tree was clean.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`; `backend/pyproject.toml`). The story touches both.
- **Framework:** Playwright, Chromium only (`testDir: 'e2e'`); pytest (`tests/conftest.py`, `TZ=Europe/Madrid`); `node --test` for `frontend/src/**/*.test.ts`.
- **Mode:** BMad-Integrated, from the spec and the ATDD checklist.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`, `tea_browser_automation: auto`, `test_stack_type: auto`.

## Coverage plan

**Already covered** (re-read this run): AC-1 to AC-6 at API level (`test_home_recency.py`), AC-7 to AC-16 in `home-recency.spec.ts`, the merge in `slice.test.ts`, and the review's two leaves: AC-10's held refetch (`home-recency.spec.ts:272`) and AC-12's "else the slice's last spine" (`:449`).

**Targets** (the ATDD checklist's open green-phase follow-ups):

| # | Target | Level | Priority | Why | Leaf |
|---|---|---|---|---|---|
| 1 | The roving Tab stop follows its Book when a refetch reorders the slice | E2E | P1 | UX-DR118's keyboard half; only focus was pinned across a reorder | `home-recency.spec.ts:729` |
| 2 | Home's Bookcase has no axe violation under forced colors, light and dark | E2E | P2 | AC-16's forced-colors follow-up | `home-recency.spec.ts:758` |
| 3 | A role naming a missing Book is skipped and kept out of `lastTouched` | API (view) | P2 | `test_home_slice.py:146` pins the head only | `test_home_recency.py:435` |

**Scope:** selective: the follow-ups no leaf reached. Safari and Firefox are out of scope (AGENTS.md "Supported browser").

- **Execution mode:** sequential in this session, as in 17.1, 17.2 and item 112: three small targets.

## Results

- **Tests added:** 2 e2e leaves in a new `(automate)` describe at the end of `frontend/e2e/home-recency.spec.ts`, and 1 pytest leaf in `backend/tests/test_home_recency.py`.
- **Runs this session:**
  - `test_home_recency.py`: 9 passed.
  - `home-recency.spec.ts`: 13 passed.
  - Burn-in of the new and the review-added leaves (`--repeat-each=5 --retries=0`): 20 passed.
  - `npm run check` exit 0: unit 474 passed, pytest 2547 passed (2546 before), e2e 1002 passed (1000 before), smoke passed.
- **Findings while writing:**
  - The missing-role leaf first went through `/api/views/home`, and the store refused the library on load (`InvariantViolation: mainBookId points at gone`). A role naming a missing Book is reachable only through the view function, so the leaf calls `home()` directly, as `test_home_slice.py` does.
  - The forced-colors axe leaf over the whole page failed in dark with `color-contrast` on the shared primary `Button`. A probe (`axe-forced.probe.spec.ts`, removed with `rm`) found the same on `/catalog`, and nothing in light. It predates 18.1 and lies outside the slice, so the leaf scopes axe to Home's Bookcase (and pins that the scope matches one section), and the finding is in `deferred-work.md` (low; possibly axe misreading forced colors).
- **Files changed:** `frontend/e2e/home-recency.spec.ts`, `backend/tests/test_home_recency.py`, the ATDD checklist, `deferred-work.md`, and this summary.
- **Production code:** none touched.
- **ATDD checklist:** every line resolved; `grep -cF '[ ]'` is 0. AC-7's marker line is retired (unchanged specs cover it); the rest are ticked with their leaves.

## Helpers

None added. The leaves reuse, from the spec: `recentShelf`, `runAfter`, `sliceTitles`, `homeBookcase`, `FLOW_17`, `FLOW_17_RUN`; from home.ts: `slice`, `sliceSpine`; from library.ts: `bookId`, `callTool`; `focusWindow` (update-notice.ts), `AXE_TAGS` (stats.ts). Pytest: `LibraryBuilder`, `home`, `OLD`.

## Risks and next

- **Deferred:** the primary `Button`'s dark forced-colors contrast (above), and `useFinishMoment`'s `scrollend` race (the code review's entry).
- **Next:** Story 18.2's pipeline (`bmad-testarch-atdd`, then `bmad-build-auto`, `bmad-code-review` in a new session, then automate). Optionally `bmad-testarch-test-review` on `home-recency.spec.ts`.
