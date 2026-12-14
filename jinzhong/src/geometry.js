// Coordinates in metres. x runs east, z south, +y is up. Local façades face +z.
function makeCampus(T) {
  const { sin, cos, PI, abs, sqrt, hypot, atan2, round, max, min, pow } = Math;
  const tau = PI * 2,
    rad = PI / 180,
    V = T.Vector3,
    M = T.Matrix4;
  let seed = 19262026;
  const rnd = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const R = (a, b) => a + (b - a) * rnd(),
    pick = (a) => a[Math.floor(rnd() * a.length)];
  const mix = (a, b, t) => a + (b - a) * t;
  const col = (c, k = 1) => {
    if (typeof c === 'string') c = parseInt(c, 16);
    return (
      min(255, round((c >> 16) * k)) * 65536 +
      min(255, round(((c >> 8) & 255) * k)) * 256 +
      min(255, round((c & 255) * k))
    );
  };
  const geo = {},
    batches = {},
    blockers = [],
    contact = [],
    lamps = [],
    labels = {},
    floors = [];
  let space = new M(),
    zone = '广场',
    geomID = 0;
  const K = {
    solid: 0,
    window: 1,
    lit: 2,
    leaf: 3,
    tile: 4,
    lawn: 5,
    lamp: 6,
    water: 7,
    road: 8,
    track: 9,
    flag: 10,
    gold: 11,
    stone: 12,
    wood: 13,
    ball: 14,
    roof: 15,
    brick: 16,
    distant: 17,
    pond: 18,
    net: 19,
  };
  const ivory = 0xffefd1,
    cream = 0xeac998,
    concrete = 0xd2c2af,
    pale = 0xe6dfd2,
    brick = 0xc26640,
    redWall = 0xad4631,
    metal = 0x475764,
    dark = 0x293542,
    trim = 0xfaf6e5,
    glass = 0x388995,
    shadow = 0x32464c,
    rail = 0x99a9ad,
    slate = 0x53616c,
    gold = 0xffbd42;
  function define(k, g) {
    geo[k] = g;
    return k;
  }
  define('box', new T.BoxGeometry(1, 1, 1));
  for (let n of [5, 8, 12, 24, 48, 96]) define('c' + n, new T.CylinderGeometry(1, 1, 1, n));
  define('tip', new T.CylinderGeometry(0.015, 1, 1, 6));
  define('bud', new T.IcosahedronGeometry(1, 0));
  define('crown', new T.IcosahedronGeometry(1, 1));
  define('orb', new T.SphereGeometry(1, 12, 8));
  function group(x, y, z, a, fn) {
    const old = space;
    space = old.clone().multiply(new M().makeRotationY(a).setPosition(x, y, z));
    fn();
    space = old;
  }
  function xyz(x, y, z) {
    return new V(x, y, z).applyMatrix4(space);
  }
  function put(g, c, k, m) {
    let mat = space.clone().multiply(m);
    let bin = geo[g].userData.bin || g;
    (batches[bin] ??= []).push([g, zone, c, k, mat.elements]);
  }
  function item(g, x, y, z, w, h, d, c, k = 0, a = 0, ax = 0, az = 0) {
    const m = new M()
      .makeRotationFromEuler(new T.Euler(ax, a, az, 'YXZ'))
      .scale(new V(w, h, d))
      .setPosition(x, y, z);
    put(g, c, k, m);
  }
  function box(x, y, z, w, h, d, c, k = 0, a = 0, ax = 0, az = 0) {
    item('box', x, y, z, w, h, d, c, k, a, ax, az);
  }
  function cyl(x, y, z, r, h, c, n = 12, k = 0) {
    item('c' + n, x, y, z, r, h, r, c, k);
  }
  function ball(x, y, z, r, h, d, c, k = 0, g = 'crown') {
    item(g, x, y, z, r, h, d, c, k, rnd() * tau);
  }
  function beam(a, b, w, d, c, k = 0, g = 'box') {
    const v = new V(...b).sub(new V(...a)),
      l = v.length();
    if (l < 0.001) return;
    const q = new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), v.normalize());
    put(g, c, k, new M().compose(new V(...a).lerp(new V(...b), 0.5), q, new V(w, l, d)));
  }
  function rod(a, b, r, c, k = 0, n = 8) {
    beam(a, b, r, r, c, k, 'c' + n);
  }
  function seg(x, z, X, Z, w, y, h, c, k = 0) {
    box((x + X) / 2, y, (z + Z) / 2, hypot(x - X, z - Z) + 0.01, h, w, c, k, atan2(z - Z, X - x));
  }
  function shape(p, indices, color, k = 0) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p.flat(), 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.userData.bin = 'unique';
    put(define('_' + geomID++, g), color, k, new M());
  }
  function ring(x, z, r1, r2, y, c, k = 0, a0 = 0, a1 = tau, n = 96) {
    let p = [],
      i = [];
    for (let j = 0; j <= n; j++) {
      let a = mix(a0, a1, j / n);
      for (let r of [r1, r2]) p.push([x + r * sin(a), y, z - r * cos(a)]);
      let m = j * 2;
      if (j) i.push(m - 2, m, m - 1, m - 1, m, m + 1);
    }
    shape(p, i, c, k);
  }
  function solid(x, z, w, d, a = 0, low = -0.5, high = 99) {
    let p = xyz(x, 0, z),
      e = space.elements;
    blockers.push([p.x, p.z, w / 2, d / 2, a + atan2(e[8], e[0]), low + p.y, high + p.y]);
  }
  function ao(x, z, w, d, alpha = 0.45, blur = 1.4, a = 0) {
    let p = xyz(x, 0, z),
      e = space.elements;
    contact.push([p.x, p.z, w, d, alpha, blur, a + atan2(e[8], e[0])]);
  }
  function floor(x, z, w, d, height, dh = 0) {
    let p = xyz(x, 0, z),
      e = space.elements;
    floors.push([p.x, p.z, w / 2, d / 2, atan2(e[8], e[0]), height + p.y, dh]);
  }
  function lamp(x, y, z, size = 1, tone = 0) {
    let p = xyz(x, y, z);
    lamps.push([p.x, p.y, p.z, size, tone]);
  }
  function glyph(ch) {
    if (geo['字' + ch]) return '字' + ch;
    const path = new T.ShapePath();
    for (let contour of GLYPHS[ch]) {
      path.moveTo(...contour[0]);
      for (let p of contour.slice(1)) path.lineTo(...p);
      path.currentPath.closePath();
    }
    const g = new T.ExtrudeGeometry(path.toShapes(false), {
      bevelEnabled: false,
      depth: 1,
      steps: 1,
      curveSegments: 3,
    });
    return define('字' + ch, g);
  }
  function sign(s, x, y, z, size, gap, c = gold, vertical = false, k = K.gold) {
    [...s].forEach((ch, i) => {
      const dx = (i - (s.length - 1) / 2) * gap;
      if (GLYPHS[ch])
        item(
          glyph(ch),
          x + (vertical ? 0 : dx),
          y - (vertical ? dx : 0),
          z,
          size,
          size,
          size * 0.047,
          c,
          k,
        );
    });
  }
  function circRoof(x, y, z, w, d, rise, c) {
    const p = [],
      i = [],
      n = 36;
    for (let j = 0; j <= n; j++) {
      const f = (j / n) * 2 - 1,
        xx = x + (f * w) / 2,
        yy = y + rise * f * f;
      for (let [h, hz] of [
        [0, -1],
        [0, 1],
        [-0.48, 1],
        [-0.48, -1],
        [0, -1],
      ])
        p.push([xx, yy + h, z + (hz * d) / 2]);
      if (j)
        for (let q = 0; q < 4; q++) {
          let a = j * 5 + q;
          i.push(a - 5, a - 4, a, a, a - 4, a + 1);
        }
      if (j % 2 === 0) box(xx, yy + 0.04, z, 0.105, 0.14, d + 0.06, trim);
    }
    shape(p, i, c, K.roof);
    for (let side of [-1, 1])
      for (let j = 0; j < n; j++) {
        let u = (j / n) * 2 - 1,
          v = ((j + 1) / n) * 2 - 1;
        const f = (t) => [x + (t * w) / 2, y + rise * t * t - 0.26, z + (side * d) / 2];
        beam(f(u), f(v), 0.23, 0.49, ivory);
        rod(f(u), f(v), 0.067, 0xffde92, K.lamp);
      }
  }
  // Ornament and architecture are generated separately, with a fixed seed for repeatable exports.
  buildArchitecture();
  buildSports();
  buildLandscape();
  return { geo, batches, blockers, contact, lamps, floors, K };
  // Remaining functions use the helpers above, no network or external scene data.

  /*BUILD_PARTS*/
}
