// 4P3X AI™ · © 2026 Kyzel Kreates™
// Optional wider-grip regression. Sample ten-degree increments just inside
// the assisted radius to stress snap paths around inward-facing corners.
'use strict';
const assert = require('node:assert/strict');
const { makeDie, attempt } = require('./physics-fixture.cjs');
const counts = {
  pieces: 0,
  positions: 0,
  blockedAtStart: 0,
  grips: 0,
  adjustments: 0,
  mismatches: 0,
};
for (let id = 0; id < 2000; id++)
  for (let i = 0; i < 10; i++) {
    const shape = makeDie(id, i),
      [x, z] = shape.drift;
    let event;
    const q = attempt(shape, true, (name) => {
      event = name;
    });
    q.remain = 0;
    counts.pieces++;
    for (let direction = 0; direction < 36; direction++) {
      counts.positions++;
      // Restore the ready state without simulating the same descent 36 times.
      // A press only moves the open tips and selects the next step.
      const angle = (direction * Math.PI) / 18;
      q.x = x + Math.cos(angle) * 0.1269;
      q.z = z + Math.sin(angle) * 0.1269;
      q.step = 'ready';
      q.y = q.targetY = 0.229;
      if (!q.aimClear()) {
        counts.blockedAtStart++;
        continue;
      }
      const green = q.good(),
        fromX = q.x,
        fromZ = q.z;
      event = null;
      q.press();
      if (green) {
        counts.grips++;
        if (!q.alive || q.step !== 'pinch' || event !== 'grip' || q.x !== x || q.z !== z)
          counts.mismatches++;
      } else {
        counts.adjustments++;
        if (!q.alive || q.step !== 'ready' || event !== 'miss' || q.x !== fromX || q.z !== fromZ)
          counts.mismatches++;
      }
      assert.equal(
        counts.mismatches,
        0,
        'Grip mismatch on character ' + id + ', slot ' + i + ', direction ' + direction
      );
    }
  }
// These baseline counts also catch a cue that always says yes or always says no.
assert.deepEqual(counts, {
  pieces: 20000,
  positions: 720000,
  blockedAtStart: 45794,
  grips: 674167,
  adjustments: 39,
  mismatches: 0,
});
console.log(JSON.stringify({ status: 'PASS', ...counts }));
