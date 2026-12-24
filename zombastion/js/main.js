// Štart hry, prepínanie obrazoviek, hlavná slučka.
import { E, initEngine, setQuality, render, input } from "./engine.js"; import * as G from "./state.js"; import * as N from "./net.js"; import * as U from "./ui.js"; import * as D from "./data.js";
import { Home } from "./home.js"; import { World } from "./world.js"; import { Battle } from "./battle.js"; import { T, L, lang, fmt } from "./i18n.js"; import { sfx, unlockAudio } from "./audio.js"; import { initAds } from "./ads.js"; import { ico } from "./icons.js";
const $ = (s) => document.querySelector(s), canvas = $("#c"); let view = null, name = "", ready = false; document.documentElement.lang = lang;
const phone = matchMedia("(pointer:coarse)").matches; let q; try { q = localStorage.zb_q; } catch {} const autoQ = q === undefined || q === null; q = autoQ ? (phone ? 1 : 2) : +q;
function fail() { $("#boot").innerHTML = `<h1>Zombastion</h1><p>${T("Tvoj prehliadač nepodporuje WebGL 2. Skús Chrome, Firefox alebo Safari.", "Your browser doesn't support WebGL 2. Try Chrome, Firefox or Safari.")}</p>`; }
try { initEngine(canvas, q); } catch (e) { console.error(e); fail(); throw e; }
canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); G.save(); location.reload(); });
function show(n, make) { view?.dispose(); view = null; name = n; view = make(); view.t0 = 0; document.body.dataset.view = n; document.querySelectorAll("#nav [data-go]").forEach((b) => b.classList.toggle("on", b.dataset.go === n)); U.badges(); }
const app = U.app;
app.go = (k) => { if (k === "base") { if (name !== "base") { show("base", () => new Home(U.building)); view.onFly = U.fly; } } else if (k === "map") { if (name !== "map") show("map", () => new World(U.territory)); } else ({ arm: U.armoury, tasks: U.tasks, cup: U.ranks, shop: U.shop, pass: U.pass, account: () => U.account(), settings: () => U.settings() })[k]?.(); };
app.refresh = () => { if (name === "battle") return; const n = name; name = ""; app.go(n); };
app.fight = async (map, o) => {
  const end = map.id === "endless", run = end ? N.startRun() : null; if (end) o.seed = Math.floor(Math.random() * 1e6);
  show("battle", () => new Battle(map, o, async (sim) => { const id = end ? await run : null, out = G.battleDone(sim); let score = null; if (end && id) score = await N.finishRun(id, Math.max(0, sim.wave - 1), sim.kills); U.result(sim, out, score); N.push(true); U.badges(); }));
  view.onPause = () => { view.paused = true; const v = view; U.settings({ resume: () => { v.paused = false; }, quit: () => { v.paused = false; v.sim.lives = 0; v.sim.end(false); } }); };
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-go]"); if (!b?.dataset.go || !ready) return; sfx("click"); app.go(b.dataset.go); });
addEventListener("pointerdown", unlockAudio, { passive: true }); addEventListener("keydown", unlockAudio);
addEventListener("keydown", (e) => { if (!(view instanceof Battle) || U.isOpen() || e.target.closest?.("input")) return; const n = +e.key; if (n || e.key === "0") { const c = view.el.querySelectorAll(".card")[(n || 10) - 1]; if (c) view.choose(c.dataset.t); } if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); view.act("wave"); } if (e.key === "p") view.onPause(); if (e.key === "Escape") { view.pick = null; view.pads.visible = false; view.aim = false; view.cardsUI(); view.select(null); } });
input(canvas, () => (view && ready && !U.isOpen() ? { rig: view.rig, tap: (x, y) => view.tap?.(x, y), hover: (x, y) => view.hover?.(x, y) } : { rig: view?.rig }));
E.onResize = () => { clearTimeout(E.rt); E.rt = setTimeout(() => view?.layout(), 60); };

