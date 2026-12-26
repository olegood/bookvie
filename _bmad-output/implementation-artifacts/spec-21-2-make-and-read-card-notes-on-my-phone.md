---
title: 'Story 21.2: Make and read card notes on my phone'
type: 'feature'
created: '2026-12-26'
status: 'done'
baseline_revision: 'e41ce337f5874a0889bc9997716c5ceebb64b080'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/AGENTS.md'
  - '{project-root}/_bmad-output/implementation-artifacts/epic-21-context.md'
  - '{project-root}/_bmad-output/test-artifacts/atdd-checklist-21-2-make-and-read-card-notes-on-my-phone.md'
warnings: ['oversized']
deferred:
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: a bar link pressed with Ctrl, Cmd, Shift or Alt leaves the pile open.
    evidence: |-
      AD-25 says that a press on any bar item first closes the pile. Such a press opens another tab or window, so this page stays as it is; More's links already work that way. `opensElsewhere` in `AppShell.tsx`.
    location: >-
      frontend/src/components/AppShell.tsx
    severity: low
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: the card note's live-region slot is after the fields in the DOM and shows above them on the phone.
    evidence: |-
      AD-25 says that DOM order follows what is seen. The slot moves with CSS `order`, because moving the element would remount or refocus the fields on a flip, which AD-25 also forbids. It holds nothing focusable.
    location: >-
      frontend/src/components/CardNotePanel.module.css
    severity: low
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: the pile's phone styles hang on a class chosen as it opens, not on the media condition.
    evidence: |-
      This follows from "How it was opened holds until it closes", but AD-25 also says that CSS under the condition does the rearranging. `FullScreenHeader.module.css`, like `BottomSheet`'s module, has phone rules outside the condition because only the phone renders it.
    location: >-
      frontend/src/components/CardNotesPile.module.css
    severity: low
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: a second container query, and it asks about height too.
    evidence: |-
      AD-25 describes container queries as following a component's own width, with `SequenceList` as the one example. `CardNotesPile.module.css` has `@container pile (width >= 640px) and (height < 480px)`, which puts Order on the buttons' line. It doesn't choose a layout.
    location: >-
      frontend/src/components/CardNotesPile.module.css
    severity: low
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: more phone sizes are literals, not DESIGN.md's phone tokens.
    evidence: |-
      `CardNotePanel` (Note's 112px minimum, Page's 140px column), `CardNotesPile` (the card's 64px minimum and the 24px "×" in its full-screen form) and `CardNoteBox` (cards at 80%, 10% in; DESIGN.md's prose gives the 80%).
    location: >-
      frontend/src/components/CardNotePanel.module.css
    severity: low
  - summary: >-
      Spine drift (AD-25), reconciled before the next epic: the FR-34 row and the Structural Seed don't list what Story 21.2 added.
    evidence: |-
      Missing: `components/FullScreenHeader` (Story 21.4 reuses it), `lib/useAlertDialog` (its `modal` option decides between `show()` and `showModal()`), `components/ViewToggle`, `CardNoteBox` and `CardNoteItem`, and `styles/base.css`, whose `data-holds-page` rule holds the page still.
    location: >-
      _bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md
    severity: low
  - summary: >-
      Story 21.2 hasn't been checked on Oleg's Galaxy A34; the keyboard and Android's Back are only emulated.
    evidence: |-
      What would settle it: the A34 checks at the end of the spec, and the two under "Also check on the A34" in its Auto Run Result. Only Oleg can do them.
    location: >-
      Galaxy A34, Chrome for Android
    severity: medium (unverified)
---

<intent-contract>

## Intent

**Problem:** On the phone the card note is a small centered dialog with its buttons at the bottom, near the keyboard, and the pile is a modal that covers the bar. Card notes still shows desktop-size boxes and small controls.

**Approach:** In the phone layout, make the card note full screen with **Cancel** and **Save note** in a header, open the pile non-modally over everything above the bar, and give Card notes one box per row with thumb-sized controls. The desktop doesn't change.

The story's 15 acceptance criteria are in `_bmad-output/planning-artifacts/epics.md`, "Story 21.2: Make and read card notes on my phone" (line 5368). They all apply; the checklist numbers them AC-1 to AC-15 in source order.

