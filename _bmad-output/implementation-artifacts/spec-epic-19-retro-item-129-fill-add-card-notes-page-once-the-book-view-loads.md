---
title: 'Fill Add card note''s Page once the book view loads'
type: 'bugfix'
created: '2026-12-19'
status: 'done'
baseline_revision: '5419efb244937a802d08425fdbda936d11e91bec'
review_loop_iteration: 0
followup_review_recommended: false
deferred:
  - summary: >-
      Spine drift (AD-3), reconciled before the next epic: "An open form keeps the values it opened with, and AD-7's refetch doesn't change them" now has one exception.
    evidence: |-
      An Add card note panel opened in an open box before the `book` view has loaded takes its Page from the first view that arrives, once, unless the user has changed the field (`useCardNoteFlow.tsx`, `CardNotePanel.tsx`). The spec asks for exactly this, so the code is right. The rest of the sentence holds: a Page that is filled or typed isn't changed by a later refetch.
    location: >-
      ARCHITECTURE-SPINE.md:91
    severity: low
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-19-retro-2026-12-19.md'
  - '{project-root}/_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** This is Epic 19 retro item 129 (E19-C1; sprint item `epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads`). It is due before the next release.

A Book's open box with no notes has **Add card note**, which fills Page with the Book's current page. That page comes from the `book` view, which the open box requests only after its own view has loaded. The panel reads it once, when it opens. Pressed before the `book` view has arrived, Page is empty and stays empty. `open-box.spec.ts`, Story 14.3's AC-1 leaf, hits this in CI: it failed all three attempts on 2026-11-28, 2026-12-02 (the 2.5.0 release commit) and 2026-12-13.

**Approach:** Open the panel at once, as today. When the `book` view arrives while the panel is open, fill Page if the user hasn't changed it.

## Boundaries & Constraints

**Always:**
- The panel opens on the press, with focus on Note, whether or not the view has loaded.
- Page is filled once, by the first `book` view that arrives while the panel is open, and only if the user hasn't changed the field. A Page typed and then emptied counts as changed.
- The fill moves no focus, changes nothing in Note, and announces nothing.
- A Page that was filled when the panel opened, or by that one fill, doesn't change again while the panel is open.
- Tell "not loaded yet" apart from "loaded, and the Book has no Reading". For a Book with no Reading, Page stays empty, and that counts as its one fill.
- Home's and Book detail's **Add card note** behave as today. Both have their Book before the button shows.
- Edit mode behaves as today.
- Update the comments that say Page is read when the panel opens: `useCardNoteFlow.tsx`'s head comment and its `initialPage` option, `CardNotePanel.tsx`'s `initialPage` prop, and `CardNotesPage.tsx`'s docstring.
- Mutation probes, each an edit reversed by hand, with no git command (AGENTS.md "Story pipeline", Epic 8 retro item 64). Run one at a time, with the SPA rebuilt, and record each edit and its result here:
  1. The fill ignores whether the user changed Page. AC-2 fails.
  2. Page follows the view for as long as the panel is open and the field is unchanged. AC-3 fails.
- Format only the files you change, with the project's pinned tools.

**Never:**
- Don't hold back the panel, or disable **Add card note**, until the view loads. A view that fails to load would then block adding a note.
- No loading state or message in the panel.
- Don't change an assertion, a title or a seed in an existing leaf. Story 14.3's AC-1 leaf must pass as it is.
- Don't fix the old page shown from a cached `book` view (`deferred-work.md`, "Deferred from: ATDD of spec-epic-19-retro-item-129"). Oleg decides on that one.
- No change under `backend/`. No `page.waitForTimeout` or any other hard wait.
- No edits to the spine or `README.md`. Spine drift goes to `deferred-work.md` (AGENTS.md → Architecture spine).
- Only desktop Chrome is in scope (AGENTS.md → Supported browser).

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| View already loaded | Main at p.120, no notes; press | Page "120" on open, as today | — |
| Pressed first | Same, the `book` view still out | Page empty, then "120" when it arrives; focus and the text in Note stay | — |
| Page typed first | "42" typed before the view arrives | Page stays "42" | — |
| Page typed and emptied | Emptied before the view arrives | Page stays empty | — |
| No Reading | The view arrives with no current Reading | Page stays empty | — |
| View fails to load | `book` answers 500 | Page stays empty and can be typed in; the note saves | No message, as today |
| Saved before the view arrives | Page empty, **Save note** | Refused, "Page is required."; the view then fills the unchanged Page, and the message stays until the next save, as it does while typing | The 422 path, unchanged |
| Book moves on elsewhere | Page filled "120"; another tab saves p.150; the view is read again | Page stays "120"; the next opening has "150" | — |

