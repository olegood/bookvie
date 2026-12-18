---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-18'
storyId: '19.1'
storyKey: '19-1-put-books-in-a-sequence'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-191-put-books-in-a-sequence'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-19-1-put-books-in-a-sequence.md'
generatedTestFiles:
  - 'backend/tests/test_sequences.py'
  - 'frontend/e2e/sequences.spec.ts'
  - 'frontend/e2e/open-sequence.spec.ts'
  - 'frontend/e2e/add-to-sequence.spec.ts'
  - 'frontend/e2e/sequences.ts (helpers)'
  - 'frontend/e2e/intents.ts (six paths, sendIntent)'
  - 'backend/tests/builder.py (sequence, sequences in from_partial, as_v4; as_v3 goes through it)'
  - 'backend/tests/helpers.py (six paths; confirmation_text takes sequence names)'
  - 'backend/tests/agent_client.py (story_descriptions)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 19 intro and gate, Story 19.1, Stories 19.2 to 19.4 for the boundary, AR86 to AR100, UX-DR122 to UX-DR149)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md (Sequences, Flow 18) and DESIGN.md (Sequences, components.sequence-*)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/mockups/epic19-sequences.html'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml, deferred-work.md (spine drift)'
  - '_bmad-output/test-artifacts/atdd-checklist-18-2-edits-count-as-use.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie: domain/model.py, invariants.py, store/migrations, intents (contract, commit, delete_book, set_favourite, restore_file), views (models, shelf), agent/restore_gate.py, http/api.py'
  - 'backend/tests and frontend/e2e: the shared helpers and the specs named under Helper probes'
  - 'knowledge (principles, headings and checklists only, not every example): data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, playwright-cli, fixture-architecture, network-first, test-levels-framework, test-priorities-matrix, ci-burn-in'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a version 4 `library.json`, or a backup of one when bookvie starts on it or restores it then it becomes version 5 with `sequences: []` and nothing else changed (AR86, NFR6) and a library with sequences comes back the same from an export and restore, names, order and Books included (FR-22, FR-23).' }
  - { id: AC-2, idSource: generated, text: 'Given a version 5 file with a repeated sequence id, a blank or untrimmed name, two names equal ignoring case, an id of a missing Book, a Book twice in one sequence, or a Book in two sequences when bookvie starts on it, and when it is restored then each is refused both times, and the stored library isn''t changed (AR86).' }
  - { id: AC-3, idSource: generated, text: 'Given a library with a Main book, an Up next Book, a paused Book, a Side read and a finished Book when each of the six intents runs on sequences holding them then every Book, Reading and Card note, the Main book, Up next and the Side reads are the same before and after, only `sequences` changes, and no Book''s last touch changes, so Home''s slice keeps its order (AR87, AR94, FR-24).' }
  - { id: AC-4, idSource: generated, text: 'Given a Book in *Leadership* when `add-to-sequence` puts it in *Learn Rust*, and when `create-sequence` is sent with it in `bookIds` then one commit takes it out of *Leadership* and puts it in the new place, and the answer''s `movedFrom` names *Leadership*; with nothing moved, `movedFrom` is left out; a failed write leaves the Book in *Leadership* (AR88).' }
  - { id: AC-5, idSource: generated, text: 'Given the refusals and no-ops AR88 lists when each is sent then it answers the code, message and `fields` named there, checked in that order, and changes nothing; each no-op answers 200 and commits nothing; changing only the case of a sequence''s own name is saved.' }
  - { id: AC-6, idSource: generated, text: 'Given `reorder-sequence` with a Book missing, added or repeated against the sequence''s Books now when it is sent then it is 409 `sequence_changed` and the stored order stays; the same Books in another order are saved.' }
  - { id: AC-7, idSource: generated, text: 'Given a Book in a sequence when it is deleted from the library then it leaves its sequence in the same commit, the Books after it move up, and a sequence it leaves empty stays (AR87, FR-1).' }
  - { id: AC-8, idSource: generated, text: 'Given a sequence with a finished Book being re-read, a Book on its last page but not finished, a Book in progress, and one never started when `GET /api/views/sequences` is fetched then they count all pages, all pages, the current page and 0; only the first is a finished Book; `percent` is rounded down; and `nextBookId` is the first unfinished Book, even when a later one was read early (AR89, AR90) and starting that re-read changed neither `pagesRead`, `booksFinished` nor `pagesLeft`, and editing a Book''s Pages changes the totals at the next fetch.' }
  - { id: AC-9, idSource: generated, text: 'Given no sequences, an empty sequence, and one whose Books are all finished when the view is fetched then they answer an empty list, zeros with `percent` and `nextBookId` null, and 100 with `nextBookId` null.' }
  - { id: AC-10, idSource: generated, text: 'Given the catalog, home and book views when they are fetched then each Book carries `sequence` with its id, name, place from 1 and Book count, or null (AR90); `api:gen` is run; and the existing tests the Epic 19 gate names for Story 19.1 change as it says, and no others.' }
  - { id: AC-11, idSource: generated, text: 'Given any page when Oleg looks at the nav then Sequences is right after Catalog, and it is the current item on `/sequences` and on an open sequence (UX-DR122).' }
  - { id: AC-12, idSource: generated, text: 'Given no sequences when Oleg opens Sequences then it says "No sequences yet. Line up Books to read one after another." over the only New sequence button (UX-DR136).' }
  - { id: AC-13, idSource: generated, text: 'Given a sequence for each row of UX-DR124''s list: the Main book in it, a paused next Book, a never-started one, all finished (several Books and one), and no Books when the page renders then the cards stand in creation order, each with its name link, "⋯", numbers line ("2 of 5 Books · 840 of 1,900 pages · 44%"; none when empty) and the line and button of the first row that matches and Start reading and Resume open the Start dialog, which works as everywhere, and the title opens Book detail.' }
  - { id: AC-14, idSource: generated, text: 'Given New sequence when Oleg types " Learn Rust " and presses Enter then *Learn Rust* is saved trimmed, its empty page opens with focus in Search titles, and `status` says "Created *Learn Rust*." (UX-DR134) and an empty name says "Name is required.", and *learn rust* when *Learn Rust* exists says "There is already a sequence named *Learn Rust*.", each in `alert` with the text kept and focus on Name.' }
  - { id: AC-15, idSource: generated, text: 'Given Rename on a card''s "⋯" or on the open sequence when Oleg saves a new name, and then saves an unchanged one then the first says "Renamed to *Learn Rust well*." and keeps the sequence''s place, the second closes the dialog and sends nothing, and focus returns to the opener both times.' }
  - { id: AC-16, idSource: generated, text: 'Given Remove sequence on a card''s "⋯", on a finished card and on the open sequence when Oleg opens it and confirms then the dialog has UX-DR135''s words for five Books, one Book and none, with focus on Cancel; the sequence goes, its Books and Readings stay, `status` says "Removed *Learn Rust*.", and focus goes where UX-DR148 says and Cancel or Esc changes nothing, and a failed save shows its line inside the dialog.' }
  - { id: AC-17, idSource: generated, text: 'Given *Learn Rust* with five Books when Oleg opens it then the page has UX-DR126''s order, title and `h1`, with "44%" and "2 of 5 Books finished · 840 of 1,900 pages" in the progress card, and no Back to top; with no Books it says "No Books in this sequence yet. Find one by its title under Add a Book." and has no progress card.' }
  - { id: AC-18, idSource: generated, text: 'Given Books in every state UX-DR127 names when the list renders then each row has its number, cover, title link, "author · N pages" and that status, ", on the side" included, and only the next Book''s row has Start reading or Resume, none when it is the Main book.' }
  - { id: AC-19, idSource: generated, text: 'Given *Ownership by Example* second in the list when Oleg presses its Move up with the keyboard then it is saved, the list shows it first, `status` says "*Ownership by Example* is now Book 1 of 5.", and focus is still on that button, now `aria-disabled` and described "Already first." (UX-DR129) and presses, drops and Remove made before the refetch settles do nothing (AR92).' }
  - { id: AC-20, idSource: generated, text: 'Given the same list when Oleg drags a row by its handle with the mouse then a line shows where it will land, nothing else moves, the drop sends one `reorder-sequence` and is announced as a Move is; a drop in the same place, outside the list, or after Esc sends and announces nothing (UX-DR130) and the handle is no Tab stop, and `copy.test.mjs` allows drag code in that one file and still refuses it in every other.' }
  - { id: AC-21, idSource: generated, text: 'Given a Book in the list when Oleg presses its remove button then it leaves at once with no confirm, `status` says "*Ownership by Example* is out of *Learn Rust*.", and focus goes to the next row''s button, else the previous row''s, else Search titles (UX-DR131).' }
  - { id: AC-22, idSource: generated, text: 'Given Add a Book when Oleg types "rust" then the first 8 matches show in title order with "and 12 more. Type more of the title.", `status` counts them once typing pauses, no match says "No titles match “rust”.", and Esc clears the field (UX-DR132) and Add puts the Book at the end, says "*Systems Programming Basics* is Book 6 of 6 in *Learn Rust*.", keeps the text and leaves focus on the button, now Added; a Book in *Leadership* shows "In *Leadership*" and Move here, and its sentence adds "Moved from *Leadership*."; a Book already here has no button.' }
  - { id: AC-23, idSource: generated, text: 'Given a Book in no sequence and one that is third of five in *Learn Rust* when Oleg opens each then the first has Add to sequence and no place line; the second has the link "Book 3 of 5 in *Learn Rust*" and Move to another sequence; and their spines, tiles and names are as before (UX-DR138).' }
  - { id: AC-24, idSource: generated, text: 'Given the dialog that button opens when Oleg picks a sequence, or New sequence with a name, and confirms then it has UX-DR133''s title, options and sizes, without the Book''s current sequence and with nothing preselected; one save puts the Book at the end, or creates the sequence with it; the place line and button follow, `status` speaks the Add a Book sentences, and focus returns to the button and confirming with nothing chosen says "Choose a sequence.", and with no sequence to choose the dialog opens on Name.' }
  - { id: AC-25, idSource: generated, text: 'Given *Learn Rust* open and a Book added to it in another tab when Oleg moves or drops a Book then nothing is lost: `alert` says "This sequence was changed somewhere else, so the new order wasn''t saved. This is the order now.", the new list shows, and focus follows UX-DR137.' }
  - { id: AC-26, idSource: generated, text: 'Given a sequence or a Book removed in another tab when Oleg adds, moves, renames or removes something that needs it then the messages and outcomes are UX-DR137''s, and the open sequence becomes "Page not found" only when a fetch that succeeded after the page opened lacks it (AR92).' }
  - { id: AC-27, idSource: generated, text: 'Given a save that fails when it was a move, a drop, a removal, an Add or a dialog then the couldn''t-save line shows where UX-DR137 says, the list stays as saved, and typed text is kept.' }
  - { id: AC-28, idSource: generated, text: 'Given a library with *SQL refresher*, created after the backup was made, and *Learn Rust*, in both but renamed since when a restore is previewed and confirmed through an agent then `preview_restore` answers `sequencesAddedSince: ["SQL refresher"]`, and the skill''s preview and bookvie''s question name it in UX-DR146''s words, for every mix of books, card notes and sequences, with more than five names cut to "and N more" (AR91, FR-30) and a backup from before Epic 19 names every sequence, the Backup page''s dialog says "Your current books, readings, card notes and sequences will be replaced.", and `docs/dropbox-backup.md` says the same as the skill.' }
  - { id: AC-29, idSource: generated, text: 'Given the two tools whose answers change in this story when their descriptions are read then they are, word for word, as below, and `_parse_descriptions` reads them here (AR99): - `get_book` Description: (replaces Story 12.2''s) (quoted text in epics.md) - `preview_restore` Description: (replaces Story 13.1''s) (quoted text in epics.md)' }
  - { id: AC-30, idSource: generated, text: 'Given the two pages and every dialog, in light and dark, under forced colors, and at 1024px when they render and axe runs then they look as UX-DR125, UX-DR126, UX-DR128 and UX-DR147 say, each row''s status moves to its own line in a narrow list, `tokens.css` is unchanged, and axe reports no violation and `npm run check` passes.' }
  - { id: AC-31, idSource: generated, text: 'Given Flow 18''s library when Oleg creates *Learn Rust*, adds its five Books, drags *Ownership by Example* to second place and starts Book 3 then the page reads "2 of 5 Books finished · 680 of 1,900 pages", the Start dialog names the pause of *Hard Conversations*, and the failure path and the "tidying up" variant end as the flow says (UX-DR149).' }
