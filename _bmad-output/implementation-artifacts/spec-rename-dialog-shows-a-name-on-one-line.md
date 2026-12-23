---
title: 'The Rename dialog shows a sequence name on one line'
type: 'bugfix'
created: '2026-12-23'
status: 'done'
baseline_revision: 'ecd9b82b935c19dbccc6a4c1b861e9a349359d59'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/_bmad-output/implementation-artifacts/spec-19-4-build-a-sequence-with-an-agent.md'
  - '{project-root}/AGENTS.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** Deferred from the automate run of Story 19.4 (`deferred-work.md`, 2026-12-19, severity low). An agent can store a sequence name with line breaks, such as "Systems\n\nand services". Its card shows "Systems and services", because HTML collapses the break. The Rename dialog's **Name** field, a text input, drops the breaks instead and shows "Systemsand services". Typing "!" then Enter stores "Systemsand services!", so the words run together for good. Only an agent can send such a name, and saving it unchanged sends nothing.

**Approach:** The **Name** field opens with the name as the card shows it: each run of white space, line breaks included, becomes one space. "Unchanged" is measured against that text, so saving it as opened still sends nothing.

## Boundaries & Constraints

**Always:**
- The field opens with "Systems and services" for "Systems\n\nand services", filled in and selected as today.
- Saving it unchanged sends nothing and closes, as today.
- An edit saves what the field shows: "Systems and services!".
- A name with no line breaks opens and saves exactly as today.

**Never:**
- No change to how the server stores or checks a name, to the agent tools, to the card or to the New sequence dialog.
- No change to the name-taken or empty-name messages.
- **Decided** (Oleg, 2026-12-23, "Dialog only"): the server keeps a name as typed, so an agent can still store one with line breaks; the card and the dialog both show it on one line.

## I/O & Edge-Case Matrix

| Scenario | Stored name | Field opens with | Then | Sent |
|----------|-------------|------------------|------|------|
| Line breaks | "Systems\n\nand services" | "Systems and services" | Save | nothing |
| Line breaks, edited | the same | the same | type "!", Enter | "Systems and services!" |
| Tabs and runs of spaces | "A\t  B" | "A B" | Save | nothing |
| Plain name | "Learn Rust" | "Learn Rust" | as today | as today |

</frozen-after-approval>

## Code Map

- `frontend/src/components/SequenceNameDialog.tsx:31` -- `before` and the field's first value come from `renaming.name` as stored.
- `frontend/e2e/agent-sequences-automate.spec.ts:153` -- pins that the name shows on one line on its card and that saving it unchanged sends nothing.
- `backend/bookvie/intents/sequences.py` -- the name as typed; read only.

## Tasks & Acceptance

