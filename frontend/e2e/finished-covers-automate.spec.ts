// Story 20.2 Finished covers go gray and stamped: test automation after the
// story was done, beside the ATDD leaves in finished-covers.spec.ts. It covers
// what the review left for automation: a re-read at 100% keeps its reink-line
// inside the visible cover (V2), the stamp's word paints on its own, apart
// from its rules (B5), the word sits inside the inner rule (B6), and the
// stamp's paper halo. It also covers the green-phase gaps: the re-ink in dark,
// `Cover` at `thumb` while loading and with a broken file, a re-read Main book
// with no picture, and Home's re-ink line under forced colors. The re-ink
// copy arriving with the gray (B3) has no leaf: a frame callback can't see a
// copy that lands a frame late (automation-summary.md, Step 4).
//
// As in the ATDD leaves, the look is read from pixels at device scale 2 and
// the stamp is found by its word (`stampsOver`); the seeds and shared checks
// are finished-covers.ts's.

import { finished, measureFill } from './bookcase.ts'
import { systemColor } from './dev-mode.ts'
import { twoFrames } from './finish-moment.ts'
import {
  coverColumn,
  fadedRgb,
  pixelsIn,
  spineEdge,
  type Stamp,
  stampInk,
  stampsOver,
  washedGrayRgb,
  wordInk,
} from './finished.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, sizeOf, stopAndRemove, upNextPane } from './home.ts'
import { coverImage, SURFACE_INSET } from './library.ts'
import { lookOf, near, OLIVE, PURPLE, rgbOf as tupleOf, SPINE_LABEL_STRIP } from './tile-marks.ts'
import { BROKEN_COVER, openTiles, tileItemStarting, tileLinks } from './tiles.ts'
import { boxFacts, count, pixelsAt } from './typeset-covers.ts'
import {
  centerOf,
  COVER_SHELF,
  coverLoaded,
  cornersOf,
  coverServer,
  DUNE,
  DUNE_ID,
  EMMA,
  EMMA_ID,
  expectStampedPlaceholder,
  GOOD_OMENS,
  holdCover,
  KINDRED,
  KINDRED_COVER,
  KINDRED_ID,
  MIDDLEMARCH,
  ownRect,
  PORTRAIT_RGB,
  ratioOf,
  REREAD_SHELF,
  stampTurn,
  SYSTEMS_SHELF,
  TIS_RGB,
} from './finished-covers.ts'

/** Home with Emma as the Main book and Kindred, with a picture, Up next. */
const UP_NEXT_SHELF = { mainBookId: EMMA_ID, upNextBookId: KINDRED_ID, books: [KINDRED, EMMA] }