---

# ATDD Checklist: Story 19.1 Put Books in a sequence

## Preflight

- **Branch:** `master` at `a51ef05`, clean at the start.
- **Stack:** `fullstack`, auto-detected: pytest and Playwright (Chromium only, Europe/Madrid).
- **Story:** 31 Given/When/Then criteria with no ids, numbered AC-1 to AC-31 in source order (registry above). No story spec file exists; the build writes it.
- **Epic gate:** 19.1 is Epic 19's first story. `epics.md` records that every "spine drift" entry was resolved on 2026-12-18, so the stop is clear.
- **Config:** `tea_use_playwright_utils: false`, no Pact, `tea_browser_automation: auto`, `tea_execution_mode: auto`.
- **Not in this story:** the bar, the numbers under it, the pace calculator and Home's pane (19.2), the Up next fill (19.3) and the agents' sequence tools (19.4). No leaf asserts them.

## Generation Mode

**AI generation, sequential, in this session** (16.2 to 18.2 precedent), with no 4A or 4B subagent: the run already held the contract, helpers and selectors. There was no page to record.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API | P0 | `backend/tests/test_sequences.py:189` | a version 4 file starts as `schemaVersion` 5 |
| AC-2 | API, 8 cases | P0 | `backend/tests/test_sequences.py:253` | the startup refusal says the file "breaks a library rule" |
| AC-3 | API | P0 | `backend/tests/test_sequences.py:281` | the stored sequences after each of the six intents |
| AC-4 | API | P0 | `backend/tests/test_sequences.py:333` | `add-to-sequence`'s `movedFrom` names *Leadership* |
| AC-5 | API, 16 cases | P1 | `backend/tests/test_sequences.py:483` | each refusal is its status and code; each no-op is 200 `{"ok": true}`; a case change of its own name is 200 |
| AC-6 | API | P0 | `backend/tests/test_sequences.py:519` | five stale orders are each 409 `sequence_changed` |
| AC-7 | API | P0 | `backend/tests/test_sequences.py:554` | after two deletes the sequences are `[Ground, Async, Hood]` and `[]` |
| AC-8 | API | P0 | `backend/tests/test_sequences.py:596` | after a re-read starts, `pagesRead` per Book is `[272, 412, 90, 0]` |
| AC-9 | API | P1 | `backend/tests/test_sequences.py:662` | no sequences: 200 with `[]` |
| AC-10 | API, MCP | P1 | `backend/tests/test_sequences.py:685` | every catalog Book's `sequence` is its place, or null |
| AC-11 | E2E | P1 | `frontend/e2e/sequences.spec.ts:86` | the nav reads Home, Catalog, Sequences, Stats, Card notes, Backup |
| AC-12 | E2E | P2 | `frontend/e2e/sequences.spec.ts:114` | the page says "No sequences yet. …" |
| AC-13 | E2E | P0 | `frontend/e2e/sequences.spec.ts:140` | the six `h2`s in creation order |
| AC-14 | E2E | P0 | `frontend/e2e/sequences.spec.ts:215` | **New sequence** shows |
| AC-15 | E2E | P1 | `frontend/e2e/sequences.spec.ts:258` | "More actions for Learn Rust" shows |
| AC-16 | E2E | P0 | `frontend/e2e/sequences.spec.ts:304` | "More actions for Learn Rust" shows |
| AC-17 | E2E | P1 | `frontend/e2e/open-sequence.spec.ts:81` | the `h1` is "Learn Rust" |
| AC-18 | E2E | P0 | `frontend/e2e/open-sequence.spec.ts:121` | the Main book's row says "Main book · p.160 of 400" |
| AC-19 | E2E | P0 | `frontend/e2e/open-sequence.spec.ts:183` | "Move up Ownership by Example" shows |
| AC-20 | E2E | P0 | `frontend/e2e/open-sequence.spec.ts:225` | *Rust Under the Hood*'s row shows |
| AC-21 | E2E | P1 | `frontend/e2e/open-sequence.spec.ts:284` | "Remove Ownership by Example from the sequence" shows |
| AC-22 | E2E | P0 | `frontend/e2e/open-sequence.spec.ts:308` | **Search titles** shows |
| AC-23 | E2E | P1 | `frontend/e2e/add-to-sequence.spec.ts:34` | **Add to sequence** shows on a Book in no sequence |
| AC-24 | E2E | P0 | `frontend/e2e/add-to-sequence.spec.ts:60` | **Add to sequence** shows |
| AC-25 | E2E | P0 | `frontend/e2e/open-sequence.spec.ts:367` | "Move up Ownership by Example" shows |
| AC-26 | E2E | P1 | `frontend/e2e/open-sequence.spec.ts:407` | **Search titles** shows |
| AC-27 | E2E | P0 | `frontend/e2e/open-sequence.spec.ts:448` | "Move up Ownership by Example" shows |
| AC-28 | API (MCP) | P0 | `backend/tests/test_sequences.py:748` | `sequencesAddedSince` is `["SQL refresher"]` |
| AC-29 | API (MCP) | P1 | `backend/tests/test_sequences.py:811` | both tools' descriptions are the story's text |
| AC-30 | E2E | P1 | `frontend/e2e/sequences.spec.ts:366` | a card's name is 22px |
| AC-31 | E2E | P0 | `frontend/e2e/open-sequence.spec.ts:504` | **New sequence** shows |

