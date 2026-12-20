---
title: 'Add card note waits for the current page before it fills Page'
type: 'bugfix'
created: '2026-12-20'
status: 'done'
baseline_revision: '2c5e3d5c703eb88b388757307969645f00af1792'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-3), reconciled before the next epic: the one field that can be filled after a form opens waits for the latest read's answer, not for the first `book` view the app has.
    evidence: |-
      Found by the build and by the spine check. The spec asks for it, so the code is right. Recorded in deferred-work.md under "Deferred from: build-auto of spec-add-card-note-waits-for-the-current-page".
    location: >-
      ARCHITECTURE-SPINE.md:91
    severity: low
  - summary: >-
      Spine drift (AD-7), reconciled before the next epic: "Dialogs read fresh views" says that the Add card note panel can keep a page from a cached `book` view; in an open box it no longer can while a read is out or after a failed one.
    evidence: |-
      Found by the build and by the spine check. The new wording should cover the open box only: Home and Book detail still prefill from the view they show. Recorded in the same section of deferred-work.md.
    location: >-
      ARCHITECTURE-SPINE.md:169
    severity: low
  - summary: >-
      On Book detail and Home, Add card note can still fill Page with an old page while a cached view is being read again, or after that read failed.
    evidence: |-
      Both show a cached view while it is read again (`toViewState`), and give its page to `useCardNoteFlow` at the press. The same fault as this spec's, by another opener. Older than this change, and the intent keeps both as they are today, so Oleg decides. Read in the code, not run.
    location: >-
      frontend/src/pages/BookDetailPage.tsx:110, frontend/src/components/MainBookCard.tsx:95
    severity: low
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** In a Book's open box with no notes, **Add card note** can fill Page with an old page. Page comes from the `book` view. When the app read that view earlier, the open box uses the old copy while it reads the view again, and the panel keeps the first page it gets. Example: Book detail is opened at p.120, p.150 is saved on Home, then "See card notes" and **Add card note** are pressed before the view has been read again. Page says "120" and stays "120", and the note is saved at the wrong page (`deferred-work.md`, "Deferred from: ATDD of spec-epic-19-retro-item-129").

**Approach:** Oleg's decision, 2026-12-20: fix it. The panel still opens at once, but Page stays empty until the Book's current page has arrived, then fills once unless the user has changed it, as it already does when no view is cached.

## Boundaries & Constraints

**Always:**
- The page counts as arrived only when the latest read of the `book` view has answered. While a read is out, or after one that failed, the open box gives the panel no page.
- That holds for every read of the view, not only the one when the open box opens. The window regaining focus reads it again, and the copy from before is just as old.
- Everything item 129's spec fixed about the fill stays: the panel opens on the press with focus on Note; one fill, by the first page that arrives, only if the user hasn't changed Page; a filled Page doesn't change again while the panel is open; a Book with no Reading leaves Page empty, and that is its one fill; nothing is announced and focus doesn't move.
- When no read is out, Page is filled at the press, as today.
- Home's and Book detail's **Add card note**, and edit mode, behave as today.
- EXPERIENCE.md → Card note panel → Fields says when Page waits: also when only an earlier page is known. Update the comments that describe the prefill where they are no longer true: `useOptionalBookView`, `CardNotesPage.tsx`, `useCardNoteFlow.tsx`.
- Mutation probes, each an edit reversed by hand, with no git command (AGENTS.md "Story pipeline"). Run one at a time, with the SPA rebuilt, and record each edit and its result here:
  1. A view counts once it has been read since the page opened, whether or not a newer read is out. AC-2 fails.
  2. A failed read gives the earlier copy. AC-3 fails.
- Format only the files you change, with the project's pinned tools.

