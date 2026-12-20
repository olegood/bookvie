// Add card note waits for the current page on Book detail and Home: test
// automation after the spec was done, beside the leaves at the end of
// add-card-note.spec.ts. Each read that Page waits for and those leaves don't
// start: Book detail back in the window, Home opened again, and the read after
// a save. A read that fails while the panel is open, on both pages. A filled
// Page that a further read doesn't change, and one filled while it has focus.
// Where focus goes after a save when Home has no Main book any more.

import type { Locator, Page } from '@playwright/test'
import { noteField, pageField } from './card-note-add-another.ts'
import { addCardNote, cardNotePanel, SAVED } from './card-note-keys.ts'
import { mainNav } from './dev-mode.ts'
import { noMainHeading, twoFrames } from './finish-moment.ts'
import { expect, type Server, test } from './fixtures.ts'
import { LEFT_HAND_ID, mainAt, mainBookCard, storedBook } from './home.ts'
import { PAUSE, sendIntent, UPDATE_PAGE } from './intents.ts'
import { detailButton, holdRoute } from './library.ts'
import { BOOK_VIEW, readAgain, startReadingAgain } from './open-box-current-page.ts'
import { HOME_VIEW, savePage } from './sequence-bar.ts'
import { afterAnnounceDelay } from './stats.ts'

const NOTE = 'Light is the left hand of darkness.'

type Opener = { path: string; view: string; button: (page: Page) => Locator }
const HOME: Opener = { path: '/', view: HOME_VIEW, button: addCardNote }
const BOOK_DETAIL: Opener = {
  path: `/book/${LEFT_HAND_ID}`,
  view: BOOK_VIEW,
  button: (page) => detailButton(page, 'Add card note'),
}

/** The opener's page, read with the Main book at p.120; then the Book moves on to p.150 in another tab. */
async function openThenMoveOn(page: Page, server: Server, { path, button }: Opener): Promise<void> {
  await page.goto(`${server.url}${path}`)
  await expect(button(page)).toBeVisible()
  await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
}

