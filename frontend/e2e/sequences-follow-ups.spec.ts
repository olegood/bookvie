// Story 19.1 Put Books in a sequence: what the spec asks for beyond the
// story's own criteria. The Add to sequence dialog's radio group from the
// keyboard, a Book that leaves the list while it is being dragged, a save
// whose refetch fails (AR92), the outcomes of a dialog's refusals and of a
// removal that the ATDD leaves don't reach, views that can't be loaded or are
// only a cached copy, the hand-offs that play once, and a row's cover.

import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { search, SPINE_EDGE, SPINE_UNREAD_FILL, SPINE_UNREAD_OUTLINE } from './bookcase.ts'
import { main, recordStatus } from './catalog-filter.ts'
import { mainNav, systemColor } from './dev-mode.ts'
import { expect, startSeededServer, test } from './fixtures.ts'
import { startDialog, stopAndRemove } from './home.ts'
import {
  ADD_TO_SEQUENCE,
  COVER_PNG,
  CREATE_SEQUENCE,
  DELETE_BOOK,
  REMOVE_FROM_SEQUENCE,
  REMOVE_SEQUENCE,
  RENAME_SEQUENCE,
  REORDER_SEQUENCE,
  requestsTo,
  sendIntent,
} from './intents.ts'
import {
  ACCENT,
  AXE_TAGS,
  bottomOf,
  COULDNT_SAVE,
  detailButton,
  recordNotFound,
  rgbOf,
  routeCouldntSave,
  SPINE_LABEL_STRIP,
  topOf,
} from './library.ts'
import {
  addPane,
  ASYNC,
  beforeRow,
  bookList,
  bookRow,
  cardLink,
  chooseCardAction,
  dragTo,
  GROUND,
  HARD,
  HOOD,
  LEADERSHIP,
  LEARN_RUST,
  LEARN_RUST_SEQUENCE,
  linesAcross,
  listTitles,
  mainButton,
  nameField,
  OWNERSHIP,
  PROGRAMMING,
  removeDialog,
  RUST_TITLES,
  sequenceDialog,
  sequenceUrl,
  SERVICES,
  SHELF,
  storedSequences,
  THREE_SEQUENCES,
} from './sequences.ts'
import { thumbnailLook } from './stats.ts'

const SEQUENCES_VIEW = '**/api/views/sequences'
const CATALOG_VIEW = '**/api/views/catalog'
const COULDNT_LOAD = "Couldn't load. Is bookvie still running?"
const BOOK_GONE = "This book isn't in your catalog anymore."
const ADD_DIALOG = `Add ${PROGRAMMING.title} to a sequence`

/** The window regains focus, which refetches the views on screen. */
const refocusWindow = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('focus')))

const failView = (page: Page, view: string) => page.route(view, (route) => route.fulfill({ status: 500, body: '' }))

/** Lets an announcement's delay (ANNOUNCE_DELAY_MS, 100 ms) pass in the page's own timers. */
const letAnnouncementsPass = (page: Page) =>
  page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 300)))

/** Holds every request to `path` until the returned function lets them go on. */
async function holdRoute(page: Page, path: string): Promise<() => void> {
  let release = () => {}
  const held = new Promise<void>((resolve) => (release = resolve))
  await page.route(path, async (route) => {
    await held
    await route.continue()
  })
  return () => release()
}