The server's rules are proven through the API. The browser leaves cover what Oleg sees, hears and focuses. No unit leaves.

## What each leaf covers after its first assertion

- **AC-1.** Nothing but `sequences` is added, the `.v4.bak.json` copy, a version 4 backup restored over a library with sequences, and an export and restore that keep names, order and Books.
- **AC-2.** Repeated id, blank, empty and untrimmed name, names equal ignoring case (Straße and STRASSE), missing Book, Book twice, Book in two. Each is also 422 `restore_invalid`, and both libraries stay byte-identical.
- **AC-3.** Every other key of `library.json` after each intent, Home's `slicePriority`, `lastTouched` and panes, and no `local-state.json` stamp.
- **AC-4.** One commit per move, `create-sequence` with Books from two sequences, no `movedFrom` when nothing moved, a 503 that leaves the Book in place.
- **AC-5.** Field messages, the order of checks (two-fault cases), no write for any refusal or no-op.
- **AC-6, AC-7.** The stored order stays and the same Books in another order are saved; places close up after a delete.
- **AC-8, AC-9.** Every field of a row, the totals, rounding down, `nextBookId`, `measuredPace`, an edited page count, an empty and a finished sequence.
- **AC-10.** Home, the book view, `get_book`, and `sequence` in the generated types.
- **AC-13.** Numbers, line and button per card; both buttons open the Start dialog; the title opens the Book.
- **AC-14 to AC-16.** Messages, focus, `status`, what is stored, what is sent, a failed removal.
- **AC-18.** Twelve status wordings, through one library and five existing intents.
- **AC-19.** Presses while the refetch is held send nothing (AR92); both ends; Move down.
- **AC-20.** The 2px line in the accent color across the list, read from pixels; opacity 0.5; one request; nothing sent in place, outside or after Esc.
- **AC-22, AC-24.** Results, count, **Added**, **Move here**; the radio group, "Choose a sequence.", one save for a new sequence.
- **AC-25 to AC-27.** A stale move, a stale drop, a Book that is gone; a deleted Book, a removed sequence; a 503 on a move, a removal, a drop, an **Add** and a dialog.
- **AC-28.** A backup from before Epic 19, five mixes of the question, the skill, the guide and the Backup page's text.
- **AC-30.** Both pages and four dialogs in light and dark, 1440px and 1024px, forced colors, axe.
- **AC-31.** Flow 18 to step 4, its failure path and the "tidying up" variant.

