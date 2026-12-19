---
stepsCompleted: ['step-01-load-context', 'step-02-discover-tests', 'step-03-map-criteria', 'step-04-analyze-gaps', 'step-05-gate-decision']
lastStep: 'step-05-gate-decision'
lastSaved: '2026-12-19'
workflowType: 'testarch-trace'
traceTarget: 'epic 19'
gateType: 'epic'
coverageBasis: 'acceptance_criteria'
oracleConfidence: 'high'
oracleResolutionMode: 'formal_requirements'
oracleSources:
  - '_bmad-output/planning-artifacts/epics.md (TR7 :291; AR86-AR100 from :268; Epic 19 and its gate :4435-4461; Stories 19.1-19.4 :4463, :4629, :4723, :4833)'
  - '_bmad-output/implementation-artifacts/spec-19-1-put-books-in-a-sequence.md'
  - '_bmad-output/implementation-artifacts/spec-19-2-see-the-sequence-s-progress.md'
  - '_bmad-output/implementation-artifacts/spec-19-3-up-next-follows-the-sequence.md'
  - '_bmad-output/implementation-artifacts/spec-19-4-build-a-sequence-with-an-agent.md'
  - '_bmad-output/implementation-artifacts/spec-epic-19-retro-item-125-*.md and spec-epic-19-retro-item-126-*.md (supplementary, not counted)'
  - '_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md (action 128; findings E19-V1 to V4, E19-R1 to R9)'
  - '_bmad-output/test-artifacts/atdd-checklist-19-1-*.md to atdd-checklist-19-4-*.md (AC priorities)'
externalPointerStatus: 'not_used'
collectionStatus: 'COLLECTED'
sourceSha: '1e6c5fc'
---

# Traceability Matrix & Gate Decision: Epic 19, Read Books in a row

**Target:** Epic 19, Stories 19.1 to 19.4 (gate type: epic). This is Epic 19 retro action 128 (`epic-19-retro-2026-12-19.md`, "Action items").
**Date:** 2026-12-19
**Evaluator:** Oleg (TEA Agent)
**Commit under trace:** `1e6c5fc`. It includes the four stories and retro items 125 and 126 (tests and code), 127 (spine), 130 (README), 132 and 133 (process files).

The first pass at `1e6c5fc` gave **FAIL**: two criteria each had a clause with no test. Oleg chose to add the tests and gate again. This is the second pass, on `1e6c5fc` plus those two tests, with no change to the app's code.

**Gate thresholds:**
- **Coverage:** TR7 (`epics.md:291`) requires P0 = 100% and P1 ≥ 95%. That is stricter than the workflow default of 90%, so TR7 applies. Overall must be ≥ 80%.
- **Other TR7 clauses:** an API test for every error code, `check:api` clean, and coverage ≥ 90% on `domain/` and ≥ 80% on `intents/` + `store/`.
- **Epic 19 gate** (`epics.md:4439`): TR7 plus the plan's six P0 risks green (next section), and existing tests unchanged except the leaves the gate names.

**Machine-readable:** `epic-19-gate-decision.json` in this folder. As for Epics 15 to 18, there is no `e2e-trace-summary.json`.

**Live verification results:** none on file and none needed. Epic 19 has no Mac check (`epics.md`, Epic 19, "Mac checks").

**Waiver register:** `_bmad-output/test-artifacts/gate-waivers.md` holds no waiver against Epic 19, and this trace files none.

**Tests added by this trace:** two, in `frontend/e2e/sequences-automate.spec.ts`: `:192` (Story 19.1 AC-19, P0) and `:237` (Story 19.1 AC-23, P1). No product code or checklist was changed. The mutations and the first pass's probe spec were reversed or removed by hand.

---

## Gate Decision: PASS

