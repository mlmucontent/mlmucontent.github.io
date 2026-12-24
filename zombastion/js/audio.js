// Zvuky a hudba syntetizované cez WebAudio.
let ac, out, mus, sfxOn = true, musOn = true, noiseB, timer, step = 0; const last = {};
try { sfxOn = localStorage.zb_sfx !== "0"; musOn = localStorage.zb_mus !== "0"; } catch {}
export const audio = { get sfx() { return sfxOn; }, get music() { return musOn; }, setSfx(v) { sfxOn = v; try { localStorage.zb_sfx = v ? "1" : "0"; } catch {} }, setMusic(v) { musOn = v; try { localStorage.zb_mus = v ? "1" : "0"; } catch {} if (mus) mus.gain.setTargetAtTime(v ? .16 : 0, ac.currentTime, .3); }, tense: 0 };
export function unlockAudio() {
  if (ac) { if (ac.state === "suspended") ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C();
  const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination); out = ac.createGain(); out.gain.value = .5; out.connect(comp); mus = ac.createGain(); mus.gain.value = musOn ? .16 : 0; mus.connect(comp);
  noiseB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; timer = setInterval(beat, 300);
  document.addEventListener("visibilitychange", () => (document.hidden ? ac.suspend() : ac.resume()));
}
function env(v, a, d, dst) { const g = ac.createGain(), t = ac.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + a + d); g.connect(dst || out); return g; }
function tone(type, f0, f1, v, d, dst, a = .004) { const o = ac.createOscillator(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); o.connect(env(v, a, d, dst)); o.start(); o.stop(t + d + a + .05); }
function noise(f0, f1, q, v, d, type = "lowpass", dst) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), t = ac.currentTime; s.buffer = noiseB; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); s.connect(f); f.connect(env(v, .003, d, dst)); s.start(t, Math.random()); s.stop(t + d + .1); }
const R = (a, b) => a + Math.random() * (b - a);
const FX = {
  gun: [55, () => { noise(R(2600, 3400), 500, 1, .16, .06); tone("square", 190, 70, .05, .05); }], bow: [80, () => { tone("triangle", R(420, 480), 120, .2, .13); noise(4000, 1500, 2, .06, .08, "bandpass"); }],
  cannon: [90, () => { noise(900, 80, 1, .5, .28); tone("sine", 130, 38, .5, .25); }], rocket: [90, () => noise(700, 2600, 2, .22, .35, "bandpass")], boom: [70, () => { noise(1300, 60, .8, .55, .5); tone("sine", 95, 30, .5, .4); }],
  zap: [90, () => { tone("sawtooth", R(1200, 1700), 180, .1, .13); noise(5200, 2600, 3, .14, .1, "bandpass"); }], rail: [100, () => { tone("sawtooth", 2400, 70, .2, .4); noise(6000, 300, 1, .3, .35); }], cryo: [250, () => { noise(6500, 3200, 5, .07, .3, "bandpass"); tone("sine", 1500, 900, .035, .25); }],
  flame: [130, () => noise(R(500, 800), 300, 1, .1, .18)], saw: [110, () => { tone("sawtooth", R(230, 260), 200, .045, .12); noise(3800, 3000, 4, .04, .1, "bandpass"); }], laser: [160, () => tone("sawtooth", 720, 690, .022, .16)],
  die: [60, () => { tone("sawtooth", R(130, 190), 55, .09, .22); noise(700, 200, 1, .1, .12); }], leak: [200, () => { tone("square", 220, 90, .22, .4); }], build: [0, () => { noise(1600, 300, 1, .25, .1); tone("triangle", 220, 440, .25, .12); }], up: [0, () => [440, 554, 660, 880].forEach((f, i) => setTimeout(() => tone("triangle", f, f, .2, .16), i * 55))],
  coin: [40, () => { tone("square", 880, 880, .06, .06); setTimeout(() => tone("square", 1320, 1320, .06, .12), 50); }], click: [20, () => tone("triangle", 520, 380, .13, .05)], no: [100, () => tone("square", 160, 110, .1, .16)], wave: [0, () => { tone("sawtooth", 98, 147, .22, .8); tone("sawtooth", 99.5, 149, .2, .8); }],
  win: [0, () => [392, 494, 587, 784, 988].forEach((f, i) => setTimeout(() => { tone("triangle", f, f, .25, .4); tone("square", f / 2, f / 2, .06, .3); }, i * 120))], lose: [0, () => [330, 294, 247, 165].forEach((f, i) => setTimeout(() => tone("sawtooth", f, f * .97, .14, .5), i * 220))],
  freeze: [0, () => { noise(8000, 1500, 3, .35, .9, "bandpass"); tone("sine", 1800, 500, .15, .8); }], rage: [0, () => { tone("sawtooth", 110, 330, .25, .6); }], siren: [0, () => { tone("sine", 420, 760, .2, .7); }], groan: [900, () => { tone("sawtooth", R(75, 110), R(50, 70), .05, .9, null, .2); }],
};
export function sfx(k) { if (!ac || !sfxOn || ac.state !== "running") return; const f = FX[k]; if (!f) return; const n = performance.now(); if (n - (last[k] || -1e4) < f[0]) return; last[k] = n; f[1](); }
// Pochmúrna slučka: bas, tikanie, občas melódia; v boji pridá bicie.
const BASS = [55, 55, 55, 65.4, 49, 49, 58.3, 51.9], MEL = [220, 261.6, 329.6, 311.1, 246.9, 207.7, 196, 233.1];
function beat() {
  if (!musOn || ac.state !== "running") return; const s = step++, b = BASS[Math.floor(s / 8) % 8];
  if (s % 8 === 0) { tone("sawtooth", b, b, .22, 2.3, mus, .3); tone("sine", b / 2 * 2, b, .5, 2.2, mus, .2); } if (s % 4 === 2) noise(7000, 5000, 1, .07, .04, "highpass", mus);
  if (audio.tense) { if (s % 4 === 0) tone("sine", 120, 40, .9, .16, mus); if (s % 8 === 4) noise(1800, 700, 1, .3, .12, "bandpass", mus); if (s % 2 === 0) tone("square", b * 2, b * 2, .05, .12, mus); }
  if (s % 16 > 8 && Math.random() < .35) { const f = MEL[Math.floor(Math.random() * 8)]; tone("triangle", f, f, .16, 1.2, mus, .05); }
}
