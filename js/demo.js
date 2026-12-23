// Interaktívna ukážka: každý podnik má spoločný stav (S), z ktorého sa kreslí pohľad zákazníka aj majiteľa.
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const eur = n => n.toFixed(2).replace('.', ',') + ' €';
const eur0 = n => String(n).replace(/\B(?=(\d{3})+$)/g, ' ') + ' €';
const pl = (n, a, b, c) => n + ' ' + (n === 1 ? a : n > 1 && n < 5 ? b : c);
const DN = ['ne','po','ut','st','št','pi','so'], DL = ['nedeľa','pondelok','utorok','streda','štvrtok','piatok','sobota'];
const day = i => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; };
const dm = d => d.getDate() + '. ' + (d.getMonth() + 1) + '.';
const now = () => new Date().toLocaleTimeString('sk-SK', {hour: '2-digit', minute: '2-digit'});
const workdays = () => { const r = []; for (let i = 1; r.length < 5; i++) if (day(i).getDay()) r.push(day(i)); return r; };

const btn = (a, v, inner, cls = '', extra = '') => `<button data-a="${a}" data-v="${v}" class="${cls}" ${extra}>${inner}</button>`;
const on = x => `aria-pressed="${!!x}"`;
const dis = x => x ? 'disabled' : '';
const photo = d => `<div class="ph"><img src="img/${d.hero}.jpg" alt=""><b>${d.name}</b><span>${d.line}</span></div>`;
const top_ = (t, back) => `<div class="top">${btn('go', back, '‹', 'back', 'aria-label="Späť"')}<b>${t}</b></div>`;
const done = (h, p) => `<div class="done"><svg viewBox="0 0 24 24"><path d="M4 12.5l5.5 5.5L20 7"/></svg><h4>${h}</h4><p>${p}</p></div>`;
const sum = rows => `<div class="sum">${rows.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`;
const track = (steps, n) => `<ol class="tr">${steps.map((x, i) => `<li class="${i <= n ? 'ok' : ''}">${x}</li>`).join('')}</ol>`;
const stats = a => `<div class="st">${a.map(x => `<div><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`;

/* ---------- Reštaurácia: objednávky ---------- */
const STEPS = ['Objednávka prijatá', 'Pripravujeme', 'Na ceste', 'Doručené'];
const restaurant = {
  label: 'Reštaurácia', name: 'Trattoria Lúčna', line: 'Dnes otvorené do 22:00', hero: 'rest', ac: '#b3261e', tint: '#fcecea', cta: 'Objednať jedlo', head: 'Večera, ktorá príde k vám',
  init: () => ({
    p: 'menu', cart: {}, how: 'd', tab: 'o', mine: null, no: 148, sales: 312.4,
    menu: [['pizza','Pizza Margherita','paradajky, mozzarella, bazalka',8.9],['penne','Penne al ragù','pomaly varené hovädzie ragú',9.5],['farfalle','Farfalle s pestom','cherry paradajky, parmezán',8.7],['bowl','Losos v miske','listový šalát, vajce, kukurica',10.9],['tiramisu','Tiramisu','domáce, s mascarpone',4.9]].map(([id,n,d,c]) => ({id,n,d,c,on:true})),
    orders: [{no:147,who:'Jana K.',items:'2× Penne al ragù, 1× Tiramisu',sum:23.9,how:'d',st:1,t:'pred 12 min'},{no:146,who:'Peter M.',items:'1× Pizza Margherita',sum:8.9,how:'p',st:1,t:'pred 19 min'}]
  }),
  total: s => s.menu.reduce((a, m) => a + (s.cart[m.id] || 0) * m.c, 0),
  steps: how => how === 'd' ? STEPS : ['Objednávka prijatá', 'Pripravujeme', 'Pripravené na vyzdvihnutie', 'Vyzdvihnuté'],
  cust(s) {
    const n = Object.values(s.cart).reduce((a, b) => a + b, 0), t = this.total(s);
    if (s.p === 'menu') return [photo(this) + `<div class="pb"><h4>Dnešné menu</h4>${s.menu.map(m => {
      const q = s.cart[m.id] || 0;
      return `<div class="it ${m.on ? '' : 'off'}"><img src="img/${m.id}.jpg" alt=""><span><b>${m.n}</b><small>${m.on ? m.d : 'Dnes vypredané'}</small><b>${eur(m.c)}</b></span>${m.on ? (q ? btn('add', m.id + ',-1', '−', 'pl m', `aria-label="Ubrať ${m.n}"`) + `<span class="q" style="flex:none">${q}</span>` : '') + btn('add', m.id + ',1', '+', 'pl', `aria-label="Pridať ${m.n}"`) : ''}</div>`;
    }).join('')}</div>`, n ? btn('go', 'cart', `<span>Košík, ${pl(n, 'položka', 'položky', 'položiek')}</span><span>${eur(t)}</span>`, 'go') : ''];
    if (s.p === 'cart') return [top_('Vaša objednávka', 'menu') + `<div class="pb">${sum(s.menu.filter(m => s.cart[m.id]).map(m => [s.cart[m.id] + '× ' + m.n, eur(m.c * s.cart[m.id])]))}<h4>Ako si jedlo prevezmete?</h4><div class="seg">${btn('how', 'd', 'Donáška', '', on(s.how === 'd'))}${btn('how', 'p', 'Vyzdvihnem si', '', on(s.how === 'p'))}</div>${sum([['Meno', 'Martina H.'], s.how === 'd' ? ['Adresa', 'Lipová 14'] : ['Kde', 'Námestie 3'], ['Platba', s.how === 'd' ? 'Pri doručení' : 'Pri prevzatí'], ['Spolu', eur(t)]])}</div>`, btn('order', '', `<span>Objednať</span><span>${eur(t)}</span>`, 'go')];
    const o = s.mine;
    return [done(o.st < 0 ? 'Objednávka odoslaná' : this.steps(o.how)[o.st], o.st < 0 ? 'Čakáme, kým ju reštaurácia prijme.' : 'Stav sa mení sám, netreba volať.') + `<div class="pb">${track(this.steps(o.how), o.st)}${sum([['Číslo', o.no], ['Spolu', eur(o.sum)]])}</div>`, btn('again', '', 'Objednať znova', 'go g')];
  },
  own(s) {
    const act = s.orders.filter(o => o.st < 3), next = o => o.st < 0 ? 'Prijať' : ['Začať pripravovať', o.how === 'd' ? 'Odovzdať kuriérovi' : 'Je pripravené', o.how === 'd' ? 'Doručené' : 'Vyzdvihnuté'][o.st];
    return `<div class="oh"><b>${s.tab === 'o' ? 'Objednávky' : 'Menu'}</b><div class="seg">${btn('tab', 'o', 'Objednávky', '', on(s.tab === 'o'))}${btn('tab', 'm', 'Menu', '', on(s.tab === 'm'))}</div></div>` +
    (s.tab === 'o' ? stats([[act.length, 'práve vybavujete'], [s.no - 124, 'objednávok dnes'], [eur(s.sales), 'tržba dnes']]) + s.orders.map(o => `<div class="od ${o.st < 0 ? 'nw' : ''}"><div class="h"><b>${o.who}</b><span>č. ${o.no}, ${o.t}</span></div><p>${o.items}</p><p>${o.how === 'd' ? 'Donáška' : 'Osobný odber'}</p><div class="r"><b>${eur(o.sum)}</b>${o.st < 3 ? btn('st', o.no, next(o), 'ab' + (o.st < 0 ? '' : ' g')) : '<span class="pill">Vybavené</span>'}</div></div>`).join('')
    : `<p class="lg">Došla vám surovina? Vypnite jedlo a zákazník si ho už neobjedná. Cenu zmeníte rovnako rýchlo.</p>` + s.menu.map(m => `<div class="tg"><img src="img/${m.id}.jpg" alt=""><span><b>${m.n}</b><small>${m.on ? 'v ponuke' : 'vypredané'}</small></span>${btn('cost', m.id + ',-0.5', '−', 'pl m', `aria-label="Znížiť cenu ${m.n}"`)}<b>${eur(m.c)}</b>${btn('cost', m.id + ',0.5', '+', 'pl m', `aria-label="Zvýšiť cenu ${m.n}"`)}<button data-a="avail" data-v="${m.id}" role="switch" aria-checked="${m.on}" aria-label="${m.n} v ponuke" style="padding:8px 0"><i class="sw"></i></button></div>`).join(''));
  },
  hint: s => s.p === 'menu' && !s.mine ? 'Pridajte jedlo do košíka a objednajte.' : s.p === 'cart' ? 'Ešte jedno ťuknutie a objednávka je u majiteľa.' : s.mine?.st < 0 ? 'Teraz ste majiteľ. Prijmite objednávku.' : s.mine?.st < 3 ? 'Posúvajte stav a sledujte telefón zákazníka.' : 'Skúste v pohľade majiteľa vypnúť jedlo v menu.',
  act: {
    add(s, v) { const [id, d] = v.split(','); s.cart[id] = Math.max(0, (s.cart[id] || 0) + +d); },
    how(s, v) { s.how = v; }, tab(s, v) { s.tab = v; },
    order(s) {
      const items = s.menu.filter(m => s.cart[m.id]);
      const sumv = restaurant.total(s);
      s.mine = {no: s.no++, who: 'Martina H.', items: items.map(m => s.cart[m.id] + '× ' + m.n).join(', '), sum: sumv, how: s.how, st: -1, t: 'teraz'};
      s.orders.unshift(s.mine); s.sales += sumv; s.cart = {}; s.p = 'track'; s.tab = 'o';
      return ['o', 'Majiteľovi práve prišla objednávka.'];
    },
    st(s, no) { const o = s.orders.find(o => o.no == no); o.st++; if (o === s.mine) return ['c', 'Zákazník vidí: ' + restaurant.steps(o.how)[o.st] + '.']; },
    again(s) { s.p = 'menu'; },
    avail(s, id) { const m = s.menu.find(m => m.id === id); m.on = !m.on; if (!m.on) delete s.cart[id]; s.p = Object.values(s.cart).some(Boolean) && s.p === 'cart' ? 'cart' : 'menu'; return ['c', m.n + (m.on ? ' je späť v ponuke.' : ': zákazník vidí, že je vypredané.')]; },
    cost(s, v) { const [id, d] = v.split(','), m = s.menu.find(m => m.id === id); m.c = Math.max(.5, m.c + +d); return ['c', 'Zákazník už vidí novú cenu.']; }
  }
};

/* ---------- Nechty a barber: rezervácie ---------- */
const HOURS = ['9:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00'];
const booking = cfg => ({...cfg,
  init: () => ({p: 'svc', svc: null, staff: 0, d: 0, h: null, col: 0, od: 0, days: workdays(), mine: null,
    book: Object.fromEntries(cfg.seed.map(([k, who, svc, col]) => [k, {who, svc, col, ok: true}]))}),
  k: (d, w, h) => d + '|' + w + '|' + h,
  cust(s) {
    if (s.p === 'svc') return [photo(this) + `<div class="pb"><h4>Vyberte si službu</h4>${this.svcs.map((x, i) => btn('svc', i, `<img src="img/${x[0]}.jpg" alt=""><span><b>${x[1]}</b><small>${x[2]} min</small></span><b>${eur0(x[3])}</b>`, 'it')).join('')}</div>`, ''];
    const x = this.svcs[s.svc];
    if (s.p === 'time') {
      const D = s.days;
      return [top_(x[1], 'svc') + `<div class="pb">${this.staff.length > 1 ? `<h4>Ku komu?</h4><div class="seg">${this.staff.map((n, i) => btn('staff', i, n, '', on(s.staff === i))).join('')}</div>` : ''}${this.colors ? `<h4>Odtieň</h4><div class="cols">${this.colors.map((c, i) => btn('col', i, '', '', `style="--c:${c[1]}" aria-label="${c[0]}" ${on(s.col === i)}`)).join('')}</div>` : ''}<h4>Deň</h4><div class="gr d">${D.map((d, i) => btn('d', i, `<small>${DN[d.getDay()]}</small>${dm(d)}`, '', on(s.d === i))).join('')}</div><h4>Voľný čas</h4><div class="gr">${HOURS.map(h => btn('h', h, h, '', on(s.h === h) + dis(s.book[this.k(s.d, s.staff, h)]))).join('')}</div></div>`,
        btn('book', '', s.h ? `<span>Rezervovať ${s.h}</span><span>${eur0(x[3])}</span>` : 'Vyberte si čas', 'go', dis(!s.h))];
    }
    const m = s.mine, d = s.days[m.d];
    return [done(m.no ? 'Termín bol zrušený' : m.ok ? 'Termín potvrdený' : 'Žiadosť odoslaná', m.no ? 'Vyberte si, prosím, iný čas.' : m.ok ? 'Pripomenieme vám ho deň vopred.' : 'Potvrdenie príde o chvíľu.') + `<div class="pb">${sum([['Služba', this.svcs[m.svc][1]], ...(this.staff.length > 1 ? [['Barber', this.staff[m.w]]] : []), ...(this.colors ? [['Odtieň', this.colors[m.col][0]]] : []), ['Kedy', `${DL[d.getDay()]} ${dm(d)}, ${m.h}`], ['Cena', eur0(this.svcs[m.svc][3])]])}</div>`, btn('go', 'svc', m.no ? 'Vybrať iný termín' : 'Rezervovať ďalší', 'go g')];
  },
  own(s) {
    const list = Object.entries(s.book).filter(([k, b]) => k.startsWith(s.od + '|') && !b.block), wait = Object.entries(s.book).filter(([, b]) => b.ok === false);
    return `<div class="oh"><b>Kalendár</b></div>` +
    wait.map(([k, b]) => `<div class="od nw"><div class="h"><b>${b.who}</b><span>nová rezervácia</span></div><p>${this.svcs[b.svc][1]}${this.colors ? ', ' + this.colors[b.col][0].toLowerCase() : ''}</p><p>${DL[s.days[k.split('|')[0]].getDay()]} ${k.split('|')[2]}${this.staff.length > 1 ? ', ' + this.staff[k.split('|')[1]] : ''}</p><div class="r">${btn('ok', k, 'Potvrdiť', 'ab')}${btn('no', k, 'Zrušiť', 'ab g')}</div></div>`).join('') +
    `<div class="gr d" style="margin:0 0 18px">${s.days.map((d, i) => btn('od', i, `<small>${DN[d.getDay()]}</small>${dm(d)}`, '', on(s.od === i))).join('')}</div>` +
    stats([[list.length, 'termínov v tento deň'], [HOURS.length * this.staff.length - Object.keys(s.book).filter(k => k.startsWith(s.od + '|')).length, 'voľných miest'], [eur0(list.reduce((a, [, b]) => a + this.svcs[b.svc][3], 0)), 'očakávaná tržba']]) +
    `<div class="cal" style="--n:${this.staff.length}">${this.staff.length > 1 ? '<span></span>' + this.staff.map(n => `<span class="hd">${n}</span>`).join('') : ''}${HOURS.map(h => `<time>${h}</time>` + this.staff.map((_, w) => {
      const k = this.k(s.od, w, h), b = s.book[k];
      return !b ? btn('block', k, '<span>Voľné</span>', 'sl', `aria-label="${h} voľné, zablokovať"`) : b.block ? btn('block', k, '<span>Neobjednávať</span>', 'sl bl', `aria-label="${h} uvoľniť"`) : `<div class="sl bk ${b.ok ? '' : 'nw'}">${this.colors ? `<i style="--c:${this.colors[b.col][1]}"></i>` : ''}<span><b>${b.who}</b><br>${this.svcs[b.svc][1]}</span></div>`;
    }).join('')).join('')}</div><p class="lg">Ťuknite na voľný čas a zablokujete ho. Zákazník ho v ponuke hneď prestane vidieť.</p>`;
  },
  hint: s => s.p === 'svc' ? 'Vyberte si službu v telefóne.' : s.p === 'time' ? 'Vyberte deň a čas. Obsadené termíny sú preškrtnuté.' : s.mine.no ? 'Zákazník sa o zrušení dozvie hneď.' : s.mine.ok ? 'Skúste v kalendári zablokovať voľný čas.' : 'Teraz ste majiteľ. Potvrďte termín.',
  act: {
    svc(s, v) { s.svc = +v; s.p = 'time'; s.h = null; }, staff(s, v) { s.staff = +v; s.h = null; }, col(s, v) { s.col = +v; }, d(s, v) { s.d = +v; s.h = null; }, h(s, v) { s.h = v; }, od(s, v) { s.od = +v; },
    book(s) {
      s.mine = {who: cfg.me, svc: s.svc, col: s.col, d: s.d, h: s.h, w: s.staff, ok: false};
      s.book[[s.d, s.staff, s.h].join('|')] = s.mine; s.od = s.d; s.h = null; s.p = 'done';
      return ['o', 'Majiteľovi pribudla rezervácia.'];
    },
    ok(s, k) { s.book[k].ok = true; if (s.book[k] === s.mine) return ['c', 'Zákazník dostal potvrdenie.']; },
    no(s, k) { const b = s.book[k]; b.no = true; delete s.book[k]; if (b === s.mine) return ['c', 'Zákazník vidí, že termín neplatí.']; },
    block(s, k) { const b = s.book[k]; if (b) delete s.book[k]; else { s.book[k] = {block: true}; const [d, w, h] = k.split('|'); if (s.d == d && s.staff == w && s.h === h) s.h = null; } return ['c', b ? 'Termín je znova voľný.' : 'Zákazník tento čas už nevyberie.']; }
  }
});
const nails = booking({
  label: 'Nechtové štúdio', name: 'Štúdio Perla', line: 'Manikúra a gélové nechty', hero: 'nails', ac: '#a83b66', tint: '#fbedf2', cta: 'Vybrať termín', head: 'Nechty na mieru, termín na klik', me: 'Martina H.', staff: ['Perla'],
  svcs: [['nail1','Manikúra s lakovaním',45,22],['nail2','Gélové nechty',60,35],['nail3','Doplnenie gélu',60,28]],
  colors: [['Púdrová','#e8bfb7'],['Malinová','#b5224d'],['Levanduľová','#a59ac4'],['Karamelová','#b57b52'],['Čierna','#26232a']],
  seed: [['0|0|9:00','Zuzana B.',1,0],['0|0|11:00','Katka V.',0,1],['0|0|14:00','Eva S.',2,3],['1|0|10:00','Lenka D.',1,4],['1|0|13:00','Monika T.',0,2],['2|0|9:00','Simona R.',2,1],['3|0|15:00','Ivana P.',1,0],['4|0|11:00','Nina K.',0,3]]
});
const barber = booking({
  label: 'Barbershop', name: 'Barber Dvor', line: 'Strihanie a úprava brady', hero: 'barber', ac: '#9a4a1c', tint: '#f8eee7', cta: 'Rezervovať strih', head: 'Strih bez čakania', me: 'Tomáš L.', staff: ['Adam', 'Marek'],
  svcs: [['cut1','Pánsky strih',45,18],['cut3','Úprava brady',30,12],['cut2','Strih a brada',60,27]],
  seed: [['0|0|9:00','Michal O.',0],['0|0|10:00','Juraj F.',2],['0|1|10:00','Filip N.',0],['0|1|14:00','Dušan H.',1],['0|0|16:00','Erik Z.',0],['1|0|11:00','Roman G.',2],['1|1|9:00','Patrik J.',0],['2|1|13:00','Oliver S.',0],['3|0|15:00','Karol M.',1],['4|1|17:00','Denis B.',2]]
});

/* ---------- Autoservis: dopyt a cenová ponuka ---------- */
const FAULTS = ['Výmena oleja','Brzdy','Klimatizácia','Pneumatiky','Svieti kontrolka','Neviem, čo to je'];
const garage = {
  label: 'Autoservis', name: 'Autoservis Kľúč', line: 'Servis všetkých značiek', hero: 'auto', ac: '#1f5fa8', tint: '#eaf1f9', cta: 'Poslať dopyt', head: 'Cena skôr, než prídete',
  init: () => ({p: 'form', f: [], car: '', d: 0, days: workdays().slice(0, 4), mine: null, price: 120,
    jobs: [{who: 'Ján R.', car: 'Škoda Octavia 2017', f: ['Brzdy'], st: 3, price: 210}, {who: 'Alena C.', car: 'Kia Ceed 2020', f: ['Výmena oleja'], st: 2, price: 95}]}),
  cust(s) {
    if (s.p === 'form') return [photo(this) + `<div class="pb"><h4>S čím potrebujete pomôcť?</h4><div class="gr t">${FAULTS.map((x, i) => btn('f', i, x, '', on(s.f.includes(x)))).join('')}</div><label class="f">Aké máte auto?<input id="car" data-i="car" value="${esc(s.car)}" placeholder="napr. VW Golf 2016" maxlength="40" autocomplete="off"></label><h4>Kedy by sa vám hodilo?</h4><div class="gr">${s.days.map((d, i) => btn('d', i, `<small>${DN[d.getDay()]}</small>${dm(d)}`, '', on(s.d === i))).join('')}</div></div>`, btn('send', '', s.f.length ? 'Poslať dopyt' : 'Vyberte, čo treba', 'go', dis(!s.f.length))];
    const m = s.mine, d = s.days[m.d];
    const T = [['Dopyt odoslaný', 'Servis vám pošle cenu.'], ['Máte cenovú ponuku', 'Servis začne, až keď ju schválite.'], ['Ponuka schválená', 'Tešíme sa na vás.'], ['Auto je hotové', 'Môžete si po neho prísť.']][m.st];
    return [done(...T) + `<div class="pb">${sum([['Auto', esc(m.car)], ['Oprava', m.f.join(', ')], ['Termín', DL[d.getDay()] + ' ' + dm(d)], ...(m.st ? [['Cena', eur0(m.price)]] : [])])}</div>`, m.st === 1 ? btn('yes', '', `<span>Schváliť</span><span>${eur0(m.price)}</span>`, 'go') : btn('go', 'form', 'Nový dopyt', 'go g')];
  },
  own(s) {
    const P = ['', 'Čaká na zákazníka', 'V dielni', 'Hotové'];
    return `<div class="oh"><b>Zákazky</b></div>` + stats([[s.jobs.filter(j => !j.st).length, 'nových dopytov'], [s.jobs.filter(j => j.st === 2).length, 'v dielni'], [eur0(s.jobs.filter(j => j.st > 1).reduce((a, j) => a + j.price, 0)), 'schválené opravy']]) +
    s.jobs.map((j, i) => `<div class="od ${j.st ? '' : 'nw'}"><div class="h"><b>${esc(j.car)}</b><span>${j.who}</span></div><p>${j.f.join(', ')}</p>${j.st ? `<div class="r"><b>${eur0(j.price)}</b>${j.st === 2 ? btn('fin', i, 'Auto je hotové', 'ab g') : `<span class="pill ${j.st === 1 ? 'w' : ''}">${P[j.st]}</span>`}</div>` : `<div class="qt" style="grid-column:1/-1"><span>Vaša cena</span>${btn('pr', -10, '−', 'pl', 'aria-label="Znížiť cenu"')}<b>${eur0(s.price)}</b>${btn('pr', 10, '+', 'pl', 'aria-label="Zvýšiť cenu"')}${btn('quote', i, 'Poslať ponuku', 'ab')}</div>`}</div>`).join('') +
    `<p class="lg">Každý dopyt príde aj s autom, popisom a termínom. Netreba sa zákazníka vypytovať do telefónu.</p>`;
  },
  hint: s => s.p === 'form' ? 'Vyberte, čo auto potrebuje, a pošlite dopyt.' : ['Teraz ste majiteľ. Nastavte cenu a pošlite ponuku.', 'Schváľte cenu v telefóne zákazníka.', 'Auto je v dielni. Označte ho ako hotové.', 'Hotovo, celá zákazka bez jediného telefonátu.'][s.mine.st],
  act: {
    f(s, i) { const x = FAULTS[i]; s.f = s.f.includes(x) ? s.f.filter(y => y !== x) : [...s.f, x]; }, d(s, v) { s.d = +v; },
    send(s) { s.mine = {who: 'Martina H.', car: s.car.trim() || 'VW Golf 2016', f: s.f, d: s.d, st: 0, price: 0}; s.jobs.unshift(s.mine); s.price = 40 + s.f.length * 60; s.f = []; s.p = 'st'; return ['o', 'Majiteľovi prišiel nový dopyt.']; },
    pr(s, v) { s.price = Math.max(10, s.price + +v); },
    quote(s, i) { s.jobs[i].price = s.price; s.jobs[i].st = 1; if (s.jobs[i] === s.mine) return ['c', 'Zákazníkovi prišla cenová ponuka.']; },
    yes(s) { s.mine.st = 2; return ['o', 'Zákazník schválil cenu.']; },
    fin(s, i) { s.jobs[i].st = 3; if (s.jobs[i] === s.mine) return ['c', 'Zákazník vie, že auto je hotové.']; }
  }
};

/* ---------- Penzión: pobyty ---------- */
const guest = {
  label: 'Penzión', name: 'Penzión Pod Lipou', line: 'Tri izby na okraji lesa', hero: 'stay', ac: '#2f6b4f', tint: '#e9f3ee', cta: 'Pozrieť voľné izby', head: 'Ráno s výhľadom do záhrady',
  rooms: [['room1','Izba Orech','manželská posteľ, terasa',68],['room2','Izba Breza','manželská posteľ, kúpeľňa',74],['room3','Apartmán Dub','obývačka, pre štyroch',98]],
  init: () => ({p: 'rooms', r: 0, a: null, b: null, mine: null, occ: [{1:1,2:1,8:1,9:1,10:1},{0:1,1:1,5:1,6:1},{3:1,4:1,5:1,11:1,12:1}]}),
  cust(s) {
    if (s.p === 'rooms') return [photo(this) + `<div class="pb"><h4>Naše izby</h4>${this.rooms.map((x, i) => btn('r', i, `<img src="img/${x[0]}.jpg" alt=""><span><b>${x[1]}</b><small>${x[2]}</small><b>${eur0(x[3])} za noc</b></span>`, 'it')).join('')}</div>`, ''];
    const x = this.rooms[s.r], n = s.b === null ? 0 : s.b - s.a + 1;
    if (s.p === 'dates') return [top_(x[1], 'rooms') + `<div class="pb"><img src="img/${x[0]}.jpg" alt="" style="width:100%;height:120px;object-fit:cover;border-radius:18px;margin-bottom:18px"><h4>Ktoré noci?</h4><div class="gr d">${[...Array(14)].map((_, i) => { const d = day(i + 1); return btn('n', i, `<small>${DN[d.getDay()]}</small>${d.getDate()}.`, s.a !== null && s.b !== null && i > s.a && i < s.b ? 'in' : '', on(i === s.a || i === s.b) + dis(s.occ[s.r][i])); }).join('')}</div></div>`,
      btn('stay', '', n ? `<span>Rezervovať ${pl(n, 'noc', 'noci', 'nocí')}</span><span>${eur0(n * x[3])}</span>` : s.a === null ? 'Vyberte prvú noc' : 'Vyberte poslednú noc', 'go', dis(!n))];
    const m = s.mine;
    return [done(m.ok ? 'Pobyt potvrdený' : 'Žiadosť odoslaná', m.ok ? 'Tešíme sa na vás.' : 'Penzión pobyt čoskoro potvrdí.') + `<div class="pb">${sum([['Izba', this.rooms[m.r][1]], ['Príchod', dm(day(m.a + 1))], ['Odchod', dm(day(m.b + 2))], ['Spolu', eur0(m.sum)]])}</div>`, btn('go', 'rooms', 'Späť na izby', 'go g')];
  },
  own(s) {
    const all = s.occ.reduce((a, o) => a + Object.values(o).filter(v => v < 3).length, 0), m = s.mine;
    return `<div class="oh"><b>Obsadenosť</b></div>` + (m && !m.ok ? `<div class="od nw"><div class="h"><b>${m.who}</b><span>nový pobyt</span></div><p>${this.rooms[m.r][1]}, ${pl(m.b - m.a + 1, 'noc', 'noci', 'nocí')}</p><p>${dm(day(m.a + 1))} – ${dm(day(m.b + 2))}</p><div class="r"><b>${eur0(m.sum)}</b>${btn('ok', '', 'Potvrdiť', 'ab')}</div></div>` : '') +
    stats([[Math.round(all / 42 * 100) + ' %', 'obsadenosť na 14 dní'], [pl(all, 'noc', 'noci', 'nocí'), 'predané'], [eur0(s.occ.reduce((a, o, i) => a + Object.values(o).filter(v => v < 3).length * this.rooms[i][3], 0)), 'za ubytovanie']]) +
    `<div class="ox"><div class="occ"><span></span>${[...Array(14)].map((_, i) => `<small>${DN[day(i + 1).getDay()]}<br>${day(i + 1).getDate()}.</small>`).join('')}${this.rooms.map((x, r) => `<b>${x[1]}</b>` + [...Array(14)].map((_, i) => { const v = s.occ[r][i]; return btn('blk', r + ',' + i, '', v ? 'f' + v : '', dis(v && v < 3) + ` aria-label="${x[1]}, ${dm(day(i + 1))}, ${v ? (v < 3 ? 'obsadené' : 'zablokované') : 'voľné'}"`); }).join('')).join('')}</div></div>
    <p class="lg">Ťuknite na voľný deň a zablokujete ho, napríklad na upratovanie alebo pre vlastnú rodinu.</p><h4>Najbližšie príchody</h4>${[['Rodina Kováčová', 'Izba Orech', 1], ['Pavol Š.', 'Apartmán Dub', 3], ...(m?.ok ? [[m.who, this.rooms[m.r][1], m.a]] : [])].sort((a, b) => a[2] - b[2]).map(x => `<div class="tg"><span><b>${x[0]}</b><small>${x[1]}</small></span><b>${dm(day(x[2] + 1))}</b></div>`).join('')}`;
  },
  hint: s => s.p === 'rooms' ? 'Vyberte si izbu v telefóne.' : s.p === 'dates' ? 'Označte prvú a poslednú noc.' : s.mine.ok ? 'Skúste v pláne zablokovať voľný deň.' : 'Teraz ste majiteľ. Potvrďte pobyt.',
  act: {
    r(s, v) { s.r = +v; s.a = s.b = null; s.p = 'dates'; },
    n(s, v) { v = +v; if (s.a === null || s.b !== null || v < s.a) { s.a = v; s.b = null; return; } for (let i = s.a; i <= v; i++) if (s.occ[s.r][i]) { s.a = v; return; } s.b = v; },
    stay(s) { if (s.mine && !s.mine.ok) for (let i = s.mine.a; i <= s.mine.b; i++) s.occ[s.mine.r][i] = 1; s.mine = {who: 'Martina H.', r: s.r, a: s.a, b: s.b, sum: (s.b - s.a + 1) * guest.rooms[s.r][3], ok: false}; for (let i = s.a; i <= s.b; i++) s.occ[s.r][i] = 2; s.a = s.b = null; s.p = 'done'; return ['o', 'Majiteľovi prišla rezervácia pobytu.']; },
    ok(s) { s.mine.ok = true; return ['c', 'Hosť dostal potvrdenie.']; },
    blk(s, v) { const [r, i] = v.split(',').map(Number); if (s.occ[r][i]) delete s.occ[r][i]; else { s.occ[r][i] = 3; if (s.r === r && s.a !== null && i >= s.a && i <= (s.b ?? s.a)) s.a = s.b = null; } return ['c', s.occ[r][i] ? 'Hosť tento deň už nevyberie.' : 'Deň je znova voľný.']; }
  }
};

/* ---------- Riadenie ukážky ---------- */
const DEMOS = {restauracia: restaurant, nechty: nails, barber, autoservis: garage, penzion: guest};
const S = {};
let cur = 'restauracia', view = 'c', timer;
const mob = matchMedia('(max-width:940px)');

function paint(el, html, keep) {
  const y = el.scrollTop, ox = el.querySelector('.ox')?.scrollLeft, f = document.activeElement;
  const key = el.contains(f) && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]` : null;
  el.innerHTML = html;
  el.scrollTop = keep ? y : 0;
  if (ox && keep) el.querySelector('.ox').scrollLeft = ox;
  if (key) el.querySelector(key)?.focus({preventScroll: true});
}
function draw(keepC = true, keepO = true) {
  const d = DEMOS[cur], s = S[cur] ??= d.init(), [body, bar] = d.cust(s);
  paint($('#cust'), body, keepC); paint($('#cbar'), bar, true); paint($('#own'), d.own(s), keepO);
  $('#hint').textContent = d.hint(s);
}
function setView(v) {
  view = v; $('#stage').dataset.view = v; $('#dot').hidden = true; $('#toast').hidden = true;
  document.querySelectorAll('#views button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
}
function pick(id) {
  if (!DEMOS[id]) return;
  cur = id; const d = DEMOS[id];
  $('#stage').style.setProperty('--ac', d.ac); $('#stage').style.setProperty('--tint', d.tint);
  $('#wtitle').textContent = d.name + ' – správa';
  document.querySelectorAll('#types button').forEach(b => { const a = b.dataset.id === id; b.setAttribute('aria-pressed', a); if (a) { const p = b.parentNode; p.scrollTo({left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth'}); } });
  setView('c'); draw(false, false);
}
function notify([to, text]) {
  if (!mob.matches) { if (to === 'o') { const w = $('.win'); w.classList.add('ping'); setTimeout(() => w.classList.remove('ping'), 1400); } return; }
  if (to === view) return;
  $('#dot').hidden = to !== 'o';
  const t = $('#toast'); t.hidden = false; t.firstElementChild.textContent = text;
  const b = t.lastElementChild; b.textContent = to === 'o' ? 'Pozrieť majiteľa' : 'Pozrieť zákazníka'; b.onclick = () => setView(to);
  clearTimeout(timer); timer = setTimeout(() => t.hidden = true, 7000);
}
$('#types').innerHTML = Object.entries(DEMOS).map(([id, d]) => `<button data-id="${id}">${d.label}</button>`).join('');
$('#types').onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); };
$('#views').onclick = e => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); };
$('#reset').onclick = () => { delete S[cur]; pick(cur); };
$('#stage').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const d = DEMOS[cur], s = S[cur], p = s.p, tab = s.tab, a = b.dataset.a;
  const msg = a === 'go' ? void (s.p = b.dataset.v) : d.act[a](s, b.dataset.v);
  draw(s.p === p, s.tab === tab && msg?.[0] !== 'o');
  if (msg) notify(msg);
});
$('#stage').addEventListener('input', e => { if (e.target.dataset.i) S[cur][e.target.dataset.i] = e.target.value; });