/** From any page to a Book's, client-side, so the views' cache is kept. Needs the Catalog's List view. */
async function openFromCatalog(page: Page, title: string): Promise<void> {
  await mainNav(page).getByRole('link', { name: 'Catalog', exact: true }).click()
  await main(page).getByRole('table').getByRole('link', { name: title, exact: true }).click()
  await expect(main(page).getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible()
}
const catalogAsList = (page: Page) =>
  page.addInitScript(() => window.localStorage.setItem('bookvie.catalogView', 'list'))

test.describe('Story 19.1 The Add to sequence dialog, further', () => {
  test('[P1] Tab and Shift+Tab reach the radio group with nothing chosen, and never leave the dialog', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    const dialog = sequenceDialog(page, ADD_DIALOG)
    const radios = dialog.getByRole('radio')
    const [add, cancel] = ['Add', 'Cancel'].map((name) => dialog.getByRole('button', { name, exact: true }))
    await expect(radios.first()).toBeFocused()

    for (const stop of [add, cancel, radios.first(), add]) {
      await page.keyboard.press('Tab')
      await expect(stop).toBeFocused()
    }
    for (const stop of [radios.first(), cancel, add, radios.first()]) {
      await page.keyboard.press('Shift+Tab')
      await expect(stop).toBeFocused()
    }
    await expect(dialog.getByRole('radio', { checked: true })).toHaveCount(0)

    // With New sequence chosen, its Name field is in the cycle too.
    await radios.last().check()
    await expect(radios.last()).toBeFocused()
    for (const stop of [nameField(dialog), add, cancel, radios.last()]) {
      await page.keyboard.press('Tab')
      await expect(stop).toBeFocused()
    }
  })

  test('[P1] an empty and a taken name are said on Name; a failed save keeps the choice and the text', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    const dialog = sequenceDialog(page, ADD_DIALOG)
    const add = dialog.getByRole('button', { name: 'Add', exact: true })
    const fresh = dialog.getByRole('radio', { name: 'New sequence', exact: true })
    await fresh.check()
    for (const [typed, message] of [
      ['', 'Name is required.'],
      ['LEADERSHIP', 'There is already a sequence named Leadership.'],
    ]) {
      await nameField(dialog).fill(typed)
      await add.click()
      await expect(page.getByRole('alert')).toHaveText(message)
      await expect(nameField(dialog)).toHaveAccessibleDescription(message)
      await expect(nameField(dialog)).toBeFocused()
    }
    await routeCouldntSave(page, CREATE_SEQUENCE)
    await nameField(dialog).fill('Systems')
    await add.click()
    await expect(dialog.getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
    await expect(nameField(dialog)).toHaveValue('Systems')
    await expect(fresh).toBeChecked()
    expect(storedSequences(server)).toHaveLength(3)
  })

  test('[P0] an earlier failed refetch does not cancel the dialog: its first press opens it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await catalogAsList(page)
    await page.goto(`${server.url}/sequences`)
    await expect(cardLink(page, 'Learn Rust')).toBeVisible()
    await failView(page, SEQUENCES_VIEW)
    const refetch = page.waitForResponse(SEQUENCES_VIEW)
    await refocusWindow(page)
    await refetch
    await page.unroute(SEQUENCES_VIEW)

    await openFromCatalog(page, PROGRAMMING.title)
    await detailButton(page, 'Add to sequence').click()
    await expect(sequenceDialog(page, ADD_DIALOG).getByRole('radio').first()).toBeFocused()
  })

  test('[P0] the dialog waits for a view fetched after it opened, and closes silently when that fetch fails', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await catalogAsList(page)
    await page.goto(`${server.url}/sequences`)
    await expect(cardLink(page, 'Learn Rust')).toBeVisible()
    await openFromCatalog(page, PROGRAMMING.title)
    await sendIntent(page.request, server, CREATE_SEQUENCE, { name: 'Elsewhere', bookIds: [] })

    const add = detailButton(page, 'Add to sequence')
    const dialog = sequenceDialog(page, ADD_DIALOG)
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route(SEQUENCES_VIEW, async (route) => {
      await held
      await route.continue()
    })
    const asked = page.waitForRequest(SEQUENCES_VIEW)
    await add.click()
    await asked
    // The cached copy, without Elsewhere, is never offered.
    await letAnnouncementsPass(page)
    await expect(dialog).toHaveCount(0)
    release()
    await expect(dialog.getByRole('radio', { name: 'Elsewhere, 0 Books', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(add).toBeFocused()

    await page.unroute(SEQUENCES_VIEW)
    await failView(page, SEQUENCES_VIEW)
    const failed = page.waitForResponse(SEQUENCES_VIEW)
    await add.click()
    await failed
    await letAnnouncementsPass(page)
    await expect(dialog).toHaveCount(0)
    await expect(add).toBeFocused()
    await expect(page.getByRole('alert')).toHaveText('')
    // Closed, not waiting: the dialog doesn't appear by itself once the view can be fetched again.
    await page.unroute(SEQUENCES_VIEW)
    await refocusWindow(page)
    await letAnnouncementsPass(page)
    await expect(dialog).toHaveCount(0)
    await add.click()
    await expect(dialog).toBeVisible()
  })

  test('[P1] a Book deleted elsewhere keeps the dialog, its line and the choice over Page not found', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    const dialog = sequenceDialog(page, ADD_DIALOG)
    const choice = dialog.getByRole('radio', { name: 'Leadership, 4 Books', exact: true })
    await choice.check()
    await sendIntent(page.request, server, DELETE_BOOK, { bookId: PROGRAMMING.id })
    await dialog.getByRole('button', { name: 'Add', exact: true }).click()

    await expect(dialog.getByText(BOOK_GONE, { exact: true })).toBeVisible()
    const heading = page.locator('main h1')
    await expect(heading).toHaveText('Page not found')
    await expect(dialog).toBeVisible()
    await expect(choice).toBeChecked()
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(heading).toBeFocused()
  })

  test('[P1] while its save and refetch are out the dialog stays as pressed, and Esc, Cancel and Enter do nothing', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    const dialog = sequenceDialog(page, ADD_DIALOG)
    const choice = dialog.getByRole('radio', { name: 'Leadership, 4 Books', exact: true })
    await choice.check()
    const sent = requestsTo(page, ADD_TO_SEQUENCE)
    const release = await holdRoute(page, '**/api/views/book?*')
    // The sequences are in with the Book's new place; its own view is still out.
    const refetched = page.waitForResponse(SEQUENCES_VIEW)
    const [add, cancel] = ['Add', 'Cancel'].map((name) => dialog.getByRole('button', { name, exact: true }))
    await add.click()
    await refetched
    await letAnnouncementsPass(page)
    expect(storedSequences(server)[1][1]).toContain(PROGRAMMING.id)
    for (const button of [add, cancel]) {
      await expect(button).toHaveAttribute('aria-disabled', 'true')
      await expect(button).toHaveAccessibleDescription('Saving the sequence.')
    }
    await cancel.click({ force: true })
    await page.keyboard.press('Escape')
    await choice.press('Enter')
    await expect(dialog).toBeVisible()
    await expect(choice).toBeChecked()
    release()
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText('Systems Programming Basics is Book 5 of 5 in Leadership.')
    expect(sent).toHaveLength(1)
  })

  test('[P1] a name being typed with no sequence to choose keeps its field when one appears', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(SHELF)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    const dialog = sequenceDialog(page, ADD_DIALOG)
    await expect(nameField(dialog)).toBeFocused()
    await expect(dialog.getByRole('radio')).toHaveCount(0)
    await page.keyboard.type('Sys')
    await sendIntent(page.request, server, CREATE_SEQUENCE, { name: 'Elsewhere', bookIds: [] })
    await refocusWindow(page)
    await expect(dialog.getByRole('radio', { name: 'Elsewhere, 0 Books', exact: true })).toBeVisible()
    await expect(dialog.getByRole('radio', { name: 'New sequence', exact: true })).toBeChecked()
    await expect(nameField(dialog)).toBeFocused()
    await page.keyboard.type('tems')
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    expect(storedSequences(server)).toEqual([
      ['Elsewhere', []],
      ['Systems', [PROGRAMMING.id]],
    ])
  })
})

