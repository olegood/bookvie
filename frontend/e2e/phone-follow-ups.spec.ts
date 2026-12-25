// Story 21.1's follow-ups on the phone: a second press on Stats in More, the
// finish fill after the scroll that clears the bar, the update notice with the
// DEV pill, the re-entry line at a short and a long percentage, a failed first
// load of Home, the sizes and stuck buttons that AC-5 and AC-6 leave open, and
// the review's gaps: close watchers, focus around More, cut names, filter
// popups, the pile's scroll and a "⋯" menu low on the page.
// The `phone` project runs these (412 × 760, touch).

import type { Locator } from '@playwright/test'
import { popover } from './bookcase.ts'
import { addCardNote, cardNotePanel, editPanel as editCardNote } from './card-note-keys.ts'
import { listChip, listPopup } from './catalog-filter.ts'
import {
  fillScrollY,
  finishedSpine,
  finishFromPageField,
  finishLine,
  MAIN_AT_300_AMONG_120,
  recordFillScrollY,
  ringed,
  TITLE,
  twoFrames,
} from './finish-moment.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, sizeOf, sliceSpine, upNextPane, waitingPane } from './home.ts'
import { answerAppInfo, bookId, bottomOf, detailButton, fillFields, openEdit, settled, topOf } from './library.ts'
import {
  closers,
  DDIA,
  fitOf,
  historyPlace,
  LONG_LIBRARY,
  LONG_SEQUENCE_NAME,
  LONG_STATS,
  mainBar,
  misfits,
  moreButton,
  moreSheet,
  NARROW,
  nightly,
  onDesktop,
  openMore,
  SIDEWAYS,
  sidewaysOverflow,
  TOO_WIDE,
  UPRIGHT,
  watchClosers,
} from './phone.ts'
import { cardNotesPage, nextButton, pile, pileOpener } from './pile.ts'
import { addPane, bookRow, cardLink, sequenceCard, sequenceId, sequenceUrl, THREE_SEQUENCES } from './sequences.ts'
import { finishedLink } from './stats.ts'
import { NEWER_VERSION, noticeBand, productionInfo, reloadButton } from './update-notice.ts'

