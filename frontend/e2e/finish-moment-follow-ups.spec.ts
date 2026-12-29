// Story 3.7 See the finish on the shelf: the leaves deferred from Epic 3
// (deferred-work.md). The ATDD checklist's green-phase follow-ups that the
// automate pass left without a leaf, and the fill ending on its own
// `transitionend` rather than the fallback timer. Helpers and how motion is
// observed: finish-moment.ts and finish-moment.spec.ts.

import type { Page } from '@playwright/test'
import { fadedFill } from './finished.ts'
import { expect, startSeededServer, test } from './fixtures.ts'
import {
  BELOW_THE_FOLD,
  finishedSpine,
  finishFromBookDetail,
  finishFromPageField,
  fillStart,
  finishLine,
  homeBookcase,
  isFill,
  MAIN_AT_300,
  MAIN_AT_300_AMONG_120,
  meter,
  motionKind,
  motions,
  noMainHeading,
  onFinishedSpine,
  OWN_SCROLLEND_MARGIN_MS,
  recordFillScrollY,
  recordMotion,
  REREAD_AT_300,
  resetMotion,
  RING_HOLD_MS,
  ringed,
  SCROLL_FALLBACK_MS,
  scrollAndFillTimes,
  scrolls,
  SPINE_COLOR,
  TITLE,
  twoFrames,
} from './finish-moment.ts'
import { FAKE_NOW, FAKE_TODAY, LEFT_HAND_ID, mainBookCard, serverAtFakeToday, slice, stopAndRemove } from './home.ts'
import { FINISH_READING } from './intents.ts'
import { ACCENT_DARK, COULDNT_SAVE, COULDNT_SAVE_BODY } from './library.ts'

/** The moment's quiet lines (AC-5): the header line and status exactly, no "!" on Home or in status, no praise. */
async function expectQuietLines(page: Page, line: string, status: string): Promise<void> {
  await expect(finishLine(page)).toHaveText(line)
  await expect(page.getByRole('status')).toHaveText(status)
  expect(await page.locator('body').innerText()).not.toContain('!')
  expect(await page.getByRole('status').textContent()).not.toContain('!')
  expect(await homeBookcase(page).innerText()).not.toMatch(/\b(great|well done|congrat|amazing|awesome|nice)/i)
  await expect(page.locator('canvas, audio, video')).toHaveCount(0)
}

