// Všetky herné čísla na jednom mieste. Vyváženie overuje tools/balance.mjs.

/* ---------- VEŽE ---------- */
// dmg = poškodenie zásahu, rate = zásahy/s, armor = koľko panciera ignoruje (0..1), air = vie na lietajúcich
export const TOWERS = {
  gun: { name: ["Guľomet", "Machine gun"], cost: 60, range: 2.6, dmg: 5.5, rate: 5, air: 1, need: 0,
    desc: ["Rýchla paľba do jedného cieľa. Slabý na pancier.", "Rapid single-target fire. Weak against armour."],
    spec: [{ name: ["Rotačák", "Minigun"], d: ["Dvojnásobná kadencia", "Double fire rate"], m: { rate: 2 } },
           { name: ["Priebojné", "Piercer"], d: ["+70 % poškodenia, ignoruje pancier", "+70% damage, ignores armour"], m: { dmg: 1.7 }, armor: 1 }] },
  bow: { name: ["Balista", "Ballista"], cost: 80, range: 4, dmg: 26, rate: 0.95, pierce: 3, armor: .4, air: 1, need: 0,
    desc: ["Šíp prebodne viac zombíkov v rade.", "Its bolt pierces several zombies in a row."],
    spec: [{ name: ["Trojstrel", "Triple shot"], d: ["Tri šípy naraz", "Three bolts at once"], m: {}, multi: 3 },
           { name: ["Harpúna", "Harpoon"], d: ["2,4× poškodenie, prebodne 8", "2.4× damage, pierces 8"], m: { dmg: 2.4 }, pierce: 8 }] },
  saw: { name: ["Kotúčová píla", "Buzz saw"], cost: 90, range: 1.45, dmg: 6.5, rate: 7, aoe: 1, armor: .3, need: 1,
    desc: ["Reže všetko tesne okolo seba.", "Shreds everything right next to it."],
    spec: [{ name: ["Mlynček", "Grinder"], d: ["+90 % poškodenia", "+90% damage"], m: { dmg: 1.9 } },
           { name: ["Dlhé ramená", "Long arms"], d: ["+45 % dosah, +35 % poškodenia", "+45% range, +35% damage"], m: { range: 1.45, dmg: 1.35 } }] },
  cannon: { name: ["Kanón", "Cannon"], cost: 130, range: 3.3, dmg: 44, rate: .75, splash: 1.1, armor: .5, need: 2,
    desc: ["Výbušný granát zasiahne celý chumeľ.", "Explosive shells hit a whole cluster."],
    spec: [{ name: ["Húfnica", "Howitzer"], d: ["+50 % výbuch, +60 % poškodenia", "+50% blast, +60% damage"], m: { dmg: 1.6, splash: 1.5 } },
           { name: ["Triešťák", "Shrapnel"], d: ["Dvojnásobná kadencia", "Double fire rate"], m: { rate: 2 } }] },
  cryo: { name: ["Mrazák", "Cryo"], cost: 90, range: 2.4, dmg: 7, rate: 1.1, aoe: 1, slow: .4, armor: 1, air: 1, need: 3,
    desc: ["Spomaľuje všetkých v dosahu.", "Slows everyone in range."],
    spec: [{ name: ["Absolútna nula", "Absolute zero"], d: ["Spomalenie 62 %", "62% slow"], m: { dmg: 1.4 }, slow: .62 },
           { name: ["Krehkosť", "Brittle"], d: ["Zmrazení dostávajú +35 % poškodenia", "Chilled enemies take +35% damage"], m: { dmg: 1.6 }, brittle: .35 }] },
  flame: { name: ["Plameňomet", "Flamethrower"], cost: 120, range: 2.1, dmg: 4.2, rate: 7, cone: .5, burn: 8, armor: .6, need: 5,
    desc: ["Podpáli skupinu, tá potom dohorieva.", "Sets groups alight; they keep burning."],
    spec: [{ name: ["Napalm", "Napalm"], d: ["Trojnásobné dohorievanie", "Triple burn damage"], m: { burn: 3 } },
           { name: ["Dračí dych", "Dragon breath"], d: ["+40 % dosah, +60 % poškodenia", "+40% range, +60% damage"], m: { range: 1.4, dmg: 1.6 } }] },
  tesla: { name: ["Tesla", "Tesla coil"], cost: 170, range: 2.8, dmg: 27, rate: 1.25, chain: 4, armor: .8, air: 1, need: 7,
    desc: ["Blesk preskakuje medzi cieľmi.", "Lightning jumps between targets."],
    spec: [{ name: ["Búrka", "Storm"], d: ["Preskočí na 10 cieľov", "Chains to 10 targets"], m: { dmg: 1.15 }, chain: 10 },
           { name: ["Preťaženie", "Overload"], d: ["+60 % poškodenia, omračuje", "+60% damage, stuns"], m: { dmg: 1.6 }, stun: .35 }] },
  laser: { name: ["Laser", "Laser"], cost: 200, range: 3.5, dmg: 3.2, rate: 10, beam: 1, ramp: 3, armor: 1, air: 1, need: 10,
    desc: ["Lúč silnie, kým páli do jedného cieľa. Ignoruje pancier.", "Beam grows stronger on one target. Ignores armour."],
    spec: [{ name: ["Prizma", "Prism"], d: ["Tri lúče naraz", "Three beams at once"], m: { dmg: .8 }, multi: 3 },
           { name: ["Rezač", "Cutter"], d: ["Silnie až na 7×", "Ramps up to 7×"], m: { dmg: 1.1 }, ramp: 7 }] },
  rocket: { name: ["Raketomet", "Rocket pod"], cost: 240, range: 5, dmg: 62, rate: .85, splash: 1.25, homing: 1, armor: .6, air: 1, need: 13,
    desc: ["Navádzané rakety na veľkú diaľku.", "Homing rockets with long reach."],
    spec: [{ name: ["Salva", "Salvo"], d: ["Vypúšťa po troch", "Fires three at a time"], m: { dmg: .75 }, multi: 3 },
           { name: ["Hlavica", "Warhead"], d: ["2,3× poškodenie, väčší výbuch", "2.3× damage, bigger blast"], m: { dmg: 2.3, splash: 1.35 } }] },
  rail: { name: ["Railgun", "Railgun"], cost: 320, range: 7.5, dmg: 270, rate: .34, line: 1, armor: 1, air: 1, need: 16,
    desc: ["Jeden výstrel cez celú mapu. Zabíja bossov.", "One shot across the whole map. Boss killer."],
    spec: [{ name: ["Dvojhlaveň", "Twin rail"], d: ["Dvojnásobná kadencia", "Double fire rate"], m: { rate: 2 } },
           { name: ["Popravca", "Executioner"], d: ["2× poškodenie, bossom 3×", "2× damage, 3× to bosses"], m: { dmg: 2 }, boss: 1.5 }] },
};
export const TKEYS = Object.keys(TOWERS);
export const LV_COST = [1, .9, 1.5, 2.8];           // cena stavby a vylepšení ako násobok základu
export const LV_DMG = [1, 1.65, 2.7, 4.2];
export const LV_RANGE = [1, 1.06, 1.12, 1.18];
export const MASTERY_MAX = 25;
export const masteryMul = (l) => 1 + .12 * (l || 0);
export const masteryCost = (k, l) => ({
  scrap: Math.round(TOWERS[k].cost * 3 * 1.8 ** l / 10) * 10,
  chips: l < 2 ? 0 : Math.round(TOWERS[k].cost * .16 * 1.8 ** (l - 2)),
});

