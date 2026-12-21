// Story 19.2 See the sequence's progress, away from Home: the bar on a
// sequence's card and on the open sequence (AC-1 to AC-3), the pace calculator
// there (AC-4), and how the bar and Home's pane look (AC-15). Home's pane and
// the finish are in home-sequence.spec.ts, and which sequence Home shows is
// in backend/tests/test_current_sequence.py.

import AxeBuilder from '@axe-core/playwright'
import { main } from './catalog-filter.ts'
import { systemColor } from './dev-mode.ts'
import { fadedCss } from './finished.ts'
import { expect, test } from './fixtures.ts'
import { fontFamily, serverAtFakeToday, stopAndRemove } from './home.ts'
import { sendIntent, START_READING } from './intents.ts'
import {
  AXE_TAGS,
  bookId,
  bottomOf,
  designColor,
  designComponentValue,
  paceCalculator,
  paceField,
  paceOutput,
  rgbOf,
  topOf,
} from './library.ts'
import {
  type BarPalette,
  barPalette,
  EVERY_STATE,
  numbersUnder,
  paintOf,
  RUST_COLORS,
  RUST_HEX,
  segmentsOf,
  sequenceBar,
  sequencePane,
} from './sequence-bar.ts'
import {
  addPane,
  frameOf,
  GROUND,
  LEARN_RUST,
  RUST_TITLES,
  sequence,
  sequenceCard,
  sequenceId,
  sequenceUrl,
  SHELF,
  SQL_REFRESHER,
  THREE_SEQUENCES,
} from './sequences.ts'
import { focusablesIn } from './stats.ts'

const LATER = sequenceId(4)
const ALMOST = sequenceId(5)
const RUST_PAGES = [300, 380, 400, 220, 600]
/** Learn Rust's Spine colors faded toward the light wall, as painted (Story 20.1). */
const FADED = RUST_HEX.map((hex) => fadedCss(hex, 'light'))

