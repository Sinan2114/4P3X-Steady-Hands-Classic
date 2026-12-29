// 4P3X AI™ · © 2026 Kyzel Kreates™
// Version 5-L QR. One 108-byte data block, 26 parity bytes, up to 106 ASCII bytes.
// Pack a four-bit byte-mode marker and eight-bit length. The last nibble terminates the data.
function inviteWords(url) {
  if (typeof url !== 'string' || !/^[!-~]{1,106}$/.test(url)) throw Error('Invalid invite');
  const words = [0x40 | (url.length >> 4), (url.length & 15) << 4];
  for (const char of url) {
    const byte = char.charCodeAt(0);
    words[words.length - 1] |= byte >> 4;
    words.push((byte & 15) << 4);
  }
  for (let i = 0; words.length < 108; i++) words.push(i % 2 ? 0x11 : 0xec);

  // Reed–Solomon error correction in the QR byte field. Build the generator from its roots.
  const double = (x) => (x << 1) ^ (x >= 128 ? 0x11d : 0);
  function product(a, b) {
    let result = 0;
    for (; b; b >>= 1, a = double(a)) if (b & 1) result ^= a;
    return result;
  }
  const generator = [1];
  for (let root = 1; generator.length <= 26; root = double(root)) {
    generator.push(0);
    for (let i = generator.length - 1; i > 0; i--) generator[i] ^= product(generator[i - 1], root);
  }
  const remainder = Array(26).fill(0);
  for (const byte of words) {
    const factor = byte ^ remainder.shift();
    remainder.push(0);
    for (let i = 0; i < 26; i++) remainder[i] ^= product(generator[i + 1], factor);
  }
  return words.concat(remainder);
}

// Prefer balanced grids without long runs, solid blocks or patterns resembling finder marks.
function invitePenalty(grid) {
  let score = 0;
  let dark = 0;
  function line(bits) {
    const padded = '0000' + bits.join('') + '0000';
    for (const run of bits.join('').match(/1+|0+/g)) if (run.length >= 5) score += run.length - 2;
    for (let i = 0; i <= padded.length - 11; i++) {
      const window = padded.slice(i, i + 11);
      if (window === '00001011101' || window === '10111010000') score += 40;
    }
  }
  grid.forEach((row, y) => {
    line(row);
    line(grid.map((cells) => cells[y]));
    row.forEach((v, x) => {
      dark += v;
      if (x && y && row[x - 1] === v && grid[y - 1][x] === v && grid[y - 1][x - 1] === v) score += 3;
    });
  });
  return score + 10 * Math.floor(Math.abs((20 * dark) / grid.length ** 2 - 10));
}

