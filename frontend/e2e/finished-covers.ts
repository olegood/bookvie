// Story 20.2 Finished covers go gray and stamped: the seeds, the cover
// server and the shared checks of finished-covers.spec.ts's leaves (split out
// so the spec holds only its leaves). A seed is one flat-color picture per
// Book, so a finished cover's gray is computable (`washedGrayRgb`); the
// stamp is found by its word (`finished.ts` `stampsOver`).

import { fileURLToPath } from 'node:url'
import type { Locator, Page } from '@playwright/test'
import { finished } from './bookcase.ts'
import { twoFrames } from './finish-moment.ts'
import { centeredOn, pixelsIn, stampInk, stampsOver } from './finished.ts'
import { expect, startSeededServer } from './fixtures.ts'
import { bookId, designComponentValue, holdRoute, SURFACE_INSET } from './library.ts'
import { BLUE, near, OLIVE, PURPLE, RED, type Rect, type Rgb, solidPng } from './tile-marks.ts'
import { BROKEN_COVER, WIDE_COVER } from './tiles.ts'
import { count, pixelsAt } from './typeset-covers.ts'

export const SRC = fileURLToPath(new URL('../src', import.meta.url))
export const E2E = fileURLToPath(new URL('.', import.meta.url))

// Picture covers, each one flat color: a 2:3 portrait fills a tile's box, a
// landscape (WIDE_COVER, 120×80) sits short at its bottom.
export const PORTRAIT = 'covers/portrait.png'
export const PORTRAIT_RGB: Rgb = [200, 60, 40]
export const WIDE_RGB: Rgb = [30, 90, 120]
export const KINDRED_COVER = 'covers/kindred.png'
export const KINDRED_RGB: Rgb = [40, 120, 60]
export const EMMA_COVER = 'covers/emma.png'
export const EMMA_RGB: Rgb = [90, 60, 150]
export const TIS_COVER = 'covers/systems.png'
export const TIS_RGB: Rgb = [75, 124, 123]

export const DUNE_ID = bookId(1)
export const BLEAK_HOUSE_ID = bookId(2)
export const GOOD_OMENS_ID = bookId(3)
export const MIDDLEMARCH_ID = bookId(4)
export const KINDRED_ID = bookId(5)
export const EMMA_ID = bookId(6)
export const TIS_ID = bookId(7)

