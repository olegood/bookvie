// Story 1.6 app shell: tokens, top nav, theme toggle,
// landmarks, live regions, shared primitives, motion and minimum width.

import type { Page } from '@playwright/test'
import { test, expect } from './fixtures.ts'
import { finished } from './bookcase.ts'
import { LEFT_HAND_ID, mainAt } from './home.ts'
import { designTokens, DUNE_ID } from './library.ts'

// DESIGN.md → Elevation & Depth keeps shadows and the scrim as literal values;
// these are the custom properties tokens.css gives them.
const ELEVATION = {
  light: {
    '--shadow-cover': '0 14px 30px rgba(60,80,100,.18)',
    '--shadow-overlay': '0 18px 40px rgba(40,40,30,.18), 0 2px 6px rgba(40,40,30,.08)',
    '--shadow-plank': '0 6px 10px rgba(120,100,60,.12)',
    '--color-scrim': 'rgba(43,46,42,0.24)',
  },
  dark: {
    '--shadow-cover': '0 14px 30px rgba(0,0,0,.45)',
    '--shadow-overlay': '0 18px 40px rgba(0,0,0,.5)',
    '--shadow-plank': '0 6px 10px rgba(0,0,0,.35)',
    '--color-scrim': 'rgba(25,27,24,0.60)',
  },
}

function customProperties(page: Page, names: string[]): Promise<Record<string, string>> {
  return page.evaluate((props) => {
    const style = getComputedStyle(document.documentElement)
    return Object.fromEntries(props.map((name) => [name, style.getPropertyValue(name).trim()]))
  }, names)
}

const squash = (values: Record<string, string>) =>
  Object.fromEntries(Object.entries(values).map(([name, value]) => [name, value.replace(/\s+/g, ' ')]))

const catalogHeading = (page: Page) => page.getByRole('heading', { level: 1, name: 'Catalog' })

