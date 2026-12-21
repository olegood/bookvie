// Story 8.2 See what I've read and what I'm reading on the tiles: test
// automation after the story was done, beside the ATDD and spec-matrix leaves
// in catalog-tile-marks.spec.ts. Since Story 20.2 the finished mark is the
// FINISHED stamp on a gray cover: the stamp and the gray following a cover
// change, the stamp's fixed geometry, the bar following a page update on
// Home, the marks for the Up next, re-read-as-Main and Side read states, and
// the focus and highlight rings around a box with the stamp on it.
//
// Like the ATDD leaves, the marks are read from the tile's pixels at device
// scale 2 (`lookOf` in tile-marks.ts). axe on Tiles with both marks on screen
// is already covered by catalog-pace-calculator.spec.ts, whose Flow 5 seed has
// a finished Book (Fahrenheit 451) and two Books with a percent.

import { finished, measureFill, SWING_TIME, tabIntoBookcase } from './bookcase.ts'
import { centeredOn, coverColumn, fadedRgb, stampsOver, washedGrayRgb } from './finished.ts'
import { expect, startSeededServer, test } from './fixtures.ts'
import { LEFT_HAND_ID, mainAt, mainBookCard, stopAndRemove } from './home.ts'
import { SET_SPINE_COLOR, UPDATE_PAGE } from './intents.ts'
import { designComponentValue, fillFields, openEdit, openNewBook } from './library.ts'
import {
  barPercent,
  BLUE,
  bookId,
  LIGHT,
  lookOf,
  marksOf,
  near,
  OLIVE,
  PURPLE,
  RED,
  type Rgb,
  solidPng,
  tileItem,
} from './tile-marks.ts'
import { navigateToCatalog, openTiles, WIDE_COVER } from './tiles.ts'

// A landscape cover 120×80 and a portrait one 60×120, one flat color each, far from the spine colors.
const COVER_RGB: Rgb = [30, 90, 120]

const BLEAK_HOUSE_ID = bookId(1)
/** Bleak House, finished, with a wide cover and a red spine. */
const BLEAK_HOUSE_BOOK = {
  id: BLEAK_HOUSE_ID,
  title: 'Bleak House',
  authors: ['Charles Dickens'],
  pages: 330,
  language: 'English',
  publisher: 'Bradbury and Evans',
  type: 'paperback',
  coverFile: WIDE_COVER,
  spineColorUser: RED.hex,
  readings: finished(330),
}
const BLEAK_HOUSE = 'Bleak House by Charles Dickens, finished'

/** A `components.finished-stamp` length in px: `3px` is 3. */
function stampPx(key: string): number {
  return Number.parseFloat(designComponentValue('finished-stamp', key))
}

/**
 * A re-read as Main and a paused Up next, each 330 pages: Persuasion is
 * finished and being re-read at p.40 (12%), Nostromo is Up next, paused at
 * p.99 (30%).
 */
const PERSUASION_ID = bookId(31)
const NOSTROMO_ID = bookId(32)
const ROLES_SHELF = {
  mainBookId: PERSUASION_ID,
  upNextBookId: NOSTROMO_ID,
  books: [
    {
      id: PERSUASION_ID,
      title: 'Persuasion',
      authors: ['Jane Austen'],
      pages: 330,
      spineColorUser: RED.hex,
      readings: [...finished(330), { startDate: '2026-10-01', currentPage: 40 }],
    },
    {
      id: NOSTROMO_ID,
      title: 'Nostromo',
      authors: ['Joseph Conrad'],
      pages: 330,
      spineColorUser: BLUE.hex,
      readings: [{ startDate: '2026-09-20', currentPage: 99, pausedAt: '2026-10-05' }],
    },
  ],
}
const PERSUASION = 'Persuasion by Jane Austen, finished, re-reading, 12%'
const NOSTROMO = 'Nostromo by Joseph Conrad, Up next, paused at page 99'

/**
 * Up next never started (Kindred) and a Side read with no Reading (Emma),
 * beside a finished Book (Middlemarch) and a paused one at p.120 of 330
 * (Austerlitz, 36%), so the same probe that sees no mark sees the others'.
 */
