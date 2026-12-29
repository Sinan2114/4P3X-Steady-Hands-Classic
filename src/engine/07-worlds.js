// 4P3X AI™ · © 2026 Kyzel Kreates™
const worldOf = (p) => Math.floor(p / 10);
const unhurried = () => data.pref.motion === 2;
const heads = [
  '#ffc090',
  '#914829',
  '#ffcfa2',
  '#bb6942',
  '#ed9963',
  '#73412b',
  '#f9b889',
  '#a45c37',
  '#f9a075',
  '#de8955',
];
const curls = [
  '#512138',
  '#291e37',
  '#bd4822',
  '#45262b',
  '#e5a722',
  '#221e33',
  '#56263d',
  '#1e314f',
  '#c1552a',
  '#efebdd',
];
roster.forEach((row, j) => {
  const [name, theme, list] = row.split('|'),
    id = j + 10,
    w = worldOf(id),
    i = id % 10;
  const base = id === 99 ? 9 : [3, 2, 5, 1, 4, 7, 6, 9, 8, 1][(i + 3 * w) % 10],
    ink = (w * 23 + i * 79) % 360;
  const swatch = (n, l) => 'hsl(' + n + ',74%,' + l + '%)';
  const skin =
    w === 4
      ? [
          '#cfa5ff',
          '#c27645',
          '#91c47c',
          '#e7bc72',
          '#d6fbff',
          '#e8dba9',
          '#8fd5af',
          '#fff4c4',
          '#55c8a9',
          '#bc9dfe',
        ][i]
      : id === 99
        ? cast[9].skin
        : heads[(i * 7 + w * 3) % 10];
  cast.push({
    id,
    name,
    theme,
    base,
    parts: list.split(','),
    bg: swatch(ink + 56, 74),
    shirt: swatch(ink, 39),
    trim: [
      '#d73233',
      '#0d598f',
      '#a52660',
      '#066357',
      '#6e2a90',
      '#b53f16',
      '#00568e',
      '#bb2466',
      '#423b95',
      '#116178',
    ][(w + 3 * i) % 10],
    skin,
    hair: id === 99 ? curls[9] : curls[(i + 4 * w) % 10],
  });
});

