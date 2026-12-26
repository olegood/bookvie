// Shared by Epic 21's phone specs (`phone-*.spec.ts`, FR-34, AD-25): the three
// window sizes, a mouse-driven desktop window beside the phone, the bottom bar
// and the More sheet, the seeded libraries (Flow 19's, and one with long names
// everywhere), and the measures: how far a page scrolls sideways, the margins
// its content keeps, whether an overlay fits the window, how many pixel rows of
// a color an element starts with, the texts an overlay shows, what is on top at
// a spread of points, a full-screen panel's header, what is inert, and the
// `CloseWatcher`s a page makes. Two more behave the same on every machine: a
// swipe, made of touch events, and the sans font, pinned.

import type { Browser, Locator, Page } from '@playwright/test'
import { finished } from './bookcase.ts'
import { twoFrames } from './finish-moment.ts'
import { expect } from './fixtures.ts'
import { bookId, designTokens, type Box } from './library.ts'
import { sequence, sequenceId } from './sequences.ts'
import type { Rgb } from './tile-marks.ts'

/** The A34 upright, the narrowest window that must fit, and the phone held sideways (Epic 21 gate). */
export const UPRIGHT = { width: 412, height: 760 }
export const NARROW = { width: 360, height: 760 }
export const SIDEWAYS = { width: 860, height: 340 }
/** Touch, but too wide for the phone layout: the desktop layout. */
export const TOO_WIDE = { width: 1100, height: 760 }

/** Runs `steps` with a page of a mouse-driven window, which the phone project's touch options don't reach. */
export async function onDesktop(
  browser: Browser,
  viewport: { width: number; height: number },
  steps: (page: Page) => Promise<void>,
): Promise<void> {
  const context = await browser.newContext({ viewport, isMobile: false, hasTouch: false })
  try {
    await steps(await context.newPage())
  } finally {
    await context.close()
  }
}

// ---- The bar and the More sheet

/** The one `nav` "Main": the bottom bar on the phone, the top nav on the desktop. */
export function mainBar(page: Page): Locator {
  return page.getByRole('navigation', { name: 'Main', exact: true })
}

/** The bar's **More**, found even while its own modal sheet makes it inert. */
export function moreButton(page: Page): Locator {
  return mainBar(page).getByRole('button', { name: 'More', exact: true })
}

export function moreSheet(page: Page): Locator {
  return page.getByRole('dialog', { name: 'More', exact: true })
}

/** Taps **More** and returns the open sheet, its opening finished. */
export async function openMore(page: Page): Promise<Locator> {
  await moreButton(page).tap()
  const sheet = moreSheet(page)
  await expect(sheet).toBeVisible()
  return sheet
}

// ---- Libraries

const paused = (currentPage: number) => ({
  startDate: '2026-08-01',
  currentPage,
  pausedAt: '2026-09-15',
})

export const DDIA = {
  id: bookId(1),
  title: 'Designing Data-Intensive Applications',
  authors: ['Martin Kleppmann'],
  pages: 616,
}

/**
 * Flow 19's evening: DDIA is Main at p.246 of 616 (or `currentPage`) with `notes` card notes, one
 * Book is Up next, two wait, one is a Side read, and DDIA's sequence is Home's pane.
 */
export function nightly(notes = 4, currentPage = 246) {
  return {
    mainBookId: DDIA.id,
    upNextBookId: bookId(2),
    sideReadBookIds: [bookId(5)],
    books: [
      {
        ...DDIA,
        readings: [{ startDate: '2026-10-01', currentPage }],
        cardNotes: Array.from({ length: notes }, (_, n) => ({ text: `Idea ${n + 1}`, pageStart: 10 * (n + 1) })),
      },
      { id: bookId(2), title: 'Release It!', authors: ['Michael T. Nygard'], pages: 376, edition: 2, year: 2018 },
      { id: bookId(3), title: 'Kindred', authors: ['Octavia E. Butler'], pages: 264, readings: [paused(90)] },
      { id: bookId(4), title: 'Piranesi', authors: ['Susanna Clarke'], pages: 272, readings: [paused(40)] },
      { id: bookId(5), title: 'Ways of Seeing', authors: ['John Berger'], pages: 176 },
      { id: bookId(6), title: 'Dune', authors: ['Frank Herbert'], pages: 412, readings: finished(412) },
    ],
    sequences: [sequence(sequenceId(1), 'Data systems', [{ id: bookId(6) }, DDIA, { id: bookId(2) }])],
  }
}

