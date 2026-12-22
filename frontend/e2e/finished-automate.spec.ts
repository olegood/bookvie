// Story 20.1 Finished spines step back (automate). What the ATDD and review
// leaves left open, read the way their specs read it:
//
// - T3: a finished Book re-read from On the side and started at its last page.
//   Home's last-page start hands the Finish dialog the home view's
//   `mainBook.percent` as `fromReinkPercent` (`HomePage.tsx`, the review's V1).
//   Between **Done** and the `sequences` view the moment waits at `from`, so the
//   segment stands at that re-ink: 100%, full color across. Without it the held
//   segment draws no re-ink. Then the segment fades across, as any finish does.
// - T4: Home's Bookcase slice in dark: a finished Book re-read as the Main book
//   at 12% is re-inked from the plank to 12% under the 2px line (dark
//   `spine-edge`), faded toward the dark wall above, with the Main-book marker
//   (finished-spines.spec.ts AC-7 reads Catalog in light only).
// - T5: the From cover dot of a finished Book with a cover keeps
//   `spineColorFromCover` at full strength while its spine is faded (AR110).
//
// The pure stage mapping, `momentLook`, is pinned in
// `src/lib/useFinishMoment.test.ts` (T1).

import type { components } from '../src/api/generated/schema.d.ts'
import { finished, hasMainMarker, measureFill, spine, spineColumn } from './bookcase.ts'
import { BLEAK_HOUSE_ID, coverLoaded, coverServer, GOOD_OMENS_ID, REREAD_SHELF } from './finished-covers.ts'
import { BLEAK_HOUSE_AT_40 } from './finished-thumbnails.ts'
import { fadedFill, fadedRgb, LEFT_HAND_NAME, LEFT_HAND_REREAD, MAIN_HEX, stampsOver } from './finished.ts'
import { expect, test } from './fixtures.ts'
import { LEFT_HAND, LEFT_HAND_ID, mainBookCard, sliceSpine, startDialog, stopAndRemove, upNextPane } from './home.ts'
import { attachCover } from './intents.ts'
import { coverImage, designColor, DUNE_ID, openEdit, rgbOf } from './library.ts'
import {
  doneWithAGap,
  FADED_ACROSS,
  fadedPaintAt,
  fillAt,
  finishDialog,
  rustShelf,
  sequencePane,
} from './sequence-bar.ts'
import { ASYNC, HOOD, LEARN_RUST, RUST_TITLES, sequence } from './sequences.ts'
import { near, rgbOf as tupleOf } from './tile-marks.ts'

type BookDetailView = components['schemas']['BookDetailView']

/** Rust Under the Hood, Learn Rust's fourth Book, in the bar (from 0). */
const HOOD_AT = RUST_TITLES.indexOf(HOOD.title)

/** Dune, finished once, with no current Reading (a cover is attached in the leaf). */
const FINISHED_DUNE = { id: DUNE_ID, title: 'Dune', authors: ['Frank Herbert'], pages: 412, readings: finished(412) }
const DUNE_NAME = 'Dune by Frank Herbert, finished'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
})

