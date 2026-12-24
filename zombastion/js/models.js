// Všetky modely sú vyskladané kódom, žiadne sťahované súbory. Každý model sa pozerá smerom +x.
import { THREE, Build, MAT, V } from "./engine.js";
import { SKINS, COLS, ROWS, TOWERS } from "./data.js";
import { rng } from "./sim.js";

const STEEL = 0x4a5256, DARK = 0x23282b, BRASS = 0xc9973a, BONE = 0xe9dfc4, RUST = 0x8a4a2a, WOOD = 0x7b5535, CONC = 0x8d8c85;
const HP = Math.PI / 2;

/* ================= VEŽE ================= */
/** Vráti { root, head, spin, muzzle, h }. head sa otáča za cieľom, spin sa točí stále. */
export function towerModel(k, lv = 1, spec = -1, skin = "std") {
  const [A, B, C] = SKINS[skin].c, S = spec === 1 ? 0x52d6ff : spec === 0 ? 0xff5a2b : C, root = new THREE.Group(), r = {};
  const base = new Build(.35), hd = new Build(0), sp = new Build(0); let headY = .34, muzzle = [.4, .1], spinAt = null, spinAxis = "y";
  // podstavec rastie s úrovňou
  base.cyl(.36, .43, .09, CONC, { n: 8 }).cyl(.31, .35, .07, A, { n: 8, y: .09 });
  if (lv >= 2) for (let i = 0; i < 4; i++) base.box(.14, .13, .05, B, { x: Math.cos(i * HP + .785) * .36, z: Math.sin(i * HP + .785) * .36, ry: -(i * HP + .785) + HP, y: .06 });
  if (lv >= 3) base.tor(.33, .022, S, { y: .17, rx: HP, glow: 1.6 });
  if (lv >= 4) for (let i = 0; i < 4; i++) base.box(.06, .26, .06, B, { x: Math.cos(i * HP) * .37, z: Math.sin(i * HP) * .37 }).box(.035, .05, .035, S, { x: Math.cos(i * HP) * .37, z: Math.sin(i * HP) * .37, y: .27, glow: 3 });
  const post = (h, c = STEEL) => base.cyl(.12, .17, h, c, { y: .15 });
  if (k === "gun") {
    post(.18); headY = .36;
    hd.box(.32, .2, .26, A).box(.2, .07, .2, B, { x: -.03, y: .19 }).box(.05, .24, .36, B, { x: .13, y: -.03 }).box(.13, .13, .13, BRASS, { x: -.05, z: .19, y: .02 }).box(.05, .04, .05, S, { x: .04, y: .25, glow: 2.5 });
    const n = spec === 0 ? 6 : lv >= 3 ? 4 : lv >= 2 ? 3 : 2, R = n > 2 ? .055 : .05; for (let i = 0; i < n; i++) sp.cyl(.022, .022, .36, DARK, { rz: -HP, x: .18, y: Math.cos(i / n * 6.283) * R, z: Math.sin(i / n * 6.283) * R, c: 1, n: 6 });
    sp.cyl(.085, .085, .05, STEEL, { rz: -HP, x: .3, c: 1 }); spinAt = [.16, .1, 0]; spinAxis = "x"; muzzle = [.54, .1];
  } else if (k === "bow") {
    post(.2, WOOD); headY = .4; const w = lv >= 3 ? 1.15 : 1;
    hd.box(.62, .07, .11, WOOD, { x: .04 }).box(.16, .1, .16, A, { x: -.16, y: .02 }).box(.07, .11, .14, B, { x: .27, y: .0 });
    for (const s of [-1, 1]) hd.box(.045, .06, .3 * w, B, { x: .22, z: s * .19 * w, ry: s * .42, y: .03 }).box(.045, .05, .14, S, { x: .12, z: s * .37 * w, ry: s * .75, y: .035 }).box(.29, .008, .008, BONE, { x: 0, z: s * .2 * w, y: .06, ry: s * .98, b: 0 });
    hd.box(.52, .025, .025, BONE, { x: .1, y: .085, b: 0 }).cone(.04, .1, spec < 0 ? 0xdfe6e8 : S, { x: .4, y: .097, rz: -HP, c: 1, n: 5, glow: spec < 0 ? 0 : 1.5 }); muzzle = [.45, .1];
  } else if (k === "saw") {
    post(.1); base.box(.3, .12, .3, A, { y: .17 }); headY = .3; const R = (spec === 1 ? .56 : .43) + lv * .01, n = lv >= 3 ? 16 : 12;
    sp.cyl(R - .06, R - .06, .025, 0xb9c2c4, { c: 1, n: 20 }).cyl(.12, .12, .07, B, { c: 1 }).cyl(.05, .05, .1, S, { c: 1, glow: 1.2 });
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; sp.box(.1, .02, .07, 0xe2e8e8, { x: Math.cos(a) * (R - .05), z: Math.sin(a) * (R - .05), ry: -a + .6, c: 1, b: 0 }); }
    if (lv >= 2) sp.cyl(R * .6, R * .6, .02, 0x99a2a4, { y: .09, n: 16 }).cyl(.03, .03, .12, STEEL); spinAt = [0, 0, 0]; muzzle = [.4, 0];
    hd.cyl(.05, .05, .02, DARK);
  } else if (k === "cannon") {
    post(.12); headY = .3; const R = .1 + lv * .008; for (const s of [-1, 1]) hd.box(.24, .26, .06, A, { z: s * .17 }).cyl(.05, .05, .04, S, { z: s * .2, y: .17, rx: HP, c: 1 });
    hd.cyl(R * .85, R * 1.15, .5, DARK, { rz: -HP + .32, x: .13, y: .24, c: 1, n: 12 }).cyl(R * 1.12, R * 1.12, .09, B, { rz: -HP + .32, x: .34, y: .31, c: 1 }).sph(R * 1.15, STEEL, { x: -.1, y: .17 }).box(.18, .06, .3, B, { x: -.12 });
    if (spec === 1) hd.cyl(.06, .07, .4, DARK, { rz: -HP + .32, x: .14, y: .38, c: 1 }); muzzle = [.42, .34];
  } else if (k === "cryo") {
    post(.1); headY = .26; base.cyl(.2, .24, .16, A, { y: .15 });
    for (let i = 0; i < 3; i++) { const a = i * 2.094; base.cyl(.07, .07, .28, 0xcfe8f2, { x: Math.cos(a) * .24, z: Math.sin(a) * .24, y: .14 }).cyl(.05, .05, .05, B, { x: Math.cos(a) * .24, z: Math.sin(a) * .24, y: .42 }); }
    sp.rock(.15 + lv * .012, 0x7fe0ff, { y: .3, sy: 1.55, glow: 1.1 }); for (let i = 0; i < 2 + lv; i++) { const a = i / (2 + lv) * 6.283; sp.rock(.05, 0xb8f2ff, { x: Math.cos(a) * .24, z: Math.sin(a) * .24, y: .32, sy: 1.6, glow: 1.2 }); } spinAt = [0, .02, 0]; r.slow = 1; hd.cyl(.05, .05, .02, B); muzzle = [0, .4];
  } else if (k === "flame") {
    post(.14); headY = .31; hd.box(.24, .18, .22, A).cyl(.05, .035, .34, DARK, { rz: -HP, x: .24, y: .1, c: 1 }).cyl(.075, .05, .07, B, { rz: -HP, x: .4, y: .1, c: 1 }).sph(.03, 0xff9a2b, { x: .45, y: .1, glow: 3 });
    for (const s of lv >= 3 ? [-1, 0, 1] : [-1, 1]) hd.cyl(.075, .075, .3, spec === 0 ? 0xd8472b : 0xb5361f, { x: -.14, z: s * .16, y: .02 }).sph(.075, 0xe0604a, { x: -.14, z: s * .16, y: .32 }).cyl(.02, .02, .06, STEEL, { x: -.14, z: s * .16, y: .38 }); muzzle = [.46, .1];
  } else if (k === "tesla") {
    post(.16); headY = .3; const h = .34 + lv * .045; base.cyl(.055, .11, h, DARK, { y: .28 }); const n = 3 + lv; for (let i = 0; i < n; i++) base.tor(.13 - i * .011, .022, i % 2 ? BRASS : B, { y: .33 + i * (h / n), rx: HP });
    base.sph(.12 + lv * .008, 0xb9a6ff, { y: .36 + h, glow: 1.5 }).tor(.17, .018, S, { y: .36 + h, rx: HP, glow: 1.4 }); muzzle = [0, .06 + h]; hd.cyl(.02, .02, .01, DARK);
  } else if (k === "laser") {
    post(.2); headY = .38; hd.box(.34, .17, .2, A).box(.24, .05, .27, B, { x: -.05, y: .07 }).cyl(.05, .07, .26, DARK, { rz: -HP, x: .26, y: .085, c: 1 }).cyl(.045, .045, .03, 0xff3b5c, { rz: -HP, x: .4, y: .085, c: 1, glow: 3 });
    for (let i = 0; i < lv; i++) hd.box(.025, .15, .03, 0xff3b5c, { x: -.13 + i * .07, z: .105, y: .02, glow: 1.6 }).box(.025, .15, .03, 0xff3b5c, { x: -.13 + i * .07, z: -.105, y: .02, glow: 1.6 });
    if (spec === 0) hd.rock(.08, 0xffc0d0, { x: .1, y: .26, glow: 1.6 }); if (spec === 1) hd.tor(.1, .018, S, { x: .33, y: .085, ry: HP, glow: 2 }); muzzle = [.43, .085];
  } else if (k === "rocket") {
    post(.16); headY = .34; hd.box(.1, .18, .16, STEEL); const n = lv >= 3 ? 3 : 2;
    for (const s of [-1, 1]) { hd.box(.36, .11 * n * .9, .15, A, { z: s * .17, y: .06, rz: .22 }); for (let i = 0; i < n; i++) hd.cone(.045, .1, spec === 1 ? S : 0xe5533a, { x: .2 - i * .02, z: s * .17, y: .14 + i * .09, rz: -HP + .22, c: 1, n: 8 }).cyl(.05, .05, .04, DARK, { x: .155 - i * .02, z: s * .17, y: .13 + i * .09, rz: -HP + .22, c: 1 }); }
    hd.cyl(.012, .012, .24, STEEL, { x: -.12, y: .14 }).sph(.025, S, { x: -.12, y: .39, glow: 3 }); muzzle = [.2, .2];
  } else if (k === "rail") {
    post(.2); headY = .38; const two = spec === 0 ? [-.08, .08] : [0]; hd.box(.34, .2, .26, A, { x: -.12 }).box(.18, .08, .32, B, { x: -.16, y: .06 });
    for (const z of two) for (const s of [-1, 1]) hd.box(.78, .045, .035, DARK, { x: .3, z: z + s * .038, y: .08 }).box(.7, .018, .015, S === C ? 0x59e0ff : S, { x: .3, z: z + s * .012, y: .095, glow: 2.2, b: 0 });
    for (let i = 0; i < 1 + lv; i++) hd.box(.045, .13, .15 + (two.length - 1) * .16, B, { x: .06 + i * .13, y: .04 }); hd.cyl(.05, .05, .1, 0x59e0ff, { x: -.2, y: .19, glow: 1.6 }); muzzle = [.7, .1];
  }
  root.add(base.mesh()); const head = new THREE.Group(); head.position.y = headY; head.add(hd.mesh()); root.add(head);
  if (spinAt) { const m = sp.mesh(); m.position.set(...spinAt); head.add(m); r.spin = m; r.spinAxis = spinAxis; }
  const sc = 1.12 + lv * .03; root.scale.setScalar(sc);
  return { root, head, muzzle: [muzzle[0] * sc, (headY + muzzle[1]) * sc], ...r };
}

