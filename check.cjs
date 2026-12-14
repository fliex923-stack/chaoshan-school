// Run after building the three schools. Set BROWSER_CHANNEL=chromium for Playwright's Chromium.
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const schools = [
  ['jinzhong', '潮州市金山中学', '图书馆'],
  ['shantou-jinzhong', '汕头市金山中学', '棕榈大道'],
  ['jinshi', '潮州市金山实验学校', '金山书院'],
];

async function check(browser, folder, name, place) {
  const dir = join(__dirname, 'dist');
  const page = await browser.newPage({ offline: true, viewport: { width: 1100, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  page.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
  const el = selector => page.locator(selector);
  try {
    await page.goto(pathToFileURL(join(dir, 'index.html')).href);
    const links = el('a.school');
    assert.equal(await links.count(), schools.length);
    assert.ok(await el('.school img').evaluateAll(images => images.every(img => img.naturalWidth)));
    await el('#guide').click();
    await el('#tips .close').click();
    await page.getByRole('link', { name: '进入' + name, exact: true }).click();
    assert.equal(page.url(), pathToFileURL(join(dir, folder + '.html')).href);
    assert.ok((await page.title()).includes(name), '学校标题不符');
    assert.deepEqual(errors, []);
    await el('#load').waitFor({ state: 'hidden' });
    assert.ok(await el('#world').evaluate(canvas => {
      const gl = canvas.getContext('webgl2');
      return gl && !gl.isContextLost() && gl.drawingBufferWidth > 0;
    }), 'WebGL 2 未就绪');

    await el('#enter').click();
    await el('#hud').waitFor();
    assert.match(await el('#station').textContent(), /ON FOOT/);
    const start = await page.evaluate(() => game.camera.position.toArray());
    await page.keyboard.down('KeyW');
    try {
      await page.waitForFunction(([x, , z]) => {
        const p = game.camera.position;
        return Math.hypot(p.x - x, p.z - z) > 0.3;
      }, start);
    } finally {
      await page.keyboard.up('KeyW');
    }

    await el('#location').click();
    const places = el('#places button');
    assert.equal(await places.count(), 12);
    await places.filter({ hasText: place }).click();
    assert.ok((await el('#station').textContent()).includes(place), '地图跳转失败');

    await el('#sweep').click();
    await page.waitForFunction(() => document.querySelector('#progress').valueAsNumber > 0.2);
    await el('#pause').click();
    assert.equal(await el('#pause').getAttribute('aria-label'), '继续');
    const before = await el('#caption').textContent();
    await el('#next').click();
    assert.notEqual(await el('#caption').textContent(), before);
    await el('#takeover').click();
    await el('#hud').waitFor();
    assert.match(await el('#station').textContent(), /FREE FLIGHT/);
    assert.deepEqual(errors, []);
    console.log('PASS', name, place);
  } catch (error) {
    console.error(name, errors);
    throw error;
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || 'chrome',
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    for (const school of schools) await check(browser, ...school);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