/** Výsledné štatistiky veže: úroveň v boji 1..4, špecializácia, trvalé majstrovstvo. */
export function towerStats(k, lv = 1, spec = -1, mastery = 0, dmgMul = 1) {
  const t = TOWERS[k], s = spec >= 0 ? t.spec[spec] : null, m = s?.m || {};
  return {
    dmg: t.dmg * LV_DMG[lv - 1] * masteryMul(mastery) * (m.dmg || 1) * dmgMul,
    rate: t.rate * (m.rate || 1), range: t.range * LV_RANGE[lv - 1] * (m.range || 1),
    splash: (t.splash || 0) * (m.splash || 1), burn: (t.burn || 0) * LV_DMG[lv - 1] * masteryMul(mastery) * (m.burn || 1) * dmgMul,
    armor: s?.armor ?? t.armor ?? 0, pierce: s?.pierce ?? t.pierce ?? 0, slow: s?.slow ?? t.slow ?? 0, chain: s?.chain ?? t.chain ?? 0,
    ramp: s?.ramp ?? t.ramp ?? 0, multi: s?.multi || 1, stun: s?.stun || 0, brittle: s?.brittle || 0, boss: s?.boss || 1,
  };
}

/* ---------- NEPRIATELIA ---------- */
// cost = váha v rozpočte vlny, hurt = životy, ktoré uberie bráne
export const ENEMIES = {
  walker: { name: ["Chodec", "Walker"], hp: 34, speed: .74, armor: 0, cost: 1, pay: 5, hurt: 1, from: 0, size: 1 },
  runner: { name: ["Bežec", "Runner"], hp: 24, speed: 1.5, armor: 0, cost: 1.1, pay: 5, hurt: 1, from: 1, size: .92 },
  crawler: { name: ["Plazivec", "Crawler"], hp: 13, speed: .98, armor: 0, cost: .45, pay: 2, hurt: 1, from: 2, size: .8 },
  riot: { name: ["Ťažkoodenec", "Riot cop"], hp: 60, speed: .66, armor: 7, cost: 2.4, pay: 10, hurt: 1, from: 4, size: 1.08 },
  crow: { name: ["Mutovaná vrana", "Mutant crow"], hp: 30, speed: 1.25, armor: 0, cost: 1.6, pay: 7, hurt: 1, from: 6, size: .9, fly: 1 },
  screamer: { name: ["Kričiačka", "Screamer"], hp: 70, speed: .78, armor: 0, cost: 3, pay: 13, hurt: 1, from: 8, size: 1.05, aura: 1 },
  bloater: { name: ["Nafúknutý", "Bloater"], hp: 150, speed: .56, armor: 1, cost: 4, pay: 16, hurt: 2, from: 10, size: 1.35, burst: 1 },
  brute: { name: ["Hromotĺk", "Brute"], hp: 300, speed: .54, armor: 5, cost: 7.5, pay: 28, hurt: 3, from: 9, size: 1.6 },
  boss: { name: ["Behemot", "Behemoth"], hp: 1150, speed: .5, armor: 6, cost: 40, pay: 180, hurt: 10, from: 99, size: 2.6, boss: 1 },
};

