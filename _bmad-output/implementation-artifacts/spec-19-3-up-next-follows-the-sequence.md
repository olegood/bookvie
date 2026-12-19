---
title: 'Story 19.3: Up next follows the sequence'
type: 'feature'
created: '2026-12-19'
status: 'done'
baseline_revision: '2aaa8097d0982b523f055df9e4435517f5fa0f51'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-19-3-up-next-follows-the-sequence.md'
  - '{project-root}/AGENTS.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-19), reconciled before the next epic: the spine still says `lib/useDetailSetUpNext` waits for `role` today; it now waits for `role` or `upNextChosenByHand` to change.
    evidence: |-
      AD-19's note on the `book` view ends its rule for a parked Book with "(`lib/useDetailSetUpNext` waits for `role` today)" (ARCHITECTURE-SPINE.md:346). Story 19.3 built that rule, so only the parenthetical is out of date. The code is right: the press settles when either value leaves what it was, and speaks only if the Book is then Up next.
    location: >-
      frontend/src/lib/useDetailSetUpNext.ts
    severity: low
---

<intent-contract>

## Intent

**Problem:** After Oleg finishes a Book of a sequence, Up next is empty or still holds whatever a pause or a start left there, so the next step of the sequence isn't ready. bookvie also can't tell a Book Oleg chose for Up next from one that only landed there.

**Approach:** Store whether the Up next Book was chosen by hand. Finishing the Main book puts the next Book of its sequence in Up next, in the same commit, unless the slot holds a Book that must stay. The Finish dialog names a Book the fill pushes out, and Book detail lets Oleg keep a parked Book with **Set as Up next**.

## Boundaries & Constraints

**Always:**
- The source of every rule, string and look is Story 19.3 in `epics.md`, AR94, AR97 to AR100 and UX-DR144, UX-DR145, UX-DR149, then EXPERIENCE.md and DESIGN.md.
- **The flag:** `library.json` version 6 has `upNextChosenByHand`, required with no default, right after `upNextBookId`. It is false when Up next is empty (an invariant). The step from version 5 sets it true exactly when there is an Up next Book, and changes nothing else.
- **One writer:** only the new `domain/up_next` assigns `upNextBookId` and the flag, always both. `start-reading`, `pause`, `set-up-next`, `finish-reading` and `delete-book` go through it. Only `set-up-next` makes it true. A start that leaves Up next as it is keeps the flag.
- **`set-up-next`** for the Book already Up next commits the choice (and its touch) when it wasn't chosen, and is the no-op with no write when it was.
- **One rule, two callers:** `domain/up_next.fill_after_finish(library, book_id)` takes the library as it was before the finish, counts the Book as finished itself and writes nothing. No result means Up next stays as it is. `finish-reading` applies it; the `book` view sends it as `upNextAfterFinish`. "The first unfinished Book from the top" stays one rule in `domain/sequences`.
- **`upNextAfterFinish`:** `{ bookId, title, displaced: { bookId, title, paused, sideRead } | null }`, or null when the Book isn't Main or Up next would stay. `upNextChosenByHand` on the `book` view is true only for the Up next Book when it was chosen.
- The client never works out the fill. The Finish dialog's line shows only when `displaced` isn't null, worded by the Start dialog's `displacementOutcome`, fixed at open from the view the dialog fetched.
- Only the finished Book is stamped as touched. No Reading starts, and no other Book or sequence changes.
- The three tool descriptions are `epics.md`'s, word for word.
- Existing tests change only as the Epic 19 gate names for Story 19.3 and its version pins, plus the Story 19.1 pins the ATDD checklist lists. Nothing is weakened: a version pin moves by one or compares its step alone.
- Un-skip each red leaf only after seeing it fail at its first assertion. If a leaf's selector or helper is wrong, fix that, keep what it asserts, and report it.
- Git: never run `git stash` in any form, `git checkout`, `git switch`, `git restore` (except `--staged`), `git reset` or `git clean`; don't commit. Undo a probe by reverting the same edit.
- Before adding a test helper, follow `_bmad/custom/bmad-testarch-atdd.toml`'s "Reuse an e2e helper before writing a new one", and report any helper added. One Playwright run at a time, finished before you return.
- Use the pinned formatters as AGENTS.md says.

