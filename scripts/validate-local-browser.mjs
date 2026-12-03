// Optional QA only; browser packages live outside the app/repository dependencies.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const require = createRequire(resolve(process.env.BROWSER_DEPS ?? '/tmp/rws2-browser', 'package.json'));
const { chromium: playwright } = require('playwright-core');
const chromium = (await import(pathToFileURL(require.resolve('@sparticuz/chromium')).href)).default;
const base = process.env.LOCAL_TEST_URL ?? 'http://127.0.0.1:4180';
const origin = new URL(base).origin;
const output = resolve(process.env.BROWSER_EVIDENCE ?? `browser-evidence/local-package-${new Date().toISOString().replace(/[:.]/g, '-')}`);
await mkdir(output, { recursive: true });
const browser = await playwright.launch({ executablePath: await chromium.executablePath(), args: chromium.args.filter((arg) => !['--disable-web-security', '--allow-running-insecure-content', '--disable-site-isolation-trials'].includes(arg)), headless: true });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: 'block', acceptDownloads: true });
const requests = [], external = [], errors = [];
await context.route('**/*', async (route) => {
  const url = route.request().url();
  if (url.startsWith('http:') || url.startsWith('https:')) {
    if (new URL(url).origin !== origin) { external.push(url); await route.abort(); return; }
  }
  await route.continue();
});
const page = await context.newPage();
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
page.on('response', (response) => requests.push({ url: response.url(), status: response.status() }));
const checks = [];
async function check(name, fn) { await fn(); checks.push(name); }
try {
  await page.goto(base, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.globeEngine, null, { timeout: 30000 });
  await check('cold-start-local-assets', async () => {
    const result = await page.evaluate(() => window.globeEngine.renderer.whenSettled({ timeoutMs: 20000 }));
    assert.equal(result.state, 'settled', JSON.stringify(result));
    assert.equal(await page.locator('#tools-panel').isVisible(), false);
  });
  await page.screenshot({ path: resolve(output, 'phone-collapsed.png') });
  await page.locator('#tools-toggle').click();
  await check('tools-reserve-map-space', async () => {
    const map = await page.locator('#map-area').boundingBox();
    const tools = await page.locator('#tools-panel').boundingBox();
    assert.ok(map.height > 400);
    assert.ok(map.y + map.height <= tools.y + 1);
  });
  await page.locator('#search-panel summary').click();
  await page.locator('#country-search').fill('Yemen');
  await page.locator('#country-results button').click();
  assert.equal(await page.locator('#country-name').textContent(), 'Yemen');
  await page.locator('#focus-country').click();
  await page.waitForFunction(() => Math.abs(window.globeEngine.renderer.camera.pose().lon - 47) < 10 && window.globeEngine.renderer.camera.pose().height < 1e7);
  await page.evaluate(() => window.globeEngine.renderer.whenSettled({ timeoutMs: 15000 }));
  await page.locator('#content-panel summary').click();
  await page.locator('#content-title').fill('Local test marker');
  await page.locator('#add-marker').click();
  const canvas = page.locator('#globe canvas').first();
  const box = await canvas.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await check('marker-created-from-map', async () => assert.equal(await page.locator('#content-list li').count(), 1));
  await page.locator('#output-panel summary').click();
  const downloaded = page.waitForEvent('download', { timeout: 30000 });
  await page.locator('#export-png').click();
  const download = await downloaded;
  assert.match(download.suggestedFilename(), /\.png$/);
  await download.saveAs(resolve(output, 'scene-export.png'));
  checks.push('png-download');
  await page.locator('#tools-close').click();
  const before = await page.evaluate(() => window.globeEngine.renderer.camera.pose().height);
  const mapBox = await canvas.boundingBox();
  await page.mouse.move(mapBox.x + mapBox.width / 2, mapBox.y + mapBox.height / 2);
  await page.mouse.wheel(0, -400);
  await page.waitForFunction((height) => Math.abs(window.globeEngine.renderer.camera.pose().height - height) > 100, before);
  checks.push('wheel-zoom');
  const lonBefore = await page.evaluate(() => window.globeEngine.renderer.camera.pose().lon);
  await page.mouse.move(195, 350); await page.mouse.down(); await page.mouse.move(260, 370, { steps: 12 }); await page.mouse.up();
  await page.waitForFunction((lon) => Math.abs(window.globeEngine.renderer.camera.pose().lon - lon) > 0.01, lonBefore);
  checks.push('drag-rotate');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.globeEngine);
  await page.locator('#tools-toggle').click();
  await page.locator('#content-panel summary').click();
  assert.equal(await page.locator('#content-list li').count(), 1);
  checks.push('content-reload');
  await page.locator('#world-view').click();
  await page.waitForFunction(() => Math.abs(window.globeEngine.renderer.camera.pose().height - 23500000) < 1000);
  await page.locator('#sanaa-view').click();
  await page.waitForFunction(() => Math.abs(window.globeEngine.renderer.camera.pose().height - 5400000) < 1000 && Math.abs(window.globeEngine.renderer.camera.pose().lon - 44.2075) < 0.1);
  checks.push('world-sanaa-controls');
  await page.evaluate(() => window.globeEngine.renderer.whenSettled({ timeoutMs: 15000 }));
  await page.screenshot({ path: resolve(output, 'phone-tools.png') });
  assert.deepEqual(external, [], 'off-origin requests were attempted');
  assert.deepEqual(errors, [], 'browser errors');
  assert.ok(requests.every((r) => r.status < 400));
  await writeFile(resolve(output, 'result.json'), JSON.stringify({ status: 'PASS', testedAt: new Date().toISOString(), browser: browser.version(), webSecurityDisabled: false, viewport: { width: 390, height: 844 }, method: 'fresh context, cache disabled by Playwright routing; all off-origin HTTP(S) requests aborted; local server allowed; service workers blocked', checks, external, errors, requests }, null, 2));
  console.log(`PASS: ${checks.join(', ')}; ${requests.length} local responses; evidence ${output}`);
} catch (error) {
  await page.screenshot({ path: resolve(output, 'failure.png') });
  await writeFile(resolve(output, 'failure.json'), JSON.stringify({ error: String(error), checks, external, errors, requests }, null, 2));
  throw error;
} finally { await browser.close(); }