const KINDRED_ID = bookId(41)
const EMMA_ID = bookId(42)
const NO_MARK_SHELF = {
  upNextBookId: KINDRED_ID,
  sideReadBookIds: [EMMA_ID],
  books: [
    { id: KINDRED_ID, title: 'Kindred', authors: ['Octavia E. Butler'], pages: 330, spineColorUser: PURPLE.hex },
    { id: EMMA_ID, title: 'Emma', authors: ['Jane Austen'], pages: 330, spineColorUser: OLIVE.hex },
    {
      id: bookId(43),
      title: 'Middlemarch',
      authors: ['George Eliot'],
      pages: 330,
      spineColorUser: RED.hex,
      readings: finished(330),
    },
    {
      id: bookId(44),
      title: 'Austerlitz',
      authors: ['W. G. Sebald'],
      pages: 330,
      spineColorUser: BLUE.hex,
      readings: [{ startDate: '2026-09-20', currentPage: 120, pausedAt: '2026-10-05' }],
    },
  ],
}
const KINDRED = 'Kindred by Octavia E. Butler, not read yet, Up next'
const EMMA = 'Emma by Jane Austen, not read yet, on the side'
const MIDDLEMARCH = 'Middlemarch by George Eliot, finished'
const AUSTERLITZ = 'Austerlitz by W. G. Sebald, waiting for you, page 120'