/* ================= ZOMBÍCI ================= */
// Časti: kĺb (j), geometria. Kreslia sa cez InstancedMesh, jedna dávka na časť a druh.
export function enemyParts(k) {
  const b = () => new Build(0), P = {}, put = (n, j, f) => { const x = b(); f(x); P[n] = { j, geo: x.geo() }; };
  const human = (o) => {
    const { skin, top, pants, w = 1, hip = .25, th = .24, hs = 1, eye = 0xffd23a, armL = .22, hair } = o, hw = .085 * w;
    put("torso", [0, hip, 0], (g) => { g.box(.13 * w, th, .22 * w, top, { b: .03 }).box(.135 * w, .05, .2 * w, pants, { y: -.02, b: .015 }).box(.03, .08, .07, 0x7a1612, { x: .062 * w, y: .07, z: .03, b: .01 }); o.body?.(g, th); });
    put("head", [.01, hip + th, 0], (g) => { g.box(.15 * hs, .16 * hs, .15 * hs, skin, { y: .01, b: .04 }).box(.05 * hs, .035 * hs, .1 * hs, 0x3a1210, { x: .062 * hs, y: .025, b: .01 }); for (const s of [-1, 1]) g.box(.02, .028 * hs, .032 * hs, eye, { x: .072 * hs, y: .095 * hs, z: s * .037 * hs, glow: 2.6, b: 0 }); if (hair) g.box(.13 * hs, .05, .155 * hs, hair, { x: -.02, y: .145 * hs, b: .02 }); o.head?.(g); });
    for (const [n, s] of [["armL", -1], ["armR", 1]]) put(n, [.01, hip + th - .03, s * (.11 * w + .035)], (g) => { g.box(.07 * w, .11, .065 * w, s > 0 || !o.torn ? top : skin, { y: -.1, b: .02 }).box(.055 * w, armL - .08, .055 * w, skin, { y: -armL, b: .018 }).box(.06 * w, .045, .06 * w, skin, { y: -armL - .03, b: .015 }); o.arm?.(g, s, armL); });
    for (const [n, s] of [["legL", -1], ["legR", 1]]) put(n, [0, hip, s * .058 * w], (g) => g.box(hw, hip - .03, hw, pants, { y: -hip + .03, b: .02 }).box(hw + .035, .05, hw, 0x2a2320, { x: .014, y: -hip, b: .015 }));
  };
  if (k === "walker") human({ skin: 0x8fae6b, top: 0x4c6a86, pants: 0x3b3a45, hair: 0x33281f, torn: 1 });
  if (k === "runner") human({ skin: 0xa6b870, top: 0xc2452d, pants: 0x2b2f3a, w: .84, hip: .28, eye: 0xff5a2b, torn: 1, body: (g) => g.box(.14, .03, .19, BONE, { y: .13, b: 0 }) });
  if (k === "riot") human({ skin: 0x86a06a, top: 0x2a3440, pants: 0x222a33, w: 1.18, head: (g) => g.sph(.105, 0x2f3b48, { y: .1, x: -.012 }).box(.03, .08, .15, 0x7fc4d8, { x: .085, y: .06, b: .01 }), body: (g) => g.box(.17, .15, .2, 0x3d4a57, { y: .08 }).box(.18, .04, .12, BONE, { y: .15, b: 0 }), arm: (g, s) => s < 0 && g.box(.03, .34, .24, 0x5d7486, { x: .06, y: -.34, rz: -HP * .0 }).box(.035, .06, .18, BONE, { x: .065, y: -.17, b: 0 }) });
  if (k === "screamer") human({ skin: 0xc9c4b0, top: 0xd8d2c0, pants: 0xb9b2a0, w: .85, hip: .3, hs: 1.12, eye: 0xb44dff, hair: 0x16131a, head: (g) => g.box(.05, .09, .08, 0x5a1fa0, { x: .075, y: -.01, glow: 1.2 }).box(.05, .3, .17, 0x16131a, { x: -.075, y: -.16 }) });
  if (k === "bloater") human({ skin: 0x9fae4a, top: 0x8a9a3e, pants: 0x4b4232, w: 1.25, hs: .85, th: .22, eye: 0xd8ff3a, body: (g) => { g.sph(.2, 0xa8b850, { y: .11, x: .02, n: 12 }); for (const [x, y, z] of [[.17, .17, .07], [.19, .08, -.06], [.1, .24, -.1], [-.08, .2, .14], [.06, .06, .17]]) g.sph(.05, 0xd4ff4a, { x, y, z, glow: 1.1, n: 7 }); } });
  if (k === "brute") human({ skin: 0x7d9560, top: 0x6b3b2b, pants: 0x2f2a28, w: 1.5, hs: .95, th: .28, hip: .22, armL: .3, eye: 0xff3b1f, body: (g) => g.box(.14, .1, .42, 0x7d9560, { x: -.03, y: .2 }).box(.21, .035, .07, BRASS, { y: .1, z: .0 }), arm: (g, s, a) => g.box(.12, .1, .12, 0x6f8756, { y: -a - .07 }).tor(.055, .015, STEEL, { y: -a + .06, rx: HP }) });
  if (k === "boss") human({ skin: 0x6d8a55, top: 0x3a2c33, pants: 0x292330, w: 1.55, hs: .95, th: .3, hip: .2, armL: .31, eye: 0xff2a12,
    body: (g) => { g.box(.18, .13, .46, 0x64804e, { x: -.05, y: .2 }).sph(.06, 0xff5a1f, { x: .09, y: .14, glow: 2.2 }); for (let i = 0; i < 5; i++) g.cone(.03, .14, BONE, { x: -.1, y: .1 + i * .05, z: (i % 2 - .5) * .16, rz: 1.1 }); for (const s of [-1, 1]) g.cone(.045, .15, BONE, { x: -.02, y: .31, z: s * .19, rx: s * .5 }); },
    arm: (g, s, a) => { g.box(.13, .12, .13, 0x5e7849, { y: -a - .08 }); if (s > 0) g.box(.05, .05, .3, STEEL, { x: .06, y: -a - .04, z: .02 }).box(.1, .12, .1, RUST, { x: .06, y: -a - .07, z: .2 }); for (let i = -1; i < 2; i++) g.cone(.018, .07, BONE, { x: .07, y: -a - .04, z: i * .04, rz: -HP }); }, head: (g) => { for (const s of [-1, 1]) g.cone(.028, .11, BONE, { x: .02, y: .13, z: s * .07, rx: s * .6 }); } });
  if (k === "crawler") {
    put("torso", [0, .1, 0], (g) => g.box(.26, .09, .16, 0x7a5c4a, { b: .03 }).box(.12, .03, .05, 0x7a1612, { x: -.17, y: .0 }).box(.06, .03, .04, BONE, { x: -.23, y: .0 }));
    put("head", [.14, .13, 0], (g) => { g.box(.12, .11, .12, 0x93a867, { b: .035 }); for (const s of [-1, 1]) g.box(.02, .022, .025, 0xffd23a, { x: .057, y: .06, z: s * .03, glow: 2.6, b: 0 }); });
    for (const [n, s] of [["armL", -1], ["armR", 1]]) put(n, [.09, .13, s * .09], (g) => g.box(.045, .15, .045, 0x93a867, { y: -.13, b: .012 }));
  }
  if (k === "crow") {
    put("torso", [0, .75, 0], (g) => g.box(.26, .1, .1, 0x1f1b28, { b: .04 }).box(.13, .02, .1, 0x2c2638, { x: -.17, y: .04 }));
    put("head", [.12, .8, 0], (g) => { g.box(.09, .09, .08, 0x26212f, { b: .03 }).cone(.025, .09, 0xd8952b, { x: .08, y: .04, rz: -HP, c: 1, n: 5 }); for (const s of [-1, 1]) g.box(.02, .02, .015, 0xff2a2a, { x: .03, y: .055, z: s * .04, glow: 3, b: 0 }); });
    for (const [n, s] of [["armL", -1], ["armR", 1]]) put(n, [0, .83, s * .04], (g) => g.box(.15, .02, .2, 0x2b2538, { z: s * .11, b: .008 }).box(.1, .015, .12, 0x3a3150, { x: -.03, z: s * .25, b: .006 }));
  }
  return P;
}

