// 4P3X AI™ · © 2026 Kyzel Kreates™
function paint() {
  if (!playing) return;
  dirty = false;
  const stage = $('stage');
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  if (!width || !height) return;

  if (flat) {
    drawFlat(stage.querySelector('canvas'), width, height);
  } else {
    try {
      view.draw(performance.now() / 1000, width / height);
      renderer.render(view.s, view.cam);
    } catch (error) {
      console.error(error);
      useFlat();
      resize();
      return;
    }
  }
  if (!tableTry) placeTargets(width, height);
}

// Keep the keyboard and touch targets centred over the corresponding board openings.
function placeTargets(width, height) {
  const scale = flat ? geo : width / view.range();
  for (const button of $('spots').children) {
    const token = tokens[Number(button.dataset.a.slice(5))];
    const projected = flat ? null : view.project(token.x, token.z, 0.48);
    const x = flat ? width / 2 + geo * token.x : ((projected.x + 1) * width) / 2;
    const y = flat ? height / 2 + geo * token.z : ((1 - projected.y) * height) / 2;
    button.style.left = x + 'px';
    button.style.top = y + 'px';
    button.style.width = button.style.height = clamp(scale * 1.6 * token.scale, 32, 76) + 'px';
  }
}

function drawFlat(cv, w, h) {
  const c = cv.getContext('2d'),
    q = tableTry;
  c.setTransform(cv.width / w, 0, 0, cv.height / h, 0, 0);
  c.clearRect(0, 0, w, h);
  c.save();
  c.translate(w / 2, h / 2);
  geo = Math.min((w - 24) / 10, (h - 26) / 16);
  if (!q) {
    c.scale(geo, geo);
    c.shadowBlur = 14;
    c.shadowColor = '#000';
    c.fillStyle = retro ? '#c33424' : '#258b97';
    c.beginPath();
    c.roundRect(-5.25, -8.25, 10.5, 16.5, 0.39);
    c.fill();
    c.shadowBlur = 0;
    c.drawImage(boardArt, -5, -8, 10, 16);
    c.restore();
    return;
  }
  const s = (Math.min(w, h) / 3.12) * zoom;
  c.scale(s, s);
  // Pan only as far as necessary to keep both tips visible when magnified.
  const follow = (v, half, pad) => Math.sign(v) * Math.max(0, Math.abs(v) + pad - half / s);
  c.translate(-follow(q.x, w / 2, 0.29), -follow(q.z, h / 2, 0.18));
  function disc(x, y, r, color) {
    c.beginPath();
    c.arc(x, y, r, 0, PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  function outline(poly, col, stroke, d) {
    c.beginPath();
    for (const [a, b] of poly) c.lineTo(a, b);
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = stroke;
    c.lineWidth = d;
    c.stroke();
  }
  const metal = c.createLinearGradient(-1, -1, 1, 1);
  ['#6a7083', '#fff', '#575d66', '#cbdce6', '#80828d'].forEach((v, i) =>
    metal.addColorStop(i / 4, v)
  );
  const surface = c.createRadialGradient(0, 0, 0.6, 0, 0, 2.65);
  surface.addColorStop(0, retro ? '#ffda81' : '#158c94');
  surface.addColorStop(1, retro ? '#ea9845' : '#124961');
  c.fillStyle = surface;
  c.fillRect(-10, -10, 20, 20);
  outline(q.o.hole, '#392527', metal, 0.14);
  outline(q.o.hole, retro ? '#542d26' : '#0a2436', '#151725', 0.025);
  if (
    q.step === 'buzz' &&
    q.contact &&
    Number.isFinite(q.contact.x) &&
    Number.isFinite(q.contact.z)
  ) {
    disc(q.contact.x, q.contact.z, 0.09, '#eb2025');
    disc(q.contact.x, q.contact.z, 0.04, '#fff1cf');
  }
  const x = q.closed ? q.x : q.pinX,
    y = q.closed ? q.z : q.pinZ;
  c.save();
  c.translate(x, y);
  if (q.step === 'win' && !unhurried())
    c.translate(0, -Math.min(3, (performance.now() - outcomeAt) / 300));
  outline(q.o.piece, retro ? '#fff6d5' : '#84ecf0', '#9a672f', 0.03);
  disc(0, 0, 0.12, '#ae6009');
  disc(0, 0, 0.1, '#ffc734');
  disc(-0.025, -0.05, 0.035, '#fff');
  c.restore();
  if (q.closed) {
    c.setLineDash([0.045, 0.03]);
    c.beginPath();
    c.arc(0, 0, q.master?.limit * (1 - 0.13 * q.master?.fatigue) || 0.14, 0, PI * 2);
    c.strokeStyle = '#197773';
    c.lineWidth = 0.023;
    c.stroke();
    c.setLineDash([]);
  }
  if (q.gate) {
    c.save();
    c.rotate(-(q.master?.angle || 0) * 0.42);
    for (const k of [-1, 1]) {
      c.fillStyle = q.open() ? '#1bce92' : '#ee4433';
      c.fillRect(k * (0.57 + 0.62 * q.slide) - 0.22, -0.515, 0.44, 1.03);
    }
    c.restore();
  }
  c.translate(
    q.x + (q.step === 'buzz' && !unhurried() ? 0.036 * sin(performance.now() / 9) : 0),
    q.z
  );
  for (const k of [-1, 1]) {
    const x = k * (0.196 - 0.101 * q.grab);
    const g = c.createLinearGradient(x - 0.06, 0, x + 0.06, 0);
    ['#373a49', '#dcedfa', '#fff', '#7a7b8a'].forEach((v, i) => g.addColorStop(i / 3, v));
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(x - 0.05, -2, 0.1, 2.05, 0.045);
    c.fill();
    c.lineWidth = 0.012;
    c.strokeStyle = '#263147';
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, 0.155, 0, 2 * PI);
  c.strokeStyle =
    q.step === 'buzz'
      ? '#f11'
      : (q.closed ? q.safe() : q.step === 'aim' ? q.aimClear() : q.good())
        ? '#00dc75'
        : '#168dcd';
  c.lineWidth = 0.024;
  c.stroke();
  c.restore();
}
