// Story 19.4 Build a sequence with an agent, in the browser (ATDD): AC-7, what
// the app shows after an agent changes a sequence. The criteria are numbered in
// the order of epics.md, Story 19.4; the tools themselves are read at API level
// (backend/tests/test_agent_sequences.py).
//
// The agent calls bookvie's own `/mcp`, as Claude Code does, while a page is
// open; the window then regains focus, which refetches the views on screen.

import type { Page } from '@playwright/test'
import { main, recordStatus } from './catalog-filter.ts'
import { expect, test } from './fixtures.ts'
import { callTool } from './library.ts'
import { sequencePane } from './sequence-bar.ts'
import {
  ASYNC,
  cardLink,
  GROUND,
  HOOD,
  LEARN_RUST,
  listTitles,
  MANAGERS,
  OWNERSHIP,
  PROGRAMMING,
  RUST_TITLES,
  sequenceUrl,
  SERVICES,
  THREE_SEQUENCES,
} from './sequences.ts'
import { focusWindow } from './update-notice.ts'

/** Longer than the 100 ms `announce` waits before it sets a line. */
const PAST_THE_ANNOUNCE_MS = 300

/** Nothing was said since `announced` began, in `status` or `alert`, once a line had time to show. */
async function expectNothingSaid(page: Page, announced: () => Promise<string[]>): Promise<void> {
  await page.evaluate((ms) => new Promise<void>((resolve) => setTimeout(resolve, ms)), PAST_THE_ANNOUNCE_MS)
  expect((await announced()).filter((text) => text !== '')).toEqual([])
  await expect(page.getByRole('alert')).toHaveText('')
}

test.describe('Story 19.4 Build a sequence with an agent (ATDD)', () => {
  test.skip("[P0] AC-7 an agent's change shows on Sequences, an open sequence and Home once the window regains focus, and nothing is said", async ({
    page,
    seededServer,
  }) => {
    // RED: Story 19.4 not built: no sequence tool is registered.
    const server = await seededServer(THREE_SEQUENCES)
    const agent = (tool: string, args: Record<string, unknown>) => callTool(page.request, server, tool, args)

    await page.goto(`${server.url}/sequences`)
    await expect(cardLink(page, 'Learn Rust')).toBeVisible()
    let announced = await recordStatus(page)
    await agent('rename_sequence', { sequenceId: LEARN_RUST, name: 'Learn Rust well' })
    await agent('create_sequence', { name: 'Systems', bookIds: [PROGRAMMING.id] })
    await focusWindow(page)
    // The criterion.
    await expect(main(page).getByRole('heading', { level: 2 })).toHaveText([
      'Learn Rust well',
      'Leadership',
      'SQL refresher',
      'Systems',
    ])
    await expectNothingSaid(page, announced)

    // The open sequence: a Book moved in from Leadership, and a new order.
    await page.goto(sequenceUrl(server, LEARN_RUST))
    await expect(listTitles(page, 'Learn Rust well')).toHaveText(RUST_TITLES)
    announced = await recordStatus(page)
    const order = [GROUND, ASYNC, OWNERSHIP, HOOD, SERVICES, MANAGERS]
    await agent('add_to_sequence', { sequenceId: LEARN_RUST, bookId: MANAGERS.id })
    await agent('reorder_sequence', { sequenceId: LEARN_RUST, bookIds: order.map(({ id }) => id) })
    await focusWindow(page)
    await expect(listTitles(page, 'Learn Rust well')).toHaveText(order.map(({ title }) => title))
    await expect(main(page).getByText('2 of 6 Books finished · 840 of 2,200 pages', { exact: true })).toBeVisible()
    await expectNothingSaid(page, announced)

    // Home's pane, for the Main book's sequence.
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByText('Book 2 of 6', { exact: true })).toBeVisible()
    announced = await recordStatus(page)
    await agent('remove_from_sequence', { sequenceId: LEARN_RUST, bookId: GROUND.id })
    await focusWindow(page)
    await expect(pane.getByText('Book 1 of 5', { exact: true })).toBeVisible()
    await expect(pane.getByText('1 of 5 Books · 540 of 1,900 pages · 28%', { exact: true })).toBeVisible()
    await expect(pane.getByRole('link', { name: 'Learn Rust well', exact: true })).toBeVisible()
    await expectNothingSaid(page, announced)
  })
})
