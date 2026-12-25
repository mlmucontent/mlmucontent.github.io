{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* menu */
const nav=$('nav'),menu=$('menu'),tog=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o)};
menu.onclick=()=>tog(!nav.classList.contains('open'));nav.onclick=e=>{if(e.target.closest('a'))tog(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){tog(false);menu.focus()}});

/* výškomer pri scrollovaní */
const alt=$('alt'),ad=alt.querySelector('div'),ab=alt.querySelector('b');
const sc=()=>{const m=document.documentElement.scrollHeight-innerHeight,t=m>0?clamp(scrollY/m,0,1):0;ad.style.transform=`translateY(${40+t*(innerHeight-190)}px)`;ab.textContent=Math.round((1-t)*60)+' m'};
if(document.body.classList.contains('home')){addEventListener('scroll',sc,{passive:true});addEventListener('resize',sc);sc()}

/* lano v úvode: verletova simulácia */
const rope=$('rope');
if(rope){
  const N=17,H=8,SEG=34,ax=350,ay=150,man=$('man'),line=$('r1'),hint=$('hint');
  const p=Array.from({length:N},(_,i)=>({x:ax,y:ay+i*SEG,ox:ax,oy:ay+i*SEG,w:i===0?0:i===H?.06:1}));
  let grab=null,vis=true,raf=0,t=0,ang=0;
  const loc=e=>{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(rope.getScreenCTM().inverse());return q};
  const step=()=>{t+=1/60;
    for(let i=1;i<N;i++){const a=p[i];if(grab&&i===H)continue;const vx=(a.x-a.ox)*.994,vy=(a.y-a.oy)*.994;a.ox=a.x;a.oy=a.y;a.x+=vx+(calm?0:Math.sin(t*.9)*.012);a.y+=vy+.5}
    if(grab){const a=p[H],dx=grab.x-ax,dy=grab.y-ay,d=Math.hypot(dx,dy)||1,m=Math.min(d,H*SEG*1.02);const x=ax+dx/d*m,y=ay+dy/d*m;a.ox=a.x;a.oy=a.y;a.x+=(x-a.x)*.35;a.y+=(y-a.y)*.35}
    for(let k=0;k<28;k++)for(let i=1;i<N;i++){const a=p[i-1],b=p[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,wa=grab&&i-1===H?0:a.w,wb=grab&&i===H?0:b.w,s=wa+wb;if(!s)continue;const f=(d-SEG)/d/s;a.x+=dx*f*wa;a.y+=dy*f*wa;b.x-=dx*f*wb;b.y-=dy*f*wb}
  };
  const draw=()=>{let d=`M${p[0].x} ${p[0].y}`;for(let i=1;i<N-1;i++)d+=`Q${p[i].x.toFixed(1)} ${p[i].y.toFixed(1)} ${((p[i].x+p[i+1].x)/2).toFixed(1)} ${((p[i].y+p[i+1].y)/2).toFixed(1)}`;line.setAttribute('d',d+`L${p[N-1].x.toFixed(1)} ${p[N-1].y.toFixed(1)}`);
    const a=p[H-2],b=p[H],g=-Math.atan2(b.x-a.x,b.y-a.y)*180/Math.PI;ang+=(clamp(g,-70,70)-ang)*.2;man.setAttribute('transform',`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${ang.toFixed(2)})`)};
  let last=0,acc=0;const loop=n=>{raf=0;acc+=Math.min(50,n-(last||n));last=n;while(acc>=16.6){step();acc-=16.6}draw();if(vis)raf=requestAnimationFrame(loop)};
  const go=()=>{if(vis&&!raf){last=0;raf=requestAnimationFrame(loop)}};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;go()}).observe(rope);
  let off;man.addEventListener('pointerdown',e=>{e.preventDefault();const q=loc(e);off={x:q.x-p[H].x,y:q.y-p[H].y};grab={x:p[H].x,y:p[H].y};man.setPointerCapture(e.pointerId);man.classList.add('on');hint.classList.add('off')});
  man.addEventListener('pointermove',e=>{if(grab){const q=loc(e);grab={x:q.x-off.x,y:q.y-off.y}}});
  const rel=()=>{grab=null;man.classList.remove('on')};man.addEventListener('pointerup',rel);man.addEventListener('pointercancel',rel);man.addEventListener('lostpointercapture',rel);
  if(!calm)p[H].ox-=5;
}