**Never:** the agents' sequence tools (19.4); a fill from a pause, delete, edit, saved last page or any finish but the Main book's; **Set as Up next** for a parked Book in the Spine popover; a change to what Home shows beyond what the new Up next gives it; a new color, token, typography or radius; a localStorage key; edits to `tokens.css`, `schema.d.ts` by hand, ARCHITECTURE-SPINE.md, EXPERIENCE.md, DESIGN.md, epics.md or README.md; workarounds for Safari or Firefox.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Migration | version 5 or older, with and without Up next | version 6, flag true / false, `library.v5.bak.json` kept at startup | — |
| Bad file | version 6, flag true, no Up next | refused | `StartupError`; restore 422 `restore_invalid`, nothing changed |
| Flag after a writer | `set-up-next` / pause or start parks Main / fill / slot emptied by start, finish or delete / start that leaves Up next | true / false / false / false / as it was | — |
| Fill | finish Main; slot empty, or a parked Book of any sequence | the next Book, not chosen | — |
| Slot kept | chosen Book; Book in no sequence; already the next Book; Main in no sequence; nothing unfinished left | Up next and flag as before, never emptied | — |
| Next Book | a later one read early; an earlier one unfinished; paused; Main on a re-read | first unfinished from the top, its paused Reading kept | — |
| Displaced Book | paused / Side read without one / neither | waiting / on the side / catalog only; its sequence place and Readings stay | — |
| Save fails | finish with a failed write | neither finish nor fill; retry does both | 503, couldn't-save line |
| Finish dialog | a push-out | one line above the buttons, in the dialog's description beside a saved-page line | a couldn't-save line can show with it |
| Finish dialog | empty, kept or already-next slot; a Book that isn't Main | no line, no extra description | — |
| Parked Book's detail | in a sequence, Up next, not chosen | **Set as Up next** with the "Keeps it…" hint; after the press, focus on the primary, then `status` | failure keeps the button, the hint and focus, with the line below |
| Not offered | chosen; in no sequence; Spine popover | no button | — |

</intent-contract>

## Code Map

Backend paths are under `backend/bookvie/`, client paths under `frontend/src/`. "E" is EXPERIENCE.md, "D" is DESIGN.md, both in `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/`.

**What to read:** `epics.md` (in `_bmad-output/planning-artifacts/`) :4439-4453 (gate), :4723-4830 (the story), :276-282 (AR94 to AR100), :478-483 (UX-DR144, UX-DR145, UX-DR149); ARCHITECTURE-SPINE.md :243-250, :306-315, :338-347 (AD-13, AD-18, AD-19), :168; E :293, :357-361, :1058-1074; D :965.

**Backend**
- `domain/model.py:18` `SCHEMA_VERSION`; `:118` `Library` (field order is file order) and `empty()`.
- `store/migrations/__init__.py` -- `CURRENT_VERSION`, `STEPS`; `_add_sequences` is the shape to follow for key placement.
- `domain/invariants.py:88-103` -- the pointer rules; add `up_next_chosen_needs_up_next` beside `main_not_up_next`.
- `domain/sequences.py` -- `is_finished`, `sequence_books`, `sequence_progress` (`next_book_id`). Factor out the first-unfinished rule so the fill reuses it with the finished Book counted as finished. `Library.sequence_of` finds a Book's sequence. `domain/__init__.py` exports.
- The five writers today: `intents/finish_reading.py:163-170`, `set_up_next.py:43-49`, `pause.py:64-65`, `start_reading.py:110-152`, `delete_book.py:45-46`. In `finish_reading` the fill is worked out before the Book is replaced and `mainBookId` cleared. Their module docstrings describe Up next and must stay true. A finish or delete of the Up next Book empties the slot.
- `views/models.py:300-365` `BookDetailView`; `views/shelf.py` `book_detail`, `_up_next` (what `paused` and `sideRead` mean). `npm --prefix frontend run api:gen` writes `schema.d.ts`.
- `agent/read_tools.py:104` `get_book`; `agent/write_tools.py:113` `finish_reading`, `:148` `set_up_next`.
- `tests/test_layers.py` -- the import rules between layers.

