// Story 21.2's card note on the phone (UX-DR176, UX-DR177, AR115, AR119): the
// full-screen panel with its buttons in the header, a save, what a failure and
// a refusal show, edit mode, Back and a flip of the layout, the Page field, and
// the two jobs from start to finish: make a note, read notes. Esc stands in for
// Back. The `phone` project runs these (412 × 760, touch).

import type { Locator, Page } from '@playwright/test'
import {
  addAnother,
  ANY_COUNT,
  isModal,
  noteField,
  pageField,
  recordStatus,
  statusTexts,
} from './card-note-add-another.ts'
import { box as noteBox, boxName } from './card-note-boxes.ts'
import { addCardNote, cardNotePanel, editPanel, SAVED } from './card-note-keys.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, storedBook } from './home.ts'
import {
  bottomOf,
  COULDNT_SAVE,
  designColor,
  firstLineRect,
  rgbOf,
  routeCouldntSave,
  settled,
  SURFACE_INSET,
  topOf,
} from './library.ts'
import {
  DDIA,
  fitOf,
  headerOf,
  historyPlace,
  mainBar,
  misfits,
  NARROW,
  nightly,
  notOnTop,
  precedes,
  TOO_WIDE,
  UPRIGHT,
} from './phone.ts'
import { announcement, cardNotesPage, nextButton, pile, pileOpener, position } from './pile.ts'

const HEADER = 64
const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true })
const saveOf = (panel: Locator) => button(panel, 'Save note')
const cancelOf = (panel: Locator) => button(panel, 'Cancel')
const middle = async (part: Locator) => ((await topOf(part)) + (await bottomOf(part))) / 2
const notesLink = (page: Page, name: string) => mainBookCard(page).getByRole('link', { name, exact: true })

/** Taps the Main book card's **Add card note** and returns the open panel. */
async function openPanel(page: Page): Promise<Locator> {
  await addCardNote(page).tap()
  const panel = cardNotePanel(page)
  await expect(panel).toBeVisible()
  await settled(panel)
  return panel
}