## Existing tests this story changes (for the build)

This run changes none of them. The gate's list (Epic 19 intro) was checked by running the backend suite on a throwaway implementation (see TDD Red Phase): **every backend test that broke is on the gate's list or reads a tool description**, and none is missing from it.

- **Schema version:** `helpers.py` `EMPTY_LIBRARY` (also read by `test_store.py` and `test_store_commits.py`), `test_model.py:12` and `:52`, `test_store.py` (golden bytes, `_libraries`, `:339`, `:364`, `:385`), `test_store_commits.py:200`, `test_migrations.py:262`, `:287`, `:368`, `:386`, `:405`, `test_favourite.py:100`, `test_cli.py:711`, `:736`, `:741`.
- **Contract and views:** `test_contract.py:289` and `:335`, `test_intent_routes.py:41`, `test_views.py:84–157`, `test_book_view.py:46`, `test_catalog_publisher.py:154` and `:155`, `frontend/src/api/views.test.ts`; `schema.d.ts` is regenerated with `api:gen`.
- **Restore wording:** `test_agent_restore.py:741`, `test_agent_restore_follow_ups.py:263`, `test_restore_skill.py:223`, `:243`, `:422`, `:423`, `restore.spec.ts:38`.
- **Descriptions:** `agent_client.py` `_parse_descriptions` reads Story 19.1's two lines (`story_descriptions("19.1")` already does). Until then `test_agent_read.py`, `test_agent_restore.py:667`, `test_favourite.py:363` and `test_home_recency.py:429` fail on the new texts.
- **e2e:** the nav lists in `app-shell.spec.ts:72`, `backup.spec.ts:74`, `card-notes.spec.ts:112`, `home.spec.ts:54`, `stats.spec.ts:54`, `update-notice-automate.spec.ts:214`; the action stacks in `book-states.spec.ts:52–163` and `side-reads.spec.ts:88`.
- **Drag guard:** `frontend/scripts/copy.test.mjs:115` gains its one-file exception (AC-20).

