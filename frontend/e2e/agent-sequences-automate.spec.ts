// Story 19.4 Build a sequence with an agent, in the browser (automate): AC-7
// where `agent-sequences.spec.ts` doesn't reach. The agent changes a sequence
// while Oleg is in the middle of something with it (the Add to sequence dialog
// open, a row held), and it gives the Main book its first sequence or takes the
// Book out of it. Then a name only an agent can send: one with line breaks.
// Last, spec-rename-dialog-shows-a-name-on-one-line: what the Rename dialog
// shows and saves for a name with line breaks, tabs or other white space.

import { expectNothingSaid, main, recordStatus } from './catalog-filter.ts'
import { expect, test } from './fixtures.ts'
import { REORDER_SEQUENCE, RENAME_SEQUENCE, requestsTo } from './intents.ts'
import { ACCENT, callTool, detailButton } from './library.ts'
import { sequencePane } from './sequence-bar.ts'
import {
  ASYNC,
  beforeRow,
  bookList,
  bookRow,
  cardLink,
  chooseCardAction,
  dragTo,
  GROUND,
  HOOD,
  LEADERSHIP,
  LEADERSHIP_SEQUENCE,
  LEARN_RUST,
  linesAcross,
  listTitles,
  mainButton,
  nameField,
  OWNERSHIP,
  PROGRAMMING,
  RUST_TITLES,
  sequenceDialog,
  sequenceUrl,
  SERVICES,
  SHELF,
  storedSequences,
  THREE_SEQUENCES,
} from './sequences.ts'
import { focusWindow } from './update-notice.ts'

const { title } = PROGRAMMING

