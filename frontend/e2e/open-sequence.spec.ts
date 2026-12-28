// Story 19.1 Put Books in a sequence, on the open sequence: the page, the
// rows, Move up and Move down, the drag, Remove and Add a Book (AC-17 to
// AC-22), changes made elsewhere and failed saves (AC-25 to AC-27), and Flow
// 18 as far as this story goes (AC-31). The bar, the numbers under it and the
// pace calculator are Story 19.2's. No leaf here reads Up next after a finish:
// Story 19.3 fills it.

import type { Page } from '@playwright/test'
import { search } from './bookcase.ts'
import { main, recordStatus } from './catalog-filter.ts'
import { mainNav } from './dev-mode.ts'
import { expect, test } from './fixtures.ts'
import { fontFamily, libraryBytes, startDialog } from './home.ts'
import {
  ADD_TO_SEQUENCE,
  CREATE_SEQUENCE,
  DELETE_BOOK,
  intentOf,
  REMOVE_FROM_SEQUENCE,
  REMOVE_SEQUENCE,
  REORDER_SEQUENCE,
  requestsTo,
  sendIntent,
  SET_UP_NEXT,
  START_READING,
} from './intents.ts'
import { ACCENT, bookId, bottomOf, COULDNT_SAVE, detailButton, routeCouldntSave, topOf } from './library.ts'
import {
  addPane,
  ASYNC,
  ASYNC_MAIN,
  beforeRow,
  bookList,
  bookRow,
  chooseCardAction,
  dragHandle,
  dragTo,
  FLOW_18,
  GROUND,
  HARD,
  HOOD,
  LEADERSHIP,
  LEARN_RUST,
  LEARN_RUST_SEQUENCE,
  linesAcross,
  listTitles,
  mainButton,
  MANAGERS,
  nameField,
  OWNERSHIP,
  PROGRAMMING,
  RUST_TITLES,
  sequence,
  sequenceDialog,
  sequenceUrl,
  SERVICES,
  SHELF,
  storedSequences,
  STRATEGY,
  TEAMS,
  THREE_SEQUENCES,
} from './sequences.ts'

const SEQUENCE_GONE = "This sequence isn't there anymore."
const BOOK_GONE = "This book isn't in your catalog anymore."
const STALE = "The new order wasn't saved, because it doesn't match the Books in this sequence now."
const EMPTY = 'No Books in this sequence yet. Find one by its title under Add a Book.'

const moveUp = (page: Page, title: string) => mainButton(page, `Move up ${title}`)
const moveDown = (page: Page, title: string) => mainButton(page, `Move down ${title}`)
const remove = (page: Page, title: string) => mainButton(page, `Remove ${title} from the sequence`)

/** The stored Book ids of Learn Rust. */
const rust = (sequences: [string, string[]][]) => sequences.find(([name]) => name === 'Learn Rust')?.[1]

/** A re-read of a finished Book, at p.12 of 300. */
const REREAD = { ...GROUND, title: 'Rust for Rustaceans', id: bookId(14) }
const rereading = (more: object) => [...GROUND.readings, { startDate: '2026-10-02', currentPage: 12, ...more }]