**Never:**
- Don't hold back the panel, or disable **Add card note**, until the view has been read.
- No loading state or message in the panel.
- Don't change an assertion, a title or a seed in an existing leaf.
- No change under `backend/`. No `page.waitForTimeout` or any other hard wait.
- No edits to the spine. AD-3 and AD-7 describe the cached page as built: record both in `deferred-work.md` as spine drift (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Older copy at hand | Read at p.120, p.150 saved on Home; press while the new read is out | Page empty, then "150" when it arrives; focus and the text in Note stay | — |
| Back in the window | Open box read at p.120, p.150 saved in another tab; the window regains focus; press while the new read is out | Page empty, then "150" | — |
| Older copy, read fails | As the first row, `book` answers 500 | Page stays empty and can be typed in; the note saves | No message, as today |
| A later read fails | Open box read at p.120, then the read on focus answers 500; press | Page empty: the current page isn't known. A later read that answers fills it | No message |
| No read out | The latest read has answered; press | Page filled at once, as today | — |
| Page typed first | "42" typed before the page arrives | Page stays "42" | — |
| No Reading, older copy | The new read answers with no current Reading | Page stays empty; that is its one fill | — |

</frozen-after-approval>

## Code Map

- `frontend/src/api/views.ts`: `useOptionalBookView` returns `query.data`, the cached copy included. `CardNotesPage` is its only caller. `useFreshBookView` is the pattern for dialogs, but its `isFetchedAfterMount` doesn't cover a read on focus (probe 1). `createQueryClient` sets `retry: false` and refetches on window focus.
- `frontend/src/pages/CardNotesPage.tsx`: `scopedBook`, and the `initialPage` it gives `useCardNoteFlow`: `undefined` while the page isn't known, "" for a Book with no Reading.
- `frontend/src/lib/useCardNoteFlow.tsx`, `frontend/src/components/CardNotePanel.tsx`: the one late fill (item 129). No change of behavior expected.
- `frontend/e2e/open-box.spec.ts`: the new block at the end, and item 129's block before it.

## Tasks & Acceptance

**Execution:**
- [x] `frontend/src/api/views.ts` -- give no view while a read is out or after a failed one -- the fix.
- [x] `frontend/e2e/open-box.spec.ts` -- un-skip the three leaves, seen failing first, and replace the block's red-phase comment -- the red leaves.
- [x] `EXPERIENCE.md` and the comments named above -- say what Page waits for.
- [x] The two mutation probes, recorded here.
- [x] `deferred-work.md` -- two spine-drift entries (AD-3, AD-7), and a `resolved:` line on the ATDD entry of item 129 that this spec closes.

**Acceptance Criteria:**
- AC-1: Given a Book whose `book` view was read before its page moved on, when **Add card note** is pressed in its empty open box while the view is being read again, then Page is empty until the Book's current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.
- AC-2: Given an empty open box whose view has loaded, when the Book moves on in another tab, the window regains focus and **Add card note** is pressed before the view has been read again, then Page is empty until the current page has arrived, then fills with it.
- AC-3: Given the older view of AC-1, when the view can't be read again, then Page stays empty, can be typed in, and the note saves at the page typed.
- AC-4: Given each mutation probe, when its leaf runs, then it fails at the assertion about the changed behavior. With the edit reversed by hand, `git status` shows only this spec's changes.
- AC-5: Given the whole suite, when `npm run check` runs, then it passes, and every existing leaf passes unchanged.

### Review Findings

Code review, 2026-12-20, in a new session: five layers, 17 findings (none `high` or `medium`). Re-run in this session: with `isFetchedAfterMount` in place of `isFetching` (probe 1) only AC-2 failed; without `isError` (probe 2) AC-3 and the later-read leaf failed, each at a Page assertion, expected "", received "120". On the committed code the 21 "Add card note" leaves passed.

- [x] [Review][Patch] The header's exception names one hook, but `useFreshBookView` and `useFreshHomeView` drop the cached copy after a failed read too [frontend/src/api/views.ts:3]
- [x] [Review][Patch] The comment says the next answer fills Page if the user hasn't changed it, but not that the Book must still have no notes [frontend/src/pages/CardNotesPage.tsx:164]
- [x] [Review][Patch] The file header says "an old page never fills Page"; with no read out, the last answer does, even if the Book has moved on since [frontend/e2e/open-box.spec.ts:15]
- [x] [Review][Patch] Fields puts three conditions before the verb, and doesn't say plainly that Page stays empty after a failed read until a later one answers [EXPERIENCE.md:373]
- [x] [Review][Defer] Spine drift (AD-3), reconciled before the next epic [ARCHITECTURE-SPINE.md:91] — deferred: the code is right; already recorded by the build in `deferred-work.md`, checked and not repeated
- [x] [Review][Defer] Spine drift (AD-7), reconciled before the next epic [ARCHITECTURE-SPINE.md:169] — deferred: as above

Full check after the patches, 2026-12-20: `npm run check` (`caffeinate -i`) exit code 0: 3124 pytest, 541 unit and 1226 e2e tests passed, smoke ok.

**Rejected:**

- `low` (three layers: Blind, Edge, Verification Gap) The fill is lost when `card-notes` brings the Book's first note before `book` answers: true. The note can be much older than the press; only the press has to fall within the reads, with `card-notes` answering first. That is a short moment on a local server, Page can be typed, a save with Page empty is refused, and the fix needs the panel's open state in the page.
- `low` (Edge) A read that began before the page changed, joined by a mount or focus, counts as the latest: true (`onFocus` refetches with `cancelRefetch: false`). The change has to land within one local read, and the fix adds cancelling.
- `low` (Blind) `refetchOnMount: 'always'` isn't pinned: no default `staleTime` is set, so nothing goes wrong today, and AC-1's leaf would fail if one were. The option also wouldn't cover this hook when `enabled` turns on after the mount, which goes by staleness alone.
- `low` (Blind) No leaf in the new block checks that the late fill is silent: true, but the fill is item 129's unchanged code, and its leaf checks that (`open-box.spec.ts:341`).
- `low` (Auditor) "Page typed first" has no leaf with an older copy: the panel gets the same `undefined` as in item 129's AC-2 leaf. A candidate for `bmad-testarch-automate`.
- `low` (Blind) The ATDD checklist's "No leaf of their own" list is out of date: it records that step as it was, and the fix asked for edits this spec.
- `low` (Blind) The Auto Run Result counts five layers and the log names four: the fix edits this spec's build record.
- `low` (Blind) The two leaves the build added sit in the "(ATDD)" block: their titles carry no AC number, and the checklist names the three red-phase leaves.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **One way to do it:** in `useOptionalBookView`, return `undefined` when `query.isFetching || query.isError`, else `query.data`. The ATDD run tried this line: the three leaves, item 129's block and Story 14.3's leaves passed, three times each. A name or comment should then say that the hook gives only the latest read's answer.
- **Back in the window (AC-2)** isn't in the report that led to the decision. It is the same fault by another route: the panel fills from a copy while a newer read is out. The decision's words, "until the Book's current page has arrived", cover it.

### Mutation probes (build, 2026-12-20)

Run one at a time on `open-box.spec.ts` and `open-box-automate.spec.ts` with `-g "Add card note"` (19 leaves), with the SPA rebuilt by each run's global setup. Each edit was in `useOptionalBookView` (`frontend/src/api/views.ts`) and was reversed by hand; the file's checksum matched afterwards, and the 19 leaves passed again.

- **Red first:** AC-1, AC-2 and AC-3, un-skipped on the unfixed code, each failed at their first Page assertion: expected "", received "120".
- **Probe 1, a view counts once it has been read since the page opened** (`!query.isFetchedAfterMount` in place of `query.isFetching`): only AC-2 failed, at its first Page assertion, expected "", received "120".
- **Probe 2, a failed read gives the earlier copy** (without `|| query.isError`): only AC-3 failed, at its first Page assertion, expected "", received "120".
- **Two more leaves** (matrix audit, the build's parent run): "a later read that fails …" and "… a new read with no current Reading is the one fill …", in the same block. On the unfixed code all five leaves failed at their first Page assertion, expected "", received "120". With the two probes run again on the final test file, probe 1 failed only AC-2, and probe 2 failed AC-3 and the later-read leaf. The matrix row "Page typed first" is covered by item 129's AC-2 leaf.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-add-card-note-waits-for-the-current-page.md`
- E2E tests: `frontend/e2e/open-box.spec.ts`, three leaves, AC-1 to AC-3, skipped; the build un-skips them

## Review Triage Log

### 2026-12-20 — Review pass
- verdicts: 22 findings — high 0, medium 0, low 17, false 5, maybe-false 0
- findings:
  - `[low]` `[reject]` Blind: Page never fills when a note added elsewhere ends the empty view while the panel waits — true: `CardNotesPage` asks for the `book` view only while the Book has no notes. It needs another tab's first note and a press within the same read; Page can still be typed, and the fix adds state to the page. Item 129's reviews rejected it on the same grounds; this change widens it to a view that is being read again.
  - `[low]` `[patch]` Blind: EXPERIENCE.md's new words read as true for Home and Book detail too — true: both prefill from the view they show. Limited to the open box.
  - `[low]` `[defer]` Blind: the same fault stays on Book detail and Home, with no entry — true, read in `BookDetailPage.tsx:110` and `MainBookCard.tsx:95`. Older than this change, and the intent keeps both as they are. Entry added for Oleg to decide.
  - `[low]` `[patch]` Blind: the `resolved:` line says an earlier page never fills Page — true: with no read out, the latest answer fills it even if the Book has moved on since. Reworded to what the hook does.
  - `[low]` `[reject]` Blind: nothing reads the view again after a failed read until the window regains focus — true, and the spec's matrix asks for it ("A later read that answers fills it"; no message). Local reads rarely fail, and a read on the press is new behavior.
  - `[low]` `[patch]` Blind: the `views.ts` header says a failed background refetch keeps the last data — no longer true of this hook. The header names the exception.
  - `[low]` `[reject]` Blind: no unit test for the new rule — true, but five leaves fail without it, and each half has a leaf that fails when only that half is removed. Extracting a function for a one-line condition adds surface.
  - `[false]` `[reject]` Blind: "Page typed first" isn't tested with an older copy — the matrix row doesn't name an older copy, and item 129's AC-2 leaf covers what it says. With an older copy the panel gets the same `undefined`. The ATDD checklist lists that variant for `bmad-testarch-automate`.
  - `[false]` `[reject]` Blind: the probe record's 19 leaves should be 17 — the filter matches 18 in `open-box.spec.ts` without the two leaves added later (20 with them, counted in this run), plus 1 in `open-box-automate.spec.ts`: 19.
  - `[false]` `[reject]` Blind: stale or missing build status in the spec — the ATDD line records what that step delivered, and the check's result is written at Finalize.
  - `[low]` `[reject]` Edge: the fill is lost when `card-notes` brings a note before `book` answers — as the first Blind row.
  - `[low]` `[reject]` Edge: a read that began before the page changed, still out, counts as the latest — true: a mount or focus joins a read that is out. It needs the change to land between the server's answer and its arrival, or within one local read. Older than this change, and the fix cancels reads in every intent.
  - `[low]` `[reject]` Intent: AC-1's leaf doesn't assert that nothing is announced — the fill is item 129's, whose leaf asserts it, and the later-read leaf asserts silence here.
  - `[false]` `[reject]` Intent: AC-2's leaf sends `visibilitychange`, not `focus` — both events call the same `setFocused` in `queryClient.ts`, and this is how the suite models it everywhere.
  - `[low]` `[reject]` Intent: no leaf presses while the read is out and then has it fail, with an older copy — true. The panel gets `undefined` before and after, the case item 129's leaf runs without a copy. Left to `bmad-testarch-automate`.
  - `[low]` `[reject]` Intent: AC-3's leaf doesn't assert "no message" — the later-read leaf asserts it after the same failure. An existing leaf's assertions stay as they are.
  - `[low]` `[reject]` Intent: `toHaveValue` retries, so "filled at the press" is not shown — true of item 129's leaves. With no read out the value is in the panel's first render, as before.
  - `[false]` `[reject]` Intent: "Page typed first" runs uncached only — as the Blind row.
  - `[low]` `[reject]` Intent: a focus joins a read that is already out — as the second Edge row.
  - `[low]` `[reject]` Intent: the Book moves on elsewhere and nothing reads the view — true, and the matrix's "No read out" row asks for the fill at the press.
  - `[low]` `[defer]` Spine: AD-3 — spine drift, recorded by the build in `deferred-work.md`.
  - `[low]` `[defer]` Spine: AD-7 — spine drift, recorded by the build in `deferred-work.md`.

## Auto Run Result

Status: in-review

**Summary:** In an open box with no notes, **Add card note** no longer fills Page from an earlier copy of the `book` view. `useOptionalBookView` gives no view while a read is out or after one that failed, so the panel opens at once with Page empty, and the latest read's answer fills it once, as item 129 built it.

**Files changed:**
- `frontend/src/api/views.ts`: the fix, the hook's comment, and the exception in the file header.
- `frontend/src/pages/CardNotesPage.tsx`, `frontend/src/lib/useCardNoteFlow.tsx`: comments only.
- `frontend/e2e/open-box.spec.ts`: the three leaves un-skipped, two leaves added, the red-phase comment replaced.
- `EXPERIENCE.md`: Card note panel → Fields says when Page waits, in the open box.
- `deferred-work.md`: two spine-drift entries (AD-3, AD-7), the `resolved:` line on item 129's ATDD entry, and one new entry (Book detail and Home).

**Helpers:** none added. `readAgain` moved from item 129's block to the top of `open-box.spec.ts`, unchanged, so that both blocks use it.

**Review:** 22 findings from five layers, all `low` (17) or `false` (5).
- Patched: 3 `low`, all wording (`EXPERIENCE.md`, the `resolved:` line, the `views.ts` header).
- Deferred: 3 `low`. AD-3 and AD-7 spine drift, and the same fault on Book detail and Home, which Oleg decides.
- Rejected: 16, each with its reason in the Review Triage Log.
- Follow-up review: not recommended. No `high` or `medium` entry was patched.

**Verification:**
- `npm run check` on the final tree (`caffeinate -i`, exit code 0): 541 frontend unit tests, 3124 pytest tests with the coverage gates met, 1226 e2e tests, smoke ok. An earlier run was stopped partway, with no result, because a review patch was about to change `views.ts`.
- All five leaves failed on the unfixed code, and each probe failed the leaf it should (Design Notes, "Mutation probes"). After each edit was reversed by hand, the checksum of `views.ts` matched.
- `git status` showed only this spec's seven files. No existing assertion, title or seed changed.

**Residual risks:**
- If the Book gets its first note elsewhere before the view answers, the fill doesn't come. Page can still be typed. This now also holds while the view is being read again.
- A read that began before the page changed and is still out counts as the latest. It needs the change to land within one local read.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
