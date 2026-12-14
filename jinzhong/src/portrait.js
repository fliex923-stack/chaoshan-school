// Dedicated 9:16 camera blocking. The mobile film is rendered from geometry again.
async function preparePortrait(faceData) {
  const face = await new FontFace('CampusBrush', 'url(data:font/woff;base64,' + faceData + ')').load();
  document.fonts.add(face);
  const image = document.createElement('canvas'),
    g = image.getContext('2d', { alpha: false });
  const glow = document.createElement('canvas'),
    s = glow.getContext('2d');
  const w = innerWidth,
    h = innerHeight;
  image.width = w;
  image.height = h;
  glow.width = Math.floor(w / 8);
  glow.height = Math.floor(h / 8);
  const cameraPaths = [
    [0, [-128, 153, 245, 4, -8, 32, 62], [-84, 119, 172, 2, -3, 3, 60]],
    [1, [-201, 7, -22, -158, 14.8, -34, 52], [-194, 10, -41, -158, 14, -34, 62]],
    [2, [-5.1, 13, 18, 2, 10, -82, 54], [1.4, 9.5, -3, 2, 8, -83, 55]],
    [6, [100, 2.53, 76, 125, 6, -5, 55], [86, 3.85, 67, 133, 9, -18, 54]],
    [7, [-7, 8, -17, -2, 9, 36, 59], [4, 5.3, -12, -3, 8.7, 37, 64]],
    [10, [125, 65, -9, -24, 4, -45, 58], [77, 41, 5, -34, 9, -52, 56]],
    [11, [-41, 52, 146, -116, 2, 144, 66], [-56, 36, 141, -122, 3, 145, 65]],
    [12, [13, 27, 15, 0, 7, -67, 52], [-7, 17, 12, 1, 9, -78, 50]],
  ];
  function smooth(f) {
    f = Math.min(1, Math.max(0, f));
    return f * f * (3 - 2 * f);
  }
  function write(txt, x, y, sz, space, color, center = false, latin = false) {
    g.font = sz + (latin ? 'px Georgia,serif' : 'px CampusBrush');
    g.fillStyle = color;
    const widths = [...txt].map((c) => g.measureText(c).width);
    if (center) x -= (widths.reduce((a, b) => a + b, 0) + (widths.length - 1) * space) / 2;
    [...txt].forEach((c, i) => {
      g.fillText(c, x, y);
      x += widths[i] + space;
    });
  }
  const ivory = '#fff9eb',
    gold = '#ffdb9a';
  window.filmFrame = (idx, f, titles = true, q = 0.95) => {
    let [i, a, b] = cameraPaths[idx],
      { light, sub, label } = shotAt(i, f);
    let u = f * 0.75 + smooth(f) * 0.25;
    const pose = a.map((v, j) => v + (b[j] - v) * u);
    game.lighting(light);
    place(game.camera, pose);
    game.draw((i + f) * 6);
    g.drawImage(game.renderer.domElement, 0, 0);
    s.drawImage(image, 0, 0, glow.width, glow.height);
    g.save();
    g.scale(w / 1080, h / 1920);
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = light === 2 ? 0.29 : 0.09;
    g.filter = 'contrast(182%) brightness(90%) blur(5px)';
    g.drawImage(glow, 0, 0, 1080, 1920);
    g.restore();
    g.save();
    g.scale(w / 1080, h / 1920);
    let v = g.createLinearGradient(0, 0, 0, 1920);
    v.addColorStop(0, 'rgba(6,18,29,.23)');
    v.addColorStop(0.28, 'rgba(0,0,0,0)');
    v.addColorStop(0.58, 'rgba(6,20,30,0)');
    v.addColorStop(0.91, 'rgba(6,20,30,.47)');
    v.addColorStop(1, 'rgba(6,20,30,.7)');
    g.fillStyle = v;
    g.fillRect(0, 0, 1080, 1920);
    let sec = f * 6;
    if (titles) {
      if (idx === 0 || idx === 7) {
        let end = idx === 7;
        let a = end ? smooth((sec - 1.4) / 1.33) : smooth((sec - 0.12) / 1.08) * smooth((5.63 - sec) / 1);
        g.fillStyle = 'rgba(6,23,32,' + 0.44 * a + ')';
        g.fillRect(0, 0, 1080, 1920);
        g.save();
        g.globalAlpha = a;
        g.shadowBlur = 17;
        g.shadowColor = '#071823aa';
        if (!end) {
          write('潮州市金山中学', 540, 702, 49, 11, ivory, true);
          write('金中百年', 540, 962 + (1 - a) * 42, 179, 16, ivory, true);
          write('1926   —   2026', 540, 1099, 34, 6, gold, true, true);
          write('东山路校园   ·   三维艺术重构', 540, 1530, 32, 4, ivory, true);
        } else {
          write('潮州市金山中学', 540, 418, 92, 12, ivory, true);
          write('1926   —   2026', 540, 531, 35, 8, gold, true, true);
          write('金中百年', 540, 1472, 45, 8, ivory, true);
        }
        g.restore();
        let fade = end ? smooth((sec - 4.95) / 1.04) : 1 - smooth(sec / 0.61);
        g.fillStyle = 'rgba(4,11,20,' + fade + ')';
        g.fillRect(0, 0, 1080, 1920);
      } else {
        let a = smooth((sec - 0.35) / 0.66) * smooth((5.32 - sec) / 0.75);
        g.globalAlpha = a;
        g.shadowColor = 'rgba(5,17,29,.76)';
        g.shadowBlur = 15;
        write('0' + idx + '    —    ' + sub, 86, 1385 + (1 - a) * 26, 26, 3, gold, false, true);
        write(label, 78, 1510 + (1 - a) * 26, 96, 7, ivory);
      }
    }
    g.restore();
    return image.toDataURL('image/jpeg', q).slice(23);
  };
}
