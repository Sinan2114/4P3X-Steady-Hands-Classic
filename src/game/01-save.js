// 4P3X AI™ · © 2026 Kyzel Kreates™
const ui = $('ui'),
  modal = $('modal'),
  key = saveKey;
const packId = key.split('.').slice(4).join('.') || 'classic';
const defaultSave = () => ({
  version: 1,
  pack: packId,
  id: 0,
  players: 1,
  style: 0,
  pref: { sound: true, voice: true, motion: 0, buzz: false, quality: 1, assist: true, flat: false },
  masters: { level: 1, speed: 40, adaptive: true, streak: 0 },
  boards: {},
  wins: 0,
  clean: 0,
});
let data = defaultSave(),
  storage = true,
  storageReason = '',
  savedRaw = null;
const backupLimit = 5000000;

// Saves are untrusted, including values read from local storage. Copy only known fields.
const maxCounter = 1_000_000_000;
const pieceValues = originalTokens.map((piece) => piece.value);
const boardMaximum = pieceValues.reduce((sum, value) => sum + value, 0);
const lowestLift = Math.min(...pieceValues);
const bounded = (value, max) => Number.isInteger(value) && value >= 0 && value <= max;
const isScore = (value) => bounded(value, boardMaximum) && value % 25 === 0;

function readPreferences(input) {
  if (!isRecord(input) || ![0, 2].includes(input.motion) || input.quality !== 1) {
    throw Error('Invalid display preferences');
  }
  const preferences = defaultSave().pref;
  for (const key of Object.keys(preferences)) {
    if (typeof input[key] !== typeof preferences[key]) throw Error('Invalid preference');
    preferences[key] = input[key];
  }
  return preferences;
}

function readBoard(id, board) {
  const match = /^(0|[1-9]\d{0,3})-([12])-[0-4]$/.exec(id);
  if (!match || Number(match[1]) >= cast.length || !isRecord(board)) throw Error('Invalid board');
  const players = Number(match[2]);
  const { owners, points, turn, faults, cleared, best } = board;

  if (
    !Array.isArray(owners) ||
    owners.length !== pieceValues.length ||
    !owners.every((value) => bounded(value, players))
  )
    throw Error('Invalid ownership');
  if (
    !Array.isArray(points) ||
    points.length !== 2 ||
    !points.every(isScore) ||
    !bounded(faults, maxCounter) ||
    !isScore(best) ||
    typeof cleared !== 'boolean'
  ) {
    throw Error('Invalid scores');
  }

  // A player can lose only 25 per failed turn, and scores never go below zero.
  const taken = owners.filter(Boolean).length;
  const attempts = taken + faults;
  if (turn !== attempts % players) throw Error('Invalid turn');
  if (players === 1 && points[1] !== 0) throw Error('Unexpected second player');
  for (let player = 0; player < players; player++) {
    const turns = players === 1 ? attempts : Math.floor((attempts + 1 - player) / 2);
    let lifts = 0;
    let earned = 0;
    owners.forEach((owner, index) => {
      if (owner === player + 1) {
        lifts++;
        earned += pieceValues[index];
      }
    });
    const loss = earned - points[player];
    if (lifts > turns || loss < 0 || loss > 25 * (turns - lifts)) throw Error('Impossible score');
  }

  // A replay starts empty but keeps the previous best and cleared flag.
  const complete = taken === pieceValues.length;
  if (cleared ? best < lowestLift : complete || best !== 0) throw Error('Invalid completion');
  if (complete && Math.max(...points) > best) throw Error('Missing best score');
  return { owners: owners.slice(), points: points.slice(), turn, faults, cleared, best };
}

function validate(input) {
  if (!isRecord(input) || input.version !== 1 || !isRecord(input.boards)) {
    throw Error('Expected a Classic v1 backup');
  }
  // Backups created before RC2 do not carry a world-pack ID.
  if ('pack' in input && input.pack !== packId) throw Error('Different world pack');
  const { id, players, style, wins, clean } = input;
  if (
    !bounded(id, cast.length - 1) ||
    ![1, 2].includes(players) ||
    !bounded(style, 1) ||
    !bounded(wins, maxCounter) ||
    !bounded(clean, wins)
  )
    throw Error('Invalid profile');
  const pref = readPreferences(input.pref);
  const masters = readMasters(input.masters);
  const entries = Object.entries(input.boards);
  if (entries.length > cast.length * 2 * masterNames.length) throw Error('Too many boards');
  const boards = Object.create(null);
  let cleared = 0;
  for (const [boardId, board] of entries) {
    boards[boardId] = readBoard(boardId, board);
    if (board.cleared) cleared++;
  }
  if (cleared > wins || (!cleared && wins)) throw Error('Inconsistent wins');
  return { version: 1, pack: packId, id, players, style, pref, masters, boards, wins, clean };
}

function storageWarning(reason) {
  storage = false;
  storageReason = reason;
  if ($('warn')) {
    $('warn').textContent = reason + ' · Export before closing';
    $('warn').hidden = false;
  }
  if ($('play') && extraMode()) return;
  if ($('session')) $('session').hidden = false;
  // An open dialog can outlive a quota failure or a write in a second tab.
  if (modal.open) {
    modal.querySelectorAll('[data-saved]').forEach((node) => (node.hidden = true));
    modal.querySelectorAll('[data-session]').forEach((node) => (node.hidden = false));
    const exit = modal.querySelector('[data-a=home]');
    if (exit) exit.textContent = 'Title screen';
  }
}
try {
  savedRaw = localStorage.getItem(key);
  if (savedRaw !== null) {
    if (savedRaw.length > backupLimit) throw Error();
    data = validate(JSON.parse(savedRaw));
  }
} catch {
  storageWarning(savedRaw === null ? 'Storage unavailable' : 'Unreadable save protected');
}
function save() {
  if (communityActive()) return saveCommunity();
  if (challenge) return saveChallenge();
  if (!storage) return false;
  try {
    // A stale tab can keep playing and export its session, but cannot discard newer progress.
    if (localStorage.getItem(key) !== savedRaw) {
      storageWarning('Another tab saved progress');
      return false;
    }
    const raw = JSON.stringify(data);
    if (raw !== savedRaw) localStorage.setItem(key, raw);
    savedRaw = raw;
    return true;
  } catch {
    storageWarning('Session only');
    return false;
  }
}
function saveSnapshot() {
  try {
    return localStorage.getItem(key);
  } catch {
    return undefined;
  }
}
function restoreProgress(obj, expected) {
  // Commit first. A failed write must not replace the in-memory session.
  const raw = JSON.stringify(obj);
  try {
    // File reads and the confirmation are asynchronous relative to other tabs.
    const actual = localStorage.getItem(key);
    if (actual !== expected) {
      // A preference changed here also cancels the import, but our own save is still current.
      if (actual !== savedRaw) storageWarning('Save changed during import');
      $('notice').textContent =
        'The save changed during import. Nothing was replaced. Check the latest progress before trying again.';
      return false;
    }
    localStorage.setItem(key, raw);
    savedRaw = raw;
    storage = true;
    storageReason = '';
  } catch {
    if (!confirm('Browser storage is unavailable. Load the backup for this session only?'))
      return false;
    storageWarning('Session only');
  }
  data = obj;
  return true;
}
window.addEventListener('storage', (e) => {
  // A delayed storage event may describe an older snapshot than the one just imported.
  if ((e.key === key || e.key === null) && saveSnapshot() !== savedRaw)
    storageWarning('Another tab changed this save');
});