// Deferred from Story 3.7's review (deferred-work.md, epic 3): the ATDD
// checklist's green-phase follow-ups the automate pass left without a leaf.
test.describe('Story 3.7 See the finish on the shelf (green-phase follow-ups)', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
    await page.context().addInitScript(recordMotion)
  })

  test('[P3] AC-1 in the dark theme the spine fills and takes the dark accent ring, which then goes, and ends faded toward the dark wall', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'no-preference' })
    const server = await serverAtFakeToday(page, 'finish-dark', MAIN_AT_300)
    try {
      await page.goto(server.url)
      await finishFromPageField(page)
      await expect(finishLine(page)).toHaveText(`Finished ${TITLE}.`)

      const spine = finishedSpine(page)
      await expect.poll(async () => (await motions(page)).filter(isFill).length).toBeGreaterThan(0)
      await expect.poll(() => ringed(spine, ACCENT_DARK)).toBe(true)
      await expect.poll(() => ringed(spine, ACCENT_DARK), { timeout: 4_000 }).toBe(false)
      // Story 20.1: the spine fades with the ring, toward the dark theme's wall.
      await expect(spine).toHaveCSS('background-color', await fadedFill(page, SPINE_COLOR.hex, 'dark'))
      await expect(noMainHeading(page)).toBeFocused()
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-2 after the moment, Back to Book detail and Forward to Home play nothing, and the header line is gone', async ({
    page,
  }) => {
    const server = await serverAtFakeToday(page, 'finish-back-forward', MAIN_AT_300)
    try {
      await finishFromBookDetail(page, server.url)
      await expect(finishLine(page)).toHaveText(`Finished ${TITLE}.`)
      await expect.poll(() => ringed(finishedSpine(page))).toBe(true)
      await expect.poll(() => ringed(finishedSpine(page)), { timeout: 4_000 }).toBe(false)
      await resetMotion(page)

      await page.goBack()
      await expect(page).toHaveURL(new RegExp(`/book/${LEFT_HAND_ID}$`))
      await expect(page.getByRole('heading', { level: 1, name: TITLE, exact: true })).toBeVisible()
      await page.goForward()
      await expect(noMainHeading(page)).toBeVisible()
      await expect(finishedSpine(page)).toBeVisible()
      await twoFrames(page)

      expect((await motions(page)).filter(onFinishedSpine)).toEqual([])
      expect((await scrolls(page)).filter((scroll) => scroll.spine?.startsWith(`${TITLE} by `))).toEqual([])
      await expect(finishLine(page)).toHaveCount(0)
      expect(await ringed(finishedSpine(page))).toBe(false)
    } finally {
      await stopAndRemove(server)
    }
  })

  test("[P2] AC-2 a couldn't-save on the first Done plays nothing, and the moment plays once after the retry succeeds", async ({
    page,
  }) => {
    const server = await serverAtFakeToday(page, 'finish-retry', MAIN_AT_300)
    try {
      let refused = false
      await page.route(`**${FINISH_READING}`, (route) => {
        if (refused) return route.continue()
        refused = true
        return route.fulfill({ status: 503, contentType: 'application/json', body: COULDNT_SAVE_BODY })
      })
      await page.goto(server.url)
      const card = mainBookCard(page)
      await card.getByRole('spinbutton', { name: 'Page', exact: true }).fill('330')
      await card.getByRole('button', { name: 'Update', exact: true }).click()
      const dialog = page.getByRole('dialog', { name: `Finished ${TITLE}`, exact: true })
      await expect(dialog).toBeVisible()
      // The Main fill's own move to 100% has ended: from here, every motion is the moment's.
      await page.waitForFunction(() => document.getAnimations().length === 0)
      await resetMotion(page)
      const done = dialog.getByRole('button', { name: 'Done', exact: true })

      await done.click()
      await expect(dialog.getByText(COULDNT_SAVE, { exact: true })).toBeVisible()
      await expect(finishLine(page)).toHaveCount(0)
      await twoFrames(page)
      expect((await motions(page)).filter(onFinishedSpine)).toEqual([])

      await done.click()
      await expect(dialog).toBeHidden()
      await expect(finishLine(page)).toHaveText(`Finished ${TITLE}.`)
      const spine = finishedSpine(page)
      await expect.poll(() => ringed(spine)).toBe(true)
      await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
      // Once: one scroll call, one fill and one fade (Story 20.1) on the finished spine.
      expect((await scrolls(page)).filter((scroll) => scroll.spine?.startsWith(`${TITLE} by `))).toHaveLength(1)
      expect((await motions(page)).filter(isFill)).toHaveLength(1)
      expect(
        (await motions(page)).filter((motion) => onFinishedSpine(motion) && motionKind(motion) === 'fade'),
      ).toHaveLength(1)
      await expect(page.getByRole('status')).toHaveText(`Finished ${TITLE}. 1 of 2 finished.`)
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P2] AC-3 and AC-5 a re-read finished from Book detail’s Mark finished fills its re-ink from the book view’s percent, then fades with the ring, with the quiet "again" lines', async ({
    page,
  }) => {
    const server = await serverAtFakeToday(page, 'finish-reread-detail', REREAD_AT_300)
    try {
      await finishFromBookDetail(page, server.url)
      await expect(finishLine(page)).toHaveText(`Finished ${TITLE} again.`)

      // Story 20.1: the re-ink fills from the book view's percent (p.300 of 330: 90%) to the top.
      const { from, body } = await fillStart(page, undefined, 4_000)
      expect(Math.abs(from - 0.9 * body)).toBeLessThanOrEqual(3)
      const spine = finishedSpine(page)
      await expect.poll(() => ringed(spine)).toBe(true)
      await expect(meter(page)).toHaveAttribute('aria-valuenow', '1')
      await expect(noMainHeading(page)).toBeFocused()
      await expectQuietLines(page, `Finished ${TITLE} again.`, `Finished ${TITLE} again. 1 of 2 finished.`)
      await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
      // One fill. Read once it is over: a fill can be running a frame before its `transitionrun` is recorded.
      expect((await motions(page)).filter(isFill)).toHaveLength(1)
      await expect(spine).toHaveCSS('background-color', await fadedFill(page, SPINE_COLOR.hex, 'light'))
    } finally {
      await stopAndRemove(server)
    }
  })

  test('[P3] AC-5 under reduced motion the finish moment is as quiet: the one line, no exclamation mark, no praise', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    const server = await serverAtFakeToday(page, 'finish-reduced-tone', MAIN_AT_300)
    try {
      await page.goto(server.url)
      await finishFromPageField(page)
      await expect.poll(() => ringed(finishedSpine(page))).toBe(true)
      await expectQuietLines(page, `Finished ${TITLE}.`, `Finished ${TITLE}. 1 of 2 finished.`)
    } finally {
      await stopAndRemove(server)
    }
  })
})