test.describe('Story 21.2 the card note on the phone (ATDD)', () => {
  // Nothing stored, so Card notes opens in Boxes: the fixture's default stores List.
  test.use({ cardNotesView: null })

  test.skip('[P0] AC-1 Add card note fills the screen: a 64px header with Cancel, the heading and Save note, and Note over one line of Page and Add another', async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    const server = await seededServer(nightly(4, 271))
    for (const size of [UPRIGHT, NARROW]) {
      const at = `${size.width}px`
      await page.setViewportSize(size)
      await page.goto(server.url)
      const panel = await openPanel(page)

      // The criterion: the panel is the whole window.
      await expect.poll(() => panel.boundingBox(), at).toEqual({ x: 0, y: 0, ...size })
      // The desktop's modal, so nothing behind it can be reached: the bar included.
      expect(await isModal(panel), at).toBe(true)
      expect(await notOnTop(panel, { x: 0, y: 0, ...size }), at).toEqual([])
      await expect(panel, at).toHaveCSS('background-color', rgbOf(designColor('surface')))

      const header = await headerOf(panel)
      expect(header, at).toEqual({
        box: { x: 0, y: 0, width: size.width, height: HEADER },
        backgroundColor: SURFACE_INSET,
        borderBottom: '1px solid',
      })
      const [cancel, save] = [cancelOf(panel), saveOf(panel)]
      const heading = await firstLineRect(panel.getByRole('heading', { name: 'Card note', exact: true }))
      const [left, right] = [(await cancel.boundingBox())!, (await save.boundingBox())!]
      expect((await firstLineRect(cancel)).x, at).toBeCloseTo(16, 0)
      expect(right.x + right.width, at).toBeCloseTo(size.width - 16, 0)
      expect(left.x + left.width, at).toBeLessThanOrEqual(heading.x)
      expect(heading.x + heading.width, at).toBeLessThanOrEqual(right.x)
      expect(Math.abs(heading.x + heading.width / 2 - size.width / 2), at).toBeLessThanOrEqual(40)
      expect(left.height, at).toBeGreaterThanOrEqual(44)
      expect(right.height, at).toBe(48)
      await expect(cancel, at).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
      await expect(cancel, at).toHaveCSS('border-top-width', '0px')
      await expect(panel.getByRole('button'), at).toHaveText(['Cancel', 'Save note'])

      // Save note submits the panel's one form, from wherever it stands.
      await expect(panel.locator('form'), at).toHaveCount(1)
      expect(
        await save.evaluate((element) => {
          const { type, form } = element as HTMLButtonElement
          return type === 'submit' && form !== null && form === element.closest('dialog')!.querySelector('form')
        }),
        at,
      ).toBe(true)

      const [note, field, another] = [noteField(panel), pageField(panel), addAnother(panel)]
      await expect(field, at).toHaveValue('271')
      await expect(note, at).toBeFocused()
      expect(await precedes(save, note), at).toBe(true)
      expect(await topOf(note), at).toBeGreaterThanOrEqual(HEADER)
      expect(Math.abs((await middle(field)) - (await middle(another))), at).toBeLessThanOrEqual(4)
      expect(await bottomOf(note), at).toBeLessThanOrEqual(await topOf(field))
      expect(await bottomOf(field), at).toBeGreaterThanOrEqual(size.height - 32)
      expect(await bottomOf(field), at).toBeLessThanOrEqual(size.height)

      // Note takes what is left: a window 280px shorter, as over the keyboard, takes it all from Note.
      const tall = (await note.boundingBox())!.height
      await page.setViewportSize({ width: size.width, height: size.height - 280 })
      await expect.poll(async () => (await note.boundingBox())!.height, at).toBeCloseTo(tall - 280, 0)
      for (const part of [cancel, save, note, field, another]) await expect(part, at).toBeInViewport({ ratio: 1 })
    }
  })

  test.skip('[P0] AC-2 Save note in the header saves two typed lines and returns to Home, now 5 card notes; Add another keeps the panel open with its count', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(4, 271))
    await page.goto(server.url)
    const panel = await openPanel(page)

    // The criterion's new part: Save note is in the header, above any keyboard.
    await expect.poll(() => bottomOf(saveOf(panel))).toBeLessThanOrEqual(HEADER)

    const idea = 'Retrying a write is only safe\nif doing it twice changes nothing.'
    await noteField(panel).fill(idea)
    await saveOf(panel).tap()
    await expect(panel).toHaveCount(0)
    await expect(addCardNote(page)).toBeFocused()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(notesLink(page, '5 card notes')).toHaveText('5 card notes')
    expect(storedBook(server, DDIA.id).cardNotes).toContainEqual(
      expect.objectContaining({ text: idea, pageStart: 271 }),
    )

    // With Add another on, the panel stays for the next note, at the narrowest width too.
    await page.setViewportSize(NARROW)
    await openPanel(page)
    await addAnother(panel).tap()
    for (const [n, count] of [
      [1, '1 note saved'],
      [2, '2 notes saved'],
    ] as const) {
      await noteField(panel).fill(`Another ${n}`)
      await saveOf(panel).tap()
      const line = panel.getByText(ANY_COUNT)
      await expect(line).toHaveText(count)
      await expect(line).toBeInViewport({ ratio: 1 })
      await expect(noteField(panel)).toHaveValue('')
      await expect(noteField(panel)).toBeFocused()
      await expect(pageField(panel)).toHaveValue('271')
      await expect(panel.getByRole('status')).toHaveText(SAVED)
    }
    expect(misfits(await fitOf(panel), 0)).toEqual([])
    expect(await panel.evaluate((dialog) => dialog.scrollWidth - dialog.clientWidth)).toBe(0)
    await cancelOf(panel).tap()
    await expect(notesLink(page, '7 card notes')).toBeVisible()
  })

  test.skip("[P0] AC-3 a save that fails says so directly under the header, and a missing Note or a bad Page says so at its field, with what's typed kept", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(4, 271))
    await page.goto(server.url)
    const panel = await openPanel(page)
    const [note, field, save] = [noteField(panel), pageField(panel), saveOf(panel)]

    // Refusals first, from the real server: the message is at the field, which takes focus.
    const refused = async (at: string, target: Locator, message: string) => {
      await save.tap()
      await expect(target, at).toBeFocused()
      await expect(target, at).toHaveAttribute('aria-invalid', 'true')
      await expect(target, at).toHaveAccessibleDescription(message)
      const line = panel.locator('p').getByText(message, { exact: true })
      await expect(line, at).toBeInViewport({ ratio: 1 })
      expect(await topOf(line), at).toBeGreaterThanOrEqual(await bottomOf(target))
      // Clear of the header, where the save button still is.
      expect(await topOf(target), at).toBeGreaterThanOrEqual(await bottomOf(save))
      await expect(save, at).toBeInViewport({ ratio: 1 })
    }
    const couldntSave = async (at: string) => {
      await routeCouldntSave(page, '/api/intents/add-card-note')
      await note.fill('An idea')
      await field.fill('271')
      await save.tap()
      const line = panel.getByRole('alert')
      await expect(line, at).toHaveText(COULDNT_SAVE)
      // The criterion: the line is directly under the 64px header, above the fields.
      await expect.poll(async () => Math.abs((await topOf(line)) - HEADER - 12), at).toBeLessThanOrEqual(12)
      expect(await bottomOf(line), at).toBeLessThanOrEqual(await topOf(note))
      await expect(line, at).toBeInViewport({ ratio: 1 })
      await expect(note, at).toHaveValue('An idea')
      await expect(field, at).toHaveValue('271')
      await page.unroute('**/api/intents/add-card-note')
    }

    await couldntSave('upright')
    // The same with the window as short as over the keyboard.
    for (const size of [UPRIGHT, { width: UPRIGHT.width, height: 420 }]) {
      const at = `${size.height}px tall`
      await page.setViewportSize(size)
      await note.fill('')
      await refused(at, note, 'Note is required.')
      await note.fill('An idea')
      await field.fill('9999')
      await refused(at, field, 'Page must be between 1 and 616.')
      await expect(note, at).toHaveValue('An idea')
      await expect(field, at).toHaveValue('9999')
      expect(storedBook(server, DDIA.id).cardNotes, at).toHaveLength(4)
    }
    await couldntSave('short')
  })

  test.skip('[P1] AC-4 Edit opens the same full screen as "Edit card note", with Delete after the fields asking to confirm', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(2))
    await page.goto(cardNotesPage(server, DDIA.id))
    await button(page.getByRole('main'), 'Edit p.10').tap()
    const panel = editPanel(page)
    await expect(panel).toBeVisible()
    await settled(panel)

    // The criterion: the panel is the whole window.
    await expect.poll(() => panel.boundingBox()).toEqual({ x: 0, y: 0, ...UPRIGHT })
    expect((await headerOf(panel)).box).toEqual({ x: 0, y: 0, width: UPRIGHT.width, height: HEADER })
    for (const part of [cancelOf(panel), saveOf(panel)]) expect(await bottomOf(part)).toBeLessThanOrEqual(HEADER)
    await expect(panel.getByRole('heading', { name: 'Edit card note', exact: true })).toBeInViewport({ ratio: 1 })
    await expect(noteField(panel)).toHaveValue('Idea 1')
    await expect(pageField(panel)).toHaveValue('10')
    await expect(addAnother(panel)).toHaveCount(0)

    const remove = button(panel, 'Delete')
    await expect(remove).toBeInViewport({ ratio: 1 })
    expect(await precedes(pageField(panel), remove)).toBe(true)
    // Beside Page or under it, never above it.
    expect(await middle(remove)).toBeGreaterThanOrEqual((await middle(pageField(panel))) - 4)
    expect((await remove.boundingBox())!.height).toBe(48)

    await remove.tap()
    const confirm = page.getByRole('alertdialog', { name: 'Delete this card note?', exact: true })
    await expect(confirm).toBeVisible()
    await settled(confirm)
    expect(misfits(await fitOf(confirm))).toEqual([])
    await cancelOf(confirm).tap()
    await expect(confirm).toHaveCount(0)
    await expect(remove).toBeFocused()

    await remove.tap()
    await button(confirm, 'Delete card note').tap()
    await expect(panel).toHaveCount(0)
    await expect(button(page.getByRole('main'), 'Edit p.20')).toBeFocused()
    expect(storedBook(server, DDIA.id).cardNotes).toHaveLength(1)
  })

  test.skip('[P0] AC-5 Back or Cancel drops the typed text without asking and leaves the page where it was; a flip of the layout keeps the text', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(4, 271))
    await page.setViewportSize({ width: UPRIGHT.width, height: 500 })
    await page.goto(server.url)
    const opener = addCardNote(page)
    await expect(opener).toBeVisible()
    // Partway down the page, so a page that moved would show.
    await opener.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
    const scrollY = () => page.evaluate(() => window.scrollY)
    const before = { scrollY: await scrollY(), history: await historyPlace(page) }
    expect(before.scrollY).toBeGreaterThan(0)

    const panel = cardNotePanel(page)
    for (const [way, close] of [
      ['Cancel', () => cancelOf(panel).tap()],
      ['Back', () => page.keyboard.press('Escape')],
    ] as const) {
      await openPanel(page)
      // The criterion's new part: Cancel is in the header.
      await expect.poll(() => bottomOf(cancelOf(panel)), way).toBeLessThanOrEqual(HEADER)
      await noteField(panel).fill('Half a thought')
      await close()
      await expect(panel, way).toHaveCount(0)
      await expect(page.getByRole('alertdialog'), way).toHaveCount(0)
      await expect(opener, way).toBeFocused()
      expect(await scrollY(), way).toBe(before.scrollY)
      expect(await historyPlace(page), way).toEqual(before.history)
    }
    expect(storedBook(server, DDIA.id).cardNotes).toHaveLength(4)

    // A flip past the condition and back: the same fields, in the desktop's form meanwhile.
    await openPanel(page)
    const [note, field] = [noteField(panel), pageField(panel)]
    await expect(note).toHaveValue('')
    await note.fill('Half a thought')
    await field.fill('12-14')
    for (const part of [note, field]) await part.evaluate((element) => element.setAttribute('data-kept', ''))
    for (const size of [TOO_WIDE, UPRIGHT]) {
      await page.setViewportSize(size)
      await expect.poll(async () => (await panel.boundingBox())!.width).toBe(size === TOO_WIDE ? 360 : UPRIGHT.width)
      await expect
        .poll(async () => {
          // `null` while the button is moving to its other place.
          const [save, page] = [await saveOf(panel).boundingBox(), await field.boundingBox()]
          return save && page && save.y > page.y + page.height
        }, `Save note under the fields at ${size.width}px`)
        .toBe(size === TOO_WIDE)
      await expect(note).toHaveValue('Half a thought')
      await expect(field).toHaveValue('12-14')
      for (const part of [note, field]) await expect(part).toHaveAttribute('data-kept', '')
    }
  })

  test.skip('[P1] AC-6 Page, beside Add another, asks for the full keyboard and takes the range 12-14', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const panel = await openPanel(page)
    const field = pageField(panel)

    // The field in its phone form. That it asks for no number keyboard ships, and must stay.
    await expect
      .poll(async () => Math.abs((await middle(field)) - (await middle(addAnother(panel)))))
      .toBeLessThanOrEqual(4)
    expect(
      await field.evaluate((element) => {
        const { type, inputMode, pattern } = element as HTMLInputElement
        return { type, fullKeyboard: ['', 'text'].includes(inputMode), pattern }
      }),
    ).toEqual({ type: 'text', fullKeyboard: true, pattern: '' })

    await noteField(panel).fill('A range')
    await field.fill('12-14')
    await saveOf(panel).tap()
    await expect(panel).toHaveCount(0)
    expect(storedBook(server, DDIA.id).cardNotes).toContainEqual(
      expect.objectContaining({ text: 'A range', pageStart: 12, pageEnd: 14 }),
    )
  })

  test.skip('[P0] AC-15 by tapping alone, Oleg makes a note on Home, then reads his notes from the bar: box, pile, last note, close', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(4, 271))
    await page.goto(server.url)

    // Make a note.
    await addCardNote(page).tap()
    const panel = cardNotePanel(page)
    await expect(panel).toBeVisible()
    // The first new step: Save note where the thumb finds it, in the header.
    await expect.poll(() => bottomOf(saveOf(panel))).toBeLessThanOrEqual(HEADER)
    await noteField(panel).fill('The slowest one percent\nare the best customers.')
    await saveOf(panel).tap()
    await expect(notesLink(page, '5 card notes')).toBeVisible()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    await recordStatus(page)

    // Read notes.
    await mainBar(page).getByRole('link', { name: 'Card notes', exact: true }).tap()
    await noteBox(page, boxName(DDIA.title, 5)).tap()
    await expect(page).toHaveURL(cardNotesPage(server, DDIA.id))
    await pileOpener(page.getByRole('main')).tap()
    const dialog = pile(page, DDIA.title)
    await expect(position(dialog)).toHaveText('1 of 5')
    for (let n = 2; n <= 5; n++) {
      await nextButton(dialog).tap()
      await expect(position(dialog)).toHaveText(`${n} of 5`)
    }
    // The note just made is the last, by its page.
    await expect(dialog.getByText('The slowest one percent are the best customers.', { exact: true })).toBeInViewport({
      ratio: 1,
    })
    await expect(announcement(dialog)).toHaveText(/^Note 5 of 5, p\.271: The slowest one percent/)
    await button(dialog, 'Close').tap()
    await expect(dialog).toHaveCount(0)
    await expect(button(page.getByRole('main'), 'Edit p.271')).toBeFocused()
    // The pile speaks for itself; the page's own status says nothing more.
    expect((await statusTexts(page)).filter((text) => text !== '')).toEqual([])
  })
})
