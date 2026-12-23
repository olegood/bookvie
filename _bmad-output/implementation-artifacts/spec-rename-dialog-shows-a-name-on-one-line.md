---
title: 'The Rename dialog shows a sequence name on one line'
type: 'bugfix'
created: '2026-12-23'
status: 'ready-for-dev'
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
- [ ] `frontend/e2e/agent-sequences-automate.spec.ts` (or the Story 19.4 automate spec's describe) -- the field shows "Systems and services", and an edit saves "Systems and services!" -- red first.
- [ ] `frontend/src/components/SequenceNameDialog.tsx` -- open the field with the name's white space collapsed, and measure "unchanged" against that -- the fix.

**Acceptance Criteria:**
- AC-1: Given a sequence an agent named "Systems\n\nand services", when Rename opens, then **Name** reads "Systems and services", selected.
- AC-2: Given that dialog, when it is saved unchanged, then nothing is sent and it closes; when "!" is typed and it is saved, then the stored name is "Systems and services!".
- AC-3: Given the whole suite, when `npm run check` runs, then it passes, with every existing Rename leaf unchanged.

## Design Notes

- **Approved** by Oleg, 2026-12-23, with the deferred-work clean-up (run order: this spec's place in "#6, #5, #4, #2", smallest first).
- **Pipeline:** ATDD → `bmad-build-auto` → `bmad-code-review` → `bmad-testarch-automate` (AGENTS.md "Story pipeline").
- **Closes:** the `deferred-work.md` entry "Deferred from: automate of spec-19-4-build-a-sequence-with-an-agent". The review adds its `resolved:` line.