test.describe('Story 19.4 Build a sequence with an agent (automate)', () => {
  test('[P1] AC-7 a sequence chosen in the Add to sequence dialog stays chosen when an agent renames it and adds another', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    const dialog = sequenceDialog(page, `Add ${title} to a sequence`)
    await dialog.getByRole('radio', { name: 'Leadership, 4 Books', exact: true }).check()
    const announced = await recordStatus(page)

    await callTool(page.request, server, 'rename_sequence', { sequenceId: LEADERSHIP, name: 'Leading people' })
    await callTool(page.request, server, 'create_sequence', { name: 'Systems', bookIds: [] })
    await focusWindow(page)
    const renamed = dialog.getByRole('radio', { name: 'Leading people, 4 Books', exact: true })
    await expect(renamed).toBeChecked()
    await expect(renamed).toBeFocused()
    await expect(dialog.getByRole('radio', { name: 'Systems, 0 Books', exact: true })).not.toBeChecked()
    await expectNothingSaid(page, announced)

    await dialog.getByRole('button', { name: 'Add', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText(`${title} is Book 5 of 5 in Leading people.`)
    const [, leading, , systems] = storedSequences(server)
    expect([leading[0], leading[1].at(-1), systems]).toEqual(['Leading people', PROGRAMMING.id, ['Systems', []]])
  })

  test('[P1] AC-7 a Book an agent puts in the chosen sequence first turns the dialog into a move, which asks for a choice again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    await detailButton(page, 'Add to sequence').click()
    await sequenceDialog(page, `Add ${title} to a sequence`)
      .getByRole('radio', { name: 'Leadership, 4 Books', exact: true })
      .check()

    await callTool(page.request, server, 'add_to_sequence', { sequenceId: LEADERSHIP, bookId: PROGRAMMING.id })
    const placed = storedSequences(server)
    await focusWindow(page)
    const dialog = sequenceDialog(page, `Move ${title} to another sequence`)
    await expect(dialog.getByRole('radio')).toHaveCount(3)
    for (const name of ['Learn Rust, 5 Books', 'SQL refresher, 3 Books', 'New sequence'])
      await expect(dialog.getByRole('radio', { name, exact: true })).not.toBeChecked()

    // The sequence that was chosen isn't an option any more, so nothing is sent until there is a choice.
    await dialog.getByRole('button', { name: 'Move', exact: true }).click()
    await expect(page.getByRole('alert')).toHaveText('Choose a sequence.')
    expect(storedSequences(server)).toEqual(placed)
    await dialog.getByRole('radio', { name: 'Learn Rust, 5 Books', exact: true }).check()
    await dialog.getByRole('button', { name: 'Move', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('status')).toHaveText(`${title} is Book 6 of 6 in Learn Rust. Moved from Leadership.`)
  })

  test('[P1] AC-7 a Book an agent adds while a row is held joins the list, and the drop saves the order with it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.setViewportSize({ width: 1280, height: 1000 })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(listTitles(page)).toHaveText(RUST_TITLES)
    const reorders = requestsTo(page, REORDER_SEQUENCE)
    const line = async () => (await linesAcross(bookList(page), ACCENT)).length

    await dragTo(page, bookRow(page, HOOD.title), await beforeRow(bookRow(page, OWNERSHIP.title)))
    await expect.poll(line).toBe(1)
    await callTool(page.request, server, 'add_to_sequence', { sequenceId: LEARN_RUST, bookId: PROGRAMMING.id })
    await focusWindow(page)
    await expect(listTitles(page)).toHaveText([...RUST_TITLES, title])
    // Still held, with its line.
    expect(await line()).toBe(1)
    await page.mouse.up()

    const order = [GROUND, HOOD, OWNERSHIP, ASYNC, SERVICES, PROGRAMMING]
    await expect(listTitles(page)).toHaveText(order.map((book) => book.title))
    await expect(page.getByRole('status')).toHaveText(`${HOOD.title} is now Book 2 of 6.`)
    await expect(page.getByRole('alert')).toHaveText('')
    expect(reorders).toHaveLength(1)
    expect(storedSequences(server)[0][1]).toEqual(order.map((book) => book.id))
  })

  test("[P1] AC-7 Home's pane comes when an agent puts the Main book in its first sequence, and goes when it takes the Book out", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ ...SHELF, sequences: [LEADERSHIP_SEQUENCE] })
    await page.goto(server.url)
    await expect(main(page).getByRole('link', { name: ASYNC.title }).first()).toBeVisible()
    const pane = sequencePane(page)
    await expect(pane).toHaveCount(0)
    const announced = await recordStatus(page)

    const bookIds = [GROUND, ASYNC, HOOD].map(({ id }) => id)
    const created = await callTool(page.request, server, 'create_sequence', { name: 'Learn Rust', bookIds })
    const { ids } = created.structuredContent as { ids: { sequenceId: string } }
    await focusWindow(page)
    await expect(pane.getByRole('link', { name: 'Learn Rust', exact: true })).toBeVisible()
    await expect(pane.getByText('Book 2 of 3', { exact: true })).toBeVisible()
    await expect(pane.getByText('1 of 3 Books · 460 of 920 pages · 50%', { exact: true })).toBeVisible()

    await callTool(page.request, server, 'remove_from_sequence', { sequenceId: ids.sequenceId, bookId: ASYNC.id })
    await focusWindow(page)
    await expect(pane).toHaveCount(0)
    await expectNothingSaid(page, announced)
  })

  test('[P2] AC-3 a name with line breaks is one line wherever it shows, and Rename saved as it is sends nothing', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    const sent = 'Systems\n\nand services'
    const shown = 'Systems and services'
    const created = await callTool(page.request, server, 'create_sequence', { name: sent, bookIds: [PROGRAMMING.id] })
    const { ids } = created.structuredContent as { ids: { sequenceId: string } }
    const renames = requestsTo(page, RENAME_SEQUENCE)

    await page.goto(`${server.url}/sequences`)
    const heights = await Promise.all(
      ['Learn Rust', shown].map(async (name) => (await cardLink(page, name).boundingBox())?.height),
    )
    expect(heights[1]).toBe(heights[0])
    await chooseCardAction(page, shown, 'Rename')
    const dialog = sequenceDialog(page, 'Rename sequence')
    await expect(nameField(dialog)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    expect(renames).toHaveLength(0)
    expect(storedSequences(server)[3]).toEqual([sent, [PROGRAMMING.id]])

    await page.goto(sequenceUrl(server, ids.sequenceId))
    await expect(main(page).getByRole('heading', { level: 1, name: shown, exact: true })).toBeVisible()
    await expect(listTitles(page, shown)).toHaveText([title])
    await expect(page).toHaveTitle(`${shown} — bookvie`)
  })
})