## Boundaries & Constraints

**Always:**
- One component per surface. The card note keeps the desktop's role, name, rules, messages and focus; only its buttons move. Its form, both fields and the live-region slot stay the same DOM elements when the layout flips.
- How the pile was opened (modal or not, and its form) is decided once, at opening, and holds until it closes.
- The pile sets `inert` on `main` and the shell's header in its own layout effect and clears it in that effect's cleanup, never through shell state.
- Nothing is rendered twice with one copy hidden. DOM order follows what is seen, except the alert slot (Design Notes).
- `usePhoneLayout()` only for content order, a role, a name, a default or a behavior. Phone CSS uses the literal condition; styles that only phone-rendered markup uses don't need it (`BottomSheet` precedent). Phone sizes come from the existing `--phone-*`, `--bottom-bar-*` and `--full-screen-header-*` tokens. No new colors.
- No overlay adds, replaces or goes back over a history entry.

**Never:**
- No change to the server, stored fields, `schema.d.ts`, the agent tools, `tokens.css`, the spine or the README.
- No test from before Story 21.1 is edited. If one seems to need it, the desktop is changing: stop and report.
- Not here: Book detail's arrangement, Catalog's toggle and Filters (21.3); full-screen New book, Tags watcher (21.4). Stats' and Catalog's toggles must not get wider.
- No swipe in the pile, no `inputMode` on the card note's Page, no confirmation before dropping typed text, no `data-testid`, no native `disabled`, no user-agent check. Nothing for Safari, Firefox or Samsung Internet.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|---|---|---|---|
| Save | Two lines typed, **Save note** in the header | Saved, panel closed, focus on **Add card note**, "Card note saved.", "5 card notes" | None |
| Save, Add another on | Same | Panel stays, Note empty and focused, "1 note saved" in view | None |
| Couldn't save | Add, edit | Text kept | The line shows directly under the header and is announced, short windows included |
| Refused | Empty Note, or Page 9999 | Text kept, field focused | The message is under its field, in view in a short window too |
| Close | **Cancel**, Back or Esc, text typed | Closed without asking; page scroll and history unchanged | A press while a save is out is ignored, as on the desktop |
| Flip with the card note open | Grows past the condition and back | Same elements, both texts kept, buttons in the other place | None |
| Pile open | Phone | `show()`, `closedby="closerequest"`, no `aria-modal`; `main` and header inert; page behind still | None |
| Pile open | Desktop | `showModal()`, its form and Tab cycle as before | None |
| Close the pile | "×", Back, Esc | Focus on the last viewed note's **Edit**, else "Go through as a pile" | Never `body` |
| Bar pressed with the pile open | A link, or **More** | Pile closes first with no focus return or scroll; then the page's `h1` has focus, or the sheet is open | A press with a modifier key leaves the pile open |
| Flip with the pile open | Either way | Same note, same element, still modal or still not; after closing, nothing inert | None |

</intent-contract>

## Code Map

All paths are under `frontend/` unless they start with `_bmad-output/`.

**Red-phase tests (committed, skipped; un-skip them, bodies unchanged):** `e2e/phone-card-note.spec.ts` (7), `e2e/phone-card-notes.spec.ts` (3), `e2e/phone-pile.spec.ts` (5), helpers in `e2e/phone.ts`. The checklist's "Assumptions", "Green-phase follow-ups" and "Earlier leaves" matter.

**Card note:**
- `src/components/CardNotePanel.tsx` -- `useAlertDialog` (modal, `initialFocus` Note, `regionSlot`), one `form`, then heading, Note, `TextField` Page, Add another row (add mode), region slot, `.actions` with Delete (edit mode), Save note, Cancel. The comment above the component describes all of it: update it. `save()` focuses the refused field before its message renders.
- `src/components/CardNotePanel.module.css` -- `.actions` composes `dialogActions.module.css` `.stuck`; on the phone the buttons row is no longer rendered, so the panel no longer needs it (the other dialogs do).
- `src/styles/base.css` (end) -- `dialog { scroll-padding-bottom }` reserves the stuck row on the phone; the panel must override it.
- `src/lib/announce.ts` -- after an alert is set in a dialog's slot it calls `bringIntoView`, so with a `scroll-padding-top` on the panel the line lands clear of the header.
- `src/lib/usableWindow.ts` `bringIntoView()` -- does nothing on the desktop; `PageField.tsx:137` is the pattern for a field message.
- `src/lib/useCardNoteFlow.tsx` -- opens and refocuses; no change expected.

