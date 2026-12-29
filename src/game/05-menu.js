// 4P3X AI™ · © 2026 Kyzel Kreates™
let previousAction = null;

function home() {
  stop();
  leaveCommunity();
  leaveChallenge();
  setup();

  const preview = picture();
  holes(preview.getContext('2d'));
  ui.innerHTML = `<section class="case">
    <div class="maker">
      <b aria-hidden="true">★</b> KYZEL KREATES™ <span>4P3X AI™</span>
    </div>
    <div class="brand" role="img" aria-label="Steady Hands Classic Edition">
      ${marqueeLogo()}<b>CLASSIC EDITION</b>
    </div>
    <div class="hero">
      <div class="sun"></div><div id="sample"></div>
      <div class="burst">200<small>WORLDS</small></div>
    </div>
    ${homePanel()}
  </section>`;
  $('sample').append(preview);
  ui.querySelector('[data-a=prev]').ariaLabel = 'Previous world';
  ui.querySelector('[data-a=next]').ariaLabel = 'Next world';
  // Rebuilding the menu removes the dialog opener. Restore it for all input methods.
  if (previousAction) ui.querySelector('[data-a="' + previousAction + '"]')?.focus();
}

function homePanel() {
  const board = data.boards[roundKey()];
  const count = board?.owners.filter(Boolean).length || 0;
  let playLabel = 'Play';
  if (count) playLabel = count === 10 ? 'Play again' : `Resume · ${count}/10`;

  const number = String(world() + 1).padStart(3, '0');
  const worldLabel = `<small>WORLD ${number} ▾</small><strong>${worldName()}</strong>`;
  return `<div class="panel">
    <div class="choose">
      ${btn('prev', '‹')}${btn('world', worldLabel)}${btn('next', '›')}
    </div>
    ${btn('play', playLabel + ' <span>▶</span>', 'main')}
    <div class="pair">
      ${btn('difficulty', masterNames[data.masters.level])}
      ${btn('players', data.players === 1 ? '1 player' : '2 players')}
      ${btn('help', 'How to play')}
      ${btn('settings', 'Settings')}
    </div>
    <footer>
      ${btn('challenges', 'Challenges', 'gold')}
      ${btn('records', 'Hall of Fame', 'teal')}
    </footer>
    <small id="warn" ${storage ? 'hidden' : ''}>
      ${esc(storageReason || 'Session only')} · Export before closing
    </small>
  </div>`;
}

// Dialog content is trusted markup. Escape any text supplied by a world pack.
function sheet(title, content) {
  modal.innerHTML = `<header><h2>${esc(title)}</h2>${btn('close', '×')}</header>${content}`;
  modal.setAttribute('aria-label', title);
  modal.querySelector('button').ariaLabel = 'Close';
  if (!modal.open) modal.showModal();
  else modal.querySelector('header button').focus({ preventScroll: true });
  modal.scrollTop = 0;
}

function close() {
  modal.close();
  if (!playing) return;
  paused = false;
  last = performance.now();
  dirty = true;
  focusBoard();
}

function choose() {
  const worlds = worldMetadata.map(({ name }, index) => {
    const number = String(index + 1).padStart(3, '0');
    const selected = index === world() ? 'selected' : '';
    return `<option value="${index}" ${selected}>${number} · ${esc(name)}</option>`;
  });
  sheet(
    'Select world',
    `
    <label>World<select id="world">${worlds.join('')}</select></label>
    <div id="patients"></div>
  `
  );
  $('world').onchange = refreshCharacters;
  refreshCharacters();
}

function refreshCharacters() {
  const first = Number($('world').value) * 10;
  const choices = cast.slice(first, first + 10).map((character, index) => {
    const label = `${esc(character.name)} <small>${esc(character.theme)}</small>`;
    return btn('pick' + (first + index), label, character.id === data.id ? 'chosen' : '');
  });
  $('patients').innerHTML = '<p>Choose a character</p>' + choices.join('');
  $('patients').querySelector('.chosen')?.setAttribute('aria-current', 'true');
}

function chooseDifficulty() {
  const { level, adaptive } = data.masters;
  const choices = masterNames.map((name, i) => btn('level' + i, name, i === level ? 'chosen' : ''));
  sheet(
    'Difficulty',
    `
    <p>Higher levels require tighter grips and more precise positioning.</p>
    ${choices.join('')}
    <label>Adaptive solo difficulty
      <input type="checkbox" id="adaptive" ${adaptive ? 'checked' : ''}>
    </label>
  `
  );
  modal.querySelector('.chosen')?.setAttribute('aria-current', 'true');
  $('adaptive').onchange = (event) => {
    data.masters.adaptive = event.target.checked;
    data.masters.streak = 0;
    save();
  };
}