/** One word that no space breaks, wider than the phone in any title face. */
const LONG_WORD = 'Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz'
const LONG_AUTHORS = ['Wolfeschlegelsteinhausenbergerdorff the Elder', 'Maria Magdalena Philippsborn-Sonnenschein']
const LONG_TAGS = ['distributed systems and databases', 'things to read again before winter', LONG_WORD.toLowerCase()]

export const LONG_MAIN = {
  ...DDIA,
  title: 'Designing Data-Intensive Applications: The Big Ideas Behind Reliable, Scalable, and Maintainable Systems',
}
export const LONG_SEQUENCE = sequenceId(1)
export const LONG_SEQUENCE_NAME = 'Everything about databases I want to have read before the end of next year'
const longBook = (n: number, title: string, more: object = {}) => ({
  id: bookId(n),
  title,
  subtitle: 'A subtitle that goes on for rather longer than any subtitle should be allowed to go on',
  authors: LONG_AUTHORS,
  publisher: 'The Very Long Named University Press of Northern Somewhere',
  tags: LONG_TAGS,
  pages: 500,
  ...more,
})

/** Long titles, authors, tags, a long sequence name and Purpose, every Home pane, and a finish in each of 24 months. */
export const LONG_LIBRARY = {
  mainBookId: LONG_MAIN.id,
  upNextBookId: bookId(2),
  sideReadBookIds: [bookId(5)],
  books: [
    longBook(1, LONG_MAIN.title, {
      pages: 616,
      readings: [
        {
          startDate: '2026-10-01',
          currentPage: 246,
          purpose: `To understand why ${LONG_WORD} keeps coming up, and what replication, partitioning and consensus cost.`,
        },
      ],
      cardNotes: [
        { text: `A note about ${LONG_WORD} that also has an ordinary ending.`, pageStart: 12 },
        {
          text: 'Reliability means making systems work correctly, even when faults occur.',
          pageStart: 40,
          pageEnd: 44,
        },
      ],
    }),
    longBook(2, LONG_WORD),
    longBook(3, `${LONG_WORD}: Volume Two`, { readings: [paused(90)] }),
    longBook(4, 'The Visual Display of Quantitative Information, Second Edition, Revised and Enlarged', {
      readings: [paused(40)],
    }),
    longBook(5, 'The Life and Opinions of Tristram Shandy, Gentleman, in Nine Volumes'),
    ...Array.from({ length: 24 }, (_, n) => {
      const day = `${2025 + Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}-01`
      return longBook(6 + n, `Finished in month ${n + 1}: ${LONG_WORD}`, {
        readings: [{ startDate: day, currentPage: 500, finishDate: day, finishedPages: 500 }],
      })
    }),
  ],
  sequences: [
    sequence(LONG_SEQUENCE, LONG_SEQUENCE_NAME, [
      { id: bookId(6) },
      LONG_MAIN,
      { id: bookId(2) },
      { id: bookId(3) },
      { id: bookId(4) },
    ]),
  ],
}

/** Stats over exactly those 24 months: more monthly bars than a phone is wide. */
export const LONG_STATS = '/stats?range=custom&from=2025-01-01&to=2026-12-31'

// ---- Measures

/** How many px wider than the window the page is: 0 when it can't scroll sideways. */
export function sidewaysOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
}