**Rationale:**
- **Coverage is 100% at every level:** P0 50/50, P1 23/23, P2 1/1, overall 74/74 of the Story 19.1 to 19.4 ACs. TR7's P0 = 100% and P1 ≥ 95% hold, and overall is above 80%. By the workflow's rule 4, the derived decision is **PASS**. No live evidence and no waiver are involved.
- **The first pass was a FAIL** on P0 49/50. No test made a drop before a save's refetch settles, which AC-19 names. The app was right, but a broken version passed every test. Both gaps of that pass are closed (see "The two gaps of the first pass").
- **Every gate P0 risk is green** against tests that ran green in this trace.
- **E19-V1 and E19-V2, weighed against the fill, are closed.** Both of the retro's mutations, re-run here, now fail the leaves item 125 added.

### TR7 criteria and the Epic 19 gate

| Clause | Status | Evidence |
|---|---|---|
| P0 = 100% | MET (50/50) | "Coverage Summary" |
| P1 ≥ 95% | MET (23/23) | "Coverage Summary" |
| Every error code has an API test | MET | The epic's three codes: `sequence_not_found` and `sequence_name_taken` (`test_sequences.py:492`), `sequence_changed` (`:544`); through the tools, `test_agent_sequences.py:248` |
| `check:api` clean | MET | exit 0 in the second pass's full check (Prettier, oxlint, `tsc -b`, 541 unit tests, `schema.d.ts` byte comparison) |
| Coverage ≥ 90% `domain/`, ≥ 80% `intents/` + `store/` | MET | `coverage_gate.py`: domain 100.00% (578/578), intents + store 97.83% (2793/2855) |
| Plan's P0 risks green | MET | Next table |

### Epic 19 P0 risks

| Risk | Status | Tests (all green in this trace) |
|---|---|---|
| **Readings untouched:** no sequence change alters a Book, a Reading, the Main book or Up next | GREEN | `test_sequences.py:285` (after each of the six intents); `test_agent_sequences.py:354` (through the tools) |
| **Backups:** an older one restores with no sequences and its Up next chosen by hand; sequences survive an export and restore; no agent restore drops one unnamed | GREEN | `test_sequences.py:188`, `:789`; `test_up_next_fill.py:209`; `test_up_next_fill_follow_ups.py:61`; `test_filled_up_next.py:95` (version 7); `test_agent_sequences_automate.py:93` |
| **One sequence per Book:** a move is one commit; a Book in two sequences, or a missing one, is refused at startup and on restore | GREEN | `test_sequences.py:256`, `:336`; `test_agent_sequences.py:286` |
| **Never backwards:** starting a re-read changes neither progress nor pages left | GREEN | `test_sequences.py:619`; in the browser, `sequence-bar.spec.ts:76`, `:241` |
| **The fill:** every row of the table, each kind of displaced Book, and a parked standalone Book that stays | GREEN | `test_up_next_fill.py:420`, `:450`, `:487`, `:571`; `test_up_next_rule.py:91`; item 126's row: `test_filled_up_next.py:283`, `:377`; browser: `up-next-fill.spec.ts:71`, `:160`, `:224`, `filled-up-next.spec.ts:38`. **Home's moment when the finish fills** (E19-V1, V2): `home-sequence-follow-ups.spec.ts:622`, `:686`, re-probed here |
| **The flag:** each writer sets it as AR97 says; **Set as Up next** on a parked Book commits it | GREEN | `test_up_next_fill.py:331`, `:358`; `test_up_next_rule.py:134`, `:207`; `up-next-fill.spec.ts:117` |

### Run evidence

Run in this session on 2026-12-19, at `1e6c5fc`:

