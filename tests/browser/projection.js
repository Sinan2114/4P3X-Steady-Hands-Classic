// 4P3X AI™ · © 2026 Kyzel Kreates™
() => {
  data.id = 1999;
  data.pref.motion = 2;
  data.pref.sound = false;
  data.masters.level = 4;
  setup();
  tableSave = blank();
  let checks = 0,
    pins = 0;
  function ensure(ok, message) {
    if (!ok) throw Error(message);
  }
  for (const style of [false, true]) {
    const rig = makeTable(style),
      { cursor, tool, marker, jaws } = rig.refs;
    for (const ar of [0.52, 0.9, 1, 1.6, 2.55]) {
      for (const id of [0, 5, 9]) {
        const q = (tableTry = attempt(tokens[id], true, () => {}));
        masterRound(q, run);
        q.remain = 0;
        zoom = 1.3;
        for (const dx of [-1.25, 1.25])
          for (const dz of [-1.25, 1.25]) {
            q.move(dx, dz);
            rig.draw(0, ar);
            for (const cd of [cursor, tool]) {
              const at = cd.position,
                y = cd === cursor ? 0.607 : q.y;
              const p = rig.project(at.x, at.z, y);
              const m = (0.26 * q.o.scale * 2) / rig.range();
              ensure(
                Math.abs(p.x) + m < 1 && Math.abs(p.y) + m * ar < 1,
                'Zoom clipped ' + [style, ar, id, dx, dz]
              );
            }
            checks++;
          }
        q.move(0, 0);
        q.press();
        q.tick(1);
        q.move(q.pinX, q.pinZ);
        rig.draw(0, ar);
        const y = q.o.mark ? 0.381 : 0.362;
        const pin = rig.project(q.o.x + q.o.scale * q.pinX, q.o.z + q.o.scale * q.pinZ, y);
        function aligned(p) {
          const c = rig.project(cursor.position.x, cursor.position.z, 0.607);
          return Math.hypot(p.x - c.x, p.y - c.y) < 1e-6;
        }
        ensure(q.good() && aligned(pin), 'Pin off centre');
        q.press();
        q.tick(1);
        q.move(0, 0);
        rig.draw(0, ar);
        ensure(q.closed && marker.visible, 'Missing lift marker');
        ensure(
          aligned(rig.project(marker.position.x, marker.position.z, 0.64)),
          'Lift marker off centre'
        );
        pins++;
      }
    }
    view = rig;
    disposeView();
  }
  return { zoom_extremes: checks, centre_alignment_pairs: pins };
};