## Spec questions and assumptions for the build and review

1. **Seeding.** `LibraryBuilder` writes `sequences` only once `Library` has the field, so red leaves fail at their assertion and not in their seed. The build drops that condition in `_with_sequences` when it adds the field.
2. **Row structure (AC-20, AC-30).** The list's `li` carries the padding, the Main book's background and the drag opacity. The handle is the element with the grab cursor.
3. **Add a Book (AC-22).** The pane is a `region` named "Add a Book" and its results are its only list items, so "and 12 more. …" is not one.
4. **Separators.** " · " is text, not drawn by CSS, as the story quotes it.
5. **The next Book's row button (AC-18, AC-31).** The story doesn't give its accessible name, so the leaves accept any name that starts with "Resume" or "Start reading".
6. **`bookIds` repeated (AC-5).** The story gives no message; the leaf checks only that the field is named.
7. **An open sequence that is gone (AC-26).** The leaf checks "Page not found", not whether `alert` also speaks there.
8. **The guide (AC-28).** The leaf looks for "1 sequence (" in `docs/dropbox-backup.md`; whether the rest agrees with the skill is for the review.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] AC-2: each rule's own `InvariantViolation` name, as a unit case. (done: `backend/tests/test_invariants.py:602`)
- [x] AC-13: an all-finished sequence whose Book is being re-read as Main reads "Reading now …". (done: `frontend/src/lib/sequences.test.ts:80`)
- [x] AC-16: focus goes to the previous card when the last is removed, and to **New sequence** when none is left. (done: `frontend/e2e/sequences-follow-ups.spec.ts:945`)
- [x] AC-18: "Finished · Up next, paused …, on the side" and the other Side read combinations; the read and unread typeset covers at 44 × 64. (done: `frontend/src/lib/sequences.test.ts:153`, every status with and without a Side read; the covers `frontend/e2e/sequences-follow-ups.spec.ts:562`)
- [x] AC-19: a disabled arrow's `ink-tertiary` glyph. (done: `frontend/e2e/sequences-automate.spec.ts:136`)
- [x] AC-20: a drag downwards, and to the last place. (done: `frontend/e2e/sequences-follow-ups.spec.ts:405`, its last step; a shorter drag down `frontend/src/lib/sequences.test.ts:212`)
- [x] AC-22: exactly 8 matches show no "more" line; "1 book matches" if the wording has a singular. (done: `frontend/e2e/sequences-automate.spec.ts:109`)
- [x] AC-24: an empty and a taken name in the Add to sequence dialog; its list scrolls beyond 320px; a 503 keeps the choice and the name. (done: `frontend/e2e/sequences-follow-ups.spec.ts:138`; the scrolling list `frontend/e2e/sequences-automate.spec.ts:37`)
- [x] AC-26: rename, reorder and remove on a sequence that is gone; a view fetch that fails does not turn the page into "Page not found" (AR92). (done: rename and the failed fetch `frontend/e2e/sequences-follow-ups.spec.ts:600`; reorder `frontend/e2e/open-sequence.spec.ts:422`; remove `frontend/e2e/sequences-automate.spec.ts:75` and `:92`)
- [x] AC-27: a failed rename and a failed removal from the open sequence. (done: `frontend/e2e/sequences-follow-ups.spec.ts:631`)
- [x] AC-30: long names (one line with an ellipsis on a card, 3 lines in the `h1`); a title about 200px wide at 1024px; the handle in `CanvasText` under forced colors. (done: `frontend/e2e/sequences-follow-ups.spec.ts:963`; the title `frontend/e2e/sequences-automate.spec.ts:161`; the handle `frontend/e2e/sequences-follow-ups.spec.ts:907`)

