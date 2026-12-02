// The e2e color constants in library.ts are typed by hand. This leaf keeps each
// one equal to its tokens.css custom property, the light value from `:root` and
// the dark twin from `:root[data-theme="dark"]`, so a token change that leaves
// a constant stale fails here instead of passing every spec that reads it
// (deferred from Epic 10 retro item 73). It opens no page.

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as library from './library.ts'
import { expect, test } from './fixtures.ts'

const TOKENS = fileURLToPath(new URL('../src/styles/tokens.css', import.meta.url))

type Theme = 'light' | 'dark'

// Each color constant library.ts exports: its custom property and theme.
const CONSTANTS: Record<string, [token: string, theme: Theme]> = {
  PAGE: ['--color-page', 'light'],
  PAGE_DARK: ['--color-page', 'dark'],
  SCRIM: ['--color-scrim', 'light'],
  INK: ['--color-ink', 'light'],
  INK_DARK: ['--color-ink', 'dark'],
  INK_SECONDARY: ['--color-ink-secondary', 'light'],
  INK_SECONDARY_DARK: ['--color-ink-secondary', 'dark'],
  INK_TERTIARY: ['--color-ink-tertiary', 'light'],
  ACCENT: ['--color-accent', 'light'],
  ACCENT_DARK: ['--color-accent', 'dark'],
  ACCENT_SOFT: ['--color-accent-soft', 'light'],
  ACCENT_SOFT_DARK: ['--color-accent-soft', 'dark'],
  SURFACE_INSET: ['--color-surface-inset', 'light'],
  SURFACE_INSET_DARK: ['--color-surface-inset', 'dark'],
  SPINE_LABEL_STRIP: ['--color-spine-label-strip', 'light'],
  SPINE_UNREAD_TEXT: ['--color-spine-unread-text', 'light'],
  SPINE_UNREAD_TEXT_DARK: ['--color-spine-unread-text', 'dark'],
  FAVOURITE: ['--color-favourite', 'light'],
  FAVOURITE_DARK: ['--color-favourite', 'dark'],
}

/** The declarations of one top-level tokens.css rule, by its selector line. */
function block(css: string, selector: string): string {
  const start = css.indexOf(`\n${selector} {\n`)
  if (start === -1) throw new Error(`tokens.css has no rule ${selector}`)
  return css.slice(start, css.indexOf('\n}', start))
}

/** A custom property's value in one block, or undefined when the block doesn't set it. */
function declared(rules: string, token: string): string | undefined {
  return new RegExp(`^\\s*${token}:\\s*([^;]+);`, 'm').exec(rules)?.[1].trim()
}

/** A tokens.css color as computed style reports it: `#rrggbb` → `rgb(r, g, b)`, `rgba(…)` spaced. */
function computed(value: string): string {
  if (/^#[0-9A-Fa-f]{6}$/.test(value)) return library.rgbOf(value)
  return value.replace(/\s+/g, '').replace(/,/g, ', ')
}

test('[P2] every library.ts color constant equals its tokens.css custom property', () => {
  const css = readFileSync(TOKENS, 'utf8')
  const themes: Record<Theme, string> = {
    light: block(css, ':root'),
    dark: block(css, ':root[data-theme="dark"]'),
  }

  const colors = Object.entries(library).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string' && /^rgba?\(/.test(entry[1]),
  )
  expect(colors.map(([name]) => name).sort(), 'a library.ts color constant with no token here').toEqual(
    Object.keys(CONSTANTS).sort(),
  )

  for (const [name, value] of colors) {
    const [token, theme] = CONSTANTS[name]
    // A dark constant whose token has no dark twin is the light value in both themes.
    const raw = declared(themes[theme], token) ?? (theme === 'dark' ? declared(themes.light, token) : undefined)
    expect(raw, `${name}: tokens.css sets no ${token}`).toBeDefined()
    expect(value, `${name} (${token}, ${theme})`).toBe(computed(raw as string))
  }
})

test('[P2] SPINE_LABEL_STRIP stays light in both themes, as library.ts says', () => {
  const css = readFileSync(TOKENS, 'utf8')
  const dark = declared(block(css, ':root[data-theme="dark"]'), '--color-spine-label-strip')
  expect(dark === undefined || computed(dark) === library.SPINE_LABEL_STRIP).toBe(true)
})