/* ================= OKOLIE ================= */
const pal = [
  { grass: "#5d6b3c", grass2: "#6f7a43", dirt: "#7d6a49", road: "#4b4a4d", line: "#d8c27a", edge: "#8f8b80" },
  { grass: "#6a5a48", grass2: "#75634c", dirt: "#57483a", road: "#3f3c3b", line: "#c98a3a", edge: "#7a6a58" },
  { grass: "#4a4f5c", grass2: "#565b69", dirt: "#3d414d", road: "#2f323b", line: "#c9d2e0", edge: "#7d8494" },
  { grass: "#b9c6cc", grass2: "#cfdade", dirt: "#8c9aa0", road: "#545f63", line: "#b8f04a", edge: "#e8eff1" },
];
export const SKY = [
  { sky: 0xd99a6c, sun: 0xffd2a0, sunI: 3.4, hemi: 0xb9c4d8, ground: 0x5c4a38, hemiI: 1.25, rimC: 0xffc890 },
  { sky: 0x8a5a3c, sun: 0xffb066, sunI: 3.1, hemi: 0xc79a78, ground: 0x43342c, hemiI: 1.3, rimC: 0xff9a50 },
  { sky: 0x1d2745, sun: 0x9fb8ff, sunI: 2.5, hemi: 0x6478b8, ground: 0x2a2440, hemiI: 1.7, rimC: 0x7fa0ff, dir: [6, 11, -4] },
  { sky: 0x9fb6bd, sun: 0xeafff0, sunI: 2.5, hemi: 0xc4dce4, ground: 0x6f8478, hemiI: 1.2, rimC: 0xc8ff90 },
];
/** Zem s cestou nakreslená do textúry. Pokrýva aj okolie mimo hracej plochy. */
export function groundMesh(paths, biome, seed, small) {
  const M = 5, W = COLS + M * 2, H = ROWS + M * 2, U = small ? 64 : 88, c = document.createElement("canvas"); c.width = W * U; c.height = H * U;
  const x = c.getContext("2d"), r = rng(seed * 31 + 7), p = pal[biome], X = (v) => (v + M + .5) * U, dot = (n, f) => { for (let i = 0; i < n; i++) f(r() * c.width, r() * c.height); };
  x.fillStyle = p.grass; x.fillRect(0, 0, c.width, c.height);
  dot(260, (a, b) => { const R = (.5 + r() * 2.2) * U, g = x.createRadialGradient(a, b, 0, a, b, R); g.addColorStop(0, (r() < .5 ? p.grass2 : p.dirt) + "66"); g.addColorStop(1, p.dirt + "00"); x.fillStyle = g; x.fillRect(a - R, b - R, R * 2, R * 2); });
  // jemné políčka, aby bolo vidno, kde sa dá stavať
  for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) if ((i + j) % 2) { x.fillStyle = biome === 3 ? "rgba(60,90,100,.07)" : "rgba(255,240,200,.05)"; x.fillRect(X(i - .5), X(j - .5), U, U); }
  dot(5200, (a, b) => { x.strokeStyle = r() < .5 ? p.grass2 : biome === 3 ? "#9fb0b6" : "#00000040"; x.globalAlpha = .5; x.lineWidth = 1.4; x.beginPath(); x.moveTo(a, b); x.lineTo(a + (r() - .5) * 5, b - 3 - r() * 7); x.stroke(); }); x.globalAlpha = 1;
  const trace = (w, col, dash) => { x.lineWidth = w * U; x.strokeStyle = col; x.lineJoin = "round"; x.lineCap = "butt"; x.setLineDash(dash || []); for (const q of paths) { x.beginPath(); q.forEach(([a, b], i) => { let A = a, B = b; if (i === 0) { const [n, m] = q[1]; A -= Math.sign(n - a) * M; B -= Math.sign(m - b) * M; } i ? x.lineTo(X(A), X(B)) : x.moveTo(X(A), X(B)); }); x.stroke(); } x.setLineDash([]); };
  trace(1.12, p.dirt + "88"); trace(1.0, p.edge); trace(.9, "#00000055"); trace(.88, p.road);
  x.save(); x.globalCompositeOperation = "source-atop"; x.restore();
  trace(.035, p.line + "bb", [U * .3, U * .3]);
  // praskliny, fľaky a krv na ceste
  const cells = []; for (const q of paths) for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [n, m] = q[i], l = Math.abs(n - a) + Math.abs(m - b); for (let s = 0; s < l; s++) cells.push([a + Math.sign(n - a) * s, b + Math.sign(m - b) * s]); }
  for (const [a, b] of cells) {
    if (r() < .5) { x.strokeStyle = "#0000005a"; x.lineWidth = 1.6; x.beginPath(); let u = X(a + (r() - .5) * .7), v = X(b + (r() - .5) * .7); x.moveTo(u, v); for (let i = 0; i < 5; i++) x.lineTo(u += (r() - .5) * U * .35, v += (r() - .5) * U * .35); x.stroke(); }
    if (r() < .28) { x.fillStyle = biome === 3 ? "#6fa82a30" : "#5a120e55"; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(X(a + (r() - .5) * .6), X(b + (r() - .5) * .6), r() * U * .1, 0, 7); x.fill(); } }
    if (r() < .3) { x.fillStyle = "#0000002a"; x.beginPath(); x.ellipse(X(a + (r() - .5) * .4), X(b + (r() - .5) * .4), U * .25 * r(), U * .16 * r(), r() * 3, 0, 7); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); m.rotation.x = -HP; m.position.set((COLS - 1) / 2, 0, (ROWS - 1) / 2); m.receiveShadow = true; g.add(m);
  const o = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: p.grass, roughness: 1 })); o.rotation.x = -HP; o.position.set(7, -.03, 4); g.add(o); return g;
}

