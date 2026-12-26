// Story 21.2's pile on the phone (UX-DR179, AR118): it fills the screen above
// the bar, isn't modal but leaves only itself and the bar usable, closes with
// "×", Back or a press on the bar, and nothing stays inert after it. Esc stands
// in for Back. The `phone` project runs these (412 × 760, touch).

import type { Locator, Page } from '@playwright/test'
import { backToTop, scrollToY } from './back-to-top.ts'
import { isModal } from './card-note-add-another.ts'
import { expect, test } from './fixtures.ts'
import { sizeOf } from './home.ts'
import { bottomOf, settled, topOf } from './library.ts'
import {
  DDIA,
  historyPlace,
  inertParts,
  mainBar,
  moreButton,
  moreSheet,
  NARROW,
  nightly,
  notOnTop,
  onDesktop,
  swipe,
  textRuns,
  TOO_WIDE,
  UPRIGHT,
} from './phone.ts'
import {
  announcement,
  cardNotesPage,
  nextButton,
  orderGroup,
  pile,
  pileOpener,
  position,
  previousButton,
} from './pile.ts'

const BAR = 64
/** The screen above the bar. */
const aboveBar = (size: { width: number; height: number }) => ({
  x: 0,
  y: 0,
  width: size.width,
  height: size.height - BAR,
})

const thePile = (page: Page) => pile(page, DDIA.title)
const closeOf = (dialog: Locator) => dialog.getByRole('button', { name: 'Close', exact: true })
/** A note's page-ref chip, which opens the pile at that note, and its Edit. */
const chip = (page: Page, ref: string) =>
  page.getByRole('main').getByRole('button', { name: `Open ${ref} in the pile`, exact: true })
const editOf = (page: Page, ref: string) =>
  page.getByRole('main').getByRole('button', { name: `Edit ${ref}`, exact: true })
const scrollY = (page: Page) => page.evaluate(() => window.scrollY)

const BOTH_INERT = { main: true, header: true }
const NONE_INERT = { main: false, header: false }

/** Opens DDIA's pile from `opener` and waits until it is drawn. */
async function openFrom(page: Page, opener: Locator): Promise<Locator> {
  await opener.tap()
  const dialog = thePile(page)
  await expect(dialog).toBeVisible()
  await settled(dialog)
  return dialog
}

