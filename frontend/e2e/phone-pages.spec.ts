// Story 21.1's one-column pass over every page (UX-DR169) and the overlays that
// keep their desktop form (UX-DR189), on a library with long names everywhere.
// The `phone` project runs these; 360px and sideways are reached by resizing.

import type { Locator, Page } from '@playwright/test'
import { bookcase, bookRows, spines } from './bookcase.ts'
import { boxLinks, groupHeadings, searchField } from './card-note-boxes.ts'
import { expect, test } from './fixtures.ts'
import { mainBookCard, sliceSpines, upNextPane, waitingPane } from './home.ts'
import { bottomOf, detailButton, settled, topOf } from './library.ts'
import {
  fitOf,
  LONG_LIBRARY,
  LONG_MAIN,
  LONG_SEQUENCE,
  LONG_SEQUENCE_NAME,
  LONG_STATS,
  misfits,
  NARROW,
  pageMargins,
  SIDEWAYS,
  sidewaysOverflow,
  UPRIGHT,
} from './phone.ts'
import { addPane, bookList, mainButton, sequenceCard } from './sequences.ts'
import { barChart } from './stats.ts'
import { tileLinks } from './tiles.ts'
import { textExtent } from './update-notice.ts'

/** A page to sweep: its path, what is stored first, and what shows once it has loaded. */
type Stop = { name: string; path: string; store?: Record<string, string>; ready: (page: Page) => Locator }

const heading = (name: string) => (page: Page) =>
  page.getByRole('main').getByRole('heading', { level: 1, name, exact: true })

const STOPS: Stop[] = [
  { name: 'Home', path: '/', ready: mainBookCard },
  { name: 'Bookcase', path: '/catalog', store: { 'bookvie.catalogView': 'bookcase' }, ready: bookcase },
  {
    name: 'List',
    path: '/catalog',
    store: { 'bookvie.catalogView': 'list' },
    ready: (page) => bookRows(page).first(),
  },
  {
    name: 'Tiles',
    path: '/catalog',
    store: { 'bookvie.catalogView': 'tiles' },
    ready: (page) => tileLinks(page).first(),
  },
  { name: 'Book detail', path: `/book/${LONG_MAIN.id}`, ready: heading(LONG_MAIN.title) },
  {
    name: 'Card note boxes',
    path: '/card-notes',
    store: { 'bookvie.cardNotesView': 'boxes' },
    ready: (page) => boxLinks(page).first(),
  },
  {
    name: 'Card notes list',
    path: '/card-notes',
    store: { 'bookvie.cardNotesView': 'list' },
    ready: (page) => groupHeadings(page).first(),
  },
  {
    name: "One Book's notes",
    path: `/card-notes?book=${LONG_MAIN.id}`,
    ready: (page) => page.getByRole('main').getByText(/^Reliability means/),
  },
  { name: 'Sequences', path: '/sequences', ready: (page) => sequenceCard(page, LONG_SEQUENCE_NAME) },
  {
    name: 'An open sequence',
    path: `/sequences/${LONG_SEQUENCE}`,
    ready: (page) => bookList(page, LONG_SEQUENCE_NAME),
  },
  { name: 'Stats', path: LONG_STATS, ready: (page) => barChart(page, 'month') },
  { name: 'Backup', path: '/backup', ready: (page) => mainButton(page, 'Export all data') },
  { name: 'Not found', path: '/no-such-page', ready: heading('Page not found') },
]

/** The buttons and fields that are 48px tall, by the page that has them. */
const TALL: Record<string, (page: Page) => Locator[]> = {
  Home: (page) => [
    mainBookCard(page).getByRole('spinbutton', { name: 'Page', exact: true }),
    mainBookCard(page).getByRole('button', { name: 'Update', exact: true }),
    mainBookCard(page).getByRole('button', { name: 'Add card note', exact: true }),
  ],
  Bookcase: (page) => [
    page.getByRole('searchbox', { name: 'Search titles', exact: true }),
    page.getByRole('button', { name: 'New book', exact: true }),
  ],
  'Card notes list': (page) => [searchField(page)],
  Sequences: (page) => [mainButton(page, 'New sequence')],
  'An open sequence': (page) => [mainButton(page, 'Rename'), addPane(page).getByRole('searchbox')],
  Backup: (page) => [mainButton(page, 'Export all data')],
}

