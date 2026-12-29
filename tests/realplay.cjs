// 4P3X AI™ · © 2026 Kyzel Kreates™
// Exercise the actual button lifecycle, acceleration, steering and collision code
// without a renderer. Coordinates in this trial are controlled inputs, not
// human measurements. The clock advances during every simulated button tap.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const {
  data,
  clock,
  makeDie,
  attempt,
  masterRound,
  guideStick,
  stickSpeed,
  setFine,
} = require('./physics-fixture.cjs');
const controls = fs.readFileSync(path.join(__dirname, '../src/game/07-controls.js'), 'utf8');
const bind = vm.compileFunction(
  `
  let pressed = null, paused = false, dirty = false;
  const $ = id => id === 'operate' ? {disabled:false} : null;
  const hud = () => {};
  ${controls}
  return {down:beginOperation, up:endOperation, steer}
`,
  ['tableTry', 'performance']
);

function round(id = 1999, piece = 9, level = 4, assist = true) {
  data.masters.level = level;
  const events = [],
    q = attempt(makeDie(id, piece), assist, (e) => events.push(e));
  masterRound(q, { p: id });
  q.master.load += 0.12 * (q.o.level - 1);
  const input = bind(q, clock);
  const wait = (ms) => {
    clock.time += ms;
    q.tick(ms / 1000);
  };
  const tap = (ms = 80, commit = true) => {
    assert.ok(input.down(1));
    wait(ms);
    input.up(1, commit);
    assert.equal(q.master.tap, null);
  };
  return { q, events, input, wait, tap };
}
function nearGate() {
  const r = round(),
    { q, input, wait, tap } = r;
  // A 95-pixel drag to the right before the camera has settled.
  input.steer(95 * 0.006, 0.25);
  assert.ok(Math.hypot(q.x, q.z) < 1e-7);
  assert.ok(!input.down(1)); // Camera delay still blocks premature Lower.
  wait(330);
  tap(0);
  wait(800);
  input.steer(q.pinX - q.x, q.pinZ - q.z);
  assert.ok(q.good());
  tap(0);
  wait(200);
  assert.equal(q.step, 'held');
  for (let n = 0; n < 230; n++) {
    if (q.slide > 0.66 && q.slide < 0.72 && q.master.angle % (2 * Math.PI) > Math.PI) break;
    wait(16);
  }
  // Counter the weighted shift when centring the load.
  const m = q.master,
    x = -q.x * m.load;
  input.steer(x, -q.z * m.load - m.d * 0.12 * x);
  assert.ok(q.safe() && q.slide > 0.66 && q.slide < 0.72);
  return r;
}
const valid = nearGate();
valid.tap(80);
valid.wait(1100);
assert.equal(valid.q.step, 'win');
assert.equal(valid.events.filter((x) => x === 'win').length, 1);
const cancelled = nearGate();
cancelled.tap(80, false);
cancelled.wait(100);
assert.equal(cancelled.q.step, 'held');
assert.ok(!cancelled.q.safe());
assert.ok(!cancelled.events.includes('lift'));
const late = nearGate();
late.tap(280);
assert.equal(late.q.fault, 'gate');
const moved = nearGate();
assert.ok(moved.input.down(1));
moved.input.steer(0.001, 0.001);
assert.equal(moved.q.master.tap, null);
moved.input.up(1, false);
assert.equal(moved.q.step, 'held');

// A non-fragile grip near the edge initially looks good but will drift out
// of range if a normal quick tap isn't protected.
function windy() {
  const r = round(1999, 0, 3, false),
    { q, input, wait, tap } = r;
  assert.ok(!q.master.fragile);
  input.steer(-q.x, -q.z);
  wait(350);
  tap(0);
  wait(640);
  assert.equal(q.step, 'ready');
  input.steer(q.pinX - q.x, q.pinZ - q.z + q.baseGrip * q.master.factor * 0.995);
  assert.ok(q.good());
  return r;
}
const edge = windy();
edge.wait(90);
assert.ok(!edge.q.good());
const onTime = windy();
onTime.tap(90);
assert.equal(onTime.q.step, 'pinch');

const pad = { getBoundingClientRect: () => ({ width: 88, height: 88 }) };
const nub = { offsetWidth: 34, offsetHeight: 34, style: {} };
let wins = 0;
for (const speed of [10, 40, 100])
  for (const hz of [15, 30, 60])
    for (const level of [3, 4])
      for (const assist of [false, true]) {
        data.masters.speed = speed;
        const { q, input, wait, tap } = round(1999, 9, level, assist);
        // Full deflection for the approach. Use the Fine mode
        // for the smaller corrections, steering through a 1 CSS px joystick grid.
        function aim(x, z, closeEnough, fine) {
          setFine(fine);
          const d = { ox: 0, oy: 0 };
          for (let n = 0; n < 22 * hz; n++) {
            const dx = x - q.x,
              dz = z - q.z,
              r = Math.hypot(dx, dz);
            if (r < closeEnough) return;
            const distance = 63 * Math.min(1, Math.max(0.33, Math.sqrt(((r / 0.09) * 40) / speed)));
            guideStick(
              d,
              {
                clientX: Math.round((distance * dx) / r),
                clientY: Math.round((distance * dz) / r),
              },
              pad,
              nub
            );
            const [vx, vz] = stickSpeed(d, 1 / hz);
            input.steer((vx * 0.9) / hz, (vz * 0.9) / hz);
            wait(1000 / hz);
            assert.ok(q.alive);
          }
          assert.fail('Failed to reach target with the stick');
        }
        aim(0, 0, 0.026, false);
        assert.ok(q.aimClear());
        tap();
        wait(800);
        aim(q.pinX, q.pinZ, 0.012, true);
        assert.ok(q.good());
        tap();
        wait(200);
        assert.equal(q.step, 'held');
        for (let i = 0; i < hz * 3 && !q.safe(); i++) {
          aim(0, 0, 0.018, true);
          if (!q.safe()) wait(1000 / hz);
        }
        assert.ok(q.safe());
        tap();
        wait(1100);
        assert.equal(q.step, 'win');
        wins++;
      }
setFine(false);
console.log(
  JSON.stringify({
    status: 'PASS',
    greenLiftMs: 80,
    greenGripMs: 90,
    cancel: true,
    overlongPress: true,
    earlyDrag: true,
    joystickLifts: wins,
    speeds: [10, 40, 100],
    frequencies: [15, 30, 60],
    levels: ['Expert', 'Nightmare'],
    grips: ['standard', 'wider'],
  })
);
