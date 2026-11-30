---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-11-30'
storyId: '18.2'
storyKey: '18-2-edits-count-as-use'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-182-edits-count-as-use'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-18-2-edits-count-as-use.md'
generatedTestFiles:
  - 'backend/tests/test_recent_edits.py'
  - 'frontend/e2e/home-edits.spec.ts'
  - 'backend/tests/helpers.py (FaultyFs only)'
  - 'frontend/e2e/home.ts (recentShelf, runAfter, sliceTitles moved from home-recency.spec.ts)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 18 intro, gate, out of scope; Story 18.2; Stories 18.1 and 18.3 for the boundary; AR82, AR84, AR85)'
  - '_bmad-output/implementation-artifacts/epic-18-context.md (Edit stamps)'
  - '_bmad-output/planning-artifacts/home-recent-use-plan-2026-11-29.md (D5, D6, D12, §5 tests)'
  - '_bmad-output/implementation-artifacts/sprint-status.yaml (18-1 done, 18-2 backlog)'
  - '_bmad-output/test-artifacts/atdd-checklist-18-1-home-puts-the-recently-used-books-first.md (format and precedent)'
  - '_bmad/tea/config.yaml'
  - 'backend/bookvie/intents/commit.py, store/store.py (apply, _write_atomic, local_state wiring), store/local_state.py (LocalStateWriter, read_group), http/api.py (the intent routes and their Clock), agent/write_tools.py, agent/book_tools.py, domain/clock.py (FakeClock), views/shelf.py (home_for), cli.py (--fake-today)'
  - 'backend/tests/helpers.py, builder.py, conftest.py, agent_client.py, test_home_recency.py, test_agent_write.py, test_agent_backup.py, test_agent_backup_upload.py, test_cover.py'
  - 'frontend/e2e/home-recency.spec.ts, home.ts, bookcase.ts, favourite.ts, finish-moment.spec.ts, favourite-star.spec.ts, fixtures.ts, library.ts'
  - 'knowledge: data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, playwright-cli, fixture-architecture, network-first, test-levels-framework, test-priorities-matrix, ci-burn-in'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given a seeded library and the fixed clock, when each of these succeeds on a Book through its route: add, edit (details), cover, Spine color, star, update page, start, pause, finish, set Up next, mark and unmark Side read, edit Purpose, and add, edit and delete a Card note, then local-state.json''s recentEdits holds that Book''s id with the Clock''s now as ISO 8601 with an offset, and Home''s next view puts the Book right after the head (AR82); and the same holds for each of these through its agent tool: add_book, edit_book, update_page, start_reading, pause, finish_reading, set_up_next, mark_side_read, unmark_side_read, edit_purpose, add_card_note and edit_card_note; starring, Spine color and deleting a Card note have no tool and are covered by their routes (AR85).' }
  - { id: AC-2, idSource: generated, text: 'Given a start that pauses the previous Main book, and delete_book, when each succeeds, then the start stamps only the started Book, and the delete stamps nothing; the deleted Book''s stamp is dropped on the next write (AR82).' }
  - { id: AC-3, idSource: generated, text: 'Given an edit that changes nothing (the same details, Purpose, Card note text or Spine color), a star set to its current value, and Up next set to the Book already Up next, when each is sent through its route or tool, then it answers success as today, library.json isn''t written (no temp file, no rename, through the filesystem seam), and nothing is stamped (AR82); and a refusal (invalid_fields, book_not_found, a conflict) and a couldnt_save stamp nothing.' }
  - { id: AC-4, idSource: generated, text: 'Given an intent that succeeds, when Home''s view is fetched right after the response, then it already reflects the stamp: the stamp is written before the intent answers (AR82).' }
  - { id: AC-5, idSource: generated, text: 'Given a fault injected into the local-state.json write, or into the stamp itself, when an intent succeeds, then it answers exactly as it would without the fault, the library change is committed, one bookvie: … line is logged, and the Book keeps its derived touch (AR82).' }
  - { id: AC-6, idSource: generated, text: 'Given a stored stamp later than the Clock''s now for a Book, when an intent stamps that Book, then the stored later time is kept: a stamp never goes backwards (AR82).' }
  - { id: AC-7, idSource: generated, text: 'Given a malformed local-state.json, then an unreadable one, when an intent succeeds, then the stamp is skipped and logged and the file is left byte-identical, so lastExportAt and autoBackup survive; an export or an upload report still replaces a malformed file as AD-15 says (AR82).' }
  - { id: AC-8, idSource: generated, text: 'Given an upload report, a stamp, an export and another upload, in that order, when local-state.json is read after each, then all three groups survive every write (AR82; the gate''s AD-15 test).' }
  - { id: AC-9, idSource: generated, text: 'Given a restore and an export, when each runs, then neither writes recentEdits; after a restore the group is byte-identical, and stamps for Books not in the restored library are ignored by the view (AR82).' }
  - { id: AC-10, idSource: generated, text: 'Given no local-state.json, a file with no recentEdits, a malformed timestamp in the group and a stamp for an id not in the library, when the home view is fetched, then each gives the derived order with no error, a missing group logs nothing, and the other stamps still count (AR82).' }
  - { id: AC-11, idSource: generated, text: 'Given the intents that took no Clock before this story, when they run under --fake-today, then they stamp with the app''s fake noon, never the system time, because their routes and tools pass the app''s Clock (AR82, AR84).' }
  - { id: AC-12, idSource: generated, text: 'Given Home with a Book in row 2 and its Spine popover open, when Oleg presses the favourite star in the popover, then once the refetch renders the Book stands right after the head, the popover stays open and moves with its spine, and focus stays on the star (UX-DR118, FR-31); and starring the Main book moves nothing.' }
  - { id: AC-13, idSource: generated, text: 'Given a Main book finished from Book detail (Mark finished, then Done) while another Book was touched earlier that day, when Oleg goes to Home, then the finished Book stands right after Up next, ahead of the earlier touch, because the finish is stamped (UX-DR120).' }
  - { id: AC-14, idSource: generated, text: 'Given the changes above, when npm run check runs, then the existing tests the Epic 18 gate names for Story 18.2 are updated as it says, and no others change.' }