**Pile:**
- `src/components/CardNotesPile.tsx` / `.module.css` -- `useAlertDialog` with `adoptRegions: false` and its own `status`. The module's phone block fits the modal form; it stays for a pile opened on the desktop and then flipped.
- `src/lib/useAlertDialog.ts` -- `showModal()`, the Tab cycle (`keepFocusInside`), and `cancel`/`close` both routed to `onDismiss`.
- `src/lib/usePileFlow.tsx` -- opens into `pileHost()`; `close()` sets `closed` and bumps `refocus`, whose effect returns focus and scrolls. Used by Card notes and Book detail.
- `src/lib/pileHost.ts` -- the module the shell and the flow already share.
- `src/components/AppShell.tsx` -- `<header>`, `main#main`, the host `div`, `BottomBar`. `PageLink` has `onFollow`, which More's links use with a modifier-key check. `.bottomBar` is `z-index: 30`.

**Card notes page:**
- `src/pages/CardNotesPage.tsx` / `.module.css` -- `.toolbar` (search, `ViewToggle`, count line), `.shelf` grid, `.pileLink`, the "In X" chip's remove button (28px).
- `src/components/ViewToggle.*` -- shared by Catalog, Card notes and Stats' `RangePicker`; it takes no class. Options are already 44px high.
- `src/components/CardNoteBox.module.css` -- `.box` and `.card` widths and inset come from `--card-note-box-*`. `src/components/CardNoteItem.module.css` -- `.pageRef` is 24px high; Edit is a `Button`, already 48px.

**Leaves of Story 21.1 this story changes** (allowed: they date from 21.1): `e2e/phone-follow-ups.spec.ts:230`, `:275`, `:492` and `e2e/phone-messages.spec.ts:75`, each as the checklist's "Earlier leaves" table says.

**Deferred-work intake:** none name story 21.2 (checked 2026-12-26).

## Tasks & Acceptance

**Execution:**
- `src/components/FullScreenHeader.tsx`, `.module.css` (new) -- the phone's full-screen panel header: Cancel as plain text, the heading in the middle, the save button passed in; sticky, sized by the header tokens. Story 21.4 reuses it.
- `src/components/CardNotePanel.*` -- phone: the header in the heading's slot; full window on `surface`; Note fills the height left (with a minimum, so a short window scrolls under the header); Page and Add another, or Page and Delete, on one line; the count beside or under Add another; the alert slot under the header; a refused field's message brought into view. Desktop markup may gain a wrapper only if its look is unchanged.
- `src/lib/useAlertDialog.ts` -- an option, read at open, to open with `show()` and leave Tab alone.
- `src/components/CardNotesPile.*` -- the phone form, chosen at opening: header ("Card notes", the title under it in serif italic, a 48px square "×" named "Close"), card, Order, then Previous, position, Next; above the bar and above everything in `main`; `closedby`; `inert`. The dialog's name stays "Card notes pile, *Title*". Held sideways, Order shares the buttons' line so the card keeps some height.
- The page behind an open full-screen card note or non-modal pile doesn't scroll, under a swipe over the bar too: one CSS rule on the root keyed to an attribute of the open dialog, so nothing has to be undone by hand.
- `src/lib/pileHost.ts`, `src/lib/usePileFlow.tsx`, `src/components/AppShell.tsx` -- the open pile registers how to leave it (unmount synchronously, no focus return, no scroll); the bar's links and More call it first.
- `src/components/ViewToggle.*`, `src/pages/CardNotesPage.*`, `src/components/CardNoteBox.module.css`, `src/components/CardNoteItem.module.css` -- an opt-in prop for full width on the phone, used by Card notes only; one box per row, cards 80% wide and centered; page-ref chips, "Go through as a pile" and the chip's remove button at least 44px on the phone.
- `e2e/phone-*.spec.ts` -- un-skip the 15 leaves; change the four 21.1 leaves; add leaves for the checklist's "Green-phase follow-ups" in a new `e2e/phone-card-note-follow-ups.spec.ts`. Reuse helpers.

