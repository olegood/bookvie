// Story 20.3 Finished thumbnails get the mini stamp: test automation after the
// story was done, beside the ATDD leaves in finished-thumbnails.spec.ts. It
// covers what the review left for automation: a coverless thumbnail re-read
// at 100% keeps its reink-line inside the typeset box (CoverThumb's `.reink`
// clamp, deferred V2). It also covers the green-phase gaps: axe and the rows'
// images on a sequence page with stamped thumbnails, the mini stamp's markup
// being one in every host (`Cover` at `thumb` and `CoverThumb`), the mini
// stamp's word painting on its own apart from its rules, and a held Up next
// picture drawing nothing, not even its gray, until it loads.
//
// As in the ATDD leaves, the look is read from pixels at device scale 2 and
// the stamp is found by its word (`stampsOver`); the seeds and shared checks
// are finished-thumbnails.ts's and finished-covers.ts's.

import AxeBuilder from '@axe-core/playwright'
import { finished } from './bookcase.ts'
import { systemColor } from './dev-mode.ts'
import { twoFrames } from './finish-moment.ts'
import {
  coverLoaded,
  coverServer,
  DUNE_ID,
  expectAsIs,
  GOOD_OMENS_ID,
  holdCover,
  KINDRED_ID,
  KINDRED_RGB,
  ownRect,
  PORTRAIT,
} from './finished-covers.ts'
import {
  expectMiniPlaceholder,
  expectMiniStamped,
  GOOD_OMENS,
  HOME_SHELF,
  NO_MAIN_SHELF,
  RUST_PICTURE,
  RUST_REREAD,
  RUST_ROWS,
  RUST_SHELF,
  STATS_ALL_TIME,
  STATS_SHELF,
  thumbRect,
} from './finished-thumbnails.ts'
import { spineEdge, stampInk, stampsOver, wordInk } from './finished.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, sizeOf, stopAndRemove, upNextPane } from './home.ts'
import { SET_UP_NEXT, sendIntent } from './intents.ts'
import { AXE_TAGS, coverImage, designComponentValue, holdRoute } from './library.ts'
import { bookList, bookRow, LEARN_RUST, listTitles, sequenceUrl } from './sequences.ts'
import { finishedLink, finishedLinks, finishedList, statsAxeViolations } from './stats.ts'
import { near, OLIVE, rgbOf as tupleOf } from './tile-marks.ts'
import { pixelsAt } from './typeset-covers.ts'

/**
 * The mini stamp's word paints more than this many CSS pixels of its own ink
 * (navy in light, CanvasText under forced colors) at device scale 2, on a
 * Stats row, apart from its rules. Measured in Story 20.3's automate run: 29
 * in both on macOS, against 0 for a word that doesn't paint. Linux Chromium
 * antialiases the tiny word into fewer pixels that near: 13 navy and 9 to 11
 * CanvasText (Epic 20 retro item 139), so the floor sits well clear of 0.
 */
const MINI_WORD_INK = 4

