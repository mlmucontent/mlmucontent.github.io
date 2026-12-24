// Bojová scéna: kreslí Sim, spracúva dotyky a HUD v boji.
import { THREE, E, makeScene, setScene, Rig, Particles, Beams, Decals, Bars, Build, MAT, rand, project, disposeScene, rim, V } from "./engine.js";
import { towerModel, enemyParts, groundMesh, obstacles, surround, gateModel, SKY, HP } from "./models.js";
import { Sim, SKILLS } from "./sim.js";
import { TOWERS, TKEYS, ENEMIES, COLS, ROWS, towerStats, BIOMES } from "./data.js";
import { S, battleOpts, unlocked, track } from "./state.js";
import { T, L, fmt } from "./i18n.js"; import { ico, thumb } from "./icons.js"; import { sfx, audio } from "./audio.js";

const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), e1 = new THREE.Euler(), c1 = new THREE.Color(), ONE = V(1, 1, 1);
const $ = (s, r = document) => r.querySelector(s);

export class Battle {
  constructor(map, o, done) {
    this.map = map; this.done = done; this.sim = new Sim({ map, ...battleOpts(), seed: map.id === "endless" ? o.seed : 1, ...o }); this.speed = 1; this.paused = false; this.acc = 0; this.pick = null; this.sel = null; this.aim = false; this.towers = new Map(); this.shots = new Map(); this.corpses = []; this.rings = []; this.t = 0;
    const sky = SKY[map.biome], s = this.scene = makeScene({ ...sky, area: 10.5 }); this.biome = map.biome; const seed = map.id === "endless" ? 30 : map.id;
    s.add(groundMesh(map.paths, map.biome, seed, E.quality < 2 || E.w < 800), obstacles(this.sim.blocked, map.biome, seed), surround(map.paths, map.biome, seed));
    this.gates = []; for (const p of this.sim.paths.slice(0, 1)) { const a = this.sim.at(0, p.len - .15), g = gateModel(S.skin); g.position.set(a.x + a.dx * .1, 0, a.y + a.dy * .1); g.rotation.y = -Math.atan2(a.dy, a.dx); s.add(g); this.gate = g; }
    this.pt = new Particles(); this.bm = new Beams(); this.dc = new Decals(); this.bars = new Bars(); s.add(this.pt.mesh, this.bm.mesh, this.dc.mesh, this.bars.mesh);
    // nepriatelia
    this.inst = {}; for (const k in ENEMIES) { const P = enemyParts(k), cap = k === "boss" ? 12 : k === "crawler" ? 220 : 150; this.inst[k] = { cap, n: 0, parts: Object.entries(P).map(([n, p]) => { const im = new THREE.InstancedMesh(p.geo, MAT, cap); im.castShadow = true; im.frustumCulled = false; im.count = 0; im.setColorAt(0, c1.set(0xffffff)); s.add(im); return { n, j: p.j, im }; }) }; }
    // políčka na stavbu
    const cells = []; for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (this.sim.canBuild(x, y)) cells.push([x, y]); this.cells = cells;
    const pg = new THREE.PlaneGeometry(.88, .88).rotateX(-HP); this.pads = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: 0xb8f04a, transparent: true, opacity: .3, depthWrite: false }), cells.length); this.pads.visible = false; this.pads.frustumCulled = false; s.add(this.pads); this.syncPads();
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.97, 1, 64).rotateX(-HP), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .85, depthWrite: false })); this.disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-HP), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, depthWrite: false })); this.ring.position.y = .05; this.disc.position.y = .045; this.ring.visible = this.disc.visible = false; s.add(this.ring, this.disc);
    // šípky, odkiaľ prídu
    this.arrows = new THREE.InstancedMesh(new THREE.ConeGeometry(.13, .3, 3).rotateZ(-HP).scale(1, .2, 1), new THREE.MeshBasicMaterial({ color: 0xff5a2b, transparent: true, opacity: .9 }), 40); this.arrows.frustumCulled = false; s.add(this.arrows);
    this.shotGeo = { cannon: new Build(0).sph(.08, 0x2a2a2c).sph(.05, 0xff8a2b, { y: .05, glow: 2 }).geo(), bow: new Build(0).box(.42, .025, .025, 0xe9dfc4, { b: 0, c: 1 }).cone(.035, .1, 0xdfe6e8, { x: .22, rz: -HP, c: 1, n: 5 }).box(.09, .07, .01, 0xd8472b, { x: -.19, b: 0, c: 1 }).geo(), rocket: new Build(0).cyl(.035, .035, .2, 0xdcdcd0, { rz: -HP, c: 1, n: 8 }).cone(.035, .08, 0xe5533a, { x: .14, rz: -HP, c: 1, n: 8 }).box(.06, .1, .01, 0xe5533a, { x: -.09, b: 0, c: 1 }).geo() };
    this.jet = new Build(0).box(.9, .1, .12, 0x6a7478, { b: .04 }).cone(.06, .3, 0x4a5256, { x: .58, y: .05, rz: -HP, c: 1 }).box(.3, .02, 1.1, 0x7d878a, { x: -.05, y: .04 }).box(.16, .02, .5, 0x7d878a, { x: -.4, y: .06 }).box(.16, .2, .02, 0xd8472b, { x: -.4, y: .08 }).sph(.05, 0xffa040, { x: -.47, y: .05, glow: 4 }).mesh(); this.jet.scale.setScalar(2); this.jet.visible = false; s.add(this.jet);
    if (map.biome === 2) for (let i = 0; i < 9; i++) this.dc.add(rand(-1, 15), rand(-1, 9), rand(1.2, 2.4), [0xff9a4a, 0x4a8aff, 0xff4fc3][i % 3], .3, 1, .8);
    this.rig = new Rig({ center: [7, 0, 4], points: [] }); setScene(s); rim.value.copy(s.userData.rim); this.hud(); this.layout(); audio.tense = 1; this.warm();
  }
  warm() { E.r.compile(this.scene, E.cam); }
  layout() {
    const port = E.h > E.w * 1.05, r = this.rig; r.yaw = port ? HP : 0; r.pitch = port ? 1.02 : .98; r.points = [[-.7, 0, -.7], [15, 0, -.7], [-.7, 0, 8.7], [15, 0, 8.7], [15, .9, 4], [7, .6, -.7]];
    const bar = $("#hud .cards")?.getBoundingClientRect(); r.inset = { t: port ? 76 : 58, b: bar ? Math.max(70, E.h - bar.top + 4) : 110, l: port ? 4 : 60, r: port ? 4 : 60 }; r.fit(); r.zoom = r.cz = 1;
  }
  /* ---------- HUD ---------- */
  hud() {
    const el = this.el = document.createElement("div"); el.id = "hud"; const w = this.sim;
    el.innerHTML = `<div class="top"><div class="pill lives">${ico("heart", 20)}<b></b></div><div class="pill parts">${ico("parts", 20)}<b></b></div><div class="pill wave">${ico("skull", 18)}<b></b></div><span class="sp"></span><button class="ib" data-a="speed" aria-label="${T("Rýchlosť", "Speed")}">1×</button><button class="ib" data-a="pause" aria-label="${T("Pauza", "Pause")}">${ico("pause", 18)}</button></div>
      <div class="next"></div><div class="skills">${Object.keys(SKILLS).map((k) => `<button class="skill ${k}" data-s="${k}" aria-label="${L(SKILLS[k].name)}">${ico(k, 26)}<i></i><span></span></button>`).join("")}</div><div class="msg" role="status"></div><div class="info"></div><div class="cards">${TKEYS.filter(unlocked).map((k) => `<button class="card" data-t="${k}"><img src="${thumb("t", k, 2, -1, S.skin)}" alt="" draggable="false"><em>${L(TOWERS[k].name)}</em><b>${ico("parts", 13)}${TOWERS[k].cost}</b></button>`).join("")}</div>`;
    document.body.append(el); el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.t) this.choose(d.t); else if (d.s) this.useSkill(d.s); else if (d.a) this.act(d.a, b); }); this.refs = { lives: $(".lives b", el), parts: $(".parts b", el), wave: $(".wave b", el), next: $(".next", el), msg: $(".msg", el), info: $(".info", el) }; this.nextUI();
    if (!S.tut && this.map.id === 0) this.tut = 0, this.say(T("Vyber guľomet dole", "Pick the machine gun below"), 1e9);
  }
  say(t, ms = 1800, cls = "") { const m = this.refs.msg; m.textContent = t; m.className = "msg on " + cls; clearTimeout(this.mt); if (ms < 1e8) this.mt = setTimeout(() => { m.className = "msg"; }, ms); }
  nextUI() {
    const s = this.sim, n = this.refs.next; if (s.wave >= s.waves) { n.innerHTML = ""; n.className = "next off"; return; } n.className = "next" + (s.wave ? "" : " first");
    n.innerHTML = `<div class="prev">${s.preview.map((p) => `<span class="${p.k === "boss" ? "boss" : ""}" title="${L(ENEMIES[p.k].name)}"><img src="${thumb("e", p.k)}" alt="${L(ENEMIES[p.k].name)}">${p.n}</span>`).join("")}</div><button class="go" data-a="wave">${ico("play", 16)}<span>${s.wave ? T("Ďalšia vlna", "Next wave") : T("Spustiť", "Start")}</span></button>`;
  }
  act(a, b) {
    const s = this.sim, t = this.sel; sfx("click");
    if (a === "speed") { this.speed = this.speed % 3 + 1; b.textContent = this.speed + "×"; }
    if (a === "pause") this.onPause?.();
    if (a === "wave") { if (s.wave === 0 || s.rest < 1e7 || !s.queue.length) s.callWave(); else this.say(T("Vlna ešte prichádza", "Wave still arriving"), 900); if (this.tut === 2) { this.tut = 3; S.tut = 1; this.say(T("Zabíjaj, zarábaj, stavaj ďalej!", "Kill, earn, keep building!"), 3500); } }
    if (!t) return;
    if (a === "mode") { t.mode = (t.mode + 1) % 4; this.infoUI(); }
    if (a === "sell") { s.sell(t); this.select(null); sfx("coin"); }
    if (a === "up" || a === "s0" || a === "s1") { const sp = a === "up" ? -1 : +a[1]; if (s.upgrade(t, sp)) { sfx("up"); if (sp >= 0) track("spec"); } else { sfx("no"); this.say(T("Málo súčiastok", "Not enough parts"), 900); } this.infoUI(); }
    if (a === "x") this.select(null);
  }
  choose(k) {
    this.aim = false; this.select(null); if (this.tile) { const [x, y] = this.tile; this.tile = null; if (this.sim.canBuild(x, y)) { this.place(k, x, y); return; } }
    this.pick = this.pick === k ? null : k; sfx("click"); this.cardsUI(); this.pads.visible = !!this.pick; this.showTowerInfo(this.pick); if (this.tut === 0 && this.pick) { this.tut = 1; this.say(T("Ťukni na zelené políčko pri ceste", "Tap a green tile by the road"), 1e9); }
  }
  showTowerInfo(k) { const i = this.refs.info; if (!k) { i.className = "info"; return; } const st = towerStats(k, 1, -1, S.tw[k] || 0, 1); i.className = "info on mini"; i.innerHTML = `<b>${L(TOWERS[k].name)}</b><p>${L(TOWERS[k].desc)}</p>`; }
  cardsUI() { this.el.querySelectorAll(".card").forEach((c) => c.classList.toggle("on", c.dataset.t === this.pick)); }
  place(k, x, y) {
    if (this.sim.parts < TOWERS[k].cost) { sfx("no"); this.say(T("Málo súčiastok", "Not enough parts"), 900); return false; } if (!this.sim.build(k, x, y)) return false; sfx("build"); track("build"); this.syncPads();
    if (this.sim.parts < TOWERS[k].cost) { this.pick = null; this.pads.visible = false; this.cardsUI(); this.showTowerInfo(null); } this.showRing(null); if (this.tut === 1) { this.tut = 2; this.say(T("Teraz spusti vlnu", "Now start the wave"), 1e9); } return true;
  }
  useSkill(k) { if (this.sim.cd[k] > 0) { sfx("no"); return; } if (SKILLS[k].aim) { this.aim = !this.aim; this.pick = null; this.pads.visible = false; this.cardsUI(); this.select(null); if (this.aim) this.say(T("Ťukni, kam má dopadnúť nálet", "Tap where the airstrike lands"), 4000); return; } if (this.sim.skill(k)) { sfx(k); track("skill"); } }
  tap(sx, sy) {
    if (this.sim.over || this.paused) return; const p = this.rig.pick(sx, sy, .1), x = Math.round(p.x), y = Math.round(p.z);
    if (this.aim) { this.aim = false; if (this.sim.skill("strike", p.x, p.z)) { track("skill"); sfx("siren"); this.say("", 1); } return; }
    let hit = this.sim.tw.find((t) => t.x === x && t.y === y); if (!hit) { const q = this.rig.pick(sx, sy, .55); hit = this.sim.tw.find((t) => t.x === Math.round(q.x) && t.y === Math.round(q.z)); if (this.pick && this.sim.canBuild(x, y)) hit = null; }
    if (hit) { this.pick = null; this.pads.visible = false; this.cardsUI(); this.select(hit); sfx("click"); return; }
    if (this.pick) { if (this.sim.canBuild(x, y)) this.place(this.pick, x, y); else if (this.sel) this.select(null); else { this.say(T("Tu sa stavať nedá", "Can't build here"), 800); sfx("no"); } return; }
    this.select(null); if (this.sim.canBuild(x, y)) { this.tile = [x, y]; this.showRing({ x, y, r: .5 }); this.say(T("Vyber vežu dole", "Pick a tower below"), 1500); }
  }
  hover(sx, sy) { if (!this.pick) return; const p = this.rig.pick(sx, sy, .1), x = Math.round(p.x), y = Math.round(p.z); this.showRing(this.sim.canBuild(x, y) ? { x, y, r: towerStats(this.pick).range } : null); }
  showRing(o) { this.ring.visible = this.disc.visible = !!o; if (o) for (const m of [this.ring, this.disc]) { m.position.x = o.x; m.position.z = o.y; m.scale.set(o.r, 1, o.r); } }
  select(t) { this.sel = t; this.tile = null; this.showRing(t ? { x: t.x, y: t.y, r: t.st.range } : null); if (t) this.infoUI(); else this.refs.info.className = "info"; }
  infoUI() {
    const t = this.sel, s = this.sim, d = TOWERS[t.k], c = s.upCost(t), i = this.refs.info, dps = (t.st.dmg * t.st.rate * t.st.multi) * (t.st.ramp || 1), modes = [T("Prvý", "First"), T("Najsilnejší", "Strongest"), T("Najbližší", "Closest"), T("Posledný", "Last")];
    this.showRing({ x: t.x, y: t.y, r: t.st.range }); i.className = "info on"; const bt = (a, title, sub) => `<button class="btn upb" data-a="${a}" data-c="${c}"><span>${title}<small>${sub}</small></span><b>${ico("parts", 14)}${c}</b></button>`;
    i.innerHTML = `<header><b>${L(d.name)} <span class="lv">${t.spec >= 0 ? L(d.spec[t.spec].name) : T("úr. ", "lv. ") + t.lv}</span></b><button class="ib s" data-a="x" aria-label="${T("Zavrieť", "Close")}">${ico("close", 14)}</button></header><p class="st">${T("Poškodenie", "Damage")} <b>${fmt(dps)}/s</b> · ${T("Dosah", "Range")} <b>${t.st.range.toFixed(1)}</b> · ${T("Spolu", "Dealt")} <b>${fmt(t.dealt)}</b></p><div class="row">${t.lv < 3 ? bt("up", T("Vylepšiť", "Upgrade"), "+" + (t.lv === 1 ? 65 : 64) + " % " + T("poškodenia", "damage")) : t.lv === 3 ? d.spec.map((x, j) => bt("s" + j, L(x.name), L(x.d))).join("") : ""}</div><div class="row">${d.aoe ? "" : `<button class="btn alt" data-a="mode">${ico("aim", 16)} ${modes[t.mode]}</button>`}<button class="btn alt" data-a="sell">${ico("sell", 16)} <span class="sv">${s.sellValue(t)}</span></button></div>`;
  }
  syncPads() { let n = 0; for (const [x, y] of this.cells) if (this.sim.canBuild(x, y)) { m1.makeTranslation(x, .035, y); this.pads.setMatrixAt(n++, m1); } this.pads.count = n; this.pads.instanceMatrix.needsUpdate = true; }
  /* ---------- UDALOSTI ---------- */
  muzzle(t, up = 0) { const v = this.towers.get(t.id); if (!v) return [t.x, .5, t.y]; const [f, h] = v.m.muzzle; return [t.x + Math.cos(t.ang) * f, h + up, t.y + Math.sin(t.ang) * f]; }
  makeTower(t) { const old = this.towers.get(t.id), m = towerModel(t.k, t.lv, t.spec, S.skin); m.root.position.set(t.x, 0, t.y); m.head.rotation.y = -t.ang; if (old) { this.scene.remove(old.m.root); disposeScene(old.m.root); } this.scene.add(m.root); this.towers.set(t.id, { m, t, pop: .35, kick: 0, a: t.ang, sc: m.root.scale.x }); this.pt.burst(12, () => ({ x: t.x + rand(-.3, .3), y: .1, z: t.y + rand(-.3, .3), vx: rand(-1, 1), vy: rand(.3, 1), vz: rand(-1, 1), s: .12, g: .3, life: rand(.4, .7), c: 0xb8a888, a: .5, drag: 3 })); }
  explosion(x, z, r) {
    const p = this.pt; this.dc.add(x, z, r * .75, 0x0c0a08, .55); this.rig.shake = Math.min(1, this.rig.shake + r * .22); p.emit({ x, y: .3, z, s: r * 1.5, life: .22, c: 0xffb050, i: 2.4, add: 1 });
    p.burst(12, () => ({ x, y: .2, z, vx: rand(-2, 2) * r, vy: rand(.5, 2.6), vz: rand(-2, 2) * r, s: rand(.15, .3) * r, g: .3, life: rand(.25, .5), c: [0xff7a20, 0xffb040, 0xff4a10][Math.floor(rand(3))], i: 1.8, add: 1, drag: 3 }));
    p.burst(8, () => ({ x: x + rand(-.3, .3), y: .3, z: z + rand(-.3, .3), vx: rand(-.6, .6), vy: rand(.5, 1.3), vz: rand(-.6, .6), s: .2 * r, g: .5, life: rand(.7, 1.3), c: 0x3a332e, a: .5, drag: 1.5 })); p.burst(8, () => ({ x, y: .2, z, vx: rand(-4, 4), vy: rand(2, 4.5), vz: rand(-4, 4), s: .035, life: rand(.4, .8), c: 0xffd080, i: 3, add: 1, grav: 9 }));
  }
  events() {
    const p = this.pt, b = this.bm;
    for (const e of this.sim.ev) switch (e.t) {
      case "build": case "up": this.makeTower(e.tw); break;
      case "sell": { const v = this.towers.get(e.tw.id); if (v) { this.scene.remove(v.m.root); disposeScene(v.m.root); this.towers.delete(e.tw.id); } this.syncPads(); break; }
      case "wave": sfx("wave"); this.nextUI(); this.say(e.boss ? T("BEHEMOT PRICHÁDZA", "BEHEMOTH INCOMING") : T("Vlna ", "Wave ") + e.n, e.boss ? 2600 : 1300, e.boss ? "boss" : "big"); this.arrows.visible = false; break;
      case "early": this.say(`+${e.n} ${T("za odvahu", "for bravery")}`, 1000); break;
      case "clear": if (this.sim.wave < this.sim.waves) this.say(`${T("Vlna odrazená", "Wave cleared")} +${e.b}`, 1200); break;
      case "bullet": { const [x, y, z] = this.muzzle(e.tw), v = this.towers.get(e.tw.id); if (v) v.kick = 1; b.add(x, y, z, e.x + rand(-.05, .05), .32, e.y + rand(-.05, .05), .022, 0xffd070, 3.5, .05); p.emit({ x, y, z, s: .16, life: .05, c: 0xffc050, i: 2.4, add: 1 }); if (Math.random() < .4) p.emit({ x: e.x, y: .3, z: e.y, vx: rand(-1, 1), vy: rand(.5, 1.5), vz: rand(-1, 1), s: .05, life: .35, c: 0x8a1010, grav: 6, a: .9 }); sfx("gun"); break; }
      case "shoot": { const v = this.towers.get(e.tw.id); if (v) v.kick = 1; const [x, y, z] = this.muzzle(e.tw); sfx(e.tw.k); if (e.tw.k === "cannon") { p.emit({ x, y, z, s: .4, life: .1, c: 0xffa040, i: 2.4, add: 1 }); p.burst(5, () => ({ x, y, z, vx: Math.cos(e.tw.ang) * rand(.5, 1.5) + rand(-.3, .3), vy: rand(.2, .7), vz: Math.sin(e.tw.ang) * rand(.5, 1.5) + rand(-.3, .3), s: .1, g: .3, life: .6, c: 0x9a9080, a: .45, drag: 2.5 })); } break; }
      case "stab": p.burst(3, () => ({ x: e.x, y: .35, z: e.y, vx: rand(-1, 1), vy: rand(.5, 1.6), vz: rand(-1, 1), s: .055, life: .4, c: 0x8a1010, grav: 6 })); break;
      case "boom": this.explosion(e.x, e.y, e.r); sfx("boom"); break;
      case "aoe": { const t = e.tw, c = t.k === "cryo"; sfx(c ? "cryo" : "saw"); const v = this.towers.get(t.id); if (c) { this.rings.push({ x: t.x, y: t.y, r: t.st.range, t: 0 }); if (v) v.kick = 1; p.burst(12, () => { const a = rand(6.28); return { x: t.x + Math.cos(a) * .3, y: .5, z: t.y + Math.sin(a) * .3, vx: Math.cos(a) * t.st.range * 1.8, vy: -.4, vz: Math.sin(a) * t.st.range * 1.8, s: .11, g: .1, life: .5, c: 0x9fe8ff, i: 1.1, add: 1, drag: 1.5 }; }); } else { if (v) v.hot = .2; const a = rand(6.28); p.emit({ x: t.x + Math.cos(a) * .5, y: .4, z: t.y + Math.sin(a) * .5, vx: rand(-2, 2), vy: rand(.5, 2), vz: rand(-2, 2), s: .05, life: .35, c: Math.random() < .6 ? 0x9a1212 : 0xffd080, i: 1.2, grav: 7 }); } break; }
      case "flame": { const t = e.tw, [x, y, z] = this.muzzle(t); sfx("flame"); const n = E.quality ? 3 : 1; for (let i = 0; i < n; i++) { const a = t.ang + rand(-.3, .3), s = t.st.range * rand(1.8, 2.6); p.emit({ x, y, z, vx: Math.cos(a) * s, vy: rand(-.1, .5), vz: Math.sin(a) * s, s: .07, g: .55, life: rand(.32, .46), c: [0xff6a10, 0xffa030, 0xff3a08][i % 3], i: 1.5, add: 1, a: .75 }); } break; }
      case "zap": { let [x, y, z] = this.muzzle(e.tw); sfx("zap"); for (const [a, c] of e.pts) { b.zap(x, y, z, a, .35, c, .03, 0xa890ff); p.emit({ x: a, y: .35, z: c, s: .3, life: .12, c: 0xb0a0ff, i: 1.8, add: 1 }); x = a; y = .35; z = c; } break; }
      case "rail": { const t = e.tw, [x, y, z] = this.muzzle(t), X = x + Math.cos(t.ang) * 16, Z = z + Math.sin(t.ang) * 16, v = this.towers.get(t.id); if (v) v.kick = 2; b.add(x, y, z, X, .3, Z, .1, 0x59e0ff, 3, .3); b.add(x, y, z, X, .3, Z, .035, 0xffffff, 6, .22); for (let i = 0; i < 14; i++) { const k = i / 14 * 7; p.emit({ x: x + Math.cos(t.ang) * k, y, z: z + Math.sin(t.ang) * k, vx: rand(-.3, .3), vy: rand(0, .4), vz: rand(-.3, .3), s: .08, g: .1, life: .6, c: 0x59e0ff, i: 1.4, add: 1 }); } this.rig.shake = Math.min(1, this.rig.shake + .25); sfx("rail"); break; }
      case "die": { const z = e.e; this.corpses.push({ ...z, t: 0, fall: Math.random() < .5 ? 1 : -1, h: z.h ?? 0 }); if (this.corpses.length > 60) this.corpses.shift(); sfx("die"); const c = z.def.burst ? 0xa8d838 : 0x7a0f0f, y = z.def.fly ? .75 : .3; p.burst(z.def.boss ? 50 : 9, () => ({ x: z.x, y, z: z.y, vx: rand(-1.6, 1.6), vy: rand(.6, 2.6), vz: rand(-1.6, 1.6), s: rand(.04, .1) * z.def.size, life: rand(.4, .8), c, grav: 7, a: .95 })); if (Math.random() < .7) this.dc.add(z.x, z.y, rand(.22, .4) * z.def.size, z.def.burst ? 0x5a7a14 : 0x3d0806, .75); if (z.def.boss) { this.rig.shake = 1; this.explosion(z.x, z.y, 1.4); sfx("boom"); this.say(`+${e.pay}`, 1500, "big"); } break; }
      case "burst": this.dc.add(e.x, e.y, 1, 0x6a8a18, .7); p.burst(24, () => { const a = rand(6.28), s = rand(1, 3.4); return { x: e.x, y: .3, z: e.y, vx: Math.cos(a) * s, vy: rand(.3, 1), vz: Math.sin(a) * s, s: .14, g: .35, life: rand(.5, 1), c: 0xa8d838, a: .5, drag: 2.5 }; }); break;
      case "leak": sfx("leak"); this.rig.shake = Math.min(1, this.rig.shake + .5); this.el.classList.remove("hurt"); void this.el.offsetWidth; this.el.classList.add("hurt"); break;
      case "strike": this.jetT = 0; this.jetP = [e.x, e.y]; this.jet.visible = true; this.dc.add(e.x, e.y, 1.7, 0xff2a10, .5, 1, 1.4); break;
      case "freeze": for (let i = 0; i < 70; i++) p.emit({ x: rand(-1, 15), y: rand(.3, 2), z: rand(-1, 9), vx: rand(-.5, .5), vy: rand(-1, 0), vz: rand(-.5, .5), s: rand(.1, .4), g: .3, life: rand(.6, 1.4), c: 0xaeeaff, i: .8, add: 1, a: .5 }); break;
      case "over": audio.tense = 0; sfx(e.win ? "win" : "lose"); this.pads.visible = false; this.select(null); if (e.win) for (let i = 0; i < 80; i++) p.emit({ t: 0, x: this.gate.position.x + rand(-3, 1), y: rand(1, 3), z: this.gate.position.z + rand(-3, 3), vx: rand(-1, 1), vy: rand(0, 2), vz: rand(-1, 1), s: .08, life: rand(1, 2.4), c: [0xff5a2b, 0xb8f04a, 0xffd257, 0x59e0ff][i % 4], grav: 2, drag: 1 }); setTimeout(() => this.done(this.sim), 1300); break;
    }
    this.sim.ev.length = 0;
  }
  /* ---------- KRESLENIE ZOMBÍKOV ---------- */
  drawEnemy(e, dt, dead) {
    const I = this.inst[e.k]; if (I.n >= I.cap) return; const d = e.def, want = Math.atan2(e.dy, e.dx); if (e.h === undefined) e.h = want; if (!dead) { let da = want - e.h; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; e.h += da * Math.min(1, dt * 9); }
    const w = e.d * (d.boss || e.k === "brute" ? 5.5 : 8.5) / Math.sqrt(d.size) + e.ph, sw = Math.sin(w), fly = d.fly, crawl = e.k === "crawler", run = e.k === "runner"; let y = fly ? Math.sin(this.t * 3 + e.ph) * .06 : Math.abs(Math.cos(w)) * .02 * d.size, tilt = run ? -.22 : crawl || fly ? 0 : -.08, roll = crawl ? sw * .1 : sw * .06;
    if (dead) { const f = Math.min(1, e.t / .32); tilt = fly ? f * 2 : e.fall * f * f * 1.5; y = fly ? -.72 * f * f : e.fall * 0 + .05 * f - Math.max(0, e.t - .9) * .35; roll = 0; }
    e1.set(roll, -e.h, tilt, "YXZ"); q1.setFromEuler(e1); const sz = d.size * 1.28; m1.compose(V(e.x, y, e.y), q1, V(sz, sz, sz));
    const fr = e.slowT > 0, bu = e.burnT > 0; e.hit > 0 && !dead ? c1.setRGB(2.4, 2, 1.8) : fr ? c1.setRGB(.55, .95, 1.7) : bu ? c1.setRGB(1.7, .85, .5) : c1.setRGB(1, 1, 1); if (dead) c1.multiplyScalar(.75);
    for (const p of I.parts) {
      let rx = 0, ry = 0, rz = 0; if (p.n === "legL") rz = sw * (run ? .95 : .55); else if (p.n === "legR") rz = -sw * (run ? .95 : .55); else if (p.n === "armL") { if (fly) rx = -Math.sin(this.t * 14 + e.ph) * .7 ; else if (crawl) rz = .7 + sw * .8; else rz = (e.k === "riot" ? .12 : e.k === "brute" || d.boss ? .3 + sw * .45 : 1.25 + Math.sin(w * .5) * .18); } else if (p.n === "armR") { if (fly) rx = Math.sin(this.t * 14 + e.ph) * .7; else if (crawl) rz = .7 - sw * .8; else rz = (run ? .3 - sw * .9 : e.k === "brute" || d.boss ? .3 - sw * .45 : 1.4 - Math.sin(w * .5) * .2); } else if (p.n === "head") { rx = Math.sin(w * .5 + 1) * .16; rz = e.k === "screamer" ? .25 : -.05; }
      if (dead && p.n.startsWith("arm") && !fly) rz += e.t * 2;
      m2.compose(V(...p.j), q1.setFromEuler(e1.set(rx, ry, rz, "XYZ")), ONE).premultiply(m1); p.im.setMatrixAt(I.n, m2); p.im.setColorAt(I.n, c1);
    } I.n++;
    if (!dead && (e.hp < e.max || d.boss)) this.bars.put(e.x, (fly ? 1.3 : crawl ? .5 : 1) * d.size + y, e.y, d.boss ? .5 : .17 * Math.sqrt(d.size), Math.max(0, e.hp / e.max), d.boss ? 1 : 0);
    if (!dead && bu && Math.random() < .25) this.pt.emit({ x: e.x + rand(-.1, .1), y: .3, z: e.y + rand(-.1, .1), vy: rand(.6, 1.2), s: .1, life: .35, c: 0xff7a20, i: 1.5, add: 1 });
  }
  frame(dt) {
    const s = this.sim, P = this.pt; this.t += dt; if (!this.paused) { this.acc = Math.min(.1, dt) * this.speed + this.acc; let n = 0; while (this.acc >= 1 / 60 && n++ < 20) { s.step(1 / 60); this.acc -= 1 / 60; } } const g = this.paused ? 0 : dt; this.events();
    for (const k in this.inst) this.inst[k].n = 0; this.bars.begin(); for (const e of s.en) this.drawEnemy(e, g, false); this.corpses = this.corpses.filter((c) => { c.t += g; this.drawEnemy(c, g, true); return c.t < 1.7; }); this.bars.end();
    for (const k in this.inst) { const I = this.inst[k]; for (const p of I.parts) { p.im.count = I.n; p.im.visible = I.n > 0; if (I.n) { p.im.instanceMatrix.needsUpdate = true; p.im.instanceColor.needsUpdate = true; } } }
    for (const v of this.towers.values()) {
      const { m, t } = v; let da = t.ang - v.a; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; v.a += da * Math.min(1, g * 16); if (!["saw", "cryo", "tesla"].includes(t.k)) m.head.rotation.y = -v.a; v.kick = Math.max(0, v.kick - g * 7); const kx = -v.kick * .07; m.head.position.x = Math.cos(v.a) * kx; m.head.position.z = Math.sin(v.a) * kx;
      v.pop = Math.max(0, v.pop - dt); const q = v.pop / .35; m.root.scale.setScalar(v.sc * (1 + Math.sin(q * Math.PI) * .22)); v.hot = Math.max(0, (v.hot || 0) - g);
      if (m.spin) m.spin.rotation[m.spinAxis === "x" ? "x" : "y"] += g * (t.k === "saw" ? (v.hot ? 26 : 5) : t.k === "cryo" ? 1.2 : t.k === "gun" && v.kick > 0 ? 24 : 0);
      if (t.stun > 0 && Math.random() < .2) P.emit({ x: t.x + rand(-.2, .2), y: .7, z: t.y + rand(-.2, .2), vy: .4, s: .12, g: .1, life: .6, c: 0xa8d838, a: .5 }); if (s.rage > 0 && Math.random() < .1) P.emit({ x: t.x + rand(-.3, .3), y: .2, z: t.y + rand(-.3, .3), vy: 1.6, s: .06, life: .5, c: 0xff5a2b, i: 2, add: 1 });
      if (t.k === "laser" && t.lock.length && !this.paused) { const [x, y, z] = this.muzzle(t); for (const e of t.lock) if (!e.dead) { b1(this.bm, x, y, z, e, t.heat); P.emit({ x: e.x, y: .35, z: e.y, s: .14 + t.heat * .16, life: .07, c: 0xff3050, i: 2, add: 1 }); } sfx("laser"); }
      if (t.k === "tesla" && Math.random() < .04) { const [x, y, z] = this.muzzle(t); this.bm.zap(x, y, z, x + rand(-.3, .3), y - .4, z + rand(-.3, .3), .012, 0xa890ff, .1); }
    }
    const live = new Set(); for (const h of s.shots) { live.add(h.id); let m = this.shots.get(h.id); if (!m) { m = new THREE.Mesh(this.shotGeo[h.k], MAT); m.userData.keep = 1; m.castShadow = true; this.scene.add(m); this.shots.set(h.id, m); } const mz = this.towers.get(h.tw.id)?.m.muzzle[1] ?? .5, k = Math.min(1, h.life / (h.k === "cannon" ? h.max : .35)); const y = h.k === "cannon" ? mz * (1 - k) + Math.sin(k * Math.PI) * 1.1 : h.k === "rocket" ? mz + Math.sin(k * Math.PI) * .35 - k * .15 : mz + (.32 - mz) * k; m.position.set(h.x, y, h.y); m.rotation.y = -h.a; if (!this.paused && h.k !== "bow") P.emit({ x: h.x, y, z: h.y, vy: .2, s: .06, g: .22, life: .4, c: h.k === "rocket" ? 0xc8c0b8 : 0x55504a, a: .4 }); if (h.k === "rocket" && !this.paused) P.emit({ x: h.x - Math.cos(h.a) * .12, y, z: h.y - Math.sin(h.a) * .12, s: .1, life: .08, c: 0xff9030, i: 2.4, add: 1 }); }
    for (const [id, m] of this.shots) if (!live.has(id)) { this.scene.remove(m); this.shots.delete(id); }
    this.rings = this.rings.filter((r) => { r.t += g * 2.6; const R = r.r * r.t; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, b = (i + 1) / 18 * 6.283; this.bm.add(r.x + Math.cos(a) * R, .12, r.y + Math.sin(a) * R, r.x + Math.cos(b) * R, .12, r.y + Math.sin(b) * R, .03, 0x7fe0ff, 1.4 * Math.max(0, 1 - r.t), .001); } return r.t < 1; });
    if (this.jet.visible) { this.jetT += g; const k = this.jetT / 1.8; this.jet.position.set(this.jetP[0] - 14 + k * 28, 3.2, this.jetP[1]); if (k > 1) this.jet.visible = false; }
    if (this.arrows.visible) { let n = 0; for (let p = 0; p < s.paths.length; p++) for (let i = 0; i < 14; i++) { const d = (this.t * 1.6 + i * 1.5) % 21; if (d > s.paths[p].len - .5) continue; const a = s.at(p, d); m1.compose(V(a.x, .1, a.y), q1.setFromEuler(e1.set(0, -Math.atan2(a.dy, a.dx), 0)), ONE); this.arrows.setMatrixAt(n++, m1); } this.arrows.count = n; this.arrows.instanceMatrix.needsUpdate = true; }
    // atmosféra
    if (E.quality && Math.random() < .3) { const b = this.biome; b === 3 ? P.emit({ x: rand(-2, 17), y: 5, z: rand(-2, 11), vx: .5, vy: -1.1, vz: .3, s: .035, life: 4.6, c: 0xffffff, a: .8 }) : P.emit({ x: rand(-1, 16), y: rand(.1, 1.5), z: rand(-1, 10), vx: rand(.1, .5), vy: rand(.05, .3), vz: rand(-.1, .1), s: .025, life: 3, c: b === 1 ? 0xff7a30 : b === 2 ? 0x8ab0ff : 0xffe0a0, i: 1.4, add: 1 }); } if (s.en.length && Math.random() < .004) sfx("groan");
    const paths = s.paths.length; if (Math.random() < .2) { const a = s.at(Math.floor(rand(paths)), .3); P.emit({ x: a.x + rand(-.5, .5), y: .15, z: a.y + rand(-.5, .5), vy: .25, s: .3, g: .25, life: 1.6, c: 0x2a1a22, a: .35 }); }
    P.update(g); this.bm.update(dt); this.rig.update(dt); this.syncHud();
  }
  syncHud() {
    const s = this.sim, r = this.refs, set = (e, v) => { if (e.textContent !== v) e.textContent = v; }; set(r.lives, s.lives + ""); set(r.parts, fmt(s.parts)); set(r.wave, s.endless ? s.wave + "" : `${s.wave}/${s.waves}`);
    if ((this.hc = (this.hc || 0) + 1) % 6) return; this.el.querySelectorAll(".card").forEach((c) => c.classList.toggle("poor", s.parts < TOWERS[c.dataset.t].cost)); for (const b of this.el.querySelectorAll(".skill")) { const cd = s.cd[b.dataset.s]; b.style.setProperty("--p", cd / SKILLS[b.dataset.s].cd); b.classList.toggle("cool", cd > 0); b.classList.toggle("on", b.dataset.s === "strike" && this.aim); b.lastElementChild.textContent = cd > 0 ? Math.ceil(cd) : ""; }
    this.el.querySelectorAll(".upb").forEach((b) => b.classList.toggle("poor", s.parts < +b.dataset.c)); const sv = $(".sv", r.info); if (sv && this.sel) set(sv, s.sellValue(this.sel) + ""); const go = $(".go span", r.next); if (go && s.wave) set(go, s.rest > 0 && s.rest < 1e7 ? `${T("Ďalšia", "Next")} ${Math.ceil(s.rest)}` : T("Ďalšia vlna", "Next wave")); r.next.classList.toggle("wait", s.wave > 0 && s.rest > 1e7 && s.queue.length > 0);
  }
  dispose() { audio.tense = 0; clearTimeout(this.mt); this.el.remove(); disposeScene(this.scene); }
}
function b1(bm, x, y, z, e, heat) { bm.add(x, y, z, e.x, .35, e.y, .035 + heat * .05, 0xff2a4a, 2.2 + heat * 2, .02); bm.add(x, y, z, e.x, .35, e.y, .014, 0xffffff, 3, .02); }