**Acceptance Criteria:**
- Given the story's criteria AC-1 to AC-15, when the un-skipped leaves run in the `phone` project, then all pass with the ATDD bodies unchanged.
- Given the card note opened from Book detail and from an open box with no notes, and the pile opened from Book detail, when each is used and closed on the phone, then it has the same full-screen form and focus returns as on the desktop.
- Given edit mode on the phone, when a save is refused or fails, or a delete fails, then the message shows at its field, under the header, or in the confirm dialog, with the text kept.
- Given the open pile, when a bar link is pressed with Ctrl or Cmd, then the pile stays open.
- Given a long title, when the pile opens at 360px, then the title wraps, "×" stays 48px square and nothing scrolls sideways.
- Given Catalog and Stats on the phone, when they render, then their toggles keep their width.
- Given the desktop, when every e2e spec from before Story 21.1 runs in `chromium`, then all pass unedited.

## Spec Change Log

## Review Triage Log

### 2026-12-26 — Review pass
- verdicts: 30 findings — high 0, medium 6, low 17, false 6, maybe-false 1
- findings:
  - `[maybe-false]` `[defer]` The keyboard, Back and the phone's real sizes are only emulated (Intent) — needs the phone itself; the A34 checks settle it.
  - `[low]` `[reject]` The spec's A34 list leaves out the cursor line and "Back closes the keyboard first" (Intent) — real, but the fix edits this build's spec; both checks are listed under Auto Run Result instead.
  - `[false]` `[reject]` A bar link pressed with a modifier key leaves the pile open (Intent) — the story says "taps", and such a press leaves this page where it is; the wording is logged as spine drift.
  - `[false]` `[reject]` Page-ref chips are 44px on Book detail too (Intent) — DESIGN.md wants 44px for every control used to read a note, so this isn't a side effect to undo.
  - `[false]` `[reject]` The "In X" chip's remove button is 44px (Intent) — same DESIGN.md rule.
  - `[false]` `[reject]` A flip that removes the focused button moves focus to Note (Intent) — it keeps focus inside the open modal; nothing in the story forbids it.
  - `[false]` `[reject]` Held sideways, Order shares the buttons' line (Intent) — the order in the DOM and on screen is still Order, then the buttons; without it the card is about one line tall.
  - `[false]` `[reject]` Leaves of Story 21.1 were changed or removed (Intent) — the epic freezes only tests from before 21.1, and the ATDD checklist planned these four.
  - `[medium]` `[patch]` Nothing opens Edit card note at 360px or sideways (Intent) — leaf added for both sizes.
  - `[low]` `[defer]` AD-25: a modifier press on a bar link doesn't close the pile (Spine) — the code is right; spine drift.
  - `[low]` `[defer]` AD-25: the alert slot's DOM place differs from where it shows (Spine) — the code is right; spine drift.
  - `[low]` `[defer]` AD-25: the pile's phone styles hang on a class set at opening (Spine) — the code is right; spine drift.
  - `[low]` `[defer]` AD-25: a container query that asks about height (Spine) — the code is right; spine drift.
  - `[low]` `[defer]` AD-25: more literal phone sizes (Spine) — the code is right; spine drift.
  - `[low]` `[defer]` AD-25: new modules missing from the FR-34 row and the Seed (Spine) — the code is right; spine drift.
  - `[medium]` `[patch]` The alert slot is unchecked after a flip (Gap) — leaf added: a shown line survives the flip, and a new failure shows in either layout.
  - `[medium]` `[patch]` Edit card note is no longer checked at 360px (Gap) — same leaf as the Intent row.
  - `[low]` `[patch]` The pile's box is unread after the window grows (Gap) — leaf added: the whole window, nothing on top.
  - `[low]` `[reject]` Growing past the layout with focus on the bar beside an open pile drops focus to `body` (Edge) — real but rare: turning the A34 never flips the layout, so it takes a resized window, and the fix adds focus handling. Story 21.1 rejected the same class.
  - `[medium]` `[patch]` The keyboard opening after a refusal can hide the field's message again (Edge) — the message is brought back into view on resize while the refused field has focus; the leaf failed without the listener.
  - `[low]` `[reject]` The same focus loss on the bar (Blind) — see the Edge row.
  - `[medium]` `[patch]` The same hidden message (Blind) — see the Edge row.
  - `[low]` `[patch]` Page's message is squeezed into 140px (Blind) — the line is a grid and the message spans it; leaf asserts one line at 360px.
  - `[medium]` `[patch]` Other dialogs lost the checks on their stuck buttons (Blind) — both checks restored, on Finish.
  - `[low]` `[reject]` The spec's A34 list is shorter than the story's (Blind) — see the Intent row.
  - `[low]` `[patch]` The "while a save is out" leaf sends one Escape only (Blind) — it sends two, and confirms that a native close happened; the panel survives it.
  - `[low]` `[patch]` `--label-height` copies TextField's internals (Blind) — gone with the grid; a leaf checks that the line is level.
  - `[low]` `[patch]` The header is picked by `:first-child` (Blind) — FullScreenHeader sets its own order.
  - `[low]` `[reject]` The "×" button's styles are copied from BottomSheet (Blind) — about ten lines in two places; a shared component is more than a direct correction.
  - `[low]` `[reject]` Cancel looks active while a save is out (Blind) — the desktop's rule, which the story keeps; a prop for it would be new behavior.