test.describe('Story 20.3 Finished thumbnails get the mini stamp (automate)', () => {
  test.use({ deviceScaleFactor: 2 })

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 1280, height: 900 })
  })

  test('[P2] AC-2 a coverless thumbnail re-read at 100% keeps its reink-line inside the typeset box: its top rows inside the border are the line, and everything below them is the full spine color', async ({
    page,
  }, testInfo) => {
    // Good Omens (no cover, OLIVE), finished, then re-read and paused at its last page: 100%.
    const reread = {
      ...GOOD_OMENS,
      readings: [...finished(330), { startDate: '2026-10-01', currentPage: 330, pausedAt: '2026-10-10' }],
    }
    const server = await coverServer(page, testInfo, { books: [reread] })
    try {
      await page.goto(`${server.url}${STATS_ALL_TIME}`)
      await expect(finishedLinks(page)).toHaveCount(1)
      const row = finishedLink(page, 'Good Omens')
      await expect.poll(async () => (await stampsOver(row)).length).toBe(1)
      const [stamp] = await stampsOver(row)
      const box = await thumbRect(row)
      const edge = spineEdge('spine-edge')

      // Without the `min(var(--reink-level), 100% - 2px)` clamp, the re-ink (its 2px line on top) would be as tall as
      // the box's content, so its line would sit across the 1px border and be clipped away by the box's
      // `overflow: hidden`, with full olive in its place.

      // The criterion: the rows just inside the 1px top border, across the box's middle (above the plate and the
      // stamp, clear of the 4px rounded corners), are the line.
      const xs = [0.25, 0.5, 0.75].map((share) => box.x + box.width * share)
      const rows = await pixelsAt(
        row,
        xs.flatMap((x) => [1.25, 1.75, 2.25, 2.75].map((dy): [number, number] => [x, box.y + dy])),
      )
      for (const pixel of rows) expect(near(pixel, edge, 6), `Good Omens' top rows: ${pixel}`).toBe(true)

      // 3px in from the left edge (clear of the plate, 5px in), everything below the line is full olive. In a 44px box
      // the turned mini stamp reaches that column too, so the rows its rectangle spans are left out.
      const points: [number, number][] = []
      for (let y = box.y + 3.5; y < box.y + box.height - 3.5; y += 0.5) {
        if (y < stamp!.rect.y - 0.5 || y > stamp!.rect.y + stamp!.rect.height + 0.5) points.push([box.x + 3, y])
      }
      expect(points.length, 'rows read clear of the stamp').toBeGreaterThan(60)
      const column = await pixelsAt(row, points)
      expect(
        column.filter((pixel) => !near(pixel, OLIVE.rgb, 4)),
        'full olive below the line',
      ).toEqual([])
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P2] AC-7 a sequence page with stamped thumbnails has no axe violation in light or dark, and its rows' thumbnails add no image", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, RUST_SHELF)
    try {
      await page.goto(sequenceUrl(server, LEARN_RUST))
      await expect(listTitles(page)).toHaveText(RUST_ROWS.map((book) => book.title))
      await coverLoaded(page, bookRow(page, RUST_PICTURE.title).locator('img').first())
      await coverLoaded(page, bookRow(page, RUST_REREAD.title).locator('img').first())

      // The stamped thumbnails are shown for axe to check: the finished picture, the typeset cover and the re-read.
      await expect.poll(async () => (await stampsOver(bookList(page))).length).toBe(3)

      // The criterion: axe finds nothing in either theme.
      for (const colorScheme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme })
        await expect(listTitles(page)).toHaveText(RUST_ROWS.map((book) => book.title))
        const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
        expect(violations.map(({ id, nodes }) => `sequence ${colorScheme}: ${id} (${nodes.length})`)).toEqual([])
      }

      // The rows draw their thumbnails with `img` elements (the picture, and the re-read's full-color copy too), yet
      // none of them, nor the stamp, is an image to assistive technology: the thumbnail is `aria-hidden`.
      expect(await bookRow(page, RUST_REREAD.title).locator('img').count()).toBeGreaterThan(0)
      for (const book of RUST_ROWS) {
        await expect(bookRow(page, book.title).getByRole('img'), book.title).toHaveCount(0)
      }
      await expect(bookList(page).getByRole('img')).toHaveCount(0)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P2] AC-4 the mini stamp's markup is the same in every host: the Up next thumbnail (Cover), a Stats picture row and a Stats typeset row (CoverThumb)", async ({
    page,
  }, testInfo) => {
    let upNext = ''
    const home = await coverServer(page, testInfo, HOME_SHELF)
    try {
      await page.goto(`${home.url}/`)
      const pane = upNextPane(page)
      const dune = coverImage(pane, 'Dune')
      await coverLoaded(page, dune)
      const svg = pane.locator('svg', { hasText: 'FINISHED' })
      await expect(svg).toHaveCount(1)

      // The mini stamp, not the full one, so the comparison below is between mini stamps.
      await expect(svg).toHaveAttribute('width', '39.5')
      await expect(svg).toHaveAttribute('height', '12.5')
      const stamps = await stampsOver(dune)
      expect(stamps).toHaveLength(1)
      upNext = stamps[0]!.markup
    } finally {
      await stopAndRemove(home)
    }

    const stats = await coverServer(page, testInfo, STATS_SHELF)
    try {
      await page.goto(`${stats.url}${STATS_ALL_TIME}`)
      await expect(finishedLinks(page)).toHaveCount(5)
      const duneRow = finishedLink(page, 'Dune')
      const dune = duneRow.locator('img').first()
      await coverLoaded(page, dune)
      const goodOmens = finishedLink(page, 'Good Omens')
      await expect(goodOmens.locator('svg', { hasText: 'FINISHED' })).toHaveCount(1)

      // The criterion: Dune's picture row and Good Omens' typeset row carry the Up next stamp's markup, as is.
      const [picture] = await stampsOver(dune)
      expect(picture!.markup, 'Stats Dune').toBe(upNext)
      const typeset = await stampsOver(goodOmens)
      expect(typeset, 'Stats Good Omens').toHaveLength(1)
      expect(typeset[0]!.markup, 'Stats Good Omens').toBe(upNext)
    } finally {
      await stopAndRemove(stats)
    }
  })

  test("[P2] AC-4 the mini stamp's word paints on its own, apart from its rules: navy in light, CanvasText under forced colors", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, STATS_SHELF)
    try {
      await page.goto(`${server.url}${STATS_ALL_TIME}`)
      await expect(finishedLinks(page)).toHaveCount(5)
      const row = finishedLink(page, 'Dune')
      await coverLoaded(page, row.locator('img').first())
      await expect.poll(async () => (await stampsOver(row)).length).toBe(1)

      // The criterion: hiding the word alone takes away its navy, which the 1px rules (kept) can't stand in for.
      expect(await wordInk(row, stampInk(), 12), 'the navy word').toBeGreaterThan(MINI_WORD_INK)

      // Under forced colors the word is CanvasText, and it paints too.
      await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
      const canvasText = await systemColor(page, 'CanvasText')
      await expect.poll(async () => (await stampsOver(row)).map((stamp) => stamp.word.fill)).toEqual([canvasText])
      await twoFrames(page)
      expect(await wordInk(row, tupleOf(canvasText), 6), 'the CanvasText word').toBeGreaterThan(MINI_WORD_INK)
    } finally {
      await stopAndRemove(server)
    }
  })

  // Added by the Epic 20 trace (retro item 138): AC-1 and AC-7 named the empty card's suggestion, which the
  // ATDD leaves read only for a picture, a broken file and a re-read, with axe run on the Up next pane alone.
  test("[P0] AC-1 the empty card's suggestion of a finished Book with no cover is the No cover placeholder, mini-stamped, a never-finished suggestion is as before, and axe finds nothing on Home with a stamped suggestion, in light and dark", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, NO_MAIN_SHELF)
    try {
      await page.goto(`${server.url}/`)
      const card = mainBookCard(page)
      await expect(card.getByRole('heading', { name: 'No Main book.', exact: true })).toBeVisible()
      const dune = coverImage(card, 'Dune')
      await coverLoaded(page, dune)
      expect(await stampsOver(dune)).toHaveLength(1)

      // Good Omens, finished with no cover, suggested: the criterion is the placeholder as before, mini-stamped.
      await sendIntent(page.request, server, SET_UP_NEXT, { bookId: GOOD_OMENS_ID })
      await page.reload()
      await expect(card.getByText('Good Omens', { exact: true })).toBeVisible()
      await expectMiniPlaceholder(card, 'suggestion Good Omens')
      await expect(coverImage(card, 'Good Omens')).toHaveCount(0)

      // Axe on Home with the stamped placeholder suggested, then with stamped Dune, in both themes.
      for (const [id, title] of [
        [GOOD_OMENS_ID, 'Good Omens'],
        [DUNE_ID, 'Dune'],
      ] as const) {
        await sendIntent(page.request, server, SET_UP_NEXT, { bookId: id })
        await page.reload()
        await expect(card.getByText(title, { exact: true })).toBeVisible()
        for (const colorScheme of ['light', 'dark'] as const) {
          await page.emulateMedia({ colorScheme })
          const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
          expect(violations.map(({ id, nodes }) => `${title} ${colorScheme}: ${id} (${nodes.length})`)).toEqual([])
        }
        await page.emulateMedia({ colorScheme: 'light' })
      }
      // The stamp adds no name: the suggested Dune is still the card's one "Cover of Dune".
      await expect(card.getByRole('img', { name: 'Cover of Dune', exact: true })).toHaveCount(1)

      // Kindred, never read, suggested: drawn as before.
      await sendIntent(page.request, server, SET_UP_NEXT, { bookId: KINDRED_ID })
      await page.reload()
      const kindred = coverImage(card, 'Kindred')
      await coverLoaded(page, kindred)
      await expectAsIs(kindred, KINDRED_RGB, 'suggestion Kindred')
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P3] AC-5 a held finished Up next picture draws nothing over its named 44×64 img until it loads, then is grayed and stamped once', async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, HOME_SHELF)
    try {
      const release = await holdCover(page, PORTRAIT)
      await page.goto(`${server.url}/`)
      const pane = upNextPane(page)
      const dune = coverImage(pane, 'Dune')

      // The criterion: while the file is held, the named 44×64 img is there with no stamp and no layer over it.
      await expect(dune).toBeVisible()
      expect(await dune.evaluate((img) => (img as HTMLImageElement).complete), 'still loading').toBe(false)
      expect(await sizeOf(dune)).toEqual({ width: 44, height: 64 })
      expect(await stampsOver(pane), 'no stamp while held').toHaveLength(0)
      await expect(pane.locator('img')).toHaveCount(1)

      // Nor its gray: it comes with the picture.
      await expect(dune).toHaveCSS('filter', 'none')

      // Loaded: the same img, the same size, grayed by DESIGN.md's cover-filter and stamped once.
      release()
      await coverLoaded(page, dune)
      expect(await sizeOf(dune)).toEqual({ width: 44, height: 64 })
      await expect(dune).toHaveCSS('filter', designComponentValue('finished', 'cover-filter'))
      await expectMiniStamped(dune, await ownRect(dune), 'held Up next Dune')
    } finally {
      await stopAndRemove(server)
    }
  })

  // statsAxeViolations blanks the stamps' words for the name rule (deferred-work.md, the 20.3
  // build review's entry). A picture thumbnail's stamp mounts only once its file loads, so the
  // files are held until a typeset row's word is blanked, the name rule's start, then let go.
  test("[P2] AC-7 a picture stamp that mounts while Stats' name rule runs is set aside like the others, so axe still finds nothing", async ({
    page,
  }, testInfo) => {
    const server = await coverServer(page, testInfo, STATS_SHELF)
    try {
      const release = await holdRoute(page, '**/media/**')
      await page.goto(`${server.url}${STATS_ALL_TIME}`)
      await expect(finishedLinks(page)).toHaveCount(5)
      const stamps = () => finishedList(page).evaluate((list) => list.querySelectorAll('svg').length)
      expect(await stamps(), 'only the typeset row is stamped while the pictures are held').toBe(1)
      const running = statsAxeViolations(page)
      await page.waitForFunction(() =>
        Array.from(document.querySelectorAll('main li svg')).some(
          (svg) => svg.querySelector('text') !== null && (svg.textContent ?? '').trim() === '',
        ),
      )
      release()
      // The criterion: the stamps that mounted during the run add no name mismatch.
      expect((await running).map(({ id, nodes }) => `${id} (${nodes.length})`)).toEqual([])
      expect(await stamps(), 'every row is stamped by the end').toBe(5)
    } finally {
      await stopAndRemove(server)
    }
  })
})
