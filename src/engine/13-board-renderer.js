// 4P3X AI™ · © 2026 Kyzel Kreates™
function makeTable(vintage = retro) {
  const s = studio(0x0c3040),
    cam = new T.OrthographicCamera(-6, 6, 9, -9, 0.1, 80),
    body = group(s);
  s.children[0].intensity = 1.07;
  s.children[1].intensity = 1.69;
  s.children[2].intensity = 1.77;
  const cream = 0xffedc5,
    edge = 0x10273e,
    teal = 0x11868a,
    brass = 0xffad16;
  const rotShape = (points) => points.map(([x, z]) => new T.Vector2(x, -z));
  function cut(parent, color, shape, start, h, bevel = 0.025) {
    let geo = new T.ExtrudeGeometry(shape, {
      depth: h,
      curveSegments: 5,
      bevelEnabled: !!bevel,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      steps: 1,
    });
    let out = mesh(parent, color, geo, 0, start, 0);
    out.rotation.x = -PI / 2;
    return out;
  }
  function outline(x, z, w, d, r) {
    const u = x - w / 2,
      v = -z - d / 2;
    let o = new T.Shape();
    o.moveTo(u + r, v);
    o.lineTo(u + w - r, v);
    o.quadraticCurveTo(u + w, v, u + w, v + r);
    o.lineTo(u + w, v + d - r);
    o.quadraticCurveTo(u + w, v + d, u + w - r, v + d);
    o.lineTo(u + r, v + d);
    o.quadraticCurveTo(u, v + d, u, v + d - r);
    o.lineTo(u, v + r);
    o.quadraticCurveTo(u, v, u + r, v);
    o.closePath();
    return o;
  }
  function stud(x, z, y = 0.539, r = 0.087) {
    cyl(body, steel, x, y, z, r, 0.045);
    block(body, snow, x, y + 0.029, z, r * 1.3, 0.013, 0.021).rotation.y = (x + z) * 0.75;
  }
  function rails(x, z, y, w, d, c) {
    const sh = outline(x, z, w, d, Math.min(0.64, d / 4));
    sh.holes.push(outline(x, z, w - 0.09, d - 0.09, Math.min(0.6, (d - 0.09) / 4)));
    cut(body, c, sh, y, 0.011, 0);
  }
  let kit;
  if (vintage) kit = retroBoard(s, body, cut, outline, stud);
  else {
    block(body, 0x0c3142, 0, -1.26, 0, 80, 0.24, 80);
    for (let i = -12; i <= 12; i++)
      for (let k = -8; k < 9; k++)
        if (Math.abs(i) > 4 || Math.abs(k) > 7)
          block(body, 0x1c4759, i * 1.18, -1.134, k * 1.18, 0.055, 0.01, 0.055, 0, false);
    shade(s, 0, -1.119, 0.15, 22, 31);
    block(body, edge, 0, -0.92, 0.03, 10.86, 0.44, 16.81, 0.218);
    block(body, 0xf4972b, 0, -0.717, 0, 10.79, 0.34, 16.73, 0.166);
    block(body, cream, 0, -0.486, 0, 10.75, 0.4, 16.65, 0.19);
    cut(body, teal, outline(0, 0, 10.32, 16.23, 0.62), -0.312, 0.043, 0.015);
    rails(0, 0, -0.249, 10, 15.91, 0x65d6c2);
    for (let k of [-1, 1]) for (let j of [-1, 1]) stud(k * 4.89, j * 7.84, -0.19, 0.146);
    kit = dressPatient(s, body, cut);
  }
  const { lamp, flare, head, parked } = kit;
  const pieces = [],
    signals = [],
    silver = group(s);
  for (let o of tokens) {
    let p = group(s, o.x, 0, o.z);
    p.scale.set(o.scale, 1, o.scale);
    let metal = group(silver, o.x, 0, o.z);
    metal.scale.set(o.scale, 1, o.scale);
    let rim = new T.Shape(rotShape(o.hole.map(([a, b]) => [a * 1.115, b * 1.115])));
    rim.holes.push(new T.Path(rotShape(o.hole)));
    cut(
      metal,
      vintage ? 0x87909a : 0x75849b,
      rim,
      vintage ? 0.089 : 0.36,
      vintage ? 0.442 : 0.171,
      0.014
    );
    if (vintage) {
      let liner = new T.Shape(rotShape(o.hole.map(([a, b]) => [a * 1.136, b * 1.136])));
      liner.holes.push(new T.Path(rotShape(o.hole.map(([a, b]) => [a * 1.083, b * 1.083]))));
      cut(metal, 0x281b2b, liner, 0.45, 0.017, 0.006);
    }
    const ribbon = group(metal);
    for (let j = 0; j < o.hole.length; j++) {
      let [x, z] = o.hole[j],
        [u, v] = o.hole[(j + 1) % o.hole.length];
      let gleam = (x - u) * 0.75 + (v - z);
      let bar = block(
        ribbon,
        gleam > 0 ? 0xffffff : 0x354d69,
        (x + u) * 0.5,
        0.551,
        (z + v) * 0.5,
        Math.hypot(u - x, z - v) + 0.006,
        0.016,
        0.028,
        0,
        false
      );
      bar.rotation.y = -Math.atan2(v - z, u - x);
    }
    let shiny = new T.Shape(rotShape(o.hole.map(([x, y]) => [x * 1.076, y * 1.076])));
    shiny.holes.push(new T.Path(rotShape(o.hole.map(([x, y]) => [x * 1.023, y * 1.023]))));
    cut(metal, 0xcfe8f9, shiny, 0.547, 0.01, 0.007);
    cyl(metal, vintage ? 0x891320 : 0x0a2032, 0, 0.043, 0, 0.93, 0.08);
    let part = group(p);
    pieces.push(part);
    const mold = new T.Shape(rotShape(o.piece));
    cut(part, vintage ? 0xffeac5 : o.col, mold, 0.112, 0.076, 0.019);
    let inset = new T.Shape(rotShape(o.piece.map(([a, b]) => [a * 0.77, b * 0.77])));
    cut(part, vintage ? 0xfff8e1 : o.col, inset, 0.203, 0.017, 0.012);
    cyl(part, edge, 0, 0.234, 0, 0.148, 0.023);
    cyl(part, brass, 0, 0.252, 0, 0.133, 0.02);
    cyl(part, 0xffd453, 0, 0.297, 0, 0.074, 0.086);
    cyl(part, 0xfff2a7, 0, 0.346, 0, 0.101, 0.032);
    if (o.mark) {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 128;
      let h = cv.getContext('2d');
      h.scale(128 / 54, 128 / 54);
      h.translate(3, 3);
      h.fillStyle = '#ffda62';
      h.beginPath();
      h.arc(24, 24, 27, 0, PI * 2);
      h.fill();
      h.strokeStyle = '#3b2033';
      h.lineWidth = 3.6;
      h.lineJoin = 'round';
      h.lineCap = 'round';
      h.stroke(new Path2D(o.mark));
      const tx = new T.CanvasTexture(cv);
      tx.colorSpace = T.SRGBColorSpace;
      cyl(part, 0xc47513, 0, 0.356, 0, 0.207, 0.04);
      const cap = mesh(
        part,
        new T.MeshBasicMaterial({ map: tx }),
        new T.CircleGeometry(0.199, 32),
        0,
        0.381,
        0
      );
      cap.rotation.x = -PI / 2;
    }
    weld(part);
    const sig = glow(p, 0xff3432, 0, 0.677, 0, 2.25, 0);
    signals.push(sig);
  }
  weld(silver);
  buffSteel(silver);
  weld(body);
  lowGloss(body, 0x181518);
  const tool = group(s);
  const shutters = group(s),
    leaves = [-1, 1].map((k) => {
      let a = group(shutters);
      block(a, 0x1a223c, 0, 0.643, 0, 0.44, 0.09, 1.03, 0.039);
      for (let i = -3; i <= 3; i++)
        block(a, 0xffb522, 0, 0.695, i * 0.134, 0.393, 0.012, 0.061, 0, false).rotation.y = 0.21;
      let light = block(a, 0xf12438, -k * 0.21, 0.708, 0, 0.036, 0.022, 1, 0.007, false);
      return { a, light, k };
    });
  const jaws = [-1, 1].map((k) => {
    let a = group(tool);
    block(a, 0x37485c, 0, 0.07, 0, 0.062, 0.16, 0.076, 0.029);
    block(a, snow, 0, 0.264, 0, 0.08, 0.357, 0.068, 0.032);
    rod(a, ice, [0, 0.424, 0], [0, 0.81, -0.247], 0.045);
    block(a, snow, 0, 0.916, -0.46, 0.098, 0.084, 0.522, 0.038).rotation.x = 0.625;
    block(a, 0xbdd5ee, 0, 1.18, -1, 0.117, 0.135, 0.997, 0.038).rotation.x = 0.411;
    block(
      a,
      vintage ? 0xec341a : 0xff8124,
      0,
      1.303,
      -1.266,
      0.156,
      0.153,
      0.687,
      0.052
    ).rotation.x = 0.411;
    for (let j = 0; j < 6; j++)
      block(
        a,
        vintage ? 0xff8845 : 0x913a1f,
        0,
        1.28 + j * 0.031,
        -1.033 - j * 0.072,
        0.149,
        0.122,
        0.024,
        0.011
      ).rotation.x = 0.411;
    rod(a, steel, [0, 1.44, -1.58], [-k * 0.15, 1.69, -2.06], 0.057);
    weld(a);
    return a;
  });
  let cap = block(tool, steel, 0, 1.693, -2.068, 0.243, 0.157, 0.191, 0.063);
  if (vintage) {
    cap.material.color.setHex(0x363039);
    stroke3(
      tool,
      0x12121b,
      [
        [0, 1.696, -2.036],
        [-0.051, 1.716, -2.322],
        [-0.45, 1.624, -2.576],
        [-1.188, 1.33, -2.486],
        [-2.055, 1.313, -1.861],
        [-3.27, 1.811, -2.371],
        [-4.793, 1.241, -3.525],
      ],
      0.047,
      true,
      46
    );
    for (let i = 0; i < 4; i++)
      block(tool, 0x181821, -i * 0.01, 1.696, -2.136 - i * 0.059, 0.138, 0.145, 0.043, 0.018);
  }
  buffSteel(tool);
  const cursor = group(s),
    cross = ring(cursor, mint, 0, 0.607, 0, 0.145, 0.011, false);
  for (let k of [-1, 1]) {
    block(cursor, snow, k * 0.201, 0.61, 0, 0.064, 0.016, 0.015, 0, false);
    block(cursor, snow, 0, 0.611, k * 0.201, 0.016, 0.014, 0.065, 0, false);
  }
  let pinHalo = ring(s, 0xffe681, 0, 0.382, 0, 0.131, 0.011, false);
  const marker = group(s);
  for (let j = 0; j < 4; j++)
    ring(marker, mint, 0, 0.64, 0, 0.218, 0.012, false, 0.95).rotation.z = j * PI * 0.5 + 0.27;
  const dot = ball(cursor, mint, 0, 0.618, 0, 0.016);
  const beam = mesh(
    cursor,
    new T.MeshBasicMaterial({ transparent: true, opacity: 0.5, color: mint }),
    new T.CylinderGeometry(0.007, 0.007, 1, 6),
    0,
    0.43,
    0
  );
  const precision = precisionRig(s, jaws);
  let maxW = 10;
  return {
    s,
    cam,
    vintage,
    // @projection-test
    disposePrint: kit.disposePrint,
    project(x, z, h = 0.48) {
      return V(x, h, z).project(cam);
    },
    range() {
      return maxW;
    },
    draw(t, ar) {
      const q = tableTry,
        now = performance.now(),
        success = q?.step === 'win',
        miss = q?.step === 'buzz';
      const elapsed = success || miss ? Math.max(0, now - outcomeAt) : 0;
      const quiet = unhurried(),
        impact = !!(miss && q.fault);
      const focus = !!q && (!miss || impact);
      let u = focus ? beat01((now - boardSince) / 320) : 0;
      if (success) u = quiet ? 0 : 1 - beat01((elapsed - 281) / 407);
      if (impact) u = quiet ? (elapsed < 315 ? 1 : 0) : 1 - beat01((elapsed - 324) / 256);
      if (quiet && q && !success && !miss) u = 1;
      let blend = u * u * (3 - 2 * u),
        aim = q?.o;
      let h = vintage ? 19.28 : 17.55,
        angle = vintage ? 0.207 + (0.12 - 0.207) * blend : 0.24 + (0.142 - 0.24) * blend;
      maxW =
        (1 - blend) *
          Math.max(vintage ? 11.614 : 11.19, h * ar * (cos(angle) + 0.086 * sin(angle))) +
        (blend * (aim?.scale || 1) * Math.max(vintage ? 3.66 : 3.25, 3.22 * ar)) / zoom;
      let x = aim ? aim.x * blend : 0,
        z = (aim ? aim.z * blend : 0) + (vintage ? 0.5 * (1 - blend) : 0);
      // In the orthographic view a height difference shifts the projected
      // centre by tan(angle) times that difference along the board.
      const pinPlane = aim?.mark ? 0.381 : 0.362;
      const targetPlane = q?.step === 'aim' ? 0.551 : pinPlane;
      const slope = Math.tan(angle);
      if (aim && q.alive && blend > 0) {
        // Follow only the portion outside the safe window at high zoom.
        // Both jaw tips and all four crosshair ticks must fit at the extremes.
        const halfX = maxW / (2 * aim.scale),
          halfZ = halfX / (ar * cos(angle));
        const cursorZ = q.z - ((targetPlane - 0.25) * slope) / aim.scale;
        const jawZ = q.z - ((q.y - 0.25) * slope) / aim.scale;
        const pan = (a, b, half) =>
          Math.max(0, Math.max(a, b) + 0.29 - half) + Math.min(0, Math.min(a, b) - 0.29 + half);
        x += blend * aim.scale * pan(q.x, q.x, halfX);
        z += blend * aim.scale * pan(cursorZ, jawZ, halfZ);
      }
      cam.left = -maxW / 2;
      cam.right = maxW / 2;
      cam.top = maxW / (2 * ar);
      cam.bottom = -cam.top;
      cam.position.set(x, cos(angle) * 25 + 0.25, z + sin(angle) * 25);
      cam.lookAt(x, 0.25, z);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      let fault = q?.step === 'buzz',
        won = q?.step === 'win';
      lamp.material.color.setHex(fault ? 0xff1300 : won ? green : 0xe32343);
      flare.material.opacity = fault ? 0.98 : 0;
      head.react(t, fault, won);
      precision.draw(q, focus && u > 0.64, won, impact, now, elapsed);
      if (vintage) {
        parked.visible = !focus || u < 0.34;
      } else {
        head.pivot.rotation.x = -PI / 2 + 0.078;
        head.pivot.position.z = -5.278;
      }
      lamp.material.emissive.setHex(fault ? 0xff3e21 : won ? 0x148337 : 0x480315);
      for (let o of tokens) {
        let part = pieces[o.id],
          current = aim === o,
          held = current && q.closed && (!miss || u > 0.6),
          complete = tableSave.owners[o.id] > 0;
        part.visible = !complete || held;
        // Reset the transform applied by the catch tray on a previous win.
        part.rotation.set(0, 0, 0);
        part.scale.setScalar(1);
        const preserve = current && (!fault || u > 0.6);
        part.position.set(
          held ? q.x : preserve ? q.pinX : o.drift[0],
          held ? q.y - 0.229 : 0,
          held ? q.z : preserve ? q.pinZ : o.drift[1]
        );
        if (won && current && held) precision.catcher.draw(q, part, cam, ar, maxW, elapsed);
        signals[o.id].material.opacity = current && fault && q.contact && u < 0.6 ? 0.87 : 0;
      }
      shutters.visible = !!(q?.gate && focus && u > 0.6 && !won);
      if (shutters.visible) {
        shutters.rotation.y = (q.master?.angle || 0) * 0.42;
        shutters.position.set(aim.x, 0, aim.z);
        shutters.scale.set(aim.scale, 1, aim.scale);
        for (let { a, light, k } of leaves) {
          a.position.x = k * (0.57 + 0.62 * q.slide);
          light.material.color.setHex(q.open() ? 0x00ff91 : 0xff2233);
        }
      }
      pinHalo.visible = false;
      tool.visible = cursor.visible = marker.visible = focus && u > 0.65;
      if (tool.visible && !q.closed) {
        pinHalo.visible = true;
        pinHalo.position.set(
          q.o.x + q.pinX * q.o.scale,
          q.o.mark ? 0.393 : 0.383,
          q.o.z + q.pinZ * q.o.scale + ((q.o.mark ? 0.393 : 0.383) - pinPlane) * slope
        );
        pinHalo.scale.setScalar(q.o.scale * (q.o.mark ? 1.81 : 1));
      }
      if (tool.visible) {
        let o = q.o;
        tool.scale.set(o.scale, 1, o.scale);
        tool.position.set(
          o.x + o.scale * q.x + (miss && !quiet && elapsed < 300 ? 0.032 * sin(elapsed * 0.14) : 0),
          q.y + (won ? beat01(elapsed / 300) * 0.94 : 0),
          o.z + o.scale * q.z
        );
        cursor.position.set(tool.position.x, 0, tool.position.z + (0.607 - targetPlane) * slope);

        if (vintage) {
          tool.matrixAutoUpdate = false;
          tool.updateMatrix();
          tool.matrix.elements[8] = o.scale * 0.218;
        }
        jaws.forEach((a, i) => {
          a.position.x =
            (i ? 1 : -1) *
            (0.196 - 0.101 * q.grab + (won ? 0.104 * easeBeat((elapsed - 216) / 112) : 0));
        });
        marker.position.set(o.x, 0, o.z + (0.64 - pinPlane) * slope);
        marker.visible = q.closed && !won && !miss;
        let fits = q.closed ? q.safe() : q.step === 'aim' ? q.aimClear() : q.good();
        cursor.scale.set(o.scale, 1, o.scale);
        marker.scale.set(o.scale, 1, o.scale);
        cross.material.color.setHex(fits ? green : 0xffffed);
        cursor.visible = !won && !miss;
        dot.visible = !q.closed;
        beam.scale.y = Math.max(0.01, Math.abs(q.y - 0.607));
        beam.position.y = (0.607 + q.y) * 0.5;
      }
    },
  };
}
