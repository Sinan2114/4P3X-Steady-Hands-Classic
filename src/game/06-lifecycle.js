// 4P3X AI™ · © 2026 Kyzel Kreates™
const arrows = new Set();
let stageObserver;

function release() {
  drag = null;
  pressed = null;
  if (tableTry?.master) {
    tableTry.master.hold = 0;
    tableTry.master.tap = null;
  }
  if ($('nub')) $('nub').style.transform = '';
  arrows.clear();
}

function disposeView() {
  if (!view) return;
  const old = view;
  view = null;
  old.disposePrint?.();

  // A board shares materials between meshes. Keep the global shadow texture
  // and Three.js sprite geometry for subsequent boards.
  const disposed = new Set();
  function drop(resource) {
    if (!resource || resource === soft || disposed.has(resource)) return;
    disposed.add(resource);
    resource.dispose?.();
  }
  old.s.traverse((mesh) => {
    if (!mesh.isSprite) drop(mesh.geometry);
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      if (!material) continue;
      drop(material.map);
      drop(material.alphaMap);
      drop(material);
    }
  });
  renderer?.renderLists?.dispose();
}

function stop() {
  stageObserver?.disconnect();
  stageObserver = null;
  cancelAnimationFrame(frame);
  release();
  silence();
  playing = false;
  tableTry = null;
  paused = false;
  disposeView();
  boardArt = null;
}

function start() {
  stop();
  setup();
  zoom = 1;
  fineStick = false;
  const id = roundKey();
  tableSave = data.boards[id] ?? blank();
  if (tableSave.owners.every(Boolean)) {
    tableSave = { ...blank(), best: tableSave.best, cleared: true };
  }
  data.boards[id] = tableSave;
  save();

  mountBoard();
  playing = true;
  slowFrames = 0;
  slowSince = 0;
  flat = data.pref.flat || slowDevice;
  if (flat || !mountWebGL()) useFlat();
  overview();

  // Text wrapping and font loading can resize the stage without a window resize.
  if (typeof ResizeObserver !== 'undefined') {
    stageObserver = new ResizeObserver((entries) => {
      if (playing && entries[0]?.target === $('stage')) resize();
    });
    stageObserver.observe($('stage'));
  }
  last = performance.now();
  frame = requestAnimationFrame(loop);
}

function mountBoard() {
  ui.innerHTML = `<section id="play">
    <header>
      ${btn('pause', 'Ⅱ', 'square')}
      <div class="name">
        <small>${boardLabel()} · ${worldName()}</small>
        <strong>${esc(cast[person].name)}</strong>
      </div>
      ${btn('sound', data.pref.sound ? '♪' : '×♪', 'square')}
    </header>
    <div id="scores"></div>
    <div id="stage" role="group" tabindex="-1" aria-label="Play board">
      <div id="spots"></div>
    </div>
    <div id="deck"></div>
  </section>`;
  ui.querySelector('[data-a=pause]').ariaLabel = 'Pause';
  const sound = ui.querySelector('[data-a=sound]');
  sound.ariaLabel = 'Sound';
  sound.setAttribute('aria-pressed', String(data.pref.sound));
}

function mountWebGL() {
  try {
    if (!renderer) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('webgl2', {
        antialias: true,
        alpha: false,
        powerPreference: 'low-power',
      });
      if (!context) return false;
      renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
      canvas.addEventListener('webglcontextlost', handleContextLoss);
    }
    view = makeTable(retro);
    $('stage').prepend(renderer.domElement);
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}

function handleContextLoss(event) {
  event.preventDefault();
  if (renderer?.domElement !== event.currentTarget) return;
  const lost = renderer;
  renderer = null;
  if (playing && !flat) {
    release();
    useFlat();
    resize();
    if (!tableTry) overview();
  }
  // Some implementations reject disposal after losing their GPU context.
  try {
    lost.dispose();
  } catch {}
}

function ensureBoardArt() {
  if (boardArt) return;
  boardArt = picture();
  holes(boardArt.getContext('2d'), true);
}

function useFlat() {
  disposeView();
  flat = true;
  if (!tableTry) ensureBoardArt();
  const stage = $('stage');
  stage.querySelector('canvas')?.remove();
  stage.prepend(document.createElement('canvas'));
  dirty = true;
}

function resize() {
  if (!playing) return;
  const stage = $('stage');
  const width = stage.clientWidth,
    height = stage.clientHeight;
  if (!width || !height) return;
  // Cap the drawing buffer on high-density phones.
  const scale = Math.min(devicePixelRatio || 1.5, 1.65, 980 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = stage.querySelector('canvas');
  if (canvas.width !== w || canvas.height !== h) {
    if (flat) {
      canvas.width = w;
      canvas.height = h;
    } else renderer.setSize(w, h, false);
  }
  dirty = true;
  paint();
}

window.addEventListener('resize', () => {
  release();
  resize();
});

function playerDigits(points, index) {
  const active = index === tableSave.turn ? 'active' : '';
  const digits = [...String(points).padStart(4, '0')].map((d) => `<b>${d}</b>`).join('');
  return `<div class="digits ${active}">P${index + 1} ${digits}</div>`;
}

function scores() {
  const count = tableSave.owners.filter(Boolean).length;
  const cells = Math.max(1, 4 - tableSave.faults);
  const warning = extraMode() ? 'Session only' : 'Session only. Export before closing.';
  $('scores').innerHTML = `
    ${tableSave.points.slice(0, data.players).map(playerDigits).join('')}
    <strong>${count}/10</strong>
    <span id="session" role="status" ${modeSaved() ? 'hidden' : ''}
      title="${warning}" aria-label="${warning}">!</span>
    <div class="cells" role="img" aria-label="Battery ${cells} of 4">
      ${[0, 1, 2, 3].map((i) => `<i class="${i < cells ? 'lit' : ''}"></i>`).join('')}
    </div>
    <i id="lamp"></i>`;
  $('play').style.setProperty('--power', 0.45 + (0.55 * cells) / 4);
}

function overview() {
  if (tableTry) boardArt = null;
  release();
  tableTry = null;
  zoom = 1;
  $('stage').removeAttribute('aria-describedby');
  if (flat) ensureBoardArt();
  scores();

  const player = data.players === 2 ? `Player ${tableSave.turn + 1} · ` : '';
  const mode = !flat ? '3D' : slowDevice ? 'Auto 2D' : '2D';
  const details = [masterNames[data.masters.level], retro ? 'Vintage' : 'Modern', mode];
  $('play').classList.remove('fault', 'success');
  $('deck').innerHTML = `
    <div class="tip"><b>${player}Choose a piece</b><small>${details.join(' · ')}</small></div>
    ${btn('list', 'Piece list', 'wide')}`;

  // Use DOM attributes so quotes in custom labels cannot break the markup.
  const spots = $('spots');
  spots.replaceChildren();
  for (const { id } of tokens) {
    if (tableSave.owners[id]) continue;
    const button = document.createElement('button');
    button.dataset.a = 'piece' + id;
    button.setAttribute('aria-label', jobs[id][0]);
    spots.append(button);
  }
  resize();
  spots.firstElementChild?.focus({ preventScroll: true });
}
