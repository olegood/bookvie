// Story 19.1 Put Books in a sequence: test automation after the story was
// done, for branches the ATDD and follow-up leaves don't reach. A long list in
// the Add to sequence dialog, saves on a sequence that another tab has
// removed, the edge of Add a Book's 8 results, a disabled arrow's color and a
// title's room at 1024px. From the epic's trace (Epic 19 retro item 128): a
// drop while a save's refetch is out, and the tiles of Books in a sequence.

import { search } from './bookcase.ts'
import { systemColor } from './dev-mode.ts'
import { expect, test } from './fixtures.ts'
import { REMOVE_SEQUENCE, REORDER_SEQUENCE, requestsTo, sendIntent } from './intents.ts'
import { ACCENT, bookId, designColor, detailButton, rgbOf } from './library.ts'
import {
  addPane,
  ASYNC,
  beforeRow,
  bookList,
  bookRow,
  dragTo,
  GROUND,
  HARD,
  HOOD,
  LEADERSHIP,
  LEARN_RUST,
  linesAcross,
  listTitles,
  mainButton,
  nameField,
  OWNERSHIP,
  PROGRAMMING,
  removeDialog,
  RUST_TITLES,
  sequence,
  sequenceDialog,
  sequenceId,
  sequenceUrl,
  SERVICES,
  SHELF,
  storedSequences,
  THREE_SEQUENCES,
} from './sequences.ts'
import { storeTiles, tileItem, tiles } from './tiles.ts'

const SEQUENCE_GONE = "This sequence isn't there anymore."

test.describe('Story 19.1 The Add to sequence dialog (automate)', () => {
  test('[P1] AC-24 past 320px the options scroll, the keyboard brings New sequence into view, and the buttons stay on screen', async ({
    page,
    seededServer,
  }) => {
    const many = Array.from({ length: 14 }, (_, n) => sequence(sequenceId(n + 1), `Shelf ${n + 1}`, []))
    const server = await seededServer({ ...SHELF, sequences: many })
    await page.setViewportSize({ width: 1024, height: 700 })
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    const dialog = sequenceDialog(page, `Add ${PROGRAMMING.title} to a sequence`)
    const options = dialog.getByRole('radiogroup', { name: 'Sequence', exact: true })
    await expect(options.getByRole('radio')).toHaveCount(15)
    // The list itself; the box is 8px taller, with room for the radios' focus ring.
    await expect(options).toHaveCSS('height', '320px')
    const fresh = options.getByRole('radio', { name: 'New sequence', exact: true })
    await expect(options.getByRole('radio').first()).toBeFocused()
    await expect(fresh).not.toBeInViewport()

    // Up from the first option goes round to the last one.
    await page.keyboard.press('ArrowUp')
    await expect(fresh).toBeFocused()
    await expect(fresh).toBeChecked()
    await expect(fresh).toBeInViewport({ ratio: 1 })
    await expect(nameField(dialog)).toBeInViewport({ ratio: 1 })
    for (const name of ['Add', 'Cancel'])
      await expect(dialog.getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 })
    await nameField(dialog).fill('Systems')
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    expect(storedSequences(server).at(-1)).toEqual(['Systems', [PROGRAMMING.id]])
  })
})

