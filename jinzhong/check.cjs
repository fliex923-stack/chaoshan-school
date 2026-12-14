// Offline acceptance check. Pass a standalone HTML file as the first argument to test a copied build.
const { chromium } = require('playwright'),
  path = require('path'),
  fs = require('fs'),
  { pathToFileURL } = require('url'),
  assert = require('node:assert/strict');
const src = pathToFileURL(
  path.resolve(process.argv[2] || 'release/02 双击漫游 · 潮州市金山中学.html'),
).href;
(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader'],
  });
  const folder = process.argv[3] || 'checks/web';
  fs.mkdirSync(folder, { recursive: true });
  const errors = [],
    net = [],
    report = { sites: [], actions: [] };
  try {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 1440, height: 864 },
      deviceScaleFactor: 1,
    });
    p.setDefaultTimeout(6500);
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.stack?.slice(0, 500));
    });
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) net.push(r.url());
    });
    p.on('console', (m) => {
      if (m.type() === 'error') {
        console.error(m.text().slice(0, 700));
        errors.push(m.text().slice(0, 600));
      }
    });
    const click = (id) => p.locator('#' + id).click(),
      loc = () => p.evaluate(() => game.camera.position.toArray());
    const shot = async (name) => {
      await p.waitForTimeout(450);
      await p.screenshot({ path: folder + '/' + name + '.jpg', quality: 90 });
    };
    await p.goto(src);
    await p.waitForSelector('#load', { state: 'hidden' });
    await shot('cover');
    await click('enter');
    await shot('walk');
    const start = await loc();
    await p.keyboard.down('w');
    await p.waitForTimeout(640);
    await p.keyboard.up('w');
    const end = await loc();
    assert.ok(Math.hypot(start[2] - end[2], start[0] - end[0]) > 0.68);
    const yaw = await p.evaluate(() => game.camera.rotation.y);
    await p.mouse.move(820, 450);
    await p.mouse.down();
    await p.mouse.move(600, 451, { steps: 5 });
    await p.mouse.up();
    assert.notEqual(yaw, await p.evaluate(() => game.camera.rotation.y));
    report.actions.push('walk + drag');
    await click('fly');
    await p.keyboard.down('e');
    await p.waitForTimeout(382);
    await p.keyboard.up('e');
    assert.ok((await loc())[1] > 6);
    await p.keyboard.press('f');
    assert.ok((await loc())[1] < 3);
    report.actions.push('fly + land');
    await click('location');
    await shot('map');
    await p.keyboard.press('Escape');
    for (let i = 0; i < 12; i++) {
      await click('location');
      const b = p.locator('#places button').nth(i);
      const title = (await b.innerText()).replaceAll('\n', '');
      await b.click();
      await p.waitForSelector('dialog[open]', { state: 'detached' });
      const point = await loc(),
        hint = await p.locator('#station').innerText();
      console.log(i, title, point, hint);
      report.sites.push({ title, point, hint });
      if (i === 1 || i === 3 || i === 8 || i === 5 || i === 9 || i === 10 || i === 11)
        await shot('place' + i);
    }
    await p.keyboard.press('r');
    await p.keyboard.press('l');
    await click('light');
    assert.equal(await p.locator('#light').innerText(), '夜景');
    await shot('night');
    await p.keyboard.press('h');
    assert.ok(await p.locator('#hud').isHidden());
    await click('show');
    const save = p.waitForEvent('download');
    await click('photo');
    const img = await save;
    assert.ok(fs.statSync(await img.path()).size > 24000);
    report.actions.push('light + hide + photo');
    await click('sweep');
    await p.waitForTimeout(880);
    assert.equal(await p.locator('#tourbar').isVisible(), true);
    const sound = await p.evaluate(() => ({
      t: music.currentTime,
      d: music.duration,
      pause: music.paused,
    }));
    console.log(sound);
    assert.ok(sound.t > 0.05 && sound.d > 83 && !sound.pause);
    await click('pause');
    await click('next');
    assert.ok((await p.locator('#caption').innerText()).includes('金山中学'));
    await click('pause');
    await p.locator('#progress').evaluate((el) => {
      el.value = '68.4';
      el.dispatchEvent(new Event('input'));
    });
    await shot('nightTour');
    assert.ok((await p.locator('#caption').innerText()).includes('田径场'));
    await click('takeover');
    await click('info');
    await shot('help');
    await p.keyboard.press('Escape');
    await click('brand');
    assert.ok(await p.locator('#enter').isVisible());
    report.actions.push('sound + tour + seek + pause + resume + exit');
    await p.setViewportSize({ width: 390, height: 844 });
    await shot('narrow');
    await click('enter');
    await click('location');
    await shot('smallmap');
    await p.keyboard.press('Escape');
    await click('brand');
    await p.setViewportSize({ width: 1024, height: 650 });
    await click('auto');
    await p.locator('#progress').evaluate((el) => {
      el.value = '83.65';
      el.dispatchEvent(new Event('input'));
    });
    await p.waitForSelector('#hud', { state: 'visible' });
    assert.ok(await p.locator('#tourbar').isHidden());
    report.actions.push('small layout + tour end');
    assert.deepEqual(errors, []);
    assert.deepEqual(net, []);
    console.log('PASS', report.actions);
  } finally {
    fs.writeFileSync(folder + '/result.json', JSON.stringify({ ...report, errors, net }, null, 2));
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