## Earlier leaves

- **Inputs this story feeds:** none. No earlier seed has a sequence, so no earlier result gains an input (the epic's own check, repeated here with grep: `sequences` appears only in this run's files and, as another word, in `test_reading_state_machine.py`).
- **Story 19.3:** no leaf here finishes a Main book, so none asserts an empty Up next, or "Not started" for the Book after a finished one.

## Helper probes

- **Helpers reused:** pytest: `LibraryBuilder`, `api_client`, `library_bytes`, `assert_invariants`, `post_restore`, `zip_archive`, `backup_zip`, `post_edit_book`, `schema_block`, `FaultyFs`, `RecordingFs`, `SetClock`, `test_cover._post`, `restore_scene`'s times, `structured` and `DAILY`, `McpClient`, `structured_of`, `DESCRIPTIONS`. e2e: `bookId`, `topOf`, `bottomOf`, `settled`, `rgbOf`, `designColor`, `designComponentValue`, `detailButton`, `routeCouldntSave`, `AXE_TAGS`, the color constants, `startDialog`, `storedLibrary`, `libraryBytes`, `sizeOf`, `fontFamily`, `main`, `recordStatus`, `mainNav`, `systemColor`, `search`, `spine`, `finished`, `requestsTo`, `intentOf`.
- **Helpers added:**
  - `builder.py`: `sequence()`, `sequences` in `from_partial`, `as_v4`. `helpers.py`: the six paths, and `confirmation_text`'s optional sequence names. `agent_client.py`: `story_descriptions(story)`.
  - `intents.ts`: the six paths and `sendIntent`, an unread intent from "another tab" (`starBook` and `editBook` each send only one kind).
  - `sequences.ts`: Flow 18's Books and sequences, locators, `storedSequences`, and the measures `dragHandle`, `dragTo`, `beforeRow`, `linesAcross` and `frameOf`. No e2e helper dragged, read a painted line or found a card's frame.
