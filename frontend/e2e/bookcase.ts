// Shared by the Story 1.10 bookcase specs: DESIGN.md colors, seed builders,
// the bookcase locators by role and name, the computed look of a spine, and
// the Spine popover's AC-1 placement (Story 1.14), checked on Catalog and on
// Home's slice. Also a spine's center pixel column and the fill measured from
// it (Story 3.5's, moved here from home-slice.spec.ts for Story 20.1's re-ink).

import type { Locator, Page } from '@playwright/test'
import { expect } from './fixtures.ts'
import { SPINE_UNREAD_TEXT as MAIN_MARKER_CSS } from './library.ts'
import { near, type Rgb, rgbOf as tupleOf } from './tile-marks.ts'

export { ACCENT, INK, SPINE_LABEL_STRIP, SPINE_UNREAD_TEXT } from './library.ts'

// DESIGN.md colors, light theme (the shared ones are re-exported above from library.ts).
export const SHELF_WALL = 'rgb(239, 234, 224)'
export const SPINE_EDGE = 'rgb(94, 88, 77)'
export const SPINE_LABEL = 'rgb(43, 46, 42)' // DESIGN.md spine-label #2B2E2A, the same in both themes
export const SPINE_UNREAD_FILL = 'rgb(253, 252, 249)'
export const SPINE_UNREAD_OUTLINE = 'rgb(138, 130, 115)'
export const TRANSPARENT = 'rgba(0, 0, 0, 0)'
// A pale yellow the user picked: shown exactly, never darkened for contrast.
export const PALE_YELLOW = { hex: '#F2D35B', rgb: 'rgb(242, 211, 91)' }
// DESIGN.md → Spine: the label strip is at most 96px long.
export const STRIP_MAX = 96
// Long enough that its height reaches the 200px cap on any platform font.
export const TUFTE = 'The Visual Display of Quantitative Information, Second Edition'
// A complete Book as the cataloging skill types it; Type is picked separately.
export const SWING_TIME = {
  Title: 'Swing Time',
  Pages: '453',
  'Author(s)': 'Zadie Smith',
  Language: 'English',
  Publisher: 'Hamish Hamilton',
}

/** A finished Reading back-filled with Finished on (no start date). */
export function finished(pages = 300) {
  return [{ startDate: null, currentPage: pages, finishDate: '2026-03-20', finishedPages: pages }]
}

/** `count` Books by one author, titled "Book 001", "Book 002", … in sort order. */
export function shelfOf(count: number, author = 'Author') {
  return Array.from({ length: count }, (_, n) => ({
    title: `Book ${String(n + 1).padStart(3, '0')}`,
    authors: [author],
  }))
}

export function bookcase(page: Page): Locator {
  return page.getByRole('list', { name: /^Bookcase, \d+ books?$/ })
}

export function spines(page: Page): Locator {
  return bookcase(page).getByRole('button')
}

export function spine(page: Page, name: string): Locator {
  return bookcase(page).getByRole('listitem').getByRole('button', { name, exact: true })
}

/** A spine on Catalog's Bookcase by its title, whatever its status words (as `home.ts` `sliceSpine` on Home's slice). */
export function shelfSpine(page: Page, title: string): Locator {
  return bookcase(page)
    .getByRole('listitem')
    .getByRole('button', { name: new RegExp(`^${title} by `) })
}

/** The Spine popover: a non-modal `dialog` named by the Book's title (moved from favourite-star.spec.ts in Story 16.2). */
export function popover(page: Page, title: string): Locator {
  return page.getByRole('dialog', { name: title, exact: true })
}

/** The popover's pointer: its first child, a rotated square. */
export function pointerOf(card: Locator): Locator {
  return card.locator(':scope > span[aria-hidden="true"]').first()
}

/** The horizontal centre of a box. */
export function centre(box: { x: number; width: number }): number {
  return box.x + box.width / 2
}

/**
 * Spine popover AC-1 (Story 1.14) for the open `card` of `spineButton`: inside
 * the viewport with 16px to spare, at most the viewport width − 32px wide (992px
 * at 1024), its pointer at the spine's centre and between the card and the
 * spine. `shifted` names the edge the card must have moved in from: not
 * centred on a spine this close to it.
 */
