// Story 19.1 Put Books in a sequence: the nav item and the Sequences page
// (AC-11 to AC-16), and how the two pages and the dialogs look (AC-30).
// The open sequence is in open-sequence.spec.ts, the button on a Book's page
// in add-to-sequence.spec.ts, and the stored library and the API in
// backend/tests/test_sequences.py. The bar, the numbers under it and the pace
// calculator are Story 19.2's, so nothing here reads them.

import AxeBuilder from '@axe-core/playwright'
import { finished, search } from './bookcase.ts'
import { main, recordStatus } from './catalog-filter.ts'
import { mainNav, systemColor } from './dev-mode.ts'
import { expect, test } from './fixtures.ts'
import { fontFamily, libraryBytes, sizeOf, startDialog, storedLibrary } from './home.ts'
import { REMOVE_SEQUENCE, RENAME_SEQUENCE, requestsTo } from './intents.ts'
import {
  ACCENT,
  ACCENT_DARK,
  AXE_TAGS,
  bookId,
  bottomOf,
  COULDNT_SAVE,
  designColor,
  designComponentValue,
  INK_SECONDARY,
  INK_SECONDARY_DARK,
  rgbOf,
  routeCouldntSave,
  settled,
  SURFACE_INSET,
  SURFACE_INSET_DARK,
  topOf,
} from './library.ts'
import {
  addPane,
  ASYNC,
  bookList,
  bookRow,
  cardLink,
  chooseCardAction,
  dragHandle,
  frameOf,
  GROUND,
  HARD,
  LEARN_RUST,
  LEARN_RUST_SEQUENCE,
  mainButton,
  nameField,
  OWNERSHIP,
  PROGRAMMING,
  removeDialog,
  sequence,
  sequenceCard,
  sequenceDialog,
  sequenceId,
  sequenceUrl,
  SHELF,
  storedSequences,
  THREE_SEQUENCES,
} from './sequences.ts'

/** A sixth finished Book, alone in its sequence. */
const DEEP_WORK = {
  id: bookId(14),
  title: 'Deep Work',
  authors: ['Cal Newport'],
  pages: 200,
  readings: finished(200),
}

/** One sequence for each row of UX-DR124's list, in creation order. */
const EVERY_CARD = {
  ...SHELF,
  books: [...SHELF.books, DEEP_WORK],
  sequences: [
    ...THREE_SEQUENCES.sequences,
    sequence(sequenceId(4), 'Systems', [PROGRAMMING]),
    sequence(sequenceId(5), 'Just one', [DEEP_WORK]),
    sequence(sequenceId(6), 'Later', []),
  ],
}

const NO_SEQUENCES = 'No sequences yet. Line up Books to read one after another.'
const STAYS = 'It stays here until you remove it.'