| Run | Result |
|---|---|
| **Second pass:** `npm run check` (full, under `caffeinate -i`), with the two new tests as the only change outside this folder | exit 0: 541 unit, 3112 pytest with the coverage gate, 1205 e2e (none failed, flaky or skipped), smoke |
| The two new tests on unchanged app code, `--repeat-each=10` | 20 passed |
| Drop mutation: `useSequenceSaves.ts`, `save`, the one-at-a-time check skipped for `next.kind === 'drop'`; `sequences-automate.spec.ts` | 1 failed, 8 passed: only `:192`, at `:223` (the list shows the drop's order) |
| Tile mutation: `CatalogTiles.tsx`, the sequence's name added to a tile's accessible name; the same file | 1 failed, 8 passed: only `:237`, at `:245` (no tile with the old name) |
| First pass: `npm run check` (full, clean tree) | exit 0: 541 unit, 3112 pytest, 1203 e2e, smoke |
| First pass: the drop mutation, with the seven sequence specs as they were | all 62 tests passed, so the gap was real |
| E19-V1 mutation: `HomePage.tsx`, `settle`, the line also `null` when the finished sequence is the current one; `home-sequence-follow-ups.spec.ts` | 4 failed, 24 passed: `:622` (at `:629`), `:659`, `:686` and `:729`, each at the missing motion |
| E19-V2 mutation: `HomePage.tsx`, a Main book ends the visit only when the current sequence is another one; the same file | 1 failed, 27 passed: `:686`, at `:706` ("Book 4 of 5" not found) |

The E19-V1 and V2 mutations ran in the first pass; item 125's leaves and `HomePage.tsx` haven't changed since. The SPA was rebuilt for each mutation and after the last one. Each edit was reversed by hand, and the three app files' checksums are the ones from before.

---

## Oracle and scope

- **Oracle:** formal acceptance criteria in `epics.md`: Story 19.1 has 31 ACs, 19.2 has 16, 19.3 has 17 and 19.4 has 10. They are numbered as the specs and ATDD checklists number them. Priorities come from the checklists' Test Strategy tables.
- **Counted:** the 74 story ACs, Story 19.3's with item 126's amendments of 2026-12-19.
- **Supplementary, not counted:** retro items 125 and 126. They are traced below because they close E19-V1 to V3 and E19-R1.
- **Out of scope:** the list in `epics.md`, Epic 19, "Out of scope", and behavior only Safari or Firefox shows (AGENTS.md → Supported browser).

---

## PHASE 1: REQUIREMENTS TRACEABILITY

### Coverage Summary

| Priority | ACs | FULL | Coverage |
|---|---|---|---|
| P0 | 50 | 50 | 100% |
| P1 | 23 | 23 | 100% |
| P2 | 1 | 1 | 100% |
| **Total** | **74** | **74** | **100%** |

### Detailed Mapping

#### Story 19.1: Put Books in a sequence

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 a version 4 library or backup becomes version 5 with `sequences: []` and nothing else changed; sequences survive an export and restore | P0 | FULL | `test_sequences.py:188` (startup, restore over a library with sequences, the step alone, the round trip) |
| AC-2 each broken sequence rule is refused at startup and on restore, and the library stays | P0 | FULL | `test_sequences.py:256` (8 cases); `test_invariants.py` `test_each_broken_sequence_rule_fails_under_its_own_name` |
| AC-3 the six intents change only `sequences`: no Book, Reading, Card note, pointer, Side read or last touch | P0 | FULL | `test_sequences.py:285` (compared after each of the six; `local-state.json` never written) |
| AC-4 a move is one commit and `movedFrom` names the sequence left; left out when nothing moved; a failed write leaves the Book | P0 | FULL | `test_sequences.py:336` (`add-to-sequence` and `create-sequence`) |
| AC-5 AR88's refusals in their order, and the no-ops | P1 | FULL | `test_sequences.py:492`, `:524` (`casefold`) |
| AC-6 a reorder with a Book missing, added or repeated is 409 `sequence_changed`; another order is saved | P0 | FULL | `test_sequences.py:544` (5 stale lists) |
| AC-7 deleting a Book takes it out in the same commit; a sequence it empties stays | P0 | FULL | `test_sequences.py:578` |
| AC-8 the four states count as stated, `percent` rounds down, `nextBookId` is the first unfinished; a re-read changes no total; edited Pages do | P0 | FULL | `test_sequences.py:619`, `:705` |
| AC-9 no sequences, an empty one, and one all finished | P1 | FULL | `test_sequences.py:686` |
| AC-10 catalog, home and book views carry `sequence` or null; `api:gen`; only the gate's leaves change | P1 | FULL | `test_sequences.py:727`; `check:api` byte comparison; "Existing tests changed by the epic" |
| AC-11 **Sequences** is right after **Catalog** and is current on both pages | P1 | FULL | `sequences.spec.ts:86` |
| AC-12 no sequences: the line over the only **New sequence** button | P2 | FULL | `sequences.spec.ts:114` |
| AC-13 a card per row of UX-DR124, in creation order, with its numbers, line and button; both buttons open the Start dialog, the title opens Book detail | P0 | FULL | `sequences.spec.ts:140` (6 cards); unit `lib/sequences.test.ts` |
| AC-14 **New sequence**: trimmed, opened with focus in **Search titles**, announced; an empty or taken name refused with the text kept | P0 | FULL | `sequences.spec.ts:215`; follow-ups `sequences-follow-ups.spec.ts:767`, `:795` |
| AC-15 **Rename** from the card and the open sequence; an unchanged name sends nothing; focus returns | P1 | FULL | `sequences.spec.ts:258`; `sequences-follow-ups.spec.ts:532` |
| AC-16 **Remove sequence** from three places: the words for five, one and none, focus on **Cancel**, Books kept, focus after it, Cancel, Esc and a failed save | P0 | FULL | `sequences.spec.ts:304`; `sequences-follow-ups.spec.ts:620`, `:716`, `:934` |
| AC-17 the open sequence's order, title, `h1` and progress card; the empty line | P1 | FULL | `open-sequence.spec.ts:81` |
| AC-18 each row's number, cover, title link, meta and status, ", on the side" included; only the next Book's row can be started, none when it is Main | P0 | FULL | `open-sequence.spec.ts:121`; covers `sequences-follow-ups.spec.ts:551` |
| AC-19 **Move up** from the keyboard: saved, shown first, said, focus kept on the button, now `aria-disabled`; **and presses, drops and Remove made before the refetch settles do nothing** | P0 | FULL | `open-sequence.spec.ts:183` (the Move, and a press and **Remove** while the refetch is held); `sequences-automate.spec.ts:192` (a drop then, **added by this trace**); `sequences-follow-ups.spec.ts:430` (after a failed refetch, **Add** too) |
| AC-20 dragging by the handle: the line, nothing moves, one `reorder-sequence`, announced; in place, outside or after Esc nothing; the handle is no Tab stop; drag code in one file | P0 | FULL | `open-sequence.spec.ts:225`; `sequences-follow-ups.spec.ts:394`; guard `copy.test.mjs:163` |
| AC-21 the remove button: at once, said, focus to the next row, the previous, then **Search titles** | P1 | FULL | `open-sequence.spec.ts:285` |
| AC-22 Add a Book: 8 matches and "and 12 more", the count, no match, Esc; **Add**, **Added**, **Move here**, no button | P0 | FULL | `open-sequence.spec.ts:309`; `sequences-automate.spec.ts:119` (exactly 8, 9 and 1) |
| AC-23 **Add to sequence**, or the place line and **Move to another sequence**; spines, tiles and names as before | P1 | FULL | `add-to-sequence.spec.ts:34` (Book detail and the spine names); `sequences-automate.spec.ts:237` (the tiles, **added by this trace**) |
| AC-24 the dialog: title, options, nothing preselected, one save, the place line, focus back; "Choose a sequence."; opens on **Name** with none to choose | P0 | FULL | `add-to-sequence.spec.ts:60`; `sequences-follow-ups.spec.ts:96` to `:281`; `sequences-automate.spec.ts:47` |
| AC-25 a move or drop on an order changed elsewhere: refused, said, the new list shown, focus as UX-DR137 says | P0 | FULL | `open-sequence.spec.ts:375` |
| AC-26 a sequence or Book removed elsewhere: UX-DR137's messages; "Page not found" only after a successful fetch | P1 | FULL | `open-sequence.spec.ts:422`; `sequences-follow-ups.spec.ts:224`, `:312`, `:337`, `:589`, `:671`; `sequences-automate.spec.ts:85`, `:102` |
| AC-27 a failed move, drop, removal, **Add** or dialog: the line in its place, the list as saved, the text kept | P0 | FULL | `open-sequence.spec.ts:470`; `sequences-follow-ups.spec.ts:127`, `:466`, `:620` |
| AC-28 a restore through an agent names every sequence it would lose, in UX-DR146's words; an older backup names them all; the dialog, the skill and the guide agree | P0 | FULL | `test_sequences.py:789`; `restore.spec.ts` (`CONFIRM_LINE`, the gate's named edit); `test_restore_skill.py:223`, `:243`, `:422` |
| AC-29 the two descriptions, word for word | P1 | FULL | `test_sequences.py:851` (`preview_restore`); `test_up_next_fill.py:933` (`get_book`, whose text Story 19.3 replaces, as its AC-14 says) |
| AC-30 the look in both themes, at 1024px and under forced colors, with no axe violation; `tokens.css` unchanged | P1 | FULL | `sequences.spec.ts:366`; `sequences-follow-ups.spec.ts:896`; `sequences-automate.spec.ts:146`, `:171`; `app-shell.spec.ts`'s token comparison |
| AC-31 Flow 18 with its failure path and "tidying up" | P0 | FULL | `open-sequence.spec.ts:526` |