---

# ATDD Checklist: Story 18.2 Edits count as use

## Preflight

- **Branch:** `jasper-portal` at `1d60031`, clean at the start (a git worktree of the bookvie repo). This run stays on that branch.
- **Stack:** `fullstack`, auto-detected. Playwright (`frontend/playwright.config.ts`, Chromium only, `TZ` and `timezoneId` Europe/Madrid) and pytest (`tests/conftest.py` sets `TZ=Europe/Madrid`) are in place. The story is mostly server work: `intents/commit`, `Store.apply`, every intent route and tool, `store/local_state` (the `recentEdits` group) and `views/shelf` (the reader). Its only browser-visible effects are the slice order after a star and after a Book-detail finish.
- **Story:** `epics.md` Story 18.2 has 14 Given/When/Then criteria with no ids. They are numbered AC-1 to AC-14 in source order (registry above). Each "And" line belongs to the criterion above it. No story spec file exists yet; as for 18.1, the build writes `spec-18-2-…` and the story text in `epics.md` is the source.
- **Epic gate:** 18.2 is not Epic 18's first story, so the spine-drift stop doesn't apply. `sprint-status.yaml` reads `done` for 18.1 and `backlog` for 18.2.
- **Config:** `tea_use_playwright_utils: false` (Traditional Patterns), no Pact, `tea_browser_automation: auto`, `tea_execution_mode: auto`.
- **What exists today:**
  - `commit(store, change, new_files=None)` maps failures and returns `Store.apply`'s library; it takes no Book id or Clock. `Store.apply` returns the library and commits any result that isn't `UNCHANGED`, even one equal to the current library.
  - `LocalStateWriter.update(key, change)` read-modify-writes one group, replaces a malformed file (logging it) and raises `CouldntSave` on an unreadable one. The store wires it as `store.local_state`, writing through `_write_atomic` with the `local-state.json.tmp` prefix.
  - The routes for delete-book, set-spine-color, set-favourite, set-up-next, edit-purpose, edit-card-note, delete-card-note and mark/unmark-side-read pass no Clock. The other routes pass `request.app.state.clock`. The agent tools mirror their routes.
  - `set_favourite`, `set_up_next` and the Side-read intents return `UNCHANGED` for their current value. Edit book, edit Purpose, edit Card note and set Spine color commit an equal library (the red run saw `replace library.json` for each).
  - `views/shelf.home_for` reads only `lastExportAt` from `local-state.json`; `lastTouched` is derived from the library alone (18.1).