/* lešenie alebo lano */
const rng=$('vyska');
if(rng){
  const svg=$('cmp'),B=530,PX=8.1;let cur=+rng.value,anim=0;
  const house=(x,h)=>{const top=B-h*PX;let o=`<path d="M${x} ${B}V${top}h210V${B}z" fill="#efe9dc"/><path d="M${x+178} ${B}V${top}h32V${B}z" fill="#d9d0bd"/><path d="M${x-8} ${top-9}h226v11h-226z" fill="#0a0b0c"/>`;
    for(let m=3;m<=h+.01;m+=3)for(let c=0;c<4;c++)o+=`<path d="M${x+16+c*49} ${B-m*PX+5}h28v14h-28z" fill="#41555f"/>`;return o};
  const draw=h=>{const t=B-h*PX;let s='';for(let c=0;c<=5;c++)s+=`M${14+c*48} ${B}V${t-14}`;for(let m=0;m<=h+.01;m+=2){const y=B-m*PX;s+=`M6 ${y}H262`}let z='';for(let m=0;m+2<=h;m+=2){const y=B-m*PX,c=(m/2)%2?3:1;z+=`M${14+c*48} ${y}l48 ${-2*PX}`}
    svg.innerHTML=house(29,h)+`<path d="${s}" stroke="#0a0b0c" stroke-width="3.5" fill="none"/><path d="${z}" stroke="#0a0b0c" stroke-width="2" fill="none"/>`+house(350,h)+`<path d="M440 ${t-4}V${B-6}" stroke="#0a0b0c" stroke-width="4"/><path d="M452 ${t-4}V${B-6}" stroke="#b3261e" stroke-width="3"/><g style="color:#0a0b0c"><use href="#cl" class="blk" transform="translate(440 ${t+Math.max(22,h*PX*.42)}) scale(.5)"/></g><path d="M0 ${B}H600V560H0z" fill="#0a0b0c"/>`;};
  const set=()=>{const v=+rng.value;$('vo').textContent=v+' m';$('vl').textContent=v*12+' m²';$('vb').textContent=`Poslať dopyt s výškou ${v} m`;rng.setAttribute('aria-valuetext',v+' metrov');
    cancelAnimationFrame(anim);const f=()=>{cur+=(v-cur)*.25;if(Math.abs(v-cur)<.05||calm)cur=v;draw(cur);if(cur!==v)anim=requestAnimationFrame(f)};f()};
  rng.oninput=set;set();$('vb').onclick=()=>{$('f-vyska').value=rng.value};
}