/* ---------- ÚZEMIA ---------- */
const P = {
  A: [[[-1, 4], [3, 4], [3, 1], [7, 1], [7, 7], [11, 7], [11, 3], [15, 3]]],
  B: [[[-1, 1], [12, 1], [12, 4], [2, 4], [2, 7], [15, 7]]],
  C: [[[-1, 7], [2, 7], [2, 2], [5, 2], [5, 6], [8, 6], [8, 2], [11, 2], [11, 6], [15, 6]]],
  D: [[[-1, 1], [4, 1], [4, 7], [10, 7], [10, 1], [13, 1], [13, 5], [15, 5]]],
  E: [[[-1, 1], [6, 1], [6, 4], [10, 4], [10, 2], [13, 2], [13, 6], [15, 6]], [[-1, 7], [6, 7], [6, 4], [10, 4], [10, 2], [13, 2], [13, 6], [15, 6]]],
  F: [[[-1, 0], [13, 0], [13, 8], [1, 8], [1, 3], [10, 3], [10, 6], [4, 6]]],
  G: [[[-1, 4], [2, 4], [2, 0], [6, 0], [6, 8], [9, 8], [9, 3], [12, 3], [12, 6], [15, 6]]],
  H: [[[-1, 2], [4, 2], [4, 6], [9, 6], [9, 3], [15, 3]], [[7, -1], [7, 1], [9, 1], [9, 3], [15, 3]]],
  I: [[[-1, 7], [12, 7], [12, 5], [1, 5], [1, 3], [12, 3], [12, 1], [15, 1]]],
  J: [[[-1, 0], [4, 0], [4, 3], [1, 3], [1, 7], [7, 7], [7, 1], [11, 1], [11, 5], [15, 5]]],
};
const flip = (ps) => ps.map((p) => p.map(([x, y]) => [x, 8 - y]));
export const COLS = 15, ROWS = 9;
export const BIOMES = [["Predmestie", "Suburbs"], ["Priemyselná zóna", "Industrial zone"], ["Mŕtve centrum", "Dead downtown"], ["Karanténa", "Quarantine"]];
const terr = (name, layout, f, waves, boss) => ({ name, paths: f ? flip(P[layout]) : P[layout], waves, boss: !!boss });
export const TERR = [
  terr(["Lipová ulica", "Linden Street"], "A", 0, 6), terr(["Pumpa Omega", "Omega Gas Station"], "C", 0, 7),
  terr(["Základná škola", "Elementary School"], "D", 0, 8), terr(["Supermarket", "Supermarket"], "B", 1, 8),
  terr(["Futbalový štadión", "Football Stadium"], "G", 0, 9, 1),
  terr(["Vlakové depo", "Rail Depot"], "E", 0, 9), terr(["Šrotovisko Hrdza", "Rust Scrapyard"], "J", 0, 10),
  terr(["Oceliareň", "Steelworks"], "A", 1, 10), terr(["Elektráreň", "Power Plant"], "I", 0, 10),
  terr(["Rafinéria", "Refinery"], "H", 0, 12, 1),
  terr(["Metro Centrum", "Central Metro"], "C", 1, 11), terr(["Nemocnica sv. Lazara", "St. Lazarus Hospital"], "D", 1, 11),
  terr(["Obchodný dom", "Shopping Mall"], "F", 0, 10), terr(["Televízna veža", "TV Tower"], "G", 1, 12),
  terr(["Hlavné námestie", "Main Square"], "E", 1, 13, 1),
  terr(["Kontrolný bod 9", "Checkpoint 9"], "J", 1, 12), terr(["Letecká základňa", "Air Base"], "B", 0, 12),
  terr(["Biolab Theta", "Biolab Theta"], "H", 1, 13), terr(["Kráter", "The Crater"], "I", 1, 12),
  terr(["Úľ", "The Hive"], "F", 1, 14, 1),
].map((t, i) => ({ ...t, id: i, biome: Math.floor(i / 5) }));
export const ENDLESS = { ...terr(["Posledný boj", "Last Stand"], "G", 0, 9999), id: "endless", biome: 2 };

