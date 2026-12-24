// Odmeňované bonusy. Bez poskytovateľa sú zadarmo; na CrazyGames ich nahradí skutočná reklama.
import { CONFIG } from "./config.js";
export const adsOn = () => CONFIG.ads !== "none";
let sdk = null;
export async function initAds() {
  if (CONFIG.ads !== "crazygames") return;
  await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js"; s.onload = ok; s.onerror = no; document.head.append(s); }).then(async () => { sdk = window.CrazyGames?.SDK; await sdk?.init(); }).catch(() => {});
}
/** true = hráč si odmenu zaslúžil. */
export function rewarded() { if (!adsOn()) return Promise.resolve(true); if (!sdk) return Promise.resolve(false); return new Promise((ok) => sdk.ad.requestAd("rewarded", { adStarted() {}, adFinished: () => ok(true), adError: () => ok(false) })); }
