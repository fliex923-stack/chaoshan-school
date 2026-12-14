// Lightweight articulated runners and a small flock of swifts.
// These are procedural decorations in the browser and movie, separate from the static model.
function animateCampus(T, scene) {
  const group = new T.Group();
  scene.add(group);
  const v = (x, y, z) => new T.Vector3(x, y, z),
    up = v(0, 1, 0);
  const ball = new T.IcosahedronGeometry(1, 1),
    limb = new T.CylinderGeometry(0.84, 1, 1, 7),
    box = new T.BoxGeometry(1, 1, 1);
  const materials = new Map(),
    { sin, cos, PI } = Math;
  function part(owner, geo, color, w, h, d, x = 0, y = 0, z = 0) {
    if (!materials.has(color))
      materials.set(color, new T.MeshBasicMaterial({ color, side: T.DoubleSide }));
    let obj = new T.Mesh(geo, materials.get(color));
    obj.scale.set(w, h, d);
    obj.position.set(x, y, z);
    owner.add(obj);
    return obj;
  }
  let birds = [],
    people = [];
  for (let i = 0; i < 10; i++) {
    let b = new T.Group();
    group.add(b);
    part(b, ball, 0x32434b, 0.115, 0.081, 0.36);
    let wings = [];
    for (let s of [-1, 1]) {
      const g = new T.BufferGeometry();
      g.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [0, 0, 0.11, s * 0.41, 0.07, 0.24, s * 0.96, 0, -0.37, s * 0.4, 0, -0.08, 0, 0, -0.18],
          3,
        ),
      );
      g.setIndex([0, 1, 3, 3, 1, 2, 0, 3, 4]);
      wings.push(part(b, g, 0x32434b, 1, 1, 1));
    }
    birds.push({ b, wings });
  }
  for (let i = 0; i < 10; i++) {
    let runner = new T.Group();
    group.add(runner);
    const dark = 0x25385b,
      fabric = i % 3 === 0 ? 0x96c3d5 : 0xe3e7e6,
      skin = 0xd49b74;
    let body = part(runner, limb, fabric, 0.197, 0.53, 0.136, 0, 1.15, 0.03);
    body.rotation.x = 0.14;
    part(runner, ball, skin, 0.104, 0.14, 0.115, 0, 1.57, 0.085);
    part(runner, ball, 0x292429, 0.12, 0.103, 0.123, 0, 1.65, 0.065);
    part(runner, limb, skin, 0.064, 0.11, 0.063, 0, 1.43, 0.066);
    part(runner, ball, dark, 0.182, 0.128, 0.14, 0, 0.91, 0);
    let sides = [];
    for (let s of [-1, 1]) {
      let joint = (r, c) => part(runner, limb, c, r, 1, r);
      let stripe = part(runner, box, dark, 0.221, 0.086, 0.224, s * 0.09, 1.297, 0.066);
      stripe.rotation.z = 0.64 * s;
      sides.push([
        joint(0.076, dark),
        joint(0.057, dark),
        joint(0.055, fabric),
        joint(0.044, skin),
        part(runner, ball, 0xf2e8dc, 0.063, 0.051, 0.121),
      ]);
    }
    people.push([runner, sides]);
  }
  function bone(mesh, a, b) {
    const v = b.clone().sub(a);
    mesh.position.copy(a).lerp(b, 0.5);
    mesh.scale.y = v.length();
    mesh.quaternion.setFromUnitVectors(up, v.normalize());
  }
  function animate(t, mode) {
    group.visible = true;
    for (let [k, m] of materials)
      m.color.set(k).multiplyScalar(mode === 2 ? 0.63 : mode === 1 ? 0.91 : 1);
    birds.forEach(({ b, wings }, i) => {
      b.visible = mode !== 2;
      let a = t * 0.084 + i * 0.037,
        r = 63 + (i % 4) * 4 + i * 0.64;
      b.position.set(-12 + sin(a) * r, 28 + i * 0.27 + 2.05 * sin(2 * a + i), -51 - cos(a) * r);
      b.rotation.y = PI / 2 - a;
      wings[0].rotation.z = 0.47 * sin(11 * t + i * 4);
      wings[1].rotation.z = -wings[0].rotation.z;
    });
    people.forEach(([runner, sides], i) => {
      let r = 37.11 + 1.22 * (i % 4),
        l = 84.39,
        arc = PI * r,
        loop = 2 * l + 2 * arc;
      let s = (t * (2.79 + 0.18 * (i % 3)) + i * 6.2 + 20) % loop;
      let x, z, a;
      if (s < l) {
        x = r;
        z = s - l / 2;
        a = 0;
      } else if (s < l + arc) {
        a = -(s - l) / r;
        x = cos(a) * r;
        z = l / 2 - sin(a) * r;
      } else if (s < 2 * l + arc) {
        a = PI;
        x = -r;
        z = l / 2 - (s - l - arc);
      } else {
        a = PI - (s - 2 * l - arc) / r;
        x = cos(a) * r;
        z = -l / 2 - sin(a) * r;
      }
      runner.rotation.y = a;
      let phase = t * (8.76 + 0.33 * (i % 3)) + i;
      runner.position.set(x - 94, 0.245 + 0.078 * (1 - cos(phase * 2)) * 0.5, z + 145);
      for (let k = 0; k < 2; k++) {
        let sign = k ? 1 : -1,
          [thigh, shin, upper, lower, foot] = sides[k],
          q = phase + k * PI;
        let hip = v(sign * 0.093, 0.893, 0),
          knee = hip
            .clone()
            .add(v(0, -0.415 * cos(0.28 + 0.58 * sin(q)), 0.415 * sin(0.28 + 0.58 * sin(q))));
        let bend = 0.39 + 0.7 * Math.max(0, -cos(q)) - 0.43 * sin(q);
        let ankle = knee.clone().add(v(0, -0.414 * cos(bend), -0.414 * sin(bend)));
        bone(thigh, hip, knee);
        bone(shin, knee, ankle);
        foot.position.copy(ankle);
        foot.position.z += 0.051;
        foot.rotation.x = bend * 0.49;
        let shoulder = v(sign * 0.176, 1.344, 0.051),
          elbow = shoulder
            .clone()
            .add(v(sign * 0.041, -0.264 * cos(-0.62 * sin(q) - 0.3), 0.264 * sin(-0.62 * sin(q) - 0.3)));
        bone(upper, shoulder, elbow);
        bone(
          lower,
          elbow,
          elbow
            .clone()
            .add(v(-sign * 0.043, 0.23 * sin(0.27 - 0.69 * sin(q)), 0.23 * cos(0.27 - 0.69 * sin(q)))),
        );
      }
    });
  }
  animate.hide = () => (group.visible = false);
  return animate;
}
