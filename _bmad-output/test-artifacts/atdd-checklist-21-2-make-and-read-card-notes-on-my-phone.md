---
stepsCompleted: ['step-01-preflight-and-context', 'step-02-generation-mode', 'step-03-test-strategy', 'step-04-generate-tests', 'step-04c-aggregate', 'step-05-validate-and-complete']
lastStep: 'step-05-validate-and-complete'
lastSaved: '2026-12-26'
storyId: '21.2'
storyKey: '21-2-make-and-read-card-notes-on-my-phone'
storyFile: '_bmad-output/planning-artifacts/epics.md#story-212-make-and-read-card-notes-on-my-phone'
atddChecklistPath: '_bmad-output/test-artifacts/atdd-checklist-21-2-make-and-read-card-notes-on-my-phone.md'
generatedTestFiles:
  - 'frontend/e2e/phone-card-note.spec.ts'
  - 'frontend/e2e/phone-card-notes.spec.ts'
  - 'frontend/e2e/phone-pile.spec.ts'
  - 'frontend/e2e/phone.ts (new helpers)'
inputDocuments:
  - '_bmad-output/planning-artifacts/epics.md (Epic 21 gate, Story 21.2)'
  - '_bmad-output/implementation-artifacts/epic-21-context.md and deferred-work.md'
  - '_bmad-output/planning-artifacts/architecture/architecture-bookvie-2026-10-29/ARCHITECTURE-SPINE.md (AD-25)'
  - '_bmad-output/planning-artifacts/ux-designs/ux-bookvie-2026-10-28/DESIGN.md, EXPERIENCE.md and mockups/phone-layout.html'
  - '_bmad-output/test-artifacts/atdd-checklist-21-1-log-a-page-from-my-phone.md (precedent)'
  - '_bmad/tea/config.yaml'
  - 'TEA knowledge fragments, principles only: data-factories, component-tdd, test-quality, test-healing-patterns, selector-resilience, timing-debugging, fixture-architecture, network-first, test-levels-framework, test-priorities-matrix, ci-burn-in, playwright-cli'
  - 'frontend/e2e helpers and frontend/src'
acceptanceCriteria:
  - { id: AC-1, idSource: generated, text: 'Given Home with the Main book at p.271 When Oleg taps Add card note Then the panel fills the screen with no scrim and no bottom bar: a 64px header that stays put with Cancel left, "Card note" in the middle and Save note right; Note fills the height left, with Page (271) and Add another on one line under it, and the cursor in Note (UX-DR176, UX-DR177) And it is the desktop''s component with the same role, name, rules, messages and focus; only its buttons moved, and Save note submits its one form (AR119).' }
  - { id: AC-2, idSource: generated, text: 'Given two typed lines When Oleg taps Save note Then the note is saved, Home is back with focus on Add card note, `status` says "Card note saved.", and the card notes button reads one more, "5 card notes" (UX-DR191) And with Add another on, the panel stays open, as on the desktop, with the count of notes saved shown.' }
  - { id: AC-3, idSource: generated, text: 'Given a save that fails, and separately a missing Note or a bad Page When Oleg taps Save note Then "Couldn''t save. Your data wasn''t changed." shows directly under the header and is announced, from the live-region slot still inside the dialog, and the text stays; a field error shows at its field, which takes focus (AR119, NFR5).' }
  - { id: AC-4, idSource: generated, text: 'Given a card note opened with Edit When the panel shows Then it has the same header with "Edit card note", no Add another, and Delete after the fields, which asks to confirm as on the desktop (UX-DR177).' }
  - { id: AC-5, idSource: generated, text: 'Given typed text in the panel When Oleg presses Back (Esc in emulation) or Cancel Then the panel closes without asking and the page is where it was (UX-DR173) And when the window flips past the condition and back instead, the text is still there (AR115).' }
  - { id: AC-6, idSource: generated, text: 'Given the Page field When it takes focus Then the full keyboard opens, since Page also takes a range such as 12-14 (AR119).' }
  - { id: AC-7, idSource: generated, text: 'Given several Books with notes When Card notes renders at 360px and 412px Then in order come the `h1`, Search card notes with its label above the field and no placeholder, the view toggle at full width, the count line, and the boxes one per row at the page''s width, with cards at 80% of the box, centered; the box''s height, pile, pill, lift and fade are the desktop''s (UX-DR178, UX-DR180) And the search, the box links, the page-ref chips, Edit and "Go through as a pile" are at least 44px high.' }
  - { id: AC-8, idSource: generated, text: 'Given a search on the shelf When Oleg opens a box with matches and goes back Then the search text goes into the box and comes back, as on the desktop, and the chosen view is remembered in this browser.' }
  - { id: AC-9, idSource: generated, text: 'Given a Book with 12 notes When Oleg opens its pile Then it fills the screen above the bar: "Card notes" with the title under it, "×", one card filling the height left, Order, then Previous, "1 of 12" and Next, the two buttons 56px tall; a long note scrolls inside its card (UX-DR179) And the content, order and announcements are the desktop''s, and a swipe does nothing.' }
  - { id: AC-10, idSource: generated, text: 'Given the open pile When its element is examined Then it is the desktop''s component in the shell''s host, opened with `show()` and `closedby="closerequest"`, with no `aria-modal`; `main` and the header are `inert` and don''t scroll; it and the bar stack above everything in `main`; and Tab goes from the pile to the bar and back (AR118).' }
  - { id: AC-11, idSource: generated, text: 'Given the open pile When Oleg closes it with "×" or Back (Esc) Then the page is where it was and focus goes to the last viewed note''s Edit if shown, else "Go through as a pile", never to `body` (AR118) And the desktop still opens the pile with `showModal()`.' }
  - { id: AC-12, idSource: generated, text: 'Given the open pile When Oleg taps Home, Catalog or Card notes in the bar, or More Then the pile closes first, without its focus return or scroll; then the page opens with focus on its `h1`, or the More sheet opens; `main` and the header are no longer `inert` (AR118).' }
  - { id: AC-13, idSource: generated, text: 'Given the pile open while the window flips past the condition When it is then closed Then it stays as it was opened until then, and nothing is left `inert` (AR118).' }
  - { id: AC-14, idSource: generated, text: 'Given dark theme, forced colors and the window held sideways When the panel, the pile and Card notes render Then nothing scrolls sideways, the panel''s fields scroll under its header, and axe finds nothing new (UX-DR190).' }
  - { id: AC-15, idSource: generated, text: 'Given the changes above When `npm run check` runs Then it passes, with a phone leaf for each of the two jobs from start to finish (make a note, read notes), and no test from before Story 21.1 is edited.' }
