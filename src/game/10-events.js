// 4P3X AI™ · © 2026 Kyzel Kreates™
function pause() {
  if (!playing) return;
  release();
  silence();
  if (paused) return;
  if (tableSave.owners.every(Boolean)) {
    finished();
    return;
  }
  paused = true;
  sheet(
    'Paused',
    `
    <p>${worldName()} · ${esc(cast[data.id].name)}</p>
    ${btn('close', 'Resume', 'main')}
    ${pendingInvitation ? '<p>Your new invitation will open on exit.</p>' : ''}
    ${scoreButton(tableSave)}
    ${btn('home', modeSaved() ? 'Save and exit' : 'Title screen')}
    <p data-saved ${storage && !extraMode() ? '' : 'hidden'}>Completed lifts and buzzes are saved.</p>
    ${sessionExport()}
    <p>An unfinished lift starts again when you return.</p>
  `
  );
}

function change(id) {
  data.id = id;
  save();
  close();
  home();
}

function exportSave() {
  const link = document.createElement('a');
  const backup = new Blob([JSON.stringify(data)], { type: 'application/json' });
  link.href = URL.createObjectURL(backup);
  link.download = 'Steady-Hands-Classic-save.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

function toggleSound() {
  data.pref.sound = !data.pref.sound;
  save();
  if (data.pref.sound) {
    unlock();
    tone('tap');
  } else silence();
  const sound = ui.querySelector('[data-a=sound]');
  sound.textContent = data.pref.sound ? '♪' : '×♪';
  sound.setAttribute('aria-pressed', data.pref.sound);
}

function toggleZoom() {
  zoom = zoom === 1 ? 1.3 : 1;
  const button = ui.querySelector('[data-a=zoom]');
  button.textContent = zoom + '×';
  button.setAttribute('aria-pressed', zoom > 1);
  dirty = true;
}

function showPieces() {
  paused = true;
  const choices = tokens
    .filter((piece) => !tableSave.owners[piece.id])
    .map((piece) => btn('piece' + piece.id, esc(jobs[piece.id][0]) + ' · ' + piece.value));
  sheet('Choose a piece', choices.join(''));
}

function action(name) {
  unlock();
  switch (name) {
    case 'close':
      if ($('cardView') && playing) {
        if (tableSave.owners.every(Boolean)) return finished();
        paused = false;
        return pause();
      }
      close();
      if (!playing) home();
      return;
    case 'home':
      close();
      home();
      if (pendingInvitation) readInvitation();
      return;
    case 'advance':
      if (extraMode()) {
        const guest = communityActive();
        close();
        home();
        if (pendingInvitation) return readInvitation();
        return guest ? communityMenu() : challenges();
      }
      data.id = ((world() + 1) % 200) * 10;
      save();
      close();
      return start();
    case 'play':
    case 'replay':
      close();
      return start();
    case 'world':
      return choose();
    case 'prev':
      return change(((world() + 199) % 200) * 10);
    case 'next':
      return change(((world() + 1) % 200) * 10);
    case 'difficulty':
      return chooseDifficulty();
    case 'players':
      data.players = data.players === 1 ? 2 : 1;
      save();
      return home();
    case 'settings':
      return options();
    case 'challenges':
      return challenges();
    case 'daily':
      return previewChallenge('daily=' + utcDay());
    case 'invite':
      return previewChallenge('play=' + data.id + '.' + data.masters.level);
    case 'accept':
      return acceptChallenge();
    case 'community':
      return communityMenu();
    case 'scorecard':
      return showCard();
    case 'records':
      return records();
    case 'help':
      return help();
    case 'import':
      return $('restore').click();
    case 'export':
      return exportSave();
    case 'pause':
      return pause();
    case 'sound':
      return toggleSound();
    case 'zoom':
      return toggleZoom();
    case 'list':
      return showPieces();
    case 'fine':
      fineStick = !fineStick;
      ui.querySelector('[data-a=fine]').setAttribute('aria-pressed', fineStick);
      return;
  }

  if (name.startsWith('guest')) return communityAction(name);
  if (name.startsWith('retry-')) return previewChallenge(name.slice(6));

  // The selectors carry a numeric character, difficulty or piece index.
  if (name.startsWith('pick')) return change(Number(name.slice(4)));
  if (name.startsWith('level')) {
    data.masters.level = Number(name.slice(5));
    data.masters.streak = 0;
    return change(data.id);
  }
  if (name.startsWith('piece')) {
    close();
    select(Number(name.slice(5)));
  }
}

// On compact screens the enlarged touch targets overlap. Choose the nearest
// centre under the finger, without shrinking any target or redirecting keys.
function touchTarget(button, x, y) {
  if (button?.parentElement?.id !== 'spots') return button;
  let nearest = button;
  let distance = Infinity;
  for (const target of document.elementsFromPoint(x, y)) {
    if (target.parentElement !== button.parentElement) continue;
    const box = target.getBoundingClientRect();
    const d = Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2);
    if (d < distance) {
      nearest = target;
      distance = d;
    }
  }
  return nearest;
}

