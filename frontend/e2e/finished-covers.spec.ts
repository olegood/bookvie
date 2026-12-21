// Story 20.2 Finished covers go gray and stamped (ATDD, red phase). A
// finished Book's big cover, on the Catalog's Tiles, Book detail and the Main
// book card, goes gray under a 20% wash of the theme's wall, or, typeset,
// fades as a spine does, and carries the FINISHED stamp: an inline SVG on its
// own paper, turned −12deg and centered on the visible cover. A re-read
// brings the full picture or color back up to its percentage under the
// `reink-line`. A picture that fails to load falls back, stamped. The Tiles'
// old mark is retired. Nothing changes for a Book never finished, and Story
// 20.3 does the 44×64 thumbnails.
//
// The look is read from pixels at device scale 2, as catalog-tile-marks.spec.ts
// reads the marks, so the leaves don't care how the build layers the gray,
// the wash and the re-ink. The stamp is found as the `svg` whose text is the
// word (AR105) and placed by its rectangle (`stampsOver`).
//
// Contract the scaffolds pin (see the ATDD checklist):
// - the stamp is one inline `svg` per cover whose text content is FINISHED,
//   its word in a `text` element with a `textLength`, turned by CSS or by its
//   first child's `transform`;
// - the gray follows grayscale(1)'s channel weights, then the wash is a
//   `cover-wash` share of the wall over it (`washedGrayRgb`);
// - the cover `img` keeps its name ("Cover of *Title*", or `alt=""` on a
//   tile), and the "No cover" placeholder keeps its role and name.

import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'
import { finished, measureFill } from './bookcase.ts'
import { systemColor } from './dev-mode.ts'
import { favouriteStar } from './favourite.ts'
import { twoFrames } from './finish-moment.ts'
import { coverColumn, fadedRgb, pixelsIn, type Scheme, stampInk, stampsOver, washedGrayRgb } from './finished.ts'
import { expect, startSeededServer, test } from './fixtures.ts'
import { mainBookCard, stopAndRemove, upNextPane } from './home.ts'
import { starBook } from './intents.ts'
import {
  AXE_TAGS,
  bookId,
  coverImage,
  designComponentValue,
  FAVOURITE,
  holdRoute,
  rgbOf,
  SURFACE_INSET,
} from './library.ts'
import {
  barPercent,
  BLUE,
  LIGHT,
  lookOf,
  near,
  OLIVE,
  PURPLE,
  RED,
  type Rect,
  type Rgb,
  rgbOf as tupleOf,
  solidPng,
  SPINE_LABEL_STRIP,
} from './tile-marks.ts'
import {
  BROKEN_COVER,
  coverBox,
  navigateToCatalog,
  openTiles,
  sameRect,
  storeTiles,
  tileItemStarting,
  tileLinks,
  tileNames,
  WIDE_COVER,
} from './tiles.ts'
import { boxFacts, count, pixelsAt, SPINE_LABEL, typesetOf } from './typeset-covers.ts'

const SRC = fileURLToPath(new URL('../src', import.meta.url))
const E2E = fileURLToPath(new URL('.', import.meta.url))

// Picture covers, each one flat color: a 2:3 portrait fills a tile's box, a
// landscape (WIDE_COVER, 120×80) sits short at its bottom.
const PORTRAIT = 'covers/portrait.png'
const PORTRAIT_RGB: Rgb = [200, 60, 40]
const WIDE_RGB: Rgb = [30, 90, 120]
const KINDRED_COVER = 'covers/kindred.png'
const KINDRED_RGB: Rgb = [40, 120, 60]
const EMMA_COVER = 'covers/emma.png'
const EMMA_RGB: Rgb = [90, 60, 150]
const TIS_COVER = 'covers/systems.png'
const TIS_RGB: Rgb = [75, 124, 123]

const DUNE_ID = bookId(1)
const BLEAK_HOUSE_ID = bookId(2)
const GOOD_OMENS_ID = bookId(3)
const MIDDLEMARCH_ID = bookId(4)
const KINDRED_ID = bookId(5)
const EMMA_ID = bookId(6)
const TIS_ID = bookId(7)

const DUNE = {
  id: DUNE_ID,
  title: 'Dune',
  authors: ['Frank Herbert'],
  pages: 330,
  coverFile: PORTRAIT,
  spineColorUser: BLUE.hex,
  readings: finished(330),
}
const BLEAK_HOUSE = {
  id: BLEAK_HOUSE_ID,
  title: 'Bleak House',
  authors: ['Charles Dickens'],
  pages: 330,
  coverFile: WIDE_COVER,
  spineColorUser: RED.hex,
  readings: finished(330),
}
const GOOD_OMENS = {
  id: GOOD_OMENS_ID,
  title: 'Good Omens',
  authors: ['Terry Pratchett'],
  pages: 330,
  spineColorUser: OLIVE.hex,
  readings: finished(330),
}
const MIDDLEMARCH = {
  id: MIDDLEMARCH_ID,
  title: 'Middlemarch',
  authors: ['George Eliot'],
  pages: 330,
  coverFile: BROKEN_COVER,
  spineColorUser: PURPLE.hex,
  readings: finished(330),
}
/** Never read, with a picture cover, Up next. */
const KINDRED = {
  id: KINDRED_ID,
  title: 'Kindred',
  authors: ['Octavia E. Butler'],
  pages: 330,
  coverFile: KINDRED_COVER,
  spineColorUser: PURPLE.hex,
}
/** The Main book at p.212 of 330 (64%), never finished, with a picture cover. */
const EMMA = {
  id: EMMA_ID,
  title: 'Emma',
  authors: ['Jane Austen'],
  pages: 330,
  coverFile: EMMA_COVER,
  spineColorUser: OLIVE.hex,
  readings: [{ startDate: '2026-10-01', currentPage: 212 }],
}

/**
 * Six Books, one row at 1280px: four finished (a portrait picture, a short
 * wide picture, no cover, a broken cover file), the never-finished Main book
 * and the never-read Up next, both with pictures.
 */
