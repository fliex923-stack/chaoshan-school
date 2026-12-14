const fs = require('fs'),
  path = require('path'),
  launch = require('./browser.cjs');
const { once } = require('events'),
  { spawn, execFileSync } = require('child_process');
process.chdir(__dirname);
function ffmpeg() {
  if (process.env.FFMPEG) return process.env.FFMPEG;
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return 'ffmpeg';
  } catch {
    return execFileSync(process.env.PYTHON || 'python3', [
      '-c',
      'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())',
    ])
      .toString()
      .trim();
  }
}
(async () => {
  const test = process.argv.includes('--proof'),
    portrait = process.argv.includes('--portrait'),
    fps = 30;
  const { browser, page, errors } = await launch(
    ...(portrait ? (test ? [540, 960] : [1440, 2560]) : test ? [1280, 720] : [2560, 1440]),
  );
  try {
    if (errors.length) throw Error(errors.toString());
    await page.addScriptTag({ path: portrait ? 'src/portrait.js' : 'src/film.js' });
    await page.evaluate(
      ([d, isTall]) => (isTall ? preparePortrait(d) : prepareFilm(d)),
      [fs.readFileSync('src/lib/LXGWWenKai-500.woff').toString('base64'), portrait],
    );
    const count = portrait ? 8 : await page.evaluate(() => SHOTS.length);
    if (!portrait && count !== 14) throw Error('Adjust film length and score to match tour');
    const image = async (i, f, caption, quality) =>
      Buffer.from(await page.evaluate((v) => window.filmFrame(...v), [i, f, caption, quality]), 'base64');
    if (test) {
      for (let i = 0; i < count; i++)
        fs.writeFileSync(
          (portrait ? 'checks/port' : 'checks/still') + i + '.jpg',
          await image(i, 0.51, true, 0.942),
        );
      if (errors.length) throw Error(errors.toString());
      return;
    }
    const filename = portrait
        ? 'release/05 手机竖版 · 金中百年.mp4'
        : 'release/01 金中百年 · 潮州市金山中学.mp4',
      tmp = portrait ? 'checks/tall.mp4' : 'checks/movie.mp4';
    const encoder = spawn(
      ffmpeg(),
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-c:v',
        'mjpeg',
        '-i',
        'pipe:0',
        '-i',
        portrait ? 'checks/short.wav' : 'checks/score.wav',
        '-vf',
        'scale=' +
          (portrait ? '1080:1920' : '1920:1080') +
          ':flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-c:v',
        'libx264',
        '-threads',
        '5',
        '-crf',
        '16',
        '-preset',
        'fast',
        '-profile:v',
        'high',
        '-level:v',
        '4.1',
        '-c:a',
        'aac',
        '-b:a',
        '224k',
        '-movflags',
        '+faststart',
        '-metadata',
        'title=金中百年 · 潮州市金山中学',
        '-metadata',
        'comment=东山路校园三维艺术重构 | 1926–2026',
        tmp,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
    const done = once(encoder, 'exit');
    const start = Date.now();
    for (let i = 0; i < count; i++) {
      const frames = fps * 6;
      for (let j = 0; j < frames; j++) {
        const buf = await image(i, j / frames, true, 0.951);
        if (buf.length < 3500 || errors.length)
          throw Error('Bad frame ' + i + '/' + j + ' ' + errors.join('\n'));
        if (!encoder.stdin.write(buf)) await once(encoder.stdin, 'drain');
      }
      console.log(
        new Date().toISOString(),
        (i + 1) * frames,
        'of',
        count * frames,
        'frames ·',
        Math.round((Date.now() - start) / 1000),
        's',
      );
      if (!portrait && [0, 1, 2, 6, 10, 11, 12, 13].includes(i)) {
        fs.mkdirSync('release/04 校园剧照', { recursive: true });
        let name = await page.evaluate((i) => SHOTS[i][0], i);
        fs.writeFileSync(
          'release/04 校园剧照/' + String(i + 1).padStart(2, '0') + ' ' + name + '.jpg',
          await image(i, 0.55, false, 0.97),
        );
      }
    }
    encoder.stdin.end();
    const [code] = await done;
    if (code !== 0) throw Error('Encoder error ' + code);
    fs.copyFileSync(tmp, filename);
    console.log('Saved', filename);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