G.bus.on("built", (k) => { if (name === "base") view.put(k, true); else U.toast(`${L(D.BUILDINGS[k].name)}: ${T("hotovo", "done")}`, "good"); U.badges(); });
G.bus.on("reload", () => { if (name !== "battle") app.refresh(); U.badges(); }); G.bus.on("auth", () => U.badges()); G.bus.on("res", () => { if (ready) U.badges(); });
G.bus.on("mission", () => { sfx("coin"); U.toast(`${ico("check", 16)} ${T("Misia splnená", "Mission complete")}`, "good"); }); G.bus.on("passlv", (l) => U.toast(`${ico("pass", 16)} ${T("Preukaz: úroveň", "Pass level")} ${l}`, "good"));
G.bus.on("siege", () => { U.toast(T("Horda napadla jedno z tvojich území!", "The horde is attacking one of your territories!"), "bad"); if (name === "map") app.refresh(); U.badges(); });
G.bus.on("toast", () => U.toast(T("Načítaná novšia hra z iného zariadenia", "Loaded a newer game from another device"))); G.bus.on("day", () => U.badges());
G.bus.on("grant", ({ kind, r }) => U.toast(`${{ code: T("Kód uplatnený", "Code redeemed"), friend: T("Odmena za priateľa", "Friend reward"), weekly: T("Odmena z rebríčka", "Ranking reward"), world: T("Spoločný cieľ splnený", "World goal reached") }[kind] || T("Odmena", "Reward")} ${Object.entries(r).map(([k, v]) => ico(k, 16) + fmt(v)).join(" ")}`, "good"));

let last = performance.now(), slow = 0, frames = 0, sec = 0;
function loop(t) {
  requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; if (document.hidden || !view) return; const dt = Math.min(.1, raw); view.frame(dt); render(); U.bars();
  if ((sec += dt) > 1) { sec = 0; G.tick(); U.tickModal(); if (G.dirty) N.push(); }
  if (autoQ && ready && raw < .5) { frames++; slow += raw; if (frames >= 90) { const f = frames / slow; if (f < 27 && E.quality > 0) setQuality(E.quality - 1); frames = slow = 0; } }
}
document.addEventListener("visibilitychange", () => { if (document.hidden) { G.save(); N.push(true); if (view instanceof Battle && !view.sim.over && !U.isOpen()) view.onPause(); } else { last = performance.now(); G.tick(); } }); addEventListener("pagehide", () => G.save());

async function start() {
  const r = new URLSearchParams(location.search).get("r"); if (r && /^\w{3,16}$/.test(r)) { try { sessionStorage.zb_ref = r; } catch {} history.replaceState(null, "", location.pathname); }
  await Promise.race([document.fonts?.ready, new Promise((k) => setTimeout(k, 1500))]); G.tick(); U.shell(); app.go("base"); view.frame(.016); render(); requestAnimationFrame(loop); initAds();
  const b = $("#boot"), isNew = G.owned() === 0 && !G.S.stats.kills; b.classList.add("ready"); b.querySelector(".load").hidden = true; const p = b.querySelector(".play"); p.hidden = false; p.textContent = isNew ? T("Hrať zadarmo", "Play free") : T("Späť na základňu", "Back to base"); b.querySelector(".pitch").textContent = T("Postav základňu. Rozmiestni veže. Vezmi si mesto späť od mŕtvych.", "Build your base. Place your towers. Take the city back from the dead."); const li = b.querySelector(".login"); li.textContent = N.N.user ? `${T("Prihlásený:", "Signed in:")} ${N.N.user}` : T("Mám účet", "I have an account"); li.hidden = false;
  const cloud = N.boot(); const enter = async (login) => { unlockAudio(); sfx("click"); ready = true; b.classList.add("gone"); setTimeout(() => b.remove(), 600); document.body.classList.add("in"); if (login && !N.N.user) { U.account("login"); return; } if (isNew && !N.N.user && G.owned() === 0) { app.fight(D.TERR[0], { mode: 0 }); return; } await Promise.race([cloud, new Promise((k) => setTimeout(k, 1500))]); if (name === "battle" || U.isOpen()) return; const s = (G.now() - G.S.last) / 1e3; if (s > 600) { const c = { scrap: G.accrued("scrap"), chips: G.accrued("chips") }; if (c.scrap > 1) U.offline(c, s); } else if (G.dailyReady() && G.owned()) U.tasks(); };
  p.onclick = () => enter(false); li.onclick = () => enter(true); if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
}
start();
if (location.hostname === "localhost") window.__zb = { G, U, E, get view() { return view; }, D };