export async function expectPopoverPlaced(
  page: Page,
  spineButton: Locator,
  card: Locator,
  name: string,
  shifted?: 'left' | 'right',
): Promise<void> {
  const viewport = page.viewportSize()!
  const spineBox = (await spineButton.boundingBox())!
  const cardBox = (await card.boundingBox())!
  expect(cardBox.width, name).toBeLessThanOrEqual(viewport.width - 32)
  expect(cardBox.x, name).toBeGreaterThanOrEqual(16)
  expect(cardBox.x + cardBox.width, name).toBeLessThanOrEqual(viewport.width - 16 + 0.5)
  expect(cardBox.y, name).toBeGreaterThanOrEqual(16 - 0.5)
  expect(cardBox.y + cardBox.height, name).toBeLessThanOrEqual(viewport.height - 16 + 0.5)
  const pointer = (await pointerOf(card).boundingBox())!
  expect(Math.abs(centre(pointer) - centre(spineBox)), name).toBeLessThanOrEqual(1)
  if (shifted === 'right') expect(centre(cardBox), name).toBeLessThan(centre(spineBox) - 1)
  if (shifted === 'left') expect(centre(cardBox), name).toBeGreaterThan(centre(spineBox) + 1)
  // The pointer sits between the card and the spine.
  if (cardBox.y > spineBox.y) expect(pointer.y, name).toBeLessThan(cardBox.y)
  else expect(pointer.y + pointer.height, name).toBeGreaterThan(cardBox.y + cardBox.height)
}

export function viewToggle(page: Page): Locator {
  return page.getByRole('group', { name: 'Catalog view', exact: true })
}

export function search(page: Page): Locator {
  return page.getByRole('searchbox', { name: 'Search titles', exact: true })
}

export function bookRows(page: Page): Locator {
  return page
    .getByRole('table')
    .getByRole('row')
    .filter({ hasNot: page.getByRole('columnheader') })
}

/**
 * Moves focus into the bookcase the way a keyboard user does: Tab from the
 * Tab stop before it, Catalog's collapsed "How long until…?" link (Story 6.2).
 */
export async function tabIntoBookcase(page: Page): Promise<void> {
  await page.getByRole('main').getByRole('button', { name: 'How long until…?', exact: true }).focus()
  await page.keyboard.press('Tab')
}

export async function press(page: Page, key: string, times: number): Promise<void> {
  for (let n = 0; n < times; n++) await page.keyboard.press(key)
}

/** Spine indexes grouped into shelf rows (spines stand on one plank: same bottom). */
export async function shelfRows(page: Page): Promise<number[][]> {
  const bottoms = await spines(page).evaluateAll((elements) =>
    elements.map((element) => Math.round(element.getBoundingClientRect().bottom)),
  )
  const rows: number[][] = []
  bottoms.forEach((bottom, index) => {
    if (index === 0 || bottom !== bottoms[index - 1]) rows.push([])
    rows.at(-1)!.push(index)
  })
  return rows
}

export type SpineLook = {
  fill: string
  edgeColors: [string, string, string]
  edgeWidths: [string, string, string]
  bottomWidth: string
  labelColor: string
  labelOverflow: string
  labelWhiteSpace: string
  /** The plate behind the label: its fill and its longer side, or null. */
  strip: { fill: string; length: number } | null
}

/** The computed look of a spine and of the element holding its `title` label. */
export function look(spineButton: Locator, title: string): Promise<SpineLook> {
  return spineButton.evaluate(
    (element, { text, transparent }) => {
      const style = getComputedStyle(element)
      const nodes = [element, ...Array.from(element.querySelectorAll('*'))]
      const label = nodes.filter((node) => node.textContent === text).at(-1) ?? element
      const labelStyle = getComputedStyle(label)
      let strip: { fill: string; length: number } | null = null
      for (let node: Element | null = label; node && node !== element; node = node.parentElement) {
        const fill = getComputedStyle(node).backgroundColor
        if (fill !== transparent) {
          const box = node.getBoundingClientRect()
          strip = { fill, length: Math.max(box.width, box.height) }
          break
        }
      }
      return {
        fill: style.backgroundColor,
        edgeColors: [style.borderTopColor, style.borderLeftColor, style.borderRightColor],
        edgeWidths: [style.borderTopWidth, style.borderLeftWidth, style.borderRightWidth],
        bottomWidth: style.borderBottomWidth,
        labelColor: labelStyle.color,
        labelOverflow: labelStyle.textOverflow,
        labelWhiteSpace: labelStyle.whiteSpace,
        strip,
      } as SpineLook
    },
    { text: title, transparent: TRANSPARENT },
  )
}

