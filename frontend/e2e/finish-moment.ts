// Shared by the Story 3.7 finish-moment specs (finish-moment.spec.ts and
// finish-moment-follow-ups.spec.ts): the seeded libraries, the init scripts
// that record motion, scrolls and the fill's start, and the locators and
// steps of a finish. How motion is observed is told in finish-moment.spec.ts.

import type { Locator, Page } from '@playwright/test'
import { ACCENT, shelfOf } from './bookcase.ts'
import { DUNE, LEFT_HAND, LEFT_HAND_ID, mainAt, mainBookCard } from './home.ts'
import { bookId } from './library.ts'

export const TITLE = LEFT_HAND.title
export const PURPOSE = 'To see how Le Guin builds a world'
export const EARLIER = '2026-10-25T21:00:00+01:00'
export const SPINE_COLOR = { hex: '#4F7096', rgb: 'rgb(79, 112, 150)' }
/** What the ring may animate; anything else on the spine is the fill. */
export const RING_PROPERTIES = new Set([
  'box-shadow',
  'boxShadow',
  'outline',
  'outline-color',
  'outlineColor',
  'outline-offset',
  'outlineOffset',
])

/** The Main book at p.300 of 330, never finished, in a known color, plus Dune: 0 of 2 finished. */
export const MAIN_AT_300 = mainAt(300, {
  book: { spineColorUser: SPINE_COLOR.hex },
  reading: { startDate: '2026-10-01', purpose: PURPOSE, lastProgressUpdate: EARLIER },
  others: [DUNE],
})

/**
 * The same Main book among 120 Books by "Author", with no Up next. A finish
 * from the page field is a page logged at the server's now, its newest touch,
 * so after it the finished Book stands first in the slice (Story 18.1); a
 * window of `BELOW_THE_FOLD` keeps the slice itself below the fold. 0 of 121
 * finished.
 */
export const MAIN_AT_300_AMONG_120 = mainAt(300, {
  book: { spineColorUser: SPINE_COLOR.hex },
  reading: { startDate: '2026-10-01', lastProgressUpdate: EARLIER },
  others: shelfOf(120).map((book, n) => ({
    ...book,
    id: bookId(n + 1),
    pages: 300,
  })),
})

/**
 * A window height with the slice's top below the fold before the finish and
 * the finished spine not wholly in view after it, so the moment scrolls; the
 * page field stays in view, so the finish itself never scrolls the page. It
 * is 360px, the window the Story 18.1 ATDD checklist planned.
 */
export const BELOW_THE_FOLD = 360

/** A window height below a spine's height, so the finished spine can never be wholly in view. */
export const SHORTER_THAN_A_SPINE = 120

/**
 * How long the moment waits for its scroll's `scrollend` before it fills
 * anyway. Mirrors `SCROLL_FALLBACK_MS` in `src/lib/useFinishMoment.ts`; change
 * both together.
 */
export const SCROLL_FALLBACK_MS = 800

/**
 * How long the ring holds at full before it fades, with the spine (Story
 * 20.1). Mirrors `RING_HOLD_MS` in `src/lib/useFinishMoment.ts`; change both
 * together.
 */
export const RING_HOLD_MS = 600

/**
 * How far short of `SCROLL_FALLBACK_MS` a fill started by the moment's own
 * `scrollend` lands, at the least: at `BELOW_THE_FOLD` the gap from the
 * `scrollIntoView` to the fill measured 185-267ms over 20 runs, so a bound of
 * 500ms leaves room under load and still fails a fill left to the fallback.
 */
export const OWN_SCROLLEND_MARGIN_MS = 300

/** A re-read: finished in April with 5 stars, now the Main book again at p.300. 1 of 2 finished. */
export const REREAD_AT_300 = {
  mainBookId: LEFT_HAND_ID,
  books: [
    {
      ...LEFT_HAND,
      spineColorUser: SPINE_COLOR.hex,
      readings: [
        { startDate: '2026-03-01', finishDate: '2026-04-20', finishedPages: 330, currentPage: 330, rating: 5 },
        { startDate: '2026-10-01', currentPage: 300, lastProgressUpdate: EARLIER },
      ],
    },
    DUNE,
  ],
}

/**
 * The re-read of `REREAD_AT_300` among `MAIN_AT_300_AMONG_120`'s 120 Books,
 * so a window of `BELOW_THE_FOLD` keeps the slice below the fold. 1 of 121
 * finished.
 */
export const REREAD_AT_300_AMONG_120 = {
  mainBookId: LEFT_HAND_ID,
  books: [REREAD_AT_300.books[0], ...MAIN_AT_300_AMONG_120.books.slice(1)],
}

export type Motion = { spine: string | null; properties: string[]; duration: number; easing: string }
export type Scroll = { spine: string | null; options: unknown }