## Generation Mode

**AI generation, sequential, in this session** (16.2, 17.1 and 18.1 precedent). The run already held every route, tool, helper and selector the leaves need, so no 4A or 4B subagent was launched. The two e2e leaves reuse 18.1's slice reading and the shipped Spine popover and Finish dialog; nothing new was recorded.

**No unit leaves.** The writer's rules (later of two times, dropping unknown ids, skipping a malformed file) are pinned through the routes, tools and the view, where they take effect. Unit cases of `store/local_state` are green-phase work if the build wants them.

## Test Strategy

| AC | Level | Priority | Leaf | First assertion (the criterion) |
|---|---|---|---|---|
| AC-1 | API (pytest, 28 cases) | P0 | `backend/tests/test_recent_edits.py:332` | the acted-on Book's `recentEdits` stamp is `2026-10-30T12:00+01:00` (16 routes, 12 tools, each on a fresh library) |
| AC-2 | API (pytest) | P1 | `:361` | after Dune's start pauses the Main book, `recentEdits` is `{Neuromancer: its earlier stamp, Dune: noon}` |
| AC-3 | API (pytest) | P1 | `:420` | no no-op logs a `replace` through the filesystem seam (`RecordingFs`) |
| AC-4 | API (pytest) | P1 | `:459` | the view fetched right after an edit-purpose answer has Refactoring right after the head |
| AC-5 | API (pytest, 2 cases) | P1 | `:498` | exactly one `bookvie: ` line on stderr, with local-state.json's rename failing, or the Clock failing |
| AC-6 | API (pytest) | P1 | `:534` | `recentEdits` is `{Dune: 15 Nov (kept), Refactoring: noon}` |
| AC-7 | API (pytest) | P1 | `:557` | exactly one `bookvie: ` line after a star with a malformed file |
| AC-8 | API (MCP) | P1 | `:598` | the groups after each of upload, stamp, export, upload: `[[autoBackup, lastExportAt], then all three, three times]` |
| AC-9 | API (pytest) | P1 | `:637` | after the restore, `lastTouched` is `{Kept: its stamp, Other: its createdAt}`: Gone's stamp is ignored |
| AC-10 | API (pytest) | P1 | `:693` | with a good stamp, a bad time and an unknown id, `lastTouched` is the derived map with Good at its stamp |
| AC-11 | API (real process) | P1 | `:764` | `bookvie --fake-today 2026-11-03`: all 13 Books (8 routes, 5 tools) stamped `2026-11-03T12:00+01:00` |
| AC-12 | E2E | P1 | `frontend/e2e/home-edits.spec.ts:38` | (poll) after the star in a row-2 Book's popover, the slice is Book 001 (Main), the starred Book, then the rest |
| AC-13 | E2E | P1 | `:82` | (poll) after Mark finished and Done on Book detail, the slice reads Dune, The Left Hand of Darkness, Noted Today, Noted Monday |
| AC-14 | API (pytest) | P2 | `backend/tests/test_recent_edits.py:807` | `commit`'s `touch` and `clock` are required keyword-only parameters |

**AC-14** is partly meta: "the gate's tests are updated, and no others change" is checked by `npm run check` and the review. Its leaf pins the one signature the gate's leaves adopt (AR82's `commit(store, change, new_files, *, touch, clock)`, which `test_contract.py:83`'s probe route calls).

**AC-8** is also what the gate asks of `test_agent_backup_upload.py:365`. This leaf is the focused red version of it. The build still extends `:365` as the gate says (a stamp between its writes, three groups in `keys_after`). Once it does, the review can decide whether this leaf stays.

## What each leaf covers after its first assertion

