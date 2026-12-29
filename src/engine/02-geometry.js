// 4P3X AI™ · © 2026 Kyzel Kreates™
const T = THREE,
  V = (...v) => new T.Vector3(...v),
  sin = Math.sin,
  cos = Math.cos;
const snow = 0xe1f6ff,
  ice = 0x8cbbd7,
  steel = 0x2c526b,
  mint = 0x4fffd4,
  gold = 0xffb637,
  green = 0x63ffae;
function group(p, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function mesh(p, c, geo, x, y, z, lit = true) {
  let o = new T.Mesh(
    geo,
    typeof c === 'object'
      ? c
      : lit
        ? new T.MeshPhongMaterial({ color: c, specular: 0x52636c, shininess: 43 })
        : new T.MeshBasicMaterial({ color: c })
  );
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function block(p, c, x, y, z, w, h, d, r = 0, lit = true) {
  let g = new T.BoxGeometry(w, h, d, ...(r ? [6, 6, 6] : []));
  if (r) {
    let a = g.attributes.position,
      n = g.attributes.normal,
      lim = V(w / 2 - r, h / 2 - r, d / 2 - r);
    for (let i = 0; i < a.count; i++) {
      let v = V().fromBufferAttribute(a, i),
        q = v
          .clone()
          .divide(V(w, h, d))
          .multiplyScalar(2);
      let u = q.clone().clampScalar(-0.333334, 0.333334).multiplyScalar(3).multiply(lim),
        dir = q.sub(q.clone().clampScalar(-0.333334, 0.333334)).normalize();
      v.copy(u).addScaledVector(dir, r);
      a.setXYZ(i, ...v.toArray());
      n.setXYZ(i, ...dir.toArray());
    }
  }
  return mesh(p, c, g, x, y, z, lit);
}
function ball(p, c, x, y, z, r, h = r, d = r, lit = true) {
  let o = mesh(p, c, new T.SphereGeometry(1, 20, 12), x, y, z, lit);
  o.scale.set(r, h, d);
  return o;
}
function cyl(p, c, x, y, z, r, h, b = r, lit = true, sides = 32) {
  return mesh(p, c, new T.CylinderGeometry(r, b, h, sides), x, y, z, lit);
}
function ring(p, c, x, y, z, r, w, lit = true, arc = PI * 2) {
  let o = mesh(p, c, new T.TorusGeometry(r, w, 7, 48, arc), x, y, z, lit);
  o.rotation.x = -PI / 2;
  return o;
}
function rod(p, c, a, b, r, lit = true) {
  let u = V(...a),
    v = V(...b),
    d = v.clone().sub(u);
  let o = cyl(p, c, ...u.add(v).multiplyScalar(0.5).toArray(), r, d.length(), r, lit, 12);
  o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return o;
}
function plus(p, c, x, y, z, s) {
  block(p, c, x, y, z, s, s * 0.32, s * 0.135, s * 0.055);
  block(p, c, x, y, z, s * 0.32, s, s * 0.135, s * 0.055);
}

function weld(p) {
  p.updateWorldMatrix(true, true);
  let inv = p.matrixWorld.clone().invert();
  let batches = [[], []];
  p.traverse((o) => {
    if (o.isMesh && !o.material.map && !o.material.transparent)
      batches[+!!o.material.isMeshBasicMaterial].push(o);
  });
  batches.forEach((list, j) => {
    if (!list.length) return;
    let size = list.reduce((s, o) => s + o.geometry.attributes.position.count, 0),
      index = [];
    let pos = new Float32Array(size * 3),
      norm = new Float32Array(size * 3),
      rgb = new Float32Array(size * 3),
      k = 0;
    for (let o of list) {
      let g = o.geometry,
        m = inv.clone().multiply(o.matrixWorld),
        nm = new T.Matrix3().getNormalMatrix(m),
        v = V(),
        ix = g.index,
        at = g.attributes;
      for (let i = 0; i < (ix || at.position).count; i++) index.push(k / 3 + (ix ? ix.getX(i) : i));
      for (let id = 0; id < at.position.count; id++) {
        v.fromBufferAttribute(at.position, id).applyMatrix4(m).toArray(pos, k);
        v.fromBufferAttribute(at.normal, id).applyNormalMatrix(nm).toArray(norm, k);
        if (at.color) v.fromBufferAttribute(at.color, id).toArray(rgb, k);
        else o.material.color.toArray(rgb, k);
        k += 3;
      }
      o.removeFromParent();
      g.dispose();
      o.material.dispose();
    }
    let geo = new T.BufferGeometry();
    geo.setIndex(index);
    for (let [key, a] of Object.entries({ position: pos, normal: norm, color: rgb }))
      geo.setAttribute(key, new T.BufferAttribute(a, 3));
    mesh(
      p,
      j
        ? new T.MeshBasicMaterial({ vertexColors: true })
        : new T.MeshPhongMaterial({ vertexColors: true, shininess: 44, specular: 0x475862 }),
      geo,
      0,
      0,
      0
    );
  });
}
function radial() {
  let el = document.createElement('canvas');
  el.width = el.height = 128;
  let ctx = el.getContext('2d'),
    g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [x, a] of [
    [0, 1],
    [0.32, 0.46],
    [0.68, 0.11],
    [1, 0],
  ])
    g.addColorStop(x, 'rgba(255,255,255,' + a + ')');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(el);
}
const soft = radial();
function glow(p, c, x, y, z, r, a = 0.5) {
  let o = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: c,
      opacity: a,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  o.position.set(x, y, z);
  o.scale.setScalar(r);
  p.add(o);
  return o;
}
function shade(p, x, y, z, w, h) {
  let o = mesh(
    p,
    new T.MeshBasicMaterial({
      map: soft,
      color: 0x000818,
      opacity: 0.91,
      transparent: true,
      depthWrite: false,
    }),
    new T.PlaneGeometry(w, h),
    x,
    y,
    z
  );
  o.rotation.x = -PI / 2;
  return o;
}
function studio(bg) {
  let s = new T.Scene();
  s.background = new T.Color(bg);
  s.add(new T.HemisphereLight(0xe8faff, 0x436e96, 1.44));
  for (let [x, y, z, c, i] of [
    [-4, 8, 5, 0xfff5e8, 2.05],
    [2, 4, -5, 0x52e7ff, 2.7],
    [6, 2, 3, 0x66b4ff, 0.62],
  ]) {
    let l = new T.DirectionalLight(c, i);
    l.position.set(x, y, z);
    s.add(l);
  }
  return s;
}
