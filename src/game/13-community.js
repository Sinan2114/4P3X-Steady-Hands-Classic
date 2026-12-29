// 4P3X AI™ · © 2026 Kyzel Kreates™
// Trusted starter worlds use distinct save keys. A selected JSON file stays in memory.
const guestSessions = new Map();
let guestFile = null;
let guestBoard = null;
let guestChoice = '';

function communityActive() {
  return guestBoard !== null;
}

function communitySaved() {
  return Boolean(guestBoard?.session.key && !guestBoard.session.error);
}

function communityStatus() {
  const session = guestBoard?.session;
  if (!session) return '';
  if (!session.key) return 'Imported world · Progress lasts until you reload or replace the pack.';
  if (session.error) return session.error + ' · Playing in memory only.';
  return 'Community progress saves separately on this device.';
}

function loadGuestSession(slot, imported) {
  const sessions = imported ? guestFile.sessions : guestSessions;
  if (sessions.has(slot)) return sessions.get(slot);
  const session = {
    key: imported ? null : key + '.community.v1.' + slot,
    raw: null,
    profile: { ...defaultSave(), id: slot * 10 },
    error: '',
  };
  sessions.set(slot, session);
  if (session.key) {
    try {
      session.raw = localStorage.getItem(session.key);
      if (session.raw !== null) {
        if (session.raw.length > backupLimit) throw Error();
        const profile = validate(JSON.parse(session.raw));
        const wrongSlot = (id) => worldOf(Number(id.split('-')[0])) !== slot;
        if (worldOf(profile.id) !== slot || Object.keys(profile.boards).some(wrongSlot)) throw Error();
        session.profile = profile;
      }
    } catch {
      session.error = session.raw === null ? 'Storage unavailable' : 'Unreadable community save protected';
    }
  }
  return session;
}

function saveCommunity() {
  const session = guestBoard.session;
  if (session.error || !session.key) return false;
  try {
    if (localStorage.getItem(session.key) !== session.raw) {
      session.error = 'Another tab changed this world';
      return false;
    }
    const raw = JSON.stringify(session.profile);
    if (raw !== session.raw) localStorage.setItem(session.key, raw);
    session.raw = raw;
    return true;
  } catch {
    session.error = 'Could not save this world';
    return false;
  }
}

// Swap one board only. Restoring the original references also restores any custom build.
function startCommunity() {
  const { slot, imported, pack } = guestSelection();
  const index = $('guestCharacter').selectedIndex;
  const session = loadGuestSession(slot, imported);
  const id = slot * 10 + index;
  guestBoard = { id, slot, session, profile: data, original: cast[id], world: worldMetadata[slot] };
  cast[id] = { ...cast[id], ...pack.characters[index] };
  worldMetadata[slot] = { ...worldMetadata[slot], name: pack.name };
  data = Object.assign(session.profile, {
    id,
    players: data.players,
    style: data.style,
    pref: { ...data.pref },
    masters: { ...data.masters, streak: 0 },
  });
  close();
  start();
}

function leaveCommunity() {
  if (!guestBoard) return;
  const { id, slot, profile, original, world } = guestBoard;
  cast[id] = original;
  worldMetadata[slot] = world;
  data = profile;
  guestBoard = null;
}

// Match tools/worlds.py. Only ten short text labels per character may enter the renderer.
function parseGuestPack(raw) {
  const pack = JSON.parse(raw);
  const label = (value, limit) =>
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= limit * 2 &&
    [...value].length <= limit &&
    value === value.trim() &&
    !/[<>&\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(value);
  const ten = (items) => Array.isArray(items) && items.length === 10;
  if (!isRecord(pack) || !Object.keys(pack).length || Object.keys(pack).length > 199) throw Error();
  for (const [slot, row] of Object.entries(pack)) {
    if (!/^[1-9]\d{0,2}$/.test(slot) || Number(slot) > 199) throw Error();
    if (!isRecord(row) || Object.keys(row).length !== 2 || !label(row.name, 36) || !ten(row.characters)) {
      throw Error();
    }
    for (const member of row.characters) {
      if (!isRecord(member) || Object.keys(member).length !== 3) throw Error();
      if (!label(member.name, 35) || !label(member.theme, 40)) throw Error();
      if (!ten(member.parts) || !member.parts.every((part) => label(part, 35))) throw Error();
    }
  }
  // JSON.parse silently keeps the last duplicate key. Count original keys as well as
  // surviving ones. Valid worlds always have 1 slot + 2 world + 30 character keys.
  let count = 0;
  for (const token of raw.matchAll(/"(?:[^"\\]|\\.)*"\s*(:?)/g)) {
    if (token[1]) count++;
  }
  if (count !== Object.keys(pack).length * 33) throw Error();
  return pack;
}

