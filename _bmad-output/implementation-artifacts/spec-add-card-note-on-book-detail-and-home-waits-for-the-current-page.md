---
title: 'Add card note on Book detail and Home waits for the current page before it fills Page'
type: 'bugfix'
created: '2026-12-20'
status: 'done'
baseline_revision: '90e375a47921fafecff09c0d3d43ff3f7c5ab4a7'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-3), reconciled before the next epic: the one field that can be filled after a form opens can come from the home view too, and only for the Book the panel was opened for.
    evidence: |-
      Found by the build and by the spine check. The spec asks for it, so the code is right. Recorded in deferred-work.md under "Deferred from: build-auto of spec-add-card-note-on-book-detail-and-home-waits-for-the-current-page".
    location: >-
      ARCHITECTURE-SPINE.md:91
    severity: low
  - summary: >-
      Spine drift (AD-7), reconciled before the next epic: "Dialogs read fresh views" says that the Add card note panel can keep a page from a cached `book` view; no opener gives it one any more while a read is out or after a failed one.
    evidence: |-
      Found by the build and by the spine check. The spec asks for it, so the code is right. Recorded in the same section of deferred-work.md.
    location: >-
      ARCHITECTURE-SPINE.md:169
    severity: low
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-add-card-note-waits-for-the-current-page.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** On Book detail and Home, **Add card note** can fill Page with an old page. Both show the view they already have while the app reads it again, and give its page to the panel, which keeps it. Example: Book detail is opened at p.120, p.150 is saved on Home, then Book detail is opened again and **Add card note** is pressed before the view has been read again. Page says "120" and stays "120", and the note is saved at the wrong page. The same happens on Home after the Book moves on in another tab. The open box had this fault and no longer does (`deferred-work.md`, "Deferred from: build-auto review of spec-add-card-note-waits-for-the-current-page").

**Approach:** Oleg, 2026-12-20: finish the deferred work before the 2.6.0 release, so fix it with the open box's rule. The panel still opens at once, but Page stays empty until the Book's current page has arrived, then fills once unless the user has changed it.

## Boundaries & Constraints

**Always:**
- The page counts as arrived only when the latest read of the opener's view (`book` on Book detail, `home` on Home) has answered. While a read is out, or after one that failed, the opener gives the panel no page. That holds for every read: the one on opening the page, the one when the window regains focus, and the one after an intent.
- A late page fills Page only if it belongs to the Book the panel was opened for. Home's Main book can change while the panel is open, and the panel stays open then. The open box and Book detail can't change Book under an open panel, so nothing changes there.
- Everything the open box's fill does holds here too: the panel opens on the press with focus on Note; one fill; a filled Page doesn't change again while the panel is open; a Book with no Reading leaves Page empty, and that is its one fill; a fill while Page has focus is selected; nothing is announced and focus doesn't move.
- When no read is out and the last one answered, Page is filled at the press, as today.
- The pages themselves still show the view they have while it is read again. Only the panel's Page waits.
- The open box and edit mode behave as today.
- EXPERIENCE.md → Card note panel → Fields gives the waiting rule for the open box only: make it the rule for every **Add card note**. Update the comments that describe the prefill where they are no longer true: `useCardNoteFlow.tsx`, `CardNotePanel.tsx`, `MainBookCard.tsx`, `BookDetailPage.tsx`.
- Mutation probes, each an edit reversed by hand, with no git command (AGENTS.md "Story pipeline"). Run one at a time, with the SPA rebuilt, and record each edit and its result here:
  1. The late fill doesn't check the Book. AC-5 fails with Dune's "77".
  2. A failed read gives the copy from before it. AC-3 and AC-4 fail.
  3. A read that is out doesn't count. AC-1, AC-2 and AC-5 fail.
- Format only the files you change, with the project's pinned tools.