---

# ATDD Checklist: Story 21.2 Make and read card notes on my phone

## Preflight

- **Branch:** `master` at `2aca87d`, clean at the start. Story 21.1 is `done`.
- **Stack:** `fullstack`, auto-detected. This story needs Playwright's `phone` project only (Chromium, 412 × 760, touch).
- **Story:** 15 Given/When/Then criteria with no ids, numbered AC-1 to AC-15 in source order. The source is `epics.md`; no story spec exists yet, so the build writes it.

## Generation Mode

AI generation, from the criteria and the source. The leaves were written in this session, not by the parallel API and E2E subagents that the config's `auto` allows: there is no API work (nothing on the server changes), and all leaves share one helper module.

## Test Strategy

One skipped leaf per criterion, all E2E. Its first assertion is the first that can fail.

| AC | Priority | File | First assertion |
|---|---|---|---|
| AC-1 | P0 | `phone-card-note` | the panel's box is the whole window |
| AC-2 | P0 | `phone-card-note` | **Save note** ends within the top 64px |
| AC-3 | P0 | `phone-card-note` | the couldn't-save line starts within 24px under the header |
| AC-4 | P1 | `phone-card-note` | the edit panel's box is the whole window |
| AC-5 | P0 | `phone-card-note` | **Cancel** ends within the top 64px |
| AC-6 | P1 | `phone-card-note` | Page and **Add another** share a line |
| AC-7 | P0 | `phone-card-notes` | each box is as wide as the page's column |
| AC-8 | P1 | `phone-card-notes` | the view toggle is as wide as the column |
| AC-9 | P0 | `phone-pile` | the pile's box is the screen above the bar |
| AC-10 | P0 | `phone-pile` | the pile has `closedby="closerequest"` |
| AC-11 | P0 | `phone-pile` | the pile's **Close** is square |
| AC-12 | P0 | `phone-pile` | the bar is on top while the pile is open |
| AC-13 | P1 | `phone-pile` | the pile isn't modal after the flip |
| AC-14 | P1 | `phone-card-notes` | the panel's box is the whole window, sideways |
| AC-15 | P0 | `phone-card-note` | **Save note** ends within the top 64px, on the way through both jobs |

**Behavior that already ships.** In AC-2, AC-5, AC-6, AC-8 and AC-11 most of the criterion works today (the save, Back, the range, the carried search, the focus return). Those leaves start with the part that is new, then check that the rest still holds in the new layout.

## Assumptions

1. **AC-3, "directly under the header":** the line starts 0 to 24px below it and ends above Note.
2. **AC-4:** **Delete** may stand beside Page or under it, but after it in the DOM.
3. **AC-1, the heading "in the middle":** within 40px of the window's middle. The mock centers it between the two buttons, which aren't equally wide.
4. **AC-9:** "×" may be a glyph or a drawing. The dialog's hidden name text must be hidden with `.visuallyHidden` or an attribute, so the visible texts are exactly "Card notes", the title, the note and the controls.
5. **AC-10, "don't scroll":** a swipe over the pile or over the bar leaves the page still. `inert` alone doesn't do that.
6. **AC-14, "scroll under its header":** at 860 × 200, as over the keyboard, each focused field ends up below the 64px header and stays at least 44px high.
7. **AC-15:** the leaf is the two jobs from start to finish. `npm run check` passing is the build's and the review's to run.

