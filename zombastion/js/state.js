// Trvalý stav hráča: ekonomika, úlohy, preukaz, odmeny. Bez DOM a bez grafiky.
import * as D from "./data.js";
import { rng } from "./sim.js";
const KEY = "zombastion_v1";
export const bus = { h: {}, on(e, f) { (this.h[e] ||= []).push(f); }, emit(e, d) { (this.h[e] || []).forEach((f) => f(d)); } };
export const now = () => Date.now();
export const dayKey = (t = now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const seasonKey = () => dayKey().slice(0, 7);
const fresh = () => ({ v: 1, at: now(), born: now(), scrap: 120, chips: 0, cores: 30, last: now(),
  b: Object.fromEntries(D.BKEYS.map((k) => [k, { l: k === "hq" || k === "scrap" ? 1 : 0, u: 0 }])), tw: {}, terr: {}, prestige: 0,
  stats: { kills: 0, bosses: 0, wins: 0, endless: 0, streak: 0, bestStreak: 0 }, ach: {}, daily: { day: "", n: 0 }, miss: { day: "", l: [] }, free: { day: "", n: 0 },
  pass: { id: seasonKey(), xp: 0, prem: 0, f: [], p: [] }, skins: ["std"], skin: "std", boost: 0, slot3: 0, siegeAt: now() + 6 * 36e5, tut: 0, killQ: 0 });
export let S = load();
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.v === 1) return merge(s); } catch {} return fresh(); }
function merge(s) { const f = fresh(), o = { ...f, ...s }; for (const k of ["stats", "daily", "miss", "free", "pass"]) o[k] = { ...f[k], ...s[k] }; o.b = { ...f.b, ...s.b }; return o; }
export let dirty = false;
export function save() { S.at = now(); dirty = true; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
export const clean = () => { dirty = false; };
export function replaceState(s) { S = s ? merge(s) : fresh(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} bus.emit("reload"); }

/* ---------- výpočty ---------- */
export const lvl = (k) => S.b[k].l;
export const owned = () => Object.keys(S.terr).length;
export const stars = () => Object.values(S.terr).reduce((a, t) => a + t.s + (t.n || 0), 0);
const terrBonus = () => Object.values(S.terr).reduce((a, t) => a + (t.sg ? 0 : .05), 1);
export const boosted = () => S.boost > now();
export const rate = (k) => D.prod[k](lvl(k)) * D.prod.crew(lvl("quarters")) * terrBonus() * (1 + .5 * S.prestige);
export const capH = () => D.prod.hours(lvl("depot"));
export function accrued(k) {
  const el = Math.max(0, Math.min((now() - S.last) / 1e3, capH() * 3600)), bo = Math.max(0, Math.min(el, (S.boost - S.last) / 1e3)); return rate(k) * (el + bo);
}
export const full = () => (now() - S.last) / 36e5 >= capH();
export const unlocked = (k) => D.TOWERS[k].need <= owned() || S.prestige > 0;
export const mCap = () => Math.min(D.MASTERY_MAX, D.prod.mastery(lvl("armory")));
export const dmgMul = () => 1 + .45 * S.prestige;
export const battleOpts = () => ({ mastery: S.tw, parts: D.prod.parts(lvl("gen")), lives: D.prod.lives(lvl("clinic")), prestige: S.prestige, dmg: dmgMul() });
const hour = (k) => Math.max(k === "scrap" ? 200 : 4, Math.round(rate(k) * 3600));

/* ---------- odmeny ---------- */
/** scrap/chips v odmenách sú hodiny výroby (aspoň rozumné minimum), ak nie je raw. */
export function real(r, raw) { const o = {}; for (const k in r) o[k] = (k === "scrap" || k === "chips") && !raw ? r[k] * hour(k) : r[k]; return o; }
export function give(r, raw) {
  const o = real(r, raw); for (const k of ["scrap", "chips", "cores"]) if (o[k]) S[k] += Math.round(o[k]);
  if (o.skin && !S.skins.includes(o.skin)) S.skins.push(o.skin); save(); bus.emit("res"); return o;
}
export const can = (c) => S.scrap >= (c.scrap || 0) && S.chips >= (c.chips || 0) && S.cores >= (c.cores || 0);
export function pay(c) { if (!can(c)) return false; for (const k in c) S[k] -= c[k]; save(); bus.emit("res"); return true; }
export function collect() {
  const s = Math.floor(accrued("scrap")), c = Math.floor(accrued("chips")); if (s < 1) return null;
  const rest = (accrued("chips") - c); S.last = now(); S.scrap += s; S.chips += c; S.cf = (S.cf || 0) + rest; if (S.cf >= 1) { S.chips += 1; S.cf -= 1; }
  track("collect"); save(); bus.emit("res"); return { scrap: s, chips: c };
}

/* ---------- budovy ---------- */
export const slots = () => 2 + (S.slot3 ? 1 : 0);
export const busy = () => D.BKEYS.filter((k) => S.b[k].u).length;
/** Prečo sa budova nedá vylepšiť: null = dá sa. */
export function bBlock(k) {
  const b = S.b[k], d = D.BUILDINGS[k]; if (b.u) return { why: "busy" }; if (d.need > owned() && !S.prestige) return { why: "terr", n: d.need }; if (b.l >= d.max) return { why: "max" };
  if (k === "hq" ? owned() < D.hqNeed(b.l + 1) : 0) return { why: "terr", n: D.hqNeed(b.l + 1) }; if (k !== "hq" && b.l >= D.bCap(lvl("hq"))) return { why: "hq", n: b.l - 1 };
  if (busy() >= slots()) return { why: "slots" }; return null;
}
export function upgradeB(k) { if (bBlock(k)) return false; const b = S.b[k]; if (!pay(D.bCost(k, b.l))) return false; settle(); b.u = now() + D.bTime(b.l) * 1000; track("up"); save(); tick(); return true; }
function settle() { const s = accrued("scrap"), c = accrued("chips"); S.last = now(); S.scrap += Math.floor(s); S.chips += Math.floor(c); bus.emit("res"); }
export function skipB(k) { const b = S.b[k]; if (!b.u) return; const c = D.skipCost((b.u - now()) / 1e3); if (!pay({ cores: c })) return false; b.u = 1; tick(); return true; }
export function tick() {
  for (const k of D.BKEYS) { const b = S.b[k]; if (b.u && b.u <= now()) { if (b.u > S.last && ["scrap", "chips", "quarters", "depot"].includes(k)) settle(); b.l++; b.u = 0; save(); bus.emit("built", k); } }
  if (S.last > now() + 6e4) S.last = now(); // posunuté hodiny
  if (S.siegeAt <= now()) { const c = Object.keys(S.terr).filter((i) => !S.terr[i].sg); if (owned() >= 3 && c.length) { S.terr[c[Math.floor(Math.random() * c.length)]].sg = 1; bus.emit("siege"); } S.siegeAt = now() + 8 * 36e5; save(); }
  daily();
}
export function upgradeT(k) { const l = S.tw[k] || 0; if (l >= mCap() || !unlocked(k) || !pay(D.masteryCost(k, l))) return false; S.tw[k] = l + 1; track("up"); save(); return true; }

/* ---------- denné veci ---------- */
function daily() {
  const d = dayKey();
  if (S.pass.id !== seasonKey()) { S.pass = { id: seasonKey(), xp: 0, prem: 0, f: [], p: [] }; save(); }
  if (S.free.day !== d) { S.free = { day: d, n: 0 }; save(); }
  if (S.miss.day !== d) {
    const r = rng([...d].reduce((a, c) => a * 31 + c.charCodeAt(0), 7)), ids = D.MISSIONS.filter((m) => owned() >= 3 || !["spec"].includes(m.id)), l = [], ti = owned() < 4 ? 0 : owned() < 10 ? 1 : 2;
    while (l.length < 3) { const m = ids[Math.floor(r() * ids.length)]; if (!l.some((x) => x.id === m.id)) l.push({ id: m.id, n: m.n[ti], c: 0, d: 0 }); } S.miss = { day: d, l }; save(); bus.emit("day");
  }
}
export const dailyReady = () => S.daily.day !== dayKey();
export function claimDaily() {
  if (!dailyReady()) return null; const y = dayKey(now() - 864e5); S.stats.streak = S.daily.day === y ? S.stats.streak + 1 : 1; S.stats.bestStreak = Math.max(S.stats.bestStreak, S.stats.streak);
  if (S.daily.day !== y) S.daily.n = 0; const r = D.DAILY[S.daily.n % 7]; S.daily = { day: dayKey(), n: S.daily.n + 1 }; xp(15); return give(r);
}
export function track(id, n = 1) { for (const m of S.miss.l) if (m.id === id && m.c < m.n) { m.c = Math.min(m.n, m.c + n); if (m.c >= m.n) bus.emit("mission", m); } }
export function claimMission(i) { const m = S.miss.l[i]; if (!m || m.d || m.c < m.n) return null; m.d = 1; xp(25); return give({ cores: 10, scrap: .5 }); }
export function xp(n) { const a = passLv(); S.pass.xp += n; if (passLv() > a) bus.emit("passlv", passLv()); save(); }
export const passLv = () => Math.min(D.PASS_LV, Math.floor(S.pass.xp / D.PASS_XP));
export function claimPass(l, prem) { const a = prem ? S.pass.p : S.pass.f, r = D.passReward(l, prem); if (!r || l > passLv() || a.includes(l) || (prem && !S.pass.prem)) return null; a.push(l); if (r.skin && S.skins.includes(r.skin)) return give({ cores: 100 }); return give(r); }
export const achVal = (a) => (a.s === "owned" ? (S.prestige ? 20 : owned()) : a.s === "stars" ? stars() : S.stats[a.s] || 0);
export function achReady(a) { const i = S.ach[a.id] || 0; return i < a.n.length && achVal(a) >= a.n[i]; }
export function claimAch(id) { const a = D.ACH.find((x) => x.id === id); if (!achReady(a)) return null; const i = S.ach[id] || 0; S.ach[id] = i + 1; return give({ cores: D.ACH_CORES[i] }); }
export const FREE_MAX = 5;
export function useFree() { if (S.free.n >= FREE_MAX) return false; S.free.n++; save(); return true; }
export function boost(h) { settle(); S.boost = Math.max(now(), S.boost) + h * 36e5; save(); }
export const badges = () => ({
  daily: +dailyReady() + S.miss.l.filter((m) => m.c >= m.n && !m.d).length + D.ACH.filter(achReady).length,
  pass: (() => { let n = 0; for (let l = 1; l <= passLv(); l++) { if (D.passReward(l) && !S.pass.f.includes(l)) n++; if (S.pass.prem && !S.pass.p.includes(l)) n++; } return n; })(),
  map: Object.values(S.terr).filter((t) => t.sg).length, arm: D.TKEYS.filter((k) => unlocked(k) && (S.tw[k] || 0) < mCap() && can(D.masteryCost(k, S.tw[k] || 0))).length,
});

/* ---------- výsledok boja ---------- */
/** Korisť rastie aj s výrobou, aby sa boj vždy oplatil viac než čakanie. */
export const reward = (i) => { const r = D.winReward(i), h = Math.min(1, .15 + i * .1) * 3600; return { scrap: r.scrap + Math.round(rate("scrap") * h), chips: r.chips + Math.round(rate("chips") * h), cores: r.cores }; };
export function battleDone(sim) {
  const id = sim.map.id, st = S.stats, o = sim.over, out = { win: o.win, stars: o.stars, kills: sim.kills, first: false };
  st.kills += sim.kills; st.bosses += sim.bossKills; S.killQ += sim.kills; track("kill", sim.kills); track("wave", Math.max(0, sim.wave - (o.win ? 0 : 1)));
  const loot = D.prod.loot(lvl("radar")) * (1 + .5 * S.prestige);
  if (id === "endless") { const w = Math.max(0, sim.wave - 1); out.best = w > st.endless; st.endless = Math.max(st.endless, w); out.r = { scrap: Math.round(hour("scrap") * Math.min(3, w * .05) * loot), chips: Math.round(hour("chips") * Math.min(3, w * .04)) }; xp(Math.min(40, 5 + w)); }
  else {
    const base = reward(id), t = S.terr[id], mode = sim.o.mode || 0;
    if (o.win) {
      st.wins++; track("win"); let f = .25, cores = 0;
      if (!t) { S.terr[id] = { s: o.stars }; f = 1; cores = base.cores; out.first = true; out.unlock = S.prestige ? [] : D.TKEYS.filter((k) => D.TOWERS[k].need === owned()); out.unlockB = S.prestige ? [] : D.BKEYS.filter((k) => D.BUILDINGS[k].need === owned()); }
      else if (mode) { if (o.stars > (t.n || 0)) { cores = (o.stars - (t.n || 0)) * 10; if (!t.n) f = 1.5; t.n = o.stars; } else f = .6; }
      else { if (o.stars > t.s) { cores = (o.stars - t.s) * 5; t.s = o.stars; } if (t.sg) { t.sg = 0; f = .8; cores += 8; out.siege = true; } }
      out.r = { scrap: Math.round(base.scrap * f * loot), chips: Math.round(base.chips * f * loot), cores }; xp(out.first ? 20 : 10);
    } else { out.r = { scrap: Math.round(base.scrap * .15 * sim.wave / sim.waves), chips: 0, cores: 0 }; xp(3); }
  }
  give(out.r, true); return out;
}
export function doPrestige() {
  if (owned() < D.TERR.length) return false; const f = fresh(), k = ["cores", "stats", "ach", "daily", "miss", "free", "pass", "skins", "skin", "slot3", "born", "killQ", "tut", "boost"];
  const keep = Object.fromEntries(k.map((x) => [x, S[x]])); S = { ...f, ...keep, prestige: S.prestige + 1, scrap: 1500 }; S.cores += 200; save(); bus.emit("reload"); return true;
}