- **AC-1.** The answer is a success; `recentEdits` holds only that Book; in the next view, the Book is in the head exactly for update page, start, pause and set Up next (Main or Up next afterwards), and otherwise stands right after the head with `lastTouched` at noon. Recently Noted's 11:00 Card note sits in front of every Book whose stamp is missing, so the place is the stamp's doing.
- **AC-2.** The Main book's Reading was paused today; a delete leaves the group unchanged; the next stamp (unmark Sapiens) writes `{Dune, Sapiens}`, dropping Neuromancer.
- **AC-3.** Each no-op answers success; no `library.json.tmp*` is left; no `local-state.json` exists; an `invalid_fields` (bookId 42), a `book_not_found` (star on an unknown id), a conflict (Main book as a Side read) and a 503 `couldnt_save` (`FaultyFs("replace")`) leave no `local-state.json`.
- **AC-4.** An agent's `edit_card_note`, then `get_home`: Dune right after the head.
- **AC-5.** The answer is 200 `{"ok": true}`; Dune is starred in `library.json`; no `local-state.json` and no `local-state.json.tmp*`; Dune's `lastTouched` is its derived `OLD`.
- **AC-6.** An agent's `edit_book` on Dune still leaves 15 Nov.
- **AC-7.** The malformed bytes are unchanged and the star committed; with a folder in place of the file, an unstar logs one line, commits, and the folder stays; an export then replaces a malformed file with `lastExportAt` alone.
- **AC-8.** The stamp is the Main book's, at the clock's time when it was made, after the last upload.
- **AC-9.** The restore answers 200; `local-state.json` is byte-identical across it; an export keeps `recentEdits` as it was and writes `lastExportAt` at noon.
- **AC-10.** The order is Good, Plain, Bad. With no file, and with a file without the group: the derived order and `lastTouched`, and no `bookvie: ` line. A damaged group (`[1, 2]`, `"x"`, `{Good: 42}`) gives the derived order.
- **AC-11.** Every route answers 200 and every tool without `isError`.
- **AC-12.** The popover is still open, the star has focus and `aria-pressed="true"`, and the popover moved more than 20px. Then Escape, and the Main book's star: once its spine is named "…, favourite", the slice is unchanged.
- **AC-13.** `status` reads "Finished *The Left Hand of Darkness*. 1 of 4 finished."
- **AC-14.** `store`, `change` and `new_files` stay the first three parameters.

## Existing tests this story changes (for the build)

The gate's list (Epic 18 intro), checked in this run against the shipped files. This run changes none of them; each would fail today if updated, so the build updates them with the feature.

- `backend/tests/test_agent_backup_upload.py:365` (AD-15's groups test records a stamp between the writes, and `keys_after` at `:393` holds three groups; its malformed-file replace at `:428–440` is an upload write and stays).
- `backend/tests/test_agent_book_write.py:185` (`unchanged-fault-at-write`: an equal result now writes nothing, so the fault is never reached and it answers ok; re-expected) and `:183` with `test_agent_write.py:168` (the assertion holds; the label and the word "committed" are updated).
- `backend/tests/test_edit_card_note.py:293` (the comment "commits as normal" becomes "writes nothing, stamps nothing", asserted).
- `backend/tests/test_contract.py:83` (the probe route's `commit` passes `touch=None` and the app's Clock).
- `backend/tests/test_reading_state_machine.py:387`, `:417`, `:438` and `:459` (`set_up_next`, `mark_side_read`, `unmark_side_read` and `edit_purpose` take the Clock they now need), and `:743` only if `delete_book` gains one.
- `backend/tests/test_store_commits.py:29`, `:41`, `:48`, `:72` and `:150` only if reporting "committed" changes `Store.apply`'s return type (`:288`'s edit-nothing change becomes a no-op and still passes).
- `frontend/e2e/favourite-star.spec.ts:586` (AC-14 there: starring Book 150 now moves it right after Main, so `rowsBefore` at `:616` and the names at `:619` are re-expected; starring the Main book moves nothing).

**Changed by this run, not a leaf:** `recentShelf`, `runAfter` and `sliceTitles` moved unchanged from `frontend/e2e/home-recency.spec.ts` into `frontend/e2e/home.ts`, and that spec now imports them. None of its assertions changed, and its 13 leaves pass after the move. Under AGENTS.md this is a helper move, not a changed leaf (Epic 11 retro item 78: a helper two specs need lives in the shared module).

