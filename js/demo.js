// Interaktívna ukážka: každý podnik má spoločný stav (S), z ktorého sa kreslí pohľad zákazníka aj majiteľa.
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const EN = document.documentElement.lang === 'en', t = (sk, en) => EN ? en : sk; // jazyk určuje <html lang>
const eur = n => EN ? '€' + n.toFixed(2) : n.toFixed(2).replace('.', ',') + ' €';
const eur0 = n => { const x = String(n).replace(/\B(?=(\d{3})+$)/g, t(' ', ',')); return EN ? '€' + x : x + ' €'; };
const pl = (n, a, b, c) => n + ' ' + (n === 1 ? a : n > 1 && n < 5 ? b : c);
const DN = t(['ne','po','ut','st','št','pi','so'], ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']), DL = t(['nedeľa','pondelok','utorok','streda','štvrtok','piatok','sobota'], ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']);
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const day = i => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return d; };
const dm = d => EN ? d.getDate() + ' ' + MON[d.getMonth()] : d.getDate() + '. ' + (d.getMonth() + 1) + '.';
const workdays = () => { const r = []; for (let i = 1; r.length < 5; i++) if (day(i).getDay()) r.push(day(i)); return r; };

const btn = (a, v, inner, cls = '', extra = '') => `<button data-a="${a}" data-v="${v}" class="${cls}" ${extra}>${inner}</button>`;
const on = x => `aria-pressed="${!!x}"`;
const dis = x => x ? 'disabled' : '';
const photo = d => `<div class="ph"><img src="img/${d.hero}.jpg" alt=""><b>${d.name}</b><span>${d.line}</span></div>`;
const top_ = (title, back) => `<div class="top">${btn('go', back, '‹', 'back', 'aria-label="' + t('Späť', 'Back') + '"')}<b>${title}</b></div>`;
const done = (h, p) => `<div class="done"><svg viewBox="0 0 24 24"><path d="M4 12.5l5.5 5.5L20 7"/></svg><h4>${h}</h4><p>${p}</p></div>`;
const sum = rows => `<div class="sum">${rows.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`;
const track = (steps, n) => `<ol class="tr">${steps.map((x, i) => `<li class="${i <= n ? 'ok' : ''}">${x}</li>`).join('')}</ol>`;
const stats = a => `<div class="st">${a.map(x => `<div><b>${x[0]}</b>${x[1]}</div>`).join('')}</div>`;

