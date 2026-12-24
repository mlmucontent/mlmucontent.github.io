// Bot odohrá všetky územia s rozumnou metou a vypíše, či sa dajú vyhrať. node tools/balance.mjs [endless]
import { Sim } from "../js/sim.js";
import { TERR, ENDLESS, TOWERS, TKEYS, COLS, ROWS, prod } from "../js/data.js";
export function play(map, meta, smart = 1, max = 3000) {
  const s = new Sim({ map, ...meta, seed: 5 }); const cells = [];
  const pc = [...s.path].map((c) => c.split(",").map(Number)).filter(([x, y]) => x >= 0 && x < COLS && y >= 0);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (s.canBuild(x, y)) cells.push([x, y]);
  const cover = (x, y, r) => pc.filter(([a, b]) => (a - x) ** 2 + (b - y) ** 2 <= r * r).length;
  const avail = TKEYS.filter((k) => meta.unlocked(k)); let n = 0, i = 0;
  const cyc = ["bow", "gun", "saw", "cannon", "gun", "cryo", "bow", "tesla", "flame", "laser", "cannon", "rocket", "tesla", "rail", "laser", "rocket"].filter((k) => avail.includes(k));
  s.callWave();
  while (!s.over && s.t < max) {
    s.step(1 / 30); s.ev.length = 0;
    if (++n % 30) continue;
    const up = s.tw.filter((t) => t.lv < 4).sort((a, b) => a.lv - b.lv || b.cov - a.cov)[0];
    if (s.tw.length < 3 + s.wave * .55 * smart || !up) {
      const k = cyc[i % cyc.length]; if (s.parts >= TOWERS[k].cost) { const c = cells.filter(([x, y]) => s.canBuild(x, y)).sort((a, b) => cover(b[0], b[1], TOWERS[k].range) - cover(a[0], a[1], TOWERS[k].range))[0]; if (c) { const t = s.build(k, ...c); t.cov = cover(c[0], c[1], TOWERS[k].range); i++; } }
    } else if (s.parts >= s.upCost(up)) s.upgrade(up, up.k === "gun" ? 1 : 0);
    if (smart >= 1 && s.en.length > 6) { const f = s.en.reduce((a, b) => (b.d > a.d ? b : a)); if (s.cd.strike <= 0) s.skill("strike", f.x, f.y); s.skill("rage"); }
  }
  return s;
}
// očakávaná meta, keď hráč príde na územie i
export const meta = (i, d = 0) => { const m = Math.max(0, Math.round(i * 1.0 + d)); return { mastery: Object.fromEntries(TKEYS.map((k) => [k, Math.min(25, m)])), parts: prod.parts(Math.max(0, Math.round((i - 2) * .6))), lives: prod.lives(Math.max(0, Math.round((i - 3) * .55))), unlocked: (k) => TOWERS[k].need <= i }; };
if (process.argv[1].endsWith("balance.mjs")) {
  if (process.argv[2]) for (const i of [5, 10, 15, 20]) { const s = play(ENDLESS, meta(i)); console.log("endless meta", i, "wave", s.wave, Math.round(s.t) + "s"); }
  else for (const t of TERR) { const row = [[0, 1], [-3, 1], [3, 1], [0, .6]].map(([d, sm]) => { const s = play(t, meta(t.id, d), sm); return (s.over ? (s.over.win ? "W" + s.over.stars : "L" + s.wave) : "??") + " " + s.lives + "/" + s.maxLives + " " + Math.round(s.t) + "s"; }); console.log(String(t.id).padStart(2), t.name[1].padEnd(22), row.join(" | ")); }
}
