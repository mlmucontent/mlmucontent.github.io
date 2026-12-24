# Zombastion

Zombie tower defense s budovaním základne. Beží v prehliadači na mobile aj PC, bez buildu: https://mlmucontent.github.io/zombastion/

## Štruktúra
- `js/data.js`: všetky čísla hry (veže, zombíci, územia, budovy, odmeny, obchod).
- `js/sim.js`: čistá simulácia boja bez grafiky. `js/battle.js` ju kreslí.
- `js/state.js`: ekonomika a postup hráča. `js/net.js`: účet, cloud, rebríček. `js/ui.js`: okná.
- `js/engine.js`, `js/models.js`: Three.js jadro a modely skladané kódom.
- `tools/balance.mjs`: bot odohrá všetky územia. `tools/tune.mjs`: prepočíta silu hordy (`HPK`). `tools/econ.mjs`: odhad, koľko dní trvá kampaň.

Lokálne: `python3 -m http.server` v tomto priečinku.

## Backend (Supabase, projekt `zombastion`, Frankfurt, free)
Tabuľky sú zamknuté cez RLS, klient volá len funkcie (`push_save`, `leaderboard`, `finish_run`, `redeem_code`…). Registráciu, obnovu a zmazanie účtu rieši Edge Function `account`. Schéma je v histórii migrácií projektu (`supabase db pull`).

Projekt na free pláne sa po týždni bez návštevnosti uspí. Hra vtedy beží ďalej a ukladá sa v prehliadači; projekt sa obnoví v Supabase dashboarde.

## Monetizácia (`js/config.js`)
Pri spustení je všetko zadarmo.
1. **Odmeňované reklamy**: `ads: "crazygames"` po prijatí hry na portál. Bonusy, ktoré sú dnes zadarmo (5 denne), potom idú za reklamu.
2. **Balíky jadier**: do `payLinks` doplň platobné odkazy. Kupujúcemu pošli jednorazový kód, ktorý zadá v obchode:
```sql
insert into public.codes(code, payload, max_uses) values ('NAHODNY-KOD', '{"cores":350}', 1);
```
3. **Veliteľský preukaz**: mesačná vetva za 400 jadier, jadrá sa dajú zarobiť aj kúpiť.

Stav hry vrátane jadier počíta klient, takže šikovný hráč si ich vie upraviť vo svojom prehliadači. Pred ostrým predajom presuň zostatok jadier na server.