/* ---------- Reštaurácia: objednávky ---------- */
const STEPS = [t('Objednávka prijatá', 'Order accepted'), t('Pripravujeme', 'Being prepared'), t('Na ceste', 'On the way'), t('Doručené', 'Delivered')];
const restaurant = {
  label: t('Reštaurácia', 'Restaurant'), name: t('Trattoria Lúčna', 'Trattoria Lucca'), line: t('Dnes otvorené do 22:00', 'Open today until 10 pm'), hero: 'rest', ac: '#b3261e', tint: '#fcecea', cta: t('Objednať jedlo', 'Order food'), head: t('Večera, ktorá príde k vám', 'Dinner that comes to you'),
  init: () => ({
    p: 'menu', cart: {}, how: 'd', tab: 'o', mine: null, no: 148, sales: 312.4,
    menu: [['pizza','Pizza Margherita',t('paradajky, mozzarella, bazalka', 'tomato, mozzarella, basil'),8.9],['penne','Penne al ragù',t('pomaly varené hovädzie ragú', 'slow-cooked beef ragù'),9.5],['farfalle',t('Farfalle s pestom', 'Farfalle with pesto'),t('cherry paradajky, parmezán', 'cherry tomatoes, parmesan'),8.7],['bowl',t('Losos v miske', 'Salmon bowl'),t('listový šalát, vajce, kukurica', 'salad leaves, egg, sweetcorn'),10.9],['tiramisu','Tiramisu',t('domáce, s mascarpone', 'homemade, with mascarpone'),4.9]].map(([id,n,d,c]) => ({id,n,d,c,on:true})),
    orders: [{no:147,who:'Jana K.',items:'2× Penne al ragù, 1× Tiramisu',sum:23.9,how:'d',st:1,t:t('pred 12 min', '12 min ago')},{no:146,who:'Peter M.',items:'1× Pizza Margherita',sum:8.9,how:'p',st:1,t:t('pred 19 min', '19 min ago')}]
  }),
  total: s => s.menu.reduce((a, m) => a + (s.cart[m.id] || 0) * m.c, 0),
  steps: how => how === 'd' ? STEPS : [t('Objednávka prijatá', 'Order accepted'), t('Pripravujeme', 'Being prepared'), t('Pripravené na vyzdvihnutie', 'Ready for pickup'), t('Vyzdvihnuté', 'Picked up')],
  cust(s) {
    const n = Object.values(s.cart).reduce((a, b) => a + b, 0), tot = this.total(s);
    if (s.p === 'menu') return [photo(this) + `<div class="pb"><h4>${t('Dnešné menu', 'Today’s menu')}</h4>${s.menu.map(m => {
      const q = s.cart[m.id] || 0;
      return `<div class="it ${m.on ? '' : 'off'}"><img src="img/${m.id}.jpg" alt=""><span><b>${m.n}</b><small>${m.on ? m.d : t('Dnes vypredané', 'Sold out today')}</small><b>${eur(m.c)}</b></span>${m.on ? (q ? btn('add', m.id + ',-1', '−', 'pl m', `aria-label="${t('Ubrať', 'Remove')} ${m.n}"`) + `<span class="q" style="flex:none">${q}</span>` : '') + btn('add', m.id + ',1', '+', 'pl', `aria-label="${t('Pridať', 'Add')} ${m.n}"`) : ''}</div>`;
    }).join('')}</div>`, n ? btn('go', 'cart', `<span>${t('Košík', 'Basket')}, ${pl(n, ...t(['položka', 'položky', 'položiek'], ['item', 'items', 'items']))}</span><span>${eur(tot)}</span>`, 'go') : ''];
    if (s.p === 'cart') return [top_(t('Vaša objednávka', 'Your order'), 'menu') + `<div class="pb">${sum(s.menu.filter(m => s.cart[m.id]).map(m => [s.cart[m.id] + '× ' + m.n, eur(m.c * s.cart[m.id])]))}<h4>${t('Ako si jedlo prevezmete?', 'How would you like to get it?')}</h4><div class="seg">${btn('how', 'd', t('Donáška', 'Delivery'), '', on(s.how === 'd'))}${btn('how', 'p', t('Vyzdvihnem si', 'Pickup'), '', on(s.how === 'p'))}</div>${sum([[t('Meno', 'Name'), 'Martina H.'], s.how === 'd' ? [t('Adresa', 'Address'), t('Lipová 14', '14 Linden Street')] : [t('Kde', 'Where'), t('Námestie 3', '3 Market Square')], [t('Platba', 'Payment'), s.how === 'd' ? t('Pri doručení', 'On delivery') : t('Pri prevzatí', 'On pickup')], [t('Spolu', 'Total'), eur(tot)]])}</div>`, btn('order', '', `<span>${t('Objednať', 'Place order')}</span><span>${eur(tot)}</span>`, 'go')];
    const o = s.mine;
    return [done(o.st < 0 ? t('Objednávka odoslaná', 'Order sent') : this.steps(o.how)[o.st], o.st < 0 ? t('Čakáme, kým ju reštaurácia prijme.', 'Waiting for the restaurant to accept it.') : t('Stav sa mení sám, netreba volať.', 'This updates by itself, no need to call.')) + `<div class="pb">${track(this.steps(o.how), o.st)}${sum([[t('Číslo', 'Order no.'), o.no], [t('Spolu', 'Total'), eur(o.sum)]])}</div>`, btn('again', '', t('Objednať znova', 'Order again'), 'go g')];
  },
  own(s) {
    const act = s.orders.filter(o => o.st < 3), next = o => o.st < 0 ? t('Prijať', 'Accept') : [t('Začať pripravovať', 'Start preparing'), o.how === 'd' ? t('Odovzdať kuriérovi', 'Hand to courier') : t('Je pripravené', 'Mark as ready'), o.how === 'd' ? t('Doručené', 'Delivered') : t('Vyzdvihnuté', 'Picked up')][o.st];
    return `<div class="oh"><b>${s.tab === 'o' ? t('Objednávky', 'Orders') : 'Menu'}</b><div class="seg">${btn('tab', 'o', t('Objednávky', 'Orders'), '', on(s.tab === 'o'))}${btn('tab', 'm', 'Menu', '', on(s.tab === 'm'))}</div></div>` +
    (s.tab === 'o' ? stats([[act.length, t('práve vybavujete', 'in progress')], [s.no - 124, t('objednávok dnes', 'orders today')], [eur(s.sales), t('tržba dnes', 'sales today')]]) + s.orders.map(o => `<div class="od ${o.st < 0 ? 'nw' : ''}"><div class="h"><b>${o.who}</b><span>${t('č.', 'no.')} ${o.no}, ${o.t}</span></div><p>${o.items}</p><p>${o.how === 'd' ? t('Donáška', 'Delivery') : t('Osobný odber', 'Pickup')}</p><div class="r"><b>${eur(o.sum)}</b>${o.st < 3 ? btn('st', o.no, next(o), 'ab' + (o.st < 0 ? '' : ' g')) : `<span class="pill">${t('Vybavené', 'Completed')}</span>`}</div></div>`).join('')
    : `<p class="lg">${t('Došla vám surovina? Vypnite jedlo a zákazník si ho už neobjedná. Cenu zmeníte rovnako rýchlo.', 'Run out of something? Switch the dish off and customers can’t order it. Changing a price is just as quick.')}</p>` + s.menu.map(m => `<div class="tg"><img src="img/${m.id}.jpg" alt=""><span><b>${m.n}</b><small>${m.on ? t('v ponuke', 'available') : t('vypredané', 'sold out')}</small></span>${btn('cost', m.id + ',-0.5', '−', 'pl m', `aria-label="${t('Znížiť cenu', 'Lower price')} ${m.n}"`)}<b>${eur(m.c)}</b>${btn('cost', m.id + ',0.5', '+', 'pl m', `aria-label="${t('Zvýšiť cenu', 'Raise price')} ${m.n}"`)}<button data-a="avail" data-v="${m.id}" role="switch" aria-checked="${m.on}" aria-label="${m.n} ${t('v ponuke', 'available')}" style="padding:8px 0"><i class="sw"></i></button></div>`).join(''));
  },
  hint: s => s.p === 'menu' && !s.mine ? t('Pridajte jedlo do košíka a objednajte.', 'Add a dish to the basket and place an order.') : s.p === 'cart' ? t('Ešte jedno ťuknutie a objednávka je u majiteľa.', 'One more tap and the owner has the order.') : s.mine?.st < 0 ? t('Teraz ste majiteľ. Prijmite objednávku.', 'Now you are the owner. Accept the order.') : s.mine?.st < 3 ? t('Posúvajte stav a sledujte telefón zákazníka.', 'Move the order along and watch the customer’s phone.') : t('Skúste v pohľade majiteľa vypnúť jedlo v menu.', 'In the owner’s view, try switching off a dish in the menu.'),
  act: {
    add(s, v) { const [id, d] = v.split(','); s.cart[id] = Math.max(0, (s.cart[id] || 0) + +d); },
    how(s, v) { s.how = v; }, tab(s, v) { s.tab = v; },
    order(s) {
      const items = s.menu.filter(m => s.cart[m.id]);
      const sumv = restaurant.total(s);
      s.mine = {no: s.no++, who: 'Martina H.', items: items.map(m => s.cart[m.id] + '× ' + m.n).join(', '), sum: sumv, how: s.how, st: -1, t: t('teraz', 'just now')};
      s.orders.unshift(s.mine); s.sales += sumv; s.cart = {}; s.p = 'track'; s.tab = 'o';
      return ['o', t('Majiteľovi práve prišla objednávka.', 'The owner has just received the order.')];
    },
    st(s, no) { const o = s.orders.find(o => o.no == no); o.st++; if (o === s.mine) return ['c', t('Zákazník vidí: ', 'Customer sees: ') + restaurant.steps(o.how)[o.st] + '.']; },
    again(s) { s.p = 'menu'; },
    avail(s, id) { const m = s.menu.find(m => m.id === id); m.on = !m.on; if (!m.on) delete s.cart[id]; s.p = Object.values(s.cart).some(Boolean) && s.p === 'cart' ? 'cart' : 'menu'; return ['c', m.n + (m.on ? t(' je späť v ponuke.', ' is available again.') : t(': zákazník vidí, že je vypredané.', ': the customer sees it is sold out.'))]; },
    cost(s, v) { const [id, d] = v.split(','), m = s.menu.find(m => m.id === id); m.c = Math.max(.5, m.c + +d); return ['c', t('Zákazník už vidí novú cenu.', 'The customer already sees the new price.')]; }
  }
};

