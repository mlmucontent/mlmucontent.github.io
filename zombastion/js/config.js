// Nastavenia prevádzky. Publishable kľúč je verejný, tabuľky chráni RLS a prístup ide len cez funkcie.
export const CONFIG = {
  api: "https://uqrokbfnsczfywppagvx.supabase.co",
  key: "sb_publishable_1zvj4D0YXztprOx-UvsAyg_ic3Y3A-H",
  url: "https://mlmucontent.github.io/zombastion/",
  // Monetizácia: všetko je vypnuté, kým sem niečo nedoplníš.
  ads: "none",       // "none" = bonusy zadarmo, "crazygames" = odmeňované reklamy na portáli CrazyGames
  payLinks: {},      // napr. { starter: "https://ko-fi.com/s/…", s: "…", m: "…", l: "…" }; kupujúci dostane kód, ktorý zadá v obchode
};
