// Story 21.2's Card notes page on the phone (UX-DR178, UX-DR180): one column
// with a box per row, the carried search and the remembered view, and the look
// of the page, the panel and the pile held sideways, in dark theme and under
// forced colors. The `phone` project runs these (412 × 760, touch).

import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { noteField, pageField, storedChoice } from './card-note-add-another.ts'
import {
  box,
  boxLinks,
  boxLook,
  type BoxLook,
  boxName,
  boxOfBook,
  boxStates,
  cardNotesPage,
  cardNotesViewToggle,
  columnsOf,
  HABIT_BOXES,
  HABIT_COUNT_LINE,
  HABIT_SHELF,
  HABIT_STATE,
  noteCount,
  pillLook,
  searchField,
  VIEW_KEY,
  viewButton,
} from './card-note-boxes.ts'
import { cardNotePanel } from './card-note-keys.ts'
import { chip, HABIT_LINE } from './carried-search.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, sizeOf } from './home.ts'
import { AXE_TAGS, bottomOf, settled, topOf } from './library.ts'
import { DDIA, NARROW, nightly, onDesktop, SIDEWAYS, sidewaysOverflow, UPRIGHT } from './phone.ts'
import { nextButton, pile, pileOpener, previousButton } from './pile.ts'

const [ATOMIC] = HABIT_BOXES
const heading = (page: Page) =>
  page.getByRole('main').getByRole('heading', { level: 1, name: 'Card notes', exact: true })

/** What of a box's look doesn't depend on its width. */
function drawnThere({ height, front, title, count, cards }: BoxLook) {
  return {
    height,
    front: front && { ...front, left: undefined, width: undefined },
    title,
    count,
    cards: cards.map((card) => ({ ...card, left: undefined, width: undefined })),
  }
}

