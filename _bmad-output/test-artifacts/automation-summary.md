---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-01'
storyId: 'keep-an-unchanged-future-finish-date'
storyKey: 'spec-keep-an-unchanged-future-finish-date'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-keep-an-unchanged-future-finish-date.md (Intent, Always/Never, I/O matrix, ACs, Review Findings)
  - _bmad-output/test-artifacts/atdd-checklist-keep-an-unchanged-future-finish-date.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - backend/bookvie/domain/finished_on.py, domain/book_fields.py, intents/book_form.py, intents/edit_book.py
  - backend/tests/test_edit_book_finished_on.py, test_agent_edit_form.py
  - frontend/e2e/book-detail.spec.ts, home-edits.spec.ts, stats-finished-automate.spec.ts (patterns), fixtures.ts, home.ts, library.ts
  - resources/knowledge: test-levels-framework.md, test-priorities-matrix.md, data-factories.md, selective-testing.md, ci-burn-in.md, test-quality.md (core; skimmed. No Playwright Utils, no Pact)
---

# Automation Summary: Edit book keeps an unchanged finish date that lies after today

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`a75b4c7`, the code review's commit) reads `status: 'done'`; the tree was clean. The spec is standalone (deferred from Story 12.4), with no `development_status` key.
- **Stack:** fullstack (`frontend/package.json` with React and `playwright.config.ts`; `backend/pyproject.toml`). The change is backend only; the frontend is unchanged (the panel has no client-side future check).
- **Framework:** pytest; Playwright, Chromium only.
- **Mode:** BMad-Integrated, from the spec, its review findings and the ATDD checklist.
- **Config:** `tea_use_playwright_utils: true`, but `@seontechnologies/playwright-utils` isn't in `frontend/package.json`, so the Traditional Patterns apply; `tea_use_pactjs_utils: true`, no contract testing in this repo; `tea_browser_automation: auto`, `test_stack_type: auto`. No browser exploration: the panel's roles and labels are already pinned by `book-detail.spec.ts`.

## Coverage plan

At API level every I/O matrix row already had a leaf, and the parser had a parametrized unit test (`test_edit_book_finished_on.py:560`, `:583`, `:611`, `:671`; `test_agent_edit_form.py:137`). One gap remained: AC-1 names the Edit book panel, but no leaf drove the panel. The code review accepted that through the `editForm.cases.json` parity cases. Those prove the prefill equals `editForm`, but not that the panel sends it back and shows the save.

| Target | Level | Priority | Leaf |
|---|---|---|---|
| AC-1 through the panel: the prefilled future finish is kept, another field saves | E2E | P1 | `frontend/e2e/edit-book-future-finish-automate.spec.ts:31` |
| AC-2 through the panel: moving it to another day after today is refused on Finished on, nothing saved | E2E | P1 | `:58` |

Scope: selective. Two browser leaves for the one surface the API leaves can't reach; the rule itself stays proven at API and unit level, so the e2e leaves don't repeat the matrix. P1, not P0: the API leaves are the P0 proof of the rule.

## Files

- **Created:** `frontend/e2e/edit-book-future-finish-automate.spec.ts` (2 leaves).
- **Updated:** `_bmad-output/test-artifacts/atdd-checklist-keep-an-unchanged-future-finish-date.md` (every line ticked with evidence; `grep -cF '[ ]'` gives 0), this summary.
- **Production code:** none changed. The two mutation probes below edited `backend/bookvie/domain/finished_on.py:83` and reverted the same edit with `sed`; `git status` showed only the new spec afterwards.

## Helpers

- **Reused:** `serverAtFakeToday`, `stopAndRemove`, `storedBook`, `libraryBytes`, `DUNE_ID` (`e2e/home.ts`); `openEdit` (`e2e/library.ts`); `expect`, `test` (`e2e/fixtures.ts`).
- **Added:** none. The spec-local constants `KEPT` and `FUTURE_FINISHED_DUNE` are seed data, not helpers.

## Validation

- `npx playwright test e2e/edit-book-future-finish-automate.spec.ts`: 2 passed.
- **Mutation probe 1** (exemption removed: `if finished_on > today:`): AC-1 failed (`Saved Dune.` expected, the status stayed empty); AC-2 passed, as a guard against loosening should. Reverted.
- **Mutation probe 2** (future check off: `... and False`): AC-2 failed at `aria-invalid` on Finished on; AC-1 passed. Reverted.
- `uv run pytest tests/test_edit_book_finished_on.py tests/test_agent_edit_form.py -q`: 49 passed (the leaves the checklist ticks).
- `npm --prefix frontend run check:api` (prettier, `tsc -b`, oxlint, unit 487 passed): exit 0. The oxlint warnings it prints are in files this run didn't touch.
- One Playwright run at a time: `pgrep -fl "playwright test"` showed none before each run.
- No CLI browser session was opened; no temp artifact outside `test-results/`.

## Assumptions and risks

- The leaves fake the server's today to 2026-10-28 (`--fake-today`) and pin the browser clock to that morning. A Reading finished on 2026-11-05 lies after that today, which is the state the clock going back or a restored backup leaves.
- The deferred `edit_book` tool-description gap (`deferred-work.md`, code review of this spec) is copy for the agent, not behaviour, so this run adds no test for it.

## Playwright Utils deviations

None. The package isn't installed, so the mandate doesn't apply (Traditional Patterns).

## Next

`bmad-testarch-trace` at the next gate, if wanted; the spec's pipeline ends here.