### Review Findings

Code review, 2026-12-26 (`bmad-code-review`, new session; five reviewers, diff `e41ce33..7a91011`). Sizes were measured in this session with a temporary probe spec, now removed.

- [x] [Review][Patch] Medium. The full-screen pile can't scroll when the window is too short for it. Its content needs about 330px of window: at 860 × 320 **Next** ends at y 266 with the bar at 256, at 800 × 280 at 266 with the bar at 216, and `overflow-y` is `visible`, so the buttons' lower part can't be reached. The epic's 860 × 340 leaves 10px, and DESIGN.md says that full-screen panels scroll when held sideways [frontend/src/components/CardNotesPile.module.css, `.fullScreen`]
- [x] [Review][Patch] Medium. With Note and Page both refused, only Note's message is tracked. On moving to Page at 412 × 300 its message starts at y 300, wholly out of view, and a further resize doesn't bring it back [frontend/src/components/CardNotePanel.tsx:161]
- [x] [Review][Patch] Medium. A resize still scrolls to a refused field's message after the user has corrected the field. At 860 × 160 the first line of Note, with the cursor in it, goes from y 101 to y 9, under the 64px header [frontend/src/components/CardNotePanel.tsx:161]
- [x] [Review][Patch] Medium, test gap (follow-up risk). No leaf refuses an empty Note in a window short enough to scroll, or one that shrinks afterwards; removing that half of the effect fails nothing. It works: measured at 860 × 160, 860 × 200 and 412 × 300 [frontend/e2e/phone-card-note-follow-ups.spec.ts]
- [x] [Review][Patch] Low. A long note's card can hold focus (Tab reaches it, as it scrolls). Moving to another note then replaces it: focus drops to `body` and the pile's keys stop working [frontend/src/components/CardNotesPile.tsx:228]
- [x] [Review][Patch] Low. Changing Order while the same note comes first keeps its card scrolled (300px in the probe), though the pile starts over at "1 of 3" [frontend/src/components/CardNotesPile.tsx:228]
- [x] [Review][Patch] Low. On Book detail, "Go through as a pile" and "See all card notes" are 21px high on the phone. UX-DR169 wants 44px for every control of the four jobs, and no criterion of Story 21.3 covers them [frontend/src/pages/BookDetailPage.module.css, `.seeAll`]
- [x] [Review][Patch] Low, test gap. The leaf for "the page behind stays still" opens the card note on Home, which has nothing to scroll at 412 × 760, so its check can't fail; the page also stays still with `data-holds-page` removed [frontend/e2e/phone-card-note-follow-ups.spec.ts, "while a save is out"]
- [x] [Review][Patch] Low. Two comments leave out what a caller must do: `useAlertDialog`'s `modal: false` (the caller sets `closedby` and `inert`), and `FullScreenHeader` (a flex-column parent, the scroll paddings, `data-holds-page`), which Story 21.4 reuses [frontend/src/lib/useAlertDialog.ts:1, frontend/src/components/FullScreenHeader.tsx:13]
- [x] [Review][Defer] Low. Spine drift (AD-25): a refused Page's message comes before Add another or Delete in the DOM and shows under them; the page-hold rule in `base.css` is outside the media condition [frontend/src/components/CardNotePanel.module.css] — deferred: reconciled before the next epic
- [x] [Review][Defer] Low, test gap. No leaf presses a link in More with Ctrl or Cmd [frontend/src/components/AppShell.tsx:172] — deferred: pre-existing behavior, rewritten here with no change
- [x] [Review][Defer] Medium. Three leaves of Story 21.1 fail in CI on Linux [frontend/e2e/phone-follow-ups.spec.ts] — deferred: pre-existing (see the CI lines)

