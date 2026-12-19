---
title: 'Pin a finish that fills Up next on Home'
type: 'chore'
created: '2026-12-19'
status: 'ready-for-dev'
baseline_commit: '1f6dc88'
review_loop_iteration: 0
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-19-2-see-the-sequence-s-progress.md'
  - '{project-root}/_bmad-output/implementation-artifacts/spec-19-3-up-next-follows-the-sequence.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** This is Epic 19 retro item 125 (E19-V1, E19-V2, E19-V3; sprint item `epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home`). It is due before Epic 20's first story, and items 126 and 128 wait for it.

Since Story 19.3, finishing the Main book usually also puts the next Book of its sequence in Up next. Three things about that have no test:
- **E19-V1:** no test plays Home's finish moment when the finish fills Up next. The leaves that measure the segment's motion and the "Learn Rust: 3 of 5 Books." line all have a hand-chosen Up next, so nothing fills. The leaves where the fill happens run with reduced motion and read neither the motion nor `status`.
- **E19-V2:** no test starts the filled Book elsewhere during the finish visit. The one leaf that ends a visit this way starts a Book of another sequence (`home-sequence-follow-ups.spec.ts`, "a Main book started in another tab ends the visit").
- **E19-V3:** the random-intent test (`UpNextPlan` in `test_up_next_fill.py`) only reorders sequences. It never adds, takes out, creates or removes between finishes.

The retro changed `HomePage.tsx` in two ways that break V1 and V2, and 91 tests still passed.

**Approach:**
- Add two leaves to `home-sequence-follow-ups.spec.ts`, one for V1 and one for V2.
- Add four rules to `UpNextPlan`: add to a sequence, take out of one, create one, remove one.
- Prove each with a mutation probe.

## Boundaries & Constraints

**Always:**
- **The V1 leaf:** motion on; Async Rust is the Main book; Up next is Hard Conversations, from Leadership, with `upNextChosenByHand: false`, so the finish replaces it. The finish is made from Home's page field. After **Done**:
  - the segment fills once, from the page saved before, and starts together with the spine, which also fills once;
  - `status` reads the finish line and ends with "Learn Rust: 3 of 5 Books.";
  - the pane is Learn Rust's and names Async Rust as finished;
  - focus is on **Start reading** Rust Under the Hood, and the stored Up next is that Book, not chosen by hand.
- **The V2 leaf:** the same seed and finish. During the visit, another tab starts Rust Under the Hood, the Book the fill put in Up next, and Home refetches. The pane stays on Learn Rust and moves to "Book 4 of 5", and no longer says that Async Rust is finished. Nothing fills again.
- **The `UpNextPlan` rules** send the real intents and update the model's own `orders`:
  - adding a Book puts it at the end and takes it out of the sequence it was in; adding it to the sequence it is already in changes nothing;
  - creating takes zero or more Books, each out of the sequence it was in; removing a sequence keeps its Books;
  - none of the four changes Up next, its flag or the Main book.
  - `rotate` picks from the sequences that exist now, created ones included.
  - The invariant also compares the stored sequences with the model's `orders`, so a wrong model fails where it goes wrong.
