// Story 20.1 Finished spines step back (ATDD, red phase). A finished Book's
// spine fades toward the wall of the current theme, keeping its hue; while it
// is re-read, its full color fills up from the plank to its percentage under
// the 2px `reink-line`. The label strip, its label and `spine-edge` stay at
// full strength; so do Change color's swatches and the color line. The List
// glyph, the popover's status glyph and the legend's "finished" swatch fade
// but never re-ink. Under forced colors a read spine keeps its own fill.
//
// A faded fill is compared with a probe element styled with the same
// `color-mix` (`fadedFill`), or read from pixels (`fadedRgb`), never as an
// `rgb()` string: Chromium reports `color-mix()` as `color(srgb …)`.
//
// Contract the scaffolds pin (see the ATDD checklist):
// - the faded fill is the spine button's own `background-color` (as a read
//   spine's full fill is today), and the List glyph's and the swatches' too;
// - the re-ink is read from pixels in the spine's center column, so it may be
//   drawn by any element;
// - the popover's status glyph and the legend's "finished" swatch keep their
//   sage (`spine-sage`), faded; the List glyph keeps the Book's own color, faded;
// - every key of DESIGN.md's `components.finished` and
//   `components.finished-stamp` is a custom property in tokens.css, its value
//   as written there, a `{colors.x}` reference written `var(--color-x)`.

import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Locator, Page } from '@playwright/test'
import {
  bookcase,
  bookRows,
  finished,
  hasMainMarker,
  INK,
  look,
  measureFill,
  PALE_YELLOW,
  popover,
  SPINE_EDGE,
  SPINE_LABEL_STRIP,
  spine,
  spineColumn,
  viewToggle,
} from './bookcase.ts'
import { systemColor, TOKENS_CSS } from './dev-mode.ts'
import { fadedFill, fadedRgb, LEFT_HAND_NAME, LEFT_HAND_REREAD, MAIN_HEX, type Scheme } from './finished.ts'
import { expect, test } from './fixtures.ts'
import { LEFT_HAND, LEFT_HAND_ID, sliceSpine } from './home.ts'
import { bookId, designColor, designComponentKeys, designComponentValue, drawnThrough, rgbOf } from './library.ts'
import { near, rgbOf as tupleOf } from './tile-marks.ts'

const SRC = fileURLToPath(new URL('../src', import.meta.url))
const FINISHED_MODULE = path.join(SRC, 'components', 'finished.module.css')

// Spine colors far from the wall, the edge and each other.
const RED = '#B03A2E'
const OLIVE = '#6B8E23'
const PURPLE = '#7A4E8C'
const TEAL = '#4B7C7B' // a curated swatch, so Change color shows it pressed

const DUNE_ID = bookId(1)
const EMMA_ID = bookId(2)
const KINDRED_ID = bookId(3)
const MIDDLEMARCH_ID = bookId(4)

/** Finished *Dune*, with no current Reading, in pale yellow. */
const DUNE = {
  id: DUNE_ID,
  title: 'Dune',
  authors: ['Frank Herbert'],
  pages: 300,
  spineColorUser: PALE_YELLOW.hex,
  readings: finished(),
}
const DUNE_NAME = 'Dune by Frank Herbert, finished'

/** Finished *Emma*, in Up next and not started again. */
const EMMA_UP_NEXT = {
  id: EMMA_ID,
  title: 'Emma',
  authors: ['Jane Austen'],
  pages: 300,
  spineColorUser: PURPLE,
  readings: finished(),
}
const EMMA_NAME = 'Emma by Jane Austen, finished, Up next'

/** Finished *Kindred*, re-read and paused at p.120 of 300: 40%. */
const KINDRED_PAUSED = {
  id: KINDRED_ID,
  title: 'Kindred',
  authors: ['Octavia E. Butler'],
  pages: 300,
  spineColorUser: RED,
  readings: [...finished(), { startDate: '2026-09-01', currentPage: 120, pausedAt: '2026-10-05' }],
}
const KINDRED_NAME = 'Kindred by Octavia E. Butler, finished, waiting for you, page 120'

/** Finished *Middlemarch*, re-read and paused at p.0. */
const MIDDLEMARCH_AT_ZERO = {
  id: MIDDLEMARCH_ID,
  title: 'Middlemarch',
  authors: ['George Eliot'],
  pages: 300,
  spineColorUser: OLIVE,
  readings: [...finished(), { startDate: '2026-10-20', currentPage: 0, pausedAt: '2026-10-21' }],
}

/** The Bookcase spine whose name starts with `prefix` (when the exact status words don't matter). */
function spineStarting(page: Page, prefix: string): Locator {
  return bookcase(page)
    .getByRole('listitem')
    .getByRole('button', { name: new RegExp(`^${prefix}`) })
}

