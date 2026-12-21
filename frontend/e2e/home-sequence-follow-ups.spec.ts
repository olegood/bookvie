// Story 19.2 See the sequence's progress: what the build added to
// home-sequence.spec.ts's leaves. A last-page start holds nothing; what is
// painted between Done and the fill; a refetch during the fill; a hand-off
// dropped because another Book became Main, a save that failed or whose field
// has gone; a home or `sequences` refetch that failed; a `sequences` view that
// comes late with no cached copy; a re-read; and a Book in no sequence, which
// waits for nothing. From the code review: what a visit that waits over a
// cached copy shows, a re-read that waits, reduced motion frame by frame, and
// Home pressed while on Home. Then the bar's numbers on a resize, a long name
// and a long finished title, and the open sequence's pace field.
//
// As there, Up next is Leadership's, chosen by hand, so only the finish visit
// can keep the pane on Learn Rust. The block "A finish that fills Up next"
// (Epic 19 retro item 125) is the other way round: that Book is only parked, so
// the finish puts Learn Rust's next Book in Up next, and the moment and the
// visit meet the fill.

import type { Page } from '@playwright/test'
import { finished, measureFill, spineColumn } from './bookcase.ts'
import { main } from './catalog-filter.ts'
import { mainNav } from './dev-mode.ts'
import { recordFillScrollY, ringed, twoFrames } from './finish-moment.ts'
import { fadedCss, fadedFill, fadedMix, fadedRgb } from './finished.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, sliceSpine, startDialog, storedLibrary } from './home.ts'
import { PAUSE, sendIntent, SET_UP_NEXT, START_READING, UPDATE_PAGE } from './intents.ts'
import {
  bookId,
  bottomOf,
  COULDNT_SAVE,
  detailButton,
  failView,
  holdRoute,
  paceField,
  paceOutput,
  routeCouldntSave,
  topOf,
} from './library.ts'
import {
  ASYNC_AT,
  ASYNC_SPINE,
  asyncAt,
  doneOverACachedCopy,
  FADED_ACROSS,
  fadedPaintAt,
  fillAt,
  finishDialog,
  HOME_VIEW,
  numbersUnder,
  paintAt,
  paintShareAt,
  recordSegmentMotion,
  refocus,
  RUST_COLORS,
  RUST_HEX,
  rustShelf,
  savePage,
  segmentKind,
  segmentMotions,
  sequenceBar,
  sequencePane,
  spineFills,
} from './sequence-bar.ts'
import {
  ASYNC,
  HARD,
  HOOD,
  LEADERSHIP_SEQUENCE,
  LEARN_RUST,
  LEARN_RUST_SEQUENCE,
  PROGRAMMING,
  sequence,
  sequenceId,
  sequenceUrl,
  SEQUENCES_VIEW,
} from './sequences.ts'
import { near, rgbOf as tupleOf } from './tile-marks.ts'

const HOOD_AT = 3
/** Async Rust, finished once and the Main book again at p.372. */
const REREAD = [...finished(ASYNC.pages), { startDate: '2026-10-01', currentPage: 372 }]
const DONE = '3 of 5 Books · 1,080 of 1,900 pages · 56%'

type PaneFrame = { name: string; place: string; fill: number; solid: boolean; faded: boolean; dialog: boolean }

/**
 * Runs in the page before any script: on each animation frame, what Home's
 * Sequence pane shows (its name, its place and how far the segment in `color`
 * is filled), whether the Book's spine below is solid in that color or drawn
 * faded, and whether a dialog is open, goes into `window.paneFrames` when it
 * has changed. A frame in between two states that no web-first assertion would
 * catch is in it.
 *
 * Since Story 20.1 a finished segment is faded: the fill counts what is painted
 * in `color`, in `faded` (`finished.ts`'s `fadedMix`, resolved here as the page
 * computes it) or on its way between the two (a running `background-color`
 * transition, the finish moment's fade), so a fill that fades stays full.
 */
function recordPaneFrames({ color, faded }: { color: string; faded: string }): void {
  const store = window as unknown as { paneFrames: PaneFrame[] }
  store.paneFrames = []
  let fadedFill: string | null = null
  const read = () => {
    requestAnimationFrame(read)
    const pane = Array.from(document.querySelectorAll('main section')).find(
      (section) => section.querySelector('h2')?.textContent === 'Sequence',
    )
    if (pane === undefined) return
    if (fadedFill === null) {
      const probe = document.createElement('div')
      probe.style.background = faded
      document.body.append(probe)
      fadedFill = getComputedStyle(probe).backgroundColor
      probe.remove()
    }
    const fading = (node: Element) =>
      node.getAnimations().some((animation) => (animation as CSSTransition).transitionProperty === 'background-color')
    const painted = Array.from(pane.querySelectorAll('[role="progressbar"] *')).find((node) => {
      const background = getComputedStyle(node).backgroundColor
      return background === color || background === fadedFill || fading(node)
    })
    const slot = painted?.closest('[role="progressbar"] > *')
    const share =
      painted === undefined ? 0 : painted.getBoundingClientRect().width / slot!.getBoundingClientRect().width
    const spines = Array.from(document.querySelectorAll('main li button')).map(
      (spine) => getComputedStyle(spine).backgroundColor,
    )
    const frame = {
      name: pane.querySelector('a')?.textContent ?? '',
      place: pane.querySelector('a + p')?.textContent ?? '',
      fill: Math.round(share * 100) / 100,
      solid: spines.includes(color),
      faded: spines.includes(fadedFill),
      dialog: document.querySelector('dialog[open]') !== null,
    }
    if (JSON.stringify(store.paneFrames.at(-1)) !== JSON.stringify(frame)) store.paneFrames.push(frame)
  }
  requestAnimationFrame(read)
}