test.describe('Story 20.1 Finished spines step back (automate)', () => {
  test('[P2] a finished Book re-read from On the side and started at its last page keeps its segment re-inked across through Done until the sequences view is back, then fades it across', async ({
    page,
    seededServer,
  }) => {
    await page.setViewportSize({ width: 1280, height: 1000 })
    // Finished once, then re-read on the side and paused at p.100 of 220.
    const reread = [...finished(HOOD.pages), { startDate: '2026-09-01', currentPage: 100, pausedAt: '2026-10-05' }]
    const server = await seededServer(
      rustShelf(
        { [ASYNC.id]: { readings: [] }, [HOOD.id]: { readings: reread } },
        { mainBookId: null, sideReadBookIds: [HOOD.id] },
      ),
    )
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByRole('link')).toHaveText(['Leadership'])

    // Resumed from On the side at its last page: the Finish dialog opens.
    await page
      .getByRole('region', { name: 'On the side' })
      .getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true })
      .click()
    const start = startDialog(page, `Resume ${HOOD.title}?`)
    await start.getByRole('spinbutton', { name: 'Which page?', exact: true }).fill(String(HOOD.pages))
    await start.getByRole('button', { name: 'Resume', exact: true }).click()
    await expect(finishDialog(page, HOOD.title)).toBeVisible()

    // The view's re-read at 100%: the segment's re-ink is the full Spine color across.
    await expect.poll(fillAt(page, HOOD_AT)).toBeGreaterThan(0.97)

    // The criterion: Done with the `sequences` view held. The home view already says
    // "No Main book.", the moment waits at its start, and that start is the re-ink at 100%.
    await doneWithAGap(page, HOOD.title, async () => {
      expect(await fillAt(page, HOOD_AT)()).toBeGreaterThan(0.97)
    })

    // Once the view is back: the pane names the finish, and the segment ends faded across.
    await expect(pane).toContainText(`${HOOD.title} finished`)
    await expect.poll(() => fadedPaintAt(page, HOOD_AT)).toEqual(FADED_ACROSS)
  })

  test("[P2] in dark, Home's slice re-inks a finished Book re-read as the Main book at 12% from the plank under the 2px line and fades it toward the dark wall above", async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    const server = await seededServer({ mainBookId: LEFT_HAND_ID, books: [LEFT_HAND_REREAD] })
    await page.goto(server.url)
    const sliced = sliceSpine(page, LEFT_HAND.title)
    await expect(sliced).toHaveAccessibleName(LEFT_HAND_NAME)

    // The criterion: the full color reaches 12% of the open area below the strip, from the plank.
    const edge = tupleOf(rgbOf(designColor('spine-edge-dark')))
    const column = await spineColumn(page, sliced)
    const main = measureFill(column, tupleOf(rgbOf(MAIN_HEX)), edge)
    expect(Math.abs(main.fillPx - 0.12 * main.areaPx)).toBeLessThanOrEqual(2)

    // Then the 2px reink-line in dark `spine-edge`, and above it the color faded toward the dark wall.
    expect(main.linePx).toBeGreaterThanOrEqual(2)
    expect(main.linePx).toBeLessThanOrEqual(3)
    expect(near(main.above, fadedRgb(MAIN_HEX, 'dark'), 4)).toBe(true)
    expect(near(main.above, fadedRgb(MAIN_HEX, 'light'), 4)).toBe(false)

    // The Main-book marker, in dark `spine-unread-text`, is still above the strip.
    expect(hasMainMarker(column, tupleOf(rgbOf(designColor('spine-unread-text-dark'))))).toBe(true)
  })

  test("[P3] a finished Book's From cover dot is its spineColorFromCover at full strength while its spine is faded", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ books: [FINISHED_DUNE] })
    const bookView = async () =>
      (await (await page.request.get(`${server.url}/api/views/book?id=${DUNE_ID}`)).json()) as BookDetailView

    // A colored cover, through edit-book with the Book's own form (its finish date kept).
    await attachCover(page, server, { bookId: DUNE_ID, ...(await bookView()).editForm })
    const view = await bookView()
    expect(view.finished).toBe(true)
    expect(view.spineColorFromCover).toMatch(/^#[0-9a-f]{6}$/i)
    const fromCover = view.spineColorFromCover!

    // The spine steps back: its color from the cover, faded toward the wall.
    await page.goto(`${server.url}/catalog`)
    await expect(spine(page, DUNE_NAME)).toHaveCSS('background-color', await fadedFill(page, fromCover, 'light'))

    // The criterion: the From cover chip's dot is the cover color itself, not faded.
    await page.goto(`${server.url}/book/${DUNE_ID}`)
    const panel = await openEdit(page)
    const chip = panel.getByRole('button', { name: 'From cover', exact: true })
    await expect(chip).toHaveAttribute('aria-pressed', 'true')
    const dot = chip.locator('[aria-hidden="true"]')
    await expect(dot).toHaveCount(1)
    await expect(dot).toHaveCSS('background-color', rgbOf(fromCover))
    await expect(dot).not.toHaveCSS('background-color', await fadedFill(page, fromCover, 'light'))
  })

  // Added by the Epic 20 trace (retro item 138; the retro's E20-V3): app-shell.spec.ts:242 loads one finished
  // Book with no re-read and no picture, so no re-ink, grayed picture or stamped thumbnail was ever loaded
  // with motion allowed. This leaf loads every surface that draws them, the way that leaf does.
  test('[P0] AC-16 nothing animates on load where a finished Book is re-inked, grayed or stamped: spines, segments, big covers and thumbnails, on every page that draws them', async ({
    page,
  }, testInfo) => {
    test.setTimeout(90_000)
    // Every CSS transition or animation that starts, from the first script on.
    await page.addInitScript(() => {
      const started: string[] = []
      ;(window as unknown as { motionStarted: string[] }).motionStarted = started
      const note = (event: Event) => {
        const target = event.target as Element
        const what = event instanceof TransitionEvent ? event.propertyName : (event as AnimationEvent).animationName
        started.push(`${event.type} ${target.tagName.toLowerCase()}.${target.getAttribute('class') ?? ''} ${what}`)
      }
      for (const type of ['transitionrun', 'animationstart']) document.addEventListener(type, note, true)
    })
    // Dune (a picture) re-read as the Main book at 12%, Good Omens (no cover) paused at 40%, Middlemarch (a
    // picture) paused at p.0, and Bleak House (a picture) paused at 40% in Up next; all four in one sequence.
    const books = [...REREAD_SHELF.books, BLEAK_HOUSE_AT_40]
    const server = await coverServer(page, testInfo, {
      mainBookId: REREAD_SHELF.mainBookId,
      upNextBookId: BLEAK_HOUSE_ID,
      books,
      sequences: [sequence(LEARN_RUST, 'Learn Rust', books)],
    })
    try {
      const pages: [string, string | null][] = [
        ['/', null],
        ['/catalog', 'bookcase'],
        ['/catalog', 'list'],
        ['/catalog', 'tiles'],
        [`/book/${REREAD_SHELF.mainBookId}`, null],
        [`/book/${GOOD_OMENS_ID}`, null],
        ['/stats?range=allTime', null],
        ['/sequences', null],
        [`/sequences/${LEARN_RUST}`, null],
      ]
      for (const [route, catalogView] of pages) {
        const name = catalogView === null ? route : `${route} (${catalogView})`
        await page.goto(`${server.url}/backup`)
        if (catalogView !== null) {
          await page.evaluate((view) => window.localStorage.setItem('bookvie.catalogView', view), catalogView)
        }
        // A fresh load, its h1 shown, its views and pictures in, then two frames for anything that starts late.
        await page.goto(`${server.url}${route}`)
        await expect(page.getByRole('heading', { level: 1 }), name).toBeVisible()
        await page.waitForLoadState('networkidle')
        await page.waitForFunction(() => Array.from(document.images).every((image) => image.complete))
        await page.evaluate(
          () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(null)))),
        )
        const running = await page.evaluate(() =>
          document.getAnimations().map((animation) => {
            const target = (animation.effect as KeyframeEffect | null)?.target
            const property =
              (animation as CSSTransition).transitionProperty ?? (animation as CSSAnimation).animationName
            return `${target?.tagName.toLowerCase()}.${target?.getAttribute('class') ?? ''} ${property}`
          }),
        )
        expect(running, name).toEqual([])
        const started = await page.evaluate(() => (window as unknown as { motionStarted: string[] }).motionStarted)
        expect(started, name).toEqual([])
      }
      // The seed drew what this leaf is for: Home's Main book card and Up next thumbnail are stamped pictures.
      await page.goto(`${server.url}/`)
      for (const cover of [coverImage(mainBookCard(page), 'Dune'), coverImage(upNextPane(page), 'Bleak House')]) {
        await coverLoaded(page, cover)
        expect(await stampsOver(cover)).toHaveLength(1)
      }
    } finally {
      await stopAndRemove(server)
    }
  })
})
