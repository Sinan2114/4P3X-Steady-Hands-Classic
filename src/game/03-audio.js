// 4P3X AI™ · © 2026 Kyzel Kreates™
// Fixed prompts only. No character names, imported data or scores reach the speech engine.
const guidance = {
  13: 'Aim inside the rim.',
  14: 'Grip the gold pin.',
  15: 'Centre, then lift.',
  20: 'Board complete.',
  21: 'Rim contact.',
  4081: 'Piece lifted.',
  4082: 'Too much pressure.',
};
let ctx, activePrompt;
const activeTones = new Set();
function stopVoice() {
  if (!activePrompt) return;
  activePrompt = null;
  try {
    window.speechSynthesis.cancel();
  } catch {}
}
function silence() {
  stopVoice();
  for (const oscillator of activeTones) {
    try {
      oscillator.stop();
    } catch {}
  }
  activeTones.clear();
  if (data.pref.buzz && navigator.userActivation?.hasBeenActive)
    try {
      navigator.vibrate?.(0);
    } catch {}
}
const esc = (v) =>
  String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
function unlock() {
  if (!data.pref.sound) return;
  try {
    if (!ctx || ctx.state === 'closed') ctx = new AudioContext();
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume()?.catch(() => {});
  } catch {}
}
function speak(id) {
  stopVoice();
  const text = guidance[id];
  if (!text || !playing || paused || !data.pref.voice || !data.pref.sound) return;
  try {
    // Recheck on every cue. Devices can add or remove local voices during a session.
    const engine = window.speechSynthesis;
    if (!engine || !window.SpeechSynthesisUtterance) return;
    const voices = engine
      .getVoices()
      .filter((v) => v.localService === true && /^en(?:[-_]|$)/i.test(v.lang));
    const local = voices.find((v) => /^en[-_]GB$/i.test(v.lang)) || voices[0];
    if (!local) return;

    const prompt = new window.SpeechSynthesisUtterance(text);
    prompt.voice = local;
    prompt.lang = local.lang;
    if (prompt.voice !== local || prompt.voice.localService !== true) return;
    activePrompt = prompt;
    prompt.onend = prompt.onerror = () => {
      if (activePrompt === prompt) activePrompt = null;
    };
    engine.speak(prompt);
  } catch {
    // The on-screen instructions and independent Web Audio effects remain available.
    activePrompt = null;
  }
}
function tone(k) {
  if (!ctx || !data.pref.sound) return;
  const fail = k === 'buzz',
    freq =
      { lower: 305, grip: 660, lift: 855, win: 1180, miss: 146, buzz: 95, plink: 990 }[k] || 425;
  for (let j = 0; j < (fail ? 3 : 1); j++) {
    let o, v;
    const clean = () => {
      activeTones.delete(o);
      try {
        o?.disconnect();
      } catch {}
      try {
        v?.disconnect();
      } catch {}
    };
    try {
      if (ctx.state === 'closed' || ctx.state === 'interrupted') return;
      const t = ctx.currentTime,
        d = fail ? 0.39 : k === 'win' ? 0.3 : 0.09;
      o = ctx.createOscillator();
      v = ctx.createGain();
      o.type = fail ? ['sawtooth', 'square', 'triangle'][j] : 'sine';
      o.frequency.value = freq * (1 + j * 0.501);
      o.frequency.exponentialRampToValueAtTime(
        freq * (fail ? 0.83 : k === 'win' ? 1.53 : 0.75) * (1 + j * 0.501),
        t + d
      );
      v.gain.setValueAtTime(0.0001, t);
      v.gain.exponentialRampToValueAtTime(fail ? 0.054 : 0.12, t + 0.005);
      v.gain.setValueAtTime(fail ? 0.045 : 0.07, t + d * 0.67);
      v.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(v).connect(ctx.destination);
      activeTones.add(o);
      o.onended = clean;
      o.start();
      o.stop(t + d + 0.01);
    } catch {
      try {
        o?.stop();
      } catch {}
      clean();
      return;
    }
  }
}