/** `recordPaneFrames`'s two colors for Learn Rust's segment `at`, in light. */
const paneColors = (at: number) => ({ color: RUST_COLORS[at], faded: fadedMix(RUST_HEX[at], 'light') })

const paneFrames = (page: Page) => page.evaluate(() => (window as unknown as { paneFrames: PaneFrame[] }).paneFrames)

/**
 * Presses **Done** with the `sequences` view held until the home view has
 * shown the Book gone: the old history entry renders in between, for frames.
 */
async function doneWithAGap(page: Page, title: string): Promise<void> {
  const release = await holdRoute(page, SEQUENCES_VIEW)
  await finishDialog(page, title).getByRole('button', { name: 'Done', exact: true }).click()
  await expect(mainBookCard(page).getByText('No Main book.', { exact: true })).toBeVisible()
  await twoFrames(page)
  await expect(finishDialog(page, title)).toBeVisible()
  release()
}

/**
 * Home, so the `sequences` view is cached, then **Done** from Async Rust's own
 * page with that view held: Home is back with the older copy. Returns the release.
 */
async function finishOverACachedCopy(page: Page, url: string): Promise<() => void> {
  const release = await doneOverACachedCopy(page, url, ASYNC.title)
  await expect(sliceSpine(page, ASYNC.title)).toHaveAccessibleName(ASYNC_SPINE)
  await twoFrames(page)
  return release
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1000 })
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.addInitScript(recordSegmentMotion)
  await page.addInitScript(recordFillScrollY, ASYNC_SPINE)
})