**Code the spine names (not tests):** `intents/commit` (`touch`, `clock`, the stamp after the commit, outside the error mapping and the AD-4 lock), `Store.apply` (reports whether it committed; an equal result writes nothing), `store/local_state` (the `recentEdits` writer: later of two times, drop ids not in `store.library`, skip a malformed or unreadable file), every intent and its route and tool (the Book id and the app's Clock), `views/shelf` (`read_group` once per view; the later of the derived touch and the stamp in `slicePriority` and `lastTouched`).

## Spec questions for the build and review

1. **"Puts the Book right after the head" (AC-1)** can't hold for update page, start, pause or set Up next: each leaves the acted-on Book as Main or Up next, which is the head. For those eight cases the leaf asserts the stamp and that the Book is in the head (`IN_THE_HEAD`). Its stamp counts once it leaves the head.
2. **AC-3's red cases.** A star set to its current value and Up next set again already return `UNCHANGED` today. The red cases are the same details, Purpose, Card note text and Spine color through their routes, and `edit_book`, `edit_purpose` and `edit_card_note` through their tools. All seven log `replace library.json` today.
3. **`touch` and `clock` required (AC-14).** AR82 writes the signature with no defaults, so the leaf requires both, which means no intent can forget either one. If the build gives `touch` a default `None`, that's a spec change for the review.
4. **The log line (AC-5, AC-7).** The leaves count stderr lines that start with `bookvie: ` during the intent, and expect one. They don't pin the wording.
5. **"Cover" (AC-1)** is the Edit book form with a cover part (`edit-book`); there is no separate cover route. The agent's cover path (`edit_book` with `coverUrl`) is a green-phase follow-up below.
6. **AC-11** runs a real `bookvie --fake-today 2026-11-03 --no-browser` process (`running_bookvie`, test_agent_write.py), which is what "under `--fake-today`" says. Every other API leaf uses the app's `FakeClock(TODAY)` through `connect_mcp`; a route or tool that built its own `SystemClock` would fail AC-1 too, since that stamp would carry today's real time instead of the fake noon.
7. **Unreadable (AC-7)** is a folder where the file should be, as `test_agent_backup_upload.py:637` does, since `chmod 000` doesn't stop root.

## Green-phase follow-ups (secondary branches, not red leaves)

- [x] AC-1: the agent's cover path, `edit_book` with `coverUrl` (a `cover_fetcher` through `connect_mcp`), stamps the Book. (done: backend/tests/test_recent_edits_follow_ups.py:63, `add_book` and `edit_book` with `coverUrl`)
- [x] AC-3: a `couldnt_save` and a conflict through an agent tool stamp nothing. (done: backend/tests/test_recent_edits_follow_ups.py:84)
- [x] AC-5: the stamp is written outside the AD-4 lock and after it is released (`RecordingLock` around the store lock, `RecordingFs` for the `local-state.json` rename): AR82's "outside `commit`'s error mapping and the AD-4 lock". (done: backend/tests/test_recent_edits_follow_ups.py:104)
- [x] AC-5: a fault at `local-state.json`'s `create_temp` (`FaultyFs("create_temp", only="local-state.json")`, probed) answers the same way. (done: backend/tests/test_recent_edits_follow_ups.py:129)
- [x] AC-7: an upload report still replaces a malformed file after a skipped stamp (the export case is in the leaf). (done: backend/tests/test_recent_edits_follow_ups.py:153)
- [x] AC-9: a restore through the agent (`restore_backup`) leaves `recentEdits` byte-identical too. (done: backend/tests/test_recent_edits_follow_ups.py:177)
- [x] AC-12: the star pressed with the keyboard (Space) keeps focus on it across the reorder. (done: frontend/e2e/home-edits.spec.ts:204)
- [x] AC-13: the finish moment's fill and ring play at the new place (`finish-moment.spec.ts`'s recorder), as 18.1's page-field path does. (done: frontend/e2e/finish-moment.spec.ts:623)
- [x] Unit cases of the writer in `store/local_state` (later of two times, unknown ids dropped, malformed and unreadable skipped), if the build splits it out. (done: backend/tests/test_recent_edits_follow_ups.py:203 and :223, on a store's own `LocalStateWriter`)

## Helper probes

- **Helpers reused:** pytest: `LibraryBuilder` (builder.py); `ADD_BOOK`, `DELETE_BOOK`, `DELETE_CARD_NOTE`, `EDIT_BOOK`, `EDIT_CARD_NOTE`, `EDIT_PURPOSE`, `FINISH_READING`, `MARK_SIDE_READ`, `PAUSE`, `SET_UP_NEXT`, `START_READING`, `UNMARK_SIDE_READ`, `UPDATE_PAGE`, `DUNE`, `DUNE_FORM`, `VALID`, `TODAY`, `RecordingFs`, `SetClock`, `backup_zip`, `image_bytes`, `post_restore`, `post_set_favourite`, `post_set_spine_color`, `stored_book`, `stored_books`, `temp_files` (helpers.py); `FaultyFs` (helpers.py, **extended, probed**); the `connect_mcp` fixture (conftest.py); `McpClient`, `structured_of` (agent_client.py); `EXPORT_HEADERS`, `LOCAL_STATE` (test_agent_backup.py); `STEP`, `TODAY_BACKUP`, `_connect`, `_state`, `_uploaded` (test_agent_backup_upload.py); `UPDATE`, `running_bookvie` (test_agent_write.py); `_post` as `post_intent` (test_cover.py, the one spec-local intent post that also takes a cover part, so no sixth copy was written); `MADRID`, `OLD`, `_instants` (test_home_recency.py); `commit` (bookvie.intents.commit). e2e: `test`, `expect` (fixtures.ts, with `seededServer`); `popover` (bookcase.ts); `favouriteStar` (favourite.ts); `DUNE`, `LEFT_HAND`, `LEFT_HAND_ID`, `packRun`, `rowCapacity`, `serverAtFakeToday`, `slice`, `sliceSpine`, `stopAndRemove` (home.ts); `recentShelf`, `runAfter`, `sliceTitles` (home.ts, **moved unchanged** from home-recency.spec.ts, see above); `bookId` (library.ts). Nothing reused was changed except `FaultyFs`, so nothing else was probed.
- **Helpers added:**
  - `FaultyFs(fail_at, only=None)` (helpers.py, extended): with `only` (a file name), only that file's `create_temp` or `replace` fails, and every other step and file goes through. No helper failed one file's write and let `library.json` commit. The default keeps every existing caller's behavior (839 tests across the 28 modules that use it pass).
  - `_stamps` (test_recent_edits.py): `recentEdits` as instants, requiring an offset, `{}` when absent. It composes `_state` and `_instants`, the reusable halves; no helper reads that group.
  - `_head`: the ids in `slicePriority` that aren't in `lastTouched`. No helper splits the head from the run.
  - `_bookvie_lines`: stderr lines starting `bookvie: `. Existing leaves check `"local-state.json" in err`; none counts the lines.
  - `_BreakingClock`: a `SetClock` whose `now` and `today` raise once `broken` is set, for "a fault in the stamp itself". `_MidnightClock` (test_agent_backup.py) does another job: it moves past midnight.
  - `_ok`: a route's 200 or a tool's result without `isError`, since the matrix mixes both.
  - Seed and wiring: `_seed`, `_seeded`, `_folder`, `_write_state`, `_home`, `_seed_fake_day`, `ACTIONS`, `IN_THE_HEAD`, `NO_OPS`, the ids and times (test_recent_edits.py). The e2e spec adds no helper.
- **Shipped numbers:**
  - The Clock's now (AC-1 and the API leaves): `FakeClock(TODAY).now()` measured as `2026-10-30T12:00:00+01:00`, equal to `NOON` and not 11:00 (probe below). Asserted as measured.
  - The fake noon of AC-11: `--fake-today 2026-11-03` gives `2026-11-03T12:00+01:00` (CET; DST ended on 25 October). The red run's real process reached the criterion with `{}`, so the stamp itself isn't measured until the build.
  - AC-12's "row 2": no number is quoted. The leaf measures `rowCapacity` after the slice is named "Bookcase slice, 3 rows" (35 at 1280 × 900 in the red run, so Book 146 is row 2's first), and the 180-Book seed fills 3 rows.
  - "1 of 4 finished" (AC-13): the seed has 4 Books, the finished one the only finish. The 20px popover move is 18.1's AC-11 bound for a moved spine, not a quoted size.