test.describe('Story 19.1 The open sequence, further', () => {
  for (const [first, slow] of [
    ['before', SEQUENCES_VIEW],
    ['after', CATALOG_VIEW],
  ] as const)
    test(`[P0] with the catalog view failed ${first} the sequences answer, a sequence that is gone is still said in alert`, async ({
      page,
      seededServer,
    }) => {
      const server = await seededServer(THREE_SEQUENCES)
      const later = async (view: string) => {
        if (view === slow) await new Promise((resolve) => setTimeout(resolve, 250))
      }
      await page.route(CATALOG_VIEW, async (route) => {
        await later(CATALOG_VIEW)
        await route.fulfill({ status: 500, body: '' })
      })
      await page.route(SEQUENCES_VIEW, async (route) => {
        await later(SEQUENCES_VIEW)
        await route.continue()
      })
      await page.goto(sequenceUrl(server, LEARN_RUST))
      await expect(addPane(page).getByText(COULDNT_LOAD, { exact: true })).toBeVisible()
      await expect(page.getByRole('alert')).toHaveText(COULDNT_LOAD)
      await sendIntent(page.request, server, REMOVE_SEQUENCE, { sequenceId: LEARN_RUST })
      await mainButton(page, `Move up ${OWNERSHIP.title}`).click()
      await expect(page.locator('main h1')).toHaveText('Page not found')
      await expect(page.getByRole('alert')).toHaveText("This sequence isn't there anymore.")
    })

  test("[P1] Remove on a Book deleted elsewhere says so above the list, with focus on the next row's Remove", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const remove = mainButton(page, `Remove ${OWNERSHIP.title} from the sequence`)
    await expect(remove).toBeVisible()
    await sendIntent(page.request, server, DELETE_BOOK, { bookId: OWNERSHIP.id })
    await remove.press('Enter')
    await expect(listTitles(page)).toHaveText([GROUND, ASYNC, HOOD, SERVICES].map((book) => book.title))
    const gone = main(page).getByText(BOOK_GONE, { exact: true })
    await expect(gone).toBeVisible()
    await expect(page.getByRole('alert')).toHaveText(BOOK_GONE)
    expect(await bottomOf(gone)).toBeLessThanOrEqual(await topOf(bookList(page)))
    await expect(mainButton(page, `Remove ${ASYNC.title} from the sequence`)).toBeFocused()
  })

  test('[P1] a press on Add within the search pause silences the count', async ({ page, seededServer }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    const add = mainButton(page, `Add ${PROGRAMMING.title}`)
    const announced = await recordStatus(page)
    await search(page).fill('system')
    await expect.poll(announced).toContain('2 books match.')
    // Typed and pressed in one go in the page, so the press always falls inside the 500 ms pause.
    await add.evaluate((button: HTMLButtonElement) => {
      const field = button.closest('section')!.querySelector('input')!
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(field, 'systems')
      field.dispatchEvent(new Event('input', { bubbles: true }))
      button.click()
    })
    const place = 'Systems Programming Basics is Book 6 of 6 in Learn Rust.'
    await expect.poll(announced).toContain(place)
    await page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 800)))
    await expect(page.getByRole('status')).toHaveText(place)
    expect((await announced()).filter((text) => text === '2 books match.')).toHaveLength(1)
  })

  test('[P2] the Start dialog cancelled after its row has gone leaves focus on the h1', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEADERSHIP))
    await mainButton(page, `Resume ${HARD.title}`).click()
    const dialog = startDialog(page, `Resume ${HARD.title}?`)
    await expect(dialog).toBeVisible()
    await sendIntent(page.request, server, REMOVE_FROM_SEQUENCE, { sequenceId: LEADERSHIP, bookId: HARD.id })
    await refocusWindow(page)
    await expect(page.locator('main ol li')).toHaveCount(3)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(page.locator('main h1')).toBeFocused()
  })

  test('[P0] a Book that leaves the list while it is dragged ends the drag: no line, nothing sent, and the next drag works', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(bookRow(page, HOOD.title)).toBeVisible()
    const reorders = requestsTo(page, REORDER_SEQUENCE)
    const list = bookList(page)

    await dragTo(page, bookRow(page, HOOD.title), await beforeRow(bookRow(page, OWNERSHIP.title)))
    await expect.poll(async () => (await linesAcross(list, ACCENT)).length).toBe(1)
    await sendIntent(page.request, server, REMOVE_FROM_SEQUENCE, { sequenceId: LEARN_RUST, bookId: HOOD.id })
    await refocusWindow(page)
    const four = [GROUND, OWNERSHIP, ASYNC, SERVICES].map((book) => book.title)
    await expect(listTitles(page)).toHaveText(four)
    await expect.poll(async () => (await linesAcross(list, ACCENT)).length).toBe(0)
    // Still held: moving on draws no line again, and no row is faded.
    await page.mouse.move(400, (await beforeRow(bookRow(page, ASYNC.title))) + 2, { steps: 3 })
    expect(await linesAcross(list, ACCENT)).toEqual([])
    for (const title of four) await expect(bookRow(page, title)).toHaveCSS('opacity', '1')
    await page.mouse.up()
    await expect(listTitles(page)).toHaveText(four)
    expect(reorders).toHaveLength(0)

    // Downwards, to the last place.
    const last = (await bookRow(page, SERVICES.title).boundingBox())!
    await dragTo(page, bookRow(page, GROUND.title), last.y + last.height - 4)
    await expect.poll(async () => (await linesAcross(list, ACCENT)).length).toBe(1)
    await page.mouse.up()
    await expect(listTitles(page)).toHaveText([OWNERSHIP, ASYNC, SERVICES, GROUND].map((book) => book.title))
    expect(reorders).toHaveLength(1)
  })

  test('[P0] after a save whose refetch failed, nothing more is sent until a later fetch succeeds', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const up = mainButton(page, `Move up ${OWNERSHIP.title}`)
    await expect(up).toBeVisible()
    await search(page).fill('systems')
    await expect(mainButton(page, `Add ${PROGRAMMING.title}`)).toBeVisible()

    const sent = [REORDER_SEQUENCE, REMOVE_FROM_SEQUENCE, ADD_TO_SEQUENCE].map((path) => requestsTo(page, path))
    const announced = await recordStatus(page)
    await page.route(SEQUENCES_VIEW, (route) => route.fulfill({ status: 500, body: '' }))
    const refetch = page.waitForResponse(SEQUENCES_VIEW)
    await up.press('Enter')
    await refetch
    await expect.poll(() => storedSequences(server)[0][1][0]).toBe(OWNERSHIP.id)
    // The list still shows the order from before: the page is kept, and every other save is off.
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    await mainButton(page, `Move down ${HOOD.title}`).press('Enter')
    await mainButton(page, `Remove ${SERVICES.title} from the sequence`).press('Enter')
    await mainButton(page, `Add ${PROGRAMMING.title}`).press('Enter')
    expect(sent.map((requests) => requests.length)).toEqual([1, 0, 0])
    await letAnnouncementsPass(page)
    expect(await announced()).not.toContain('Ownership by Example is now Book 1 of 5.')

    await page.unroute(SEQUENCES_VIEW)
    await refocusWindow(page)
    await expect(listTitles(page).first()).toHaveText(OWNERSHIP.title)
    await expect.poll(announced).toContain('Ownership by Example is now Book 1 of 5.')
    await mainButton(page, `Remove ${SERVICES.title} from the sequence`).press('Enter')
    await expect(listTitles(page)).toHaveCount(4)
    expect(sent.map((requests) => requests.length)).toEqual([1, 1, 0])
  })

  test('[P0] a save that failed, with its refetch, shows its line and a second press sends again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const up = mainButton(page, `Move up ${OWNERSHIP.title}`)
    await expect(up).toBeVisible()
    const reorders = requestsTo(page, REORDER_SEQUENCE)
    await routeCouldntSave(page, REORDER_SEQUENCE)
    await failView(page, SEQUENCES_VIEW)
    const line = main(page).getByText(COULDNT_SAVE, { exact: true })
    const refetch = page.waitForResponse(SEQUENCES_VIEW)
    await up.press('Enter')
    await refetch
    await expect(line).toBeVisible()
    await up.press('Enter')
    await expect.poll(() => reorders.length).toBe(2)
    await expect(line).toBeVisible()

    // Nothing had changed, so once saving works the next press moves the Book.
    await page.unroute(`**${REORDER_SEQUENCE}`)
    await page.unroute(SEQUENCES_VIEW)
    await up.press('Enter')
    await expect(listTitles(page).first()).toHaveText(OWNERSHIP.title)
    expect(reorders).toHaveLength(3)
  })

  test("[P1] with the catalog view failed, Add a Book says Couldn't load, never that no title matches", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route(CATALOG_VIEW, async (route) => {
      await held
      await route.fulfill({ status: 500, body: '' })
    })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    const announced = await recordStatus(page)

    // Loading: nothing is known, so nothing is said. The count would come 500 ms after the last key.
    await search(page).fill('systems')
    await page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 800)))
    await expect(addPane(page)).not.toContainText('No titles match')
    const failure = addPane(page).getByText(COULDNT_LOAD, { exact: true })
    await expect(failure).toHaveCount(0)

    release()
    await expect(failure).toBeVisible()
    await expect(page.getByRole('alert')).toHaveText(COULDNT_LOAD)
    expect(await topOf(failure)).toBeGreaterThanOrEqual(await bottomOf(search(page)))
    await search(page).fill('system')
    await page.evaluate(() => new Promise<void>((resolve) => setTimeout(resolve, 800)))
    await expect(addPane(page)).not.toContainText('No titles match')
    expect((await announced()).filter((text) => text !== '')).toEqual([])

    await page.unroute(CATALOG_VIEW)
    await addPane(page).getByRole('button', { name: 'Try again', exact: true }).click()
    await expect(mainButton(page, `Add ${PROGRAMMING.title}`)).toBeVisible()
    await expect(failure).toHaveCount(0)
    await expect(search(page)).toHaveValue('system')
  })

  test('[P1] Rename on the open sequence closes the dialog, renames the h1 and the tab, and says so', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const rename = mainButton(page, 'Rename')
    await rename.click()
    const dialog = sequenceDialog(page, 'Rename sequence')
    await nameField(dialog).fill('Learn Rust well')
    await dialog.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText('Learn Rust well')
    await expect(page).toHaveTitle('Learn Rust well — bookvie')
    await expect(rename).toBeFocused()
    await expect(page.getByRole('status')).toHaveText('Renamed to Learn Rust well.')
    expect(storedSequences(server)[0][0]).toBe('Learn Rust well')
  })

  test('[P1] a finished, an unread and a covered Book each show their cover in the 44 × 64 box', async ({
    page,
  }, testInfo) => {
    await page.emulateMedia({ colorScheme: 'light' })
    const coverFile = 'covers/ownership.png'
    const books = SHELF.books.map((book) => (book.id === OWNERSHIP.id ? { ...book, coverFile } : book))
    const server = await startSeededServer(
      testInfo,
      'sequence-covers',
      { ...THREE_SEQUENCES, books },
      { [coverFile]: COVER_PNG },
    )
    try {
      await page.goto(sequenceUrl(server, LEARN_RUST))
      await expect(bookRow(page, OWNERSHIP.title).locator('img')).toHaveCSS('visibility', 'visible')
      const look = (title: string) => thumbnailLook(bookRow(page, title))
      expect(await look(GROUND.title)).toMatchObject({
        width: 44,
        height: 64,
        background: rgbOf('#749076'),
        borderColor: SPINE_EDGE,
        image: false,
        plate: { left: 5, right: 5, top: 19, height: 18, background: SPINE_LABEL_STRIP, text: '' },
      })
      expect(await look(HOOD.title)).toMatchObject({
        width: 44,
        height: 64,
        background: SPINE_UNREAD_FILL,
        borderColor: SPINE_UNREAD_OUTLINE,
        image: false,
        plate: null,
      })
      expect(await look(OWNERSHIP.title)).toMatchObject({ width: 44, height: 64, image: true })
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] only a fetch that succeeds says the sequence is gone; a rename then keeps its dialog and text', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const rename = mainButton(page, 'Rename')
    await rename.click()
    const dialog = sequenceDialog(page, 'Rename sequence')
    await nameField(dialog).fill('Rust')
    await sendIntent(page.request, server, REMOVE_SEQUENCE, { sequenceId: LEARN_RUST })
    await page.route(SEQUENCES_VIEW, (route) => route.fulfill({ status: 500, body: '' }))
    const save = dialog.getByRole('button', { name: 'Save', exact: true })
    const heading = page.locator('main h1')
    const refetch = page.waitForResponse(SEQUENCES_VIEW)
    await save.click()
    await refetch
    const gone = dialog.getByText("This sequence isn't there anymore.", { exact: true })
    await expect(gone).toBeVisible()
    await expect(heading).toHaveText('Learn Rust')

    await page.unroute(SEQUENCES_VIEW)
    await save.click()
    await expect(heading).toHaveText('Page not found')
    await expect(gone).toBeVisible()
    await expect(nameField(dialog)).toHaveValue('Rust')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(heading).toBeFocused()
  })

  test('[P1] a failed rename and a failed removal show their line in the dialog and change nothing', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEADERSHIP))
    await routeCouldntSave(page, RENAME_SEQUENCE)
    await routeCouldntSave(page, REMOVE_SEQUENCE)
    await mainButton(page, 'Rename').click()
    const dialog = sequenceDialog(page, 'Rename sequence')
    await nameField(dialog).fill('Leading')
    await page.keyboard.press('Enter')
    await expect(dialog.getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
    await expect(nameField(dialog)).toHaveValue('Leading')
    await page.keyboard.press('Escape')
    await expect(mainButton(page, 'Rename')).toBeFocused()

    await mainButton(page, 'Remove sequence').click()
    const confirm = removeDialog(page, 'Leadership')
    await confirm.getByRole('button', { name: 'Remove sequence', exact: true }).click()
    await expect(confirm.getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(mainButton(page, 'Remove sequence')).toBeFocused()
    expect(storedSequences(server).map(([name]) => name)).toContain('Leadership')
  })
})

