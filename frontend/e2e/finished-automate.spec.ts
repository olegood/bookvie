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
// Epic 20 retro item 134's leaves follow in their own describe, at the end: a spine's
// line kept inside the body at 100%, and the finish moment that still fills the whole
// spine and fades over it.
//
// The pure stage mapping, `momentLook`, is pinned in
// `src/lib/useFinishMoment.test.ts` (T1).

import type { Locator, Page } from '@playwright/test'
import type { components } from '../src/api/generated/schema.d.ts'
import { finished, hasMainMarker, measureFill, shelfSpine, spine, SPINE_EDGE, spineColumn } from './bookcase.ts'
import { systemColor } from './dev-mode.ts'
import { BLEAK_HOUSE_ID, coverLoaded, coverServer, GOOD_OMENS_ID, REREAD_SHELF } from './finished-covers.ts'
import { BLEAK_HOUSE_AT_40 } from './finished-thumbnails.ts'
import { fadedFill, fadedRgb, LEFT_HAND_NAME, LEFT_HAND_REREAD, MAIN_HEX, stampsOver } from './finished.ts'
import { expect, startSeededServer, test } from './fixtures.ts'
import {
  finishedSpine,
  MAIN_AT_300,
  recordFillScrollY,
  REREAD_AT_300,
  ringed,
  SPINE_COLOR,
  TITLE,
} from './finish-moment.ts'
import {
  FAKE_NOW,
  FAKE_TODAY,
  LEFT_HAND,
  LEFT_HAND_ID,
  mainAt,
  mainBookCard,
  sliceSpine,
  startDialog,
  stopAndRemove,
  upNextPane,
} from './home.ts'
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
import { systemColor as rawSystemColor } from './sort-direction.ts'
import { near, type Rgb, rgbOf as tupleOf } from './tile-marks.ts'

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

// Epic 20 retro item 134 (E20-R1; spec-epic-20-retro-item-134-…): a spine's fill is a
// content-box `.fill` whose 2px line is a border on top of it, inside a body that clips.
// At 100% the line lies above the body and is clipped, so a re-read (or a never-finished
// Main book) at its last page loses its line. The fix keeps the line inside the body,
// right under the label strip, with the color below it.

/** The Left Hand of Darkness, finished, re-read as the Main book and at its last page (the Finish dialog cancelled). */
const LEFT_HAND_AT_LAST = {
  ...LEFT_HAND_REREAD,
  readings: [LEFT_HAND_REREAD.readings[0], { startDate: '2026-10-11', currentPage: 330 }],
}
/** Dune, finished, re-read and paused at its last page, in its own color far from the edge and the wall. */
const PAUSED_HEX = '#B03A2E'
const DUNE_PAUSED_AT_LAST = {
  ...FINISHED_DUNE,
  spineColorUser: PAUSED_HEX,
  readings: [...finished(412), { startDate: '2026-10-01', currentPage: 412, pausedAt: '2026-10-05' }],
}

/**
 * The spine's color from the plank, then its 2px line in `edge`, the line's top right
 * under the label strip: the color and the line together fill the open area below it.
 */
async function expectLineUnderStrip(page: Page, target: Locator, color: Rgb, edge: Rgb, label: string) {
  const fill = measureFill(await spineColumn(page, target), color, edge)
  // The criterion: the line is drawn.
  expect(fill.linePx, `${label}: line`).toBeGreaterThanOrEqual(2)
  expect(fill.linePx, `${label}: line`).toBeLessThanOrEqual(3)
  // Its top is the strip's lower end: nothing else between the line and the strip, nothing faded below it.
  expect(Math.abs(fill.fillPx + fill.linePx - fill.areaPx), `${label}: ${JSON.stringify(fill)}`).toBeLessThanOrEqual(1)
}

/**
 * Runs in the page before any script (an init script): each time an element inside the
 * spine named `label`, not the spine itself, starts a `background-color` transition, records
 * its top below the spine's top into `window.fadeTops`. At `fading` the moment's fill starts one.
 */
