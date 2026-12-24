// Účet, cloud a rebríček. Hra funguje aj bez pripojenia, vtedy sa ukladá len v prehliadači.
import { CONFIG } from "./config.js";
import { S, replaceState, clean, bus, give, save, owned } from "./state.js";
const AK = "zombastion_auth";
let A = null; try { A = JSON.parse(localStorage.getItem(AK)); } catch {}
export const N = { get user() { return A?.name || null; }, friends: 0, status: "" };
const store = (a) => { A = a; try { a ? localStorage.setItem(AK, JSON.stringify(a)) : localStorage.removeItem(AK); } catch {} bus.emit("auth"); };
const mail = (n) => `${n.toLowerCase()}@players.zombastion.invalid`;
async function http(path, body, token) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try {
    const r = await fetch(CONFIG.api + path, { method: "POST", signal: c.signal, headers: { apikey: CONFIG.key, "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) }, body: JSON.stringify(body || {}) });
    const j = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error(j?.error || j?.error_code || j?.message || "http"), { status: r.status }); return j;
  } catch (e) { if (!e.status) throw Object.assign(new Error("offline"), { status: 0 }); throw e; } finally { clearTimeout(t); }
}
const session = (j, x) => ({ ...x, t: j.access_token, r: j.refresh_token, exp: Date.now() + j.expires_in * 1000 - 6e4 });
let refreshing = null;
async function token() {
  if (!A) return null; if (Date.now() < A.exp) return A.t;
  refreshing ||= http("/auth/v1/token?grant_type=refresh_token", { refresh_token: A.r }).then((j) => store(session(j, { name: A.name, rev: A.rev }))).catch((e) => { if (e.status >= 400 && e.status < 500 && e.status !== 429) store(null); throw e; }).finally(() => { refreshing = null; });
  await refreshing; return A?.t;
}
const rpc = async (f, b, anon) => http("/rest/v1/rpc/" + f, b, anon && !A ? null : await token());

export async function signup(name, password, ref) { const r = await http("/functions/v1/account", { action: "signup", name, password, ref }); await login(name, password, true); return r.recovery; }
export async function resetPw(name, code, password) { const r = await http("/functions/v1/account", { action: "reset", name, code, password }); return r.recovery; }
export async function deleteAccount() { await http("/functions/v1/account", { action: "delete" }, await token()); store(null); }
/** Vráti { cloud } ak treba, aby si hráč vybral medzi uloženou a miestnou hrou. */
let hold = false; // počas prihlasovania a výberu hry sa nič neukladá, aby sa neprepísala rozohraná hra
export async function login(name, password, isNew) {
  hold = true; let r; try { r = await signIn(name, password, isNew); } catch (e) { if (A && !A.name) store(null); hold = false; throw e; }
  if (!r.cloud) { hold = false; if (r.fresh) await push(true); } return r;
}
/** Hráč si vybral: hra z cloudu alebo z tohto zariadenia. */
export async function choose(r, cloud) { A.rev = r.rev; store(A); hold = false; if (cloud) replaceState(r.cloud); else await push(true); }
async function signIn(name, password, isNew) {
  const j = await http("/auth/v1/token?grant_type=password", { email: mail(name), password }); store(session(j, { name, rev: 0 }));
  const me = await rpc("me"); if (me) { A.name = me.name; N.friends = me.friends; store(A); }
  if (isNew) return { fresh: 1 };
  const c = await rpc("load_save"); if (!c) return { fresh: 1 };
  if (owned() === 0 && S.stats.kills < 50) { A.rev = c.rev; store(A); replaceState(c.data); return {}; } return { cloud: c.data, rev: c.rev };
}
export const logout = () => store(null);
let busy = false, lastPush = 0;
export async function push(force) {
  if (!A || busy || hold || (!force && Date.now() - lastPush < 20000)) return; busy = true; lastPush = Date.now();
  try {
    clean(); const r = await rpc("push_save", { p_data: S, p_base: A.rev || 0 });
    if (r.ok) { A.rev = r.rev; try { localStorage.setItem(AK, JSON.stringify(A)); } catch {} N.status = "ok"; }
    else if (r.data) { A.rev = r.rev; store(A); replaceState(r.data); bus.emit("toast", "cloud"); }
    if (S.killQ > 0) { const n = S.killQ; await rpc("add_kills", { p_n: n }); S.killQ = Math.max(0, S.killQ - n); }
  } catch (e) { N.status = e.message; } finally { busy = false; }
}
/** Po prihlásení a pri štarte: novšia hra z iného zariadenia, odmeny z pošty. */
export async function boot() {
  if (!A) return; try { const c = await rpc("load_save"); if (c && c.rev > (A.rev || 0)) { A.rev = c.rev; store(A); replaceState(c.data); } const me = await rpc("me"); if (me) N.friends = me.friends; await rpc("claim_weekly"); await mailbox(); N.status = "ok"; bus.emit("auth"); } catch (e) { N.status = e.message; }
}
export async function mailbox() { const g = await rpc("claim_grants"); for (const x of g || []) { const r = give(x.payload, x.kind === "code"); bus.emit("grant", { kind: x.kind, r, p: x.payload }); } if (g?.length) { save(); await push(true); } return g; }
export async function redeem(code) { const r = await rpc("redeem_code", { p_code: code }); if (r === "ok") await mailbox(); return r; }
export const board = () => rpc("leaderboard", {}, true);
export const startRun = async () => { if (!A) return null; try { return await rpc("start_run"); } catch { return null; } };
export const finishRun = async (id, waves, kills) => { if (!A || !id) return null; try { return await rpc("finish_run", { p_run: id, p_waves: waves, p_kills: kills }); } catch { return null; } };
