---
title: 'Pin a finish that fills Up next on Home'
type: 'chore'
created: '2026-12-19'
status: 'done'
baseline_commit: '1f6dc88'
baseline_revision: '3a6169f7cd821c1089836d18cc2de64608baf168'
review_loop_iteration: 0
followup_review_recommended: false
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
- E2E tests: `frontend/e2e/home-sequence-follow-ups.spec.ts`, two leaves (AC-1, AC-2), skipped by the ATDD and un-skipped by the build
- Store test: `backend/tests/test_up_next_fill.py`, `UpNextPlan` (AC-3), active. Its `seed` also starts some examples with a filled Book leaving its sequence, since random steps didn't get there.

## Implementation Notes

Build, 2026-12-19 (`bmad-build-auto`, from `3a6169f`).

**Edits (tests only):**
- `frontend/e2e/home-sequence-follow-ups.spec.ts`: the two leaves are un-skipped (`:622`, `:656`), and each red-phase comment now says what the leaf catches. After the build's review, the V2 leaf also checks that the finish filled Up next, waits for the first fill before its first screenshot, and waits four frames before it counts the fills again. Its window is 1200px high, so the spine stays in view: at 1000px a second fill waits for a 27px scroll and starts only after 110 to 135 ms.
- `backend/tests/test_up_next_fill.py`: the ATDD's `UpNextPlan` already has the four rules, the comparison of the sequences and the AR98 comment by the `kept` line. After the build's review, `seed` starts some examples with the Main book in a created sequence (`planned`), through `_create`, the `create` rule's body. Over three runs a finish filled from a created sequence 8, 10 and 9 times, and a filled Book out of its sequence kept the slot 14, 10 and 17 times.

**Helpers added:** none by the build.

**Known good:** both leaves with `--repeat-each=10`: 20 passed.

**Probe 1** (`HomePage.tsx`, `settle`): `line: visited === undefined || (view.status === 'ready' && visited.id === view.data.currentSequenceId) ? null : sequenceFinishStatus(visited)`. SPA rebuilt, `home-sequence-follow-ups.spec.ts`: 2 failed, 23 passed. Re-run on the two leaves after the review's edits, with the lines below.
- The V1 leaf failed at `:629`: 0 segment motions, 1 expected.
- The V2 leaf failed too, at `:668`, for the same missing motion.

**Probe 2** (`HomePage.tsx`, "A Main book again ends the visit"): `&& view.data.currentSequenceId !== moment.visiting` added. SPA rebuilt, the same file: 1 failed, 24 passed. Only the V2 leaf failed, at `:676` after the review's edits: "Book 4 of 5" not found.

**Probe from the build's review** (`HomePage.tsx`, the same branch): `setMoment({ ...moment, finishing: { ...moment.finishing }, visiting: null })`, which replays the spine's fill. The V2 leaf failed 30 of 30 runs (10 each with 1, 2 and 4 workers), at `:685`: 2 spine fills, 1 expected.

**Probes 3 and 4**, one edit at a time in `backend/bookvie`. Each ran `pytest tests/test_up_next_fill.py -k ac9` three times, with no saved Hypothesis examples. Every run failed at the invariant's first assertion, Up next and its flag. All five were run again after `planned` was added to `seed`, the first four without shrinking and on scratch copies of `backend/`: 3 of 3 failed each time.

| Edit | Result |
|---|---|
| `add_to_sequence`: `clear_up_next(library, book_id)` after the append | 3 of 3 failed |
| `remove_from_sequence`: `clear_up_next(library, book_id)` after the remove | 3 of 3 failed |
| `create_sequence`: `clear_up_next` for each of `book_ids` after `_take_out` | 3 of 3 failed |
| `remove_sequence`: `clear_up_next` for each of the sequence's Books | 3 of 3 failed |
| `fill_after_finish`: `or library.sequence_of(current) is None` removed | 3 of 3 failed |

In the runs for `remove_from_sequence`, `remove_sequence` and `fill_after_finish`, Hypothesis's shortest failing example is the steps that `seed` begins with.

**Reverts:** each edit was undone by reversing it, with no git command. The three files' checksums are the ones from before the probes, and the SPA was rebuilt.

