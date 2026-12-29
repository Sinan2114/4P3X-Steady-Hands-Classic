// 4P3X AI™ · © 2026 Kyzel Kreates™
() => {
  const a = defaultSave(),
    valid = validate(a);
  let cases = 0;
  for (const bad of [
    null,
    [],
    {},
    { ...a, pref: null },
    { ...a, pref: [] },
    { ...a, clean: 2, wins: 1 },
    { ...a, id: 2000 },
    { ...a, boards: { '0-1-1': null } },
    { ...a, boards: JSON.parse('{"__proto__":{}}') },
  ]) {
    let rejected = false;
    try {
      validate(bad);
    } catch {
      rejected = true;
    }
    if (!rejected) throw Error('accepted invalid save');
    cases++;
  }
  const v = validate({ ...a, evil: 'private junk', pref: { ...a.pref, relax: true } });
  if ('evil' in v || 'relax' in v.pref) throw Error('unexpected keys retained');
  const report = { rejected: cases, canonical: true, legacy_schema: valid.version === 1 };
  return report;
};