test.describe('Story 19.1 The Sequences page (ATDD)', () => {
  test.skip('[P1] AC-11 Sequences is right after Catalog in the nav, and the current item on the page and on an open sequence', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ ...SHELF, sequences: [LEARN_RUST_SEQUENCE] })
    await page.goto(server.url)

    await expect(mainNav(page).getByRole('link')).toHaveText([
      'Home',
      'Catalog',
      'Sequences',
      'Stats',
      'Card notes',
      'Backup',
    ])

    const current = mainNav(page).locator('[aria-current="page"]')
    await mainNav(page).getByRole('link', { name: 'Sequences', exact: true }).click()
    await expect(page).toHaveURL(`${server.url}/sequences`)
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText('Sequences')
    await expect(page).toHaveTitle('Sequences — bookvie')
    await expect(current).toHaveText(['Sequences'])
    await cardLink(page, 'Learn Rust').click()
    await expect(page).toHaveURL(sequenceUrl(server, LEARN_RUST))
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText('Learn Rust')
    await expect(current).toHaveText(['Sequences'])
  })

  test.skip('[P2] AC-12 with no sequences the page says so, over its only New sequence button', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(SHELF)
    await page.goto(`${server.url}/sequences`)

    await expect(main(page)).toContainText(NO_SEQUENCES)

    const create = mainButton(page, 'New sequence')
    await expect(create).toHaveCount(1)
    const line = main(page).getByText(NO_SEQUENCES, { exact: true })
    expect(await topOf(create)).toBeGreaterThanOrEqual(await bottomOf(line))
    // With a sequence there, the button is beside the h1 instead.
    await create.click()
    await nameField(sequenceDialog(page, 'New sequence')).fill('Learn Rust')
    await page.keyboard.press('Enter')
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText('Learn Rust')
    await mainNav(page).getByRole('link', { name: 'Sequences', exact: true }).click()
    await expect(cardLink(page, 'Learn Rust')).toBeVisible()
    await expect(main(page).getByText(NO_SEQUENCES)).toHaveCount(0)
    await expect(create).toHaveCount(1)
    const heading = main(page).getByRole('heading', { level: 1 })
    expect(await topOf(create)).toBeLessThan(await bottomOf(heading))
  })

  test.skip('[P0] AC-13 a card per sequence in creation order, each with its numbers and the line and button of the first row that matches', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(EVERY_CARD)
    await page.goto(`${server.url}/sequences`)

    await expect(main(page).getByRole('heading', { level: 2 })).toHaveText([
      'Learn Rust',
      'Leadership',
      'SQL refresher',
      'Systems',
      'Just one',
      'Later',
    ])

    // [name, numbers line, the line about what to read, its button]
    const cards: [string, string | null, string, string | null][] = [
      [
        'Learn Rust',
        '2 of 5 Books · 840 of 1,900 pages · 44%',
        'Reading now Async Rust in Practice · p.160 of 400',
        null,
      ],
      [
        'Leadership',
        '1 of 4 Books · 330 of 1,200 pages · 27%',
        'Next Hard Conversations · paused at p.90 of 310',
        'Resume Hard Conversations',
      ],
      [
        'SQL refresher',
        '3 of 3 Books · 860 of 860 pages · 100%',
        `All 3 Books finished. ${STAYS}`,
        'Remove sequence SQL refresher',
      ],
      [
        'Systems',
        '0 of 1 Book · 0 of 310 pages · 0%',
        'Next Systems Programming Basics · 310 pages',
        'Start reading Systems Programming Basics',
      ],
      [
        'Just one',
        '1 of 1 Book · 200 of 200 pages · 100%',
        `Its Book is finished. ${STAYS}`,
        'Remove sequence Just one',
      ],
      ['Later', null, 'No Books yet.', null],
    ]
    for (const [name, numbers, line, button] of cards) {
      const card = sequenceCard(page, name)
      await expect(card, name).toContainText(line)
      if (numbers !== null) await expect(card, name).toContainText(numbers)
      else await expect(card, name).not.toContainText(/\d+%|pages/)
      const buttons = [`More actions for ${name}`, ...(button === null ? [] : [button])]
      await expect(card.getByRole('button'), name).toHaveCount(buttons.length)
      for (const each of buttons) await expect(card.getByRole('button', { name: each, exact: true })).toBeVisible()
    }

    // Both buttons open the Start dialog; Cancel returns focus to the one pressed.
    for (const [name, heading] of [
      ['Resume Hard Conversations', 'Resume Hard Conversations?'],
      ['Start reading Systems Programming Basics', 'Start Systems Programming Basics?'],
    ]) {
      await mainButton(page, name).click()
      const dialog = startDialog(page, heading)
      await expect(dialog).toContainText('This pauses Async Rust in Practice at p.160 (40%).')
      await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
      await expect(mainButton(page, name)).toBeFocused()
    }
    await main(page).getByRole('link', { name: HARD.title, exact: true }).click()
    await expect(page).toHaveURL(`${server.url}/book/${HARD.id}`)
  })

  test.skip('[P0] AC-14 New sequence saves a trimmed name and opens the empty sequence on Search titles; an empty or taken name is refused', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(SHELF)
    await page.goto(`${server.url}/sequences`)
    const create = mainButton(page, 'New sequence')
    await expect(create).toBeVisible()

    const announced = await recordStatus(page)
    await create.click()
    const dialog = sequenceDialog(page, 'New sequence')
    const name = nameField(dialog)
    await expect(name).toBeFocused()
    await name.fill(' Learn Rust ')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/sequences\/[0-9a-f-]{36}$/)
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText('Learn Rust')
    await expect(search(page)).toBeFocused()
    await expect.poll(announced).toContain('Created Learn Rust.')
    expect(storedSequences(server)).toEqual([['Learn Rust', []]])

    // An empty name, then one that differs from Learn Rust only in case.
    await mainNav(page).getByRole('link', { name: 'Sequences', exact: true }).click()
    const before = libraryBytes(server)
    await create.click()
    for (const [typed, message] of [
      ['  ', 'Name is required.'],
      ['learn rust', 'There is already a sequence named Learn Rust.'],
    ]) {
      await name.fill(typed)
      await dialog.getByRole('button', { name: 'Create sequence', exact: true }).click()
      await expect(page.getByRole('alert')).toHaveText(message)
      await expect(name).toHaveValue(typed)
      await expect(name).toBeFocused()
    }
    expect(libraryBytes(server)).toBe(before)
    // Cancel gives the focus back to the button that opened it.
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(create).toBeFocused()
  })

  test.skip('[P1] AC-15 Rename keeps the sequence where it is, an unchanged name sends nothing, and focus returns to the opener', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/sequences`)
    const more = mainButton(page, 'More actions for Learn Rust')
    await expect(more).toBeVisible()

    const renames = requestsTo(page, RENAME_SEQUENCE)
    const announced = await recordStatus(page)
    await chooseCardAction(page, 'Learn Rust', 'Rename')
    const dialog = sequenceDialog(page, 'Rename sequence')
    const name = nameField(dialog)
    const save = dialog.getByRole('button', { name: 'Save', exact: true })
    // The name is filled in and selected, so typing replaces it.
    await expect(name).toHaveValue('Learn Rust')
    await expect(name).toBeFocused()
    await page.keyboard.type('Learn Rust well')
    await expect(name).toHaveValue('Learn Rust well')
    await save.click()
    await expect(main(page).getByRole('heading', { level: 2 })).toHaveText([
      'Learn Rust well',
      'Leadership',
      'SQL refresher',
    ])
    await expect.poll(announced).toContain('Renamed to Learn Rust well.')
    await expect(mainButton(page, 'More actions for Learn Rust well')).toBeFocused()
    expect(storedSequences(server).map(([stored]) => stored)).toEqual([
      'Learn Rust well',
      'Leadership',
      'SQL refresher',
    ])
    expect(renames).toHaveLength(1)

    // From the open sequence, saving the same name closes the dialog and sends nothing.
    await cardLink(page, 'Learn Rust well').click()
    const rename = mainButton(page, 'Rename')
    await rename.click()
    await expect(name).toHaveValue('Learn Rust well')
    await save.click()
    await expect(dialog).toHaveCount(0)
    await expect(rename).toBeFocused()
    expect(renames).toHaveLength(1)
  })

  test.skip('[P0] AC-16 Remove sequence asks first with the right words, then removes the sequence and keeps its Books', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(EVERY_CARD)
    await page.goto(`${server.url}/sequences`)
    const more = mainButton(page, 'More actions for Learn Rust')
    await expect(more).toBeVisible()

    const before = libraryBytes(server)
    const { books } = storedLibrary(server)
    const announced = await recordStatus(page)
    // The words for five Books, one and none; Cancel and Esc change nothing.
    for (const [name, words, close] of [
      ['Learn Rust', 'Its 5 Books and their readings stay in your library.', 'Cancel'],
      ['Systems', 'Its Book and its readings stay in your library.', 'Escape'],
      ['Later', 'It has no Books.', 'Cancel'],
    ]) {
      await chooseCardAction(page, name, 'Remove sequence')
      const dialog = removeDialog(page, name)
      await expect(dialog).toContainText(words)
      await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused()
      if (close === 'Escape') await page.keyboard.press('Escape')
      else await dialog.getByRole('button', { name: 'Cancel', exact: true }).click()
      await expect(dialog).toHaveCount(0)
      await expect(mainButton(page, `More actions for ${name}`)).toBeFocused()
    }
    expect(libraryBytes(server)).toBe(before)

    // A failed save keeps the dialog open with its line inside.
    await routeCouldntSave(page, REMOVE_SEQUENCE)
    await chooseCardAction(page, 'Learn Rust', 'Remove sequence')
    const confirm = removeDialog(page, 'Learn Rust').getByRole('button', { name: 'Remove sequence', exact: true })
    await confirm.click()
    await expect(removeDialog(page, 'Learn Rust')).toContainText(COULDNT_SAVE)
    expect(libraryBytes(server)).toBe(before)
    await page.unroute(`**${REMOVE_SEQUENCE}`)
    // From a card, focus goes to the next card's name.
    await confirm.click()
    await expect(cardLink(page, 'Learn Rust')).toHaveCount(0)
    await expect.poll(announced).toContain('Removed Learn Rust.')
    await expect(cardLink(page, 'Leadership')).toBeFocused()
    // A finished card's own button.
    await mainButton(page, 'Remove sequence Just one').click()
    await removeDialog(page, 'Just one').getByRole('button', { name: 'Remove sequence', exact: true }).click()
    await expect(cardLink(page, 'Later')).toBeFocused()
    // From the open sequence the app goes to Sequences, on its h1.
    await cardLink(page, 'SQL refresher').click()
    await mainButton(page, 'Remove sequence').click()
    await removeDialog(page, 'SQL refresher').getByRole('button', { name: 'Remove sequence', exact: true }).click()
    await expect(page).toHaveURL(`${server.url}/sequences`)
    await expect(main(page).getByRole('heading', { level: 1, name: 'Sequences', exact: true })).toBeFocused()
    expect(storedSequences(server).map(([name]) => name)).toEqual(['Leadership', 'Systems', 'Later'])
    expect(storedLibrary(server).books).toEqual(books)
  })
})

// DESIGN.md's literals for the two components, read as written.
const cardValue = (key: string) => designComponentValue('sequence-card', key)
const rowValue = (key: string) => designComponentValue('sequence-row', key)

test.describe('Story 19.1 How sequences look (ATDD)', () => {
  test.skip('[P1] AC-30 the two pages and every dialog follow DESIGN.md in light and dark, at 1024px and under forced colors, with no axe violation', async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(120_000)
    const server = await seededServer(EVERY_CARD)
    const axe = async (where: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
      expect(violations, where).toEqual([])
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(`${server.url}/sequences`)

    const link = cardLink(page, 'Learn Rust')
    await expect(link).toHaveCSS('font-size', cardValue('name-size'))

    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      const token = (name: string) => rgbOf(designColor(scheme === 'dark' ? `${name}-dark` : name))
      await page.goto(`${server.url}/sequences`)
      await expect(link).toHaveCSS('font-weight', cardValue('name-weight'))
      await expect(link).toHaveCSS('line-height', cardValue('name-line-height'))
      await expect(link).toHaveCSS('color', token('ink'))
      expect(await fontFamily(link)).toMatch(/^ui-serif/)
      const [first, second] = [await frameOf(link), await frameOf(cardLink(page, 'Leadership'))]
      expect(first).toMatchObject({
        background: token('surface'),
        borderColor: token('line'),
        radius: '14px',
        padding: cardValue('padding'),
      })
      // One full-width column, spacing.4 apart.
      expect(second.x).toBe(first.x)
      expect(second.width).toBe(first.width)
      expect(second.y - (first.y + first.height)).toBeCloseTo(16, 0)
      expect((await sizeOf(mainButton(page, 'Resume Hard Conversations'))).height).toBe(42)
      await axe(`Sequences, ${scheme}`)

      await page.goto(sequenceUrl(server, LEARN_RUST))
      const row = bookRow(page, ASYNC.title)
      const status = row.getByText('Main book · p.160 of 400', { exact: true })
      await expect(status).toHaveCSS('color', scheme === 'dark' ? ACCENT_DARK : ACCENT)
      await expect(status).toHaveCSS('font-weight', rowValue('status-main-weight'))
      await expect(row).toHaveCSS('background-color', scheme === 'dark' ? SURFACE_INSET_DARK : SURFACE_INSET)
      await expect(row).toHaveCSS('padding', rowValue('padding'))
      const finishedStatus = bookRow(page, GROUND.title).getByText('Finished', { exact: true })
      await expect(finishedStatus).toHaveCSS('color', scheme === 'dark' ? INK_SECONDARY_DARK : INK_SECONDARY)
      await expect(row.getByRole('link', { name: ASYNC.title, exact: true })).toHaveCSS('font-size', '18px')
      expect((await dragHandle(row)).width).toBe(24)
      // Three 32px squares, 6px apart.
      const icons = [`Move up ${ASYNC.title}`, `Move down ${ASYNC.title}`, `Remove ${ASYNC.title} from the sequence`]
      const boxes = []
      for (const name of icons) {
        expect(await sizeOf(mainButton(page, name)), name).toEqual({ width: 32, height: 32 })
        boxes.push((await mainButton(page, name).boundingBox())!)
      }
      expect(boxes[1].x - (boxes[0].x + 32)).toBeCloseTo(6, 0)
      expect(boxes[2].x - (boxes[1].x + 32)).toBeCloseTo(6, 0)
      await search(page).fill('systems')
      await expect(addPane(page).getByRole('button', { name: 'Move here Systems Programming Basics' })).toBeVisible()
      await axe(`the open sequence, ${scheme}`)

      // The dialogs: 440px, and no violation on any of them.
      const dialogs: [string, () => Promise<void>, string][] = [
        [`/sequences/${LEARN_RUST}`, () => mainButton(page, 'Rename').click(), 'Rename sequence'],
        ['/sequences', () => mainButton(page, 'New sequence').click(), 'New sequence'],
        [
          `/book/${PROGRAMMING.id}`,
          () => mainButton(page, 'Move to another sequence').click(),
          'Move Systems Programming Basics to another sequence',
        ],
      ]
      for (const [path, open, name] of dialogs) {
        await page.goto(`${server.url}${path}`)
        await open()
        const dialog = sequenceDialog(page, name)
        await expect(dialog).toBeVisible()
        await settled(dialog)
        expect((await sizeOf(dialog)).width, name).toBe(440)
        await axe(`${name}, ${scheme}`)
      }
      await page.goto(`${server.url}/sequences`)
      await mainButton(page, 'Remove sequence SQL refresher').click()
      await expect(removeDialog(page, 'SQL refresher')).toBeVisible()
      await settled(removeDialog(page, 'SQL refresher'))
      await axe(`Remove sequence, ${scheme}`)
    }

    // Beside the buttons in a wide list, under "author · N pages" in a narrow one.
    await page.emulateMedia({ colorScheme: 'light' })
    for (const [width, below] of [
      [1440, false],
      [1024, true],
    ] as const) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(sequenceUrl(server, LEARN_RUST))
      for (const [book, author, words] of [
        [ASYNC, 'T. Varga · 400 pages', 'Main book · p.160 of 400'],
        [OWNERSHIP, 'Lena Brandt · 380 pages', 'Finished'],
      ] as const) {
        const row = bookRow(page, book.title)
        const status = row.getByText(words, { exact: true })
        await expect(status).toBeVisible()
        const underneath = (await topOf(status)) >= (await bottomOf(row.getByText(author, { exact: true }))) - 1
        expect(underneath, `${book.title} at ${width}px`).toBe(below)
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `sideways scroll at ${width}px`).toBe(0)
    }
    await axe('the open sequence at 1024px')

    // Forced colors drop the Main book's tint; the list still reads.
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(bookList(page).getByRole('listitem')).toHaveCount(5)
    await expect(bookRow(page, ASYNC.title)).toHaveCSS('background-color', await systemColor(page, 'Canvas'))
    await axe('the open sequence under forced colors')
  })
})
