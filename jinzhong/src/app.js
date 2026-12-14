'use strict';
const $ = (id) => document.getElementById(id),
  screen3d = $('world');
const capture = new URLSearchParams(location.search).has('capture');
let model, game;
function fallback() {
  $('load').hidden = false;
  $('message').innerHTML =
    '未能启动三维画面。请在浏览器里启用图形加速，再用支持 WebGL 2 的 Chrome 或 Edge 打开。';
}
try {
  model = makeCampus(THREE);
  game = stage(screen3d, model);
  if (capture) {
    game.resize(innerWidth, innerHeight, 1);
    window.take = (i, f = 0.5, light = -1) => {
      let s = shotAt(i, f);
      game.lighting(light < 0 ? s.light : light);
      place(game.camera, s.pose);
      game.draw((i + f) * 6);
      return screen3d.toDataURL('image/jpeg', 0.95).slice(23);
    };
    $('load').hidden = true;
    window.take(2);
  } else run();
} catch (e) {
  fallback();
  console.error(e);
}
function run() {
  const cam = game.camera,
    pi = Math.PI,
    clamp = THREE.MathUtils.clamp,
    { sin, cos, hypot, abs } = Math;
  const icon = (id) => '<svg><use href="#ic-' + id + '"/></svg>';
  const short = (n) => String(n).padStart(2, '0'),
    format = (s) => short(Math.floor(s / 60)) + ':' + short(Math.floor(s) % 60);
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Label, camera x/z, gaze point, height above ground or absolute flight altitude.
  const sites = [
    ['中心广场', -5, -13, -2, 10, -97, 1.79],
    ['校名塔', -189, -19, -158, 13, -34, 1.78],
    ['图书馆', 3, -59, -2, 10, -96, 1.74],
    ['阅览室', -2, -100, -2, 1.98, -124, 1.72],
    ['空中连廊', 51, -106, 88, 7, -92, 1.78],
    ['湖畔花园', 91, 71, 134, 7, -17, 1.77],
    ['金山体育馆', -5, 4, -3, 9, 37, 1.79],
    ['篮球场', -124, 44, -74, 3, 26, 1.78],
    ['田径场', -85, 155, -145, 6, 145, 1.79],
    ['宿舍区', 107, 112, 175, 11, 150, 1.78],
    ['教学楼', 119, -36, 162, 10, -63, 1.78],
    ['全景俯瞰', -147, 213, 12, 1, 11, 121],
  ];
  let mode = 'cover',
    hidden = false,
    light = 1,
    menu = null,
    playing = false,
    muted = true,
    chosenSound = false;
  let elapsed = 0,
    clock = 0,
    last = performance.now(),
    tip = 0,
    lock = 0,
    active = -1,
    lastShot = -1,
    raf = 0,
    blocked = 0;
  const keys = new Set(),
    joy = [0, 0],
    music = $('music');
  const duration = SHOTS.length * SHOT_SECONDS;
  const screenDialog = () => document.querySelector('dialog[open]');
  const supportedFS = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  if (!supportedFS) $('fs').hidden = true;
  const blocks = model.blockers.map(([x, z, w, d, a, lo, hi]) => [
    x,
    z,
    w,
    d,
    cos(a),
    sin(a),
    lo,
    hi,
    Math.max(w, d) * 1.45 + 1,
  ]);
  const canWalk = (x, z) => {
    if (x < -214 || x > 337 || z < -198 || z > 318) return false;
    for (const [cx, cz, w, d, c, s, lo, hi, r] of blocks) {
      const X = x - cx,
        Z = z - cz;
      if (abs(X) > r || abs(Z) > r || lo > 1.95 || hi < 0.31) continue;
      if (abs(X * c - Z * s) < w + 0.33 && abs(X * s + Z * c) < d + 0.33) return false;
    }
    return true;
  };
  function land(x, z) {
    if (canWalk(x, z)) return [x, z];
    for (let r = 0.64; r < 98; r += 0.69)
      for (let i = 0; i < 48; i++) {
        let a = (pi * i) / 24,
          X = x + r * cos(a),
          Z = z + r * sin(a);
        if (canWalk(X, Z)) return [X, Z];
      }
    return [-5, -13];
  }
  function height(x, z) {
    let y = abs(x + 94) < 49 && abs(z - 145) < 93 ? 0.26 : 0.14;
    for (let [cx, cz, w, d, a, h, slope] of model.floors) {
      let dx = (x - cx) * cos(a) - (z - cz) * sin(a),
        dz = (x - cx) * sin(a) + (z - cz) * cos(a);
      if (abs(dx) <= w && abs(dz) <= d) y = Math.max(y, h + slope * (dz / d));
    }
    return y;
  }
  function resize() {
    let ratio = Math.min(
      devicePixelRatio,
      Math.max(1, Math.min(2, Math.sqrt(2550000 / (innerWidth * innerHeight)))),
    );
    game.resize(innerWidth, innerHeight, ratio);
  }
  function coverPose() {
    const f = reduced ? 0.58 : 0.5 + 0.42 * sin(elapsed * 0.118);
    const p = shotAt(10, f).pose;
    if (cam.aspect < 1) {
      place(cam, [72 + f * 22, 53, -1, -9, 6, -49, 57]);
    } else place(cam, p);
  }
  function setLight(x) {
    light = x;
    game.lighting(light);
    let desc = ['晴日', '黄昏', '夜景'][light];
    $('light').innerHTML = icon(['day', 'dusk', 'night'][light]) + '<span>' + desc + '</span>';
    $('light').setAttribute('aria-label', '当前' + desc + '，切换光线');
  }
  function cycle() {
    if (mode !== 'tour') setLight((light + 1) % 3);
  }
  function updateSound() {
    $('sound').innerHTML = icon(muted ? 'muted' : 'audio');
    $('sound').title = muted ? '开启配乐' : '关闭配乐';
    $('sound').setAttribute('aria-label', $('sound').title);
    $('sound').setAttribute('aria-pressed', String(!muted));
    if (muted || (mode === 'tour' && !playing) || screenDialog() || document.hidden) {
      music.pause();
      return;
    }
    music.volume = 0.55;
    music.play().catch((e) => {
      if (e.name !== 'AbortError') {
        muted = true;
        updateSound();
      }
    });
  }
  function info(s, seconds = 6) {
    $('guide').textContent = s;
    tip = seconds;
    $('guide').style.opacity = '1';
  }
  function modeUI() {
    let walk = mode === 'walk',
      fly = mode === 'fly',
      auto = mode === 'tour',
      cover = mode === 'cover';
    $('start').hidden = !cover;
    $('hud').hidden = hidden || (!walk && !fly);
    $('station').hidden = $('hud').hidden;
    $('joystick').hidden = $('hud').hidden;
    $('lift').hidden = hidden || !fly;
    $('tourbar').hidden = hidden || !auto;
    $('caption').hidden = hidden || !auto;
    $('show').hidden = !hidden;
    document.querySelector('header').hidden = hidden;
    $('shade').hidden = hidden;
    $('fly').innerHTML = icon(walk ? 'fly' : 'walk') + (walk ? '自由飞行' : '落地步行');
    $('light').hidden = auto;
    $('pause').innerHTML = icon(playing ? 'pause' : 'play');
    $('pause').setAttribute('aria-label', playing ? '暂停' : '继续');
    if (!auto) $('black').style.opacity = '0';
  }
  function resetInput() {
    keys.clear();
    joy[0] = joy[1] = 0;
    $('stick').style.transform = 'none';
  }
  function home() {
    resetInput();
    mode = 'cover';
    hidden = false;
    playing = false;
    active = -1;
    if (!chosenSound) muted = true;
    setLight(1);
    coverPose();
    modeUI();
    updateSound();
  }
  function jump(idx) {
    resetInput();
    let [name, x, z, X, Y, Z, h] = sites[idx],
      fly = h > 5;
    let pos = fly ? [x, z] : land(x, z);
    mode = fly ? 'fly' : 'walk';
    active = -1;
    hidden = false;
    playing = false;
    lock = 0.18;
    place(cam, [pos[0], fly ? h : height(...pos) + h, pos[1], X, Y, Z, fly ? 51 : 63]);
    modeUI();
    updateStation();
    updateSound();
    $('black').style.transition = 'none';
    $('black').style.opacity = '.74';
    requestAnimationFrame(() => {
      $('black').style.transition = 'opacity .36s';
      $('black').style.opacity = '0';
    });
    info(
      fly
        ? 'W A S D 移动  ·  Q 降低  ·  E 升高  ·  F 落地'
        : '拖动环顾  ·  W A S D 或方向键移动  ·  Shift 加速  ·  H 隐藏界面',
    );
    screen3d.focus({ preventScroll: true });
  }
  function updateStation() {
    let best = -1,
      d = Infinity;
    for (let i = 0; i < sites.length - 1; i++) {
      let m = hypot(sites[i][1] - cam.position.x, sites[i][2] - cam.position.z);
      if (m < d) {
        d = m;
        best = i;
      }
    }
    if (mode === 'fly' && cam.position.y > 58) best = 11;
    else if (d > 62) best = -2;
    if (active === best) return;
    active = best;
    $('station').innerHTML =
      '<small>' +
      (mode === 'walk' ? 'ON FOOT' : 'FREE FLIGHT') +
      '</small>' +
      (best < 0 ? '东山路校园' : sites[best][0]);
  }
  function flyToggle() {
    if (!['walk', 'fly'].includes(mode)) return;
    let p = cam.position;
    if (mode === 'walk') {
      mode = 'fly';
      p.y = Math.max(5, p.y + 3.3);
      info('Q 下降  ·  E 上升  ·  滚轮向前或向后  ·  F 落地');
    } else {
      mode = 'walk';
      const [x, z] = land(p.x, p.z);
      p.set(x, height(x, z) + 1.75, z);
      cam.rotation.x = clamp(cam.rotation.x, -0.32, 0.36);
      info('已落地  ·  M 选地点  ·  R 回到广场', 3);
    }
    active = -1;
    cam.fov = 61;
    cam.updateProjectionMatrix();
    updateStation();
    modeUI();
  }
  function setTour(second) {
    clock = clamp(second, 0, duration - 0.001);
    let i = Math.floor(clock / SHOT_SECONDS),
      f = clock / SHOT_SECONDS - i,
      s = shotAt(i, f);
    if (i !== lastShot) {
      lastShot = i;
      setLight(s.light);
      $('caption').innerHTML =
        '<small>' + short(i + 1) + '  /  ' + short(SHOTS.length) + '　' + s.sub + '</small>' + s.label;
    }
    place(cam, s.pose);
    if (cam.aspect < 1.05) {
      cam.fov = clamp(cam.fov + 24, 56, 79);
      cam.updateProjectionMatrix();
    }
    $('clock').textContent = format(clock) + ' / ' + format(duration);
    $('progress').value = clock;
    $('caption').style.opacity = String(Math.min(1, f * 8, (1 - f) * 8));
    if (!muted && music.readyState >= 1 && Math.abs(music.currentTime - clock) > 0.52)
      music.currentTime = clock;
  }
  function tour() {
    resetInput();
    lastShot = -1;
    mode = 'tour';
    playing = true;
    hidden = false;
    if (!chosenSound) muted = false;
    music.currentTime = 0;
    setTour(0);
    modeUI();
    updateSound();
    screen3d.focus({ preventScroll: true });
  }
  function pause() {
    playing = !playing;
    modeUI();
    updateSound();
  }
  function takeover() {
    if (mode !== 'tour') return;
    mode = 'fly';
    active = -1;
    playing = false;
    hidden = false;
    if (!chosenSound) muted = true;
    elapsed = clock;
    modeUI();
    updateStation();
    updateSound();
    info('已接管镜头  ·  F 落地  ·  M 打开地图', 4);
  }
  function drive(dt) {
    if (lock > 0) {
      lock -= dt;
      return;
    }
    let f =
      Number(keys.has('KeyW') || keys.has('ArrowUp')) -
      Number(keys.has('KeyS') || keys.has('ArrowDown')) -
      joy[1];
    let b =
      Number(keys.has('KeyD') || keys.has('ArrowRight')) -
      Number(keys.has('KeyA') || keys.has('ArrowLeft')) +
      joy[0];
    let up = Number(keys.has('KeyE')) - Number(keys.has('KeyQ')),
      fly = mode === 'fly';
    if (!b && !f && !up) return;
    const scale =
      ((fly ? 19 : 5.35) * (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 2.47 : 1) * dt) /
      Math.max(hypot(b, f), 1);
    const p = cam.position,
      a = cam.rotation.y,
      angle = fly ? cam.rotation.x : 0;
    let x = (b * cos(a) - f * sin(a) * cos(angle)) * scale,
      z = (-b * sin(a) - f * cos(a) * cos(angle)) * scale;
    if (fly) {
      p.x = clamp(p.x + x, -280, 390);
      p.z = clamp(p.z + z, -255, 369);
      p.y = clamp(p.y + (up + f * sin(angle)) * scale, 1.25, 235);
    } else {
      const before = [p.x, p.z],
        count = Math.ceil(hypot(x, z) / 0.22);
      for (let j = 0; j < count; j++) {
        if (canWalk(p.x + x / count, p.z)) p.x += x / count;
        if (canWalk(p.x, p.z + z / count)) p.z += z / count;
      }
      if (count && hypot(p.x - before[0], p.z - before[1]) < 0.003) {
        blocked += dt;
        if (blocked > 0.6) {
          info('前方有障碍，试试绕行或按 F 起飞', 3);
          blocked = -2;
        }
      } else blocked = 0;
      p.y += (height(p.x, p.z) + 1.75 - p.y) * (1 - Math.exp(-dt * 22));
    }
    updateStation();
  }
  function loop(time) {
    let dt = clamp((time - last) / 1000, 0, 0.08);
    last = time;
    if (!document.hidden && !screenDialog()) {
      if (mode !== 'tour' || playing) elapsed += dt;
      if (mode === 'cover') coverPose();
      else if (mode === 'tour') {
        if (playing) {
          if (clock + dt >= duration) {
            setTour(duration - 0.07);
            takeover();
          } else setTour(clock + dt);
        }
      } else drive(dt);
      if (tip > 0 && (tip -= dt) <= 0) $('guide').style.opacity = '0';
      game.draw(mode === 'tour' ? clock : elapsed);
    }
    raf = requestAnimationFrame(loop);
  }
  let drag = null;
  screen3d.onpointerdown = (e) => {
    if (mode === 'cover') return;
    if (mode === 'tour') takeover();
    screen3d.setPointerCapture(e.pointerId);
    drag = [e.pointerId, e.clientX, e.clientY];
  };
  screen3d.onpointermove = (e) => {
    if (!drag || drag[0] !== e.pointerId) return;
    let gain = e.pointerType === 'touch' ? 0.005 : 0.0037;
    cam.rotation.y -= (e.clientX - drag[1]) * gain;
    cam.rotation.x = clamp(cam.rotation.x - (e.clientY - drag[2]) * gain, -1.512, 1.512);
    drag = [e.pointerId, e.clientX, e.clientY];
  };
  screen3d.onlostpointercapture = () => {
    drag = null;
  };
  screen3d.onwheel = (e) => {
    if (mode !== 'fly') return;
    e.preventDefault();
    let p = cam.position;
    p.addScaledVector(cam.getWorldDirection(new THREE.Vector3()), clamp(-e.deltaY * 0.045, -8, 8));
    p.clamp(new THREE.Vector3(-280, 1.25, -255), new THREE.Vector3(390, 235, 369));
    updateStation();
  };
  function moveJoy(e) {
    let b = $('joystick').getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2;
    let scale = 1 / Math.max(hypot(x, y), 38);
    joy[0] = x * scale;
    joy[1] = y * scale;
    $('stick').style.transform = 'translate(' + joy[0] * 34 + 'px,' + joy[1] * 34 + 'px)';
  }
  $('joystick').onpointerdown = (e) => {
    $('joystick').setPointerCapture(e.pointerId);
    moveJoy(e);
  };
  $('joystick').onpointermove = (e) => {
    if ($('joystick').hasPointerCapture(e.pointerId)) moveJoy(e);
  };
  $('joystick').onlostpointercapture = () => resetInput();
  document.querySelectorAll('#lift button').forEach((el) => {
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      keys.add(el.dataset.key);
    };
    el.onlostpointercapture = () => keys.delete(el.dataset.key);
  });
  function pop(id) {
    resetInput();
    menu = $(id);
    menu.showModal();
    if (id === 'map') drawMap();
    updateSound();
  }
  for (let d of document.querySelectorAll('dialog')) {
    d.querySelector('.close').onclick = () => d.close();
    d.addEventListener('close', () => {
      menu = null;
      updateSound();
    });
    d.onclick = (e) => {
      if (e.target === d) {
        let r = d.getBoundingClientRect();
        if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)
          d.close();
      }
    };
  }
  $('info').onclick = () => pop('help');
  $('location').onclick = () => pop('map');
  $('fly').onclick = flyToggle;
  $('brand').onclick = home;
  $('enter').onclick = () => {
    if (light === 1) setLight(0);
    jump(0);
  };
  $('auto').onclick = $('sweep').onclick = tour;
  $('pause').onclick = pause;
  $('takeover').onclick = takeover;
  $('next').onclick = () => setTour(((lastShot + 1) % SHOTS.length) * SHOT_SECONDS);
  $('progress').oninput = (e) => setTour(Number(e.target.value));
  $('light').onclick = cycle;
  $('sound').onclick = () => {
    muted = !muted;
    chosenSound = true;
    updateSound();
  };
  $('fs').onclick = async () => {
    try {
      let root = document.documentElement;
      if (document.fullscreenElement || document.webkitFullscreenElement)
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    } catch {
      info('浏览器未允许全屏', 4);
    }
  };
  $('photo').onclick = () => {
    game.draw(elapsed);
    screen3d.toBlob(
      (blob) => {
        if (!blob) return;
        let a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = '潮州金中-' + (sites[active]?.[0] || '东山路') + '-' + Date.now() + '.jpg';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      },
      'image/jpeg',
      0.96,
    );
  };
  $('show').onclick = () => {
    hidden = false;
    modeUI();
  };
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || screenDialog()) return;
    if (e.code === 'Space' && e.target.tagName === 'BUTTON' && mode !== 'tour') return;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Escape' && hidden) {
      hidden = false;
      modeUI();
      return;
    }
    if (e.code === 'Escape' && mode === 'tour') {
      takeover();
      return;
    }
    if (e.code === 'KeyL') cycle();
    if (e.code === 'KeyM') pop('map');
    if (e.code === 'KeyF') flyToggle();
    if (e.code === 'KeyR') jump(0);
    if (e.code === 'KeyH' && mode !== 'cover') {
      hidden = !hidden;
      modeUI();
    }
    if (e.code === 'Space' && mode === 'tour') pause();
    if (
      ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)
    ) {
      if (mode === 'cover') {
        setLight(0);
        jump(0);
      }
      if (mode === 'tour') takeover();
    }
    keys.add(e.code);
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', resetInput);
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => {
    resetInput();
    last = performance.now();
    updateSound();
  });
  screen3d.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(raf);
    music.pause();
    fallback();
  });
  screen3d.addEventListener('webglcontextrestored', () => location.reload());
  const mapPoints = [];
  function drawMap() {
    const c = $('diagram'),
      g = c.getContext('2d'),
      x = (v) => 335 + v * 1.5,
      z = (v) => 309 + v * 1.5;
    g.fillStyle = '#244942';
    g.fillRect(0, 0, c.width, c.height);
    function area(X, Z, w, h, color, a = 0) {
      g.save();
      g.translate(x(X), z(Z));
      g.rotate(-a);
      g.fillStyle = color;
      g.fillRect(-w * 0.75, -h * 0.75, w * 1.5, h * 1.5);
      g.restore();
    }
    function path(p, color, w) {
      g.beginPath();
      p.forEach(([X, Z], i) => (i ? g.lineTo(x(X), z(Z)) : g.moveTo(x(X), z(Z))));
      g.lineWidth = w;
      g.strokeStyle = color;
      g.stroke();
    }
    path(
      [
        [-206, 0],
        [-147, -66],
        [-76, -149],
        [-50, -212],
      ],
      '#5c836d',
      13,
    );
    path(
      [
        [-219, -11],
        [-119, 3],
        [136, 3],
        [329, 295],
      ],
      '#81a38a',
      9,
    );
    path(
      [
        [-132, 294],
        [227, 30],
      ],
      '#689179',
      12,
    );
    g.beginPath();
    g.arc(x(0), z(0), 136, Math.PI, 2 * Math.PI);
    g.fillStyle = '#918d6a';
    g.fill();
    for (let [X, Z, w, d, a] of model.blockers)
      if (w > 3.2 && d > 3.2) area(X, Z, w * 2, d * 2, '#d3c4a7', a);
    area(-2, -110, 62, 34, '#d3c4a7');
    area(-158, -34, 9, 10, '#ebe0b4');
    g.fillStyle = '#ac684b';
    g.beginPath();
    g.roundRect(x(-140), z(57), 138, 264, 69);
    g.fill();
    area(-94, 145, 67, 108, '#538a60');
    for (let i = 0; i < 5; i++) area(-130 + i * 18.55, 36, 15, 31, '#a27354');
    g.fillStyle = '#508b9b';
    g.beginPath();
    g.ellipse(x(106), z(47), 30, 46, 0, 0, 2 * pi);
    g.fill();
    mapPoints.length = 0;
    const pins = [
      [0, -19],
      [-165, -35],
      [-2, -85],
      [-3, -126],
      [80, -107],
      [105, 50],
      [-3, 58],
      [-92, 35],
      [-94, 147],
      [165, 174],
      [164, -42],
      [-181, 239],
    ];
    pins.forEach(([X, Z], i) => {
      const px = x(X),
        pz = z(Z);
      mapPoints.push([px, pz]);
      g.fillStyle = active === i ? '#f9d88e' : '#fffaeb';
      g.beginPath();
      g.arc(px, pz, 20, 0, 2 * pi);
      g.fill();
      g.fillStyle = '#123536';
      g.font = 'bold 22px Georgia';
      g.textAlign = 'center';
      g.fillText(short(i + 1), px, pz + 7);
    });
    let X = clamp(x(cam.position.x), 17, 847),
      Z = clamp(z(cam.position.z), 21, 732);
    g.save();
    g.translate(X, Z);
    g.rotate(-cam.rotation.y);
    g.fillStyle = '#f9c561';
    g.strokeStyle = '#152625';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, -19);
    g.lineTo(12, 12);
    g.lineTo(0, 7);
    g.lineTo(-12, 12);
    g.closePath();
    g.stroke();
    g.fill();
    g.restore();
    g.fillStyle = '#c8d6c5';
    g.font = '24px Georgia';
    g.fillText('N', 816, 78);
    g.fillText('↑', 816, 45);
  }
  function go(i) {
    $('map').close();
    jump(i);
  }
  sites.forEach(([name], i) => {
    let b = document.createElement('button');
    b.innerHTML = '<small>' + short(i + 1) + '</small>' + name;
    b.onclick = () => go(i);
    $('places').appendChild(b);
  });
  $('diagram').onclick = (e) => {
    let r = $('diagram').getBoundingClientRect(),
      x = ((e.clientX - r.left) * 864) / r.width,
      y = ((e.clientY - r.top) * 750) / r.height;
    let i = mapPoints.findIndex(([a, b]) => hypot(x - a, y - b) < 30);
    if (i >= 0) go(i);
  };
  resize();
  home();
  game.draw(0);
  $('load').hidden = true;
  raf = requestAnimationFrame(loop);
}
