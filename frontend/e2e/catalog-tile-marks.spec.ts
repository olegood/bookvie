// Story 8.2 See what I've read and what I'm reading on the tiles: the
// finished mark and the reading bar on Catalog's Tiles (FR-25, AR24,
// UX-DR56). Since Story 20.2 the finished mark is the FINISHED stamp,
// centered on a gray, washed cover (or a faded typeset one), re-inked on a
// re-read (UX-DR152 to UX-DR158). Where the stamp sits, the bar and its
// `percent`, both on a re-read, no mark on an unread Book, both kept out of
// the accessibility tree, the dark theme and forced colors.
//
// The marks are checked by their pixels, from a screenshot of each tile at
// device scale 2, so the leaves don't care whether the build draws them with
// SVG, CSS shapes or borders (the stamp is found by its word, `finished.ts`).
// The catalog view's `finished` and `percent`
// already exist (backend/tests/test_book_states.py), so there is no API leaf.

import type { Page } from '@playwright/test'
import { finished, measureFill } from './bookcase.ts'
import { centeredOn, coverColumn, fadedRgb, pixelsIn, stampInk, washedGrayRgb } from './finished.ts'
import { expect, startSeededServer, test } from './fixtures.ts'
import { stopAndRemove } from './home.ts'
import { COVER_PNG } from './intents.ts'
import {
  BAR,
  BLUE,
  bookId,
  barPercent,
  coversLoaded,
  DARK,
  LIGHT,
  lookOf,
  marksOf,
  near,
  OLIVE,
  PURPLE,
  RED,
  type Rect,
  type Rgb,
  solidPng,
  SPINE_LABEL_STRIP,
  storeTiles,
  tileItem,
  tiles,
} from './tile-marks.ts'
import { BROKEN_COVER, DUNE_COVER, WIDE_COVER } from './tiles.ts'
import { count, pixelsAt } from './typeset-covers.ts'

// A landscape cover 120×80, one flat color: in a 2:3 box it sits at the
// bottom with empty box above it, so "the visible cover" isn't the box.
const WIDE_COVER_RGB: Rgb = [30, 90, 120]
// DUNE_COVER holds COVER_PNG: 40×60, rgb(200, 60, 40), shown at its own size at the bottom of the box.

const EMMA_ID = bookId(3)

const PAUSED_AT_40 = { startDate: '2026-09-20', currentPage: 40, pausedAt: '2026-10-05' }

/** The center of `rect`. */
function centerOf(rect: Rect): [number, number] {
  return [rect.x + rect.width / 2, rect.y + rect.height / 2]
}

/**
 * Six Books, one row at 1280px under the default Author sort: Bleak House,
 * Dune, Emma, Kindred, Good Omens, Austerlitz. Every one 330 pages, so p.212
 * is 64%, p.120 is 36% and p.40 is 12%.
 */
const MARK_SHELF = {
  mainBookId: EMMA_ID,
  books: [
    // Finished, with a wide cover: the stamp is centered on the cover, not the box.
    {
      id: bookId(1),
      title: 'Bleak House',
      authors: ['Charles Dickens'],
      pages: 330,
      coverFile: WIDE_COVER,
      spineColorUser: RED.hex,
      readings: finished(330),
    },
    // Finished, re-read paused at p.40: stamp, re-ink and bar.
    {
      id: bookId(2),
      title: 'Dune',
      authors: ['Frank Herbert'],
      pages: 330,
      coverFile: DUNE_COVER,
      spineColorUser: BLUE.hex,
      readings: [...finished(330), PAUSED_AT_40],
    },
    // Main at p.212 (64%), no cover: bar only.
    {
      id: EMMA_ID,
      title: 'Emma',
      authors: ['Jane Austen'],
      pages: 330,
      spineColorUser: OLIVE.hex,
      readings: [{ startDate: '2026-10-01', currentPage: 212 }],
    },
    // Unread, no Reading: no mark.
    { id: bookId(4), title: 'Kindred', authors: ['Octavia E. Butler'], pages: 330, spineColorUser: PURPLE.hex },
    // Finished, no cover: the faded typeset cover, stamped.
    {
      id: bookId(5),
      title: 'Good Omens',
      authors: ['Terry Pratchett'],
      pages: 330,
      spineColorUser: OLIVE.hex,
      readings: finished(330),
    },
    // Never finished, paused at p.120 (36%): bar only.
    {
      id: bookId(6),
      title: 'Austerlitz',
      authors: ['W. G. Sebald'],
      pages: 330,
      spineColorUser: BLUE.hex,
      readings: [{ startDate: '2026-09-20', currentPage: 120, pausedAt: '2026-10-05' }],
    },
  ],
}

