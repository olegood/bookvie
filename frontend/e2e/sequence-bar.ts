// Shared by the Story 19.2 specs (sequence-bar.spec.ts and
// home-sequence.spec.ts): the bar and Home's Sequence pane, Learn Rust with a
// known Spine color per Book, the steps of a finish, and four measures of a
// bar: where its segments and their fills are, what is painted in them, the
// numbers under them, and an init script that records each fill's motion.
//
// The segments are hidden from assistive technology, so no role finds them. A
// segment is an outermost element inside the progressbar with DESIGN.md's 4px
// corners, and its fill is an element (it, or one inside it) whose background
// is the Book's exact Spine color. Nothing else about the markup is assumed.

import type { Locator, Page } from '@playwright/test'
import { finished } from './bookcase.ts'
import { main } from './catalog-filter.ts'
import { twoFrames } from './finish-moment.ts'
import { fadedCss } from './finished.ts'
import { expect } from './fixtures.ts'
import { mainBookCard } from './home.ts'
import { designColor, detailButton, holdRoute, refocusWindow, rgbOf } from './library.ts'
import { ASYNC, HARD, HOOD, OWNERSHIP, RUST_TITLES, SEQUENCES_VIEW, THREE_SEQUENCES } from './sequences.ts'
import { near, type Rgb, rgbOf as tupleOf } from './tile-marks.ts'
import { pixelsAt } from './typeset-covers.ts'

/** A Spine color per Book of Learn Rust, in order, each far from the bar's own colors. */
export const RUST_HEX = ['#4F7096', '#B03A2E', '#2E5A88', '#6B8E23', '#7A4E8C']
export const RUST_COLORS = RUST_HEX.map(rgbOf)
/** Async Rust in Practice, Learn Rust's third Book, in the bar (from 0) and as a finished spine. */
export const ASYNC_AT = RUST_TITLES.indexOf(ASYNC.title)
export const ASYNC_SPINE = `${ASYNC.title} by ${ASYNC.authors[0]}, finished`

/** The home view, as a route to hold or fail. */
export const HOME_VIEW = '**/api/views/home'

type SeedBook = { id: string; title: string; readings?: object[] } & Record<string, unknown>

/**
 * THREE_SEQUENCES with `RUST_COLORS`, and `changes` by Book id laid over its
 * Books. Hard Conversations, from Leadership, is in Up next unless `seed` says
 * otherwise: the builder counts a seeded Up next as chosen by hand, so Story
 * 19.3's fill won't replace it, and only the finish visit can keep Home's pane
 * on Learn Rust (Epic 18 retro item 120).
 */
export function rustShelf(changes: Record<string, object> = {}, seed: Record<string, unknown> = {}) {
  const books = (THREE_SEQUENCES.books as SeedBook[]).map((book) => {
    const at = RUST_TITLES.indexOf(book.title)
    return { ...book, ...(at === -1 ? {} : { spineColorUser: RUST_HEX[at] }), ...changes[book.id] }
  })
  return { ...THREE_SEQUENCES, upNextBookId: HARD.id, books, ...seed }
}

/**
 * Learn Rust with a Book in every state (Story 19.2's, moved from sequence-bar.spec.ts): finished; finished and being re-read
 * (paused at p.50); the Main book at p.160 of 400; on its last page, not
 * finished; never started.
 */
export const EVERY_STATE = rustShelf({
  [OWNERSHIP.id]: {
    readings: [...finished(380), { startDate: '2026-10-01', currentPage: 50, pausedAt: '2026-10-05' }],
  },
  [HOOD.id]: { readings: [{ startDate: '2026-09-01', currentPage: 220, pausedAt: '2026-10-05' }] },
})

/** `rustShelf` with the Main book, Async Rust in Practice, at `page` of 400. */
export function asyncAt(page: number, seed: Record<string, unknown> = {}) {
  return rustShelf({ [ASYNC.id]: { readings: [{ startDate: '2026-10-01', currentPage: page }] } }, seed)
}