test.describe('Story 19.2 The finish in the pane, further', () => {
  test('[P1] a Side read started at its last page holds nothing: its segment follows the view, and Done changes only the edge, then fades it', async ({
    page,
    seededServer,
  }) => {
    await page.addInitScript(recordPaneFrames, paneColors(HOOD_AT))
    const paused = [{ startDate: '2026-09-01', currentPage: 100, pausedAt: '2026-10-05' }]
    const server = await seededServer(
      rustShelf(
        { [ASYNC.id]: { readings: [] }, [HOOD.id]: { readings: paused } },
        { mainBookId: null, sideReadBookIds: [HOOD.id] },
      ),
    )
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByRole('link')).toHaveText(['Leadership'])
    await page
      .getByRole('region', { name: 'On the side' })
      .getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true })
      .click()
    const start = startDialog(page, `Resume ${HOOD.title}?`)
    await start.getByRole('spinbutton', { name: 'Which page?', exact: true }).fill(String(HOOD.pages))
    await start.getByRole('button', { name: 'Resume', exact: true }).click()
    const dialog = finishDialog(page, HOOD.title)
    await expect(dialog).toBeVisible()
    await expect.poll(fillAt(page, HOOD_AT)).toBeGreaterThan(0.97)

    // Another tab moves the page: with the dialog open, the segment goes with it.
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: HOOD.id, page: 110 })
    await refocus(page)
    await expect.poll(fillAt(page, HOOD_AT)).toBeCloseTo(0.5, 1)
    await sendIntent(page.request, server, UPDATE_PAGE, { bookId: HOOD.id, page: HOOD.pages })
    await refocus(page)
    await expect.poll(fillAt(page, HOOD_AT)).toBeGreaterThan(0.97)
    const before = (await paneFrames(page)).length

    await doneWithAGap(page, HOOD.title)
    await expect(pane).toContainText(`${HOOD.title} finished`)
    // No fill: it is full already. It fades with the spine's ring (Story 20.1).
    await expect.poll(() => fadedPaintAt(page, HOOD_AT)).toEqual(FADED_ACROSS)
    expect((await segmentMotions(page)).map(segmentKind)).toEqual(['fade'])
    // Nor did the pane go to Leadership between the refetch and the new history entry.
    const after = (await paneFrames(page)).slice(before)
    expect(after.filter(({ name, fill }) => name !== 'Learn Rust' || fill < 0.97)).toEqual([])
  })

  test('[P1] from sending the last page to the fill no frame shows the segment fuller, or another sequence', async ({
    page,
    seededServer,
  }) => {
    await page.addInitScript(recordPaneFrames, paneColors(ASYNC_AT))
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    await expect(sequencePane(page).getByText('Book 3 of 5', { exact: true })).toBeVisible()
    await savePage(page, 400)
    await expect(finishDialog(page, ASYNC.title)).toBeVisible()
    await doneWithAGap(page, ASYNC.title)
    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)
    await expect.poll(async () => (await paneFrames(page)).at(-1)?.fill).toBeGreaterThan(0.97)

    const frames = await paneFrames(page)
    expect([...new Set(frames.map(({ name, place }) => `${name}: ${place}`))]).toEqual([
      'Learn Rust: Book 3 of 5',
      `Learn Rust: ${ASYNC.title} finished`,
    ])
    // It only ever grows: never full before the fill, then back at p.160.
    const fills = frames.map(({ fill }) => fill)
    expect(fills).toEqual(fills.toSorted((a, b) => a - b))
    expect(fills[0]).toBeCloseTo(0.4, 1)
  })

  for (const how of ['succeeds', 'fails'] as const) {
    test(`[P1] a refetch that ${how} during the fill neither stops it nor plays it again`, async ({
      page,
      seededServer,
    }) => {
      // Both fills are paused as they start, so the refetch lands in the middle of them.
      await page.addInitScript(() => {
        document.addEventListener(
          'transitionrun',
          (event) => {
            const { propertyName, target } = event as TransitionEvent
            if (propertyName !== 'width' && propertyName !== 'height') return
            for (const animation of (target as Element).getAnimations()) animation.pause()
          },
          true,
        )
      })
      const server = await seededServer(asyncAt(160))
      await page.goto(server.url)
      await expect(sequencePane(page)).toBeVisible()
      await savePage(page, 400)
      const dialog = finishDialog(page, ASYNC.title)
      await expect(dialog).toBeVisible()
      await dialog.getByRole('button', { name: 'Done', exact: true }).click()
      await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)

      if (how === 'fails') for (const view of [HOME_VIEW, SEQUENCES_VIEW]) await failView(page, view)
      await refocus(page)
      await twoFrames(page)
      const running = await sequenceBar(sequencePane(page)).evaluate((bar) =>
        bar.getAnimations({ subtree: true }).map((animation) => {
          const property = (animation as CSSTransition).transitionProperty
          animation.play()
          return property
        }),
      )
      expect(running, 'the fill goes on').toEqual(['width'])
      // It ends faded, with the spine's ring (Story 20.1).
      await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)

      await page.unrouteAll({ behavior: 'wait' })
      await refocus(page)
      await twoFrames(page)
      await expect(sequencePane(page).getByText(DONE, { exact: true })).toBeVisible()
      expect((await segmentMotions(page)).map(segmentKind)).toEqual(['fill', 'fade'])
      expect(await spineFills(page)).toHaveLength(1)
    })
  }

  test('[P1] a last-page save that finds another Main book ends the hold: the segment shows the saved page', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByText('Book 3 of 5', { exact: true })).toBeVisible()
    // The save lands; before its answer reaches the page, another tab starts Learn Rust's fourth Book.
    await page.route(`**${UPDATE_PAGE}`, async (route) => {
      const response = await route.fetch()
      await sendIntent(page.request, server, START_READING, { bookId: HOOD.id, purpose: null })
      await route.fulfill({ response })
    })
    await savePage(page, ASYNC.pages)
    await expect(pane.getByText('Book 4 of 5', { exact: true })).toBeVisible()

    await expect.poll(fillAt(page, ASYNC_AT)).toBeGreaterThan(0.97)
    expect(await paintAt(page, ASYNC_AT)).toMatchObject({ start: 'outline', end: 'outline', line: 2 })
    await expect(page.getByRole('dialog')).toHaveCount(0)
    expect(await segmentMotions(page)).toEqual([])
  })

  test('[P1] a last-page save that failed ends the hold: a later save moves the segment', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    await expect(sequencePane(page)).toBeVisible()
    await routeCouldntSave(page, UPDATE_PAGE)
    await savePage(page, ASYNC.pages)
    await expect(mainBookCard(page).getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
    await page.unrouteAll({ behavior: 'wait' })

    await savePage(page, 200)
    await expect(sequencePane(page).getByText('2 of 5 Books · 880 of 1,900 pages · 46%', { exact: true })).toBeVisible()
    await expect.poll(fillAt(page, ASYNC_AT)).toBeCloseTo(0.5, 1)
  })

  test('[P1] a last-page save that answers after another tab paused the Main book ends the hold: the pane follows Up next', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])
    // The server takes the save before the pause; only its answer waits.
    let answer = () => {}
    const answered = new Promise<void>((resolve) => (answer = resolve))
    let taken = 0
    await page.route(`**${UPDATE_PAGE}`, async (route) => {
      const response = await route.fetch()
      taken = response.status()
      await answered
      await route.fulfill({ response })
    })
    await savePage(page, ASYNC.pages)
    await expect.poll(() => taken).toBe(200)
    // Paused, it is Up next itself, so Leadership's Book is put back there.
    await sendIntent(page.request, server, PAUSE, { bookId: ASYNC.id })
    await sendIntent(page.request, server, SET_UP_NEXT, { bookId: HARD.id })
    await refocus(page)
    // The page field is gone before its save has answered.
    await expect(mainBookCard(page).getByText('No Main book.', { exact: true })).toBeVisible()
    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])

    answer()
    await expect(pane.getByRole('link')).toHaveText(['Leadership'])
    await expect(pane.getByText('Up next: Book 2 of 4', { exact: true })).toBeVisible()
  })

  test("[P1] while a re-read's Finish dialog is open its segment stays faded with the finished edge, re-inked to its 93%", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(rustShelf({ [ASYNC.id]: { readings: REREAD } }))
    await page.goto(server.url)
    await expect(sequencePane(page)).toBeVisible()
    await savePage(page, ASYNC.pages)
    await expect(finishDialog(page, ASYNC.title)).toBeVisible()
    // The dialog stays open; only its paint goes, so the pane's own pixels can be read.
    await page.addStyleTag({
      content: 'dialog { opacity: 0 !important } dialog::backdrop { background: transparent !important }',
    })
    // Story 20.1: the full color is the re-ink, from the left to p.372 of 400 (93%); the rest is faded.
    const reinked = await paintShareAt(page, ASYNC_AT, RUST_COLORS[ASYNC_AT])
    expect(reinked.start).toBe('edge')
    expect(reinked.share).toBeGreaterThan(0.85)
    expect(reinked.share).toBeLessThan(0.93)
    const faded = await paintShareAt(page, ASYNC_AT, fadedCss(RUST_HEX[ASYNC_AT], 'light'))
    expect(faded).toMatchObject({ end: 'edge' })
    expect(faded.share).toBeGreaterThan(0)
    expect(faded.share).toBeLessThan(0.1)
    await expect(finishDialog(page, ASYNC.title)).toBeVisible()
  })

  test('[P1] a re-read paused in another tab while its Finish dialog is open is Up next, not finished', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(rustShelf({ [ASYNC.id]: { readings: REREAD } }, { upNextBookId: null }))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane.getByText('Book 3 of 5', { exact: true })).toBeVisible()
    await savePage(page, ASYNC.pages)
    await expect(finishDialog(page, ASYNC.title)).toBeVisible()

    await sendIntent(page.request, server, PAUSE, { bookId: ASYNC.id })
    await refocus(page)
    await expect(pane.getByText('Up next: Book 3 of 5', { exact: true })).toBeVisible()
    await expect(pane).not.toContainText('finished')
    await expect(finishDialog(page, ASYNC.title)).toBeVisible()
  })

  test('[P1] when the sequences view fails after Done the place stays with the cached copy, until a later fetch', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    await failView(page, SEQUENCES_VIEW)
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(`Finished ${ASYNC.title}. 7 of 13 finished.`)
    await expect(pane.getByText('2 of 5 Books · 1,080 of 1,900 pages · 56%', { exact: true })).toBeVisible()
    await expect(pane.getByText('Book 3 of 5', { exact: true })).toBeVisible()
    await expect(pane).not.toContainText('finished')

    await page.unrouteAll({ behavior: 'wait' })
    await refocus(page)
    await expect(pane).toContainText(`${ASYNC.title} finished`)
    await expect(pane.getByText(DONE, { exact: true })).toBeVisible()
    expect(await segmentMotions(page)).toEqual([])
  })

  test('[P1] when the home view fails after Done the segment waits with the numbers moved on, and both fill once it is back', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    await failView(page, HOME_VIEW)
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(pane.getByText(DONE, { exact: true })).toBeVisible()
    await twoFrames(page)
    expect(await fillAt(page, ASYNC_AT)()).toBeCloseTo(0.4, 1)
    expect(await segmentMotions(page)).toEqual([])

    await page.unrouteAll({ behavior: 'wait' })
    await refocus(page)
    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)
    expect((await segmentMotions(page, 'fill'))[0].from).toBeCloseTo(0.4, 1)
    expect(await spineFills(page)).toHaveLength(1)
    await expect(page.getByRole('status')).toHaveText(
      `Finished ${ASYNC.title}. 7 of 13 finished. Learn Rust: 3 of 5 Books.`,
    )
  })

  test('[P1] a Main book started in another tab ends the visit, and it does not resume when there is none again', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await savePage(page, ASYNC.pages)
    await finishDialog(page, ASYNC.title).getByRole('button', { name: 'Done', exact: true }).click()
    await expect(pane).toContainText(`${ASYNC.title} finished`)
    await expect.poll(() => paintAt(page, ASYNC_AT)).toMatchObject({ start: 'edge', end: 'edge' })

    await sendIntent(page.request, server, START_READING, { bookId: HARD.id, purpose: null })
    await refocus(page)
    await expect(pane.getByText('Book 2 of 4', { exact: true })).toBeVisible()
    await expect(pane.getByRole('link')).toHaveText(['Leadership'])
    // Paused there too: Up next again, on the same history entry as the finish.
    await sendIntent(page.request, server, PAUSE, { bookId: HARD.id })
    await refocus(page)
    await expect(pane.getByText('Up next: Book 2 of 4', { exact: true })).toBeVisible()
    expect(await segmentMotions(page, 'fill')).toHaveLength(1)
  })

  for (const motion of ['no-preference', 'reduce'] as const) {
    test(`[P1] a sequences view that comes late with no cached copy brings the pane at the start page, and both then go (${motion})`, async ({
      page,
      seededServer,
    }) => {
      await page.emulateMedia({ colorScheme: 'light', reducedMotion: motion })
      const server = await seededServer(asyncAt(160))
      await page.goto(`${server.url}/book/${ASYNC.id}`)
      const release = await holdRoute(page, SEQUENCES_VIEW)
      await detailButton(page, 'Mark finished').click()
      await finishDialog(page, ASYNC.title).getByRole('button', { name: 'Done', exact: true }).click()
      const spine = sliceSpine(page, ASYNC.title)
      await expect(spine).toHaveAccessibleName(ASYNC_SPINE)
      await expect(mainBookCard(page).getByRole('button', { name: `Resume ${HARD.title}`, exact: true })).toBeFocused()
      await twoFrames(page)
      await expect(sequencePane(page)).toHaveCount(0)
      const faded = await fadedFill(page, RUST_HEX[ASYNC_AT], 'light')
      // Waiting, the spine is neither full nor faded yet (Story 20.1): an outline filled to its start.
      await expect(spine).not.toHaveCSS('background-color', RUST_COLORS[ASYNC_AT])
      await expect(spine).not.toHaveCSS('background-color', faded)
      await expect(page.getByRole('status')).toHaveText('')

      release()
      // Both end faded (Story 20.1).
      await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
      await expect(spine).toHaveCSS('background-color', faded)
      await expect(page.getByRole('status')).toHaveText(/ Learn Rust: 3 of 5 Books\.$/)
      const [fills, spines] = [await segmentMotions(page, 'fill'), await spineFills(page)]
      if (motion === 'reduce') expect([fills, spines]).toEqual([[], []])
      else {
        expect(fills).toHaveLength(1)
        expect(fills[0].from).toBeCloseTo(0.4, 1)
        expect(Math.abs(fills[0].at - spines[0])).toBeLessThan(100)
      }
    })
  }

  test('[P1] while the sequences view is on its way the pane keeps the whole cached copy, the place included; then it names the finished Book', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    const release = await finishOverACachedCopy(page, server.url)
    const pane = sequencePane(page)
    // The place and the numbers are from the one copy (AR95): never "finished" beside "2 of 5 Books".
    await expect(pane.getByText('Book 3 of 5', { exact: true })).toBeVisible()
    await expect(pane.getByText('2 of 5 Books · 840 of 1,900 pages · 44%', { exact: true })).toBeVisible()
    await expect(pane).not.toContainText('finished')

    release()
    await expect(pane.getByText(`${ASYNC.title} finished`, { exact: true })).toBeVisible()
    await expect(pane.getByText(DONE, { exact: true })).toBeVisible()
  })

  test('[P1] a re-read that waits for the sequences view stays faded and re-inked to 93%, spine and segment; then both re-inks fill and fade with the ring', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(rustShelf({ [ASYNC.id]: { readings: REREAD } }))
    const release = await finishOverACachedCopy(page, server.url)
    const spine = sliceSpine(page, ASYNC.title)
    // Story 20.1: faded, with the full color back to p.372 of 400 (93%) on the spine and on the segment.
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, RUST_HEX[ASYNC_AT], 'light'))
    const reink = measureFill(await spineColumn(page, spine), tupleOf(RUST_COLORS[ASYNC_AT]))
    expect(Math.abs(reink.fillPx - 0.93 * reink.areaPx)).toBeLessThanOrEqual(3)
    expect(near(reink.above, fadedRgb(RUST_HEX[ASYNC_AT], 'light')), `above the re-ink: ${reink.above}`).toBe(true)
    const reinked = await paintShareAt(page, ASYNC_AT, RUST_COLORS[ASYNC_AT])
    expect(reinked.share).toBeGreaterThan(0.85)
    expect(reinked.share).toBeLessThan(0.93)
    expect((await paintShareAt(page, ASYNC_AT, fadedCss(RUST_HEX[ASYNC_AT], 'light'))).end).toBe('edge')
    expect(await ringed(spine)).toBe(false)
    expect([await segmentMotions(page), await spineFills(page)]).toEqual([[], []])
    await expect(page.getByRole('status')).toHaveText('')

    release()
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect(page.getByRole('status')).toHaveText(
      `Finished ${ASYNC.title} again. 7 of 13 finished. Learn Rust: 3 of 5 Books.`,
    )
    // The re-inks fill from 93% together, then fade with the ring.
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, RUST_HEX[ASYNC_AT], 'light'))
    await twoFrames(page)
    const motions = await segmentMotions(page)
    expect(motions.map(segmentKind)).toEqual(['fill', 'fade'])
    expect(motions[0].from).toBeCloseTo(0.93, 1)
    const fills = await spineFills(page)
    expect(fills).toHaveLength(1)
    expect(Math.abs(motions[0].at - fills[0]), 'the segment and the spine fill together').toBeLessThan(100)
    expect(await fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
  })

  test('[P1] under reduced motion the spine and the segment are full and faded in one frame, after a wait too', async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await page.addInitScript(recordPaneFrames, paneColors(ASYNC_AT))
    const looks = async () => [
      ...new Set(
        (await paneFrames(page)).map(
          ({ fill, solid, faded }) =>
            `${fill > 0.97 ? 'full' : 'part'} ${faded ? 'faded' : solid ? 'solid' : 'outline'}`,
        ),
      ),
    ]
    const server = await seededServer(asyncAt(160))
    const release = await finishOverACachedCopy(page, server.url)
    expect(await looks()).toEqual(['part outline'])
    release()
    await expect.poll(looks).toHaveLength(2)
    // A full segment beside a spine still filling would be the moment left to its fallback timer (Story 20.1: both faded).
    expect(await looks()).toEqual(['part outline', 'full faded'])

    // From the page field both views are in by the new entry: its first frame is already full.
    const other = await seededServer(asyncAt(160))
    await page.goto(other.url)
    await expect(sequencePane(page)).toBeVisible()
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
    const frames = await paneFrames(page)
    const after = frames.slice(frames.findLastIndex(({ dialog }) => dialog) + 1)
    expect(after.map(({ fill, faded }) => [fill > 0.97, faded])).toEqual([[true, true]])
  })

  test('[P1] Home pressed while on Home ends the visit: the pane follows Up next and nothing replays', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(asyncAt(160))
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await savePage(page, ASYNC.pages)
    await finishDialog(page, ASYNC.title).getByRole('button', { name: 'Done', exact: true }).click()
    await expect(pane).toContainText(`${ASYNC.title} finished`)
    await expect.poll(() => paintAt(page, ASYNC_AT)).toMatchObject({ start: 'edge', end: 'edge' })

    // Home stays mounted, with no Main book: only the history entry is new.
    await mainNav(page).getByRole('link', { name: 'Home', exact: true }).click()
    await expect(pane.getByText('Up next: Book 2 of 4', { exact: true })).toBeVisible()
    await expect(pane.getByRole('link')).toHaveText(['Leadership'])
    await twoFrames(page)
    expect(await segmentMotions(page, 'fill')).toHaveLength(1)
    expect(await spineFills(page)).toHaveLength(1)
  })

  test('[P1] a Main book in no sequence waits for nothing: its spine plays and status speaks while the sequences view loads', async ({
    page,
    seededServer,
  }) => {
    const reading = { readings: [{ startDate: '2026-10-01', currentPage: 100 }] }
    const server = await seededServer(
      rustShelf({ [ASYNC.id]: { readings: [] }, [PROGRAMMING.id]: reading }, { mainBookId: PROGRAMMING.id }),
    )
    await page.addInitScript(recordFillScrollY, `${PROGRAMMING.title} by ${PROGRAMMING.authors[0]}, finished`)
    await page.goto(`${server.url}/book/${PROGRAMMING.id}`)
    const release = await holdRoute(page, SEQUENCES_VIEW)
    await detailButton(page, 'Mark finished').click()
    await finishDialog(page, PROGRAMMING.title).getByRole('button', { name: 'Done', exact: true }).click()

    await expect.poll(() => spineFills(page)).toHaveLength(1)
    await expect(page.getByRole('status')).toHaveText(`Finished ${PROGRAMMING.title}. 7 of 13 finished.`)
    await expect(sequencePane(page)).toHaveCount(0)
    // With the view, the pane is Up next's: no visit to keep it elsewhere.
    release()
    await expect(sequencePane(page).getByText('Up next: Book 2 of 4', { exact: true })).toBeVisible()
    expect(await segmentMotions(page)).toEqual([])
  })
})

