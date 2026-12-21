// Story 20.1 Finished spines step back (ATDD, red phase): sequence segments.
// A finished Book's segment fills with its Spine color faded toward the
// theme's `shelf-wall`, even on a `surface` card, with the read edge all
// round. While it is re-read, its full color fills from the left to the
// re-read's percentage, ending in `reink-line`, faded beyond; it still counts
// all its pages. A full-but-unfinished segment keeps its unread outline.
// Under forced colors every fill stays `CanvasText`.
//
// Pixels are read across each segment's middle with Story 19.2's `paintOf`,
// once with the full Spine colors and once with the faded ones (`fadedCss`),
// on the card, the open sequence and Home's pane, in light and dark.

import { main } from './catalog-filter.ts'
import { systemColor } from './dev-mode.ts'
import { fadedCss } from './finished.ts'
import { expect, test } from './fixtures.ts'
import {
  type BarPalette,
  barPalette,
  EVERY_STATE,
  paintOf,
  RUST_COLORS,
  RUST_HEX,
  segmentsOf,
  sequenceBar,
  sequencePane,
} from './sequence-bar.ts'
import { LEARN_RUST, RUST_TITLES, sequenceCard, sequenceUrl } from './sequences.ts'

/** Learn Rust's Books in EVERY_STATE: finished, finished and re-read (paused at p.50 of 380: 13%), Main, last page, never started. */
const [GROUND, OWNERSHIP, ASYNC, HOOD] = [0, 1, 2, 3]
const REREAD_SHARE = 0.13

test.describe('Story 20.1 Finished spines step back: sequence segments (ATDD)', () => {
  test.skip("[P0] AC-11 a finished segment is faded toward shelf-wall with the read edge, a re-read one re-inked from the left to 13% under reink-line, on the card, the open sequence and Home's pane, in light and dark; CanvasText under forced colors", async ({
    page,
    seededServer,
  }) => {
    test.setTimeout(90_000)
    const server = await seededServer(EVERY_STATE)
    await page.setViewportSize({ width: 1280, height: 1000 })
    const surfaces = [
      ['the card', `${server.url}/sequences`, sequenceCard(page, 'Learn Rust')],
      ['the open sequence', sequenceUrl(server, LEARN_RUST), main(page)],
      ["Home's pane", server.url, sequencePane(page)],
    ] as const

    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme, forcedColors: 'none' })
      const faded = RUST_HEX.map((hex) => fadedCss(hex, scheme))
      for (const [surface, url, scope] of surfaces) {
        const where = `${surface}, ${scheme}`
        await page.goto(url)
        const bar = sequenceBar(scope)
        await expect(bar, where).toBeVisible()
        const widths = (await segmentsOf(bar)).map(({ width }) => width)
        const inFaded = await paintOf(bar, faded, barPalette(scheme))
        const inFull = await paintOf(bar, RUST_COLORS, barPalette(scheme))

        // The criterion (the card, light, first): the finished segment is the faded color across its width.
        expect(inFaded[GROUND].color, `${where}: ${RUST_TITLES[GROUND]} faded`).toBeGreaterThanOrEqual(
          widths[GROUND] - 4,
        )

        // ...with none of its full color, the read edge at both ends, and nothing empty.
        expect(inFull[GROUND].color, where).toBe(0)
        expect(inFaded[GROUND], where).toMatchObject({ start: 'edge', end: 'edge', empty: 0 })

        // The re-read: full color from the left to 13%, then the 2px reink-line, faded beyond, nothing empty.
        const reread = `${where}: ${RUST_TITLES[OWNERSHIP]}`
        expect(Math.abs(inFull[OWNERSHIP].color - REREAD_SHARE * widths[OWNERSHIP]), reread).toBeLessThanOrEqual(3)
        expect(inFull[OWNERSHIP].line, reread).toBe(2)
        expect(
          Math.abs(inFaded[OWNERSHIP].color - ((1 - REREAD_SHARE) * widths[OWNERSHIP] - 2)),
          reread,
        ).toBeLessThanOrEqual(4)
        expect(inFaded[OWNERSHIP], reread).toMatchObject({ start: 'edge', end: 'edge', empty: 0 })

        // Unchanged: the Main book at 40% and the full-but-unfinished one keep their unread outline, in full color.
        expect(inFull[ASYNC], where).toMatchObject({ start: 'outline', end: 'outline', line: 2 })
        expect(inFull[HOOD], where).toMatchObject({ start: 'outline', end: 'outline', line: 2, empty: 0 })
        expect(inFull[HOOD].color, where).toBeGreaterThanOrEqual(widths[HOOD] - 7)
      }
    }

    // Forced colors: the finished and the re-read segments are CanvasText across their width, as before.
    await page.emulateMedia({ colorScheme: 'light', forcedColors: 'active' })
    for (const [surface, url, scope] of surfaces) {
      await page.goto(url)
      const bar = sequenceBar(scope)
      await expect(bar, surface).toBeVisible()
      const text = await systemColor(page, 'CanvasText')
      const forced: BarPalette = { edge: text, outline: text, empty: await systemColor(page, 'Canvas') }
      const widths = (await segmentsOf(bar)).map(({ width }) => width)
      const paint = await paintOf(bar, Array(5).fill(text), forced)
      for (const n of [GROUND, OWNERSHIP]) {
        expect(paint[n].color, `${surface}: ${RUST_TITLES[n]}`).toBeGreaterThanOrEqual(widths[n] - 5)
      }
    }
  })
})
