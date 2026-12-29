// 4P3X AI™ · © 2026 Kyzel Kreates™
// A pointer or keyboard press owns an action until release. Cancellation never
// counts as a grip and releasing a different pointer must not complete it.
function beginOperation(id) {
  const q = tableTry,
    button = $('operate');
  if (
    paused ||
    !q?.alive ||
    !button ||
    button.disabled ||
    pressed !== null ||
    q.remain > 0 ||
    !['aim', 'ready', 'held'].includes(q.step)
  )
    return false;
  pressed = id;
  if (q.master) {
    const green = (q.step === 'ready' && q.good()) || (q.step === 'held' && q.safe());
    q.master.tap = green
      ? { step: q.step, x: q.x, z: q.z, left: 0.15, until: performance.now() + 150 }
      : null;
  }
  if (q.master?.fragile && q.step === 'ready') {
    q.master.hold = performance.now();
    q.master.warned = false;
  }
  return true;
}
function endOperation(id, commit) {
  if (pressed !== id) return;
  pressed = null;
  // masterRound checks the hold duration on release, even between frames.
  if (commit) operate();
  if (tableTry?.master) {
    tableTry.master.hold = 0;
    tableTry.master.tap = null;
  }
}
function focusBoard() {
  if (!paused && tableTry?.alive) $('stage')?.focus({ preventScroll: true });
}
function select(i) {
  if (!Number.isInteger(i) || i < 0 || i > 9 || tableTry || tableSave.owners[i]) return;
  release();
  boardSince = performance.now();
  const o = tokens[i];
  tableTry = attempt(o, data.pref.assist, signal);
  masterRound(tableTry, run);
  if (tableTry.master) tableTry.master.load += 0.12 * (o.level - 1);
  tableTry.remain = unhurried() ? 0 : 0.3;
  $('spots').innerHTML = '';
  $('deck').innerHTML =
    '<div class="tip"><b id="caption"></b><small id="hint" role="status"></small></div>' +
    '<div id="controls"><div id="pad" role="group" aria-label="Joystick"><i id="nub"></i></div>' +
    '<div class="toggles">' +
    btn('fine', 'Fine') +
    btn('zoom', '1×') +
    '</div>' +
    '<button id="operate" class="main" aria-describedby="hint">Lower</button></div>';
  const board = $('stage'),
    op = $('operate'),
    zoomButton = ui.querySelector('[data-a=zoom]');
  board.setAttribute('aria-describedby', 'caption hint');
  ui.querySelector('[data-a=fine]').setAttribute('aria-pressed', fineStick);
  zoomButton.setAttribute('aria-label', 'Magnify piece');
  zoomButton.setAttribute('aria-pressed', zoom > 1);
  op.onpointerdown = (e) => {
    if (e.button !== 0 || !beginOperation(e.pointerId)) return;
    try {
      op.setPointerCapture(e.pointerId);
    } catch {
      endOperation(e.pointerId, false);
    }
  };
  op.onpointerup = (e) => {
    if (pressed !== e.pointerId) return;
    e.preventDefault();
    endOperation(e.pointerId, document.elementFromPoint(e.clientX, e.clientY) === op);
    focusBoard();
  };
  op.onlostpointercapture = op.onpointercancel = (e) => endOperation(e.pointerId, false);
  // Accommodate assistive technologies that activate without a physical pointer.
  op.onclick = (e) => {
    if (!e.detail && !e.pointerType && pressed === null) operate();
  };
  for (const el of [$('pad'), board]) {
    el.onpointerdown = (e) => {
      if (!tableTry?.alive || drag || paused || e.button !== 0) return;
      e.preventDefault();
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        return;
      }
      drag = {
        id: e.pointerId,
        pad: el.id === 'pad',
        ox: e.clientX,
        oy: e.clientY,
        x: e.clientX,
        y: e.clientY,
      };
      if (drag.pad) guideStick(drag, e, el, $('nub'));
      focusBoard();
    };
    el.onpointermove = (e) => {
      if (e.pointerId !== drag?.id || !tableTry?.alive || paused) return;
      if (drag.pad) {
        guideStick(drag, e, el, $('nub'));
        return;
      }
      const k = (fineStick ? 0.3 : 1) * 0.006;
      steer((e.clientX - drag.x) * k, (e.clientY - drag.y) * k);
      if (drag) {
        drag.x = e.clientX;
        drag.y = e.clientY;
      }
    };
    el.onlostpointercapture =
      el.onpointercancel =
      el.onpointerup =
        (e) => {
          if (e.pointerId !== drag?.id) return;
          drag = null;
          if ($('nub')) $('nub').style.transform = '';
        };
  }
  dirty = true;
  hud();
  // The controls can be taller than the piece list, especially on phones.
  resize();
  focusBoard();
  speak(13);
}
function steer(x, y) {
  const q = tableTry;
  if (!q?.alive || paused || !['aim', 'ready', 'held'].includes(q.step)) return;
  if (q.master) q.master.steer(x, y);
  else {
    const mass = q.closed ? 1 + 0.12 * (q.o.level - 1) : 1;
    q.move(q.x + x / mass, q.z + y / mass);
  }
  dirty = true;
}
function operate() {
  const q = tableTry;
  if (!q?.alive || paused || q.remain > 0) return;
  if (['aim', 'ready', 'held'].includes(q.step)) {
    q.press();
    dirty = true;
    hud();
  }
}