**Never:**
- Don't hold back the panel, or disable **Add card note**, until the view has been read.
- No loading state or message in the panel or on the page.
- Don't change an assertion, a title or a seed in an existing leaf.
- No change under `backend/`. No `page.waitForTimeout` or any other hard wait.
- No edits to the spine. If AD-3 or AD-7 no longer describes the code, record it in `deferred-work.md` as spine drift (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Book detail, older copy | Read at p.120, p.150 saved on Home; press while the new read is out | Page empty, then "150" when it arrives; focus and the text in Note stay | — |
| Home, back in the window | Home read at p.120, p.150 saved in another tab; press while the new read is out | Page empty, then "150" | — |
| The read fails, either page | As above, the view answers 500 | Page stays empty and can be typed in; the note saves | No message, as in the open box |
| A later read answers | Panel open after a failed read; the next read answers | Page fills, unless the user has changed it | — |
| Another Main book | Panel open on Home; the read answers with another Main book, or none | Page stays empty; the note saves to the Book it was opened for | — |
| No read out | The latest read has answered; press | Page filled at once, as today | — |
| Page typed first | "42" typed before the page arrives | Page stays "42" | — |

</frozen-after-approval>

## Code Map

- `frontend/src/pages/BookDetailPage.tsx`: `useBookView` already gives `fetching` and `fetchFailed`; `BookDetail` gets only `view.data`, and gives its page to `useCardNoteFlow`. It is keyed by the Book's id.
- `frontend/src/pages/HomePage.tsx`, `frontend/src/components/MainBookCard.tsx`: the card gives `book.currentPage` to `useCardNoteFlow`. It renders the panel in both of its branches, so a refetch that changes or empties the card keeps it open.
- `frontend/src/api/views.ts`: `useHomeView` gives no `fetching` or failure. `useHomeViewFetchedAfterMount` doesn't cover a read on focus.
- `frontend/src/lib/useCardNoteFlow.tsx`: the one late fill, which doesn't compare `opened.bookId` with the opener's `bookId`.
- `frontend/e2e/add-card-note.spec.ts`: the new block at the end. `frontend/e2e/open-box-current-page.ts`: `cacheOldPage`, `BOOK_VIEW`.

## Tasks & Acceptance

**Execution:**
- [x] `views.ts`, `HomePage.tsx`, `MainBookCard.tsx`, `BookDetailPage.tsx` -- give the panel no page while a read is out or after a failed one -- the fix.
- [x] `useCardNoteFlow.tsx` -- a late page fills only the Book the panel was opened for.
- [x] `frontend/e2e/add-card-note.spec.ts` -- un-skip the five leaves, seen failing first, and replace the block's red-phase comment.
- [x] `EXPERIENCE.md` and the comments named above -- say what Page waits for.
- [x] The three mutation probes, recorded here.
- [x] `deferred-work.md` -- a `resolved:` line on the entry this spec closes, and any spine drift.

**Acceptance Criteria:**
- AC-1: Given a Book whose `book` view was read before its page moved on, when **Add card note** is pressed on Book detail while the view is being read again, then Page is empty until the Book's current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.
- AC-2: Given Home with a Main book, when the Book moves on in another tab, the window regains focus and **Add card note** is pressed before Home has been read again, then Page is empty until the current page has arrived, then fills with it, focus and the text in Note stay, and the note saves at that page.
- AC-3: Given the older view of AC-1, when the view can't be read again, then Page on Book detail stays empty, can be typed in, and the note saves at the page typed.
- AC-4: Given Home after the Book has moved on in another tab, when Home can't be read again, then Page stays empty, can be typed in, and the note saves at the page typed.
- AC-5: Given the panel opened on Home while Home is being read again, when the answer has another Main book, then that Book's page never fills Page, and the note saves to the Book the panel was opened for.
- AC-6: Given each mutation probe, when its leaves run, then they fail at the assertion about the changed behavior. With the edit reversed by hand, `git status` shows only this spec's changes.
- AC-7: Given the whole suite, when `npm run check` runs, then it passes, and every existing leaf passes unchanged.

### Review Findings

Code review, 2026-12-20, in a new session: five layers, 20 findings (none `high` or `medium`). Re-run in this session on the block's nine leaves, each edit reversed by hand and the checksums matching: without the Book check (probe 1) AC-5 (expected "", received "77") and the no-Main-book leaf (expected "120", received "") failed; with a failed read counted (probe 2) AC-3, AC-4 and the later-read leaf failed; with a read that is out ignored (probe 3) AC-1, AC-2, AC-5, the typed-page leaf and the no-Main-book leaf failed, probes 2 and 3 each with expected "", received "120". On the committed code the nine leaves passed, before the probes and after them.

- [x] [Review][Patch] Fields says that an earlier page "doesn't count, even when it is the one on screen", but with no read out the page on screen does fill Page, even if the Book has moved on since or a save is still out: say when the page counts [EXPERIENCE.md:373]
- [x] [Review][Patch] The comment says that the next read that succeeds fills Page if the Book is still the Main book; the panel also waits through reads with another Main book, or none, and fills when its Book is Main again [frontend/src/components/MainBookCard.tsx:52]
- [x] [Review][Patch] Two rewritten comments are badly wrapped: one line runs past the rest, others are cut short [frontend/src/pages/BookDetailPage.tsx:423, frontend/src/components/MainBookCard.tsx:54]
- [x] [Review][Defer] Spine drift (AD-3), reconciled before the next epic [ARCHITECTURE-SPINE.md:91] — deferred: the code is right; already recorded by the build in `deferred-work.md`, checked and not repeated
- [x] [Review][Defer] Spine drift (AD-7), reconciled before the next epic [ARCHITECTURE-SPINE.md:169] — deferred: as above

Full check after the patches, 2026-12-20: `npm run check` (`caffeinate -i`) exit code 0: 3124 pytest, 541 unit and 1237 e2e tests passed, smoke ok.

**Rejected:**

- `low` (four layers: Blind, Edge, Verification Gap, Auditor) On Home, **Add card note** pressed after **Update** and before the save has answered takes the old page: true, read in the code (`sendIntent` reads the views again only after the answer). The press has to fall within one request to the local server, the matrix's "No read out" row asks for this fill, it is older than this change, and the fix needs a signal from the page field to the card. The wording it contradicts is the first patch.
- `low` (Edge) A read that began before that save answers while the panel waits, and its old page is the one fill: true, and narrower still: the read, the save and the press all have to overlap.
- `low` (Blind) When Home's Main book changes under the open panel, nothing in the panel names its Book: true. The Book has to change elsewhere while the panel is open, the panel never named its Book, and naming it is a design change.
- `false` (Blind) `CHANGELOG.md` has no entry: the changelog is filled in one pass before a release (`10c0e61`, `6baf425`), `scripts/changelog.sh draft` lists every `fix` commit since the last tag, and the release script refuses an empty `[Unreleased]`.
- `low` (Blind, Auditor) No leaf on these two pages for a filled Page that stays after a further read, a read that fails under the open panel, a late fill while Page has focus, a read after an intent, Home opened from a cached view, or Book detail on window focus: true. The first three run in the shared hook and panel, which `open-box.spec.ts` pins; the rest go through the one expression that each page's leaves pin. Candidates for `bmad-testarch-automate`.
- `low` (Blind) AC-5's leaf doesn't check where focus goes after the save: true. It goes to the card's button, as before this change. A candidate for `bmad-testarch-automate`.
- `low` (Blind) "The latest read answered" is written in three places: true. Each is one line, and each has a leaf that fails when either half is missing.
- `low` (Blind) `useHomeView` repeats the `home` query, and `upToDate` has no unit test: true. `useHomeViewFetchedAfterMount` repeats it too, and the probes show that the leaves catch each half.
- `false` (Blind) The block's title still ends in "(ATDD)": finished blocks keep it in this suite (`open-box.spec.ts:230`, `:596`), next to their "(automate)" ones.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **One way to do it:** `useHomeView` also says whether its data is the latest read's answer (`!isFetching && status === 'success'`). Each opener gives `undefined` when it isn't, else `notePrefill(…)`. The late fill in `useCardNoteFlow` also needs `opened.bookId === bookId`. The ATDD run tried this: the five leaves and the existing leaves around them passed.
- **Another Main book (AC-5)** isn't in the deferred entry. Today Page is filled at the press, so it can't take another Book's page. Waiting makes that possible: in the trial without the Book check, Page filled with Dune's "77" for a note on *The Left Hand of Darkness*.

### Mutation probes (build, 2026-12-20)

Run one at a time on `add-card-note.spec.ts` with `-g "Add card note waits"` (the five ATDD leaves, before the block had more), with the SPA rebuilt by each run's global setup. Each edit was reversed by hand, and the checksums of the five changed files in `frontend/src` that carry the behavior matched afterwards.

- **Red first:** the five leaves, un-skipped on the unfixed code, each failed at their first Page assertion: expected "", received "120".
- **Probe 1, the late fill doesn't check the Book** (`useCardNoteFlow.tsx`, without `opened.bookId === bookId`): only AC-5 failed, at its Page assertion after the card shows Dune: expected "", received "77".
- **Probe 2, a failed read gives the copy from before it** (`views.ts`, `upToDate: !query.isFetching`; `BookDetailPage.tsx`, `upToDate={!view.fetching}`): only AC-3 and AC-4 failed, each at their first Page assertion: expected "", received "120".
- **Probe 3, a read that is out doesn't count** (`views.ts`, `upToDate: query.status === 'success'`; `BookDetailPage.tsx`, `upToDate={!view.fetchFailed}`): only AC-1, AC-2 and AC-5 failed, each at their first Page assertion: expected "", received "120".
- **Leaves beyond the five from ATDD,** four, at the end of the block. On Home: a page typed before the current one arrives, a later read that answers after a failed one, and no Main book under the open panel until the Book is Main again. On Book detail: a Book with no Reading is the one fill. "No read out" is Story 5.1's AC-1 leaf.
- **Probes on those leaves, after the review:** probe 1 also fails the no-Main-book leaf (expected "120", received ""). Probe 3 fails the typed-page leaf (expected "", received "120"). Book detail giving `upToDate && current ? notePrefill(current.currentPage) : undefined` fails only the no-Reading leaf (expected "", received "30"). Each edit was reversed by hand and the checksums matched. The leaf for a later read has no probe of its own.
- **Run once from a throwaway file, since deleted,** and candidates for `bmad-testarch-automate`: the later read, the typed page and a fill while Page has focus, all on Book detail.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-add-card-note-on-book-detail-and-home-waits-for-the-current-page.md`
- E2E tests: `frontend/e2e/add-card-note.spec.ts`, five leaves, AC-1 to AC-5, un-skipped by the build, and the four leaves named above

## Review Triage Log

### 2026-12-20 — Review pass
- verdicts: 20 findings — high 0, medium 0, low 19, false 1, maybe-false 0
- findings:
  - `[low]` `[reject]` Blind: on Home, **Add card note** pressed after **Update** and before the save has answered still takes the old page — true: `sendIntent` (`intents.ts:40`) reads the views again only after the answer, so no read is out yet. The window is one request to the local server, it is older than this change, the matrix's "No read out" row asks for this fill, and closing it needs a second signal from `PageField` to the card.
  - `[false]` `[reject]` Blind: a late page can sit under "Page is required." — it can, and that is the behavior asked for: the open box's fill holds here too, and `open-box.spec.ts` "a book view that loads after a failed read fills Page, and "Page is required." stays" pins it.
  - `[low]` `[patch]` Blind: the "no Main book" leaf can't catch a missing Book check — true, no Main book gives "". The leaf now brings the Book back as Main and expects its page; it fails without the check.
  - `[low]` `[patch]` Blind: the "page typed" leaf passes on the unfixed code — true. It now asserts that Page is empty before the typing.
  - `[low]` `[patch]` Blind: Book detail has no committed leaf for rows that apply to it — the no-Reading leaf was added. AC-1 and AC-3 already pin Book detail's own expression; the other rows run in the shared hook and panel and are candidates for automate.
  - `[low]` `[reject]` Blind: "the latest read answered" is written in three hooks or pages — true. Each is one line over a different hook's fields, and each has a leaf that fails when it is wrong, so a shared helper isn't worth its surface.
  - `[low]` `[patch]` Blind: in EXPERIENCE.md "If Page has focus then" follows the wrong sentence — true. The Home sentence now comes after it.
  - `[low]` `[patch]` Blind: EXPERIENCE.md doesn't say what happens with no Main book — true. The sentence now says "another Main book, or none".
  - `[low]` `[reject]` Blind: `useHomeView` now renders its callers when a read starts and ends — true, two more renders per read, with nothing a user can see; `HomePage`'s effect on `view` already ran on every render, since the view state is a new object each time.
  - `[low]` `[patch]` Blind: comments out of date or imprecise — the `views.ts` header and "the next answer fills it" were corrected. The parts about this spec's own text are not findings on the change; the probe record was brought up to date with the new probes.
  - `[low]` `[reject]` Edge: **Add card note** pressed while `update-page` is out — as the first row.
  - `[low]` `[patch]` Verification: nothing committed protects "no Reading" as the one fill on Book detail — the reviewer suggested leaving it to automate. The leaf was one twin of an existing one, so it was added now.
  - `[low]` `[patch]` Verification: EXPERIENCE.md, "then" — as above.
  - `[low]` `[reject]` Intent: the rule as stated doesn't cover a save that is out — as the first row.
  - `[low]` `[reject]` Intent: no leaf on these pages for a read that fails under the open panel, a read after an intent, one fill, or a fill under focus — true. All four run in the shared hook and panel, which the open box's leaves pin. Candidates for automate.
  - `[low]` `[patch]` Intent: the "no Main book" leaf doesn't exercise the Book check — as above.
  - `[low]` `[reject]` Intent: the probe record covers only the five ATDD leaves — its fix is to this spec; the record now has the new probes too.
  - `[low]` `[patch]` Intent: EXPERIENCE.md, "then" — as above.
  - `[low]` `[defer]` Spine: AD-3 — spine drift, recorded by the build in `deferred-work.md`, checked and not repeated.
  - `[low]` `[defer]` Spine: AD-7 — spine drift, recorded by the build in `deferred-work.md`, checked and not repeated.

## Auto Run Result

Status: in-review

**Summary:** on Book detail and Home, **Add card note** no longer fills Page with an old page. The panel opens at once, Page stays empty while the page's view is being read or after a read that failed, and the next read that succeeds fills it once. On Home a late page fills Page only if it is the page of the Book the panel was opened for.

**Files changed:**
- `frontend/src/api/views.ts`: `useHomeView` also gives `upToDate`; header comment.
- `frontend/src/pages/HomePage.tsx`, `frontend/src/components/MainBookCard.tsx`: Home gives the panel no page while `upToDate` is false.
- `frontend/src/pages/BookDetailPage.tsx`: the same for Book detail.
- `frontend/src/lib/useCardNoteFlow.tsx`: the late fill needs the same Book.
- `frontend/src/components/CardNotePanel.tsx`, `frontend/e2e/open-box-current-page.ts`: comments only.
- `frontend/e2e/add-card-note.spec.ts`: the five ATDD leaves un-skipped, and four more.
- `EXPERIENCE.md`: the waiting rule covers every **Add card note**, and what happens when Home's Main book changes.
- `deferred-work.md`: the entry this spec closes, and two spine-drift entries.

**Review:** 20 findings from five layers.
- Patched: 6 entries, all `low` (EXPERIENCE.md's sentence order and "or none", comments, two leaves made stronger, one leaf added).
- Deferred: 2 `low`, AD-3 and AD-7 spine drift.
- Rejected: the rows above marked `[reject]`, each with its reason.
- Follow-up review recommended: no. Patched by verdict: high 0, medium 0.

**Test helpers added:** none in a shared module. `openFromHome` and `startReadingAgain` are the ATDD step's, local to the block.

**Verification:**
- Full `npm run check` before the patches: exit code 0; 3,124 backend and 1,236 e2e tests passed.
- Full `npm run check` after the patches: exit code 0; 3,124 backend and 1,237 e2e tests passed. Only this spec changed after it.
- The probes above.

**Residual risks:**
- A page saved on Home and **Add card note** pressed before the save has answered still gives the old page (the triage log's first row).
- With no read out, a change made in another tab isn't known until this window reads again, as the spec says.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
