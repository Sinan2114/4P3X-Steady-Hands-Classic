// 4P3X AI™ · © 2026 Kyzel Kreates™
const beat01 = (x) => clamp(x, 0, 1);
function easeBeat(x) {
  const t = beat01(x);
  return t * t * (3 - 2 * t);
}

function closestEdge(points, x, z, out, side = 0) {
  for (let i = 0; i < points.length; i++) {
    const [a, b] = points[i],
      [c, d] = points[(i + 1) % points.length],
      u = c - a,
      v = d - b;
    const f = beat01(((x - a) * u + (z - b) * v) / (u * u + v * v || 1));
    const px = a + u * f,
      pz = b + v * f,
      dist = (x - px) ** 2 + (z - pz) ** 2;
    if (dist >= out.d2) continue;
    out.d2 = dist;
    out.x = px;
    out.z = pz;
    out.side = side;
    out.index = i;
    out.yaw = -Math.atan2(v, u);
  }
}
function nearestRim(q, side = 0) {
  if (q.y > 0.619 && !side) return null;
  const edge = { d2: Infinity },
    dx = 0.196 - 0.101 * q.grab;
  if (side <= 0) closestEdge(q.o.hole, q.x - dx, q.z, edge, -1);
  if (side >= 0) closestEdge(q.o.hole, q.x + dx, q.z, edge, 1);
  edge.gap = Math.max(0, Math.sqrt(edge.d2) - 0.048);
  return edge;
}
function faultPoint(q) {
  if (q.fault === 'left' || q.fault === 'right') return nearestRim(q, q.fault === 'left' ? -1 : 1);
  if (q.fault !== 'piece') return null;
  const edge = { d2: Infinity };
  q.o.piece.forEach(([x, z], i) => {
    const [u, v] = q.o.piece[(i + 1) % q.o.piece.length];
    for (const [a, b] of [
      [q.x + x * 1.015, q.z + z * 1.015],
      [q.x + (x + u) * 0.5, q.z + (z + v) * 0.5],
    ]) {
      if (!contains(q.o.hole, a, b)) closestEdge(q.o.hole, a, b, edge);
    }
  });
  return Number.isFinite(edge.d2) ? edge : null;
}

function springJaw(jaw, side) {
  const tracks = [];
  jaw.traverse((m) => {
    if (!m.isMesh) return;
    const p = m.geometry.attributes.position,
      rest = p.array.slice(),
      bend = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const f = beat01((-p.getZ(i) - 0.09) / 1.97);
      bend[i] = side * Math.sin(PI * f);
    }
    tracks.push({ p, rest, bend });
  });
  let prior = 0;
  return (amount) => {
    if (amount === prior) return;
    prior = amount;
    for (const { p, rest, bend } of tracks) {
      for (let i = 0; i < p.count; i++) p.setX(i, rest[i * 3] + amount * bend[i]);
      p.needsUpdate = true;
    }
  };
}

function pinStar(parent, colour, n = 4) {
  const sh = new T.Shape();
  for (let j = 0; j < 2 * n; j++) {
    const a = (j * PI) / n,
      r = j % 2 ? 0.32 : 1;
    if (!j) sh.moveTo(0, r);
    else sh.lineTo(sin(a) * r, cos(a) * r);
  }
  sh.closePath();
  const obj = mesh(
    parent,
    new T.MeshBasicMaterial({ color: colour, side: T.DoubleSide }),
    new T.ShapeGeometry(sh),
    0,
    0,
    0
  );
  obj.rotation.x = -PI / 2;
  return obj;
}
function edgeBeacon(parent) {
  const root = group(parent);
  const shine = glow(root, 0xff8914, 0, 0, 0, 0.72, 0);
  const rail = block(root, 0xffb82c, 0, 0.012, 0, 0.26, 0.026, 0.053, 0.012, false);
  const flash = group(root);
  const core = pinStar(flash, 0xffffcf);
  const sparks = Array.from({ length: 7 }, (_, i) =>
    block(flash, i % 2 ? 0xffc621 : 0xfffcec, 0, 0, 0, 0.022, 0.025, 0.116, 0, false)
  );
  return (edge, t) => {
    root.visible = !!edge;
    if (!root.visible) return;
    root.position.set(edge.x, 0.625, edge.z);
    rail.rotation.y = edge.yaw;
    rail.material.color.setHex(0xff492e);
    rail.scale.x = 1.22;
    shine.material.opacity = 0.97;
    const quiet = unhurried(),
      full = !quiet && data.pref.motion === 0;
    const f = full ? beat01(t / 290) : 0;
    core.scale.setScalar(0.104 + 0.11 * (1 - f));
    core.rotation.z = 1.66 * f;
    core.position.y = 0.068;
    sparks.forEach((sp, i) => {
      sp.visible = full && f < 1;
      if (!sp.visible) return;
      const a = (i * 2 * PI) / 7 + 0.36,
        r = 0.125 + (0.21 + 0.075 * (i % 3)) * f;
      sp.position.set(r * sin(a), 0.07 + 0.16 * sin(f * PI), r * cos(a));
      sp.rotation.y = a;
      sp.scale.z = 1 - f * f;
    });
  };
}

