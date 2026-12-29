// 4P3X AI™ · © 2026 Kyzel Kreates™
const faceTint = 0xf4a274,
  chocolate = 0x3b1d29,
  coffee = 0x231322,
  tuft = 0x542331,
  berry = 0xf34d51,
  navy = 0x1e405e,
  contrast = 0xfff3d3,
  pyjama = 0x79d6db,
  trim = 0x187591;
function stroke3(p, c, points, r, lit = true, tess = 12) {
  const geo = new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map((v) => V(...v))),
    tess,
    r,
    7,
    false
  );
  return mesh(p, c, geo, 0, 0, 0, lit);
}
function oval(p, c, x, y, z, a, b, d, roll = 0, lit = true, sub = 14) {
  let o = mesh(
    p,
    c,
    new T.SphereGeometry(1, sub, Math.max(6, Math.floor(sub * 0.72))),
    x,
    y,
    z,
    lit
  );
  o.scale.set(a, b, d);
  o.rotation.z = roll;
  return o;
}
function lowGloss(p, intensity = 0x191414) {
  p.traverse((o) => {
    if (o.material?.specular) {
      o.material.specular.setHex(intensity);
      o.material.shininess = 28;
    }
  });
  return p;
}
function colouredSurface(p, pts, ids, cols, shine = 0x151110) {
  const shape = new T.BufferGeometry();
  shape.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  shape.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  shape.setIndex(ids);
  shape.computeVertexNormals();
  shape.computeBoundingSphere();
  return mesh(
    p,
    new T.MeshPhongMaterial({ vertexColors: true, specular: shine, shininess: 27 }),
    shape,
    0,
    0,
    0
  );
}
let headTemplate;
function sculptPip() {
  const model = new T.Group(),
    head = group(model),
    hair = group(head);
  head.name = 'head';

  const pos = [],
    ind = [],
    col = [],
    complexion = new T.Color(faceTint),
    blush = new T.Color(0xf25754);
  const faceProfile = [
    [-1.47, 0.02, 0.08, 0.27],
    [-1.412, 0.47, 0.48, 0.24],
    [-1.29, 0.79, 0.71, 0.2],
    [-1.05, 1.095, 0.932, 0.16],
    [-0.731, 1.323, 1.053, 0.118],
    [-0.431, 1.443, 1.154, 0.071],
    [-0.166, 1.441, 1.196, 0.036],
    [0.215, 1.421, 1.21, 0.009],
    [0.515, 1.409, 1.193, -0.018],
    [0.91, 1.325, 1.102, -0.025],
    [1.23, 1.074, 0.878, -0.015],
    [1.44, 0.647, 0.589, -0.02],
    [1.54, 0.03, 0.04, 0],
  ];
  function sample(y) {
    let i = 0;
    while (i < faceProfile.length - 2 && faceProfile[i + 1][0] < y) i++;
    const a = faceProfile[i],
      b = faceProfile[i + 1],
      k = clamp((y - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * k);
  }
  function front(x, y) {
    const [w, r, d] = sample(y);
    return d + r * Math.sqrt(Math.max(0, 1 - (x * x) / (w * w)));
  }
  let nx = 56,
    ny = 38;
  for (let iy = 0; iy <= ny; iy++) {
    let y = -1.47 + (3.01 * iy) / ny,
      [w, r, d] = sample(y);
    for (let ix = 0; ix < nx; ix++) {
      let a = (2 * PI * ix) / nx,
        x = w * sin(a),
        z = d + r * cos(a);
      pos.push(x, y, z);
      let c = complexion
        .clone()
        .lerp(
          blush,
          0.7 *
            Math.exp(-(((Math.abs(x) - 0.951) / 0.345) ** 2 + ((y + 0.412) / 0.208) ** 2)) *
            Math.max(0, cos(a))
        );
      c.multiplyScalar(
        1 - 0.14 * clamp((y - 0.58) * 2, 0, 1) - 0.121 * clamp((-0.81 - y) * 1.6, 0, 1)
      );

      const front = Math.max(0, cos(a));
      const orbitShade = Math.exp(-(((Math.abs(x) - 0.55) / 0.42) ** 2 + ((y - 0.04) / 0.28) ** 2));
      const sideLight = clamp(
        0.87 + 0.19 * front + 0.06 * x - 0.115 * orbitShade * front,
        0.6,
        1.12
      );
      c.multiplyScalar(sideLight);
      c.r += 0.029 * (1 - front);
      c.b += 0.03 * clamp((-y - 0.41) * 0.73, 0, 1);
      col.push(...c.toArray());
      let id = iy * nx + ix,
        j = iy * nx + ((ix + 1) % nx);
      if (iy < ny) ind.push(id, j, id + nx, j, j + nx, id + nx);
    }
  }
  colouredSurface(head, pos, ind, col);

  oval(hair, coffee, 0, 0.423, -0.326, 1.57, 1.411, 1.375, 0, true, 26);
  oval(hair, chocolate, -0.51, 1.013, 0.207, 1.025, 0.858, 0.925, 0.226, true, 24);
  oval(hair, chocolate, 0.636, 1.02, 0.111, 0.913, 0.815, 0.879, -0.24, true, 22);
  for (let k of [-1, 1]) {
    oval(hair, chocolate, k * 1.334, 0.439, 0.078, 0.267, 0.786, 0.7, k * -0.24);
    oval(hair, coffee, k * 1.372, 0.13, 0.329, 0.111, 0.436, 0.225, -k * 0.126);
    oval(head, faceTint, 1.458 * k, -0.23, -0.018, 0.318, 0.402, 0.257, -0.22 * k);
    oval(head, 0xcf6547, 1.507 * k, -0.24, 0.187, 0.152, 0.222, 0.067, -0.27 * k);
    oval(head, 0xffb77d, 1.427 * k, -0.325, 0.202, 0.084, 0.121, 0.071);
    oval(head, 0xfabb36, 1.542 * k, -0.541, 0.162, 0.103, 0.127, 0.101);
    oval(head, 0xffed92, 1.521 * k, -0.512, 0.236, 0.043, 0.047, 0.039);
  }
  oval(hair, berry, 0.726, 1.473, -0.233, 0.693, 0.277, 0.654, -0.374);
  oval(hair, coffee, 0.931, 1.737, -0.421, 0.743, 0.738, 0.769, -0.48, true, 18);
  for (let i = 0; i < 7; i++) {
    let a = (i * 2 * PI) / 7;
    oval(
      hair,
      i % 2 === 0 ? chocolate : tuft,
      0.944 + 0.43 * cos(a),
      1.739 + 0.403 * sin(a),
      -0.233,
      0.377,
      0.358,
      0.509,
      a * 0.5
    );
  }
  stroke3(
    hair,
    berry,
    [
      [-1.475, 0.409, 0.315],
      [-1.26, 1.035, 0.798],
      [-0.735, 1.415, 0.845],
      [0, 1.594, 0.736],
      [0.744, 1.459, 0.621],
      [1.231, 1.143, 0.53],
      [1.48, 0.4, 0.31],
    ],
    0.17,
    true,
    26
  );
  stroke3(
    hair,
    0xffb45b,
    [
      [-1.465, 0.429, 0.462],
      [-1.226, 1.055, 0.969],
      [-0.735, 1.453, 1.006],
      [0, 1.659, 0.888],
      [0.744, 1.512, 0.775],
      [1.289, 1.203, 0.651],
      [1.515, 0.427, 0.46],
    ],
    0.033,
    true,
    26
  );
  oval(hair, chocolate, -0.505, 1.055, 0.898, 1.004, 0.457, 0.405, 0.33, true, 26);
  oval(hair, chocolate, 0.891, 0.947, 0.775, 0.692, 0.374, 0.366, -0.504, true, 21);
  oval(hair, tuft, -0.497, 1.157, 0.995, 0.838, 0.313, 0.333, 0.335, true, 22);
  oval(hair, tuft, 0.935, 0.996, 0.941, 0.572, 0.208, 0.216, -0.541);
  stroke3(
    hair,
    0x753337,
    [
      [-1.101, 0.991, 1.154],
      [-0.768, 1.153, 1.281],
      [-0.35, 1.286, 1.314],
      [0.021, 1.366, 1.219],
    ],
    0.026
  );
  stroke3(
    hair,
    0x743337,
    [
      [0.764, 1.179, 1.078],
      [1.055, 1.018, 1.143],
      [1.244, 0.842, 1.068],
    ],
    0.019
  );

  for (let k of [-1, 1]) {
    let x = k * 0.609,
      y = 0.005;
    let eye = group(model, x, y, front(x, y) - 0.021);
    eye.name = 'eye' + k;
    eye.rotation.y = k * 0.362;
    oval(eye, coffee, 0, 0.034, 0, 0.389, 0.418, 0.136, -k * 0.059, true, 22);
    oval(eye, 0xfff8e9, 0.004, -0.014, 0.021, 0.371, 0.4, 0.139, 0, true, 22);
    oval(eye, coffee, -k * 0.034, 0.003, 0.12, 0.253, 0.32, 0.092, 0, true, 18);
    oval(eye, 0x874228, -k * 0.034, -0.018, 0.15, 0.214, 0.279, 0.089, 0, true, 18);
    oval(eye, 0x190f19, -k * 0.034, 0.024, 0.211, 0.179, 0.226, 0.047, 0, true, 18);
    oval(eye, 0xffffff, -k * 0.034 - 0.066, 0.15, 0.254, 0.069, 0.076, 0.025, 0, false);
    oval(eye, 0xfff4d2, -k * 0.034 + 0.085, -0.055, 0.252, 0.029, 0.031, 0.019, 0, false);
    stroke3(
      eye,
      coffee,
      [
        [k * 0.291, 0.167, 0.044],
        [k * 0.386, 0.18, 0.017],
        [k * 0.462, 0.231, -0.022],
      ],
      0.036
    );
    weld(eye);
    lowGloss(eye);
    const brow = group(model, x, 0.555, front(x, 0.555) + 0.013);
    brow.name = 'brow' + k;
    brow.rotation.y = k * 0.384;
    stroke3(
      brow,
      chocolate,
      [
        [-k * 0.3, -0.014, 0.003],
        [-k * 0.132, 0.074, 0.032],
        [k * 0.094, 0.087, 0.021],
        [k * 0.264, 0.031, -0.014],
        [k * 0.362, -0.036, -0.057],
      ],
      0.064
    );
    weld(brow);
    lowGloss(brow);
    for (let [u, v] of [
      [0.792, -0.431],
      [0.934, -0.359],
      [1.034, -0.463],
      [0.894, -0.536],
    ]) {
      oval(head, 0xaf4d32, k * u, v, front(u, v) + 0.008, 0.032, 0.033, 0.022, 0, true, 9);
    }
  }

  oval(head, 0xc46444, 0, -0.408, 1.196, 0.177, 0.086, 0.081);
  oval(head, 0xf39560, 0, -0.312, 1.214, 0.226, 0.169, 0.196, 0, true, 22);
  oval(head, 0xffb680, -0.039, -0.27, 1.385, 0.091, 0.04, 0.025);
  const mouth = group(model);
  mouth.name = 'smile';
  function lip(a, b, width, color, layer) {
    let pts = [],
      ids = [],
      colors = [];
    let c = new T.Color(color);
    for (let i = 0; i <= 28; i++) {
      let v = i / 14 - 1,
        x = width * v;
      for (let y of [a(v), b(v)]) {
        pts.push(x, y, front(x, y) + layer);
        colors.push(...c.toArray());
      }
      let j = 2 * i;
      if (i < 28) ids.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
    }
    colouredSurface(mouth, pts, ids, colors);
  }
  lip(
    (t) => -0.703 + 0.095 * t * t,
    (t) => -0.998 + 0.39 * t * t,
    0.54,
    0x51202b,
    0.029
  );
  lip(
    (t) => -0.717 + 0.079 * t * t,
    (t) => -0.806 + 0.168 * t * t,
    0.476,
    0xfff8e7,
    0.046
  );
  lip(
    (t) => -0.89 - 0.012 * t * t,
    (t) => -0.971 + 0.069 * t * t,
    0.241,
    0xee6b70,
    0.053
  );
  for (let k of [-1, 1])
    oval(mouth, 0x8d3c2a, k * 0.537, -0.601, front(0.537, -0.6) + 0.018, 0.04, 0.054, 0.035);
  weld(mouth);
  lowGloss(mouth, 0x060403);
  let gasp = group(model, 0, -0.768, 1.165);
  gasp.name = 'gasp';
  oval(gasp, 0x622036, 0, 0, 0, 0.166, 0.167, 0.052);
  oval(gasp, 0xf1807f, 0, -0.076, 0.042, 0.091, 0.035, 0.016);
  weld(gasp);
  weld(head);
  lowGloss(head, 0x140f12);
  return model;
}

function noseIndicator(parent, x, y, z, r) {
  const light = group(parent, x, y, z);
  light.name = 'nose-indicator';
  light.visible = false;
  light.scale.setScalar(r);
  const lensGeo = new T.SphereGeometry(1, 28, 18),
    pos = lensGeo.attributes.position;
  const colour = [],
    rim = new T.Color(0x930020),
    glass = new T.Color(0xff0011),
    core = new T.Color(0xff6243);
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i),
      b = pos.getY(i),
      front = Math.max(0, pos.getZ(i));
    const lit = rim.clone().lerp(glass, clamp(front * 1.95 + 0.35 * b, 0, 1));
    lit.lerp(core, Math.exp(-5 * ((a + 0.23) ** 2 + (b - 0.25) ** 2)) * 0.99);
    colour.push(...lit.toArray());
  }
  lensGeo.setAttribute('color', new T.Float32BufferAttribute(colour, 3));
  const lens = mesh(light, new T.MeshBasicMaterial({ vertexColors: true }), lensGeo, 0, 0, 0);
  lens.scale.set(1, 0.927, 0.795);
  oval(light, 0xfff3c0, -0.307, 0.332, 0.705, 0.202, 0.123, 0.056, 0.37, false, 12);
  oval(light, 0xffb895, -0.077, 0.498, 0.647, 0.076, 0.065, 0.052, 0, false, 9);
  const spill = glow(light, 0xff0c04, 0, 0, 0.31, 6.33, 0.97);
  spill.material.blending = T.NormalBlending;
  return light;
}
function humanHead(p, x, y, z, size) {
  headTemplate ??= sculptPip();
  const pivot = group(p, x, y, z),
    model = headTemplate.clone(true);
  pivot.add(model);
  pivot.scale.setScalar(size);
  pivot.rotation.x = -PI / 2;
  const eye = [-1, 1].map((k) => model.getObjectByName('eye' + k)),
    brow = [-1, 1].map((k) => model.getObjectByName('brow' + k));
  const noseLight = noseIndicator(model, 0, -0.313, 1.257, 0.308);
  const smile = model.getObjectByName('smile'),
    gasp = model.getObjectByName('gasp');
  function react(t, hit = false, clear = false) {
    let still = t === 0,
      blink = still ? 1 : clamp((Math.abs((t % 4.9) - 3.26) - 0.029) * 11, 0.028, 1);
    for (let i = 0; i < 2; i++) {
      let k = i === 0 ? -1 : 1;
      eye[i].scale.y = hit ? 0.072 : clear && i === 1 ? 0.044 : blink;
      eye[i].rotation.z = k * (hit ? 0.296 : clear ? 0.12 : 0);
      brow[i].position.y = hit ? 0.424 : clear ? 0.61 : 0.554 + (still ? 0 : 0.019 * sin(t * 1.8));
      brow[i].rotation.z = k * (hit ? 0.256 : clear ? 0.12 : 0);
    }
    noseLight.visible = !!hit;
    smile.visible = !hit;
    gasp.visible = hit;
    model.rotation.z = hit ? -0.053 : clear ? 0.073 : 0.024;
  }
  react(0);
  return { pivot, react };
}