</frozen-after-approval>

## Code Map

- `frontend/src/pages/CardNotesPage.tsx`: `scopedBook` (`useOptionalBookView`, `undefined` until loaded or on a failed load, `null` when the Book is gone) and the `initialPage` it gives `useCardNoteFlow`. `notePrefill(scopedBook?.currentReading?.currentPage ?? null)` gives "" both while loading and with no Reading.
- `frontend/src/lib/useCardNoteFlow.tsx`: `open` copies `initialPage` into `opened`, so a later value never reaches the panel.
- `frontend/src/components/CardNotePanel.tsx`: `page` is `useState(initialPage)`, and `setPage` runs only from the field's `onChange`.
- `frontend/src/lib/cardNotes.ts`: `notePrefill`.
- `frontend/src/components/MainBookCard.tsx`, `frontend/src/pages/BookDetailPage.tsx`: the flow's other two callers.
- `frontend/e2e/open-box.spec.ts`: the new block at the end, and Story 14.3's AC-1 leaf, which fails in CI.
- Leaves that read the same prefill: `add-card-note.spec.ts`, `card-notes.spec.ts` (both AC-5 leaves on the empty scoped view), `card-note-add-another*.spec.ts`, `card-note-keyboard-save-automate.spec.ts`.

## Tasks & Acceptance

**Execution:**
- [x] `CardNotesPage.tsx`, `useCardNoteFlow.tsx`, `CardNotePanel.tsx` -- fill an unchanged Page when the view arrives -- the fix.
- [x] `frontend/e2e/open-box.spec.ts` -- un-skip AC-1, seen failing first, and replace its red-phase comment -- the red leaf.
- [x] The two mutation probes, recorded here -- AC-2 and AC-3 pass before the fix, so only a probe shows they catch anything.

**Acceptance Criteria:**
- AC-1: Given an open box with no notes whose `book` view hasn't loaded, when **Add card note** is pressed and the view then arrives, then Page goes from empty to the Book's current page, focus and the text in Note stay, and the note saves at that page.
- AC-2: Given the same press, when Page is typed, or typed and emptied, before the view arrives, then it stays as the user left it.
- AC-3: Given a Page already filled, when the Book's page changes in another tab and the view is read again, then Page stays as it was, and the next opening has the new page.
- AC-4: Given each mutation probe, when its leaf runs, then it fails at the assertion about the changed behavior. With the edit reversed by hand, `git status` shows only this spec's changes.
- AC-5: Given the whole suite, when `npm run check` runs, then it passes, and every existing leaf passes unchanged.

### Review Findings

`bmad-code-review`, 2026-12-20, a new session, on `38c16f5..5e45397`. Layers: Blind Hunter (B1 to B11), Edge Case Hunter (E1 to E6), Verification Gap (V1 to V3), Acceptance Auditor (A1 to A6), Spine Check (S1, S2); none failed. 28 findings: 18 in eight patches, 2 deferred, 8 rejected.

- [x] [Review][Patch] Medium. After a refused early save, a filled Page takes focus without being selected, so typing 42 gives "12042". The layout effect selects only when Page has focus as the fill arrives, and `save()` moves focus there later. On the follow-up risk; probed: 5 of 6 runs gave "12042", with the `book` view answering last and with `card-notes` answering last. The refused-save leaf checks neither focus nor typing (B1, B2, E1, E4, E5, A1) [frontend/src/components/CardNotePanel.tsx:167]
- [x] [Review][Patch] Medium. No leaf has the view arrive after the press for a Book with no Reading, so a fill that skips an empty prefill, and takes a later page, would pass. The code is right (probed) (V1, A2) [frontend/e2e/open-box.spec.ts:423]
- [x] [Review][Patch] Medium. No leaf shows that a half-typed Page keeps its caret when the view arrives, so an effect that selects it would pass: "4", the view, "2" would give "2". The code is right (probed) (V2) [frontend/e2e/open-box.spec.ts:269]
- [x] [Review][Patch] Low. The failed-view leaf's "no message" check can't see one: opening the panel empties the regions, and an announcement waits 100 ms. No leaf has the view fail while the panel is open. The code is right (probed) (V3, B4, B5, E3) [frontend/e2e/open-box.spec.ts:350]
- [x] [Review][Patch] Low. The focused-Page leaf doesn't check that Page is empty before the release, so it would pass with no late fill at all: Tab selects a Page that is already filled (B3) [frontend/e2e/open-box.spec.ts:403]
- [x] [Review][Patch] Low. EXPERIENCE.md → Card note panel doesn't say that a late fill is selected when Page has focus (B6, A6) [EXPERIENCE.md:373]
- [x] [Review][Patch] Low. EXPERIENCE.md's "Use" line and surface table leave out the open box with no notes, the only opener where the late fill can happen (B7) [EXPERIENCE.md:369, :72]
- [x] [Review][Patch] Low. `CardNotePanel`'s head comment still says only "Page (prefilled by the opener)" (B8) [frontend/src/components/CardNotePanel.tsx:50]
- [x] [Review][Defer] Low. Spine drift (AD-3): an open form keeps the values it opened with (S1) [ARCHITECTURE-SPINE.md:91] — deferred: already in `deferred-work.md` from the build's review.
- [x] [Review][Defer] Low. Spine drift (AD-7): "Dialogs read fresh views" doesn't say that the Card note panel opens without waiting and keeps the first page it knows, a cached one included (S2) [ARCHITECTURE-SPINE.md:169] — deferred: the code follows this spec; reconciled before the next epic.

