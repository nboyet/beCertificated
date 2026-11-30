import { defineConfig } from '@playwright/test';
import { createServer } from 'node:net';

if (!process.env.BECERTIFIED_BROWSER_PORT) {
  const socket = createServer();
  await new Promise((resolve) => socket.listen(0, '127.0.0.1', resolve));
  process.env.BECERTIFIED_BROWSER_PORT = String(socket.address().port);
  await new Promise((resolve) => socket.close(resolve));
}
const port = process.env.BECERTIFIED_BROWSER_PORT;

export default defineConfig({
  testDir: './tests/browser',
  testMatch: '**/*.browser.mjs',
  workers: 1,
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${port}`,
    channel: 'chrome',
    headless: true,
  },
  webServer: {
    command: `pnpm exec expo export --platform web --max-workers 1 --output-dir .expo/browser-tests && pnpm exec expo serve .expo/browser-tests --port ${port}`,
    url: `http://localhost:${port}`,
    timeout: 180_000,
    env: { CI: '1' },
  },
});
