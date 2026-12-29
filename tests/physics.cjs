// 4P3X AI™ · © 2026 Kyzel Kreates™
// Run with Node.js. Add --all to cover all ten level and grip combinations per slot.
'use strict';
const assert = require('node:assert/strict');
const {
  data,
  clock,
  circleFits,
  partFits,
  makeDie,
  attempt,
  masterRound,
  guideStick,
  stickSpeed,
  setFine,
} = require('./physics-fixture.cjs');
const near = (a, b, eps = 1e-10) =>
  assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}, tolerance ${eps}`);
const pad = { getBoundingClientRect: () => ({ width: 94, height: 88 }) };
const nub = { style: {}, offsetWidth: 34, offsetHeight: 34 };
function stick(d, x, y = 0) {
  guideStick(d, { clientX: x, clientY: y }, pad, nub);
}
function integrate(schedule) {
  const d = { ox: 0, oy: 0 };
  stick(d, 72);
  return schedule.reduce((sum, dt) => sum + dt * stickSpeed(d, dt)[0], 0);
}
const frames = (hz) => Array.from({ length: hz }, () => 1 / hz);
const uneven = Array.from({ length: 10 }, () => [0.009, 0.091]).flat();
for (const speed of [10, 40, 100]) {
  data.masters.speed = speed;
  const ref = integrate(frames(120));
  for (const schedule of [frames(10), frames(15), frames(30), frames(60), frames(144), uneven]) {
    near(integrate(schedule), ref);
    setFine(true);
    near(integrate(schedule), ref * 0.3);
    setFine(false);
  }
}
data.masters.speed = 40;
const d = { ox: 0, oy: 0 };
stick(d, 3, 3);
assert.deepEqual(stickSpeed(d, 0.02), [0, 0]);
stick(d, 70);
assert.ok(stickSpeed(d, 0.05)[0] > 0);
stick(d, -70);
assert.ok(stickSpeed(d, 0.01)[0] < 0);
stick(d, 0);
assert.deepEqual(stickSpeed(d, 0.02), [0, 0]);
stick(d, 70);
assert.deepEqual(stickSpeed(d, 0.21), [0, 0]);
assert.deepEqual(stickSpeed(d, NaN), [0, 0]);

// Both a near-tangent circle and a long polygon edge can slip through
// discrete sampling. Probe an inward notch between the historical sample points.
const notch = {
  hole: [
    [-1, -1],
    [1, -1],
    [1, 1],
    [0.23, 1],
    [0.23, 0.01],
    [0.22, 0.01],
    [0.22, 1],
    [-1, 1],
  ],
  piece: [
    [-0.7, -0.4],
    [0.7, -0.4],
    [0.7, 0.4],
    [-0.7, 0.4],
  ],
};
assert.equal(partFits(notch, 0, 0), false);
assert.equal(partFits(notch, 0, -0.44), true);
assert.ok(circleFits(notch, -0.4, 0.33, 0.06) && circleFits(notch, 0.4, 0.33, 0.06));
assert.equal(circleFits(notch, -0.4, 0.33, 0.06, 0.4, 0.33), false);
const square = {
  hole: [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ],
};
assert.equal(circleFits(square, 0, 0.901, 0.1), false);
assert.equal(circleFits(square, 0, 0.899, 0.1), true);
const prototype = makeDie(0, 0);
function newRound(id, idx, level, assist = true, shape = null) {
  const events = [];
  data.masters.level = level;
  const q = attempt(shape || makeDie(id, idx), assist, (event) => events.push(event));
  masterRound(q, { p: id });
  if (q.master) q.master.load += 0.12 * (q.o.level - 1);
  q.remain = 0;
  q.events = events;
  return q;
}
const falling = newRound(0, 0, 0, true, { ...prototype, ...square });
falling.move(0.74, 0);
assert.equal(falling.aimClear(), false);
falling.press();
falling.tick(0.99);
assert.equal(falling.fault, 'right');
const sweep = newRound(0, 0, 0, true, { ...prototype, ...notch });
sweep.move(-0.5, 0.4);
sweep.press();
sweep.tick(0.9);
sweep.move(0.6, 0.4);
assert.equal(sweep.fault, 'right');
assert.equal(sweep.step, 'buzz');
assert.ok(sweep.x < 0.22);
sweep.press();
sweep.tick(0.9);
sweep.fail('late');
assert.equal(sweep.events.filter((s) => s === 'buzz').length, 1);
const pinchShape = {
  ...prototype,
  drift: [0, 0],
  hole: [
    [-1, -1],
    [1, -1],
    [1, 1],
    [0.1, 1],
    [0.1, 0],
    [0.09, 0],
    [0.09, 1],
    [-1, 1],
  ],
};
const pinch = newRound(0, 0, 0, true, pinchShape);
pinch.move(0, 0);
pinch.press();
pinch.tick(0.9);
pinch.press();
pinch.tick(0.3);
assert.equal(pinch.step, 'buzz');
assert.equal(pinch.fault, 'right');

const held = newRound(0, 0, 4);
held.move(0, 0);
held.press();
held.tick(0.8);
held.move(held.pinX, held.pinZ);
held.press();
held.tick(0.2);
assert.equal(held.step, 'held');
held.master.age = 20;
held.master.fatigue = (20 - 8) / 26;
held.move(held.master.limit * (1 - 0.13 * held.master.fatigue) - 0.000001, 0);
held.slide = 1;
assert.ok(held.safe());
held.press();
held.move(1, 1);
held.press();
held.tick(1.1);
assert.equal(held.step, 'win');
assert.equal(held.events.filter((s) => s === 'win').length, 1);
// A real board has an inward notch between a legal wider-grip position
// and the pin. It should say to move closer, not turn green and then buzz.
const offset = newRound(97, 5, 0);
offset.move(-0.17815638054072866, -0.09132646085763726);
assert.ok(offset.aimClear());
offset.press();
offset.tick(0.8);
assert.ok(Math.hypot(offset.x - offset.pinX, offset.z - offset.pinZ) < offset.baseGrip);
assert.equal(offset.good(), false);
offset.press();
assert.equal(offset.events.at(-1), 'miss');
assert.ok(offset.alive);

const pressure = newRound(0, 0, 4);
pressure.move(0, 0);
pressure.press();
pressure.tick(0.8);
pressure.move(pressure.pinX, pressure.pinZ);
pressure.master.hold = clock.now();
clock.time += 1500;
pressure.tick(0.016);
assert.equal(pressure.fault, 'crack');
const blocked = newRound(0, 0, 4);
blocked.move(0, 0);
blocked.press();
blocked.tick(0.8);
blocked.move(blocked.pinX, blocked.pinZ);
blocked.press();
blocked.tick(0.25);
blocked.move(0, 0);
blocked.slide = 0;
blocked.press();
assert.equal(blocked.fault, 'gate');
const miss = newRound(0, 0, 0);
miss.move(0, 0);
miss.press();
miss.tick(0.8);
miss.press();
assert.equal(miss.events.at(-1), 'miss');
assert.equal(miss.step, 'ready');
assert.equal(miss.alive, true);
data.players = 2;
data.masters.streak = 6;
const duo = newRound(0, 0, 2);
data.masters.streak = 0;
near(duo.master.d, newRound(0, 0, 2).master.d);
data.players = 1;
data.pref.motion = 2;
const still = newRound(1999, 9, 4);
assert.ok(!still.gate && !still.master.fragile);
still.move(0, 0);
still.press();
still.tick(0.9);
still.tick(1.1);
near(still.x, 0);
near(still.z, 0);
near(still.master.fatigue, 0);
data.pref.motion = 0;
for (let i = 0; i < 4; i++) {
  const drift = (schedule) => {
    const q = newRound(0, i, 3);
    q.move(0, 0);
    q.press();
    q.tick(0.8);
    for (const dt of schedule) q.tick(dt);
    return q;
  };
  const ref = drift(frames(120));
  for (const schedule of [frames(10), frames(30), frames(60), uneven]) {
    const q = drift(schedule);
    near(q.x, ref.x, 0.00003);
    near(q.z, ref.z, 0.00003);
    near(q.slide, ref.slide);
  }
}

// All 20,000 piece slots exercise the real attempt/grip/collision code.
// Each character gets all five levels both with and without wider grip.
// Use --all to run every combination on each of the 20,000 pieces.
const cross = process.argv.includes('--all');
const counts = { characters: 2000, pieces: 20000, wins: 0, contacts: 0 };
const shardFlag = process.argv.find((arg) => arg.startsWith('--shard='));
const [shard, total] = shardFlag ? shardFlag.slice(8).split('/').map(Number) : [1, 1];
assert.ok(
  Number.isInteger(shard) &&
    Number.isInteger(total) &&
    1 <= shard &&
    shard <= total &&
    total <= 2000
);
const low = Math.floor(((shard - 1) * 2000) / total),
  high = Math.floor((shard * 2000) / total);
counts.characters = high - low;
counts.pieces = 10 * (high - low);
if (shardFlag) counts.characterRange = [low, high - 1];
for (let id = low; id < high; id++)
  for (let i = 0; i < 10; i++) {
    const o = makeDie(id, i);
    const bad = newRound(id, i, 0, false, o);
    bad.move(1.1, 1.1);
    bad.press();
    bad.tick(0.6);
    assert.equal(bad.step, 'buzz');
    counts.contacts++;
    for (let j = 0; j < (cross ? 10 : 1); j++) {
      const test = (i + id + j) % 10;
      const q = newRound(id, i, test % 5, test >= 5, o);
      q.move(0, 0);
      assert.ok(q.aimClear());
      q.press();
      q.tick(0.8);
      q.move(q.pinX, q.pinZ);
      q.press();
      q.tick(0.21);
      for (let n = 0; n < 45 && q.alive && q.step === 'held'; n++) {
        q.move(0, 0);
        if (q.safe()) q.press();
        else q.tick(0.1);
      }
      q.tick(1.1);
      assert.equal(
        q.step,
        'win',
        JSON.stringify({ id, i, test, events: q.events, cause: q.fault })
      );
      counts.wins++;
    }
  }
console.log(
  JSON.stringify({
    status: 'PASS',
    ...counts,
    mode: cross ? 'cross-product' : 'stratified',
    joystick: '10–144 Hz + irregular',
    drift: '4 fields',
    edgeCases: 'including pinch, pressure, concavity and mid-lift fatigue',
  })
);
