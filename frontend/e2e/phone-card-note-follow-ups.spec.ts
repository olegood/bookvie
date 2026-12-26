// Story 21.2's follow-ups on the phone, what its ATDD leaves leave open: the
// card note opened from Book detail and from an open box with no notes, edit
// mode's refusals and failures and its fit, a press while a save is out, a
// refusal as the keyboard opens, one or both fields, and focus and the couldn't-save line over a
// change of layout; the pile opened from Book detail, Tab from the bar back to
// it, a bar link pressed with a modifier key, a long title, a long note,
// and the pile held sideways or in a shorter window still; the look in light theme, and the toggles that keep their width.
// Then what automate added: Enter in Page, Back over the delete dialog, a save in edit mode, Card notes tapped where it
// already is, leaving through the history with an overlay open, a desktop pile in a shrunk window, and More's links with a
// modifier key.
// The `phone` project runs these (412 × 760, touch).

import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { addAnother, isModal, noteField, pageField } from './card-note-add-another.ts'
import { boxLinks, viewButton } from './card-note-boxes.ts'
import { addCardNote, cardNotePanel, cardNotesBlock, editPanel, SAVED } from './card-note-keys.ts'
import { twoFrames } from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { sizeOf, storedBook } from './home.ts'
import { ADD_CARD_NOTE, DELETE_CARD_NOTE, EDIT_CARD_NOTE } from './intents.ts'
import {
  AXE_TAGS,
  bottomOf,
  COULDNT_SAVE,
  firstLineRect,
  detailButton,
  holdRoute,
  routeCouldntSave,
  settled,
  topOf,
} from './library.ts'
import {
  DDIA,
  fitOf,
  headerOf,
  historyPlace,
  inertParts,
  LONG_LIBRARY,
  LONG_MAIN,
  mainBar,
  misfits,
  moreButton,
  moreSheet,
  NARROW,
  nightly,
  notOnTop,
  openMore,
  pinSans,
  SIDEWAYS,
  sidewaysOverflow,
  swipe,
  TOO_WIDE,
  UPRIGHT,
} from './phone.ts'
import { cardNotesPage, nextButton, orderGroup, pile, pileOpener, position, previousButton } from './pile.ts'
import { rangePicker } from './stats.ts'

const button = (scope: Locator, name: string) => scope.getByRole('button', { name, exact: true })
const scrollY = (page: Page) => page.evaluate(() => window.scrollY)
const middle = async (part: Locator) => ((await topOf(part)) + (await bottomOf(part))) / 2
const NOTE_REFUSED = 'Note is required.'
const PAGE_REFUSED = 'Page must be between 1 and 616.'
/** A refused field's message in the panel, not the same text in `alert`. */
const messageOf = (panel: Locator, text: string) => panel.locator('p').getByText(text, { exact: true })

/** Taps `opener` and waits until `dialog` is drawn. */
async function openWith(opener: Locator, dialog: Locator): Promise<void> {
  await opener.tap()
  await expect(dialog).toBeVisible()
  await settled(dialog)
}

