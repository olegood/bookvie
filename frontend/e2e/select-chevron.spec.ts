// The app's two native selects (Catalog's Sort, the New book panel's Type)
// draw their own chevron (base.css `select`), --space-3 from the right edge
// like the text from the left, in ink-secondary, because Chrome's native arrow
// ignores padding. Under forced colors they fall back to the native arrow with
// --space-3 end padding. A `background` shorthand in a field module would wipe
// the chevron (deferred from spec-align-select-arrow, code review of Story 9.1).

import type { Locator, Page } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { bookId, INK_SECONDARY, INK_SECONDARY_DARK, openNewBook, sortSelect } from './library.ts'

const SHELF = { books: [{ id: bookId(1), title: 'Dune', authors: ['Frank Herbert'], pages: 412 }] }

type Select = { name: string; open: (page: Page) => Promise<Locator> }

const SELECTS: Select[] = [
  { name: 'Sort', open: async (page) => sortSelect(page) },
  {
    name: 'Type',
    open: async (page) => (await openNewBook(page)).getByRole('combobox', { name: 'Type', exact: true }),
  },
]

/** `--space-3` in px, as the page resolves it. */
function space3(page: Page): Promise<number> {
  return page.evaluate(() =>
    Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--space-3')),
  )
}

/**
 * The first and last pixel columns, counted from the select's right border-box
 * edge, that differ from the background in the select's middle rows within its
 * right 40px: the drawn chevron. Read from a screenshot, so a chevron that
 * isn't painted reads null.
 */
async function chevronColumns(page: Page, select: Locator): Promise<{ right: number; left: number } | null> {
  const png = (await select.screenshot({ scale: 'css', animations: 'disabled' })).toString('base64')
  return page.evaluate(async (data) => {
    const image = new Image()
    image.src = `data:image/png;base64,${data}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')!
    context.drawImage(image, 0, 0)
    const { width, height } = canvas
    const pixels = context.getImageData(0, 0, width, height).data
    const at = (x: number, y: number) => Array.from(pixels.slice((y * width + x) * 4, (y * width + x) * 4 + 3))
    const middle = Math.floor(height / 2)
    // 3px in from the right: inside the end padding, right of the chevron.
    const background = at(width - 4, middle)
    const columns: number[] = []
    for (let x = width - 5; x >= width - 40; x -= 1) {
      for (let y = middle - 4; y <= middle + 4; y += 1) {
        const pixel = at(x, y)
        if (pixel.reduce((sum, value, i) => sum + Math.abs(value - background[i]), 0) > 60) {
          columns.push(width - 1 - x)
          break
        }
      }
    }
    if (columns.length === 0) return null
    return { right: Math.min(...columns), left: Math.max(...columns) }
  }, png)
}

test.describe('Select chevron', () => {
  for (const { name, open } of SELECTS) {
    for (const [colorScheme, ink] of [
      ['light', INK_SECONDARY],
      ['dark', INK_SECONDARY_DARK],
    ] as const) {
      test(`[P2] ${name}: the drawn chevron sits --space-3 from the right in ink-secondary (${colorScheme})`, async ({
        page,
        seededServer,
      }) => {
        await page.emulateMedia({ colorScheme })
        const server = await seededServer(SHELF)
        await page.goto(`${server.url}/catalog`)
        const select = await open(page)
        await expect(select).toBeVisible()
        await expect(select).toHaveCSS('appearance', 'none')
        const image = await select.evaluate((element) => getComputedStyle(element).backgroundImage)
        expect(image.match(/linear-gradient/g)).toHaveLength(2)
        expect(image).toContain(ink)

        const space = await space3(page)
        const border = await select.evaluate((element) => Number.parseFloat(getComputedStyle(element).borderRightWidth))
        // The two 5px squares end --space-3 inside the padding box, and the end padding leaves room for them.
        const chevron = await chevronColumns(page, select)
        expect(chevron, 'no chevron painted').not.toBeNull()
        expect(Math.abs(chevron!.right - (border + space))).toBeLessThanOrEqual(1)
        expect(Math.abs(chevron!.left - (border + space + 9))).toBeLessThanOrEqual(1.5)
        const padding = await select.evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingRight))
        expect(padding).toBeGreaterThanOrEqual(chevron!.left - border + space)
      })
    }

    test(`[P2] ${name}: under forced colors the native arrow comes back, with --space-3 end padding`, async ({
      page,
      seededServer,
    }) => {
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
      const server = await seededServer(SHELF)
      await page.goto(`${server.url}/catalog`)
      const select = await open(page)
      await expect(select).toBeVisible()
      await expect(select).toHaveCSS('appearance', 'auto')
      await expect(select).toHaveCSS('background-image', 'none')
      await expect(select).toHaveCSS('padding-right', `${await space3(page)}px`)
    })
  }
})