function bindGuestImport(picker, notice) {
  let pending = 0;
  picker.onchange = async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    const request = ++pending;
    const current = () => request === pending && picker.isConnected && modal.open;
    notice.textContent = 'Checking your pack…';
    try {
      if (!/\.json$/i.test(file.name) || file.size > 8 * 1024 * 1024) throw Error();
      const bytes = await file.arrayBuffer();
      if (!current()) return;
      const raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      const worlds = parseGuestPack(raw);
      if (guestFile && !confirm('Replace the imported pack and its temporary progress?')) {
        notice.textContent = 'Kept the previous pack.';
        return;
      }
      guestFile = { worlds, sessions: new Map() };
      communityMenu(true);
      $('guestNotice').textContent = 'Loaded your pack. Select a character to play.';
      $('guestWorld').focus();
    } catch {
      if (current()) notice.textContent = 'Choose a valid world JSON file up to 8 MiB. No changes made.';
    }
  };
}

function guestSelection() {
  const [source, number] = $('guestWorld').value.split('/');
  const imported = source === 'file';
  const slot = Number(number);
  const pack = (imported ? guestFile.worlds : communityPacks)[slot];
  return { slot, imported, pack };
}

function refreshGuestWorld() {
  const { slot, imported, pack } = guestSelection();
  guestChoice = $('guestWorld').value;
  const { profile, error } = loadGuestSession(slot, imported);
  const people = $('guestCharacter');
  people.replaceChildren();
  pack.characters.forEach(({ name, theme }) => people.add(new Option(name + ' · ' + theme)));
  people.selectedIndex = profile.id % 10;
  $('guestStorage').textContent = imported
    ? 'Your JSON stays on this device. Progress lasts until reload or pack replacement.'
    : error || 'Starter worlds save separately from Classic.';
  refreshGuestCharacter();
}

function refreshGuestCharacter() {
  const { slot, imported, pack } = guestSelection();
  const index = $('guestCharacter').selectedIndex;
  const { profile } = loadGuestSession(slot, imported);
  const { level } = data.masters;
  const board = profile.boards[[slot * 10 + index, data.players, level].join('-')];
  const count = board?.owners.filter(Boolean).length || 0;
  const first = pack.characters[index].parts.find((_, n) => !board?.owners[n]);
  const detail = first ? 'Find ' + first : 'Board cleared';
  $('guestGoal').textContent = detail + ' · ' + count + '/10';
  $('guestPlay').textContent = count === 10 ? 'Play again' : count ? 'Resume' : 'Play world';
}

function communityMenu(importedFirst = false) {
  const play = '<button id="guestPlay" data-a="guestPlay" type="button" class="main">Play world</button>';
  const players = data.players === 1 ? '1 player' : '2 players';
  sheet(
    'Community worlds',
    `
    <div class="stats">
      <b id="guestGoal" role="status"></b>
      <small>${players} · ${masterNames[data.masters.level]} · No buzzes</small>
    </div>
    <label>World<select id="guestWorld"></select></label>
    <label>Character<select id="guestCharacter"></select></label>
    ${play}
    <p id="guestStorage"></p>
    <div class="pair">${btn('guestLoad', 'Load JSON')}${btn('guestExport', 'Save example')}</div>
    <input type="file" id="guestPicker" accept=".json" hidden>
    <p id="guestNotice" role="status"></p>
    <details>
      <summary>Make a world</summary>
      <p>Save the Lantern Harbour example and edit the names, themes and piece labels.
         Keep ten characters with ten pieces each. Slots 1–199 replace Worlds 002–200
         during play here. Load your file to test it offline.</p>
      <p>For a public submission, see the community showcase on GitHub.
         Use original material and keep personal details out of the file.</p>
    </details>
  `
  );
  const worlds = $('guestWorld');
  function addGroup(source, packs, title) {
    const group = document.createElement('optgroup');
    group.label = title;
    for (const [slot, pack] of Object.entries(packs)) {
      const number = String(Number(slot) + 1).padStart(3, '0');
      group.append(new Option(number + ' · ' + pack.name, source + '/' + slot));
    }
    worlds.append(group);
  }
  addGroup('starter', communityPacks, 'Kyzel Kreates™ · Starter worlds');
  if (guestFile) addGroup('file', guestFile.worlds, 'Imported · Session only');
  if (importedFirst) worlds.selectedIndex = Object.keys(communityPacks).length;
  else if (guestChoice) worlds.value = guestChoice;
  worlds.onchange = refreshGuestWorld;
  $('guestCharacter').onchange = refreshGuestCharacter;
  bindGuestImport($('guestPicker'), $('guestNotice'));
  refreshGuestWorld();
}

function communityAction(name) {
  if (name === 'guestPlay') return startCommunity();
  if (name === 'guestLoad') return $('guestPicker').click();
  if (name === 'guestExport') {
    const text = JSON.stringify({ 42: communityPacks[42] }, null, 2) + '\n';
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    link.download = 'lantern-harbour.json';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
}
