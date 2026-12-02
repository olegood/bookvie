import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The bundle bakes its own version from package.json (AR34), read here so the
// digits live only in the package file. The update notice compares it with
// app-info's version.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

// A port from the environment, or the default. A second checkout runs its own
// dev stack with `BOOKVIE_API_PORT=8767 BOOKVIE_VITE_PORT=5174 npm run dev`
// beside `bookvie --dev --port 8767 --vite-port 5174 --data-dir <folder>`.
function envPort(name: string, fallback: number): number {
  const raw = process.env[name]
  if (raw === undefined || raw === '') return fallback
  const port = Number(raw)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`${name} must be a port between 1 and 65535, got ${JSON.stringify(raw)}`)
  }
  return port
}

const apiPort = envPort('BOOKVIE_API_PORT', 8766)
const vitePort = envPort('BOOKVIE_VITE_PORT', 5173)

// The SPA is built into the backend package so the installed tool can serve it.
// In dev, Vite serves the SPA and proxies server paths to `bookvie --dev`,
// which listens on 8766 by default (BOOKVIE_API_PORT). `changeOrigin` rewrites
// Host to the server's address so its Host guard accepts it; Origin stays the
// Vite origin, which `--dev` allows on 5173 or its `--vite-port`
// (BOOKVIE_VITE_PORT here). `/favicon.svg` goes to the server too, so a Vite
// tab gets the dev server's amber icon, not public/'s sage copy.
const backend = { target: `http://127.0.0.1:${apiPort}`, changeOrigin: true }

export default defineConfig({
  plugins: [react()],
  define: {
    __BOOKVIE_VERSION__: JSON.stringify(version),
  },
  build: {
    outDir: '../backend/bookvie/http/static',
    emptyOutDir: true,
    // The CSS minifier rewrites rgba() tokens as hex; tokens.css must reach
    // the browser as DESIGN.md spells it (app-shell.spec.ts AC-1 compares).
    cssMinify: false,
  },
  server: {
    host: '127.0.0.1',
    port: vitePort,
    strictPort: true,
    proxy: {
      '/api': backend,
      '/media': backend,
      '/favicon.svg': backend,
    },
  },
})