const COVER_SHELF = {
  mainBookId: EMMA_ID,
  upNextBookId: KINDRED_ID,
  books: [DUNE, BLEAK_HOUSE, GOOD_OMENS, MIDDLEMARCH, KINDRED, EMMA],
}
const FINISHED_PREFIXES = ['Dune by ', 'Bleak House by ', 'Good Omens by ', 'Middlemarch by ']
const OTHER_PREFIXES = ['Kindred by ', 'Emma by ']

/**
 * Three finished Books re-read: *Dune* (picture) as the Main book at p.40 of
 * 330 (12%), *Good Omens* (typeset) paused at p.132 (40%), and *Middlemarch*
 * (picture) paused at p.0, with no re-ink.
 */
const REREAD_SHELF = {
  mainBookId: DUNE_ID,
  books: [
    { ...DUNE, readings: [...finished(330), { startDate: '2026-10-11', currentPage: 40 }] },
    {
      ...GOOD_OMENS,
      readings: [...finished(330), { startDate: '2026-09-20', currentPage: 132, pausedAt: '2026-10-05' }],
    },
    {
      ...MIDDLEMARCH,
      coverFile: PORTRAIT,
      readings: [...finished(330), { startDate: '2026-10-20', currentPage: 0, pausedAt: '2026-10-21' }],
    },
  ],
}

/** A finished Book re-read as the Main book at p.0: no re-ink, so its card cover is the plain finished one. */
function mainAtZero(book: { readings: object[] }) {
  return { ...book, readings: [...book.readings, { startDate: '2026-10-20', currentPage: 0 }] }
}

/** *Thinking in Systems*, finished and re-read as the Main book at p.96 of 240: 40% (UX-DR167, Flow 4). */
const SYSTEMS_SHELF = {
  mainBookId: TIS_ID,
  books: [
    {
      id: TIS_ID,
      title: 'Thinking in Systems',
      authors: ['Donella H. Meadows'],
      pages: 240,
      coverFile: TIS_COVER,
      spineColorUser: '#4B7C7B',
      readings: [...finished(240), { startDate: '2026-10-11', currentPage: 96 }],
    },
  ],
}

/** Starts a server on `shelf` with every cover file the shelves name. The caller stops it. */
async function coverServer(page: Page, testInfo: Parameters<typeof startSeededServer>[0], shelf: object) {
  return startSeededServer(testInfo, 'finished-covers', shelf as Record<string, unknown>, {
    [PORTRAIT]: await solidPng(page, 120, 180, PORTRAIT_RGB),
    [WIDE_COVER]: await solidPng(page, 120, 80, WIDE_RGB),
    [KINDRED_COVER]: await solidPng(page, 120, 180, KINDRED_RGB),
    [EMMA_COVER]: await solidPng(page, 120, 180, EMMA_RGB),
    [TIS_COVER]: await solidPng(page, 120, 180, TIS_RGB),
    [BROKEN_COVER]: 'not an image',
  })
}

/** DESIGN.md's turn of the stamp, in degrees (`-12deg` is −12). */
function stampTurn(): number {
  return Number.parseFloat(designComponentValue('finished-stamp', 'rotate'))
}

/** Waits until the cover `img` has loaded and two frames have painted since: what it shows can then be read. */
async function coverLoaded(page: Page, img: Locator): Promise<void> {
  await expect(img).toBeVisible()
  await expect
    .poll(() =>
      img.evaluate((node) => (node as HTMLImageElement).complete && (node as HTMLImageElement).naturalWidth > 0),
    )
    .toBe(true)
  await twoFrames(page)
}

/** `target`'s own rectangle, relative to itself: the visible cover when the target is the cover. */
async function ownRect(target: Locator): Promise<Rect> {
  const box = (await target.boundingBox())!
  return { x: 0, y: 0, width: box.width, height: box.height }
}

/** Points near the four corners of `rect`, 12% in, well clear of a stamp centered on it. */
function cornersOf(rect: Rect): [number, number][] {
  return [
    [rect.x + rect.width * 0.12, rect.y + rect.height * 0.1],
    [rect.x + rect.width * 0.88, rect.y + rect.height * 0.1],
    [rect.x + rect.width * 0.12, rect.y + rect.height * 0.9],
    [rect.x + rect.width * 0.88, rect.y + rect.height * 0.9],
  ]
}

function centerOf(rect: Rect): [number, number] {
  return [rect.x + rect.width / 2, rect.y + rect.height / 2]
}

/** The page's `devicePixelRatio`, to turn `measureFill`'s device pixels into CSS pixels. */
function ratioOf(page: Page): Promise<number> {
  return page.evaluate(() => window.devicePixelRatio)
}