/** Sila hordy na danom území. mode: 0 normál, 1 nočná mora. */
// HPK vypočítal tools/tune.mjs podľa náročnosti trasy a očakávanej výbavy hráča.
const HPK = [1.7,2.74,3.91,5.16,1.96,4.21,3.7,4.38,10.87,2.09,7.78,8,9.36,12.83,6.45,12.23,14.8,9.09,19.91,10.7];
export const terrHp = (i, mode = 0, prestige = 0) => (HPK[i] ?? 1) * (mode ? 2.6 : 1) * 1.6 ** prestige;
export const winReward = (i) => ({ scrap: Math.round(160 * 1.42 ** i / 10) * 10, chips: i < 2 ? 0 : Math.round(6 * 1.33 ** i), cores: 10 + (TERR[i].boss ? 30 : 0) });

/* ---------- ZÁKLADŇA ---------- */
export const BUILDINGS = {
  hq: { name: ["Veliteľstvo", "Headquarters"], base: 260, grow: 1.78, max: 15, need: 0,
    desc: ["Otvára vyššie úrovne ostatných budov.", "Unlocks higher levels of all other buildings."] },
  scrap: { name: ["Šrotovisko", "Scrapyard"], base: 50, grow: 1.52, max: 20, need: 0, desc: ["Vyrába šrot.", "Produces scrap."] },
  depot: { name: ["Sklad", "Warehouse"], base: 90, grow: 1.5, max: 15, need: 0, desc: ["Predlžuje, ako dlho výroba beží bez teba.", "Extends how long production runs while you're away."] },
  armory: { name: ["Zbrojnica", "Armoury"], base: 120, grow: 1.62, max: 15, need: 1, desc: ["Zvyšuje strop majstrovstva veží.", "Raises the tower mastery cap."] },
  chips: { name: ["Elektrodielňa", "Electronics lab"], base: 220, grow: 1.55, max: 20, need: 2, desc: ["Vyrába čipy na vylepšenie veží.", "Produces chips for tower upgrades."] },
  gen: { name: ["Generátor", "Generator"], base: 200, grow: 1.6, max: 15, need: 3, desc: ["Viac súčiastok na začiatku boja.", "More parts at the start of battle."] },
  clinic: { name: ["Ošetrovňa", "Clinic"], base: 240, grow: 1.6, max: 15, need: 4, desc: ["Viac životov brány v boji.", "More gate health in battle."] },
  radar: { name: ["Radar", "Radar"], base: 400, grow: 1.62, max: 15, need: 5, desc: ["Vyššia korisť z bojov.", "More loot from battles."] },
  quarters: { name: ["Ubytovňa", "Quarters"], base: 500, grow: 1.64, max: 15, need: 6, desc: ["Preživší zrýchľujú celú výrobu.", "Survivors speed up all production."] },
};
export const BKEYS = Object.keys(BUILDINGS);
export const bCost = (k, l) => ({ // cena z úrovne l na l+1
  scrap: Math.round(BUILDINGS[k].base * BUILDINGS[k].grow ** l / 10) * 10,
  chips: l < 4 || k === "scrap" ? 0 : Math.round(BUILDINGS[k].base * .05 * 1.42 ** (l - 4)),
});
export const bTime = (l) => (l < 3 ? [0, 4, 15][l] : Math.round(45 * 1.72 ** (l - 3)));
export const hqNeed = (l) => Math.min(20, Math.round((l - 1) * 1.45)); // koľko území treba na úroveň l
export const bCap = (hq) => hq + 2;                                      // strop úrovne ostatných budov
export const prod = {
  scrap: (l) => (l ? .5 * l * 1.2 ** (l - 1) : 0), chips: (l) => (l ? .012 * l * 1.17 ** (l - 1) : 0),
  hours: (l) => 2 + l, parts: (l) => 15 * l, lives: (l) => 2 * l, loot: (l) => 1 + .08 * l, crew: (l) => 1 + .06 * l,
  mastery: (l) => 2 + 2 * l,
};
/** Koľko šrotu ušetrí jadro pri dokončení stavby. */
export const skipCost = (sec) => (sec <= 30 ? 0 : Math.max(1, Math.ceil((sec / 60) ** .75)));