/* hra */
const cv=$('game');
if(cv){
  const c=cv.getContext('2d'),over=$('over'),src=document.querySelector('#cl path'),mats=[...document.querySelectorAll('#cl g')].map(g=>g.transform.baseVal.consolidate()?.matrix).filter(Boolean);
  const body=new Path2D(),m0=mats.reduce((a,m)=>a.multiply(new DOMMatrix([m.a,m.b,m.c,m.d,m.e,m.f])),new DOMMatrix());body.addPath(new Path2D(src.getAttribute('d')),m0);
  let W,H,win=[],birds=[],drops=[],on=false,time=45,ax,avx=0,len,th=0,om=0,aim=null,keys={},hit=0,raf=0,last=0,next=2,best=0,fx=0;
  try{best=+localStorage.getItem('raccs-best')||0}catch{}
  const roof=54,showBest=()=>{$('best').textContent=best?`Váš rekord: ${best} z 24 okien`:''};showBest();
  const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);
    const cols=W<640?4:6,rows=24/cols,gx=W<640?14:30,gw=Math.min(W-24,980),x0=(W-gw)/2,cw=(gw-gx)/cols,top=roof+34,ch=(H-top-26)/rows,old=win;
    win=Array.from({length:24},(_,i)=>({x:x0+gx+(i%cols)*cw,y:top+Math.floor(i/cols)*ch,w:cw-gx,h:ch-(W<640?16:26),d:old[i]?.d??1,s:(i*7919)%97}));fx=x0;ax??=W/2;len??=H*.36;ax=clamp(ax,fx,W-fx);if(!on)draw()};
  const reset=()=>{win.forEach(w=>w.d=1);birds=[];drops=[];time=45;ax=W/2;len=120;th=om=avx=0;aim=null;hit=0;next=2};
  const pos=()=>({x:ax+Math.sin(th)*len,y:roof+Math.cos(th)*len});
  const tick=dt=>{
    time-=dt;hit=Math.max(0,hit-dt);
    let tx=0,tl=0;if(aim){tx=clamp((aim.x-ax)*5,-420,420);tl=clamp((aim.y-roof-len)*5,-380,380)}
    if(keys.ArrowLeft)tx=-340;if(keys.ArrowRight)tx=340;if(keys.ArrowUp)tl=-300;if(keys.ArrowDown)tl=300;if(hit>0){tx*=.25;tl*=.25}
    const acc=clamp((tx-avx)*7,-1700,1700);avx+=acc*dt;ax=clamp(ax+avx*dt,fx+6,W-fx-6);len=clamp(len+tl*dt,40,H-roof-40);
    om+=(-(900*Math.sin(th))-acc*.45*Math.cos(th))/Math.max(len,110)*dt;om*=Math.exp(-1.7*dt);th=clamp(th+om*dt,-1,1);
    const q=pos(),hx=q.x+8,hy=q.y+10,r=W<640?46:62;
    for(const w of win)if(w.d>0){const dx=hx-clamp(hx,w.x,w.x+w.w),dy=hy-clamp(hy,w.y,w.y+w.h);if(dx*dx+dy*dy<r*r*.3){const b=w.d;w.d=Math.max(0,w.d-dt*1.7);if(b>0&&!w.d)for(let i=0;i<9;i++)drops.push({x:w.x+Math.random()*w.w,y:w.y+w.h*.7,vx:(Math.random()-.5)*120,vy:-Math.random()*120,l:.8})}}
    for(const d of drops){d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=500*dt;d.l-=dt}drops=drops.filter(d=>d.l>0);
    next-=dt;if(next<0){const s=Math.random()<.5?1:-1;birds.push({x:s>0?-40:W+40,y:roof+50+Math.random()*(H-roof-130),s,v:120+Math.random()*90,t:Math.random()*6,hit:0});next=2+Math.random()*1.7}
    for(const b of birds){b.x+=b.s*b.v*dt;b.t+=dt*11;b.y+=Math.sin(b.t*.4)*.6;if(!b.hit&&Math.hypot(b.x-q.x,b.y-(q.y+34))<48){b.hit=1;b.v*=2;time-=3;hit=.8;om+=b.s*2.6}}birds=birds.filter(b=>b.x>-60&&b.x<W+60);
    if(time<=0||win.every(w=>!w.d))end();
  };
  const draw=()=>{
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#29333a');g.addColorStop(1,'#6a6350');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='#39434a';for(let i=0;i<W/70+1;i++){const h=H*(.3+((i*37)%11)/26);c.fillRect(i*70,H-h,62,h)}
    c.fillStyle='#e6dfd0';c.fillRect(fx,roof,W-2*fx,H-roof);c.fillStyle='#cfc6b2';c.fillRect(W-fx-16,roof,16,H-roof);c.fillStyle='#0a0b0c';c.fillRect(fx-12,roof-14,W-2*fx+24,16);
    for(const w of win){c.fillStyle='#fff';c.fillRect(w.x-4,w.y-4,w.w+8,w.h+8);c.fillStyle='#7fb2c9';c.fillRect(w.x,w.y,w.w,w.h);
      c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.moveTo(w.x+w.w*.12,w.y+w.h);c.lineTo(w.x+w.w*.5,w.y);c.lineTo(w.x+w.w*.68,w.y);c.lineTo(w.x+w.w*.3,w.y+w.h);c.fill();
      if(w.d>0){c.globalAlpha=Math.min(1,w.d*1.05);c.fillStyle='#6d5f49';c.fillRect(w.x,w.y,w.w,w.h);c.fillStyle='#534732';for(let i=0;i<5;i++){c.beginPath();c.ellipse(w.x+w.w*(.15+((w.s+i*31)%70)/100),w.y+w.h*(.2+((w.s*3+i*23)%62)/100),w.w*.12,w.h*.09,i,0,7);c.fill()}c.globalAlpha=1}
      c.fillStyle='#fff';c.fillRect(w.x+w.w/2-1.5,w.y,3,w.h);c.fillStyle='#b8ad96';c.fillRect(w.x-7,w.y+w.h+4,w.w+14,5)}
    const q=pos();c.strokeStyle='#0a0b0c';c.lineWidth=3;c.beginPath();c.moveTo(ax+12,roof-12);c.quadraticCurveTo(ax+12+(q.x-ax)*.3,(roof+q.y)/2,q.x+3,q.y+50);c.stroke();
    c.strokeStyle='#e0a200';c.lineWidth=4;c.beginPath();c.moveTo(ax,roof-12);c.lineTo(q.x,q.y);c.quadraticCurveTo(q.x+Math.sin(th)*90,q.y+90,ax+Math.sin(th)*len*.9,Math.max(q.y+110,H));c.stroke();
    c.fillStyle='#f6b80f';c.fillRect(ax-17,roof-26,46,14);
    c.save();c.translate(q.x,q.y);c.rotate(-th*.8+(hit>0?Math.sin(hit*30)*.18:0));const s=W<640?.58:.72;c.scale(s,s);c.lineJoin='round';c.strokeStyle='#fff';c.lineWidth=5;c.stroke(body);c.fillStyle=hit>0?'#b3261e':'#0a0b0c';c.fill(body);c.fillStyle='#f6b80f';c.beginPath();c.arc(-38,-17,16,Math.PI,0);c.fill();c.fillRect(-55,-18,38,4);c.restore();
    c.fillStyle='#d5ecf6';for(const d of drops){c.beginPath();c.arc(d.x,d.y,3.4,0,7);c.fill()}
    for(const b of birds){c.save();c.translate(b.x,b.y);c.scale(b.s*1.15,1.15);c.fillStyle='#59666e';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(-26,3);c.quadraticCurveTo(-6,-13,13,-9);c.quadraticCurveTo(20,-17,26,-9);c.lineTo(33,-6);c.lineTo(26,-3);c.quadraticCurveTo(18,12,-4,11);c.closePath();c.stroke();c.fill();const f=Math.sin(b.t)*22;c.fillStyle='#8fa0a9';c.beginPath();c.moveTo(-8,-3);c.lineTo(-14,-f-4);c.lineTo(8,-3);c.closePath();c.stroke();c.fill();c.fillStyle='#f6b80f';c.beginPath();c.arc(23,-9,2,0,7);c.fill();c.restore()}
    if(on){const n=win.filter(w=>!w.d).length;c.fillStyle='#0a0b0c';c.fillRect(0,0,W,30);c.fillStyle='#f6b80f';c.fillRect(0,26,W*Math.max(0,time)/45,4);c.font='700 16px Archivo,Arial';c.fillStyle='#fff';c.textAlign='left';c.fillText(`Umyté ${n} z 24`,14,19);c.textAlign='right';c.fillText(`${Math.max(0,Math.ceil(time))} s`,W-14,19)}
  };
  const loop=n=>{const dt=Math.min(.033,(n-(last||n))/1000);last=n;if(on)tick(dt);draw();if(on)raf=requestAnimationFrame(loop)};
  const stop=()=>{on=false;cancelAnimationFrame(raf);cv.classList.remove('on');document.body.classList.remove('playing');over.hidden=false;keys={}};
  const end=()=>{const n=win.filter(w=>!w.d).length,rec=n>best;if(rec){best=n;try{localStorage.setItem('raccs-best',n)}catch{}showBest()}stop();
    $('res').textContent=n===24?'Celá fasáda sa blyští':`Umyli ste ${n} z 24 okien`;$('res2').textContent=n===24?`Zostalo vám ${Math.max(0,Math.ceil(time))} s. Skutočnú fasádu radi umyjeme my.`:(rec?'Nový rekord. ':'')+'Skutočnú fasádu radi umyjeme za vás.';$('play').textContent='Hrať znova'};
  $('play').onclick=()=>{size();reset();on=true;last=0;over.hidden=true;cv.classList.add('on');document.body.classList.add('playing');cv.focus({preventScroll:true});cv.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});raf=requestAnimationFrame(loop)};
  const pt=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top-(e.pointerType==='touch'?50:0)}};
  cv.addEventListener('pointerdown',e=>{if(on){aim=pt(e);cv.setPointerCapture(e.pointerId)}});cv.addEventListener('pointermove',e=>{if(on&&(e.pointerType==='mouse'||e.buttons))aim=pt(e)});cv.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')aim=null});
  cv.addEventListener('keydown',e=>{if(!on)return;if(e.key.startsWith('Arrow')){keys[e.key]=1;aim=null;e.preventDefault()}if(e.key==='Escape')end()});cv.addEventListener('keyup',e=>{delete keys[e.key]});cv.addEventListener('blur',()=>{keys={}});
  new IntersectionObserver(e=>{if(on&&!e[0].isIntersecting)end()}).observe(cv);
  const ro=new ResizeObserver(size);ro.observe(cv);
}