test.describe('Epic 19 retro item 125 A finish that fills Up next (ATDD)', () => {
  /** Async Rust finished from the page field, at p.160 before; Hard Conversations only parked in Up next. */
  async function finishThatFills(page: Page, url: string): Promise<void> {
    await page.goto(url)
    await expect(sequencePane(page).getByText('Book 3 of 5', { exact: true })).toBeVisible()
    await savePage(page, ASYNC.pages)
    await finishDialog(page, ASYNC.title).getByRole('button', { name: 'Done', exact: true }).click()
  }
  const parked = () => asyncAt(160, { upNextChosenByHand: false })

  // Catches a segment that doesn't play, or a `status` that leaves out the sequence, when the
  // Book the finish put in Up next is in the finished Book's own sequence (E19-V1).
  test('[P1] AC-1 a finish that fills Up next plays the segment once with the spine, says the sequence, and keeps the pane on the finished Book', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(parked())
    await finishThatFills(page, server.url)

    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)

    const [fill] = await segmentMotions(page, 'fill')
    expect(fill.segment).toBe(ASYNC_AT)
    expect(fill.from).toBeCloseTo(0.4, 1)
    const spines = await spineFills(page)
    expect(spines).toHaveLength(1)
    expect(Math.abs(fill.at - spines[0]), 'the segment and the spine start together').toBeLessThan(100)
    await expect(page.getByRole('status')).toHaveText(
      `Finished ${ASYNC.title}. 7 of 13 finished. Learn Rust: 3 of 5 Books.`,
    )
    const pane = sequencePane(page)
    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])
    await expect(pane.getByText(`${ASYNC.title} finished`, { exact: true })).toBeVisible()
    await expect(pane.getByText(DONE, { exact: true })).toBeVisible()
    await expect(
      mainBookCard(page).getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true }),
    ).toBeFocused()
    // The finish did fill: without it, this would be the leaf with a hand-chosen Up next again.
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: false })
    // The moment is over once its ring has gone; a second fill soon after the first is counted by then.
    await expect.poll(() => ringed(sliceSpine(page, ASYNC.title))).toBe(false)
    // It ends faded, with the ring (Story 20.1).
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
    await twoFrames(page)
    expect((await segmentMotions(page)).map(segmentKind)).toEqual(['fill', 'fade'])
    expect(await spineFills(page)).toHaveLength(1)
  })

  // Catches a pane that drops the finished Book's saved page between **Done** and the fill, since
  // the Book the finish put in Up next is in the same sequence anyway.
  test('[P1] from sending the last page to the fill no frame shows the segment fuller, or the filled Book in the pane', async ({
    page,
    seededServer,
  }) => {
    await page.addInitScript(recordPaneFrames, paneColors(ASYNC_AT))
    const server = await seededServer(parked())
    await page.goto(server.url)
    await expect(sequencePane(page).getByText('Book 3 of 5', { exact: true })).toBeVisible()
    await savePage(page, ASYNC.pages)
    await expect(finishDialog(page, ASYNC.title)).toBeVisible()
    await doneWithAGap(page, ASYNC.title)
    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)
    await expect.poll(async () => (await paneFrames(page)).at(-1)?.fill).toBeGreaterThan(0.97)

    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: false })
    const frames = await paneFrames(page)
    expect([...new Set(frames.map(({ name, place }) => `${name}: ${place}`))]).toEqual([
      'Learn Rust: Book 3 of 5',
      `Learn Rust: ${ASYNC.title} finished`,
    ])
    const fills = frames.map(({ fill }) => fill)
    expect(fills).toEqual(fills.toSorted((a, b) => a - b))
    expect(fills[0]).toBeCloseTo(0.4, 1)
  })

  // Catches a Main book of that same sequence that doesn't end the visit, or only hides it until
  // there is none again, or a visit whose end fills something again (E19-V2).
  test('[P1] AC-2 the filled Book started in another tab ends the visit: the pane stays on the sequence and moves to its place', async ({
    page,
    seededServer,
  }) => {
    // Tall enough that the finished spine stays in view once there is a Main book again: a second
    // fill would then start within frames, not after a scroll.
    await page.setViewportSize({ width: 1280, height: 1200 })
    const server = await seededServer(parked())
    await finishThatFills(page, server.url)
    const pane = sequencePane(page)
    await expect(pane.getByText(`${ASYNC.title} finished`, { exact: true })).toBeVisible()
    // Seen before the screenshot below, which ends a running fill.
    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)
    // It ends faded, with the ring (Story 20.1).
    await expect.poll(() => fadedPaintAt(page, ASYNC_AT)).toEqual(FADED_ACROSS)
    // Without the fill, Rust Under the Hood would be Book 4 of 5 all the same.
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: false })

    await sendIntent(page.request, server, START_READING, { bookId: HOOD.id, purpose: null })
    await refocus(page)

    await expect(pane.getByText('Book 4 of 5', { exact: true })).toBeVisible()

    await expect(pane).not.toContainText('finished')
    await expect(pane.getByRole('link')).toHaveText(['Learn Rust'])
    await expect(mainBookCard(page).getByRole('link', { name: HOOD.title, exact: true })).toBeVisible()
    // A second fill would have started by then; two frames are too few.
    await twoFrames(page)
    await twoFrames(page)
    expect(await segmentMotions(page, 'fill')).toHaveLength(1)
    expect(await spineFills(page)).toHaveLength(1)

    // Paused there too: no Main book again, on the same history entry, and the visit stays over.
    await sendIntent(page.request, server, PAUSE, { bookId: HOOD.id })
    await refocus(page)
    await expect(pane.getByText('Up next: Book 4 of 5', { exact: true })).toBeVisible()
    await expect(pane).not.toContainText('finished')
    await twoFrames(page)
    await twoFrames(page)
    expect(await segmentMotions(page, 'fill')).toHaveLength(1)
    expect(await spineFills(page)).toHaveLength(1)
  })

  // Catches a moment that doesn't wait for the `sequences` view, and so reads the older copy's counts.
  test('[P1] finished from Book detail, the moment waits for the sequences view, then plays once and says its new count', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(parked())
    const release = await finishOverACachedCopy(page, server.url)
    await expect(
      mainBookCard(page).getByRole('button', { name: `Start reading ${HOOD.title}`, exact: true }),
    ).toBeFocused()
    expect(await fillAt(page, ASYNC_AT)()).toBeCloseTo(0.4, 1)
    expect([await segmentMotions(page), await spineFills(page)]).toEqual([[], []])
    await expect(page.getByRole('status')).toHaveText('')

    release()
    await expect.poll(async () => (await segmentMotions(page, 'fill')).length).toBe(1)
    const [[fill], [started]] = [await segmentMotions(page, 'fill'), await spineFills(page)]
    expect(fill.from).toBeCloseTo(0.4, 1)
    expect(Math.abs(fill.at - started), 'the segment and the spine start together').toBeLessThan(100)
    await expect(page.getByRole('status')).toHaveText(
      `Finished ${ASYNC.title}. 7 of 13 finished. Learn Rust: 3 of 5 Books.`,
    )
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: false })
  })

  // Catches a segment that plays over a copy that doesn't know of the finish.
  test('[P2] when the sequences view fails after Done the spine plays alone, and a later fetch names the finished Book with no motion', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(parked())
    await page.goto(server.url)
    const pane = sequencePane(page)
    await expect(pane).toBeVisible()
    await savePage(page, ASYNC.pages)
    const dialog = finishDialog(page, ASYNC.title)
    await expect(dialog).toBeVisible()
    await failView(page, SEQUENCES_VIEW)
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(page.getByRole('status')).toHaveText(`Finished ${ASYNC.title}. 7 of 13 finished.`)
    await expect.poll(() => spineFills(page)).toHaveLength(1)
    await expect(pane.getByText('Book 3 of 5', { exact: true })).toBeVisible()
    expect(await segmentMotions(page)).toEqual([])

    await page.unrouteAll({ behavior: 'wait' })
    await refocus(page)
    await expect(pane.getByText(`${ASYNC.title} finished`, { exact: true })).toBeVisible()
    await expect(pane.getByText(DONE, { exact: true })).toBeVisible()
    expect(storedLibrary(server)).toMatchObject({ mainBookId: null, upNextBookId: HOOD.id, upNextChosenByHand: false })
    await twoFrames(page)
    expect(await segmentMotions(page)).toEqual([])
    expect(await spineFills(page)).toHaveLength(1)
  })
})