/**
 * The space, in px, the page's content keeps from the window's left and right
 * edges: the outermost visible edges of what is in `main`, leaving out anything
 * as wide as the window (wrappers, full-width bands), `.visuallyHidden` helpers
 * and what an inner sideways scroller holds.
 */
export function pageMargins(page: Page): Promise<{ left: number; right: number }> {
  return page.evaluate(() => {
    const width = document.documentElement.clientWidth
    let left = Infinity
    let right = -Infinity
    const visit = (element: Element) => {
      const style = getComputedStyle(element)
      const box = element.getBoundingClientRect()
      if (style.display === 'none' || style.visibility === 'hidden' || style.clipPath === 'inset(50%)') return
      if (box.width > 0 && box.height > 0 && box.width < width) {
        left = Math.min(left, box.left)
        right = Math.max(right, box.right)
      }
      if (style.overflowX !== 'visible') return
      for (const child of Array.from(element.children)) visit(child)
    }
    for (const child of Array.from(document.querySelector('main')!.children)) visit(child)
    return { left, right: width - right }
  })
}

export type Fit = Box & { windowWidth: number; windowHeight: number }

/** An open overlay's box and the window it has to fit. */
export function fitOf(overlay: Locator): Promise<Fit> {
  return overlay.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    const { clientWidth, clientHeight } = document.documentElement
    return { x, y, width, height, windowWidth: clientWidth, windowHeight: clientHeight }
  })
}

/** Why `fit` breaks UX-DR189, or `[]`: wider than the window less `gap`, taller than it, or partly outside. */
export function misfits(fit: Fit, gap = 32): string[] {
  const slack = 0.5
  return [
    fit.width > fit.windowWidth - gap + slack && `${fit.width}px wide in a ${fit.windowWidth}px window`,
    fit.height > fit.windowHeight + slack && `${fit.height}px tall in a ${fit.windowHeight}px window`,
    (fit.x < -slack || fit.x + fit.width > fit.windowWidth + slack) && `from ${fit.x}px, outside the window sideways`,
    (fit.y < -slack || fit.y + fit.height > fit.windowHeight + slack) && `from ${fit.y}px, outside the window's height`,
  ].filter((reason) => reason !== false)
}

/** How many of the first `depth` pixel rows of `element`, at its middle, are painted in `color`. */
export async function topRowsIn(element: Locator, color: Rgb, depth = 6): Promise<number> {
  const box = await element.boundingBox()
  if (box === null) throw new Error('topRowsIn: not rendered')
  const clip = { x: Math.floor(box.x + box.width / 2), y: Math.round(box.y), width: 1, height: depth }
  const png = (await element.page().screenshot({ clip, scale: 'css', animations: 'disabled' })).toString('base64')
  return element.page().evaluate(
    async ({ png, color }) => {
      const bytes = Uint8Array.from(atob(png), (char) => char.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!
      context.drawImage(bitmap, 0, 0)
      const { data } = context.getImageData(0, 0, 1, bitmap.height)
      let rows = 0
      for (let y = 0; y < bitmap.height; y++) if (color.every((part, at) => data[y * 4 + at] === part)) rows += 1
      return rows
    },
    { png, color },
  )
}

/** `css`, a color that may have an alpha (Chromium's `Highlight` does), as it looks painted over `under`. */
export function paintedOver(css: string, under: Rgb): Rgb {
  const parts = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(css)
  if (parts === null) throw new Error(`not an rgb color: ${css}`)
  const alpha = Number(parts[4] ?? 1)
  return under.map((part, at) => Math.round(Number(parts[at + 1]) * alpha + part * (1 - alpha))) as Rgb
}

export type TextRun = { text: string; left: number; right: number; top: number; fontStyle: string; fontFamily: string }

/**
 * Every text `scope` shows, in DOM order: one entry per text node, its spaces
 * trimmed, with the edges of its glyphs. Text that isn't rendered, is in a
 * `.visuallyHidden` element or is blank is left out.
 */
export function textRuns(scope: Locator): Promise<TextRun[]> {
  return scope.evaluate((root) => {
    const runs = []
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
      const text = (node.textContent ?? '').trim()
      if (text === '') continue
      let hidden = false
      for (let element = node.parentElement; element !== null; element = element.parentElement)
        if (getComputedStyle(element).clipPath === 'inset(50%)') hidden = true
      const range = document.createRange()
      range.selectNodeContents(node)
      const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 0 && rect.height > 0)
      const style = getComputedStyle(node.parentElement!)
      if (hidden || rects.length === 0 || style.visibility === 'hidden') continue
      runs.push({
        text,
        left: Math.min(...rects.map((rect) => rect.left)),
        right: Math.max(...rects.map((rect) => rect.right)),
        top: Math.min(...rects.map((rect) => rect.top)),
        fontStyle: style.fontStyle,
        fontFamily: style.fontFamily,
      })
    }
    return runs
  })
}

