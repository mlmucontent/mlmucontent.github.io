// Čistá simulácia boja, bez grafiky. Vykresľovanie číta stav a odoberá udalosti z sim.ev.
import { TOWERS, ENEMIES, TERR, ENDLESS, COLS, ROWS, LV_COST, towerStats, terrHp } from "./data.js";

export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const SKILLS = {
  strike: { cd: 45, name: ["Nálet", "Airstrike"], aim: 1 },
  freeze: { cd: 60, name: ["Dusíková bomba", "Nitro bomb"] },
  rage: { cd: 70, name: ["Adrenalín", "Adrenaline"] },
};

function buildPath(pts) {
  const segs = []; let len = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.abs(bx - ax) + Math.abs(by - ay);
    segs.push({ ax, ay, dx: Math.sign(bx - ax), dy: Math.sign(by - ay), l, s: len }); len += l;
  }
  return { segs, len };
}
export function pathCells(paths) {
  const set = new Set();
  for (const p of paths) for (let i = 1; i < p.length; i++) {
    let [x, y] = p[i - 1]; const [bx, by] = p[i];
    set.add(x + "," + y);
    while (x !== bx || y !== by) { x += Math.sign(bx - x); y += Math.sign(by - y); set.add(x + "," + y); }
  }
  return set;
}
/** Prekážky na mape: rovnaké pri každom hraní, nikdy neuzavrú celé okolie cesty. */
export function blockedCells(map) {
  const r = rng(map.id === "endless" ? 777 : map.id * 97 + 13), path = pathCells(map.paths), out = new Map();
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    if (path.has(x + "," + y)) continue;
    let d = 9; for (const c of path) { const [a, b] = c.split(",").map(Number); d = Math.min(d, Math.max(Math.abs(a - x), Math.abs(b - y))); }
    if (r() < (d >= 2 ? .5 : .1)) out.set(x + "," + y, r());
  }
  return out;
}