**Client**
- `components/FinishDialog.tsx` -- `OpenFinishDialog` gets the view fixed at open; `aria-describedby` is `savedId` only today; the live-region slot sits above the buttons. `StartDialog.tsx:125-180` shows joined description ids and `.tradeOff` with `.bookTitle` spans; `FinishDialog.module.css` needs the same paragraph. `lib/pause.ts` `displacementOutcome` takes `paused` and `sideRead`.
- `lib/setUpNext.ts` `detailOffersSetUpNext(role)`, `REPLACES_UP_NEXT`; `lib/useDetailSetUpNext.ts` (hint from the home view, kept through the press by `hintAtPress`; settles when `role` leaves what it was, which a parked Book's never does); `pages/BookDetailPage.tsx:152-226` (renders `REPLACES_UP_NEXT`), `:428-437` (its doc comment). `components/SpinePopover.tsx` has its own offer, `popoverOffersSetUpNext`, and doesn't change.
- `api/index.ts`, `api/books.ts`, `api/views.ts` -- type re-exports.
- `HomePage.tsx`, `MainBookCard.tsx`, `SequencePane.tsx` -- read only: they already follow the home view's Up next (AC-13, AC-15).

**Tests**
- Red leaves: `backend/tests/test_up_next_fill.py` (11 leaves, 55 cases), `frontend/e2e/up-next-fill.spec.ts` (6).
- `backend/tests/builder.py` `_document`: remove the `# RED (Story 19.3)` condition and its comment; keep a seeded Up next chosen by default.
- Version pins: `helpers.py:420`; `test_model.py:14`, `:55`; `test_store.py:64` (golden bytes), `:194` (`_libraries`), `:342`, `:367`, `:388`; `test_store_commits.py:200`; `test_migrations.py:262`, `:287`, `:368`, `:386`, `:405`; `test_cli.py:711`, `:736`, `:741`; `test_favourite.py:100` (already relative to the current version; check it). Story 19.1's: `test_sequences.py:200-206` (compare the step from 4 to 5 alone, as `test_favourite.py:117-123` does) and `:257`.
- Contract pins: `test_book_view.py:46`; the `BookDetailView` literals in `api/views.test.ts` (and `lib/markFinished.test.ts` if it needs one); `lib/setUpNext.test.ts:24` (its four answers stay).
- Descriptions: `agent_client.py:148` `_EPIC_19_STORIES` gains "19.3"; `test_sequences.py:848` quotes 19.1's `get_book`, now replaced, so it checks only what 19.1 still owns.
- `test_reading_state_machine.py` -- `_seed`, `ReadingPlan.up_next`, `choose_up_next` (`no_op`), the finish, delete and start rules, the module docstring.

**Deferred-work intake:** none name story 19.3.

## Tasks & Acceptance

**Execution:**
- `domain/model.py`, `store/migrations/__init__.py`, `domain/invariants.py` -- version 6, its step, its rule.
- `domain/sequences.py`, `domain/up_next.py` (new), `domain/__init__.py` -- the first-unfinished rule shared, the one writer, `fill_after_finish`.
- `intents/` (the five writers) -- go through `domain/up_next`; the fill in the finish; docstrings.
- `views/models.py`, `views/shelf.py`, then `api:gen` -- `upNextAfterFinish`, `upNextChosenByHand`.
- `agent/read_tools.py`, `agent/write_tools.py` -- the three descriptions.
- `components/FinishDialog.tsx` and its CSS -- the Up next line, joined into the description.
- `lib/setUpNext.ts`, `lib/useDetailSetUpNext.ts`, `pages/BookDetailPage.tsx` -- the offer from `role`, `sequence` and `upNextChosenByHand`; the hint for a parked Book; the settle on either `role` or `upNextChosenByHand`; comments.
- Existing tests -- the pins listed above, and nothing else.
- `test_reading_state_machine.py` -- `ReadingPlan` seeds a sequence and models the flag and the fill; `UpNextPlan` stays as the red leaf.
- New tests -- unit tests for `fill_after_finish` and the writer, a guard that no module outside `domain/up_next` assigns either field, node tests for the offer and the hint, and the checklist's Green-phase follow-ups in `frontend/e2e/up-next-fill-follow-ups.spec.ts`.
- `test_up_next_fill.py`, `up-next-fill.spec.ts` -- un-skip leaf by leaf.

**Acceptance Criteria:** the story's 17 criteria (AC-1 to AC-17 in the checklist's registry), each proven by its named leaf un-skipped and green. In short:
- Given a version 5 library or backup, when bookvie starts on it or restores it, then its Up next counts as chosen by hand and nothing else changed (AC-1).
- Given any writer of Up next, when it runs, then the flag is as the matrix says, and the state machine with sequences and the flag holds (AC-2, AC-3, AC-9).
- Given a Main book of a sequence, when Oleg finishes it, then one commit clears Main and fills or keeps Up next by the matrix, and no other action fills (AC-4 to AC-8).
- Given a push-out, when the Finish dialog opens from Home or Book detail, then it names both Books above its buttons and in its description, and otherwise says nothing (AC-10, AC-11, AC-17).
- Given a parked Book of a sequence, when Oleg presses **Set as Up next** on its Book detail, then `status` says so, the button goes, focus is on the primary, and a later finish leaves the Book there (AC-12).
- Given a finish that filled Up next, when Home shows, then the Main book card suggests that Book, focused, and the slice starts with it (AC-13, AC-15).
- Given the three tools, when their descriptions are read, then they are `epics.md`'s (AC-14).
- Given the changed surfaces in light and dark, when axe and `npm run check` run, then both pass (AC-16).