test.describe('Story 19.1 Arriving on a page', () => {
  test("[P1] a first fetch that fails shows Couldn't load on both pages, and Try again recovers", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    for (const [url, heading, recovered] of [
      [`${server.url}/sequences`, 'Sequences', cardLink(page, 'Learn Rust')],
      [sequenceUrl(server, LEARN_RUST), 'Sequence', mainButton(page, 'Rename')],
    ] as const) {
      await failView(page, SEQUENCES_VIEW)
      await page.goto(url)
      const failure = main(page).getByText(COULDNT_LOAD, { exact: true })
      await expect(failure).toBeVisible()
      await expect(page.getByRole('alert')).toHaveText(COULDNT_LOAD)
      await expect(main(page).getByRole('heading', { level: 1 })).toHaveText(heading)
      await expect(recovered).toHaveCount(0)
      await page.unroute(SEQUENCES_VIEW)
      await mainButton(page, 'Try again').click()
      await expect(recovered).toBeVisible()
      await expect(failure).toHaveCount(0)
    }
  })

  test('[P0] a sequence created elsewhere is never "Page not found" from the cached copy, and each failed retry is said', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/sequences`)
    await expect(cardLink(page, 'Learn Rust')).toBeVisible()
    await sendIntent(page.request, server, CREATE_SEQUENCE, { name: 'Elsewhere', bookIds: [ASYNC.id] })
    // Through the Book's page, whose own view knows the new sequence; the sequences view stays the copy without it.
    await main(page).getByRole('link', { name: ASYNC.title, exact: true }).click()
    const place = main(page).getByRole('link', { name: 'Book 1 of 1 in Elsewhere', exact: true })
    await expect(place).toBeVisible()
    const notFound = await recordNotFound(page)

    // Every fetch waits until the test answers it.
    const held: ((status: number) => void)[] = []
    await page.route(SEQUENCES_VIEW, async (route) => {
      const status = await new Promise<number>((resolve) => held.push(resolve))
      if (status === 200) await route.continue()
      else await route.fulfill({ status, body: '' })
    })
    const answer = async (status: number) => {
      await expect.poll(() => held.length).toBe(1)
      held.pop()!(status)
    }
    const failure = main(page).getByText(COULDNT_LOAD, { exact: true })
    const alert = page.getByRole('alert')
    await place.click()
    await expect(page).toHaveURL(/\/sequences\//)
    await answer(500)
    await expect(failure).toBeVisible()
    await expect(alert).toHaveText(COULDNT_LOAD)
    // While a retry is out the failure is gone, so a second one is said again.
    await mainButton(page, 'Try again').click()
    await expect(failure).toHaveCount(0)
    await expect(alert).toHaveText('')
    await answer(500)
    await expect(failure).toBeVisible()
    await expect(alert).toHaveText(COULDNT_LOAD)
    await mainButton(page, 'Try again').click()
    await answer(200)
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText('Elsewhere')
    expect(notFound).toEqual([])
  })

  test('[P0] a sequence removed on its own page: no "Page not found" in between, and Sequences says so once, on a settled view', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/sequences`)
    await cardLink(page, 'SQL refresher').click()
    await mainButton(page, 'Remove sequence').click()
    const notFound = await recordNotFound(page)
    const announced = await recordStatus(page)
    // The fetch Sequences makes on arrival is held.
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    let arrived = false
    await page.route(SEQUENCES_VIEW, async (route) => {
      if ((await page.evaluate(() => window.location.pathname)) === '/sequences') {
        arrived = true
        await held
      }
      await route.continue()
    })
    await removeDialog(page, 'SQL refresher').getByRole('button', { name: 'Remove sequence', exact: true }).click()
    await expect(page).toHaveURL(`${server.url}/sequences`)
    const heading = main(page).getByRole('heading', { level: 1, name: 'Sequences', exact: true })
    await expect(heading).toBeFocused()
    await expect.poll(() => arrived).toBe(true)
    await letAnnouncementsPass(page)
    expect(await announced()).not.toContain('Removed SQL refresher.')
    release()
    await expect(page.getByRole('status')).toHaveText('Removed SQL refresher.')
    await expect(heading).toBeFocused()
    expect(notFound).toEqual([])
    await page.unroute(SEQUENCES_VIEW)

    await page.reload()
    await expect(cardLink(page, 'Leadership')).toBeVisible()
    const again = await recordStatus(page)
    await letAnnouncementsPass(page)
    await expect(page.getByRole('status')).toHaveText('')
    // Away and back to this entry, then Back and Forward over it.
    await cardLink(page, 'Leadership').click()
    await expect(mainButton(page, 'Rename')).toBeVisible()
    for (const step of [() => page.goBack(), () => page.goBack(), () => page.goForward()]) {
      await step()
      await expect(page).toHaveURL(`${server.url}/sequences`)
      await expect(heading).toBeFocused()
      await letAnnouncementsPass(page)
    }
    expect((await again()).filter((text) => text !== '')).toEqual([])
  })

  test('[P1] a created sequence takes focus to Search titles once: not after a reload, Back or Forward', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/sequences`)
    await mainButton(page, 'New sequence').click()
    await nameField(sequenceDialog(page, 'New sequence')).fill('Systems')
    await page.keyboard.press('Enter')
    await expect(search(page)).toBeFocused()
    await expect(page.getByRole('status')).toHaveText('Created Systems.')

    await page.reload()
    const heading = main(page).getByRole('heading', { level: 1, name: 'Systems', exact: true })
    await expect(heading).toBeVisible()
    const announced = await recordStatus(page)
    await letAnnouncementsPass(page)
    await expect(search(page)).not.toBeFocused()
    await expect(page.getByRole('status')).toHaveText('')
    await page.goBack()
    await expect(main(page).getByRole('heading', { level: 1, name: 'Sequences', exact: true })).toBeFocused()
    await page.goForward()
    await expect(heading).toBeFocused()
    await letAnnouncementsPass(page)
    await expect(heading).toBeFocused()
    expect((await announced()).filter((text) => text !== '')).toEqual([])
  })

  test('[P1] "Created X." waits for the fetch made on arrival, and Search titles has the focus meanwhile', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/sequences`)
    await mainButton(page, 'New sequence').click()
    await nameField(sequenceDialog(page, 'New sequence')).fill('Systems')
    const announced = await recordStatus(page)
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    let arrived = false
    await page.route(SEQUENCES_VIEW, async (route) => {
      if ((await page.evaluate(() => window.location.pathname)) !== '/sequences') {
        arrived = true
        await held
      }
      await route.continue()
    })
    await page.keyboard.press('Enter')
    await expect(search(page)).toBeFocused()
    await expect.poll(() => arrived).toBe(true)
    await letAnnouncementsPass(page)
    expect((await announced()).filter((text) => text !== '')).toEqual([])
    release()
    await expect(page.getByRole('status')).toHaveText('Created Systems.')
    await expect(search(page)).toBeFocused()
  })
})

