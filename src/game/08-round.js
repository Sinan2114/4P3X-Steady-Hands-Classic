// 4P3X AI™ · © 2026 Kyzel Kreates™
// The engine can emit several sounds per attempt, but only one terminal result.
function signal(event) {
  const attempt = tableTry;
  if (!attempt || attempt.scored) return;
  switch (event) {
    case 'ready':
      speak(14);
      break;
    case 'held':
      attempt.clampedAt = performance.now();
      speak(15);
      break;
    case 'miss':
      attempt.fumbles = true;
      attempt.missed = performance.now() + 800;
      tone('miss');
      break;
    case 'grip':
    case 'lift':
    case 'lower':
      tone(event);
      break;
    case 'win':
    case 'buzz':
      attempt.scored = true;
      settleTurn(attempt, event === 'win');
      break;
  }
}

function vibrateOnContact() {
  if (!data.pref.buzz || (navigator.userActivation && !navigator.userActivation.hasBeenActive))
    return;
  try {
    navigator.vibrate?.([70, 30, 100]);
  } catch {}
}

function settleTurn(attempt, won) {
  const board = tableSave;
  const player = board.turn;
  const deduction = Math.min(25, board.points[player]);
  release();
  outcomeAt = performance.now();
  attempt.contact = won ? null : faultPoint(attempt);
  attempt.perfect = won && !attempt.fumbles;

  if (won) {
    board.owners[attempt.o.id] = player + 1;
    board.points[player] += attempt.o.value;
  } else {
    board.faults++;
    board.points[player] -= deduction;
    vibrateOnContact();
  }

  const masters = data.masters;
  if (attempt.master && masters.adaptive && data.players === 1) {
    masters.streak = clamp(masters.streak + (attempt.perfect ? 1 : -2), 0, 6);
  }
  board.turn = (player + 1) % data.players;
  const cleared = board.owners.every(Boolean);
  if (cleared) {
    board.cleared = true;
    data.wins++;
    if (!board.faults) data.clean++;
    board.best = Math.max(board.best, ...board.points);
  }

  // Persist the last lift before playing the celebration or opening results.
  save();
  scores();
  tone(won ? 'win' : 'buzz');
  speak(won ? (cleared ? 20 : 4081) : attempt.fault === 'crack' ? 4082 : 21);
  showTurnResult(attempt, won, deduction);
}

function showTurnResult(attempt, won, deduction) {
  const faults = { crack: 'Too much pressure', gate: 'Shutter closed', piece: 'Piece caught' };
  const title = won ? 'Lifted! +' + attempt.o.value : faults[attempt.fault] || 'Rim contact';
  const penalty = deduction ? `Buzz · −${deduction} points` : 'Buzz · Score remains zero';
  const detail = won ? esc(jobs[attempt.o.id][0]) : penalty;
  $('play').classList.add(won ? 'success' : 'fault');
  $('deck').innerHTML = `<div class="tip"><b>${title}</b><small>${detail}</small></div>`;
  resize();
}

function sessionExport() {
  if (extraMode()) return '<p>' + esc(modeStatus()) + '</p>';
  return `<div data-session ${storage ? 'hidden' : ''}>
    <p role="status">Session only. Export before closing.</p>
    ${btn('export', 'Export save')}
  </div>`;
}

function finished() {
  const { points, faults } = tableSave;
  let title = 'Board clear!';
  if (data.players === 2) {
    const winner = points[0] > points[1] ? 1 : 2;
    title = points[0] === points[1] ? 'Draw' : `Player ${winner} wins`;
  }
  const results = points.slice(0, data.players).map((score, i) => `P${i + 1} <b>${score}</b>`);
  const summary = faults ? faults + (faults === 1 ? ' buzz' : ' buzzes') : '★ Flawless board';
  paused = true;
  sheet(
    title,
    `
    <p>${esc(cast[person].name)} · ${worldName()}</p>
    <div class="stats">${results.join(' &nbsp; ')}</div>
    <p>${summary}</p>
    ${sessionExport()}
    ${btn('advance', advanceLabel(), 'main')}
    ${scoreButton(tableSave)}
    ${btn('replay', 'Replay')}
    ${btn('home', 'Title screen')}
  `
  );
  modal.querySelector('header button').hidden = true;
  modal.querySelector('[data-a=advance]').focus();
}

