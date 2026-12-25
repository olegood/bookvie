// Story 21.1's rules that only the source and the config show (AR114, AR116,
// AR122): one list of links, one shared BottomSheet, and a `phone` project that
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

/** Each component's source, comments left out. */
function components() {
  return readdirSync(COMPONENTS, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\./.test(file))
    .map((file) => ({
      file: relative(COMPONENTS, join(COMPONENTS, file)),
      source: readFileSync(join(COMPONENTS, file), 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, '$1'),
    }))
}

test.skip('[P1] AC-9 the top nav, the bar and More read one list of links in AppShell, and More is built on BottomSheet', () => {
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

test.skip('[P1] AC-19 Playwright has a phone project that runs only phone-*.spec.ts, and chromium runs none of them', () => {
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