- **Widths:** no border or outline width is asserted; E10-R1 doesn't apply.
- **Storage keys:** no new localStorage key. `recentEdits` is a group in the server's `local-state.json`, not browser storage. `APP_STORAGE_KEYS` unchanged.
- **pytest probes** (TZ Europe/Madrid; `uv run pytest tests/test_recent_edits_probe.py tests/test_recent_edits_setup_probe.py tests/test_recent_edits_setup2_probe.py`, removed with `rm`): 2 + 41 + 4 passed.
  - `FaultyFs("replace", only="local-state.json")` on a seeded store: `apply` commits, and `store.local_state.update` raises `CouldntSave` with no file and no temp file left. `only` with `create_temp` splits the same way. It refuses the other way round: `only="library.json"` fails `apply`, and the local state is written as `{"x": 1}`. With no `only`, `replace`, `write` and `fsync` still fail `apply`; with `only` set, `write` (a step with no path) never fails. The first probe wrote its own `LocalStateWriter` without the store's `local-state.json.tmp` prefix and failed; that was the probe's mistake, and it was rerun through `store.local_state`, the path the app uses.
  - `_stamps`: `+01:00` and `Z` values read as their instants (not a minute off); a value with no offset raises; a missing file is `{}`. `_head`: `[m, u]` from four ids with two in `lastTouched`, not `[m]`; `[]` when every id is touched. `_bookvie_lines`: two lines out of `bookvie: a`, `other`, `bookvie: b`, `xbookvie: c` and `bookvie:d`. `_BreakingClock`: noon and `TODAY` until broken, then both raise. `FakeClock(TODAY).now()` is `NOON` with offset +01:00.
  - Setups valid today: each of the 28 `ACTIONS` and 10 `NO_OPS` succeeds on today's build (`_ok`), and `_ok` refuses an `invalid_fields` tool result and a 404. AC-11's 13 calls succeed on a real `--fake-today` process; AC-2's delete, AC-8's export, upload report and `update_page`, and AC-9's restore (the catalog then holds Kept and Other) all succeed.
  - **Found and fixed by these probes, before the red run below:** the `edit_book` tool takes the whole form, so AC-1's, AC-3's and AC-6's partial `edit_book` calls were refusals (`invalid_fields`, 12 fields). They now send `DUNE_FORM` with the change. The first red run had hidden this, since those leaves failed earlier at the stamp.