/**
 * The points of a 9 × 9 spread over `area` where the topmost element isn't
 * `owner` or inside it, as "x,y: tag", or `[]` when `owner` is on top at all of them.
 */
export function notOnTop(owner: Locator, area: Box): Promise<string[]> {
  return owner.evaluate((element, { x, y, width, height }) => {
    const points = 9
    const misses: string[] = []
    for (let row = 0; row < points; row++)
      for (let column = 0; column < points; column++) {
        const at = [x + ((column + 0.5) * width) / points, y + ((row + 0.5) * height) / points] as const
        const top = document.elementFromPoint(...at)
        if (top === null || !element.contains(top))
          misses.push(`${Math.round(at[0])},${Math.round(at[1])}: ${top?.localName ?? 'nothing'}`)
      }
    return misses
  }, area)
}

/** A full-screen panel's header: the smallest element that holds its heading and **Cancel**. */
export function headerOf(panel: Locator) {
  return panel.evaluate((dialog) => {
    const cancel = Array.from(dialog.querySelectorAll('button')).find((each) => each.textContent?.trim() === 'Cancel')!
    let header = dialog.querySelector('h2')!.parentElement!
    while (!header.contains(cancel)) header = header.parentElement!
    const { x, y, width, height } = header.getBoundingClientRect()
    const { backgroundColor, borderBottomWidth, borderBottomStyle } = getComputedStyle(header)
    return { box: { x, y, width, height }, backgroundColor, borderBottom: `${borderBottomWidth} ${borderBottomStyle}` }
  })
}

/** Whether `first` comes before `second` in the DOM. */
export async function precedes(first: Locator, second: Locator): Promise<boolean> {
  const other = await second.elementHandle()
  return first.evaluate(
    (element, next) => Boolean(element.compareDocumentPosition(next!) & Node.DOCUMENT_POSITION_FOLLOWING),
    other,
  )
}

/** Whether `main` and the shell's header, beside it, are inert. */
export function inertParts(page: Page): Promise<{ main: boolean; header: boolean }> {
  return page.evaluate(() => {
    const main = document.querySelector('main')!
    return { main: main.inert, header: main.parentElement!.querySelector<HTMLElement>(':scope > header')!.inert }
  })
}

/**
 * `times` touch swipes from the middle of `target`, each about `x` and `y` px long (up and left are negative),
 * with no fling, so nothing still scrolls when it returns. A short swipe scrolls up to about 20px less than asked:
 * 190px for 200, 85 for 100, 22 for 40.
 * It sends the touch events itself, since Chromium's `Input.synthesizeScrollGesture` sends no `touchmove` on Linux,
 * and throws when a swipe's moves don't reach the page, so a test that expects no scroll can't pass without them.
 */
