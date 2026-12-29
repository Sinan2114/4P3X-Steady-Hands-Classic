// 4P3X AI™ · © 2026 Kyzel Kreates™
() => {
  let fail = [],
    ok = 0,
    buzz = 0,
    ids = new Set(),
    geometry = 0,
    art = 0;
  for (let id = 0; id < 2000; id++) {
    data.id = id;
    setup();
    ids.add(worldName());
    if (tokens.length !== 10 || jobs.some((x) => !x[0])) throw Error('tokens ' + id);
    for (const o of tokens) {
      if (
        o.hole.length < 3 ||
        o.piece.length < 3 ||
        ![...o.hole.flat(), ...o.piece.flat(), ...o.drift].every(Number.isFinite)
      )
        throw Error('invalid geometry ' + id);
      geometry++;
    }
    if (id % 10) continue;
    let cv = picture();
    holes(cv.getContext('2d'));
    cv.width = 1;
    art++;
    for (let level = 0; level < 5; level++)
      for (let assist of [false, true])
        for (let bad of [false, true]) {
          data.masters.level = level;
          data.pref.assist = assist;
          let result = '',
            q = attempt(tokens[(id / 10 + level) % 10], assist, (e) => {
              if (['win', 'buzz'].includes(e)) result = e;
            });
          masterRound(q, run);
          for (let n = 0; n < 500 && q.alive; n++) {
            if (q.remain <= 0) {
              if (q.step === 'aim') {
                q.move(+bad, +bad);
                q.press();
              } else if (q.step === 'ready') {
                q.move(q.pinX, q.pinZ);
                q.press();
              } else if (q.step === 'held') {
                q.move(0, 0);
                if (q.safe()) q.press();
              }
            }
            q.tick(1 / 30);
          }
          if (bad && result === 'buzz') buzz++;
          else if (!bad && result === 'win') ok++;
          else if (fail.length < 20) fail.push([id, level, assist, bad, q.step, q.fault, result]);
        }
  }
  const report = { ok, buzz, fail, worlds: ids.size, geometry, art };
  return report;
};