test.describe('Story 21.2 the Card notes page on the phone (ATDD)', () => {
  // Nothing stored, so Card notes opens in Boxes: the fixture's default stores List.
  test.use({ cardNotesView: null })

  test.skip('[P0] AC-7 Card notes is one column at 360px and 412px: search, toggle, count line, then a box per row drawn as on the desktop, with thumb-sized controls', async ({
    page,
    browser,
    seededServer,
  }) => {
    const server = await seededServer(HABIT_SHELF)
    const count = noteCount(ATOMIC.notes)
    const pill = `${ATOMIC.matches} of ${ATOMIC.notes}`
    const looks = async (layout: Page) => {
      await layout.goto(cardNotesPage(server))
      await expect(boxLinks(layout)).toHaveCount(HABIT_BOXES.length)
      const rest = await boxLook(boxOfBook(layout, ATOMIC.id), ATOMIC.title, count)
      await searchField(layout).fill('habit')
      await expect.poll(() => boxStates(layout)).toEqual(HABIT_STATE)
      const searched = await pillLook(boxOfBook(layout, ATOMIC.id), pill, ATOMIC.title)
      expect(searched).not.toBeNull()
      await searchField(layout).fill('')
      return { rest, searched }
    }
    let desktop: Awaited<ReturnType<typeof looks>> | undefined
    await onDesktop(browser, { width: 1280, height: 800 }, async (wide) => {
      desktop = await looks(wide)
    })

    for (const size of [NARROW, UPRIGHT]) {
      const at = `${size.width}px`
      const column = size.width - 32
      await page.setViewportSize(size)
      await page.goto(cardNotesPage(server))
      await expect(boxLinks(page), at).toHaveCount(HABIT_BOXES.length)

      // The criterion: each box is as wide as the page, so one stands per row.
      await expect
        .poll(() => boxLinks(page).evaluateAll((links) => links.map((link) => link.getBoundingClientRect().width)), at)
        .toEqual(HABIT_BOXES.map(() => column))
      expect(await columnsOf(page), at).toBe(1)

      const label = page.getByRole('main').getByText('Search card notes', { exact: true })
      const toggle = cardNotesViewToggle(page)
      const order = [heading(page), label, searchField(page), toggle, page.getByText(HABIT_COUNT_LINE, { exact: true })]
      const parts = [...order, boxLinks(page).first()]
      for (let n = 1; n < parts.length; n++)
        expect(await topOf(parts[n]), `${at}, ${parts[n]}`).toBeGreaterThanOrEqual(await bottomOf(parts[n - 1]))
      await expect(searchField(page), at).not.toHaveAttribute('placeholder')
      expect((await sizeOf(searchField(page))).height, at).toBeGreaterThanOrEqual(44)
      // The toggle's two options share the full width.
      expect((await sizeOf(toggle)).width, at).toBe(column)
      const options = await Promise.all((['Boxes', 'List'] as const).map((name) => sizeOf(viewButton(page, name))))
      expect(options[0].width + options[1].width, at).toBeGreaterThanOrEqual(column - 4)
      expect(await sidewaysOverflow(page), at).toBe(0)

      // Each card is 80% of the box, centered; the rest of the drawing is the desktop's.
      const { rest, searched } = await looks(page)
      expect(rest.front!.width, at).toBe(column)
      expect(rest.cards.length, at).toBeGreaterThan(1)
      for (const card of rest.cards) {
        expect(Math.abs(card.width - column * 0.8), at).toBeLessThanOrEqual(1)
        expect(Math.abs(card.left - column * 0.1), at).toBeLessThanOrEqual(1)
      }
      expect(drawnThere(rest), at).toEqual(drawnThere(desktop!.rest))
      expect(searched, at).toEqual(desktop!.searched)

      // The open box's controls.
      await box(page, boxName(ATOMIC.title, ATOMIC.notes)).tap()
      const main = page.getByRole('main')
      await expect(chip(page, ATOMIC.title), at).toBeVisible()
      for (const control of [
        main.getByRole('button', { name: 'Open p.1 in the pile', exact: true }),
        main.getByRole('button', { name: 'Edit p.1', exact: true }),
        pileOpener(main),
      ])
        expect((await sizeOf(control)).height, `${at}, ${control}`).toBeGreaterThanOrEqual(44)
      expect(await sidewaysOverflow(page), at).toBe(0)
    }
  })

  test.skip('[P1] AC-8 the search goes into the box and comes back, and the view picked on the full-width toggle is remembered', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(HABIT_SHELF)
    await page.goto(cardNotesPage(server))
    await expect(boxLinks(page)).toHaveCount(HABIT_BOXES.length)

    // The new part: the toggle spans the column. What follows ships, and must hold in this layout.
    await expect.poll(async () => (await sizeOf(cardNotesViewToggle(page))).width).toBe(UPRIGHT.width - 32)

    await searchField(page).fill('habit')
    await expect.poll(() => boxStates(page)).toEqual(HABIT_STATE)
    await boxOfBook(page, ATOMIC.id).tap()
    await expect(chip(page, ATOMIC.title)).toBeVisible()
    await expect(searchField(page)).toHaveValue('habit')
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(ATOMIC.matches)
    await page.goBack()
    await expect(page).toHaveURL(cardNotesPage(server))
    await expect(searchField(page)).toHaveValue('habit')
    await expect(page.getByText(HABIT_LINE, { exact: true }).and(page.locator('main *'))).toBeVisible()
    await expect.poll(() => boxStates(page)).toEqual(HABIT_STATE)

    await viewButton(page, 'List').tap()
    await expect(boxLinks(page)).toHaveCount(0)
    expect(await storedChoice(page, VIEW_KEY)).toBe('list')
    await page.reload()
    await expect(viewButton(page, 'List')).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveCount(HABIT_BOXES.length)
  })

  test.skip('[P1] AC-14 held sideways, in dark theme and under forced colors, the panel, the pile and Card notes fit, the fields scroll under the header, and axe finds nothing', async ({
    page,
    seededServer,
  }) => {
    test.slow()
    const server = await seededServer(nightly(12))
    await page.setViewportSize(SIDEWAYS)
    for (const media of [
      { colorScheme: 'dark', forcedColors: 'none' },
      { colorScheme: 'light', forcedColors: 'active' },
    ] as const) {
      const look = media.forcedColors === 'active' ? 'forced colors' : 'dark'
      await page.emulateMedia(media)
      const checks = async (name: string) => {
        expect(await sidewaysOverflow(page), `${name}, ${look}`).toBe(0)
        const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
        expect(violations, `${name}, ${look}`).toEqual([])
      }

      await page.goto(server.url)
      await mainBookCard(page).getByRole('button', { name: 'Add card note', exact: true }).tap()
      const panel = cardNotePanel(page)
      await expect(panel).toBeVisible()
      await settled(panel)
      // The criterion: the panel is the whole window, sideways too.
      await expect.poll(() => panel.boundingBox(), look).toEqual({ x: 0, y: 0, ...SIDEWAYS })
      await checks('the panel')
      // As short as over the keyboard: each field scrolls to between the header and the window's end.
      await page.setViewportSize({ width: SIDEWAYS.width, height: 200 })
      const save = panel.getByRole('button', { name: 'Save note', exact: true })
      for (const field of [pageField(panel), noteField(panel)]) {
        await field.focus()
        await field.evaluate((element) => element.scrollIntoView({ block: 'nearest', behavior: 'instant' }))
        expect(await topOf(field), look).toBeGreaterThanOrEqual(64)
        expect((await sizeOf(field)).height, look).toBeGreaterThanOrEqual(44)
        await expect(field, look).toBeInViewport({ ratio: 0.5 })
        await expect(save, look).toBeInViewport({ ratio: 1 })
        expect(await bottomOf(save), look).toBeLessThanOrEqual(64)
      }
      await page.setViewportSize(SIDEWAYS)
      await page.keyboard.press('Escape')
      await expect(panel).toHaveCount(0)

      await page.goto(cardNotesPage(server, DDIA.id))
      await pileOpener(page.getByRole('main')).tap()
      const dialog = pile(page, DDIA.title)
      await expect(dialog).toBeVisible()
      await settled(dialog)
      expect(await dialog.boundingBox(), look).toEqual({
        x: 0,
        y: 0,
        width: SIDEWAYS.width,
        height: SIDEWAYS.height - 64,
      })
      // On the second note both can be pressed.
      await nextButton(dialog).tap()
      for (const step of [previousButton(dialog), nextButton(dialog)]) {
        await step.tap({ trial: true })
        await expect(step, look).toBeInViewport({ ratio: 1 })
      }
      expect(await dialog.evaluate((element) => element.scrollWidth - element.clientWidth), look).toBe(0)
      await checks('the pile')
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
      await checks('one Book’s notes')

      await page.goto(cardNotesPage(server))
      await expect(boxLinks(page)).toHaveCount(1)
      expect((await sizeOf(boxLinks(page))).width, look).toBe(SIDEWAYS.width - 32)
      await checks('Card notes')
    }
  })
})