/** A sequence's bar: the progressbar named by it. */
export function sequenceBar(scope: Page | Locator, name = 'Learn Rust'): Locator {
  return scope.getByRole('progressbar', { name, exact: true })
}

/** Home's Sequence pane. */
export function sequencePane(page: Page): Locator {
  return main(page).getByRole('region', { name: 'Sequence', exact: true })
}

/** The Finish dialog for a Book. */
export function finishDialog(page: Page, title: string): Locator {
  return page.getByRole('dialog', { name: `Finished ${title}`, exact: true })
}

/**
 * Home's page field: `page` typed and **Update** pressed, nothing awaited.
 * `finish-moment.ts`'s `finishFromPageField` goes on to press **Done**; these
 * leaves read Home while the Finish dialog is open.
 */
export async function savePage(page: Page, to: number): Promise<void> {
  const card = mainBookCard(page)
  await card.getByRole('spinbutton', { name: 'Page', exact: true }).fill(String(to))
  await card.getByRole('button', { name: 'Update', exact: true }).click()
}

/**
 * Home, so the `sequences` view is cached; then **Mark finished** on the Main
 * book `title`'s page, reached by its link, and **Done** with that view held,
 * until Home shows "No Main book.". Returns the release. As
 * `home-sequence-follow-ups.spec.ts`'s `finishOverACachedCopy`, for any title
 * (Story 20.1).
 */
export async function doneOverACachedCopy(page: Page, url: string, title: string): Promise<() => void> {
  await page.goto(url)
  await expect(sequencePane(page)).toBeVisible()
  await mainBookCard(page).getByRole('link', { name: title, exact: true }).click()
  await detailButton(page, 'Mark finished').click()
  const dialog = finishDialog(page, title)
  await expect(dialog).toBeVisible()
  const release = await holdRoute(page, SEQUENCES_VIEW)
  await dialog.getByRole('button', { name: 'Done', exact: true }).click()
  await expect(mainBookCard(page).getByText('No Main book.', { exact: true })).toBeVisible()
  return release
}

/** On Home the window regains focus, which refetches the views on screen; resolves once both have answered. */
/**
 * Presses **Done** with the `sequences` view held until the home view has
 * shown the Book gone: the old history entry renders in between, for frames.
 * `during` runs in that gap, with the view still held and the Finish dialog
 * still shown (Story 20.1 automate).
 */
export async function doneWithAGap(page: Page, title: string, during?: () => Promise<void>): Promise<void> {
  const release = await holdRoute(page, SEQUENCES_VIEW)
  await finishDialog(page, title).getByRole('button', { name: 'Done', exact: true }).click()
  await expect(mainBookCard(page).getByText('No Main book.', { exact: true })).toBeVisible()
  await twoFrames(page)
  await expect(finishDialog(page, title)).toBeVisible()
  await during?.()
  release()
}

export async function refocus(page: Page): Promise<void> {
  const answered = [HOME_VIEW, SEQUENCES_VIEW].map((view) => page.waitForResponse(view))
  await refocusWindow(page, 'visibilitychange')
  await Promise.all(answered)
}

export type Segment = {
  x: number
  y: number
  width: number
  height: number
  /** How far its fill reaches from its left edge, as a share of its width; 0 without one. */
  fill: number
  /** Every border, outline and shadow the stylesheets declare for it, as written. */
  declared: string
}

/**
 * The bar's segments in order, in viewport pixels, with each one's fill in
 * `colors[n]`. The declared lines are read from the stylesheets because
 * Chromium floors a computed 1.5px to 1px. A one-shot read: wait for the bar.
 */
