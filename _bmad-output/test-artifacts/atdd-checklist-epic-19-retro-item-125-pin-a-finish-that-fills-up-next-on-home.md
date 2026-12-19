---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-19'
storyId: 'epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home'
storyKey: 'epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home'
storyFile: '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md'
generatedTestFiles:
  - 'backend/tests/test_up_next_fill.py (UpNextPlan: four rules, a seed and a comparison added; active)'
  - 'frontend/e2e/home-sequence-follow-ups.spec.ts (new describe block "Epic 19 retro item 125 A finish that fills Up next (ATDD)", 2 skipped leaves; no existing leaf changed)'
inputDocuments:
  - '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md'
  - '_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md (E19-V1 to V3, E19-R1, action item 125)'
  - '_bmad-output/test-artifacts/atdd-checklist-epic-18-retro-item-119-unmask-the-book-detail-leaves-and-test-another-tabs-view.md (format)'
  - '_bmad/tea/config.yaml'
  - '_bmad/custom/bmad-testarch-atdd.toml (persistent facts)'
  - 'frontend/src/pages/HomePage.tsx, backend/bookvie/domain/up_next.py, backend/bookvie/intents/sequences.py'
  - 'frontend/e2e/home-sequence.spec.ts, home-sequence-follow-ups.spec.ts, up-next-fill*.spec.ts, sequence-bar.ts, home.ts; backend/tests/test_up_next_fill.py'
  - 'knowledge: test-quality, timing-debugging, test-healing-patterns'
acceptanceCriteria:
  - { id: AC-1, idSource: supplied, text: 'Given a parked Up next of another sequence and motion on, when the Main book is finished on Home and the finish fills Up next, then the V1 leaf''s assertions hold in Chromium.' }
  - { id: AC-2, idSource: supplied, text: 'Given that visit, when another tab starts the filled Book, then the V2 leaf''s assertions hold.' }
  - { id: AC-3, idSource: supplied, text: 'Given random adds, take-outs, creates and removes between starts, pauses, choices, finishes, deletes and reorders, then Up next, its flag, the Main book and the sequences are always the model''s.' }
  - { id: AC-4, idSource: supplied, text: 'Given each mutation probe, when its test runs, then it fails at the assertion about the changed behavior. Reverted by hand afterwards, git status shows only this spec''s changes.' }
  - { id: AC-5, idSource: supplied, text: 'Given the whole suite, when npm run check runs, then it passes, and every existing leaf passes unchanged.' }
---

# ATDD Checklist: Epic 19 retro item 125, pin a finish that fills Up next on Home

## Preflight

- **Branch:** `master` at `1f6dc88`. This run changed no git state.
- **Stack:** `fullstack`. Playwright (Chromium only) and pytest are both in place.
- **Story:** a standalone spec through the story pipeline (its Design Notes `**Pipeline:**` line), status `ready-for-dev`. Criteria AC-1 to AC-5 are used as supplied.
- **Epic gate:** not an epic story, so the spine-drift gate doesn't apply. `deferred-work.md` has no open drift entry.
- **Config:** `tea_use_playwright_utils: false`. No Pact.

## Generation Mode

AI generation, sequential, in this session: two e2e leaves and one edited pytest class. No recording was needed, since every locator already ships. Only three knowledge files were read; the suite's own leaves and helpers set the patterns.

## Test Strategy

| AC | Level | Priority | Test | First assertion that can fail for the criterion |
|---|---|---|---|---|
| AC-1 | E2E | P1 | `home-sequence-follow-ups.spec.ts:620`, new, skipped | One segment motion after **Done** (`expect.poll`). Then: it starts at p.160's share and with the spine, `status` ends with "Learn Rust: 3 of 5 Books.", the pane names Async Rust as finished, focus is on Start reading Rust Under the Hood, and the stored Up next is that Book, not chosen. |
| AC-2 | E2E | P1 | `home-sequence-follow-ups.spec.ts:653`, new, skipped | "Book 4 of 5" in the pane after the refetch. Then: no "finished", still Learn Rust, nothing filled again. |
| AC-3 | Store (Hypothesis) | P0 | `test_up_next_fill.py` `UpNextPlan`, edited, active | The invariant: Up next, its flag, the Main book, and now the sequences. |
| AC-4 | Probe | — | none | Run here (below); the build runs the probes again. |
| AC-5 | Command | — | none | `npm run check`. |