The six spine drift entries that the build logged were checked against the code and are right; so is its entry for the A34 check.

How the patches work: the panel's effect scrolls to the message of the refused field that has focus, on focus and on resize, while the field still holds the refused text. The full-screen pile has `overflow-y: auto`, its card's minimum is 48px instead of 64px so that everything fits at 860 × 340 (it was 6px too tall there, hidden by the padding), and a swipe on the card goes on to the pile. The card is a new element per note and Order, and focus inside it goes to **Next** before the note changes.

- Follow-up risk: the refused message's scroll on `resize`; covered by `frontend/e2e/phone-card-note-follow-ups.spec.ts:170` (Page; existing, failed with the `resize` listener removed) and `:198` (Note, and both fields; added, failed with the Note half, the listener, the focus listener and the corrected-text guard each removed). The real keyboard is still for the A34 check.
- Follow-up risk: Page's line as a grid with `display: contents`; covered by `frontend/e2e/phone-card-note-follow-ups.spec.ts:237`; existing, failed with `display: contents` removed and with the message's full-width rule removed.
- The other patches' leaves (`:134`, `:368`, `:398`, `:418`) also failed with their code removed.
- Full check, 2026-12-26, after the last patch: `caffeinate -i npm run check` exited 0. pytest 3133 passed, unit 549 passed, e2e 1419 passed.

**CI:** no run includes this story yet. The latest completed run, 51854515158 on `2aca87d` (2026-12-25), is older than this story's first commit, `e41ce33`:
- CI: run 51854515158 on 2aca87d failed phone-follow-ups.spec.ts:134 (the re-entry line stays under the page row); not caused by this story: the run is older.
- CI: run 51854515158 on 2aca87d failed phone-follow-ups.spec.ts:274 (Edit card note keeps its buttons on one row at 360px); not caused by this story, which removed the leaf with the row.
- CI: run 51854515158 on 2aca87d failed phone-follow-ups.spec.ts:588 (held sideways, the Spine popover scrolls inside); not caused by this story: the run is older.
- CI: run 51854515158 on 2aca87d failed phone-follow-ups.spec.ts:615 (held sideways, More scrolls to Theme); not caused by this story: the run is older.

**Rejected**
- `low` Growing past the phone layout with the pile open and focus on the bar drops focus to `body` (Edge, Blind, Auditor): confirmed, but turning the A34 never flips the layout, so only a resized window does it, and the fix adds focus handling. Story 21.1 rejected the same class.
- `false` The pile inherits scroll padding for buttons that it doesn't have, so focus scrolls too far (Blind): nothing scrolls, since the pile's `overflow-y` is `visible`. That is the first patch above, which resets the padding too.
- `false` A tap on **Card notes** from the same address may leave focus or `inert` behind (Blind): probed from unscoped List; the `h1` had focus and nothing was inert.
- `low` The panel's CSS depends on `TextField`'s markup (Blind): a change there would fail the 360px leaf, which checks the message's line and that the row is level.
- `low` No leaf presses Shift+Tab from "×" to the bar (Blind): probed; it reaches **More** after the browser's own stop. No code of ours takes part.
- `low` "×" is styled twice (Blind): about ten lines in two places; a shared component is more than a direct correction.
- `low` Cancel looks active while a save is out (Blind): the desktop's rule, which the story keeps.
- `low` Two accepted gaps are missing from `deferred-work.md` (Blind): one is patched here, the other is the first rejected line.
- `low` The A34 checks are in two lists (Blind, Auditor): the fix edits this spec; the review asks for all seven results.