function backgroundOf(element: Locator): Promise<string> {
  return element.evaluate((node) => getComputedStyle(node).backgroundColor)
}

/** The bookcase legend: the parent of its "Main book, filled to its %" item (as book-states.spec.ts finds it). */
function legend(page: Page): Locator {
  return page.getByRole('main').getByText('Main book, filled to its %', { exact: true }).locator('xpath=..')
}

/** A theme's `spine-edge`, as computed style reports it. */
function spineEdge(scheme: Scheme): string {
  return scheme === 'dark' ? rgbOf(designColor('spine-edge-dark')) : SPINE_EDGE
}

test.describe('Story 20.1 Finished spines step back (ATDD)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P1] AC-5 tokens.css holds every components.finished and components.finished-stamp value as DESIGN.md writes it, and only finished.module.css writes the fade', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [DUNE] })
    await page.goto(`${server.url}/catalog`)
    await expect(spine(page, DUNE_NAME)).toBeVisible()

    // The criterion: the fade token is on :root with DESIGN.md's value.
    await expect
      .poll(() =>
        page.evaluate(() =>
          getComputedStyle(document.documentElement).getPropertyValue('--finished-spine-fade').trim(),
        ),
      )
      .toBe(designComponentValue('finished', 'spine-fade'))

    // Every key of both components is a custom property, as written; a color reference is its token's var().
    const expected = Object.fromEntries(
      (['finished', 'finished-stamp'] as const).flatMap((component) =>
        designComponentKeys(component).map((key) => [
          `--${component}-${key}`,
          designComponentValue(component, key).replace(/\{colors\.([\w-]+)\}/g, 'var(--color-$1)'),
        ]),
      ),
    )
    const declared = Object.fromEntries(
      [...readFileSync(TOKENS_CSS, 'utf8').matchAll(/^\s*(--(?:finished-stamp|finished)-[\w-]+):\s*([^;]+);/gm)].map(
        ([, name, value]) => [name, value.trim()],
      ),
    )
    expect(declared).toEqual(expected)

    // The one fade: finished.module.css mixes --spine-color toward the wall by the fade token, with no opacity or filter.
    const module = readFileSync(FINISHED_MODULE, 'utf8')
    expect(module).toMatch(
      /color-mix\(\s*in srgb,\s*var\(--spine-color\)[^;]*var\(--finished-spine-fade\)[^;]*,\s*var\(--(?:color-shelf-wall|finished-fade-target)\)\s*\)/,
    )
    expect(module).not.toMatch(/\b(opacity|filter)\s*:/)

    // No other file under src writes a fade, a gray, the stamp's turn or its navy.
    const offenders = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
      .filter((file) => /\.(css|tsx?)$/.test(file) && !file.endsWith('.test.ts'))
      .map((file) => path.join(SRC, file))
      .filter((file) => file !== FINISHED_MODULE && file !== TOKENS_CSS)
      .filter((file) => /color-mix\(|grayscale\(|rotate\(\s*-12deg|#2F4A6D/i.test(readFileSync(file, 'utf8')))
      .map((file) => path.relative(SRC, file))
    expect(offenders).toEqual([])
  })

  test("[P0] AC-6 a finished Dune's spine is its color faded 50% toward the theme's shelf-wall on Catalog and Home, its strip, label and edge at full strength, in light and dark", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ upNextBookId: EMMA_ID, books: [DUNE, EMMA_UP_NEXT] })
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto(`${server.url}/catalog`)
      const dune = spine(page, DUNE_NAME)
      await expect(dune).toBeVisible()

      // The criterion (light first): the spine's own fill is its color mixed toward this theme's wall.
      await expect(dune, `Dune, ${scheme}`).toHaveCSS(
        'background-color',
        await fadedFill(page, PALE_YELLOW.hex, scheme),
      )

      // The label strip, its label and the edge stay at full strength, in both themes.
      const read = await look(dune, 'Dune')
      expect(read.edgeColors, scheme).toEqual(Array(3).fill(spineEdge(scheme)))
      expect(read.strip?.fill, scheme).toBe(SPINE_LABEL_STRIP)
      expect(read.labelColor, scheme).toBe(INK)

      // A finished Book in Up next: faded, with the Up next marker, its name unchanged.
      const emma = spine(page, EMMA_NAME)
      await expect(emma, scheme).toHaveCSS('background-color', await fadedFill(page, PURPLE, scheme))
      await expect(emma.locator('[data-marker]'), scheme).toHaveAttribute('data-marker', 'upNext')

      // Home's slice draws the same spine, under the same name.
      await page.goto(server.url)
      const sliced = sliceSpine(page, 'Dune')
      await expect(sliced, scheme).toHaveAccessibleName(DUNE_NAME)
      await expect(sliced, `Home, ${scheme}`).toHaveCSS(
        'background-color',
        await fadedFill(page, PALE_YELLOW.hex, scheme),
      )
      expect((await look(sliced, 'Dune')).strip?.fill, scheme).toBe(SPINE_LABEL_STRIP)
    }
  })

  test('[P0] AC-7 a re-read Main book at 12% is re-inked from the plank to 12% under the 2px line and faded above, a paused re-read to 40%; a re-read at p.0 and an Up next one are faded with no re-ink', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({
      mainBookId: LEFT_HAND_ID,
      upNextBookId: EMMA_ID,
      books: [LEFT_HAND_REREAD, EMMA_UP_NEXT, KINDRED_PAUSED, MIDDLEMARCH_AT_ZERO],
    })
    await page.goto(`${server.url}/catalog`)
    const leftHand = spine(page, LEFT_HAND_NAME)
    await expect(leftHand).toBeVisible()

    // The criterion: the full color reaches 12% of the open area below the strip, from the plank.
    const main = measureFill(await spineColumn(page, leftHand), tupleOf(rgbOf(MAIN_HEX)))
    expect(Math.abs(main.fillPx - 0.12 * main.areaPx)).toBeLessThanOrEqual(2)

    // Then the 2px reink-line, the faded color above it, and the Main-book marker.
    expect(main.linePx).toBeGreaterThanOrEqual(2)
    expect(main.linePx).toBeLessThanOrEqual(3)
    expect(near(main.above, fadedRgb(MAIN_HEX, 'light'), 4)).toBe(true)
    expect(hasMainMarker(await spineColumn(page, leftHand))).toBe(true)

    // Paused at 40%: re-inked to 40% under the line, faded above, with the paused (sand) marker.
    const kindred = spine(page, KINDRED_NAME)
    const paused = measureFill(await spineColumn(page, kindred), tupleOf(rgbOf(RED)))
    expect(Math.abs(paused.fillPx - 0.4 * paused.areaPx)).toBeLessThanOrEqual(2)
    expect(paused.linePx).toBeGreaterThanOrEqual(2)
    expect(paused.linePx).toBeLessThanOrEqual(3)
    expect(near(paused.above, fadedRgb(RED, 'light'), 4)).toBe(true)
    await expect(kindred.locator('[data-marker]')).toHaveAttribute('data-marker', 'waiting')

    // A re-read at p.0 and a finished Book in Up next, not started: faded over the whole open area, no full color, no line.
    for (const [title, hex] of [
      ['Middlemarch', OLIVE],
      ['Emma', PURPLE],
    ] as const) {
      const column = await spineColumn(page, spineStarting(page, `${title} by `))
      const faded = measureFill(column, fadedRgb(hex, 'light'))
      expect(faded.fillPx, title).toBeGreaterThanOrEqual(faded.areaPx - 1)
      expect(faded.linePx, title).toBe(0)
      expect(measureFill(column, tupleOf(rgbOf(hex))).fillPx, title).toBe(0)
    }
    await expect(spine(page, EMMA_NAME).locator('[data-marker]')).toHaveAttribute('data-marker', 'upNext')
  })

  test("[P1] AC-8 the List glyph, the popover's status glyph and the legend's finished swatch are faded only, re-read or not, and the legend has no re-ink item", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ mainBookId: LEFT_HAND_ID, books: [DUNE, LEFT_HAND_REREAD] })
    await page.goto(`${server.url}/catalog`)
    await expect(spine(page, DUNE_NAME)).toBeVisible()
    await viewToggle(page).getByRole('button', { name: 'List', exact: true }).click()
    await expect(bookRows(page)).toHaveCount(2)
    const glyphOf = (title: string) =>
      bookRows(page).filter({ hasText: title }).getByText('Finished', { exact: true }).locator('[aria-hidden="true"]')

    // The criterion: finished Dune's List glyph is its color faded.
    await expect(glyphOf('Dune')).toHaveCSS('background-color', await fadedFill(page, PALE_YELLOW.hex, 'light'))

    // The re-read Book's glyph: faded too, and nothing inside it re-inks.
    const reread = glyphOf(LEFT_HAND.title)
    await expect(reread).toHaveCSS('background-color', await fadedFill(page, MAIN_HEX, 'light'))
    await expect(reread).toHaveCSS('background-image', 'none')
    await expect(reread.locator('*')).toHaveCount(0)

    // AR103 (Epic 20 retro item 136, E20-V2): the fade is the fill's own color, never an opacity or a filter,
    // which a computed background-color can't show. Each glyph is drawn at full opacity through no filter.
    const drawnPlain = { opacity: 1, filters: [] }
    for (const title of ['Dune', LEFT_HAND.title]) {
      await expect.poll(() => drawnThrough(glyphOf(title)), `${title}'s List glyph`).toEqual(drawnPlain)
    }

    // Back on the Bookcase: the legend's "finished" swatch is a faded sage spine, and the items are the six as before.
    await viewToggle(page).getByRole('button', { name: 'Bookcase', exact: true }).click()
    const fadedSage = await fadedFill(page, designColor('spine-sage'), 'light')
    await expect(legend(page).locator(':scope > span')).toHaveText([
      'finished',
      'not read yet',
      'Main book, filled to its %',
      'up next',
      'waiting for you',
      'favourite',
    ])
    const swatch = legend(page)
      .locator(':scope > span', { hasText: /^finished$/ })
      .locator('[aria-hidden="true"]')
    await expect(swatch).toHaveCSS('background-color', fadedSage)
    await expect.poll(() => drawnThrough(swatch), "the legend's finished swatch").toEqual(drawnPlain)

    // The Spine popover's status glyph, for Dune and for the re-read Book: faded sage, never re-inked.
    for (const [name, title] of [
      [DUNE_NAME, 'Dune'],
      [LEFT_HAND_NAME, LEFT_HAND.title],
    ]) {
      await spine(page, name).click()
      const glyph = popover(page, title).getByText('finished', { exact: true }).locator('[aria-hidden="true"]')
      await expect(glyph, title).toHaveCSS('background-color', fadedSage)
      await expect(glyph, title).toHaveCSS('background-image', 'none')
      await expect.poll(() => drawnThrough(glyph), `${title}'s popover glyph`).toEqual(drawnPlain)
      await page.keyboard.press('Escape')
      await expect(popover(page, title)).toHaveCount(0)
    }
  })

  test("[P1] AC-9 with the spine faded, Change color's swatches and the color line's dot show the full color, in the popover and on Book detail", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [{ ...DUNE, spineColorUser: TEAL }] })
    await page.goto(`${server.url}/catalog`)
    const dune = spine(page, DUNE_NAME)
    await expect(dune).toBeVisible()
    await dune.click()
    const card = popover(page, 'Dune')
    const teal = card.getByRole('button', { name: 'Teal', exact: true })
    await expect(teal).toHaveAttribute('aria-pressed', 'true')

    // The criterion: the spine is faded while the pressed swatch shows the full color.
    expect({ spine: await backgroundOf(dune), swatch: await backgroundOf(teal) }).toEqual({
      spine: await fadedFill(page, TEAL, 'light'),
      swatch: rgbOf(TEAL),
    })

    // The color line's dot, in the popover: full.
    const dot = (scope: Locator) => scope.getByText(/^Color: /).locator('[aria-hidden="true"]')
    await expect(dot(card)).toHaveCSS('background-color', rgbOf(TEAL))

    // Book detail's Change color block: the swatch and the line's dot, full.
    await page.goto(`${server.url}/book/${DUNE_ID}`)
    const block = page.getByRole('main').getByRole('region', { name: /^Change color/ })
    const detailTeal = block.getByRole('button', { name: 'Teal', exact: true })
    await expect(detailTeal).toHaveAttribute('aria-pressed', 'true')
    await expect(detailTeal).toHaveCSS('background-color', rgbOf(TEAL))
    await expect(dot(block)).toHaveCSS('background-color', rgbOf(TEAL))
  })

  test('[P1] AC-10 under forced colors a read spine keeps its own fill, faded, with a CanvasText edge, and a re-read is re-inked under a CanvasText line', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ mainBookId: LEFT_HAND_ID, books: [DUNE, LEFT_HAND_REREAD] })
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    await page.goto(`${server.url}/catalog`)
    const dune = spine(page, DUNE_NAME)
    await expect(dune).toBeVisible()

    // The criterion: the fill is still the Book's color, faded, not a system color.
    await expect(dune).toHaveCSS('background-color', await fadedFill(page, PALE_YELLOW.hex, 'light'))

    // Its edge is CanvasText.
    const canvasText = await systemColor(page, 'CanvasText')
    expect((await look(dune, 'Dune')).edgeColors).toEqual(Array(3).fill(canvasText))

    // The re-read Main book: its own color to 12%, then the line in CanvasText, faded above.
    const leftHand = spine(page, LEFT_HAND_NAME)
    const fill = measureFill(await spineColumn(page, leftHand), tupleOf(rgbOf(MAIN_HEX)), tupleOf(canvasText))
    expect(Math.abs(fill.fillPx - 0.12 * fill.areaPx)).toBeLessThanOrEqual(2)
    expect(fill.linePx).toBeGreaterThanOrEqual(2)
    expect(fill.linePx).toBeLessThanOrEqual(3)
    expect(near(fill.above, fadedRgb(MAIN_HEX, 'light'), 4)).toBe(true)
    expect((await look(leftHand, LEFT_HAND.title)).edgeColors).toEqual(Array(3).fill(canvasText))
  })
})
