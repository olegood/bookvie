---
title: "Every page draws Couldn't load with one component"
type: 'refactor'
created: '2026-12-23'
status: 'ready-for-dev'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-19-1-put-books-in-a-sequence.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the code review of Story 19.1 (`deferred-work.md`, 2026-12-18). Story 19.1 added `components/CouldntLoad.tsx` for EXPERIENCE.md's Couldn't load pattern: the line, also in `alert`, over **Try again**, which parks focus on `main` before it retries. The Sequences, Sequence and Add book pages use it. Six older pages keep their own copy of the same block: Catalog, Book detail, Stats, Card notes, Backup and Home. Each repeats the announce effect, the line and **Try again**, so a fix to one doesn't reach the others.

**Approach:** Draw the six pages' blocks with `CouldntLoad`, extending it only where a page needs something the copies do and the component doesn't. Nothing the person sees or hears changes.

## Boundaries & Constraints

**Always:**
- **What stays the same:** each page keeps its heading and layout around the block, its line, its `alert`, and its **Try again** behavior (focus on `main`, then retry).
- **When the alert fires:** each page keeps the conditions it announces under today, such as only on the first failure, or not again on a failed refetch whose copy is kept. Read each page's effect before moving it, and keep its timing.
- **Stats:** it keeps a ref on its **Try again** (`tryAgainRef`), which the focus-loss tracking reads. So `CouldntLoad` takes a ref to its button, or the page keeps what it needs.
- **Leaves:** every existing leaf passes unchanged, the Couldn't load leaves of all nine pages included.

**Never:**
- No change to the copy (`COULDNT_LOAD`), to `FailureMessage`, or to the pages' other states.
- No new visible or audible behavior. If a page's copy differs from the component in a way the person would notice, keep the page's behavior and record the difference in the spec.

</frozen-after-approval>

## Code Map

- `frontend/src/components/CouldntLoad.tsx`, `CouldntLoad.module.css` -- the shared block.
- `frontend/src/pages/CatalogPage.tsx` (about `:245`, `:337`), `BookDetailPage.tsx` (`FailedBook`, about `:58`), `StatsPage.tsx` (about `:148`, `:319`, `tryAgainRef`), `CardNotesPage.tsx` (about `:357`, `:380`), `BackupPage.tsx` (about `:69`, `:95`), `HomePage.tsx` (about `:484`, `:501`) -- the six copies.
- Each page's `.failure` style -- compare with `CouldntLoad.module.css` before dropping it.
- The e2e Couldn't load leaves: `grep -rln "COULDNT_LOAD" frontend/e2e`.

## Tasks & Acceptance

**Execution:**
- [ ] Each page in turn -- replace its block with `CouldntLoad`, keeping its alert timing and layout -- the refactor.
- [ ] `frontend/src/components/CouldntLoad.tsx` -- only what the six need (a button ref, say) -- no new behavior.
- [ ] A unit or e2e check that no page outside `CouldntLoad` renders `COULDNT_LOAD` with its own **Try again** -- so a seventh copy is caught.

**Acceptance Criteria:**
- AC-1: Given any of the nine pages whose view fails to load, when it renders, then the line, its `alert` and **Try again** behave exactly as before, and the block is `CouldntLoad`.
- AC-2: Given the source, when the new check runs, then `COULDNT_LOAD` with a **Try again** appears only in `CouldntLoad`.
- AC-3: Given the whole suite, when `npm run check` runs, then it passes, with every existing leaf unchanged.

## Design Notes

- **Approved** by Oleg, 2026-12-23, with the deferred-work clean-up (run order: this spec's place in "#6, #5, #4, #2", smallest first).
- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **ATDD:** this is a refactor, so its red leaf is AC-2's check. The pages' existing leaves are the green guard.
- **Closes:** the `deferred-work.md` entry "Deferred from: code review of spec-19-1-put-books-in-a-sequence" (Couldn't load blocks). The review adds its `resolved:` line.
