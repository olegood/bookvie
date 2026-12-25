// Story 21.1's rules that only the source and the config show (AR114, AR116,
// AR122): one phone condition (AD-25), one list of links, one shared BottomSheet, and a `phone` project that
// runs the phone specs and nothing else.

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const frontend = resolve(fileURLToPath(new URL('..', import.meta.url)))
const COMPONENTS = join(frontend, 'src', 'components')
const BOTTOM_SHEET = join(COMPONENTS, 'BottomSheet.tsx')

const SRC = join(frontend, 'src')

/** The one phone condition, in `lib/phoneLayout` (AD-25). */
const PHONE = /PHONE_LAYOUT = '([^']+)'/.exec(readFileSync(join(SRC, 'lib', 'phoneLayout.ts'), 'utf8'))?.[1]

const NO_COMMENTS = /\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm

/** A condition on the window's or device's width, or on a pointer: `min-width`, `device-width`, `any-hover`. */
const LAYOUT_FEATURE =
  /(?<![\w-])(?:min-|max-)?(?:device-)?(?:width|inline-size|aspect-ratio)\b|orientation|(?:pointer|hover)\b/i
/** What may follow the phone condition: the reader's own settings. */
const READER_SETTINGS = /^(?: and \((?:prefers-[\w-]+|forced-colors): [\w-]+\))*$/

/** A media condition that asks about width or a pointer in other words than the phone condition's. */
function strays(condition) {
  const text = condition.trim().replace(/\s+/g, ' ')
  if (!LAYOUT_FEATURE.test(text)) return false
  return !(text.startsWith(PHONE) && READER_SETTINGS.test(text.slice(PHONE.length)))
}

