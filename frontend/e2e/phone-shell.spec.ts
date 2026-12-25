// Story 21.1's shell on the phone (FR-34, AD-25): the one condition, the phone
// tokens, one version of the content, a flip that loses nothing, the bottom bar,
// the More sheet, the bar's space, the page top, the theme and forced colors,
// and the pile's host. The `phone` project runs these (412 × 760, touch).

import { readFileSync } from 'node:fs'
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { backToTop, coveredBy, LAST_NOTE, LONG_NOTES, scrollToY } from './back-to-top.ts'
import { bookcase, popover, shelfSpine } from './bookcase.ts'
import { addCardNote, cardNotePanel } from './card-note-keys.ts'
import { systemColor, TOKENS_CSS } from './dev-mode.ts'
import { finishedSpine, finishFromPageField, finishLine, MAIN_AT_300_AMONG_120, ringed } from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard } from './home.ts'
import {
  ACCENT,
  ACCENT_DARK,
  answerAppInfo,
  AXE_TAGS,
  bookId,
  bottomOf,
  designColor,
  designComponentKeys,
  designComponentValue,
  designTokens,
  rgbOf as cssOf,
  settled,
  SURFACE_INSET_DARK,
  topOf,
} from './library.ts'
import {
  LONG_LIBRARY,
  LONG_SEQUENCE,
  LONG_SEQUENCE_NAME,
  mainBar,
  moreButton,
  moreSheet,
  nightly,
  onDesktop,
  openMore,
  paintedOver,
  SIDEWAYS,
  topRowsIn,
  TOO_WIDE,
  UPRIGHT,
} from './phone.ts'
import { cardNotesPage, group, LIBRARY, pile, pileOpener } from './pile.ts'
import { addPane, sequenceUrl } from './sequences.ts'
import { storeOnce } from './sort-direction.ts'
import { rgbOf } from './tile-marks.ts'
import { NEWER_VERSION, noticeBand, productionInfo } from './update-notice.ts'

const PHONE_COMPONENTS = ['phone', 'bottom-bar', 'bottom-sheet', 'full-screen-header'] as const
const DESKTOP_LINKS = ['Home', 'Catalog', 'Sequences', 'Stats', 'Card notes', 'Backup']

const heading = (page: Page, name: string) =>
  page.getByRole('main').getByRole('heading', { level: 1, name, exact: true })

/** The bar's items marked current, as `[text, aria-current]`. */
const currentItems = (page: Page) => () =>
  mainBar(page)
    .locator('[aria-current]:not([aria-current="false"])')
    .evaluateAll((items) => items.map((item) => [item.textContent?.trim(), item.getAttribute('aria-current')]))