test.describe('Story 21.1 every page fits the phone (ATDD)', () => {
  test('[P0] AC-5 no page scrolls sideways at 360px, 412px or 860 × 340, each is one column with 16px at its sides, and its controls are thumb-sized', async ({
    page,
    seededServer,
  }) => {
    test.slow()
    const server = await seededServer(LONG_LIBRARY)
    for (const { name, path, store, ready } of STOPS) {
      await page.setViewportSize(NARROW)
      if (store !== undefined) {
        await page.evaluate((entries) => {
          for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value)
        }, store)
      }
      await page.goto(`${server.url}${path}`)
      await expect(ready(page), name).toBeVisible()

      for (const size of [NARROW, UPRIGHT, SIDEWAYS]) {
        await page.setViewportSize(size)
        const at = `${name} at ${size.width}px`
        // The criterion: the page is no wider than the window.
        await expect.poll(() => sidewaysOverflow(page), at).toBe(0)
        const margins = await pageMargins(page)
        expect(Math.round(margins.left), `${at}, left`).toBe(16)
        expect(margins.right, `${at}, right`).toBeGreaterThanOrEqual(15.5)
        for (const control of TALL[name]?.(page) ?? [])
          expect(Math.round((await control.boundingBox())!.height), `${at}, ${control}`).toBe(48)

        if (name === 'Home') {
          // One column: every pane is as wide as the page.
          const panes = await page.locator('main section').evaluateAll((sections) =>
            sections.map((section) => {
              const { left, width } = section.getBoundingClientRect()
              return [Math.round(left), Math.round(width)]
            }),
          )
          expect(panes.length, at).toBe(6)
          expect(panes, at).toEqual(Array(6).fill([16, size.width - 32]))
          const more = mainBookCard(page).getByRole('button', { name: 'More actions', exact: true })
          expect((await more.boundingBox())!.height, at).toBeGreaterThanOrEqual(44)
          expect((await sliceSpines(page).first().boundingBox())!.width, at).toBe(28)
          // A title with no space to break at still wraps inside its pane.
          for (const pane of [upNextPane(page), waitingPane(page)]) {
            const title = pane.getByText(/^Rindfleisch[^:]+(: Volume Two)?$/).first()
            expect((await textExtent(title)).right, at).toBeLessThanOrEqual(size.width - 32)
          }
        }
        if (name === 'Bookcase') expect((await spines(page).first().boundingBox())!.width, at).toBe(28)
        if (name === 'An open sequence')
          expect(await topOf(addPane(page)), at).toBeGreaterThanOrEqual(
            await bottomOf(bookList(page, LONG_SEQUENCE_NAME)),
          )
        if (name === 'Stats' && size !== SIDEWAYS) {
          // 24 months don't fit: the chart scrolls inside its own box.
          const inner = await barChart(page, 'month').evaluate((chart) => {
            for (let box: Element | null = chart; box !== null && box.tagName !== 'MAIN'; box = box.parentElement)
              if (/auto|scroll/.test(getComputedStyle(box).overflowX)) return box.scrollWidth - box.clientWidth
            return null
          })
          expect(inner, at).toBeGreaterThan(0)
        }
      }
    }
  })

  test('[P1] AC-6 every dialog, menu, panel and the Spine popover fits a 360 × 640 window, and its last button can be reached', async ({
    page,
    seededServer,
  }) => {
    test.slow()
    const server = await seededServer(LONG_LIBRARY)
    await page.setViewportSize({ width: 360, height: 640 })
    await page.addInitScript(() => {
      localStorage.setItem('bookvie.catalogView', 'bookcase')
      localStorage.setItem('bookvie.cardNotesView', 'list')
    })
    const card = mainBookCard(page)
    const button = (scope: Page | Locator, name: string) => scope.getByRole('button', { name, exact: true })
    const inMenu = (item: string) => page.getByRole('menuitem', { name: item, exact: true })
    const detail = `/book/${LONG_MAIN.id}`
    const sequence = `/sequences/${LONG_SEQUENCE}`

    // Each overlay: the page, the controls that open it in turn, and the space it leaves (none for a side panel or a full-screen one).
    const overlays: { name: string; path: string; open: Locator[]; gap?: number; role?: 'menu' }[] = [
      {
        name: 'Start',
        path: '/',
        open: [
          waitingPane(page)
            .getByRole('button', { name: /^Resume / })
            .first(),
        ],
      },
      { name: '⋯', path: '/', open: [button(card, 'More actions')], role: 'menu' },
      { name: 'Pause', path: '/', open: [button(card, 'More actions'), inMenu('Pause')] },
      { name: 'Card note', path: '/', open: [button(card, 'Add card note')], gap: 0 },
      { name: 'Spine popover', path: '/', open: [sliceSpines(page).nth(1)] },
      { name: 'Finish', path: detail, open: [detailButton(page, 'Mark finished')] },
      { name: 'Edit book', path: detail, open: [detailButton(page, 'Edit')], gap: 0 },
      { name: 'Delete', path: detail, open: [detailButton(page, 'Delete')] },
      { name: 'Move to a sequence', path: detail, open: [detailButton(page, 'Move to another sequence')] },
      { name: 'New book', path: '/catalog', open: [button(page, 'New book')], gap: 0 },
      { name: 'Pile', path: '/card-notes', open: [button(page, 'Go through as a pile').first()], gap: 0 },
      { name: 'New sequence', path: '/sequences', open: [mainButton(page, 'New sequence')] },
      { name: 'Rename sequence', path: sequence, open: [mainButton(page, 'Rename')] },
      { name: 'Remove sequence', path: sequence, open: [mainButton(page, 'Remove sequence')] },
    ]
    for (const { name, path, open, gap, role } of overlays) {
      await page.goto(`${server.url}${path}`)
      // By keyboard: whether the opener is on the screen is AC-5's and AC-12's.
      for (const control of open) await control.press('Enter')
      const overlay =
        role === undefined ? page.getByRole('dialog').or(page.getByRole('alertdialog')) : page.getByRole(role)
      await expect(overlay, name).toBeVisible()
      await settled(overlay)

      // The criterion: it fits the window.
      await expect.poll(async () => misfits(await fitOf(overlay), gap), name).toEqual([])

      // Its content scrolls and its buttons can be reached: a trial tap scrolls to the button and checks nothing covers it.
      for (const last of [
        overlay.getByRole(role === 'menu' ? 'menuitem' : 'button').last(),
        overlay.getByRole(role === 'menu' ? 'menuitem' : 'button').first(),
      ]) {
        await last.tap({ trial: true })
        await expect(last, name).toBeInViewport({ ratio: 1 })
      }
      expect(await sidewaysOverflow(page), name).toBe(0)
    }
  })
})
