// Pre každé územie nájde silu hordy, ktorú bot s očakávanou metou ešte zvládne na 3 hviezdy, a z nej odvodí HPK.
import { play, meta } from "./balance.mjs"; import { TERR, terrHp } from "../js/data.js";
const out = [];
for (const t of TERR) {
  const base = terrHp(t.id); let lo = .3, hi = 40;
  const ok = (k) => { const m = meta(t.id); const s = play(t, { ...m, hpk: k / base }); return s.over?.win && s.over.stars === 3; };
  for (let n = 0; n < 9; n++) { const mid = Math.sqrt(lo * hi); ok(mid) ? (lo = mid) : (hi = mid); }
  const frac = Math.min(.85, .32 + t.id * .045); out.push(+(lo * frac).toFixed(2)); console.error(t.id, lo.toFixed(2), "->", out.at(-1));
}
console.log(JSON.stringify(out));