test.describe('Story 1.6 app shell (ATDD)', () => {
  test('[P1] AC-1 every DESIGN.md token is a CSS custom property, and UI text is sans', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/catalog')
    await expect(catalogHeading(page)).toBeVisible()

    expect(squash(await customProperties(page, Object.keys(ELEVATION.light)))).toEqual(ELEVATION.light)

    const { light, dark } = designTokens()
    expect(light.size).toBeGreaterThan(100)
    expect(await customProperties(page, [...light.keys()])).toEqual(Object.fromEntries(light))

    await page.emulateMedia({ colorScheme: 'dark' })
    expect(await customProperties(page, [...dark.keys()])).toEqual(Object.fromEntries(dark))
    expect(squash(await customProperties(page, Object.keys(ELEVATION.dark)))).toEqual(ELEVATION.dark)

    // No book titles render on an empty shelf, so nothing may use the serif stack.
    const serif = await page.evaluate(() =>
      Array.from(document.querySelectorAll('body *'))
        .filter((el) => getComputedStyle(el).fontFamily.startsWith('ui-serif'))
        .map((el) => el.tagName),
    )
    expect(serif).toEqual([])
    await expect(catalogHeading(page)).toHaveCSS('font-family', /^system-ui/)
  })

  test('[P0] AC-2 the top nav shows Skip to content, the wordmark and Home · Catalog · Card notes · Backup, Catalog marked current', async ({
    page,
  }) => {
    await page.goto('/catalog')

    const nav = page.getByRole('banner').getByRole('navigation')
    // Story 3.1 put Home first, Story 5.3 added Card notes, Story 6.3 Stats.
    await expect(nav.getByRole('link')).toHaveText(['Home', 'Catalog', 'Stats', 'Card notes', 'Backup'])
    await expect(nav.getByRole('link', { name: 'Catalog', exact: true })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('banner')).toContainText('bookvie')
    await expect(catalogHeading(page)).toBeVisible()

    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to content' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()
  })

  test('[P1] AC-2 the active nav item has a 2px accent bottom border', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/catalog')
    const catalog = page.getByRole('banner').getByRole('navigation').getByRole('link', { name: 'Catalog', exact: true })
    await expect(catalog).toHaveCSS('border-bottom', '2px solid rgb(85, 112, 89)')
    await expect(catalog).toHaveCSS('font-weight', '600')
  })

  test('[P0] AC-3 the theme toggle switches instantly, follows the OS on System and is remembered', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/catalog')
    const theme = page.getByRole('group', { name: 'Theme' })
    const body = page.locator('body')

    await theme.getByRole('button', { name: 'Dark', exact: true }).click()
    await expect(body).toHaveCSS('background-color', 'rgb(25, 27, 24)')
    await expect(theme.getByRole('button', { name: 'Dark', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(theme.getByRole('button', { name: 'Light', exact: true })).toHaveAttribute('aria-pressed', 'false')
    await expect(theme.getByRole('button', { name: 'System', exact: true })).toHaveAttribute('aria-pressed', 'false')

    await page.reload()
    await expect(body).toHaveCSS('background-color', 'rgb(25, 27, 24)')
    await expect(theme.getByRole('button', { name: 'Dark', exact: true })).toHaveAttribute('aria-pressed', 'true')

    await theme.getByRole('button', { name: 'System', exact: true }).click()
    await expect(body).toHaveCSS('background-color', 'rgb(246, 244, 239)')
    await page.emulateMedia({ colorScheme: 'dark' })
    await expect(body).toHaveCSS('background-color', 'rgb(25, 27, 24)')

    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await expect(theme.getByRole('button', { name: 'System', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })

  test('[P1] AC-3 storage that throws still renders with System pressed, and toggling works', async ({ page }) => {
    await page.addInitScript(() => {
      const refuse = () => {
        throw new DOMException('storage disabled', 'SecurityError')
      }
      Storage.prototype.getItem = refuse
      Storage.prototype.setItem = refuse
    })
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/catalog')
    const theme = page.getByRole('group', { name: 'Theme' })

    await expect(theme.getByRole('button', { name: 'System', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await theme.getByRole('button', { name: 'Dark', exact: true }).click()
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(25, 27, 24)')
    await expect(theme.getByRole('button', { name: 'Dark', exact: true })).toHaveAttribute('aria-pressed', 'true')
  })

  test('[P1] AC-3 a junk stored theme falls back to System', async ({ page }) => {
    await page.goto('/catalog')
    await page.evaluate(() => localStorage.setItem('bookvie.theme', 'sepia'))
    await page.reload()
    const theme = page.getByRole('group', { name: 'Theme' })

    await expect(theme.getByRole('button', { name: 'System', exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/)
  })

  test('[P1] AC-10 forced colors keep the pressed theme option and the current nav item marked', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' })
    await page.goto('/catalog')
    const theme = page.getByRole('group', { name: 'Theme' })
    const borderColor = (locator: ReturnType<Page['locator']>) =>
      locator.evaluate((el) => getComputedStyle(el).borderBottomColor)

    const pressed = await borderColor(theme.getByRole('button', { name: 'System', exact: true }))
    const unpressed = await borderColor(theme.getByRole('button', { name: 'Light', exact: true }))
    const current = await borderColor(
      page.getByRole('banner').getByRole('navigation').getByRole('link', { name: 'Catalog', exact: true }),
    )
    expect(pressed).not.toBe(unpressed)
    expect(current).not.toBe(unpressed)
  })

  test('[P1] AC-4 each route has header, nav and main, one h1, its title, and focus on the h1 after navigating', async ({
    page,
  }) => {
    for (const [path, title] of [
      ['/', 'Home — bookvie'],
      ['/catalog', 'Catalog — bookvie'],
      ['/card-notes', 'Card notes — bookvie'],
    ] as const) {
      await page.goto(path)
      await expect(page).toHaveTitle(title)
      await expect(page.getByRole('banner').getByRole('navigation')).toBeVisible()
      await expect(page.getByRole('main')).toBeVisible()
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    }

    await page.goto('/no/such/page')
    await expect(page).toHaveTitle('Page not found — bookvie')
    await expect(page.getByRole('banner').getByRole('navigation')).toBeVisible()
    await expect(page.getByRole('main').getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible()
    await page.getByRole('link', { name: 'Back to the catalog' }).click()
    await expect(catalogHeading(page)).toBeFocused()
    await expect(page).toHaveTitle('Catalog — bookvie')

    // Back returns to the entry the app loaded on; its h1 still takes focus.
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeFocused()
  })

  test('[P1] AC-5 every page holds one status and one alert region', async ({ page }) => {
    await page.goto('/catalog')
    await expect(catalogHeading(page)).toBeVisible()
    await expect(page.getByRole('status')).toHaveCount(1)
    await expect(page.getByRole('alert')).toHaveCount(1)
  })

  test('[P2] AC-9 button-primary, link and the focus ring match DESIGN.md', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/catalog')
    const newBook = page.getByRole('button', { name: 'New book' }).first()

    await expect(newBook).toHaveCSS('background-color', 'rgb(85, 112, 89)')
    await expect(newBook).toHaveCSS('color', 'rgb(255, 255, 255)')
    await expect(newBook).toHaveCSS('border-radius', '9px')
    await expect(newBook).toHaveCSS('height', '42px')

    await newBook.focus()
    await expect(newBook).toHaveCSS('outline', 'rgb(85, 112, 89) solid 2px')
    await expect(newBook).toHaveCSS('outline-offset', '2px')

    await page.goto('/no/such/page')
    const link = page.getByRole('link', { name: 'Back to the catalog' })
    await expect(link).toHaveCSS('color', 'rgb(85, 112, 89)')
    await expect(link).toHaveCSS('text-underline-offset', '3px')
    await expect(link).toHaveCSS('text-decoration-thickness', '1px')
  })

  test('[P1] AC-10 reduced motion turns every transition and animation off', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/catalog')
    await expect(catalogHeading(page)).toBeVisible()

    // A probe that asks for motion inline; the reduced-motion rules must win.
    const seconds = await page.evaluate(() => {
      const probe = document.createElement('div')
      probe.style.transition = 'opacity 150ms ease-out'
      probe.style.animation = 'probe 600ms ease-out'
      document.querySelector('main')!.append(probe)
      const style = getComputedStyle(probe)
      const longest = (list: string) => Math.max(...list.split(',').map((value) => parseFloat(value)))
      const result = { transition: longest(style.transitionDuration), animation: longest(style.animationDuration) }
      probe.remove()
      return result
    })
    expect(seconds.transition).toBeLessThanOrEqual(0.001)
    expect(seconds.animation).toBeLessThanOrEqual(0.001)
  })

  test('[P1] AC-14 nothing animates on load: every page starts with document.getAnimations() empty', async ({
    page,
    seededServer,
  }) => {
    // Motion allowed, so a transition or animation that ran on load would show.
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
    // Every CSS transition or animation that starts, from the first script on.
    await page.addInitScript(() => {
      const started: string[] = []
      ;(window as unknown as { motionStarted: string[] }).motionStarted = started
      const note = (event: Event) => {
        const target = event.target as Element
        const what = event instanceof TransitionEvent ? event.propertyName : (event as AnimationEvent).animationName
        started.push(`${event.type} ${target.tagName.toLowerCase()}.${target.getAttribute('class') ?? ''} ${what}`)
      }
      for (const type of ['transitionrun', 'animationstart']) document.addEventListener(type, note, true)
    })
    // A Main book at 64% (the filled spine), a finished Book with a card note, and an unread one.
    const server = await seededServer(
      mainAt(212, {
        others: [
          {
            id: DUNE_ID,
            title: 'Dune',
            authors: ['Frank Herbert'],
            pages: 412,
            readings: finished(412),
            cardNotes: [{ text: 'Fear is the mind-killer.', pageStart: 12 }],
          },
          { title: 'Neuromancer', authors: ['William Gibson'], pages: 271 },
        ],
      }),
    )
    const pages: [string, string | null][] = [
      ['/', null],
      ['/catalog', 'bookcase'],
      ['/catalog', 'list'],
      ['/catalog', 'tiles'],
      [`/book/${LEFT_HAND_ID}`, null],
      ['/card-notes', null],
      ['/stats', null],
      ['/backup', null],
    ]
    for (const [route, catalogView] of pages) {
      const name = catalogView === null ? route : `${route} (${catalogView})`
      await page.goto(`${server.url}/backup`)
      if (catalogView !== null) {
        await page.evaluate((view) => window.localStorage.setItem('bookvie.catalogView', view), catalogView)
      }
      // A fresh load of the page, its h1 shown and its views in, then two frames for anything that starts late.
      await page.goto(`${server.url}${route}`)
      await expect(page.getByRole('heading', { level: 1 }), name).toBeVisible()
      await page.waitForLoadState('networkidle')
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(null)))),
      )
      const running = await page.evaluate(() =>
        document.getAnimations().map((animation) => {
          const target = (animation.effect as KeyframeEffect | null)?.target
          const property = (animation as CSSTransition).transitionProperty ?? (animation as CSSAnimation).animationName
          return `${target?.tagName.toLowerCase()}.${target?.getAttribute('class') ?? ''} ${property}`
        }),
      )
      expect(running, name).toEqual([])
      expect(await page.evaluate(() => (window as unknown as { motionStarted: string[] }).motionStarted), name).toEqual(
        [],
      )
    }
  })

  test('[P2] AC-11 below 1024px the page scrolls horizontally instead of reflowing', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 700 })
    await page.goto('/catalog')
    await expect(catalogHeading(page)).toBeVisible()

    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeGreaterThanOrEqual(1024)
    expect((await page.getByRole('banner').boundingBox())?.width).toBeGreaterThanOrEqual(1024)
  })
})