## Design Notes

- **Rules for whoever implements this, and any subagent:**
  - Never run `git stash`, `git checkout`, `git switch`, `git restore`, `git reset` or `git clean`, and don't commit. To undo a mutation, reverse that same edit.
  - Before adding any helper, type, constant or locator to `e2e/`, run `grep -n '^export' frontend/e2e/*.ts` (`library.ts` first) and look for inline copies in the specs. Import or extend with an optional parameter; a general helper goes in `library.ts`. Report any helper you added and why.
  - One Playwright process at a time in `frontend/`; finish it before returning. The suite's global setup builds the SPA itself.
  - Any run of the full check or the whole e2e suite is `caffeinate -i <command> > <log in the scratchpad> 2>&1` with nothing after it: no `; echo`, no pipe, no `|| true`. Read the counts from the log in a separate command.
  - Format only changed files, with `npx prettier --write <file>` inside `frontend/`.
- **The alert slot** keeps its place in the DOM, after the fields, and moves under the header with CSS `order`. Moving the element itself would move or remount the fields on a flip and lose focus. It holds nothing focusable, so Tab order still follows what is seen.
- **The pile's form follows how it was opened, not the live layout**, since AR118 says that it stays as it was opened. Its phone rules therefore hang on a class set at opening; only the bar's space depends on the condition, because the bar goes when the window grows.
- **UX sources:** DESIGN.md → Phone layout (line 996) and EXPERIENCE.md → Phone layout, under `_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/`. They win over the mock, which also shows the Book's title in the card note; the specs don't, so it isn't added.

## Verification

**Commands:**
- `npm run check:api` -- expected: exit 0.
- `cd frontend && TZ=Europe/Madrid npx playwright test --project=phone` -- expected: every leaf passes, none skipped.
- `caffeinate -i npm run check > <scratchpad>/check.log 2>&1` from the repo root, with no other Playwright run going -- expected: exit 0.
- `git diff --stat <baseline> -- backend frontend/src/api/generated frontend/src/styles/tokens.css` -- expected: empty.
- `git diff --name-only <baseline> -- 'frontend/e2e/*.spec.ts'` -- expected: only `phone-*.spec.ts`.

**Manual checks (Oleg, on the A34; AR123). Not run by the build:**
- [x] The keyboard opens with the card note: Cancel and Save note stay at the top, and Page and Add another sit above the keyboard. Upright and sideways.
- [x] Page opens the full keyboard, and 12-14 can be typed.
- [x] Back closes the card note, and closes the pile, leaving the page where it was.
- [x] The pile's card, Order and the two buttons fit above the bar, upright and sideways; the page behind doesn't move under a swipe.
- [x] A tap on the bar with the pile open goes to that page.

Result, 2026-12-26: Oleg was asked to run these five checks and the two under "Also check on the A34" on the Galaxy A34, on the build with the code review's patches (`e03101e`), and reported that all passed.

## Auto Run Result

Status: done

**Summary.** On the phone, the card note fills the screen with **Cancel** and **Save note** in a header, the pile fills the screen above a bar that stays usable, and Card notes shows one box per row with thumb-sized controls. The desktop's look and behavior don't change.