test.describe('Story 19.1 The open sequence (ATDD)', () => {
  test('[P1] AC-17 the open sequence has its name, its progress in numbers, its list and Add a Book; an empty one says so', async ({
    page,
    seededServer,
  }) => {
    const later = sequence(LEADERSHIP, 'Later', [])
    const server = await seededServer({ ...SHELF, sequences: [LEARN_RUST_SEQUENCE, later] })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(sequenceUrl(server, LEARN_RUST))

    const heading = main(page).getByRole('heading', { level: 1 })
    await expect(heading).toHaveText('Learn Rust')

    await expect(page).toHaveTitle('Learn Rust — bookvie')
    expect(await fontFamily(heading)).toMatch(/^ui-serif/)
    const back = main(page).getByRole('link', { name: 'All sequences', exact: true })
    await expect(back).toHaveText('← All sequences')
    await expect(back).toHaveAttribute('href', '/sequences')
    const figure = main(page).getByText('44%', { exact: true })
    await expect(figure).toHaveCSS('font-size', '44px')
    const numbers = main(page).getByText('2 of 5 Books finished · 840 of 1,900 pages', { exact: true })
    await expect(numbers).toBeVisible()
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    await expect(mainButton(page, 'Rename')).toBeVisible()
    await expect(mainButton(page, 'Remove sequence')).toBeVisible()
    // Top to bottom: the link, the h1, the progress card, then the list with Add a Book beside it.
    expect(await topOf(heading)).toBeGreaterThanOrEqual(await bottomOf(back))
    expect(await topOf(figure)).toBeGreaterThanOrEqual(await bottomOf(heading))
    expect(await topOf(bookList(page))).toBeGreaterThanOrEqual(await bottomOf(figure))
    const [list, pane] = [await bookList(page).boundingBox(), await addPane(page).boundingBox()]
    expect(pane!.x).toBeGreaterThanOrEqual(list!.x + list!.width)
    await expect(page.getByRole('button', { name: /back to top/i })).toHaveCount(0)

    await page.goto(sequenceUrl(server, later.id))
    await expect(main(page)).toContainText(EMPTY)
    await expect(heading).toHaveText('Later')
    await expect(main(page).getByText(/\d+%|Books? finished/)).toHaveCount(0)
    await expect(bookList(page, 'Later')).toHaveCount(0)
    await expect(search(page)).toBeVisible()
  })

  test('[P0] AC-18 each row has its number, title, author, pages and status, and only the next Book can be started from here', async ({
    page,
    seededServer,
  }) => {
    const paused = { ...REREAD, readings: rereading({ pausedAt: '2026-10-05' }) }
    const order = [GROUND, paused, TEAMS, HARD, HOOD, SERVICES, ASYNC_MAIN]
    const server = await seededServer({
      mainBookId: ASYNC.id,
      upNextBookId: HOOD.id,
      sideReadBookIds: [TEAMS.id, SERVICES.id],
      books: order,
      sequences: [sequence(LEARN_RUST, 'Learn Rust', order)],
    })
    const url = sequenceUrl(server, LEARN_RUST)
    await page.goto(url)

    await expect(bookRow(page, ASYNC.title)).toContainText('Main book · p.160 of 400')

    const status = async (title: string, words: string) =>
      expect(bookRow(page, title).getByText(words, { exact: true }), title).toBeVisible()
    await status(GROUND.title, 'Finished')
    await status(REREAD.title, 'Finished · paused at p.12 of 300')
    await status(TEAMS.title, 'Finished, on the side')
    await status(HARD.title, 'Paused at p.90 of 310')
    await status(HOOD.title, 'Up next')
    await status(SERVICES.title, 'Not started, on the side')
    for (const [index, book] of order.entries()) {
      const row = bookList(page).getByRole('listitem').nth(index)
      await expect(row.getByText(String(index + 1), { exact: true })).toBeVisible()
      await expect(row.getByRole('link')).toHaveText(book.title)
      await expect(row).toContainText(`${book.authors[0]} · ${book.pages} pages`)
      await expect(row.getByRole('link')).toHaveAttribute('href', `/book/${book.id}`)
    }
    // Hard Conversations is the first unfinished Book.
    const start = bookList(page).getByRole('button', { name: /^(Start reading|Resume)/ })
    await expect(start).toHaveCount(1)
    await bookRow(page, HARD.title)
      .getByRole('button', { name: /^Resume/ })
      .click()
    await expect(startDialog(page, 'Resume Hard Conversations?')).toBeVisible()

    // The other pointers: Up next on a paused Book, then on finished ones, and the Main book on a re-read.
    await sendIntent(page.request, server, SET_UP_NEXT, { bookId: HARD.id })
    await page.goto(url)
    await status(HARD.title, 'Up next · paused at p.90 of 310')
    await status(HOOD.title, 'Not started')
    await sendIntent(page.request, server, SET_UP_NEXT, { bookId: REREAD.id })
    await page.goto(url)
    await status(REREAD.title, 'Finished · Up next, paused at p.12 of 300')
    await sendIntent(page.request, server, SET_UP_NEXT, { bookId: GROUND.id })
    await page.goto(url)
    await status(GROUND.title, 'Finished · Up next')
    await sendIntent(page.request, server, START_READING, { bookId: REREAD.id, purpose: null })
    await page.goto(url)
    await status(REREAD.title, 'Finished · Main book, p.12 of 300')
    // Once the next Book is the Main book, no row can start one.
    await sendIntent(page.request, server, START_READING, { bookId: HARD.id, purpose: null })
    await page.goto(url)
    await status(HARD.title, 'Main book · p.90 of 310')
    await expect(start).toHaveCount(0)
  })

  test('[P0] AC-19 Move up from the keyboard saves the order, says it, and keeps focus on the button, now at the end', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const up = moveUp(page, OWNERSHIP.title)
    await expect(up).toBeVisible()

    const [reorders, removals] = [requestsTo(page, REORDER_SEQUENCE), requestsTo(page, REMOVE_FROM_SEQUENCE)]
    const announced = await recordStatus(page)
    // The refetch is held, so the presses below land while the list still shows the old order (AR92).
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/api/views/sequences', async (route) => {
      await held
      await route.continue()
    })
    await up.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => rust(storedSequences(server))?.slice(0, 2)).toEqual([OWNERSHIP.id, GROUND.id])
    await moveDown(page, HOOD.title).press('Enter')
    await remove(page, SERVICES.title).press('Enter')
    await up.focus()
    release()
    const moved = [OWNERSHIP, GROUND, ASYNC, HOOD, SERVICES]
    await expect(listTitles(page)).toHaveText(moved.map((book) => book.title))
    await expect.poll(announced).toContain('Ownership by Example is now Book 1 of 5.')
    expect([reorders.length, removals.length]).toEqual([1, 0])
    expect(intentOf(reorders[0])).toEqual({ sequenceId: LEARN_RUST, bookIds: moved.map((book) => book.id) })
    await expect(up).toBeFocused()
    await expect(up).toHaveAttribute('aria-disabled', 'true')
    await expect(up).toHaveAccessibleDescription('Already first.')
    await expect(moveDown(page, SERVICES.title)).toHaveAccessibleDescription('Already last.')
    // Pressing it there sends nothing; Move down takes it back.
    await page.keyboard.press('Enter')
    await moveDown(page, OWNERSHIP.title).press('Enter')
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    await expect(moveDown(page, OWNERSHIP.title)).toBeFocused()
    expect(reorders).toHaveLength(2)
  })

  test('[P0] AC-20 dragging a row by its handle shows where it lands and saves once; a drop in place, outside or after Esc does nothing', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(bookRow(page, HOOD.title)).toBeVisible()

    expect(await dragHandle(bookRow(page, HOOD.title))).toMatchObject({ width: 24, hidden: true, tabStop: false })
    const reorders = requestsTo(page, REORDER_SEQUENCE)
    const announced = await recordStatus(page)
    const list = bookList(page)
    expect(await linesAcross(list, ACCENT)).toEqual([])
    // Rust Under the Hood, fourth, to second place. Nothing moves until the drop.
    await dragTo(page, bookRow(page, HOOD.title), await beforeRow(bookRow(page, OWNERSHIP.title)))
    await expect.poll(async () => (await linesAcross(list, ACCENT)).length).toBe(1)
    const [line] = await linesAcross(list, ACCENT)
    const edge = (await topOf(bookRow(page, OWNERSHIP.title))) - (await topOf(list))
    expect(line.height).toBe(2)
    expect(Math.abs(line.top + 1 - edge)).toBeLessThanOrEqual(2)
    expect(Math.max(line.left, line.right)).toBeLessThanOrEqual(2)
    await expect(bookRow(page, HOOD.title)).toHaveCSS('opacity', '0.5')
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    expect(reorders).toHaveLength(0)
    await page.mouse.up()
    const dropped = [GROUND, HOOD, OWNERSHIP, ASYNC, SERVICES]
    await expect(listTitles(page)).toHaveText(dropped.map((book) => book.title))
    await expect.poll(announced).toContain('Rust Under the Hood is now Book 2 of 5.')
    expect(reorders).toHaveLength(1)
    expect(intentOf(reorders[0])).toEqual({ sequenceId: LEARN_RUST, bookIds: dropped.map((book) => book.id) })
    expect(await linesAcross(list, ACCENT)).toEqual([])
    await expect(bookRow(page, HOOD.title)).toHaveCSS('opacity', '1')

    // In its own place, outside the list, and after Esc: nothing is sent or said.
    const before = libraryBytes(server)
    const said = (await announced()).length
    const row = bookRow(page, OWNERSHIP.title)
    await dragTo(page, row, await beforeRow(row))
    await page.mouse.up()
    await dragTo(page, row, 20, 20)
    await page.mouse.up()
    await dragTo(page, row, await beforeRow(bookRow(page, GROUND.title)))
    await expect.poll(async () => (await linesAcross(list, ACCENT)).length).toBe(1)
    await page.keyboard.press('Escape')
    await expect.poll(async () => (await linesAcross(list, ACCENT)).length).toBe(0)
    await page.mouse.up()
    await expect(listTitles(page)).toHaveText(dropped.map((book) => book.title))
    expect(libraryBytes(server)).toBe(before)
    // A move after them is the next request, so none of the three was still on its way.
    await moveUp(page, SERVICES.title).press('Enter')
    await expect(listTitles(page).nth(3)).toHaveText(SERVICES.title)
    expect(reorders).toHaveLength(2)
    // Polled: the line is said a moment after the list shows the move.
    await expect
      .poll(async () => (await announced()).slice(said).filter((text) => text !== ''))
      .toEqual(['Building Services in Rust is now Book 4 of 5.'])
  })

  test('[P1] AC-21 Remove takes the Book out at once, says so, and moves focus to the next row, the previous one, then Search titles', async ({
    page,
    seededServer,
  }) => {
    const three = [GROUND, OWNERSHIP, HOOD]
    const server = await seededServer({ ...SHELF, sequences: [sequence(LEARN_RUST, 'Learn Rust', three)] })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(remove(page, OWNERSHIP.title)).toBeVisible()

    const announced = await recordStatus(page)
    await remove(page, OWNERSHIP.title).click()
    await expect(listTitles(page)).toHaveText([GROUND.title, HOOD.title])
    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    await expect.poll(announced).toContain('Ownership by Example is out of Learn Rust.')
    await expect(remove(page, HOOD.title)).toBeFocused()
    // The last row: the previous one's button. Then the only row: the field.
    await page.keyboard.press('Enter')
    await expect(remove(page, GROUND.title)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(main(page)).toContainText(EMPTY)
    await expect(search(page)).toBeFocused()
    expect(storedSequences(server)).toEqual([['Learn Rust', []]])
  })

  test('[P0] AC-22 Add a Book finds Books by title and puts them at the end, moving one that is in another sequence', async ({
    page,
    seededServer,
  }) => {
    const recipes = Array.from({ length: 16 }, (_, n) => ({
      id: bookId(20 + n),
      title: `Rust Recipes ${String(n + 1).padStart(2, '0')}`,
      authors: ['O. Lind'],
      pages: 100,
    }))
    const server = await seededServer({ ...THREE_SEQUENCES, books: [...SHELF.books, ...recipes] })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(search(page)).toBeVisible()

    const announced = await recordStatus(page)
    const results = addPane(page).getByRole('listitem')
    await expect(results).toHaveCount(0)
    await search(page).fill('rust')
    await expect(results).toContainText([
      ASYNC.title,
      SERVICES.title,
      GROUND.title,
      ...recipes.slice(0, 5).map((book) => book.title),
    ])
    await expect(addPane(page)).toContainText('and 12 more. Type more of the title.')
    await expect.poll(announced).toContain('20 books match.')
    // A Book already here has no button.
    await expect(results.first()).toContainText('In this sequence')
    await expect(results.first().getByRole('button')).toHaveCount(0)
    await expect(results.nth(3)).toContainText('O. Lind · 100 pages')
    await search(page).fill('zzz')
    await expect(addPane(page)).toContainText('No titles match “zzz”.')
    await page.keyboard.press('Escape')
    await expect(search(page)).toHaveValue('')
    await expect(addPane(page)).not.toContainText('No titles match')

    await search(page).fill('systems')
    await mainButton(page, 'Add Systems Programming Basics').click()
    const added = mainButton(page, 'Added Systems Programming Basics')
    await expect(added).toBeFocused()
    await expect(added).toHaveText('Added')
    await expect(added).toHaveAttribute('aria-disabled', 'true')
    await expect(added).toHaveAccessibleDescription('In this sequence.')
    await expect(search(page)).toHaveValue('systems')
    await expect(listTitles(page)).toHaveText([...RUST_TITLES, PROGRAMMING.title])
    await expect.poll(announced).toContain('Systems Programming Basics is Book 6 of 6 in Learn Rust.')
    const managers = results.filter({ hasText: MANAGERS.title })
    await expect(managers).toContainText('In Leadership')
    await mainButton(page, `Move here ${MANAGERS.title}`).click()
    await expect.poll(announced).toContain('Systems for Managers is Book 7 of 7 in Learn Rust. Moved from Leadership.')
    await expect(mainButton(page, `Added ${MANAGERS.title}`)).toBeFocused()
    expect(storedSequences(server)[1]).toEqual(['Leadership', [TEAMS.id, HARD.id, STRATEGY.id]])
    // Taken out again before the text changes, it can be added back.
    await remove(page, PROGRAMMING.title).click()
    await expect(mainButton(page, 'Add Systems Programming Basics')).toBeVisible()
    // The button is back before the removal's refetch has settled, and a press until then is ignored (AR92).
    await expect.poll(announced).toContain('Systems Programming Basics is out of Learn Rust.')
    // Other text that matches it too: **Added** goes, and the row has no button.
    await mainButton(page, 'Add Systems Programming Basics').click()
    await expect(added).toBeVisible()
    await search(page).fill('programming')
    await expect(results).toContainText([PROGRAMMING.title])
    await expect(results.first()).toContainText('In this sequence')
    await expect(results.first().getByRole('button')).toHaveCount(0)
  })
})