export async function swipe(target: Locator, { x = 0, y = 0, times = 1 }): Promise<void> {
  const page = target.page()
  const box = (await target.boundingBox())!
  const from = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  // Chromium takes the first px of a touch as slop, before it scrolls.
  const slop = 16 / Math.hypot(x, y)
  const steps = 10
  // How far from its start each move of the last touch was, as the page saw it.
  const seen = await page.evaluateHandle(() => {
    const moves: { x: number; y: number }[] = []
    let start = { x: 0, y: 0 }
    const record = (event: TouchEvent) => {
      if (!event.isTrusted) return
      const { clientX, clientY } = event.touches[0]
      if (event.type === 'touchmove') moves.push({ x: clientX - start.x, y: clientY - start.y })
      else {
        start = { x: clientX, y: clientY }
        moves.length = 0
      }
    }
    const types = ['touchstart', 'touchmove'] as const
    for (const type of types) window.addEventListener(type, record, { capture: true, passive: true })
    const stop = () => types.forEach((type) => window.removeEventListener(type, record, { capture: true }))
    return { moves, stop }
  })
  const session = await page.context().newCDPSession(page)
  try {
    for (let n = 0; n < times; n++) {
      // The events' own times set the speed, so a slow machine can't turn a swipe into a fling. They span less than
      // sending them takes, so the next swipe starts after this one's last event.
      let timestamp = Date.now() / 1000
      const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', part: number | null, after: number) =>
        session.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: part === null ? [] : [{ x: from.x + x * part, y: from.y + y * part }],
          timestamp: (timestamp += after),
        })
      await send('touchStart', 0, 0)
      for (let step = 0; step <= steps; step++) await send('touchMove', slop + step / steps, 0.008)
      // At rest before it lifts: no fling.
      await send('touchEnd', null, 0.1)
      await twoFrames(page)
      const moves = await seen.evaluate(({ moves }) => moves)
      const last = moves.at(-1)
      if (last === undefined || Math.sign(last.x) !== Math.sign(x) || Math.sign(last.y) !== Math.sign(y))
        throw new Error(`swipe: asked for ${x}, ${y} px, but the page saw the touch moves ${JSON.stringify(moves)}`)
    }
  } finally {
    await seen.evaluate(({ stop }) => stop())
    await session.detach()
  }
}

/**
 * Makes every sans token (`system-ui` in DESIGN.md's typography) Arial, in each page loaded after it, for a test whose
 * layout depends on how wide the text is: `system-ui` is another font on each machine, and about a quarter wider on
 * CI's than on the A34. Arial, and Liberation Sans, which Linux uses for it, have the same widths, a little wider than
 * the A34's Roboto.
 */
export async function pinSans(page: Page): Promise<void> {
  const sans = [...designTokens().light].filter(([, value]) => value.startsWith('system-ui'))
  if (sans.length === 0) throw new Error('pinSans: DESIGN.md has no system-ui token')
  await page.addInitScript(
    (css) => {
      const sheet = new CSSStyleSheet()
      sheet.replaceSync(css)
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
    },
    `:root { ${sans.map(([name]) => `${name}: Arial;`).join(' ')} }`,
  )
}

// ---- Close requests

/** Counts the `CloseWatcher`s the page makes and the ones a close request closed. Call before navigating. */
export async function watchClosers(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const counts = { made: 0, closed: 0 }
    ;(window as unknown as { closers: typeof counts }).closers = counts
    const Native = (window as unknown as { CloseWatcher: new (options?: object) => EventTarget }).CloseWatcher
    ;(window as unknown as { CloseWatcher: unknown }).CloseWatcher = class extends Native {
      constructor(options?: object) {
        super(options)
        counts.made += 1
        this.addEventListener('close', () => (counts.closed += 1))
      }
    }
  })
}

export function closers(page: Page): Promise<{ made: number; closed: number }> {
  return page.evaluate(() => (window as unknown as { closers: { made: number; closed: number } }).closers)
}

/** Which history entry the page is on, and how many there are: unchanged when an overlay leaves history alone. */
export function historyPlace(page: Page): Promise<{ length: number; index: number; url: string }> {
  return page.evaluate(() => ({
    length: history.length,
    index: (window as unknown as { navigation: { currentEntry: { index: number } } }).navigation.currentEntry.index,
    url: location.href,
  }))
}
