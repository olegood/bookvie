// Story 20.3 Finished thumbnails get the mini stamp (ATDD, red phase). A
// finished Book's 44×64 thumbnail, in Home's Up next pane, the empty Main
// book card's suggestion, the Stats finished list and a sequence's rows, goes
// gray under a 20% wash of the theme's wall, or, typeset, fades as a spine
// does, and carries the mini FINISHED stamp: an inline SVG at the `mini-*`
// tokens, turned −12deg and centered on the visible cover, with no halo. A
// re-read brings the full picture back up to its percentage under the
// `reink-line`. The no-cover placeholder is only stamped. Nothing changes for
// a Book never finished.
//
// As in finished-covers.spec.ts, the look is read from pixels at device scale
// 2, and the stamp is found as the `svg` whose text is the word (AR105) and
// placed by its rectangle (`stampsOver`).
//
// Contract the scaffolds pin (see the ATDD checklist):
// - the mini stamp is one inline `svg` per thumbnail whose text content is
//   FINISHED, its word in a `text` with a `textLength`, its own size
//   `stampPaper('mini', textLength)`, with no `box-shadow`;
// - a picture thumbnail's gray and wash follow `washedGrayRgb`, a typeset
//   one's fill is the `color-mix` of `fadedFill`;
// - the `img`, or the typeset box, stays the outermost 44×64 filled element,
//   and the plate its first filled child (the Epic 20 gate's watch list).

import { readFileSync } from 'node:fs'
import path from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import type { Locator } from '@playwright/test'
import { finished, measureFill, SPINE_UNREAD_FILL, SPINE_UNREAD_OUTLINE } from './bookcase.ts'
import { systemColor } from './dev-mode.ts'
import {
  BLEAK_HOUSE_ID,
  coverLoaded,
  cornersOf,
  coverServer,
  E2E,
  expectAsIs,
  GOOD_OMENS_ID,
  holdCover,
  KINDRED_ID,
  KINDRED_RGB,
  MIDDLEMARCH_ID,
  ownRect,
  PORTRAIT,
  PORTRAIT_RGB,
  ratioOf,
  recordTileFrames,
  tileFrames,
  TIS_RGB,
  WIDE_RGB,
} from './finished-covers.ts'
import {
  BLEAK_HOUSE,
  expectMiniPlaceholder,
  expectMiniStamped,
  GOOD_OMENS,
  HOME_SHELF,
  KINDRED,
  MINI_NAVY,
  miniPaper,
  NO_MAIN_SHELF,
  RUST_PICTURE,
  RUST_REREAD,
  RUST_ROWS,
  RUST_SHELF,
  RUST_TYPESET,
  RUST_UNREAD,
  STATS_ALL_TIME,
  STATS_ROW_NAMES,
  STATS_SHELF,
  thumbRect,
  TIS_TITLE,
} from './finished-thumbnails.ts'
import {
  coverColumn,
  fadedFill,
  fadedRgb,
  pixelsIn,
  type Scheme,
  spineEdge,
  type Stamp,
  stampsOver,
  washedGrayRgb,
} from './finished.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, stopAndRemove, upNextPane } from './home.ts'
import { SET_UP_NEXT, sendIntent } from './intents.ts'
import { AXE_TAGS, coverImage, designComponentValue, rgbOf, SPINE_LABEL_STRIP } from './library.ts'
import { bookRow, LEARN_RUST, listTitles, sequence, sequenceUrl } from './sequences.ts'
import {
  finishedLink,
  finishedLinks,
  finishedList,
  labelsOf,
  statsAxeViolations,
  thumbnailLook,
  typesetLook,
} from './stats.ts'
import { near, OLIVE, PURPLE, type Rgb, rgbOf as tupleOf } from './tile-marks.ts'
import { count, pixelsAt } from './typeset-covers.ts'

/** The plate of a read typeset thumbnail, as Story 17.1 pins it (`stats-finished.spec.ts:136`). */
const PLATE = { left: 5, right: 5, top: 19, height: 18, background: SPINE_LABEL_STRIP, text: '' }

/** A Stats row's thumbnail `img` (the first one: a re-ink copy, if drawn, comes after it). */
function rowImage(row: Locator): Locator {
  return row.locator('img').first()
}

/** Every pixel near the four corners of `img` is `rgb` grayed and washed toward the theme's wall. */
async function expectWashed(img: Locator, rgb: Rgb, scheme: Scheme, label: string): Promise<void> {
  const gray = washedGrayRgb(rgb, scheme)
  for (const pixel of await pixelsAt(img, cornersOf(await ownRect(img)))) {
    expect(near(pixel, gray, 4), `${label} ${scheme}: ${pixel} is not ${gray}`).toBe(true)
  }
}