test.describe("Story 19.2 A sequence's bar (ATDD)", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
  })

  test('[P0] AC-1 one segment per Book, as wide as its pages: finished and faded, re-inked to its re-read, filled to its page with a line, full in its unread outline, or empty', async ({
    page,
    seededServer,
  }) => {
    const server = await seededServer(EVERY_STATE)
    await page.setViewportSize({ width: 1280, height: 1000 })
    for (const [url, height] of [
      [`${server.url}/sequences`, 20],
      [sequenceUrl(server, LEARN_RUST), 28],
    ] as const) {
      await page.goto(url)
      const bar = sequenceBar(main(page))
      await expect(bar).toBeVisible()

      const segments = await segmentsOf(bar)
      expect(segments.map((segment) => segment.height)).toEqual(Array(5).fill(height))
      const total = segments.reduce((sum, { width }) => sum + width, 0)
      for (const [n, { x, width }] of segments.entries()) {
        expect(Math.abs(width - (total * RUST_PAGES[n]) / 1900), `${RUST_TITLES[n]}'s width`).toBeLessThanOrEqual(3)
        if (n > 0) expect(x - (segments[n - 1].x + segments[n - 1].width), `the gap before ${n + 1}`).toBeCloseTo(4, 1)
      }

      const [ground, ownership, async, hood, services] = await paintOf(bar, RUST_COLORS, barPalette('light'))
      const faded = await paintOf(bar, FADED, barPalette('light'))
      // Finished: its color faded toward the wall (Story 20.1), none of it full, with the read edge.
      expect(faded[0], RUST_TITLES[0]).toMatchObject({ start: 'edge', end: 'edge', empty: 0 })
      expect(faded[0].color).toBeGreaterThanOrEqual(segments[0].width - 4)
      expect(ground.color, RUST_TITLES[0]).toBe(0)
      // Finished while it is re-read at p.50 of 380 (13%): full color from the left to 13%, the 2px line, faded beyond.
      expect(Math.abs(ownership.color - 0.13 * segments[1].width), RUST_TITLES[1]).toBeLessThanOrEqual(3)
      expect(ownership.line, RUST_TITLES[1]).toBe(2)
      expect(faded[1], RUST_TITLES[1]).toMatchObject({ start: 'edge', end: 'edge', empty: 0 })
      expect(faded[1].color).toBeGreaterThanOrEqual(0.87 * segments[1].width - 6)
      // At p.160 of 400: filled to 40%, then the 2px line, then empty to its outline.
      expect(async).toMatchObject({ start: 'outline', end: 'outline', line: 2 })
      expect(Math.abs(async.color - 0.4 * segments[2].width)).toBeLessThanOrEqual(3)
      expect(async.empty).toBeGreaterThan(0.5 * segments[2].width)
      // On its last page: full, but it keeps the outline and the line.
      expect(hood).toMatchObject({ start: 'outline', end: 'outline', line: 2, empty: 0 })
      expect(hood.color).toBeGreaterThanOrEqual(segments[3].width - 7)
      // Never started: no fill and no line.
      expect(services).toMatchObject({ start: 'outline', end: 'outline', color: 0, line: 0 })
      expect(services.empty).toBeGreaterThanOrEqual(segments[4].width - 4)

      const numbers = await numbersUnder(bar)
      if (height === 20) {
        expect(numbers, 'a card has no numbers').toEqual([])
        continue
      }
      expect(numbers.map(({ text, hidden }) => [text, hidden])).toEqual(['1', '2', '3', '4', '5'].map((n) => [n, true]))
      for (const [n, number] of numbers.entries()) {
        const current = n === 2 // the Main book's
        expect(number.off, `number ${n + 1} is centered`).toBeLessThanOrEqual(1.5)
        expect(number.gap, `number ${n + 1}`).toBeCloseTo(6, 0)
        expect(number.size).toBe('13px')
        expect(number.figures).toContain('tabular-nums')
        expect(number.color).toBe(rgbOf(designColor(current ? 'ink' : 'ink-tertiary')))
        expect(number.weight === '600', `number ${n + 1}'s weight`).toBe(current)
      }
    }
  })

  test('[P1] AC-2 a short Book is at least 16px wide, and a crowded bar gives every Book an equal share with no numbers; neither overflows', async ({
    page,
    seededServer,
  }) => {
    const long = Array.from({ length: 5 }, (_, n) => ({
      id: bookId(20 + n),
      title: `Long ${n}`,
      pages: n === 1 ? 60 : 1500,
    }))
    const many = Array.from({ length: 90 }, (_, n) => ({
      id: bookId(100 + n),
      title: `Many ${n}`,
      pages: 100 + 10 * n,
    }))
    const server = await seededServer({
      books: [...long, ...many],
      sequences: [sequence(sequenceId(1), 'A booklet', long), sequence(sequenceId(2), 'Crowded', many)],
    })
    for (const width of [1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      for (const path of ['/sequences', 'open']) {
        for (const [id, name, count] of [
          [sequenceId(1), 'A booklet', 5],
          [sequenceId(2), 'Crowded', 90],
        ] as const) {
          const where = `${name}, ${path}, ${width}px`
          await page.goto(path === 'open' ? sequenceUrl(server, id) : `${server.url}${path}`)
          const bar = sequenceBar(main(page), name)
          await expect(bar, where).toBeVisible()

          const segments = await segmentsOf(bar)
          expect(segments, where).toHaveLength(count)
          const widths = segments.map((segment) => segment.width)
          if (name === 'A booklet') {
            // Its share of the pages alone would be narrower.
            expect(widths[1], where).toBeGreaterThanOrEqual(16)
            expect(widths[1], where).toBeLessThan(18)
            expect(Math.max(...widths.toSpliced(1, 1)) - widths[0], where).toBeLessThan(1)
          } else {
            expect(Math.max(...widths), where).toBeLessThan(16)
            expect(Math.max(...widths) - Math.min(...widths), where).toBeLessThan(0.5)
          }
          // One row, inside the bar, with no sideways scroll.
          expect(new Set(segments.map((segment) => segment.y)).size, where).toBe(1)
          const box = (await bar.boundingBox())!
          const last = segments.at(-1)!
          expect(segments[0].x, where).toBeGreaterThanOrEqual(box.x - 0.5)
          expect(last.x + last.width, where).toBeLessThanOrEqual(box.x + box.width + 0.5)
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          )
          expect(overflow, where).toBe(0)
          const numbered = path === 'open' && name === 'A booklet'
          expect(await numbersUnder(bar), where).toHaveLength(numbered ? 5 : 0)
        }
      }
    }
  })

  test('[P0] AC-3 the bar is one progressbar in pages with the numbers as its text, no Tab stop and no popover; an empty sequence has none', async ({
    page,
    seededServer,
  }) => {
    const later = sequence(LATER, 'Later', [])
    const server = await seededServer({ ...THREE_SEQUENCES, sequences: [...THREE_SEQUENCES.sequences, later] })
    for (const url of [`${server.url}/sequences`, sequenceUrl(server, LEARN_RUST)]) {
      await page.goto(url)
      const bar = sequenceBar(main(page))
      await expect(bar).toHaveAttribute('aria-valuetext', '2 of 5 Books, 840 of 1,900 pages, 44%')

      await expect(bar).toHaveAttribute('aria-valuemin', '0')
      await expect(bar).toHaveAttribute('aria-valuenow', '840')
      await expect(bar).toHaveAttribute('aria-valuemax', '1900')
      // Read-only: nothing in it, nor the bar itself, takes focus, and the pointer opens nothing.
      expect(await focusablesIn(bar)).toEqual([])
      expect(await bar.evaluate((node) => (node as HTMLElement).tabIndex)).toBe(-1)
      const dialogs = await page.getByRole('dialog').count()
      await bar.hover()
      await expect(page.getByRole('tooltip')).toHaveCount(0)
      await expect(page.getByRole('dialog')).toHaveCount(dialogs)
      const titles = await bar.evaluate(
        (node) => node.querySelectorAll('[title]').length + Number(node.hasAttribute('title')),
      )
      expect(titles).toBe(0)
      // Any text inside it is hidden: the segments aren't exposed.
      const exposed = await bar.evaluate((node) => {
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT)
        const texts: string[] = []
        while (walker.nextNode()) {
          const hidden = walker.currentNode.parentElement!.closest('[aria-hidden="true"]')
          if (hidden === null && walker.currentNode.textContent!.trim() !== '')
            texts.push(walker.currentNode.textContent!)
        }
        return texts
      })
      expect(exposed).toEqual([])
    }

    await page.goto(`${server.url}/sequences`)
    await expect(sequenceCard(page, 'Later')).toContainText('No Books yet.')
    await expect(main(page).getByRole('progressbar')).toHaveCount(3)
    await page.goto(sequenceUrl(server, LATER))
    await expect(main(page).getByText('No Books in this sequence yet.')).toBeVisible()
    await expect(main(page).getByRole('progressbar')).toHaveCount(0)
  })
})

