// Story 3.5 See my reading on Home's shelf (ATDD). Home gets a slice of the
// bookcase: up to 3 shelf rows chosen from the full bookcase packed at the
// current width, the Main book's row first, with the Main book's spine filled
// to its percentage. This spec reads what the browser shows: the rows and
// their order, the list's name, the keyboard on the rows as displayed, the
// Main spine's fill (sampled from pixels), a re-read's spine, the slice
// header and legend, and the fill moving with the gauge after an update. The
// server's slice priority (AC-1) is proven at API level in
// backend/tests/test_home_slice.py.
//
// Contract the scaffolds pin (see the ATDD checklist):
// - the slice is a `region` named "Bookcase" in Home's `main`, holding a
//   `list` named "Bookcase slice, N rows", one spine `button` per Book, named
//   as on Catalog (`spineName`);
// - a row is the spines standing on one plank (same bottom edge);
// - the label strip is the nearest ancestor of the title text with a painted
//   background, on the Main spine too (DESIGN.md → Spine, key-home.html).

import type { Locator, Page } from '@playwright/test'
import {
  expectPopoverPlaced,
  hasMainMarker,
  measureFill,
  spineColumn,
  SPINE_UNREAD_FILL,
  SPINE_UNREAD_OUTLINE,
  shelfOf,
} from './bookcase.ts'
import { fadedRgb } from './finished.ts'
import { expect, test } from './fixtures.ts'
import {
  DUNE,
  DUNE_ID,
  LEFT_HAND,
  LEFT_HAND_ID,
  mainAt,
  mainBookCard,
  packRun,
  rowCapacity,
  slice,
  sliceRows,
  sliceSpine,
  startDialog,
  storedBook,
  storedLibrary,
  upNextPane,
} from './home.ts'
import { bookId } from './library.ts'

const MAIN_COLOR = { hex: '#4F7096', rgb: [79, 112, 150] as RGB }
const LEGEND_MAIN = 'Main book, filled to its %'

type RGB = [number, number, number]

/** "rgb(r, g, b)" as numbers. */
function rgb(css: string): RGB {
  const [r, g, b] = css.match(/\d+/g)!.map(Number)
  return [r, g, b]
}

const UNREAD_FILL = rgb(SPINE_UNREAD_FILL)

function near(a: RGB, b: RGB, tolerance = 4): boolean {
  return a.every((channel, i) => Math.abs(channel - b[i]) <= tolerance)
}

function homeBookcase(page: Page): Locator {
  return page.getByRole('main').getByRole('region', { name: 'Bookcase', exact: true })
}

/** The Main spine fill's computed style: the absolutely placed descendant topped by the 2px line. */
async function fillStyle(spine: Locator) {
  return spine.evaluate((element) => {
    for (const node of Array.from(element.querySelectorAll('*'))) {
      const style = getComputedStyle(node)
      if (style.position === 'absolute' && style.borderTopWidth === '2px') {
        return {
          transitionProperty: style.transitionProperty,
          transitionDuration: style.transitionDuration,
          transitionTimingFunction: style.transitionTimingFunction,
          background: style.backgroundColor,
          line: style.borderTopColor,
        }
      }
    }
    throw new Error('the spine has no fill')
  })
}

/** 180 Books, "Book 001" … "Book 180", one author: bookcase order is title order. */
function bigShelf() {
  return shelfOf(180).map((book, n) => ({ ...book, id: bookId(n + 1), pages: 300 }))
}