## Green-phase follow-ups

Parts that no ATDD leaf covers. The build, the review and automate covered each one; all ran green on 2026-12-26:

- **AC-1, AC-5:** the card note opened from Book detail, and from an open box with no notes. (done: `phone-card-note-follow-ups.spec.ts`, "the card note opened from Book detail, and from an open box with no notes")
- **AC-9, AC-11:** the pile opened from Book detail's Card notes block. (done: `phone-card-note-follow-ups.spec.ts`, "Book detail's pile has the phone's form")
- **AC-3:** a refused or failed save in edit mode, and a failed delete, on the phone. (done: `phone-card-note-follow-ups.spec.ts`, "in Edit card note a refusal shows at its field")
- **AC-10:** Tab from **More** on to the pile's first control. The leaf checks Tab from the pile to the bar and Shift+Tab back. (done: `phone-card-note-follow-ups.spec.ts`, "Tab goes from More on to the pile")
- **AC-12:** a tap on the bar with a modifier key, which opens another tab and shouldn't close the pile. (done: `phone-card-note-follow-ups.spec.ts`, "a bar link pressed with a modifier key leaves the pile open")
- **AC-14:** the three surfaces in light theme with axe, and long titles in the pile's header (`LONG_LIBRARY`). (done: `phone-card-note-follow-ups.spec.ts`, "in light theme axe finds nothing" and "a long title wraps in the pile at 360px")

## Earlier leaves

Earlier leaves: this story adds no input to a result existing leaves assert.

It does change the form of a panel that four of Story 21.1's leaves describe. The prototype run (below) showed exactly these fail once the feature lands. They date from Story 21.1, so the epic gate allows editing them. **The build changes them:**

| Leaf | What no longer holds | Change |
|---|---|---|
| `phone-follow-ups.spec.ts:230`, held sideways, a dialog's buttons stay in view | Save note is above the fields, not below | drop the card note part (AC-14 covers it); keep Start, Finish, Move and Duplicate |
| `phone-follow-ups.spec.ts:275`, Edit card note keeps three buttons on one row | the row is gone | remove (AC-4 and AC-14 cover it) |
| `phone-follow-ups.spec.ts:492`, a failed save's line shows above the buttons | the line is under the header | drop the card note case (AC-3 covers it) |
| `phone-messages.spec.ts:75`, a refused Page shows its message above the buttons | the message is below the header's buttons | expect the message in view, under Page (AC-3 has the short window) |