test.describe('Story 20.2 Finished covers go gray and stamped (ATDD)', () => {
  test.use({ deviceScaleFactor: 2 })

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test.skip("[P0] AC-1 a finished tile's picture is gray under the wall's wash, a typeset one faded with its plate full, a broken one the faded typeset cover, each with one FINISHED stamp turned −12deg and centered on the visible cover, in light and dark", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      const sizes: Record<string, { width: number; height: number }[]> = {}
      for (const scheme of ['light', 'dark'] as Scheme[]) {
        await page.emulateMedia({ colorScheme: scheme })
        await openTiles(page, server.url, { covers: true })
        await expect(tileLinks(page)).toHaveCount(6)
        const dune = tileItemStarting(page, 'Dune by ')
        const duneCover = (await lookOf(dune)).cover

        // The criterion (light first): Dune's picture, clear of the stamp, is grayed and washed toward this theme's wall.
        const gray = washedGrayRgb(PORTRAIT_RGB, scheme)
        const [corner] = await pixelsAt(dune, cornersOf(duneCover).slice(2, 3))
        expect(near(corner!, gray, 4), `Dune ${scheme}: ${corner} is not ${gray}`).toBe(true)

        // The rest of the picture too: no full color left away from the stamp.
        for (const pixel of await pixelsAt(dune, cornersOf(duneCover))) {
          expect(near(pixel, gray, 4), `Dune ${scheme}: ${pixel}`).toBe(true)
        }

        // Good Omens: its fill faded as a spine's, the plate at full strength from 34px, the text in spine-label.
        const goodOmens = tileItemStarting(page, 'Good Omens by ')
        const typeset = await typesetOf(goodOmens, fadedRgb(OLIVE.hex, scheme))
        expect(
          near(typeset.sideFill, fadedRgb(OLIVE.hex, scheme), 4),
          `Good Omens ${scheme}: ${typeset.sideFill}`,
        ).toBe(true)
        expect(typeset.plate, `Good Omens ${scheme}: no plate`).not.toBeNull()
        const plateTop = Number.parseFloat(designComponentValue('catalog-tile', 'typeset-plate-top'))
        expect(Math.abs(typeset.plate!.y - typeset.box.y - plateTop)).toBeLessThanOrEqual(1)
        const [plate] = await pixelsAt(goodOmens, [[typeset.plate!.x + 3, typeset.plate!.y + 3]])
        expect(near(plate!, SPINE_LABEL_STRIP, 3), `plate ${scheme}: ${plate}`).toBe(true)
        expect(typeset.texts.filter(({ text }) => text !== 'FINISHED').map(({ text, color }) => [text, color])).toEqual(
          [
            ['Good Omens', SPINE_LABEL],
            ['Terry Pratchett', SPINE_LABEL],
          ],
        )

        // Middlemarch's file isn't an image: the same faded typeset cover, in its own color.
        const middlemarch = tileItemStarting(page, 'Middlemarch by ')
        const broken = await typesetOf(middlemarch, fadedRgb(PURPLE.hex, scheme))
        expect(
          near(broken.sideFill, fadedRgb(PURPLE.hex, scheme), 4),
          `Middlemarch ${scheme}: ${broken.sideFill}`,
        ).toBe(true)

        // Each finished tile: one stamp, aria-hidden, turned −12deg, centered on the visible cover, its navy drawn above the wash.
        sizes[scheme] = []
        for (const prefix of FINISHED_PREFIXES) {
          const item = tileItemStarting(page, prefix)
          const look = await lookOf(item)
          const stamps = await stampsOver(item)
          expect(stamps, `${prefix}${scheme}`).toHaveLength(1)
          const [stamp] = stamps as [(typeof stamps)[number]]
          expect(stamp.hidden, prefix).toBe(true)
          expect(Math.abs(stamp.rotation - stampTurn()), `${prefix}turn ${stamp.rotation}`).toBeLessThanOrEqual(0.5)
          const [cx, cy] = centerOf(look.cover)
          const [sx, sy] = centerOf(stamp.rect)
          expect(Math.abs(sx - cx), `${prefix}${scheme} x`).toBeLessThanOrEqual(1.5)
          expect(Math.abs(sy - cy), `${prefix}${scheme} y`).toBeLessThanOrEqual(1.5)
          expect(count(await pixelsIn(item, stamp.rect), stampInk(), 12), `${prefix}${scheme} navy`).toBeGreaterThan(50)
          sizes[scheme].push({ width: Math.round(stamp.rect.width), height: Math.round(stamp.rect.height) })
        }

        // Bleak House's cover is short and wide: its stamp is centered on the cover, not on the box.
        const bleakLook = await lookOf(tileItemStarting(page, 'Bleak House by '))
        expect(bleakLook.cover.height).toBeLessThan(bleakLook.box.height - 20)
      }
      // The same stamp in both themes.
      expect(sizes.dark).toEqual(sizes.light)
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P0] AC-2 a re-read shows its full picture or color from the visible cover’s bottom up to its percentage under the reink-line, gray or faded above, with the stamp and the bar at the same percentage; at 0% there is no re-ink and no line', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, REREAD_SHELF)
    try {
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(3)
      const ratio = await ratioOf(page)
      const dune = tileItemStarting(page, 'Dune by ')
      const duneLook = await lookOf(dune)
      const column = await coverColumn(dune, duneLook.cover, 0.12)
      const picture = measureFill(column, PORTRAIT_RGB)

      // The criterion: the full picture reaches 12% of the visible cover, from its bottom edge.
      expect(Math.abs(picture.fillPx / ratio + 1.5 - 0.12 * duneLook.cover.height)).toBeLessThanOrEqual(3)

      // Then the 2px reink-line, the gray, washed cover above it, and the same line at the cover's other side.
      expect(picture.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(picture.linePx / ratio).toBeLessThanOrEqual(3)
      const aboveLine = column.pixels[column.pixels.length - 1 - picture.fillPx - picture.linePx - 4 * ratio]!
      expect(near(aboveLine, washedGrayRgb(PORTRAIT_RGB, 'light'), 4), `above the line: ${aboveLine}`).toBe(true)
      const otherSide = measureFill(await coverColumn(dune, duneLook.cover, 0.88), PORTRAIT_RGB)
      expect(Math.abs(otherSide.fillPx - picture.fillPx)).toBeLessThanOrEqual(ratio)
      expect(otherSide.linePx / ratio).toBeGreaterThanOrEqual(1.5)

      // Good Omens, typeset, paused at 40%, read 3px in from its left edge, clear of the turned stamp: full olive to 40%, the line, faded above.
      const goodOmens = tileItemStarting(page, 'Good Omens by ')
      const box = (await boxFacts(goodOmens)).box
      const typesetColumn = await coverColumn(goodOmens, box, 3 / box.width)
      const typeset = measureFill(typesetColumn, OLIVE.rgb)
      expect(Math.abs(typeset.fillPx / ratio + 1.5 - 0.4 * box.height)).toBeLessThanOrEqual(3)
      expect(typeset.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(typeset.linePx / ratio).toBeLessThanOrEqual(3)
      const aboveTypeset =
        typesetColumn.pixels[typesetColumn.pixels.length - 1 - typeset.fillPx - typeset.linePx - 4 * ratio]!
      expect(near(aboveTypeset, fadedRgb(OLIVE.hex, 'light'), 4), `above: ${aboveTypeset}`).toBe(true)

      // Each keeps its stamp, and the bar reads the same percentage.
      for (const [prefix, percent] of [
        ['Dune by ', 12],
        ['Good Omens by ', 40],
      ] as const) {
        const item = tileItemStarting(page, prefix)
        expect(await stampsOver(item), prefix).toHaveLength(1)
        expect(Math.abs(barPercent(await lookOf(item), LIGHT)! - percent), prefix).toBeLessThanOrEqual(1.5)
      }

      // Middlemarch, re-read at p.0: gray and washed down to its bottom edge, no full color and no line; still stamped.
      const middlemarch = tileItemStarting(page, 'Middlemarch by ')
      const zeroLook = await lookOf(middlemarch)
      const zero = await coverColumn(middlemarch, zeroLook.cover, 0.12)
      expect(measureFill(zero, PORTRAIT_RGB).fillPx).toBe(0)
      const bottom = zero.pixels.slice(-Math.floor(zero.pixels.length * 0.3))
      expect(bottom.every((pixel) => near(pixel, washedGrayRgb(PORTRAIT_RGB, 'light'), 4))).toBe(true)
      expect(await stampsOver(middlemarch)).toHaveLength(1)
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P1] AC-3 while a finished tile’s cover loads nothing is drawn over the box, and the gray and the stamp come with the cover in the same frame and never move', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      const release = await holdCover(page, PORTRAIT)
      await openTiles(page, server.url)
      await expect(tileLinks(page)).toHaveCount(6)
      const dune = tileItemStarting(page, 'Dune by ')
      await recordTileFrames(page, 'Dune by ')
      // Read while the cover is held, asserted after the criterion: the loading box.
      const { box } = await boxFacts(dune)
      const [loadingBox] = await pixelsAt(dune, [centerOf(box)])
      const stampsWhileLoading = (await stampsOver(dune)).length

      release()
      await expect.poll(async () => (await tileFrames(page)).some((frame) => frame.shown)).toBe(true)
      const frames = await tileFrames(page)
      const first = frames.findIndex((frame) => frame.shown)

      // The criterion: in the first frame that shows the cover, the stamp is already there.
      expect(frames[first]!.stamp, 'the stamp in the cover’s first frame').not.toBeNull()

      // Nothing before it, the same rectangle in every frame after, and nothing animating.
      expect(frames.slice(0, first).filter((frame) => frame.stamp !== null)).toEqual([])
      expect(new Set(frames.slice(first).map((frame) => JSON.stringify(frame.stamp))).size).toBe(1)
      expect(frames.slice(first).filter((frame) => frame.animations > 0)).toEqual([])
      expect(stampsWhileLoading).toBe(0)
      expect(near(loadingBox!, tupleOf(SURFACE_INSET), 3), `loading box: ${loadingBox}`).toBe(true)
      // The gray came with it.
      const cover = (await lookOf(dune)).cover
      const [corner] = await pixelsAt(dune, cornersOf(cover).slice(2, 3))
      expect(near(corner!, washedGrayRgb(PORTRAIT_RGB, 'light'), 4)).toBe(true)
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P1] AC-4 the old tile mark is gone from code, tokens and comments, every finished tile carries the stamp and no other does, and the favourite star stays top left above the stamp and the wash, after its link in Tab order', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      await starBook(page.request, server, DUNE_ID)
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(6)

      // The criterion: its tokens are gone from tokens.css.
      await expect
        .poll(() =>
          page.evaluate(() =>
            getComputedStyle(document.documentElement).getPropertyValue('--catalog-tile-ribbon-width'),
          ),
        )
        .toBe('')

      // No file under src names it: code, rules, tokens or comments.
      const offenders = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
        .filter((file) => /\.(css|tsx?)$/.test(file))
        .filter((file) => /ribbon/i.test(readFileSync(path.join(SRC, file), 'utf8')))
      expect(offenders).toEqual([])

      // One mark per finished tile, none on the others: never both marks, never neither.
      for (const prefix of FINISHED_PREFIXES) {
        expect(await stampsOver(tileItemStarting(page, prefix)), prefix).toHaveLength(1)
      }
      for (const prefix of OTHER_PREFIXES) {
        expect(await stampsOver(tileItemStarting(page, prefix)), prefix).toHaveLength(0)
      }

      // Dune's star: tile-inset from the box's top left, clear of the stamp, on top, its gold unwashed.
      const dune = tileItemStarting(page, 'Dune by ')
      const star = favouriteStar(dune, 'Favourite Dune')
      await expect(star).toHaveAttribute('aria-pressed', 'true')
      const { box } = await coverBox(dune.getByRole('link'))
      const starBox = (await star.locator('svg').first().boundingBox())!
      const inset = Number.parseFloat(designComponentValue('favourite-star', 'tile-inset'))
      expect(Math.abs(starBox.x - box.x - inset)).toBeLessThanOrEqual(2)
      expect(Math.abs(starBox.y - box.y - inset)).toBeLessThanOrEqual(2)
      const item = (await dune.boundingBox())!
      const [stamp] = (await stampsOver(dune)) as [Awaited<ReturnType<typeof stampsOver>>[number]]
      const button = (await star.boundingBox())!
      const stampLeft = item.x + stamp.rect.x
      const stampTop = item.y + stamp.rect.y
      const clear =
        button.x + button.width <= stampLeft ||
        button.y + button.height <= stampTop ||
        button.x >= stampLeft + stamp.rect.width ||
        button.y >= stampTop + stamp.rect.height
      expect(clear, 'the star overlaps the stamp').toBe(true)
      expect(
        await star.evaluate((node) => {
          const r = node.querySelector('svg')!.getBoundingClientRect()
          return node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        }),
      ).toBe(true)
      const [gold] = await pixelsAt(dune, [
        [starBox.x - item.x + starBox.width / 2, starBox.y - item.y + starBox.height / 2],
      ])
      expect(near(gold!, tupleOf(FAVOURITE), 12), `star: ${gold}`).toBe(true)

      // Tab: the tile link, then its star.
      await dune.getByRole('link').focus()
      await page.keyboard.press('Tab')
      await expect(star).toBeFocused()
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P0] AC-5 on Book detail and on the Main book card a finished picture is gray, washed and stamped, the no-cover placeholder is unchanged and stamped, a broken file falls back to the stamped placeholder, and a loading picture keeps its img, name and size with nothing over it', async ({
    page,
  }, testInfo) => {
    const detailShelf = { books: [DUNE, GOOD_OMENS, MIDDLEMARCH, BLEAK_HOUSE] }
    const server = await coverServer(page, testInfo, detailShelf)
    try {
      await page.goto(`${server.url}/book/${DUNE_ID}`)
      const dune = coverImage(page.getByRole('main'), 'Dune')
      await coverLoaded(page, dune)
      const duneRect = await ownRect(dune)

      // The criterion: Dune's Book detail cover, clear of the stamp, is grayed and washed.
      const [corner] = await pixelsAt(dune, cornersOf(duneRect).slice(2, 3))
      expect(near(corner!, washedGrayRgb(PORTRAIT_RGB, 'light'), 4), `Book detail Dune: ${corner}`).toBe(true)

      for (const pixel of await pixelsAt(dune, cornersOf(duneRect))) {
        expect(near(pixel, washedGrayRgb(PORTRAIT_RGB, 'light'), 4), `Dune: ${pixel}`).toBe(true)
      }
      await expectStampedOnce(dune, 'Book detail Dune')

      // Good Omens has no cover: the placeholder as before, with the stamp.
      await page.goto(`${server.url}/book/${GOOD_OMENS_ID}`)
      await expectStampedPlaceholder(page.getByRole('main'), 'Book detail Good Omens')

      // Middlemarch's file isn't an image: it falls back to the placeholder, stamped, with no broken image left.
      await page.goto(`${server.url}/book/${MIDDLEMARCH_ID}`)
      await expectStampedPlaceholder(page.getByRole('main'), 'Book detail Middlemarch')
      await expect(page.locator('img[alt="Cover of Middlemarch"]')).toHaveCount(0)

      // While Bleak House's picture is held: its img is there, named and 200×300, with nothing over it.
      const release = await holdCover(page, WIDE_COVER)
      await page.goto(`${server.url}/book/${BLEAK_HOUSE_ID}`)
      const held = page.locator('img[alt="Cover of Bleak House"]')
      await expect(held).toHaveCount(1)
      const sizeOf = (img: Locator) =>
        img.evaluate((node) => [node.getBoundingClientRect().width, node.getBoundingClientRect().height])
      const loadingSize = await sizeOf(held)
      expect(await stampsOver(held)).toHaveLength(0)
      release()
      const loaded = coverImage(page.getByRole('main'), 'Bleak House')
      await coverLoaded(page, loaded)
      expect(loadingSize).toEqual(await sizeOf(loaded))
      await expectStampedOnce(loaded, 'Book detail Bleak House, loaded')
    } finally {
      await stopAndRemove(server)
    }

    // The Main book card: each kind as a finished Book re-read at p.0.
    for (const [book, title] of [
      [DUNE, 'Dune'],
      [GOOD_OMENS, 'Good Omens'],
      [MIDDLEMARCH, 'Middlemarch'],
    ] as const) {
      const home = await coverServer(page, testInfo, { mainBookId: book.id, books: [mainAtZero(book)] })
      try {
        await page.goto(`${home.url}/`)
        const card = mainBookCard(page)
        await expect(card).toBeVisible()
        if (title === 'Dune') {
          const cover = coverImage(card, 'Dune')
          await coverLoaded(page, cover)
          const [pixel] = await pixelsAt(cover, cornersOf(await ownRect(cover)).slice(2, 3))
          expect(near(pixel!, washedGrayRgb(PORTRAIT_RGB, 'light'), 4), `card Dune: ${pixel}`).toBe(true)
          await expectStampedOnce(cover, 'card Dune')
        } else {
          await expectStampedPlaceholder(card, `card ${title}`)
          await expect(card.locator(`img[alt="Cover of ${title}"]`)).toHaveCount(0)
        }
      } finally {
        await stopAndRemove(home)
      }
    }
  })

  test.skip('[P0] AC-6 Thinking in Systems re-read as the Main book at p.96 of 240 shows its card cover in full color up to 40% under a thin line, gray above, stamped, with one named image', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, SYSTEMS_SHELF)
    try {
      await page.goto(`${server.url}/`)
      const card = mainBookCard(page)
      const cover = coverImage(card, 'Thinking in Systems')
      await coverLoaded(page, cover)
      const ratio = await ratioOf(page)
      const rect = await ownRect(cover)
      const column = await coverColumn(cover, rect, 0.12)
      const fill = measureFill(column, TIS_RGB)

      // The criterion: the full picture reaches 40% of the card cover, from its bottom edge.
      expect(Math.abs(fill.fillPx / ratio + 1.5 - 0.4 * rect.height)).toBeLessThanOrEqual(3)

      // A thin line at the level, gray and washed above it, the stamp still on.
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(fill.linePx / ratio).toBeLessThanOrEqual(3)
      const above = column.pixels[column.pixels.length - 1 - fill.fillPx - fill.linePx - 4 * ratio]!
      expect(near(above, washedGrayRgb(TIS_RGB, 'light'), 4), `above the line: ${above}`).toBe(true)
      await expectStampedOnce(cover, 'card Thinking in Systems')

      // One named image: any full-color copy is alt="" or under aria-hidden.
      await expect(card.getByRole('img', { name: /^(Cover of |No cover)/ })).toHaveCount(1)
      expect(
        await card
          .locator('img')
          .evaluateAll((images) =>
            images
              .filter((img) => img.getAttribute('alt') !== '' && img.closest('[aria-hidden="true"]') === null)
              .map((img) => img.getAttribute('alt')),
          ),
      ).toEqual(['Cover of Thinking in Systems'])
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P1] AC-7 a Book never finished keeps its cover as is on the Tiles, the Main book card and Book detail, and its 44×64 Up next thumbnail is drawn as before', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(6)

      // The criterion: the stamps sit on the finished Books' tiles, and only there.
      const stamped: string[] = []
      for (const prefix of [...FINISHED_PREFIXES, ...OTHER_PREFIXES]) {
        if ((await stampsOver(tileItemStarting(page, prefix))).length > 0) stamped.push(prefix)
      }
      expect(stamped).toEqual(FINISHED_PREFIXES)

      // Kindred's tile: its cover as is, no filter, opacity 1, its own color.
      const kindred = tileItemStarting(page, 'Kindred by ')
      const kindredImg = kindred.locator('img')
      await expect(kindredImg).toHaveCSS('filter', 'none')
      await expect(kindredImg).toHaveCSS('opacity', '1')
      for (const pixel of await pixelsAt(kindred, cornersOf((await lookOf(kindred)).cover))) {
        expect(near(pixel, KINDRED_RGB, 4), `Kindred tile: ${pixel}`).toBe(true)
      }

      // Emma, the Main book, on its card and on Book detail; Kindred's Up next thumbnail.
      await page.goto(`${server.url}/`)
      const card = mainBookCard(page)
      const cards = [
        [coverImage(card, 'Emma'), EMMA_RGB, 'card Emma'],
        [coverImage(upNextPane(page), 'Kindred'), KINDRED_RGB, 'Up next Kindred'],
      ] as const
      for (const [cover, rgb, label] of cards) {
        await coverLoaded(page, cover)
        await expectAsIs(cover, rgb, label)
      }
      const thumb = (await coverImage(upNextPane(page), 'Kindred').boundingBox())!
      expect([Math.round(thumb.width), Math.round(thumb.height)]).toEqual([44, 64])

      await page.goto(`${server.url}/book/${EMMA_ID}`)
      const detail = coverImage(page.getByRole('main'), 'Emma')
      await coverLoaded(page, detail)
      await expectAsIs(detail, EMMA_RGB, 'Book detail Emma')
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P1] AC-8 one FinishedCover layer draws the finished look for Cover and the Tiles, inside a frame that hugs the visible cover, with one FinishedStamp SVG whose geometry is fixed and whose colors and font come from the tokens', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(6)
      const dune = tileItemStarting(page, 'Dune by ')

      // The criterion: the finished tile's stamp is an svg with a fixed, numeric viewBox.
      await expect
        .poll(async () => (await stampsOver(dune)).map((stamp) => stamp.viewBox))
        .toEqual([expect.stringMatching(/^0 0 \d+(\.\d+)? \d+(\.\d+)?$/)])

      const [tileStamp] = (await stampsOver(dune)) as [Awaited<ReturnType<typeof stampsOver>>[number]]
      expect(tileStamp.textLength).not.toBeNull()
      expect(tileStamp.word).toEqual({
        fill: rgbOf(designComponentValue('finished-stamp', 'ink')),
        fontFamily: designComponentValue('finished-stamp', 'font-family'),
        fontWeight: designComponentValue('finished-stamp', 'font-weight'),
      })

      // Bleak House's short, wide cover: the stamp sits in a frame exactly the visible cover's rectangle.
      const bleak = tileItemStarting(page, 'Bleak House by ')
      const bleakCover = (await lookOf(bleak)).cover
      const [bleakStamp] = (await stampsOver(bleak)) as [Awaited<ReturnType<typeof stampsOver>>[number]]
      expect(
        bleakStamp.ancestors.some((rect) => sameRect(rect, bleakCover)),
        'no frame hugs the visible cover',
      ).toBe(true)

      // Book detail: the same stamp, in a frame exactly the 200×300 cover.
      await page.goto(`${server.url}/book/${DUNE_ID}`)
      const cover = coverImage(page.getByRole('main'), 'Dune')
      await coverLoaded(page, cover)
      const [detailStamp] = (await stampsOver(cover)) as [Awaited<ReturnType<typeof stampsOver>>[number]]
      expect(detailStamp.viewBox).toBe(tileStamp.viewBox)
      expect(detailStamp.textLength).toBe(tileStamp.textLength)
      expect(detailStamp.markup).toBe(tileStamp.markup)
      const rect = await ownRect(cover)
      expect(
        detailStamp.ancestors.some((ancestor) => sameRect(ancestor, rect)),
        'no frame hugs the cover',
      ).toBe(true)

      // In the source: the two components, FinishedCover in both hosts, FinishedStamp only in FinishedCover.
      const components = path.join(SRC, 'components')
      const sources = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) => /\.tsx?$/.test(file))
      const importing = (name: string) =>
        sources
          .filter((file) => !file.endsWith('.test.ts'))
          .filter((file) =>
            new RegExp(`from '[./]*(components/)?${name}(\\.tsx)?'`).test(readFileSync(path.join(SRC, file), 'utf8')),
          )
          .map((file) => file.split(path.sep).join('/'))
          .sort()
      expect(
        readdirSync(components)
          .filter((file) => /^Finished(Cover|Stamp)\.tsx$/.test(file))
          .sort(),
      ).toEqual(['FinishedCover.tsx', 'FinishedStamp.tsx'])
      expect(importing('FinishedCover')).toEqual(['components/Cover.tsx', 'pages/CatalogTiles.tsx'])
      expect(importing('FinishedStamp')).toEqual(['components/FinishedCover.tsx'])
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P1] AC-9 under forced colors the stamp keeps its Canvas paper and CanvasText word on the Tiles, Book detail and Home, a picture keeps its gray and wash with a CanvasText re-ink line, and a typeset cover is Canvas with a CanvasText border', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, REREAD_SHELF)
    try {
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(3)
      const canvas = await systemColor(page, 'Canvas')
      const canvasText = await systemColor(page, 'CanvasText')
      const dune = tileItemStarting(page, 'Dune by ')

      // The criterion: the stamp's word is CanvasText under forced colors.
      await expect.poll(async () => (await stampsOver(dune)).map((stamp) => stamp.word.fill)).toEqual([canvasText])

      // It opts out of forcing on the svg itself, and paints both Canvas paper and CanvasText.
      const [stamp] = (await stampsOver(dune)) as [Awaited<ReturnType<typeof stampsOver>>[number]]
      expect(stamp.forcedColorAdjust).toBe('none')
      const painted = await pixelsIn(dune, stamp.rect)
      expect(count(painted, tupleOf(canvas), 6), 'Canvas paper').toBeGreaterThan(50)
      expect(count(painted, tupleOf(canvasText), 6), 'CanvasText word').toBeGreaterThan(50)

      // The re-read picture keeps its gray and wash above a CanvasText re-ink line at 12%.
      const ratio = await ratioOf(page)
      const look = await lookOf(dune)
      const column = await coverColumn(dune, look.cover, 0.12)
      const fill = measureFill(column, PORTRAIT_RGB, tupleOf(canvasText))
      expect(Math.abs(fill.fillPx / ratio + 1.5 - 0.12 * look.cover.height)).toBeLessThanOrEqual(3)
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      const [corner] = await pixelsAt(dune, cornersOf(look.cover).slice(0, 1))
      expect(near(corner!, washedGrayRgb(PORTRAIT_RGB, 'light'), 4), `forced gray: ${corner}`).toBe(true)

      // Good Omens' typeset cover: Canvas inside a CanvasText border.
      const goodOmens = tileItemStarting(page, 'Good Omens by ')
      const { box } = await boxFacts(goodOmens)
      const [inside, edge] = await pixelsAt(goodOmens, [
        [box.x + 5, box.y + box.height * 0.85],
        [box.x + 0.25, box.y + box.height / 2],
      ])
      expect(near(inside!, tupleOf(canvas), 6), `typeset fill: ${inside}`).toBe(true)
      expect(near(edge!, tupleOf(canvasText), 40), `typeset edge: ${edge}`).toBe(true)

      // Book detail and the Main book card: the stamp's word is CanvasText there too.
      await page.goto(`${server.url}/book/${DUNE_ID}`)
      const detail = coverImage(page.getByRole('main'), 'Dune')
      await coverLoaded(page, detail)
      expect((await stampsOver(detail)).map((s) => [s.word.fill, s.forcedColorAdjust])).toEqual([[canvasText, 'none']])
      await page.goto(`${server.url}/`)
      const card = coverImage(mainBookCard(page), 'Dune')
      await coverLoaded(page, card)
      expect((await stampsOver(card)).map((s) => [s.word.fill, s.forcedColorAdjust])).toEqual([[canvasText, 'none']])
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P1] AC-10 a cover a finish turns gray is gray at once wherever it is next drawn, axe finds nothing on the Tiles and Book detail in both themes, and the stamp adds no name or role', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      await storeTiles(page)
      await page.goto(`${server.url}/book/${KINDRED_ID}`)
      const cover = coverImage(page.getByRole('main'), 'Kindred')
      await coverLoaded(page, cover)
      // Any transition or animation that starts around the cover from here on.
      await cover.evaluate((img) => {
        const frame = img.parentElement!
        const seen: string[] = []
        ;(window as unknown as { coverMotions: string[] }).coverMotions = seen
        for (const type of ['transitionrun', 'animationstart'] as const) {
          document.addEventListener(type, (event) => {
            if (frame.contains(event.target as Node))
              seen.push(`${type} ${(event as TransitionEvent).propertyName ?? ''}`)
          })
        }
      })
      await page.getByRole('main').getByRole('button', { name: 'Mark finished', exact: true }).click()
      const dialog = page.getByRole('dialog', { name: 'Finished Kindred', exact: true })
      await expect(dialog).toBeVisible()
      await dialog.getByLabel('Finished on', { exact: true }).fill('2026-10-20')
      await dialog.getByRole('button', { name: 'Done', exact: true }).click()
      await expect(dialog).toBeHidden()
      await expect(page.getByRole('status')).toHaveText('Finished Kindred.')
      const point = cornersOf(await ownRect(cover)).slice(2, 3)

      // The criterion: Book detail's cover turns gray and washed.
      await expect
        .poll(async () => near((await pixelsAt(cover, point))[0]!, washedGrayRgb(KINDRED_RGB, 'light'), 4))
        .toBe(true)

      // At once: nothing moved on the way, and it is stamped.
      expect(await page.evaluate(() => (window as unknown as { coverMotions: string[] }).coverMotions)).toEqual([])
      await expectStampedOnce(cover, 'Book detail Kindred')

      // The next place it is drawn, the Tiles: gray and stamped, under its unchanged-style name.
      await navigateToCatalog(page, { covers: true })
      await expect(tileLinks(page)).toHaveCount(6)
      const kindred = tileItemStarting(page, 'Kindred by Octavia E. Butler, finished')
      const [corner] = await pixelsAt(kindred, cornersOf((await lookOf(kindred)).cover).slice(2, 3))
      expect(near(corner!, washedGrayRgb(KINDRED_RGB, 'light'), 4), `Kindred tile: ${corner}`).toBe(true)
      expect(await stampsOver(kindred)).toHaveLength(1)
      expect((await tileNames(page)).sort()).toEqual(
        [
          'Bleak House by Charles Dickens, finished',
          'Dune by Frank Herbert, finished',
          'Emma by Jane Austen, Main book, 64%',
          'Good Omens by Terry Pratchett, finished',
          'Kindred by Octavia E. Butler, finished',
          'Middlemarch by George Eliot, finished',
        ].sort(),
      )

      // Axe, in both themes, on the Tiles (as catalog-pace-calculator.spec.ts runs it) and on Book detail.
      for (const scheme of ['light', 'dark'] as Scheme[]) {
        await page.emulateMedia({ colorScheme: scheme })
        await openTiles(page, server.url, { covers: true })
        await expect(tileLinks(page)).toHaveCount(6)
        const tilesAxe = await new AxeBuilder({ page })
          .withTags(AXE_TAGS)
          .disableRules(['label-content-name-mismatch'])
          .analyze()
        expect(tilesAxe.violations.map(({ id, nodes }) => `tiles ${scheme}: ${id} (${nodes.length})`)).toEqual([])
        await expect(page.getByRole('img', { name: /finished/i })).toHaveCount(0)

        await page.goto(`${server.url}/book/${DUNE_ID}`)
        await coverLoaded(page, coverImage(page.getByRole('main'), 'Dune'))
        const detailAxe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
        expect(detailAxe.violations.map(({ id, nodes }) => `detail ${scheme}: ${id} (${nodes.length})`)).toEqual([])
        await expect(page.getByRole('main').getByRole('img', { name: /^(Cover of |No cover)/ })).toHaveCount(1)
        await expect(page.getByRole('img', { name: /finished/i })).toHaveCount(0)
      }
    } finally {
      await stopAndRemove(server)
    }
  })

  test.skip('[P2] AC-11 the e2e helpers the Epic 20 gate names for Story 20.2 no longer read the retired mark', async () => {
    const tileMarks = readFileSync(path.join(E2E, 'tile-marks.ts'), 'utf8')

    // The criterion: tile-marks.ts no longer exports the old mark's geometry.
    expect(tileMarks).not.toMatch(/export const RIBBON\b/)

    // TileLook reads no field of it, marksOf answers a stamp, and typeset-covers.ts has no belowRibbon.
    expect(tileMarks).not.toMatch(/^\s+(ribbon\w*|aboveRibbon|aboveApex|notch)\??:/m)
    const marksOf = /export function marksOf[\s\S]*?\n}\n/.exec(tileMarks)?.[0] ?? ''
    expect(marksOf).toMatch(/\bstamp\b/)
    expect(readFileSync(path.join(E2E, 'typeset-covers.ts'), 'utf8')).not.toMatch(/belowRibbon/)
  })
})