test.describe('Story 21.2 follow-ups on the phone', () => {
  // Nothing stored, so Card notes opens in Boxes: the fixture's default stores List.
  test.use({ cardNotesView: null })

  test('[P1] the card note opened from Book detail, and from an open box with no notes, fills the screen and gives focus back', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(0, 271))
    for (const [from, url] of [
      ['Book detail', `${server.url}/book/${DDIA.id}`],
      ['an open box', cardNotesPage(server, DDIA.id)],
    ]) {
      await page.goto(url)
      const opener = detailButton(page, 'Add card note')
      const panel = cardNotePanel(page)
      await openWith(opener, panel)
      expect(await panel.boundingBox(), from).toEqual({ x: 0, y: 0, ...UPRIGHT })
      expect((await headerOf(panel)).box.height, from).toBe(64)
      await expect(pageField(panel), from).toHaveValue('271')
      await button(panel, 'Cancel').tap()
      await expect(panel, from).toHaveCount(0)
      await expect(opener, from).toBeFocused()
    }
  })

  test('[P1] in Edit card note a refusal shows at its field, a failed save under the header, and a failed delete in its dialog, with the text kept', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(2))
    await page.goto(cardNotesPage(server, DDIA.id))
    const panel = editPanel(page)
    await openWith(detailButton(page, 'Edit p.10'), panel)
    const [note, field, save] = [noteField(panel), pageField(panel), button(panel, 'Save note')]
    // As short as over the keyboard.
    await page.setViewportSize({ width: UPRIGHT.width, height: 300 })
    await note.fill('A better idea')
    await field.fill('9999')
    await save.tap()
    await expect(field).toBeFocused()
    const message = messageOf(panel, PAGE_REFUSED)
    await expect(message).toBeInViewport({ ratio: 1 })
    expect(await topOf(message)).toBeGreaterThanOrEqual(await bottomOf(field))

    await field.fill('12')
    await routeCouldntSave(page, EDIT_CARD_NOTE)
    await panel.evaluate((dialog) => dialog.scrollTo({ top: dialog.scrollHeight, behavior: 'instant' }))
    await save.tap()
    const line = panel.getByRole('alert')
    await expect(line).toHaveText(COULDNT_SAVE)
    await expect.poll(async () => Math.abs((await topOf(line)) - 76)).toBeLessThanOrEqual(12)
    await expect(line).toBeInViewport({ ratio: 1 })

    await routeCouldntSave(page, DELETE_CARD_NOTE)
    await button(panel, 'Delete').tap()
    const confirm = page.getByRole('alertdialog', { name: 'Delete this card note?', exact: true })
    await button(confirm, 'Delete card note').tap()
    await expect(confirm.getByRole('alert')).toHaveText(COULDNT_SAVE)
    await expect(confirm.getByRole('alert')).toBeInViewport({ ratio: 1 })
    await button(confirm, 'Cancel').tap()
    await expect(button(panel, 'Delete')).toBeFocused()
    await expect(note).toHaveValue('A better idea')
    await expect(field).toHaveValue('12')
    expect(storedBook(server, DDIA.id).cardNotes).toHaveLength(2)
  })

  test('[P1] while a save is out, Cancel and Back do nothing, and the page behind stays still', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    // Book detail, since Home has nothing to scroll here.
    await page.goto(`${server.url}/book/${DDIA.id}`)
    const release = await holdRoute(page, `**${ADD_CARD_NOTE}`)
    const panel = cardNotePanel(page)
    await openWith(detailButton(page, 'Add card note'), panel)
    const root = page.locator('html')
    expect(await root.evaluate((html) => html.scrollHeight - html.clientHeight)).toBeGreaterThan(300)
    await expect(root).toHaveCSS('overflow-y', 'hidden')
    const before = await scrollY(page)
    await swipe(panel, { y: -300, times: 2 })
    expect(await scrollY(page)).toBe(before)
    await noteField(panel).fill('An idea')
    await button(panel, 'Save note').tap()
    await expect(button(panel, 'Save note')).toHaveAttribute('aria-disabled', 'true')
    await button(panel, 'Cancel').tap()
    // With no press between them, Chrome closes the dialog on the second without asking (no `cancel`).
    await panel.evaluate((dialog) => dialog.addEventListener('close', () => dialog.setAttribute('data-closed', '')))
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await expect(panel).toHaveAttribute('data-closed', '')
    await expect(panel).toBeVisible()
    expect(await isModal(panel)).toBe(true)
    expect(await panel.boundingBox()).toEqual({ x: 0, y: 0, ...UPRIGHT })
    await expect(noteField(panel)).toHaveValue('An idea')
    await swipe(panel, { y: -300, times: 2 })
    expect(await scrollY(page)).toBe(before)
    release()
    await expect(panel).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText(SAVED)
  })

  test('[P1] a refused Page stays explained when the keyboard then shortens the window, until Oleg goes to the other field', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const panel = cardNotePanel(page)
    await openWith(addCardNote(page), panel)
    const [note, field, message] = [noteField(panel), pageField(panel), messageOf(panel, PAGE_REFUSED)]
    await note.fill('An idea')
    await field.fill('9999')
    await button(panel, 'Save note').tap()
    await expect(field).toBeFocused()
    await expect(message).toBeInViewport({ ratio: 1 })
    const short = { width: UPRIGHT.width, height: 260 }
    await page.setViewportSize(short)
    await expect(message).toBeInViewport({ ratio: 1 })

    // In Note, the same change of the window scrolls nothing.
    await page.setViewportSize(UPRIGHT)
    await note.focus()
    await panel.evaluate((dialog) => dialog.scrollTo({ top: 0, behavior: 'instant' }))
    await page.setViewportSize(short)
    await expect.poll(async () => (await sizeOf(panel)).height).toBe(short.height)
    await twoFrames(page)
    await expect(message).not.toBeInViewport()
  })

  test('[P1] an empty Note stays explained in a window as short as sideways over the keyboard, and Page too when both are refused', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    const panel = cardNotePanel(page)
    const [note, field, save] = [noteField(panel), pageField(panel), button(panel, 'Save note')]
    const noteMessage = messageOf(panel, NOTE_REFUSED)
    const refuseBoth = async () => {
      await page.goto(server.url)
      await openWith(addCardNote(page), panel)
      await field.fill('9999')
      await save.tap()
      await expect(note).toBeFocused()
    }
    // Refused in the short window, then refused before it gets short.
    const short = { width: SIDEWAYS.width, height: 160 }
    await page.setViewportSize(short)
    await refuseBoth()
    await expect(noteMessage).toBeInViewport({ ratio: 1 })
    await page.setViewportSize(SIDEWAYS)
    await refuseBoth()
    await page.setViewportSize(short)
    await expect(noteMessage).toBeInViewport({ ratio: 1 })

    await field.focus()
    await expect(messageOf(panel, PAGE_REFUSED)).toBeInViewport({ ratio: 1 })

    // Corrected: a resize no longer moves the line being typed under the header.
    await note.focus()
    await page.keyboard.type('An idea')
    await panel.evaluate((dialog) => dialog.scrollTo({ top: 0, behavior: 'instant' }))
    const before = await topOf(note)
    await page.setViewportSize({ width: short.width, height: 150 })
    await expect.poll(async () => (await sizeOf(panel)).height).toBe(150)
    await twoFrames(page)
    expect(await topOf(note)).toBe(before)
  })

  test('[P1] at 360px a refused Page says so on one line, with Add another or Delete still level with the field', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(1))
    await page.setViewportSize(NARROW)
    for (const [mode, url, opener, panel, beside] of [
      ['add', server.url, addCardNote(page), cardNotePanel(page), addAnother(cardNotePanel(page))],
      [
        'edit',
        cardNotesPage(server, DDIA.id),
        detailButton(page, 'Edit p.10'),
        editPanel(page),
        button(editPanel(page), 'Delete'),
      ],
    ] as const) {
      await page.goto(url)
      await openWith(opener, panel)
      const [field, message] = [pageField(panel), messageOf(panel, PAGE_REFUSED)]
      await noteField(panel).fill('An idea')
      await field.fill('9999')
      await button(panel, 'Save note').tap()
      await expect(message, mode).toBeInViewport({ ratio: 1 })
      const line = await firstLineRect(message)
      expect((await sizeOf(message)).height, mode).toBeLessThan(2 * line.height)
      expect((await sizeOf(field)).width, mode).toBe(140)
      expect(Math.abs((await middle(beside)) - (await middle(field))), mode).toBeLessThanOrEqual(1)
      expect(await topOf(message), mode).toBeGreaterThanOrEqual(await bottomOf(field))
    }
  })

  test("[P1] a failed save's line survives a change of layout, and the next failure is announced in the panel either way", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    await routeCouldntSave(page, ADD_CARD_NOTE)
    const panel = cardNotePanel(page)
    await openWith(addCardNote(page), panel)
    await noteField(panel).fill('An idea')
    const line = panel.getByRole('alert')
    const failAgain = async (at: string) => {
      // Emptied by hand, so the text seen next is this save's.
      await line.evaluate((alert) => (alert.textContent = ''))
      await button(panel, 'Save note').tap()
      await expect(line, at).toHaveText(COULDNT_SAVE)
      await expect(line, at).toBeInViewport({ ratio: 1 })
      expect((await sizeOf(line)).height, at).toBeGreaterThan(10)
    }
    await failAgain('on the phone')
    for (const size of [TOO_WIDE, UPRIGHT]) {
      const at = `${size.width}px`
      await page.setViewportSize(size)
      await expect.poll(async () => (await sizeOf(panel)).width, at).toBe(size === TOO_WIDE ? 360 : UPRIGHT.width)
      await expect(line, at).toHaveText(COULDNT_SAVE)
      await expect(line, at).toBeInViewport({ ratio: 1 })
      expect((await sizeOf(line)).height, at).toBeGreaterThan(10)
      await failAgain(at)
      await expect(noteField(panel), at).toHaveValue('An idea')
    }
  })

  test('[P1] Edit card note fits at 360px and held sideways: its header on one line, Delete level with Page, and Page clear of the header', async ({
    page,
    seededServer,
  }) => {
    await pinSans(page)
    const server = await seededServer(nightly(1))
    const panel = editPanel(page)
    for (const size of [NARROW, SIDEWAYS]) {
      const at = `${size.width}px`
      await page.setViewportSize(size)
      await page.goto(cardNotesPage(server, DDIA.id))
      await openWith(detailButton(page, 'Edit p.10'), panel)
      const heading = panel.getByRole('heading', { name: 'Edit card note', exact: true })
      const [cancel, title, save] = [
        await firstLineRect(button(panel, 'Cancel')),
        await firstLineRect(heading),
        (await button(panel, 'Save note').boundingBox())!,
      ]
      expect((await sizeOf(heading)).height, at).toBeLessThan(2 * title.height)
      expect(cancel.x, at).toBeGreaterThanOrEqual(15.5)
      expect(cancel.x + cancel.width, at).toBeLessThanOrEqual(title.x)
      expect(title.x + title.width, at).toBeLessThanOrEqual(save.x)
      expect(save.x + save.width, at).toBeLessThanOrEqual(size.width - 15.5)

      const field = pageField(panel)
      const remove = button(panel, 'Delete')
      expect(Math.abs((await middle(remove)) - (await middle(field))), at).toBeLessThanOrEqual(1)
      expect(await panel.evaluate((dialog) => dialog.scrollWidth - dialog.clientWidth), at).toBe(0)
      await field.focus()
      await expect(field, at).toBeInViewport({ ratio: 1 })
      expect(await topOf(field), at).toBeGreaterThanOrEqual(64)
    }
  })

  test('[P1] a pile opened on the phone fills the whole window, on top of the page, once the window grows past the layout', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    await page.goto(cardNotesPage(server, DDIA.id))
    const dialog = pile(page, DDIA.title)
    await openWith(pileOpener(page.getByRole('main')), dialog)
    await page.setViewportSize(TOO_WIDE)
    await expect.poll(() => dialog.boundingBox()).toEqual({ x: 0, y: 0, ...TOO_WIDE })
    // The bar goes a moment after the pile takes its place.
    await expect.poll(() => notOnTop(dialog, { x: 0, y: 0, ...TOO_WIDE })).toEqual([])
  })

  test('[P2] a change of layout that takes the focused button away puts focus in Note, and leaves it on a field', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const panel = cardNotePanel(page)
    await openWith(addCardNote(page), panel)
    for (const size of [TOO_WIDE, UPRIGHT]) {
      const width = size === TOO_WIDE ? 360 : UPRIGHT.width
      await button(panel, 'Cancel').focus()
      await page.setViewportSize(size)
      await expect.poll(async () => (await sizeOf(panel)).width).toBe(width)
      await expect(noteField(panel)).toBeFocused()
    }
    await pageField(panel).focus()
    await page.setViewportSize(TOO_WIDE)
    await expect.poll(async () => (await sizeOf(panel)).width).toBe(360)
    await expect(pageField(panel)).toBeFocused()
  })

  test("[P1] Book detail's pile has the phone's form, gives focus back when closed, and a tap on the bar leaves it", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    await page.goto(`${server.url}/book/${DDIA.id}`)
    const block = cardNotesBlock(page, 12)
    const dialog = pile(page, DDIA.title)
    for (const opener of [pileOpener(block), block.getByRole('link', { name: 'See all card notes', exact: true })])
      expect((await sizeOf(opener)).height).toBeGreaterThanOrEqual(44)
    await openWith(pileOpener(block), dialog)
    expect(await dialog.boundingBox()).toEqual({ x: 0, y: 0, width: UPRIGHT.width, height: UPRIGHT.height - 64 })
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(button(block, 'Edit p.10')).toBeFocused()

    // The last note's Edit isn't among the block's three.
    await openWith(pileOpener(block), dialog)
    await nextButton(dialog).press('End')
    await button(dialog, 'Close').tap()
    await expect(dialog).toHaveCount(0)
    await expect(pileOpener(block)).toBeFocused()

    await openWith(pileOpener(block), dialog)
    await mainBar(page).getByRole('link', { name: 'Catalog', exact: true }).tap()
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1, name: 'Catalog', exact: true })).toBeFocused()
    expect(await inertParts(page)).toEqual({ main: false, header: false })
  })

  test('[P1] in a window too short for it the pile scrolls to Next and back to "×", clear of the bar', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    const short = { width: 800, height: 280 }
    await page.setViewportSize(short)
    await page.goto(cardNotesPage(server, DDIA.id))
    const dialog = pile(page, DDIA.title)
    await openWith(pileOpener(page.getByRole('main')), dialog)
    const next = nextButton(dialog)
    await expect(next).toBeFocused()
    await expect.poll(() => bottomOf(next)).toBeLessThanOrEqual(short.height - 64)
    await swipe(dialog, { y: 200 })
    await expect.poll(() => topOf(button(dialog, 'Close'))).toBeGreaterThanOrEqual(0)
    // The card may take the first swipe for itself.
    await swipe(dialog, { y: -200, times: 2 })
    await expect.poll(() => bottomOf(next)).toBeLessThanOrEqual(short.height - 64)
  })

  test("[P2] a long note's card keeps the pile's keys working from inside it, and starts at its top after a change of Order", async ({
    page,
    seededServer,
  }) => {
    // Shuffled keeps Page order, so the same note comes first.
    await page.addInitScript(() => (Math.random = () => 0.999999))
    const cardNotes = [10, 20, 30].map((pageStart) => ({
      text: `Idea ${pageStart}${' and why it matters'.repeat(100)}`,
      pageStart,
    }))
    const server = await seededServer({ mainBookId: DDIA.id, books: [{ ...nightly().books[0], cardNotes }] })
    await page.goto(cardNotesPage(server, DDIA.id))
    const dialog = pile(page, DDIA.title)
    await openWith(pileOpener(page.getByRole('main')), dialog)
    const card = dialog.getByText(/^Idea \d+ and/).locator('..')
    await button(dialog, 'Close').focus()
    await page.keyboard.press('Tab')
    await expect(card).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(position(dialog)).toHaveText('2 of 3')
    await expect(nextButton(dialog)).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(position(dialog)).toHaveText('1 of 3')

    await card.evaluate((element) => element.scrollTo({ top: 300, behavior: 'instant' }))
    await orderGroup(dialog).getByText('Shuffled', { exact: true }).tap()
    await expect(orderGroup(dialog).getByRole('radio', { name: 'Shuffled', exact: true })).toBeChecked()
    await expect(card).toHaveText(/^Idea 10 /)
    expect(await card.evaluate((element) => element.scrollTop)).toBe(0)
  })

  test('[P1] Tab goes from More on to the pile, and a bar link pressed with a modifier key leaves the pile open', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    await page.goto(cardNotesPage(server, DDIA.id))
    const dialog = pile(page, DDIA.title)
    await openWith(pileOpener(page.getByRole('main')), dialog)
    await moreButton(page).focus()
    // The browser's own controls may come between; nothing of the page behind does.
    const close = button(dialog, 'Close')
    await page.keyboard.press('Tab')
    if (await page.evaluate(() => document.activeElement === document.body)) await page.keyboard.press('Tab')
    await expect(close).toBeFocused()

    const opened = page.context().waitForEvent('page')
    await mainBar(page)
      .getByRole('link', { name: 'Home', exact: true })
      .click({ modifiers: ['ControlOrMeta'] })
    await (await opened).close()
    await expect(dialog).toBeVisible()
    await expect(position(dialog)).toHaveText('1 of 12')
    await expect(page).toHaveURL(cardNotesPage(server, DDIA.id))
    expect(await inertParts(page)).toEqual({ main: true, header: true })
  })

  test('[P1] a long title wraps in the pile at 360px beside a 48px "×"; held sideways, Order shares the line of the buttons', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(LONG_LIBRARY)
    await page.setViewportSize(NARROW)
    await page.goto(cardNotesPage(server, LONG_MAIN.id))
    const dialog = pile(page, LONG_MAIN.title)
    await openWith(pileOpener(page.getByRole('main')), dialog)
    const title = dialog.getByRole('heading').getByText(LONG_MAIN.title, { exact: true })
    expect((await sizeOf(title)).height).toBeGreaterThan(30)
    expect(await sizeOf(button(dialog, 'Close'))).toEqual({ width: 48, height: 48 })
    const overflow = () => dialog.evaluate((element) => element.scrollWidth - element.clientWidth)
    expect(await overflow()).toBe(0)
    expect(await sidewaysOverflow(page)).toBe(0)
    expect(misfits(await fitOf(dialog), 0)).toEqual([])

    await page.setViewportSize(SIDEWAYS)
    await expect
      .poll(async () => Math.abs((await middle(orderGroup(dialog))) - (await middle(previousButton(dialog)))))
      .toBeLessThanOrEqual(1)
    expect(await dialog.evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0)
    expect(await overflow()).toBe(0)
    const card = dialog.getByText(/^A note about /).locator('..')
    expect((await sizeOf(card)).height).toBeGreaterThanOrEqual(90)
  })

  test('[P1] in light theme axe finds nothing on the panel, the pile and Card notes, and the chip that ends the scope is 44px', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    await page.emulateMedia({ colorScheme: 'light' })
    const check = async (name: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
      expect(violations, name).toEqual([])
    }
    await page.goto(server.url)
    await openWith(addCardNote(page), cardNotePanel(page))
    await check('the panel')
    await page.goto(cardNotesPage(server))
    await expect(boxLinks(page)).toHaveCount(1)
    await check('Card notes')
    await page.goto(cardNotesPage(server, DDIA.id))
    const unscope = detailButton(page, `Remove In ${DDIA.title}`)
    await expect(unscope).toBeVisible()
    expect(await sizeOf(unscope)).toEqual({ width: 44, height: 44 })
    await openWith(pileOpener(page.getByRole('main')), pile(page, DDIA.title))
    await check('the pile')
  })

  test("[P2] Catalog's view toggle and Stats' range keep their own width", async ({ page, seededServer }) => {
    const server = await seededServer(nightly())
    // Wide enough for Stats' five options with room to spare.
    await page.setViewportSize(SIDEWAYS)
    for (const [path, toggle] of [
      ['/catalog', page.getByRole('group', { name: 'Catalog view', exact: true })],
      ['/stats', rangePicker(page)],
    ] as const) {
      await page.goto(`${server.url}${path}`)
      await expect(toggle, path).toBeVisible()
      // As wide as what it holds, whatever room its row has.
      const { drawn, needed } = await toggle.evaluate((group) => {
        const drawn = group.getBoundingClientRect().width
        const copy = group.cloneNode(true) as HTMLElement
        copy.style.cssText = 'position: absolute; width: max-content'
        group.parentElement!.append(copy)
        const needed = copy.getBoundingClientRect().width
        copy.remove()
        return { drawn, needed }
      })
      expect(drawn, path).toBeCloseTo(needed, 0)
      expect(drawn, path).toBeLessThan(SIDEWAYS.width - 32)
    }
  })

  test("[P1] Enter in Page, the keyboard's Go, saves the note once, though Cancel is the form's first button", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(1))
    await page.goto(server.url)
    const panel = cardNotePanel(page)
    await openWith(addCardNote(page), panel)

    // Refused first: the panel stays, as from Save note.
    await pageField(panel).press('Enter')
    await expect(messageOf(panel, NOTE_REFUSED)).toBeInViewport({ ratio: 1 })
    await expect(noteField(panel)).toBeFocused()

    await noteField(panel).fill('From the keyboard')
    await pageField(panel).fill('12-14')
    await pageField(panel).press('Enter')
    await expect(panel).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText(SAVED)
    await expect(addCardNote(page)).toBeFocused()
    const saved = storedBook(server, DDIA.id).cardNotes
    expect(saved).toHaveLength(2)
    expect(saved).toContainEqual(expect.objectContaining({ text: 'From the keyboard', pageStart: 12, pageEnd: 14 }))
  })

  test('[P1] Back over the delete dialog closes only that dialog; Save note then stores the edit and gives focus back to Edit', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(3))
    await page.goto(cardNotesPage(server, DDIA.id))
    const panel = editPanel(page)
    const confirm = page.getByRole('alertdialog', { name: 'Delete this card note?', exact: true })
    await openWith(detailButton(page, 'Edit p.20'), panel)
    await noteField(panel).fill('A better idea')
    await openWith(button(panel, 'Delete'), confirm)
    await page.keyboard.press('Escape')
    await expect(confirm).toHaveCount(0)
    await expect(button(panel, 'Delete')).toBeFocused()
    await expect(noteField(panel)).toHaveValue('A better idea')

    await button(panel, 'Save note').tap()
    await expect(panel).toHaveCount(0)
    await expect(detailButton(page, 'Edit p.20')).toBeFocused()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    const { cardNotes } = storedBook(server, DDIA.id)
    expect(cardNotes).toHaveLength(3)
    expect(cardNotes).toContainEqual(expect.objectContaining({ text: 'A better idea', pageStart: 20 }))
  })

  test('[P1] Card notes tapped in the bar where it already is closes the pile, with focus on the h1 and no new history entry', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    await page.goto(cardNotesPage(server))
    await viewButton(page, 'List').tap()
    const opener = detailButton(page, 'Open p.120 in the pile')
    const dialog = pile(page, DDIA.title)
    await openWith(opener, dialog)
    await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden')
    const place = await historyPlace(page)
    await mainBar(page).getByRole('link', { name: 'Card notes', exact: true }).tap()
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1, name: 'Card notes', exact: true })).toBeFocused()
    expect(await inertParts(page)).toEqual({ main: false, header: false })
    await expect(page.locator('html')).not.toHaveCSS('overflow-y', 'hidden')
    expect(await historyPlace(page)).toEqual(place)
  })

  test('[P1] leaving through the history with the pile or the card note open leaves a page that scrolls, with nothing inert', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    const url = `${server.url}/book/${DDIA.id}`
    for (const [name, opener, overlay] of [
      ['the pile', pileOpener(cardNotesBlock(page, 12)), pile(page, DDIA.title)],
      ['the card note', detailButton(page, 'Add card note'), cardNotePanel(page)],
    ] as const) {
      await page.goto(url)
      // Within the app, so the shell stays and has to be left as it was.
      await cardNotesBlock(page, 12).getByRole('link', { name: 'See all card notes', exact: true }).tap()
      await expect(page).toHaveURL(cardNotesPage(server, DDIA.id))
      await page.goBack()
      await expect(page).toHaveURL(url)
      await openWith(opener, overlay)
      await expect(page.locator('html')).toHaveCSS('overflow-y', 'hidden')
      await page.goForward()
      await expect(page).toHaveURL(cardNotesPage(server, DDIA.id))
      await expect(overlay, name).toHaveCount(0)
      expect(await inertParts(page), name).toEqual({ main: false, header: false })
      await expect(page.getByRole('heading', { level: 1, name: 'Card notes', exact: true }), name).toBeVisible()
      const before = await scrollY(page)
      await swipe(mainBar(page), { y: -300 })
      expect(await scrollY(page), name).toBeGreaterThan(before)
    }
  })

  test('[P2] a pile opened on the desktop layout keeps its controls in view in a shrunk window, a long note scrolling in its card', async ({
    page,
    seededServer,
  }) => {
    const cardNotes = [10, 20].map((pageStart) => ({
      text: `Idea ${pageStart}${' and why it matters'.repeat(200)}`,
      pageStart,
    }))
    const server = await seededServer({ mainBookId: DDIA.id, books: [{ ...nightly().books[0], cardNotes }] })
    await page.setViewportSize(TOO_WIDE)
    await page.goto(cardNotesPage(server, DDIA.id))
    const dialog = pile(page, DDIA.title)
    await openWith(pileOpener(page.getByRole('main')), dialog)
    const card = dialog.getByText(/^Idea \d+ and/).locator('..')
    for (const size of [UPRIGHT, NARROW]) {
      const at = `${size.width}px`
      await page.setViewportSize(size)
      for (const part of [button(dialog, 'Close'), previousButton(dialog), nextButton(dialog), orderGroup(dialog)])
        await expect(part, at).toBeInViewport({ ratio: 1 })
      await card.evaluate((element) => element.scrollTo({ top: 0, behavior: 'instant' }))
      await swipe(card, { y: -40 })
      expect(await card.evaluate((element) => element.scrollTop), at).toBeGreaterThan(0)
    }
    // Sideways it is taller than the window, and scrolls down to Order.
    await page.setViewportSize(SIDEWAYS)
    await expect(orderGroup(dialog)).not.toBeInViewport({ ratio: 1 })
    await swipe(button(dialog, 'Close'), { y: -200 })
    await expect(orderGroup(dialog)).toBeInViewport({ ratio: 1 })
    // Still the modal it was opened as: Tab stays inside.
    expect(await isModal(dialog)).toBe(true)
    await orderGroup(dialog).getByRole('radio', { name: 'Page order', exact: true }).focus()
    await page.keyboard.press('Tab')
    await expect(button(dialog, 'Close')).toBeFocused()
  })

  test('[P2] a link in More pressed with a modifier key opens another tab and leaves the sheet open', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const sheet = await openMore(page)
    await settled(sheet)
    const opened = page.context().waitForEvent('page')
    await sheet.getByRole('link', { name: 'Stats', exact: true }).click({ modifiers: ['ControlOrMeta'] })
    const tab = await opened
    await expect(tab).toHaveURL(`${server.url}/stats`)
    await tab.close()
    await expect(moreSheet(page)).toBeVisible()
    await expect(page).toHaveURL(`${server.url}/`)
  })
})
