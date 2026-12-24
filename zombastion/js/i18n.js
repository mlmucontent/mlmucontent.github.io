// Dvojjazyčné texty: T("sk","en") alebo L(["sk","en"]).
const store = (() => { try { return localStorage; } catch { return null; } })();
const nav = typeof navigator !== "undefined" ? navigator.language || "en" : "sk";
export let lang = store?.getItem("zb_lang") || (/^(sk|cs)/i.test(nav) ? "sk" : "en");
export const T = (sk, en) => (lang === "sk" ? sk : en);
export const L = (a) => (Array.isArray(a) ? a[lang === "sk" ? 0 : 1] : a);
export function setLang(l) { try { store.setItem("zb_lang", l); } catch {} location.reload(); }
export const fmt = (n) => {
  n = Math.floor(n);
  if (n < 1e4) return n.toLocaleString(lang === "sk" ? "sk-SK" : "en-US");
  const u = ["K", "M", "B", "T"]; let i = -1;
  while (n >= 1000 && i < 3) { n /= 1000; i++; }
  return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)) + u[i];
};
export const dur = (s) => {
  s = Math.max(0, Math.ceil(s));
  if (s < 60) return s + " s";
  if (s < 3600) return Math.floor(s / 60) + " min" + (s % 60 && s < 600 ? " " + (s % 60) + " s" : "");
  if (s < 86400) return Math.floor(s / 3600) + " h " + Math.floor((s % 3600) / 60) + " min";
  return Math.floor(s / 86400) + " d " + Math.floor((s % 86400) / 3600) + " h";
};