export function segmentsOf(bar: Locator, colors: readonly string[] = []): Promise<Segment[]> {
  return bar.evaluate((root, colors) => {
    const rounded = (node: Element) => getComputedStyle(node).borderTopLeftRadius === '4px'
    const inside = Array.from(root.querySelectorAll('*')).filter(rounded)
    const segments = inside.filter((node) => !inside.some((other) => other !== node && other.contains(node)))
    const declaredFor = (node: Element) => {
      const found: string[] = []
      const read = (style: CSSStyleDeclaration) => {
        for (const name of ['border', 'border-width', 'border-left-width', 'outline', 'outline-width', 'box-shadow']) {
          const value = style.getPropertyValue(name)
          if (value !== '') found.push(`${name}: ${value}`)
        }
      }
      const visit = (rules: CSSRuleList) => {
        for (const rule of Array.from(rules)) {
          if (rule instanceof CSSMediaRule && !matchMedia(rule.conditionText).matches) continue
          if (rule instanceof CSSStyleRule && node.matches(rule.selectorText)) read(rule.style)
          else if ('cssRules' in rule) visit(rule.cssRules as CSSRuleList)
        }
      }
      for (const sheet of Array.from(document.styleSheets)) visit(sheet.cssRules)
      read((node as HTMLElement).style)
      return found.join('; ')
    }
    return segments.map((segment, n) => {
      const box = segment.getBoundingClientRect()
      const fill = [segment, ...Array.from(segment.querySelectorAll('*'))].find(
        (node) => getComputedStyle(node).backgroundColor === colors[n],
      )
      const reach = fill === undefined ? 0 : (fill.getBoundingClientRect().right - box.left) / box.width
      return {
        x: box.x,
        y: box.y,
        width: box.width,
        height: box.height,
        fill: Math.min(1, Math.max(0, reach)),
        declared: declaredFor(segment),
      }
    })
  }, colors)
}

/** How far each segment's fill reaches, to two decimals; `[]` while there is no bar (for `expect.poll`). */
export async function fillsOf(bar: Locator, colors: readonly string[] = RUST_COLORS): Promise<number[]> {
  if ((await bar.count()) === 0) return []
  return (await segmentsOf(bar, colors)).map(({ fill }) => Math.round(fill * 100) / 100)
}

/** The bar's own colors as CSS `rgb(…)`: a finished segment's edge and the fill line, the outline, the empty fill. */
export type BarPalette = { edge: string; outline: string; empty: string }

/** DESIGN.md's colors for the bar in a theme. */
export function barPalette(scheme: 'light' | 'dark'): BarPalette {
  const token = (name: string) => rgbOf(designColor(scheme === 'dark' ? `${name}-dark` : name))
  return { edge: token('spine-edge'), outline: token('spine-unread-outline'), empty: token('spine-unread-fill') }
}

export type Painted = {
  /** Which of the palette's lines its first and last pixel columns are, or neither. */
  start: 'edge' | 'outline' | 'other'
  end: 'edge' | 'outline' | 'other'
  /** How many CSS pixels across its middle are the Book's Spine color, and how many are empty. */
  color: number
  empty: number
  /** How many `edge` pixels stand right after the last pixel of the Spine color: 2 is the fill line, 1 an edge. */
  line: number
}

/**
 * What is painted across the middle of each segment, from a screenshot (which
 * ends a running fill): `colors[n]` is the n-th Book's Spine color. Reads
 * nothing of the markup but where the segments are. A one-shot read.
 */