/* ---------- Nechty a barber: rezervácie ---------- */
const HOURS = ['9:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00'];
const booking = cfg => ({...cfg,
  init: () => ({p: 'svc', svc: null, staff: 0, d: 0, h: null, col: 0, od: 0, days: workdays(), mine: null,
    book: Object.fromEntries(cfg.seed.map(([k, who, svc, col]) => [k, {who, svc, col, ok: true}]))}),
  k: (d, w, h) => d + '|' + w + '|' + h,
  cust(s) {
    if (s.p === 'svc') return [photo(this) + `<div class="pb"><h4>${t('Vyberte si službu', 'Choose a service')}</h4>${this.svcs.map((x, i) => btn('svc', i, `<img src="img/${x[0]}.jpg" alt=""><span><b>${x[1]}</b><small>${x[2]} min</small></span><b>${eur0(x[3])}</b>`, 'it')).join('')}</div>`, ''];
    const x = this.svcs[s.svc];
    if (s.p === 'time') {
      const D = s.days;
      return [top_(x[1], 'svc') + `<div class="pb">${this.staff.length > 1 ? `<h4>${t('Ku komu?', 'With whom?')}</h4><div class="seg">${this.staff.map((n, i) => btn('staff', i, n, '', on(s.staff === i))).join('')}</div>` : ''}${this.colors ? `<h4>${t('Odtieň', 'Shade')}</h4><div class="cols">${this.colors.map((c, i) => btn('col', i, '', '', `style="--c:${c[1]}" aria-label="${c[0]}" ${on(s.col === i)}`)).join('')}</div>` : ''}<h4>${t('Deň', 'Day')}</h4><div class="gr d">${D.map((d, i) => btn('d', i, `<small>${DN[d.getDay()]}</small>${dm(d)}`, '', on(s.d === i))).join('')}</div><h4>${t('Voľný čas', 'Free times')}</h4><div class="gr">${HOURS.map(h => btn('h', h, h, '', on(s.h === h) + dis(s.book[this.k(s.d, s.staff, h)]))).join('')}</div></div>`,
        btn('book', '', s.h ? `<span>${t('Rezervovať', 'Book')} ${s.h}</span><span>${eur0(x[3])}</span>` : t('Vyberte si čas', 'Choose a time'), 'go', dis(!s.h))];
    }
    const m = s.mine, d = s.days[m.d];
    return [done(m.no ? t('Termín bol zrušený', 'Appointment cancelled') : m.ok ? t('Termín potvrdený', 'Appointment confirmed') : t('Žiadosť odoslaná', 'Request sent'), m.no ? t('Vyberte si, prosím, iný čas.', 'Please choose another time.') : m.ok ? t('Pripomenieme vám ho deň vopred.', 'We’ll remind you the day before.') : t('Potvrdenie príde o chvíľu.', 'Confirmation will arrive shortly.')) + `<div class="pb">${sum([[t('Služba', 'Service'), this.svcs[m.svc][1]], ...(this.staff.length > 1 ? [['Barber', this.staff[m.w]]] : []), ...(this.colors ? [[t('Odtieň', 'Shade'), this.colors[m.col][0]]] : []), [t('Kedy', 'When'), `${DL[d.getDay()]} ${dm(d)}, ${m.h}`], [t('Cena', 'Price'), eur0(this.svcs[m.svc][3])]])}</div>`, btn('go', 'svc', m.no ? t('Vybrať iný termín', 'Choose another time') : t('Rezervovať ďalší', 'Book another'), 'go g')];
  },
  own(s) {
    const list = Object.entries(s.book).filter(([k, b]) => k.startsWith(s.od + '|') && !b.block), wait = Object.entries(s.book).filter(([, b]) => b.ok === false);
    return `<div class="oh"><b>${t('Kalendár', 'Calendar')}</b></div>` +
    wait.map(([k, b]) => `<div class="od nw"><div class="h"><b>${b.who}</b><span>${t('nová rezervácia', 'new booking')}</span></div><p>${this.svcs[b.svc][1]}${this.colors ? ', ' + this.colors[b.col][0].toLowerCase() : ''}</p><p>${DL[s.days[k.split('|')[0]].getDay()]} ${k.split('|')[2]}${this.staff.length > 1 ? ', ' + this.staff[k.split('|')[1]] : ''}</p><div class="r">${btn('ok', k, t('Potvrdiť', 'Confirm'), 'ab')}${btn('no', k, t('Zrušiť', 'Decline'), 'ab g')}</div></div>`).join('') +
    `<div class="gr d" style="margin:0 0 18px">${s.days.map((d, i) => btn('od', i, `<small>${DN[d.getDay()]}</small>${dm(d)}`, '', on(s.od === i))).join('')}</div>` +
    stats([[list.length, t('termínov v tento deň', 'appointments this day')], [HOURS.length * this.staff.length - Object.keys(s.book).filter(k => k.startsWith(s.od + '|')).length, t('voľných miest', 'free slots')], [eur0(list.reduce((a, [, b]) => a + this.svcs[b.svc][3], 0)), t('očakávaná tržba', 'expected income')]]) +
    `<div class="cal" style="--n:${this.staff.length}">${this.staff.length > 1 ? '<span></span>' + this.staff.map(n => `<span class="hd">${n}</span>`).join('') : ''}${HOURS.map(h => `<time>${h}</time>` + this.staff.map((_, w) => {
      const k = this.k(s.od, w, h), b = s.book[k];
      return !b ? btn('block', k, `<span>${t('Voľné', 'Free')}</span>`, 'sl', `aria-label="${h} ${t('voľné, zablokovať', 'free, block it')}"`) : b.block ? btn('block', k, `<span>${t('Neobjednávať', 'Blocked')}</span>`, 'sl bl', `aria-label="${h} ${t('uvoľniť', 'unblock')}"`) : `<div class="sl bk ${b.ok ? '' : 'nw'}">${this.colors ? `<i style="--c:${this.colors[b.col][1]}"></i>` : ''}<span><b>${b.who}</b><br>${this.svcs[b.svc][1]}</span></div>`;
    }).join('')).join('')}</div><p class="lg">${t('Ťuknite na voľný čas a zablokujete ho. Zákazník ho v ponuke hneď prestane vidieť.', 'Tap a free slot to block it. Customers stop seeing it right away.')}</p>`;
  },
  hint: s => s.p === 'svc' ? t('Vyberte si službu v telefóne.', 'Choose a service on the phone.') : s.p === 'time' ? t('Vyberte deň a čas. Obsadené termíny sú preškrtnuté.', 'Choose a day and time. Taken slots are crossed out.') : s.mine.no ? t('Zákazník sa o zrušení dozvie hneď.', 'The customer finds out right away.') : s.mine.ok ? t('Skúste v kalendári zablokovať voľný čas.', 'Try blocking a free slot in the calendar.') : t('Teraz ste majiteľ. Potvrďte termín.', 'Now you are the owner. Confirm the appointment.'),
  act: {
    svc(s, v) { s.svc = +v; s.p = 'time'; s.h = null; }, staff(s, v) { s.staff = +v; s.h = null; }, col(s, v) { s.col = +v; }, d(s, v) { s.d = +v; s.h = null; }, h(s, v) { s.h = v; }, od(s, v) { s.od = +v; },
    book(s) {
      s.mine = {who: cfg.me, svc: s.svc, col: s.col, d: s.d, h: s.h, w: s.staff, ok: false};
      s.book[[s.d, s.staff, s.h].join('|')] = s.mine; s.od = s.d; s.h = null; s.p = 'done';
      return ['o', t('Majiteľovi pribudla rezervácia.', 'The owner has a new booking.')];
    },
    ok(s, k) { s.book[k].ok = true; if (s.book[k] === s.mine) return ['c', t('Zákazník dostal potvrdenie.', 'The customer got the confirmation.')]; },
    no(s, k) { const b = s.book[k]; b.no = true; delete s.book[k]; if (b === s.mine) return ['c', t('Zákazník vidí, že termín neplatí.', 'The customer sees it was declined.')]; },
    block(s, k) { const b = s.book[k]; if (b) delete s.book[k]; else { s.book[k] = {block: true}; const [d, w, h] = k.split('|'); if (s.d == d && s.staff == w && s.h === h) s.h = null; } return ['c', b ? t('Termín je znova voľný.', 'The slot is free again.') : t('Zákazník tento čas už nevyberie.', 'Customers can no longer pick this time.')]; }
  }
});
const nails = booking({
  label: t('Nechtové štúdio', 'Nail salon'), name: t('Štúdio Perla', 'Studio Perla'), line: t('Manikúra a gélové nechty', 'Manicure and gel nails'), hero: 'nails', ac: '#a83b66', tint: '#fbedf2', cta: t('Vybrať termín', 'Choose a time'), head: t('Nechty na mieru, termín na klik', 'Your nails, booked in a tap'), me: 'Martina H.', staff: ['Perla'],
  svcs: [['nail1',t('Manikúra s lakovaním', 'Manicure with polish'),45,22],['nail2',t('Gélové nechty', 'Gel nails'),60,35],['nail3',t('Doplnenie gélu', 'Gel refill'),60,28]],
  colors: [[t('Púdrová', 'Powder'),'#e8bfb7'],[t('Malinová', 'Raspberry'),'#b5224d'],[t('Levanduľová', 'Lavender'),'#a59ac4'],[t('Karamelová', 'Caramel'),'#b57b52'],[t('Čierna', 'Black'),'#26232a']],
  seed: [['0|0|9:00','Zuzana B.',1,0],['0|0|11:00','Katka V.',0,1],['0|0|14:00','Eva S.',2,3],['1|0|10:00','Lenka D.',1,4],['1|0|13:00','Monika T.',0,2],['2|0|9:00','Simona R.',2,1],['3|0|15:00','Ivana P.',1,0],['4|0|11:00','Nina K.',0,3]]
});
const barber = booking({
  label: 'Barbershop', name: t('Barber Dvor', 'Barber Yard'), line: t('Strihanie a úprava brady', 'Haircuts and beard trims'), hero: 'barber', ac: '#9a4a1c', tint: '#f8eee7', cta: t('Rezervovať strih', 'Book a cut'), head: t('Strih bez čakania', 'A haircut without the wait'), me: 'Tomáš L.', staff: ['Adam', 'Marek'],
  svcs: [['cut1',t('Pánsky strih', 'Haircut'),45,18],['cut3',t('Úprava brady', 'Beard trim'),30,12],['cut2',t('Strih a brada', 'Haircut and beard'),60,27]],
  seed: [['0|0|9:00','Michal O.',0],['0|0|10:00','Juraj F.',2],['0|1|10:00','Filip N.',0],['0|1|14:00','Dušan H.',1],['0|0|16:00','Erik Z.',0],['1|0|11:00','Roman G.',2],['1|1|9:00','Patrik J.',0],['2|1|13:00','Oliver S.',0],['3|0|15:00','Karol M.',1],['4|1|17:00','Denis B.',2]]
});

