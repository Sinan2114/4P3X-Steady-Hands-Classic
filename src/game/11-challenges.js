// 4P3X AI™ · © 2026 Kyzel Kreates™
// Only a strict date or a pair of numeric selectors can enter an invitation.
// Never parse a free-form name, a score or a remote destination from the URL.
const playSite = 'https://kyzelkreates.github.io/4P3X-Steady-Hands-Classic/';
const utcDay = () => new Date().toISOString().slice(0, 10);
const challengeKey = key + '.challenges.1';
const recentLimit = 60;
let challenge = null;
let pendingInvitation = false;
let preview = null;
let challengeRows = new Map();
let challengeSnapshot = null;
let canPersistChallenge = true;

function parseChallenge(code) {
  const match = /^play=(0|[1-9]\d{0,3})\.([0-4])$/.exec(code);
  if (match && +match[1] < cast.length) {
    return { code, id: +match[1], level: +match[2], date: '' };
  }
  if (!/^daily=20\d\d-\d\d-\d\d$/.test(code)) return null;
  const date = code.slice(6);
  const stamp = Date.parse(date + 'T00:00:00Z');
  if (!Number.isFinite(stamp) || new Date(stamp).toISOString().slice(0, 10) !== date) return null;

  // Coprime steps rotate all 200 worlds before repeating, with a different
  // character on each subsequent lap. No server, timezone or device seed.
  const day = stamp / 86400000;
  const id = ((day * 73) % 200) * 10 + (Math.floor(day / 200) % 10);
  return { code, id, level: 1, date };
}

function readInvitation() {
  pendingInvitation = false;
  if (packId !== 'classic') return;
  const code = location.hash.slice(1);
  if (playing) {
    // Leave an active turn intact. Offer the new invitation on returning to the title.
    pendingInvitation = /^(challenges$|daily$|daily=|play=)/.test(code);
    return;
  }
  if (code === 'daily') return previewChallenge('daily=' + utcDay());
  if (code === 'challenges') return challenges();
  if (!/^(daily|play)=/.test(code)) return;
  previewChallenge(code);
}

function loadChallenges() {
  try {
    challengeSnapshot = localStorage.getItem(challengeKey);
    if (challengeSnapshot === null) return;
    if (challengeSnapshot.length > 50000) throw Error();
    const rows = JSON.parse(challengeSnapshot);
    if (!Array.isArray(rows) || rows.length > recentLimit) throw Error();
    const results = new Map();
    for (const entry of rows) {
      if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== 'string')
        throw Error();
      const spec = parseChallenge(entry[0]);
      if (!spec || results.has(spec.code)) throw Error();
      results.set(spec.code, readBoard(spec.id + '-1-' + spec.level, entry[1]));
    }
    challengeRows = results;
  } catch {
    canPersistChallenge = false;
  }
}
loadChallenges();

function saveChallenge() {
  challengeRows.delete(challenge.code);
  challengeRows.set(challenge.code, tableSave);
  if (challengeRows.size > recentLimit) challengeRows.delete(challengeRows.keys().next().value);
  if (!canPersistChallenge) return false;
  try {
    if (localStorage.getItem(challengeKey) !== challengeSnapshot) throw Error();
    const next = JSON.stringify([...challengeRows]);
    if (next !== challengeSnapshot) localStorage.setItem(challengeKey, next);
    challengeSnapshot = next;
    return true;
  } catch {
    canPersistChallenge = false;
    return false;
  }
}

function acceptChallenge() {
  if (playing || !preview || !modal.open) return;
  const { code, id, level, date } = preview;
  const previous = data;
  challenge = { code, date, previous };
  // Never import a sender's preferences or change the recipient's Classic slot.
  data = defaultSave();
  data.id = id;
  data.style = previous.style;
  data.pref = { ...previous.pref, assist: true };
  data.masters = { ...previous.masters, level, adaptive: false, streak: 0 };
  data.boards[roundKey()] = challengeRows.get(code) || blank();
  close();
  start();
}

function leaveChallenge() {
  if (!challenge) return;
  data = challenge.previous;
  challenge = null;
}

function extraMode() {
  return !!challenge || communityActive();
}

function modeSaved() {
  if (communityActive()) return communitySaved();
  return challenge ? canPersistChallenge : storage;
}

function modeStatus() {
  if (communityActive()) return communityStatus();
  return canPersistChallenge
    ? 'Challenge saved separately on this device.'
    : 'Session only. Challenge progress will be lost when you close the game.';
}