test.describe('Story 3.5 See my reading on Home’s shelf (ATDD)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P1] AC-2 the slice shows the run (Main, Up next, then newest touch first) in its first 3 rows, follows resizes, and keys move through the rows as displayed', async ({
    page,
    seededServer,
  }) => {
    // Main: Book 170; Up next: Book 090; newest finish: Book 130; an older finish: Book 010.
    const books = bigShelf()
    const at = (n: number) => books[n - 1]
    Object.assign(at(170), { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    Object.assign(at(130), {
      readings: [{ startDate: '2026-10-01', finishDate: '2026-10-20', finishedPages: 300, currentPage: 300 }],
    })
    Object.assign(at(10), {
      readings: [{ startDate: null, finishDate: '2026-03-20', finishedPages: 300, currentPage: 300 }],
    })
    const server = await seededServer({ mainBookId: bookId(170), upNextBookId: bookId(90), books })
    // The run: Main, Up next, the finishes (newer first), then the rest newest added first.
    const front = ['Book 170', 'Book 090', 'Book 130', 'Book 010']
    const rest = books
      .map((book) => book.title)
      .filter((title) => !front.includes(title))
      .reverse()
    const run = [...front, ...rest]
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)

    // The criterion: 3 rows of the run, the Main book first, then Up next and the finishes.
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    const k = await rowCapacity(page)
    expect(k).toBeGreaterThanOrEqual(10)
    const wide = packRun(run, k)
    expect(wide[0].slice(0, 5)).toEqual([...front, 'Book 180'])
    expect(wide.flat()).not.toContain('Book 001') // the oldest touch lost its place
    expect(await sliceRows(page)).toEqual(wide)

    // It never scrolls internally.
    for (const box of [slice(page), homeBookcase(page)]) {
      const scroll = await box.evaluate((element) => ({
        overflowY: getComputedStyle(element).overflowY,
        hidden: element.scrollHeight - element.clientHeight,
      }))
      expect(['auto', 'scroll']).not.toContain(scroll.overflowY)
      expect(scroll.hidden).toBeLessThanOrEqual(1)
    }

    // Resizing re-packs the run.
    await page.setViewportSize({ width: 900, height: 900 })
    await expect.poll(() => rowCapacity(page)).toBeLessThan(k)
    const narrow = packRun(run, await rowCapacity(page))
    await expect.poll(() => sliceRows(page)).toEqual(narrow)
    await page.setViewportSize({ width: 1280, height: 900 })
    await expect.poll(() => sliceRows(page)).toEqual(wide)

    // Catalog's Search titles never reaches the slice.
    await page.goto(`${server.url}/catalog`)
    await page.getByRole('searchbox', { name: 'Search titles', exact: true }).fill('Book 17')
    await page.getByRole('navigation').getByRole('link', { name: 'Home', exact: true }).click()
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    expect(await sliceRows(page)).toEqual(wide)

    // Keys follow the rows as displayed: Home is the Main row's first spine,
    // End the last row's last, and Right from the end of the Main row goes to
    // the next displayed row.
    await sliceSpine(page, 'Book 170').focus()
    await page.keyboard.press('Home')
    await expect(sliceSpine(page, wide[0][0])).toBeFocused()
    await page.keyboard.press('End')
    await expect(sliceSpine(page, wide[2].at(-1)!)).toBeFocused()
    await sliceSpine(page, wide[0].at(-1)!).focus()
    await page.keyboard.press('ArrowRight')
    await expect(sliceSpine(page, wide[1][0])).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(sliceSpine(page, wide[0].at(-1)!)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(slice(page).getByRole('button').and(page.locator(':focus'))).toHaveAccessibleName(
      new RegExp(`^(${wide[1].join('|')}) by `),
    )
  })

  test('[P1] AC-3 a never-finished Main book at 64% is outlined, filled in its color from the plank to 64% of the area below the strip, topped by a 2px spine-edge line, with the Main-book marker', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(
      mainAt(212, {
        book: { spineColorUser: MAIN_COLOR.hex },
        others: [{ title: 'Dune', authors: ['Frank Herbert'] }],
      }),
    )
    await page.goto(server.url)
    const spine = sliceSpine(page, LEFT_HAND.title)

    // The criterion: the fill reaches 64% of the open area, then the 2px line, then the unread body.
    const column = await spineColumn(page, spine)
    const fill = measureFill(column, MAIN_COLOR.rgb)
    expect(Math.abs(fill.fillPx - 0.64 * fill.areaPx)).toBeLessThanOrEqual(2)
    expect(fill.linePx).toBeGreaterThanOrEqual(2)
    expect(fill.linePx).toBeLessThanOrEqual(3)
    expect(near(fill.above, UNREAD_FILL)).toBe(true)
    expect(hasMainMarker(column)).toBe(true)

    // The unread outline, and the name the Catalog already gives it.
    await expect(spine).toHaveCSS('border-left-color', SPINE_UNREAD_OUTLINE)
    await expect(spine).toHaveAccessibleName('The Left Hand of Darkness by Ursula K. Le Guin, Main book, 64%')
  })

  test('[P2] AC-4 a re-read Main book is faded and re-inked to 12% under the line, with the Main-book marker, named "finished, re-reading, 12%"', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({
      mainBookId: LEFT_HAND_ID,
      books: [
        {
          ...LEFT_HAND,
          spineColorUser: MAIN_COLOR.hex,
          readings: [
            { startDate: '2026-03-01', finishDate: '2026-04-01', finishedPages: 330, currentPage: 330 },
            { startDate: '2026-10-11', currentPage: 40 },
          ],
        },
      ],
    })
    await page.goto(server.url)
    const spine = sliceSpine(page, LEFT_HAND.title)

    // The criterion.
    await expect(spine).toHaveAccessibleName(
      'The Left Hand of Darkness by Ursula K. Le Guin, finished, re-reading, 12%',
    )

    // Faded, with its full color from the plank to 12% of the area below the strip, then the 2px reink-line (Story 20.1), plus the marker.
    const column = await spineColumn(page, spine)
    const fill = measureFill(column, MAIN_COLOR.rgb)
    expect(Math.abs(fill.fillPx - 0.12 * fill.areaPx)).toBeLessThanOrEqual(2)
    expect(fill.linePx).toBeGreaterThanOrEqual(2)
    expect(fill.linePx).toBeLessThanOrEqual(3)
    expect(near(fill.above, fadedRgb(MAIN_COLOR.hex, 'light'))).toBe(true)
    expect(hasMainMarker(column)).toBe(true)
  })

  test('[P2] AC-5 the slice header shows BOOKCASE, the meter and See all in Catalog; the legend names the Main fill on Home and Catalog', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(
      mainAt(212, {
        others: [
          { title: 'Dune', authors: ['Frank Herbert'] },
          {
            title: 'Emma',
            authors: ['Jane Austen'],
            readings: [{ startDate: null, finishDate: '2026-03-20', finishedPages: 300, currentPage: 300 }],
          },
        ],
      }),
    )
    await page.goto(server.url)
    const header = homeBookcase(page)

    // The criterion.
    await expect(header.getByRole('link', { name: 'See all in Catalog', exact: true })).toBeVisible()

    const heading = header.getByRole('heading', { name: 'Bookcase', exact: true })
    await expect(heading).toHaveCSS('text-transform', 'uppercase')
    await expect(header.getByRole('progressbar', { name: 'Books finished', exact: true })).toHaveAttribute(
      'aria-valuetext',
      '1 of 3 finished',
    )
    await expect(header.getByText(LEGEND_MAIN, { exact: true })).toBeVisible()

    await header.getByRole('link', { name: 'See all in Catalog', exact: true }).click()
    await expect(page).toHaveURL(`${server.url}/catalog`)
    await expect(page.getByRole('main').getByText(LEGEND_MAIN, { exact: true })).toBeVisible()
  })

  test('[P1] AC-6 after a page update the Main spine fill moves to the new percentage with the gauge, instantly under reduced motion', async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    const server = await seededServer(
      mainAt(150, {
        book: { spineColorUser: MAIN_COLOR.hex },
        others: [{ title: 'Dune', authors: ['Frank Herbert'] }],
      }),
    )
    await page.goto(server.url)
    const gauge = mainBookCard(page).getByRole('progressbar')
    await expect(gauge).toHaveAttribute('aria-valuetext', '45%, page 150 of 330')

    await mainBookCard(page).getByRole('spinbutton', { name: 'Page', exact: true }).fill('212')
    await mainBookCard(page).getByRole('button', { name: 'Update', exact: true }).click()
    await expect(gauge).toHaveAttribute('aria-valuetext', '64%, page 212 of 330')

    // The criterion: read once, with no wait, since reduced motion makes it instant.
    const fill = measureFill(await spineColumn(page, sliceSpine(page, LEFT_HAND.title)), MAIN_COLOR.rgb)
    expect(Math.abs(fill.fillPx - 0.64 * fill.areaPx)).toBeLessThanOrEqual(2)

    await expect(sliceSpine(page, LEFT_HAND.title)).toHaveAccessibleName(
      'The Left Hand of Darkness by Ursula K. Le Guin, Main book, 64%',
    )
  })

  test('[P2] AC-2 a library smaller than 3 rows shows every row, named "Bookcase slice, 1 row"', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({
      books: [
        { title: 'Kindred', authors: ['Octavia E. Butler'] },
        { title: 'Dune', authors: ['Frank Herbert'] },
        { title: 'Emma', authors: ['Jane Austen'] },
      ],
    })
    await page.goto(server.url)

    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 1 row')
    expect(await sliceRows(page)).toEqual([['Emma', 'Dune', 'Kindred']]) // newest createdAt first
    await expect(slice(page).getByRole('listitem')).toHaveCount(1)
    await expect(homeBookcase(page).getByText(LEGEND_MAIN, { exact: true })).toBeVisible()
  })

  test('[P2] AC-2 without a Main book Up next leads the run', async ({ page, seededServer }) => {
    // Up next: Book 170; newest finish: Book 090; then Book 010.
    const books = bigShelf()
    const at = (n: number) => books[n - 1]
    Object.assign(at(90), {
      readings: [{ startDate: '2026-10-01', finishDate: '2026-10-20', finishedPages: 300, currentPage: 300 }],
    })
    Object.assign(at(10), {
      readings: [{ startDate: null, finishDate: '2026-03-20', finishedPages: 300, currentPage: 300 }],
    })
    const server = await seededServer({ upNextBookId: bookId(170), books })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)

    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    const k = await rowCapacity(page)
    const front = ['Book 170', 'Book 090', 'Book 010']
    const rest = books
      .map((book) => book.title)
      .filter((title) => !front.includes(title))
      .reverse()
    const expected = packRun([...front, ...rest], k)
    expect(expected[0][0]).toBe('Book 170') // Up next is first, not last
    expect(await sliceRows(page)).toEqual(expected)
  })

  test('[P2] AC-3 at 0% only the 2px fill line shows, at the plank', async ({ page, seededServer }) => {
    const server = await seededServer(
      mainAt(0, { book: { spineColorUser: MAIN_COLOR.hex }, others: [{ title: 'Dune', authors: ['Frank Herbert'] }] }),
    )
    await page.goto(server.url)
    const spine = sliceSpine(page, LEFT_HAND.title)
    await expect(spine).toHaveAccessibleName('The Left Hand of Darkness by Ursula K. Le Guin, Main book, 0%')

    const column = await spineColumn(page, spine)
    const fill = measureFill(column, MAIN_COLOR.rgb)
    expect(fill.fillPx).toBe(0)
    expect(fill.linePx).toBeGreaterThanOrEqual(2)
    expect(fill.linePx).toBeLessThanOrEqual(3)
    expect(near(fill.above, UNREAD_FILL)).toBe(true)
    expect(hasMainMarker(column)).toBe(true)
  })

  test('[P2] AC-3 at the last page the fill reaches the strip’s lower end and the marker stays', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(
      mainAt(330, {
        book: { spineColorUser: MAIN_COLOR.hex },
        others: [{ title: 'Dune', authors: ['Frank Herbert'] }],
      }),
    )
    await page.goto(server.url)
    const spine = sliceSpine(page, LEFT_HAND.title)
    await expect(spine).toHaveAccessibleName('The Left Hand of Darkness by Ursula K. Le Guin, Main book, 100%')

    const column = await spineColumn(page, spine)
    const fill = measureFill(column, MAIN_COLOR.rgb)
    // The color and its 2px line together reach the strip: the line stays inside, under it (Epic 20 retro item 134).
    expect(fill.linePx).toBeGreaterThanOrEqual(2)
    expect(fill.fillPx + fill.linePx).toBeGreaterThanOrEqual(fill.areaPx - 1)
    expect(hasMainMarker(column)).toBe(true)
  })

  test('[P1] AC-2 a focused slice spine keeps focus when a resize repacks the rows', async ({ page, seededServer }) => {
    const books = bigShelf()
    Object.assign(books[169], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await seededServer({ mainBookId: bookId(170), books })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    const k = await rowCapacity(page)

    // Book 170 is the Main book: its row is always displayed.
    await sliceSpine(page, 'Book 170').focus()
    await page.setViewportSize({ width: 900, height: 900 })
    await expect.poll(() => rowCapacity(page)).toBeLessThan(k)
    // Wait for the repack itself, not only the new width.
    // The run: the Main book, then the rest newest added first.
    const rest = books
      .map((book) => book.title)
      .filter((title) => title !== 'Book 170')
      .reverse()
    const run = ['Book 170', ...rest]
    const narrow = packRun(run, await rowCapacity(page))
    await expect.poll(() => sliceRows(page)).toEqual(narrow)
    await expect(sliceSpine(page, 'Book 170')).toBeFocused()
  })

  // Deferred from Story 3.5's review: the spine's `onBlur` tells a dropped
  // focus (no next element, the spine still in the page) from a remount's.
  test('[P1] AC-2 a slice spine whose focus the user dropped with a blank click does not take it back when a resize repacks the rows', async ({
    page,
    seededServer,
  }) => {
    const books = bigShelf()
    Object.assign(books[169], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await seededServer({ mainBookId: bookId(170), books })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    await expect(slice(page)).toHaveAccessibleName('Bookcase slice, 3 rows')
    const k = await rowCapacity(page)

    await sliceSpine(page, 'Book 170').focus()
    // A click on a blank spot of the header, outside `main` (which takes focus
    // itself): nothing there is focusable, so focus drops to the body.
    const blank = await page.getByRole('banner').evaluate((header) => {
      const box = header.getBoundingClientRect()
      const y = box.top + box.height / 2
      for (let x = box.left + 1; x < box.right; x += 8) {
        const hit = document.elementFromPoint(x, y)
        if (hit !== null && header.contains(hit) && hit.closest('a, button, input, [tabindex]') === null)
          return { x, y }
      }
      return null
    })
    expect(blank).not.toBeNull()
    await page.mouse.click(blank!.x, blank!.y)
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)

    await page.setViewportSize({ width: 900, height: 900 })
    await expect.poll(() => rowCapacity(page)).toBeLessThan(k)
    const rest = books
      .map((book) => book.title)
      .filter((title) => title !== 'Book 170')
      .reverse()
    await expect.poll(() => sliceRows(page)).toEqual(packRun(['Book 170', ...rest], await rowCapacity(page)))
    // The repack is done and its layout effects have run: focus is still on the body.
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
    await expect(slice(page).locator(':focus')).toHaveCount(0)
  })

  test('[P1] AC-3 the Main spine on Catalog is filled to 64% with the line and the marker', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(
      mainAt(212, {
        book: { spineColorUser: MAIN_COLOR.hex },
        others: [{ title: 'Dune', authors: ['Frank Herbert'] }],
      }),
    )
    await page.goto(`${server.url}/catalog`)
    const spine = page
      .getByRole('main')
      .getByRole('list', { name: /^Bookcase, \d+ books?$/ })
      .getByRole('button', { name: new RegExp(`^${LEFT_HAND.title} by `) })

    const column = await spineColumn(page, spine)
    const fill = measureFill(column, MAIN_COLOR.rgb)
    expect(Math.abs(fill.fillPx - 0.64 * fill.areaPx)).toBeLessThanOrEqual(2)
    expect(fill.linePx).toBeGreaterThanOrEqual(2)
    expect(fill.linePx).toBeLessThanOrEqual(3)
    expect(hasMainMarker(column)).toBe(true)
  })

  test('[P2] AC-2 a slice spine opens its popover, and Escape returns focus to it', async ({ page, seededServer }) => {
    const server = await seededServer(mainAt(212, { others: [{ title: 'Dune', authors: ['Frank Herbert'] }] }))
    await page.goto(server.url)
    const dune = sliceSpine(page, 'Dune')

    await dune.click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(dune).toBeFocused()
  })

  test('[P2] AC-2 an open slice popover follows its spine when a resize repacks the rows', async ({
    page,
    seededServer,
  }) => {
    const books = bigShelf()
    Object.assign(books[169], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await seededServer({ mainBookId: bookId(170), books })
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(server.url)
    const k = await rowCapacity(page)
    await sliceSpine(page, 'Book 170').click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    await page.setViewportSize({ width: 900, height: 900 })
    await expect.poll(() => rowCapacity(page)).toBeLessThan(k)
    // Wait for the repack itself, not only the new width: the width changes at
    // once, and the rows (and the popover with them) follow a frame later.
    // The run: the Main book, then the rest newest added first.
    const rest = books
      .map((book) => book.title)
      .filter((title) => title !== 'Book 170')
      .reverse()
    const run = ['Book 170', ...rest]
    const narrow = packRun(run, await rowCapacity(page))
    await expect.poll(() => sliceRows(page)).toEqual(narrow)
    await expect(dialog).toBeVisible()

    // The criterion: the popover already sits where a fresh placement puts it.
    const placed = await dialog.boundingBox()
    await page.evaluate(() => window.dispatchEvent(new Event('scroll')))
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve(null))))
    expect(await dialog.boundingBox()).toEqual(placed)
  })

  test('[P1] Story 1.14 AC-1 at 1024px every slice popover is inside the viewport, at most 992px wide, its pointer at the spine; shifted inward at both edges', async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    const books = bigShelf()
    Object.assign(books[169], { readings: [{ startDate: '2026-10-01', currentPage: 30 }] })
    const server = await seededServer({ mainBookId: bookId(170), books })
    await page.setViewportSize({ width: 1024, height: 900 })
    await page.goto(server.url)
    await expect.poll(() => sliceRows(page).then((rows) => rows.length)).toBe(3)

    // The first spine of each row (left edge) and the last (right edge).
    const rows = await sliceRows(page)
    const ends = rows.flatMap((row) => [
      [row[0], 'left'],
      [row.at(-1)!, 'right'],
    ]) as [string, 'left' | 'right'][]

    for (const [title, edge] of ends) {
      const button = sliceSpine(page, title)
      await button.scrollIntoViewIfNeeded()
      await button.click()
      const card = page.getByRole('dialog', { name: title, exact: true })
      await expect(card).toBeVisible()
      await expectPopoverPlaced(page, button, card, title, edge)
      await page.keyboard.press('Escape')
      await expect(card).toBeHidden()
    }
  })

  test('[P2] AC-6 the Main spine fill moves its height over 600ms ease-out, and not at all under reduced motion', async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
    const server = await seededServer(
      mainAt(212, {
        book: { spineColorUser: MAIN_COLOR.hex },
        others: [{ title: 'Dune', authors: ['Frank Herbert'] }],
      }),
    )
    await page.goto(server.url)
    const spine = sliceSpine(page, LEFT_HAND.title)

    expect(await fillStyle(spine)).toMatchObject({
      transitionProperty: 'height',
      transitionDuration: '0.6s',
      transitionTimingFunction: 'ease-out',
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect((await fillStyle(spine)).transitionDuration).toBe('0s')
  })

  test('[P2] AC-3 under forced colors the Main spine fill, its line and the marker stay distinct from the body', async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    const server = await seededServer(
      mainAt(212, {
        book: { spineColorUser: MAIN_COLOR.hex },
        others: [{ title: 'Dune', authors: ['Frank Herbert'] }],
      }),
    )
    await page.goto(server.url)
    const spine = sliceSpine(page, LEFT_HAND.title)
    const body = await spine.evaluate((element) => getComputedStyle(element).backgroundColor)

    const fill = await fillStyle(spine)
    expect(fill.background).not.toBe(body)
    expect(fill.line).not.toBe(body)
    expect(fill.line).not.toBe(fill.background)

    // The marker: a dot in a ring whose color differs from the body.
    const ring = await spine.evaluate((element) => {
      for (const node of Array.from(element.querySelectorAll('*'))) {
        const style = getComputedStyle(node)
        if (style.position === 'absolute' && style.boxShadow !== 'none') return style.boxShadow
      }
      return null
    })
    expect(ring).not.toBeNull()
    expect(ring!.startsWith(body)).toBe(false)
  })
})