test.describe('Add card note waits for the current page on Book detail and Home (automate)', () => {
  test('[P2] on Book detail back in the window after the Book moved on in another tab, Page stays empty until the view has been read again, then fills', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await openThenMoveOn(page, server, BOOK_DETAIL)
    const release = await holdRoute(page, BOOK_VIEW)
    await startReadingAgain(page, BOOK_VIEW)
    await BOOK_DETAIL.button(page).click()
    const panel = cardNotePanel(page)
    await expect(noteField(panel)).toBeFocused()
    await expect(pageField(panel)).toHaveValue('')

    release()
    await expect(pageField(panel)).toHaveValue('150')
  })

  test('[P2] on Home opened again from the Catalog after the Book moved on in another tab, Page stays empty until Home has been read again, then fills', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await openThenMoveOn(page, server, HOME)
    await mainNav(page).getByRole('link', { name: 'Catalog', exact: true }).click()
    await expect(mainBookCard(page)).toHaveCount(0)
    const release = await holdRoute(page, HOME_VIEW)
    await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
    // Home shows the copy it has while it is read again: only Page waits.
    await expect(mainBookCard(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '120')
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    await expect(noteField(panel)).toBeFocused()
    await expect(pageField(panel)).toHaveValue('')

    release()
    await expect(pageField(panel)).toHaveValue('150')
  })

  test('[P2] on Home while it is read again after Update has saved a page, Page stays empty, then fills with the page saved, and focus and the text in Note stay', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await page.goto(`${server.url}/`)
    await expect(addCardNote(page)).toBeVisible()
    const release = await holdRoute(page, HOME_VIEW)
    // The views are read again only once the save has answered.
    const again = page.waitForRequest(HOME_VIEW)
    await savePage(page, 150)
    await again
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    await expect(noteField(panel)).toBeFocused()
    await expect(pageField(panel)).toHaveValue('')
    await page.keyboard.type('Light is the left hand')

    release()
    await expect(pageField(panel)).toHaveValue('150')
    await afterAnnounceDelay(page)
    await expect(noteField(panel)).toBeFocused()
    await page.keyboard.type(' of darkness.')
    await expect(noteField(panel)).toHaveValue(NOTE)
  })

  for (const [name, opener] of [
    ['Home', HOME],
    ['Book detail', BOOK_DETAIL],
  ] as const) {
    test(`[P2] on ${name}, a read that fails while the panel is open never brings the older page, and the next read that answers fills the current one, saying nothing`, async ({
      page,
      seededServer,
    }) => {
      const server = await seededServer(mainAt(120))
      await openThenMoveOn(page, server, opener)
      const fail = await holdRoute(page, opener.view, (route) => route.fulfill({ status: 500, body: '' }))
      await startReadingAgain(page, opener.view)
      await opener.button(page).click()
      const panel = cardNotePanel(page)
      await expect(noteField(panel)).toBeFocused()
      await page.keyboard.type('Light is the left hand')

      const failed = page.waitForResponse(opener.view)
      fail()
      expect((await failed).status()).toBe(500)
      await twoFrames(page)
      await expect(pageField(panel)).toHaveValue('')

      await page.unroute(opener.view)
      await readAgain(page, opener.view)
      await expect(pageField(panel)).toHaveValue('150')
      // The fill is silent, and the note being typed goes on.
      await afterAnnounceDelay(page)
      await expect(page.getByRole('status')).toBeEmpty()
      await expect(page.getByRole('alert')).toBeEmpty()
      await expect(noteField(panel)).toBeFocused()
      await expect(noteField(panel)).toHaveValue('Light is the left hand')
    })
  }

  test('[P2] on Home, a Page filled after the press stays as it is when the Book moves on again and Home is read again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await openThenMoveOn(page, server, HOME)
    const release = await holdRoute(page, HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('')
    release()
    await expect(pageField(panel)).toHaveValue('150')

    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 160 })
    await readAgain(page, HOME_VIEW)
    // Under the open panel the card shows the new page.
    await expect(mainBookCard(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '160')
    await expect(pageField(panel)).toHaveValue('150')
  })

  test('[P2] on Book detail, a Page filled at the press stays as it is when the Book moves on in another tab and the view is read again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await page.goto(`${server.url}${BOOK_DETAIL.path}`)
    await BOOK_DETAIL.button(page).click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('120')

    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: LEFT_HAND_ID, page: 150 })
    await readAgain(page)
    await expect(pageField(panel)).toHaveValue('120')

    // The view has the new page: the next opening fills it.
    await panel.getByRole('button', { name: 'Cancel', exact: true }).click()
    await BOOK_DETAIL.button(page).click()
    await expect(pageField(panel)).toHaveValue('150')
  })

  test('[P2] on Home, a late fill selects the Page it fills when Page has focus, so typing replaces it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await openThenMoveOn(page, server, HOME)
    const release = await holdRoute(page, HOME_VIEW)
    await startReadingAgain(page, HOME_VIEW)
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    await expect(noteField(panel)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(pageField(panel)).toBeFocused()
    // Empty here: Tab would select a Page that was already filled.
    await expect(pageField(panel)).toHaveValue('')

    release()
    await expect(pageField(panel)).toHaveValue('150')
    await expect(pageField(panel)).toBeFocused()
    await page.keyboard.type('42')
    await expect(pageField(panel)).toHaveValue('42')
  })

  test('[P2] on Home, when the card has been emptied under the open panel, a save moves focus to the page', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(120))
    await page.goto(`${server.url}/`)
    await addCardNote(page).click()
    const panel = cardNotePanel(page)
    await expect(pageField(panel)).toHaveValue('120')
    await sendIntent(page.request, server, PAUSE, { bookId: LEFT_HAND_ID })
    await readAgain(page, HOME_VIEW)
    await expect(noMainHeading(page)).toBeVisible()

    await noteField(panel).fill(NOTE)
    await panel.getByRole('button', { name: 'Save note', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(SAVED)
    // The button that opened the panel is gone with the Book.
    await expect(page.getByRole('main')).toBeFocused()
    expect(storedBook(server, LEFT_HAND_ID).cardNotes).toMatchObject([{ text: NOTE, pageStart: 120 }])
  })
})