**Files changed** (under `frontend/`)
- `src/components/FullScreenHeader` (new): the header of a full-screen panel, for Story 21.4 too.
- `src/components/CardNotePanel`: the phone's form of the panel; a refused field's message stays in view.
- `src/components/CardNotesPile`, `src/lib/useAlertDialog.ts`: the pile's phone form, opened with `show()`, with the page behind inert.
- `src/lib/pileHost.ts`, `src/lib/usePileFlow.tsx`, `src/components/AppShell.tsx`: a press on the bar closes the pile first.
- `src/styles/base.css`: the page behind both is held still.
- `src/pages/CardNotesPage`, `src/components/ViewToggle`, `CardNoteBox`, `CardNoteItem`: the Card notes page's phone layout.
- `src/components/dialogActions.module.css`: a comment.
- `e2e/phone-card-note`, `phone-card-notes`, `phone-pile`: the 15 red-phase leaves switched on, bodies unchanged. `e2e/phone-card-note-follow-ups.spec.ts` (new): the follow-ups and the review's gaps. `e2e/phone-follow-ups`, `phone-messages`: the four 21.1 leaves that described the old panel.

**Review findings.** 30 findings from five reviewers: 11 patched, as 9 entries (medium 4, low 5); 7 deferred; 12 rejected:
  - The spec's A34 list leaves out the cursor line and "Back closes the keyboard first" (Intent): real, but the fix edits this build's spec; both checks are listed under Auto Run Result instead.
  - A bar link pressed with a modifier key leaves the pile open (Intent): the story says "taps", and such a press leaves this page where it is; the wording is logged as spine drift.
  - Page-ref chips are 44px on Book detail too (Intent): DESIGN.md wants 44px for every control used to read a note, so this isn't a side effect to undo.
  - The "In X" chip's remove button is 44px (Intent): same DESIGN.md rule.
  - A flip that removes the focused button moves focus to Note (Intent): it keeps focus inside the open modal; nothing in the story forbids it.
  - Held sideways, Order shares the buttons' line (Intent): the order in the DOM and on screen is still Order, then the buttons; without it the card is about one line tall.
  - Leaves of Story 21.1 were changed or removed (Intent): the epic freezes only tests from before 21.1, and the ATDD checklist planned these four.
  - Growing past the layout with focus on the bar beside an open pile drops focus to `body` (Edge): real but rare: turning the A34 never flips the layout, so it takes a resized window, and the fix adds focus handling. Story 21.1 rejected the same class.
  - The same focus loss on the bar (Blind): see the Edge row.
  - The spec's A34 list is shorter than the story's (Blind): see the Intent row.
  - The "×" button's styles are copied from BottomSheet (Blind): about ten lines in two places; a shared component is more than a direct correction.
  - Cancel looks active while a save is out (Blind): the desktop's rule, which the story keeps; a prop for it would be new behavior.

**Test helpers added.** None in a shared module. `phone-card-note-follow-ups.spec.ts` has five small local ones: `button`, `scrollY` and `middle` (one-liners that other phone specs also keep local and unexported), `openWith` (taps an opener and waits for any dialog; `phone-pile.spec.ts`'s `openFrom` is tied to its pile) and `messageOf` (a field's message, not the same text in the alert).

**Follow-up review recommended: true.** Four medium entries were patched, and no reviewer has seen those patches. The risk is the refused message's scroll on `resize` with the real keyboard, and Page's line, now a grid with `display: contents`. `bmad-code-review` is that review.

**Verification.** `caffeinate -i npm run check` on the patched tree exited 0: e2e 1416 passed (6.1m), pytest 3133 passed, node tests 549 passed. It also passed before the review's patches (e2e 1411 passed). Nothing under `backend`, the generated schema or `tokens.css` changed, and the only edited specs are `phone-*`.

**Also check on the A34** (the story names these; the list above leaves them out)
- [x] In a long note, the line with the cursor stays visible above the keyboard.
- [x] With the keyboard open, Back closes the keyboard first, then the panel.

Result, 2026-12-26: both passed; see the result under "Manual checks".

**Residual risks.** The A34 checks aren't done, so the real keyboard and Back are unconfirmed. Growing the window past the phone layout with the pile open and focus on the bar loses focus. Book detail's "Go through as a pile" is under 44px until Story 21.3 rearranges that page.

Next: run `bmad-code-review` in a new session (AGENTS.md "Story pipeline").
