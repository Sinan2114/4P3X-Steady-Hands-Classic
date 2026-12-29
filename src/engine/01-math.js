// 4P3X AI™ · © 2026 Kyzel Kreates™
const PI = Math.PI,
  clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
  approach = (x, t, v) => x + clamp(t - x, -v, v);