- **e2e probes:** none. The e2e spec adds no measuring helper. The three moved helpers are unchanged, and home-recency.spec.ts, which uses them, passed 13 of 13 after the move.
- **Render-before-read:** AC-12 reads `rowCapacity` only after the slice is named "Bookcase slice, 3 rows". It reads the popover's `boundingBox` after its Set as Up next has focus, and again after the criterion poll, `toBeVisible` and the star's `toBeFocused`. Its last `sliceTitles` comes after the Main spine shows its ", favourite" name. AC-13 waits for the slice's name, then reads in the criterion poll. Fixed while writing: none needed fixing.

## TDD Red Phase

14 skipped leaves (42 cases, counting AC-1's 28 and AC-5's 2): 12 in `backend/tests/test_recent_edits.py` (`@pytest.mark.skip`, 40 cases) and 2 in `frontend/e2e/home-edits.spec.ts` (`test.skip`), each with a red-phase reason.

**Red today**, run after the probes above last passed and after the `edit_book` fix. The runs used throwaway un-skipped copies (`test_recent_edits_redcopy.py` with each skip line turned into a comment; `home-edits.redcopy.spec.ts` with `test.skip(` turned into `test(`; both keep the real files' line numbers; `--timeout=30000`), both removed with `rm`. Result: 40 failed and 2 failed, every one an `AssertionError` at its criterion line.

| AC | Fails at | Because |
|---|---|---|
| AC-1 | `test_recent_edits.py:345` (28 cases) | `recentEdits` is `{}`: no `local-state.json` is written |
| AC-2 | `:373` | no group: Dune isn't stamped |
| AC-3 | `:436` | 7 no-ops rename `library.json` into place: the same details, Purpose, Card note and Spine color through routes, and `edit_book`, `edit_purpose` and `edit_card_note` through tools |
| AC-4 | `:469` | Refactoring stands after Recently Noted (11:00), not right after the head |
| AC-5 | `:518` (2 cases) | no `bookvie: ` line: no stamp is attempted |
| AC-6 | `:547` | Refactoring isn't stamped |
| AC-7 | `:572` | no `bookvie: ` line |
| AC-8 | `:623` | `recentEdits` never appears in the groups |
| AC-9 | `:665` | Kept's `lastTouched` is its derived `OLD`, not its stamp |
| AC-10 | `:713` | Good's `lastTouched` is its derived time, not its stamp |
| AC-11 | `:797` | `recentEdits` is `{}` on the `--fake-today` process |
| AC-14 | `:813` | `commit` has no `touch` or `clock` parameter |
| AC-12 | `home-edits.spec.ts:63` | Book 146 stays first in row 2; the star doesn't move it |
| AC-13 | `:119` | the slice reads Dune, Noted Today, The Left Hand of Darkness, Noted Monday: the finish counts from 00:00 |

## Implementation checklist (for `bmad-build-auto`)

- [x] `Store.apply` reports whether it committed; a change whose result equals the current library writes nothing, as `UNCHANGED` does. (AC-3) (done: backend/tests/test_recent_edits.py AC-3, green in this automate run)
- [x] `intents/commit`: `commit(store, change, new_files, *, touch, clock)`; after a real commit, stamp `touch` with `clock.now()` through the `recentEdits` writer, outside the error mapping and the AD-4 lock; log any failure as one `bookvie: …` line and answer as usual. (AC-1, AC-4, AC-5, AC-14) (done: backend/tests/test_recent_edits.py AC-1, AC-4, AC-5, AC-14 and backend/tests/test_recent_edits_follow_ups.py:104, green in this automate run)
- [x] The `recentEdits` writer in `store/local_state`: the later of the stored and new time per id; drop ids not in `store.library`; skip (log, never replace) a malformed or unreadable file. Export and restore never write it. (AC-2, AC-6, AC-7, AC-8, AC-9) (done: backend/tests/test_recent_edits.py AC-2, AC-6 to AC-9 and backend/tests/test_recent_edits_follow_ups.py:203, :223, green in this automate run)
- [x] Every intent passes its Book: `add_book` the id it mints, `start_reading` only the started Book, `delete_book` none. The Clock-less routes and tools pass the app's Clock. (AC-1, AC-2, AC-11) (done: backend/tests/test_recent_edits.py AC-1, AC-2, AC-11, green in this automate run)
- [x] `views/shelf`: `read_group` once per view; each Book's touch is the later of its derived touch and its stamp, in `slicePriority` and `lastTouched`; ignore a missing or damaged group, a bad time and an unknown id. (AC-1, AC-9, AC-10, AC-12, AC-13) (done: backend/tests/test_recent_edits.py AC-1, AC-9, AC-10 and frontend/e2e/home-edits.spec.ts AC-12, AC-13, green in this automate run)
- [x] The gate's leaves above. (AC-14) (done: the gate's leaves green in this automate run's `npm run check`)
- [x] Un-skip the 14 leaves and run `npm run check`. (done: no skip left in either file; `npm run check` exit 0 in this automate run)

## Suite

- `uv run pytest tests/test_recent_edits.py tests/test_home_recency.py`: 9 passed, 40 skipped.
- `npx playwright test e2e/home-edits.spec.ts e2e/home-recency.spec.ts`: 13 passed (home-recency), 2 skipped (home-edits).
- `uv run pytest` over the 28 modules that use `FaultyFs` (this module among them): 839 passed, 40 skipped.
- `npx tsc -b` and oxlint on `home-edits.spec.ts`, `home.ts` and `home-recency.spec.ts`: clean. Prettier on those three, and ruff format and check on `test_recent_edits.py` and `helpers.py`: pass. The full `npm run check` wasn't run.
- `git status` after the run: only `backend/tests/helpers.py`, `backend/tests/test_recent_edits.py`, `frontend/e2e/home-edits.spec.ts`, `frontend/e2e/home.ts`, `frontend/e2e/home-recency.spec.ts` and this checklist; no `*.probe.*`, `*_probe.py` or red copy.
