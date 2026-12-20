// Shared by open-box.spec.ts, add-card-note.spec.ts and the automate leaves of
// both: a `book` view the app has read before its Book moved on, and a view
// read again.

import type { Page } from '@playwright/test'
import { mainNav } from './dev-mode.ts'
import { twoFrames } from './finish-moment.ts'
import { expect } from './fixtures.ts'
import { LEFT_HAND_ID, mainBookCard } from './home.ts'
import { detailButton } from './library.ts'
import { savePage } from './sequence-bar.ts'

/** The `book` view, which gives Add card note its Page on Book detail and in an open box, as a route to hold or fail. */
export const BOOK_VIEW = '**/api/views/book?*'

/** The window becomes visible, which reads `view` again; resolves once the request is out. */
export async function startReadingAgain(page: Page, view: string): Promise<void> {
  const again = page.waitForRequest(view)
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
  await again
}

/** The window becomes visible, which reads `view` again; resolves once the answer has had time to render. */
export async function readAgain(page: Page, view: string = BOOK_VIEW): Promise<void> {
  const again = page.waitForResponse(view)
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
  await (await again).finished()
  await twoFrames(page)
}

/**
 * Book detail at p.120, then p.150 saved on Home: the app still holds the `book` view with p.120,
 * which only a page that shows it reads again.
 */
export async function cacheOldPage(page: Page, url: string): Promise<void> {
  await page.goto(`${url}/book/${LEFT_HAND_ID}`)
  await expect(detailButton(page, 'Add card note')).toBeVisible()
  await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
  await savePage(page, 150)
  await expect(mainBookCard(page).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '150')
}
