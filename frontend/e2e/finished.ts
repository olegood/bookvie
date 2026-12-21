// Shared by the Epic 20 specs (Story 20.1 on): the finished fade as DESIGN.md's
// `components.finished` gives it, in the two forms a leaf can compare.
//
// - `fadedFill`: the computed style of a probe element styled with the same
//   `color-mix(in srgb, …)` the app must use. Chromium reports a `color-mix()`
//   background as `color(srgb r g b)`, never `rgb()` (Epic 20 gate), so a
//   faded fill is never written as an `rgb()` string.
// - `fadedRgb` and `fadedCss`: the mix worked out by hand, rounded to whole
//   channels, for reading pixels (`measureFill`, `paintOf`), where the browser
//   has already rounded it.
//
// The share comes from DESIGN.md (`spine-fade`, the share of the wall) and the
// wall from its `shelf-wall` colors, so a changed token moves every leaf.
// Nothing here is an `rgb()` constant, so `library-colors.spec.ts`'s map of
// `library.ts`'s colors doesn't need it.

import type { Page } from '@playwright/test'
import { LEFT_HAND } from './home.ts'
import { designColor, designComponentValue, rgbOf } from './library.ts'
import { type Rgb, rgbOf as tupleOf } from './tile-marks.ts'

export type Scheme = 'light' | 'dark'

/** DESIGN.md's `components.finished.spine-fade`, the wall's share of a faded fill: `50%` is 0.5. */
export function wallShare(): number {
  const value = designComponentValue('finished', 'spine-fade')
  const match = /^(\d+(?:\.\d+)?)%$/.exec(value)
  if (!match) throw new Error(`components.finished.spine-fade is not a percentage: ${value}`)
  return Number(match[1]) / 100
}

/** The theme's `shelf-wall`, the fade's target, as DESIGN.md writes it. */
export function shelfWall(scheme: Scheme): string {
  return designColor(scheme === 'dark' ? 'shelf-wall-dark' : 'shelf-wall')
}

/** The faded fill of `hex` in a theme, as CSS: the color keeps `100% - spine-fade`, the wall the rest. */
export function fadedMix(hex: string, scheme: Scheme): string {
  return `color-mix(in srgb, ${hex} ${Math.round((1 - wallShare()) * 100)}%, ${shelfWall(scheme)})`
}

/**
 * The faded fill of `hex` as the page's computed style reports it: a probe
 * `div` styled with `fadedMix`, read and removed. It sets
 * `forced-color-adjust: none`, as a read spine does, so it also answers under
 * forced colors. A one-shot read of a value, not of the app: call it on any
 * loaded page.
 */
export function fadedFill(page: Page, hex: string, scheme: Scheme): Promise<string> {
  return page.evaluate(
    (background) => {
      const probe = document.createElement('div')
      probe.style.forcedColorAdjust = 'none'
      probe.style.background = background
      document.body.append(probe)
      const fill = getComputedStyle(probe).backgroundColor
      probe.remove()
      return fill
    },
    fadedMix(hex, scheme),
  )
}

/** The faded fill of `hex` as painted pixels: each channel mixed toward the wall and rounded. */
export function fadedRgb(hex: string, scheme: Scheme): Rgb {
  const share = wallShare()
  const color = tupleOf(rgbOf(hex))
  const wall = tupleOf(rgbOf(shelfWall(scheme)))
  return color.map((channel, i) => Math.round(channel * (1 - share) + wall[i] * share)) as Rgb
}

/** `fadedRgb` as an `rgb(r, g, b)` string, for measures that take CSS colors (`paintOf`). */
export function fadedCss(hex: string, scheme: Scheme): string {
  const [r, g, b] = fadedRgb(hex, scheme)
  return `rgb(${r}, ${g}, ${b})`
}

/** A Spine color far from the wall and the edge: the re-read Main book's. */
export const MAIN_HEX = '#4F7096'

/** *The Left Hand of Darkness*, finished in spring and re-read as the Main book at p.40 of 330: 12%. */
export const LEFT_HAND_REREAD = {
  ...LEFT_HAND,
  spineColorUser: MAIN_HEX,
  readings: [
    { startDate: '2026-03-01', finishDate: '2026-04-01', finishedPages: 330, currentPage: 330 },
    { startDate: '2026-10-11', currentPage: 40 },
  ],
}
export const LEFT_HAND_NAME = `${LEFT_HAND.title} by ${LEFT_HAND.authors[0]}, finished, re-reading, 12%`