/**
 * Runs in the page before any script (an init script): records each CSS
 * transition or animation that starts on a spine `button` or inside it, and
 * each `scrollIntoView` call, into `window.motions` and `window.scrolls` (and
 * the call's `performance.now()` into `window.scrolledAt`), and the
 * `performance.now()` of each `scrollend` that reaches `window` into
 * `window.scrollendAt`.
 * With `strayScrollendAfter`, a frame after the `scrollIntoView` of the spine
 * with that name it also sends `window` a `scrollend` that isn't that scroll's
 * end (an earlier scroll's, arriving before the smooth scroll has come to rest),
 * and records `window.scrollY` at that moment into `window.strayScrollY`.
 */
export function recordMotion(options?: { strayScrollendAfter?: string }): void {
  const store = window as unknown as {
    motions: Motion[]
    motionAt: WeakMap<Motion, number>
    scrolls: Scroll[]
    scrolledAt: number[]
    scrollendAt: number[]
    strayScrollY?: number
  }
  store.motions = []
  store.motionAt = new WeakMap()
  store.scrolls = []
  store.scrolledAt = []
  store.scrollendAt = []
  window.addEventListener('scrollend', () => store.scrollendAt.push(performance.now()))
  const seen = new WeakSet<Animation>()
  const skip = new Set(['offset', 'computedOffset', 'easing', 'composite'])
  const note = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const spine = target.closest('button[aria-label]')
    if (spine === null) return
    for (const animation of target.getAnimations()) {
      if (seen.has(animation)) continue
      seen.add(animation)
      const effect = animation.effect as KeyframeEffect | null
      if (effect === null) continue
      const keyframes = effect.getKeyframes()
      const properties =
        'transitionProperty' in animation
          ? [(animation as CSSTransition).transitionProperty]
          : [...new Set(keyframes.flatMap((frame) => Object.keys(frame).filter((key) => !skip.has(key))))]
      const timing = effect.getTiming()
      const easing =
        timing.easing !== undefined && timing.easing !== 'linear' ? timing.easing : (keyframes[0]?.easing ?? 'linear')
      const motion = { spine: spine.getAttribute('aria-label'), properties, duration: Number(timing.duration), easing }
      store.motions.push(motion)
      // Kept beside the record, not in it, so `motions` reads as before (Story 20.1).
      store.motionAt.set(motion, performance.now())
    }
  }
  document.addEventListener('transitionrun', note, true)
  document.addEventListener('animationstart', note, true)
  const stray = options?.strayScrollendAfter
  const original = Element.prototype.scrollIntoView
  Element.prototype.scrollIntoView = function (this: Element, scrollOptions?: boolean | ScrollIntoViewOptions) {
    store.scrolls.push({ spine: this.getAttribute('aria-label'), options: scrollOptions ?? null })
    store.scrolledAt.push(performance.now())
    original.call(this, scrollOptions)
    if (stray !== undefined && this.getAttribute('aria-label') === stray)
      requestAnimationFrame(() => {
        store.strayScrollY = window.scrollY
        window.dispatchEvent(new Event('scrollend'))
      })
  }
}

/**
 * Runs in the page before any script (an init script): records `window.scrollY`
 * into `window.fillScrollY`, and `performance.now()` into `window.filledAt`,
 * each time the height transition (the fill) starts on the spine named `label`.
 */
export function recordFillScrollY(label: string): void {
  const store = window as unknown as { fillScrollY: number[]; filledAt: number[] }
  store.fillScrollY = []
  store.filledAt = []
  document.addEventListener(
    'transitionrun',
    (event) => {
      const target = event.target
      if ((event as TransitionEvent).propertyName !== 'height' || !(target instanceof Element)) return
      if (target.closest('button[aria-label]')?.getAttribute('aria-label') !== label) return
      store.fillScrollY.push(window.scrollY)
      store.filledAt.push(performance.now())
    },
    true,
  )
}

/**
 * When the `scrollIntoView` of the spine named `label` was called (its entry in
 * `window.scrolledAt`, at the index of its entry in `window.scrolls`), the
 * `window.filledAt` times, and the `window.scrollendAt` times; needs
 * `recordMotion` and `recordFillScrollY`.
 */
export function scrollAndFillTimes(
  page: Page,
  label: string,
): Promise<{ scrolledAt: number; filledAt: number[]; scrollendAt: number[] }> {
  return page.evaluate((label) => {
    const store = window as unknown as {
      scrolls: Scroll[]
      scrolledAt: number[]
      filledAt: number[]
      scrollendAt: number[]
    }
    const index = store.scrolls.findIndex((scroll) => scroll.spine === label)
    return {
      scrolledAt: index < 0 ? Number.NaN : store.scrolledAt[index],
      filledAt: store.filledAt,
      scrollendAt: store.scrollendAt,
    }
  }, label)
}