test.describe('Story 21.1 phone follow-ups', () => {
  test('[P1] pressing Stats in More again, on Stats, closes the sheet on a plain /stats and adds no history entry', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const stats = moreSheet(page).getByRole('link', { name: 'Stats', exact: true })
    await openMore(page)
    await stats.tap()
    await expect(page).toHaveURL(`${server.url}/stats`)
    await page
      .getByRole('group', { name: 'Range', exact: true })
      .getByRole('button', { name: 'All time', exact: true })
      .tap()
    await expect(page).toHaveURL(/\/stats\?range=/)
    const place = await historyPlace(page)

    await openMore(page)
    await stats.tap()
    await expect(moreSheet(page)).toHaveCount(0)
    await expect(page).toHaveURL(`${server.url}/stats`)
    await expect(page.getByRole('heading', { level: 1, name: 'Stats', exact: true })).toBeFocused()
    expect(await historyPlace(page)).toEqual({ ...place, url: `${server.url}/stats` })
  })

  test('[P1] when the finished spine is behind the bar, the fill starts only after the scroll that clears it', async ({
    page,
    seededServer,
  }) => {
    await page.addInitScript(recordFillScrollY, `${TITLE} by Ursula K. Le Guin, finished`)
    const finishAt = async (height: number) => {
      const server = await seededServer(MAIN_AT_300_AMONG_120)
      await page.setViewportSize({ width: UPRIGHT.width, height })
      await page.goto(server.url)
      await finishFromPageField(page)
      await expect(finishLine(page)).toBeVisible()
      await expect.poll(() => ringed(finishedSpine(page))).toBe(true)
    }
    await finishAt(2400)
    // In the window, but 20px from its end: behind the 64px bar.
    await finishAt(Math.floor(await bottomOf(finishedSpine(page))) + 20)

    const end = await page.evaluate(() => window.scrollY)
    expect(end).toBeGreaterThan(0)
    const fills = await fillScrollY(page)
    expect(fills).toHaveLength(1)
    expect(Math.abs(fills[0] - end)).toBeLessThanOrEqual(1)
    expect(await bottomOf(finishedSpine(page))).toBeLessThanOrEqual(await topOf(mainBar(page)))
  })

  test('[P1] the update notice and the DEV pill together fit 360px, with a 48px Reload', async ({ page, server }) => {
    await page.setViewportSize(NARROW)
    await answerAppInfo(page, () => ({ ...productionInfo(NEWER_VERSION), mode: 'dev' }))
    await page.goto(server.url)
    await expect(noticeBand(page)).toBeVisible()
    // On the phone the pill is in the page, not in the header.
    const pill = page.getByRole('main').getByText('DEV', { exact: true })
    await expect(pill).toBeVisible()
    expect((await sizeOf(reloadButton(page))).height).toBe(48)
    expect(await topOf(pill)).toBeGreaterThanOrEqual(await bottomOf(noticeBand(page)))
    expect(await sidewaysOverflow(page)).toBe(0)
  })

  test('[P2] the re-entry line stays under the page row at a one-digit and a three-digit percentage', async ({
    page,
    seededServer,
  }) => {
    for (const [currentPage, percent] of [
      [7, 1],
      [616, 100],
    ]) {
      const library = nightly()
      library.books[0] = { ...library.books[0], readings: [{ startDate: '2026-10-01', currentPage }] } as never
      const server = await seededServer(library)
      for (const size of [NARROW, UPRIGHT]) {
        await page.setViewportSize(size)
        await page.goto(server.url)
        const card = mainBookCard(page)
        await expect(card.getByText(new RegExp(`^${percent}\\s*%$`))).toBeVisible()
        const at = `${percent}% at ${size.width}px`
        const field = card.getByRole('spinbutton', { name: 'Page', exact: true })
        const update = card.getByRole('button', { name: 'Update', exact: true })
        // Field and Update share one line, and the re-entry line starts under them.
        expect(await topOf(update), at).toBe(await topOf(field))
        expect(await topOf(card.getByText(/^Last updated /)), at).toBeGreaterThanOrEqual(await bottomOf(update))
        expect(await sidewaysOverflow(page), at).toBe(0)
      }
    }
  })

  test('[P1] a failed first load of Home still starts with the wordmark, and Try again loads it', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    let down = true
    await page.route('**/api/views/home', (route) =>
      down ? route.fulfill({ status: 503, contentType: 'text/plain', body: 'Service Unavailable' }) : route.continue(),
    )
    await page.setViewportSize(NARROW)
    await page.goto(server.url)
    const again = page.getByRole('main').getByRole('button', { name: 'Try again', exact: true })
    await expect(again).toBeVisible()
    const wordmark = page.getByRole('main').getByText('bookvie', { exact: true })
    await expect(wordmark).toBeVisible()
    expect(await bottomOf(wordmark)).toBeLessThanOrEqual(await topOf(again))
    expect(misfits(await fitOf(again), 0)).toEqual([])
    expect(await sidewaysOverflow(page)).toBe(0)

    down = false
    await again.tap()
    await expect(mainBookCard(page).getByText(DDIA.title, { exact: true })).toBeVisible()
    await expect(wordmark).toHaveCount(1)
  })

  test("[P1] the panes' buttons are 48px, and the title's row, the theme options and × are at least 44px", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(server.url)
    const card = mainBookCard(page)
    await expect(card).toBeVisible()
    for (const button of [
      upNextPane(page).getByRole('button').first(),
      waitingPane(page).getByRole('button').first(),
      card.getByRole('link', { name: '4 card notes', exact: true }),
    ])
      expect((await sizeOf(button)).height, `${button}`).toBe(48)

    // The title's whole row opens the Book, its far corner too (below).
    const title = (await card.getByRole('heading', { level: 2 }).boundingBox())!
    expect(title.height).toBeGreaterThanOrEqual(44)

    const sheet = await openMore(page)
    await settled(sheet)
    for (const name of ['Close', 'Light', 'Dark', 'System'])
      expect((await sizeOf(sheet.getByRole('button', { name, exact: true }))).height, name).toBeGreaterThanOrEqual(44)
    await sheet.getByRole('button', { name: 'Close', exact: true }).tap()

    await page.touchscreen.tap(title.x + title.width - 4, title.y + 2)
    await expect(page).toHaveURL(`${server.url}/book/${DDIA.id}`)

    // An open sequence at 360px: a row's icon buttons, and Add in its search results.
    await page.setViewportSize(NARROW)
    await page.goto(sequenceUrl(server, sequenceId(1)))
    const icons = bookRow(page, 'Release It!', 'Data systems').getByRole('button', {
      name: /^(Move up|Move down|Remove) /,
    })
    await expect(icons).toHaveCount(3)
    for (const icon of await icons.all()) expect(await sizeOf(icon), `${icon}`).toEqual({ width: 48, height: 48 })
    await addPane(page).getByRole('searchbox').fill('Kindred')
    const add = addPane(page).getByRole('button', { name: /^Add/ })
    await expect(add).toHaveCount(1)
    expect((await sizeOf(add)).height).toBe(48)
    expect(await sidewaysOverflow(page)).toBe(0)
  })

  test("[P1] held sideways, a dialog's buttons stay in view while its fields scroll", async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.setViewportSize(SIDEWAYS)
    await page.goto(server.url)
    await addCardNote(page).tap()
    const panel = cardNotePanel(page)
    await settled(panel)
    expect(await panel.evaluate((dialog) => dialog.scrollHeight - dialog.clientHeight)).toBeGreaterThan(0)
    const save = panel.getByRole('button', { name: 'Save note', exact: true })
    await expect(save).toBeInViewport({ ratio: 1 })
    // Scrolled to the end, the last field is clear of them.
    await panel.evaluate((dialog) => dialog.scrollTo({ top: dialog.scrollHeight, behavior: 'instant' }))
    await expect(save).toBeInViewport({ ratio: 1 })
    expect(await bottomOf(panel.getByRole('checkbox', { name: 'Add another', exact: true }))).toBeLessThanOrEqual(
      await topOf(save),
    )

    // The other dialogs: the primary button is there as each opens, with no tap or scroll in it first.
    const primaryOf = (dialog: Locator) => dialog.locator('button[type="submit"]')
    const detail = `${server.url}/book/${DDIA.id}`
    for (const [name, url, opener] of [
      ['Start', server.url, waitingPane(page).getByRole('button').first()],
      ['Finish', detail, detailButton(page, 'Mark finished')],
      ['Move to another sequence', detail, detailButton(page, 'Move to another sequence')],
    ] as const) {
      await page.goto(url)
      await opener.tap()
      const dialog = page.getByRole('dialog')
      await settled(dialog)
      await expect(primaryOf(dialog), name).toBeInViewport({ ratio: 1 })
    }

    // Kindred retitled onto Dune: the Duplicate dialog.
    await page.goto(`${server.url}/book/${bookId(3)}`)
    const edit = await openEdit(page)
    await fillFields(edit, { Title: 'Dune', 'Author(s)': 'Frank Herbert' })
    await edit.getByRole('button', { name: 'Save changes', exact: true }).tap()
    const duplicate = page.getByRole('alertdialog', { name: 'Possible duplicate', exact: true })
    await settled(duplicate)
    await expect(duplicate.getByRole('button', { name: 'Save anyway', exact: true })).toBeInViewport({ ratio: 1 })
  })

  test('[P1] Edit card note keeps Delete, Save note and Cancel on one row at 360px, and a focused field is clear of them', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly(1))
    await page.setViewportSize(NARROW)
    await page.goto(cardNotesPage(server, DDIA.id))
    await page.getByRole('main').getByRole('button', { name: /^Edit/ }).tap()
    const panel = editCardNote(page)
    await settled(panel)
    const buttons = ['Delete', 'Save note', 'Cancel'].map((name) => panel.getByRole('button', { name, exact: true }))
    const tops = await Promise.all(buttons.map(topOf))
    expect(new Set(tops).size, `${tops}`).toBe(1)

    // Held sideways the panel scrolls: the last field and its 4px focus ring end above the row.
    await page.setViewportSize(SIDEWAYS)
    await panel.evaluate((dialog) => dialog.scrollTo({ top: 0, behavior: 'instant' }))
    const pageField = panel.getByLabel('Page', { exact: true })
    // The least scroll that shows it, which is what the reserved space bounds; a plain focus may center it.
    await pageField.evaluate((field) => {
      field.focus({ preventScroll: true })
      field.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
    await expect(pageField).toBeInViewport({ ratio: 1 })
    // The row's own top is 8px above its buttons.
    expect((await bottomOf(pageField)) + 4).toBeLessThanOrEqual((await topOf(buttons[1])) - 8)
  })

  test('[P1] a focused field of Edit book, brought into view by the least scroll, ends with its ring above the footer', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(`${server.url}/book/${DDIA.id}`)
    const panel = await openEdit(page)
    await settled(panel)
    const save = panel.getByRole('button', { name: 'Save changes', exact: true })
    const field = panel.getByLabel('Year', { exact: true })
    // Below the fold as the panel opens, so showing it scrolls.
    expect(await bottomOf(field)).toBeGreaterThan(await topOf(save))
    await field.evaluate((input) => {
      ;(input as HTMLElement).focus({ preventScroll: true })
      input.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
    await expect(field).toBeInViewport({ ratio: 1 })
    // The footer's border starts 17px above its buttons; the ring reaches 4px past the field.
    expect((await bottomOf(field)) + 4).toBeLessThanOrEqual((await topOf(save)) - 17)
  })

  test('[P1] an overlay closed without Esc drops its CloseWatcher, and one opening makes one', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await watchClosers(page)
    await page.goto(server.url)
    const dots = mainBookCard(page).getByRole('button', { name: 'More actions', exact: true })
    const menu = page.getByRole('menu', { name: 'More actions', exact: true })

    // "⋯" closed by a tap outside; Esc then has nothing to close.
    await dots.tap()
    await expect(menu).toBeVisible()
    await page.touchscreen.tap(UPRIGHT.width / 2, 6)
    await expect(menu).toHaveCount(0)
    await page.keyboard.press('Escape')
    await twoFrames(page)
    expect(await closers(page)).toEqual({ made: 1, closed: 0 })

    // The Spine popover: one watcher for its whole opening; "×" closes it the same way.
    await sliceSpine(page, 'Dune').tap()
    const card = popover(page, 'Dune')
    await expect(card).toBeVisible()
    await settled(card)
    await twoFrames(page)
    expect(await closers(page)).toEqual({ made: 2, closed: 0 })
    await card.getByRole('button', { name: 'Close', exact: true }).tap()
    await expect(card).toHaveCount(0)
    await page.keyboard.press('Escape')
    await twoFrames(page)
    expect(await closers(page)).toEqual({ made: 2, closed: 0 })

    // "⋯" then Pause: one Esc closes the dialog.
    await dots.tap()
    await menu.getByRole('menuitem', { name: 'Pause', exact: true }).tap()
    const pause = page.getByRole('dialog').or(page.getByRole('alertdialog'))
    await expect(pause).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(pause).toHaveCount(0)
  })

  test('[P1] More closes on a tap over the bar without following it, and growing past the phone layout leaves focus on main', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await page.goto(`${server.url}/stats`)
    const home = (await mainBar(page).getByRole('link', { name: 'Home', exact: true }).boundingBox())!
    await settled(await openMore(page))
    await page.touchscreen.tap(home.x + home.width / 2, home.y + home.height / 2)
    await expect(moreSheet(page)).toHaveCount(0)
    await expect(moreButton(page)).toBeFocused()
    await expect(page).toHaveURL(`${server.url}/stats`)

    await openMore(page)
    await page.setViewportSize(TOO_WIDE)
    await expect(moreSheet(page)).toHaveCount(0)
    await expect(page.getByRole('main')).toBeFocused()
  })

  test("[P2] on the desktop, Book detail marks no link of the nav, as before the phone's bar", async ({
    browser,
    seededServer,
  }) => {
    const server = await seededServer(nightly())
    await onDesktop(browser, { width: 1280, height: 800 }, async (desktop) => {
      await desktop.goto(`${server.url}/book/${DDIA.id}`)
      await expect(desktop.getByRole('heading', { level: 1, name: DDIA.title, exact: true })).toBeVisible()
      await expect(mainBar(desktop).getByRole('link')).toHaveCount(6)
      await expect(mainBar(desktop).locator('[aria-current]')).toHaveCount(0)
    })
  })

  test('[P1] long names of a sequence and of a finished Book are never cut at 360px', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(LONG_LIBRARY)
    await page.setViewportSize(NARROW)
    /** How the block that holds `text` cuts it: wider than its box, or one line with an ellipsis. */
    const cuts = (text: Locator) =>
      text.evaluate((element) => {
        let block = element
        while (getComputedStyle(block).display === 'inline') block = block.parentElement!
        const { whiteSpace, textOverflow } = getComputedStyle(block)
        return {
          wider: block.scrollWidth > block.clientWidth,
          ellipsis: whiteSpace === 'nowrap' && textOverflow === 'ellipsis',
        }
      })
    const finishedTitle = LONG_LIBRARY.books[28].title
    for (const [name, path, text] of [
      ['Sequence pane', '/', page.getByRole('main').getByRole('link', { name: LONG_SEQUENCE_NAME, exact: true })],
      ['Sequence card', '/sequences', cardLink(page, LONG_SEQUENCE_NAME)],
      ['Stats', LONG_STATS, finishedLink(page, finishedTitle).getByText(finishedTitle, { exact: true })],
    ] as const) {
      await page.goto(`${server.url}${path}`)
      await expect(text, name).toBeVisible()
      expect(await cuts(text), name).toEqual({ wider: false, ellipsis: false })
    }
  })

  test('[P1] the Tag and Publisher popups fit a 360px window sideways', async ({ page, seededServer }) => {
    const server = await seededServer(LONG_LIBRARY)
    await page.setViewportSize(NARROW)
    await page.goto(`${server.url}/catalog`)
    for (const label of ['Tag', 'Publisher'] as const) {
      await listChip(page, label).tap()
      const popup = listPopup(page, label)
      await expect(popup).toBeVisible()
      const { x, width } = await fitOf(popup)
      expect(x, label).toBeGreaterThanOrEqual(0)
      expect(x + width, label).toBeLessThanOrEqual(NARROW.width)
      expect(await popup.evaluate((list) => list.scrollWidth - list.clientWidth), label).toBe(0)
      expect(await sidewaysOverflow(page), label).toBe(0)
      await page.keyboard.press('Escape')
      await expect(popup).toHaveCount(0)
    }
  })

  test("[P1] each note in the pile starts at its top, whatever the last one's scroll", async ({
    page,
    seededServer,
  }) => {
    const library = nightly()
    const long = (n: number) => `Note ${n}. ${'A long thought about replication. '.repeat(60)}`.trim()
    library.books[0] = {
      ...library.books[0],
      cardNotes: [1, 2].map((n) => ({ text: long(n), pageStart: n })),
    } as never
    const server = await seededServer(library)
    await page.goto(cardNotesPage(server, DDIA.id))
    await pileOpener(page.getByRole('main')).tap()
    const dialog = pile(page, DDIA.title)
    await settled(dialog)
    const scrollOf = (n: number, to?: number) =>
      dialog.getByText(long(n), { exact: true }).evaluate((text, to) => {
        const card = text.parentElement!
        if (to !== undefined) card.scrollTop = to
        return card.scrollTop
      }, to)
    expect(await scrollOf(1, 200)).toBe(200)
    await nextButton(dialog).tap()
    expect(await scrollOf(2)).toBe(0)
    // It does scroll, so 0 says something.
    expect(await scrollOf(2, 200)).toBe(200)
  })

  test('[P1] "⋯" just above the bar opens with its whole menu clear of the bar', async ({ page, seededServer }) => {
    const server = await seededServer(THREE_SEQUENCES)
    await page.goto(`${server.url}/sequences`)
    const dots = sequenceCard(page, 'Leadership').getByRole('button', { name: /More actions|⋯/ })
    await expect(dots).toBeVisible()
    // Room for the menu's first item only (55px under the button): focusing it alone scrolls nothing.
    await page.setViewportSize({ width: UPRIGHT.width, height: Math.ceil(await bottomOf(dots)) + 60 + 68 })
    await dots.tap()
    const items = page.getByRole('menuitem')
    await expect(items.first()).toBeFocused()
    expect(await bottomOf(items.last())).toBeLessThanOrEqual(await topOf(mainBar(page)))
    expect(await topOf(items.first())).toBeGreaterThanOrEqual(0)
  })
})