const emblems = [
  [
    'surf|wave|sea |foam|tide|water|current|wake|swim',
    'M3 32Q13 33 16 19Q25 0 43 15Q24 11 33 27Q37 32 45 29Q32 46 3 32Z M6 39H39',
  ],
  [
    'fish|tuna|shark|fin|sardine|mackerel|ray |cod|whale',
    'M4 24Q19 4 34 22L44 13V35L34 26Q19 43 4 24ZM13 20V22M22 11L28 6L31 19',
  ],
  [
    'ice |sundae|cream|cone|wafer',
    'M11 24L24 44L37 24ZM10 23Q3 15 13 13Q18 -3 28 9Q41 6 39 23ZM17 29L26 24',
  ],
  [
    'shell|pearl|coral|reef|clam|fan',
    'M19 42Q-6 18 11 13Q14 4 20 8Q25 1 31 9Q47 8 42 23L28 42ZM14 15L21 34M24 10V33M34 14L27 34',
  ],
  [
    'anchor|ship|sail|buoy|boat|skipper|raft|mast|pier',
    'M24 15A6 6 0 1 1 25 15V42M12 21H36M5 27Q24 58 43 27M4 36V26H13M35 26H44V36',
  ],
  ['egg|pebble|boulder', 'M24 4C36 4 51 43 24 43S12 4 24 4ZM15 17L22 22L26 17L34 23'],
  ['tooth|teeth|tusk|fang|molar', 'M24 9Q1-3 10 24Q16 52 20 38Q24 16 29 39Q33 49 39 22Q46-2 24 9Z'],
  [
    'bone|fossil|rib|skull|tail|spine|vertebra',
    'M15 5Q23 3 23 13L35 25Q48 26 42 34Q47 43 35 42Q25 47 24 35L12 23Q0 22 6 13Q2 4 15 5Z',
  ],
  [
    'dino|scale|claw|track|raptor|foot|paw|print',
    'M10 43L8 24L3 10L17 18L24 3L30 18L45 10L39 26L37 42L24 36Z',
  ],
  [
    'fire|lava|flame|magma|ash|coal|ember|torch|hot',
    'M24 43Q1 38 13 15L18 23Q27 19 23 3Q48 19 38 35Q36 42 24 43ZM24 40L29 28L33 37',
  ],
  [
    'leaf|fern|grass|palm|herb|lettuce|seed|plant|mint|bamboo|frond',
    'M7 39Q-2 9 42 5Q44 42 7 39ZM5 43L34 13M17 29L18 19M24 23L31 23',
  ],
  [
    'horse|shoe|hoof|saddle|spur|stirrup',
    'M5 40V19C5-1 43-1 43 19V40H31V20Q24 8 17 20V40ZM11 26V30M37 26V30',
  ],
  [
    'star|badge|sheriff|medal|rodeo|charm|sparkle',
    'M24 3L30 15L45 18L34 28L37 43L24 36L10 43L14 28L3 18L18 15Z',
  ],
  [
    'cactus|thorn|prickle',
    'M18 43V32Q2 32 5 15Q10 10 13 17Q11 25 18 24V10Q24-2 30 10V21Q37 22 36 12Q43 6 44 14Q45 27 30 29V43Z',
  ],
  [
    'ghost|boo|spook|haunt|mist|spirit|wisp',
    'M7 42V20C7-2 41-2 41 20V42L31 35L24 43L15 35ZM17 17V21M31 17V21',
  ],
  [
    'bat |bat$|wing|vampire|cape|moth|crow|feather',
    'M24 16L31 8L32 18Q37 8 45 12L42 31Q31 29 24 42Q18 29 6 31L3 12Q12 9 16 18L17 8Z',
  ],
  [
    'eye|iris|lens|scope|glass|goggle|mirror|visor|sight',
    'M3 24Q24-6 45 24Q24 54 3 24ZM15 24A9 9 0 1 0 33 24A9 9 0 1 0 15 24M24 22V26',
  ],
  ['key|lock|door|latch|gate', 'M20 22A10 10 0 1 1 24 16L43 35L36 43L28 35L31 32Z M11 13H15'],
  [
    'pyramid|sand|stone|slab|desert|tent|hill|peak|mount|dune',
    'M3 39L24 5L45 39ZM24 5L30 39M12 27H27M18 15H25',
  ],
  [
    'crown|king|queen|royal|castle|throne|crest|tiara|princess',
    'M5 11L16 22L24 5L32 22L43 11L39 40H9ZM10 32H38M24 21V25',
  ],
  [
    'gem|diamond|crystal|jewel|prism|emerald|quartz|ruby|shard|opal|sapphire',
    'M3 17L13 6H35L45 17L24 43ZM4 17H44M14 7L24 43L34 7',
  ],
  [
    'spell|wand|magic|dust|fairy|wizard',
    'M6 37L27 16L32 21L11 43ZM33 3L35 12L44 14L35 16L32 24L30 16L23 13L30 11ZM8 12H17M12 8V16',
  ],
  [
    'ring|halo|loop|band|tyre|bracelet|hoop|portal|circle|belt',
    'M4 24A20 20 0 1 0 44 24A20 20 0 1 0 4 24M13 24A11 11 0 1 0 35 24A11 11 0 1 0 13 24',
  ],
  [
    'planet|orbit|moon|sun|saturn|mars|venus|earth|world|globe|pluto',
    'M9 24A15 15 0 1 0 39 24A15 15 0 1 0 9 24M12 19C-18 52 61 14 35 16',
  ],
  [
    'rocket|shuttle|jet|engine|pod|thruster|lander',
    'M16 32V19Q16 9 24 3Q32 9 32 19V32ZM16 20L6 34L16 30M32 20L42 34L32 30M20 37L24 44L28 37M23 17H25',
  ],
  [
    'chip|cpu|core|bit|board|circuit|panel|logic|memory|sensor|processor|data|code|pixel|sim |module',
    'M9 9H39V39H9ZM17 17H31V31H17ZM16 3V9M24 3V9M32 3V9M16 39V45M24 39V45M32 39V45M3 16H9M39 16H45M3 31H9M39 31H45',
  ],
  [
    'bolt|energy|power|battery|electric|spark|volt|plasma|flash|laser',
    'M23 4H37L28 18H42L13 44L19 27H6Z',
  ],
  [
    'camera|photo|film|snap|picture',
    'M4 14H14L18 7H30L34 14H44V40H4ZM16 26A8 8 0 1 0 32 26A8 8 0 1 0 16 26',
  ],
  [
    'coin|gold bar|treasure|cash|credit|penny|token|money',
    'M4 24A20 20 0 1 0 44 24A20 20 0 1 0 4 24M32 15Q15 9 19 23H30M14 34H33M21 22L18 33',
  ],
  [
    'music|note|song|piano|tune|horn|bell|flute|drum|beat|chime',
    'M16 31V10L39 4V27M16 31A7 6 0 1 1 15 30M39 27A7 6 0 1 1 38 26',
  ],
  [
    'scroll|map|book|paper|chart|list|letter|ticket|page|pass|card|sheet|plan',
    'M9 6H38Q48 6 42 15H34V37Q35 43 26 43H9Q1 43 5 33H29M10 33V6M34 19H19M29 26H18',
  ],
  [
    'spanner|wrench|tool|hammer|chisel|tongs|pliers|screw|drill|arm |axe|pick|driver',
    'M5 39L26 18Q21 6 34 4L31 13L36 18L44 11Q46 25 32 24L12 44Z',
  ],
  [
    'gear|cog|valve|wheel|dial|pulley|motor|fan |knob|hub|gauge',
    'M24 4A20 20 0 1 0 25 4M24 15A9 9 0 1 1 23 15M24 4V14M24 34V44M4 24H14M34 24H44',
  ],
  [
    'rope|whip|wire|hose|cable|chain|cord|line|lasso|coil|lead',
    'M18 44Q42 37 27 21Q17 8 12 17Q4 34 24 29Q45 25 31 9Q15-1 6 15',
  ],
].map(([pattern, d]) => [new RegExp(pattern, 'i'), d]);
marks.push(emblems.map((e) => e[1]));
function emblemFor(idx) {
  if (idx < 100) return idx - 10;
  const label = cast[Math.floor(idx / 10)].parts[idx % 10];
  let found = emblems.findIndex((e) => e[0].test(label));
  return found < 0 ? (idx * 37 + Math.floor(idx / 10) * 17) % 90 : 90 + found;
}