Edited in this red phase, still green: `phone-pages.spec.ts` AC-6 allows the card note and the pile a gap of 0 (21.1's checklist asked for this), and `phone-follow-ups.spec.ts` takes its swipe from `phone.ts`.

## Helper probes

Helpers reused: `addAnother`, `ANY_COUNT`, `isModal`, `noteField`, `pageField`, `recordStatus`, `statusTexts`, `storedChoice` (`card-note-add-another.ts`); `box`, `boxLinks`, `boxLook`, `boxName`, `boxOfBook`, `boxStates`, `cardNotesViewToggle`, `columnsOf`, `noteCount`, `pillLook`, `searchField`, `viewButton` and the "habit" seed (`card-note-boxes.ts`); `addCardNote`, `cardNotePanel`, `editPanel` (`card-note-keys.ts`); `chip` (`carried-search.ts`); `backToTop`, `scrollToY` (`back-to-top.ts`); `mainBookCard`, `sizeOf`, `storedBook` (`home.ts`); `topOf`, `bottomOf`, `firstLineRect`, `settled`, `designColor`, `rgbOf`, `routeCouldntSave` (`library.ts`); the pile's locators (`pile.ts`); `fitOf`, `misfits`, `historyPlace`, `sidewaysOverflow`, `onDesktop`, `mainBar`, `moreButton`, `moreSheet` (`phone.ts`). All unchanged, so not probed.
Helpers added, all in `phone.ts`: `textRuns` (every visible text in DOM order; `textExtent` measures one element), `notOnTop` (what is on top across an area; `coveredBy` compares boxes in `main` and ignores stacking), `headerOf` (a full-screen panel's header; Story 21.4 can reuse it), `precedes` (DOM order), `inertParts`, `swipe` (moved from `phone-follow-ups.spec.ts` and given a direction).
Extended: `nightly` takes the current page. It is a seed, not a measure.
Shipped numbers: AC-1 quotes a 64px header; `--full-screen-header-height` is 64px (token); asserted as quoted. AC-9 quotes 56px buttons; `--phone-pile-button-height` is 56px (token); asserted as quoted.
Shipped numbers: AC-7 quotes 44px controls; `--phone-control-min-height` is 44px (token); asserted as a minimum. The box's height, pile, pill, lift and fade are compared with a desktop page in the same leaf, not typed in.
Shipped numbers: the bar is 64px (`--bottom-bar-height`) and buttons and fields 48px (`--phone-button-height`); the desktop panel is 360px wide (`CardNotePanel.module.css`); asserted as measured.
Widths: borders asserted are whole pixels (1px, 0px), so no fractional width read.
Storage keys: no new localStorage key.

Probed with a temporary `phone-helpers.probe.spec.ts`: `TZ=Europe/Madrid npx playwright test --project=phone phone-helpers.probe --repeat-each=5`, at 360, 412 and 860px, light theme, device scale 1. 15 of 15 passed; the file is removed.

| Helper | Input | Returned | Wrong value refused |
|---|---|---|---|
| `textRuns` | two shown texts and a button; one text in `.visuallyHidden`'s clip, one `display: none` | the three shown, in order, with left 30px, italic, serif | both hidden texts left out |
| `notOnTop` | a dialog over a page; then an area 30px taller; then a button above the dialog | none; 9 points; the button named | yes |
| `headerOf` | a 64px header, `rgb(1, 2, 3)`, 1px solid | exactly that | 63px reads as 63 |
| `precedes` | header and paragraph, both ways | true; false | yes |
| `inertParts` | none, then `main`, then both; a decoy `header` inside `main` | each as set | yes |
| `swipe` | 200px up once, then twice more; 200px sideways | 188 to 207px, 595 to 621px, 191 to 206px | a sideways swipe moves an up-and-down scroller by 0 |

Render before read: every one-shot read in the 15 new leaves follows a web-first wait on shipped UI it needs, or is itself polled. Fixed on the way: AC-5 read **Save note** while it was moving between its two places, and AC-15 recorded `status` before "Card note saved." had arrived.

## TDD Red Phase

Each leaf ran from a temporary un-skipped copy against the shipped app, after the probes last passed. **15 of 15 failed, each at its first assertion.** The copies are removed.

| AC | Shipped result |
|---|---|
| AC-1, AC-4, AC-14 | the panel is a small centered dialog |
| AC-2, AC-15 | **Save note** ends at 578px |
| AC-3 | the line starts about 440px under the header's place |
| AC-5 | **Cancel** ends at 448px in a 500px window |
| AC-6 | Page and **Add another** are 50.5px apart |
| AC-7 | the boxes are narrower than the column |
| AC-8 | the toggle is 115px wide, not 380px |
| AC-9 | the pile is a centered dialog |
| AC-10 | no `closedby` |
| AC-11 | **Close** is 24px wider than it is tall |
| AC-12 | the pile's modal covers the bar |
| AC-13 | the pile is modal |

**Every assertion has also been seen to pass.** The leaves ran against a throwaway prototype of the feature in a separate git worktree, six times each: 90 of 90 passed. The prototype is deleted. It and the first red run exposed five leaf bugs, all fixed: the two under "Render before read", a wrong default view in AC-7 and AC-8 (the fixture stores List), a read of Page after Note had taken focus in AC-14, and a tap on the disabled **Previous** in AC-14.

## Implementation checklist

1. The card note panel: AC-1, AC-2, AC-4, AC-5, AC-6.
   - The fields, the form and the live-region slot must stay the same elements when the layout flips; only the buttons move.
   - The scroller needs `scroll-padding-top` for the header, or a focused field ends up under it (AC-14).
2. The alert line under the header, and field errors: AC-3. Update the four 21.1 leaves listed above.
3. The Card notes page: AC-7, AC-8. `ViewToggle` is shared with Catalog and with Stats' range, so a full-width toggle must not widen Stats.
4. The pile opened with `show()`: AC-9, AC-10, AC-11, AC-13. The page behind needs its own scroll lock, and `useAlertDialog`'s Tab cycle must not run.
5. A press on the bar closes the pile first: AC-12.
6. Both jobs and the look: AC-14, AC-15.
7. The full `npm run check`, then the check on the A34 by hand (AR123), recorded in the story's spec.

Un-skip a leaf when its task starts, and see it fail before making it pass. From `frontend/`:

- `npx playwright test --project=phone phone-card phone-pile`
- `npx playwright test --project=phone -g "Story 21.2.*AC-12"`

## Suite

- The `phone` project as committed: 47 passed, 15 skipped (the new leaves).
- `npm run check:api` passes (Prettier, `tsc -b`, oxlint, 549 node tests).
- The full `npm run check` was not run.