Follow-up risk: the layout effect in `CardNotePanel.tsx` that selects a late fill; covered by `open-box.spec.ts:436` (existing, failed with the effect's select removed). What the effect missed, a fill that comes before a refusal moves focus to Page, is covered by `open-box.spec.ts:460` (added, failed with the new select removed).

Mutation runs after the patches, 2026-12-20, one at a time on the item 129 block, each edit reversed and the files' checksums matched:
- No select after a refusal: both leaves at `:460` failed, "12042". A select there that ignores whether the user changed Page: `:486` failed, "2".
- No select in the layout effect: `:436` failed, and `:460` with the `book` view last. An effect that ignores whether the user changed Page: `:486` and `:509` failed, "2".
- A late empty prefill skipped: `:529` failed, "30". A failed `book` view that announces: `:378` failed.
- Probe 1: AC-2 failed, expected "42", received "120", with four more leaves. Probe 1b: AC-2 failed, expected "", received "120". Probe 2: both AC-3 leaves failed, expected "120", received "150", and both no-Reading leaves.

Full check after the patches, 2026-12-20: `caffeinate -i npm run check` from the repo root, exit 0 — pytest 3,112 passed, unit 541 passed, e2e 1,220 passed, smoke ok.

Rejected:
- `low` The matrix row "Saved before the view arrives" has the message first and the fill second, but with the view still out the fill comes first (A3) — true, and already under Residual risks. The end state is the same, the row's order does happen after a failed read, and the fix edits this spec.
- `low` The fill is lost when another tab adds the Book's first note before the view arrives (A4, E2, E6) — true: the page stops reading the `book` view once it has notes. It needs another tab's note in that short moment, Page can still be typed, and the fix adds state to the page.
- `low` The probe record says the probes were run again, but probes 1 and 1b weren't (A5) — the fix edits this spec. This review ran both again on the final code, below.
- `false` The deleted-Book case (`null`) isn't stated (B9) — `useOptionalBookView`'s comment states it, and a deleted Book's page becomes the not-found page, so its empty Page harms nothing.
- `low` The Auto Run Result says "two medium entries", where the log has six medium findings (B10) — the fix edits this spec.
- `low` Nothing below e2e tests "the first known value, once", and the rule is split over two files (B11) — only `useCardNoteFlow` renders the panel, the prop's comment states the contract, and AC-3's leaves fail without it. A latch in the panel would add state for an opener that doesn't exist.

## Design Notes

- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **One way to do it:** `CardNotesPage` passes `undefined` while the view hasn't loaded. The flow keeps the first value that isn't `undefined`, from the press or after it. The panel keeps `page` as `null` until the field changes, and shows the prefill while it is `null`.
- **Why fill and not wait:** the retro allowed either. Waiting makes the button seem dead for a moment, and dead for good when the view can't be loaded.
- **The CI proof comes with the next push.** Locally Story 14.3's AC-1 leaf already passes, because the view arrives before the press. AC-1 here makes the same race certain.

### Mutation probes (build, 2026-12-19)

Run one at a time on `open-box.spec.ts -g "retro item 129"`, with the SPA rebuilt by each run's global setup. Each edit was reversed by hand, and the files' checksums matched afterwards.

- **Red first:** AC-1, un-skipped on the unfixed code, failed at its Page assertion: Page expected "120", received "". AC-2 and AC-3 passed.
- **Probe 1, the fill ignores whether the user changed Page** (`CardNotePanel.tsx`: when `initialPage` changes to a known value, `setTypedPage(initialPage)`): AC-2 failed at its Page assertion, expected "42", received "120". AC-1 and AC-3 passed.
- **Probe 1b, extra, an emptied Page counts as unchanged** (`CardNotePanel.tsx`: `typedPage || (initialPage ?? '')`): AC-2 failed at the same assertion in its second round, expected "", received "120". Probe 1 stops in the first round, so it doesn't show this one.
- **Probe 2, Page follows the view while unchanged** (`useCardNoteFlow.tsx`: `opened.initialPage !== initialPage` in place of `opened.initialPage === undefined`): AC-3 failed at the Page assertion after the view is read again, expected "120", received "150". AC-1 and AC-2 passed.

Run again after the review's patches, on the final leaves:

- **Probe 2 again, the same edit:** three leaves failed, each at the Page assertion after the view is read again: AC-3 (a Page already filled) and AC-3 (a Page filled after the press), expected "120", received "150"; and the Book with no Reading, expected "", received "30". The other leaves passed.
- **Probe 3, a loaded Book with no Reading gives `undefined`** (`CardNotesPage.tsx`): the no-Reading leaf failed, expected "", received "30".
- **Probe 4, no selection on a late fill** (`CardNotePanel.tsx`, without the layout effect): the focused-Page leaf failed, expected "42", received "12042".
- **Probe 5, the fill announces** (a temporary `announce('status', …)`): the filled-after-the-press leaf failed at its `status` assertion.

### ATDD Artifacts

- Checklist: `_bmad-output/test-artifacts/atdd-checklist-epic-19-retro-item-129-fill-add-card-notes-page-once-the-book-view-loads.md`
- E2E tests: `frontend/e2e/open-box.spec.ts`, three leaves: AC-1, AC-2 and AC-3; the build un-skipped AC-1 and added six leaves to the same block

## Review Triage Log

### 2026-12-20 — Review pass

- verdicts: 26 findings — high 0, medium 6, low 19, false 1, maybe-false 0
- findings:
  - `[medium]` `[patch]` Blind: a fill that arrives while Page has focus mangles the number being typed — A probe typed 42 after the fill and got "12042"; before this change it gave "42". `CardNotePanel.tsx` now selects the filled text when Page has focus. New leaf, seen failing without it.
  - `[low]` `[reject]` Blind: "Page is required." can show on a Page that reads "120" — The intent's matrix asks for it: the message stays until the next save. Hiding it would add a branch against that row.
  - `[low]` `[patch]` Blind: the refused-save leaf's title claims the message is kept through the fill — The message appears only after the release. Retitled to what happens.
  - `[low]` `[reject]` Blind: a save sent while the view is out keeps the panel busy until it answers — True, but `sendIntent` has always waited for the active views (`api/intents.ts`). It needs a slow `book` view, unlikely on a local server, and the fix would change how every intent ends.
  - `[medium]` `[patch]` Blind: no test would catch losing "not loaded" versus "loaded with no Reading" — The Emma leaf sees "" in both cases. New leaf, seen failing under probe 3.
  - `[low]` `[reject]` Blind: the fill is lost if the Book gets its first note elsewhere while the panel waits — True: the page stops reading the `book` view once it has notes. It needs another tab's note in the moment before the view arrives; Page can still be typed, and the fix adds state to the page.
  - `[false]` `[reject]` Blind: the late prefill isn't checked against the Book it is for — `CardNotesBody` is keyed by `location.key`, so its Book can't change under an open panel, and the other two callers never pass `undefined`.
  - `[low]` `[patch]` Blind: the panel's prop comment doesn't say the opener must hold the value steady — Comment added.
  - `[low]` `[patch]` Blind: recovery after a failed view is untested — New leaf: the view fails, then loads, and fills Page.
  - `[low]` `[reject]` Blind: the spec's test and probe record doesn't match the diff — The fix edits this spec. The probes were run again on the final leaves and are recorded above.
  - `[low]` `[reject]` Blind: the spec has no evidence for AC-5 — The fix edits this spec. The check's result is under Auto Run Result.
  - `[low]` `[patch]` Blind: the steps that read the view again are copied between leaves — Local helper `readAgain`, used by the build's leaves. The red-phase leaves stay as they were.
  - `[low]` `[patch]` Blind: EXPERIENCE.md doesn't describe the late fill — One sentence added to Card note panel, Fields.
  - `[medium]` `[patch]` Edge: typing in a focused Page after the fill gives 12042 — The first row's defect and fix.
  - `[low]` `[reject]` Edge: the fill is lost when another tab's note arrives first — As the Blind row on the same point.
  - `[low]` `[reject]` Edge: an older cached view counts as the first known value — It predates this change, the intent excludes it, and it is already in `deferred-work.md` for Oleg to decide.
  - `[low]` `[reject]` Edge: Page shows "120" with "Page is required." until the next save — As the Blind row on the same point: the matrix asks for it.
  - `[medium]` `[patch]` Verification gap: "loaded, with no Reading" as Page's one fill is not covered — Filed as a regression gap; the new no-Reading leaf covers it.
  - `[low]` `[patch]` Intent: the "Saved before the view arrives" row's order isn't the one shown, and no leaf shows a visible message surviving the fill — With the view held, the fill comes first, because `sendIntent` waits for it. The row's order happens after a failed read, which the new recovery leaf shows.
  - `[medium]` `[patch]` Intent: "No Reading counts as its one fill" is implemented but not observed — The new no-Reading leaf.
  - `[low]` `[patch]` Intent: "announces nothing" isn't asserted at the fill — The filled-after-the-press leaf now expects `status` and `alert` empty once an announcement's delay has passed.
  - `[medium]` `[patch]` Intent: the fill is checked with focus on Note only — The focused-Page leaf; this gap hid the first row's defect.
  - `[low]` `[reject]` Intent: the probe record names only AC-1 to AC-3 — The fix edits this spec. Run again and recorded above.
  - `[low]` `[patch]` Intent: two leaves are labeled AC-1, which covers neither — Label removed.
  - `[low]` `[reject]` Intent: AC-5 and the CI symptom aren't evidenced in the diff — The check is under Auto Run Result. The CI proof comes with the next push, as the Design Notes say.
  - `[low]` `[defer]` Spine: AD-3 says an open form keeps the values it opened with — Spine drift: the code follows the spec. In `deferred-work.md`.

## Auto Run Result

Status: in-review

**What changed.** In an open box with no notes, **Add card note** still opens its panel at once. When the Book's `book` view arrives after the press, it fills Page, once, unless the user has changed the field. If Page has focus at that moment, the filled number is selected, so typing replaces it.

**Files.**
- `frontend/src/pages/CardNotesPage.tsx`: gives no prefill until the view has loaded, unlike a loaded Book with no Reading, whose prefill is empty.
- `frontend/src/lib/useCardNoteFlow.tsx`: keeps the first known prefill, from the press or after it.
- `frontend/src/components/CardNotePanel.tsx`: shows the prefill until Page is changed, and selects a late one when Page has focus.
- `frontend/e2e/open-box.spec.ts`: AC-1 un-skipped, and six leaves added.
- `EXPERIENCE.md`: one sentence on the late fill, in Card note panel, Fields.
- `deferred-work.md`: one spine-drift entry.

**Review.** Five layers, 26 findings: medium 6, low 19, false 1. Fourteen were patched as nine fixes (medium 2, low 7), one was deferred (spine drift, AD-3), and eleven were rejected. Each has its reason in the Review Triage Log.

**Follow-up review recommended:** true. Two medium entries were patched. The risk to look at is the layout effect in `CardNotePanel.tsx` that selects a late fill: it was written after the review, so no review layer has read it. A leaf covers it and was seen failing without it.

**Verification.**
- Before the review's patches, `npm run check` passed: 3,112 backend, 541 unit and 1,211 browser tests.
- After them it was run whole again, and passed (exit 0): 3,112 backend, 541 unit and 1,214 browser tests, none skipped, coverage gates and smoke ok. Story 14.3's AC-1 leaf passed unchanged.
- Every matrix row has a test that ran and passed. Two of them, the failed view and the early save, had none before this build.
- The mutation probes are recorded in the Design Notes. The "view can't be loaded", refused-save and "loads after a failed read" leaves had no mutation run against them.

**Helpers added:** `readAgain`, local to the item 129 block in `open-box.spec.ts`: it makes the page read the `book` view again and waits for the answer. The existing `refocus` (`sequence-bar.ts`) waits for Home's views.

**Residual risks.**
- With the view still out, a refused early save shows "Page is required." only once the view has answered, so under a Page that already reads the Book's page. The matrix describes the message first; that order happens only after a failed read. The end state is the same.
- If the Book gets its first note in another tab before the view arrives, the fill doesn't come. Page can still be typed.
- The CI proof for Story 14.3's AC-1 leaf comes with the next push.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