function advanceLabel() {
  if (challenge) return 'Challenges';
  if (communityActive()) return 'Community worlds';
  return world() === 199 ? 'Back to World 1' : 'Next world';
}

function boardLabel() {
  const prefix = communityActive()
    ? 'GUEST'
    : challenge
      ? challenge.date
        ? 'DAILY'
        : 'DUEL'
      : 'WORLD';
  return prefix + ' ' + num(world() + 1);
}

function shortDate(date) {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function trialName(spec) {
  return spec.date ? 'Daily · ' + shortDate(spec.date) : 'Friend challenge';
}

function boardSummary(spec) {
  const number = worldOf(spec.id) + 1;
  const label = esc(worldMetadata[number - 1].name);
  return `World ${String(number).padStart(3, '0')} · ${label}
    <strong>${esc(cast[spec.id].name)}</strong> ${masterNames[spec.level]} · Solo`;
}

function challenges() {
  const today = parseChallenge('daily=' + utcDay());
  const daily = `<div class="ticket">
    <b>DAILY CHALLENGE · ${shortDate(today.date)}</b>
    <div>${boardSummary(today)}</div>
    ${btn('daily', 'Today’s board →', 'gold')}
    <small>A new board at midnight UTC</small></div>
    ${btn('invite', 'Challenge a friend', 'teal')}
    <p class="finePrint">Share this character and difficulty by link or QR code.</p>`;
  sheet(
    'Challenges',
    `
    ${packId === 'classic' ? daily : '<p>Open the official Classic edition for daily and friend challenges.</p>'}
    ${btn('community', 'Community worlds')}
    ${btn('records', 'Hall of Fame')}
    <p class="finePrint">Aim for ten clean lifts. Classic progress stays separate.</p>`
  );
}

function previewChallenge(code) {
  preview = parseChallenge(code);
  if (!preview) {
    sheet(
      'Invalid invitation',
      '<p>This link is incomplete. Choose a challenge instead.</p>' +
        btn('challenges', 'Challenges', 'teal')
    );
    return;
  }
  const row = challengeRows.get(code);
  const taken = row?.owners.filter(Boolean).length || 0;
  const label =
    !taken && !row?.faults
      ? 'Start challenge'
      : taken === 10
        ? 'Play again'
        : 'Resume · ' + taken + '/10';
  sheet(
    trialName(preview),
    `
    <div class="ticket">
      <b>NO-BUZZ CHALLENGE</b>
      <div>${boardSummary(preview)}</div>
      ${row?.cleared ? '<p>Personal best · ' + row.best + '</p>' : ''}
      ${btn('accept', label, 'gold')}
    </div>
    <p class="finePrint">Ten pieces. Fixed difficulty and wider grip. Your Classic board stays as you left it.</p>
    ${inviteMarkup()}
    ${btn('challenges', 'More challenges')}`
  );
  bindInvitation(playSite + '#' + code);
}

// Use the existing per-board best, even when the player has restarted it.
// Separate difficulty and player count remain visible for fair comparisons.
function hallOfFame() {
  const rankings = [];
  for (const [id, board] of Object.entries(data.boards)) {
    if (!board.cleared) continue;
    const [who, players, level] = id.split('-').map(Number);
    rankings.push({ who, players, level, best: board.best });
  }
  rankings.sort((a, b) => b.best - a.best || b.level - a.level || a.who - b.who);
  const classic = rankings.slice(0, 10).map(
    ({ who, players, level, best }) =>
      `<li><b>${best}</b> · ${esc(cast[who].name)}
    <small>World ${worldOf(who) + 1} · ${masterNames[level]} · ${players}P</small></li>`
  );
  const recent = [...challengeRows]
    .reverse()
    .slice(0, 10)
    .map(([code, board]) => {
      const spec = parseChallenge(code);
      const progress = board.owners.filter(Boolean).length + '/10';
      const best = board.cleared ? ' · Best ' + board.best : '';
      return btn(
        'retry-' + code,
        `${trialName(spec)}<small>${esc(cast[spec.id].name)} · ${masterNames[spec.level]} · ${progress}${best}</small>`
      );
    });
  return `<h3>Classic · Top 10</h3>
    ${
      classic.length
        ? '<ol class="ranks">' + classic.join('') + '</ol>'
        : '<p>Clear your first board to set a personal best.</p>'
    }
    <h3>Recent challenges</h3>
    ${recent.join('') || btn('challenges', 'Try a challenge', 'teal')}
    <p class="finePrint">Local records only. Up to 60 challenge boards are kept on this device.
      The latest ten appear here.</p>`;
}