#### Story 19.2: See the sequence's progress

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 one segment per Book, as wide as its pages, drawn for each state, a re-read full; numbers on the open page only | P0 | FULL | `sequence-bar.spec.ts:76` |
| AC-2 a short Book at least 16px, a crowded bar equal and without numbers, no wrap or overflow | P1 | FULL | `sequence-bar.spec.ts:133` (1024 and 1440 px); `home-sequence-follow-ups.spec.ts:784` |
| AC-3 one progressbar with its name and numbers, no Tab stop, hover or popover; none when empty | P0 | FULL | `sequence-bar.spec.ts:192` |
| AC-4 "How long until…?", always open, the measured pace, the pages left, a re-read, nothing left, empty | P1 | FULL | `sequence-bar.spec.ts:241`; `home-sequence-automate.spec.ts:321`; `home-sequence-follow-ups.spec.ts:858` |
| AC-5 `currentSequenceId` is Main's sequence, else Up next's with no Main, else null | P0 | FULL | `test_current_sequence.py:33` (7 cases) |
| AC-6 the pane under the Main book card; "Up next: Book 4 of 5"; nothing when null | P0 | FULL | `home-sequence.spec.ts:83` |
| AC-7 no pane and no message while the view loads, after it failed, or without that id | P1 | FULL | `home-sequence.spec.ts:124` |
| AC-8 the numbers count the saved page while the segment waits; after **Done** it fills with the spine over 600 ms, is named and said; the pane stays | P0 | FULL | `home-sequence.spec.ts:175`; `home-sequence-automate.spec.ts:80`, `:108`; `home-sequence-follow-ups.spec.ts:200` |
| AC-9 Cancel, Esc, a failed save or a dialog that can't open ends the wait at once | P0 | FULL | `home-sequence.spec.ts:215`; `home-sequence-follow-ups.spec.ts:273`, `:296`, `:313` |
| AC-10 the fill starts at `fromPage`; from the last page only the edge changes; a last-page start holds nothing | P1 | FULL | `home-sequence.spec.ts:254`; `home-sequence-follow-ups.spec.ts:156`. Home has no **Mark finished** of its own, so Book detail's is the one tested (`spec-19-2`, Design Notes) |
| AC-11 reduced motion, and a finished re-read | P1 | FULL | `home-sequence.spec.ts:283`; `home-sequence-follow-ups.spec.ts:346`, `:511`, `:532` |
| AC-12 focus moves with the home view; spine and segment start together once both are in; after a failure the spine plays alone | P0 | FULL | `home-sequence.spec.ts:314` (from Book detail); `home-sequence-follow-ups.spec.ts:383`, `:408`, `:462`. For a finish made on Home, **Done** waits for both views, as Oleg ruled in the code review (AD-7, reconciled by item 127) |
| AC-13 leaving Home, a reload and a start end the visit, and nothing replays | P0 | FULL | `home-sequence.spec.ts:358`; `home-sequence-follow-ups.spec.ts:437`, `:564` |
| AC-14 a Side read or paused Book finished while another is Main plays nothing | P1 | FULL | `home-sequence.spec.ts:397`; `home-sequence-automate.spec.ts:224`, `:272` |
| AC-15 the look on all three surfaces, themes, 1024px and forced colors, with no axe violation | P1 | FULL | `sequence-bar.spec.ts:314` |
| AC-16 after the last Book only the visit keeps the pane, at "5 of 5 Books"; each visit leaf seeds Up next from another sequence, by hand | P0 | FULL | `home-sequence.spec.ts:428`; `home-sequence-automate.spec.ts:155` |

