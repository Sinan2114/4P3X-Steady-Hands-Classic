// 4P3X AI™ · © 2026 Kyzel Kreates™
() => {
  data.players = 2;
  data.pref.sound = false;
  data.id = 1999;
  data.masters.level = 4;
  start();
  let res = [];
  for (let i of [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]) {
    select(Math.max(0, i));
    let q = tableTry;
    boardSince = 0;
    for (let n = 0; n < 500 && q.alive; n++) {
      if (q.remain <= 0) {
        if (q.step === 'aim') {
          q.move(+(i < 0), +(i < 0));
          operate();
        } else if (q.step === 'ready') {
          q.move(q.pinX, q.pinZ);
          operate();
        } else if (q.step === 'held') {
          q.move(0, 0);
          if (q.safe()) operate();
        }
      }
      q.tick(1 / 30);
    }
    if (!flat) view.draw(performance.now() / 1000, 0.73);
    else paint();
    res.push([q.step, tableSave.turn]);
    if (i < 9) {
      tableTry = null;
      ui.querySelector('#play').classList.remove('fault', 'success');
    }
  }
  finished();
  const report = [
    res,
    flat,
    $('modal').innerText,
    validate(JSON.parse(localStorage.getItem(key))).wins,
  ];
  action('advance');
  report.push(world());
  stop();
  return report;
};