function gripHint(attempt, aligned) {
  const master = attempt.master;
  if (master?.hold) {
    const pressure = Math.floor((100 * (performance.now() - master.hold)) / master.tolerance);
    if (pressure > 68 && !master.warned) {
      tone('miss');
      master.warned = true;
    }
    return `Pressure ${Math.min(100, pressure)}% · release`;
  }
  if (aligned) return master?.fragile ? 'Tap briefly · fragile!' : 'On the pin · grip now';
  return attempt.missed > performance.now()
    ? 'Missed · move closer'
    : 'Centre the tips on the gold pin';
}

function liftHint(attempt, clear) {
  if (clear) return 'Clear · lift now';
  if (attempt.master && !attempt.master.centre()) return 'Move the load to the centre';
  return attempt.open() ? 'Centre the piece in the opening' : 'Wait for green shutters';
}

function hud() {
  const attempt = tableTry;
  if (!attempt?.alive) return;
  let hint = 'Hold steady…';
  let label = 'Wait';
  let ready = false;
  switch (attempt.step) {
    case 'aim':
      label = 'Lower';
      ready = attempt.aimClear();
      hint = ready ? 'Inside the rim · lower now' : 'Move both tips inside the rim';
      break;
    case 'ready':
      label = 'Grip';
      ready = attempt.good();
      hint = gripHint(attempt, ready);
      break;
    case 'held':
      label = 'Lift';
      ready = attempt.safe();
      hint = liftHint(attempt, ready);
      break;
  }

  const master = attempt.master;
  const detail =
    attempt.closed && master ? master.load.toFixed(1) + '× load' : attempt.o.value + ' pts';
  const strain = master?.fatigue > 0.25 ? ` · strain ${Math.round(master.fatigue * 100)}%` : '';
  updateText('caption', `${jobs[attempt.o.id][0]} · ${detail}${strain}`);
  updateText('hint', hint);
  updateText('operate', label);
  const button = $('operate');
  button.disabled = label === 'Wait' || attempt.remain > 0;
  button.classList.toggle('green', ready);
}

// Avoid repeatedly announcing the same live status to assistive technology.
function updateText(id, text) {
  const element = $(id);
  if (element.textContent !== text) element.textContent = text;
}

function checkFrameRate(now, delta) {
  if (flat || now - boardSince <= 450) return;
  if (delta <= 75 || delta >= 1600) {
    slowFrames = 0;
    return;
  }
  if (!slowFrames) slowSince = now;
  if (++slowFrames >= 8 && now - slowSince >= 1000) {
    slowDevice = true;
    useFlat();
    resize();
  }
}

function applySteering(attempt, now, delta, dt) {
  // A scheduling stall should neither discard a drag nor build up grip pressure.
  if (delta > 200) {
    if (drag?.pad) drag.ax = drag.az = 0;
    const master = attempt.master;
    if (master?.hold) master.hold += Math.max(0, Math.min(delta, now - master.hold));
  }

  let dx, dy;
  if (drag?.pad) {
    [dx, dy] = stickSpeed(drag, dt);
  } else {
    dx = arrows.has('ArrowRight') - arrows.has('ArrowLeft');
    dy = arrows.has('ArrowDown') - arrows.has('ArrowUp');
    const rate = (fineStick ? 0.3 : 1) / Math.max(1, Math.hypot(dx, dy));
    dx *= rate;
    dy *= rate;
  }
  if (delta <= 200 && (dx || dy)) steer(dx * dt * 0.9, dy * dt * 0.9);
}

function loop(now) {
  if (!playing) return;
  frame = requestAnimationFrame(loop);
  const delta = now - last;
  const dt = clamp(delta / 1000, 0, 0.1);
  last = now;
  if (paused) return;

  const attempt = tableTry;
  if (attempt?.alive) {
    checkFrameRate(now, delta);
    applySteering(attempt, now, delta, dt);
    if (attempt.alive) attempt.tick(dt);
    hud();
    dirty = true;
  }
  if (attempt && !attempt.alive) {
    dirty = true;
    if (performance.now() - outcomeAt > 1200) {
      if (tableSave.owners.every(Boolean)) finished();
      else overview();
      return;
    }
  }
  if (dirty) paint();
}