#### Story 19.3: Up next follows the sequence

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 an older Up next counts as chosen by hand, none as not; a flag with no Up next Book is refused at startup and on restore | P0 | FULL | `test_up_next_fill.py:209` (a backup from before Epic 19 included); `test_up_next_fill_follow_ups.py:61` |
| AC-2 each writer of Up next sets the flag as AR97 says | P0 | FULL | `test_up_next_fill.py:331` (12 writers, and the agent's `set_up_next`); `test_up_next_rule.py:134`, `:146`, and the guard `:207` |
| AC-3 **Set as Up next** on a parked Book commits once and touches it; again is a no-op | P0 | FULL | `test_up_next_fill.py:358` |
| AC-4 every row of the fill table, in one commit; the first unfinished from the top; a paused one keeps its Reading; nothing starts | P0 | FULL | `test_up_next_fill.py:420` (14 cases); `test_up_next_rule.py:91`, `:106`, `:117`; the amended row: `test_filled_up_next.py:283`, `:377` |
| AC-5 a Main book in no sequence, or its sequence's last, leaves Up next as it was | P0 | FULL | `test_up_next_fill.py:450` |
| AC-6 the displaced Book waits, stays on the side or returns to the catalog; its Readings and place stay; one touch | P0 | FULL | `test_up_next_fill.py:487` |
| AC-7 no other finish, and no pause, edit or delete, fills | P0 | FULL | `test_up_next_fill.py:571` (8 cases); `test_up_next_rule.py:98`, `:102` |
| AC-8 a finish that couldn't be saved leaves neither the finish nor the fill | P0 | FULL | `test_up_next_fill.py:589` |
| AC-9 random intents keep Up next and the flag where the model puts them | P0 | FULL | `test_up_next_fill.py:848` (`UpNextPlan`, with item 125's add, take-out, create and remove rules); `test_reading_state_machine.py` `ReadingPlan` |
| AC-10 the Finish dialog names the new Up next Book and where the old one goes; no line when none is pushed out | P0 | FULL | `up-next-fill.spec.ts:71`; `up-next-fill-follow-ups.spec.ts:34`, `:64`; `up-next-fill-automate.spec.ts:43`, `:66` |
| AC-11 the `book` view's `upNextAfterFinish` and `upNextChosenByHand`, by the finish's own rule | P0 | FULL | `test_up_next_fill.py:898` (10 cases); `test_up_next_fill_follow_ups.py:205` |
| AC-12 a parked Book of a sequence offers **Set as Up next** with its hint; pressed, it stays after a finish; not offered otherwise; the amended filled Book keeps it | P0 | FULL | `up-next-fill.spec.ts:117`; `up-next-fill-follow-ups.spec.ts:87` to `:203`; `up-next-fill-automate.spec.ts:137` to `:245`; unit `setUpNext.test.ts`; `filled-up-next.spec.ts:76` |
| AC-13 after the fill the Main book card suggests that Book, focused, and the slice starts with it | P0 | FULL | `up-next-fill.spec.ts:160` (**Start reading** and **Resume**); `up-next-fill-follow-ups.spec.ts:224` |
| AC-14 the three descriptions, word for word | P1 | FULL | `test_up_next_fill.py:933`; `test_filled_up_next.py:403` |
| AC-15 the 19.1 and 19.2 leaves were re-read against the fill; only the gate's leaves change | P1 | FULL | `up-next-fill.spec.ts:184`; the retro's E19-V4 found no confounded leaf; "Existing tests changed by the epic" |
| AC-16 no axe violation on the changed dialog and Book detail, light and dark | P1 | FULL | `up-next-fill.spec.ts:204` |
| AC-17 Flow 18 from step 4, and "keeping the other book close" | P0 | FULL | `up-next-fill.spec.ts:224` |

#### Story 19.4: Build a sequence with an agent

| AC | Priority | Coverage | Tests |
|---|---|---|---|
| AC-1 the list is Story 19.3's plus the six, and each schema is its intent model's | P0 | FULL | `test_agent_sequences.py:110`; a real process: `test_agent_sequences_follow_ups.py:199` |
| AC-2 `list_sequences` answers the `sequences` view | P0 | FULL | `test_agent_sequences.py:134`; `test_agent_sequences_follow_ups.py:69`, `:83` |
| AC-3 each write tool stores and answers as its route: successes, no-ops, moves, every refusal, malformed input and failed writes | P0 | FULL | `test_agent_sequences.py:248`; `test_agent_sequences_follow_ups.py:109`, `:124`, `:153`, `:179` |
| AC-4 `create_sequence` with five ids is one commit and names the move; with an unknown id nothing is saved | P0 | FULL | `test_agent_sequences.py:286`; `test_agent_sequences_automate.py:124` |
| AC-5 a reorder from an old list is refused, and the new list retries | P0 | FULL | `test_agent_sequences.py:320` |
| AC-6 building and changing sequences touches no Book, Reading, pointer or last touch | P0 | FULL | `test_agent_sequences.py:354` |
| AC-7 an agent's change shows on Sequences, an open sequence and Home on focus, unsaid | P0 | FULL | `agent-sequences.spec.ts:31`; `agent-sequences-automate.spec.ts:43` to `:128` |
| AC-8 `remove_sequence` is an unknown tool and changes nothing | P0 | FULL | `test_agent_sequences.py:402`; `test_agent_mount.py`, `test_agent_write.py` and `test_agent_restore.py`'s never-registered probes |
| AC-9 the six descriptions, word for word | P1 | FULL | `test_agent_sequences.py:424` |
| AC-10 `npm run check` passes, and only the gate's leaves change | P1 | FULL | `test_agent_sequences.py:437`; this session's full check; "Existing tests changed by the epic" |

#### Supplementary: retro items 125 and 126 (not counted)

| Item | Coverage | Tests |
|---|---|---|
| 125 AC-1 a finish that fills Up next plays the segment once with the spine, says the sequence and keeps the pane (E19-V1) | FULL | `home-sequence-follow-ups.spec.ts:622`, `:659`, `:729`, `:754` |
| 125 AC-2 the filled Book started in another tab ends the visit for good (E19-V2) | FULL | `home-sequence-follow-ups.spec.ts:686` |
| 125, the random test changes sequences between finishes (E19-V3) | FULL | `test_up_next_fill.py:616` (`UpNextPlan`) and `:848` |
| 126, a Book a finish put in Up next gives way once it is in no sequence: version 7, the writers, the fill, the view, the dialog, Book detail and the descriptions (E19-R1) | FULL | `test_filled_up_next.py:95`, `:242`, `:283`, `:377`, `:403`; `filled-up-next.spec.ts:38`, `:76`; `up-next-fill-automate.spec.ts:211`; `test_agent_sequences_automate.py:151` |

### The two gaps of the first pass

- **P0, Story 19.1 AC-19:** "presses, drops and **Remove** made before the refetch settles do nothing (AR92)". `open-sequence.spec.ts:183` holds the refetch and tries a press and **Remove**, but every `dragTo` in `frontend/e2e` was read, and none dropped then. A drop goes through the same `save` in `useSequenceSaves.ts`, which ignores it, so the app was right. `sequences-automate.spec.ts:192` now makes the drop: the line shows the list would take it, the stored order stays, and the same drop after the refetch is the second request.
- **P1, Story 19.1 AC-23:** "their spines, tiles and names are as before (UX-DR138)". Only the spine names were checked with sequences in the library. `CatalogTiles.tsx` doesn't read `sequence`, so the app was right. `sequences-automate.spec.ts:237` now compares every tile with and without the three sequences.

### E19-V1 and E19-V2 weighed against the fill

The retro found that no test played Home's finish moment when that finish also fills Up next, the most common case in use, and that two mutations of `HomePage.tsx` passed every test. The fill itself was proven on the server and in the dialog, so the gate's fill risk held there only. Item 125 added the leaves. Re-run here, the first mutation fails four of them and the second fails `:686`, each at its criterion. The fill risk is now verified on Home as well.

### Coverage heuristics

- **Endpoints:** the six intent routes and the `sequences` view each have route tests, and the six tools are compared with their routes (`test_agent_sequences.py:248`).
- **Error paths:** every refusal of AR88, failed writes at each step, stale orders, deleted Books and removed sequences, failed and late refetches, on the open sequence, the dialogs and Home.
- **Accessibility:** axe on both pages, every dialog, the bar, Home's pane, the Finish dialog and Book detail; focus after each action; forced colors.
- **Accepted or deferred by the retro, not ACs:** defer E19-R5, R6, R9; accept E19-R2, R7, R8; E19-R3 and R4 are item 131. None leaves a stated scenario untested.

### Existing tests changed by the epic

`git diff 59c31f6^ 1e6c5fc` over `backend/tests`, `frontend/e2e`, `frontend/scripts` and the unit tests in `frontend/src`. Every changed file that existed before the epic is named in the gate, except these:

- **Schema pins at 7, not 6.** The gate's pins move 4 → 5 → 6. Item 126 then moved the same pins to 7 and added `upNextFilledByFinish` beside `upNextChosenByHand`, as its spec plans.
- **`pace-calculator.spec.ts`:** three locators moved to `library.ts` under new names. Its assertions are the same. The gate doesn't name it.
- **New cases in existing files:** `test_invariants.py`, `announce.test.ts`, `copy.test.mjs` (beside the exception the gate names), `setUpNext.test.ts`.
- **Helpers, no leaf:** `catalog-filter.ts`, `intents.ts`, `library.ts`, `tile-marks.ts`, and shared helpers in `test_agent_write.py`.

None weakens an assertion from before the epic.

### Rejected evidence

- `sequences-follow-ups.spec.ts:394` and `agent-sequences-automate.spec.ts:99` drop a row after a refetch caused by someone else's change. No save of this page is out, so they don't establish AC-19's clause on drops; `sequences-automate.spec.ts:192` does.
- `test_sequences.py:851` no longer checks `get_book`'s text, which Story 19.3 replaced. `test_up_next_fill.py:933` does.

### ATDD checklists

| Checklist | `[ ]` before | `[ ]` after |
|---|---|---|
| `atdd-checklist-19-1-put-books-in-a-sequence.md` | 0 | 0 |
| `atdd-checklist-19-2-see-the-sequence-s-progress.md` | 0 | 0 |
| `atdd-checklist-19-3-up-next-follows-the-sequence.md` | 0 | 0 |
| `atdd-checklist-19-4-build-a-sequence-with-an-agent.md` | 0 | 0 |
| `atdd-checklist-epic-19-retro-item-125-*.md` (supplementary) | 0 | 0 |
| `atdd-checklist-epic-19-retro-item-126-*.md` (supplementary) | 0 | 0 |

---

## PHASE 2: GATE

### Gaps and recommendations

- **Coverage gaps:** none.
- **Open before Epic 20, outside this gate:**
  - **Three unresolved "spine drift" entries** from item 126, added after item 127's reconciliation: `deferred-work.md:2307` (AD-13, AD-18, AD-19, map and seed), `:2311` (AD-21) and `:2317` (AD-13). `bmad-build` and `bmad-build-auto` stop at Epic 20's first story until they are reconciled.
  - **Retro items 129** (before the next release) and **131** (before Epic 20's first story, with Oleg approving the text).

### Waiver register review

No waiver is filed or needed.

### Next actions

1. Reconcile the three spine drift entries before Epic 20's first story.
2. Word the agent tools' sequence notes (item 131) before Epic 20's first story.
3. Fix Add card note's empty Page (item 129) before the next release.

---

## Gate summary

**PASS,** on the second pass.
- All 74 ACs have FULL coverage: P0 50/50, P1 23/23, P2 1/1.
- The two tests the first pass found missing are in, and each fails when its behavior is broken.
- Every TR7 clause is met, every Epic 19 P0 risk is green, and E19-V1 and E19-V2 are closed and re-probed here.