**AC-3 is active, not skipped.** Its test already runs, a rule can't be skipped on its own, and it passes on today's code.

**Beyond the spec's four rules:** random steps didn't reach E19-R1's state, a filled Book that leaves its sequence before another finish that could fill. It was reached 0 times in eight measured runs, up to 100 examples of 40 steps. So `seed` now begins about two thirds of the examples with those steps when Up next was parked from a sequence. Measured over three runs of 60 examples of 25 steps: 3, 16 and 28 times. `max_examples` and `stateful_step_count` are unchanged.

**Time:** `-k ac9` alone took 17 s before the change and 11 to 13 s with the rules; the whole file takes 20 s.

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert. It changes tests only. The existing visit leaves have a hand-chosen Up next, which the fill leaves alone (E19-V4).

## Helper probes

Helpers reused: `test`, `expect` (fixtures.ts); `asyncAt`, `savePage`, `finishDialog`, `sequencePane`, `refocus`, `segmentMotions`, `spineFills`, `paintAt`, `ASYNC_AT` (sequence-bar.ts); `mainBookCard`, `storedLibrary` (home.ts); `sendIntent`, `START_READING` (intents.ts); `library_bytes` (helpers.py).

Helpers added: `finishThatFills` and `parked` (local to the new describe block): the finish both leaves share. They measure nothing.

Helper probes: none added or changed.

Shipped numbers: none quoted by an AC. "3 of 5 Books", "Book 4 of 5" and 0.4 (p.160 of 400) come from the seed, and the leaves passed with them.

Render-before-read: checked for both leaves.
- `segmentMotions` is first read by an `expect.poll`; `spineFills` is read after it, since both fills start together.
- `paintAt` is read by `expect.poll`, after the pane has rendered.
- `storedLibrary` is read after focus has moved, so after the finish was saved.
- No leaf needed a fix.

Storage keys: no new localStorage key.

## TDD Red Phase

The behavior ships since Story 19.3, so nothing here is red on today's code. The mutants below stand in for the red run.

- **Known good** (2026-12-19, SPA built from `1f6dc88`): a throwaway un-skipped copy, `e2e/item-125.probe.spec.ts`, `--repeat-each=5`: 10 passed.
- **Probe 1**, `HomePage.tsx` `settle`, the line also `null` when the finished sequence is the current one: AC-1 failed at its criterion (0 motions, 1 expected). AC-2 failed too, at its motion count. The file's 23 earlier leaves passed.
- **Probe 2**, `HomePage.tsx`, the visit ends only when the current sequence is another one: AC-2 failed at its criterion ("Book 4 of 5" not found). The other 24 passed.
- `HomePage.tsx` was restored from a saved copy with `cp` (same checksum), and the SPA rebuilt.
- **Probes 3 and 4**, on scratch copies of `backend/`, each run three times with no saved Hypothesis examples. An unmutated control copy passed three times.

| Mutant | Result | Fails at |
|---|---|---|
| `add_to_sequence` also empties Up next | 3 of 3 failed | Up next and its flag |
| `remove_from_sequence` also empties Up next | 3 of 3 failed | Up next and its flag |
| `create_sequence` also empties Up next | 3 of 3 failed | Up next and its flag |
| `remove_sequence` also empties Up next | 3 of 3 failed | Up next and its flag |
| `fill_after_finish` without the "in no sequence" condition | 3 of 3 failed | Up next and its flag |

- **A mutant is slow to fail:** Hypothesis shrinks the failure first, which took 2 to 5 minutes with six runs at once.
- **The files themselves:** `test_up_next_fill.py` 57 passed; `home-sequence-follow-ups.spec.ts` and `up-next-fill.spec.ts` 29 passed, 2 skipped. Prettier, oxlint, `tsc -b` and ruff are clean.
- **Tree:** the throwaway copies were removed with `rm`.
- **Not run:** the full `npm run check` (AC-5), which is the build's.

## Next Steps

1. Commit the red phase: `test: add red-phase acceptance tests for a finish that fills Up next on Home (epic 19 retro item 125)`.
2. `bmad-build-auto` with the spec: un-skip the two leaves and replace their red-phase comments, run the probes again, record them in the spec, and run the full check.
3. `bmad-code-review` in a new session, then `bmad-testarch-automate`.