const BLEAK_HOUSE = 'Bleak House by Charles Dickens, finished'
const DUNE = 'Dune by Frank Herbert, finished, waiting for you, page 40'
const EMMA = 'Emma by Jane Austen, Main book, 64%'
const KINDRED = 'Kindred by Octavia E. Butler, not read yet'
const GOOD_OMENS = 'Good Omens by Terry Pratchett, finished'
const AUSTERLITZ = 'Austerlitz by W. G. Sebald, waiting for you, page 120'

/** Starts a server on MARK_SHELF with its two cover files. The caller stops it. */
async function markServer(page: Page, testInfo: Parameters<typeof startSeededServer>[0]) {
  const wide = await solidPng(page, 120, 80, WIDE_COVER_RGB)
  return startSeededServer(testInfo, 'tile-marks', MARK_SHELF, { [WIDE_COVER]: wide, [DUNE_COVER]: COVER_PNG })
}

test.describe("Story 8.2 See what I've read and what I'm reading on the tiles (ATDD)", () => {
  test.use({ deviceScaleFactor: 2 })

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test("[P0] AC-1 a finished Book's tile carries the FINISHED stamp, centered on the visible cover, over its gray, washed picture or its faded typeset cover", async ({
    page,
  }, testInfo) => {
    const server = await markServer(page, testInfo)
    try {
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)
      const bleakHouse = tileItem(page, BLEAK_HOUSE)

      // Bleak House's wide cover sits low in its box: the stamp, its navy drawn, is centered on the cover.
      await expect.poll(async () => marksOf(await lookOf(bleakHouse), LIGHT).stamp).toBe(true)

      const look = await lookOf(bleakHouse)
      expect(look.cover.y, 'the wide cover starts below the box top').toBeGreaterThan(look.box.y + 40)
      // Centered on the cover, not on the box.
      expect(centeredOn(look.stamp!, look.cover)).toBe(true)
      expect(centeredOn(look.stamp!, look.box)).toBe(false)
      // Clear of the stamp, the cover is gray under the light wall's wash, not its own color.
      for (const pixel of look.coverCorners) {
        expect(near(pixel, washedGrayRgb(WIDE_COVER_RGB, 'light'), 4), `Bleak House: ${pixel}`).toBe(true)
      }
      // Nothing written on the link but the caption and, in the aria-hidden box, the stamp's word.
      await expect(tileItem(page, BLEAK_HOUSE).getByRole('link')).toHaveText('FINISHEDBleak HouseCharles Dickens')

      // A finished Book without a cover: the stamp is centered on the box (the typeset cover), faded olive around it.
      const goodOmens = await lookOf(tileItem(page, GOOD_OMENS))
      expect(marksOf(goodOmens, LIGHT).stamp).toBe(true)
      expect(goodOmens.cover).toEqual(goodOmens.box)
      expect(centeredOn(goodOmens.stamp!, goodOmens.box)).toBe(true)
      expect(near(goodOmens.coverCorners[2]!, fadedRgb(OLIVE.hex, 'light'), 4)).toBe(true)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P0] AC-2 a Book with a percent shows a reading bar filled to that percent, never recomputed, and a null percent leaves the slot empty', async ({
    page,
  }, testInfo) => {
    const server = await markServer(page, testInfo)
    try {
      // The view says 25% while Emma's Reading is at p.212 of 330 (64%): the bar must follow `percent`.
      await page.route('**/api/views/catalog', async (route) => {
        const response = await route.fetch()
        const view = await response.json()
        for (const book of view.books) if (book.id === EMMA_ID) book.percent = 25
        await route.fulfill({ response, json: view })
      })
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)
      const emma = tileItem(page, 'Emma by Jane Austen, Main book, 25%')

      await expect.poll(async () => Math.round(barPercent(await lookOf(emma), LIGHT) ?? -1)).toBeGreaterThanOrEqual(24)
      const look = await lookOf(emma)
      expect(barPercent(look, LIGHT)).toBeLessThanOrEqual(26)

      // 6px below the box, 5px tall, the box's width, accent fill from the left, accent-soft track to the right.
      // barRow runs from box.left - 3 to box.right + 3 inclusive: the samples in [box.left, box.right).
      const inBox = look.barRow.slice(6, -7)
      expect(near(inBox[0]!, LIGHT.accent)).toBe(true)
      expect(near(inBox.at(-1)!, LIGHT.accentSoft)).toBe(true)
      expect(near(look.barRow[0]!, LIGHT.accent) || near(look.barRow[0]!, LIGHT.accentSoft)).toBe(false)
      expect(near(look.barRow.at(-1)!, LIGHT.accent) || near(look.barRow.at(-1)!, LIGHT.accentSoft)).toBe(false)
      expect(near(look.aboveBar, look.page)).toBe(true)
      expect(near(look.belowSlot, look.page)).toBe(true)
      // Square ends: the very corner pixels are the fill and the track, not blended with the page.
      expect(near(look.barCorners[0], LIGHT.accent)).toBe(true)
      expect(near(look.barCorners[1], LIGHT.accentSoft)).toBe(true)

      // A paused Book's bar too: Austerlitz at 36%.
      const austerlitz = barPercent(await lookOf(tileItem(page, AUSTERLITZ)), LIGHT)
      expect(austerlitz).not.toBeNull()
      expect(Math.abs(austerlitz! - 36)).toBeLessThanOrEqual(1.5)

      // percent: null: no bar, the slot stays empty, and the captions still share one line across the row.
      const kindred = await lookOf(tileItem(page, KINDRED))
      expect(barPercent(kindred, LIGHT)).toBeNull()
      expect(kindred.barRow.every((pixel) => near(pixel, kindred.page))).toBe(true)
      const titleTops = await tiles(page)
        .getByRole('listitem')
        .evaluateAll((items) =>
          items.map((item) => {
            const link = item.querySelector('a')!
            // The caption's title: the second-to-last leaf with text (a typeset cover's own text comes first).
            const title = Array.from(link.querySelectorAll('*'))
              .filter((node) => node.children.length === 0 && (node.textContent ?? '').trim() !== '')
              .at(-2)!
            return Math.round(title.getBoundingClientRect().top)
          }),
        )
      expect(new Set(titleTops).size).toBe(1)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-3 a finished Book being re-read shows the stamp, the re-ink at its percent and the bar', async ({
    page,
  }, testInfo) => {
    const server = await markServer(page, testInfo)
    try {
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)
      const dune = tileItem(page, DUNE)

      await expect.poll(async () => marksOf(await lookOf(dune), LIGHT)).toEqual({ stamp: true, bar: true })

      const look = await lookOf(dune)
      // The re-read's percent: p.40 of 330 is 12%.
      expect(Math.abs(barPercent(look, LIGHT)! - 12)).toBeLessThanOrEqual(1.5)
      // Dune's own (small) cover is re-inked to 12% from its bottom edge, under the reink-line, gray above.
      // Read at 88% of its width, where the stamp, turned up to the right, leaves the line clear.
      const ratio = await page.evaluate(() => window.devicePixelRatio)
      const column = await coverColumn(dune, look.cover, 0.88)
      const fill = measureFill(column, [200, 60, 40])
      expect(Math.abs(fill.fillPx / ratio + 1.5 - 0.12 * look.cover.height)).toBeLessThanOrEqual(3)
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(fill.linePx / ratio).toBeLessThanOrEqual(3)
      expect(near(look.coverCorners[1]!, washedGrayRgb([200, 60, 40], 'light'), 4)).toBe(true)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-4 an unread Book with no Reading has no mark, while the others carry theirs', async ({
    page,
  }, testInfo) => {
    const server = await markServer(page, testInfo)
    try {
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)

      // One probe for every tile, so Kindred's "no mark" is told apart by the same check that sees the others' marks.
      await expect
        .poll(async () => {
          const marks: Record<string, { stamp: boolean; bar: boolean }> = {}
          for (const name of [BLEAK_HOUSE, DUNE, EMMA, KINDRED, GOOD_OMENS, AUSTERLITZ]) {
            marks[name] = marksOf(await lookOf(tileItem(page, name)), LIGHT)
          }
          return marks
        })
        .toEqual({
          [BLEAK_HOUSE]: { stamp: true, bar: false },
          [DUNE]: { stamp: true, bar: true },
          [EMMA]: { stamp: false, bar: true },
          [KINDRED]: { stamp: false, bar: false },
          [GOOD_OMENS]: { stamp: true, bar: false },
          [AUSTERLITZ]: { stamp: false, bar: true },
        })

      // Kindred's box and slot: no stamp and no navy over its (unread) typeset cover, and an empty slot.
      const kindred = await lookOf(tileItem(page, KINDRED))
      expect(kindred.stamp).toBeNull()
      expect(count(await pixelsIn(tileItem(page, KINDRED), kindred.box), stampInk(), 12)).toBe(0)
      expect(kindred.barRow.every((pixel) => near(pixel, kindred.page))).toBe(true)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-5 the stamp and the bar are hidden from screen readers, and the status is in the link name', async ({
    page,
  }, testInfo) => {
    const server = await markServer(page, testInfo)
    try {
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)

      /**
       * Every element inside the tile's link that sits under a point and is smaller than
       * `max` (so the link and the box don't count), and whether it is in an `aria-hidden` subtree.
       */
      const hiddenAt = (name: string, where: 'bar' | 'stamp') =>
        tileItem(page, name).evaluate(
          (li, { where, bar }) => {
            const link = li.querySelector('a')!
            const origin = li.getBoundingClientRect()
            const box = Array.from(li.querySelectorAll('*'))
              .map((node) => node.getBoundingClientRect())
              .find((r) => Math.abs(r.width - origin.width) <= 1 && Math.abs(r.height - r.width * 1.5) <= 1.5)!
            const img = li.querySelector('img')
            const cover = img && img.naturalWidth > 0 ? img.getBoundingClientRect() : box
            const [x, y, max] =
              where === 'bar'
                ? [box.x + box.width * 0.05, box.bottom + bar.gap + bar.height / 2, 11]
                : [cover.x + cover.width / 2, cover.y + cover.height / 2, 70]
            const under = Array.from(link.querySelectorAll('*')).filter((node) => {
              const r = node.getBoundingClientRect()
              return r.left <= x && x <= r.right && r.top <= y && y <= r.bottom && Math.min(r.width, r.height) <= max
            })
            return {
              found: under.length > 0,
              hidden: under.every((node) => node.closest('[aria-hidden="true"]') !== null),
            }
          },
          { where, bar: BAR },
        )

      // Emma's bar (and whatever draws it) is out of the accessibility tree.
      await expect.poll(() => hiddenAt(EMMA, 'bar')).toEqual({ found: true, hidden: true })

      expect(await hiddenAt(DUNE, 'bar')).toEqual({ found: true, hidden: true })
      expect(await hiddenAt(DUNE, 'stamp')).toEqual({ found: true, hidden: true })
      expect(await hiddenAt(BLEAK_HOUSE, 'stamp')).toEqual({ found: true, hidden: true })
      // The stamp itself is an aria-hidden svg, and every cover img in a finished tile (a re-ink copy too) has alt="".
      for (const name of [DUNE, BLEAK_HOUSE]) {
        const item = tileItem(page, name)
        await expect(item.locator('svg[aria-hidden="true"]', { hasText: 'FINISHED' })).toHaveCount(1)
        expect(await item.locator('img').evaluateAll((images) => images.map((img) => img.getAttribute('alt')))).toEqual(
          expect.arrayContaining(['']),
        )
        expect(
          await item
            .locator('img')
            .evaluateAll((images) => images.filter((img) => img.getAttribute('alt') !== '').length),
        ).toBe(0)
      }

      // The status is in each link's name, so it never rests on color or shape alone.
      for (const name of [BLEAK_HOUSE, DUNE, EMMA, KINDRED, GOOD_OMENS, AUSTERLITZ]) {
        await expect(tiles(page).getByRole('link', { name, exact: true })).toHaveCount(1)
      }
      // The marks add no text to the link but, inside the aria-hidden box, the stamp's word.
      await expect(tileItem(page, DUNE).getByRole('link')).toHaveText('FINISHEDDuneFrank Herbert')
      // Emma has no cover: the text ends with the caption, after at most one copy from her aria-hidden typeset cover.
      await expect(tileItem(page, EMMA).getByRole('link')).toHaveText(/^(?:EmmaJane Austen)?EmmaJane Austen$/)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-6 in the dark theme the stamp is the same, the wash uses the dark wall, and the bar keeps its meaning in the chrome’s dark twins', async ({
    page,
  }, testInfo) => {
    const server = await markServer(page, testInfo)
    try {
      await page.emulateMedia({ colorScheme: 'dark' })
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)
      const bleakHouse = tileItem(page, BLEAK_HOUSE)

      // The stamp is the same in the dark theme: its navy ink on its light paper, centered on the cover.
      await expect.poll(async () => marksOf(await lookOf(bleakHouse), DARK).stamp).toBe(true)

      const look = await lookOf(bleakHouse)
      expect(centeredOn(look.stamp!, look.cover)).toBe(true)
      expect(count(await pixelsIn(bleakHouse, look.stamp!), SPINE_LABEL_STRIP, 6), 'light paper').toBeGreaterThan(50)
      // The picture is gray under a wash of the dark wall, not the light one.
      for (const pixel of look.coverCorners) {
        expect(near(pixel, washedGrayRgb(WIDE_COVER_RGB, 'dark'), 4), `dark: ${pixel}`).toBe(true)
        expect(near(pixel, washedGrayRgb(WIDE_COVER_RGB, 'light'), 4), `not light: ${pixel}`).toBe(false)
      }

      // The bar: dark accent on dark accent-soft, still filled to the percent (Emma, 64%).
      const emma = await lookOf(tileItem(page, EMMA))
      expect(Math.abs(barPercent(emma, DARK)! - 64)).toBeLessThanOrEqual(1.5)
      expect(emma.barRow.some((pixel) => near(pixel, DARK.accentSoft))).toBe(true)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-7 under forced colors the stamp draws on Canvas paper in CanvasText, the gray and wash stay, and the bar draws in CanvasText and Canvas', async ({
    page,
  }, testInfo) => {
    const server = await markServer(page, testInfo)
    try {
      await page.emulateMedia({ forcedColors: 'active' })
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)
      const [canvasText, canvas] = await page.evaluate(() => {
        const probe = document.createElement('div')
        probe.style.color = 'CanvasText'
        probe.style.backgroundColor = 'Canvas'
        document.body.append(probe)
        const style = getComputedStyle(probe)
        const rgb = (value: string) => value.match(/\d+/g)!.slice(0, 3).map(Number) as [number, number, number]
        const colors = [rgb(style.color), rgb(style.backgroundColor)]
        probe.remove()
        return colors
      })
      const bleakHouse = tileItem(page, BLEAK_HOUSE)

      // The stamp opts out of forcing and paints Canvas paper with CanvasText rules and word.
      await expect.poll(async () => (await lookOf(bleakHouse)).stamp).not.toBeNull()
      const look = await lookOf(bleakHouse)
      const painted = await pixelsIn(bleakHouse, look.stamp!)
      expect(count(painted, canvas!, 6), 'Canvas paper').toBeGreaterThan(50)
      expect(count(painted, canvasText!, 6), 'CanvasText rules and word').toBeGreaterThan(50)
      expect(
        await bleakHouse
          .locator('svg', { hasText: 'FINISHED' })
          .evaluate((svg) => getComputedStyle(svg).forcedColorAdjust),
      ).toBe('none')
      // The picture is an image: its gray and wash stay as drawn.
      for (const pixel of look.coverCorners) {
        expect(near(pixel, washedGrayRgb(WIDE_COVER_RGB, 'light'), 4), `forced gray: ${pixel}`).toBe(true)
      }

      // The bar: CanvasText fill to the percent, a Canvas track, outlined in CanvasText.
      const emma = await lookOf(tileItem(page, EMMA))
      expect(Math.abs(barPercent(emma, { accent: canvasText!, accentSoft: canvas! })! - 64)).toBeLessThanOrEqual(1.5)
      const inBox = emma.barRow.slice(6, -7)
      expect(near(inBox.at(-2)!, canvas!)).toBe(true)
      const trackEdge = await tileItem(page, EMMA).evaluate(
        (li, { bar }) => {
          const origin = li.getBoundingClientRect()
          const box = Array.from(li.querySelectorAll('*'))
            .map((node) => node.getBoundingClientRect())
            .find((r) => Math.abs(r.width - origin.width) <= 1 && Math.abs(r.height - r.width * 1.5) <= 1.5)!
          return { x: box.right - origin.x - 4, top: box.bottom - origin.y + bar.gap }
        },
        { bar: BAR },
      )
      const png = (await tileItem(page, EMMA).screenshot()).toString('base64')
      const column = await page.evaluate(
        async ({ png, x, top, width }) => {
          const image = new Image()
          image.src = `data:image/png;base64,${png}`
          await image.decode()
          const c = document.createElement('canvas')
          c.width = image.width
          c.height = image.height
          const context = c.getContext('2d')!
          context.drawImage(image, 0, 0)
          const scale = image.width / width
          // From 3px above the bar's top to 1px inside it, every device pixel.
          return Array.from({ length: Math.round(4 * scale) + 1 }, (_, n) => {
            const [r, g, b] = context.getImageData(Math.floor(x * scale), Math.floor((top - 3) * scale) + n, 1, 1).data
            return [r!, g!, b!] as [number, number, number]
          })
        },
        { png, ...trackEdge, width: (await tileItem(page, EMMA).boundingBox())!.width },
      )
      expect(column.some((pixel) => near(pixel, canvasText!, 40))).toBe(true)

      // The cover hairline is CanvasText (Story 8.1 already does this).
      const hairline = await bleakHouse.locator('img').evaluate((img) => getComputedStyle(img).borderTopColor)
      expect(hairline).toBe(`rgb(${canvasText!.join(', ')})`)
    } finally {
      await stopAndRemove(server)
    }
  })
})