export function fillScrollY(page: Page): Promise<number[]> {
  return page.evaluate(() => (window as unknown as { fillScrollY: number[] }).fillScrollY)
}

/**
 * Runs in the page before any script (an init script): records `window.scrollY`
 * into `window.ringScrollY` each time the spine named `label` goes from
 * unringed to ringed (the `accent` box-shadow on it, its slot or inside it, as
 * `ringed` reads it). The ring comes on at once, with no transition to listen
 * for, so a `MutationObserver` watches class changes instead.
 */
export function recordRingScrollY({ label, accent }: { label: string; accent: string }): void {
  const store = window as unknown as { ringScrollY: number[] }
  store.ringScrollY = []
  let wasRinged = false
  new MutationObserver(() => {
    const spine = document.querySelector(`button[aria-label="${label}"]`)
    const isRinged =
      spine !== null &&
      [spine, spine.parentElement!, ...Array.from(spine.querySelectorAll('*'))].some((node) =>
        getComputedStyle(node).boxShadow.includes(accent),
      )
    if (isRinged && !wasRinged) store.ringScrollY.push(window.scrollY)
    wasRinged = isRinged
  }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true })
}

export function ringScrollY(page: Page): Promise<number[]> {
  return page.evaluate(() => (window as unknown as { ringScrollY: number[] }).ringScrollY)
}

export function motions(page: Page): Promise<Motion[]> {
  return page.evaluate(() => (window as unknown as { motions: Motion[] }).motions)
}

export type TimedMotion = Motion & {
  /** `performance.now()` when it was recorded, the clock of `recordSegmentMotion`'s `at`. */
  at: number
}

/** `motions` with when each was recorded (Story 20.1). Needs `recordMotion`. */
export function timedMotions(page: Page): Promise<TimedMotion[]> {
  return page.evaluate(() => {
    const store = window as unknown as { motions: Motion[]; motionAt: WeakMap<Motion, number> }
    return store.motions.map((motion) => ({ ...motion, at: store.motionAt.get(motion) ?? Number.NaN }))
  })
}

/**
 * What a motion on a spine is (Story 20.1): the ring's (only `RING_PROPERTIES`),
 * the fill (`height`), or anything else, which is the fade. `isFill` counts only
 * the fill.
 */
export function motionKind(motion: Motion): 'ring' | 'fill' | 'fade' {
  if (motion.properties.every((name) => RING_PROPERTIES.has(name))) return 'ring'
  if (motion.properties.includes('height')) return 'fill'
  return 'fade'
}

export function scrolls(page: Page): Promise<Scroll[]> {
  return page.evaluate(() => (window as unknown as { scrolls: Scroll[] }).scrolls)
}

export function resetMotion(page: Page): Promise<void> {
  return page.evaluate(() => {
    const store = window as unknown as { motions: Motion[]; scrolls: Scroll[] }
    store.motions = []
    store.scrolls = []
  })
}

/** The fill (`height`) on Left Hand's finished spine; the fade that follows the ring is not one (Story 20.1, `motionKind`). */
export function isFill(motion: Motion): boolean {
  return motion.spine?.startsWith(`${TITLE} by `) === true && motionKind(motion) === 'fill'
}

export function onFinishedSpine(motion: Motion): boolean {
  return motion.spine?.startsWith(`${TITLE} by `) === true
}

/** Two animation frames: a moment started by the render that showed the spine has begun by then. */
export function twoFrames(page: Page): Promise<void> {
  return page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  )
}

export function homeBookcase(page: Page): Locator {
  return page.getByRole('main').getByRole('region', { name: 'Bookcase', exact: true })
}

/** The bookcase header's finish line, any variant. */
export function finishLine(page: Page): Locator {
  return homeBookcase(page).getByText(/^Finished .+\.$/)
}

export function meter(page: Page): Locator {
  return homeBookcase(page).getByRole('progressbar', { name: 'Books finished', exact: true })
}

export function finishedSpine(page: Page): Locator {
  return page
    .getByRole('main')
    .getByRole('list', { name: /^Bookcase slice, \d+ rows?$/ })
    .getByRole('button', { name: `${TITLE} by Ursula K. Le Guin, finished`, exact: true })
}

export function noMainHeading(page: Page): Locator {
  return mainBookCard(page).getByRole('heading', { name: 'No Main book.', exact: true })
}

/** Whether the spine, its slot or anything inside it shows the accent ring (light theme's accent unless given). */
export function ringed(spine: Locator, accent = ACCENT): Promise<boolean> {
  return spine.evaluate(
    (element, accent) =>
      [element, element.parentElement!, ...Array.from(element.querySelectorAll('*'))].some((node) =>
        getComputedStyle(node).boxShadow.includes(accent),
      ),
    accent,
  )
}