test.describe('Story 20.3 Finished thumbnails get the mini stamp (ATDD)', () => {
  test.use({ deviceScaleFactor: 2 })

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test("[P0] AC-1 a finished Up next Book's thumbnail, in the pane and in the empty card's suggestion, is gray, washed and mini-stamped with no re-ink; with no cover or a broken file it is the placeholder, stamped; paused at 40% it is re-inked to 40%; a never-finished one is as before", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, HOME_SHELF)
    try {
      await page.goto(`${server.url}/`)
      const pane = upNextPane(page)
      const dune = coverImage(pane, 'Dune')
      await coverLoaded(page, dune)
      const duneRect = await ownRect(dune)

      // The criterion: finished, not-started Dune's Up next thumbnail, clear of the stamp, is grayed and washed.
      const gray = washedGrayRgb(PORTRAIT_RGB, 'light')
      const [corner] = await pixelsAt(dune, cornersOf(duneRect).slice(0, 1))
      expect(near(corner!, gray, 4), `Up next Dune: ${corner} is not ${gray}`).toBe(true)

      // All four corners, the mini stamp, and no re-ink (not started); the pane still holds one named image.
      await expectWashed(dune, PORTRAIT_RGB, 'light', 'Up next Dune')
      await expectMiniStamped(dune, duneRect, 'Up next Dune')
      expect(measureFill(await coverColumn(dune, duneRect, 0.92), PORTRAIT_RGB).fillPx).toBe(0)
      await expect(pane.getByRole('img')).toHaveCount(1)

      // No cover, then a broken file: the 44×64 placeholder as before, mini-stamped, and no picture named.
      for (const [id, title] of [
        [GOOD_OMENS_ID, 'Good Omens'],
        [MIDDLEMARCH_ID, 'Middlemarch'],
      ] as const) {
        await sendIntent(page.request, server, SET_UP_NEXT, { bookId: id })
        await page.reload()
        await expect(pane.getByRole('link', { name: title, exact: true })).toBeVisible()
        await expectMiniPlaceholder(pane, `Up next ${title}`)
        await expect(coverImage(pane, title)).toHaveCount(0)
      }

      // Bleak House, finished and paused at 40%: full color up to 40% under the line, gray above, still stamped.
      await sendIntent(page.request, server, SET_UP_NEXT, { bookId: BLEAK_HOUSE_ID })
      await page.reload()
      const bleak = coverImage(pane, 'Bleak House')
      await coverLoaded(page, bleak)
      const bleakRect = await ownRect(bleak)
      const ratio = await ratioOf(page)
      // Read 92% across, where the turned mini stamp ends above the 40% line.
      const reink = measureFill(await coverColumn(bleak, bleakRect, 0.92), WIDE_RGB)
      expect(
        Math.abs(reink.fillPx / ratio + 1.5 - 0.4 * bleakRect.height),
        `fill ${reink.fillPx / ratio}`,
      ).toBeLessThanOrEqual(2)
      expect(reink.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(reink.linePx / ratio).toBeLessThanOrEqual(3)
      const [top] = await pixelsAt(bleak, cornersOf(bleakRect).slice(1, 2))
      expect(near(top!, washedGrayRgb(WIDE_RGB, 'light'), 4), `above the line: ${top}`).toBe(true)
      await expectMiniStamped(bleak, bleakRect, 'Up next Bleak House')
      await expect(pane.getByRole('img')).toHaveCount(1)

      // Kindred, never read: drawn as before.
      await sendIntent(page.request, server, SET_UP_NEXT, { bookId: KINDRED_ID })
      await page.reload()
      const kindred = coverImage(pane, 'Kindred')
      await coverLoaded(page, kindred)
      await expectAsIs(kindred, KINDRED_RGB, 'Up next Kindred')
    } finally {
      await stopAndRemove(server)
    }

    // No Main book: the empty card suggests finished Dune, gray, washed and mini-stamped, then broken Middlemarch, stamped.
    const noMain = await coverServer(page, testInfo, NO_MAIN_SHELF)
    try {
      await page.goto(`${noMain.url}/`)
      const card = mainBookCard(page)
      await expect(card.getByRole('heading', { name: 'No Main book.', exact: true })).toBeVisible()
      const dune = coverImage(card, 'Dune')
      await coverLoaded(page, dune)
      const duneRect = await ownRect(dune)
      await expectWashed(dune, PORTRAIT_RGB, 'light', 'suggestion Dune')
      await expectMiniStamped(dune, duneRect, 'suggestion Dune')
      expect(measureFill(await coverColumn(dune, duneRect, 0.92), PORTRAIT_RGB).fillPx).toBe(0)

      await sendIntent(page.request, noMain, SET_UP_NEXT, { bookId: MIDDLEMARCH_ID })
      await page.reload()
      await expect(card.getByText('Middlemarch', { exact: true })).toBeVisible()
      await expectMiniPlaceholder(card, 'suggestion Middlemarch')
      await expect(coverImage(card, 'Middlemarch')).toHaveCount(0)

      // Bleak House, finished and paused at 40%, suggested: full color up to 40% under the line, gray above, stamped.
      await sendIntent(page.request, noMain, SET_UP_NEXT, { bookId: BLEAK_HOUSE_ID })
      await page.reload()
      const bleak = coverImage(card, 'Bleak House')
      await coverLoaded(page, bleak)
      const bleakRect = await ownRect(bleak)
      const ratio = await ratioOf(page)
      // Read 92% across, where the turned mini stamp ends above the 40% line.
      const reink = measureFill(await coverColumn(bleak, bleakRect, 0.92), WIDE_RGB)
      expect(
        Math.abs(reink.fillPx / ratio + 1.5 - 0.4 * bleakRect.height),
        `suggestion fill ${reink.fillPx / ratio}`,
      ).toBeLessThanOrEqual(2)
      expect(reink.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(reink.linePx / ratio).toBeLessThanOrEqual(3)
      const [top] = await pixelsAt(bleak, cornersOf(bleakRect).slice(1, 2))
      expect(near(top!, washedGrayRgb(WIDE_RGB, 'light'), 4), `suggestion above the line: ${top}`).toBe(true)
      await expectMiniStamped(bleak, bleakRect, 'suggestion Bleak House')
    } finally {
      await stopAndRemove(noMain)
    }
  })

  test('[P0] AC-2 every Stats finished thumbnail carries the mini stamp: the picture gray and washed, a missing or failed cover the faded typeset cover with its plate full, and both rows of a re-read Book re-inked to its current 12%, in light and dark, with names unchanged', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, STATS_SHELF)
    try {
      const ratio = await ratioOf(page)
      const sizes: Record<string, { width: number; height: number }> = {}
      for (const scheme of ['light', 'dark'] as Scheme[]) {
        await page.emulateMedia({ colorScheme: scheme })
        await page.goto(`${server.url}${STATS_ALL_TIME}`)
        await expect(finishedLinks(page)).toHaveCount(5)
        const duneRow = finishedLink(page, 'Dune')
        const dune = rowImage(duneRow)
        await coverLoaded(page, dune)
        const duneRect = await ownRect(dune)

        // The criterion (light first): Dune's picture, clear of the stamp, is grayed and washed toward this theme's wall.
        const gray = washedGrayRgb(PORTRAIT_RGB, scheme)
        const [corner] = await pixelsAt(dune, cornersOf(duneRect).slice(0, 1))
        expect(near(corner!, gray, 4), `Stats Dune ${scheme}: ${corner} is not ${gray}`).toBe(true)

        await expectWashed(dune, PORTRAIT_RGB, scheme, 'Stats Dune')
        await expectMiniStamped(dune, duneRect, `Stats Dune ${scheme}`)
        sizes[scheme] = (await stampsOver(dune))[0]!.size

        // Good Omens (no cover) and Middlemarch (a broken file): the typeset cover, faded toward this wall, plate full, no text.
        for (const [title, hex] of [
          ['Good Omens', OLIVE.hex],
          ['Middlemarch', PURPLE.hex],
        ] as const) {
          const row = finishedLink(page, title)
          const faded = await fadedFill(page, hex, scheme)
          await expect.poll(async () => (await thumbnailLook(row)).background, `${title} ${scheme}`).toBe(faded)
          expect(await thumbnailLook(row), `${title} ${scheme}`).toMatchObject({
            width: 44,
            height: 64,
            image: false,
            plate: PLATE,
          })
          await expectMiniStamped(row, await thumbRect(row), `Stats ${title} ${scheme}`)
        }

        // Thinking in Systems' two rows, 2024's and 2025's finishes: each re-inked to the current Reading's 12%.
        const tisRows = finishedLink(page, TIS_TITLE)
        await expect(tisRows).toHaveCount(2)
        for (const n of [0, 1]) {
          const img = rowImage(tisRows.nth(n))
          await coverLoaded(page, img)
          const rect = await ownRect(img)
          const column = await coverColumn(img, rect, 0.12)
          const fill = measureFill(column, TIS_RGB, spineEdge(scheme === 'dark' ? 'spine-edge-dark' : 'spine-edge'))
          expect(Math.abs(fill.fillPx / ratio + 1.5 - 0.12 * rect.height), `TIS ${n} ${scheme}`).toBeLessThanOrEqual(2)
          expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
          expect(fill.linePx / ratio).toBeLessThanOrEqual(3)
          const above = column.pixels[column.pixels.length - 1 - fill.fillPx - fill.linePx - 4 * ratio]!
          expect(near(above, washedGrayRgb(TIS_RGB, scheme), 4), `TIS ${n} ${scheme} above: ${above}`).toBe(true)
          await expectMiniStamped(img, rect, `Stats TIS ${n} ${scheme}`)
        }

        // Names unchanged, and the thumbnail and its stamp add no image to any row.
        expect([...(await labelsOf(finishedLinks(page)))].sort()).toEqual([...STATS_ROW_NAMES].sort())
        await expect(finishedList(page).getByRole('img')).toHaveCount(0)
      }
      // The same mini stamp in both themes.
      expect(sizes.dark).toEqual(sizes.light)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P0] AC-3 Learn Rust's rows: a finished picture gray, washed and mini-stamped, a finished coverless Book the faded typeset cover stamped, a re-read one stamped and re-inked to 13%, and a never-finished one as before", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, RUST_SHELF)
    try {
      await page.goto(sequenceUrl(server, LEARN_RUST))
      await expect(listTitles(page)).toHaveText(RUST_ROWS.map((book) => book.title))
      const picture = bookRow(page, RUST_PICTURE.title).locator('img').first()
      await coverLoaded(page, picture)
      const pictureRect = await ownRect(picture)

      // The criterion: the first row's finished picture, clear of the stamp, is grayed and washed.
      const gray = washedGrayRgb(PORTRAIT_RGB, 'light')
      const [corner] = await pixelsAt(picture, cornersOf(pictureRect).slice(0, 1))
      expect(near(corner!, gray, 4), `first row: ${corner} is not ${gray}`).toBe(true)

      await expectWashed(picture, PORTRAIT_RGB, 'light', 'first row')
      await expectMiniStamped(picture, pictureRect, 'first row')

      // The second: the typeset cover, faded as a spine's, plate full, mini-stamped.
      const typeset = bookRow(page, RUST_TYPESET.title)
      expect(await thumbnailLook(typeset)).toMatchObject({
        width: 44,
        height: 64,
        background: await fadedFill(page, OLIVE.hex, 'light'),
        image: false,
        plate: PLATE,
      })
      await expectMiniStamped(typeset, await thumbRect(typeset), 'second row')

      // The third, re-read at 13%: full color below 13% under the line, gray above, stamped.
      const reread = bookRow(page, RUST_REREAD.title).locator('img').first()
      await coverLoaded(page, reread)
      const rereadRect = await ownRect(reread)
      const ratio = await ratioOf(page)
      const column = await coverColumn(reread, rereadRect, 0.12)
      const fill = measureFill(column, TIS_RGB)
      expect(
        Math.abs(fill.fillPx / ratio + 1.5 - 0.13 * rereadRect.height),
        `fill ${fill.fillPx / ratio}`,
      ).toBeLessThanOrEqual(2)
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      const above = column.pixels[column.pixels.length - 1 - fill.fillPx - fill.linePx - 4 * ratio]!
      expect(near(above, washedGrayRgb(TIS_RGB, 'light'), 4), `third row above: ${above}`).toBe(true)
      await expectMiniStamped(reread, rereadRect, 'third row')

      // The fourth, never finished: the unread typeset cover as before, with no stamp.
      const unread = bookRow(page, RUST_UNREAD.title)
      expect(await thumbnailLook(unread)).toMatchObject({
        width: 44,
        height: 64,
        background: SPINE_UNREAD_FILL,
        borderColor: SPINE_UNREAD_OUTLINE,
        image: false,
        plate: null,
      })
      expect(await stampsOver(unread)).toHaveLength(0)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-4 the mini stamp is drawn at the mini-* tokens: a 5.5px word with 0.06em spacing, its paper sized from the mini padding and rules, no halo, turned −12deg and centered, the same in both themes, its word kept inside the SVG', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, STATS_SHELF)
    try {
      const fontSize = designComponentValue('finished-stamp', 'mini-font-size')
      const spacing = Number.parseFloat(designComponentValue('finished-stamp', 'mini-letter-spacing'))
      const letterSpacing = `${Math.round(spacing * Number.parseFloat(fontSize) * 1000) / 1000}px`
      const seen: Stamp[] = []
      for (const scheme of ['light', 'dark'] as Scheme[]) {
        await page.emulateMedia({ colorScheme: scheme })
        await page.goto(`${server.url}${STATS_ALL_TIME}`)
        await expect(finishedLinks(page)).toHaveCount(5)
        const dune = rowImage(finishedLink(page, 'Dune'))
        await coverLoaded(page, dune)

        // The criterion (light first): the stamp's word is drawn at DESIGN.md's mini-font-size.
        await expect
          .poll(async () => (await stampsOver(dune)).map((stamp) => stamp.wordSize.fontSize), scheme)
          .toEqual([fontSize])

        const [stamp] = (await stampsOver(dune)) as [Stamp]
        seen.push(stamp)
        expect(stamp.wordSize.letterSpacing, scheme).toBe(letterSpacing)
        // An SVG with a numeric viewBox and the word's width fixed, so it scales as a whole and stays on its paper.
        expect(stamp.viewBox, scheme).toMatch(/^0 0 \d+(\.\d+)? \d+(\.\d+)?$/)
        expect(stamp.textLength, scheme).not.toBeNull()
        expect(stamp.wordInside, `${scheme}: the word inside the viewBox`).toBe(true)
        const [, , viewWidth, viewHeight] = stamp.viewBox!.split(' ').map(Number)
        expect(Math.abs(viewWidth! / viewHeight! - stamp.size.width / stamp.size.height)).toBeLessThanOrEqual(0.01)
        // The paper from the mini tokens (1px padding, 1px rules, 2px 2px 1px word padding), no halo, turned and centered.
        const paper = miniPaper(stamp)
        expect(Math.abs(stamp.size.width - paper.width), `${scheme}: width`).toBeLessThanOrEqual(0.5)
        expect(Math.abs(stamp.size.height - paper.height), `${scheme}: height`).toBeLessThanOrEqual(0.5)
        await expectMiniStamped(dune, await ownRect(dune), `mini ${scheme}`)
        // The navy word in the token's font, the same ink in both themes.
        expect(stamp.word.fill, scheme).toBe(rgbOf(designComponentValue('finished-stamp', 'ink')))
        expect(stamp.word.fontWeight, scheme).toBe(designComponentValue('finished-stamp', 'font-weight'))
      }
      // The same in both themes: one markup, one size.
      expect(seen[1]!.markup).toBe(seen[0]!.markup)
      expect(seen[1]!.size).toEqual(seen[0]!.size)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P1] AC-5 while a finished thumbnail's cover loads nothing is drawn over it, the gray and the mini stamp come with the cover in the same frame, and the img or the typeset box stays the outermost 44×64 filled element with the plate its first filled child", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, STATS_SHELF)
    try {
      const release = await holdCover(page, PORTRAIT)
      await page.goto(`${server.url}${STATS_ALL_TIME}`)
      await expect(finishedLinks(page)).toHaveCount(5)
      const duneRow = finishedLink(page, 'Dune')
      await expect(duneRow.locator('img')).toHaveCount(1)
      await recordTileFrames(page, 'Dune, ')
      // A few frames recorded while the file is held, so the cover's arrival is seen.
      await expect.poll(async () => (await tileFrames(page)).length).toBeGreaterThan(3)
      release()
      const dune = rowImage(duneRow)
      await coverLoaded(page, dune)
      await expect.poll(async () => (await tileFrames(page)).some((frame) => frame.shown)).toBe(true)
      const frames = await tileFrames(page)
      const first = frames.findIndex((frame) => frame.shown)

      // The criterion: in the first frame the held cover shows, the mini stamp is already drawn.
      expect(frames[first]!.stamp, `frame ${first}`).not.toBeNull()

      // Nothing over the thumbnail before, and the stamp never moves after.
      expect(frames.slice(0, first).filter((frame) => frame.stamp !== null)).toEqual([])
      for (const frame of frames.slice(first)) expect(frame.stamp).toEqual(frames[first]!.stamp)
      await expectWashed(dune, PORTRAIT_RGB, 'light', 'held Dune')

      // The img is still the outermost 44×64 filled element: the finished layer doesn't take the box's place.
      expect(await thumbnailLook(duneRow)).toMatchObject({
        width: 44,
        height: 64,
        image: true,
        background: 'rgba(0, 0, 0, 0)',
      })
      const tis = finishedLink(page, TIS_TITLE).first()
      await coverLoaded(page, rowImage(tis))
      expect(await thumbnailLook(tis)).toMatchObject({
        width: 44,
        height: 64,
        image: true,
        background: 'rgba(0, 0, 0, 0)',
      })

      // A typeset box stays the 44×64 filled element, faded, and its plate stays its first child, full strength.
      const goodOmens = finishedLink(page, 'Good Omens')
      await expect
        .poll(async () => (await thumbnailLook(goodOmens)).background)
        .toBe(await fadedFill(page, OLIVE.hex, 'light'))
      expect(await thumbnailLook(goodOmens)).toMatchObject({ image: false, plate: PLATE })
      expect((await typesetLook(goodOmens)).plate).toBe(SPINE_LABEL_STRIP)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P1] AC-6 under forced colors the mini stamp keeps its Canvas paper and CanvasText word, a picture keeps its gray and wash with a CanvasText re-ink line and its hairline, and a typeset thumbnail is Canvas with a CanvasText border and a Canvas plate', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, STATS_SHELF)
    try {
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
      await page.goto(`${server.url}${STATS_ALL_TIME}`)
      await expect(finishedLinks(page)).toHaveCount(5)
      const canvas = await systemColor(page, 'Canvas')
      const canvasText = await systemColor(page, 'CanvasText')
      const duneRow = finishedLink(page, 'Dune')
      const dune = rowImage(duneRow)
      await coverLoaded(page, dune)

      // The criterion: the mini stamp's word is CanvasText under forced colors.
      await expect.poll(async () => (await stampsOver(dune)).map((stamp) => stamp.word.fill)).toEqual([canvasText])

      // It opts out of forcing on the svg itself, and paints both Canvas paper and CanvasText.
      const [stamp] = (await stampsOver(dune)) as [Stamp]
      expect(stamp.forcedColorAdjust).toBe('none')
      const painted = await pixelsIn(dune, stamp.rect)
      expect(count(painted, tupleOf(canvas), 6), 'Canvas paper').toBeGreaterThan(MINI_NAVY)
      expect(count(painted, tupleOf(canvasText), 6), 'CanvasText rules and word').toBeGreaterThan(MINI_NAVY)

      // The picture keeps its gray and wash, and its hairline turns CanvasText.
      await expectWashed(dune, PORTRAIT_RGB, 'light', 'forced Dune')
      await expect(dune).toHaveCSS('border-top-color', canvasText)

      // The re-read picture: full color to 12% under a CanvasText re-ink line.
      const ratio = await ratioOf(page)
      const tis = rowImage(finishedLink(page, TIS_TITLE).first())
      await coverLoaded(page, tis)
      const tisRect = await ownRect(tis)
      const fill = measureFill(await coverColumn(tis, tisRect, 0.12), TIS_RGB, tupleOf(canvasText))
      expect(Math.abs(fill.fillPx / ratio + 1.5 - 0.12 * tisRect.height)).toBeLessThanOrEqual(2)
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)

      // Good Omens' typeset thumbnail: Canvas, a CanvasText border, a Canvas plate; and it is stamped.
      const goodOmens = finishedLink(page, 'Good Omens')
      await expect.poll(() => typesetLook(goodOmens)).toEqual({ background: canvas, border: canvasText, plate: canvas })
      expect((await stampsOver(goodOmens)).map((s) => [s.word.fill, s.forcedColorAdjust])).toEqual([
        [canvasText, 'none'],
      ])
    } finally {
      await stopAndRemove(server)
    }

    // Home's Up next thumbnail: the same CanvasText word.
    const home = await coverServer(page, testInfo, HOME_SHELF)
    try {
      await page.goto(`${home.url}/`)
      const canvasText = await systemColor(page, 'CanvasText')
      const dune = coverImage(upNextPane(page), 'Dune')
      await coverLoaded(page, dune)
      expect((await stampsOver(dune)).map((s) => [s.word.fill, s.forcedColorAdjust])).toEqual([[canvasText, 'none']])
    } finally {
      await stopAndRemove(home)
    }
  })

  test('[P1] AC-7 with stamped thumbnails on the Stats finished list and Home, axe finds nothing in either theme, the stamp adds no name or role, and nothing animates once loaded', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, STATS_SHELF)
    try {
      await page.goto(`${server.url}${STATS_ALL_TIME}`)
      await expect(finishedLinks(page)).toHaveCount(5)
      const dune = rowImage(finishedLink(page, 'Dune'))
      await coverLoaded(page, dune)

      // The criterion: the stamped thumbnails are shown for axe to check.
      await expect.poll(async () => (await stampsOver(dune)).length).toBe(1)

      for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme })
        await expect(finishedLinks(page)).toHaveCount(5)
        const violations = await statsAxeViolations(page)
        expect(violations.map(({ id, nodes }) => `stats ${colorScheme}: ${id} (${nodes.length})`)).toEqual([])
      }
      // No name or role from the stamp: the rows' names are the shipped ones, and no image shows in the list.
      expect([...(await labelsOf(finishedLinks(page)))].sort()).toEqual([...STATS_ROW_NAMES].sort())
      await expect(finishedList(page).getByRole('img')).toHaveCount(0)
      expect(await finishedList(page).evaluate((list) => list.getAnimations({ subtree: true }).length)).toBe(0)
    } finally {
      await stopAndRemove(server)
    }

    const home = await coverServer(page, testInfo, HOME_SHELF)
    try {
      await page.goto(`${home.url}/`)
      const pane = upNextPane(page)
      const dune = coverImage(pane, 'Dune')
      await coverLoaded(page, dune)
      expect(await stampsOver(dune)).toHaveLength(1)
      for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme })
        await expect(dune).toBeVisible()
        const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
        expect(violations.map(({ id, nodes }) => `home ${colorScheme}: ${id} (${nodes.length})`)).toEqual([])
      }
      // The pane's one image is still "Cover of Dune", and nothing in it animates.
      await expect(pane.getByRole('img')).toHaveCount(1)
      await expect(pane.getByRole('img', { name: 'Cover of Dune', exact: true })).toHaveCount(1)
      expect(await pane.evaluate((region) => region.getAnimations({ subtree: true }).length)).toBe(0)
    } finally {
      await stopAndRemove(home)
    }
  })

  test('[P2] AC-8 the existing leaves the Epic 20 gate names for Story 20.3 pin the faded typeset thumbnails, not the exact spine colors', async () => {
    const stats = readFileSync(path.join(E2E, 'stats-finished.spec.ts'), 'utf8')
    const sequences = readFileSync(path.join(E2E, 'sequences-follow-ups.spec.ts'), 'utf8')

    // The criterion: stats-finished.spec.ts:136 no longer pins Dune's typeset thumbnail in its exact DUNE_SPINE.
    expect(stats).not.toContain('background: rgbOf(DUNE_SPINE)')

    // Nor Piranesi's in its exact PIRANESI_SPINE, nor the comment that says "exact spine color".
    expect(stats).not.toContain('.toBe(rgbOf(PIRANESI_SPINE))')
    expect(stats).not.toContain('in its exact spine color')
    // sequences-follow-ups.spec.ts:551 no longer pins GROUND's in its exact #749076.
    expect(sequences).not.toContain("background: rgbOf('#749076')")
  })

  test('[P1] a re-read typeset thumbnail is its full color from the bottom to its level under the line, faded above, with its plate first and full strength, and one mini stamp', async ({
    page,
  }, testInfo) => {
    // Good Omens (no cover), finished, then re-read and paused at p.99 of 330: 30%. And
    // Ownership by Example (no cover), re-read at p.266 of 380: 70%, so its re-ink passes under the plate.
    const reread = {
      ...GOOD_OMENS,
      readings: [...finished(330), { startDate: '2026-10-01', currentPage: 99, pausedAt: '2026-10-10' }],
    }
    const high = {
      ...RUST_TYPESET,
      readings: [...finished(380), { startDate: '2026-10-01', currentPage: 266, pausedAt: '2026-10-10' }],
    }
    const server = await coverServer(page, testInfo, { books: [reread, high] })
    try {
      await page.goto(`${server.url}${STATS_ALL_TIME}`)
      await expect(finishedLinks(page)).toHaveCount(2)
      const row = finishedLink(page, 'Good Omens')
      const rect = await thumbRect(row)
      const ratio = await ratioOf(page)

      // The criterion: from the bottom up to 30%, the full olive under the spine-edge line (read clear of the plate and stamp).
      const column = await coverColumn(row, rect, 0.06)
      const fill = measureFill(column, OLIVE.rgb, spineEdge('spine-edge'))
      expect(
        Math.abs(fill.fillPx / ratio + 1.5 - 0.3 * rect.height),
        `fill ${fill.fillPx / ratio}`,
      ).toBeLessThanOrEqual(2)
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(fill.linePx / ratio).toBeLessThanOrEqual(3)

      // Above the line, the fill is faded toward the wall.
      const above = column.pixels[column.pixels.length - 1 - fill.fillPx - fill.linePx - Math.round(4 * ratio)]!
      expect(near(above, fadedRgb(OLIVE.hex, 'light'), 4), `above: ${above}`).toBe(true)

      // The typeset box is still the faded 44×64 box, its plate the first child at full strength, and it is stamped once.
      expect(await thumbnailLook(row)).toMatchObject({
        width: 44,
        height: 64,
        background: await fadedFill(page, OLIVE.hex, 'light'),
        image: false,
        plate: PLATE,
      })
      expect((await typesetLook(row)).plate).toBe(SPINE_LABEL_STRIP)
      await expectMiniStamped(row, rect, 'Stats re-read Good Omens')

      // At 70% the re-ink reaches above the plate (19px to 37px down), and the plate is drawn over it: full
      // olive beside the plate, the plate's own color on it (both read left of center, clear of the stamp).
      const highRow = finishedLink(page, RUST_TYPESET.title)
      const highRect = await thumbRect(highRow)
      const [beside, ...onPlate] = await pixelsAt(highRow, [
        [highRect.x + 3, highRect.y + 25],
        [highRect.x + 7, highRect.y + 21],
        [highRect.x + 8, highRect.y + 24],
        [highRect.x + 9, highRect.y + 27],
      ])
      expect(near(beside!, OLIVE.rgb, 4), `beside the plate: ${beside}`).toBe(true)
      for (const pixel of onPlate) {
        expect(near(pixel, tupleOf(SPINE_LABEL_STRIP), 4), `on the plate: ${pixel}`).toBe(true)
      }
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P1] a finished re-read short, wide picture's thumbnail is grayed, washed, re-inked and stamped over the visible picture only, and a never-finished picture's thumbnail is as before", async ({
    page,
  }, testInfo) => {
    // Bleak House (120×80, WIDE_COVER), finished, then re-read and paused at p.66 of 330: 20%. At 40% the
    // line would lie under the mini stamp, centered on the 28px-tall picture; at 20% it is read below it.
    // Kindred (120×180), never read.
    const wide = {
      ...BLEAK_HOUSE,
      readings: [...finished(330), { startDate: '2026-09-20', currentPage: 66, pausedAt: '2026-10-05' }],
    }
    const books = [wide, KINDRED]
    const server = await coverServer(page, testInfo, { books, sequences: [sequence(LEARN_RUST, 'Learn Rust', books)] })
    try {
      await page.goto(sequenceUrl(server, LEARN_RUST))
      await expect(listTitles(page)).toHaveText(books.map((book) => book.title))
      const img = bookRow(page, BLEAK_HOUSE.title).locator('img').first()
      await coverLoaded(page, img)
      const ratio = await ratioOf(page)

      // The visible picture: 120×80 contained at the bottom center of the img's content box, relative to the img.
      const box = await img.evaluate((node) => ({
        left: node.clientLeft,
        top: node.clientTop,
        width: node.clientWidth,
        height: node.clientHeight,
      }))
      const scale = Math.min(box.width / 120, box.height / 80)
      const visible = {
        x: box.left + (box.width - 120 * scale) / 2,
        y: box.top + box.height - 80 * scale,
        width: 120 * scale,
        height: 80 * scale,
      }

      // The criterion: the stamp is centered on the visible picture, not on the 44×64 box.
      await expectMiniStamped(img, visible, 'Bleak House')

      // The re-ink: full color from the visible picture's bottom up to 20% of its height, under the line
      // (read right of center, below the stamp), and the picture grayed and washed above (left, above the stamp).
      const fill = measureFill(await coverColumn(img, visible, 0.88), WIDE_RGB)
      expect(
        Math.abs(fill.fillPx / ratio + 1.5 - 0.2 * visible.height),
        `fill ${fill.fillPx / ratio}`,
      ).toBeLessThanOrEqual(2)
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(fill.linePx / ratio).toBeLessThanOrEqual(3)
      const [above] = await pixelsAt(img, [[visible.x + visible.width * 0.12, visible.y + 2]])
      expect(near(above!, washedGrayRgb(WIDE_RGB, 'light'), 4), `above: ${above}`).toBe(true)

      // The empty part of the box above the picture is neither washed nor stamped: the row's own background.
      const background = tupleOf(
        await img.evaluate((node) => {
          for (let el = node.parentElement; el; el = el.parentElement) {
            const color = getComputedStyle(el).backgroundColor
            if (color !== 'rgba(0, 0, 0, 0)') return color
          }
          return getComputedStyle(document.body).backgroundColor
        }),
      )
      const empty = await pixelsIn(img, { x: 4, y: 4, width: 36, height: visible.y - 6 })
      expect(empty.length).toBeGreaterThan(0)
      for (const pixel of empty) {
        expect(near(pixel, background, 2), `empty part: ${pixel} is not ${background}`).toBe(true)
      }

      // Kindred, never finished: its picture as before, and nothing stamped on its row.
      const kindredRow = bookRow(page, KINDRED.title)
      const kindred = kindredRow.locator('img').first()
      await coverLoaded(page, kindred)
      await expectAsIs(kindred, KINDRED_RGB, 'Kindred')
      expect(await stampsOver(kindredRow)).toHaveLength(0)
    } finally {
      await stopAndRemove(server)
    }
  })
})