// spec-rename-dialog-shows-a-name-on-one-line: the **Name** field opens with the name as its card shows it.
test.describe('The Rename dialog shows a sequence name on one line (ATDD)', () => {
  const SENT = 'Systems\n\nand services'
  const SHOWN = 'Systems and services'

  test('[P1] AC-1 Rename opens with a name an agent sent with line breaks on one line, selected', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await callTool(page.request, server, 'create_sequence', { name: SENT, bookIds: [] })
    await page.goto(`${server.url}/sequences`)
    await chooseCardAction(page, SHOWN, 'Rename')

    const name = nameField(sequenceDialog(page, 'Rename sequence'))
    await expect(name).toHaveValue(SHOWN)
    await expect(name).toBeFocused()
    await expect(name).toHaveJSProperty('selectionStart', 0)
    await expect(name).toHaveJSProperty('selectionEnd', SHOWN.length)
  })

  test('[P2] AC-1 every line break in a name opens as a space, not only the first, and a carriage return too', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await callTool(page.request, server, 'create_sequence', { name: 'Reading\nlist\rfor work', bookIds: [] })
    await page.goto(`${server.url}/sequences`)
    await chooseCardAction(page, 'Reading list for work', 'Rename')
    await expect(nameField(sequenceDialog(page, 'Rename sequence'))).toHaveValue('Reading list for work')
  })

  test('[P2] AC-2 a no-break space, which a card keeps, stays in the field and in an edited name', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await callTool(page.request, server, 'create_sequence', { name: 'Learn\u00a0SQL', bookIds: [] })
    const dialog = sequenceDialog(page, 'Rename sequence')
    await page.goto(`${server.url}/sequences`)
    await chooseCardAction(page, 'Learn\u00a0SQL', 'Rename')
    await expect(nameField(dialog)).toBeFocused()
    await expect(nameField(dialog)).toHaveValue('Learn\u00a0SQL')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.type('!')
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    expect(storedSequences(server)[3]).toEqual(['Learn\u00a0SQL!', []])
  })

  test('[P1] AC-2 an edit saves the name as the field shows it, and a name with a tab and spaces saved as it is sends nothing', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await callTool(page.request, server, 'create_sequence', { name: SENT, bookIds: [] })
    await callTool(page.request, server, 'create_sequence', { name: 'A\t  B', bookIds: [] })
    const renames = requestsTo(page, RENAME_SEQUENCE)
    const dialog = sequenceDialog(page, 'Rename sequence')
    const stored = () =>
      storedSequences(server)
        .slice(3)
        .map(([name]) => name)

    // The name opens selected, so ArrowRight first: "!" goes after it instead of replacing it. (End doesn't
    // move the caret on a Mac.)
    await page.goto(`${server.url}/sequences`)
    await chooseCardAction(page, SHOWN, 'Rename')
    await expect(nameField(dialog)).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.type('!')
    await page.keyboard.press('Enter')
    await expect.poll(stored).toEqual([`${SHOWN}!`, 'A\t  B'])
    await expect(dialog).toHaveCount(0)
    await expect(cardLink(page, `${SHOWN}!`)).toBeVisible()
    expect(renames).toHaveLength(1)

    // "Unchanged" is measured against what the field opened with, not the stored name.
    await chooseCardAction(page, 'A B', 'Rename')
    await expect(nameField(dialog)).toHaveValue('A B')
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    expect(renames).toHaveLength(1)
    expect(stored()).toEqual([`${SHOWN}!`, 'A\t  B'])
  })
})

test.describe('The Rename dialog shows a sequence name on one line (automate)', () => {
  test('[P2] AC-1, AC-2 Rename on the open sequence shows a name with line breaks on one line, sends nothing for it as it is, and saves an edit of it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    const sent = 'Systems\n\nand services'
    const created = await callTool(page.request, server, 'create_sequence', { name: sent, bookIds: [PROGRAMMING.id] })
    const { ids } = created.structuredContent as { ids: { sequenceId: string } }
    const renames = requestsTo(page, RENAME_SEQUENCE)
    const dialog = sequenceDialog(page, 'Rename sequence')
    const name = nameField(dialog)
    await page.goto(sequenceUrl(server, ids.sequenceId))
    const rename = mainButton(page, 'Rename')

    await rename.click()
    await expect(name).toHaveValue('Systems and services')
    await expect(name).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    await expect(rename).toBeFocused()
    expect(renames).toHaveLength(0)
    expect(storedSequences(server)[3]).toEqual([sent, [PROGRAMMING.id]])

    await rename.click()
    await expect(name).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.type('!')
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveText('Systems and services!')
    await expect(page.getByRole('status')).toHaveText('Renamed to Systems and services!.')
    expect(renames).toHaveLength(1)
    expect(storedSequences(server)[3]).toEqual(['Systems and services!', [PROGRAMMING.id]])
  })
})
