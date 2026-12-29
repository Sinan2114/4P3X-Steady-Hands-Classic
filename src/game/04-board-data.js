// 4P3X AI™ · © 2026 Kyzel Kreates™
// Overrides affect only the selected slots. The pack ID is part of the save key.
for (const [slot, worldPack] of Object.entries(custom)) {
  worldMetadata[Number(slot)].name = worldPack.name;
  worldPack.characters.forEach((character, index) => {
    Object.assign(cast[Number(slot) * 10 + index], character);
  });
}

const world = () => worldOf(data.id),
  roundKey = () => [data.id, data.players, data.masters.level].join('-'),
  blank = () => ({
    owners: Array(10).fill(0),
    points: [0, 0],
    turn: 0,
    faults: 0,
    best: 0,
    cleared: false,
  });
const btn = (a, label, c = '') =>
  '<button type="button" data-a="' + a + '" class="' + c + '">' + label + '</button>';
const worldName = () => esc(worldMetadata[world()].name);
function setup() {
  retro = !data.style;
  person = data.id;
  run = { p: person };
  for (let i = 0; i < 10; i++) {
    tokens[i] = makeDie(person, i);
    jobs[i] = person ? [cast[person].parts[i]] : firstDeck[i];
  }
}
function picture() {
  const a = document.createElement('canvas');
  a.width = 1000;
  a.height = 1600;
  const c = a.getContext('2d');
  inkBoard(c);
  return a;
}
function holes(c, done = false) {
  for (const o of tokens) {
    c.save();
    c.translate(500 + 100 * o.x, 800 + 100 * o.z);
    c.scale(o.scale * 100, o.scale * 100);
    const path = (pts, fill, edge, l) => {
      c.beginPath();
      for (let [x, y] of pts) c.lineTo(x, y);
      c.closePath();
      c.fillStyle = fill;
      c.fill();
      c.lineWidth = l;
      c.strokeStyle = edge;
      c.stroke();
    };
    const g = c.createLinearGradient(-1, -1, 1, 1);
    ['#646876', '#fff', '#757982', '#d3d9e0', '#777'].forEach((v, i) => g.addColorStop(i / 4, v));
    path(o.hole, '#3a2025', '#25191a', 0.19);
    path(o.hole, '#582f2a', g, 0.12);
    if (!done || !tableSave.owners[o.id]) {
      c.translate(...o.drift);
      path(
        o.piece,
        retro ? '#fff6d9' : '#' + o.col.toString(16).padStart(6, '0'),
        '#a06d45',
        0.038
      );
      c.beginPath();
      c.arc(0, 0, 0.13, 0, 2 * PI);
      c.fillStyle = '#ffbe1a';
      c.fill();
      c.strokeStyle = '#9b5b14';
      c.stroke();
    }
    c.restore();
  }
}