- **Shipped numbers:**
  - The Main book card's frame: `surface` background, `line` border, 14px radius, measured with `frameOf`. AC-30 expects the same three on a sequence card.
  - The Start dialog is 440px wide, the width AC-30 expects of the sequence dialogs.
  - Tokens from `tokens.css`: `book-title-md` 18px, `body-sm` 14px, `gauge-figure` 44px, `space-4` 16px, `radius-xl` 14px. The rest come from `components.sequence-*` in DESIGN.md, read by the leaf.
- **Widths:** no fractional width is asserted. The drop line's 2px is read from pixels.
- **Storage keys:** no new localStorage key.
- **Probes** (temporary files, removed with `rm`):
  - Native drag and pointer drag, 1280 × 1000, light: `linesAcross` read one 2px line at the boundary, and none before the drag, after the drop or after Esc. It reported 3px for a 3px line and refused a wrong color and a line 80% wide. `dragHandle` read 24px, hidden, no Tab stop, saw a focusable handle, and threw without a grab cursor. `sequenceCard` picked the right card of two; `frameOf` threw with no frame.
  - `confirmation_text`, `story_descriptions`, the builder, `as_v4` and the readers: known values, and refusals for a version 4 library with sequences and for only books or only notes.
  - Setups valid today: the shipped spine names, both Start dialog lines ("at p.160 (40%)", "at p.90 (29%)"), and the roles after each of AC-18's five intents.
- **Render-before-read:** every one-shot read (`boundingBox`, `sizeOf`, `topOf`, `frameOf`, `dragHandle`, pixels, stored bytes) follows a web-first wait on the element it reads or on the list after the save.

## TDD Red Phase

31 skipped leaves (53 cases, counting AC-2's 8 and AC-5's 16): 12 in `test_sequences.py` (34 cases) and 19 in the three specs.