**Time:** `-k ac9` alone takes 17 s, as before this spec (13 s before `planned`), so `max_examples` and `stateful_step_count` stay as they were. A failing run takes 30 s to 4 minutes, because Hypothesis shrinks the failure.

## Tasks & Acceptance

**Execution:**
- [x] `frontend/e2e/home-sequence-follow-ups.spec.ts` -- add the V1 and V2 leaves -- E19-V1, E19-V2.
- [x] `backend/tests/test_up_next_fill.py` -- add the four rules and the comparison of the sequences -- E19-V3.
- [x] Run the mutation probes and record them in this spec.

**Acceptance Criteria:**
- **AC-1:** Given a parked Up next of another sequence and motion on, when the Main book is finished on Home and the finish fills Up next, then the V1 leaf's assertions hold in Chromium.
- **AC-2:** Given that visit, when another tab starts the filled Book, then the V2 leaf's assertions hold.
- **AC-3:** Given random adds, take-outs, creates and removes between starts, pauses, choices, finishes, deletes and reorders, then Up next, its flag, the Main book and the sequences are always the model's.
- **AC-4:** Given each mutation probe, when its test runs, then it fails at the assertion about the changed behavior. Reverted by hand afterwards, `git status` shows only this spec's changes.
- **AC-5:** Given the whole suite, when `npm run check` runs, then it passes, and every existing leaf passes unchanged.

### Review Findings

`bmad-code-review`, 2026-12-19, a new session. Diff `1f6dc88..HEAD` (the ATDD's `3a6169f` and the build's `9c046a6`). Layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check; none failed. 21 findings: 9 in five patches, 12 rejected, none deferred or left to decide.

- [x] [Review][Patch] Medium. No leaf reads the frames between **Done** and the fill when the finish fills Up next. Dropping `held` there (`if (held !== null && mainBook === null && sequenceOf(held.bookId) === currentSequenceId) held = null`) passed all 67 leaves of `home-sequence*` and `up-next-fill*`: the segment shows full, then drops back to the saved page and fills. Add a leaf with the parked seed, `recordPaneFrames` and `doneWithAGap` (Verification Gap) [frontend/e2e/home-sequence-follow-ups.spec.ts:659]
- [x] [Review][Patch] Medium. The V2 leaf doesn't tell a visit that ended from one that is only hidden while Rust Under the Hood is Main. Probe 2's edit with `finishedId` also requiring `mainBook === null` passed the same 67 leaves; a pause then brings "Async Rust in Practice finished" back. Pause the Book at the end of the leaf and expect "Up next: Book 4 of 5" (Verification Gap) [frontend/e2e/home-sequence-follow-ups.spec.ts:717]
- [x] [Review][Patch] Medium. The V1 leaf's last "fills once" counts are read with nothing awaited. A fill replayed 100 ms after the first passed 4 of 4 runs, and one at 30 ms passed 2 of 4. Wait for the moment's ring to go first (Blind Hunter, Edge Case Hunter, Acceptance Auditor) [frontend/e2e/home-sequence-follow-ups.spec.ts:650]
- [x] [Review][Patch] Low. Up to six intents run inside `seed` before the invariant first compares anything, so a wrong model doesn't fail "where it goes wrong", as the intent asks. Compare after each seeded step (Blind Hunter, Edge Case Hunter, Acceptance Auditor) [backend/tests/test_up_next_fill.py:635]
- [x] [Review][Patch] Low. `UpNextPlan`'s docstring still says it models AR97 and AR98 alone; it now models the sequence changes too (Blind Hunter) [backend/tests/test_up_next_fill.py:591]

**Probes run by this review on the patched tests** (each `HomePage.tsx` edit undone by reversing it, same checksum afterwards; the backend edits on scratch copies):
- Unmutated: the three item 125 leaves with `--repeat-each=10`, 30 passed; `-k ac9` passed.
- Probe 1: all three leaves failed, at the missing motion (`:629`, `:670`, `:698`). Probe 2: only the V2 leaf, at `:706`.
- The `held` edit above: only the new leaf, at `:680`. The hidden visit: only the V2 leaf, at `:720`. A fill replayed after 100 ms: all three (`:653`, `:680`, `:715`).
- Probes 3 and 4: each of the five edits failed `-k ac9` 3 of 3 times, without shrinking.

