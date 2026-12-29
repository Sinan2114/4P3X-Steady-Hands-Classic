// 4P3X AI™ · © 2026 Kyzel Kreates™
// Shared Node fixture. The engine is loaded from the same ordered
// files as the standalone page, without a browser, build or runtime packages.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const src = [
  '00-shared',
  '01-math',
  '03-collision',
  '04-print-art',
  '05-characters',
  '06-piece-shapes',
  '07-worlds',
  '14-difficulty-joystick',
]
  .map((file) => read('src/engine/' + file + '.js'))
  .join('\n');
const data = {
  players: 1,
  masters: { level: 1, speed: 40, adaptive: true, streak: 0 },
  pref: { motion: 0 },
};
const physics = vm.compileFunction(
  `
'use strict';
const sin=Math.sin, cos=Math.cos;
${src}
return {circleFits,partFits,makeDie,attempt,masterRound,guideStick,stickSpeed,
  setFine(v){ fineStick=v; }};
`,
  ['roster', 'pieceProfiles', 'data', 'performance']
);
const clock = {
  time: 1000,
  now() {
    return this.time;
  },
};
module.exports = {
  data,
  clock,
  ...physics(
    read('data/roster.txt').trim().split(/\r?\n/),
    JSON.parse(read('data/piece-shapes.json')),
    data,
    clock
  ),
};
