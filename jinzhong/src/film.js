// Render the same world directly to a clean film frame. All type and fades are vector overlays.
async function prepareFilm(faceData) {
  const face = await new FontFace('CampusBrush', 'url(data:font/woff;base64,' + faceData + ')').load();
  document.fonts.add(face);
  const image = document.createElement('canvas'),
    ctx = image.getContext('2d', { alpha: false });
  const bloom = document.createElement('canvas'),
    bctx = bloom.getContext('2d');
  const W = innerWidth,
    H = innerHeight;
  image.width = W;
  image.height = H;
  bloom.width = W / 8;
  bloom.height = H / 8;
  const ease = (x) => {
    x = Math.min(1, Math.max(0, x));
    return x * x * (3 - 2 * x);
  };
  function type(text, x, y, size, color, space = 0, center = false, font = 'CampusBrush') {
    ctx.fillStyle = color;
    ctx.font = size + 'px ' + font;
    ctx.textAlign = 'left';
    const chars = [...text],
      w = chars.map((c) => ctx.measureText(c).width);
    if (center) x -= (w.reduce((a, b) => a + b, 0) + (w.length - 1) * space) / 2;
    for (let i = 0; i < w.length; i++) {
      ctx.fillText(chars[i], x, y);
      x += w[i] + space;
    }
    return x;
  }
  function rule(x, y, w, color, thick = 1.8) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, thick);
  }
  const serif = 'Georgia,"Times New Roman",serif';
  function frame(i, f, withText = true, quality = 0.943) {
    const { light, pose, sub, label } = shotAt(i, f);
    game.lighting(light);
    place(game.camera, pose);
    game.draw((i + f) * 6);
    const night = light === 2,
      dusk = light === 1;
    ctx.drawImage(game.renderer.domElement, 0, 0);
    bctx.drawImage(image, 0, 0, bloom.width, bloom.height);
    ctx.save();
    ctx.scale(W / 1920, H / 1080);
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = night ? 0.33 : dusk ? 0.142 : 0.096;
    ctx.filter = 'contrast(175%) brightness(87%) blur(5px)';
    ctx.drawImage(bloom, 0, 0, 1920, 1080);
    ctx.restore();
    ctx.save();
    ctx.scale(W / 1920, H / 1080);
    const vignette = ctx.createRadialGradient(960, 495, 265, 960, 522, 1170);
    vignette.addColorStop(0, 'rgba(4,17,34,0)');
    vignette.addColorStop(0.7, 'rgba(4,17,34,.047)');
    vignette.addColorStop(1, 'rgba(5,13,23,.34)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 1920, 1080);
    const ivory = '#fff9ec',
      gold = '#ffe0a4';
    const sec = f * 6;
    if (withText && i === 0) {
      let a = ease((sec - 0.22) / 1.11) * ease((5.68 - sec) / 1.12);
      ctx.fillStyle = 'rgba(9,23,32,' + 0.36 * a + ')';
      ctx.fillRect(0, 0, 1920, 1080);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.shadowColor = '#17232696';
      ctx.shadowBlur = 18;
      const off = (1 - ease((sec - 0.2) / 1.54)) * 30;
      type('潮州市金山中学', 960, 372 + off, 45, ivory, 13, true);
      type('金中百年', 960, 587 + off * 0.46, 184, ivory, 24 + sec * 0.82, true);
      rule(703, 693, 87, gold);
      rule(1130, 693, 87, gold);
      type('1926  —  2026', 960, 704, 31, gold, 6, true, serif);
      ctx.restore();
      ctx.fillStyle = 'rgba(8,16,23,' + (1 - ease(sec / 0.74)) + ')';
      ctx.fillRect(0, 0, 1920, 1080);
    } else if (withText && i === 13) {
      const a = ease((sec - 0.81) / 1.73);
      ctx.fillStyle = 'rgba(6,15,26,' + 0.6 * a + ')';
      ctx.fillRect(0, 0, 1920, 1080);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.shadowColor = 'rgba(3,13,26,.47)';
      ctx.shadowBlur = 10;
      type('潮州市金山中学', 960, 521, 96, ivory, 13, true);
      type('1926  —  2026', 960, 624, 33, gold, 8, true, serif);
      type('东山路校园    ·    三维艺术重构', 960, 959, 25, ivory, 4, true);
      ctx.restore();
      ctx.fillStyle = 'rgba(5,10,18,' + ease((sec - 4.85) / 1.11) + ')';
      ctx.fillRect(0, 0, 1920, 1080);
    } else if (withText) {
      let a = ease((sec - 0.36) / 0.71) * ease((5.16 - sec) / 0.78);
      let mask = ctx.createRadialGradient(160, 918, 0, 186, 980, 681);
      mask.addColorStop(0, 'rgba(7,19,26,.71)');
      mask.addColorStop(0.5, 'rgba(7,19,26,.32)');
      mask.addColorStop(1, 'rgba(7,19,26,0)');
      ctx.globalAlpha = a;
      ctx.fillStyle = mask;
      ctx.fillRect(0, 0, 1920, 1080);
      ctx.shadowColor = 'rgba(4,10,27,.52)';
      ctx.shadowBlur = 9;
      let off = 21 * (1 - ease((sec - 0.36) / 1.09));
      type(String(i).padStart(2, '0'), 111, 864 + off, 26, gold, 1, false, serif);
      rule(166, 855 + off, 61, gold);
      type(sub, 251, 864 + off, 22, ivory, 3.8, false, serif);
      type(label, 107, 962 + off, 78, ivory, 6);
    }
    ctx.restore();
    return image.toDataURL('image/jpeg', quality).slice(23);
  }
  window.filmFrame = frame;
}