test.describe('Story 19.2 How long the rest takes (ATDD)', () => {
  test('[P1] AC-4 "How long until…?" stands open above Add a Book with the measured pace, a result and the pages left, which a re-read doesn\'t raise', async ({
    page,
  }) => {
    // Read from 1 to 20 September: a Measured pace of 20 pages a day. In no sequence.
    const paced = {
      id: bookId(15),
      title: 'Read at 20 a day',
      pages: 400,
      readings: [{ startDate: '2026-09-01', finishDate: '2026-09-20', finishedPages: 400, currentPage: 400 }],
    }
    const almost = {
      id: bookId(16),
      title: 'One page short',
      pages: 300,
      readings: [{ startDate: '2026-09-01', currentPage: 299, pausedAt: '2026-10-05' }],
    }
    const server = await serverAtFakeToday(page, 'sequence-pace', {
      ...SHELF,
      books: [...SHELF.books, paced, almost],
      sequences: [
        ...THREE_SEQUENCES.sequences,
        sequence(LATER, 'Later', []),
        sequence(ALMOST, 'Almost there', [almost]),
      ],
    })
    try {
      await page.goto(sequenceUrl(server, LEARN_RUST))
      const left = paceCalculator(page).getByText('1,060 pages left', { exact: true })
      await expect(left).toBeVisible()

      // 1,060 ÷ 20 is 53 days after 28 October.
      await expect(paceField(page)).toHaveValue('20')
      await expect(paceOutput(page)).toHaveText('About 53 days · 20 December')
      await expect(left).toHaveCSS('font-size', '14px')
      await expect(left).toHaveCSS('color', rgbOf(designColor('ink-secondary')))
      // Always expanded: nothing to open it with. The field, the result under it, then the pages left.
      await expect(main(page).getByRole('button', { name: 'How long until…?' })).toHaveCount(0)
      expect(await topOf(paceOutput(page))).toBeGreaterThanOrEqual((await bottomOf(paceField(page))) - 1)
      expect(await topOf(left)).toBeGreaterThanOrEqual((await bottomOf(paceOutput(page))) - 1)
      expect(await topOf(addPane(page))).toBeGreaterThanOrEqual(await bottomOf(paceCalculator(page)))

      // The result follows the typing; without one the pages left stay.
      await paceField(page).fill('10')
      await expect(paceOutput(page)).toHaveText('About 3 months · February 2027')
      await paceField(page).fill('soon')
      await expect(paceOutput(page)).toHaveText('')
      await expect(left).toBeVisible()

      // A re-read of a finished Book starts at p.0 and adds nothing to what is left.
      await sendIntent(page.request, server, START_READING, { bookId: GROUND.id, purpose: null })
      await page.reload()
      await expect(main(page).getByText('Finished · Main book, p.0 of 300', { exact: true })).toBeVisible()
      await expect(left).toBeVisible()

      await page.goto(sequenceUrl(server, ALMOST))
      await expect(paceCalculator(page).getByText('1 page left', { exact: true })).toBeVisible()
      await expect(paceOutput(page)).toHaveText('About 1 day · 29 October')
      // All read: one line in place of it all.
      await page.goto(sequenceUrl(server, SQL_REFRESHER))
      await expect(paceCalculator(page).getByText('Nothing left to read.', { exact: true })).toBeVisible()
      await expect(paceField(page)).toHaveCount(0)
      await expect(paceCalculator(page).getByText(/pages? left/)).toHaveCount(0)
      // No Books: no calculator.
      await page.goto(sequenceUrl(server, LATER))
      await expect(addPane(page)).toBeVisible()
      await expect(paceCalculator(page)).toHaveCount(0)
    } finally {
      await stopAndRemove(server)
    }
  })
})

