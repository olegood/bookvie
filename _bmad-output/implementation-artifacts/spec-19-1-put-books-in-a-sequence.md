---
title: 'Story 19.1: Put Books in a sequence'
type: 'feature'
created: '2026-12-18'
status: 'done'
baseline_revision: '59c31f68dc5c851a23cfee3c4771054388d22019'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-19-1-put-books-in-a-sequence.md'
  - '{project-root}/AGENTS.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-7), reconciled before the next epic: the router-state hand-off of the Sequences pages isn't described.
    evidence: |-
      AD-7 lists the finish, last-page-start and carried-search hand-offs; `sequenceCreated` and `sequenceRemoved` are new, cleared from the history entry once used. The code is right.
    location: >-
      frontend/src/lib/sequenceHandOff.ts
    severity: low
  - summary: >-
      Spine drift (AD-6), reconciled before the next epic: the typeset cover is no longer in Tiles only, and the Stats finished list no longer has its own.
    evidence: |-
      The open sequence's rows show it too, as DESIGN.md → Sequence list asks; Stats and the rows share `CoverThumb`, and Tiles shares `typesetCover.module.css`. The code is right.
    location: >-
      frontend/src/components/CoverThumb.tsx, frontend/src/components/typesetCover.module.css
    severity: low
  - summary: >-
      Spine drift (AD-23), reconciled before the next epic: Counting names `views/shelf` `_finished`, which Story 19.1 removed.
    evidence: |-
      `shelf.py` and the `sequences` view call `domain/sequences.is_finished` directly, so the rule is still in one place. The code is right.
    location: >-
      backend/bookvie/domain/sequences.py, backend/bookvie/views/shelf.py
    severity: low
  - summary: >-
      Spine drift (Structural Seed, citing AD-6 and AD-7), reconciled before the next epic: the `lib/` and `components/` lines lack Story 19.1's files.
    evidence: |-
      Missing: `sequences`, `useSequenceSaves` (AD-7's one save at a time), `sequenceHandOff`, `useSequenceForm`, `useRemoveSequence`, `useStartFromList`; `SequenceList` (the one drag file), `SequenceCard`, `SequenceNameDialog`, `AddToSequenceDialog`, `CouldntLoad`, `CoverThumb`.
    location: >-
      frontend/src/lib, frontend/src/components
    severity: low
  - summary: >-
      README.md still says the app has five pages and lists the nav without Sequences.
    evidence: |-
      Stories don't edit README.md, so it needs its own docs change once the epic's pages are settled.
    location: >-
      README.md:51
    severity: low
  - summary: >-
      `delete-book.spec.ts` holds its own copy of the observer that `recordNotFound` in `e2e/library.ts` now shares.
    evidence: |-
      Story 19.1 may change only the existing tests the Epic 19 gate names, and this spec isn't one. Replace the inline observer with the helper.
    location: >-
      frontend/e2e/delete-book.spec.ts:180-196
    severity: low
---

<intent-contract>

## Intent

**Problem:** Oleg can't line up Books to read one after another, or see how far through such a line they are; the list has to be kept in their head.

**Approach:** Store named, ordered sequences in `library.json` (version 5), changed only by six intents and `delete-book`, and counted only on the server in one `sequences` view. Add the Sequences page, the open sequence page (move, drag, remove, add) and adding from Book detail, with progress in numbers, and name lost sequences wherever a restore is described.

## Boundaries & Constraints

**Always:**
- The source of every string, number, name and look is Story 19.1 in `epics.md`, its AR86 to AR94, AR99, AR100 and UX-DR122 to UX-DR138, UX-DR146 to UX-DR149, then EXPERIENCE.md and DESIGN.md → Sequences. Where the plan or the mock differs from the spine (AD-23), the spine wins.
- A sequence only groups Books: no intent here changes a Book, a Reading, a Card note, the Main book, Up next or a Side read, and none passes `commit` a touch.
- Counting lives in `domain/sequences` only. The client never adds up pages, counts finished Books or picks the next Book.
- Nothing is optimistic. On the open sequence one save runs at a time: from a press until its answer is in and the refetch has settled, moves, drops, **Remove**, **Add** and **Move here** do nothing; if the refetch failed they stay off until a later fetch succeeds (AR92).
- "Moved from *X*." is worded from the answer's `movedFrom` only.
- The open sequence shows the not-found page only when a `sequences` fetch that succeeded after the page mounted lacks its id, and never while its own `remove-sequence` is out. Its dialogs are hosted outside the content that page replaces.
- The Add to sequence dialog waits for a `sequences` view fetched after it mounted.
- Existing tests change only as the Epic 19 gate names for Story 19.1 (epics.md, "Gate").
- Un-skip each red leaf only after seeing it fail at its first assertion. If a leaf's selector is wrong, fix the selector, keep what it asserts, and report it.
- Git: never run `git stash` in any form, `git checkout`, `git switch`, `git restore` (except `--staged`), `git reset` or `git clean`; don't commit. Undo a probe by reverting the same edit.
- Before adding a test helper, follow `_bmad/custom/bmad-testarch-atdd.toml`'s "Reuse an e2e helper before writing a new one". One Playwright run at a time, finished before you return.
- Use the pinned formatters as AGENTS.md says.

**Never:** the sequence bar, the numbers under it, the pace calculator, Home's Sequence pane or `currentSequenceId` (19.2); the Up next fill, `upNextChosenByHand`, `upNextAfterFinish` (19.3); agent sequence tools (19.4); a drag library, or drag code outside the one file; a new color, token, typography or radius primitive; a localStorage key; edits to `tokens.css`, `schema.d.ts` by hand, ARCHITECTURE-SPINE.md, EXPERIENCE.md, DESIGN.md, epics.md or README.md; workarounds for Safari or Firefox.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Migrate | version 4 file or backup | version 5 with `sequences: []`, nothing else changed | — |
| Broken rule | repeated id, blank/untrimmed/equal name, missing or repeated Book | — | refused at startup and on restore, library unchanged |
| Create / add with Books from another sequence | `bookIds`, `bookId` | one commit; `movedFrom` in the order sent, absent when none moved | 503 leaves every Book where it was |
| Gone target | unknown sequence, then unknown Book | — | 409 `sequence_not_found`, then 409 `book_not_found` |
| Bad name | empty; another sequence's under `casefold()` | — | 422 on `name` (with `bookIds` if repeated); 409 `sequence_name_taken`, `fields` on `name` |
| Stale order | `bookIds` not exactly the Books now | — | 409 `sequence_changed`, order stays |
| No-ops | already in, not in, same order, same name, sequence already gone | 200 `{ok: true}`, no write | — |
| Delete a Book | Book in a sequence | leaves it in the same commit; an empty sequence stays | — |
| Count | finished and re-read; last page unfinished; in progress; never started | all pages; all pages; current page; 0; only the first is finished | — |
| Empty / all finished | no Books / every Book finished | zeros, `percent` and `nextBookId` null / 100, `nextBookId` null | — |
| Restore preview | library has sequences the backup lacks, by id | `sequencesAddedSince` names them in stored order | renamed ones aren't named |

</intent-contract>

## Code Map

Backend paths are under `backend/bookvie/`, client paths under `frontend/src/`. "E" is EXPERIENCE.md, "D" is DESIGN.md, both in `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/`.

**What to read:** `epics.md` (in `_bmad-output/planning-artifacts/`) :4439-4457 (gate), :4463-4627 (the story), :267-281 (AR86 to AR99), :455-482 (UX-DR122 to UX-DR149); ARCHITECTURE-SPINE.md AD-23 (:481-501), :151-153, :168, :184-198; E :285-300, :475-594, :616-625, :669-671, :687-742, :1060-1072, :1098-1125; D :578-640, :844, :893-894, :975-976, :1086-1087, :1132-1156.

**Domain and store**
- `domain/model.py:19` `SCHEMA_VERSION`, `:110` `Library`, `:118` `empty()` -- add `Sequence` and `sequences`, placed after `side_read_book_ids` and before `books` (spine :306; field order is the file's key order). Re-export in `domain/__init__.py`.
- `domain/invariants.py:32` `check_invariants`, `:23` `_first_repeat`, `:50` the Book ids, `:173` the casefold pattern.
- `domain/progress.py:13` `percent` divides by pages: guard the empty sequence. `:26` `pages_left` counts a re-read, so it is the wrong rule for a sequence.
- `store/migrations/__init__.py:11` `CURRENT_VERSION`, `:42` `_add_favourite` (model to copy; insert the key in model order), `:60` `STEPS`.

**Intents and contract**
- `intents/side_reads.py`, `set_favourite.py`, `add_card_note.py:65` (minted id, own labels) -- templates. `intents/commit.py:39`: pass `touch=None, clock=None`, as `delete_book.py:50`; return `UNCHANGED` for a no-op.
- `intents/contract.py:38` `ErrorCode` (append `sequence_not_found`, `sequence_name_taken`, `sequence_changed`), `:102` `OkResponse` (+ optional `moved_from`), `:143` `invalid_fields`, `:162` `pages_refusal` (409 with fields), `:217` `card_note_not_found` (409 without).
- `intents/delete_book.py:38` `change`; `intents/__init__.py` exports; `http/api.py:698-712` (an intent route to copy), `:357` `catalog_view`.

**Views**
- `views/models.py:26` `ShelfBook`, `:285` `BookDetailView`; `views/shelf.py:45` `_finished` (calls the domain's rule now), `:53` `_shelf_book`, `:100-106` measured pace, `:362` `book_detail`, `:423` `role_of`; `views/card_notes.py` shows a module importing from `.shelf`. New `views/sequences.py`.
- Layers (`backend/tests/test_layers.py:34-46`): views may import only `intents.contract`; http never imports domain or store.

**Restore and descriptions**
- `intents/restore_file.py:60` `RestorePreview`, `:143` `_preview`; `agent/restore_gate.py:139` `_titles`, `:145` `confirmation_text` (its four branches become "the kinds lost, in order, `added since` after the first").
- `agent/read_tools.py` `GET_BOOK` (about :104), `agent/backup_tools.py` `PREVIEW_RESTORE` (about :108): texts from `epics.md:4615-4616`.
- `.claude/skills/bookvie-restore/SKILL.md:103`, `:105-111`, `:119`, `:120` (keep "is 0, the" on exactly one line: `test_restore_skill.py:421` finds it so); `docs/dropbox-backup.md:147`, `:177`, `:190`, `:192`; `pages/BackupPage.tsx:34` `CONFIRM_LINES`.

**Client data**
- `api/views.ts:9-36` types and `Views`, `:78` `useView`, `:145-149` `fetchFailed`, `:94`, `:226`, `:242` the fetched-after-mount hooks (need `isFetchedAfterMount` and status success: a failed fetch sets the former too). After a failed refetch old data still reads `ready`.
- `api/intents.ts:40` `sendIntent` resolves after the active views refetched, never saying a refetch failed. `api/books.ts:135-153` the form / send / hook trio. `api/envelope.ts:18`, `:63` `toIntentResult` drops unknown keys: parse `movedFrom`, and leave the key out when absent (existing tests deep-equal the result).

**Client pieces to reuse**
- `main.tsx:28-47` routes; `components/AppShell.tsx:67-93` nav; `components/PageHeading.tsx:9`; `lib/page.ts:54` `usePageTitle` (call it in the child that renders, not the route parent). A param route isn't remounted when its id changes: key the content by id.
- `lib/useAlertDialog.ts:61` (`role: 'dialog'`; `initialFocus` is read at mount only; its Tab cycle skips unchecked radios, `:38-40`, so an all-unchecked group needs handling); `components/ConfirmDialog.tsx:32`; `components/TextField.tsx:16`; `components/Button.tsx:27` (`disabledReason`); field errors as `StartDialog.tsx:93-97`; failure line above the buttons as `StartDialog.module.css:59-72`.
- `components/MoreActionsMenu.tsx:18`, `:38`: its name is a constant; add an optional name. `.wrap` needs a flex row with its own height.
- Start dialog from a list: `pages/HomePage.tsx:168-177`, `:301-322` with `WaitingPane`; labels in `lib/startReading.ts`.
- `lib/announce.ts:118` (empties both regions; last call wins), `lib/useSearchCount.ts`, `lib/useIntentRequest.ts:28`, `:61` `useAlertSlot` (one slot at a time), refetch-then-render patterns in `lib/useDetailSetUpNext.ts` and `lib/useCardNoteFlow.tsx`.
- Hand-off after a navigation, consumed once: `lib/bookDetail.ts:184-223`. Delete flow whose view goes missing before the answer: `pages/BookDetailPage.tsx:444`, `:478-488`, `:531`. Next-else-previous focus: `lib/cardNotes.ts:57`.
- `pages/BookDetailPage.tsx:194-252` action stack (new button between the Side read slot, :244, and Add card note, :245), `:269-285` metadata and tags, `:445-458`, `:526-548` page-hosted dialog.
- Covers: `components/Cover.tsx` `thumb` (44×64); the typeset cover is private in `components/StatsFinishedList.tsx:125`, and the unread variant only in `pages/CatalogTiles.tsx:66` / `.typesetUnread`. Share, don't copy.
- `lib/catalog.ts:46` `sortBooks`, `:53` `matchesTitle` (blank matches all), `:115` `authorPart`, `:211` `matchCountCopy`, `:216` `noMatchCopy`; `lib/stats.ts:73` `formatCount`; `lib/gauge.ts:10` `gaugePageLine`; `pages/SearchTitles.tsx:18` (label beside a 280px input: the pane needs it above and fluid).
- `WaitingPane.module.css` section pane; `CardNotesPile.tsx:153-165` end buttons; title spans as `StartDialog.module.css:30`.

**Guards:** `frontend/scripts/copy.test.mjs:113-115` (no global key listener, so Esc in a drag can't use one; the drag rule scans every src file, so a prop named `onDrop` in a parent trips it), `:86-97` `FAVOURITE_GOLD` (shape of the one-file exception), `:78` (a `!` inside a template literal), `:105` (each `:hover` needs a `:focus` twin). `boundaries.test.mjs`: no `fetch` outside `src/api/`, no test ids.

**Tests the gate lets change** (current lines): `backend/tests/` `helpers.py:419` `EMPTY_LIBRARY`; `builder.py:241-245` (drop the `_with_sequences` condition); `test_model.py:12,52`; `test_store.py:64,193,339,364,385`; `test_store_commits.py:200`; `test_migrations.py:262,287,368,386,405`; `test_favourite.py:99-131`; `test_cli.py:711-742`; `test_contract.py:289,335`; `test_intent_routes.py:41` with its `_ready` seed (:134), which the six routes need to answer 200; `test_views.py:69-153`; `test_book_view.py:46`; `test_catalog_publisher.py:154-155`; `test_agent_restore.py:741`; `test_agent_restore_follow_ups.py:263`; `test_restore_skill.py:223,243,422,423`; `agent_client.py:154` `_parse_descriptions` (overlay `story_descriptions("19.1")`; don't read 19.3's or 19.4's lines). `frontend/` `src/api/views.test.ts:125`; `e2e/` nav lists in `app-shell.spec.ts:72`, `backup.spec.ts:74`, `card-notes.spec.ts:112`, `home.spec.ts:54`, `stats.spec.ts:54`, `update-notice-automate.spec.ts:214`; stacks in `book-states.spec.ts:52-163`, `side-reads.spec.ts:88`; `restore.spec.ts:38`; `scripts/copy.test.mjs:115`.

**Deferred-work intake:** none name story 19.1 or Epic 19 without a `resolved:` line.

## Tasks & Acceptance

**Execution:**
- `backend/bookvie/domain/{model,invariants,sequences,__init__}.py`, `store/migrations/__init__.py` -- the stored model, its rules, counting, version 5 -- AC-1, AC-2, AC-8, AC-9
- `backend/bookvie/intents/{sequences,contract,delete_book,__init__}.py`, `http/api.py` -- six intents and routes, three codes, `movedFrom`, a deleted Book leaves its sequence -- AC-3 to AC-7
- `backend/bookvie/views/{models,shelf,sequences,__init__}.py`, then `npm --prefix frontend run api:gen` -- the view, and `sequence` on the other views -- AC-8 to AC-10
- `intents/restore_file.py`, `agent/{restore_gate,read_tools,backup_tools}.py`, the restore skill, `docs/dropbox-backup.md`, `pages/BackupPage.tsx` -- lost sequences and both descriptions -- AC-28, AC-29
- `frontend/src/api/{views,envelope,index}.ts`, new `api/sequences.ts` -- the view hooks, `movedFrom`, six senders
- `frontend/src/lib/sequences.ts` with `sequences.test.ts` -- the numbers line, card line, status words, search results and announcements as pure functions, every wording variant unit-tested
- `main.tsx`, `AppShell.tsx`, new `pages/SequencesPage.tsx` and `pages/SequencePage.tsx`, new components for the card, the list (the one drag file), Add a Book, the name dialog and the Add to sequence dialog, with their CSS modules -- AC-11 to AC-22, AC-25 to AC-27, AC-30
- `pages/BookDetailPage.tsx` and its CSS -- the place line, the button, the page-hosted dialog -- AC-23, AC-24
- `frontend/scripts/copy.test.mjs` -- the one-file drag exception, with a check that another file is still refused -- AC-20
- The gate's tests above -- change only what the gate says -- AC-10
- `backend/tests/test_sequences.py`, `frontend/e2e/{sequences,open-sequence,add-to-sequence}.spec.ts` -- un-skip all 31 leaves -- AC-1 to AC-31

**Acceptance Criteria:** Story 19.1's AC-1 to AC-31, numbered in the ATDD checklist, each pinned by its leaf. In addition:
- Given the Add to sequence dialog with nothing chosen, when Tab or Shift+Tab cycles through it, then the radio group is reached in both directions and focus never leaves the dialog.
- Given a drag in progress, when a refetch takes the dragged Book out of the list, then the line and the faded row are gone, a drop sends nothing, and the next drag works.
- Given a save whose refetch failed, when Oleg presses another move, then nothing is sent until a later fetch succeeds.
- Given `npm run check`, when it runs, then it passes and no test outside the gate's list has changed.

### Review Findings

Code review, 2026-12-18 (bmad-code-review, new session; layers: Blind Hunter, Edge Case Hunter, Verification Gap, Acceptance Auditor, Spine Check; the diff left out `schema.d.ts` and `_bmad-output`). 44 findings: 0 decision-needed, 15 patch (19 findings), 5 defer (9 findings), 16 rejected (B = Blind, E = Edge, V = Verification Gap, A = Acceptance, S = Spine). No AC needs a manual run by Oleg.

- [x] [Review][Patch] "This sequence isn't there anymore." is never said when the catalog view has failed (B1+V8+A3, medium; the build's follow-up risk) [frontend/src/components/CouldntLoad.tsx:15] — on unmount React runs the parent's cleanup first, so `useSequenceSaves` announces and then `CouldntLoad`'s `clearAnnouncements` cancels it. Probed in this session: lost in 16 of 24 runs (catalog answering first or together with `sequences`; move and **Remove**). Fix: `CouldntLoad` clears only its own message; add a leaf.
- [x] [Review][Patch] "Created *X*." is announced from a view still fetching (S1+A1, low) [frontend/src/pages/SequencePage.tsx:66] — breaks AD-7 ("One-shot reads on arrival read a settled view"); "Removed *X*." waits. Fix: focus at once, announce once the view is settled; add a leaf.
- [x] [Review][Patch] The Add to sequence dialog swaps its form while a name is typed (B4, low) [frontend/src/components/AddToSequenceDialog.tsx:42] — opened with no sequence to choose, a refetch that brings one in removes the Name field and leaves nothing chosen. Fix: start on New sequence when there is nothing to choose; add a leaf.
- [x] [Review][Patch] A removal can announce another name than the one confirmed (B6, low) [frontend/src/lib/useRemoveSequence.tsx:58] — the heading follows the live view, `onRemoved` gets the copy from when the dialog opened. Fix: hand over the sequence as shown.
- [x] [Review][Patch] A negative announcement check can pass too early (B9, low) [frontend/e2e/sequences-follow-ups.spec.ts:281] — it doesn't wait out the 100 ms announce delay. Fix: `letAnnouncementsPass` first.
- [x] [Review][Patch] Taking a deleted Book out of a sequence is untested, server and page (V1, medium) [backend/tests/test_sequences.py:395] — a `REFUSALS` row and an e2e leaf for the line above the list and the focus.
- [x] [Review][Patch] The Add to sequence dialog outliving its Book's deletion is untested (V2, medium) [frontend/src/pages/BookDetailPage.tsx:603] — a leaf modelled on `finish-reading.spec.ts`'s.
- [x] [Review][Patch] No test presses Esc, Cancel or Enter while a sequence dialog's save is out (V3, medium) [frontend/src/lib/useSequenceForm.ts:28, frontend/src/lib/useRemoveSequence.tsx:43] — a leaf with the intent held.
- [x] [Review][Patch] The Add to sequence dialog holding still during its own refetch is untested (V4, low) [frontend/src/components/AddToSequenceDialog.tsx:46] — a leaf with the `book` view held.
- [x] [Review][Patch] No test shows that a press on **Add** silences the waiting search count (V5, low) [frontend/src/pages/SequencePage.tsx:61] — AC-22 only checks that the place line was said; add a leaf that waits past the pause.
- [x] [Review][Patch] Focus on the `h1` when a dialog's opener has gone is untested for the Start dialog and the Sequences page (V6, low) [frontend/src/lib/useStartFromList.tsx:22, frontend/src/pages/SequencesPage.tsx:79] — a leaf for each.
- [x] [Review][Patch] The intents' name check is tested with ASCII case only (V7, low) [backend/bookvie/intents/sequences.py:147] — `lower()` would pass; add "STRASSE" beside "Straße" for create and rename.
- [x] [Review][Patch] AC-30's forced colors are checked on the open sequence only (A6, low) [frontend/e2e/sequences.spec.ts:381] — add axe under forced colors for the Sequences page and the dialogs, and the handle in `CanvasText`.
- [x] [Review][Patch] A comment promises more than the code does (B7+E6, low) [frontend/src/pages/SequencesPage.tsx:107] — "never over a stale copy": after a failed refetch the kept copy counts as settled (AD-7), and the sentence is still true. Fix the comment.
- [x] [Review][Patch] The spec's screenshot comparison was done for 6 of 21 shots, before the build's review patches (A7, low) — compare both pages and the two form dialogs, light and dark, at 1440px and 1024px, on the final code. Done: 16 shots compared with the mock; the one difference, an unread Book's cover, follows DESIGN.md → Typeset cover, unread, which overrides the mock.
- [x] [Review][Defer] Four spine drift items: AD-7's hand-offs, AD-6's typeset cover, AD-23's `_finished`, the Structural Seed (S2, S3, S4, S5) — deferred: the code is right; already in `deferred-work.md` from the build's review.
- [x] [Review][Defer] Spine drift (Structural Seed and Capability Map): more files than the build's entry names (S6) — deferred: the code is right, reconciled before the next epic.
- [x] [Review][Defer] Spine drift (AD-6): `useSearchCount`'s `null` line and Add a Book's **Added** state (S7+S8) — deferred: the code follows EXPERIENCE.md, reconciled before the next epic.
- [x] [Review][Defer] Six pages keep their own Couldn't load block beside the new `CouldntLoad` (B10, low) [frontend/src/components/CouldntLoad.tsx] — deferred: the copies are pre-existing.
- [x] [Review][Defer] A name with a line break reaches the restore question as sent (B11, low) [backend/bookvie/intents/sequences.py:167] — deferred: AR86's rules are met and no field in the app can send one; decide it with Story 19.4, whose agents can name sequences.

Follow-up risk: the order of live-region messages when the open sequence goes away while the catalog view has failed; covered by `frontend/e2e/sequences-follow-ups.spec.ts:323` (both orders); added, failed with `CouldntLoad` clearing every message on unmount again.

The added tests were checked by removing each guard in turn: 13 of 15 removals made one fail. The other two change nothing a person can see: `ConfirmDialog`'s `busy` also stops Esc during a removal, and forced colors make the drag handle `CanvasText` without its own rule.

Full check after the patches, 2026-12-18: `npm run check` exit 0 — pytest 2828 passed, unit 532 passed, e2e 1112 passed, smoke ok.

Rejected:
- B2 `false` the pane's `CouldntLoad` overrides save messages — probed with a move saved and refused, the catalog answering first, together and last: the save's own line was the last one in all 18 runs.
- B3 `low` **Try again** in Add a Book moves focus to `main` — only with the catalog view failed while the rest of the page loaded; the fix adds a focus parameter.
- B5 `low` an old message stays in the Add to sequence dialog after another choice — every form in the app keeps its message until the next submit.
- B8 `low` **Add to sequence** does nothing when its fetch fails — the Start dialog's behaviour, kept on purpose; focus returns to the button and the next press tries again.
- B12 `low` the delete confirm doesn't mention the sequence — its words are EXPERIENCE.md's; a UX change, not this story's.
- B13 `low` `sequence_books` maps the whole library once per sequence — negligible for a home library; passing the map adds a parameter.
- E1 `low` typing on after a failed save replaces its line with the count — any later message replaces the last one, app-wide; keeping it needs a second region.
- E2 `low` a count can speak in a dialog opened within 500 ms of typing — needs a press elsewhere in that half second; the count is a child's, the dialogs the page's.
- E3 `low` no count for text typed before the catalog loads — needs typing to pause before a local view answers; the results still show.
- E4 `low` nothing is said when another tab takes the Book away between a save and its refetch — a window of milliseconds.
- E5+A4 `low` a result still offers **Add** when only the catalog refetch failed — the two views answer from one local server, and a second press is a no-op.
- E7 `low` Back while `create-sequence` is out pulls the person into the new sequence — a local save takes milliseconds, behind a modal; the fix adds mounted guards.
- E8 `low` Back while `remove-sequence` is out replaces another history entry — as E7.
- A2 `low` a save whose answer was lost and whose refetch failed leaves moves on — AR92 and AD-7 turn them off only for a save that succeeded; the rest of the fix is in this spec's wording.
- A5 `low` renamed and removed are said over stale content when the refetch failed — the save succeeded, so the sentences are true; only a Book's place needs the new view.

## Spec Change Log

## Review Triage Log

### 2026-12-18 — Review pass
- verdicts: 44 findings — high 0, medium 18, low 21, false 5, maybe-false 0
- findings:
  - `[low]` `[reject]` `list_catalog` and `get_home` answers now carry `sequence` while their descriptions don't mention it (intent 1) — real, but AR99 fixes the list of changed texts and the story names two tools; the field is in each tool's output.
  - `[false]` `[reject]` no new test completes a restore through an agent that loses a sequence (intent 2) — a restore replaces the whole library through the same code AC-1 covers, and `test_agent_restore*.py` accept the question end to end; no bad outcome was shown.
  - `[low]` `[reject]` forced colors and 1024px are tested on the open sequence only, not on the Sequences page or the dialogs (intent 3) — the dialogs use the shared Button, TextField and frame; 1024px was checked by screenshot. More leaves belong to `bmad-testarch-automate`.
  - `[false]` `[reject]` "tiles are as before" is tested on spines only while tile CSS moved (intent 4) — the existing Catalog tile specs ran on the moved CSS and passed unchanged.
  - `[false]` `[reject]` shared surfaces the story doesn't name were changed: Stats list, tiles, `useAlertDialog.ts` (intent 5) — a description, with no bad outcome; their existing specs pass unchanged.
  - `[medium]` `[patch]` "No titles match" shows while the catalog is loading or has failed (intent 6) — `SequencePage` passed an empty list. Now `null` until loaded: no line and no count, and Couldn't load with Try again when it failed; new e2e test.
  - `[false]` `[reject]` the diff can't show that `npm run check` passes (intent 7) — it was run on this tree: see Verification.
  - `[medium]` `[patch]` a failed save whose refetch also failed blocks later saves, wider than AD-7 and AR92 (spine 1) — `awaited` was set without looking at the result. Now only an `ok` save with a failed refetch blocks; new e2e test. The intent contract's shorter wording cites AR92, which rules.
  - `[low]` `[patch]` "Removed *X*." is announced on a cached copy still refetching, against AD-7's settled view (spine 2) — `useSequencesView` reports `fetching` and the arrival effect waits for it; tested with the fetch held. AD-7 not naming the new hand-off is deferred as drift.
  - `[low]` `[defer]` AD-6 says the typeset cover is in Tiles only and Stats has its own (spine 3) — the code follows DESIGN.md; spine drift.
  - `[low]` `[defer]` AD-23 names `views/shelf` `_finished`, which is gone (spine 4) — the rule is in `domain/sequences.is_finished`, one place; spine drift.
  - `[low]` `[defer]` the Structural Seed's `lib/` and `components/` lines lack the new files (spine 5) — spine drift.
  - `[medium]` `[patch]` after an earlier failed refetch the first press of Add to sequence does nothing (blind 1) — TanStack keeps `status: 'error'` with data while refetching, so `unavailable` was true on the first render. `fetchFailed` now needs a settled fetch; new e2e test, seen failing first.
  - `[low]` `[patch]` the open sequence shows Couldn't load from a stale error (blind 2) — same cause and fix as blind 1.
  - `[low]` `[patch]` a second failed Try again there is silent (blind 3) — same fix: the failure unmounts while the retry is out, so it is said again; tested.
  - `[medium]` `[patch]` Add a Book says something false when the catalog isn't available (blind 4) — as intent 6.
  - `[medium]` `[patch]` "This sequence isn't there anymore." can be lost on the open sequence (blind 5) — `run` can resolve before React unmounts the page, leaving the answer parked. An unmount cleanup now says a waiting failure; AC-26 failed 4 of 8 repeats on the old code and passed 16 of 16 after (reported by the implementation agent).
  - `[medium]` `[patch]` AC-26 doesn't catch that lost alert (blind 6) — it now asserts the alert line.
  - `[low]` `[reject]` a dialog save that answers after Back still navigates or speaks (blind 7) — needs Back within the few ms a local save takes, with a modal open; `StartDialog` has the same shape, and the fix adds mounted guards.
  - `[false]` `[reject]` the Add to sequence dialog can reopen by itself on Book A after Book B (blind 8) — no link in the app goes from one Book's page to another, so the route always unmounts in between and the state goes with it.
  - `[low]` `[reject]` after a save whose refetch failed the page ignores presses without saying so (blind 9) — specified by AR92, and EXPERIENCE.md keeps a failed background refetch silent.
  - `[low]` `[reject]` rename and removal are announced over stale content when the refetch fails (blind 10) — the sentence is true: the save succeeded. Only a Book's place needs the refetched view.
  - `[low]` `[reject]` a failure line disappears once a search count is announced (blind 11) — it goes 500 ms after the person types on, as any later message replaces the last one app-wide; keeping it needs a second region.
  - `[low]` `[reject]` names that differ only in Unicode normalization can both exist (blind 12) — AR86 and the contract say `casefold()`; a Mac keyboard types one form.
  - `[low]` `[reject]` the announced name uses JavaScript `trim()`, not the stored name (blind 13) — differs from Python's `strip()` only for characters such as U+FEFF and U+0085.
  - `[medium]` `[patch]` the hand-off and freshness helpers have no tests (blind 14) — covered by the e2e tests added for gaps 2, 4 and 6.
  - `[low]` `[defer]` README still says five pages and doesn't mention sequences (blind 15) — stories don't edit README.md.
  - `[medium]` `[patch]` the failure line's visible place isn't checked once its Book has left the list or results (gap 1) — AC-25 and AC-26 assert it visible in the list's side and in the pane, and focus on Search titles.
  - `[medium]` `[patch]` Couldn't load on both pages and the cached copy without the sequence are never exercised (gap 2) — two new e2e tests.
  - `[medium]` `[patch]` nothing catches "Page not found" during the page's own removal, or a missing arrival line (gap 3) — new e2e test asserts both.
  - `[medium]` `[patch]` the one-time hand-offs aren't tested on reload, Back or Forward (gap 4) — new e2e tests for created and removed.
  - `[medium]` `[patch]` no test sees a row with a real cover, or the read and unread typeset covers (gap 5) — AC-8 seeds a `cover_file`; new e2e test with `thumbnailLook`.
  - `[medium]` `[patch]` the dialog's wait for a fresh view and its cancel on a failed fetch are untested (gap 6) — new e2e test.
  - `[low]` `[patch]` **Added** going when the text changes isn't asserted (gap 7) — added to AC-22.
  - `[medium]` `[patch]` a successful rename from the open sequence is never exercised (gap 8) — new e2e test.
  - `[medium]` `[patch]` "No titles match" when the catalog isn't ready (gap, other finding) — as intent 6.
  - `[medium]` `[patch]` a cached view still in error when the dialog mounts closes it silently (edge 1) — as blind 1.
  - `[low]` `[patch]` Couldn't load before the new fetch answers (edge 2) — as blind 2.
  - `[low]` `[patch]` a repeated failed retry is silent (edge 3) — as blind 3.
  - `[medium]` `[patch]` retries after a failed save and failed refetch are dropped (edge 4) — as spine 1.
  - `[medium]` `[patch]` "0 books match." for Books that exist (edge 5) — as intent 6.
  - `[low]` `[reject]` Back while create-sequence is out pulls the person into the new sequence (edge 6) — as blind 7.
  - `[low]` `[reject]` Back while remove-sequence is out replaces another history entry (edge 7) — as blind 7.
  - `[low]` `[reject]` a system clock set back keeps `fresh` false (edge 8) — needs the clock to go back during a visit; the next fetch past the old time recovers.

## Design Notes

- **Messages the sources leave open.** `sequence_changed`'s message is UX-DR137's alert text word for word, since the client shows a refusal's `message`. `sequence_name_taken` has the field message on `name` and a top message in `pages_refusal`'s pattern. A repeated id in `bookIds` gets a plain field message.
- **Drag** uses the browser's native drag and drop: Esc cancels with no key listener, the page scrolls near its edges, and it is what the guard's exception covers. Hide the drag image ("no lift"). Chrome fires no `dragend` when the dragged element has been removed, so the drag state must also clear when its Book leaves the list.
- **Announcements with a place** ("Book 6 of 6") read the refetched view, not a guess from before the save.
- **The place line** goes after the tags (D :1087 places it exactly; E says only "under its metadata").
- **The e2e leaves have never run past their first assertion** (checklist, "Can they go green?"), so a wrong selector is possible. A leaf's expectation isn't changed to fit the code.

## Verification

**Commands:**
- `cd backend && uv run pytest tests/test_sequences.py` -- expected: 34 passed, none skipped
- `cd frontend && npx playwright test e2e/sequences.spec.ts e2e/open-sequence.spec.ts e2e/add-to-sequence.spec.ts` -- expected: 19 passed, none skipped
- `npm run check` (repo root, no other Playwright run) -- expected: exit 0

**Manual checks:**
- Screenshots of both pages and the two form dialogs, light and dark, at 1440px and 1024px, compared with `mockups/epic19-sequences.html` (less the bar and the calculator) and D → Sequences.

## Auto Run Result

Status: in-review

**Summary.** Books can be lined up in named, ordered sequences, stored in `library.json` version 5 and counted only on the server. The app has a Sequences page, an open sequence page (move, drag, remove, start, add a Book, rename, remove the sequence) and Add to sequence / Move to another sequence on a Book's page. A restore names the sequences it would lose. The bar, pace calculator, Home pane, Up next fill and agent sequence tools are left to Stories 19.2 to 19.4.

**Files changed**
- `backend/bookvie/domain/`: `sequences.py` (new, counting and places), `model.py` and `invariants.py` (the stored sequence and its rules), `__init__.py`.
- `backend/bookvie/store/migrations/__init__.py`: version 4 to 5.
- `backend/bookvie/intents/`: `sequences.py` (new, the six intents), `contract.py` (three codes, `movedFrom`), `delete_book.py` (a deleted Book leaves its sequence), `restore_file.py` (`sequencesAddedSince`), `__init__.py`; `http/api.py`: the routes and the view.
- `backend/bookvie/views/`: `sequences.py` (new, the one view), `models.py`, `shelf.py` (`sequence` on a Book), `__init__.py`.
- `backend/bookvie/agent/`: `restore_gate.py` (the question names sequences), `backup_tools.py`, `read_tools.py` (descriptions); `.claude/skills/bookvie-restore/SKILL.md` and `docs/dropbox-backup.md`: the same wording.
- `frontend/src/api/`: `sequences.ts` (new, senders), `views.ts` (the view hooks), `envelope.ts` (`movedFrom`), `index.ts`, regenerated `schema.d.ts`.
- `frontend/src/lib/`: `sequences.ts` (words and orders), `useSequenceSaves.ts` (one save at a time), `useSequenceForm.ts`, `useRemoveSequence.tsx`, `useStartFromList.tsx`, `sequenceHandOff.ts` (all new); `useAlertDialog.ts` (an all-unchecked radio group is one Tab stop); `useSearchCount.ts` (a line may be `null`).
- `frontend/src/components/`: `SequenceCard`, `SequenceList` (the one drag file), `SequenceNameDialog`, `AddToSequenceDialog`, `CouldntLoad`, `CoverThumb` and `typesetCover.module.css` (new; the last two shared with Stats and Catalog tiles); `AppShell` (nav), `MoreActionsMenu` (optional name), `StatsFinishedList`.
- `frontend/src/pages/`: `SequencesPage`, `SequencePage`, `AddBookPane` (new); `BookDetailPage` (place line, button, dialog), `BackupPage` (dialog line), `CatalogTiles`, `SearchTitles` (stacked); `main.tsx`: the routes.
- Tests: the 31 red leaves un-skipped, `e2e/sequences-follow-ups.spec.ts` (new, 18 tests), two new unit test files, and the existing tests the Epic 19 gate names for Story 19.1. `test_intent_routes.py`'s seed helper changed with its table, because the six routes need a sequence to answer 200. `frontend/scripts/copy.test.mjs`: the one-file drag exception.
- `epic-19-context.md` (new), `deferred-work.md`, `sprint-status.yaml`.

**Test helpers added, and why**
- `recordNotFound` in `e2e/library.ts`: the same observer existed only inline in `delete-book.spec.ts`, which the gate doesn't let this story change.
- Local to the follow-ups spec: `failView` (`routeCouldntSave` answers only with an intent's 503), `openFromCatalog` and `catalogAsList` (no shared helper reaches a Book client-side with the views' cache kept), `letAnnouncementsPass` (that wait exists only inline), `refocusWindow`.

**Review.** 44 findings from five layers: 18 medium, 21 low, 5 false.
- Patched: 24 findings in 13 entries, 11 medium and 2 low.
- Deferred: 6 items, all low. Four are spine drift (AD-6, AD-7, AD-23, Structural Seed), one is README.md's page list, and one is the duplicate observer left in `delete-book.spec.ts`.
- Rejected: 16 findings, 11 low and 5 false, each with its reason in the Review Triage Log.

**Follow-up review: recommended.** Eleven medium entries were patched. The specific unverified risk is the order of live-region messages when a page goes away: if the catalog view has failed and the open sequence is removed elsewhere at the same moment, `CouldntLoad` clears the regions as it unmounts and could still drop "This sequence isn't there anymore." No test covers that.

**Verification**
- `npm run check` before the review patches: exit 0 (2826 backend, 531 client unit, 1090 e2e, smoke).
- `npm run check` on the final code: exit 0 (2826 backend, 531 client unit, 1100 e2e, smoke). The three story specs passed 19 of 19, none skipped.
- `uv run pytest tests/test_sequences.py`: 34 passed, none skipped, before the patches; the file ran again inside the final check.
- Matrix test audit: each of the 11 rows is covered by a test in `test_sequences.py` that ran and passed (AC-1, AC-2, AC-4 to AC-9 and AC-28).
- Screenshots: six of the 21 were compared with the mock (open sequence at 1440px light and 1024px dark, Sequences at 1024px light and 1440px dark, Add to sequence at 1440px light, New sequence at 1024px dark) and match it, less the bar and the calculator. They were taken before the review patches, which change no styles.

**Residual risks**
- The live-region case above.
- Forced colors are tested on the open sequence only, not on the Sequences page or the dialogs.
- AC-20's last announcement check now polls for the same exact text; it read once before.