/** Every media condition in a CSS source that isn't the phone condition: `@media` and a conditional `@import`. */
function strayCss(source) {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '')
  return [...css.matchAll(/@media\b([^{]*)\{/gi), ...css.matchAll(/@import\b([^;]*);/gi)]
    .map((match) => match[1])
    .filter(strays)
}

/** Every `matchMedia` call that asks about width or a pointer, or whose question can't be read here. */
function strayCode(source) {
  const code = source.replace(NO_COMMENTS, '$1')
  return [...code.matchAll(/\bmatchMedia\b\s*(?:\?\.\s*)?(?:\(\s*(?:'([^']*)'|"([^"]*)"|`([^`$]*)`)?)?/g)]
    .filter((match) => {
      const query = match[1] ?? match[2] ?? match[3]
      return query === undefined || LAYOUT_FEATURE.test(query)
    })
    .map((match) => match[0])
}

test('[P0] AC-1 only the phone condition asks about width or a pointer, in CSS and in code', () => {
  assert.equal(PHONE, '(width < 1024px) and (pointer: coarse)')

  // The guard sees each way to write another breakpoint...
  for (const condition of [
    '(max-width: 600px)',
    '(min-width: 1024px)',
    'screen and (max-width:600px)',
    '(width < 1023px) and (pointer: coarse)',
    '(width < 1024px)',
    '(400px <= width <= 700px)',
    '(max-device-width: 480px)',
    '(max-inline-size: 600px)',
    '(pointer: coarse)',
    '(any-pointer: coarse)',
    '(hover: none)',
    '(any-hover: hover)',
    '(orientation: landscape)',
    `not (${PHONE})`,
    `${PHONE}, (max-width: 600px)`,
    `${PHONE} and (min-width: 400px)`,
  ])
    assert.equal(strayCss(`a { color: red }\n@media ${condition} { a { color: blue } }`).length, 1, condition)
  assert.equal(strayCss("@import 'narrow.css' (max-width: 600px);").length, 1)
  for (const code of [
    "window.matchMedia('(max-width: 600px)')",
    'matchMedia("(pointer: coarse)")',
    'window.matchMedia(`(hover: none)`)',
    'window.matchMedia(NARROW)',
    'const ask = window.matchMedia',
  ])
    assert.equal(strayCode(code).length, 1, code)
  // ...and lets the rest through.
  for (const css of [
    `@media ${PHONE} { a { width: 1px } }`,
    `@media ${PHONE} and (prefers-reduced-motion: reduce) { a { width: 1px } }`,
    '@media (forced-colors: active) { a { width: 1px } }',
    '@media (prefers-color-scheme: dark) { a { width: 1px } }',
    '@container (width < 840px) { a { width: 1px } }',
    '/* @media (max-width: 600px) { } */',
  ])
    assert.deepEqual(strayCss(css), [], css)
  assert.deepEqual(strayCode("window.matchMedia('(prefers-reduced-motion: reduce)')"), [])

  // The criterion: nothing under src asks about either in other words.
  const found = []
  for (const file of readdirSync(SRC, { recursive: true, encoding: 'utf8' })) {
    if (!/\.(?:css|tsx?)$/.test(file) || file === join('lib', 'phoneLayout.ts')) continue
    const source = readFileSync(join(SRC, file), 'utf8')
    for (const stray of file.endsWith('.css') ? strayCss(source) : strayCode(source)) found.push(`${file}: ${stray}`)
  }
  assert.deepEqual(found, [])
})

/** Each component's source, comments left out. */
function components() {
  return readdirSync(COMPONENTS, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\./.test(file))
    .map((file) => ({
      file: relative(COMPONENTS, join(COMPONENTS, file)),
      source: readFileSync(join(COMPONENTS, file), 'utf8').replace(NO_COMMENTS, '$1'),
    }))
}

test('[P1] AC-9 the top nav, the bar and More read one list of links in AppShell, and More is built on BottomSheet', () => {
  // The criterion: the shared sheet exists.
  assert.ok(existsSync(BOTTOM_SHEET), 'components/BottomSheet.tsx')

  const all = components()
  const sheet = all.find(({ file }) => file === 'BottomSheet.tsx').source
  assert.match(sheet, /\.showModal\(\)|\buseAlertDialog\(/, 'a native modal <dialog>')
  assert.match(sheet, /\badoptRegions\(|\buseAlertDialog\(/, 'it adopts the live regions while open')
  const users = all.filter(({ file, source }) => file !== 'BottomSheet.tsx' && /<BottomSheet\b/.test(source))
  assert.equal(users.length, 1, `More is the one sheet so far: ${users.map(({ file }) => file)}`)

  // Each page's link is written once, in AppShell, whichever way the three renderings read it.
  for (const path of ['/sequences', '/stats', '/backup']) {
    const target = new RegExp(`\\b(?:to|path|href)\\s*[=:]\\s*\\{?\\s*['"\`]${path}['"\`]`, 'g')
    const written = all.flatMap(({ file, source }) => [...source.matchAll(target)].map(() => file))
    assert.deepEqual(written, ['AppShell.tsx'], path)
  }
})

test('[P1] AC-19 Playwright has a phone project that runs only phone-*.spec.ts, and chromium runs none of them', () => {
  const list = spawnSync('npx', ['playwright', 'test', '--list', '--reporter=json'], {
    cwd: frontend,
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  })
  const { config, suites } = JSON.parse(list.stdout)

  // The criterion: the two projects.
  assert.deepEqual(
    config.projects.map(({ name }) => name),
    ['chromium', 'phone'],
  )

  const files = { chromium: new Set(), phone: new Set() }
  const walk = (suite) => {
    for (const spec of suite.specs ?? []) for (const { projectName } of spec.tests) files[projectName].add(spec.file)
    for (const child of suite.suites ?? []) walk(child)
  }
  suites.forEach(walk)
  const isPhone = (file) => /(^|\/)phone-[^/]*\.spec\.ts$/.test(file)
  const specs = readdirSync(join(frontend, 'e2e')).filter((file) => file.endsWith('.spec.ts'))
  assert.deepEqual([...files.phone].sort(), specs.filter(isPhone).sort())
  assert.deepEqual([...files.chromium].sort(), specs.filter((file) => !isPhone(file)).sort())

  // The A34 upright, by touch.
  const source = readFileSync(join(frontend, 'playwright.config.ts'), 'utf8')
  const phone = source.slice(source.search(/name:\s*'phone'/))
  assert.match(phone, /width:\s*412,\s*height:\s*760/)
  assert.match(phone, /isMobile:\s*true/)
  assert.match(phone, /hasTouch:\s*true/)
})
