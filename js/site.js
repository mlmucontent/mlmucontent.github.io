// Sem chodia dopyty z formulára. Doručuje ich FormSubmit (formsubmit.co): prvé odoslanie z novej
// adresy webu treba potvrdiť odkazom, ktorý príde do tejto schránky.
const CONTACT_EMAIL = 'mlmucontent@gmail.com';

// Telefóny v úvode
$('#lineup').innerHTML = ['autoservis', 'nechty', 'restauracia', 'barber', 'penzion'].map((id, i) => {
  const d = DEMOS[id];
  return `<a class="lp" href="#${id}" style="--i:${Math.abs(i - 2)}" aria-label="${t('Ukážka', 'Demo')}: ${d.label}"><span><img src="img/${d.hero}.jpg" alt=""><b>${d.head}</b><small>${d.name}</small><em>${d.cta}</em></span></a>`;
}).join('');

// Priamy odkaz na odvetvie: …/#nails alebo …/sk.html#nechty (funguje aj ?typ=nechty)
const ALIAS = {restaurant: 'restauracia', nails: 'nechty', garage: 'autoservis', guesthouse: 'penzion'};
function route(first) {
  let id = location.hash.slice(1) || (first && new URLSearchParams(location.search).get('typ'));
  id = ALIAS[id] || id;
  if (DEMOS[id]) { pick(id); fType(id); $('#ukazka').scrollIntoView(); }
}

// Porovnanie pred a po
$('#bar').oninput = e => $('#ba').style.setProperty('--x', e.target.value + '%');
{
  const fl = (x, y, r, c, c2, n = 9) => `<g transform="translate(${x} ${y})">${[...Array(n)].map((_, i) => `<ellipse rx="${r * .36}" ry="${r * .62}" cy="${-r * .52}" fill="${i % 2 ? c : c2}" transform="rotate(${i * 360 / n})"/>`).join('')}<circle r="${r * .3}" fill="#f3c25b"/></g>`;
  const stem = (x, y) => `<path d="M${x} ${y}Q${(x + 150) / 2} 190 150 262" stroke="#4d7a53" stroke-width="5" fill="none"/>`;
  const F = [[72,112,36,'#e27a98','#d45f82'],[228,104,38,'#fff','#f3dbe2'],[150,62,42,'#c43a63','#b12a53'],[108,164,38,'#fff','#f6e2e8'],[196,164,40,'#e27a98','#d45f82'],[150,122,44,'#f0a3b6','#e78ca4']];
  $('#bouquet').innerHTML = F.map(f => stem(f[0], f[1])).join('') + '<path d="M40 150Q30 110 52 84Q74 120 62 158ZM262 150Q274 106 250 76Q230 112 240 156Z" fill="#6f9c74"/>' + F.map(f => fl(...f)).join('') + '<path d="M84 196Q150 232 216 196L172 292H128Z" fill="#d9b48f"/><path d="M150 214L216 196 172 292H150Z" fill="#c79d75"/><path d="M116 250Q150 262 184 250L180 264Q150 274 120 264Z" fill="#8c1d45"/>';
}