test.describe("Story 8.2 See what I've read and what I'm reading on the tiles (automate)", () => {
  test.use({ deviceScaleFactor: 2 })

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test("[P2] AC-1 after a finished Book's cover is changed to a different shape, the stamp and the gray follow the new cover", async ({
    page,
  }, testInfo) => {
    const wide = await solidPng(page, 120, 80, COVER_RGB)
    const tall = await solidPng(page, 60, 120, COVER_RGB)
    const server = await startSeededServer(
      testInfo,
      'tile-marks-cover-change',
      { books: [BLEAK_HOUSE_BOOK] },
      {
        [WIDE_COVER]: wide,
      },
    )
    try {
      await openTiles(page, server.url, { covers: true })
      const bleakHouse = tileItem(page, BLEAK_HOUSE)
      await expect.poll(async () => marksOf(await lookOf(bleakHouse), LIGHT).stamp).toBe(true)
      const before = await lookOf(bleakHouse)
      expect(centeredOn(before.stamp!, before.cover)).toBe(true)
      // The img's rectangle includes its 1px hairline on each side.
      expect(Math.round(before.cover.width), 'the wide cover, as seeded').toBe(120 + 2)

      // Change the cover on Book detail, through the Edit book panel.
      await page.goto(`${server.url}/book/${BLEAK_HOUSE_ID}`)
      const panel = await openEdit(page)
      await panel.getByLabel('Cover', { exact: true }).setInputFiles({
        name: 'tall.png',
        mimeType: 'image/png',
        buffer: tall,
      })
      await panel.getByRole('button', { name: 'Save changes', exact: true }).click()
      await expect(panel).toBeHidden()

      await navigateToCatalog(page, { covers: true })
      // The tile now shows the portrait cover: narrower and taller, so its top and right edge moved.
      await expect.poll(async () => Math.round((await lookOf(bleakHouse)).cover.width)).toBe(60 + 2)
      const after = await lookOf(bleakHouse)
      expect(Math.round(after.cover.height)).toBe(120 + 2)
      expect(after.cover.y).toBeLessThan(before.cover.y - 30)
      expect(after.cover.x + after.cover.width).toBeLessThan(before.cover.x + before.cover.width - 20)

      // The stamp is centered on the new cover, as on any cover, and the new cover is gray and washed.
      expect(marksOf(after, LIGHT).stamp).toBe(true)
      expect(centeredOn(after.stamp!, after.cover)).toBe(true)
      for (const pixel of [after.coverCorners[0]!, after.coverCorners[3]!]) {
        expect(near(pixel, washedGrayRgb(COVER_RGB, 'light'), 4), `new cover: ${pixel}`).toBe(true)
      }
      // One stamp, at its one size: none left behind on the old cover.
      expect(await stampsOver(bleakHouse)).toHaveLength(1)
      expect([Math.round(after.stamp!.width), Math.round(after.stamp!.height)]).toEqual([
        Math.round(before.stamp!.width),
        Math.round(before.stamp!.height),
      ])
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P3] AC-1 the stamp's geometry is fixed: a viewBox the size of DESIGN.md's paper around the word, turned −12deg about the visible cover's center", async ({
    page,
  }, testInfo) => {
    const wide = await solidPng(page, 120, 80, COVER_RGB)
    const server = await startSeededServer(
      testInfo,
      'tile-marks-stamp-geometry',
      { books: [BLEAK_HOUSE_BOOK] },
      {
        [WIDE_COVER]: wide,
      },
    )
    try {
      await openTiles(page, server.url, { covers: true })
      const bleakHouse = tileItem(page, BLEAK_HOUSE)
      await expect.poll(async () => marksOf(await lookOf(bleakHouse), LIGHT).stamp).toBe(true)
      const look = await lookOf(bleakHouse)
      const [stamp] = (await stampsOver(bleakHouse)) as [Awaited<ReturnType<typeof stampsOver>>[number]]

      // The viewBox is numeric and the svg is drawn at exactly its size, so its lengths are CSS pixels.
      const match = /^0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)$/.exec(stamp.viewBox ?? '')
      expect(match, `viewBox ${stamp.viewBox}`).not.toBeNull()
      const [width, height] = [Number(match![1]), Number(match![2])]
      const attributes = await bleakHouse
        .locator('svg', { hasText: 'FINISHED' })
        .evaluate((svg) => [Number(svg.getAttribute('width')), Number(svg.getAttribute('height'))])
      expect(attributes).toEqual([width, height])

      // Outside in: paper padding, the inner rule, the word's padding, then one line of the word.
      // `word-padding` is top, sides, bottom (`5px 11px 4px`).
      const [top, sides, bottom] = designComponentValue('finished-stamp', 'word-padding')
        .split(' ')
        .map((value) => Number.parseFloat(value)) as [number, number, number]
      const around = 2 * stampPx('paper-padding') + 2 * stampPx('inner-rule')
      const line = stampPx('font-size') * Number(designComponentValue('finished-stamp', 'line-height'))
      expect(height).toBe(around + top + bottom + line)
      expect(width - Number(stamp.textLength)).toBe(around + 2 * sides)

      // Turned −12deg, centered on the visible cover: its bounding box is the turned paper's.
      const turn = Number.parseFloat(designComponentValue('finished-stamp', 'rotate'))
      expect(Math.abs(stamp.rotation - turn)).toBeLessThanOrEqual(0.5)
      expect(centeredOn(look.stamp!, look.cover)).toBe(true)
      const radians = (Math.abs(turn) * Math.PI) / 180
      expect(
        Math.abs(look.stamp!.width - (width * Math.cos(radians) + height * Math.sin(radians))),
      ).toBeLessThanOrEqual(1)
      expect(
        Math.abs(look.stamp!.height - (width * Math.sin(radians) + height * Math.cos(radians))),
      ).toBeLessThanOrEqual(1)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P2] AC-2 after Update page on Home, the Main book's tile shows the bar at the new percent", async ({
    page,
  }, testInfo) => {
    const server = await startSeededServer(testInfo, 'tile-marks-update', mainAt(150))
    try {
      // Before: p.150 of 330 is 45%.
      await openTiles(page, server.url)
      const before = tileItem(page, 'The Left Hand of Darkness by Ursula K. Le Guin, Main book, 45%')
      await expect.poll(async () => Math.round(barPercent(await lookOf(before), LIGHT) ?? -1)).toBe(45)

      await page.getByRole('navigation').getByRole('link', { name: 'Home', exact: true }).click()
      const field = mainBookCard(page).getByRole('spinbutton', { name: 'Page', exact: true })
      await field.fill('212')
      await mainBookCard(page).getByRole('button', { name: 'Update', exact: true }).click()
      await expect(page.getByRole('status')).toHaveText('Page 212 of 330, 64%.')

      // After: p.212 of 330 is 64%, from the catalog view the page fetched again.
      await navigateToCatalog(page)
      const after = tileItem(page, 'The Left Hand of Darkness by Ursula K. Le Guin, Main book, 64%')
      await expect.poll(async () => Math.round(barPercent(await lookOf(after), LIGHT) ?? -1)).toBe(64)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] XUI-E2E-002 intents from another context reach the tiles once Catalog regains focus: the bar follows the new page and a finished typeset cover the new spine color, faded', async ({
    page,
    browser,
  }, testInfo) => {
    // Epic 8 trace (retro action 62): no other test brings a real intent from elsewhere to an open
    // Tiles view. The marks must come from the refetched catalog view, not from what was first drawn.
    // Good Omens is finished with no cover: its faded typeset fill is drawn from its spine color.
    const goodOmensId = bookId(61)
    const goodOmensBook = {
      id: goodOmensId,
      title: 'Good Omens',
      authors: ['Terry Pratchett'],
      pages: 330,
      spineColorUser: OLIVE.hex,
      readings: finished(330),
    }
    const server = await startSeededServer(
      testInfo,
      'tile-marks-two-contexts',
      mainAt(150, { others: [goodOmensBook] }),
    )
    try {
      await openTiles(page, server.url)
      const goodOmens = tileItem(page, 'Good Omens by Terry Pratchett, finished')
      // Top right of the box: above the plate, clear of the stamp and of the star at the top left.
      const fill = async () => (await lookOf(goodOmens)).coverCorners[1]!
      await expect.poll(async () => near(await fill(), fadedRgb(OLIVE.hex, 'light'), 4)).toBe(true)
      const leftHand = tileItem(page, 'The Left Hand of Darkness by Ursula K. Le Guin, Main book, 45%')
      await expect.poll(async () => Math.round(barPercent(await lookOf(leftHand), LIGHT) ?? -1)).toBe(45)

      const otherContext = await browser.newContext()
      try {
        // Another context (the agent, or a second tab) saves p.212 and turns Good Omens blue.
        const updated = await otherContext.request.post(`${server.url}${UPDATE_PAGE}`, {
          multipart: { intent: JSON.stringify({ bookId: LEFT_HAND_ID, page: 212 }) },
        })
        expect(updated.status()).toBe(200)
        const recolored = await otherContext.request.post(`${server.url}${SET_SPINE_COLOR}`, {
          multipart: { intent: JSON.stringify({ bookId: goodOmensId, spineColor: BLUE.hex }) },
        })
        expect(recolored.status()).toBe(200)
      } finally {
        await otherContext.close()
      }

      // This context regains focus and the catalog view refetches.
      await page.bringToFront()
      await page.evaluate(() => window.dispatchEvent(new Event('focus')))
      // p.212 of 330 is 64%, in the bar and in the name.
      const after = tileItem(page, 'The Left Hand of Darkness by Ursula K. Le Guin, Main book, 64%')
      await expect.poll(async () => Math.round(barPercent(await lookOf(after), LIGHT) ?? -1)).toBe(64)
      // Good Omens' typeset cover is redrawn in the new color, faded, still stamped; no olive is left.
      await expect.poll(async () => near(await fill(), fadedRgb(BLUE.hex, 'light'), 4)).toBe(true)
      expect(near(await fill(), fadedRgb(OLIVE.hex, 'light'), 12)).toBe(false)
      expect(marksOf(await lookOf(goodOmens), LIGHT).stamp).toBe(true)
      await expect(page.getByRole('alert')).toHaveText('')
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-2 an Up next Book paused at a page shows its bar, and no stamp', async ({ page }, testInfo) => {
    const server = await startSeededServer(testInfo, 'tile-marks-up-next', ROLES_SHELF)
    try {
      await openTiles(page, server.url)
      const nostromo = tileItem(page, NOSTROMO)

      await expect.poll(async () => marksOf(await lookOf(nostromo), LIGHT)).toEqual({ stamp: false, bar: true })
      // p.99 of 330 is 30%.
      expect(Math.abs(barPercent(await lookOf(nostromo), LIGHT)! - 30)).toBeLessThanOrEqual(1.5)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-3 a finished Book being re-read as the Main book shows the stamp, the re-ink at its percent and the bar', async ({
    page,
  }, testInfo) => {
    const server = await startSeededServer(testInfo, 'tile-marks-reread-main', ROLES_SHELF)
    try {
      await openTiles(page, server.url)
      const persuasion = tileItem(page, PERSUASION)

      await expect.poll(async () => marksOf(await lookOf(persuasion), LIGHT)).toEqual({ stamp: true, bar: true })
      const look = await lookOf(persuasion)
      // The re-read's percent: p.40 of 330 is 12%.
      expect(Math.abs(barPercent(look, LIGHT)! - 12)).toBeLessThanOrEqual(1.5)
      // No cover: the stamp is centered on the typeset cover, full red from its bottom up to 12% under the line, faded above.
      expect(look.cover).toEqual(look.box)
      expect(centeredOn(look.stamp!, look.box)).toBe(true)
      const ratio = await page.evaluate(() => window.devicePixelRatio)
      const fill = measureFill(await coverColumn(persuasion, look.box, 3 / look.box.width), RED.rgb)
      expect(Math.abs(fill.fillPx / ratio + 1.5 - 0.12 * look.box.height)).toBeLessThanOrEqual(3)
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(near(look.coverCorners[0]!, fadedRgb(RED.hex, 'light'), 4)).toBe(true)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-4 an Up next Book never started and a Side read without a Reading have no mark, while the others carry theirs', async ({
    page,
  }, testInfo) => {
    const server = await startSeededServer(testInfo, 'tile-marks-no-mark', NO_MARK_SHELF)
    try {
      await openTiles(page, server.url)
      // One probe for every tile, so "no mark" is told apart by the same check that sees the others' marks.
      await expect
        .poll(async () => {
          const marks: Record<string, { stamp: boolean; bar: boolean }> = {}
          for (const name of [KINDRED, EMMA, MIDDLEMARCH, AUSTERLITZ]) {
            marks[name] = marksOf(await lookOf(tileItem(page, name)), LIGHT)
          }
          return marks
        })
        .toEqual({
          [KINDRED]: { stamp: false, bar: false },
          [EMMA]: { stamp: false, bar: false },
          [MIDDLEMARCH]: { stamp: true, bar: false },
          [AUSTERLITZ]: { stamp: false, bar: true },
        })

      // Their slots are empty: only the page below the box.
      for (const name of [KINDRED, EMMA]) {
        const look = await lookOf(tileItem(page, name))
        expect(
          look.barRow.every((pixel) => near(pixel, look.page)),
          name,
        ).toBe(true)
      }
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P3] AC-1 the focus ring and the post-add highlight ring run around the box with the stamp on it, without clipping it', async ({
    page,
  }, testInfo) => {
    // Agnes Grey (Bronte) sorts first under Author, so Tab from the calculator's link lands on it.
    const server = await startSeededServer(testInfo, 'tile-marks-rings', {
      books: [
        {
          id: bookId(51),
          title: 'Agnes Grey',
          authors: ['Anne Bronte'],
          pages: 330,
          spineColorUser: RED.hex,
          readings: finished(330),
        },
        { id: bookId(52), title: 'Kindred', authors: ['Octavia E. Butler'], pages: 330 },
      ],
    })
    try {
      await openTiles(page, server.url)

      /** The box's center column at its top (ring, gap, then the faded fill) and the whole stamp inside the box. */
      const ringColumn = async (name: string, spineHex: string) => {
        const look = await lookOf(tileItem(page, name))
        const { box, stamp } = look
        return {
          ring: near(look.ringAbove, LIGHT.accent),
          gap: near(look.aboveCover, look.page),
          // Top right: the top left holds the focused tile's star.
          fill: near(look.coverCorners[1]!, fadedRgb(spineHex, 'light'), 4),
          stamp: marksOf(look, LIGHT).stamp,
          inside:
            stamp !== null &&
            stamp.x >= box.x &&
            stamp.y >= box.y &&
            stamp.x + stamp.width <= box.x + box.width &&
            stamp.y + stamp.height <= box.y + box.height,
          placeholder: look.cover.y === look.box.y,
        }
      }
      const ringed = { ring: true, gap: true, fill: true, stamp: true, inside: true, placeholder: true }

      // The keyboard focus ring on Agnes Grey, the first tile: around the box, outside the stamp, which it doesn't clip.
      await tabIntoBookcase(page)
      const agnesGrey = 'Agnes Grey by Anne Bronte, finished'
      await expect(tileItem(page, agnesGrey).getByRole('link')).toBeFocused()
      await expect.poll(() => ringColumn(agnesGrey, RED.hex)).toEqual(ringed)

      // The highlight ring on a finished Book just added (no cover: the stamp is on the faded typeset cover).
      const panel = await openNewBook(page)
      await fillFields(panel, { ...SWING_TIME, 'Finished on': '2026-03-20', 'Spine color': BLUE.hex })
      await panel.getByRole('button', { name: 'Add book', exact: true }).click()
      await expect(panel).toBeHidden()
      const swingTime = 'Swing Time by Zadie Smith, finished'
      await expect(tileItem(page, swingTime).getByRole('link')).toBeFocused()
      await expect.poll(() => ringColumn(swingTime, BLUE.hex)).toEqual(ringed)
    } finally {
      await stopAndRemove(server)
    }
  })
})