// Coverage beyond the ATDD scaffolds: the spec's Always rules and matrix rows
// that no scaffold could fail on.
test.describe('Story 1.6 app shell (automate)', () => {
  test('[P1] AC-3 Light holds when the OS prefers dark', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto('/catalog')
    const body = page.locator('body')
    await expect(body).toHaveCSS('background-color', 'rgb(25, 27, 24)')

    await page.getByRole('group', { name: 'Theme' }).getByRole('button', { name: 'Light', exact: true }).click()
    await expect(body).toHaveCSS('background-color', 'rgb(246, 244, 239)')

    await page.reload()
    await expect(body).toHaveCSS('background-color', 'rgb(246, 244, 239)')
  })

  test('[P2] AC-3 the stored theme is on <html> before the app renders', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('bookvie.theme', 'dark')
      // Record, in order, the theme landing on <html> and React's first content in #root.
      const order: string[] = []
      ;(window as Window & { bookvieOrder?: string[] }).bookvieOrder = order
      new MutationObserver((records) => {
        for (const record of records) {
          if (record.type === 'attributes') order.push(`theme=${document.documentElement.dataset.theme}`)
          else if ((record.target as Element).id === 'root' && !order.includes('render')) order.push('render')
        }
      }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-theme'] })
    })
    await page.goto('/catalog')
    await expect(catalogHeading(page)).toBeVisible()

    const order = await page.evaluate(() => (window as Window & { bookvieOrder?: string[] }).bookvieOrder)
    expect(order).toEqual(['theme=dark', 'render'])
  })

  test('[P2] AC-2 Skip to content stays off-screen until it takes focus', async ({ page }) => {
    await page.goto('/catalog')
    await expect(catalogHeading(page)).toBeVisible()
    const skip = page.getByRole('link', { name: 'Skip to content' })

    const hidden = (await skip.boundingBox())!
    expect(hidden.y + hidden.height).toBeLessThanOrEqual(0)

    await page.keyboard.press('Tab')
    await expect(skip).toBeFocused()
    expect((await skip.boundingBox())!.y).toBeGreaterThanOrEqual(0)
  })

  test('[P2] AC-5 the live regions sit outside main, and status is polite', async ({ page }) => {
    await page.goto('/catalog')
    await expect(catalogHeading(page)).toBeVisible()

    // A later modal makes the page `inert`; regions inside `main` would fall silent.
    await expect(page.getByRole('status')).toHaveAttribute('aria-live', 'polite')
    await expect(page.getByRole('alert')).toHaveCount(1)
    await expect(page.getByRole('main').getByRole('status')).toHaveCount(0)
    await expect(page.getByRole('main').getByRole('alert')).toHaveCount(0)
  })
})
