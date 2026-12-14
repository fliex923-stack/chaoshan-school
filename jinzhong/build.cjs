const fs = require('fs'),
  path = require('path');
process.chdir(__dirname);
const read = (f) => fs.readFileSync(f, 'utf8');
const dest = 'release',
  lib = 'src/lib/';
fs.mkdirSync(dest, { recursive: true });
fs.mkdirSync('checks', { recursive: true });
// Inject the three builders into the shared geometry scope at build time.
const parts = ['architecture', 'sports', 'landscape'].map((n) => read('src/' + n + '.js')).join('\n');
const model =
  read('src/glyphs.js') + '\n' + read('src/geometry.js').replace('/*BUILD_PARTS*/', () => parts);
const three = read(lib + 'three.min.js');
if (process.argv.includes('--mesh')) {
  const T = require('./' + lib + 'three.min.js');
  const a = Function('T', model + '\nreturn makeCampus(T)')(T);
  const vertices = {},
    objects = {};
  let tr = 0,
    n = 0;
  const compact = (v) => Array.from(v, (x) => +x.toFixed(5));
  for (let [id, g] of Object.entries(a.geo))
    vertices[id] = [
      compact(g.attributes.position.array),
      g.index ? [...g.index.array] : Array.from({ length: g.attributes.position.count }, (_, i) => i),
    ];
  for (let batch of Object.values(a.batches))
    for (let [id, zone, c, k, m] of batch) {
      if (!m.every(Number.isFinite)) throw Error(zone + ' invalid transform');
      ((objects[zone] ??= {})[id] ??= []).push([c, k, compact(m)]);
      tr += vertices[id][1].length / 3;
      n++;
    }
  console.log({
    parts: n,
    triangles: tr,
    zones: Object.keys(objects).length,
    types: Object.keys(vertices).length,
    blockers: a.blockers.length,
    lights: a.lamps.length,
  });
  fs.writeFileSync(
    'checks/model.json',
    JSON.stringify({
      vertices,
      objects,
      kinds: a.K,
      lights: a.lamps,
      shots: Function(read('src/tour.js') + ';return SHOTS')(),
    }),
  );
  fs.writeFileSync('checks/locations.json', JSON.stringify({ blocks: a.blockers, floors: a.floors }));
}
if (fs.existsSync('src/index.html')) {
  let html = read('src/index.html')
    .replace('/*SCORE*/', () =>
      fs
        .readFileSync(fs.existsSync('checks/score.mp3') ? 'checks/score.mp3' : 'assets/score.mp3')
        .toString('base64'),
    )
    .replace('/*WENKAI*/', () => fs.readFileSync(lib + 'LXGWWenKai-500.woff').toString('base64'));
  const license =
    read('LICENSE') + '\n' + read(lib + 'THREE_LICENSE.txt') +
    '\nCopyright 2021-2025 LXGW (https://github.com/lxgw/LxgwWenKai)\nCopyright 2020 The Klee Project Authors (https://github.com/fontworks-fonts/Klee)\n' +
    read(lib + 'OFL.txt');
  const src =
    three +
    '\n;\n' +
    model +
    '\n' +
    ['life', 'render', 'tour', 'app'].map((n) => read('src/' + n + '.js')).join('\n');
  html = html.replace(
    '<!--CODE-->',
    () =>
      '<!--\n' + license + '\n-->\n<script>\n' + src.replace(/<\/script/gi, '<\\/script') + '\n</script>',
  );
  fs.writeFileSync(dest + '/02 双击漫游 · 潮州市金山中学.html', html);
  console.log('Offline HTML', Buffer.byteLength(html));
}