function pipHand(parent, k, x, y, z, size) {
  let p = group(parent, x, y, z);
  p.rotation.y = 0.071 * k;
  p.scale.setScalar(size);
  oval(p, faceTint, 0, 0, 0, 0.497, 0.287, 0.606);
  for (let i = 0; i < 4; i++) {
    let x = (i - 1.5) * 0.229,
      h = [0.415, 0.461, 0.438, 0.338][i],
      a = 0.31 + [0.022, 0.035, 0.004, -0.026][i];
    let finger = oval(p, faceTint, k * x * 1.08, 0.004, a + h * 0.56, 0.128, 0.17, h);
    finger.rotation.y = k * (i - 1.3) * 0.061;
    oval(p, 0xffc3aa, k * x * 1.14, 0.136, a + h * 1.145, 0.071, 0.036, 0.093);
  }
  oval(p, faceTint, -0.481 * k, -0.009, 0.092, 0.189, 0.19, 0.383).rotation.y = -0.61 * k;
  return p;
}

function garment(parent, color, rows, holes = [], roll = 0.15, top = 0.49, base = -0.13) {
  const section = [];
  for (let i = 0; i < rows.length - 1; i++) {
    let a = rows[Math.max(0, i - 1)],
      b = rows[i],
      c = rows[i + 1],
      d = rows[Math.min(rows.length - 1, i + 2)];
    for (let j = 0; j < 3; j++) {
      let t = j / 3;
      section.push(
        b.map((v, k) =>
          k === 0
            ? v + (c[k] - v) * t
            : v +
              0.5 *
                t *
                (c[k] -
                  a[k] +
                  t * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + t * (-a[k] + 3 * v - 3 * c[k] + d[k])))
        )
      );
    }
  }
  section.push(rows[rows.length - 1]);
  const boundary = section
    .map(([z, x, w]) => new T.Vector2(x - w + roll, -z))
    .concat(
      section
        .slice()
        .reverse()
        .map(([z, x, w]) => new T.Vector2(x + w - roll, -z))
    );
  const holes2 = holes.map((i) => {
    let o = tokens[i];
    return o.hole.map(([u, v]) => new T.Vector2(o.x + o.scale * u, -o.z - o.scale * v));
  });
  const tri = T.ShapeUtils.triangulateShape(boundary, holes2),
    pts = [],
    idx = [],
    colors = [];
  const tint = new T.Color(color);
  for (let [x, y] of boundary.concat(...holes2)) {
    pts.push(x, top, -y);
    colors.push(...tint.toArray());
  }
  for (let f of tri) idx.push(...f);
  let n = section.length;
  for (let side of [-1, 1]) {
    let last = [];
    for (let [j, sample] of [
      [0.46, 0.08],
      [0.798, 0.247],
      [0.968, 0.405],
      [1, 0.59],
      [0.903, 0.856],
      [0.62, 1],
    ].entries()) {
      let ringIdx = [];
      section.forEach(([z, x, w], i) => {
        let v = pts.length / 3;
        ringIdx.push(v);
        pts.push(x + side * (w - roll + roll * sample[0]), top + (base - top) * sample[1], z);
        colors.push(
          ...tint
            .clone()
            .multiplyScalar(1 - 0.36 * sample[1])
            .toArray()
        );
        if (i > 0) {
          let u = j ? last[i] : side === 1 ? 2 * n - i - 1 : i;
          let a = j ? last[i - 1] : side === 1 ? 2 * n - i : i - 1;
          if (side > 0) idx.push(a, u, v, a, v, v - 1);
          else idx.push(a, v, u, a, v - 1, v);
        }
      });
      last = ringIdx;
    }
  }

  for (let i of [0, n - 1]) {
    let [z, x, w] = section[i];
    let off = pts.length / 3;
    for (let [u, y] of [
      [-w + roll, top],
      [w - roll, top],
      [w - roll * 0.12, base],
      [-w + roll * 0.12, base],
    ]) {
      pts.push(x + u, y, z);
      colors.push(...tint.clone().multiplyScalar(0.75).toArray());
    }
    idx.push(...(i === 0 ? [0, 1, 2, 2, 3, 0] : [0, 2, 1, 2, 0, 3]).map((x) => off + x));
  }
  return colouredSurface(parent, pts, idx, colors);
}
function dressPatient(scene, p, cut) {
  const seaBlue = 0x155769,
    light = 0xeaffef;
  shade(scene, 0, -0.226, -5.36, 8.4, 5.1);
  block(p, seaBlue, 0, -0.066, -5.453, 5.603, 0.29, 3.82, 0.139);
  block(p, 0xeffff8, 0, 0.109, -5.463, 5.44, 0.444, 3.69, 0.221);
  for (let k of [-1, 1]) {
    stroke3(
      p,
      0xb3d5d7,
      [
        [k * 2.444, 0.339, -6.764],
        [k * 2.104, 0.345, -6.49],
        [k * 2.014, 0.34, -6.38],
      ],
      0.026
    );
    stroke3(
      p,
      0xb3d5d7,
      [
        [k * 2.349, 0.33, -4.015],
        [k * 2.03, 0.34, -4.311],
        [k * 1.766, 0.34, -4.448],
      ],
      0.028
    );
  }
  shade(scene, 0, 0.346, -5.184, 5.41, 4.534);

  oval(p, faceTint, 0, 0.289, -3.992, 0.604, 0.397, 1.021);

  for (let k of [-1, 1]) {
    for (let z of [-2.52, -0.33, 3.15, 5.91])
      shade(scene, k * (z < 0 ? 2.74 : 1.15), -0.221, z + 0.22, 3.86, 3.82);

    pipHand(p, k, k * 3.57, 0.23, 1.704, 1.01);
    garment(
      p,
      faceTint,
      [
        [-2.061, k * 2.721, 0.596],
        [-1.856, k * 2.796, 0.643],
        [-1.337, k * 2.999, 0.647],
        [-0.876, k * 3.113, 0.712],
        [-0.341, k * 3.195, 0.727],
        [0.09, k * 3.272, 0.683],
        [0.829, k * 3.435, 0.463],
        [1.433, k * 3.544, 0.346],
        [1.671, k * 3.581, 0.354],
      ],
      [k < 0 ? 4 : 5],
      0.134,
      0.484,
      -0.105
    );
    const cuff = group(p, k * 3.476, 0.195, 1.043);
    cuff.rotation.y = k * 0.149;
    if (k > 0) {
      block(cuff, 0xfffcf2, 0, 0.05, 0.026, 1.007, 0.676, 0.426, 0.136);
      for (let j = -2; j <= 2; j++)
        block(cuff, navy, -0.023 + j * 0.106, 0.395, 0.042, j === 1 ? 0.071 : 0.036, 0.013, 0.194);
      block(cuff, berry, 0.327, 0.383, 0.04, 0.104, 0.022, 0.172);
    } else {
      oval(cuff, faceTint, 0, 0.079, 0.342, 0.366, 0.195, 0.297);
    }

    garment(
      p,
      pyjama,
      [
        [-3.527, k * 1.539, 0.265],
        [-3.413, k * 1.901, 0.671],
        [-3.118, k * 2.33, 0.7],
        [-2.506, k * 2.572, 0.791],
        [-2.087, k * 2.666, 0.854],
        [-1.921, k * 2.708, 0.806],
      ],
      [],
      0.265,
      0.506,
      -0.139
    );
    const seam = group(p, k * 2.682, 0.214, -1.989);
    seam.rotation.y = k * 0.169;
    block(seam, trim, 0, 0.034, 0, 1.781, 0.611, 0.354, 0.127);
    block(seam, light, 0, 0.044, 0.032, 1.707, 0.655, 0.111, 0.053);

    garment(
      p,
      faceTint,
      [
        [1.686, k * 0.999, 0.852],
        [2.269, k * 1.033, 0.929],
        [2.985, k * 1.117, 0.902],
        [3.47, k * 1.125, 0.84],
        [4.03, k * 1.127, 0.78],
        [4.69, k * 1.162, 0.81],
        [5.218, k * 1.217, 0.812],
        [5.647, k * 1.279, 0.709],
        [6.212, k * 1.286, 0.47],
        [6.376, k * 1.292, 0.442],
      ],
      [k < 0 ? 6 : 7, k < 0 ? 8 : 9],
      0.128,
      0.489,
      -0.171
    );

    let foot = group(p, k * 1.31, 0.181, 6.716);
    foot.rotation.y = k * 0.215;
    oval(foot, 0xfff7e1, 0, 0.078, 0.091, 0.58, 0.443, 0.823, 0, true, 20);
    oval(foot, berry, 0, 0.071, 0.429, 0.536, 0.413, 0.533, 0, true, 21);
    block(foot, contrast, 0, 0.057, -0.445, 1.195, 0.85, 0.718, 0.253);
    for (let i = 0; i < 2; i++) {
      let l = group(foot, 0, 0.069, -0.603 + i * 0.198);
      l.rotation.x = PI * 0.5;
      cyl(l, i ? berry : trim, 0, 0, 0, 0.612, 0.124).scale.z = 0.746;
    }

    garment(
      p,
      0x235476,
      [
        [1.239, k * 0.901, 0.891],
        [1.458, k * 0.944, 1.014],
        [2.17, k * 1.019, 1.021],
        [2.394, k * 1.041, 1.026],
      ],
      [],
      0.197,
      0.533,
      -0.094
    );
    block(p, 0x3d80a1, k * 1.037, 0.265, 2.285, 1.997, 0.598, 0.288, 0.119);
    block(p, 0x78b8cb, k * 1.036, 0.563, 2.24, 1.823, 0.019, 0.035);
    stroke3(
      p,
      0x518ca5,
      [
        [1.103 * k, 0.554, 1.347],
        [1.291 * k, 0.554, 1.628],
        [1.712 * k, 0.544, 1.797],
      ],
      0.024
    );
  }
  garment(
    p,
    pyjama,
    [
      [-3.696, 0, 1.028],
      [-3.594, 0, 1.64],
      [-3.349, 0, 2.044],
      [-2.883, 0, 2.115],
      [-1.95, 0, 2.027],
      [-1.103, 0, 1.948],
      [-0.341, 0, 1.937],
      [0.437, 0, 1.941],
      [1.146, 0, 2.003],
      [1.296, 0, 1.874],
    ],
    [0, 1, 2, 3],
    0.185,
    0.503,
    -0.196
  );

  block(p, trim, 0, 0.279, 1.266, 3.813, 0.529, 0.226, 0.102);
  block(p, light, 0, 0.536, 1.256, 3.618, 0.034, 0.069, 0.016);
  block(p, trim, 0, 0.509, -0.797, 0.089, 0.015, 3.977, 0);
  for (let z of [-2.454, -1.548, -0.639, 0.278, 0.964]) {
    cyl(p, trim, 0, 0.535, z, 0.089, 0.036, 0.089, true, 12);
    cyl(p, contrast, 0, 0.558, z, 0.067, 0.024, 0.067, true, 12);
  }
  for (let k of [-1, 1]) {
    let collar = [
      [0.012, -3.119],
      [0.482, -3.738],
      [1.041, -3.527],
      [0.542, -3.015],
      [0.246, -3.128],
      [0.511, -2.946],
      [0.315, -2.742],
    ];
    let sh = new T.Shape(collar.map(([x, z]) => new T.Vector2(x * k, -z)));
    cut(p, light, sh, 0.519, 0.046, 0.017);
    stroke3(
      p,
      trim,
      collar.slice(2).map(([x, z]) => [x * k, 0.593, z]),
      0.025
    );
    for (let j = 0; j < 4; j++) {
      const x = k * (0.413 + j * 0.41);
      block(p, light, x, 0.524, -1.096, 0.121, 0.019, 0.05);
    }
  }
  oval(p, faceTint, 0, 0.513, -3.688, 0.532, 0.175, 0.533);

  const screen = group(p, -3.892, 0.058, -5.414);
  block(screen, 0x164256, 0, 0, 0, 1.798, 0.391, 1.58, 0.181);
  block(screen, 0xb6eaec, 0, 0.1, 0, 1.753, 0.351, 1.506, 0.161);
  block(screen, 0x073349, 0, 0.279, 0, 1.532, 0.102, 1.26, 0.046);
  const pts = [
    [-0.66, 0],
    [-0.386, 0],
    [-0.263, -0.156],
    [-0.121, 0.205],
    [0.011, -0.421],
    [0.166, 0.304],
    [0.311, 0],
    [0.647, 0],
  ];
  for (let i = 1; i < pts.length; i++)
    rod(
      screen,
      mint,
      [pts[i - 1][0], 0.352, pts[i - 1][1]],
      [pts[i][0], 0.352, pts[i][1]],
      0.033,
      false
    );
  for (let j = 0; j < 3; j++)
    block(
      screen,
      j === 2 ? gold : 0x54e9e1,
      -0.495 + j * 0.216,
      0.358,
      0.424,
      0.131,
      0.038,
      0.058,
      0,
      false
    );

  const lightX = 3.897,
    lightZ = -5.39;
  cyl(p, navy, lightX, 0.029, lightZ, 0.759, 0.39, 0.797);
  cyl(p, contrast, lightX, 0.225, lightZ, 0.664, 0.156, 0.751);
  cyl(p, 0x7c223b, lightX, 0.347, lightZ, 0.559, 0.169, 0.591);
  const lamp = oval(scene, berry, lightX, 0.437, lightZ, 0.507, 0.253, 0.507, 0, true, 22);
  const flare = glow(scene, 0xff2316, lightX, 0.93, lightZ, 3.998, 0);
  for (let i = 0; i < 3; i++) {
    const off = 0.433 * (i - 1);
    let b = block(
      p,
      0xffcb59,
      lightX + off,
      -0.189,
      lightZ - 1.043 + 0.117 * Math.abs(i - 1),
      0.093,
      0.049,
      0.324
    );
    b.rotation.y = -off * 0.996;
  }
  for (let k of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      let x = k * (3.326 + j * 0.887),
        z = -7.291 + j * 0.232;
      let points = [];
      for (let i = 0; i < 8; i++) {
        let r = i % 2 ? 0.066 : j ? 0.162 : 0.257;
        points.push(new T.Vector2(x + r * cos((i * PI) / 4), -z - r * sin((i * PI) / 4)));
      }
      cut(p, gold, new T.Shape(points), -0.239, 0.041, 0.009);
    }
    for (let i = 0; i < 3; i++)
      block(p, 0x6ce4cd, k * 3.97, -0.216, 4.347 + i * 0.357, 0.631, 0.035, 0.117).rotation.y =
        k * 0.484;
    let cross = group(p, k * 3.962, -0.193, 6.502);
    cross.rotation.x = -PI / 2;
    plus(cross, 0x8af4d7, 0, 0, 0, 0.833);
  }
  const head = humanHead(scene, 0, 0.921, -5.278, 0.921);
  return { lamp, flare, head };
}