**Execution:**
- [x] `frontend/e2e/agent-sequences-automate.spec.ts` (or the Story 19.4 automate spec's describe) -- the field shows "Systems and services", and an edit saves "Systems and services!" -- red first.
- [x] `frontend/src/components/SequenceNameDialog.tsx` -- open the field with the name's white space collapsed, and measure "unchanged" against that -- the fix.

**Acceptance Criteria:**
- AC-1: Given a sequence an agent named "Systems\n\nand services", when Rename opens, then **Name** reads "Systems and services", selected.
- AC-2: Given that dialog, when it is saved unchanged, then nothing is sent and it closes; when "!" is typed and it is saved, then the stored name is "Systems and services!".
- AC-3: Given the whole suite, when `npm run check` runs, then it passes, with every existing Rename leaf unchanged.

### Review Findings

Code review of 2026-12-23, in a new session, on `ecd9b82..d32df6e` (the reviewers got `frontend/` only, so the build's verdicts here couldn't sway them). Five layers, none failed: Blind Hunter (B1 to B8), Edge Case Hunter (E1), Verification Gap (V1), Acceptance Auditor (no finding), Spine Check (no finding). 10 findings: 4 to patch, all in tests, 1 deferred, 5 rejected as 4 entries. No defect was found in the dialog's change.

- [x] [Review][Patch] No test has a name with white space that HTML keeps, so widening the pattern to `\s` would pass (V1, low) [frontend/e2e/agent-sequences-automate.spec.ts:213] — an edit would then store an ordinary space for a no-break space. Add a leaf with "Learn\u00a0SQL": the field and the edited name keep the character.
- [x] [Review][Patch] No test has a carriage return, so dropping `\r` from the pattern would pass (B5, low) [frontend/e2e/agent-sequences-automate.spec.ts:195] — make one of the two breaks in "Reading\nlist\nfor work" a `\r`.
- [x] [Review][Patch] AC-1's title doesn't cover its second name (B7, low) [frontend/e2e/agent-sequences-automate.spec.ts:189] — a failure there would be reported as something else. Move that part into its own leaf.
- [x] [Review][Patch] The file's header doesn't mention the Rename dialog's tests (B8, low) [frontend/e2e/agent-sequences-automate.spec.ts:1] — add a sentence.
- [x] [Review][Defer] EXPERIENCE.md doesn't say that Rename opens with the name on one line (B1, low) [_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/EXPERIENCE.md:568] — deferred: the fix edits a planning document, not this change; nothing there contradicts the code.

Rejected:
- B2 `low` Saving the name as opened leaves the line breaks stored — true, and decided: "Saving it unchanged sends nothing", and the server keeps a name as typed.
- B3 `low` Runs of spaces a user typed collapse too, and the spec's "exactly as today" says otherwise — the Approach ("each run of white space") and the matrix row "A\t  B" ask for it. The comment on `before` already says "each run of the white space that HTML collapses"; the rest of the fix is an edit to this spec.
- B4+E1 `low` A name with U+FEFF at an end is sent when saved unchanged — true (checked: Python's `strip()` keeps it, JavaScript's `trim()` removes it), but older than this change, nobody would meet it in everyday use, and the fix guards a state only an odd agent call makes.
- B6 `low` No line-break test opens Rename from the open sequence — true, but both pages pass the stored name to this one component, which does the collapsing, and `sequences.spec.ts` covers that page's wiring. A candidate for `bmad-testarch-automate`.

Patches applied, 2026-12-23, all in `frontend/e2e/agent-sequences-automate.spec.ts`. Mutations in this session, each reverted by hand: `\s+` for the pattern fails only the new no-break space leaf (:218); dropping `\r` fails only the new line-break leaf (:207).

Full check after the patches, 2026-12-23: `npm run check` exit 0 (3,133 pytest, 545 unit, 1,316 e2e, smoke).

CI: run 51304061612 on b9a6ba9 passed (2026-12-23). It is older than this story's first commit (`ecd9b82`), so CI hasn't run on this story yet.

## Design Notes

- **Approved** by Oleg, 2026-12-23, with the deferred-work clean-up (run order: this spec's place in "#6, #5, #4, #2", smallest first).
- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **Closes:** the `deferred-work.md` entry "Deferred from: automate of spec-19-4-build-a-sequence-with-an-agent". The review adds its `resolved:` line.

## Review Triage Log

### 2026-12-23 — Review pass
- verdicts: 13 findings — high 0, medium 1, low 8, false 4, maybe-false 0
- findings:
  - `[low]` `[reject]` (blind-hunter) Saving the clean name the field shows sends nothing, so the stored line breaks stay — real, and what the intent asks for: "saving it as opened still sends nothing".
  - `[low]` `[reject]` (blind-hunter) A name typed with two spaces and no line break also opens collapsed, against "exactly as today" — the Approach ("each run of white space") and the matrix row "A\t  B" ask for it; the field now shows what the card shows. The comment on `before` already says "each run".
  - `[low]` `[reject]` (blind-hunter) No line-break test opens Rename from the open sequence — `SequencePage.tsx` and `SequencesPage.tsx` pass the raw name to the same component, and `sequences.spec.ts:258` covers that page's wiring. A candidate for the automate step.
  - `[false]` `[reject]` (blind-hunter) The status line after an edit isn't checked — `sequences.spec.ts:284` and `sequences-follow-ups.spec.ts:546` pin "Renamed to …", built from the same `name.trim()`.
  - `[low]` `[reject]` (blind-hunter) The tasks are unticked and no check run is recorded — the fix is an edit to this spec; Finalize writes both.
  - `[false]` `[reject]` (blind-hunter) The describe still says "(ATDD)" with its tests live — the repo keeps the suffix: 80 describes in `frontend/e2e/` carry it.
  - `[false]` `[reject]` (edge-case-hunter) Chromium drops a line break between two CJK characters, so the field would add a space the card doesn't show — measured in the project's Chromium: "日本\n語" is 52px wide, the same as "日本 語"; "日本語" is 48px.
  - `[low]` `[reject]` (edge-case-hunter) A name that starts or ends with U+FEFF never matches `before`, so saving it unchanged sends a rename — real (Python's `strip()` keeps it, JavaScript's `trim()` doesn't) and older than this change; nobody would meet it in everyday use.
  - `[medium]` `[patch]` (verification-gap) No test has a name with two separate runs to collapse, so losing the `g` flag would pass — AC-1 now also opens Rename on "Reading\nlist\nfor work" and expects "Reading list for work"; seen failing without `g` ("Reading listfor work").
  - `[low]` `[reject]` (intent-alignment) Repeated spaces without a line break: the Approach and the matrix against "exactly as today" — same as the second row.
  - `[low]` `[reject]` (intent-alignment) An unchanged save can't clean the stored name — same as the first row.
  - `[low]` `[reject]` (intent-alignment) The new tests use one of the dialog's two openers — same as the third row.
  - `[false]` `[reject]` (intent-alignment) No-break spaces and similar characters aren't collapsed — intended: HTML doesn't collapse them, so the field matches the card.
- spine-check: no findings (AD-3, AD-6, AD-7, AD-9, AD-17, AD-18, AD-21, AD-23 checked).

## Auto Run Result

Status: in-review

**Summary:** the Rename dialog opens with the sequence's name as its card shows it: each run of spaces, tabs and line breaks is one space. "Unchanged" is measured against that text, so saving it as opened still sends nothing, and an edit saves what the field shows.

**Files changed:**
- `frontend/src/components/SequenceNameDialog.tsx`: `before` is the name with its white space collapsed; two comments updated.
- `frontend/e2e/agent-sequences-automate.spec.ts`: both ATDD leaves un-skipped; AC-1 also covers a name with two separate line breaks. No existing Rename leaf changed.

**Difference from the ATDD checklist:** it suggested `/[ \t\n\r\f]+/g`. `\f` is left out, because the implementer measured that Chromium draws a form feed as a glyph instead of collapsing it.

**Review:** 13 findings: 1 patched (medium), 0 deferred, 12 rejected, each with its reason in the triage log above. Follow-up review recommended: false (patched: high 0, medium 1, low 0).

**Helpers added:** none.

**Verification:**
- Red first: both leaves failed before the fix, the other 5 in the file passed (implementer's run).
- Mutations, each reverted by hand (implementer's runs): comparing with the stored name fails `:153` and AC-2; dropping `g` fails AC-1.
- `npm run check`, awake, three runs. The first was cut off when the session ended, during the e2e run, and doesn't count. The second passed before the review patch (3133 backend, 1314 e2e). The third passed on the final code, exit 0.
- Matrix audit: every row has a leaf that ran and passed: `agent-sequences-automate.spec.ts` `:153`, AC-1 and AC-2, and `sequences.spec.ts:258`.

**Residual risks:** none known. A stored name keeps its line breaks until someone edits it, as decided.

**Left for `bmad-code-review`:** the `resolved:` line in `deferred-work.md`.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
