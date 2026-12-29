// 4P3X AI™ · © 2026 Kyzel Kreates™
function wardrobe(c, v, mood, { path, stroke, star, oval, label, box }) {
  const i = v.id % 10,
    w = worldOf(v.id),
    ivory = '#fff9df',
    dark = '#1b1835',
    gold = '#ffc432',
    trim = v.trim,
    blue = v.shirt,
    light = worldMetadata[w].light,
    teal = '#13c0ce';
  const pattern = [
    '',
    'band cap sailor crown cook pirate sailor flower band visor',
    'ranger ranger visor cap helm cap cook band egg specs',
    'west west west miner smith flower bowler west west specs',
    'count wolf bolt mage ghost mummy bolt bones fin specs',
    'pharaoh pharaoh helm band ranger ranger flower band pharaoh specs',
    'knight crown mage jester horn cook knight mage crown specs',
    'dive band sailor dive dive dive flower cap fin specs',
    'space visor space cap alien helm alien miner sailor specs',
    'visor flower specs bolt miner band dive space bowler prism',
  ][
    w < 10
      ? w
      : {
          sail: 1,
          fire: 2,
          ice: 8,
          leaf: 2,
          dune: 5,
          city: 9,
          time: 9,
          space: 8,
          cook: 1,
          farm: 3,
          race: 8,
          sport: 1,
          music: 1,
          circus: 6,
          shop: 3,
          cloud: 8,
          haunt: 4,
          castle: 6,
          sea: 7,
          dog: 1,
          chip: 9,
          atom: 9,
          heart: 8,
          arcade: 9,
        }[worldMetadata[w].motif] || 1
  ].split(' ')[i];
  const badge = (s, x = 500, y = 112, r = 33) => {
    oval(x, y, r, r, gold, dark, 6);
    if (s) label(s, x, y - 1, r * 1.28, dark, r * 1.53);
    else star(x, y, 5, r * 0.78, r * 0.39, -1.57, trim, dark, 2);
  };
  const band = (color = trim) => {
    path('M335 132Q500 84 665 132L656 180Q500 141 344 180Z', color, dark, 7);
    stroke('M347 147Q500 104 654 147', ivory, 7);
  };
  const goggles = () => {
    for (const x of [434, 566]) {
      oval(x, 237, 63, 59, '#8decfe35', dark, 11);
      oval(x, 237, 58, 54, null, light, 6);
      stroke('M' + (x - 41) + ' 222l18 -19', ivory, 6);
    }
    stroke('M493 229h14', dark, 10);
  };
  c.save();
  switch (pattern) {
    case 'west':
    case 'ranger':
    case 'miner':
    case 'bowler': {
      const st = pattern === 'west',
        colour = st
          ? ['#ad5734', '#d47039', '#6f3b31'][i % 3]
          : pattern === 'ranger'
            ? '#e7b454'
            : pattern === 'miner'
              ? gold
              : dark;
      path(
        st
          ? 'M357 135L379 49Q385 14 439 35Q493 64 547 33Q601 5 625 56L649 138Z'
          : 'M353 137Q365 13 500 27Q644 14 650 137Z',
        colour,
        dark,
        9
      );
      stroke('M361 110Q500 135 642 110', trim, 29);
      path(
        st
          ? 'M290 96Q500 172 710 96Q692 189 574 171H426Q311 189 290 96Z'
          : 'M290 163Q363 108 500 124Q650 108 710 163Q666 189 500 158Q337 189 290 163Z',
        colour,
        dark,
        9
      );
      stroke('M308 150Q500 115 689 151', ivory, 5);
      if (pattern === 'miner') {
        oval(500, 105, 52, 48, trim, dark, 8);
        oval(500, 105, 32, 31, ivory, dark, 6);
      } else if (i === 2 || !st) badge(null, 500, 122, 37);
      break;
    }
    case 'pirate':
      path(
        'M318 173L276 83Q330 101 396 62Q496-12 602 59Q637 93 723 76L681 170Q499 146 318 173Z',
        dark,
        dark,
        9
      );
      stroke('M300 99Q374 101 411 68Q494 7 585 70Q643 104 701 95', gold, 9);
      oval(500, 91, 39, 30, ivory);
      box(480, 99, 40, 34, 6, ivory);
      for (let k of [-1, 1]) oval(500 + k * 17, 90, 10, 12, dark, null);
      break;
    case 'sailor':
    case 'cap':
    case 'cook':
    case 'helm':
    case 'smith':
      path(
        pattern === 'cook'
          ? 'M353 152L339 100Q289 26 389 47Q418 8 466 36Q549-8 596 52Q684 29 665 115L638 152Z'
          : 'M328 155Q305 61 413 51Q522 3 617 52Q711 57 662 160Z',
        pattern === 'sailor' || pattern === 'cook' ? ivory : pattern === 'helm' ? gold : blue,
        dark,
        9
      );
      band(pattern === 'sailor' ? dark : trim);
      if (pattern !== 'cook')
        path(
          'M344 150Q494 121 657 149L621 181Q500 147 382 179Z',
          pattern === 'sailor' ? dark : trim,
          dark,
          7
        );
      badge(pattern === 'cap' ? String(i + 1) : '', 500, 103, 36);
      break;
    case 'knight':
    case 'space':
    case 'dive':
      for (const k of [-1, 1]) {
        box(474 + 173 * k, 180, 52, 113, 20, trim, dark, 10);
        oval(500 + 173 * k, 231, 16, 27, gold, dark, 6);
      }
      path(
        'M312 218Q307 26 500 22Q697 24 688 218L635 185Q493 141 364 185Z',
        pattern === 'knight' ? '#919abc' : ivory,
        dark,
        10
      );
      stroke('M333 173Q507 90 669 173', blue, 19);
      if (pattern === 'space') printStudio(c, 500, 91, 92);
      else badge('', 500, 98, 46);
      if (pattern === 'dive') {
        goggles();
        stroke('M698 241V89', trim, 23);
        box(678, 75, 39, 28, 8, gold);
      }
      if (pattern === 'knight')
        for (let k = -2; k <= 2; k++) stroke('M' + (500 + k * 44) + ' 61v50', dark, 9);
      break;
    case 'pharaoh':
      path(
        'M314 382Q276 62 394 52Q502 5 611 52Q724 78 685 382L637 364L667 185Q491 128 335 185L362 364Z',
        '#1549a4',
        dark,
        8
      );
      for (const k of [-1, 1])
        for (let j = 0; j < 7; j++)
          stroke('M' + (500 + k * 182) + ' ' + (155 + j * 34) + 'l' + -k * 24 + ' 3', gold, 17);
      band(gold);
      path('M486 144L471 66Q499 15 529 66L512 144Z', gold, dark, 7);
      oval(500, 76, 15, 20, teal);
      break;
    case 'mage':
      path('M335 154L443 26L581 17L537 57L676 163Z', blue, dark, 9);
      oval(500, 147, 218, 27, trim, dark, 6);
      for (let j = 0; j < 3; j++)
        star(430 + j * 66, 107 - (j % 2) * 44, 4, 21, 10, 0.02, gold, null);
      break;
    case 'crown':
    case 'prism':
      path(
        'M353 148L302 48L414 91L498 13L582 94L697 48L648 152Q500 126 353 148Z',
        pattern === 'prism' ? teal : gold,
        dark,
        9
      );
      band(gold);
      for (let k = -1; k <= 1; k++)
        oval(500 + 97 * k, 127 + 8 * Math.abs(k), 17, 20, k ? trim : blue, dark, 6);
      if (pattern === 'prism') goggles();
      break;
    case 'bolt':
      for (let k of [-1, 1]) {
        box(474 + 188 * k, 146, 55, 40, 8, '#a4bedb');
        box(488 + 211 * k, 133, 24, 67, 6, gold);
      }
      stroke('M370 140L440 109L539 145L617 120', dark, 8);
      for (let j = 0; j < 5; j++)
        stroke('M' + (391 + j * 48) + ' ' + (j === 1 ? 98 : 119) + 'l-8 26', dark, 6);
      break;
    case 'wolf':
    case 'horn':
    case 'fin':
    case 'alien':
    case 'jester':
      for (let k of [-1, 1]) {
        c.save();
        c.translate(500, 0);
        c.scale(k, 1);
        if (pattern === 'alien') {
          stroke('M71 105L132 35', dark, 13);
          oval(132, 39, 25, 25, teal);
        } else {
          path(
            pattern === 'horn' ? 'M86 128Q208 134 199 19Q163 72 94 71Z' : 'M30 124L165 22L156 161Z',
            pattern === 'wolf' ? v.hair : blue,
            dark,
            8
          );
          path('M84 112L150 56L140 132Z', gold, dark, 4);
          if (pattern === 'jester') oval(165, 30, 22, 22, gold);
        }
        c.restore();
      }
      band();
      break;
    case 'count':
    case 'bones':
    case 'ghost':
    case 'mummy':
      if (pattern === 'count') {
        path(
          'M349 149Q325 46 500 32Q659 25 660 155Q556 107 500 191Q449 113 349 149Z',
          dark,
          dark,
          8
        );
        if (mood !== 1) path('M446 340L474 344L455 369ZM529 344L552 339L546 369Z', ivory, dark, 3);
      }
      if (pattern === 'bones') goggles();
      if (pattern === 'ghost' || pattern === 'mummy') {
        path('M332 201Q282 24 494 11Q691 13 674 191Q550 145 333 201Z', ivory, dark, 8);
        if (pattern === 'mummy')
          for (let j = 0; j < 3; j++) stroke('M345 ' + (93 + j * 43) + 'l299 -46', '#9b694b', 10);
      }
      break;
    default:
      band();
      if (pattern === 'specs' || pattern === 'visor') goggles();
      if (pattern === 'flower' || pattern === 'band') {
        for (let j = 0; j < 6; j++)
          oval(627 + 35 * cos((j * PI) / 3), 110 + 35 * sin((j * PI) / 3), 24, 26, ivory, dark, 4);
        oval(627, 110, 26, 26, gold);
      } else if (pattern === 'egg') oval(500, 93, 50, 67, ivory);
      else badge('', 500, 123, 35);
  }
  c.restore();
}