**Red today,** from throwaway un-skipped copies with the same line numbers, removed with `rm`: 34 failed and 19 failed, each at its first assertion.

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `test_sequences.py:201` | it is 4 |
| AC-2 | `test_sequences.py:265` | a version 5 file is refused as newer, whatever its sequences |
| AC-3 | `test_sequences.py:307` | no intent route exists, so `[]` six times |
| AC-4 | `test_sequences.py:345` | 405, no body |
| AC-5 | `test_sequences.py:495, 504, 507` | 405 |
| AC-6 | `test_sequences.py:542` | 405 |
| AC-7 | `test_sequences.py:570` | no sequences are stored |
| AC-8 | `test_sequences.py:621` | the view is a 404 |
| AC-9 | `test_sequences.py:667` | 404 |
| AC-10 | `test_sequences.py:709` | the key is missing |
| AC-11 | `sequences.spec.ts:93` | there is no Sequences |
| AC-12 | `sequences.spec.ts:121` | the page is "Page not found" |
| AC-13 | `sequences.spec.ts:147` | "Page not found" |
| AC-14 | `sequences.spec.ts:222` | no button |
| AC-15 | `sequences.spec.ts:265` | no button |
| AC-16 | `sequences.spec.ts:311` | no button |
| AC-17 | `open-sequence.spec.ts:91` | "Page not found" |
| AC-18 | `open-sequence.spec.ts:137` | no list |
| AC-19 | `open-sequence.spec.ts:190` | no button |
| AC-20 | `open-sequence.spec.ts:233` | no list |
| AC-21 | `open-sequence.spec.ts:291` | no button |
| AC-22 | `open-sequence.spec.ts:320` | no field |
| AC-23 | `add-to-sequence.spec.ts:41` | no button |
| AC-24 | `add-to-sequence.spec.ts:67` | no button |
| AC-25 | `open-sequence.spec.ts:375` | no button |
| AC-26 | `open-sequence.spec.ts:413` | no field |
| AC-27 | `open-sequence.spec.ts:455` | no button |
| AC-28 | `test_sequences.py:766` | the key is missing |
| AC-29 | `test_sequences.py:818` | they are the old ones |
| AC-30 | `sequences.spec.ts:381` | no card |
| AC-31 | `open-sequence.spec.ts:512` | no button |

**Can they go green?** The backend leaves can: all 34 cases pass against a throwaway implementation of the model, migration, intents, views, restore wording and types, built in a scratch copy outside the repo. It found one wrong seed (a Card note with a random id counted as added since the backup, AC-28), fixed here. **The 19 e2e leaves have never run past their first assertion,** because there is no page yet; only their helpers, seeds and shipped strings are probed. Expect to adjust a selector or two in the build, and record it.

## Implementation checklist (for `bmad-build-auto`)

- [x] `Library.sequences`, its rules in `check_invariants`, the 4 to 5 step, `SCHEMA_VERSION` and `CURRENT_VERSION` 5; the builder's condition dropped. (AC-1, AC-2) (done: `backend/tests/test_sequences.py:188`, `:251`)
- [x] The six intents and routes, three error codes, `movedFrom`; `delete_book` takes the Book out. No touch. (AC-3 to AC-7) (done: `backend/tests/test_sequences.py:278` to `:571`)
- [x] `views/sequences`, `sequence` on `ShelfBook` and the book view, `api:gen`. (AC-8 to AC-10) (done: `backend/tests/test_sequences.py:612` to `:720`)
- [x] The nav item, the Sequences page, the name dialog and the Confirm dialog. (AC-11 to AC-16) (done: `frontend/e2e/sequences.spec.ts:86` to `:304`)
- [x] The open sequence: rows, Move up and down, the drag in one file with its guard exception, Remove, Add a Book. (AC-17 to AC-22) (done: `frontend/e2e/open-sequence.spec.ts:81` to `:309`; the guard `frontend/scripts/copy.test.mjs:163`)
- [x] Book detail's place line and the Add to sequence dialog. (AC-23, AC-24) (done: `frontend/e2e/add-to-sequence.spec.ts:34`, `:60`)
- [x] Stale orders, things that are gone, failed saves. (AC-25 to AC-27) (done: `frontend/e2e/open-sequence.spec.ts:375` to `:470`)
- [x] `sequencesAddedSince`, the question, the skill, the guide, the Backup page's line, both descriptions. (AC-28, AC-29) (done: `backend/tests/test_sequences.py:782`, `:844`)
- [x] The look, then Flow 18. (AC-30, AC-31) (done: `frontend/e2e/sequences.spec.ts:366`, `frontend/e2e/open-sequence.spec.ts:526`)
- [x] The gate's tests above; un-skip the 31 leaves as each part lands, seeing each one red first; `npm run check`. (done: none of the 31 leaves is skipped in this run's `npm run check`, which passes)

**Run:** `cd backend && uv run pytest tests/test_sequences.py`; `cd frontend && npx playwright test e2e/sequences.spec.ts e2e/open-sequence.spec.ts e2e/add-to-sequence.spec.ts` (`--headed` or `--debug` to watch).

No `data-testid`: this repo selects by role and name. No external service to mock.

## Suite

- Backend, whole suite: 2,728 passed, 34 skipped. `ruff format --check` and `ruff check`: clean.
- `npm run check:api` (contract, Prettier, `tsc`, oxlint, node tests): passes, 490 node tests.
- The three new specs: 19 skipped. The rest of the e2e suite and the full `npm run check` weren't run: the only shared e2e file changed is `intents.ts`, which gained exports.