/** Holds every request for the cover file `file` until the returned function lets it go. */
async function holdCover(page: Page, file: string): Promise<() => void> {
  return holdRoute(page, `**/media/${file}`)
}

/** `cover` has exactly one stamp over it, `aria-hidden`, turned −12deg, centered on it, its navy drawn. */
async function expectStampedOnce(cover: Locator, label: string): Promise<void> {
  const stamps = await stampsOver(cover)
  expect(stamps, label).toHaveLength(1)
  const [stamp] = stamps as [(typeof stamps)[number]]
  expect(stamp.hidden, label).toBe(true)
  expect(Math.abs(stamp.rotation - stampTurn()), `${label}: turn ${stamp.rotation}`).toBeLessThanOrEqual(0.5)
  const [cx, cy] = centerOf(await ownRect(cover))
  const [sx, sy] = centerOf(stamp.rect)
  expect(Math.abs(sx - cx), `${label}: x`).toBeLessThanOrEqual(1.5)
  expect(Math.abs(sy - cy), `${label}: y`).toBeLessThanOrEqual(1.5)
  expect(count(await pixelsIn(cover, stamp.rect), stampInk(), 12), `${label}: navy`).toBeGreaterThan(50)
}

/** The "No cover" placeholder inside `scope`: as before (dashed outline, `surface-inset`), and stamped. */
async function expectStampedPlaceholder(scope: Locator, label: string): Promise<void> {
  const placeholder = scope.getByRole('img', { name: 'No cover', exact: true })
  await expect(placeholder, label).toBeVisible()
  await expect(placeholder).toHaveCSS('border-top-style', 'dashed')
  await expect(placeholder).toHaveCSS('background-color', SURFACE_INSET)
  await expectStampedOnce(placeholder, label)
}