/* galéria */
document.querySelectorAll('.arr button').forEach(b=>b.onclick=()=>{const g=$(b.dataset.for);g.scrollBy({left:b.dataset.s*g.clientWidth*.7,behavior:calm?'auto':'smooth'})});
const ph=[...document.querySelectorAll('.ph')];
if(ph.length&&window.HTMLDialogElement){
  const d=document.createElement('dialog');d.id='lb';d.setAttribute('aria-label','Fotka zo zákazky');d.innerHTML='<img alt=""><p></p><button class="btn" type="button">Zavrieť</button>';document.body.append(d);
  let i=0;const show=n=>{i=(n+ph.length)%ph.length;const s=ph[i].querySelector('img'),t=d.querySelector('img');t.src=ph[i].href;t.alt=s.alt;d.querySelector('p').textContent=s.alt};
  ph.forEach((a,n)=>a.addEventListener('click',e=>{e.preventDefault();show(n);d.showModal()}));
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('button'))d.close()});d.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)});
}

/* formulár */
const fm=$('dopyt');
if(fm){
  const msg=$('msg'),say=(t,k)=>{msg.textContent=t;msg.className='msg '+k},bad=(e,b)=>e.setAttribute('aria-invalid',b);
  const v=i=>$(i).value.trim();
  fm.addEventListener('submit',async e=>{e.preventDefault();
    const mailOk=/^\S+@\S+\.\S+$/.test(v('f-mail')),telOk=v('f-tel').replace(/\D/g,'').length>=9;
    const errs=[['f-meno',!v('f-meno'),'Napíšte svoje meno.'],['f-mail',v('f-mail')&&!mailOk,'Skontrolujte e-mail, vyzerá neúplne.'],['f-tel',!mailOk&&!telOk,'Doplňte telefón alebo e-mail, aby sme sa mohli ozvať.'],['f-sprava',!v('f-sprava'),'Popíšte stručne, čo treba spraviť.']];
    errs.forEach(([i,b])=>bad($(i),!!b));const f=errs.find(x=>x[1]);if(f){say(f[2],'err');$(f[0]).focus();return}
    if('preview' in document.body.dataset){say('Toto je náhľad webu, dopyt sa neodoslal. Formulár začne posielať po spustení na raccs.sk.','ok');return}
    const b=fm.querySelector('button');b.disabled=true;say('Odosielame…','');
    try{const r=await fetch(fm.action,{method:'POST',body:new FormData(fm),headers:{Accept:'application/json'}}),j=await r.json();if(!r.ok||!j.ok)throw new Error(j.error||'');fm.reset();say('Dopyt sme dostali. Ozveme sa vám čo najskôr.','ok')}
    catch(x){say((x instanceof SyntaxError||x instanceof TypeError||!x.message?'Dopyt sa nepodarilo odoslať.':x.message)+' Zavolajte na +421 908 709 976 alebo napíšte na marian@raccs.sk.','err')}
    b.disabled=false});
}
}
