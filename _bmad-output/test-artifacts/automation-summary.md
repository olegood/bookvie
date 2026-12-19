---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-identify-targets', 'step-03-generate-tests', 'step-03c-aggregate', 'step-04-validate-and-summarize']
lastStep: 'step-04-validate-and-summarize'
lastSaved: '2026-12-19'
storyId: 'epic-19-retro-item-126'
storyKey: 'epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way'
inputDocuments:
  - _bmad-output/implementation-artifacts/spec-epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way.md (Intent, I/O matrix, Review Findings, Triage Log)
  - _bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-126-a-filled-book-that-left-its-sequence-gives-way.md
  - _bmad/tea/config.yaml
  - _bmad/custom/bmad-testarch-atdd.toml ("Reuse an e2e helper before writing a new one")
  - backend/bookvie/domain/up_next.py, backend/bookvie/views/shelf.py; frontend/src/lib/{setUpNext,useDetailSetUpNext}.ts, frontend/src/pages/BookDetailPage.tsx
  - backend/tests/{test_filled_up_next,test_up_next_rule,test_up_next_fill,test_up_next_fill_follow_ups,test_agent_sequences_automate}.py; frontend/e2e/{filled-up-next,up-next-fill,up-next-fill-follow-ups,up-next-fill-automate,set-up-next}.spec.ts
---

# Automation Summary: Epic 19 retro item 126, a filled Book that left its sequence gives way

## Preflight

- **Done at HEAD:** the spec's frontmatter at HEAD (`48a6314`, the code review's commit) reads `status: 'done'`, and the tree was clean. The item has no `development_status` key; its sprint entry is a retro action item.
- **Same session as the code review.** Every result below is from this step's own runs.
- **Stack:** fullstack. **Frameworks:** Playwright (Chromium), pytest, node:test. **Mode:** BMad-Integrated.
- **Config:** `tea_use_playwright_utils: false`, `tea_use_pactjs_utils: false`; `tea_execution_mode: auto`. No CLI browser exploration: the pages were read from the specs and the source. The generic knowledge fragments were not read; the repo's own specs set the patterns.

## Coverage plan

AC-1 to AC-8 are covered by the ATDD's tests and the build's additions. Two paths were open.

| Target | Level | Priority | Test |
|---|---|---|---|
| AC-6: a filled Book leaves its sequence in another tab while its page is open; the button, its hint and the focus on it stay, and a press then keeps the Book | E2E | P1 | `up-next-fill-automate.spec.ts:211` |
| AC-5, AC-6, AC-8 through the agent's tools: `get_book` says the finish would push the filled Book out, and after `set_up_next` that it wouldn't | API | P1 | `test_agent_sequences_automate.py::test_item_126_p1_…` |

**Scope:** selective. **Generation:** sequential, in this session, so no temp JSON was written.

**Considered and left out:**
- A real export and restore of a marked library: AC-1 restores the app's own file with the mark, and `test_full_data_round_trip.py` pins that an export is byte-identical.
- Other intents (edit, side read, Card note) on a filled Book: `test_up_next_rule.py` fails if any module but `domain/up_next` assigns the mark.
- The whole flow in the browser, with the sequence removed on its page: AC-3 runs it through the app's intents.

## Files

- **Updated:** `frontend/e2e/up-next-fill-automate.spec.ts` and `backend/tests/test_agent_sequences_automate.py` (1 test each, and a line in each head comment; no existing test changed), this summary.
- **ATDD checklist:** it has no open lines; `grep -cF '[ ]'` gives 0.
- **Production code:** none changed. **Defects found:** none.

## Helpers

- **Added:** none in a shared module. Two closures inside the new API test, `how_it_got_there` and `finish`, as the module's first test has its own.
- **Reused:** `setUpNext`, `KEEPS` (local to the spec), `asyncAt`, `sendIntent`, `detailButton`, `watchStatus`, `statusSeen`, `storedLibrary`; `_call` (local to the module), `_library`, `SetClock`, `assert_invariants`, `connect_mcp`.

## Validation

- The new browser leaf, 10 times over: 10 of 10 passed.
- **Mutations,** one for each test:
  - `BookDetailPage.tsx`: **Set as Up next** is rendered anew when the Book leaves its sequence (a `key`). Of the 98 leaves of `up-next-fill*`, `filled-up-next`, `set-up-next`, `sequences*` and `agent-sequences*`, only the new one fails. The edit was undone by reversing it, and `git status` lists only the test files.
  - `views/shelf.py`, on a scratch copy: `upNextAfterFinish` is null when the Book it would push out is in no sequence. Of the whole backend suite, only the new test fails, apart from `test_dev_mode.py`, which fails in any copy without git. AC-5's browser leaf reads the same value.
- Prettier, `tsc`, oxlint, ruff: clean.
- `npm run check`, 2026-12-19, on the final tests: exit 0. pytest 3112 passed, unit 541 passed, e2e 1203 passed, smoke ok. That is the review's 3111 and 1202 plus this run's 1 each.

## Assumptions and risks

- **Not tested:** where focus goes when the button is taken away from a parked Book whose page is open, as its sequence is removed in another tab. Story 19.3 has the same path, and this item doesn't change it.

## Next

Item 128 (trace and gate Epic 19) and the open spine drift entries are due before Epic 20's first story.
