function buildArchitecture() {
  // East Bank campus. Dimensions estimated visually, not surveyed.
  function glazing(x, y, z, w, h, n, teal = true, frames = true) {
    let step = w / n;
    for (let i = 0; i < n; i++) {
      let xx = x - w / 2 + (i + 0.5) * step;
      box(
        xx,
        y,
        z,
        step - 0.045,
        h,
        0.12,
        col(teal ? 0x43999e : 0x436779, R(0.78, 1.11)),
        rnd() > 0.54 ? K.lit : K.window,
      );
      if (frames) box(xx - step / 2, y, z + 0.09, 0.064, h + 0.12, 0.11, 0x638083);
    }
    box(x, y + h * 0.22, z + 0.09, w, 0.066, 0.13, rail);
    box(x, y - h / 2, z + 0.05, w + 0.15, 0.14, 0.31, ivory);
  }
  function spine(x, y, z, h, w = 0.55, c = ivory) {
    box(x, y + h / 2, z, w, h, w, c);
    ao(x, z, w, w, 0.53, 0.6);
  }
  function balcony(w, y, z, n) {
    box(0, y + 0.96, z, w, 0.064, 0.065, rail);
    box(0, y + 0.5, z, w, 0.055, 0.045, rail);
    for (let i = 0; i <= n; i++) box(w * (i / n - 0.5), y + 0.49, z, 0.056, 0.99, 0.05, rail);
  }
  function stair(x, z, w, step, h, n) {
    for (let i = 0; i < n; i++)
      box(x, ((n - i) * h) / 2, z + step * (i + 0.5), w, (n - i) * h, step + 0.02, pale, K.stone);
    floor(x, z + (step * n) / 2, w, n * step, (n * h) / 2, (-n * h) / 2);
  }
  function library() {
    zone = '01 · 图书馆';
    group(-2, 0, -110, 0, () => {
      ao(0, 0, 63, 33, 0.8, 3);
      // Upper storeys and a recessed, accessible reading room.
      box(0, 11.3, 0, 62, 14, 31.6, cream, K.tile);
      box(0, 20.21, -1, 45, 4.05, 29.3, ivory);
      for (let i of [-1, 1]) {
        box(i * 20.6, 2.17, 0, 20.5, 4.34, 31.6, brick, K.brick);
        solid(i * 20.6, 0, 20.5, 31.6);
        box(i * 10.15, 2.25, 12.6, 0.38, 4.5, 6.2, trim);
        for (let a of [PI / 2, -PI / 2]) {
          if (i * a < 0) continue;
          group(i * 31, 0, 0, a, () => {
            for (let j = 0; j < 4; j++) glazing(0, j * 3.45 + 6.08, 0.03, 30, 2.64, 15);
          });
        }
      }
      box(0, 2.2, -15.5, 21, 4.4, 0.7, brick, K.brick);
      solid(0, -15.5, 21, 0.7);
      for (let a of [0, PI])
        group(0, 0, 0, a, () => {
          for (let j = 0; j < 5; j++) {
            let w = j === 4 ? 44.6 : 62,
              z = j === 4 ? 13.72 - (a ? -2 : 0) : 15.89;
            glazing(0, 6.25 + j * 3.39, z, w, 2.97, j === 4 ? 26 : 36);
            box(0, 4.56 + j * 3.39, z + 0.06, w + 0.35, 0.38, 0.43, cream);
            for (let x = -2; x <= 2; x++)
              box(x * 10.35, 6.27 + j * 3.39, z + 0.145, 0.22, 3.43, 0.31, ivory);
          }
          for (let i of [-1, 1]) glazing(i * 20.75, 2.27, 15.85, 19.9, 3.68, 12);
        });
      circRoof(0, 22.35, 0, 52, 35.5, 2.75, 0x85999c);
      for (let j = -9; j <= 9; j++)
        box(j * 2.6, 22.17 + 0.014 * j * j, 14.4, 0.14, 0.41 + 0.026 * j * j, 0.15, metal);
      for (let j = -26; j < 26; j++) {
        let a = j / 26,
          b = (j + 1) / 26;
        rod(
          [26 * a, 22.1 + 2.75 * a * a, 17.81],
          [26 * b, 22.1 + 2.75 * b * b, 17.81],
          0.09,
          0xffcf7c,
          K.lamp,
        );
      }
      for (let i of [-1, 1]) {
        box(i * 5.95, 2.1, 14.8, 0.65, 4.2, 3.1, pale);
        glazing(i * 7.85, 2.2, 15.8, 4.3, 3.64, 3);
        spine(i * 6, 0, 22, 6.12, 0.86);
        solid(i * 6, 22, 0.95, 0.95);
        cyl(i * 6, 6.9, 22, 0.24, 2.1, rail);
        for (let j = 0; j < 4; j++)
          rod([i * 6, 7.8, 22], [i * (5 + j * 2), 5.55 + 0.32 * j, 22], 0.056, rail);
      }
      sign('图书馆', 0, 13.28, 16.35, 2.2, 3.06);
      circRoof(0, 5.48, 20.1, 22, 9.4, 1.12, 0x748e97);
      box(0, 0.11, 5, 20.5, 0.24, 40.6, 0xb88456, K.wood);
      floor(0, 5, 20.5, 40.6, 0.25);
      box(0, 4.38, 0, 21, 0.24, 31.7, pale);
      // Two banks of shelves, lamps and study tables.
      for (let side of [-1, 1])
        for (let j = 0; j < 5; j++) {
          let z = -11.2 + j * 5.05;
          group(side * 7.68, 0, z, 0, () => {
            box(0, 1.5, 0, 4.68, 2.5, 0.65, 0x6c4431, K.wood);
            solid(0, 0, 4.7, 0.8);
            for (let m = 0; m < 5; m++) {
              box(0, 0.34 + m * 0.49, 0, 4.85, 0.08, 0.94, 0xbc8750, K.wood);
              for (let u = -10; u <= 10; u++)
                box(
                  u * 0.21,
                  0.59 + m * 0.49,
                  0,
                  0.19,
                  R(0.32, 0.425),
                  0.8,
                  pick([0xe8b969, 0xa84633, 0x344c6a, 0x376b5e, 0xede2bc, 0xb1a291]),
                );
            }
          });
          box(side * 3.2, 1.02, z, 2.5, 0.12, 1.22, 0xc89666, K.wood);
          for (let a of [-1, 1]) {
            box(side * 3.2 + a, 0.62, z, 0.11, 0.8, 1, metal);
            box(side * 3.2, 0.58, z + a * 1.02, 1.3, 0.66, 0.44, 0x855535, K.wood);
          }
          solid(side * 3.2, z, 2.5, 2.55);
          ao(side * 3.2, z, 2.55, 2.5, 0.92, 0.55);
          ao(side * 7.68, z, 4.8, 0.97, 0.88, 0.43);
          for (let q of [-1, 1]) {
            box(side * 3.2 + q * 0.52, 1.106, z, 0.46, 0.05, 0.32, 0xeee0bf, K.tile, R(-0.4, 0.4));
          }
          cyl(side * 3.2, 1.35, z, 0.026, 0.58, metal);
          cyl(side * 3.2, 1.67, z, 0.163, 0.167, 0xffd996, 12, K.lamp);
          lamp(side * 3.2, 1.63, z, 0.26);
          box(side * 3.2, 4.15, z, 2.5, 0.1, 0.4, 0xffefd4, K.lamp);
          lamp(side * 3.2, 3.94, z, 0.45);
        }
      sign('多士向臻', 0, 2.59, -15.1, 1.25, 2.06, 0xffdb8e);
      for (let i = -5; i <= 5; i++) lamp(i * 5, 4.26, 16, 1);
    });
  }
  function academic(w, d, n, style = 0, open = false) {
    let h = 3.58 * n,
      base = open ? 3.52 : 0;
    box(0, (base + h) / 2, 0, w, h - base, d, style === 1 ? 0xe7dfca : cream, K.tile);
    if (!open) solid(0, 0, w, d);
    ao(0, 0, w, d, 0.7, 2.1);
    box(0, h, 0, w + 0.66, 0.34, d + 0.83, ivory);
    box(0, h + 0.19, 0, w - 0.2, 0.18, d - 0.36, 0x898d8a, K.roof);
    for (let s of [-1, 1])
      group(0, 0, 0, s === 1 ? 0 : PI, () => {
        const z = d * 0.5;
        for (let j = open ? 1 : 0; j < n; j++) {
          let y = j * 3.58;
          if (style === 2) {
            glazing(0, y + 1.89, z + 0.09, w - 0.56, 2.85, round(w / 2), true);
          } else {
            for (let i = 0, N = round(w / 4.2); i < N; i++) {
              let x = ((i - (N - 1) / 2) * w) / N;
              box(
                x,
                y + 1.95,
                z + 0.06,
                w / N - 0.63,
                2.36,
                0.14,
                col(0x486a76, R(0.7, 1.13)),
                rnd() < 0.52 ? K.window : K.lit,
              );
              box(x, y + 1.91, z + 0.153, 0.084, 2.34, 0.11, pale);
              if (style !== 1) box(x, y + 2.58, z + 0.158, w / N - 0.6, 0.07, 0.12, pale);
            }
          }
          const depth = style === 2 ? 0.38 : s === 1 ? 2.03 : 1;
          box(0, y + 0.16, z + depth / 2, w + 0.19, 0.31, depth + 0.1, ivory);
          if (style !== 2) {
            box(0, y + 0.6, z + depth - 0.05, w + 0.15, 0.77, 0.19, style ? 0xe8e1d4 : 0xe3bb87);
            box(0, y + 1.1, z + depth - 0.05, w + 0.13, 0.075, 0.13, metal);
          }
        }
        for (let j = 0, N = round(w / 7); j <= N; j++) {
          let x = w * (j / N - 0.5);
          spine(x, 0, z + (style === 2 ? 0.22 : s === 1 ? 1.93 : 0.87), h, 0.42, j % 3 ? ivory : cream);
          if (open) solid(x, z + 0.65, 1, 2.6);
        }
        box(0, h + 0.01, z + 0.86, w + 0.7, 0.37, 2.18, pale);
        box(0, h + 0.43, z + 0.08, w, 0.68, 0.16, cream);
      });
    for (let i of [-1, 1])
      group((i * w) / 2, 0, 0, (i * PI) / 2, () => {
        box(0, h * 0.5, 0.07, d - 0.25, h - 0.19, 0.28, style === 1 ? pale : brick, K.brick);
        for (let j = 1; j < n; j++) {
          glazing(0, j * 3.58 + 1.88, 0.29, d * 0.65, 2.33, 5, style !== 1, false);
          box(0, j * 3.58, 0.28, d + 0.34, 0.22, 0.54, ivory);
        }
      });
    if (style === 1) {
      box(0, h + 0.74, 0, w + 1.8, 1.02, d + 2, slate, K.roof);
      for (let i = 0; i < 4; i++)
        box(0, h + 1.31 + i * 0.44, 0, w - i * 2.6, 0.48, d - i * 2.6, 0x4e5f71, K.roof);
    } else {
      for (let j = -1; j <= 1; j += 2)
        box(j * w * 0.29, h + 0.55, 0, w * 0.25, 0.72, d * 0.55, 0x576878, K.roof);
    }
  }
  function corridor(x, z, X, Z, levels = 1, fall = 0) {
    let l = hypot(X - x, Z - z);
    group((x + X) / 2, 0, (z + Z) / 2, atan2(z - Z, X - x), () => {
      const n = levels > 1 ? 7 : Math.ceil(l / 5.5);
      for (let j = 0; j <= n; j++) {
        let xx = l * (j / n - 0.5),
          dy = (fall * Math.floor(j / 2)) / 3;
        for (let side of [-1, 1]) {
          spine(xx, 0, side * 1.7, levels * 3.58 - dy, 0.46, brick);
          solid(xx, side * 1.7, 0.49, 0.49);
        }
        if (j === n) break;
        const delta = (fall * (Math.floor((j + 1) / 2) - Math.floor(j / 2))) / 3,
          dx = l / n;
        for (let i = 1; i <= levels; i++) {
          const yy = i * 3.58 - dy - delta / 2,
            tilt = -atan2(delta, dx),
            len = hypot(dx, delta);
          box(xx + dx / 2, yy, 0, len + 0.13, 0.46, 4.12, ivory, 0, 0, 0, tilt);
          for (let s of [-1, 1]) {
            box(xx + dx / 2, yy + 0.94, s * 1.9, len + 0.08, 0.09, 0.072, rail, 0, 0, 0, tilt);
            box(xx + dx / 2, yy + 0.61, s * 1.9, len + 0.08, 0.061, 0.071, rail, 0, 0, 0, tilt);
            for (let t = 0; t < 4; t++)
              box(
                xx + (dx * t) / 4,
                yy + delta * (0.5 - t / 4) + 0.58,
                s * 1.91,
                0.074,
                0.88,
                0.072,
                rail,
              );
          }
        }
        if (j % 3 === 0) lamp(xx, 3.05, 0, 0.4);
      }
      box(0, 0.102, 0, l, 0.16, 4.35, pale, K.tile);
    });
  }
  function wings() {
    zone = '02 · 弧形教学楼';
    const arc = (r, start, end, n, y, levels, type, open = false) => {
      for (let j = 0; j < n; j++) {
        let u = rad * mix(start, end, (j + 0.5) / n);
        group(-2 + sin(u) * r, y, -cos(u) * r, -u, () =>
          academic(2 * r * Math.tan((rad * (end - start)) / n / 2) - 0.1, 14, levels, type, open),
        );
      }
    };
    arc(103, -57, -17, 3, 0, 4, 2);
    arc(103, 17, 41, 2, 0, 4, 2);
    arc(103, 48, 88, 3, 0, 4, 2);
    arc(165, -15, 14, 4, 0, 5, 0);
    arc(165, 20, 39, 2, 0, 5, 0);
    for (let s of [-1, 1]) {
      group(s * 18 - 2, 0, -141, -0.085 * s, () => academic(12, 34, 4, 2, true));
      for (let j = 0; j < 2; j++)
        group(-65 - j * 28, 0, -105 + j * 22, -0.5 - j * 0.34, () => academic(20, 24, 4, 2));
    }
    corridor(70, -77, 103, -119, 4, 2.18);
    corridor(35, -114, 50, -155, 1);
    corridor(102, -7, 145, -7);
    corridor(48, -151, 113, -114, 1);
    zone = '03 · 连廊与教学楼';
    for (let j = 0; j < 3; j++) {
      const x = 129 + j * 10 - (j === 2 ? 3 : 0),
        z = -80 + j * 33,
        a = 0.43 - j * 0.215;
      group(x, 0, z, a, () => {
        group(35, 0, 0, 0, () => academic(67, 13.4, 5));
        box(1, 9.15, 0, 13, 18.3, 17, brick, K.brick);
        solid(1, 0, 13, 17);
        ao(1, 0, 13, 17);
        for (let side of [-1, 1])
          group(0, 0, 0, (side * PI) / 2, () => {
            for (let k = 0; k < 5; k++) glazing(0, k * 3.58 + 1.98, side === 1 ? 7.61 : 5.63, 12, 3.1, 6);
          });
        for (let s of [-1, 1]) for (let t of [-1, 1]) spine(1 + s * 6.25, 0, t * 7.3, 23.3, 0.6, rail);
        for (let s of [-1, 1]) {
          box(1 + s * 7.55, 23.4, 0, 4.8, 0.53, 21, ivory);
          box(1, 23.4, s * 7.82, 10.5, 0.53, 5.37, ivory);
        }
        ring(1, 0, 4.8, 7.4, 23.68, ivory, 0, 0, tau, 48);
        box(1, 18.45, 0, 14.55, 0.45, 18.25, pale);
        cyl(1, 18.72, 0, 4.2, 0.09, glass, 48, K.window);
      });
    }
    corridor(125, -78, 140, -10, 4, 0);
    corridor(186, -108, 205, -68, 3);
    corridor(205, -68, 214, -12, 3);
    corridor(148, -5, 211, 89, 1);
    corridor(-29, -91, -78, -60, 1);
  }
  function gym() {
    zone = '04 · 金山体育馆';
    group(-3, 0, 60, PI, () => {
      box(0, 9.25, 0, 63, 18.5, 43, cream, K.tile);
      group(0, 0, -21.61, PI, () => {
        glazing(0, 10, 0, 54, 9, 24);
        for (let x = -27; x <= 27; x += 6) spine(x, 0, 0.49, 18, 0.69, pale);
        box(0, 10, 0.41, 56, 0.45, 0.74, ivory);
      });
      solid(0, 0, 63, 43);
      ao(0, 0, 65, 46, 0.75, 3);
      box(0, 9.4, 21.74, 57, 17.45, 0.52, brick, K.brick);
      for (let s of [-1, 1]) {
        box(s * 29.9, 9.66, 21.99, 4, 19.3, 1.31, pale);
        glazing(s * 24.7, 10.2, 22.08, 6.25, 15.65, 4);
        for (let j = 0; j < 6; j++) box(s * 24.7, 3.65 + j * 2.38, 22.18, 6.4, 0.13, 0.14, ivory);
        group(s * 31.6, 0, 0, (s * PI) / 2, () => {
          for (let j of [4, 13.4]) glazing(0, j, 0.15, 40, 4.4, 20);
          for (let i = -3; i <= 3; i++) spine(i * 6, 0, 0.4, 20, 0.76, ivory);
        });
        spine(s * 7, 0, 27, 8.55, 0.88);
        solid(s * 7, 27, 0.88, 0.88);
      }
      glazing(0, 15.6, 22.35, 24.4, 4.08, 13);
      glazing(0, 5.33, 22.33, 23.4, 6.14, 12, false);
      box(0, 10.83, 22.54, 24, 4.8, 0.8, cream);
      sign('金山体育馆', 0, 10.97, 22.99, 1.5, 2.6);
      circRoof(0, 19.38, 0, 72.1, 51.25, 2.94, 0xabc0bf);
      for (let x = -2; x <= 2; x++)
        box(x * 12.6, 20.1 + abs(x) * 0.8, 0, 3.8, 0.35, 40, 0x647d87, K.window);
      circRoof(0, 8.42, 26, 29, 8.75, 1.33, metal);
      box(0, 1.04, 24.3, 29.6, 2.08, 4.4, pale, K.stone);
      floor(0, 24.3, 29.6, 4.4, 2.08);
      stair(0, 26.5, 28.6, 0.38, 0.166, 12);
      for (let x of [-13, -5, 5, 13]) rod([x, 3, 26], [x, 0.95, 31], 0.055, metal);
    });
    group(-9, 0, 127, 0, () => {
      box(0, 6, 0, 45, 12, 65, cream);
      solid(0, 0, 45, 65);
      ao(0, 0, 45, 65, 0.68, 3);
      circRoof(0, 13, 0, 50, 68, -1.7, 0xb5bbc1);
      for (let x of [-15, -8, 4, 11]) box(x, 13.12 - x * x * 0.0026, 0, 2, 0.14, 48, 0x779cac, K.window);
      for (let a of [-PI / 2, PI / 2])
        group(0, 0, 0, a, () => {
          glazing(0, 8, 22.61, 63, 5.1, 34);
          for (let x = -30; x <= 30; x += 5) spine(x, 0, 22.79, 11.5, 0.44);
        });
    });
    corridor(-5, 80, -5, 98, 1);
  }
  function residences() {
    zone = '05 · 生活区';
    const homes = [
      [-182, 134, 0.29, 40],
      [-180, 193, -0.19, 43],
      [-186, 246, -0.17, 42],
    ];
    for (let [x, z, a, w] of homes) group(x, 0, z, PI / 2 + a, () => academic(w, 15, 7, 1));
    for (let j = 0; j < 5; j++) {
      const x = 159 + 25 * j,
        z = 117 + 29 * j;
      group(x, 0, z, 0.64, () => academic(47, 13.3, 6, 1));
      group(x + 37, 0, z - 13, 0.015, () => academic(34, 13.3, 6, 1));
    }
    for (let j = 0; j < 3; j++)
      group(286 + 17 * j, 0, 100 + 34 * j, 0.018, () => academic(63, 12.4, 6, 1));
    for (let j = 0; j < 4; j++)
      group(98 + 34 * j, 0, 152 + 46 * j, 0.64, () => {
        for (let s of [-1, 1]) group(0, 0, 14 * s, 0, () => academic(57, 12, 7, 1));
        group(24, 0, 0, PI / 2, () => academic(17, 9, 7, 1));
        box(-8, 0.054, 0, 50, 0.075, 5.5, concrete, K.tile);
        for (let j = -2; j <= 2; j++) {
          box(j * 9, 0.33, 5, 5.6, 0.62, 1.87, 0x6d9042, K.leaf);
          lamp(j * 9, 1.12, 5, 0.66);
        }
      });
    group(250, 0, 62, 0.63, () => {
      box(0, 7, 0, 59, 14, 47, cream);
      ao(0, 0, 59, 47);
      solid(0, 0, 59, 47);
      for (let j = 0; j < 3; j++) glazing(0, 2.72 + 4.5 * j, 23.7, 55, 3.41, 26);
      for (let x = -24; x <= 24; x += 12) box(x, 14.62, 0, 11.94, 0.63, 49, ivory, K.roof, 0, 0, 0.09);
      sign('食堂', 0, 9.1, 23.92, 1.74, 2.2);
    });
  }
  library();
  wings();
  gym();
  residences();
}