// Epic 4 retro F-R1: Home stays mounted through a confirmed start, unlike
// Catalog, so the Bookcase's Start dialog has to close on the new history entry.
test.describe('Epic 4 retro item 32: starting from a spine popover on Home’s slice', () => {
  test('[P1] a Start confirmed from a slice popover closes the dialog and focuses the new Main book’s title link', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212, { others: [DUNE] }))
    await page.goto(server.url)

    await sliceSpine(page, 'Dune').click()
    await page.getByRole('dialog', { name: 'Dune', exact: true }).getByRole('button', { name: 'Start reading' }).click()
    const dialog = startDialog(page, 'Start Dune?')
    await dialog.getByRole('button', { name: 'Start reading', exact: true }).click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(mainBookCard(page).getByRole('link', { name: 'Dune', exact: true })).toBeFocused()
    expect(storedLibrary(server).mainBookId).toBe(DUNE_ID)
  })

  test('[P1] a Resume confirmed from a slice popover closes the dialog and the Book is Main again', async ({
    page,
    seededServer,
  }) => {
    const paused = { ...DUNE, readings: [{ currentPage: 120, pausedAt: '2026-10-20' }] }
    const server = await seededServer(mainAt(212, { others: [paused] }))
    await page.goto(server.url)

    await sliceSpine(page, 'Dune').click()
    await page.getByRole('dialog', { name: 'Dune', exact: true }).getByRole('button', { name: 'Resume' }).click()
    await startDialog(page, 'Resume Dune?').getByRole('button', { name: 'Resume', exact: true }).click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(mainBookCard(page).getByRole('link', { name: 'Dune', exact: true })).toBeFocused()
    expect(storedLibrary(server).mainBookId).toBe(DUNE_ID)
  })

  test('[P1] a Side read started at its last page from a slice popover shows only the Finish dialog', async ({
    page,
    seededServer,
  }) => {
    const paused = { ...DUNE, readings: [{ currentPage: 120, pausedAt: '2026-10-20' }] }
    const server = await seededServer({ ...mainAt(212, { others: [paused] }), sideReadBookIds: [DUNE_ID] })
    await page.goto(server.url)

    await sliceSpine(page, 'Dune').click()
    await page.getByRole('dialog', { name: 'Dune', exact: true }).getByRole('button', { name: 'Resume' }).click()
    const dialog = startDialog(page, 'Resume Dune?')
    await dialog.getByRole('spinbutton', { name: 'Which page?', exact: true }).fill(String(DUNE.pages))
    await dialog.getByRole('button', { name: 'Resume', exact: true }).click()

    const finish = page.getByRole('dialog', { name: 'Finished Dune', exact: true })
    await expect(finish).toBeVisible()
    await expect(finish).toHaveAccessibleDescription(`Page ${DUNE.pages} of ${DUNE.pages}, 100%.`)
    await expect(page.getByRole('dialog')).toHaveCount(1)
    expect(storedLibrary(server).mainBookId).toBe(DUNE_ID)
    expect(storedBook(server, DUNE_ID).readings[0]).toMatchObject({ currentPage: DUNE.pages, finishDate: null })
    await finish.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })

  test('[P1] a Start confirmed from a slice popover with no Main book closes the dialog and focuses the title link', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [DUNE] })
    await page.goto(server.url)

    await sliceSpine(page, 'Dune').click()
    await page.getByRole('dialog', { name: 'Dune', exact: true }).getByRole('button', { name: 'Start reading' }).click()
    await startDialog(page, 'Start Dune?').getByRole('button', { name: 'Start reading', exact: true }).click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(mainBookCard(page).getByRole('link', { name: 'Dune', exact: true })).toBeFocused()
    expect(storedLibrary(server).mainBookId).toBe(DUNE_ID)
  })

  for (const [name, dismiss] of [
    ['Cancel', (dialog: Locator) => dialog.getByRole('button', { name: 'Cancel', exact: true }).click()],
    ['Esc', (dialog: Locator) => dialog.press('Escape')],
  ] as const) {
    test(`[P1] ${name} on a Start dialog from a slice popover returns focus to the spine and starts nothing`, async ({
      page,
      seededServer,
    }) => {
      const server = await seededServer(mainAt(212, { others: [DUNE] }))
      await page.goto(server.url)
      const dune = sliceSpine(page, 'Dune')

      await dune.click()
      await page
        .getByRole('dialog', { name: 'Dune', exact: true })
        .getByRole('button', { name: 'Start reading' })
        .click()
      await dismiss(startDialog(page, 'Start Dune?'))

      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(dune).toBeFocused()
      expect(storedLibrary(server).mainBookId).toBe(LEFT_HAND_ID)
    })
  }
})

test.describe('Epic 4 retro item 43: Set as Up next from a spine popover on Home’s slice', () => {
  test('[P1] the popover closes, focus returns to the spine, and the Up next pane shows the Book', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(212, { others: [DUNE] }))
    await page.goto(server.url)

    await sliceSpine(page, 'Dune').click()
    await page
      .getByRole('dialog', { name: 'Dune', exact: true })
      .getByRole('button', { name: 'Set as Up next', exact: true })
      .click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(sliceSpine(page, 'Dune')).toBeFocused()
    await expect(page.getByRole('status')).toHaveText('Dune is Up next.')
    await expect(upNextPane(page)).toContainText('Dune')
    expect(storedLibrary(server).upNextBookId).toBe(DUNE_ID)
  })
})
