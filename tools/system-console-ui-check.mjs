import assert from 'node:assert/strict';
import path from 'node:path';
import { uiHarness, navigate } from './ui-harness.mjs';
const h = await uiHarness();
const settle = (page) => page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.race([
    Promise.allSettled(document.getAnimations().filter(a => a.effect && a.playState === 'running' && a.effect.getComputedTiming().iterations !== Infinity).map(a => a.finished)),
    new Promise(resolve => setTimeout(resolve, 1500))
  ]);
});
try {
  const { page } = await h.device();
  await page.evaluate(() => { if (App.startup && App.startup.finish) App.startup.finish(); window.__startupDismissEarly(); });
  await page.waitForFunction(() => !(App.startup && App.startup.active));
  const control = page.locator('#systemConsole summary');
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await settle(page);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Horizontal overflow at ${width}px`);
    if (width <= 860) await page.locator('#quickBtn').click();
    await control.focus(); await page.keyboard.press('Enter');
    try { await page.locator('#systemConsole[open]').waitFor({ timeout: 3000 }); }
    catch (e) { await page.screenshot({ path: path.join(h.qa, 'neural-workspace-failure.png') }); throw e; }
    const box = await page.locator('#systemConsolePanel').boundingBox();
    assert(box.x >= 0 && box.x + box.width <= width + 1, `Panel outside ${width}px viewport`);
    assert(await page.locator('[data-system="storage"] strong').innerText() === 'IndexedDB');
    assert(!await page.evaluate(() => !!App.soruAsistani), 'Status panel must not load the OCR module');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#systemConsole').getAttribute('open'), null);
    assert(await control.evaluate(el => el === document.activeElement));
    if (width <= 860) {
      assert.ok(await page.locator('#quickPanel').isVisible());
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#quickPanel').isVisible(), false);
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.system-console__radar i').evaluate(el => getComputedStyle(el).animationName), 'none');
  await page.evaluate(() => App.i18n.setLang('en'));
  assert.equal(await page.locator('[data-system-title]').innerText(), 'System status');
  await page.evaluate(() => App.i18n.setLang('tr'));
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    window.dispatchEvent(new Event('offline'));
  });
  assert.equal(await page.locator('[data-system="connection"] strong').textContent(), 'Çevrimdışı');
  await page.evaluate(() => {
    delete navigator.onLine;
    window.dispatchEvent(new Event('online'));
  });
  await page.evaluate(() => document.fonts.ready);
  assert(await page.evaluate(async () => (await document.fonts.load('600 16px "Plus Jakarta Sans"', 'ĞğİıŞşÇçÖöÜü')).length > 0));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await settle(page);
  await page.screenshot({ path: path.join(h.qa, 'neural-workspace-desktop.png') });
  await control.click();
  await settle(page);
  await page.screenshot({ path: path.join(h.qa, 'neural-workspace-status.png') });
  await page.keyboard.press('Escape');
  await page.evaluate(() => App.theme.set('light'));
  await settle(page);
  await page.screenshot({ path: path.join(h.qa, 'neural-workspace-light.png') });
  await page.evaluate(() => App.theme.set('dark'));
  await page.setViewportSize({ width: 390, height: 844 });
  await settle(page);
  await page.screenshot({ path: path.join(h.qa, 'neural-workspace-mobile.png') });
  await navigate(page, 'soru-asistani');
  assert.equal(await page.evaluate(() => App.soruAsistani.status()), 'idle');
  const scan = await page.evaluate(() => App.soruAsistani.selfTest());
  assert.equal(scan.ok, true);
  assert.equal(await page.locator('[data-system="vision"] strong').textContent(), 'Hazır');
  const fallback = await h.device('', { storageFallback: true });
  assert.equal(await fallback.page.locator('[data-system="storage"] strong').textContent(), await fallback.page.evaluate(() => App.db.engine));
  assert.deepEqual(h.errors, []);
  console.log('System console: keyboard, four widths, offline, fallback storage, Turkish fonts, themes, reduced motion and real offline OCR passed.');
} finally { await h.close(); }