### Review Findings

Code review of 2026-12-19, in a new session, on `2aaa809..5fd4a17`. Five layers, none failed: Blind Hunter (B1 to B12), Edge Case Hunter (E1 to E5), Verification Gap (V1), Acceptance Auditor (A1, A2), Spine Check (S1). 21 findings: 8 patched as 7 entries, 1 deferred, 12 rejected. No behavior of the app was found wrong.

- [x] [Review][Patch] The hint kept while **Set as Up next** is out is untested on Book detail (V1, low) [frontend/src/lib/useDetailSetUpNext.ts:69] — with Up next empty, the home view can refetch before the `book` view does. Without `hintAtPress` the button would then say "Replaces the current Up next." though nothing is replaced, with every test green (the reviewer's mutation). Today's code is right. Add a leaf.
- [x] [Review][Patch] The `UpNextDisplaced.side_read` docstring reads as if a paused Book returned to the catalog, and `schema.d.ts` publishes it (B4, low) [backend/bookvie/views/models.py:310] — word it as `HomeUpNext.side_read` does, then run `api:gen`.
- [x] [Review][Patch] The `BookDetailView.up_next_chosen_by_hand` docstring leaves out an agent's `set_up_next` and the upgrade from version 5 (B5, low) [backend/bookvie/views/models.py:380] — say both, then run `api:gen`.
- [x] [Review][Patch] The `Library.up_next_chosen_by_hand` docstring says `domain/up_next` alone sets it, but `Library.empty()` below it and the migration step do too (B6, low) [backend/bookvie/domain/model.py:123] — say "changed", as `domain/up_next`'s own docstring does.
- [x] [Review][Patch] The comment on `REPLACES_UP_NEXT` says "while any Book is Up next" (B7+A2, low) [frontend/src/lib/setUpNext.ts:8] — a parked Book's detail now shows the other hint. Say "another Book".
- [x] [Review][Patch] Red-phase defaults are left for a field that is now required (B8, low) [backend/tests/builder.py:65, backend/tests/test_up_next_fill.py:209, :583] — read the keys directly.
- [x] [Review][Patch] The broken-file test writes version 6 by hand (B9, low) [backend/tests/test_sequences.py:262] — once the schema moves on, the file would go through a migration step first. Use `migrations.CURRENT_VERSION`, as AC-1 in the same file does.
- [x] [Review][Defer] Spine drift (AD-19): the spine says `lib/useDetailSetUpNext` waits for `role` today (S1, low) [frontend/src/lib/useDetailSetUpNext.ts:75] — deferred: the code is right; already in `deferred-work.md` from the build's review, reconciled before the next epic.

Rejected:
- B1, E5 `low` the one-writer guard misses the camelCase aliases, as in `Library(upNextBookId=…)` — true, but nothing in `backend/bookvie` builds or copies a model by alias, and the guard would need an exception for the migration step.
- B2, A1 `low` a version 5 file that already holds `upNextChosenByHand` keeps its value — probed and true, but no bookvie wrote that key at version 5, so only a hand-edited file has it. `_add_sequences` and the steps before it have the same shape. Refusing it needs a guard for a state nothing produces.
- B3 `false` the status line can announce a choice that isn't there — the line says "*X* is Up next.", and it is spoken only when the view shows that. For a parked Book the press still waits for the choice or a new role, as AR97 says.
- B10 `false` no test presses twice while the request is out — `set-up-next.spec.ts:283` and `:314` do, on the same hook, and the parked Book's leaves check the focus after it.
- B11, E1, E2 `low` a change in another tab while the Finish dialog is open can make its line wrong, or push out a Book it never named — AR98 fixes the line at open, and the spine defers the revision check that would close this ("Stale confirmation guard").
- B12 `false` a Book in Up next from before the upgrade stays after a finish, and the app doesn't say why — that is AR97 and EXPERIENCE.md's "Chosen by hand", not a defect.
- E3 `low` if the refetch after a saved press fails, the button stays and the line is spoken at a later refetch — the settle has always waited for the view; it needs the local server to answer the save and then fail the read.
- E4 `low` in a stale tab, a press under the "Keeps it…" hint replaces the Book another tab put there — the button still does what its name says, a focused tab refetches first, and only the same deferred revision check would close it.

Full check after the patches, 2026-12-19: `npm run check` exit 0 — pytest 2932 passed, unit 541 passed, e2e 1181 passed, smoke ok. The new AC-12 leaf for V1 was seen to fail with `hintAtPress` taken out of `useDetailSetUpNext.ts` (the button said "Replaces the current Up next."); that edit was reverted.

## Spec Change Log

## Review Triage Log

### 2026-12-19 — Review pass
- verdicts: 29 findings — high 0, medium 0, low 19, false 10, maybe-false 0
- findings:
  - `[low]` `[patch]` Blind: the one-writer guard misses keyword writes — true of `dict(up_next_book_id=…)` and `Library(up_next_book_id=…)`; `_writes` now counts keyword arguments, with `Library.empty()` and the `BookDetailView` field of the same name allowed, and both forms are in its known-bad list.
  - `[low]` `[patch]` Blind: `domain/up_next`'s docstring overstates "the only module that assigns" — `Library.empty()` and the migration step also set the fields; it now says the only module that changes them on a library.
  - `[low]` `[patch]` Blind: `test_sequences.py` AC-1 no longer compares the whole upgraded file — true; it compares the stored file without the two added keys with the original again, beside the step check.
  - `[low]` `[patch]` Blind: `ReadingPlan` checks only the displaced Book's id — true; it now compares `paused` and `sideRead` with the model too. Same entry as the second verification gap.
  - `[low]` `[patch]` Blind: no test for a fill whose next Book is a Side read — true; `FILLS` gains the case. Same entry as the first verification gap.
  - `[low]` `[patch]` Blind: a stale tab's press on a parked Book is untested — true, and the settle was rewritten; a follow-up leaf covers a choice and a start made in another tab. Both passed on the code as it was.
  - `[low]` `[reject]` Blind: the Finish dialog's line can be out of date when another tab changes Up next while it is open — real, but AR98 asks for the line from the view fetched at open, and the spine records the gap under Deferred, "Stale confirmation guard". Closing it needs a revision sent with the intent.
  - `[false]` `[reject]` Blind: `useState(book.upNextAfterFinish)` is redundant — no bad outcome: it is the same fixed-at-open pattern as `purpose` on the line above, and it behaves correctly.
  - `[low]` `[reject]` Blind: `paused` and `sideRead` are worked out in two places in `views/shelf.py` — two one-line reads of `current_reading` and `sideReadBookIds`, each pinned by tests; a shared helper adds more than it saves.
  - `[low]` `[reject]` Blind: `finish_reading` answers a plain ok and its description doesn't tell the agent to warn — the description is `epics.md`'s, word for word, and AR99 changes no answer; `get_book` before the finish and `get_home` after it say both.
  - `[low]` `[reject]` Blind: an Up next Book from before the upgrade counts as chosen, and the app doesn't say so — AR97 and EXPERIENCE.md decide it. Noted under residual risks.
  - `[low]` `[patch]` Blind: red-phase leftovers in `test_up_next_fill.py` — the `MISSING` sentinel, its uses and the docstring sentence are gone; every assertion is kept.
  - `[low]` `[patch]` Blind: an unclear sentence and uneven wrapping in `BookDetailPage.tsx`'s comment — reworded: the button still shows, with that hint.
  - `[low]` `[patch]` Blind: the `.upNext` CSS comment doesn't match its rules — it now says the Start dialog's type with this dialog's spacing. The Start dialog's own missing wrap rule is older than this story and needs a very long unbroken title.
  - `[low]` `[reject]` Edge: Done can push out a Book the dialog never named, if another tab parks it after the dialog opened — the reverse of the stale line above, with the same decision and the same recorded gap.
  - `[low]` `[patch]` Edge: the guard misses keyword writes — same entry as the first row.
  - `[low]` `[patch]` Gap: no test finishes the Main book when the next Book is a Side read — filed with a mutation that stayed green; the new `FILLS` case turns red on it. The code was right.
  - `[low]` `[patch]` Gap: `displaced` is never checked for a paused Side read — filed with a mutation that stayed green; `AFTER_FINISH` gains the case and `ReadingPlan` the comparison. The code was right.
  - `[false]` `[reject]` Intent: a failed save is checked on the stored file and the `home` view, not on Home's cards — no gap in the outcome: the client renders that view, and it is unchanged.
  - `[false]` `[reject]` Intent: two of the displaced Book's places are read in the `home` view, not in the browser — no panel changed in this story; Home's panes already have their own e2e tests.
  - `[false]` `[reject]` Intent: three of the four no-line cases run only from Book detail — both openers render the same dialog from the same view; the push-out line is read from both.
  - `[false]` `[reject]` Intent: AC-12's later finish is an API call — the Flow 18 variant does it through the dialog.
  - `[false]` `[reject]` Intent: Flow 18 reaches p.372 by an API call — the flow says only that weeks pass; the start, the last page and the finish are in the app.
  - `[false]` `[reject]` Intent: the version step is tested through `Store.open` — that is what startup runs; the restore runs through its route.
  - `[false]` `[reject]` Intent: the fill isn't run through the `finish_reading` tool — the tool calls the same `finish_reading` function as the route.
  - `[low]` `[reject]` Intent: the dialog's line is true at open, not a promise about **Done** — same as the stale line above.
  - `[false]` `[reject]` Intent: `test_sequences.py` changed though the gate doesn't list it — the gate defines existing tests as those from before Story 19.1, and the ATDD checklist names these pins.
  - `[false]` `[reject]` Intent: `ReadingPlan` seldom presses **Set as Up next** on a parked Book — both machines run, and `UpNextPlan` and AC-3 reach it, as Design Notes says.
  - `[low]` `[defer]` Spine drift (AD-19): the spine says the hook waits for `role` today — the code follows the rule; the parenthetical is out of date.

## Design Notes

- **AC-9's two machines.** The criterion names the existing state machine, and the red leaf is a second, smaller one. Both run: `ReadingPlan` gains a sequence and the flag, and `UpNextPlan` reaches a parked Book pressed again, which `ReadingPlan`'s random runs seldom do.
- **The description.** A last-page save on Home already describes the Finish dialog by its saved-page line. The new line joins it, after it, in reading order.
- **The settle.** Pressing **Set as Up next** on a parked Book leaves `role` at `upNext`, so the hook waits for `role` or `upNextChosenByHand` to leave what it was at the press, and speaks only if the Book is Up next.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_up_next_fill.py` -- expected: 57 passed (the 55 red cases and two from the review), none skipped
- `cd frontend && npx playwright test e2e/up-next-fill.spec.ts e2e/up-next-fill-follow-ups.spec.ts` -- expected: all pass, none skipped (build first: `npm run build`)
- `npm run check` -- expected: passes; run by the orchestrator, with no subagent running

## Auto Run Result

Status: in-review

**What changed.** `library.json` version 6 stores whether the Up next Book was chosen by hand. Finishing the Main book puts the next Book of its sequence in Up next, in the same commit, unless the Book there was chosen by hand, is in no sequence or is already the next one. The Finish dialog names a Book the fill pushes out, and Book detail offers **Set as Up next** to keep a parked Book of a sequence.

**Files**
- `backend/bookvie/domain/up_next.py` (new) -- the one writer of Up next and its flag, and `fill_after_finish`.
- `backend/bookvie/domain/model.py`, `invariants.py`, `sequences.py`, `__init__.py` -- the field, its rule, `first_unfinished` shared by the progress and the fill, exports.
- `backend/bookvie/store/migrations/__init__.py` -- the step from 5 to 6.
- `backend/bookvie/intents/finish_reading.py`, `set_up_next.py`, `pause.py`, `start_reading.py`, `delete_book.py` -- go through `domain/up_next`; the finish fills.
- `backend/bookvie/views/models.py`, `views/shelf.py` -- `upNextAfterFinish` and `upNextChosenByHand` on the `book` view; `schema.d.ts` regenerated.
- `backend/bookvie/agent/read_tools.py`, `write_tools.py`, `http/api.py` -- three tool descriptions; two route docstrings.
- `frontend/src/components/FinishDialog.tsx`, `FinishDialog.module.css` -- the Up next line.
- `frontend/src/lib/setUpNext.ts`, `useDetailSetUpNext.ts`, `pages/BookDetailPage.tsx`, `api/books.ts` -- the offer, the hint and the settle for a parked Book; comments.
- Tests: the 17 red leaves un-skipped; `test_up_next_rule.py` and `up-next-fill-follow-ups.spec.ts` (new); `ReadingPlan` with sequences and the flag; the version, view and description pins the Code Map lists. `test_sequences.py`'s AC-29 leaf is renamed, since it now checks `preview_restore` alone.

**Review.** 29 findings from five layers: 12 patched as 9 entries, all low (tests, comments and one docstring; no behavior changed), 1 deferred (spine drift, AD-19), 16 rejected. Each rejection's reason is in its row of the Review Triage Log.

**Follow-up review recommendation:** false. Patched entries: high 0, medium 0, low 9.

**Verification**
- `npm run check`, before the review: passed (2,928 pytest, 541 node, 1,179 e2e, smoke).
- `npm run check`, after the review's fixes: passed (2,932 pytest, 541 node, 1,180 e2e, smoke), none skipped. Both runs were alone in the checkout, with no subagent running.
- Every matrix row has a covering test that ran and passed in the second run.
- The implementer saw all 55 API cases and 6 e2e leaves fail at their first assertion before building; none of their assertions or selectors changed afterwards. The red-phase `MISSING` sentinel was removed after the review.

**Helpers added.** No shared one. Local to `test_up_next_rule.py`: `_library`, `_fill`, `_writes` and `_without_empty`, for the rule without a server and the one-writer guard, which no existing helper covers.

**Residual risks**
- After the upgrade, the Book already in Up next counts as chosen by hand (AR97), so the first finish of a sequence's Book leaves it there. The app doesn't say why.
- The Finish dialog's line is fixed when it opens. A change of Up next in another tab or by an agent while it is open isn't shown (spine, Deferred, "Stale confirmation guard").
- A build with version 6 can't be rolled back on the same library; `library.v5.bak.json` is the way back.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
