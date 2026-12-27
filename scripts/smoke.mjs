// Smoke test for the built game (CI, .github/workflows/ci.yml): serve dist/ with `vite preview`,
// open it at phone width and check the game draws something with no page errors.
// Run: npm run build && npm run smoke
// Exits 1 if the page throws, logs a console error, or #app is still empty after the wait.

import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const repo = resolve(new URL('..', import.meta.url).pathname);
if (!existsSync(join(repo, 'dist', 'index.html'))) { console.error('No dist/: run npm run build first.'); process.exit(1); }

const port = 4300 + Math.floor(Math.random() * 600);
const server = spawn(join(repo, 'node_modules', '.bin', 'vite'), ['preview', '--port', String(port), '--strictPort', '--bypass-lock'], { cwd: repo, stdio: 'pipe' }); // the lock: Vite refuses a second preview of a project, so one left open failed this
await new Promise((ok, fail) => {
  server.stdout.on('data', (d) => { if (String(d).includes('Local')) ok(); });
  server.on('exit', (c) => fail(new Error(`vite preview exited ${c}`)));
});

const problems = [];
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console error: ${m.text()}`); });
  await page.goto(`http://localhost:${port}/`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('#app')?.children.length > 0, null, { timeout: 15000 })
    .catch(() => problems.push('#app is still empty after 15 s: the game did not draw.'));
  await page.waitForTimeout(500); // let a late error surface

  // A new screen starts at the top (MarcusW9/syndicate-manager#400): after Start with these three and after Send them,
  // Today used to keep the last page's scroll, hiding Needs you and any urgent call in it.
  const scrollAfter = async (what) => {
    await page.waitForTimeout(200);
    const y = await page.evaluate(() => window.scrollY);
    if (y !== 0) problems.push(`Today opened scrolled ${y}px down after ${what} (a new screen should start at the top).`);
  };
  // Each step is named, so a failure says where it stopped instead of crashing with a bare stack.
  let step = 'finding the founder pick';
  try {
    const founders = page.locator('[data-action="founder-toggle"]');
    if (await founders.count() >= 3) {
      for (let i = 0; i < 3; i++) { step = `picking founder ${i + 1}`; await founders.nth(i).click({ timeout: 10000 }); }
      step = 'pressing Start with these three';
      await page.locator('[data-action="found-crew"]').click({ timeout: 10000 }); // scrolls the long candidate list down to reach it
      await scrollAfter('Start with these three');
      step = 'opening the Jobs tab';
      await page.locator('[data-action="nav"][data-id="jobs"]').filter({ visible: true }).first().click({ timeout: 10000 });
      step = 'opening a job from the board';
      await page.locator('.jobcard[data-action="open-job"]').filter({ visible: true }).first().click({ timeout: 15000 });
      step = 'pressing Send them';
      await page.locator('[data-action="send-job"]').filter({ visible: true }).first().click({ timeout: 15000 });
      await scrollAfter('Send them');
    } else problems.push('No founder pick on a fresh load: the scroll check (#400) could not run.');
  } catch (e) {
    problems.push(`scroll check (#400) stopped while ${step}: ${e.message.split('\n')[0]}`);
  }
} finally {
  await browser.close();
  server.kill();
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Smoke test passed: the built game loads and draws with no errors.');
