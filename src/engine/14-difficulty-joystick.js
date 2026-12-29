// 4P3X AI™ · © 2026 Kyzel Kreates™
const masterNames = ['Relaxed', 'Standard', 'Advanced', 'Expert', 'Nightmare'];

function readMasters(value) {
  if (!isRecord(value)) throw Error('Invalid precision settings');
  const { level, speed, adaptive, streak } = value;
  if (
    typeof adaptive !== 'boolean' ||
    ![level, speed, streak].every(Number.isInteger) ||
    level < 0 ||
    level >= masterNames.length ||
    speed < 10 ||
    speed > 100 ||
    streak < 0 ||
    streak > 6
  )
    throw Error('Invalid precision settings');
  return { level, speed, adaptive, streak };
}

let fineStick = false;

// Measure displacement from the first touch, even if the thumb lands off centre.
function guideStick(drag, event, pad, nub) {
  if (!pad || !nub) return;
  const bounds = pad.getBoundingClientRect();
  const radius = (drag.radius ??= clamp(Math.min(bounds.width, bounds.height) * 0.72, 52, 72));
  const dx = event.clientX - drag.ox;
  const dz = event.clientY - drag.oy;
  const distance = Math.hypot(dx, dz);
  const x = dx / (distance || 1);
  const z = dz / (distance || 1);
  const travel = clamp((distance / radius - 0.12) / 0.88, 0, 1);
  const gain = travel ** 2.2;

  // Brake immediately on reversal or a deliberate return towards centre.
  if ((drag.ax || 0) * x + (drag.az || 0) * z < 0) drag.ax = drag.az = 0;
  drag.u = x * gain;
  drag.v = z * gain;
  if (gain < Math.hypot(drag.ax || 0, drag.az || 0)) {
    drag.ax = drag.u;
    drag.az = drag.v;
  }
  if (!gain) drag.ax = drag.az = 0;

  const span = Math.max(
    0,
    Math.min(bounds.width - nub.offsetWidth, bounds.height - nub.offsetHeight) / 2 - 2
  );
  nub.style.transform = 'translate(' + x * span * travel + 'px,' + z * span * travel + 'px)';
}

// Integrate the 58 ms response over the frame so a slower screen travels the same distance.
function stickSpeed(drag, dt) {
  if (!Number.isFinite(dt) || dt <= 0) return [0, 0];
  if (dt > 0.2) {
    drag.ax = drag.az = 0;
    return [0, 0];
  }
  const tau = 0.058;
  const gain = 1 - Math.exp(-dt / tau);
  const scale = (data.masters.speed / 80) * (fineStick ? 0.3 : 1);
  function axis(key, target) {
    const previous = drag[key] || 0;
    drag[key] = previous + (target - previous) * gain;
    return scale * (target + ((previous - target) * gain * tau) / dt);
  }
  return [axis('ax', drag.u || 0), axis('az', drag.v || 0)];
}

function masterRound(q, run) {
  const { level, adaptive, streak } = data.masters;
  if (!level) return; // Relaxed uses only the base extraction rules.

  const world = worldOf(run.p);
  const tier = [20, 50, 100, 150, 190, 200].findIndex((stop) => world < stop);
  const soloBonus = adaptive && data.players === 1 ? streak * 0.017 : 0;
  const difficulty = clamp(0.11 * level + 0.055 * tier + (0.13 * world) / 199 + soloBonus, 0, 1);
  const factor = [1, 0.8, 0.65, 0.5, 0.35][level] * (1 - 0.2 * difficulty);
  const still = data.pref.motion === 2;
  const variant = world + q.o.id;
  const hazard = variant % 4;
  const m = (q.master = {
    d: difficulty,
    factor,
    limit: 0.147 * factor,
    age: 0,
    fatigue: 0,
    load: 1 + (variant % 3) * 0.18 + difficulty * 0.23,
    fragile: !still && (variant % 3 === 0 || level === 4),
    hold: 0,
    tolerance: 1300 - 540 * difficulty,
  });
  q.gate = !still && (world >= 20 || level >= 2 || variant % 3 === 1);
  if (q.gate) q.slide = 0;

  const { good, safe, press, tick, move } = q;
  m.centre = () => Math.hypot(q.x, q.z) <= m.limit * (1 - 0.13 * m.fatigue);
  q.good = () =>
    good() && Math.hypot(q.x - q.pinX, q.z - q.pinZ) < q.baseGrip * factor * (1 - 0.14 * m.fatigue);
  q.safe = () => safe() && m.centre();

  // Check pressure both during animation and on release between frames.
  function cracked() {
    if (!m.fragile || !m.hold || q.step !== 'ready' || !q.good()) return false;
    if (performance.now() - m.hold <= m.tolerance) return false;
    m.hold = 0;
    q.fail('crack');
    return true;
  }
  q.press = () => {
    if (!q.alive || q.remain > 0 || cracked()) return;
    m.hold = 0;
    m.tap = null;
    if (q.step === 'held' && !m.centre()) return q.fail('piece');
    press();
  };

  // Only manual steering feels the load. The automatic grip still centres on the pin.
  m.steer = (dx, dz) => {
    if (dx || dz) m.tap = null;
    const mass = q.closed ? m.load : 1;
    const shift = q.closed ? (q.o.id % 2 ? 1 : -1) * difficulty * 0.12 : 0;
    q.move(q.x + dx / mass, q.z + (dz + shift * dx) / mass);
  };

  // A short green tap holds wind and shutters still until release, movement or expiry.
  function tapDelay(dt) {
    const tap = m.tap;
    if (!tap) return 0;
    if (tap.step !== q.step || tap.x !== q.x || tap.z !== q.z || performance.now() > tap.until) {
      m.tap = null;
      return 0;
    }
    const wait = Math.min(dt, tap.left);
    tap.left -= wait;
    if (wait < dt) m.tap = null;
    return wait;
  }

  // Each of the four fields is sampled at the midpoint of short substeps.
  function drift(time, step) {
    const force = (0.018 + 0.055 * difficulty) * (1 + 0.7 * m.fatigue) * (fineStick ? 0.45 : 1);
    let wind = 0,
      lift = 0;
    switch (hazard) {
      case 0:
        wind = Math.cos(time * 1.9);
        break;
      case 1:
        wind = Math.sin(time * 20);
        lift = Math.cos(18 * time);
        break;
      case 2:
        wind = Math.cos(4 * time) * Math.sin(1.7 * time);
        lift = Math.sin(3 * time);
        break;
      case 3:
        lift = Math.sin(time * 1.55) * m.load;
        break;
    }
    move(q.x + step * force * (wind + 0.3 * Math.sin(3 * time)), q.z + step * force * lift);
  }

  q.tick = (dt) => {
    if (!q.alive || !Number.isFinite(dt) || dt <= 0 || cracked()) return;
    dt -= tapDelay(dt);
    if (dt <= 0) return;
    // The committed lift still checks the jaws and outline, with fatigue frozen.
    if (q.locked) return tick(dt);
    const count = Math.ceil(dt * 120);
    const step = dt / count;
    for (let i = 0; i < count && q.alive; i++) {
      const midpoint = m.age + step * 0.5;
      m.age += step;
      m.fatigue = still ? 0 : clamp((m.age - 8) / 26, 0, 1);
      if (q.gate) {
        m.angle = m.age * (1.65 + 1.55 * difficulty);
        q.slide = 0.5 - 0.5 * Math.cos(m.angle);
      }
      if (!still && (q.step === 'ready' || q.step === 'held') && !(m.hold && q.good())) {
        drift(midpoint, step);
      }
      if (q.alive) tick(step);
    }
  };
}