export type Column = { pixels: Rgb[]; stripBottom: number; stripTop: number }

/**
 * The spine's center pixel column, top to bottom (from a screenshot, decoded
 * in the page), and where its label strip starts and ends, in px from the
 * spine's top.
 */
export async function spineColumn(page: Page, spine: Locator): Promise<Column> {
  const strip = await spine.evaluate((element) => {
    const top = element.getBoundingClientRect().top
    // Any color with alpha 0 is unpainted: under forced colors a label computes to `rgba(255, 255, 255, 0)`.
    const painted = (color: string) => !/^rgba\(.*,\s*0\)$/.test(color)
    const nodes = [element, ...Array.from(element.querySelectorAll('*'))]
    const title = (element.getAttribute('aria-label') ?? '').split(' by ')[0]
    const label = nodes.filter((node) => node.textContent === title).at(-1) ?? element
    for (let node: Element | null = label; node && node !== element; node = node.parentElement) {
      if (painted(getComputedStyle(node).backgroundColor)) {
        const box = node.getBoundingClientRect()
        return { stripTop: box.top - top, stripBottom: box.bottom - top }
      }
    }
    return null
  })
  if (strip === null) throw new Error('the spine has no painted label strip')
  const png = (await spine.screenshot({ animations: 'disabled' })).toString('base64')
  const pixels = await page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0))
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
    const context = canvas.getContext('2d')!
    context.drawImage(bitmap, 0, 0)
    const column = context.getImageData(Math.floor(bitmap.width / 2), 0, 1, bitmap.height).data
    const out: [number, number, number][] = []
    for (let y = 0; y < bitmap.height; y++) out.push([column[y * 4], column[y * 4 + 1], column[y * 4 + 2]])
    return out
  }, png)
  return { pixels, ...strip }
}

export type Fill = {
  /** Rows of the spine's color counted up from the plank. */
  fillPx: number
  /** Rows of `edge` (`spine-edge` unless given) directly above the fill, with one seam row under them (see `measureFill`). */
  linePx: number
  /** The open area below the label strip: 0% at the plank, 100% at the strip's lower end. */
  areaPx: number
  /** The pixel just above the fill line. */
  above: Rgb
}

/** How far `color` fills the spine up from the plank, and the line above it in `edge` (light `spine-edge` by default). */
export function measureFill({ pixels, stripBottom }: Column, color: Rgb, edge: Rgb = tupleOf(SPINE_EDGE)): Fill {
  let y = pixels.length - 1
  while (y >= 0 && near(pixels[y], color, 4)) y--
  const fillPx = pixels.length - 1 - y
  const lineStart = y
  // On Linux, Chromium rounds the fill and the line, two boxes, to device pixels apart: where the fill's top
  // falls on a fraction of one, a seam row of neither color can lie between them, the line's color right above
  // it (Epic 20 retro item 139: a re-read thumbnail's fill at 20% of 28px). It counts as the line's lower edge.
  if (y > 0 && !near(pixels[y], edge, 24) && near(pixels[y - 1], edge, 24)) y--
  while (y >= 0 && near(pixels[y], edge, 24)) y--
  return { fillPx, linePx: lineStart - y, areaPx: pixels.length - stripBottom, above: pixels[Math.max(0, y)] }
}

/** Whether a marker dot in `marker` (the Main-book marker, `spine-unread-text`, by default) is painted above the label strip. */
export function hasMainMarker({ pixels, stripTop }: Column, marker: Rgb = tupleOf(MAIN_MARKER_CSS)): boolean {
  return pixels.slice(0, Math.ceil(stripTop)).some((pixel) => near(pixel, marker, 6))
}