test.describe('Story 21.2 the pile on the phone (ATDD)', () => {
  test.skip('[P0] AC-9 the pile fills the screen above the bar: its title, one card as tall as the room left, Order, then Previous, N of M and Next', async ({
    page,
    seededServer,
  }) => {
    const library = nightly(12)
    const long = `A long thought. ${'It goes on about replication. '.repeat(60)}`.trim()
    const notes = library.books[0] as unknown as { cardNotes: { text: string; pageStart: number }[] }
    notes.cardNotes[1].text = long
    const server = await seededServer(library)
    for (const size of [UPRIGHT, NARROW]) {
      const at = `${size.width}px`
      await page.setViewportSize(size)
      await page.goto(cardNotesPage(server, DDIA.id))
      const dialog = await openFrom(page, pileOpener(page.getByRole('main')))

      // The criterion: all of the screen above the bar.
      await expect.poll(() => dialog.boundingBox(), at).toEqual(aboveBar(size))

      // What it shows, in the order it is in the DOM: "×" may be a glyph or a drawing.
      const runs = (await textRuns(dialog)).filter(({ text }) => text !== '×')
      expect(
        runs.map(({ text }) => text),
        at,
      ).toEqual([
        'Card notes',
        DDIA.title,
        'Idea 1',
        'p.10',
        'Order',
        'Page order',
        'Shuffled',
        'Previous',
        '1 of 12',
        'Next',
      ])
      const [heading, title] = runs
      expect(title.top, at).toBeGreaterThan(heading.top)
      expect(title.left, at).toBeCloseTo(heading.left, 0)
      expect(title.fontStyle, at).toBe('italic')
      expect(title.fontFamily, at).toMatch(/^ui-serif/)
      expect(heading.fontFamily, at).toMatch(/^system-ui/)

      const close = (await closeOf(dialog).boundingBox())!
      expect(close.width, at).toBe(close.height)
      expect(close.height, at).toBeGreaterThanOrEqual(44)
      expect(close.x + close.width, at).toBeCloseTo(size.width - 16, 0)
      expect(title.right, at).toBeLessThanOrEqual(close.x)

      // One card fills the height left, whatever the note's length.
      const card = dialog.getByText('Idea 1', { exact: true }).locator('..')
      const cardBox = (await card.boundingBox())!
      expect(cardBox.height, at).toBeGreaterThan(size.height / 2)
      const group = orderGroup(dialog)
      expect(await topOf(group), at).toBeGreaterThanOrEqual(cardBox.y + cardBox.height)
      expect((await topOf(group)) - (cardBox.y + cardBox.height), at).toBeLessThanOrEqual(40)
      for (const option of await group.getByRole('radio').all())
        expect((await sizeOf(option)).height, at).toBeGreaterThanOrEqual(40)
      const [previous, next] = [previousButton(dialog), nextButton(dialog)]
      const row = await topOf(previous)
      expect(row, at).toBeGreaterThanOrEqual(await bottomOf(group))
      expect(await topOf(next), at).toBe(row)
      for (const step of [previous, next]) expect((await sizeOf(step)).height, at).toBe(56)
      const place = (await position(dialog).boundingBox())!
      expect(Math.abs(place.y + place.height / 2 - (row + 28)), at).toBeLessThanOrEqual(2)
      const [before, after] = [(await previous.boundingBox())!, (await next.boundingBox())!]
      expect(before.x + before.width, at).toBeLessThanOrEqual(place.x)
      expect(place.x + place.width, at).toBeLessThanOrEqual(after.x)

      // The long note: the same card, scrolling inside; the announcement is the desktop's.
      await expect(next, at).toBeFocused()
      await next.tap()
      await expect(position(dialog), at).toHaveText('2 of 12')
      await expect(announcement(dialog), at).toHaveText(`Note 2 of 12, p.20: ${long}`)
      const longCard = dialog.locator('p').getByText(long, { exact: true }).locator('..')
      expect(await longCard.boundingBox(), at).toEqual(cardBox)
      await swipe(longCard, { y: -200 })
      expect(await longCard.evaluate((element) => element.scrollTop), at).toBeGreaterThan(0)
      expect(await dialog.evaluate((element) => element.scrollHeight - element.clientHeight), at).toBe(0)

      // A swipe sideways does nothing.
      for (const x of [-250, 250]) await swipe(longCard, { x })
      await expect(position(dialog), at).toHaveText('2 of 12')
      await expect(longCard, at).toBeVisible()

      await group.getByText('Shuffled', { exact: true }).tap()
      await expect(position(dialog), at).toHaveText('1 of 12')
    }
  })

  test.skip('[P0] AC-10 the open pile asks for close requests without being modal: main and the header are inert and still, it and the bar are on top, and Tab reaches both', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(30))
    await page.goto(cardNotesPage(server, DDIA.id))
    await expect(editOf(page, 'p.300')).toBeAttached()
    await scrollToY(page, 'bottom')
    // It floats over the page, so the pile has to cover it.
    await expect(backToTop(page)).toBeVisible()
    const dialog = await openFrom(page, pileOpener(page.getByRole('main')))

    // The criterion: opened with `show()`, and Back still closes it.
    await expect(dialog).toHaveAttribute('closedby', 'closerequest')
    expect(await isModal(dialog)).toBe(false)
    expect(await dialog.evaluate((element) => (element as HTMLDialogElement).open)).toBe(true)
    await expect(dialog).not.toHaveAttribute('aria-modal')
    expect(await inertParts(page)).toEqual(BOTH_INERT)
    // In the shell's host, beside main (AC-18 of Story 21.1 pins its place).
    expect(await dialog.evaluate((element) => document.querySelector('main')!.contains(element))).toBe(false)

    // On top of everything in main, and so is the bar.
    expect(await notOnTop(dialog, aboveBar(UPRIGHT))).toEqual([])
    expect(await notOnTop(mainBar(page), { x: 0, y: UPRIGHT.height - BAR, width: UPRIGHT.width, height: BAR })).toEqual(
      [],
    )

    // The page behind stays still under a swipe over the pile and over the bar.
    const at = await scrollY(page)
    expect(at).toBeGreaterThan(0)
    for (const over of [dialog, mainBar(page)]) await swipe(over, { y: 300, times: 2 })
    expect(await scrollY(page)).toBe(at)

    // Tab goes from the pile's last control to the bar, and back.
    const next = nextButton(dialog)
    const home = mainBar(page).getByRole('link', { name: 'Home', exact: true })
    await next.focus()
    await page.keyboard.press('Tab')
    await expect(home).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(next).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(position(dialog)).toHaveText('2 of 30')
  })

  test.skip('[P0] AC-11 "×" and Back close the pile where the page was, with focus on the last viewed note\'s Edit, else Go through as a pile; the desktop\'s pile is still modal', async ({
    page,
    browser,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    await page.goto(cardNotesPage(server, DDIA.id))
    const dialog = thePile(page)
    const place = await historyPlace(page)

    for (const [way, close] of [
      ['×', () => closeOf(dialog).tap()],
      ['Back', () => page.keyboard.press('Escape')],
    ] as const) {
      await expect(chip(page, 'p.60'), way).toBeVisible()
      await chip(page, 'p.60').evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const before = await scrollY(page)
      expect(before, way).toBeGreaterThan(0)
      await openFrom(page, chip(page, 'p.60'))
      await expect(position(dialog), way).toHaveText('6 of 12')
      // The criterion's new part: the way out is a square "×", and the pile isn't modal.
      await expect
        .poll(async () => {
          const { width, height } = await sizeOf(closeOf(dialog))
          return width - height
        }, way)
        .toBe(0)
      await expect(dialog, way).toHaveAttribute('closedby', 'closerequest')
      await previousButton(dialog).tap()
      await nextButton(dialog).tap()
      await close()
      await expect(dialog, way).toHaveCount(0)
      await expect(editOf(page, 'p.60'), way).toBeFocused()
      expect(await scrollY(page), way).toBe(before)
      expect(await inertParts(page), way).toEqual(NONE_INERT)
      expect(await historyPlace(page), way).toEqual(place)
    }

    // The last viewed note's Edit isn't shown: a search left only another note.
    await page.getByRole('main').getByRole('searchbox').fill('Idea 12')
    await expect(chip(page, 'p.120')).toBeVisible()
    await expect(chip(page, 'p.60')).toHaveCount(0)
    await openFrom(page, chip(page, 'p.120'))
    await previousButton(dialog).tap()
    await expect(position(dialog)).toHaveText('11 of 12')
    await closeOf(dialog).tap()
    await expect(dialog).toHaveCount(0)
    await expect(pileOpener(page.getByRole('main'))).toBeFocused()

    await onDesktop(browser, { width: 1280, height: 800 }, async (desktop) => {
      await desktop.goto(cardNotesPage(server, DDIA.id))
      await pileOpener(desktop.getByRole('main')).click()
      await expect(thePile(desktop)).toBeVisible()
      expect(await isModal(thePile(desktop))).toBe(true)
      await expect(closeOf(thePile(desktop))).toHaveText('Close')
      await desktop.keyboard.press('Escape')
      await expect(thePile(desktop)).toHaveCount(0)
      await expect(editOf(desktop, 'p.10')).toBeFocused()
    })
  })

  test.skip('[P0] AC-12 a tap on Home, Catalog, Card notes or More closes the pile first, moving neither focus nor the page back to the note', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    const dialog = thePile(page)
    const bar = mainBar(page)

    /** Opens the pile at the first note and goes on to the last, whose Edit is far below the window. */
    const readToTheEnd = async (name: string) => {
      await page.goto(cardNotesPage(server, DDIA.id))
      await openFrom(page, chip(page, 'p.10'))
      // The criterion's first half: the bar can be tapped while the pile is open.
      await expect
        .poll(() => notOnTop(bar, { x: 0, y: UPRIGHT.height - BAR, width: UPRIGHT.width, height: BAR }), name)
        .toEqual([])
      await nextButton(dialog).press('End')
      await expect(position(dialog), name).toHaveText('12 of 12')
      await expect(editOf(page, 'p.120'), name).not.toBeInViewport()
    }

    for (const [name, path] of [
      ['Home', '/'],
      ['Catalog', '/catalog'],
      ['Card notes', '/card-notes'],
    ]) {
      await readToTheEnd(name)
      const { length } = await historyPlace(page)
      await bar.getByRole('link', { name, exact: true }).tap()
      await expect(page).toHaveURL(`${server.url}${path}`)
      await expect(dialog, name).toHaveCount(0)
      await expect(page.getByRole('main').getByRole('heading', { level: 1, name, exact: true }), name).toBeFocused()
      expect(await inertParts(page), name).toEqual(NONE_INERT)
      expect((await historyPlace(page)).length, name).toBe(length + 1)
    }

    await readToTheEnd('More')
    const before = await scrollY(page)
    const place = await historyPlace(page)
    await moreButton(page).tap()
    await expect(moreSheet(page)).toBeVisible()
    await expect(dialog).toHaveCount(0)
    expect(await inertParts(page)).toEqual(NONE_INERT)
    expect(await moreSheet(page).evaluate((sheet) => sheet.contains(document.activeElement))).toBe(true)
    expect(await scrollY(page)).toBe(before)
    await page.keyboard.press('Escape')
    await expect(moreSheet(page)).toHaveCount(0)
    await expect(moreButton(page)).toBeFocused()
    expect(await scrollY(page)).toBe(before)
    expect(await historyPlace(page)).toEqual(place)
  })

  test.skip('[P1] AC-13 a pile open while the layout flips stays as it was opened until it is closed, and leaves nothing inert', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(12))
    await page.goto(cardNotesPage(server, DDIA.id))
    const dialog = thePile(page)
    for (const [opened, flipped, modal] of [
      [UPRIGHT, TOO_WIDE, false],
      [TOO_WIDE, UPRIGHT, true],
    ] as const) {
      const at = `opened at ${opened.width}px`
      await page.setViewportSize(opened)
      await expect(mainBar(page).getByRole('link'), at).toHaveCount(opened === UPRIGHT ? 3 : 6)
      await openFrom(page, chip(page, 'p.10'))
      await nextButton(dialog).tap()
      await dialog.evaluate((element) => element.setAttribute('data-kept', ''))
      await page.setViewportSize(flipped)
      await expect(mainBar(page).locator('a'), at).toHaveCount(flipped === UPRIGHT ? 3 : 6)

      // The criterion: still open, the way it was opened, at the same note.
      expect(await isModal(dialog), at).toBe(modal)
      await expect(dialog, at).toHaveAttribute('data-kept', '')
      await expect(position(dialog), at).toHaveText('2 of 12')
      expect(await inertParts(page), at).toEqual(modal ? NONE_INERT : BOTH_INERT)

      await closeOf(dialog).tap()
      await expect(dialog, at).toHaveCount(0)
      expect(await inertParts(page), at).toEqual(NONE_INERT)
      await expect(editOf(page, 'p.20'), at).toBeFocused()
    }
  })
})
