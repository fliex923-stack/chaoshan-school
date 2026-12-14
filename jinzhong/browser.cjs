const { chromium } = require('playwright'),
  path = require('path');
const { pathToFileURL } = require('url');
async function launch(w, h, url, args = []) {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling', ...args],
  });
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    offline: true,
    deviceScaleFactor: 1,
  });
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.stack?.slice(0, 1500));
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.warn(msg.text().slice(0, 1800));
      errors.push(msg.text().slice(0, 400));
    }
  });
  await page.goto(
    pathToFileURL(path.resolve(url || 'release/02 双击漫游 · 潮州市金山中学.html')).href + '?capture=1',
  );
  console.log(
    await page.evaluate(() => {
      const gl = document.querySelector('#world').getContext('webgl2');
      return gl
        ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
        : 'no gl';
    }),
  );
  return { browser, page, errors };
}
module.exports = launch;