export async function paintOf(
  bar: Locator,
  colors: readonly string[],
  palette: BarPalette,
  animations?: 'disabled' | 'allow',
): Promise<Painted[]> {
  const segments = await segmentsOf(bar)
  const origin = (await bar.boundingBox())!
  const points = segments.flatMap(({ x, y, width, height }) => {
    const from = Math.round(x) - Math.round(origin.x)
    const length = Math.round(x + width) - Math.round(x)
    const middle = Math.round(y + height / 2) - Math.round(origin.y)
    return Array.from({ length }, (_, n): [number, number] => [from + n, middle])
  })
  const pixels = await pixelsAt(bar, points, animations)
  const [edge, outline, empty] = [palette.edge, palette.outline, palette.empty].map(tupleOf)
  const line = (pixel: Rgb) => (near(pixel, edge, 8) ? 'edge' : near(pixel, outline, 8) ? 'outline' : 'other')
  let from = 0
  return segments.map(({ x, width }, n) => {
    const length = Math.round(x + width) - Math.round(x)
    const scan = pixels.slice(from, from + length)
    from += length
    const color = tupleOf(colors[n])
    const last = scan.findLastIndex((pixel) => near(pixel, color, 8))
    let after = last + 1
    while (last !== -1 && after < length && near(scan[after], edge, 8)) after += 1
    return {
      start: line(scan[0]),
      end: line(scan[length - 1]),
      color: scan.filter((pixel) => near(pixel, color, 8)).length,
      empty: scan.filter((pixel) => near(pixel, empty, 8)).length,
      line: last === -1 ? 0 : after - last - 1,
    }
  })
}

/** How far the pane's segment `at` (from 0) of Learn Rust is filled, for `expect.poll`. */
export const fillAt = (page: Page, at: number) => async () => (await fillsOf(sequenceBar(sequencePane(page))))[at]

/** What is painted in the pane's segment `at` (from 0) of Learn Rust, in light. A one-shot read. */
export const paintAt = async (page: Page, at: number) =>
  (await paintOf(sequenceBar(sequencePane(page)), RUST_COLORS, barPalette('light')))[at]

/**
 * How much of the pane's segment `at` (from 0) of Learn Rust is painted in
 * `css` across its middle, as a share of its pixel columns, with its first and
 * last columns as `paintOf` names them, in light (Story 20.1: `css` may be a
 * faded color, `finished.ts`'s `fadedCss`). A one-shot read.
 */
export async function paintShareAt(
  page: Page,
  at: number,
  css: string,
  animations?: 'disabled' | 'allow',
): Promise<{ share: number; start: Painted['start']; end: Painted['end'] }> {
  const bar = sequenceBar(sequencePane(page))
  const colors = RUST_COLORS.map((color, n) => (n === at ? css : color))
  const painted = (await paintOf(bar, colors, barPalette('light'), animations))[at]
  const { x, width } = (await segmentsOf(bar))[at]
  const columns = Math.round(x + width) - Math.round(x)
  return { share: Math.round((painted.color / columns) * 100) / 100, start: painted.start, end: painted.end }
}

/**
 * Whether the pane's segment `at` of Learn Rust is drawn finished, in light
 * (Story 20.1): its own color faded toward the wall across nine tenths of it
 * or more, with its first and last columns. A one-shot read, for `expect.poll`.
 * Its screenshot leaves the fade running: ending it, as `pixelsAt` does by
 * default, could finish a fade before `recordSegmentMotion` saw it.
 */
export async function fadedPaintAt(
  page: Page,
  at: number,
): Promise<{ faded: boolean; start: Painted['start']; end: Painted['end'] }> {
  const { share, start, end } = await paintShareAt(page, at, fadedCss(RUST_HEX[at], 'light'), 'allow')
  return { faded: share > 0.9, start, end }
}

/** `fadedPaintAt` as a finished segment reads, for `toEqual`. */
export const FADED_ACROSS = { faded: true, start: 'edge', end: 'edge' }

export type BarNumber = {
  text: string
  /** From the segment's bottom edge to the top of the number's line. */
  gap: number
  /** From the segment's center to the number's, unsigned. */
  off: number
  hidden: boolean
  color: string
  size: string
  weight: string
  figures: string
}

