// Mapa území: šesťuholníky, ktoré sa po dobytí rozsvietia.
import { THREE, E, makeScene, setScene, Rig, Particles, Build, MAT, makeMat, rand, project, disposeScene, rim } from "./engine.js";
import { obstacle, buildingModel, HP } from "./models.js"; import { TERR, SKINS } from "./data.js"; import { rng } from "./sim.js"; import { zombie, ico } from "./icons.js";
import { S, owned } from "./state.js"; import { T, L } from "./i18n.js"; import { sfx } from "./audio.js";
const TOPC = [0x76803f, 0x7a614a, 0x4c5366, 0xc4d2d8], SIDE = [0x5a4630, 0x4b3a2e, 0x2d3242, 0x7f949e];
export const pos = (i) => { if (i === "base") return [-3.5, 1.52 * 2.5]; if (i === "endless") return [3.5, 1.52 * 2.5]; const r = Math.floor(i / 5), c = i % 5; const k = r % 2 ? 4 - c : c; return [(k - 2) * 1.76 + (r % 2 ? .44 : -.44), (1.5 - r) * 1.53]; };
export class World {
  constructor(onPick) {
    this.onPick = onPick; const s = this.scene = makeScene({ sky: 0x1b3a42, sun: 0xffd9a8, sunI: 3.3, hemi: 0x8fa6c8, ground: 0x2c2a30, hemiI: 1.25, rimC: 0x9fc4ff, center: [0, 0], area: 7.5, dir: [-5, 10, 3] }); this.t = 0; this.tiles = [];
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0x23505a, roughness: .6 })); sea.rotation.x = -HP; sea.position.y = -.42; sea.receiveShadow = true; s.add(sea);
    const dim = this.dim = makeMat({ color: 0x868e98, transparent: false }); const own = owned(), A = SKINS[S.skin].c;
    const hex = (id, biome, st) => {
      const [x, z] = pos(id), g = new Build(0), r = rng((typeof id === "number" ? id : 60) * 13 + 5), h = .34; g.cyl(.97, .9, h, SIDE[biome], { n: 6, y: -h }).cyl(.98, .98, .05, TOPC[biome], { n: 6 });
      if (id !== "base") { const n = 5; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r(); g.at(Math.cos(a) * .58, .05, Math.sin(a) * .58, r() * 6, (q) => obstacle(q, biome, r(), r), .42); } if (TERR[id]?.boss) g.at(0, .05, 0, 0, (q) => { q.cyl(.1, .16, .1, 0xe9dfc4, { n: 6 }); for (let i = 0; i < 5; i++) q.cone(.04, .22, 0xe9dfc4, { x: Math.cos(i * 1.257) * .15, z: Math.sin(i * 1.257) * .15, y: .06 }); }, 1); }
      const m = g.mesh(st === 0 ? dim : MAT); m.position.set(x, 0, z); s.add(m);
      if (st === 2) { const f = new Build(0).cyl(.02, .025, .8, 0x4a5256).box(.34, .2, .02, A[2], { x: .18, y: .56, b: 0, glow: .55 }).sph(.035, 0xffd257, { y: .82, glow: 2 }).mesh(); f.position.set(x, .05, z); s.add(f); m.userData.flag = f; }
      this.tiles.push({ id, x, z, m, st }); return m;
    };
    TERR.forEach((t, i) => hex(i, t.biome, S.terr[i] ? 2 : i === own ? 1 : 0)); hex("base", 0, 3); hex("endless", 2, own >= 3 ? 1 : 0);
    const hq = buildingModel("hq", Math.max(4, S.b.hq.l), S.skin).root; hq.scale.setScalar(.5); const [bx, bz] = pos("base"); hq.position.set(bx, .05, bz); s.add(hq);
    // cesty medzi územiami
    const rd = new Build(0), link = (a, b, c) => { const [x, z] = pos(a), [u, v] = pos(b), l = Math.hypot(u - x, v - z), n = Math.floor(l / .2); for (let i = 3; i < n - 2; i++) rd.box(.1, .02, .05, c, { x: x + (u - x) * i / n, z: z + (v - z) * i / n, y: .055, ry: -Math.atan2(v - z, u - x), b: 0, glow: c === 0xffd257 ? .9 : 0 }); }; link("base", 0, 0xffd257); for (let i = 1; i < 20; i++) link(i - 1, i, i <= own ? 0xffd257 : 0x555c66); s.add(rd.mesh());
    this.ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 6).rotateX(-HP), new THREE.MeshBasicMaterial({ color: 0xff5a2b, transparent: true, depthWrite: false })); s.add(this.ring);
    const nx = own < 20 ? pos(own) : null; this.nx = nx; if (nx) this.ring.position.set(nx[0], .09, nx[1]); else this.ring.visible = false;
    this.zs = []; const zz = (x, z, k) => { const m = zombie(k); m.scale.setScalar(.8); m.position.set(x, .05, z); m.traverse((o) => { o.castShadow = true; }); s.add(m); this.zs.push({ m, ph: rand(6) }); };
    if (nx) for (let i = 0; i < 3; i++) zz(nx[0] + Math.cos(i * 2.1) * .28, nx[1] + Math.sin(i * 2.1) * .28, ["walker", "runner", TERR[own].boss ? "boss" : "walker"][i]); for (const i in S.terr) if (S.terr[i].sg) { const [x, z] = pos(+i); for (let j = 0; j < 3; j++) zz(x + Math.cos(j * 2.1) * .35, z + Math.sin(j * 2.1) * .35, ["walker", "runner", "riot"][j]); }
    this.pt = new Particles(500); s.add(this.pt.mesh); this.rig = new Rig({ center: [0, 0, .2], pitch: .95, points: [] }); this.el = document.createElement("div"); this.el.id = "labels"; document.body.append(this.el);
    this.el.innerHTML = this.tiles.map((t) => { const o = S.terr[t.id]; return `<div class="lb"><button class="ml s${t.st}${o?.sg ? " sieg" : ""}" data-i="${t.id}">${t.id === "base" ? ico("base", 16) : t.id === "endless" ? ico(t.st ? "cup" : "lock", 16) : o?.sg ? T("ÚTOK!", "SIEGE!") : o ? `<span class="sr">${[1, 2, 3].map((n) => ico("star", 11, n <= o.s ? (o.n >= n ? "n" : "y") : "o")).join("")}</span>` : t.st ? ico("skull", 17) : t.id + 1}</button></div>`; }).join("");
    this.el.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) this.open(b.dataset.i); }); setScene(s); rim.value.copy(s.userData.rim); this.layout();
  }
  open(i) { sfx("click"); this.onPick(isNaN(+i) ? i : +i); }
  layout() { const p = E.h > E.w * 1.05, r = this.rig; r.points = [[-4.6, 0, -3.2], [4.6, 0, -3.2], [-4.6, 0, 4.6], [4.6, 0, 4.6]]; r.pitch = p ? 1.0 : .92; r.yaw = p ? -HP : 0; r.inset = { t: p ? 90 : 60, b: p ? 92 : 80, l: 0, r: 0 }; r.fit(); }
  tap(x, y) { const p = this.rig.pick(x, y, .1); let b, d = .95; for (const t of this.tiles) { const q = Math.hypot(t.x - p.x, t.z - p.z); if (q < d) { d = q; b = t; } } if (b) this.open(b.id); }
  frame(dt) {
    this.t += dt; const k = Math.sin(this.t * 4) * .5 + .5; this.ring.scale.setScalar(1 + k * .1); this.ring.material.opacity = 1 - k * .5; for (const z of this.zs) { const sw = Math.sin(this.t * 4 + z.ph), c = z.m.children; z.m.rotation.y = Math.sin(this.t * .4 + z.ph) * 2; if (c[4]) { c[4].rotation.z = sw * .3; c[5].rotation.z = -sw * .3; } }
    this.tiles.forEach((t, i) => { if (t.m.userData.flag) t.m.userData.flag.rotation.y = Math.sin(this.t * 1.5 + i) * .3; const p = project(t.x - (t.st === 2 && this.rig.yaw ? .62 : 0), t.st === 2 ? .15 : .7, t.z + (t.st === 2 && !this.rig.yaw ? .62 : 0)); this.el.children[i].style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; if (t.st === 0 && Math.random() < .012) this.pt.emit({ x: t.x + rand(-.6, .6), y: rand(.2, .5), z: t.z + rand(-.6, .6), vx: rand(-.1, .1), s: .35, g: .12, life: 3.5, c: 0x2b3642, a: .28 }); if (S.terr[t.id]?.sg && Math.random() < .2) this.pt.emit({ x: t.x + rand(-.5, .5), y: .2, z: t.z + rand(-.5, .5), vy: .8, s: .12, life: .7, c: 0xff5a1f, i: 1.6, add: 1 }); });
    this.pt.update(dt); this.rig.update(dt);
  }
  dispose() { this.el.remove(); this.dim.dispose(); disposeScene(this.scene); }
}