/* ---------- Autoservis: dopyt a cenová ponuka ---------- */
const FAULTS = [t('Výmena oleja', 'Oil change'),t('Brzdy', 'Brakes'),t('Klimatizácia', 'Air conditioning'),t('Pneumatiky', 'Tyres'),t('Svieti kontrolka', 'Warning light is on'),t('Neviem, čo to je', 'Not sure what it is')];
const garage = {
  label: t('Autoservis', 'Car repair'), name: t('Autoservis Kľúč', 'Keystone Garage'), line: t('Servis všetkých značiek', 'All makes serviced'), hero: 'auto', ac: '#1f5fa8', tint: '#eaf1f9', cta: t('Poslať dopyt', 'Send request'), head: t('Cena skôr, než prídete', 'The price before you arrive'),
  init: () => ({p: 'form', f: [], car: '', d: 0, days: workdays().slice(0, 4), mine: null, price: 120,
    jobs: [{who: 'Ján R.', car: 'Škoda Octavia 2017', f: [t('Brzdy', 'Brakes')], st: 3, price: 210}, {who: 'Alena C.', car: 'Kia Ceed 2020', f: [t('Výmena oleja', 'Oil change')], st: 2, price: 95}]}),
  cust(s) {
    if (s.p === 'form') return [photo(this) + `<div class="pb"><h4>${t('S čím potrebujete pomôcť?', 'What do you need help with?')}</h4><div class="gr t">${FAULTS.map((x, i) => btn('f', i, x, '', on(s.f.includes(x)))).join('')}</div><label class="f">${t('Aké máte auto?', 'What car do you have?')}<input id="car" data-i="car" value="${esc(s.car)}" placeholder="${t('napr. VW Golf 2016', 'e.g. VW Golf 2016')}" maxlength="40" autocomplete="off"></label><h4>${t('Kedy by sa vám hodilo?', 'When would suit you?')}</h4><div class="gr">${s.days.map((d, i) => btn('d', i, `<small>${DN[d.getDay()]}</small>${dm(d)}`, '', on(s.d === i))).join('')}</div></div>`, btn('send', '', s.f.length ? t('Poslať dopyt', 'Send request') : t('Vyberte, čo treba', 'Choose what you need'), 'go', dis(!s.f.length))];
    const m = s.mine, d = s.days[m.d];
    const T = [[t('Dopyt odoslaný', 'Request sent'), t('Servis vám pošle cenu.', 'The garage will send you a price.')], [t('Máte cenovú ponuku', 'You have a quote'), t('Servis začne, až keď ju schválite.', 'Work starts only once you approve it.')], [t('Ponuka schválená', 'Quote approved'), t('Tešíme sa na vás.', 'We look forward to seeing you.')], [t('Auto je hotové', 'Your car is ready'), t('Môžete si po neho prísť.', 'You can come and pick it up.')]][m.st];
    return [done(...T) + `<div class="pb">${sum([[t('Auto', 'Car'), esc(m.car)], [t('Oprava', 'Repair'), m.f.join(', ')], [t('Termín', 'Date'), DL[d.getDay()] + ' ' + dm(d)], ...(m.st ? [[t('Cena', 'Price'), eur0(m.price)]] : [])])}</div>`, m.st === 1 ? btn('yes', '', `<span>${t('Schváliť', 'Approve')}</span><span>${eur0(m.price)}</span>`, 'go') : btn('go', 'form', t('Nový dopyt', 'New request'), 'go g')];
  },
  own(s) {
    const P = ['', t('Čaká na zákazníka', 'Waiting for customer'), t('V dielni', 'In the workshop'), t('Hotové', 'Done')];
    return `<div class="oh"><b>${t('Zákazky', 'Jobs')}</b></div>` + stats([[s.jobs.filter(j => !j.st).length, t('nových dopytov', 'new requests')], [s.jobs.filter(j => j.st === 2).length, t('v dielni', 'in the workshop')], [eur0(s.jobs.filter(j => j.st > 1).reduce((a, j) => a + j.price, 0)), t('schválené opravy', 'approved repairs')]]) +
    s.jobs.map((j, i) => `<div class="od ${j.st ? '' : 'nw'}"><div class="h"><b>${esc(j.car)}</b><span>${j.who}</span></div><p>${j.f.join(', ')}</p>${j.st ? `<div class="r"><b>${eur0(j.price)}</b>${j.st === 2 ? btn('fin', i, t('Auto je hotové', 'Car is ready'), 'ab g') : `<span class="pill ${j.st === 1 ? 'w' : ''}">${P[j.st]}</span>`}</div>` : `<div class="qt" style="grid-column:1/-1"><span>${t('Vaša cena', 'Your price')}</span>${btn('pr', -10, '−', 'pl', `aria-label="${t('Znížiť cenu', 'Lower price')}"`)}<b>${eur0(s.price)}</b>${btn('pr', 10, '+', 'pl', `aria-label="${t('Zvýšiť cenu', 'Raise price')}"`)}${btn('quote', i, t('Poslať ponuku', 'Send quote'), 'ab')}</div>`}</div>`).join('') +
    `<p class="lg">${t('Každý dopyt príde aj s autom, popisom a termínom. Netreba sa zákazníka vypytovať do telefónu.', 'Every request comes with the car, the problem and a date. No need to ask for it all over the phone.')}</p>`;
  },
  hint: s => s.p === 'form' ? t('Vyberte, čo auto potrebuje, a pošlite dopyt.', 'Choose what the car needs and send a request.') : [t('Teraz ste majiteľ. Nastavte cenu a pošlite ponuku.', 'Now you are the owner. Set a price and send the quote.'), t('Schváľte cenu v telefóne zákazníka.', 'Approve the price on the customer’s phone.'), t('Auto je v dielni. Označte ho ako hotové.', 'The car is in the workshop. Mark it as ready.'), t('Hotovo, celá zákazka bez jediného telefonátu.', 'Done, a whole job without a single phone call.')][s.mine.st],
  act: {
    f(s, i) { const x = FAULTS[i]; s.f = s.f.includes(x) ? s.f.filter(y => y !== x) : [...s.f, x]; }, d(s, v) { s.d = +v; },
    send(s) { s.mine = {who: 'Martina H.', car: s.car.trim() || 'VW Golf 2016', f: s.f, d: s.d, st: 0, price: 0}; s.jobs.unshift(s.mine); s.price = 40 + s.f.length * 60; s.f = []; s.p = 'st'; return ['o', t('Majiteľovi prišiel nový dopyt.', 'The owner has a new request.')]; },
    pr(s, v) { s.price = Math.max(10, s.price + +v); },
    quote(s, i) { s.jobs[i].price = s.price; s.jobs[i].st = 1; if (s.jobs[i] === s.mine) return ['c', t('Zákazníkovi prišla cenová ponuka.', 'The customer has received the quote.')]; },
    yes(s) { s.mine.st = 2; return ['o', t('Zákazník schválil cenu.', 'The customer approved the price.')]; },
    fin(s, i) { s.jobs[i].st = 3; if (s.jobs[i] === s.mine) return ['c', t('Zákazník vie, že auto je hotové.', 'The customer knows the car is ready.')]; }
  }
};