test.describe('Story 19.1 The open sequence (automate)', () => {
  for (const [press, button] of [
    ['Remove', `Remove ${OWNERSHIP.title} from the sequence`],
    ['Add', `Add ${PROGRAMMING.title}`],
  ] as const)
    test(`[P1] AC-26 ${press} on a sequence removed elsewhere says so, over Page not found with the focus on its h1`, async ({
      page,
      seededServer,
    }) => {
      const server = await seededServer(THREE_SEQUENCES)
      await page.goto(sequenceUrl(server, LEARN_RUST))
      await search(page).fill('systems')
      await expect(mainButton(page, button)).toBeVisible()
      await sendIntent(page.request, server, REMOVE_SEQUENCE, { sequenceId: LEARN_RUST })
      await mainButton(page, button).press('Enter')
      const heading = page.locator('main h1')
      await expect(heading).toHaveText('Page not found')
      await expect(page.getByRole('alert')).toHaveText(SEQUENCE_GONE)
      await expect(heading).toBeFocused()
      expect(storedSequences(server).map(([name]) => name)).toEqual(['Leadership', 'SQL refresher'])
    })

  test('[P1] AC-26 Remove sequence on one already removed elsewhere ends on Sequences, which says it is removed', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await mainButton(page, 'Remove sequence').click()
    const dialog = removeDialog(page, 'Learn Rust')
    await expect(dialog).toBeVisible()
    await sendIntent(page.request, server, REMOVE_SEQUENCE, { sequenceId: LEARN_RUST })
    await dialog.getByRole('button', { name: 'Remove sequence', exact: true }).click()
    await expect(page).toHaveURL(`${server.url}/sequences`)
    await expect(page.getByRole('status')).toHaveText('Removed Learn Rust.')
    await expect(page.getByRole('alert')).toHaveText('')
    await expect(page.locator('main li h2')).toHaveText(['Leadership', 'SQL refresher'])
  })

  test('[P1] AC-22 exactly 8 matches all show with no "more" line, 9 show one, and a single match reads "1 book matches."', async ({
    page,
    seededServer,
  }) => {
    const tales = Array.from({ length: 9 }, (_, n) => ({
      id: bookId(20 + n),
      title: n === 8 ? 'Tale of the Last' : `Tale by Night ${n + 1}`,
      authors: ['O. Lind'],
      pages: 100,
    }))
    const server = await seededServer({ ...THREE_SEQUENCES, books: [...SHELF.books, ...tales] })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const results = addPane(page).getByRole('listitem')
    const status = page.getByRole('status')
    await search(page).fill('tale by')
    await expect(results).toHaveCount(8)
    await expect(status).toHaveText('8 books match.')
    await expect(addPane(page)).not.toContainText('Type more of the title.')
    await search(page).fill('tale')
    await expect(addPane(page)).toContainText('and 1 more. Type more of the title.')
    await expect(results).toHaveCount(8)
    await expect(status).toHaveText('9 books match.')
    await search(page).fill('the last')
    await expect(results).toHaveCount(1)
    await expect(status).toHaveText('1 book matches.')
  })

  test('[P2] AC-19 the first Move up and the last Move down have an ink-tertiary glyph, GrayText in forced colors', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const ends = [`Move up ${GROUND.title}`, `Move down ${SERVICES.title}`]
    const enabled = [`Move down ${GROUND.title}`, `Move up ${SERVICES.title}`]
    const glyph = (name: string) => mainButton(page, name).locator('svg')
    await expect(glyph(ends[0])).toBeVisible()
    for (const [colorScheme, twin] of [
      ['light', ''],
      ['dark', '-dark'],
    ] as const) {
      await page.emulateMedia({ colorScheme })
      for (const name of ends)
        await expect(glyph(name), name).toHaveCSS('stroke', rgbOf(designColor(`ink-tertiary${twin}`)))
      for (const name of enabled) await expect(glyph(name), name).toHaveCSS('stroke', rgbOf(designColor(`ink${twin}`)))
    }
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    const gray = await systemColor(page, 'GrayText')
    for (const name of ends) await expect(glyph(name), name).toHaveCSS('stroke', gray)
    for (const name of enabled) await expect(glyph(name), name).not.toHaveCSS('stroke', gray)
  })

  test('[P2] AC-30 at 1024px every title keeps about 200px, the next Book with its button too, and a long one stops at two lines', async ({
    page,
    seededServer,
  }) => {
    const long = Array.from({ length: 30 }, (_, n) => `Conversations ${n}`).join(' ')
    const books = SHELF.books.map((book) => (book.id === HARD.id ? { ...book, title: long } : book))
    const server = await seededServer({ ...THREE_SEQUENCES, books })
    await page.setViewportSize({ width: 1024, height: 900 })
    await page.goto(sequenceUrl(server, LEADERSHIP))
    await expect(mainButton(page, `Resume ${long}`)).toBeVisible()
    for (const link of await listTitles(page, 'Leadership').all()) {
      const column = await link.evaluate((title) => title.parentElement!.getBoundingClientRect().width)
      expect(column, (await link.textContent())!.slice(0, 20)).toBeGreaterThanOrEqual(190)
    }
    const title = listTitles(page, 'Leadership').filter({ hasText: long })
    // 2 lines of book-title-md, 18px × 1.2, with the rest cut.
    expect((await title.boundingBox())!.height).toBeCloseTo(43.2, 0)
    expect(await title.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeGreaterThan(20)
  })

  // Catches a drop that skips the one save at a time that the buttons keep to (AR92).
  test('[P0] AC-19 a drop made before the refetch of a move settles sends nothing, and the same drop works after it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    const reorders = requestsTo(page, REORDER_SEQUENCE)
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/api/views/sequences', async (route) => {
      await held
      await route.continue()
    })
    /** Rust Under the Hood to the first place; the line shows that the list would take the drop. */
    const dropFirst = async () => {
      await dragTo(page, bookRow(page, HOOD.title), await beforeRow(bookList(page).getByRole('listitem').first()))
      await expect.poll(async () => (await linesAcross(bookList(page), ACCENT)).length).toBe(1)
      await page.mouse.up()
      await expect.poll(async () => (await linesAcross(bookList(page), ACCENT)).length).toBe(0)
    }
    await mainButton(page, `Move up ${OWNERSHIP.title}`).press('Enter')
    const moved = [OWNERSHIP, GROUND, ASYNC, HOOD, SERVICES]
    const stored = () => storedSequences(server)[0][1]
    await expect.poll(stored).toEqual(moved.map((book) => book.id))
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    await dropFirst()

    release()
    await expect(listTitles(page)).toHaveText(moved.map((book) => book.title))
    await expect(page.getByRole('status')).toHaveText('Ownership by Example is now Book 1 of 5.')
    await expect(page.getByRole('alert')).toHaveText('')
    expect(stored()).toEqual(moved.map((book) => book.id))
    // The second request is this drop's, so the one before sent none.
    await dropFirst()
    await expect(listTitles(page).first()).toHaveText(HOOD.title)
    await expect(page.getByRole('status')).toHaveText('Rust Under the Hood is now Book 1 of 5.')
    expect(reorders).toHaveLength(2)
  })
})

test.describe('Story 19.1 From a Book to a sequence (automate)', () => {
  // Catches a tile that says, in its name or anywhere else, that its Book is in a sequence (UX-DR138).
  test('[P1] AC-23 a tile is the same whether its Book is in a sequence or in none', async ({ page, seededServer }) => {
    await storeTiles(page)
    const seen = []
    for (const sequences of [THREE_SEQUENCES.sequences, []]) {
      const server = await seededServer({ ...THREE_SEQUENCES, sequences })
      await page.goto(`${server.url}/catalog`)
      const items = tiles(page).getByRole('listitem')
      await expect(items).toHaveCount(SHELF.books.length)
      await expect(tileItem(page, `${ASYNC.title} by T. Varga, Main book, 40%`)).toBeVisible()
      seen.push(await items.evaluateAll((nodes) => nodes.map((node) => node.outerHTML)))
    }
    expect(seen[0]).toEqual(seen[1])
  })
})
