import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const playwrightModule = process.env.PLAYWRIGHT_MODULE ?? 'playwright';
const browserType = process.env.WIZARDSTEP_BROWSER ?? 'chromium';
const playwright = require(playwrightModule);
const engine = browserType === 'webkit' ? playwright.webkit : playwright.chromium;
import fs from 'node:fs/promises';
import path from 'node:path';

const baseUrl = process.argv[2] ?? 'http://127.0.0.1:5197';
const route = process.env.WIZARDSTEP_ROUTE ?? '/compatibility/wizardstep-521-server';
const mode = process.env.WIZARDSTEP_MODE ?? 'InteractiveServer';
const evidenceDir = path.resolve('docs/v3/quality/evidence/issue-521');
await fs.mkdir(evidenceDir, { recursive: true });
const launchOptions = { headless: true };
if (browserType === 'chromium' && process.env.CHROME_PATH) {
  launchOptions.executablePath = process.env.CHROME_PATH;
  launchOptions.args = ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--disable-software-rasterizer', '--use-gl=swiftshader'];
}
const browser = process.env.CDP_ENDPOINT
  ? await engine.connectOverCDP(process.env.CDP_ENDPOINT)
  : await engine.launch(launchOptions);
const ownsBrowser = !process.env.CDP_ENDPOINT;
const context = process.env.CDP_ENDPOINT
  ? browser.contexts()[0]
  : await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'fa-IR' });
const ownsContext = !process.env.CDP_ENDPOINT;
const page = await context.newPage();
await page.setViewportSize({ width: 1280, height: 900 });
const failures = [];
const checks = [];
let signalRConnected = false;
page.on('console', msg => { if (msg.type() === 'error') failures.push(`console: ${msg.text()}`); });
page.on('pageerror', error => failures.push(`pageerror: ${error.message}`));
page.on('websocket', socket => {
  if (socket.url().includes('/_blazor')) signalRConnected = true;
});
const assert = async (name, predicate) => {
  const result = await predicate();
  checks.push({ name, passed: Boolean(result) });
  if (!result) failures.push(`assertion failed: ${name}`);
};