- Full check after the patches, 2026-12-19: `caffeinate -i npm run check` from the repo root, run alone, exit 0 — pytest 3,066 passed, unit 541 passed, e2e 1,198 passed, smoke ok.

**Rejected:**
- `low` V2's "nothing fills again" waits four frames, a guess (Blind Hunter) — the mutant that replays the fill when a Main book comes back failed 8 of 8 runs here.
- `low` V2 doesn't assert that the spine is wholly in view at 1200px (Edge Case Hunter) — it is today, as the same mutant's failures show; a guard for a later layout.
- `false` A third of the examples lose their starting state for nothing, when a standalone Book is parked and `left` is set (Blind Hunter) — those examples finish the Main book with a standalone Book in Up next, which is the model's `kept` case.
- `low` The new rules ignore what the intents answer, `movedFrom` (Blind Hunter) — `test_sequences.py` AC-4 asserts it for an add and a create.
- `low` The comparison ignores the sequences' names and order (Blind Hunter) — a create that inserts first and one that stores another name each fail 5 tests of `test_sequences.py`.
- `low` The random test doesn't compare Books and Readings (Blind Hunter) — a take-out and a remove that empty every Book's Readings each fail 4 tests of `test_sequences.py`.
- `low` `rotate` doesn't check its no-op, and two no-ops and `rename_sequence` are never generated (Blind Hunter) — `test_sequences.py` AC-5 pins all five no-ops as writing nothing; a rename is outside the intent's four rules.
- `low` The ATDD checklist's line numbers, `seed` and times are from before the build (Blind Hunter) — it records the ATDD run; the leaves are found by title.
- `low` The Auto Run Result's patch counts don't match the triage log: by entry it is three medium and five low (Blind Hunter, Acceptance Auditor, two findings) — a spec edit; recorded here.
- `low` The state "a filled Book leaves its sequence" is mostly scripted in `seed`, where the intent says random (Acceptance Auditor) — disclosed in the spec; with `left` and `planned` off, the random rules alone still caught all five mutants of probes 3 and 4, 3 of 3 runs each.
- `low` The ATDD undid its `HomePage.tsx` probes with `cp` (Acceptance Auditor) — no git command was used and the file is unchanged; nothing to fix.

## Spec Change Log

## Review Triage Log