/** A cover narrower than the stamp. EDGE_SHELF also has a finished Book on BROKEN_COVER, a file that isn't an image. */
const NARROW_COVER = 'covers/narrow.png'
const EDGE_SHELF = {
  books: [
    {
      id: bookId(11),
      title: 'Middlemarch',
      authors: ['George Eliot'],
      pages: 330,
      coverFile: BROKEN_COVER,
      spineColorUser: RED.hex,
      readings: finished(330),
    },
    {
      id: bookId(12),
      title: 'Nostromo',
      authors: ['Joseph Conrad'],
      pages: 330,
      coverFile: NARROW_COVER,
      spineColorUser: RED.hex,
      readings: finished(330),
    },
  ],
}
const MIDDLEMARCH = 'Middlemarch by George Eliot, finished'
const NOSTROMO = 'Nostromo by Joseph Conrad, finished'

test.describe("Story 8.2 See what I've read and what I'm reading on the tiles (spec matrix)", () => {
  test.use({ deviceScaleFactor: 2 })

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test("[P1] AC-1 no stamp and no gray while a finished Book's cover loads; they appear with the cover, and the box doesn't move", async ({
    page,
  }, testInfo) => {
    const server = await markServer(page, testInfo)
    // Hold Bleak House's cover back until the loading tile has been read.
    let release: () => void = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    try {
      await page.route(`**/media/${WIDE_COVER}`, async (route) => {
        await held
        await route.continue()
      })
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      const bleakHouse = tileItem(page, BLEAK_HOUSE)
      await expect(bleakHouse.locator('img')).toHaveCount(1)

      // Loading: no stamp and no navy anywhere in the tile, and the box is the flat loading fill.
      const loading = await lookOf(bleakHouse, stampInk())
      expect(loading.found).toBe(0)
      expect(loading.stamp).toBeNull()
      expect(marksOf(loading, LIGHT).stamp).toBe(false)
      const [middle] = await pixelsAt(bleakHouse, [centerOf(loading.box)])
      expect(near(middle!, LIGHT.surfaceInset, 3), `loading fill: ${middle}`).toBe(true)

      release()
      await coversLoaded(page)
      await expect.poll(async () => marksOf(await lookOf(bleakHouse), LIGHT).stamp).toBe(true)
      const loaded = await lookOf(bleakHouse)
      expect(loaded.box).toEqual(loading.box)
      // On the cover, which sits below the box's top, gray and washed around the stamp.
      expect(loaded.cover.y).toBeGreaterThan(loaded.box.y + 40)
      expect(centeredOn(loaded.stamp!, loaded.cover)).toBe(true)
      expect(near(loaded.coverCorners[0]!, washedGrayRgb(WIDE_COVER_RGB, 'light'), 4)).toBe(true)
    } finally {
      release()
      await stopAndRemove(server)
    }
  })

  test("[P1] AC-1 a finished Book whose cover file isn't an image gets the faded typeset cover, stamped", async ({
    page,
  }, testInfo) => {
    const narrow = await solidPng(page, 20, 60, WIDE_COVER_RGB)
    const server = await startSeededServer(testInfo, 'tile-marks-edge', EDGE_SHELF, {
      [BROKEN_COVER]: 'not an image',
      [NARROW_COVER]: narrow,
    })
    try {
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      const middlemarch = tileItem(page, MIDDLEMARCH)
      // Once the file fails, the typeset cover: no img left.
      await expect(middlemarch.locator('img')).toHaveCount(0)

      await expect.poll(async () => marksOf(await lookOf(middlemarch), LIGHT).stamp).toBe(true)
      const look = await lookOf(middlemarch)
      expect(look.cover).toEqual(look.box)
      expect(centeredOn(look.stamp!, look.box)).toBe(true)
      // Its fill is the spine color faded toward the wall, not the full red.
      expect(near(look.coverCorners[2]!, fadedRgb(RED.hex, 'light'), 4), `${look.coverCorners[2]}`).toBe(true)
      expect(near(look.coverCorners[2]!, RED.rgb, 24)).toBe(false)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-2 percent 0 shows a full track and no fill; percent 100 a full fill', async ({ page }, testInfo) => {
    const server = await markServer(page, testInfo)
    try {
      await page.route('**/api/views/catalog', async (route) => {
        const response = await route.fetch()
        const view = await response.json()
        for (const book of view.books) {
          if (book.id === EMMA_ID) book.percent = 0
          if (book.id === bookId(6)) book.percent = 100
        }
        await route.fulfill({ response, json: view })
      })
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)
      const byTitle = (title: string) =>
        tiles(page)
          .getByRole('listitem')
          .filter({ has: page.getByRole('link', { name: new RegExp(`^${title} by `) }) })

      // Emma at 0%: the whole track, not one accent pixel.
      await expect.poll(async () => barPercent(await lookOf(byTitle('Emma')), LIGHT)).toBe(0)
      const emma = (await lookOf(byTitle('Emma'))).barRow.slice(6, -7)
      expect(emma.every((pixel) => near(pixel, LIGHT.accentSoft))).toBe(true)

      // Austerlitz at 100%: the whole fill, not one track pixel.
      const austerlitz = await lookOf(byTitle('Austerlitz'))
      expect(Math.abs(barPercent(austerlitz, LIGHT)! - 100)).toBeLessThanOrEqual(1)
      expect(austerlitz.barRow.slice(6, -7).every((pixel) => near(pixel, LIGHT.accent))).toBe(true)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-1 on a cover narrower than the stamp, the stamp keeps its size, centered on the cover, and overhangs it', async ({
    page,
  }, testInfo) => {
    const narrow = await solidPng(page, 20, 60, WIDE_COVER_RGB)
    const server = await startSeededServer(testInfo, 'tile-marks-edge', EDGE_SHELF, {
      [BROKEN_COVER]: 'not an image',
      [NARROW_COVER]: narrow,
    })
    try {
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)
      const nostromo = tileItem(page, NOSTROMO)

      // The stamp is on the narrow cover, its navy drawn...
      await expect.poll(async () => marksOf(await lookOf(nostromo), LIGHT).stamp).toBe(true)
      const look = await lookOf(nostromo)
      // ...centered on the visible cover, not the box, at its one size: wider than the cover, so it overhangs.
      expect(centeredOn(look.stamp!, look.cover)).toBe(true)
      expect(look.stamp!.width).toBeGreaterThan(look.cover.width)
      // The same size as the stamp on Middlemarch's full-box typeset cover: it never shrinks with the cover.
      const middlemarch = await lookOf(tileItem(page, MIDDLEMARCH))
      const size = (rect: Rect) => [Math.round(rect.width), Math.round(rect.height)]
      expect(size(look.stamp!)).toEqual(size(middlemarch.stamp!))
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-1 a large wide cover and a large cover taller than 2:3 stay whole inside their boxes, bottom-aligned', async ({
    page,
  }, testInfo) => {
    const wide = await solidPng(page, 600, 300, WIDE_COVER_RGB)
    const tall = await solidPng(page, 300, 900, WIDE_COVER_RGB)
    const server = await startSeededServer(
      testInfo,
      'tile-marks-large',
      {
        books: [
          {
            id: bookId(21),
            title: 'Ulysses',
            authors: ['James Joyce'],
            pages: 330,
            coverFile: 'covers/large-wide.png',
          },
          {
            id: bookId(22),
            title: 'Villette',
            authors: ['Charlotte Bronte'],
            pages: 330,
            coverFile: 'covers/large-tall.png',
            spineColorUser: RED.hex,
            readings: finished(330),
          },
        ],
      },
      { 'covers/large-wide.png': wide, 'covers/large-tall.png': tall },
    )
    try {
      await storeTiles(page)
      await page.goto(`${server.url}/catalog`)
      await coversLoaded(page)
      for (const title of ['Ulysses', 'Villette']) {
        const look = await lookOf(
          tiles(page)
            .getByRole('listitem')
            .filter({ has: page.getByRole('link', { name: new RegExp(`^${title} by `) }) }),
        )
        const { box, cover } = look
        expect(cover, title).not.toEqual(box)
        expect(cover.x, title).toBeGreaterThanOrEqual(box.x - 1)
        expect(cover.y, title).toBeGreaterThanOrEqual(box.y - 1)
        expect(cover.x + cover.width, title).toBeLessThanOrEqual(box.x + box.width + 1)
        expect(Math.abs(cover.y + cover.height - (box.y + box.height)), title).toBeLessThanOrEqual(1)
        // Centered: Villette's tall cover is narrower than its box, with equal gaps left and right.
        const leftGap = cover.x - box.x
        const rightGap = box.x + box.width - (cover.x + cover.width)
        expect(Math.abs(leftGap - rightGap), title).toBeLessThanOrEqual(1)
        if (title === 'Villette') expect(cover.width, 'narrower than its box').toBeLessThan(box.width - 20)
        if (title === 'Villette') expect(marksOf(look, LIGHT).stamp).toBe(true)
      }
    } finally {
      await stopAndRemove(server)
    }
  })
})
