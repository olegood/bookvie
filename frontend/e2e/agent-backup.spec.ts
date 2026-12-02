// Story 12.6, AC-6: every bookvie server the e2e suite starts runs with a
// temporary HOME, so an agent's backup (export_backup) can never land in a
// real ~/bookvie-backups* folder. pytest's half is conftest.py's
// `_isolated_home` (Story 11.2), which every backend test already runs under.

import { existsSync, realpathSync, rmSync } from 'node:fs'
import path from 'node:path'
import { backupFolders, inside, realHome } from './agent-backup.ts'
import { e2eRoot, runDir } from './guard.ts'
import { expect, freePort, type Server, startServer, test } from './fixtures.ts'
import { callTool } from './library.ts'

const DAY = '2026-11-19'

test('[P0] AC-6 every e2e server runs with a temporary HOME, and no real ~/bookvie-backups* folder changes', async ({
  playwright,
}) => {
  const account = realHome()
  const before = backupFolders(account)
  const area = path.join(runDir(process.env.BOOKVIE_E2E_RUN_ID!), `agent-backup-${test.info().testId}`)
  const home = path.join(area, 'home')
  const api = await playwright.request.newContext()
  const servers: Server[] = []
  // The servers started without `home`: `stop()` must remove the HOME each one made.
  const ownHomes: Server[] = []
  try {
    // `<home>/bookvie-data` is `~/bookvie-data` only for a server whose HOME is `home`:
    // then its backups go to `~/bookvie-backups`, not to a sibling `bookvie-data-backups`.
    const atHome = await startServer(path.join(home, 'bookvie-data'), {
      port: await freePort(),
      fakeToday: DAY,
      home,
    })
    servers.push(atHome)
    const answer = await callTool(api, atHome, 'export_backup')
    const written = answer.structuredContent?.path
    // Compared resolved: `$TMPDIR` may sit behind a symlink (/var -> /private/var on macOS).
    const resolved = typeof written === 'string' && existsSync(written) ? realpathSync(written) : written

    expect(resolved, JSON.stringify(answer)).toBe(
      path.join(realpathSync(home), 'bookvie-backups', `bookvie-backup-${DAY}.zip`),
    )
    expect(atHome.home).toBe(home)
    expect(existsSync(path.join(home, 'bookvie-data-backups'))).toBe(false)

    // A server started as every spec starts one, with no `home`, still gets its own
    // temporary HOME under the e2e root, never the account's home.
    const plain = await startServer(path.join(area, 'library'), { port: await freePort() })
    servers.push(plain)
    ownHomes.push(plain)
    expect(typeof plain.home).toBe('string')
    expect(existsSync(plain.home)).toBe(true)
    expect(inside(plain.home, e2eRoot())).toBe(true)
    expect(realpathSync(plain.home)).not.toBe(realpathSync(account))

    // What such a server actually ran with, not only what `startServer` returned: with the
    // worker's `$HOME` pointed at a stand-in account, a server that inherited it would show
    // `<account>/bookvie-data-dev` as `~/bookvie-data-dev` and back it up into
    // `~/bookvie-backups-dev`. (The e2e guard refuses `$HOME/bookvie-data` itself, and
    // `atHome` above already ran `uv`, so the uv folders were read with the real `$HOME`.)
    const standIn = path.join(area, 'account')
    const workerHome = process.env.HOME
    let inherited: Server
    process.env.HOME = standIn
    try {
      inherited = await startServer(path.join(standIn, 'bookvie-data-dev'), { port: await freePort(), fakeToday: DAY })
    } finally {
      process.env.HOME = workerHome
    }
    servers.push(inherited)
    ownHomes.push(inherited)
    const info = await (await api.get(`${inherited.url}/api/views/app-info`)).json()
    expect(info.dataDir).toBe(realpathSync(inherited.dataDir))
    const copy = await callTool(api, inherited, 'export_backup')
    expect(copy.structuredContent?.path, JSON.stringify(copy)).toBe(
      path.join(`${info.dataDir}-backups`, `bookvie-backup-${DAY}.zip`),
    )
    expect(existsSync(path.join(standIn, 'bookvie-backups-dev'))).toBe(false)

    // A `--dev` server (the `serverDev` option) gets one too.
    const dev = await startServer(path.join(area, 'dev-library'), { port: await freePort(), dev: true })
    servers.push(dev)
    ownHomes.push(dev)
    expect(inside(dev.home, e2eRoot())).toBe(true)
    expect(dev.home).not.toBe(plain.home)
  } finally {
    for (const server of servers) await server.stop()
    await api.dispose()
    rmSync(area, { recursive: true, force: true })
  }
  // `stop()` removes every temporary HOME it made.
  for (const server of ownHomes) expect(existsSync(server.home)).toBe(false)
  // Nothing in the account's real home changed: no backups folder created, none touched.
  expect(backupFolders(account)).toEqual(before)
})