export const DUNE = {
  id: DUNE_ID,
  title: 'Dune',
  authors: ['Frank Herbert'],
  pages: 330,
  coverFile: PORTRAIT,
  spineColorUser: BLUE.hex,
  readings: finished(330),
}
export const BLEAK_HOUSE = {
  id: BLEAK_HOUSE_ID,
  title: 'Bleak House',
  authors: ['Charles Dickens'],
  pages: 330,
  coverFile: WIDE_COVER,
  spineColorUser: RED.hex,
  readings: finished(330),
}
export const GOOD_OMENS = {
  id: GOOD_OMENS_ID,
  title: 'Good Omens',
  authors: ['Terry Pratchett'],
  pages: 330,
  spineColorUser: OLIVE.hex,
  readings: finished(330),
}
export const MIDDLEMARCH = {
  id: MIDDLEMARCH_ID,
  title: 'Middlemarch',
  authors: ['George Eliot'],
  pages: 330,
  coverFile: BROKEN_COVER,
  spineColorUser: PURPLE.hex,
  readings: finished(330),
}
/** Never read, with a picture cover, Up next. */
export const KINDRED = {
  id: KINDRED_ID,
  title: 'Kindred',
  authors: ['Octavia E. Butler'],
  pages: 330,
  coverFile: KINDRED_COVER,
  spineColorUser: PURPLE.hex,
}
/** The Main book at p.212 of 330 (64%), never finished, with a picture cover. */
export const EMMA = {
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
export const COVER_SHELF = {
  mainBookId: EMMA_ID,
  upNextBookId: KINDRED_ID,
  books: [DUNE, BLEAK_HOUSE, GOOD_OMENS, MIDDLEMARCH, KINDRED, EMMA],
}
export const FINISHED_PREFIXES = ['Dune by ', 'Bleak House by ', 'Good Omens by ', 'Middlemarch by ']
export const OTHER_PREFIXES = ['Kindred by ', 'Emma by ']

/**
 * Three finished Books re-read: *Dune* (picture) as the Main book at p.40 of
 * 330 (12%), *Good Omens* (typeset) paused at p.132 (40%), and *Middlemarch*
 * (picture) paused at p.0, with no re-ink.
 */
export const REREAD_SHELF = {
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
export function mainAtZero(book: { readings: object[] }) {
  return { ...book, readings: [...book.readings, { startDate: '2026-10-20', currentPage: 0 }] }
}

/** *Thinking in Systems*, finished and re-read as the Main book at p.96 of 240: 40% (UX-DR167, Flow 4). */
export const SYSTEMS_SHELF = {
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
export async function coverServer(page: Page, testInfo: Parameters<typeof startSeededServer>[0], shelf: object) {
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
export function stampTurn(): number {
  return Number.parseFloat(designComponentValue('finished-stamp', 'rotate'))
}

/** Waits until the cover `img` has loaded and two frames have painted since: what it shows can then be read. */
export async function coverLoaded(page: Page, img: Locator): Promise<void> {
  await expect(img).toBeVisible()
  await expect
    .poll(() =>
      img.evaluate((node) => (node as HTMLImageElement).complete && (node as HTMLImageElement).naturalWidth > 0),
    )
    .toBe(true)
  await twoFrames(page)
}

/** `target`'s own rectangle, relative to itself: the visible cover when the target is the cover. */
export async function ownRect(target: Locator): Promise<Rect> {
  const box = (await target.boundingBox())!
  return { x: 0, y: 0, width: box.width, height: box.height }
}

/** Points near the four corners of `rect`, 12% in, well clear of a stamp centered on it. */
export function cornersOf(rect: Rect): [number, number][] {
  return [
    [rect.x + rect.width * 0.12, rect.y + rect.height * 0.1],
    [rect.x + rect.width * 0.88, rect.y + rect.height * 0.1],
    [rect.x + rect.width * 0.12, rect.y + rect.height * 0.9],
    [rect.x + rect.width * 0.88, rect.y + rect.height * 0.9],
  ]
}

export function centerOf(rect: Rect): [number, number] {
  return [rect.x + rect.width / 2, rect.y + rect.height / 2]
}

/** The page's `devicePixelRatio`, to turn `measureFill`'s device pixels into CSS pixels. */
export function ratioOf(page: Page): Promise<number> {
  return page.evaluate(() => window.devicePixelRatio)
}

/** Holds every request for the cover file `file` until the returned function lets it go. */
export async function holdCover(page: Page, file: string): Promise<() => void> {
  return holdRoute(page, `**/media/${file}`)
}

/** `cover` has exactly one stamp over it, `aria-hidden`, turned −12deg, centered on it, its navy drawn. */
export async function expectStampedOnce(cover: Locator, label: string): Promise<void> {
  const stamps = await stampsOver(cover)
  expect(stamps, label).toHaveLength(1)
  const [stamp] = stamps as [(typeof stamps)[number]]
  expect(stamp.hidden, label).toBe(true)
  expect(Math.abs(stamp.rotation - stampTurn()), `${label}: turn ${stamp.rotation}`).toBeLessThanOrEqual(0.5)
  expect(centeredOn(stamp.rect, await ownRect(cover)), `${label}: centered`).toBe(true)
  expect(count(await pixelsIn(cover, stamp.rect), stampInk(), 12), `${label}: navy`).toBeGreaterThan(50)
}

/** The "No cover" placeholder inside `scope`: as before (dashed outline, `surface-inset`), and stamped. */
export async function expectStampedPlaceholder(scope: Locator, label: string): Promise<void> {
  const placeholder = scope.getByRole('img', { name: 'No cover', exact: true })
  await expect(placeholder, label).toBeVisible()
  await expect(placeholder).toHaveCSS('border-top-style', 'dashed')
  await expect(placeholder).toHaveCSS('background-color', SURFACE_INSET)
  await expectStampedOnce(placeholder, label)
}

/** A never-finished cover: no filter, opacity 1, no stamp over it, and its own color at its corners. */
export async function expectAsIs(cover: Locator, rgb: Rgb, label: string): Promise<void> {
  await expect(cover, label).toHaveCSS('filter', 'none')
  await expect(cover, label).toHaveCSS('opacity', '1')
  expect(await stampsOver(cover), label).toHaveLength(0)
  for (const pixel of await pixelsAt(cover, cornersOf(await ownRect(cover)))) {
    expect(near(pixel, rgb, 4), `${label}: ${pixel}`).toBe(true)
  }
}

export type TileFrame = { shown: boolean; stamp: number[] | null; animations: number }

/**
 * Records, every animation frame, whether the tile (or the Stats row) whose
 * link's name starts with `prefix` shows its loaded cover (complete, opacity
 * 1, visible: a 44×64 thumbnail hides its `img` until it has loaded), where
 * its FINISHED stamp is (or null), and how many animations run in it.
 */
export async function recordTileFrames(page: Page, prefix: string): Promise<void> {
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
        const style = img === null ? null : getComputedStyle(img)
        const shown =
          img !== null &&
          img.complete &&
          img.naturalWidth > 0 &&
          style!.opacity === '1' &&
          style!.visibility === 'visible'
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

export function tileFrames(page: Page): Promise<TileFrame[]> {
  return page.evaluate(() => (window as unknown as { tileFrames: TileFrame[] }).tileFrames)
}