test.describe('Story 19.1 Changed elsewhere, and failures (ATDD)', () => {
  test('[P0] AC-25 a move or drop on an order that changed elsewhere is refused, and the list shows the order now', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    const url = sequenceUrl(server, LEARN_RUST)
    await page.goto(url)
    const up = moveUp(page, OWNERSHIP.title)
    await expect(up).toBeVisible()

    const six = [...RUST_TITLES, PROGRAMMING.title]
    await sendIntent(page.request, server, ADD_TO_SEQUENCE, { sequenceId: LEARN_RUST, bookId: PROGRAMMING.id })
    await up.press('Enter')
    await expect(page.getByRole('alert')).toHaveText(STALE)
    await expect(listTitles(page)).toHaveText(six)
    await expect(up).toBeFocused()
    expect(rust(storedSequences(server))).toEqual([...LEARN_RUST_SEQUENCE.bookIds, PROGRAMMING.id])

    // A refused drop moves no focus.
    await page.goto(url)
    await expect(listTitles(page)).toHaveText(six)
    await search(page).focus()
    await sendIntent(page.request, server, ADD_TO_SEQUENCE, { sequenceId: LEARN_RUST, bookId: MANAGERS.id })
    await dragTo(page, bookRow(page, HOOD.title), await beforeRow(bookRow(page, GROUND.title)))
    const focused = await page.evaluateHandle(() => document.activeElement)
    await page.mouse.up()
    await expect(page.getByRole('alert')).toHaveText(STALE)
    await expect(listTitles(page)).toHaveText([...six, MANAGERS.title])
    expect(await focused.evaluate((element) => element === document.activeElement)).toBe(true)

    // The Book whose button was pressed is gone: the h1 takes the focus.
    await page.goto(url)
    await expect(moveUp(page, ASYNC.title)).toBeVisible()
    await sendIntent(page.request, server, REMOVE_FROM_SEQUENCE, { sequenceId: LEARN_RUST, bookId: ASYNC.id })
    await moveUp(page, ASYNC.title).press('Enter')
    await expect(page.getByRole('alert')).toHaveText(STALE)
    await expect(bookRow(page, ASYNC.title)).toHaveCount(0)
    await expect(main(page).getByRole('heading', { level: 1 })).toBeFocused()
    // Its row is gone too: the line is above the list, not only in the hidden region.
    const stale = main(page).getByText(STALE, { exact: true })
    await expect(stale).toBeVisible()
    const [staleBox, listBox] = [(await stale.boundingBox())!, (await bookList(page).boundingBox())!]
    expect(staleBox.height).toBeGreaterThan(10)
    expect(staleBox.y + staleBox.height).toBeLessThanOrEqual(listBox.y)
    expect(staleBox.x + staleBox.width).toBeLessThanOrEqual((await addPane(page).boundingBox())!.x)
  })

  test('[P1] AC-26 a sequence or a Book removed elsewhere is named, and the open sequence becomes Page not found', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(search(page)).toBeVisible()

    // A deleted Book.
    await search(page).fill('systems')
    const add = mainButton(page, 'Add Systems Programming Basics')
    await expect(add).toBeVisible()
    await sendIntent(page.request, server, DELETE_BOOK, { bookId: PROGRAMMING.id })
    await add.click()
    await expect(page.getByRole('alert')).toHaveText(BOOK_GONE)
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    await expect(search(page)).toHaveValue('systems')
    // Its result is gone, and the pressed button with it: the line is under Search titles, which has the focus.
    const gone = addPane(page).getByText(BOOK_GONE, { exact: true })
    await expect(gone).toBeVisible()
    expect((await gone.boundingBox())!.height).toBeGreaterThan(10)
    expect(await topOf(gone)).toBeGreaterThanOrEqual(await bottomOf(search(page)))
    await expect(search(page)).toBeFocused()

    // A sequence gone while the dialog on a Book's page is open: the dialog stays, with the list as it is now.
    await page.goto(`${server.url}/book/${MANAGERS.id}`)
    await detailButton(page, 'Move to another sequence').click()
    const dialog = sequenceDialog(page, `Move ${MANAGERS.title} to another sequence`)
    await dialog.getByRole('radio', { name: 'SQL refresher, 3 Books', exact: true }).check()
    await sendIntent(page.request, server, REMOVE_SEQUENCE, { sequenceId: THREE_SEQUENCES.sequences[2].id })
    const move = dialog.getByRole('button', { name: 'Move', exact: true })
    await move.click()
    const line = dialog.getByText(SEQUENCE_GONE, { exact: true })
    await expect(line).toBeVisible()
    expect(await topOf(move)).toBeGreaterThanOrEqual(await bottomOf(line))
    await expect(dialog.getByRole('radio')).toHaveCount(2)
    await expect(dialog.getByRole('radio', { name: /^SQL refresher/ })).toHaveCount(0)

    // The open sequence itself.
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(moveUp(page, OWNERSHIP.title)).toBeVisible()
    await sendIntent(page.request, server, REMOVE_SEQUENCE, { sequenceId: LEARN_RUST })
    await moveUp(page, OWNERSHIP.title).click()
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText('Page not found')
    await expect(page).toHaveTitle('Page not found — bookvie')
    await expect(page.getByRole('alert')).toHaveText(SEQUENCE_GONE)
  })

  test('[P0] AC-27 a failed save shows its line where it happened, and leaves the list and the typed text as they were', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(moveUp(page, OWNERSHIP.title)).toBeVisible()

    const before = libraryBytes(server)
    for (const path of [REORDER_SEQUENCE, REMOVE_FROM_SEQUENCE, ADD_TO_SEQUENCE, CREATE_SEQUENCE]) {
      await routeCouldntSave(page, path)
    }
    const line = main(page).getByText(COULDNT_SAVE, { exact: true })
    const title = (name: string) => bookList(page).getByRole('link', { name, exact: true })
    const attempts: [string, () => Promise<void>][] = [
      ['a move', () => moveUp(page, OWNERSHIP.title).click()],
      ['a removal', () => remove(page, OWNERSHIP.title).click()],
      [
        'a drop',
        async () => {
          await dragTo(page, bookRow(page, OWNERSHIP.title), await beforeRow(bookRow(page, GROUND.title)))
          await page.mouse.up()
        },
      ],
    ]
    for (const [what, act] of attempts) {
      const sent = page.waitForResponse((response) => response.status() === 503)
      await act()
      await sent
      // Under Ownership by Example's row, above the next Book's title.
      await expect(line, what).toBeVisible()
      expect(await topOf(line), what).toBeGreaterThanOrEqual(await bottomOf(title(OWNERSHIP.title)))
      expect(await bottomOf(line), what).toBeLessThanOrEqual(await topOf(title(ASYNC.title)))
      await expect(listTitles(page)).toHaveText(RUST_TITLES)
    }
    await search(page).fill('systems')
    const add = mainButton(page, 'Add Systems Programming Basics')
    await add.click()
    const under = addPane(page).getByText(COULDNT_SAVE, { exact: true })
    await expect(under).toBeVisible()
    expect(await topOf(under)).toBeGreaterThanOrEqual(await bottomOf(add))
    await expect(search(page)).toHaveValue('systems')

    await mainNav(page).getByRole('link', { name: 'Sequences', exact: true }).click()
    await mainButton(page, 'New sequence').click()
    const dialog = sequenceDialog(page, 'New sequence')
    await nameField(dialog).fill('Systems')
    await page.keyboard.press('Enter')
    await expect(dialog).toContainText(COULDNT_SAVE)
    await expect(nameField(dialog)).toHaveValue('Systems')
    expect(libraryBytes(server)).toBe(before)
  })
})