/* ---------- NÁVRATY A OBCHOD ---------- */
export const DAILY = [{ scrap: 1 }, { cores: 15 }, { chips: 1 }, { cores: 25 }, { scrap: 2 }, { chips: 2 }, { cores: 80 }]; // scrap/chips = hodiny výroby
export const MISSIONS = [
  { id: "kill", n: [120, 250, 400], t: ["Zabi {n} zombíkov", "Kill {n} zombies"] },
  { id: "win", n: [1, 2, 3], t: ["Vyhraj {n}× boj", "Win {n} battles"] },
  { id: "build", n: [10, 18, 28], t: ["Postav {n} veží", "Build {n} towers"] },
  { id: "up", n: [1, 2, 3], t: ["Vylepši {n}× budovu alebo vežu na základni", "Upgrade {n} buildings or towers at base"] },
  { id: "collect", n: [4, 8, 12], t: ["Vyzbieraj výrobu {n}×", "Collect production {n} times"] },
  { id: "skill", n: [3, 5, 8], t: ["Použi {n}× schopnosť v boji", "Use {n} battle abilities"] },
  { id: "spec", n: [1, 2, 3], t: ["Špecializuj {n} veže", "Specialise {n} towers"] },
  { id: "wave", n: [10, 18, 28], t: ["Prežij {n} vĺn", "Survive {n} waves"] },
];
export const ACH = [
  { id: "kills", s: "kills", n: [100, 1000, 5000, 25000, 100000], t: ["Vyhladzovač", "Exterminator"], d: ["Zabi {n} zombíkov", "Kill {n} zombies"] },
  { id: "terr", s: "owned", n: [1, 5, 10, 15, 20], t: ["Dobyvateľ", "Conqueror"], d: ["Ovládni {n} území", "Own {n} territories"] },
  { id: "stars", s: "stars", n: [5, 15, 30, 45, 60], t: ["Perfekcionista", "Perfectionist"], d: ["Získaj {n} hviezd", "Earn {n} stars"] },
  { id: "boss", s: "bosses", n: [1, 5, 15, 40, 100], t: ["Lovec obrov", "Giant hunter"], d: ["Zabi {n} bossov", "Kill {n} bosses"] },
  { id: "endless", s: "endless", n: [10, 20, 30, 45, 60], t: ["Nezlomný", "Unbreakable"], d: ["Prežij {n} vĺn v Poslednom boji", "Survive {n} waves in Last Stand"] },
  { id: "streak", s: "bestStreak", n: [3, 7, 14, 30, 90], t: ["Veterán", "Veteran"], d: ["Príď {n} dní po sebe", "Play {n} days in a row"] },
];
export const ACH_CORES = [10, 20, 35, 60, 120];