try {
  const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await assert('route responds HTTP 200', async () => response?.status() === 200);
  await page.waitForFunction(() => {
    const root = document.querySelector('#wizardstep-521-contract-probe');
    return root && root.querySelectorAll('section[role="group"]').length === 4;
  }, { timeout: 45000 });
  await page.waitForTimeout(mode === 'InteractiveServer' ? 900 : 2500);

  await assert('four stable named group panel shells render', async () => await page.locator('#wizardstep-521-contract-probe section[role="group"]').count() === 4);
  await assert('all panel aria-labelledby references resolve', async () => await page.locator('#wizardstep-521-contract-probe section[role="group"]').evaluateAll(nodes => nodes.every(node => {
    const id = node.getAttribute('aria-labelledby');
    return Boolean(id && document.getElementById(id));
  })));
  await assert('panel receives consumer id/class/style/data attributes', async () => {
    const panel = page.locator('#wizardstep-521-attributes');
    return await panel.count() === 1
      && (await panel.getAttribute('class') ?? '').includes('wizardstep-521-consumer-class')
      && (await panel.getAttribute('style') ?? '').includes('min-width')
      && await panel.getAttribute('data-owner') === 'consumer'
      && await panel.getAttribute('data-testid') === 'wizardstep-521-panel';
  });
  await assert('only current panel is exposed and the others are hidden', async () => {
    const panels = page.locator('#wizardstep-521-contract-probe section[role="group"]');
    const hidden = await panels.evaluateAll(nodes => nodes.filter(node => node.hasAttribute('hidden')).length);
    return hidden === 3 && await page.locator('#wizardstep-521-attributes').isVisible();
  });
  await assert('deferred child fragment is initially unmounted', async () => await page.locator('#wizardstep-521-deferred-payload').count() === 0);

  const navButtons = page.locator('#wizardstep-521-contract-probe .nav button');
  await navButtons.last().click();
  await page.waitForFunction(() => document.querySelector('#wizardstep-521-required')?.closest('section')?.hasAttribute('hidden') === false, { timeout: 10000 });
  await assert('parent Wizard navigates into the consumer-validation step', async () => await page.locator('#wizardstep-521-required').isVisible());
  await assert('consumer-owned validation disables Next until required data exists', async () => await navButtons.last().isDisabled());

  await page.locator('#wizardstep-521-required').fill('WS-521');
  await page.waitForFunction(() => {
    const button = [...document.querySelectorAll('#wizardstep-521-contract-probe .nav button')].find(node => node.textContent.includes('Next'));
    return button && !button.disabled;
  }, { timeout: 10000 });
  await assert('valid consumer data enables the parent navigation control', async () => await navButtons.last().isEnabled());
  await navButtons.last().click();
  await page.waitForFunction(() => document.querySelector('#wizardstep-521-contract-probe section[role="group"]:not([hidden])')?.getAttribute('aria-labelledby')?.endsWith('step-2'), { timeout: 10000 });
  await assert('valid consumer data allows transition to the deferred step', async () => await page.locator('#wizardstep-521-contract-probe section[role="group"]:not([hidden])').evaluate(node => node.id !== 'wizardstep-521-attributes' && node.getAttribute('aria-labelledby')?.endsWith('step-2')));

  await page.waitForSelector('#wizardstep-521-deferred-payload', { timeout: 10000 });
  await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'group' && document.activeElement?.getAttribute('aria-labelledby')?.endsWith('step-2'), { timeout: 10000 });
  await assert('active deferred panel becomes the focus target after navigation', async () => await page.evaluate(() => document.activeElement?.getAttribute('role') === 'group' && document.activeElement?.getAttribute('aria-labelledby')?.endsWith('step-2')));
  await assert('deferred child content mounts when its panel becomes active', async () => await page.locator('#wizardstep-521-deferred-payload').isVisible());
  await navButtons.first().click();
  await page.waitForFunction(() => !document.querySelector('#wizardstep-521-deferred-payload'), { timeout: 10000 });
  await assert('deferred child unmounts again while the stable panel shell remains', async () => {
    const panels = page.locator('#wizardstep-521-contract-probe section[role="group"]');
    return await panels.count() === 4
      && await panels.nth(2).getAttribute('hidden') !== null
      && await page.locator('#wizardstep-521-deferred-payload').count() === 0;
  });
  await navButtons.last().click();
  await page.waitForSelector('#wizardstep-521-deferred-payload', { timeout: 10000 });
  await navButtons.last().click();
  await page.waitForSelector('#wizardstep-521-persian', { timeout: 10000 });
  await page.waitForFunction(() => document.activeElement?.getAttribute('role') === 'group' && document.activeElement?.getAttribute('aria-labelledby')?.endsWith('step-3'), { timeout: 10000 });
  await assert('Persian content keeps explicit fa-IR RTL direction and language', async () => {
    const rtl = page.locator('#wizardstep-521-persian');
    return await rtl.getAttribute('dir') === 'rtl' && await rtl.getAttribute('lang') === 'fa-IR';
  });
  await assert('active panel becomes the focus target after navigation', async () => await page.evaluate(() => document.activeElement?.getAttribute('role') === 'group' && document.activeElement?.getAttribute('aria-labelledby')?.endsWith('step-3')));

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await assert('reduced-motion preference disables the parent panel entrance animation', async () => {
    const content = page.locator('#wizardstep-521-contract-probe section[role="group"]:not([hidden]) > .content');
    return await content.evaluate(node => getComputedStyle(node).animationName === 'none');
  });

  await page.emulateMedia({ forcedColors: 'active' });
  await assert('forced-colors uses system Highlight colors for parent progress markers', async () => {
    const icon = page.locator('#wizardstep-521-contract-probe .step-item.current .icon');
    return await icon.evaluate(node => {
      const style = getComputedStyle(node);
      return style.forcedColorAdjust === 'auto' && style.borderTopColor === style.backgroundColor;
    });
  });
  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'none' });

  await page.screenshot({ path: path.join(evidenceDir, `${mode === 'InteractiveServer' ? 'chrome-server' : 'chrome-wasm'}-desktop.png`), fullPage: true });
  await page.setViewportSize({ width: 320, height: 720 });
  await page.waitForTimeout(300);
  await assert('320px viewport has no page-level horizontal overflow', async () => await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await page.screenshot({ path: path.join(evidenceDir, `${mode === 'InteractiveServer' ? 'chrome-server' : 'chrome-wasm'}-mobile-320.png`), fullPage: true });

  const report = {
    issue: 521,
    route,
    mode,
    baseUrl,
    capturedAt: new Date().toISOString(),
    checks,
    passed: checks.filter(check => check.passed).length,
    failed: checks.filter(check => !check.passed).length,
    failures,
    browser: await browser.version(),
    engine: browserType,
    signalRConnected
  };
  await fs.writeFile(path.join(evidenceDir, `${mode === 'InteractiveServer' ? 'chrome-server' : 'chrome-wasm'}-runtime.json`), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report, null, 2));
  if (failures.length) process.exitCode = 1;
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await page.close().catch(() => {});
  if (ownsContext) await context.close().catch(() => {});
  if (ownsBrowser) await browser.close().catch(() => {});
}