// Keep pointer ownership separate for simultaneous thumb gestures. A tap that
// lands after the screen changed may not activate the newly exposed button.
const pointerTargets = new Map();
document.addEventListener(
  'pointerdown',
  (e) => {
    pointerTargets.delete(e.pointerId);
    const b = e.target.closest('[data-a]');
    if (b && e.button === 0) {
      pointerTargets.set(e.pointerId, { button: b, choice: touchTarget(b, e.clientX, e.clientY) });
    }
  },
  true
);
document.addEventListener('pointercancel', (e) => pointerTargets.delete(e.pointerId), true);
document.addEventListener(
  'pointerup',
  (e) => {
    const target = pointerTargets.get(e.pointerId);
    if (!target) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-a]');
    if (touchTarget(hit, e.clientX, e.clientY) !== target.choice) {
      pointerTargets.delete(e.pointerId);
      return;
    }
    // Some browsers deliver a compatibility click after pointerup.
    setTimeout(() => {
      if (pointerTargets.get(e.pointerId) === target) pointerTargets.delete(e.pointerId);
    }, 750);
  },
  true
);
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled || !b.isConnected || modal.open !== modal.contains(b)) return;
  let choice = b;
  if (e.detail) {
    // Older WebKit emits a MouseEvent without a pointerId for touch taps.
    const id =
      e.pointerId > 0
        ? e.pointerId
        : [...pointerTargets].find(([, target]) => target.button === b)?.[0];
    const target = pointerTargets.get(id);
    if (target?.button !== b) return;
    pointerTargets.delete(id);
    choice = target.choice;
    if (!choice.isConnected || choice.disabled) return;
  }
  const k = choice.dataset.a;
  if (!playing && !modal.open) previousAction = k;
  action(k);
  if (playing && (k === 'fine' || k === 'zoom' || k === 'sound')) focusBoard();
});
modal.oncancel = (e) => {
  e.preventDefault();
  action(playing && !$('cardView') && tableSave.owners.every(Boolean) ? 'home' : 'close');
};
function suspendControls() {
  pointerTargets.clear();
  pause();
}
window.onblur = suspendControls;
document.onvisibilitychange = () => {
  if (document.hidden) suspendControls();
};
window.addEventListener('pagehide', suspendControls);
window.onkeydown = (e) => {
  if (e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.repeat && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) {
    e.preventDefault();
    return;
  }
  if (!playing || paused) return;
  if (e.key === 'Escape') {
    // The browser would immediately cancel the newly opened modal.
    e.preventDefault();
    pause();
    return;
  }
  if (!tableTry?.alive) return;
  if (e.key === 'Tab') {
    release();
    return;
  }
  if (e.key.startsWith('Arrow')) {
    e.preventDefault();
    if (e.repeat) return;
    focusBoard();
    // A very quick key tap can begin and end between animation frames.
    const nudge = fineStick ? 0.003 : 0.01;
    if (!arrows.has(e.key)) {
      steer(
        ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) * nudge,
        ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')) * nudge
      );
    }
    arrows.add(e.key);
    return;
  }
  if (
    (e.key === ' ' || e.key === 'Enter') &&
    (!e.target.closest('button') || e.target.id === 'operate')
  ) {
    e.preventDefault();
    beginOperation(e.key);
  }
};
window.onkeyup = (e) => {
  arrows.delete(e.key);
  if (pressed === e.key) {
    e.preventDefault();
    endOperation(e.key, true);
    focusBoard();
  }
};
home();
readInvitation();
window.addEventListener('hashchange', readInvitation);
document.fonts.ready.then(() => {
  if (!playing && !modal.open && !pointerTargets.size && !ui.contains(document.activeElement))
    home();
});
