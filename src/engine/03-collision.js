// 4P3X AI™ · © 2026 Kyzel Kreates™
const tokens = [
  ['Sun gear', -0.94, -2.037, 0.928, 0xff9714, 100, 0],
  ['Pulse core', 0.94, -2.037, 0.928, 0xff3359, 100, 1],
  ['Night star', -0.93, -0.102, 0.919, 0x9d62ff, 200, 2],
  ['Cloud puff', 0.93, -0.102, 0.919, 0x13d5ff, 100, 3],
  ['Lucky leaf', -3.161, -0.49, 0.702, 0x52e671, 200, 4],
  ['Power cell', 3.161, -0.49, 0.702, 0xff7e22, 300, 5],
  ['Flower cog', -1.122, 3.306, 0.793, 0xff4f95, 200, 6],
  ['Blue jewel', 1.122, 3.306, 0.793, 0x478aff, 200, 7],
  ['Turbo wheel', -1.212, 5.189, 0.735, 0x05ddc0, 300, 8],
  ['Spark plug', 1.212, 5.189, 0.735, 0xffcb23, 300, 9],
].map(([name, x, z, scale, col, value, id]) => {
  const points = [],
    level = value / 100;
  function poly(n, r, d, rot = -PI / 2) {
    for (let i = 0; i < n * 2; i++) {
      let a = rot + (i * PI) / n,
        l = i % 2 ? d : r;
      points.push([cos(a) * l, sin(a) * l]);
    }
  }
  function radialShape(fn) {
    for (let j = 0; j < 64; j++) {
      let a = (j * PI) / 32;
      let r = fn(a);
      points.push([cos(a) * r, sin(a) * r]);
    }
  }
  switch (id) {
    case 0:
    case 8:
      for (let i = 0; i < (id ? 8 : 10); i++)
        for (let [f, r] of [
          [0, 0.503],
          [0.15, 0.625],
          [0.55, 0.625],
          [0.7, 0.503],
        ]) {
          let a = (2 * PI * (i + f)) / (id ? 8 : 10);
          points.push([r * cos(a), r * sin(a)]);
        }
      break;
    case 1:
      for (let j = 0; j < 64; j++) {
        let a = (PI * j) / 32;
        points.push([
          0.61 * sin(a) ** 3,
          -0.036 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) - 0.046,
        ]);
      }
      break;
    case 2:
      poly(5, 0.68, 0.363);
      break;
    case 3:
      radialShape((a) => 0.49 - 0.067 * sin(5 * a) + 0.049 * cos(2 * a));
      break;
    case 4:
      radialShape((a) => 0.5 - 0.126 * cos(a * 4));
      break;
    case 5:
      points.push(
        [-0.35, -0.45],
        [-0.17, -0.45],
        [-0.17, -0.57],
        [0.17, -0.57],
        [0.17, -0.45],
        [0.35, -0.45],
        [0.35, 0.486],
        [-0.35, 0.486]
      );
      break;
    case 6:
      radialShape((a) => 0.516 + 0.096 * cos(6 * a));
      break;
    case 7:
      points.push([0, -0.62], [0.5, -0.23], [0.5, 0.23], [0, 0.62], [-0.5, 0.23], [-0.5, -0.23]);
      break;
    case 9:
      points.push(
        [-0.051, -0.612],
        [0.34, -0.612],
        [0.155, -0.119],
        [0.47, -0.119],
        [-0.175, 0.65],
        [-0.084, 0.118],
        [-0.456, 0.118]
      );
      break;
  }
  let hole = points.map(([x, z]) => {
    let a = 0.42 + 0.059 * level,
      r = Math.hypot(x, z),
      v = 1 - a + (0.865 - 0.032 * level - (1 - a) * 0.64) / r;
    return [x * v, z * v];
  });
  let piece = points.map(([x, z]) => [x * 0.865, z * 0.865]);
  const drift = [
    [-0.12, 0.055],
    [0.1, 0.04],
    [0.123, 0.04],
    [-0.106, -0.052],
    [0.132, -0.07],
    [-0.077, 0.146],
    [-0.163, 0.033],
    [0.17, 0.05],
    [0.145, 0.068],
    [-0.119, 0.068],
  ][id];
  return {
    id,
    name,
    x,
    z,
    scale,
    col,
    value,
    level,
    hole,
    piece,
    drift: drift.map((v) => v * (level === 1 ? 1 : 1.64)),
  };
});
function contains(poly, x, z) {
  let inside = false;
  for (let i = 0, k = poly.length - 1; i < poly.length; k = i++) {
    let [a, b] = poly[k],
      [c, d] = poly[i];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside;
  }
  return inside;
}
// Use one jaw radius for the aim cue, the descent, the pinch and the lift.
// The rendered aim ring previously demanded more clearance than the collision.
const classicJawRadius = 0.071;
function pointSegmentSquared(x, z, a, b, c, d) {
  const dx = c - a,
    dz = d - b,
    lengthSquared = dx * dx + dz * dz;
  const t = lengthSquared ? clamp(((x - a) * dx + (z - b) * dz) / lengthSquared, 0, 1) : 0;
  return (a + t * dx - x) ** 2 + (b + t * dz - z) ** 2;
}
function segmentsTouch(a, b, c, d, e, f, g, h) {
  if (
    Math.max(a, c) < Math.min(e, g) ||
    Math.min(a, c) > Math.max(e, g) ||
    Math.max(b, d) < Math.min(f, h) ||
    Math.min(b, d) > Math.max(f, h)
  )
    return false;
  const sideE = (c - a) * (f - b) - (d - b) * (e - a),
    sideG = (c - a) * (h - b) - (d - b) * (g - a);
  const sideA = (g - e) * (b - f) - (h - f) * (a - e),
    sideC = (g - e) * (d - f) - (h - f) * (c - e);
  return sideE * sideG <= 0 && sideA * sideC <= 0;
}
// Full swept circle against each rim segment, including contact at a vertex.
// Checking a few perimeter samples misses narrow inward notches.
function circleFits(o, x, z, r, fromX = x, fromZ = z) {
  if (!(r >= 0) || !contains(o.hole, x, z)) return false;
  const r2 = r * r,
    moving = fromX !== x || fromZ !== z;
  const left = Math.min(fromX, x) - r,
    right = Math.max(fromX, x) + r;
  const top = Math.min(fromZ, z) - r,
    bottom = Math.max(fromZ, z) + r;
  for (let i = 0, j = o.hole.length - 1; i < o.hole.length; j = i++) {
    const a = o.hole[j][0],
      b = o.hole[j][1],
      c = o.hole[i][0],
      d = o.hole[i][1];
    if (
      (a < left && c < left) ||
      (a > right && c > right) ||
      (b < top && d < top) ||
      (b > bottom && d > bottom)
    )
      continue;
    if (pointSegmentSquared(x, z, a, b, c, d) <= r2) return false;
    if (
      moving &&
      (pointSegmentSquared(fromX, fromZ, a, b, c, d) <= r2 ||
        pointSegmentSquared(a, b, fromX, fromZ, x, z) <= r2 ||
        pointSegmentSquared(c, d, fromX, fromZ, x, z) <= r2 ||
        segmentsTouch(fromX, fromZ, x, z, a, b, c, d))
    )
      return false;
  }
  return true;
}
function partFits(o, x, z) {
  // A connected outline fits iff it starts inside and never touches or
  // crosses the boundary. Apply the existing 1.5% pad to the whole outline.
  const scale = 1.015,
    piece = o.piece,
    hole = o.hole;
  let a = x + piece[0][0] * scale,
    b = z + piece[0][1] * scale;
  if (!contains(hole, a, b)) return false;
  for (let i = piece.length - 1; i >= 0; i--) {
    const c = x + piece[i][0] * scale,
      d = z + piece[i][1] * scale;
    const left = Math.min(a, c),
      right = Math.max(a, c),
      top = Math.min(b, d),
      bottom = Math.max(b, d);
    for (let j = 0, k = hole.length - 1; j < hole.length; k = j++) {
      const e = hole[k][0],
        g = hole[j][0];
      if ((e < left && g < left) || (e > right && g > right)) continue;
      const f = hole[k][1],
        h = hole[j][1];
      if ((f < top && h < top) || (f > bottom && h > bottom)) continue;
      if (segmentsTouch(a, b, c, d, e, f, g, h)) return false;
    }
    a = c;
    b = d;
  }
  return true;
}
// The base attempt owns motion and collisions. The difficulty layer adds
// shutters, drift and pressure without changing the order of these phases.
// aim → lower → ready → pinch → held → lift → win. A rim contact ends in buzz.
function attempt(o, assist, emit) {
  const [pinX, pinZ] = o.drift;
  const q = {
    o,
    x: o.id % 2 ? -0.57 : 0.57,
    z: -0.25,
    y: 1.03,
    targetY: 1.03,
    step: 'aim',
    closed: false,
    grab: 0,
    remain: 0.32,
    alive: true,
    pinX,
    pinZ,
    gate: false,
    slide: 1,
    baseGrip: assist ? 0.127 : 0.087,
    locked: false,
  };
  // Auto-alignment travels from the two current tips to the pin. Some
  // concave rims leave both endpoints clear but obstruct the path.
  q.good = () =>
    Math.hypot(q.x - pinX, q.z - pinZ) < q.baseGrip && !contact(pinX, pinZ, 0.196, q.x, q.z);
  function contact(x, z, gap, oldX = x, oldZ = z, oldGap = gap) {
    if (!circleFits(o, x - gap, z, classicJawRadius, oldX - oldGap, oldZ)) return 'left';
    if (!circleFits(o, x + gap, z, classicJawRadius, oldX + oldGap, oldZ)) return 'right';
    return '';
  }
  q.aimClear = () => !contact(q.x, q.z, 0.196);
  q.open = () => !q.gate || q.slide >= 0.66;
  // A vertical lift tests the same outline at several heights. Cache only the
  // geometry of this attempt, never the moving gate or height.
  let pieceX, pieceZ, fitsPiece, tipX, tipZ, tipGap, blockedTip;
  q.safe = () => {
    if (!q.open()) return false;
    if (pieceX !== q.x || pieceZ !== q.z) {
      pieceX = q.x;
      pieceZ = q.z;
      fitsPiece = partFits(o, q.x, q.z);
    }
    return fitsPiece;
  };
  q.hit = () => {
    if (q.y <= 0.619) {
      const sep = 0.196 - 0.101 * q.grab;
      if (tipX !== q.x || tipZ !== q.z || tipGap !== sep) {
        tipX = q.x;
        tipZ = q.z;
        tipGap = sep;
        blockedTip = contact(q.x, q.z, sep);
      }
      if (blockedTip) {
        q.fault = blockedTip;
        return true;
      }
    }
    if (q.closed && q.y >= 0.393 && q.y < 0.855 && !q.safe()) {
      q.fault = q.open() ? 'piece' : 'gate';
      return true;
    }
    return false;
  };
  function end(result) {
    if (!q.alive) return;
    q.step = result;
    q.alive = false;
    emit(result);
  }
  q.fail = (cause = 'challenge') => {
    if (q.alive) {
      q.fault = cause;
      end('buzz');
    }
  };
  q.move = (x, z) => {
    // Accept steering while the camera settles. The press guard below
    // still prevents an accidental lower from the piece-selection tap.
    if (
      !q.alive ||
      (q.remain > 0 && q.step !== 'aim') ||
      !Number.isFinite(x) ||
      !Number.isFinite(z) ||
      !['aim', 'ready', 'held'].includes(q.step)
    )
      return;
    const nextX = clamp(x, -1.25, 1.25),
      nextZ = clamp(z, -1.25, 1.25);
    if (nextX === q.x && nextZ === q.z) return;
    if (q.y <= 0.619) {
      const gap = 0.196 - 0.101 * q.grab,
        dx = nextX - q.x,
        dz = nextZ - q.z;
      const hitAt = (f) => contact(q.x + dx * f, q.z + dz * f, gap, q.x, q.z);
      let fault = hitAt(1);
      if (fault) {
        // A fast drag must stop at the first contact, even if its endpoint
        // would be clear on the opposite side of a narrow notch.
        let lo = 0,
          hi = 1;
        for (let i = 0; i < 12; i++) {
          const f = (lo + hi) / 2,
            side = hitAt(f);
          if (side) {
            hi = f;
            fault = side;
          } else lo = f;
        }
        q.x += dx * hi;
        q.z += dz * hi;
        q.fail(fault);
        return;
      }
    }
    q.x = nextX;
    q.z = nextZ;
  };
  q.press = () => {
    if (!q.alive || q.remain > 0) return;
    switch (q.step) {
      case 'aim':
        q.step = 'lower';
        q.targetY = 0.229;
        emit('lower');
        break;
      case 'ready':
        if (!q.good()) {
          emit('miss');
          return;
        }
        q.move(pinX, pinZ);
        if (!q.alive) return;
        q.step = 'pinch';
        emit('grip');
        break;
      case 'held':
        if (!q.open()) {
          q.fail('gate');
          break;
        }
        q.locked = true;
        q.step = 'lift';
        q.targetY = 1.21;
        emit('lift');
        break;
    }
  };
  q.tick = (dt) => {
    if (!q.alive || !Number.isFinite(dt) || dt <= 0) return;
    if (q.remain > 0) {
      const wait = Math.min(dt, q.remain);
      q.remain -= wait;
      dt -= wait;
      if (!dt) return;
    }
    let count = Math.ceil(dt * 144);
    for (let j = 0; j < count; j++) {
      const t = dt / count;
      if (q.step === 'pinch') {
        const previousGap = 0.196 - 0.101 * q.grab;
        q.grab = Math.min(1, q.grab + t * 5.7);
        const side = contact(q.x, q.z, 0.196 - 0.101 * q.grab, q.x, q.z, previousGap);
        if (side) {
          q.fail(side);
          return;
        }
        if (q.grab >= 1) {
          q.closed = true;
          q.step = 'held';
          emit('held');
        }
      }
      if (q.y !== q.targetY) {
        q.y = approach(q.y, q.targetY, t * (assist ? 1.03 : 1.36));
        if (q.hit()) {
          end('buzz');
          return;
        }
        if (q.y === q.targetY) {
          if (q.step === 'lower') {
            q.step = 'ready';
            emit('ready');
          } else {
            end('win');
            return;
          }
        }
      }
    }
  };
  return q;
}