function recordFadeTops(label: string): void {
  const store = window as unknown as { fadeTops: number[] }
  store.fadeTops = []
  document.addEventListener(
    'transitionrun',
    (event) => {
      const target = event.target
      if ((event as TransitionEvent).propertyName !== 'background-color' || !(target instanceof Element)) return
      const spine = target.closest('button[aria-label]')
      if (spine === null || spine === target || spine.getAttribute('aria-label') !== label) return
      store.fadeTops.push(target.getBoundingClientRect().top - spine.getBoundingClientRect().top)
    },
    true,
  )
}

test.describe('Epic 20 retro item 134: the line stays visible on a spine at 100% (ATDD)', () => {
  test("[P1] AC-1 a re-read Main book and a paused re-read at their last page show the full color up to the reink-line, right under the label strip, on Catalog's Bookcase and Home's slice, in light and dark", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ mainBookId: LEFT_HAND_ID, books: [LEFT_HAND_AT_LAST, DUNE_PAUSED_AT_LAST] })
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      const edge = tupleOf(rgbOf(designColor(scheme === 'light' ? 'spine-edge' : 'spine-edge-dark')))

      await page.goto(`${server.url}/catalog`)
      const main = shelfSpine(page, LEFT_HAND.title)
      await expect(main).toHaveAccessibleName(`${LEFT_HAND.title} by Ursula K. Le Guin, finished, re-reading, 100%`)
      await expectLineUnderStrip(page, main, tupleOf(rgbOf(MAIN_HEX)), edge, `${scheme} Catalog main`)
      expect(
        hasMainMarker(
          await spineColumn(page, main),
          tupleOf(rgbOf(designColor(scheme === 'light' ? 'spine-unread-text' : 'spine-unread-text-dark'))),
        ),
      ).toBe(true)
      const paused = shelfSpine(page, 'Dune')
      await expect(paused).toBeVisible()
      await expectLineUnderStrip(page, paused, tupleOf(rgbOf(PAUSED_HEX)), edge, `${scheme} Catalog paused`)

      await page.goto(server.url)
      const sliced = sliceSpine(page, LEFT_HAND.title)
      await expect(sliced).toHaveAccessibleName(`${LEFT_HAND.title} by Ursula K. Le Guin, finished, re-reading, 100%`)
      await expectLineUnderStrip(page, sliced, tupleOf(rgbOf(MAIN_HEX)), edge, `${scheme} Home main`)
    }
  })

  test("[P1] AC-2 a never-finished Main book at its last page shows its main-fill-line right under the label strip, its color below it, on Home's slice and Catalog's Bookcase", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(330, { book: { spineColorUser: MAIN_HEX } }))
    const name = `${LEFT_HAND.title} by Ursula K. Le Guin, Main book, 100%`
    await page.goto(server.url)
    const sliced = sliceSpine(page, LEFT_HAND.title)
    await expect(sliced).toHaveAccessibleName(name)
    await expectLineUnderStrip(page, sliced, tupleOf(rgbOf(MAIN_HEX)), tupleOf(SPINE_EDGE), 'Home')
    await page.goto(`${server.url}/catalog`)
    const shelved = shelfSpine(page, LEFT_HAND.title)
    await expect(shelved).toHaveAccessibleName(name)
    await expectLineUnderStrip(page, shelved, tupleOf(rgbOf(MAIN_HEX)), tupleOf(SPINE_EDGE), 'Catalog')
  })

  test('[P2] AC-3 under forced colors a re-read at its last page keeps its own color up to a CanvasText line, right under the label strip', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ mainBookId: LEFT_HAND_ID, books: [LEFT_HAND_AT_LAST, DUNE_PAUSED_AT_LAST] })
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    await page.goto(`${server.url}/catalog`)
    const main = shelfSpine(page, LEFT_HAND.title)
    await expect(main).toBeVisible()
    const canvasText = tupleOf(await systemColor(page, 'CanvasText'))
    await expectLineUnderStrip(page, main, tupleOf(rgbOf(MAIN_HEX)), canvasText, 'forced main')
    await expectLineUnderStrip(page, shelfSpine(page, 'Dune'), tupleOf(rgbOf(PAUSED_HEX)), canvasText, 'forced paused')
  })

  // The I/O matrix's forced-colors row covers every spine at 100%: a never-finished Main book's
  // forced fill is CanvasText with a Highlight line (Story 3.5), and that line stays inside too.
  test("[P2] under forced colors a never-finished Main book at its last page keeps its Highlight line inside the body, right under the label strip, on Home's slice", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(330, { book: { spineColorUser: MAIN_HEX } }))
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    await page.goto(server.url)
    const sliced = sliceSpine(page, LEFT_HAND.title)
    await expect(sliced).toHaveAccessibleName(`${LEFT_HAND.title} by Ursula K. Le Guin, Main book, 100%`)
    const canvasText = tupleOf(await systemColor(page, 'CanvasText'))
    // The raw keyword (the probe opts out of forced colors), as the fill's own `forced-color-adjust: none`
    // paints it. Chromium's Highlight is translucent, and the line is a border over the fill's own
    // CanvasText background (border-box), so the painted line is Highlight composited over CanvasText.
    const [r, g, b, a = 1] = (await rawSystemColor(page, 'Highlight')).match(/[\d.]+/g)!.map(Number)
    const line = [r, g, b].map((channel, i) => Math.round(a * channel + (1 - a) * canvasText[i])) as Rgb
    await expectLineUnderStrip(page, sliced, canvasText, line, 'forced Main')
  })

  // The open area below the strip is about 51px, so a 2px line on top of the fill is clipped
  // from about 96% up, not only at 100% (the ATDD checklist): p.325 of 330 is 98.5%.
  test("[P2] just under 100% a never-finished Main book's main-fill-line stays inside the body, right under the label strip", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(325, { book: { spineColorUser: MAIN_HEX } }))
    await page.goto(server.url)
    const sliced = sliceSpine(page, LEFT_HAND.title)
    await expect(sliced).toHaveAccessibleName(`${LEFT_HAND.title} by Ursula K. Le Guin, Main book, 98%`)
    await expectLineUnderStrip(page, sliced, tupleOf(rgbOf(MAIN_HEX)), tupleOf(SPINE_EDGE), 'Home at 98%')
  })

  // The finish moment is unchanged (the spec's Boundaries): only the settled fill is kept
  // under the strip. At `full` the moment's fill reaches the whole spine in full color, with
  // no line under the strip. `full` lasts only the ring's 600 ms hold, so it is held with a
  // paused clock, as finish-moment-follow-ups.spec.ts holds it: stepped a frame at a time
  // until the fill's height transition starts, which then runs to its end on real time.
  // Before that, the moment's start (`from`) keeps the settled clamp: a first finish starts
  // from the saved page, 100%, and keeps its line right under the strip when Done is pressed.
  // A re-read starts from `fromReinkPercent`, the view's percentage before the save (p.300, 91%).
  // Its spine is held there from the save on (retro item 135), so its level is read too, with its line inside the body.
  for (const { kind, seed, fromTop } of [
    { kind: 'a first finish', seed: MAIN_AT_300, fromTop: true },
    { kind: 'a re-read', seed: REREAD_AT_300, fromTop: false },
  ]) {
    test(`[P1] AC-4 through the finish moment, ${kind} from Home's page field keeps its line inside the body at from, fills the whole spine in full color with no line under the label strip at full, and fades over the whole spine`, async ({
      page,
    }) => {
      const label = `${TITLE} by Ursula K. Le Guin, finished`
      const color = tupleOf(SPINE_COLOR.rgb)
      await page.context().addInitScript(recordFillScrollY, label)
      await page.context().addInitScript(recordFadeTops, label)
      const server = await startSeededServer(test.info(), 'finish-full-no-line', seed, {}, { fakeToday: FAKE_TODAY })
      try {
        await page.clock.install({ time: FAKE_NOW })
        await page.goto(server.url)
        const card = mainBookCard(page)
        await card.getByRole('spinbutton', { name: 'Page', exact: true }).fill('330')
        await card.getByRole('button', { name: 'Update', exact: true }).click()
        const dialog = page.getByRole('dialog', { name: `Finished ${TITLE}`, exact: true })
        await expect(dialog).toBeVisible()
        await page.waitForFunction(() => document.getAnimations().length === 0)
        // A minute on: ahead of the running clock, still the same day.
        await page.clock.pauseAt(FAKE_NOW.getTime() + 60_000)
        await dialog.getByRole('button', { name: 'Done', exact: true }).click()

        // `from`: the moment stands at its start, on the paused clock. Its line stays right under the strip, as settled.
        const spine = finishedSpine(page)
        await expect(spine).toBeVisible()
        if (fromTop) await expectLineUnderStrip(page, spine, color, tupleOf(SPINE_EDGE), `${kind} from`)
        else {
          const start = measureFill(await spineColumn(page, spine), color)
          expect(start.linePx, `${kind} from: line`).toBeGreaterThanOrEqual(2)
          expect(start.linePx, `${kind} from: line`).toBeLessThanOrEqual(3)
          expect(start.fillPx + start.linePx, `${kind} from: ${JSON.stringify(start)}`).toBeLessThanOrEqual(
            start.areaPx,
          )
          // Its level: p.300 of 330, held since the save. Within 2px (it reads 1.2px low): the clamped 100% is 2.8px away.
          expect(
            Math.abs(start.fillPx - (300 / 330) * start.areaPx),
            `${kind} from, at 91%: ${JSON.stringify(start)}`,
          ).toBeLessThanOrEqual(2)
        }

        await expect
          .poll(
            async () => {
              await page.clock.runFor(16)
              return page.evaluate(() => (window as unknown as { filledAt: number[] }).filledAt.length)
            },
            { intervals: [50], timeout: 15_000 },
          )
          .toBeGreaterThan(0)
        await page.waitForFunction(
          (label) =>
            document
              .querySelector(`button[aria-label="${label}"]`)!
              .getAnimations({ subtree: true })
              .every((animation) => (animation as CSSTransition).transitionProperty !== 'height'),
          label,
        )
        // `full`: the fill has ended and no longer rises (its motion is over), and the ring holds, on the paused clock.
        await expect
          .poll(() =>
            spine.evaluate((element) =>
              Array.from(element.querySelectorAll('*')).some((node) =>
                getComputedStyle(node).transitionProperty.includes('height'),
              ),
            ),
          )
          .toBe(false)
        expect(await ringed(spine)).toBe(true)

        // The criterion: the full color from the plank to the strip, with no line under it, and above the strip too.
        const column = await spineColumn(page, spine)
        const fill = measureFill(column, color)
        expect(fill.linePx, `no line under the strip: ${JSON.stringify(fill)}`).toBe(0)
        expect(fill.fillPx, 'the color reaches the strip').toBeGreaterThanOrEqual(fill.areaPx - 1)
        expect(near(column.pixels[Math.floor(column.stripTop / 2)], color, 4), 'the color above the strip').toBe(true)

        // The clock runs again: the ring goes and the spine ends in the finished fade.
        await page.clock.resume()
        await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
        await expect(spine).toHaveCSS('background-color', await fadedFill(page, SPINE_COLOR.hex, 'light'))
        // `fading`: the fill fades where it stood at `full`, over the whole spine, its top above the strip.
        const fadeTops = () => page.evaluate(() => (window as unknown as { fadeTops: number[] }).fadeTops)
        await expect.poll(async () => (await fadeTops()).length, { message: 'the fill fades' }).toBeGreaterThan(0)
        const tops = await fadeTops()
        expect(Math.min(...tops), `the fill fades above the strip: ${tops.join(', ')}`).toBeLessThan(column.stripTop)
      } finally {
        await stopAndRemove(server)
      }
    })
  }
})

