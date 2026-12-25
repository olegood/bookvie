// The bundle's own version, baked from frontend/package.json by vite.config.ts's `define`.
declare const __BOOKVIE_VERSION__: string

/** Chrome's close requests (Esc, Android's Back); not in TypeScript's DOM library yet. */
declare class CloseWatcher extends EventTarget {
  requestClose(): void
  close(): void
  destroy(): void
}