function options() {
  const labels = {
    sound: 'Sound',
    voice: 'VexSpark™ guidance',
    buzz: 'Vibrate on contact',
    assist: 'Wider grip',
    motion: 'Reduced motion',
    flat: 'Lightweight 2D board',
  };
  const switches = Object.entries(labels).map(([name, label]) => {
    const checked = data.pref[name] ? 'checked' : '';
    return `<label>${label}<input type="checkbox" data-pref="${name}" ${checked}></label>`;
  });
  const { speed } = data.masters;
  sheet(
    'Settings',
    `
    <label>Board<select id="style"><option>Vintage</option><option>Modern</option></select></label>
    <label>Joystick speed <b id="speedVal">${speed}%</b>
      <input id="speed" type="range" min="10" max="100" step="5" value="${speed}">
    </label>
    ${switches.join('')}
    <p>VexSpark™ uses a local English voice when your browser offers one.
       On-screen instructions work without speech.</p>
    <p data-session role="status" ${storage ? 'hidden' : ''}>Session only. Export before closing.</p>
    <p>Export covers Classic boards and settings. Challenges and guest worlds stay on this device.</p>
    <p data-saved ${storage ? '' : 'hidden'}>Progress saves after each turn when browser storage is available.
      Export a Classic backup before moving devices or opening a new HTML file.</p>
    <div class="pair">${btn('export', 'Export save')}${btn('import', 'Import save')}</div>
    <input type="file" id="restore" accept=".json" hidden>
    <p id="notice" role="status"></p>
    ${btn('close', 'Done', 'main')}
  `
  );

  $('style').selectedIndex = data.style;
  $('style').onchange = (event) => {
    data.style = event.target.selectedIndex;
    save();
  };
  $('speed').oninput = (event) => {
    data.masters.speed = Number(event.target.value);
    $('speedVal').textContent = data.masters.speed + '%';
    save();
  };
  for (const control of modal.querySelectorAll('[data-pref]')) {
    control.onchange = () => updatePreference(control);
  }
  bindBackupImport($('restore'), $('notice'));
}

function updatePreference(control) {
  const name = control.dataset.pref;
  // The original save schema uses integer levels for reduced motion.
  data.pref[name] = name === 'motion' ? (control.checked ? 2 : 0) : control.checked;
  if (!data.pref.sound) silence();
  else if (!data.pref.voice) stopVoice();
  if (name === 'flat') slowDevice = false;
  save();
}

function bindBackupImport(picker, notice) {
  let latest = 0;
  picker.onchange = async () => {
    const file = picker.files[0];
    const id = ++latest;
    picker.value = '';
    if (!file) return;
    notice.textContent = '';

    // Abandon a late read when the user picks another file or leaves this dialog.
    const current = () => id === latest && modal.open && picker.isConnected;
    const expected = saveSnapshot();
    try {
      if (file.size > backupLimit) throw Error('Backup exceeds size limit');
      const raw = JSON.parse(await file.text());
      if (!current()) return;
      const backup = validate(raw);
      let prompt = '';
      if (expected !== undefined && expected !== savedRaw) {
        prompt += 'There is a newer or changed save in this browser. ';
      }
      if (raw.pack === undefined) prompt += 'This older backup has no world pack ID. ';
      if (!confirm(prompt + 'Replace Classic progress with this backup?')) return;
      if (current() && restoreProgress(backup, expected)) {
        close();
        home();
      }
    } catch {
      if (current()) {
        notice.textContent =
          'Invalid Classic save or different world pack. Your progress is unchanged.';
      }
    }
  };
}

function records() {
  const worlds = new Set();
  for (const [id, board] of Object.entries(data.boards)) {
    if (board.cleared) worlds.add(Math.floor(Number(id.split('-')[0]) / 10));
  }
  const badges = [
    [data.wins, 'First board'],
    [data.clean, 'Steady as steel'],
    [worlds.size >= 10, 'World traveller'],
    [worlds.size === 200, 'All 200 worlds'],
  ];
  sheet(
    'Hall of Fame',
    `
    <div class="stats">
      <b>${worlds.size} / 200</b> worlds cleared<br>
      <b>${data.wins}</b> boards cleared<br>
      <b>${data.clean}</b> flawless boards<br>
      <b>${data.boards[roundKey()]?.best || 0}</b> best on this board
    </div>
    ${scoreButton(data.boards[roundKey()])}
    ${hallOfFame()}
    <h3>Badges</h3>
    ${badges.map(([earned, name]) => `<p>${earned ? '★' : '☆'} ${name}</p>`).join('')}
  `
  );
}

function help() {
  sheet(
    'How to play',
    `
    <ol>
      <li>Choose a piece. The camera moves in for a closer look.</li>
      <li>Drag the pad or the board to centre the tips inside the rim. Tap Lower.</li>
      <li>Line up with the gold pin. Tap Grip briefly. Holding can crack fragile pieces.</li>
      <li>Move the piece back to the centre. Wait for green shutters if present. Tap Lift.</li>
      <li>Use Tab to choose a piece, arrows to steer, Space to operate and Escape to pause.</li>
    </ol>
    <p>Fine slows steering by 70%. Tap 1× for a closer look.</p>
    <p>A buzz costs 25 points, down to zero. Clear all ten pieces to finish. In two-player mode
       pass the phone after each lift or buzz. Highest score wins.</p>
    <p>The battery lights show power left on this board. The first three buzzes dim a cell each.
       You can always finish.</p>
    <details>
      <summary>Offline play and credits</summary>
      <p>Classic Edition v__CLASSIC_VERSION__ · OFFLINE</p>
      <p>Classic progress is stored in this browser when available. Use Settings to export a backup
         before changing files or devices. Only share your score if you choose.</p>
      <pre>${esc($('credits').textContent)}</pre>
    </details>
    ${btn('close', 'Got it', 'main')}
  `
  );
}