export class Sim {
  /** o: { map, mode, prestige, mastery:{}, parts, lives, seed, dmg } */
  constructor(o) {
    const m = o.map;
    this.o = o; this.map = m; this.endless = m.id === "endless"; this.idx = this.endless ? 6 : m.id;
    this.r = rng(o.seed ?? 1); this.paths = m.paths.map(buildPath);
    this.path = pathCells(m.paths); this.blocked = blockedCells(m);
    this.hpMul = (this.endless ? 1 : terrHp(m.id, o.mode, o.prestige)) * (o.siege ? 1.25 : 1) * (o.hpk || 1);
    this.parts = 190 + (o.parts || 0); this.maxLives = 20 + (o.lives || 0); this.lives = this.maxLives;
    this.wave = 0; this.waves = m.waves; this.t = 0; this.rest = 1e9; // prvú vlnu spúšťa hráč
    this.queue = []; this.en = []; this.tw = []; this.shots = []; this.ev = []; this.uid = 1;
    this.kills = 0; this.bossKills = 0; this.cd = { strike: 0, freeze: 0, rage: 0 }; this.rage = 0; this.over = null; this.leaks = 0;
    this.preview = this.compose(1);
  }
  at(path, d) {
    const p = this.paths[path]; let s = p.segs[0];
    for (const q of p.segs) { if (d >= q.s) s = q; else break; }
    const k = d - s.s; return { x: s.ax + s.dx * k, y: s.ay + s.dy * k, dx: s.dx, dy: s.dy };
  }
  /** Zloženie vlny: zoznam {k, n}. */
  compose(w) {
    const r = rng(this.idx * 1000 + w * 17 + (this.endless ? (this.o.seed ?? 1) : 0)), lvl = this.endless ? w : this.idx;
    let budget = (6 + w * 2.6 + this.idx * .55) * (1 + w * .035);
    const pool = Object.keys(ENEMIES).filter((k) => ENEMIES[k].from <= lvl && (w > 1 || ENEMIES[k].cost <= 1.1) && ENEMIES[k].cost < budget * .6);
    const fresh = pool.find((k) => ENEMIES[k].from === lvl && lvl > 0 && !this.endless);
    const out = [];
    const boss = this.endless ? w % 10 === 0 : this.map.boss && w === this.waves;
    if (boss) { out.push({ k: "boss", n: this.endless ? Math.ceil(w / 25) : this.idx === 19 ? 2 : 1 }); budget *= .7; }
    const kinds = Math.min(pool.length, 1 + (w > 2) + (w > 6) + (w > 11));
    const pick = new Set(); if (fresh && w % 2 === 0) pick.add(fresh);
    let guard = 0; while (pick.size < kinds && guard++ < 30) pick.add(pool[Math.floor(r() ** .85 * pool.length)]);
    const ks = [...pick];
    ks.forEach((k) => { const n = Math.max(1, Math.round(budget / ks.length / ENEMIES[k].cost)); out.push({ k, n: Math.min(n, 60) }); });
    return out;
  }
  waveHp(w) { return this.hpMul * (1 + .13 * (w - 1)) * (this.endless ? 1.11 ** Math.max(0, w - 3) : 1.012 ** w); }
  callWave() {
    if (this.over || this.wave >= this.waves) return false;
    if (this.wave && this.rest > 0 && this.rest < 1e8) { const b = Math.round(this.rest * 1.5); this.parts += b; this.ev.push({ t: "early", n: b }); }
    this.wave++; this.rest = 1e8; this.press = 0;
    const comp = this.compose(this.wave), hp = this.waveHp(this.wave); let off = 0;
    for (const { k, n } of comp) {
      const gap = k === "crawler" ? .28 : k === "boss" ? 4 : k === "brute" || k === "bloater" ? 1.5 : k === "runner" ? .5 : .75;
      const tight = Math.max(.35, 1 - this.wave * .02);
      for (let i = 0; i < n; i++) this.queue.push({ k, hp, at: this.t + off + i * gap * tight, p: this.paths.length > 1 ? i % this.paths.length : 0 });
      off += Math.min(n * gap * tight * .55, 9);
    }
    this.queue.sort((a, b) => a.at - b.at);
    this.bossWave = comp.some((c) => c.k === "boss");
    this.preview = this.wave < this.waves ? this.compose(this.wave + 1) : [];
    this.ev.push({ t: "wave", n: this.wave, boss: comp.some((c) => c.k === "boss") });
    return true;
  }
  canBuild(x, y) { const k = x + "," + y; return x >= 0 && y >= 0 && x < COLS && y < ROWS && !this.path.has(k) && !this.blocked.has(k) && !this.tw.some((t) => t.x === x && t.y === y); }
  build(k, x, y) {
    const c = TOWERS[k].cost; if (this.parts < c || !this.canBuild(x, y)) return null;
    this.parts -= c;
    const t = { id: this.uid++, k, x, y, lv: 1, spec: -1, cd: .3, mode: 0, spent: c, ang: 0, stun: 0, heat: 0, lock: [], dealt: 0, born: this.t };
    t.st = this.stats(t); this.tw.push(t); this.ev.push({ t: "build", tw: t }); return t;
  }
  stats(t) { return towerStats(t.k, t.lv, t.spec, this.o.mastery?.[t.k] || 0, this.o.dmg || 1); }
  upCost(t) { return t.lv >= 4 ? 0 : Math.round(TOWERS[t.k].cost * LV_COST[t.lv] / 5) * 5; }
  upgrade(t, spec = -1) {
    const c = this.upCost(t); if (!c || this.parts < c || (t.lv === 3 && spec < 0)) return false;
    this.parts -= c; t.spent += c; t.lv++; if (t.lv === 4) t.spec = spec; t.st = this.stats(t);
    this.ev.push({ t: "up", tw: t }); return true;
  }
  sellValue(t) { return this.t - t.born < 6 ? t.spent : Math.floor(t.spent * .7); } // omyl do 6 s sa vráti celý
  sell(t) { this.parts += this.sellValue(t); this.tw.splice(this.tw.indexOf(t), 1); this.ev.push({ t: "sell", tw: t }); }
  skill(k, x, y) {
    if (this.cd[k] > 0 || this.over) return false;
    this.cd[k] = SKILLS[k].cd;
    if (k === "strike") { this.ev.push({ t: "strike", x, y }); this.pending = { x, y, at: this.t + .9 }; }
    if (k === "freeze") { for (const e of this.en) { e.stun = Math.max(e.stun, e.def.boss ? 1.2 : 3); e.slowT = 5; e.slow = Math.max(e.slow, .4); } this.ev.push({ t: "freeze" }); }
    if (k === "rage") { this.rage = 8; this.ev.push({ t: "rage" }); }
    return true;
  }
  spawn(q) {
    const def = ENEMIES[q.k], hp = def.hp * q.hp, p = this.at(q.p, 0);
    const e = { id: this.uid++, k: q.k, def, hp, max: hp, d: q.d || 0, p: q.p, x: p.x, y: p.y, dx: p.dx, dy: p.dy, off: (this.r() - .5) * .42,
      slow: 0, slowT: 0, burn: 0, burnT: 0, stun: 0, brittle: 0, haste: 0, ph: this.r() * 6.3, sp: .92 + this.r() * .16, hit: 0,
      armor: def.armor * (1 + (this.endless ? this.wave * .06 : this.idx * .07)) };
    this.en.push(e); return e;
  }
  hurt(e, dmg, pen, src) {
    if (e.dead) return;
    const a = e.armor * (1 - pen); let d = Math.max(dmg * .2, dmg - a); if (e.brittle > 0 && e.slowT > 0) d *= 1 + e.brittle;
    e.hp -= d; e.hit = .12; if (src) src.dealt += d;
    if (e.hp <= 0) {
      e.dead = true; this.kills++; if (e.def.boss) this.bossKills++;
      const pay = Math.max(1, Math.round(e.def.pay * (this.endless ? Math.max(.35, 1 - this.wave * .02) : 1) * .8)); this.parts += pay;
      this.ev.push({ t: "die", e, pay });
      if (e.def.burst) { for (const t of this.tw) if ((t.x - e.x) ** 2 + (t.y - e.y) ** 2 < 2.6) t.stun = Math.max(t.stun, 2.5); this.ev.push({ t: "burst", x: e.x, y: e.y }); }
    }
  }
  splash(x, y, r, dmg, pen, src, air) { for (const e of this.en) if (!e.dead && (air || !e.def.fly) && (e.x - x) ** 2 + (e.y - y) ** 2 < r * r) this.hurt(e, dmg * (1 - .4 * Math.hypot(e.x - x, e.y - y) / r), pen, src); }
  target(t, n = 1) {
    const R = t.st.range ** 2, air = TOWERS[t.k].air, c = [];
    for (const e of this.en) if (!e.dead && e.d > .4 && (air || !e.def.fly) && (e.x - t.x) ** 2 + (e.y - t.y) ** 2 <= R) c.push(e);
    const left = (e) => this.paths[e.p].len - e.d;
    const f = [(e) => left(e), (e) => -e.hp, (e) => (e.x - t.x) ** 2 + (e.y - t.y) ** 2, (e) => -left(e)][t.mode];
    c.sort((a, b) => f(a) - f(b)); return n === 1 ? c[0] : c.slice(0, n);
  }
  fire(t) {
    const d = TOWERS[t.k], s = t.st, X = t.x, Y = t.y;
    const aim = (e) => { t.ang = Math.atan2(e.y - Y, e.x - X); };
    if (d.aoe) {
      let any = false; const R = s.range ** 2;
      for (const e of this.en) if (!e.dead && e.d > .4 && (d.air || !e.def.fly) && (e.x - X) ** 2 + (e.y - Y) ** 2 <= R) {
        any = true; if (s.slow) { e.slow = Math.max(e.slowT > 0 ? e.slow : 0, e.def.boss ? s.slow * .5 : s.slow); e.slowT = 1.6; if (s.brittle) e.brittle = s.brittle; }
        this.hurt(e, s.dmg, s.armor, t);
      }
      if (any) this.ev.push({ t: "aoe", tw: t }); return any;
    }
    const e0 = this.target(t); if (!e0) { t.lock = []; t.heat = 0; return false; } aim(e0);
    if (d.beam) {
      const es = this.target(t, Math.max(2, s.multi)); const list = Array.isArray(es) ? es.slice(0, s.multi) : [es];
      if (t.lock[0] === list[0]) t.heat = Math.min(1, t.heat + .035); else t.heat = 0;
      t.lock = list; const mul = 1 + (s.ramp - 1) * t.heat; for (const e of list) this.hurt(e, s.dmg * mul, s.armor, t); return true;
    }
    if (d.cone) {
      for (const e of this.en) if (!e.dead && !e.def.fly && e.d > .4) {
        const dx = e.x - X, dy = e.y - Y, r = Math.hypot(dx, dy); if (r > s.range) continue;
        let a = Math.abs(Math.atan2(dy, dx) - t.ang); if (a > Math.PI) a = 2 * Math.PI - a; if (a > d.cone && r > .4) continue;
        e.burn = Math.max(e.burnT > 0 ? e.burn : 0, s.burn); e.burnT = 2.5; e.burnBy = t; this.hurt(e, s.dmg, s.armor, t);
      }
      this.ev.push({ t: "flame", tw: t }); return true;
    }
    if (s.chain) {
      const hit = [e0]; let c = e0, dm = s.dmg; this.hurt(e0, dm, s.armor, t); if (s.stun) e0.stun = Math.max(e0.stun, e0.def.boss ? .05 : s.stun);
      while (hit.length < s.chain) {
        let b = null, bd = 2.6; for (const e of this.en) if (!e.dead && !hit.includes(e)) { const q = (e.x - c.x) ** 2 + (e.y - c.y) ** 2; if (q < bd) { bd = q; b = e; } }
        if (!b) break; dm *= .85; this.hurt(b, dm, s.armor, t); if (s.stun) b.stun = Math.max(b.stun, b.def.boss ? .05 : s.stun); hit.push(b); c = b;
      }
      this.ev.push({ t: "zap", tw: t, pts: hit.map((e) => [e.x, e.y]) }); return true;
    }
    if (d.line) {
      const cx = Math.cos(t.ang), cy = Math.sin(t.ang);
      for (const e of this.en) if (!e.dead) { const dx = e.x - X, dy = e.y - Y, l = dx * cx + dy * cy; if (l > 0 && Math.abs(dx * cy - dy * cx) < .45) this.hurt(e, s.dmg * (e.def.boss ? s.boss : 1), 1, t); }
      this.ev.push({ t: "rail", tw: t }); return true;
    }
    if (t.k === "gun") { this.hurt(e0, s.dmg, s.armor, t); this.ev.push({ t: "bullet", tw: t, x: e0.x, y: e0.y }); return true; }
    // strely: šíp (priamo), granát (oblúk), raketa (navádzaná)
    const es = d.homing && s.multi > 1 ? this.target(t, s.multi) : null;
    for (let i = 0; i < s.multi; i++) {
      const e = es ? es[i % es.length] : e0, lead = this.at(e.p, Math.min(this.paths[e.p].len, e.d + e.v * (t.k === "cannon" ? .5 : .12) || e.d));
      const sp = t.k === "bow" ? 11 : t.k === "rocket" ? 5.5 : 0, a = Math.atan2(lead.y - Y, lead.x - X) + (t.k === "bow" ? (i - (s.multi - 1) / 2) * .16 : 0);
      this.shots.push({ id: this.uid++, k: t.k, tw: t, x: X, y: Y, sx: X, sy: Y, tx: lead.x, ty: lead.y, a, sp, e, st: s, life: 0, max: t.k === "cannon" ? .5 : t.k === "bow" ? (s.range + 1.2) / 11 : 4, hits: [], side: i });
    }
    this.ev.push({ t: "shoot", tw: t }); return true;
  }
  step(dt) {
    if (this.over) return; this.t += dt;
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    this.rage = Math.max(0, this.rage - dt);
    while (this.queue.length && this.queue[0].at <= this.t) this.spawn(this.queue.shift());
    if (this.pending && this.t >= this.pending.at) { const { x, y } = this.pending; this.pending = null; this.splash(x, y, 1.9, 130 * this.waveHp(Math.max(1, this.wave)) * .9, 1, null, 1); this.ev.push({ t: "boom", x, y, r: 1.9 }); }
    // aury kričiačok
    const scream = this.en.filter((e) => e.def.aura && !e.dead);
    for (const e of this.en) {
      e.haste = scream.some((s) => s !== e && (s.x - e.x) ** 2 + (s.y - e.y) ** 2 < 4) ? .35 : 0;
      e.hit = Math.max(0, e.hit - dt);
      if (e.burnT > 0) { e.burnT -= dt; this.hurt(e, e.burn * dt, 1, e.burnBy); if (e.dead) continue; }
      if (e.slowT > 0) e.slowT -= dt;
      if (e.stun > 0) { e.stun -= dt; e.v = 0; continue; }
      e.v = e.def.speed * e.sp * (1 + e.haste) * (e.slowT > 0 ? 1 - e.slow : 1);
      e.d += e.v * dt;
      const p = this.at(e.p, e.d); e.x = p.x - p.dy * e.off; e.y = p.y + p.dx * e.off; e.dx = p.dx; e.dy = p.dy;
      if (e.d >= this.paths[e.p].len - .35) { e.dead = true; e.leak = true; this.lives -= e.def.hurt; this.leaks++; this.ev.push({ t: "leak", e }); }
    }
    for (const t of this.tw) {
      if (t.stun > 0) { t.stun -= dt; t.lock = []; continue; }
      t.cd -= dt * (this.rage > 0 ? 1.8 : 1);
      let n = 0; while (t.cd <= 0 && n++ < 4) { if (this.fire(t)) t.cd += 1 / t.st.rate; else { t.cd = .06; break; } }
    }
    for (const s of this.shots) {
      s.life += dt;
      if (s.k === "cannon") { const k = Math.min(1, s.life / s.max); s.x = s.sx + (s.tx - s.sx) * k; s.y = s.sy + (s.ty - s.sy) * k; if (k >= 1) { s.done = true; this.splash(s.tx, s.ty, s.st.splash, s.st.dmg, s.st.armor, s.tw); this.ev.push({ t: "boom", x: s.tx, y: s.ty, r: s.st.splash }); } continue; }
      if (s.k === "rocket") {
        if (s.e && !s.e.dead) { s.tx = s.e.x; s.ty = s.e.y; }
        const want = Math.atan2(s.ty - s.y, s.tx - s.x); let da = want - s.a; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832;
        s.a += Math.max(-9 * dt, Math.min(9 * dt, da)); 
        if (Math.hypot(s.tx - s.x, s.ty - s.y) < .3 || s.life > s.max) { s.done = true; this.splash(s.x, s.y, s.st.splash, s.st.dmg, s.st.armor, s.tw, 1); this.ev.push({ t: "boom", x: s.x, y: s.y, r: s.st.splash }); continue; }
      }
      s.x += Math.cos(s.a) * s.sp * dt; s.y += Math.sin(s.a) * s.sp * dt;
      if (s.k === "bow") {
        for (const e of this.en) if (!e.dead && !s.hits.includes(e.id) && (e.x - s.x) ** 2 + (e.y - s.y) ** 2 < (e.def.boss ? .5 : .13)) { s.hits.push(e.id); this.hurt(e, s.st.dmg, s.st.armor, s.tw); this.ev.push({ t: "stab", x: e.x, y: e.y }); if (s.hits.length >= s.st.pierce) { s.done = true; break; } }
        if (s.life > s.max) s.done = true;
      }
    }
    if (this.shots.some((s) => s.done)) this.shots = this.shots.filter((s) => !s.done);
    if (this.en.some((e) => e.dead)) this.en = this.en.filter((e) => !e.dead);
    if (this.lives <= 0) { this.lives = 0; this.end(false); return; }
    if (this.wave && !this.queue.length && !this.en.length) {
      if (this.rest > 1e7) { // vlna dočistená
        const b = 18 + this.wave * 4; this.parts += b; this.ev.push({ t: "clear", n: this.wave, b });
        if (this.wave >= this.waves) { this.end(true); return; }
        this.rest = 7;
      }
      this.rest -= dt; if (this.rest <= 0) { this.rest = 0; this.callWave(); }
    } else if (this.wave && !this.queue.length && this.wave < this.waves) { // ďalšia vlna príde, aj keď táto ešte žije
      this.press += dt; if (this.press > (this.bossWave ? 40 : 15)) { this.rest = 0; this.callWave(); }
    }
  }
  end(win) {
    const f = this.lives / this.maxLives;
    this.over = { win, stars: !win ? 0 : f >= .95 ? 3 : f >= .5 ? 2 : 1 }; this.ev.push({ t: "over", ...this.over });
  }
}