// Epic 20 retro item 134 (automate): what its ATDD and review left unread, on the same
// clamp. The review's Rejected list named two of them (a paused re-read on Home's slice, and
// the Main-book marker there); the rest are the clamp's other inputs: a never-finished Main
// book in dark, and a re-ink just under 100%, whose line the open area clips from about 96%.
test.describe('Epic 20 retro item 134: the line stays visible on a spine at 100% (automate)', () => {
  test("[P2] a paused re-read at its last page keeps its reink-line right under the label strip on Home's slice, in light and dark", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ mainBookId: LEFT_HAND_ID, books: [LEFT_HAND_AT_LAST, DUNE_PAUSED_AT_LAST] })
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      const edge = tupleOf(rgbOf(designColor(scheme === 'light' ? 'spine-edge' : 'spine-edge-dark')))
      await page.goto(server.url)
      const paused = sliceSpine(page, 'Dune')
      await expect(paused).toBeVisible()
      await expectLineUnderStrip(page, paused, tupleOf(rgbOf(PAUSED_HEX)), edge, `${scheme} Home paused`)
    }
  })

  test("[P2] a re-read Main book at its last page keeps its Main-book marker on Home's slice, in light and dark", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer({ mainBookId: LEFT_HAND_ID, books: [LEFT_HAND_AT_LAST, DUNE_PAUSED_AT_LAST] })
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto(server.url)
      const sliced = sliceSpine(page, LEFT_HAND.title)
      await expect(sliced).toHaveAccessibleName(`${LEFT_HAND.title} by Ursula K. Le Guin, finished, re-reading, 100%`)
      const marker = tupleOf(rgbOf(designColor(scheme === 'light' ? 'spine-unread-text' : 'spine-unread-text-dark')))
      expect(hasMainMarker(await spineColumn(page, sliced), marker), `${scheme} Home marker`).toBe(true)
    }
  })

  test("[P2] in dark a never-finished Main book at its last page shows its main-fill-line right under the label strip, on Home's slice and Catalog's Bookcase", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(mainAt(330, { book: { spineColorUser: MAIN_HEX } }))
    await page.emulateMedia({ colorScheme: 'dark' })
    const edge = tupleOf(rgbOf(designColor('spine-edge-dark')))
    const name = `${LEFT_HAND.title} by Ursula K. Le Guin, Main book, 100%`
    await page.goto(server.url)
    const sliced = sliceSpine(page, LEFT_HAND.title)
    await expect(sliced).toHaveAccessibleName(name)
    await expectLineUnderStrip(page, sliced, tupleOf(rgbOf(MAIN_HEX)), edge, 'dark Home')
    await page.goto(`${server.url}/catalog`)
    const shelved = shelfSpine(page, LEFT_HAND.title)
    await expect(shelved).toHaveAccessibleName(name)
    await expectLineUnderStrip(page, shelved, tupleOf(rgbOf(MAIN_HEX)), edge, 'dark Catalog')
  })

  // p.410 of 412 is 99.5%: the open area (about 51px) leaves no room above the fill for its line.
  // (At p.400, 97%, the unclamped line is clipped by under a pixel and still reads 2px.)
  test("[P2] just under 100% a paused re-read's reink-line stays inside the body, right under the label strip, on Catalog's Bookcase", async ({
    page,
    seededServer,
  }) => {
    const dunePausedAt410 = {
      ...DUNE_PAUSED_AT_LAST,
      readings: [...finished(412), { startDate: '2026-10-01', currentPage: 410, pausedAt: '2026-10-05' }],
    }
    const server = await seededServer({ mainBookId: LEFT_HAND_ID, books: [LEFT_HAND_AT_LAST, dunePausedAt410] })
    await page.goto(`${server.url}/catalog`)
    const paused = shelfSpine(page, 'Dune')
    await expect(paused).toHaveAccessibleName('Dune by Frank Herbert, finished, waiting for you, page 410')
    await expectLineUnderStrip(page, paused, tupleOf(rgbOf(PAUSED_HEX)), tupleOf(SPINE_EDGE), 'Catalog at 99.5%')
  })
})
