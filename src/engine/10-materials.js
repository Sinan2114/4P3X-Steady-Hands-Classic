// 4P3X AI™ · © 2026 Kyzel Kreates™
function buffSteel(root) {
  root.traverse(({ material }) => {
    if (!material?.isMeshPhongMaterial) return;
    material.specular.setHex(0xb9dbef);
    material.shininess = 85;
  });
}

function skinLight(c, tint, shadow) {
  const g = c.createRadialGradient(536, 227, 44, 515, 234, 203);
  const t = new T.Color(tint).lerp(new T.Color(0xffe4c7), 0.125);
  g.addColorStop(0, '#' + t.getHexString());
  g.addColorStop(0.57, tint);
  g.addColorStop(0.93, shadow);
  g.addColorStop(1, tint);
  return g;
}