function makeCatchTray(s) {
  const tray = group(s),
    pan = group(tray);
  block(pan, 0x14223d, 0, -0.115, 0, 2.82, 0.24, 1.76, 0.118);
  block(pan, 0xf26631, 0, -0.032, 0, 2.75, 0.2, 1.69, 0.09);
  block(pan, 0xffce52, 0, 0.034, 0, 2.66, 0.114, 1.57, 0.055);
  block(pan, 0x183145, 0, 0.088, 0, 2.48, 0.061, 1.39, 0.029);
  block(pan, 0x106365, 0, 0.125, 0, 2.32, 0.018, 1.24, 0.008);
  for (const k of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      block(pan, 0x358885, k * (0.81 + 0.076 * i), 0.149, 0, 0.037, 0.026, 0.82, 0.009);
    const star = pinStar(pan, 0xffdb60, 5);
    star.position.set(k * 0.918, 0.17, 0);
    star.scale.setScalar(0.182);
  }
  weld(pan);
  const shadow = shade(tray, 0, 0.152, 0, 1.78, 1.04);
  const burst = Array.from({ length: 10 }, (_, i) =>
    pinStar(tray, i % 2 ? 0xffd43a : 0xfff8d8, i % 3 ? 4 : 5)
  );
  function draw(q, part, cam, ar, width, elapsed) {
    const still = unhurried(),
      full = !still && data.pref.motion === 0;
    const time = still ? 1120 : elapsed;
    const f = easeBeat((time - 278) / 576),
      lift = beat01(time / 300);
    const slide = easeBeat((time - 320) / 243);
    const bounce =
      full && time > 854
        ? Math.abs(sin((time - 854) / 46)) * Math.exp((854 - time) / 90) * 0.22
        : 0;
    const scale = Math.min(width * 0.193, (width / ar) * 0.125);
    const at = V(ar > 1.55 ? 0.59 : 0, -0.681 - (1 - slide) * 0.53, 0).unproject(cam);
    const dir = cam.getWorldDirection(V());
    at.addScaledVector(dir, (3 - at.y) / dir.y);
    tray.visible = slide > 0;
    tray.position.copy(at);
    tray.scale.setScalar(scale);
    const o = q.o;
    const arc = full ? sin(PI * f) : 0;
    const startX = o.x + q.x * o.scale,
      startZ = o.z + q.z * o.scale;
    const size = (1 - f) * o.scale + f * scale * 0.85;
    const y =
      (q.y - 0.229 + lift * 0.94) * (1 - f) +
      f * (at.y + 0.076 * scale) +
      scale * (arc * 1.55 + bounce);
    part.position.set(
      (startX * (1 - f) + at.x * f - o.x) / o.scale,
      y,
      (startZ * (1 - f) + at.z * f - o.z) / o.scale
    );
    part.scale.set(size / o.scale, size, size / o.scale);
    part.rotation.y = arc * 0.44;
    part.rotation.z = arc * 0.17;
    part.rotation.x = arc * 0.31;
    shadow.material.opacity = f * 0.85;
    burst.forEach((star, i) => {
      const r = beat01((time - 726 - i * 7) / 540);
      star.visible = !!q.perfect && (full ? r > 0 && r < 1 : i < 4);
      if (!star.visible) return;
      const a = full ? (2 * PI * i) / burst.length + 0.25 : (PI / 2) * i + 0.74;
      star.position.set((1.29 + r * 0.52) * cos(a), 0.53, (0.79 + r * 0.55) * sin(a));
      star.scale.setScalar(full ? sin(PI * r) * (0.13 + 0.064 * (i % 2)) : 0.112);
      star.rotation.z = r * 2;
    });
    if (time >= 854 && !q.landed) {
      q.landed = true;
      if (!still) tone('plink');
    }
  }
  return { tray, draw };
}
function precisionRig(s, jaws) {
  const bow = jaws.map((a, i) => springJaw(a, i ? 1 : -1));
  const root = group(s),
    light = edgeBeacon(root);
  const shadows = [-1, 1].map(() => shade(root, 0, 0, 0, 1, 0.8));
  const catcher = makeCatchTray(s);
  function draw(q, focus, won, hit, now, elapsed) {
    catcher.tray.visible = false;
    root.visible = !!q && focus && !won;
    if (!q) return;
    const hold = unhurried() ? 0 : sin(PI * q.grab) * 0.052;
    const age = now - (q.clampedAt ?? -999);
    const spring =
      data.pref.motion === 0 && !unhurried() && age >= 0 && age < 300
        ? 0.037 * sin(age / 38) * Math.exp(-age / 126)
        : 0;
    bow.forEach((fn) => fn(q.grab * 0.043 + hold + spring));
    if (!root.visible) return;
    root.position.set(q.o.x, 0, q.o.z);
    root.scale.set(q.o.scale, 1, q.o.scale);
    light(hit ? q.contact : null, elapsed);
    const floor = 0.245,
      high = beat01((q.y - floor) / 1.18);
    shadows.forEach((v, i) => {
      const dx = (i ? 1 : -1) * (0.196 - 0.101 * q.grab);
      v.visible = !q.closed && q.grab < 0.96;
      v.position.set(q.x + dx + 0.066 * high, floor, q.z + 0.039 + 0.11 * high);
      v.material.opacity = 0.88 - 0.52 * high;
      v.scale.setScalar(0.19 + 0.41 * high);
    });
  }
  return { draw, catcher };
}