const CARS = [0xb5452e, 0x3f6f86, 0xc9a13b, 0x7d8a86, 0x8a8f55, 0xd8d2c4];
export function car(g, r) { const c = CARS[Math.floor(r() * CARS.length)]; g.box(.78, .17, .38, c, { y: .08 }).box(.4, .15, .33, c, { x: -.04, y: .23 }).box(.34, .1, .345, 0x1e2a30, { x: -.04, y: .25, b: .01 }).box(.03, .05, .3, 0x2b2b2b, { x: .39, y: .12 }); for (const [a, b] of [[.24, .18], [.24, -.18], [-.24, .18], [-.24, -.18]]) g.cyl(.085, .085, .07, 0x1c1c1e, { x: a, z: b, y: .085, rx: HP, c: 1, n: 9 }); if (r() < .4) g.box(.26, .02, .3, 0x2a1c16, { x: .27, y: .25, rz: .5 }); }
function tree(g, r, biome) {
  if (biome === 3) { g.cyl(.04, .06, .2, 0x4a3a2c); for (let i = 0; i < 3; i++) g.cone(.3 - i * .075, .34, 0x3e5a4a, { y: .14 + i * .2, n: 7 }).cone(.2 - i * .055, .16, 0xe6f0f0, { y: .33 + i * .2, n: 7 }); return; }
  if (biome === 0 && r() < .7) { const c = [0xb8642c, 0x8d7a2e, 0x6e7a35, 0xa84b24][Math.floor(r() * 4)]; g.cyl(.04, .065, .34, 0x5a4230).rock(.25, c, { y: .5, ry: r() * 6 }).rock(.18, c, { x: .14, y: .4, z: .08, ry: r() * 6 }).rock(.17, c, { x: -.12, y: .42, z: -.1, ry: r() * 6 }); return; }
  g.cyl(.03, .06, .5, 0x4b3b30, { n: 6 }); for (let i = 0; i < 4; i++) g.cyl(.01, .025, .3, 0x4b3b30, { y: .32 + i * .05, x: Math.cos(i * 1.7) * .08, z: Math.sin(i * 1.7) * .08, rz: -Math.cos(i * 1.7) * .9, rx: Math.sin(i * 1.7) * .9, n: 5 });
}
function house(g, r) { const w = [0xb9a27e, 0x93a0a0, 0xa67c62, 0xc4b89a][Math.floor(r() * 4)]; g.box(.74, .42, .62, w, { b: .015 }).prism(.86, .3, .74, [0x5c3a30, 0x3f454c, 0x6b4a35][Math.floor(r() * 3)], { y: .42 }).box(.12, .24, .02, 0x3a2a20, { z: .31 }).box(.09, .2, .09, 0x7a5a4c, { x: .22, y: .55 }); for (const s of [-1, 1]) g.box(.13, .12, .02, r() < .4 ? 0xffc35a : 0x20282e, { x: s * .24, y: .17, z: .31, b: 0, glow: 0 }).box(.17, .03, .03, WOOD, { x: s * .24, y: .2, z: .32, rz: .3 * s }); }
function tower_(g, r, h, lit) { const c = [0x4d5363, 0x5b5663, 0x42505e, 0x63605f][Math.floor(r() * 4)]; g.box(.82, h, .82, c, { b: .02 }).box(.6, .1, .3, 0x3a3f4a, { y: h, x: .05 }); for (let y = .16; y < h - .1; y += .2) for (let i = -1; i < 2; i++) for (const s of [0, 1, 2, 3]) { const on = r() < lit; if (!on && r() < .4) continue; const o = { y, b: 0, glow: on ? 1.3 : 0 }, cc = on ? [0xffc566, 0x7fd0ff, 0xff9a5a][Math.floor(r() * 3)] : 0x1a2029; s < 2 ? g.box(.13, .1, .015, cc, { ...o, x: i * .25, z: (s ? 1 : -1) * .412 }) : g.box(.015, .1, .13, cc, { ...o, z: i * .25, x: (s === 2 ? 1 : -1) * .412 }); } }
function container(g, r) { const c = [0x9c4a2c, 0x3f6a72, 0x8a7a35, 0x5a5f58][Math.floor(r() * 4)]; g.box(.88, .36, .42, c, { b: .012 }); for (let i = -4; i < 5; i++) g.box(.03, .3, .44, c, { x: i * .095, y: .03, b: 0 }); if (r() < .4) g.box(.88, .34, .4, 0x6b5648, { y: .36, ry: .15, b: .012 }); }
const barrel = (g, x, z, c, y = 0) => g.cyl(.085, .085, .22, c, { x, z, y, n: 10 }).cyl(.09, .09, .02, DARK, { x, z, y: y + .07, n: 10 });
/** Prekážka na jedno políčko. v = 0..1 vyberá druh. */
export function obstacle(g, biome, v, r) {
  const k = Math.floor(v * 10);
  if (biome === 0) k < 3 ? house(g, r) : k < 7 ? tree(g, r, 0) : k < 9 ? car(g, r) : g.rock(.24, 0x77756d, { y: .1 }).rock(.15, 0x86847a, { x: .22, y: .06, z: .12 });
  else if (biome === 1) k < 3 ? container(g, r) : k < 5 ? (g.cyl(.34, .34, .5, 0x8f8a7e, { n: 16 }).cyl(.05, .34, .1, 0x7a4a30, { y: .5, n: 16 }).tor(.345, .015, RUST, { y: .3, rx: HP })) : k < 7 ? [[-.2, -.15], [.02, -.2], [-.08, .1], [.2, .08]].forEach(([a, b], i) => barrel(g, a, b, [0xb5452e, 0x3f6a72, 0xc9a13b, 0xb5452e][i])) : k < 8 ? tree(g, r, 1) : k < 9 ? car(g, r) : g.box(.5, .5, .5, 0x6a4a3a).cyl(.09, .12, .8, 0x7d4a36, { x: .12, y: .4 }).tor(.1, .02, 0xd8d2c4, { x: .12, y: 1.05, rx: HP });
  else if (biome === 2) k < 5 ? tower_(g, r, .6 + r() * .9, .35) : k < 7 ? car(g, r) : k < 8 ? tree(g, r, 2) : (g.box(.7, .12, .5, 0x565b66).rock(.2, 0x646977, { x: .1, y: .16 }).rock(.14, 0x737986, { x: -.2, y: .14, z: .1 }).cyl(.012, .012, .4, RUST, { x: .05, rz: .4 }));
  else k < 5 ? tree(g, r, 3) : k < 7 ? (g.prism(.84, .5, .8, 0x6f7a55).box(.2, .3, .02, 0x2a2e22, { z: .405, b: 0 })) : k < 8 ? container(g, r) : k < 9 ? [[-.15, -.1], [.1, -.15], [0, .13]].forEach(([a, b]) => { barrel(g, a, b, 0xd8c83a); g.box(.05, .05, .01, 0x9dff2a, { x: a, z: b + .088, y: .12, glow: 1.6, b: 0 }); }) : g.rock(.28, 0xdfe9ec, { y: .08 }).rock(.17, 0xc9d6da, { x: .2, y: .06, z: .12 });
}
export function obstacles(blocked, biome, seed) {
  const g = new Build(.4), r = rng(seed * 7 + 3); for (const [c, v] of blocked) { const [x, y] = c.split(",").map(Number); g.at(x + (r() - .5) * .1, 0, y + (r() - .5) * .1, Math.floor(r() * 4) * HP + (r() - .5) * .3, (q) => obstacle(q, biome, v, r), .92); }
  return g.mesh();
}
/** Kulisy okolo hracej plochy. */
export function surround(paths, biome, seed) {
  const g = new Build(.8), r = rng(seed * 5 + 11), road = (x, z) => paths.some((p) => { const [a, b] = p[0], [n, m] = p[1]; return a !== n ? x < 0 && Math.abs(z - b) < 1 : z < 0 && Math.abs(x - a) < 1; });
  for (let z = -6; z < ROWS + 6; z++) for (let x = -7; x < COLS + 7; x++) {
    const d = Math.max(-1 - x, x - COLS, -1 - z, z - ROWS); if (d < 0 || road(x, z) || r() > (d < 1 ? .3 : .55)) continue; const s = 1 + Math.min(d, 4) * .16;
    g.at(x + r() * .4, 0, z + r() * .4, Math.floor(r() * 4) * HP + r() * .2, (q) => (biome === 2 && r() < .7 ? tower_(q, r, 1 + r() * (d > 1 ? 1.9 : .5), .22) : obstacle(q, biome, r(), r)), s);
  }
  return g.mesh();
}
/** Brána základne na konci cesty. */
export function gateModel(skin = "std") {
  const [A, B, C] = SKINS[skin].c, g = new Build(.4); for (const s of [-1, 1]) g.box(.36, .95, .3, A, { z: s * .62 }).box(.42, .1, .36, B, { z: s * .62, y: .92 }).box(.1, .1, .1, C, { z: s * .62, y: 1.03, glow: 2.4 }).box(.05, .5, .22, 0xd8a52b, { x: -.19, z: s * .62, y: .12 });
  g.box(.24, .22, 1.3, A, { y: .74 }).box(.03, .1, .8, C, { x: -.13, y: .8, glow: .9 }); for (let i = -2; i < 3; i++) g.box(.06, .5, .05, STEEL, { z: i * .17, x: .05 }); g.box(.05, .05, .9, STEEL, { x: .05, y: .3 });
  return g.mesh();
}

