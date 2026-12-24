// Hrubý odhad postupu: hráč s N sedeniami denne. node tools/econ.mjs
import * as D from "../js/data.js";
for (const [ses, min] of [[2, 12], [4, 20], [8, 30]]) {
  let t = 0, scrap = 150, chips = 0, own = 0, last = 0, log = []; const b = Object.fromEntries(D.BKEYS.map((k) => [k, { l: k === "hq" || k === "scrap" ? 1 : 0, u: 0 }])), tw = Object.fromEntries(D.TKEYS.map((k) => [k, 0]));
  const rate = (k) => D.prod[k](b[k].l) * D.prod.crew(b.quarters.l) * (1 + .05 * own);
  const adv = (s) => { t += s; }; const collect = () => { const el = Math.min(t - last, D.prod.hours(b.depot.l) * 3600); scrap += rate("scrap") * el; chips += rate("chips") * el; last = t; };
  const spend = () => { let any = 1; while (any) { any = 0;
    const busy = D.BKEYS.filter((k) => b[k].u > t).length;
    const opts = []; if (busy < 2) for (const k of D.BKEYS) { if (b[k].u > t || D.BUILDINGS[k].need > own || b[k].l >= D.BUILDINGS[k].max) continue; if (k === "hq" ? own < D.hqNeed(b.hq.l + 1) : b[k].l >= D.bCap(b.hq.l)) continue; opts.push([D.bCost(k, b[k].l), () => { b[k].l++; b[k].u = t + D.bTime(b[k].l - 1); }]); }
    for (const k of D.TKEYS) if (D.TOWERS[k].need <= own && tw[k] < D.prod.mastery(b.armory.l) && tw[k] < 25) opts.push([D.masteryCost(k, tw[k]), () => tw[k]++]);
    opts.sort((a, b) => a[0].scrap - b[0].scrap); for (const [c, f] of opts) if (c.scrap <= scrap && c.chips <= chips) { scrap -= c.scrap; chips -= c.chips; f(); any = 1; break; } } };
  for (let day = 1; day <= 60 && own < 20; day++) for (let s = 0; s < ses; s++) {
    let left = min * 60; while (left > 0) { collect(); spend();
      const av = D.TKEYS.filter((k) => D.TOWERS[k].need <= own); const m = av.map((k) => tw[k]).sort((a, b) => b - a).slice(0, 5).reduce((a, b) => a + b, 0) / Math.min(5, av.length);
      const dt = 200 + own * 8; if (own < 20 && m >= own * 1.0 - 1) { const r = D.winReward(own); scrap += r.scrap; chips += r.chips; scrap += rate("scrap") * 3600; chips += rate("chips") * 3600; own++; log.push(own + "@d" + day); } else { const r = D.winReward(Math.max(0, own - 1)); scrap += r.scrap * .3; chips += r.chips * .3; scrap += rate("scrap") * 900; chips += rate("chips") * 900; }
      adv(dt); left -= dt; } adv(86400 / ses - min * 60); }
  console.log(ses + "x" + min + "min", log.join(" "), "| hq", b.hq.l, "scrapyard", b.scrap.l, "arm", b.armory.l, "mast", Object.values(tw).join(","), "rate/h", Math.round(rate("scrap") * 3600), "chips/h", Math.round(rate("chips") * 3600));
}