// Séria trvá kalendárny mesiac. Free vetva aj Veliteľský preukaz; úroveň každých 100 XP.
export const PASS_LV = 30, PASS_XP = 100, PASS_PRICE = 400;
export const passReward = (l, prem) => prem
  ? (l === 30 ? { skin: "gold" } : l === 15 ? { skin: "ember" } : l % 5 === 0 ? { cores: 40 } : l % 2 ? { chips: 2 } : { scrap: 3 })
  : (l === 30 ? { cores: 100 } : l % 5 === 0 ? { cores: 20 } : l % 3 === 0 ? { chips: 1 } : l % 2 ? { scrap: 1 } : null);

export const SKINS = {
  std: { name: ["Terénna", "Field issue"], price: 0, c: [0x5d6b4e, 0x8b9478, 0xd9b04a] },
  arctic: { name: ["Arktída", "Arctic"], price: 150, c: [0xa9bcc6, 0xe6eef0, 0x3fb9e8] },
  toxic: { name: ["Toxická", "Toxic"], price: 200, c: [0x2f3a35, 0x6fae2e, 0xc4ff3d] },
  neon: { name: ["Neónka", "Neon"], price: 300, c: [0x2b2446, 0x7a3bd1, 0xff4fc3] },
  ember: { name: ["Žeravá", "Ember"], price: 0, pass: 1, c: [0x3a2420, 0xa3341f, 0xff8a2b] },
  gold: { name: ["Zlatá legenda", "Golden legend"], price: 0, pass: 1, c: [0x7a5a1e, 0xe0b23c, 0xfff0a8] },
};
// Balíky za skutočné peniaze. Kým v config.js nie je platobný odkaz, v obchode sa len ukážu ako „čoskoro“.
export const PACKS = [
  { id: "starter", name: ["Štartovací balík", "Starter pack"], price: "1,99 €", give: { cores: 300, scrap: 6 } },
  { id: "s", name: ["Hrsť jadier", "Handful of cores"], price: "2,99 €", give: { cores: 350 } },
  { id: "m", name: ["Debna jadier", "Crate of cores"], price: "7,99 €", give: { cores: 1100 } },
  { id: "l", name: ["Reaktor", "Reactor"], price: "17,99 €", give: { cores: 2800 } },
];
export const WORLD_GOAL = 100000;