/* ================= BUDOVY ZÁKLADNE ================= */
/** Vzhľad sa mení po úrovniach 1, 4, 7, 10. */
export function buildingModel(k, l, skin = "std") {
  const [A, B, C] = SKINS[skin].c, g = new Build(.7), sp = new Build(0), T = Math.min(4, 1 + Math.floor((l - 1) / 3)), root = new THREE.Group(), o = { root }, win = (x, y, z, w = .16, h = .13, ry = 0) => g.box(w, h, .03, 0xffc565, { x, y, z, ry, glow: 1.5, b: 0 }); let spinAt;
  const slab = (w, d) => g.box(w, .07, d, CONC, { b: .02 });
  if (k === "hq") {
    slab(2.5, 2.3); g.box(1.7, .75, 1.4, A, { y: .07 }).box(1.85, .1, 1.55, B, { y: .8 }).box(.5, .5, .1, DARK, { y: .07, z: .7 }).box(.6, .06, .3, B, { y: .58, z: .82 });
    for (const s of [-1, 1]) { win(s * .55, .4, .71, .3, .16); for (let i = 0; i < 5; i++) g.sph(.13, 0xa8966b, { x: s * (.45 + i * .17), z: 1.0, y: .12, sx: 1.2, sy: .65 }); }
    if (T >= 2) { g.box(1.15, .6, .95, A, { y: .9 }).box(1.28, .09, 1.08, B, { y: 1.46 }); for (const s of [-1, 0, 1]) win(s * .34, 1.1, .485, .22, .18); }
    if (T >= 3) { g.box(.7, .5, .6, A, { y: 1.55 }).box(.82, .08, .72, C, { y: 2.02, glow: .15 }); win(0, 1.7, .31, .5, .18); }
    if (T >= 4) for (const s of [-1, 1]) g.cyl(.16, .2, 1.7, B, { x: s * .95, z: -.6 }).cyl(.22, .16, .16, A, { x: s * .95, z: -.6, y: 1.7 }).cyl(.12, .12, .08, C, { x: s * .95, z: -.6, y: 1.86, glow: 2 });
    const y = [.9, 1.55, 2.1, 2.1][T - 1]; g.cyl(.025, .03, .9, STEEL, { x: -.3, y, z: -.2 }).box(.42, .24, .02, 0xd8472b, { x: -.09, y: y + .6, z: -.2 }).box(.1, .1, .03, BONE, { x: -.1, y: y + .67, z: -.2 });
  } else if (k === "scrap") {
    slab(1.7, 1.5); for (let i = 0; i < 6 + T * 4; i++) { const a = i * 2.4, R = .1 + (i % 5) * .11; g.box(.24, .12, .2, [0x9c5a36, 0x6a7074, 0x8a8f55, 0xb5452e, 0x4b5256][i % 5], { x: -.35 + Math.cos(a) * R, z: .2 + Math.sin(a) * R, y: .05 + (i % 4) * .1 * (1 - R), ry: a, rz: .3 }); }
    g.box(.6, .5, .55, A, { x: .45, z: -.35, y: .07 }).box(.7, .07, .65, B, { x: .45, z: -.35, y: .56 }); win(.45, .25, -.06); g.cyl(.07, .09, .45 + T * .12, 0x7d4a36, { x: .62, z: -.5, y: .6 }); o.smoke = [.62, 1.05 + T * .12, -.5];
    g.cyl(.07, .1, 1.1 + T * .1, 0xd8a52b, { x: -.6, z: -.45 }); sp.box(1.1, .08, .1, 0xd8a52b, { x: .3 }).box(.2, .16, .16, A, { x: -.25 }).cyl(.01, .01, .35, DARK, { x: .75, y: -.35 }).cyl(.13, .09, .08, STEEL, { x: .75, y: -.42 }); spinAt = [-.6, 1.12 + T * .1, -.45]; o.sway = 1;
  } else if (k === "depot") {
    slab(1.6, 1.5); g.box(1.3, .5 + T * .06, 1.1, A, { y: .07 }).cyl(.56, .56, 1.12, B, { rx: HP, y: .56 + T * .06, c: 1, n: 14, sz: .62 }).box(.6, .42, .04, DARK, { z: .56, y: .07 }).box(.6, .06, .05, 0xd8a52b, { z: .565, y: .49 }); win(0, .7 + T * .05, .57, .2, .1);
    for (let i = 0; i < T * 2; i++) g.box(.24, .22, .24, [WOOD, 0x8a6a42][i % 2], { x: .82 - (i % 2) * .06, z: .45 - (i % 3) * .3, y: .05 + Math.floor(i / 3) * .22, ry: i * .2 });
  } else if (k === "armory") {
    slab(1.6, 1.4); g.box(1.2, .55, 1, 0x5a5f58, { y: .07 }).prism(1.36, .3, 1.12, A, { y: .6 }).box(.4, .4, .05, 0x4a2f22, { z: .5, y: .07 }).box(.1, .3, .02, 0xd8472b, { z: .54, x: .4, y: .2 }).box(.1, .3, .02, 0xd8472b, { z: .54, x: -.4, y: .2 });
    for (let i = 0; i < T; i++) g.cyl(.05, .05, .32, BRASS, { x: -.72, z: .4 - i * .14, y: .06 }).cone(.05, .1, 0xb5452e, { x: -.72, z: .4 - i * .14, y: .38 }); g.box(.34, .16, .2, A, { x: .5, y: .82, z: 0 }).cyl(.03, .035, .5, DARK, { x: .78, y: .95, rz: -HP + .15, c: 1 }); win(0, .68, .565, .2, .12);
  } else if (k === "chips") {
    slab(1.5, 1.4); g.box(1.1, .6, .95, 0xc4ccc8, { y: .07 }).box(1.16, .12, 1.0, A, { y: .45 }).box(1.0, .05, .85, B, { y: .67 }); for (let i = -2; i < 3; i++) g.box(.1, .3, .02, i % 2 ? 0x3fe0ff : 0x7dff9a, { x: i * .2, z: .48, y: .13, glow: 1.3, b: 0 });
    for (let i = 0; i < T; i++) g.box(.34, .03, .3, 0x24427a, { x: -.35 + (i % 2) * .7, z: -.22 + Math.floor(i / 2) * .45, y: .82, rx: .4 }).cyl(.02, .02, .12, STEEL, { x: -.35 + (i % 2) * .7, z: -.22 + Math.floor(i / 2) * .45, y: .71 });
  } else if (k === "gen") {
    slab(1.4, 1.3); g.box(.9, .45, .6, 0xd8a52b, { y: .1 }).box(.95, .06, .65, DARK, { y: .53 }); for (let i = 0; i < 4; i++) g.box(.05, .28, .62, DARK, { x: -.3 + i * .12, y: .16 }); for (let i = 0; i < T; i++) g.cyl(.14, .14, .5, 0x7dff9a, { x: -.42 + i * .27, z: -.45, y: .12, glow: .8 }).cyl(.16, .16, .06, STEEL, { x: -.42 + i * .27, z: -.45, y: .6 }).cyl(.16, .16, .06, STEEL, { x: -.42 + i * .27, z: -.45, y: .07 });
    g.cyl(.04, .05, .5, STEEL, { x: .35, y: .55 }); o.smoke = [.35, 1.1, 0]; sp.cyl(.2, .2, .03, STEEL, { rz: HP, c: 1 }); for (let i = 0; i < 4; i++) sp.box(.03, .34, .08, DARK, { rx: i * .785, c: 1 }); spinAt = [.47, .33, 0]; o.spinAxis = "x"; o.spinV = 7;
  } else if (k === "clinic") {
    slab(1.6, 1.4); g.box(1.2, .5 + T * .05, .95, 0xdcd8c8, { y: .07 }).box(1.3, .08, 1.05, A, { y: .55 + T * .05 }).box(.3, .36, .04, 0x7fb8c8, { z: .48, y: .07 }).box(.34, .1, .03, 0xe0402e, { z: .49, y: .5, glow: 1 }).box(.1, .34, .03, 0xe0402e, { z: .492, y: .38, glow: 1 }); win(-.38, .28, .48); win(.38, .28, .48);
    if (T >= 2) g.box(.6, .3, .6, 0xdcd8c8, { y: .7, x: -.25 }).box(.68, .06, .68, A, { y: 1, x: -.25 }); if (T >= 3) g.cyl(.42, .42, .05, 0x5a5f58, { x: .35, y: .73, n: 18 }).box(.25, .02, .06, BONE, { x: .35, y: .775 }); g.prism(.45, .3, .5, 0xeae6d8, { x: .75, z: .45, y: .05 });
  } else if (k === "radar") {
    slab(1.4, 1.3); g.box(.7, .4, .7, A, { y: .07 }).box(.78, .06, .78, B, { y: .45 }); win(0, .2, .36, .34, .12); const h = .5 + T * .22; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.cyl(.02, .03, h, STEEL, { x: a * .16, z: b * .16, y: .5 }); for (let i = 0; i < 1 + T; i++) g.box(.36, .02, .36, STEEL, { y: .6 + i * .22, b: 0 }); g.sph(.045, 0xff3b1f, { x: .16, z: .16, y: .55 + h, glow: 3 });
    const R = .3 + T * .05; sp.cyl(R, .08, .16, 0xdcdcd0, { rz: -1.1, x: .12, y: .12, n: 16 }).cyl(.01, .01, .3, STEEL, { rz: -1.1, x: .22, y: .2 }).sph(.04, C, { x: .36, y: .3, glow: 2.5 }).cyl(.05, .06, .12, B); spinAt = [0, .5 + h, 0]; o.spinV = .9;
  } else if (k === "quarters") {
    slab(1.8, 1.5); for (let i = 0; i < 1 + T; i++) { const x = -.45 + (i % 2) * .85, z = -.35 + Math.floor(i / 2) * .62, y = i > 3 ? .5 : .07; g.at(x, y, z, 0, (q) => { q.box(.76, .4, .48, [0x7a8a6a, 0x9c5a36, 0x4f7480, 0xa08a4a, 0x7a8a6a][i], { b: .015 }).box(.8, .04, .52, DARK, { y: .4 }).box(.14, .28, .02, 0x33281f, { x: .22, z: .245 }).box(.2, .13, .02, 0xffc565, { x: -.15, y: .16, z: .245, glow: 1.4, b: 0 }); }); }
    g.cyl(.12, .1, .1, STEEL, { x: .75, z: .6, y: .06 }).cone(.08, .18, 0xff8a2b, { x: .75, z: .6, y: .14, glow: 2 }); o.fire = [.75, .3, .6];
  }
  root.add(g.mesh()); if (spinAt) { const m = sp.mesh(); m.position.set(...spinAt); root.add(m); o.spin = m; } return o;
}
export function plotModel() { const g = new Build(0); g.box(1.5, .04, 1.3, 0x6b5a42, { b: .015 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.cyl(.02, .025, .3, WOOD, { x: a * .68, z: b * .58 }); for (const s of [-1, 1]) g.box(1.36, .025, .01, 0xd8a52b, { z: s * .58, y: .24, b: 0 }).box(.01, .025, 1.16, 0xd8a52b, { x: s * .68, y: .24, b: 0 }); return g.mesh(); }
export function fence(w, d) {
  const g = new Build(.4), post = (x, z) => g.box(.12, .78, .12, STEEL, { x, z }), wall = (x, z, L, ry) => { const c = [0x6f5a45, 0x7b5535, 0x5a6166, 0x8a4a2a][Math.abs(Math.round(x * 3 + z * 7)) % 4]; g.box(L, .58, .07, c, { x, z, ry }).box(L, .05, .1, STEEL, { x, z, ry, y: .4 }).cyl(.015, .015, L, 0xb8b8b0, { x, z, y: .7, rz: HP, ry, c: 1, n: 5 }); };
  for (let x = -w; x <= w + .01; x += 1) for (const s of [-1, 1]) { post(x, s * d); if (x < w && !(s === 1 && Math.abs(x + .5) < 1)) wall(x + .5, s * d, .98, 0); }
  for (let z = -d; z <= d + .01; z += 1) for (const s of [-1, 1]) { post(s * w, z); if (z < d) wall(s * w, z + .5, .98, HP); }
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.cyl(.03, .04, 1.5, WOOD, { x: a * w + p * .25, z: b * d + q * .25 }); g.box(.8, .07, .8, WOOD, { x: a * w, z: b * d, y: 1.45 }).prism(.95, .3, .95, 0x5c3a30, { x: a * w, z: b * d, y: 2.05 }); for (const [p, q] of [[-1, -1], [1, 1]]) g.cyl(.02, .02, .55, WOOD, { x: a * w + p * .34, z: b * d + q * .34, y: 1.5 }); g.box(.1, .1, .1, 0xfff0b8, { x: a * w, z: b * d, y: 1.8, glow: 2.5 }); }
  return g.mesh();
}
export function survivorParts() { const mk = (f) => { const b = new Build(0); f(b); return b.geo(); }; return { body: mk((g) => g.box(.11, .2, .18, 0xffffff, { y: .17, b: .03 }).box(.1, .17, .07, 0x3a4048, { z: .045 }).box(.1, .17, .07, 0x3a4048, { z: -.045 }).box(.12, .12, .12, 0xe0ac7e, { y: .39, b: .035 }).box(.13, .06, .13, 0xd8a52b, { y: .47, b: .025 })) }; }
export { HP, tree, house, tower_ as skyscraper, container };