// Deferred from the review of Epic 3 retro item 26: the fill must end on the
// spine's `height` `transitionend`, not on `FILL_FALLBACK_MS` (1000 ms) in
// `useFinishMoment`. Playwright's clock is paused once the Finish dialog is
// open and only stepped a frame at a time until the fill starts, so the
// fallback timer can never fire; the CSS transition runs on real time. Since
// Story 20.1 the ring then holds on a timer and the spine fades with it, so
// the clock is stepped by the hold alone: the ring goes only if the fill had
// ended on its transitionend. The end state is read once the clock runs again.
test("[P2] Home's finish moment ends its fill on the spine's height transitionend, with the fallback timer held by a paused clock", async ({
  page,
}) => {
  const label = `${TITLE} by Ursula K. Le Guin, finished`
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.context().addInitScript(recordFillScrollY, label)
  const server = await startSeededServer(test.info(), 'finish-fill-end', MAIN_AT_300, {}, { fakeToday: FAKE_TODAY })
  try {
    await page.clock.install({ time: FAKE_NOW })
    await page.goto(server.url)
    const card = mainBookCard(page)
    await card.getByRole('spinbutton', { name: 'Page', exact: true }).fill('330')
    await card.getByRole('button', { name: 'Update', exact: true }).click()
    const dialog = page.getByRole('dialog', { name: `Finished ${TITLE}`, exact: true })
    await expect(dialog).toBeVisible()
    await page.waitForFunction(() => document.getAnimations().length === 0)
    // A minute on: ahead of the running clock, still the same day (Finished on stays today).
    const pausedAt = FAKE_NOW.getTime() + 60_000
    await page.clock.pauseAt(pausedAt)
    await dialog.getByRole('button', { name: 'Done', exact: true }).click()

    // A frame at a time until the fill's height transition has started; from then on the clock stands still.
    await expect
      .poll(
        async () => {
          await page.clock.runFor(16)
          return page.evaluate(() => (window as unknown as { filledAt: number[] }).filledAt.length)
        },
        { intervals: [50], timeout: 15_000 },
      )
      .toBeGreaterThan(0)
    const spine = finishedSpine(page)
    const percent = () => spine.evaluate((element) => (element as HTMLElement).style.getPropertyValue('--percent'))
    expect(await percent()).toMatch(/px$/)

    // The fill's height transition runs to its end on real time, with the ring on; the clock still stands.
    await page.waitForFunction(
      (label) =>
        document
          .querySelector(`button[aria-label="${label}"]`)!
          .getAnimations({ subtree: true })
          .every((animation) => (animation as CSSTransition).transitionProperty !== 'height'),
      label,
    )
    expect(await ringed(spine)).toBe(true)
    // The ring's hold, alone, on the clock: it goes, so the fill ended on its transitionend.
    await page.clock.runFor(RING_HOLD_MS)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)
    // The premise: the page's clock moved less than the 1000ms fallback since the pause.
    expect((await page.evaluate(() => Date.now())) - pausedAt).toBeLessThan(1_000)

    // The clock runs again: the spine ends in the finished fade, with no fill `--percent`.
    await page.clock.resume()
    await expect.poll(percent, { timeout: 4_000 }).toBe('')
    await expect(spine).toHaveCSS('background-color', await fadedFill(page, SPINE_COLOR.hex, 'light'))
  } finally {
    await stopAndRemove(server)
  }
})

// Deferred from the code review of spec-finish-moment-ignores-an-earlier-scrollend
// (deferred-work.md): the 1px slack in the `scrollend` gate.
test('[P2] a spine that comes to rest a fraction of a pixel past the window still fills on its own scrollend, not the fallback timer', async ({
  page,
}) => {
  const label = `${TITLE} by Ursula K. Le Guin, finished`
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
  await page.context().addInitScript(recordMotion)
  await page.context().addInitScript(recordFillScrollY, label)
  await page.setViewportSize({ width: 1280, height: BELOW_THE_FOLD })
  const server = await serverAtFakeToday(page, 'finish-fractional-rest', MAIN_AT_300_AMONG_120)
  try {
    await page.goto(server.url)
    // A fractional layout offset: the spine's bottom sits between two pixels, and a
    // `nearest` scroll at DPR 1 rests on a whole pixel, short of it.
    await page.addStyleTag({ content: 'body { padding-top: 0.4px; }' })
    await expect(slice(page)).not.toBeInViewport()
    await finishFromPageField(page)

    await expect
      .poll(async () => (await scrolls(page)).filter((scroll) => scroll.spine?.startsWith(`${TITLE} by `)))
      .toEqual([{ spine: label, options: { block: 'nearest', behavior: 'smooth' } }])
    const spine = finishedSpine(page)
    await expect.poll(() => ringed(spine)).toBe(true)
    await expect.poll(() => ringed(spine), { timeout: 4_000 }).toBe(false)

    // The premise: at rest, the spine's bottom is past the window by a fraction of a pixel.
    const past = await spine.evaluate((element) => element.getBoundingClientRect().bottom - window.innerHeight)
    expect(past).toBeGreaterThan(0)
    expect(past).toBeLessThan(1)
    // The scroll's own scrollend started the fill, well before the fallback timer could have.
    const { scrolledAt, filledAt } = await scrollAndFillTimes(page, label)
    expect(filledAt).toHaveLength(1)
    expect(filledAt[0] - scrolledAt).toBeLessThan(SCROLL_FALLBACK_MS - OWN_SCROLLEND_MARGIN_MS)
  } finally {
    await stopAndRemove(server)
  }
})
