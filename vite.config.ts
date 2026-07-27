import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// On Node versions that ship it (22+), the experimental `localStorage`
// global is non-functional without --localstorage-file, and it shadows
// jsdom's real implementation in vitest's global proxying, breaking
// window.localStorage in tests. Disable it — but only where the flag
// actually exists, since older Node (e.g. 20.x on some CI runners) rejects
// unknown flags outright and refuses to start at all.
const execArgv = process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
  ? ['--no-experimental-webstorage']
  : []

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    css: true,
    setupFiles: ['./src/test/setupTests.ts'],
    execArgv,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      exclude: ['src/main.tsx', 'src/vite-env.d.ts', 'src/test/**', '**/*.d.ts'],
    },
  },
})
