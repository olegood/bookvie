// Story 19.1 Put Books in a sequence, from a Book's page: the place line and
// the button in the action stack (AC-23), and the dialog that button opens
// (AC-24). The pages themselves are in sequences.spec.ts and
// open-sequence.spec.ts.

import type { Locator } from '@playwright/test'
import { spine } from './bookcase.ts'
import { main, recordStatus } from './catalog-filter.ts'
import { expect, test } from './fixtures.ts'
import { ADD_TO_SEQUENCE, CREATE_SEQUENCE, intentOf, requestsTo } from './intents.ts'
import { detailButton } from './library.ts'
import {
  ASYNC,
  LEARN_RUST,
  LEARN_RUST_SEQUENCE,
  nameField,
  PROGRAMMING,
  sequenceDialog,
  SHELF,
  storedSequences,
  THREE_SEQUENCES,
} from './sequences.ts'

const ADD = 'Add to sequence'
const MOVE = 'Move to another sequence'
const ADD_DIALOG = 'Add Systems Programming Basics to a sequence'
const MOVE_DIALOG = 'Move Systems Programming Basics to another sequence'

function option(dialog: Locator, name: string): Locator {
  return dialog.getByRole('radio', { name, exact: true })
}

test.describe('Story 19.1 From a Book to a sequence (ATDD)', () => {
  test.skip('[P1] AC-23 a Book in a sequence has its place line and Move to another sequence; any other Book has Add to sequence', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)

    await expect(detailButton(page, ADD)).toBeVisible()

    await expect(detailButton(page, MOVE)).toHaveCount(0)
    await expect(main(page).getByText(/Book \d+ of \d+ in /)).toHaveCount(0)
    await page.goto(`${server.url}/book/${ASYNC.id}`)
    const place = main(page).getByRole('link', { name: 'Book 3 of 5 in Learn Rust', exact: true })
    await expect(place).toHaveAttribute('href', `/sequences/${LEARN_RUST}`)
    await expect(place).toHaveCSS('font-size', '14px')
    await expect(detailButton(page, ADD)).toHaveCount(0)
    // Right before Add card note in the stack.
    const stack = detailButton(page, MOVE).locator('xpath=ancestor::*[count(.//button)>1][1]').getByRole('button')
    const names = await stack.allInnerTexts()
    expect(names.indexOf('Add card note')).toBe(names.indexOf(MOVE) + 1)
    // Spines don't say it: the same names as without sequences.
    await page.goto(`${server.url}/catalog`)
    await expect(spine(page, 'Async Rust in Practice by T. Varga, Main book, 40%')).toBeVisible()
    await expect(spine(page, 'Systems Programming Basics by N. Petrov, not read yet')).toBeVisible()
  })

  test.skip('[P0] AC-24 the dialog puts the Book at the end of the chosen sequence, or in a new one, in one save', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    const add = detailButton(page, ADD)
    await expect(add).toBeVisible()

    const [adds, creates] = [requestsTo(page, ADD_TO_SEQUENCE), requestsTo(page, CREATE_SEQUENCE)]
    const announced = await recordStatus(page)
    await add.click()
    const dialog = sequenceDialog(page, ADD_DIALOG)
    const group = dialog.getByRole('radiogroup', { name: 'Sequence', exact: true })
    await expect(group.getByRole('radio')).toHaveCount(4)
    const options = ['Learn Rust, 5 Books', 'Leadership, 4 Books', 'SQL refresher, 3 Books', 'New sequence']
    for (const [index, name] of options.entries()) {
      await expect(group.getByRole('radio').nth(index)).toHaveAccessibleName(name)
      await expect(option(dialog, name)).not.toBeChecked()
    }
    await expect(option(dialog, options[0])).toBeFocused()
    // Nothing chosen.
    const confirm = dialog.getByRole('button', { name: 'Add', exact: true })
    await confirm.click()
    await expect(page.getByRole('alert')).toHaveText('Choose a sequence.')
    await expect(option(dialog, options[0])).toBeFocused()
    await option(dialog, options[0]).check()
    await confirm.click()
    await expect(dialog).toHaveCount(0)
    await expect(main(page).getByRole('link', { name: 'Book 6 of 6 in Learn Rust', exact: true })).toBeVisible()
    await expect(detailButton(page, MOVE)).toBeFocused()
    await expect.poll(announced).toContain('Systems Programming Basics is Book 6 of 6 in Learn Rust.')
    expect(adds).toHaveLength(1)

    // Now it moves: its own sequence isn't offered, and a new one is created with it in one save.
    await detailButton(page, MOVE).click()
    const mover = sequenceDialog(page, MOVE_DIALOG)
    await expect(mover.getByRole('radio')).toHaveCount(3)
    await expect(option(mover, 'Learn Rust, 6 Books')).toHaveCount(0)
    await expect(nameField(mover)).toHaveCount(0)
    await option(mover, 'New sequence').check()
    await nameField(mover).fill(' Systems ')
    await mover.getByRole('button', { name: 'Move', exact: true }).click()
    await expect(main(page).getByRole('link', { name: 'Book 1 of 1 in Systems', exact: true })).toBeVisible()
    await expect
      .poll(announced)
      .toContain('Systems Programming Basics is Book 1 of 1 in Systems. Moved from Learn Rust.')
    await expect(detailButton(page, MOVE)).toBeFocused()
    expect([adds.length, creates.length]).toEqual([1, 1])
    expect(intentOf(creates[0])).toMatchObject({ bookIds: [PROGRAMMING.id] })
    expect(storedSequences(server)).toEqual([
      ...THREE_SEQUENCES.sequences.map(({ name, bookIds }) => [name, bookIds]),
      ['Systems', [PROGRAMMING.id]],
    ])

    // With no other sequence to choose, the dialog opens on Name.
    const alone = await seededServer({ ...SHELF, sequences: [LEARN_RUST_SEQUENCE] })
    await page.goto(`${alone.url}/book/${ASYNC.id}`)
    await detailButton(page, MOVE).click()
    const only = sequenceDialog(page, 'Move Async Rust in Practice to another sequence')
    await expect(nameField(only)).toBeFocused()
    await expect(only.getByRole('radio')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(only).toHaveCount(0)
    await expect(detailButton(page, MOVE)).toBeFocused()
  })
})