function inviteGrid(url) {
  const words = inviteWords(url);
  const size = 37;
  const base = Array.from({ length: size }, () => Array(size).fill(null));
  function rings(x, y, radius) {
    for (let j = -radius; j <= radius; j++) {
      for (let i = -radius; i <= radius; i++) {
        if (x + i < 0 || x + i >= size || y + j < 0 || y + j >= size) continue;
        const d = Math.max(Math.abs(i), Math.abs(j));
        base[y + j][x + i] = +(radius === 4 ? d !== 2 && d !== 4 : d !== 1);
      }
    }
  }
  rings(3, 3, 4);
  rings(33, 3, 4);
  rings(3, 33, 4);
  rings(30, 30, 2);
  for (let i = 8; i < size - 8; i++) base[6][i] = base[i][6] = 1 - (i % 2);
  base[29][8] = 1;
  // Standard error level L format bits, two copies per mask.
  const formats = [0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976];
  const masks = [
    (x, y) => (x + y) % 2,
    (_x, y) => y % 2,
    (x) => x % 3,
    (x, y) => (x + y) % 3,
    (x, y) => (Math.floor(y / 2) + Math.floor(x / 3)) % 2,
    (x, y) => ((x * y) % 2) + ((x * y) % 3),
    (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2,
    (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2,
  ];
  let best;
  let penalty = Infinity;
  masks.forEach((mask, index) => {
    const grid = base.map((row) => row.slice());
    const bit = (i) => (formats[index] >> i) & 1;
    for (let i = 0; i < 8; i++) {
      grid[i < 6 ? i : i + 1][8] = grid[8][36 - i] = bit(i);
    }
    for (let i = 8; i < 15; i++) {
      grid[8][i === 8 ? 7 : 14 - i] = grid[22 + i][8] = bit(i);
    }
    // Walk up and down in column pairs, skipping the timing column and reserved cells.
    let cursor = 0;
    let up = true;
    for (let right = size - 1; right > 0; right -= 2) {
      if (right === 6) right--;
      for (let j = 0; j < size; j++) {
        const y = up ? size - 1 - j : j;
        for (let x = right; x >= right - 1; x--) {
          if (grid[y][x] !== null) continue;
          const byte = words[cursor >> 3] ?? 0;
          grid[y][x] = ((byte >> (7 - (cursor % 8))) & 1) ^ (mask(x, y) === 0);
          cursor++;
        }
      }
      up = !up;
    }
    const score = invitePenalty(grid);
    if (score < penalty) {
      penalty = score;
      best = grid;
    }
  });
  return best;
}

function stampInvite(ctx, url, left, top, scale) {
  const grid = inviteGrid(url);
  const width = (grid.length + 8) * scale;
  ctx.fillStyle = '#fff';
  ctx.fillRect(left, top, width, width);
  ctx.fillStyle = '#071524';
  grid.forEach((row, y) => {
    row.forEach((on, x) => {
      if (on) ctx.fillRect(left + (x + 4) * scale, top + (y + 4) * scale, scale, scale);
    });
  });
}

function drawInvite(canvas, url) {
  canvas.width = canvas.height = 450;
  stampInvite(canvas.getContext('2d'), url, 0, 0, 10);
}

// A printable arcade ticket. Draw only the supplied result, never the live board or a player profile.
function drawScoreCard(canvas, info) {
  canvas.width = 1080;
  canvas.height = 1350;
  const c = canvas.getContext('2d');
  const ink = '#141834';
  const paper = '#fff3cd';
  const gold = '#ffcc3e';
  const red = '#e83a31';
  const teal = '#095766';
  c.lineJoin = 'round';
  c.textAlign = 'center';

  function panel(x, y, w, h, radius, colour, border = 0) {
    c.beginPath();
    c.roundRect(x, y, w, h, radius);
    c.fillStyle = colour;
    c.fill();
    if (border) {
      c.strokeStyle = ink;
      c.lineWidth = border;
      c.stroke();
    }
  }
  function text(label, x, y, size, width, colour = ink, font = 'Head', edge = 0, stroke = ink) {
    c.font = '700 ' + size + 'px ' + font + ', sans-serif';
    if (edge) {
      c.lineWidth = edge;
      c.strokeStyle = stroke;
      c.strokeText(label, x, y, width);
    }
    c.fillStyle = colour;
    c.fillText(label, x, y, width);
  }

  // A sunburst and the five racing stripes from the title screen.
  panel(0, 0, 1080, 1350, 0, ink);
  panel(21, 21, 1038, 1308, 53, paper);
  c.save();
  panel(37, 37, 1006, 424, 38, teal);
  c.clip();
  c.save();
  c.translate(780, 250);
  for (let i = 0; i < 24; i++) {
    c.rotate(Math.PI / 12);
    c.fillStyle = '#14747c';
    c.fill(new Path2D('M0 0L-80 -960H80Z'));
  }
  c.restore();
  c.save();
  c.rotate(-0.084);
  ['#fc3e3c', '#ff8538', gold, paper, '#40dfdc'].forEach((colour, i) => {
    panel(0, 191 + 21 * i, 470, 20, 0, colour);
  });
  function word(label, y, colour) {
    text(label, 280, y + 8, 184, 482, ink, 'Head', 36);
    text(label, 280, y + 3, 184, 482, ink, 'Head', 26, paper);
    text(label, 280, y, 184, 482, colour, 'Head', 15);
  }
  word('STEADY', 238, '#fffae1');
  word('HANDS', 378, '#ff4438');
  text('™', 551, 284, 49, 56, paper, 'Deck', 6);
  panel(95, 404, 375, 58, 11, gold, 6);
  text('CLASSIC EDITION', 282, 446, 42, 330, ink, 'Deck');
  c.restore();
  printStudio(c, 578, 64, 74);
  printStudio(c, 938, 338, 73);
  printStudio(c, 560, 353, 43);
  c.translate(795, 237);
  c.rotate(0.08);
  c.scale(0.78, 0.78);
  c.translate(-500, -216);
  inkBoard(c, 0, true, info.id ?? 0);
  c.restore();

  const worldLabel = 'WORLD ' + String(info.world).padStart(3, '0');
  const subtitle = [worldLabel, info.name, info.level].join('   /   ');
  panel(37, 477, 1006, 78, 17, ink);
  text(subtitle, 540, 529, 41, 940, paper, 'Deck');
  const daily = info.date ? '   ·   ' + info.date : '';
  text(info.heading.toUpperCase() + daily, 540, 614, 39, 920, teal, 'Deck');
  if (info.players === 2 && info.scores) {
    info.scores.forEach((score, i) => {
      const x = 292 + i * 496;
      text('P' + (i + 1), x - 136, 741, 72, 86, teal);
      text(score, x + 61, 764, 175, 275);
    });
  } else {
    const unit = info.players === 2 ? 'TOP PTS' : 'PTS';
    c.font = '700 184px Head, sans-serif';
    const scoreWidth = Math.min(c.measureText(info.points).width, 420);
    text(info.points, 447, 766, 184, 420);
    text(unit, 563 + scoreWidth / 2, 760, 85, 191, teal);
  }
  const clean = info.lifts === 10 && info.faults === 0;
  panel(60, 799, 468, 93, 20, gold, 6);
  panel(552, 799, 468, 93, 20, clean ? teal : red, 6);
  text(info.lifts + ' / 10  LIFTS', 294, 865, 60, 412);
  const faults = info.faults + (info.faults === 1 ? ' BUZZ' : ' BUZZES');
  text(clean ? 'NO BUZZ!' : faults, 786, 865, 60, 412, '#fff');

  // The detachable invitation has a full four-module white margin. A local pack may have no link.
  c.setLineDash([18, 13]);
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(33, 934);
  c.lineTo(1047, 934);
  c.stroke();
  for (const x of [19, 1061]) panel(x - 32, 902, 64, 64, 32, ink);
  const centre = info.url ? 365 : 540;
  const width = info.url ? 572 : 864;
  panel(37, 970, 1006, 343, 38, ink);
  text('BEAT THE BUZZ', centre, 1093, 104, width, gold);
  const challenge = info.url ? 'Scan to play this board' : 'Can you lift all ten pieces?';
  text(challenge, centre, 1169, 45, width, paper, 'Deck');
  text('KYZEL KREATES™   /   4P3X AI™', centre, 1261, 34, width, '#81e3df', 'Deck');
  if (info.url) stampInvite(c, info.url, 704, 984, 7);
}