function stampLetters(label) {
  const alphabet = [
    '06 20 46|14 34',
    '06 00 30 41 32 03 33 45 36 06',
    '40 10 01 05 16 46',
    '06 00 30 41 45 36 06',
    '40 00 06 46|03 33',
    '06 00 40|03 33',
    '40 10 01 05 16 46 43 23',
    '00 06|40 46|03 43',
    '00 40|20 26|06 46',
    '00 40 45 36 16 05',
    '00 06|40 03 46',
    '00 06 46',
    '06 00 23 40 46',
    '06 00 46 40',
    '10 30 41 45 36 16 05 01 10',
    '06 00 30 41 42 33 03',
    '10 30 41 45 36 16 05 01 10|24 46',
    '06 00 30 41 42 33 03|23 46',
    '40 10 01 02 13 33 44 45 36 06',
    '00 40|20 26',
    '00 05 16 36 45 40',
    '00 26 40',
    '00 06 23 46 40',
    '00 46|06 40',
    '00 23 40|23 26',
    '00 40 06 46',
  ];
  const words = label.toUpperCase().match(/[A-Z]+/g) || ['X'],
    letters = words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2);
  return [...letters]
    .map((l, i) =>
      alphabet[l.charCodeAt(0) - 65]
        .split('|')
        .map((seg) =>
          seg
            .split(' ')
            .map(([a, b], j) => (j ? 'L' : 'M') + (4 + 24 * i + 4 * a) + ' ' + (10 + 4.6 * b))
            .join('')
        )
        .join('')
    )
    .join('');
}