/** A never-finished cover: no filter, opacity 1, no stamp over it, and its own color at its corners. */
async function expectAsIs(cover: Locator, rgb: Rgb, label: string): Promise<void> {
  await expect(cover, label).toHaveCSS('filter', 'none')
  await expect(cover, label).toHaveCSS('opacity', '1')
  expect(await stampsOver(cover), label).toHaveLength(0)
  for (const pixel of await pixelsAt(cover, cornersOf(await ownRect(cover)))) {
    expect(near(pixel, rgb, 4), `${label}: ${pixel}`).toBe(true)
  }
}

type TileFrame = { shown: boolean; stamp: number[] | null; animations: number }

/**
 * Records, every animation frame, whether the tile whose name starts with
 * `prefix` shows its loaded cover (complete, opacity 1), where its FINISHED
 * stamp is (or null), and how many animations run in it.
 */
async function recordTileFrames(page: Page, prefix: string): Promise<void> {
  await page.evaluate((prefix) => {
    const frames: TileFrame[] = []
    ;(window as unknown as { tileFrames: TileFrame[] }).tileFrames = frames
    const tick = () => {
      const link = Array.from(document.querySelectorAll('a')).find((a) =>
        (a.getAttribute('aria-label') ?? '').startsWith(prefix),
      )
      const item = link?.closest('li')
      if (item) {
        const img = item.querySelector('img')
        const shown = img !== null && img.complete && img.naturalWidth > 0 && getComputedStyle(img).opacity === '1'
        const svg = Array.from(item.querySelectorAll('svg')).find(
          (node) => (node.textContent ?? '').replace(/\s+/g, '') === 'FINISHED',
        )
        const r = svg?.getBoundingClientRect()
        frames.push({
          shown,
          stamp: r ? [r.x, r.y, r.width, r.height] : null,
          animations: item.getAnimations({ subtree: true }).length,
        })
      }
      if (frames.length < 3000) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, prefix)
}

function tileFrames(page: Page): Promise<TileFrame[]> {
  return page.evaluate(() => (window as unknown as { tileFrames: TileFrame[] }).tileFrames)
}