### 2026-12-19 — Review pass
- verdicts: 23 findings — high 0, medium 3, low 13, false 7, maybe-false 0
- findings:
  - `[low]` `[reject]` Blind 1: the notes hold no `npm run check` result for AC-5 — the fix is a spec edit; the check ran before the review and again after the patches, both recorded under Auto Run Result.
  - `[false]` `[reject]` Blind 2: the new comparison of the sequences was never shown to fail — with `add_to_sequence` inserting at the front, 4 of 4 runs failed at exactly that assertion.
  - `[false]` `[reject]` Blind 3: the probes don't show that the random `take_out` and `remove` rules catch anything — with `left` pinned to `None`, both mutants failed 4 of 4 runs.
  - `[medium]` `[patch]` Blind 4: the V2 leaf's "nothing fills again" counts can miss a late fill — with a mutant that replays the spine's fill, the leaf passed 10 of 10. It now waits `twoFrames` twice in a 1200px-high window, where the spine needs no scroll; the mutant fails 30 of 30.
  - `[false]` `[reject]` Blind 5: the V1 leaf's `status` assertion is unproven — with `announce('status', line)`, which keeps the motion and drops the sequence, the leaf failed 2 of 2 at that assertion.
  - `[low]` `[patch]` Blind 6: the two leaf comments say less than the leaves catch — reworded.
  - `[low]` `[reject]` Blind 7: the V2 leaf doesn't check that the visit stays ended after a pause — beyond the V2 text, as the reviewer says; the same branch sets `visiting` to null for any Main book, and "a Main book started in another tab ends the visit, and it does not resume" pins that.
  - `[low]` `[reject]` Blind 8: probe 1's edit was recorded with an ellipsis — a spec edit; the notes now give the whole expression.
  - `[low]` `[reject]` Blind 9: the checksums can't be checked and `git status` isn't recorded — a spec edit; recorded under Auto Run Result.
  - `[medium]` `[patch]` Edge 1: the V2 leaf reads the motion counts once, with no frames awaited — same defect and fix as Blind 4.
  - `[low]` `[patch]` Edge 2: the V2 leaf never checks that the finish filled Up next, and Rust Under the Hood is Book 4 of 5 either way — it now asserts the stored library before the start.
  - `[low]` `[patch]` Edge 3: the first `paintAt` screenshot could end the fill before it was recorded — possible from the order of events, not reproduced; the leaf now polls for the motion first.
  - `[medium]` `[patch]` Verification gap 1: the V2 leaf doesn't wait for the frames a second fill needs — same defect and fix as Blind 4; the reviewer's mutant is the one used.
  - `[low]` `[reject]` Verification gap 2: no `npm run check` result — as Blind 1.
  - `[low]` `[patch]` Verification gap 3: the file's head comment calls the item 125 block the last one — it now names the block.
  - `[false]` `[reject]` Intent 1: the filled Book leaving its sequence is scripted in `seed`, not purely random — disclosed, and no bad outcome: the random rules catch the same mutants alone (Blind 3).
  - `[low]` `[patch]` Intent 2: nothing shows that a later finish fills from a created sequence — it happened in only some measured runs; `seed` now starts some examples with the Main book in a created sequence (8, 10 and 9 fills in three runs).
  - `[false]` `[reject]` Intent 3: probe 1 fails at the motion, so the `status` assertion wasn't reached — settled as Blind 5.
  - `[false]` `[reject]` Intent 4: probe 1 fails both leaves — the intent asks that the V1 leaf fail, and it does; probe 2 fails the V2 leaf alone.
  - `[false]` `[reject]` Intent 5: in V1 the pane being Learn Rust's doesn't show the visit by itself — the leaf also asserts "Async Rust in Practice finished", which only the visit shows.
  - `[low]` `[reject]` Intent 6: the V2 leaf starts the other Book after the fill, not during it — the intent names no moment within the visit, and a start in the middle of a 600 ms fill needs its own paused-animation setup.
  - `[low]` `[reject]` Intent 7: the spine's starting fill isn't measured — the intent's "from the page saved before" is about the segment, and the fill doesn't change `fromPercent`.
  - `[low]` `[reject]` Intent 8: no full-check result — as Blind 1.
  - Spine Check: no findings (AD-6, AD-7, AD-17, AD-18, AD-19, AD-23).

## Auto Run Result

Status: in-review

**Summary.** Tests only. Two browser leaves pin Home's finish moment and visit when the finish also fills Up next (E19-V1, E19-V2). The random-intent test adds, takes out, creates and removes between finishes, and compares the sequences with its model (E19-V3). The new tests pass on today's code: the app needed no change.

**Files changed since `3a6169f`.**
- `frontend/e2e/home-sequence-follow-ups.spec.ts` — the two leaves un-skipped; the V2 leaf hardened after the review; comments.
- `backend/tests/test_up_next_fill.py` — `UpNextPlan.seed` also starts some examples with the Main book in a created sequence, through `_create`.
- This spec.

**Helpers added.** None in a shared module. `_create` in `UpNextPlan` is the `create` rule's body, so that `seed` can call it.

**Review findings.** 23 (medium 3, low 13, false 7). Patched 8 findings as 5 fixes: one medium (the replay, reported three times) and four low. Deferred none. Rejected 15, each with its reason in the Review Triage Log.

**Follow-up review recommended: false.** One medium and four low entries were patched.

**Verification.**
- `caffeinate -i npm run check`, run alone, before the review: exit 0 — pytest 3,066 passed, e2e 1,197 passed, smoke ok.
- The same after the patches: exit 0 — pytest 3,066 passed, e2e 1,197 passed, smoke ok.
- Every probe in the Implementation Notes fails its test on the final code. `HomePage.tsx`'s checksum is the one from before the probes, and `git status` listed only the three files above.

**Residual risks.** The V2 leaf's wait for a second fill is four frames, not an event: a replay that starts later than that would go unseen.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