test.describe('Story 20.2 Finished covers go gray and stamped (automate)', () => {
  test.use({ deviceScaleFactor: 2 })

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test('[P2] AC-2 a re-read at 100% keeps its reink-line inside the visible cover: the picture’s top 2px and the typeset box’s top rows inside its border', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, {
      mainBookId: DUNE_ID,
      books: [
        { ...DUNE, readings: [...finished(330), { startDate: '2026-10-11', currentPage: 330 }] },
        {
          ...GOOD_OMENS,
          readings: [...finished(330), { startDate: '2026-09-20', currentPage: 330, pausedAt: '2026-10-05' }],
        },
      ],
    })
    try {
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(2)
      const edge = spineEdge('spine-edge')

      // Without the `min(var(--reink-level), 100% - 2px)` clamp the picture's line would sit in the 2px above the
      // cover, outside it, and the typeset line would be clipped away by the box's `overflow: hidden`.
      const dune = tileItemStarting(page, 'Dune by ')
      const { cover } = await lookOf(dune)
      const xs = [0.25, 0.5, 0.75].map((share) => cover.x + cover.width * share)

      // The criterion: the picture's top 2 CSS px, inside the visible cover, are the line.
      const line = await pixelsAt(
        dune,
        xs.flatMap((x) => [0.25, 0.75, 1.25, 1.75].map((dy): [number, number] => [x, cover.y + dy])),
      )
      for (const pixel of line) expect(near(pixel, edge, 6), `Dune's top 2px: ${pixel}`).toBe(true)

      // Just above the cover's top edge, outside it, no line; below the line, the full picture.
      const above = await pixelsAt(
        dune,
        xs.map((x): [number, number] => [x, cover.y - 0.25]),
      )
      for (const pixel of above) expect(near(pixel, edge, 24), `above Dune's cover: ${pixel}`).toBe(false)
      const below = await pixelsAt(
        dune,
        xs.map((x): [number, number] => [x, cover.y + 4]),
      )
      for (const pixel of below) expect(near(pixel, PORTRAIT_RGB, 4), `below Dune's line: ${pixel}`).toBe(true)

      // Good Omens, typeset: the rows just inside its 1px border at the top, across its middle (above the plate, clear
      // of the 4px rounded corners), are the line; and 3px in from its left edge (clear of the plate and the stamp)
      // everything below them is full olive.
      const goodOmens = tileItemStarting(page, 'Good Omens by ')
      const { box } = await boxFacts(goodOmens)
      const x = box.x + box.width / 2
      const rows = await pixelsAt(
        goodOmens,
        [1.25, 1.75, 2.25, 2.75].map((dy): [number, number] => [x, box.y + dy]),
      )
      for (const pixel of rows) expect(near(pixel, edge, 6), `Good Omens' top rows: ${pixel}`).toBe(true)
      const column = await coverColumn(goodOmens, box, 3 / box.width, 3.5)
      expect(measureFill(column, OLIVE.rgb, edge).fillPx, 'full olive below the line').toBe(column.pixels.length)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P2] AC-9 the stamp's word paints on its own, apart from its rules: navy in light, CanvasText under forced colors", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(6)
      const dune = tileItemStarting(page, 'Dune by ')

      // The criterion: hiding the word alone takes away its navy, which the rules (2px and 1px, kept) can't stand in for.
      expect(await wordInk(dune, stampInk(), 12), 'the navy word').toBeGreaterThan(80)

      // Under forced colors the word is CanvasText, and it paints too.
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
      const canvasText = await systemColor(page, 'CanvasText')
      await expect.poll(async () => (await stampsOver(dune)).map((stamp) => stamp.word.fill)).toEqual([canvasText])
      await twoFrames(page)
      expect(await wordInk(dune, tupleOf(canvasText), 6), 'the CanvasText word').toBeGreaterThan(80)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P3] AC-8 the stamp's word sits inside its inner rule, centered on the stamp's viewBox", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(6)
      const stamp = tileItemStarting(page, 'Dune by ').locator('svg', { hasText: 'FINISHED' })
      await expect(stamp).toHaveCount(1)
      const { view, rules, word } = await stamp.evaluate((node) => {
        const svg = node as SVGSVGElement
        const viewBox = svg.viewBox.baseVal
        const box = svg.querySelector('text')!.getBBox()
        return {
          view: { x: viewBox.x, y: viewBox.y, width: viewBox.width, height: viewBox.height },
          // The rules: the rects that set a stroke width (the paper sets none).
          rules: Array.from(svg.querySelectorAll('rect'))
            .filter((rect) => rect.hasAttribute('stroke-width'))
            .map((rect) => ({
              x: rect.x.baseVal.value,
              y: rect.y.baseVal.value,
              width: rect.width.baseVal.value,
              height: rect.height.baseVal.value,
              stroke: Number(rect.getAttribute('stroke-width')),
            })),
          word: { x: box.x, y: box.y, width: box.width, height: box.height },
        }
      })

      // The inner rule's inner edge, from its attributes: the innermost rule, half its stroke in from its outline.
      expect(rules).toHaveLength(2)
      const inner = rules.reduce((a, b) => (b.x > a.x ? b : a))
      const half = inner.stroke / 2
      const left = inner.x + half
      const top = inner.y + half
      const right = inner.x + inner.width - half
      const bottom = inner.y + inner.height - half

      // The criterion: the word's box lies inside the inner rule.
      expect(word.width, 'the word has a box').toBeGreaterThan(0)
      expect(word.x, `word left ${word.x}`).toBeGreaterThanOrEqual(left)
      expect(word.y, `word top ${word.y}`).toBeGreaterThanOrEqual(top)
      expect(word.x + word.width, `word right ${word.x + word.width}`).toBeLessThanOrEqual(right)
      expect(word.y + word.height, `word bottom ${word.y + word.height}`).toBeLessThanOrEqual(bottom)

      // Centered across the stamp, to half a pixel.
      expect(Math.abs(word.x + word.width / 2 - (view.x + view.width / 2))).toBeLessThanOrEqual(0.5)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P3] AC-1 the stamp's 1.5px paper halo paints just outside its turned paper, with the washed gray beyond it", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, { books: [DUNE] })
    try {
      await page.goto(`${server.url}/book/${DUNE_ID}`)
      const dune = coverImage(page.getByRole('main'), 'Dune')
      await coverLoaded(page, dune)
      const [stamp] = (await stampsOver(dune)) as [Stamp]
      const [width, height] = await page
        .getByRole('main')
        .locator('svg', { hasText: 'FINISHED' })
        .evaluate((svg): [number, number] => [Number(svg.getAttribute('width')), Number(svg.getAttribute('height'))])

      // The paper is `width`×`height`, turned about its center (the bounding rectangle's) by DESIGN.md's turn: a CSS
      // rotate, y down, so a point (u, v) from the center lands at (u cos t − v sin t, u sin t + v cos t).
      const [cx, cy] = centerOf(stamp.rect)
      const turn = (stampTurn() * Math.PI) / 180
      const outside = (distance: number): [number, number][] =>
        (
          [
            [0, -(height / 2 + distance)],
            [0, height / 2 + distance],
            [-(width / 2 + distance), 0],
            [width / 2 + distance, 0],
          ] as [number, number][]
        ).map(([u, v]) => [cx + u * Math.cos(turn) - v * Math.sin(turn), cy + u * Math.sin(turn) + v * Math.cos(turn)])

      // The criterion: 0.75px outside the middle of each of the paper's edges, the halo's spine-label-strip paper.
      for (const pixel of await pixelsAt(dune, outside(0.75))) {
        expect(near(pixel, SPINE_LABEL_STRIP, 20), `halo: ${pixel}`).toBe(true)
      }

      // 4px out, past the halo, the cover's washed gray.
      for (const pixel of await pixelsAt(dune, outside(4))) {
        expect(near(pixel, washedGrayRgb(PORTRAIT_RGB, 'light'), 4), `beyond the halo: ${pixel}`).toBe(true)
      }
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-2 in dark a re-read shows its full picture or color up to its percentage under the dark reink-line, washed or faded toward the dark wall above', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, REREAD_SHELF)
    try {
      await page.emulateMedia({ colorScheme: 'dark' })
      await openTiles(page, server.url, { covers: true })
      await expect(tileLinks(page)).toHaveCount(3)
      const ratio = await ratioOf(page)
      const edge = spineEdge('spine-edge-dark')
      const dune = tileItemStarting(page, 'Dune by ')
      const duneLook = await lookOf(dune)
      const column = await coverColumn(dune, duneLook.cover, 0.12)
      const picture = measureFill(column, PORTRAIT_RGB, edge)

      // The criterion: Dune's full picture reaches 12% of the visible cover, under the dark spine-edge line.
      expect(Math.abs(picture.fillPx / ratio + 1.5 - 0.12 * duneLook.cover.height)).toBeLessThanOrEqual(3)
      expect(picture.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(picture.linePx / ratio).toBeLessThanOrEqual(3)

      // Above the line, the gray washed toward the dark wall, not the light one.
      const aboveLine = column.pixels[column.pixels.length - 1 - picture.fillPx - picture.linePx - 4 * ratio]!
      expect(near(aboveLine, washedGrayRgb(PORTRAIT_RGB, 'dark'), 4), `above the line: ${aboveLine}`).toBe(true)
      expect(near(aboveLine, washedGrayRgb(PORTRAIT_RGB, 'light'), 4)).toBe(false)

      // Good Omens, typeset, paused at 40%, read 3px in from its left edge: full olive, the line, faded toward the
      // dark wall above.
      const goodOmens = tileItemStarting(page, 'Good Omens by ')
      const { box } = await boxFacts(goodOmens)
      const typesetColumn = await coverColumn(goodOmens, box, 3 / box.width)
      const typeset = measureFill(typesetColumn, OLIVE.rgb, edge)
      expect(Math.abs(typeset.fillPx / ratio + 1.5 - 0.4 * box.height)).toBeLessThanOrEqual(3)
      expect(typeset.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(typeset.linePx / ratio).toBeLessThanOrEqual(3)
      const aboveTypeset =
        typesetColumn.pixels[typesetColumn.pixels.length - 1 - typeset.fillPx - typeset.linePx - 4 * ratio]!
      expect(near(aboveTypeset, fadedRgb(OLIVE.hex, 'dark'), 4), `above: ${aboveTypeset}`).toBe(true)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-5 an Up next thumbnail keeps its named 44×64 img while its picture loads, and a broken file falls back to the 44×64 No cover placeholder', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, UP_NEXT_SHELF)
    try {
      const release = await holdCover(page, KINDRED_COVER)
      await page.goto(`${server.url}/`)
      const pane = upNextPane(page)
      const thumb = coverImage(pane, 'Kindred')

      // The criterion: while the file is held, the img is there, named and 44×64, with no placeholder.
      await expect(thumb).toBeVisible()
      expect(await thumb.evaluate((img) => (img as HTMLImageElement).complete), 'still loading').toBe(false)
      expect(await sizeOf(thumb)).toEqual({ width: 44, height: 64 })
      await expect(pane.getByRole('img', { name: 'No cover', exact: true })).toHaveCount(0)

      // Loaded: the same img, the same size.
      release()
      await coverLoaded(page, thumb)
      expect(await sizeOf(thumb)).toEqual({ width: 44, height: 64 })
    } finally {
      await stopAndRemove(server)
    }

    // Kindred's file isn't an image: the 44×64 placeholder, and no img named for it.
    const broken = await coverServer(page, testInfo, {
      ...UP_NEXT_SHELF,
      books: [{ ...KINDRED, coverFile: BROKEN_COVER }, EMMA],
    })
    try {
      await page.goto(`${broken.url}/`)
      const pane = upNextPane(page)
      const placeholder = pane.getByRole('img', { name: 'No cover', exact: true })
      await expect(placeholder).toBeVisible()
      expect(await sizeOf(placeholder)).toEqual({ width: 44, height: 64 })
      await expect(coverImage(pane, 'Kindred')).toHaveCount(0)
    } finally {
      await stopAndRemove(broken)
    }
  })

  test('[P2] AC-6 a re-read Main book at 40% with no cover, or with a broken file, shows the stamped placeholder with no re-ink', async ({
    page,
  }, testInfo) => {
    for (const [book, spine] of [
      [GOOD_OMENS, OLIVE.rgb],
      [MIDDLEMARCH, PURPLE.rgb],
    ] as const) {
      const server = await coverServer(page, testInfo, {
        mainBookId: book.id,
        books: [{ ...book, readings: [...finished(330), { startDate: '2026-10-11', currentPage: 132 }] }],
      })
      try {
        await page.goto(`${server.url}/`)
        const card = mainBookCard(page)

        // The criterion: the placeholder as before, stamped.
        await expectStampedPlaceholder(card, `card ${book.title}`)

        // No re-ink: its lower part, below the stamp, is surface-inset, never the Book's spine color or a line.
        const placeholder = card.getByRole('img', { name: 'No cover', exact: true })
        const rect = await ownRect(placeholder)
        const points = [0.65, 0.75, 0.85, 0.95].flatMap((y) =>
          [0.12, 0.3, 0.5, 0.7, 0.88].map((x): [number, number] => [rect.width * x, rect.height * y]),
        )
        for (const pixel of await pixelsAt(placeholder, points)) {
          expect(near(pixel, tupleOf(SURFACE_INSET), 3), `${book.title} lower part: ${pixel}`).toBe(true)
          expect(near(pixel, spine, 40), `${book.title} spine color: ${pixel}`).toBe(false)
        }
      } finally {
        await stopAndRemove(server)
      }
    }
  })

  // Added by the Epic 20 trace (retro item 138): AC-1 keeps a finished picture's hairline, which coverColumn
  // steps over and no leaf read, and AC-9 names Book detail, whose re-ink line no leaf read under forced colors.
  test("[P0] AC-1 a finished tile's picture keeps its 1px line hairline, grayed and washed with the cover, in light and dark", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, COVER_SHELF)
    try {
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: scheme })
        await openTiles(page, server.url, { covers: true })
        await expect(tileLinks(page)).toHaveCount(6)
        const dune = tileItemStarting(page, 'Dune by ')
        const kindred = tileItemStarting(page, 'Kindred by ')
        const borderOf = (item: typeof dune) =>
          item.locator('img').evaluate((img) => {
            const style = getComputedStyle(img)
            return [style.borderTopStyle, style.borderTopWidth, style.borderTopColor]
          })
        // The same hairline as a never-finished tile's.
        const border = await borderOf(dune)
        expect(border, scheme).toEqual(await borderOf(kindred))
        expect(border.slice(0, 2), scheme).toEqual(['solid', '1px'])

        // The criterion: it is drawn, under the gray and the wash, set apart from the picture inside it.
        const cover = (await lookOf(dune)).cover
        const [edge, inside] = await pixelsAt(dune, [
          [cover.x + 0.5, cover.y + cover.height * 0.85],
          [cover.x + 3, cover.y + cover.height * 0.85],
        ])
        const line = washedGrayRgb(tupleOf(border[2]!), scheme)
        expect(near(edge!, line, 6), `${scheme} hairline: ${edge} is not ${line}`).toBe(true)
        expect(near(inside!, washedGrayRgb(PORTRAIT_RGB, scheme), 4), `${scheme} inside: ${inside}`).toBe(true)
      }
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P1] AC-9 under forced colors Book detail's re-ink line is CanvasText above the full picture at 12%, gray and washed above it, and the stamp paints its Canvas paper and CanvasText word", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, REREAD_SHELF)
    try {
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
      await page.goto(`${server.url}/book/${DUNE_ID}`)
      const canvas = tupleOf(await systemColor(page, 'Canvas'))
      const canvasText = tupleOf(await systemColor(page, 'CanvasText'))
      const cover = coverImage(page.getByRole('main'), 'Dune')
      await coverLoaded(page, cover)
      const ratio = await ratioOf(page)
      const rect = await ownRect(cover)
      const fill = measureFill(await coverColumn(cover, rect, 0.12), PORTRAIT_RGB, canvasText)

      // The criterion: the full picture reaches 12% of Book detail's cover, then a CanvasText line.
      expect(Math.abs(fill.fillPx / ratio + 1.5 - 0.12 * rect.height)).toBeLessThanOrEqual(3)
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(fill.linePx / ratio).toBeLessThanOrEqual(3)

      // Above it the gray and the wash stay as drawn.
      const [corner] = await pixelsAt(cover, cornersOf(rect).slice(0, 1))
      expect(near(corner!, washedGrayRgb(PORTRAIT_RGB, 'light'), 4), `forced gray: ${corner}`).toBe(true)

      // The stamp paints there too: Canvas paper and the CanvasText word.
      const [stamp] = (await stampsOver(cover)) as [Stamp]
      const painted = await pixelsIn(cover, stamp.rect)
      expect(count(painted, canvas, 6), 'Canvas paper').toBeGreaterThan(50)
      expect(count(painted, canvasText, 6), 'CanvasText word').toBeGreaterThan(50)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P2] AC-9 under forced colors the Main book card's re-ink line is CanvasText above the full picture at 40%", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, SYSTEMS_SHELF)
    try {
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
      await page.goto(`${server.url}/`)
      const canvasText = tupleOf(await systemColor(page, 'CanvasText'))
      const cover = coverImage(mainBookCard(page), 'Thinking in Systems')
      await coverLoaded(page, cover)
      const ratio = await ratioOf(page)
      const rect = await ownRect(cover)
      const column = await coverColumn(cover, rect, 0.12)
      const fill = measureFill(column, TIS_RGB, canvasText)

      // The criterion: the full picture reaches 40% of the card cover, from its bottom edge.
      expect(Math.abs(fill.fillPx / ratio + 1.5 - 0.4 * rect.height)).toBeLessThanOrEqual(3)

      // Then a CanvasText line, not spine-edge.
      expect(fill.linePx / ratio).toBeGreaterThanOrEqual(1.5)
      expect(fill.linePx / ratio).toBeLessThanOrEqual(3)
    } finally {
      await stopAndRemove(server)
    }
  })
})