/** The numbers 1, 2, 3 … drawn under the bar's segments, matched to them in order; `[]` when there are none. */
export async function numbersUnder(bar: Locator): Promise<BarNumber[]> {
  const segments = await segmentsOf(bar)
  return bar.evaluate((root, segments) => {
    const numbers = Array.from((root.parentElement ?? root).querySelectorAll('*')).filter(
      (node) =>
        node.childElementCount === 0 &&
        /^\d+$/.test((node.textContent ?? '').trim()) &&
        node.getBoundingClientRect().height > 0 &&
        node.getBoundingClientRect().top >= segments[0].y + segments[0].height,
    )
    return numbers.map((node, n) => {
      const style = getComputedStyle(node)
      const range = document.createRange()
      range.selectNodeContents(node)
      const text = range.getBoundingClientRect()
      const segment = segments[n] ?? { x: NaN, y: NaN, width: NaN, height: NaN }
      return {
        text: (node.textContent ?? '').trim(),
        gap: node.getBoundingClientRect().top - (segment.y + segment.height),
        off: Math.abs(text.x + text.width / 2 - (segment.x + segment.width / 2)),
        hidden: node.closest('[aria-hidden="true"]') !== null,
        color: style.color,
        size: style.fontSize,
        weight: style.fontWeight,
        figures: style.fontVariantNumeric,
      }
    })
  }, segments)
}

export type SegmentMotion = {
  segment: number
  /** How far the moving element reached when it started, as a share of the segment's width. */
  from: number
  property: string
  duration: number
  easing: string
  /** `performance.now()`, the clock of `recordFillScrollY`'s `window.filledAt` for the spine. */
  at: number
}

/**
 * Runs in the page before any script (an init script): records into
 * `window.segmentMotions` each CSS transition or animation that starts in a
 * segment of Home's Sequence pane. `recordMotion` does this for spines.
 */
export function recordSegmentMotion(): void {
  const store = window as unknown as { segmentMotions: SegmentMotion[] }
  store.segmentMotions = []
  const seen = new WeakSet<Animation>()
  const note = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element)) return
    const bar = target.closest('[role="progressbar"]')
    if (bar === null || bar.closest('section')?.querySelector('h2')?.textContent !== 'Sequence') return
    const inside = Array.from(bar.querySelectorAll('*')).filter(
      (node) => getComputedStyle(node).borderTopLeftRadius === '4px',
    )
    const segments = inside.filter((node) => !inside.some((other) => other !== node && other.contains(node)))
    const segment = segments.findIndex((node) => node.contains(target))
    if (segment === -1) return
    const box = segments[segment].getBoundingClientRect()
    for (const animation of target.getAnimations()) {
      if (seen.has(animation)) continue
      seen.add(animation)
      const effect = animation.effect as KeyframeEffect
      const timing = effect.getTiming()
      // The event comes a frame or more into the motion: read the reach at its very start, then go on.
      const now = animation.currentTime
      animation.currentTime = 0
      const start = target.getBoundingClientRect().right
      animation.currentTime = now
      store.segmentMotions.push({
        segment,
        from: (start - box.left) / box.width,
        property: (animation as CSSTransition).transitionProperty ?? 'animation',
        duration: Number(timing.duration),
        easing: timing.easing !== 'linear' ? timing.easing! : (effect.getKeyframes()[0]?.easing ?? 'linear'),
        at: performance.now(),
      })
    }
  }
  document.addEventListener('transitionrun', note, true)
  document.addEventListener('animationstart', note, true)
}

/** What a segment's motion is (Story 20.1): the fill (`width`), or anything else, which is the fade. */
export function segmentKind(motion: SegmentMotion): 'fill' | 'fade' {
  return motion.property === 'width' ? 'fill' : 'fade'
}

/**
 * What `recordSegmentMotion` has recorded since the document loaded; with a
 * `kind`, only the fills (`width`) or only the fades (Story 20.1).
 */
export async function segmentMotions(page: Page, kind?: 'fill' | 'fade'): Promise<SegmentMotion[]> {
  const all = await page.evaluate(() => (window as unknown as { segmentMotions: SegmentMotion[] }).segmentMotions)
  return kind === undefined ? all : all.filter((motion) => segmentKind(motion) === kind)
}

/** When the spine `recordFillScrollY` watches started to fill; `[]` when it never did. */
export function spineFills(page: Page): Promise<number[]> {
  return page.evaluate(() => (window as unknown as { filledAt: number[] }).filledAt)
}
