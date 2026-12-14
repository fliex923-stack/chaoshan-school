function buildLandscape() {
  const green = 0x76a454,
    hedge = 0x4d8136,
    trunk = 0x805035,
    walk = 0xdbcdb6,
    granite = 0xb9aaaa;
  const canopy = [0x44854c, 0x649a49, 0x3f7948, 0x528f51, 0x7aa34a, 0x378058, 0x6b9043];
  function pine(x, z, h = 8, dense = false, bloom = 0) {
    let b = pick(canopy),
      f = h / 8,
      rr = R(0.84, 1.2);
    if (abs(x + 145) < 14 && abs(z - 145) < 46) return;
    if (x < -42 && x > -140 && z > 18 && z < 53) return;
    if (x > 35 && x < 99 && z < -82 && z > -127) return;
    if (x > -26 && x < 24 && z > -18 && z < 28) return;
    if (x > -63 && x < 65 && z < -77 && z > -173) return;
    if (x > -45 && x < -31 && z >= 95 && z <= 160) x = -39;
    if (
      z > 75 &&
      z < 343 &&
      x > 74 &&
      blockers.some(
        ([X, Z, w, d, a]) =>
          w > 3 &&
          d > 3 &&
          abs((x - X) * cos(a) - (z - Z) * sin(a)) < w + 2 &&
          abs((x - X) * sin(a) + (z - Z) * cos(a)) < d + 2,
      )
    )
      return;
    if (!dense) {
      cyl(x, h * 0.36, z, h * 0.023, h * 0.72, trunk, 8, K.wood);
      ao(x, z, h * 0.58, h * 0.58, 0.43, f * 2);
      solid(x, z, h * 0.044, h * 0.044);
      for (let i = 0; i < 3; i++) {
        let a = (tau * i) / 3 + 0.2;
        rod(
          [x, h * 0.37, z],
          [x + sin(a) * 1.71 * f, h * 0.69, z + cos(a) * 1.71 * f],
          f * 0.115,
          trunk,
          K.wood,
          5,
        );
      }
    } else cyl(x, h * 0.3, z, h * 0.025, h * 0.6, trunk, 5);
    let n = dense ? 5 : 11;
    for (let i = 0; i < n; i++) {
      let a = i * 2.4,
        fi = i / n,
        r = fi === 0 ? 0 : (0.1 + 0.17 * fi) * h * rr,
        sz = f * R(1.35, 2.05);
      let x1 = x + sin(a) * r,
        z1 = z + cos(a) * r,
        y = h * (0.925 - 0.239 * fi) + R(-0.45, 0.45);
      ball(
        x1,
        y,
        z1,
        sz * 1.17,
        sz * R(0.8, 1.2),
        sz,
        bloom && rnd() > 0.38 ? col(bloom, R(0.78, 1.12)) : col(b, R(1 - fi * 0.25, 1.2 - fi * 0.17)),
        K.leaf,
        dense ? 'bud' : i % 4 === 0 ? 'crown' : 'bud',
      );
      if (!dense && i > 0) {
        for (let q = 0; q < 5; q++) {
          let u = a + R(-1.29, 1.29),
            dy = R(-0.6, 0.8),
            size = R(0.26, 0.61) * sz;
          ball(
            x1 + cos(u) * sz * 0.96,
            y + dy * sz,
            z1 + sin(u) * sz * 0.96,
            size * 1.3,
            size * 0.9,
            size * 1.11,
            col(bloom && rnd() < 0.46 ? bloom : b, R(0.94, 1.24) + dy * 0.12),
            K.leaf,
            'bud',
          );
        }
      }
      if (!dense && i % 2 === 1)
        ball(
          x1 + sin(a) * sz * 0.94,
          y - 0.54,
          z1 + cos(a) * sz * 0.95,
          0.65 * sz,
          0.55 * sz,
          0.63 * sz,
          col(b, R(0.87, 1.21)),
          K.leaf,
          'bud',
        );
    }
  }
  // Each curved frond has a raised spine, notched edges and a downward bend.
  function frond(j) {
    const name = '棕叶' + j;
    if (geo[name]) return name;
    let p = [],
      ix = [];
    for (let i = 0; i <= 16; i++) {
      let t = i / 16,
        span = sin(PI * pow(t, 0.74)) * 0.197 * (i % 2 ? 0.68 : 1),
        y = sin(PI * t) * 0.34 + t * (j === 0 ? 0.46 : j === 1 ? -0.08 : -0.58);
      p.push(-span, y - span * 0.67, t, 0, y, t, span, y - span * 0.67, t);
      let n = i * 3;
      if (i) ix.push(n - 3, n, n - 2, n - 2, n, n + 1, n - 2, n + 1, n - 1, n - 1, n + 1, n + 2);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    return define(name, g);
  }
  function palm(x, z, h = 9, size = 3.29) {
    let trunkSize = h > 4 ? 0.225 : 0.185;
    cyl(x, h / 2, z, trunkSize, h, 0x99714b, 12, K.wood);
    solid(x, z, trunkSize * 2, trunkSize * 2);
    ao(x, z, size, size, 0.42, size * 0.41);
    if (h > 4)
      for (let i = 0; i < 14; i++)
        cyl(x, h * (0.14 + i * 0.061), z, trunkSize + 0.023, 0.092, 0x694932, 8);
    ball(x, h - 0.15, z, 0.5, 0.66, 0.5, 0x564122);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 8; i++) {
        let a = (i * tau) / 8 + j * 0.4 + R(-0.1, 0.1),
          s = size * R(0.84, 1.19) * (j === 0 ? 0.78 : 1);
        item(
          frond(j),
          x,
          h + 0.075 * (1 - j),
          z,
          s,
          s,
          s,
          col([0x7dae35, 0x4a9239, 0x256f3d][j], R(0.91, 1.16)),
          K.leaf,
          a,
        );
      }
  }
  function planter(x, z, w = 3, d = 3) {
    box(x, 0.28, z, w, 0.53, d, 0x97796a, K.stone);
    box(x, 0.55, z, w + 0.16, 0.07, d + 0.16, ivory);
    box(x, 0.64, z, w - 0.21, 0.19, d - 0.21, hedge, K.leaf);
    ao(x, z, w, d, 0.51, 0.8);
    solid(x, z, w, d);
  }
  function bench(x, z, a) {
    group(x, 0, z, a, () => {
      for (let j = -2; j <= 2; j++) box(0, 0.56, j * 0.118, 2.27, 0.088, 0.101, 0xa96535, K.wood);
      for (let j = 0; j < 3; j++)
        box(0, 0.75 + 0.14 * j, -0.21 - 0.043 * j, 2.25, 0.108, 0.086, 0xb36e3d, K.wood);
      for (let s of [-1, 1]) {
        box(0.85 * s, 0.32, 0, 0.12, 0.5, 0.59, metal);
        rod([0.85 * s, 0.3, -0.12], [0.85 * s, 1.09, -0.3], 0.05, metal);
      }
      solid(0, 0, 2.25, 0.63);
      ao(0, 0, 2.29, 0.87, 0.63, 0.4);
    });
  }
  function light(x, z, h = 4.36) {
    cyl(x, h / 2, z, 0.066, h, metal, 8);
    cyl(x, 0.42, z, 0.163, 0.83, slate, 8);
    cyl(x, h + 0.17, z, 0.228, 0.48, 0xffe6b2, 8, K.lamp);
    cyl(x, h + 0.46, z, 0.34, 0.1, metal, 8);
    lamp(x, h + 0.2, z, 1);
    solid(x, z, 0.18, 0.18);
  }
  function tower() {
    zone = '10 · 校门标志塔';
    group(-158, 0, -34, -PI * 0.689, () => {
      cyl(0, 0.28, 0, 7.9, 0.54, granite, 48, K.stone);
      cyl(0, 0.56, 0, 7.33, 0.19, hedge, 48, K.leaf);
      cyl(0, 0.74, 0, 4.68, 0.33, concrete, 24, K.stone);
      solid(0, 0, 7.54, 7.54);
      ao(0, 0, 9, 9, 0.88, 3);
      box(0, 13.73, 0, 5.54, 25.68, 5.54, 0x563739, K.stone);
      for (let j = 0; j < 4; j++)
        group(0, 0, 0, (j * PI) / 2, () => {
          for (let i = 0; i < 7; i++) {
            const d = 3.71 - i * 0.123;
            box(0, 1.28 + i * 0.94, d - 0.52, 2 * d, 0.82, 1, col(0xbcb6a6, R(0.83, 1.05)), K.stone);
            box(0, 1.73 + i * 0.94, d - 0.61, 2 * d, 0.13, 0.98, 0x5d4740);
          }
          box(0, 15.6, 2.815, 4.32, 12.8, 0.18, 0x4d3436, K.stone);
          box(0, 24.48, 2.816, 4.4, 3.97, 0.185, 0x493538, K.stone);
          for (let i of [7.63, 8.39, 21.86, 22.29, 26.55]) box(0, i, 2.872, 4.54, 0.17, 0.26, metal);
          box(0, 26.81, 2.89, 5.56, 0.28, 0.21, cream);
          sign('金山中学', 0, 15.55, 2.993, 1.986, 3.06, 0xffca54, true);
          // Circular mountain motif, drawn afresh.
          item('c48', 0, 24.5, 2.97, 1.34, 0.126, 1.34, gold, K.gold, 0, PI / 2);
          item('c48', 0, 24.5, 3.05, 1.19, 0.082, 1.19, 0x773e30, K.solid, 0, PI / 2);
          shape(
            [
              [-1, 24.2, 3.14],
              [-0.59, 24.71, 3.14],
              [-0.33, 24.47, 3.14],
              [0.08, 25.28, 3.14],
              [0.86, 24.19, 3.14],
            ],
            [0, 1, 2, 0, 2, 4, 2, 3, 4],
            gold,
            K.gold,
          );
          box(0, 23.92, 3.18, 1.46, 0.092, 0.087, gold, K.gold);
          for (let i = 0; i < 3; i++) {
            const p = [
              [3.37, 0.84, 3.37],
              [2.52, 8.41, 2.52],
              [2.52, 26.74, 2.52],
              [2.63, 30.46, 2.63],
            ];
            beam(
              p[i],
              p[i + 1],
              i === 2 ? 0.49 : 0.94,
              i === 2 ? 0.49 : 0.94,
              0xd5c9b7,
              K.stone,
              i === 2 ? 'tip' : 'box',
            );
          }
          lamp(0, 1.04, 4.22, 1.29);
          lamp(0, 24.5, 3.2, 0.55);
          for (let s of [-1, 1])
            rod([s * 2.17, 8.8, 2.92], [s * 2.17, 26.5, 2.92], 0.045, 0xfac987, K.lamp);
        });
      for (let i = 0; i < 36; i++) {
        let a = (i * tau) / 36;
        ball(
          6.8 * sin(a),
          0.9,
          6.8 * cos(a),
          0.83,
          0.46,
          0.73,
          pick([0xeb6a4a, 0xefbe49, 0x739639]),
          K.leaf,
          'bud',
        );
      }
    });
    group(-169, 0, 12, -1.66, () => {
      box(0, 2.16, 0, 23.8, 4.18, 1.68, 0xb79477, K.stone);
      solid(0, 0, 24, 2);
      ao(0, 0, 24, 3);
      box(0, 2.12, 0.847, 21.38, 3.22, 0.14, 0x894536, K.stone);
      sign('潮州市金山中学', 0, 2.19, 0.962, 1.54, 2.51, 0xffdc8e);
      for (let i = -3; i <= 3; i++) lamp(3.23 * i, 0.73, 1.21, 0.84);
    });
    group(-164, 0, -7, -Math.PI / 2, () => {
      for (let side of [-1, 1]) {
        box(side * 11, 1.1, 0, 8.1, 0.57, 0.62, granite, K.stone);
        for (let j = 0; j < 23; j++) box(side * (7 + j * 0.36), 1.13, 0, 0.062, 2.14, 0.1, metal);
        for (let j of [7, 15]) {
          box(side * j, 1.41, 0, 0.85, 2.8, 0.87, cream, K.stone);
          cyl(side * j, 2.91, 0, 0.34, 0.22, ivory, 12, K.lamp);
          lamp(side * j, 3.07, 0, 0.56);
        }
        solid(side * 11, 0, 8.45, 0.8);
      }
    });
    for (let i = -4; i <= 4; i++) {
      let x = -159 + i * 0.25,
        z = -27 + i * 2.26;
      let c = [0xf25c42, 0xf2b82f, 0x29a4bb, 0xe36790][(i + 4) % 4];
      cyl(x, 3.52, z, 0.044, 7.08, metal, 8);
      shape(
        [
          [x, 7, z],
          [x + 1.17, 6.69, z + 0.3],
          [x + 1.27, 4.72, z + 0.33],
          [x, 5, z],
        ],
        [0, 1, 2, 2, 3, 0],
        c,
      );
    }
  }
  function flag() {
    // Both stars and cloth use the same vertex displacement in the viewer.
    cyl(0, 0.19, -23, 3.9, 0.28, 0xb47567, 12, K.stone);
    for (let i = 0; i < 3; i++)
      box(0, 0.33 + i * 0.183, -23, 6.5 - 0.59 * i, 0.188, 4 - 0.5 * i, 0xa26557, K.stone);
    cyl(0, 9.6, -23, 0.087, 18.4, 0xd2d2cb, 12);
    ball(0, 18.83, -23, 0.18, 0.18, 0.18, gold, K.gold);
    solid(0, -23, 6.3, 3.9);
    ao(0, -23, 5, 4);
    let p = [],
      ii = [];
    for (let i = 0; i <= 36; i++) {
      let x = (i / 36) * 4.5;
      p.push([x, 18.54, -23], [x, 15.54, -23]);
      if (i) {
        let n = i * 2;
        ii.push(n - 2, n - 1, n, n - 1, n + 1, n);
      }
    }
    shape(p, ii, 0xee201c, K.flag);
    for (let [x, y, r, a] of [
      [0.75, 0.75, 0.45, 0],
      [1.5, 0.15, 0.15, -2.245],
      [1.8, 0.45, 0.15, -1.85],
      [1.8, 0.9, 0.15, -1.43],
      [1.5, 1.2, 0.15, -1.03],
    ]) {
      for (let s of [-1, 1]) {
        const p = [[x, 18.54 - y, -23 + s * 0.012]],
          ix = [];
        for (let n = 0; n < 10; n++) {
          let u = a + (tau * n) / 10,
            d = r * (n % 2 ? 0.382 : 1);
          p.push([x + sin(u) * d, 18.54 - y + cos(u) * d, -23 + s * 0.012]);
          ix.push(0, n + 1, ((n + 1) % 10) + 1);
        }
        shape(p, ix, 0xffda3e, K.flag);
      }
    }
  }
  function square() {
    zone = '11 · 中心广场';
    ring(0, 0, 0, 94, 0.076, walk, K.tile, -PI * 0.49, PI * 0.49, 120);
    for (let n = 0; n < 23; n++) {
      let a = (n - 11) * 0.129;
      seg(43 * sin(a), -43 * cos(a), 93 * sin(a), -93 * cos(a), 1.9, 0.09, 0.018, 0xd9b36e, K.tile);
    }
    for (let r of [41.3, 48, 63, 78, 91]) ring(0, 0, r, r + 1.14, 0.112, 0xe2bd7a, K.stone, -1.52, 1.52);
    for (let r of [29, 31, 39, 42]) ring(0, 0, r, r + 0.45, 0.119, 0xae8e72, K.stone, -1.48, 1.48);
    for (let i of [-1, 1])
      for (let j = 1; j <= 3; j++) {
        const a = i * 0.395 * j;
        let verts = [[i * 4, 0.135, -4]],
          ix = [];
        for (let n = 0; n <= 30; n++) {
          let u = n / 30;
          verts.push(
            [(i * 3 + 25 * sin(a)) * u + i * 4 * (1 - u), 0.135, -4 - (25 * cos(a) - 1) * u],
            [
              i * 4 * (1 - u) + (i * 3 + 25 * sin(a)) * u + sin(PI * u) * 6 * cos(a),
              0.135,
              -4 - (25 * cos(a) - 1) * u + sin(PI * u) * 6 * sin(a),
            ],
          );
          if (n) {
            let k = n * 2;
            ix.push(k - 1, k, k + 1, k, k + 1, k + 2);
          }
        }
        shape(verts, ix, 0xb97455, K.stone);
      }
    box(0, 0.079, 5, 10, 0.087, 51, 0xaa7767, K.tile);
    for (let i of [-1, 1]) {
      for (let j = 0; j < 50; j++) {
        let z = -19 + j,
          fx = (t) => i * 3.99 * sin(t * 0.125);
        seg(fx(z), z, fx(z + 1), z + 1, 0.33, 0.135, 0.02, ivory);
      }
      for (let t of [-1, 1]) box(i * (5.3 + t * 0.22), 0.128, 5, 0.23, 0.018, 51, 0x94665a);
    }
    for (let b of [-0.735, 0, 0.735]) {
      ring(0, 0, 32, 40, 0.174, granite, K.stone, b - 0.31, b + 0.31, 48);
      ring(0, 0, 32.5, 39.5, 0.205, 0x49a8bd, K.water, b - 0.295, b + 0.295, 48);
      for (let j = 0; j < 13; j++) {
        let a = b - 0.28 + (0.56 * j) / 12,
          x = 36 * sin(a),
          z = -36 * cos(a);
        solid(x, z, 2.08, 7.1, -a);
        cyl(x, 0.253, z, 0.178, 0.2, ivory, 8);
        if (j % 3 === 0) lamp(x, 0.52, z, 0.55, 1);
      }
    }
    let letters = '勤奋活泼求实向上';
    for (let s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        let x = s * (16 + i * 7.17);
        group(x, 0, -6, 0, () => {
          planter(0, 0, 3.35, 3.21);
          box(0, 5.65, 0, 2.01, 10.57, 2.01, 0xc49c83, K.stone);
          for (let q = 0; q < 7; q++) box(0, 9.51 + q * 0.29, 0, 2.21, 0.172, 2.21, 0xe6c8ac, K.stone);
          for (let q = 0; q < 4; q++)
            group(0, 0, 0, (q * PI) / 2, () => {
              if (q !== 0 || i === 0)
                sign(
                  q === 0 ? (s < 0 ? '金' : '山') : letters[s < 0 ? 3 - i : i + 4],
                  0,
                  6.02,
                  1.028,
                  1.37,
                  1.5,
                  0xa72e1b,
                  false,
                  K.solid,
                );
              else item('c8', 0, 6.02, 1.017, 0.76, 0.144, 0.76, 0xd1a381, 0, 0, PI / 2);
              for (let y of [2.34, 8.02]) {
                for (let n = 0; n < 2; n++) {
                  let x = n === 0 ? -0.27 : 0.21;
                  item('c24', x, y + 0.37 * n, 1.017, 0.52, 0.147, 0.52, 0xd0ae90, 0, 0, PI / 2);
                  item('c24', x, y + 0.37 * n, 1.116, 0.36, 0.07, 0.36, 0xc7a084, 0, 0, PI / 2);
                }
              }
              lamp(0, 0.8, 1.25, 0.52);
            });
        });
      }
      for (let i = 0; i < 4; i++) {
        let x = s * (9.8 + i * 5.3);
        planter(x, -9, 2.89, 2.64);
        palm(x, -9, 1.71, 1.54);
      }
      for (let j = 0; j < 4; j++) {
        bench(s * (13 + j * 6.9), 9, PI);
        light(s * (9 + j * 11), -1.8);
      }
      for (let j = 0; j < 6; j++) {
        let a = s * (0.185 + j * 0.214),
          x = sin(a) * 60,
          z = -cos(a) * 60;
        light(x, z, 3.85);
        if (j > 0) bench(x * 1.048, z * 1.048, -a);
      }
      for (let j = 0; j < 4; j++) {
        let x = s * (14 + j * 5);
        planter(x, 22, 4.31, 3.58);
        palm(x, 22, 1.32, 1.78);
      }
      for (let j = 0; j < 4; j++) palm(s * (16.5 + 6.55 * j), -83 + j * 1.5, 9.9, 3.77);
    }
    for (let r of [52, 67, 81])
      for (let j = -10; j <= 10; j++) {
        const a = j * 0.13;
        if (abs(a) < 0.14 || (r === 81 && abs(a) < 0.68)) continue;
        const x = sin(a) * r,
          z = -cos(a) * r;
        if (r !== 81) {
          planter(x, z, 2.85, 2.82);
          if (r === 52) palm(x, z, 1.3, 1.65);
          else pine(x, z, R(4.3, 6.2));
        } else if (j % 2 === 0) light(x, z);
      }
    flag();
  }
  function lake() {
    zone = '12 · 湖畔花园';
    group(106, 0, 47, 0, () => {
      function edge(i, expand = 0) {
        let u = (tau * i) / 140,
          d = 1 + 0.135 * cos(3 * u + 0.2) + 0.082 * sin(4 * u) + 0.062 * sin(7 * u);
        return [sin(u) * (21 * d + expand), cos(u) * (30 * d + expand)];
      }
      const p = [[0, 0.295, 0]],
        ix = [];
      for (let i = 0; i <= 140; i++) {
        let [x, z] = edge(i);
        p.push([x, 0.295, z]);
        if (i) ix.push(0, i, i + 1);
        let [X, Z] = edge(i + 1);
        seg(x, z, X, Z, 1.02, 0.239, 0.47, ivory, K.stone);
        let [a, b] = edge(i, 2.1),
          [c, d] = edge(i + 1, 2.1);
        seg(a, b, c, d, 4.7, 0.107, 0.12, walk, K.tile);
        if (i % 5 === 1) {
          let [u, v] = edge(i, 5);
          if (i % 3 === 0) light(u, v);
          else if (i < 66 || i > 97) pine(u, v, R(5.2, 8.7), false, i % 7 === 0 ? 0xe7877c : 0);
        }
        if (i % 19 === 0) bench(a, b, atan2(-x, -z));
      }
      shape(p, ix, 0x499796, K.pond);
      for (let n = 0; n < 30; n++) {
        let [x, z] = edge((n * 140) / 30);
        solid(x * 0.49, z * 0.49, 5.6, hypot(x, z) - 0.76, atan2(x, z));
      }
      for (let i = 0; i < 96; i++) {
        let a = rnd() * tau,
          rr = R(0.23, 5.3);
        let x = 5 + sin(a) * rr,
          z = 4 + cos(a) * rr * 0.8;
        ball(
          x,
          0.44,
          z,
          R(0.38, 1.03),
          R(0.27, 1.2),
          R(0.41, 1.2),
          pick([0x948477, 0x777264, 0x685d54]),
          K.stone,
          'bud',
        );
      }
      for (let i = 0; i < 110; i++) {
        let j = R(0, 140),
          [x, z] = edge(j),
          r = R(0.74, 0.945);
        cyl(x * r, 0.322 + rnd() * 0.04, z * r, R(0.19, 0.47), 0.026, 0x599055, 12, K.leaf);
        if (i % 5 === 0) ball(x * r, 0.46, z * r, 0.19, 0.26, 0.18, 0xffafac, K.solid, 'bud');
      }
    });
  }
  function avenue(path, width, surface = 0x787573, edge = 0xc8bba6, trees = true) {
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [X, Z] = path[i],
        l = hypot(Z - z, X - x);
      let a = atan2(z - Z, X - x);
      group((x + X) / 2, 0, (z + Z) / 2, a, () => {
        box(0, 0.026, 0, l + 0.14, 0.052, width + 3.4, edge, K.tile);
        box(0, 0.05, 0, l + 0.18, 0.036, width, surface, K.road);
        cyl(-l / 2, 0.041, 0, width / 2, 0.053, surface, 24, K.road);
        for (let s of [-1, 1]) {
          box(0, 0.083, s * (width / 2 + 0.034), l, 0.117, 0.255, ivory);
          if (width > 9) box(0, 0.079, s * (width / 2 - 0.48), l, 0.015, 0.1, ivory);
          if (trees)
            for (let j = 0, n = round(l / 9); j < n; j++) {
              if (j % 5 === 0) light(l * ((j + 0.5) / n - 0.5), s * (width / 2 + 1.07));
              else if (j > 0 && j < n - 1)
                pine(
                  l * ((j + 0.5) / n - 0.5),
                  s * (width / 2 + 2.21),
                  R(6, 9),
                  false,
                  j % 10 === 6 ? 0xf17a5a : 0,
                );
            }
        }
        if (width > 9)
          for (let j = 0; j < l / 7 - 1; j++)
            box(-l / 2 + 3.6 + 7 * j, 0.075, 0, 3.35, 0.012, 0.145, 0xf2da91);
      });
    }
  }
  function garden() {
    zone = '13 · 校道和树荫';
    box(45, -0.54, 20, 1800, 1.08, 1550, green, K.lawn);
    avenue(
      [
        [-323, 81],
        [-234, 10],
        [-199, -29],
        [-146, -67],
        [-104, -110],
        [-74, -167],
        [-53, -265],
      ],
      16,
      0x575e64,
      0xdaceb0,
      false,
    );
    avenue(
      [
        [-210, -10],
        [-170, -8],
        [-119, 3],
        [-56, 3],
        [-8, 3],
        [75, 2],
        [136, 3],
        [218, 119],
        [334, 323],
      ],
      7.5,
      0x827c70,
      walk,
      false,
    );
    avenue(
      [
        [-224, 378],
        [-144, 302],
        [-32, 215],
        [85, 131],
        [225, 32],
        [333, -38],
      ],
      11.2,
    );
    avenue(
      [
        [-151, -5],
        [-151, 74],
        [-154, 122],
        [-152, 224],
        [-138, 269],
      ],
      5.5,
      0x90847b,
      walk,
      false,
    );
    avenue(
      [
        [235, 85],
        [307, 274],
        [241, 334],
      ],
      5.4,
    );
    avenue(
      [
        [-42, 0],
        [-41, 92],
        [-41, 174],
        [-31, 210],
      ],
      5.95,
      0x9d8e7c,
      walk,
      false,
    );
    avenue(
      [
        [22, 3],
        [31, 88],
        [49, 144],
      ],
      5.17,
      0x8d8175,
      walk,
      false,
    );
    avenue(
      [
        [136, 7],
        [157, 1],
        [224, -16],
        [228, -95],
      ],
      4.65,
      0x978f7d,
      walk,
      false,
    );
    avenue(
      [
        [92, 127],
        [196, 263],
      ],
      6.12,
      0x8c837a,
      walk,
      false,
    );
    for (let i of [-1, 1]) {
      for (let j = 0; j < 10; j++) {
        const x = i * (16 + j * 9);
        if (j !== 3) pine(x, 14, R(5.4, 8.5));
        if (i === 1 || j > 4) pine(x, -14, R(5.7, 8.2), false, j % 4 === 0 ? 0xf0936a : 0);
        if (j % 3 === 2) light(x, 9.36);
      }
      for (let j = 0; j < 13; j++) {
        if (j === 3 || j === 7) continue;
        let z = 27 + j * 11;
        pine(-41 + i * 4.55, z, R(5.05, 8.76));
        if (i === 1 && j % 3 === 0) light(-37, z + 3.71);
        if (j % 4 === 2) bench(-41 + i * 3.67, z + 3.2, (-i * PI) / 2);
      }
    }
    for (let i = 0; i < 17; i++) pine(-148, 60 + i * 11, R(5.8, 10.46), true);
    for (let i = 0; i < 8; i++) {
      light(-136 + i * 12.86, 56.46);
      pine(-139 + i * 12.83, 54.51, R(4.25, 6.42), false, i % 3 === 2 ? 0xfc8c5f : 0);
    }
    for (let i = 0; i < 12; i++) {
      pine(40 + i * 3.92, 91 + sin(i) * 1.47, R(5.4, 9.4));
      pine(133 + i * 6, 90 - i * 4, R(6.1, 9.2));
    }
    for (let n = 0; n < 105; n++) {
      const x = R(-133, 167),
        z = R(-192, -86);
      if (x * x + z * z > 182 * 182 || x * x + z * z < 119 * 119) continue;
      if (abs(x) < 30 || abs(x + 73) < 25 || abs(x - 73) < 13 || x > 106) continue;
      pine(x, z, R(5, 9), true);
    }
    // Shrubs and flower beds
    for (let [x, z, a, n] of [
      [-110, -14, 0, 18],
      [-102, -47, 0.88, 17],
      [-134, 55, 0, 22],
      [48, 15, 0, 14],
      [31, -77, 0.22, 13],
      [-71, -83, -0.5, 9],
      [-39, 110, -PI / 2, 25],
      [169, 99, 0.62, 18],
      [-144, 177, -PI / 2, 21],
      [34, 32, -PI / 2, 14],
    ]) {
      group(x, 0, z, a, () => {
        for (let j = 0; j < n; j++) {
          let b = 1.48 * j;
          ball(b, 0.63, 0, 1.43, 0.91, 1.09, col(hedge, R(0.97, 1.23)), K.leaf, 'bud');
          for (let i = 0; i < 5; i++)
            ball(
              b + R(-0.7, 0.74),
              R(0.91, 1.51),
              R(-0.63, 0.73),
              0.28,
              0.23,
              0.24,
              pick([0xeb7263, 0xf3ac40, 0xffca72, 0xf46046]),
              K.leaf,
              'bud',
            );
        }
      });
    }
    // Interlocking brick paths and planted quadrangles under the bridges.
    for (let [x, z, X, Z] of [
      [36, -118, 113, -75],
      [110, -75, 155, -47],
      [40, -80, 115, -147],
      [122, -139, 122, -8],
      [146, 16, 210, 10],
      [59, 99, 116, 115],
      [128, 117, 292, 309],
    ]) {
      seg(x, z, X, Z, 3.45, 0.091, 0.077, walk, K.tile);
      seg(x, z, X, Z, 1.1, 0.136, 0.02, 0xc29b7e, K.tile);
    }
    for (let [x, z, ang, len] of [
      [59, -106, -0.47, 10],
      [67, -117, 0.81, 15],
      [80, -85, -0.31, 13],
      [103, -112, 0.73, 18],
      [139, -63, 0, 21],
      [153, -30, 0.22, 29],
      [79, 122, -0.65, 14],
    ]) {
      group(x, 0, z, ang, () => {
        box(0, 0.26, 0, len + 1.3, 0.46, 2.27, granite, K.stone);
        ao(0, 0, len, 2);
        solid(0, 0, len + 0.9, 2.3);
        for (let j = -len / 2; j <= len / 2; j += 0.97) {
          ball(j, 0.75, 0, 0.85, 0.69, 1.03, col(0x548138, 1 + sin(j) * 0.16), K.leaf, 'bud');
          for (let h = 0; h < 4; h++)
            ball(
              j + sin(h) * 0.43,
              1.28 + 0.15 * cos(h),
              cos(h + j) * 0.63,
              0.18,
              0.145,
              0.158,
              h === 1 ? 0xf7cb83 : 0xd75c54,
              K.leaf,
              'bud',
            );
        }
        bench(0, 2.31, 0);
        light(3.87, 1.82);
      });
    }
    for (let x of [-132, -122, -112, -102, -92, -82, -72, -62, -52]) {
      light(x, 19, 5.5);
      light(x, 58, 5.5);
    }
    for (let j = 0; j < 28; j++) {
      let z = 92 + j * 8;
      for (let s of [-1, 1]) if (j % 2 === 0) light(z * 0.711 + s * 4, z, 4.65);
    }
    for (let j = 0; j < 48; j++) {
      let x = R(-147, -105),
        z = R(-57, -20);
      if (x - z * 0.56 < -94) pine(x, z, R(6.3, 11.04), true);
    }
    for (let j = 0; j < 30; j++) pine(-190 + j * 4.3, 260 + R(3, 15), R(7, 13), true);
    for (let j = 0; j < 62; j++) {
      let x = R(162, 347),
        z = R(87, 322);
      if (z > 0.87 * x - 48 || x > 255) pine(x, z, R(5, 8), true);
    }
  }
  function beyond() {
    zone = '14 · 东山与远景';
    for (let i = 0; i < 2400; i++) {
      const x = R(-340, 375),
        z = R(-275, 371);
      if (x > -209 && x < 343 && z > -182 && z < 280) continue;
      if (x < -145 && abs(z + x * 0.75 + 160) < 23) continue;
      if (z > 200 && abs(z + x * 0.72 - 190) < 15) continue;
      pine(x, z, R(7, 17.3), true);
    }
    for (let i = 0; i < 370; i++) {
      let a = (tau * i) / 370,
        r = R(211, 265);
      if (sin(a) > 0.63 || cos(a) < -0.6) continue;
      let x = r * sin(a),
        z = -r * cos(a);
      if (x < -140 && abs(z + x * 0.75 + 160) < 23) continue;
      pine(x, z, R(7, 16.8), true);
    }
    for (let i = 0; i < 125; i++) {
      let x = R(250, 380),
        z = R(-92, 342);
      if (x > 335 || z < 4) pine(x, z, R(9.7, 17), true);
    }
    for (let i = 0; i < 91; i++) {
      let x = R(-402, 430),
        z = R(-362, 414);
      if ((x > -272 && x < 363 && z > -240 && z < 350) || (z < 0 && x > 147) || hypot(x, z) > 381)
        continue;
      let w = R(14, 37),
        d = R(10, 22),
        n = round(R(3, 13)),
        h = n * 3.23;
      group(x, 0, z, R(-0.5, 0.44), () => {
        box(0, h / 2, 0, w, h, d, pick([0xbab2a4, 0xe1d4bf, 0xcab5a7, 0xcec8b6]), K.distant);
        for (let s of [-1, 1])
          for (let j = 0; j < n; j++) {
            box(
              0,
              1.62 + 3.22 * j,
              s * (d * 0.5 + 0.02),
              w - 0.85,
              1.46,
              0.17,
              0x60696b,
              rnd() > 0.84 ? K.lit : K.window,
            );
            box(0, 3.13 + 3.22 * j, s * (d * 0.5 + 0.04), w + 0.33, 0.22, 0.68, pale);
          }
        box(0, h + 1.1, 0, w * 0.6, 2.18, d * 0.7, concrete);
      });
    }
    for (let l = 0; l < 4; l++) {
      const p = [],
        ix = [];
      for (let j = 0; j <= 240; j++) {
        let a = (j * tau) / 240,
          u = a + 0.2 * l,
          h =
            33 +
            l * 23 +
            sin(4 * u + 0.65) * 14 +
            cos(13 * u) * 8 +
            sin(23 * u) * 3 +
            R(0, 4) +
            max(0, cos(a - 0.96)) * 35,
          r = 450 + l * 156 + 30 * sin(3 * u);
        for (let i = 0; i <= 6; i++) {
          let t = i / 6,
            d = r - 128 * (1 - t) + R(-5, 5);
          p.push([sin(a) * d, h * (t * 0.86 + t * t * 0.14) + R(-6, 4) - 9, -cos(a) * d]);
          if (j && i) {
            let n = j * 7 + i;
            ix.push(n - 8, n - 7, n - 1, n - 1, n - 7, n);
          }
        }
      }
      shape(p, ix, [0x447361, 0x507776, 0x708799, 0x8590a5][l], K.distant);
    }
  }
  garden();
  square();
  tower();
  lake();
  beyond();
}