test.describe('Story 19.2 The bar and the pane, further', () => {
  test("[P1] the open sequence's numbers go and come back as the window is resized", async ({ page, seededServer }) => {
    // 50 Books at 16px, 4px apart, need 996px: more than the bar has at 1024px, less than at 1440px.
    const many = Array.from({ length: 50 }, (_, n) => ({ id: bookId(100 + n), title: `Many ${n}`, pages: 300 }))
    const server = await seededServer({ books: many, sequences: [sequence(sequenceId(1), 'Many', many)] })
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(sequenceUrl(server, sequenceId(1)))
    const bar = sequenceBar(main(page), 'Many')
    await expect(bar).toBeVisible()
    const numbers = async () => (await numbersUnder(bar)).length
    await expect.poll(numbers).toBe(50)
    await page.setViewportSize({ width: 1024, height: 900 })
    await expect.poll(numbers).toBe(0)
    await page.setViewportSize({ width: 1440, height: 900 })
    await expect.poll(numbers).toBe(50)
  })

  test('[P1] a long sequence name in the pane is one line with its whole name, over the numbers, with no sideways scroll', async ({
    page,
    seededServer,
  }) => {
    const name =
      'Everything to learn about systems programming in Rust before winter, in the order my colleagues suggest'
    const server = await seededServer(
      rustShelf({}, { sequences: [{ ...LEARN_RUST_SEQUENCE, name }, LEADERSHIP_SEQUENCE] }),
    )
    await page.setViewportSize({ width: 1024, height: 900 })
    await page.goto(server.url)
    const pane = sequencePane(page)
    const link = pane.getByRole('link', { name, exact: true })
    await expect(link).toBeVisible()
    const box = (await link.boundingBox())!
    expect(box.height).toBe(24)
    expect(box.x + box.width).toBeLessThanOrEqual((await pane.boundingBox())!.x + (await pane.boundingBox())!.width)
    const numbers = pane.getByText('2 of 5 Books · 840 of 1,900 pages · 44%', { exact: true })
    expect(await topOf(numbers)).toBeGreaterThanOrEqual((await bottomOf(link)) - 1)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBe(0)
  })

  test("[P1] the finished Book's place is one line where there is room, and a long title leaves the name its own", async ({
    page,
    seededServer,
  }) => {
    const long =
      'Async Rust in Practice: Futures, Executors and Cancellation for People Who Have to Keep a Service Running'
    for (const [width, title] of [
      [1280, ASYNC.title],
      [1024, ASYNC.title],
      [1024, long],
    ] as const) {
      await page.setViewportSize({ width, height: 1000 })
      const reading = { title, readings: [{ startDate: '2026-10-01', currentPage: 160 }] }
      const server = await seededServer(rustShelf({ [ASYNC.id]: reading }))
      await page.goto(server.url)
      const pane = sequencePane(page)
      await expect(pane).toBeVisible()
      await savePage(page, ASYNC.pages)
      await finishDialog(page, title).getByRole('button', { name: 'Done', exact: true }).click()
      const place = pane.getByText(`${title} finished`, { exact: true })
      await expect(place).toBeVisible()
      const [line, box] = [(await place.boundingBox())!, (await pane.boundingBox())!]
      if (title === ASYNC.title) expect(line.height, `${width}px`).toBe(21)
      expect(line.x + line.width).toBeLessThanOrEqual(box.x + box.width)
      const name = pane.getByRole('link', { name: 'Learn Rust', exact: true })
      expect(await name.evaluate((link) => link.scrollWidth - link.clientWidth)).toBe(0)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBe(0)
    }
  })

  test("[P1] the open sequence's pace field follows a new Measured pace until it is typed in, and an empty one moves nothing", async ({
    page,
    seededServer,
  }) => {
    const paused = [{ startDate: '2026-11-01', currentPage: 100, pausedAt: '2026-11-20' }]
    const server = await seededServer(rustShelf({ [HOOD.id]: { readings: paused } }))
    await page.goto(sequenceUrl(server, LEARN_RUST))
    const field = paceField(page)
    await expect(field).toHaveValue('')

    // The first measured finish, made while the open sequence isn't on screen: Back shows its older copy first.
    await main(page).getByRole('link', { name: HOOD.title, exact: true }).first().click()
    await detailButton(page, 'Mark finished').click()
    const dialog = finishDialog(page, HOOD.title)
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await page.goBack()
    await expect(field).toHaveValue(/^\d+(\.\d)?$/)
    await expect(paceOutput(page)).toHaveText(/^About /)

    const addAt = () => topOf(main(page).getByRole('heading', { name: 'Add a Book', exact: true }))
    const before = await addAt()
    await field.fill('')
    await expect(paceOutput(page)).toHaveText('')
    expect(await addAt()).toBe(before)
    // Cleared by hand is typed too: a refetch doesn't fill it again.
    const answered = page.waitForResponse(SEQUENCES_VIEW)
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange', { bubbles: true })))
    await answered
    await twoFrames(page)
    await expect(field).toHaveValue('')
  })
})
