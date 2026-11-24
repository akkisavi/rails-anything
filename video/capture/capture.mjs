// Captures real PortPilot screens for the tutorial (local dev server, seeded TEST account only).
// Usage: node capture.mjs <dir containing node_modules/playwright-core>
// Viewport 1600x900 @ 1.2 -> 1920x1080 PNGs in ./shots, element boxes (1920x1080 px) in ./boxes.json.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.join(process.argv[2], 'x.js'));
const { chromium } = require('playwright-core');
const BASE = 'http://localhost:3000';
const ACCOUNT = JSON.parse(fs.readFileSync(new URL('./test-account.json', import.meta.url)));
import { fileURLToPath } from 'node:url';
const OUT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'shots');
fs.mkdirSync(OUT_DIR, { recursive: true });
const S = 1.2;
const boxes = {};

const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: S });
const page = await ctx.newPage();
await page.addInitScript(() => { try { localStorage.setItem('pp-theme', 'light'); } catch (_) {} });

async function box(key, locator) {
  const b = await locator.first().boundingBox();
  if (b) boxes[key] = { x: Math.round(b.x * S), y: Math.round(b.y * S), w: Math.round(b.width * S), h: Math.round(b.height * S) };
}
async function snap(name) {
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT_DIR, name + '.png') });
  console.log('shot', name);
}
async function go(url, scrollTo) {
  await page.goto(BASE + url, { waitUntil: 'networkidle' });
  if (scrollTo) await page.evaluate(s => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 24); }, scrollTo);
  await page.waitForTimeout(250);
}

await go('/users/sign_in');
await page.fill('#user_email', ACCOUNT.email);
await page.fill('#user_password', ACCOUNT.password);
await Promise.all([page.waitForURL(BASE + '/'), page.click('input[type=submit]')]);

await go('/'); await snap('01-dashboard');
await go('/projects/3?tab=codebase'); await box('detect', page.locator('section[aria-labelledby=detect-title]')); await snap('02-detect');
await go('/projects/2?tab=units'); await box('units', page.locator('table.table')); await box('wave2', page.locator('tr', { hasText: 'textkit.headline' })); await snap('03-units');
await go('/units/10'); await box('strip', page.locator('ol[aria-label="Migration workflow"]')); await box('source', page.locator('#source')); await snap('04-unit');
await go('/units/10', '#recording'); await box('recording', page.locator('#recording')); await snap('05-recording');
await go('/agent_tasks/2'); await box('task_md', page.locator('section').first()); await snap('06-agent-task');
await go('/units/10', '#implementation'); await box('code', page.locator('#migration_attempt_code')); await snap('07-implementation');
await go('/executions/52', 'details[data-passed=false]'); await box('diff', page.locator('details[data-passed=false] table').first()); await box('accept', page.locator('details[data-passed=false] form[action="/known_diffs"]').first()); await snap('08-replay-fail');
await go('/executions/54'); await box('grid', page.locator('[id$=_progress]')); await snap('09-replay-pass');
await go('/units/10', '#gate'); await box('gate', page.locator('#gate')); await box('rollout', page.locator('#rollout')); await snap('10-gate');
await go('/units/10', '#rollout'); await box('rollout2', page.locator('#rollout')); await snap('11-rollout');
await go('/projects/2?tab=history'); await box('audit', page.locator('.card').first()); await snap('12-audit');

fs.writeFileSync(new URL('./boxes.json', import.meta.url), JSON.stringify({ boxes }, null, 1));
await browser.close();
console.log('boxes', Object.keys(boxes).join(', '));