test.describe('Story 19.2 How the bar and the pane look (ATDD)', () => {
  test("[P1] AC-15 the card, the open sequence and Home's pane follow DESIGN.md in light and dark, at 1024px and under forced colors, with no axe violation", async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(120_000)
    const server = await seededServer(EVERY_STATE)
    const pane = sequencePane(page)
    const surfaces = [
      ['the card', `${server.url}/sequences`, sequenceCard(page, 'Learn Rust'), 'height'],
      ['the open sequence', sequenceUrl(server, LEARN_RUST), main(page), 'height-open'],
      ["Home's pane", server.url, pane, 'height'],
    ] as const
    const axe = async (where: string) => {
      const { violations } = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze()
      expect(violations, where).toEqual([])
    }
    const overflow = () =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    await page.setViewportSize({ width: 1440, height: 1000 })

    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme })
      const token = (name: string) => rgbOf(designColor(scheme === 'dark' ? `${name}-dark` : name))
      for (const [where, url, scope, height] of surfaces) {
        await page.goto(url)
        const bar = sequenceBar(scope)
        await expect(bar, where).toBeVisible()
        const segments = await segmentsOf(bar)
        const tall = parseFloat(designComponentValue('sequence-bar', height))
        expect(
          segments.map((segment) => segment.height),
          where,
        ).toEqual(Array(5).fill(tall))
        // 1.5px is computed, and at this scale painted, as 1px: the rule itself says it. Finished ones have none.
        expect(
          segments.map(({ declared }) => declared.includes('1.5px')),
          where,
        ).toEqual([false, false, true, true, true])
        // The same Spine colors in both themes; the lines and the empty fill take their dark twins.
        const paint = await paintOf(bar, RUST_COLORS, barPalette(scheme))
        expect(
          paint.map(({ start, end }) => [start, end]),
          where,
        ).toEqual([...Array(2).fill(['edge', 'edge']), ...Array(3).fill(['outline', 'outline'])])
        // A finished Book shows none of its full color; a re-read shows it to its percentage (Story 20.1).
        expect(
          paint.map(({ color }) => color > 0),
          where,
        ).toEqual([false, true, true, true, false])
        expect(paint[4].empty, where).toBeGreaterThan(0.9 * segments[4].width)
        // The finished fills are faded toward this theme's wall, even on a surface card.
        const faded = await paintOf(
          bar,
          RUST_HEX.map((hex) => fadedCss(hex, scheme)),
          barPalette(scheme),
        )
        expect(faded[0].color, where).toBeGreaterThanOrEqual(segments[0].width - 4)
        expect(faded[1].color, where).toBeGreaterThan(0.8 * segments[1].width)
        await axe(`${where}, ${scheme}`)
      }

      // Home is open: the pane's card and type.
      const name = pane.getByRole('link', { name: 'Learn Rust', exact: true })
      const paneValue = (key: string) => designComponentValue('sequence-pane', key)
      expect(await frameOf(name)).toMatchObject({
        background: token('surface'),
        borderColor: token('line'),
        radius: '14px',
        padding: paneValue('padding'),
      })
      expect(await fontFamily(name)).toMatch(/^ui-serif/)
      await expect(name).toHaveCSS('font-size', paneValue('name-size'))
      await expect(name).toHaveCSS('font-weight', paneValue('name-weight'))
      await expect(name).toHaveCSS('line-height', '24px')
      await expect(name).toHaveCSS('color', token('ink'))
      const place = pane.getByText('Book 3 of 5', { exact: true })
      await expect(place).toHaveCSS('font-size', '14px')
      await expect(place).toHaveCSS('color', token('ink-secondary'))
    }

    await page.setViewportSize({ width: 1024, height: 900 })
    await page.emulateMedia({ colorScheme: 'light' })
    for (const [where, url, scope] of surfaces) {
      await page.goto(url)
      const bar = sequenceBar(scope)
      await expect(bar, where).toBeVisible()
      expect((await segmentsOf(bar)).length, where).toBe(5)
      expect(await overflow(), `${where} at 1024px`).toBe(0)
      await axe(`${where} at 1024px`)
    }

    // Forced colors: fills, lines and outlines in CanvasText, the rest of a segment in Canvas.
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    for (const [where, url, scope] of surfaces) {
      await page.goto(url)
      const bar = sequenceBar(scope)
      await expect(bar, where).toBeVisible()
      const text = await systemColor(page, 'CanvasText')
      const forced: BarPalette = { edge: text, outline: text, empty: await systemColor(page, 'Canvas') }
      const widths = (await segmentsOf(bar)).map((segment) => segment.width)
      const paint = await paintOf(bar, Array(5).fill(text), forced)
      for (const [n, share] of [1, 1, 0.4, 1, 0].entries()) {
        const title = `${where}: ${RUST_TITLES[n]}`
        expect([paint[n].start, paint[n].end], title).toEqual(['edge', 'edge'])
        expect(Math.abs(paint[n].color - share * widths[n]), title).toBeLessThanOrEqual(5)
        expect(Math.abs(paint[n].empty - (1 - share) * widths[n]), title).toBeLessThanOrEqual(5)
      }
      await axe(`${where} under forced colors`)
    }
  })
})