// Poskladanie správy
const F = {type: t('Reštaurácia', 'Restaurant'), web: t('Nie, chcem prvý', 'No, this is my first'), need: new Set([t('Online objednávky', 'Online orders')])};
const OPT = {
  type: [t('Reštaurácia', 'Restaurant'), t('Nechtové štúdio', 'Nail salon'), 'Barbershop', t('Autoservis', 'Car repair'), t('Penzión', 'Guesthouse'), t('Obchod', 'Shop'), t('Iné', 'Other')],
  web: [t('Nie, chcem prvý', 'No, this is my first'), t('Áno, treba ho vylepšiť', 'Yes, it needs improving'), t('Áno, ale nedá sa cez neho objednať', 'Yes, but nobody can order on it')],
  need: [t('Online objednávky', 'Online orders'), t('Rezervácie termínov', 'Bookings'), t('Cenník alebo menu', 'Price list or menu'), t('Fotogaléria', 'Photo gallery'), t('Kontaktný formulár', 'Contact form'), t('Viac jazykov', 'More languages'), t('Neviem, poraďte mi', 'Not sure, advise me')]
};
function text() {
  const n = $('#f-name').value.trim(), c = $('#f-contact').value.trim();
  const type = n ? n + ' (' + F.type.toLowerCase() + ')' : F.type, need = [...F.need].join(', ');
  return EN
    ? `Hello,\nI’m interested in a website.\n\nBusiness: ${type}\nExisting website: ${F.web}\nI need: ${need || 'advice'}${c ? '\nContact: ' + c : ''}`
    : `Dobrý deň,\nmám záujem o web.\n\nPodnik: ${type}\nMám už web: ${F.web}\nPotrebujem: ${need || 'poradiť'}${c ? '\nKontakt: ' + c : ''}`;
}
function form() {
  for (const k in OPT) $('#f-' + k).innerHTML = OPT[k].map(o => `<button type="button" data-k="${k}" data-o="${o}" aria-pressed="${k === 'need' ? F.need.has(o) : F[k] === o}">${o}</button>`).join('');
  $('#msg').textContent = text();
}
function fType(id) {
  F.type = DEMOS[id].label;
  F.need = new Set([id === 'restauracia' ? t('Online objednávky', 'Online orders') : id === 'autoservis' ? t('Kontaktný formulár', 'Contact form') : t('Rezervácie termínov', 'Bookings')]);
  form();
}
$('#form').onclick = e => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  const {k, o} = b.dataset;
  if (k === 'need') F.need.has(o) ? F.need.delete(o) : F.need.add(o); else F[k] = o;
  form(); document.querySelector(`[data-k="${k}"][data-o="${o}"]`).focus();
};
$('#form').oninput = () => $('#msg').textContent = text();
let sending = false;
$('#form').onsubmit = async e => {
  e.preventDefault();
  if (sending || $('#f-honey').value) return;
  const contact = $('#f-contact').value.trim(), out = $('#sent'), send = $('#send');
  if (contact.length < 5) { out.textContent = t('Doplňte, prosím, telefón alebo e-mail.', 'Please add a phone number or email.'); $('#f-contact').focus(); return; }
  const subject = t('Záujem o web', 'Website enquiry') + ': ' + ($('#f-name').value.trim() || F.type), message = text();
  const data = {_subject: subject, _template: 'box', message, contact};
  if (/^\S+@\S+\.\S+$/.test(contact)) data.email = data._replyto = contact;
  sending = send.disabled = true; out.textContent = t('Odosielam…', 'Sending…');
  // FormSubmit niekedy odpovie až po desiatkach sekúnd a pri zavretí stránky sa správa môže stratiť.
  // Preto ďakujeme až po skutočnom potvrdení a dovtedy prosíme nechať stránku otvorenú.
  const mail = label => {
    const a = document.createElement('a');
    a.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    a.textContent = label + CONTACT_EMAIL;
    return a;
  };
  const stop = new AbortController(), limit = setTimeout(() => stop.abort(), 90000);
  const slow = setTimeout(() => out.textContent = t('Ešte odosielame, môže to trvať aj minútu. Nechajte, prosím, stránku otvorenú.', 'Still sending, this can take up to a minute. Please keep this page open.'), 6000);
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + CONTACT_EMAIL, {method: 'POST', headers: {'Content-Type': 'application/json', Accept: 'application/json'}, body: JSON.stringify(data), signal: stop.signal, keepalive: true});
    if (!r.ok || String((await r.json()).success) !== 'true') throw 0;
    out.textContent = t('Ďakujeme, správa je odoslaná. Ozveme sa vám.', 'Thank you, your message has been sent. We’ll be in touch.');
    $('#f-name').value = $('#f-contact').value = ''; form();
  } catch {
    out.replaceChildren(t('Správu sa nepodarilo odoslať. ', 'The message could not be sent. '), mail(t('Poslať ju e-mailom na ', 'Send it by email to ')));
  }
  clearTimeout(limit); clearTimeout(slow); sending = send.disabled = false;
};

form(); pick('restauracia'); route(true);
addEventListener('hashchange', () => route());
// Prepnutie jazyka zachová vybraný typ podniku
$('#lang').onclick = e => { e.currentTarget.hash = cur; };