- **The model pins today's rule (AR98):** a Book in Up next that is in no sequence keeps the slot, even when a finish put it there. Item 126 changes that rule and this model together. Say so in one comment by the `kept` line.
- **The model shares no code with the app** (the class's own docstring).
- **Mutation probes, each an edit reverted by hand, with no git command** (AGENTS.md "Story pipeline", Epic 8 retro item 64). Record each edit and its result in this spec:
  1. `HomePage.tsx`, `settle`: the line is also `null` when `visited.id === view.data.currentSequenceId`. The V1 leaf fails.
  2. `HomePage.tsx`, "A Main book again ends the visit": add `&& view.data.currentSequenceId !== moment.visiting`. The V2 leaf fails.
  3. `intents/sequences.py`: one at a time, each of `add_to_sequence`, `remove_from_sequence`, `create_sequence` and `remove_sequence` also empties Up next when it holds a Book that the intent moves or takes out. The random test fails each time.
  4. `domain/up_next.py`, `fill_after_finish`: without the "in no sequence" condition. The random test fails.
- Probes 1 and 2 are run one at a time, with the SPA rebuilt for each, so each leaf is shown to catch its own.
- Reuse the helpers in `sequence-bar.ts`, `home.ts`, `intents.ts` and `finish-moment.ts` (Epic 11 retro item 78).
- Format only the files you change, with the project's pinned tools.

**Never:**
- No change under `frontend/src` or `backend/bookvie`. This spec changes tests only. If a new test fails on today's code, stop and report it: that is a bug for Oleg to decide on, not a test to loosen.
- Don't change an assertion, a title or a seed in an existing leaf.
- Don't start item 126's rule here.
- No `page.waitForTimeout` or any other hard wait.
- No edits to the spine or `README.md`. Spine drift goes to `deferred-work.md` (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Finish that fills | Async Rust Main; Up next Hard Conversations, not chosen; motion on | Segment and spine fill once, together; the line ends with the sequence; pane "Async Rust in Practice finished"; focus on Start reading Rust Under the Hood | — |
| Filled Book started elsewhere | As above, during the visit; another tab starts Rust Under the Hood | Pane on Learn Rust, "Book 4 of 5"; no "finished"; no second fill | — |
| Book added while Up next | Random: any Book, the Up next Book included, added to a sequence | It moves to the end; Up next and its flag stay | — |
| Book added where it is | Random: its own sequence | Nothing is committed | — |
| Filled Book leaves its sequence | Random: taken out, or its sequence removed; then a Main finish that could fill | Up next stays (today's AR98) | — |
| Sequence created | Random: zero or more Books, from other sequences or from none | The Books move; a later finish fills from the new sequence | — |

</frozen-after-approval>

## Code Map

- `frontend/e2e/home-sequence-follow-ups.spec.ts`: the file's `beforeEach` turns motion on and installs `recordSegmentMotion` and `recordFillScrollY(ASYNC_SPINE)`. The visit-ending leaf to stand beside is "a Main book started in another tab ends the visit". The file's head comment says that Up next is always chosen by hand; it needs a sentence for the two new leaves.
- `frontend/e2e/home-sequence.spec.ts`, AC-8: the same motion assertions with a hand-chosen Up next.
- `frontend/e2e/up-next-fill.spec.ts`: `PARKED` (`{ upNextChosenByHand: false }`, local to the file) and AC-13, the fill with reduced motion.
- `frontend/e2e/sequence-bar.ts`: `asyncAt(page, seed)`, `savePage`, `finishDialog`, `sequencePane`, `refocus`, `segmentMotions`, `spineFills`, `paintAt`.
- `frontend/src/pages/HomePage.tsx`: `settle` and the render-time branches after it ("A Main book again ends the visit for good"), which probes 1 and 2 change and then revert.
- `backend/tests/test_up_next_fill.py`: `UpNextPlan` and `test_ac9_p0_random_intents_keep_up_next_and_its_flag_where_the_model_puts_them`; the module docstring's AC-9 line names the intents it runs.
- `backend/bookvie/intents/sequences.py` and `backend/bookvie/domain/up_next.py`: what probes 3 and 4 change and then revert.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **No red phase in the usual sense.** The behavior already ships, so the new tests pass on today's code. The ATDD writes them and records that they pass, and the mutation probes stand in for the red run, as with Epic 18 retro item 119's another-tab leaf.
- **Examples in the random test:** four more rules spread the same steps over more intents. If a probe in 3 or 4 doesn't fail reliably, raise `stateful_step_count` or `max_examples`, and record the test's time before and after. It takes about 17 seconds alone on 2026-12-19.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-125-pin-a-finish-that-fills-up-next-on-home.md`
- E2E tests: `frontend/e2e/home-sequence-follow-ups.spec.ts`, two skipped leaves (AC-1, AC-2)
- Store test: `backend/tests/test_up_next_fill.py`, `UpNextPlan` (AC-3), active. Its `seed` also starts some examples with a filled Book leaving its sequence, since random steps didn't get there.

## Tasks & Acceptance

**Execution:**
- [ ] `frontend/e2e/home-sequence-follow-ups.spec.ts` -- add the V1 and V2 leaves -- E19-V1, E19-V2.
- [ ] `backend/tests/test_up_next_fill.py` -- add the four rules and the comparison of the sequences -- E19-V3.
- [ ] Run the mutation probes and record them in this spec.

**Acceptance Criteria:**
- **AC-1:** Given a parked Up next of another sequence and motion on, when the Main book is finished on Home and the finish fills Up next, then the V1 leaf's assertions hold in Chromium.
- **AC-2:** Given that visit, when another tab starts the filled Book, then the V2 leaf's assertions hold.
- **AC-3:** Given random adds, take-outs, creates and removes between starts, pauses, choices, finishes, deletes and reorders, then Up next, its flag, the Main book and the sequences are always the model's.
- **AC-4:** Given each mutation probe, when its test runs, then it fails at the assertion about the changed behavior. Reverted by hand afterwards, `git status` shows only this spec's changes.
- **AC-5:** Given the whole suite, when `npm run check` runs, then it passes, and every existing leaf passes unchanged.

## Spec Change Log
