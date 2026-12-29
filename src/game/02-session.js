// 4P3X AI™ · © 2026 Kyzel Kreates™
// Renderer and current board. These values never enter a save or backup.
let renderer;
let view = null;
let boardArt;
let geo;
let zoom = 1;
let flat = false;
let dirty = true;

// Turn state and current input owners. The lifecycle module clears them on exit.
let playing = false;
let paused = false;
let tableSave;
let tableTry = null;
let drag = null;
let pressed = null;

// Clock values use milliseconds from performance.now().
let frame;
let last = 0;
let boardSince = 0;
let outcomeAt = 0;

// Auto 2D is temporary. Toggling the setting permits another 3D attempt.
let slowDevice = false;
let slowFrames = 0;
let slowSince = 0;