test.describe('Story 19.1 Flow 18 (ATDD)', () => {
  test('[P0] AC-31 Learn Rust, in a row: create it, add five Books, drag one to second place and start Book 3', async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(120_000)
    const server = await seededServer(FLOW_18)
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.goto(`${server.url}/sequences`)
    await expect(mainButton(page, 'New sequence')).toBeVisible()

    const announced = await recordStatus(page)
    await mainButton(page, 'New sequence').click()
    await nameField(sequenceDialog(page, 'New sequence')).fill('Learn Rust')
    await page.keyboard.press('Enter')
    await expect(search(page)).toBeFocused()
    await page.keyboard.type('rust')
    const addBook = async (title: string) => {
      await mainButton(page, `Add ${title}`).click()
      await expect(mainButton(page, `Added ${title}`)).toBeFocused()
    }
    for (const book of [GROUND, ASYNC, HOOD, SERVICES]) await addBook(book.title)
    await expect(search(page)).toHaveValue('rust')
    await search(page).fill('ownership')
    await addBook(OWNERSHIP.title)
    await expect(listTitles(page)).toHaveText([GROUND, ASYNC, HOOD, SERVICES, OWNERSHIP].map((book) => book.title))

    // The failure path: an agent adds a sixth Book mid-drag, so the drop is refused.
    const id = new URL(page.url()).pathname.split('/').at(-1)!
    const toSecond = async () =>
      dragTo(page, bookRow(page, OWNERSHIP.title), await beforeRow(bookRow(page, ASYNC.title)))
    await toSecond()
    await sendIntent(page.request, server, ADD_TO_SEQUENCE, { sequenceId: id, bookId: PROGRAMMING.id })
    await page.mouse.up()
    await expect(page.getByRole('alert')).toHaveText(STALE)
    await expect(listTitles(page)).toHaveCount(6)
    await remove(page, PROGRAMMING.title).click()
    await expect(listTitles(page)).toHaveCount(5)
    // The row is gone before the removal's refetch has settled, and a drop until then is ignored (AR92).
    await expect.poll(announced).toContain('Systems Programming Basics is out of Learn Rust.')
    // Oleg drags again.
    await toSecond()
    await page.mouse.up()
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    await expect.poll(announced).toContain('Ownership by Example is now Book 2 of 5.')
    await expect(main(page)).toContainText('2 of 5 Books finished · 680 of 1,900 pages')

    // Book 3 parks Hard Conversations.
    await bookRow(page, ASYNC.title)
      .getByRole('button', { name: /^Start reading/ })
      .click()
    const start = startDialog(page, 'Start Async Rust in Practice?')
    await expect(start).toContainText('This pauses Hard Conversations at p.90 (29%).')
    await start.getByRole('button', { name: 'Start reading', exact: true }).click()
    await expect(start).toHaveCount(0)
    await page.goto(sequenceUrl(server, LEADERSHIP))
    await expect(bookRow(page, HARD.title, 'Leadership')).toContainText('Up next · paused at p.90 of 310')

    // Tidying up: Systems for Managers to a new sequence, renamed later.
    await page.goto(`${server.url}/book/${MANAGERS.id}`)
    await expect(main(page).getByRole('link', { name: 'Book 4 of 4 in Leadership', exact: true })).toBeVisible()
    const tidied = await recordStatus(page)
    await detailButton(page, 'Move to another sequence').click()
    const dialog = sequenceDialog(page, `Move ${MANAGERS.title} to another sequence`)
    await dialog.getByRole('radio', { name: 'New sequence', exact: true }).check()
    await nameField(dialog).fill('Systems')
    await dialog.getByRole('button', { name: 'Move', exact: true }).click()
    await expect.poll(tidied).toContain('Systems for Managers is Book 1 of 1 in Systems. Moved from Leadership.')
    await mainNav(page).getByRole('link', { name: 'Sequences', exact: true }).click()
    await chooseCardAction(page, 'Systems', 'Rename')
    const rename = sequenceDialog(page, 'Rename sequence')
    await nameField(rename).fill('Systems thinking')
    await rename.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(main(page).getByRole('heading', { level: 2 })).toHaveText([
      'Leadership',
      'Learn Rust',
      'Systems thinking',
    ])
  })
})