test.describe('Story 21.1 the phone shell (ATDD)', () => {
  test.skip('[P0] AC-1 the phone layout applies at 412px and 860px with touch, live, and never at 800px with a mouse or 1100px with touch', async ({
    page,
    browser,
    server,
  }) => {
    await page.goto(server.url)

    // The criterion: 412px with touch shows the phone's bar.
    await expect(moreButton(page)).toBeVisible()

    await page.setViewportSize(SIDEWAYS)
    await expect(moreButton(page)).toBeVisible()

    // Live, both ways, with no reload.
    await page.setViewportSize(TOO_WIDE)
    await expect(mainBar(page).getByRole('link')).toHaveText(DESKTOP_LINKS)
    await expect(moreButton(page)).toHaveCount(0)
    await page.setViewportSize(UPRIGHT)
    await expect(moreButton(page)).toBeVisible()

    await onDesktop(browser, { width: 800, height: 760 }, async (desktop) => {
      await desktop.goto(server.url)
      await expect(mainBar(desktop).getByRole('link')).toHaveText(DESKTOP_LINKS)
      await expect(moreButton(desktop)).toHaveCount(0)
      expect(await desktop.evaluate(() => document.documentElement.scrollWidth)).toBeGreaterThanOrEqual(1024)
    })
  })

  test.skip('[P1] AC-2 tokens.css mirrors every property of the four phone components in DESIGN.md', async ({
    page,
    server,
  }) => {
    await page.goto(server.url)
    await expect(heading(page, 'Home')).toHaveCount(1)
    const computed = (name: string) =>
      page.evaluate((prop) => getComputedStyle(document.documentElement).getPropertyValue(prop).trim(), name)

    // The criterion: the first property is on :root with DESIGN.md's value.
    expect(await computed('--phone-button-height')).toBe(designComponentValue('phone', 'button-height'))

    // Every property, both ways: none missing, none that DESIGN.md doesn't have.
    const declared = [
      ...readFileSync(TOKENS_CSS, 'utf8').matchAll(
        /^\s*(--(?:phone|bottom-bar|bottom-sheet|full-screen-header)-[\w-]+):/gm,
      ),
    ].map((match) => match[1])
    const expected = PHONE_COMPONENTS.flatMap((name) => designComponentKeys(name).map((key) => `--${name}-${key}`))
    expect([...declared].sort()).toEqual([...expected].sort())

    // Each computes to DESIGN.md's value, its references resolved. A typography role has no one value: it only has to be set.
    const { light } = designTokens()
    const resolve = (value: string) =>
      value.replace(/\{(colors|spacing|rounded)\.([\w-]+)\}/g, (_, section: string, key: string) => {
        const prefix = { colors: 'color', spacing: 'space', rounded: 'radius' }[section]
        return light.get(`--${prefix}-${key}`) ?? `no token for ${section}.${key}`
      })
    await page.emulateMedia({ colorScheme: 'light' })
    for (const component of PHONE_COMPONENTS) {
      for (const key of designComponentKeys(component)) {
        const name = `--${component}-${key}`
        const value = designComponentValue(component, key)
        if (value.includes('{typography.')) expect(await computed(name), name).not.toBe('')
        else expect(await computed(name), name).toBe(resolve(value))
      }
    }
  })

  test.skip('[P1] AC-3 the viewport resizes above the keyboard, and each layout holds one version of its content', async ({
    page,
    browser,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)

    // The criterion: the built page's viewport tag.
    await expect(page.locator('meta[name="viewport"]')).toHaveAttribute(
      'content',
      /^width=device-width, initial-scale=1\.0, ?interactive-widget=resizes-content$/,
    )

    // Counted in the DOM, hidden or not: a second copy behind `display: none` would show here.
    const once = async (layout: Page, name: string) => {
      await expect(mainBookCard(layout), name).toBeVisible()
      for (const selector of ['nav[aria-label="Main"]', 'main', 'main h1', 'a[href="/catalog"]:is(nav *)'])
        await expect(layout.locator(selector), `${selector}, ${name}`).toHaveCount(1)
      const texts = await layout.locator('main h2').allTextContents()
      expect(texts.length, name).toBeGreaterThanOrEqual(6)
      expect(texts, name).toEqual([...new Set(texts)])
      await expect(layout.locator('main input[type="number"]'), name).toHaveCount(1)
      await expect(layout.locator('main button', { hasText: 'Add card note' }), name).toHaveCount(1)
    }
    await once(page, 'phone')
    await onDesktop(browser, { width: 1280, height: 800 }, async (desktop) => {
      await desktop.goto(server.url)
      await once(desktop, 'desktop')
    })
  })

  test.skip('[P0] AC-4 growing past the condition and back keeps the open panel and both typed texts, and closes More', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const card = mainBookCard(page)
    await expect(card).toBeVisible()

    // The criterion's first half: an open More sheet closes when its button goes.
    await expect(moreButton(page)).toBeVisible()
    await openMore(page)
    await page.setViewportSize(TOO_WIDE)
    await expect(moreSheet(page)).toHaveCount(0)
    await page.setViewportSize(UPRIGHT)
    await expect(moreButton(page)).toBeVisible()
    await expect(moreSheet(page)).toHaveCount(0)

    const field = card.locator('input[type="number"]')
    await field.fill('250')
    await addCardNote(page).tap()
    const note = cardNotePanel(page).getByRole('textbox', { name: 'Note', exact: true })
    await note.fill('Half a thought')
    // A remount would make new elements, without the mark.
    const kept = [page.locator('main'), field, note]
    for (const part of kept) await part.evaluate((element) => element.setAttribute('data-kept', ''))

    for (const size of [TOO_WIDE, UPRIGHT]) {
      await page.setViewportSize(size)
      await expect(page.locator('nav[aria-label="Main"] a')).toHaveCount(size === TOO_WIDE ? 6 : 3)
      await expect(cardNotePanel(page)).toBeVisible()
      await expect(note).toHaveValue('Half a thought')
      await expect(field).toHaveValue('250')
      for (const part of kept) await expect(part).toHaveAttribute('data-kept', '')
    }
  })

  test.skip('[P0] AC-7 the nav "Main" is a fixed 64px bar of four icon-over-label items after the page, and it marks where Oleg is', async ({
    page,
    seededServer,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    const server = await seededServer(LONG_LIBRARY)
    await page.goto(server.url)
    await expect(mainBookCard(page)).toBeVisible()
    const bar = mainBar(page)
    const atBottom = { x: 0, y: UPRIGHT.height - 64, width: UPRIGHT.width, height: 64 }

    // The criterion: the one nav is the 64px band at the window's bottom.
    await expect.poll(() => bar.boundingBox()).toEqual(atBottom)
    await scrollToY(page, 'bottom')
    expect(await bar.boundingBox()).toEqual(atBottom)

    const items = bar.locator('a, button')
    await expect(items).toHaveText(['Home', 'Catalog', 'Card notes', 'More'])
    await expect(bar.getByRole('link')).toHaveText(['Home', 'Catalog', 'Card notes'])
    const boxes = await items.evaluateAll((elements) =>
      elements.map((element) => {
        const icon = element.querySelector('svg')!
        const label = document.createRange()
        label.selectNodeContents(element)
        const text = Array.from(element.querySelectorAll('*')).find(
          (node) => node.children.length === 0 && node.textContent !== '' && node.closest('svg') === null,
        )
        const { width, height } = element.getBoundingClientRect()
        return {
          width: Math.round(width),
          tall: height >= 44,
          hidden: icon.closest('[aria-hidden="true"]') !== null,
          iconAbove: icon.getBoundingClientRect().bottom <= text!.getBoundingClientRect().top + 1,
        }
      }),
    )
    expect(boxes).toEqual(Array(4).fill({ width: UPRIGHT.width / 4, tall: true, hidden: true, iconAbove: true }))

    // After the page in the DOM, so in Tab order; Skip to content is still the first stop.
    expect(
      await bar.evaluate((nav) =>
        Boolean(document.querySelector('main')!.compareDocumentPosition(nav) & Node.DOCUMENT_POSITION_FOLLOWING),
      ),
    ).toBe(true)
    await page.reload()
    await expect(mainBookCard(page)).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()

    // Where each page is marked: accent color, weight 600 and the 2px accent line on top.
    const marked: [string, string, [string, string][]][] = [
      ['/', 'Home', [['Home', 'page']]],
      ['/catalog', 'Catalog', [['Catalog', 'page']]],
      [`/book/${bookId(5)}`, LONG_LIBRARY.books[4].title, [['Catalog', 'page']]],
      ['/card-notes', 'Card notes', [['Card notes', 'page']]],
      ['/sequences', 'Sequences', [['More', 'true']]],
      [`/sequences/${LONG_SEQUENCE}`, LONG_SEQUENCE_NAME, [['More', 'true']]],
      ['/stats', 'Stats', [['More', 'true']]],
      ['/backup', 'Backup', [['More', 'true']]],
    ]
    for (const [path, title, expected] of marked) {
      await page.goto(`${server.url}${path}`)
      await expect(heading(page, title)).toHaveCount(1)
      await expect.poll(currentItems(page), path).toEqual(expected)
      const active = items.filter({ hasText: expected[0][0] })
      await expect(active, path).toHaveCSS('color', ACCENT)
      await expect(active, path).toHaveCSS('font-weight', '600')
      expect(await topRowsIn(active, rgbOf(ACCENT)), path).toBe(2)
    }
    await expect(items.filter({ hasText: 'Home' })).not.toHaveCSS('color', ACCENT)
    expect(await topRowsIn(items.filter({ hasText: 'Home' }), rgbOf(ACCENT))).toBe(0)
  })

  test.skip('[P0] AC-8 More opens a modal sheet above the bar with Sequences, Stats, Backup and Theme, and closes four ways', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(`${server.url}/stats`)
    await expect(heading(page, 'Stats')).toBeVisible()
    const more = moreButton(page)

    // The criterion: More is there and says it opens a dialog.
    await expect(more).toHaveAttribute('aria-haspopup', 'dialog')
    await expect(more).toHaveAttribute('aria-expanded', 'false')

    const sheet = await openMore(page)
    await settled(sheet)
    await expect(page.locator('nav[aria-label="Main"] button')).toHaveAttribute('aria-expanded', 'true')
    expect(await sheet.evaluate((element) => element.closest('dialog')!.matches(':modal'))).toBe(true)
    // As tall as its content, resting on the bar.
    expect(await bottomOf(sheet)).toBeCloseTo(UPRIGHT.height - 64, 0)
    expect(await topOf(sheet)).toBeGreaterThan(UPRIGHT.height / 3)
    await expect(sheet.getByRole('link')).toHaveText(['Sequences', 'Stats', 'Backup'])
    await expect(sheet.getByRole('link', { name: 'Stats', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(sheet.locator('[aria-current]')).toHaveCount(1)
    const theme = sheet.getByRole('group', { name: 'Theme' })
    expect(await topOf(theme)).toBeGreaterThanOrEqual(
      await bottomOf(sheet.getByRole('link', { name: 'Backup', exact: true })),
    )

    // A theme applies at once and leaves the sheet open.
    await theme.getByRole('button', { name: 'Dark', exact: true }).tap()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(sheet).toBeVisible()

    // "×", a tap outside and Esc each close it, with focus back on More.
    const closes: [string, () => Promise<void>][] = [
      ['×', () => sheet.getByRole('button', { name: 'Close', exact: true }).tap()],
      ['a tap outside', () => page.touchscreen.tap(UPRIGHT.width / 2, 20)],
      ['Esc', () => page.keyboard.press('Escape')],
    ]
    for (const [name, close] of closes) {
      if ((await sheet.count()) === 0) await openMore(page)
      await close()
      await expect(sheet, name).toHaveCount(0)
      await expect(more, name).toBeFocused()
      await expect(more, name).toHaveAttribute('aria-expanded', 'false')
    }
    await expect(page).toHaveURL(`${server.url}/stats`)

    // A link closes the sheet, opens its page and focuses its h1.
    await openMore(page)
    await sheet.getByRole('link', { name: 'Sequences', exact: true }).tap()
    await expect(page).toHaveURL(`${server.url}/sequences`)
    await expect(sheet).toHaveCount(0)
    await expect(heading(page, 'Sequences')).toBeFocused()
  })

  test.skip('[P1] AC-10 the bar covers no last control, Back to top, focused field, popover or finished spine', async ({
    page,
    seededServer,
  }) => {
    test.slow()
    await storeOnce(page, { 'bookvie.catalogView': 'bookcase' })
    const notes = await seededServer(LONG_NOTES)
    await page.goto(`${notes.url}/card-notes`)
    await expect(page.getByText(LAST_NOTE, { exact: true })).toBeAttached()
    await scrollToY(page, 'bottom')
    await expect(backToTop(page)).toBeVisible()

    // The criterion: Back to top sits above the bar.
    await expect
      .poll(async () => (await topOf(mainBar(page))) - (await bottomOf(backToTop(page))))
      .toBeGreaterThanOrEqual(0)
    expect(await coveredBy(mainBar(page))).toEqual([])
    expect(await coveredBy(backToTop(page))).toEqual([])

    // A focused field scrolls clear of the bar.
    const library = await seededServer(LONG_LIBRARY)
    await page.goto(sequenceUrl(library, LONG_SEQUENCE))
    const search = addPane(page).getByRole('searchbox')
    await expect(search).toBeAttached()
    await search.focus()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
    expect(await bottomOf(search)).toBeLessThanOrEqual(await topOf(mainBar(page)))

    // The Spine popover, from the first spine and from the last, ends above the bar.
    await page.goto(`${library.url}/catalog`)
    await expect(bookcase(page)).toBeVisible()
    for (const { title } of [LONG_LIBRARY.books[4], LONG_LIBRARY.books[28]]) {
      await shelfSpine(page, title).tap()
      const card = popover(page, title)
      await expect(card).toBeVisible()
      await settled(card)
      expect(await bottomOf(card), title).toBeLessThanOrEqual(await topOf(mainBar(page)))
      expect(await topOf(card), title).toBeGreaterThanOrEqual(0)
      await page.keyboard.press('Escape')
      await expect(card).toHaveCount(0)
    }

    // The finish moment: a tall window shows where the finished spine lands, then a window that ends
    // 20px under it leaves the spine in the window but behind the bar, so the moment scrolls it out.
    const finishAt = async (height: number) => {
      const server = await seededServer(MAIN_AT_300_AMONG_120)
      await page.setViewportSize({ width: UPRIGHT.width, height })
      await page.goto(server.url)
      await finishFromPageField(page)
      await expect(finishLine(page)).toBeVisible()
      await expect.poll(() => ringed(finishedSpine(page))).toBe(true)
      await expect.poll(() => ringed(finishedSpine(page))).toBe(false)
    }
    await finishAt(2400)
    const scrolledTo = () => page.evaluate(() => window.scrollY)
    expect(await scrolledTo()).toBe(0)
    const bottom = await bottomOf(finishedSpine(page))
    await finishAt(Math.floor(bottom) + 20)
    expect(await scrolledTo()).toBeGreaterThan(0)
    expect(await bottomOf(finishedSpine(page))).toBeLessThanOrEqual(await topOf(mainBar(page)))
  })

  test.skip('[P1] AC-11 Home starts with the wordmark and the date on one line, other pages with their h1, under a full-width notice, with the DEV pill on a dev server', async ({
    page,
    server,
  }) => {
    let info = productionInfo((await (await page.request.get(`${server.url}/api/views/app-info`)).json()).version)
    const running = info.version
    await answerAppInfo(page, () => info)
    await page.goto(server.url)
    const wordmark = page.getByText(/^bookvie( DEV)?$/)
    const date = page.getByText(/^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day, \d+ [A-Z][a-z]+$/)
    await expect(date).toBeVisible()
    const pill = page.getByText('DEV', { exact: true })

    // The criterion: wordmark and date share a line, at the page's two sides.
    const line = async () => {
      const [left, right] = [await wordmark.boundingBox(), await date.boundingBox()]
      if (left === null || right === null) return null
      const middle = right.y + right.height / 2
      return { left: left.x, shared: left.y < middle && middle < left.y + left.height, right: right.x + right.width }
    }
    await expect.poll(line).toEqual({ left: 16, shared: true, right: UPRIGHT.width - 16 })
    await expect(pill).toHaveCount(0)

    // Another page starts with its h1: no wordmark, no top bar.
    await page.goto(`${server.url}/backup`)
    await expect(heading(page, 'Backup')).toBeVisible()
    await expect(wordmark).toHaveCount(0)
    expect(await topOf(heading(page, 'Backup'))).toBeLessThanOrEqual(24)

    // The update notice: a full-width band above both.
    info = { ...info, version: NEWER_VERSION }
    for (const [path, first] of [
      ['/', wordmark],
      ['/backup', heading(page, 'Backup')],
    ] as const) {
      await page.goto(`${server.url}${path}`)
      await expect(noticeBand(page), path).toBeVisible()
      const band = (await noticeBand(page).boundingBox())!
      expect([band.x, band.y, band.width], path).toEqual([0, 0, UPRIGHT.width])
      await expect(first, path).toBeVisible()
      expect(await topOf(first), path).toBeGreaterThanOrEqual(band.y + band.height)
    }

    // A development server: the pill follows the wordmark on Home and the heading in More.
    info = { ...info, version: running, mode: 'dev' }
    await page.goto(server.url)
    await expect(wordmark).toHaveText('bookvie DEV')
    await page.goto(`${server.url}/backup`)
    await expect(heading(page, 'Backup')).toBeVisible()
    await expect(pill).toHaveCount(0)
    const sheet = await openMore(page)
    const title = (await sheet.getByRole('heading', { name: 'More', exact: true }).boundingBox())!
    const inSheet = (await sheet.getByText('DEV', { exact: true }).boundingBox())!
    expect(inSheet.x).toBeGreaterThan(title.x)
    expect(Math.abs(inSheet.y + inSheet.height / 2 - (title.y + title.height / 2))).toBeLessThanOrEqual(4)
  })

  test.skip('[P1] AC-17 the bar and the More sheet use the dark tokens, keep their edge and line under forced colors, and pass axe', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(server.url)
    await expect(mainBookCard(page)).toBeVisible()
    const bar = mainBar(page)
    const home = bar.getByRole('link', { name: 'Home', exact: true })
    const catalog = bar.getByRole('link', { name: 'Catalog', exact: true })

    // The criterion: the bar takes the dark surface.
    await expect(bar).toHaveCSS('background-color', SURFACE_INSET_DARK)
    await expect(bar).toHaveCSS('border-top-color', cssOf(designColor('line-dark')))
    await expect(home).toHaveCSS('color', ACCENT_DARK)
    const axe = async (name: string) =>
      expect((await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()).violations, name).toEqual([])
    await axe('Home, dark')
    const sheet = await openMore(page)
    const surface = page.locator('dialog[open]')
    await settled(surface)
    await expect(surface).toHaveCSS('background-color', cssOf(designColor('surface-dark')))
    await axe('More, dark')
    await page.emulateMedia({ colorScheme: 'light' })
    await axe('More, light')

    // Forced colors: both have a CanvasText edge, and the active item is marked by more than color.
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    const edge = await systemColor(page, 'CanvasText')
    await expect(surface).toHaveCSS('border-top-color', edge)
    await expect(surface).toHaveCSS('border-top-style', 'solid')
    await sheet.getByRole('button', { name: 'Close', exact: true }).tap()
    await expect(sheet).toHaveCount(0)
    await expect(bar).toHaveCSS('border-top-color', edge)
    await expect(bar).toHaveCSS('border-top-style', 'solid')
    const canvas = rgbOf(await systemColor(page, 'Canvas'))
    const line = [edge, await systemColor(page, 'Highlight')].map((color) => paintedOver(color, canvas))
    const rows = async (item: typeof home) =>
      (await Promise.all(line.map((color) => topRowsIn(item, color)))).reduce((a, b) => a + b)
    expect(await rows(home)).toBeGreaterThan(await rows(catalog))
    await axe('Home, forced colors')
  })

  test.skip('[P1] AC-18 the pile opens in a host the shell always keeps, outside main and before the bar, in either layout', async ({
    page,
    browser,
    seededServer,
  }) => {
    const server = await seededServer(LIBRARY)

    /** Opens Dune's pile, checks its place, and marks the host: the ancestor that stands beside `main`. */
    const openInHost = async (layout: Page, name: string) => {
      await layout.addInitScript(() => localStorage.setItem('bookvie.cardNotesView', 'list'))
      await layout.goto(cardNotesPage(server))
      // By keyboard: where the button stands isn't this criterion's.
      await pileOpener(group(layout, 'Dune')).press('Enter')
      const dialog = pile(layout, 'Dune')
      await expect(dialog, name).toBeVisible()
      const place = await dialog.evaluate((element) => {
        const main = document.querySelector('main')!
        if (main.contains(element)) return 'inside main'
        let host: Element = element
        while (host.parentElement !== null && host.parentElement !== main.parentElement) host = host.parentElement
        if (host === element || host.parentElement === null) return 'no host beside main'
        host.setAttribute('data-host', '')
        return main.compareDocumentPosition(host) & Node.DOCUMENT_POSITION_FOLLOWING ? 'after main' : 'before main'
      })
      // The criterion.
      expect(place, name).toBe('after main')
      await expect(dialog, name).toBeInViewport({ ratio: 1 })
      await dialog.getByRole('button', { name: 'Close', exact: true }).click()
      await expect(dialog, name).toHaveCount(0)
      await expect(layout.locator('[data-host]'), name).toBeAttached()
    }

    await onDesktop(browser, { width: 1280, height: 800 }, async (desktop) => {
      await openInHost(desktop, 'desktop')
      await mainBar(desktop).getByRole('link', { name: 'Home', exact: true }).click()
      await expect(desktop).toHaveURL(`${server.url}/`)
      await expect(desktop.locator('[data-host]')).toBeAttached()
      await pileStaysModal(desktop, cardNotesPage(server))
    })

    await openInHost(page, 'phone')
    const beforeBar = await page
      .locator('[data-host]')
      .evaluate((host) =>
        Boolean(
          host.compareDocumentPosition(document.querySelector('nav[aria-label="Main"]')!) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      )
    expect(beforeBar).toBe(true)
    // The same host after a page change and after the layout flips.
    await mainBar(page).getByRole('link', { name: 'Home', exact: true }).tap()
    await expect(page).toHaveURL(`${server.url}/`)
    await page.setViewportSize(TOO_WIDE)
    await expect(mainBar(page).getByRole('link')).toHaveText(DESKTOP_LINKS)
    await expect(page.locator('[data-host]')).toBeAttached()
  })
})

/** The desktop pile is still a modal dialog. */
async function pileStaysModal(page: Page, url: string): Promise<void> {
  await page.goto(url)
  await pileOpener(group(page, 'Dune')).click()
  const dialog = pile(page, 'Dune')
  await expect(dialog).toBeVisible()
  expect(await dialog.evaluate((element) => element.closest('dialog')!.matches(':modal'))).toBe(true)
}