/* ---------- Penzión: pobyty ---------- */
const NIGHT = t(['noc', 'noci', 'nocí'], ['night', 'nights', 'nights']);
const guest = {
  label: t('Penzión', 'Guesthouse'), name: t('Penzión Pod Lipou', 'Linden Guesthouse'), line: t('Tri izby na okraji lesa', 'Three rooms at the forest’s edge'), hero: 'stay', ac: '#2f6b4f', tint: '#e9f3ee', cta: t('Pozrieť voľné izby', 'See free rooms'), head: t('Ráno s výhľadom do záhrady', 'Wake up to a garden view'),
  rooms: [['room1',t('Izba Orech', 'Walnut Room'),t('manželská posteľ, terasa', 'double bed, terrace'),68],['room2',t('Izba Breza', 'Birch Room'),t('manželská posteľ, kúpeľňa', 'double bed, bathroom'),74],['room3',t('Apartmán Dub', 'Oak Suite'),t('obývačka, pre štyroch', 'living room, sleeps four'),98]],
  init: () => ({p: 'rooms', r: 0, a: null, b: null, mine: null, occ: [{1:1,2:1,8:1,9:1,10:1},{0:1,1:1,5:1,6:1},{3:1,4:1,5:1,11:1,12:1}]}),
  cust(s) {
    if (s.p === 'rooms') return [photo(this) + `<div class="pb"><h4>${t('Naše izby', 'Our rooms')}</h4>${this.rooms.map((x, i) => btn('r', i, `<img src="img/${x[0]}.jpg" alt=""><span><b>${x[1]}</b><small>${x[2]}</small><b>${eur0(x[3])} ${t('za noc', 'per night')}</b></span>`, 'it')).join('')}</div>`, ''];
    const x = this.rooms[s.r], n = s.b === null ? 0 : s.b - s.a + 1;
    if (s.p === 'dates') return [top_(x[1], 'rooms') + `<div class="pb"><img src="img/${x[0]}.jpg" alt="" style="width:100%;height:120px;object-fit:cover;border-radius:18px;margin-bottom:18px"><h4>${t('Ktoré noci?', 'Which nights?')}</h4><div class="gr d">${[...Array(14)].map((_, i) => { const d = day(i + 1); return btn('n', i, `<small>${DN[d.getDay()]}</small>${d.getDate()}${t('.', '')}`, s.a !== null && s.b !== null && i > s.a && i < s.b ? 'in' : '', on(i === s.a || i === s.b) + dis(s.occ[s.r][i])); }).join('')}</div></div>`,
      btn('stay', '', n ? `<span>${t('Rezervovať', 'Book')} ${pl(n, ...NIGHT)}</span><span>${eur0(n * x[3])}</span>` : s.a === null ? t('Vyberte prvú noc', 'Choose the first night') : t('Vyberte poslednú noc', 'Choose the last night'), 'go', dis(!n))];
    const m = s.mine;
    return [done(m.ok ? t('Pobyt potvrdený', 'Stay confirmed') : t('Žiadosť odoslaná', 'Request sent'), m.ok ? t('Tešíme sa na vás.', 'We look forward to seeing you.') : t('Penzión pobyt čoskoro potvrdí.', 'The guesthouse will confirm shortly.')) + `<div class="pb">${sum([[t('Izba', 'Room'), this.rooms[m.r][1]], [t('Príchod', 'Check-in'), dm(day(m.a + 1))], [t('Odchod', 'Check-out'), dm(day(m.b + 2))], [t('Spolu', 'Total'), eur0(m.sum)]])}</div>`, btn('go', 'rooms', t('Späť na izby', 'Back to rooms'), 'go g')];
  },
  own(s) {
    const all = s.occ.reduce((a, o) => a + Object.values(o).filter(v => v < 3).length, 0), m = s.mine;
    return `<div class="oh"><b>${t('Obsadenosť', 'Occupancy')}</b></div>` + (m && !m.ok ? `<div class="od nw"><div class="h"><b>${m.who}</b><span>${t('nový pobyt', 'new stay')}</span></div><p>${this.rooms[m.r][1]}, ${pl(m.b - m.a + 1, ...NIGHT)}</p><p>${dm(day(m.a + 1))} – ${dm(day(m.b + 2))}</p><div class="r"><b>${eur0(m.sum)}</b>${btn('ok', '', t('Potvrdiť', 'Confirm'), 'ab')}</div></div>` : '') +
    stats([[Math.round(all / 42 * 100) + ' %', t('obsadenosť na 14 dní', 'occupancy, 14 days')], [pl(all, ...NIGHT), t('predané', 'sold')], [eur0(s.occ.reduce((a, o, i) => a + Object.values(o).filter(v => v < 3).length * this.rooms[i][3], 0)), t('za ubytovanie', 'room income')]]) +
    `<div class="ox"><div class="occ"><span></span>${[...Array(14)].map((_, i) => `<small>${DN[day(i + 1).getDay()]}<br>${day(i + 1).getDate()}${t('.', '')}</small>`).join('')}${this.rooms.map((x, r) => `<b>${x[1]}</b>` + [...Array(14)].map((_, i) => { const v = s.occ[r][i]; return btn('blk', r + ',' + i, '', v ? 'f' + v : '', dis(v && v < 3) + ` aria-label="${x[1]}, ${dm(day(i + 1))}, ${v ? (v < 3 ? t('obsadené', 'taken') : t('zablokované', 'blocked')) : t('voľné', 'free')}"`); }).join('')).join('')}</div></div>
    <p class="lg">${t('Ťuknite na voľný deň a zablokujete ho, napríklad na upratovanie alebo pre vlastnú rodinu.', 'Tap a free day to block it, for cleaning or for your own family.')}</p><h4>${t('Najbližšie príchody', 'Next arrivals')}</h4>${[[t('Rodina Kováčová', 'Kovac family'), t('Izba Orech', 'Walnut Room'), 1], ['Pavol Š.', t('Apartmán Dub', 'Oak Suite'), 3], ...(m?.ok ? [[m.who, this.rooms[m.r][1], m.a]] : [])].sort((a, b) => a[2] - b[2]).map(x => `<div class="tg"><span><b>${x[0]}</b><small>${x[1]}</small></span><b>${dm(day(x[2] + 1))}</b></div>`).join('')}`;
  },
  hint: s => s.p === 'rooms' ? t('Vyberte si izbu v telefóne.', 'Choose a room on the phone.') : s.p === 'dates' ? t('Označte prvú a poslednú noc.', 'Mark the first and the last night.') : s.mine.ok ? t('Skúste v pláne zablokovať voľný deň.', 'Try blocking a free day in the plan.') : t('Teraz ste majiteľ. Potvrďte pobyt.', 'Now you are the owner. Confirm the stay.'),
  act: {
    r(s, v) { s.r = +v; s.a = s.b = null; s.p = 'dates'; },
    n(s, v) { v = +v; if (s.a === null || s.b !== null || v < s.a) { s.a = v; s.b = null; return; } for (let i = s.a; i <= v; i++) if (s.occ[s.r][i]) { s.a = v; return; } s.b = v; },
    stay(s) { if (s.mine && !s.mine.ok) for (let i = s.mine.a; i <= s.mine.b; i++) s.occ[s.mine.r][i] = 1; s.mine = {who: 'Martina H.', r: s.r, a: s.a, b: s.b, sum: (s.b - s.a + 1) * guest.rooms[s.r][3], ok: false}; for (let i = s.a; i <= s.b; i++) s.occ[s.r][i] = 2; s.a = s.b = null; s.p = 'done'; return ['o', t('Majiteľovi prišla rezervácia pobytu.', 'The owner has a new stay booked.')]; },
    ok(s) { s.mine.ok = true; return ['c', t('Hosť dostal potvrdenie.', 'The guest got the confirmation.')]; },
    blk(s, v) { const [r, i] = v.split(',').map(Number); if (s.occ[r][i]) delete s.occ[r][i]; else { s.occ[r][i] = 3; if (s.r === r && s.a !== null && i >= s.a && i <= (s.b ?? s.a)) s.a = s.b = null; } return ['c', s.occ[r][i] ? t('Hosť tento deň už nevyberie.', 'Guests can no longer pick this day.') : t('Deň je znova voľný.', 'The day is free again.')]; }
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
  $('#wtitle').textContent = d.name + t(' – správa', ' – admin');
  document.querySelectorAll('#types button').forEach(b => { const a = b.dataset.id === id; b.setAttribute('aria-pressed', a); if (a) { const p = b.parentNode; p.scrollTo({left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth'}); } });
  setView('c'); draw(false, false);
}
function notify([to, text]) {
  if (!mob.matches) { if (to === 'o') { const w = $('.win'); w.classList.add('ping'); setTimeout(() => w.classList.remove('ping'), 1400); } return; }
  if (to === view) return;
  $('#dot').hidden = to !== 'o';
  const box = $('#toast'); box.hidden = false; box.firstElementChild.textContent = text;
  const b = box.lastElementChild; b.textContent = to === 'o' ? t('Pozrieť majiteľa', 'See owner') : t('Pozrieť zákazníka', 'See customer'); b.onclick = () => setView(to);
  clearTimeout(timer); timer = setTimeout(() => box.hidden = true, 7000);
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