test.describe('Story 19.1 The Sequences page, further', () => {
  test('[P1] Esc, Cancel and Enter do nothing while a new sequence or a removal is being saved', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/sequences`)
    const creates = requestsTo(page, CREATE_SEQUENCE)
    const removals = requestsTo(page, REMOVE_SEQUENCE)
    const letCreate = await holdRoute(page, `**${CREATE_SEQUENCE}`)
    const letRemove = await holdRoute(page, `**${REMOVE_SEQUENCE}`)

    await mainButton(page, 'New sequence').click()
    const naming = sequenceDialog(page, 'New sequence')
    await nameField(naming).fill('Systems')
    await page.keyboard.press('Enter')
    for (const name of ['Create sequence', 'Cancel']) {
      const button = naming.getByRole('button', { name, exact: true })
      await expect(button).toHaveAttribute('aria-disabled', 'true')
      await expect(button).toHaveAccessibleDescription('Saving the sequence.')
      await button.click({ force: true })
    }
    await page.keyboard.press('Escape')
    await nameField(naming).press('Enter')
    await expect(naming).toBeVisible()
    letCreate()
    await expect(page).toHaveURL(/\/sequences\/.+/)
    expect(creates).toHaveLength(1)

    await page.goto(`${server.url}/sequences`)
    await chooseCardAction(page, 'Leadership', 'Remove sequence')
    const removing = removeDialog(page, 'Leadership')
    await removing.getByRole('button', { name: 'Remove sequence', exact: true }).click()
    for (const name of ['Remove sequence', 'Cancel']) {
      const button = removing.getByRole('button', { name, exact: true })
      await expect(button).toHaveAttribute('aria-disabled', 'true')
      await expect(button).toHaveAccessibleDescription('Removing the sequence.')
      await button.click({ force: true })
    }
    await page.keyboard.press('Escape')
    await expect(removing).toBeVisible()
    letRemove()
    await expect(removing).toHaveCount(0)
    await expect(cardLink(page, 'Leadership')).toHaveCount(0)
    expect(removals).toHaveLength(1)
  })

  test('[P2] a removal says the name its dialog showed; a dialog closed after its card has gone leaves focus on the h1', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/sequences`)
    await chooseCardAction(page, 'Leadership', 'Remove sequence')
    await sendIntent(page.request, server, RENAME_SEQUENCE, { sequenceId: LEADERSHIP, name: 'Leading well' })
    await refocusWindow(page)
    const renamed = removeDialog(page, 'Leading well')
    await renamed.getByRole('button', { name: 'Remove sequence', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText('Removed Leading well.')

    await chooseCardAction(page, 'Learn Rust', 'Rename')
    const dialog = sequenceDialog(page, 'Rename sequence')
    await expect(dialog).toBeVisible()
    await sendIntent(page.request, server, REMOVE_SEQUENCE, { sequenceId: LEARN_RUST })
    await refocusWindow(page)
    await expect(page.locator('main li h2')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await expect(page.locator('main h1')).toBeFocused()
  })

  test('[P1] under forced colors the page and every dialog have no axe violation, and the handle is CanvasText', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.emulateMedia({ forcedColors: 'active' })
    const axe = async (where: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
      expect(violations, where).toEqual([])
    }
    await page.goto(`${server.url}/sequences`)
    await expect(cardLink(page, 'Learn Rust')).toBeVisible()
    await axe('Sequences')
    await mainButton(page, 'New sequence').click()
    await expect(sequenceDialog(page, 'New sequence')).toBeVisible()
    await axe('New sequence')
    await page.keyboard.press('Escape')
    await chooseCardAction(page, 'Learn Rust', 'Rename')
    await expect(sequenceDialog(page, 'Rename sequence')).toBeVisible()
    await axe('Rename sequence')
    await page.keyboard.press('Escape')
    await chooseCardAction(page, 'Learn Rust', 'Remove sequence')
    await expect(removeDialog(page, 'Learn Rust')).toBeVisible()
    await axe('Remove sequence')
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    await expect(sequenceDialog(page, ADD_DIALOG)).toBeVisible()
    await axe('Add to sequence')

    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(bookRow(page, HOOD.title)).toBeVisible()
    const handle = await bookRow(page, HOOD.title).evaluate((row) => {
      const grabs = Array.from(row.querySelectorAll('*')).find((node) => getComputedStyle(node).cursor === 'grab')
      return grabs === undefined ? null : getComputedStyle(grabs).color
    })
    expect(handle).toBe(await systemColor(page, 'CanvasText'))
  })

  test('[P1] removing the last card moves focus to the previous one, and the only card to New sequence', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ ...SHELF, sequences: THREE_SEQUENCES.sequences.slice(0, 2) })
    await page.goto(`${server.url}/sequences`)
    const removeFromCard = async (name: string) => {
      await chooseCardAction(page, name, 'Remove sequence')
      await removeDialog(page, name).getByRole('button', { name: 'Remove sequence', exact: true }).click()
      await expect(cardLink(page, name)).toHaveCount(0)
    }
    await removeFromCard('Leadership')
    await expect(cardLink(page, 'Learn Rust')).toBeFocused()
    await removeFromCard('Learn Rust')
    await expect(mainButton(page, 'New sequence')).toBeFocused()
    await expect(main(page)).toContainText('No sequences yet.')
  })

  test('[P2] a long name is one line on its card, whole in its link, and three lines as the h1', async ({
    page,
    seededServer,
  }) => {
    const name = Array.from({ length: 40 }, (_, n) => `Systems ${n}`).join(' ')
    const server = await seededServer({ ...SHELF, sequences: [{ ...LEARN_RUST_SEQUENCE, name }] })
    await page.setViewportSize({ width: 1024, height: 900 })
    await page.goto(`${server.url}/sequences`)
    const card = main(page).getByRole('heading', { level: 2, name, exact: true })
    expect((await card.boundingBox())!.height).toBe(28)
    await expect(mainButton(page, `More actions for ${name}`)).toBeInViewport()
    await cardLink(page, name).click()
    const heading = main(page).getByRole('heading', { level: 1 })
    await expect(heading).toHaveText(name)
    // 3 lines of book-title-lg: 34px × 1.1.
    expect(Math.round((await heading.boundingBox())!.height / 37.4)).toBe(3)
    await expect(mainButton(page, 'Remove sequence')).toBeInViewport()
  })
})