/**
 * Where the running fill started, in px, and the spine body's height (polled
 * each frame until the fill runs), on the spine named `label` (Left Hand's
 * finished spine unless given), for at most `timeout` ms when given.
 */
export async function fillStart(
  page: Page,
  label = `${TITLE} by Ursula K. Le Guin, finished`,
  timeout?: number,
): Promise<{ from: number; body: number }> {
  const start = await page.waitForFunction(
    (label) => {
      const spine = document.querySelector(`button[aria-label="${label}"]`)
      for (const node of spine === null ? [] : Array.from(spine.querySelectorAll('*'))) {
        const running = node
          .getAnimations()
          .find((animation) => (animation as CSSTransition).transitionProperty === 'height')
        const from = (running?.effect as KeyframeEffect | null | undefined)?.getKeyframes()[0]?.height
        if (typeof from !== 'string') continue
        // The keyframe keeps a percentage of the body, or is a resolved length.
        const body = node.parentElement!.clientHeight
        return { from: from.endsWith('%') ? (parseFloat(from) / 100) * body : parseFloat(from), body }
      }
      return null
    },
    label,
    timeout === undefined ? { polling: 'raf' } : { polling: 'raf', timeout },
  )
  return (await start.jsonValue())!
}

/** What one spine shows in a frame, as `recordSpineLevels` records it. */
export type SpineLevel = {
  /** Its full color's height as a percentage of the spine's body, the line left out; 0 with no full color. */
  level: number
  /** The line's width on top of the full color, in px; 0 without one. */
  line: number
  /** Whether a dialog is open. */
  dialog: boolean
  name: string
}

/**
 * Records what the slice's spine of the Book `title` shows, whose Spine color
 * is `color` (as computed): one entry for the first frame, then one for each
 * frame that differs from the last. A frame in which the spine isn't in the
 * page is skipped, so the record doesn't show that it was gone. Call it on a
 * rendered page. It reads boxes, not pixels, because an open dialog's backdrop
 * covers the spine (Epic 20 retro item 135). Calling it again starts a new
 * record.
 */
export async function recordSpineLevels(page: Page, title: string, color: string): Promise<void> {
  await page.evaluate(
    ({ title, color }) => {
      const levels: SpineLevel[] = []
      const store = window as unknown as { spineLevels: SpineLevel[] }
      store.spineLevels = levels
      const sample = () => {
        if (store.spineLevels !== levels) return
        requestAnimationFrame(sample)
        const spine = document.querySelector(`button[aria-label^="${title} by "]`)
        if (spine === null) return
        const fill = Array.from(spine.querySelectorAll('*')).find(
          (node) => getComputedStyle(node).backgroundColor === color,
        )
        const style = fill === undefined ? null : getComputedStyle(fill)
        const share = style === null ? 0 : parseFloat(style.height) / fill!.parentElement!.clientHeight
        const now: SpineLevel = {
          level: Math.round(share * 1000) / 10,
          line: style === null ? 0 : parseFloat(style.borderTopWidth),
          dialog: document.querySelector('dialog[open]') !== null,
          name: spine.getAttribute('aria-label')!,
        }
        if (JSON.stringify(now) !== JSON.stringify(levels.at(-1))) levels.push(now)
      }
      sample()
    },
    { title, color },
  )
}

/** The record `recordSpineLevels` has made so far. */
export function spineLevels(page: Page): Promise<SpineLevel[]> {
  return page.evaluate(() => (window as unknown as { spineLevels: SpineLevel[] }).spineLevels)
}

/** The next home view response: a refetch has landed once it resolves. */
export function homeViewRefetch(page: Page): Promise<unknown> {
  return page.waitForResponse((response) => new URL(response.url()).pathname === '/api/views/home')
}

/** The Finish dialog's Done, opened from Home's page field at the last page. */
export async function finishFromPageField(page: Page): Promise<void> {
  const card = mainBookCard(page)
  await card.getByRole('spinbutton', { name: 'Page', exact: true }).fill('330')
  await card.getByRole('button', { name: 'Update', exact: true }).click()
  await page
    .getByRole('dialog', { name: `Finished ${TITLE}`, exact: true })
    .getByRole('button', { name: 'Done', exact: true })
    .click()
}

/** The Finish dialog's Done, opened from **Mark finished** on the Main book's Book detail. */
export async function finishFromBookDetail(page: Page, url: string): Promise<void> {
  await page.goto(`${url}/book/${LEFT_HAND_ID}`)
  await page.getByRole('main').getByRole('button', { name: 'Mark finished', exact: true }).click()
  await page
    .getByRole('dialog', { name: `Finished ${TITLE}`, exact: true })
    .getByRole('button', { name: 'Done', exact: true })
    .click()
}
