window.WQ=window.WQ||{};
/* WQ.battle: turn-based battle. Hero turn (right answer) or monster turn (wrong answer), then the pet's turn every round. */
(function(){
'use strict';
const WQ=window.WQ;
const reduce=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const G=()=>(window.gsap&&!reduce())?window.gsap:null;
const wait=ms=>new Promise(r=>setTimeout(r,reduce()?Math.min(ms,120):ms));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
function err(e){try{(WQ.errors=WQ.errors||[]).push('battle: '+String(e&&e.stack||e).slice(0,400))}catch(_){}}
function safe(fn,fb){try{return fn()}catch(e){err(e);return fb}}
/* await something that may be a promise, but never hang longer than ms */
function P(x,ms){if(!x||typeof x.then!=='function')return Promise.resolve(x);return Promise.race([Promise.resolve(x).catch(err),wait(ms||2500)])}
function fx(name,...a){const F=WQ.fx;if(!F||typeof F[name]!=='function')return undefined;return safe(()=>F[name](...a))}
function spr(name,...a){const S=WQ.sprites;if(!S||typeof S[name]!=='function')return undefined;return safe(()=>S[name](...a))}
function tw(el,vars,ms){const g=G();if(!g||!el)return Promise.resolve();return P(new Promise(r=>{try{g.to(el,Object.assign({},vars,{onComplete:r}))}catch(e){err(e);r()}}),ms||4000)}
function tl(build,ms){const g=G();if(!g)return Promise.resolve();return P(new Promise(r=>{try{const t=g.timeline({onComplete:r});build(t)}catch(e){err(e);r()}}),ms||5000)}
function cssAnim(el,cls,ms){if(!el)return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);setTimeout(()=>el.classList.remove(cls),ms||600)}

const ICON={
 speak:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q3 4 0 8M19 5q5 7 0 14" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
 heart:f=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0110-1 5 5 0 0110 1c0 4-3 7-10 13z" fill="${f?'#ff4d6d':'#e6e1ea'}" stroke="#2b2135" stroke-width="2"/>${f?'<path d="M6 7.5a2.5 2.5 0 013-2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>':''}</svg>`,
 shield:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="#bfefff" stroke="#2b2135" stroke-width="2"/><path d="M12 6v12M7 9l10 6M17 9L7 15" stroke="#3aa8d8" stroke-width="1.5"/></svg>'};
const ELC={fire:'#ff7a2a',ice:'#6fdcff',storm:'#ffe94d',nature:'#5fd65a',star:'#ff6fd6'};
const AMB={woods:'pollen',lake:'sparkle',caves:'crystal',peak:'ember',arena:'sparkle'};

let B=null,keyBound=false;
const alive=b=>!!(b&&B===b&&b.live);

function data(){return WQ.data||{}}
function elemInfo(id){const E=(data().ELEMS||[]).find(e=>e.id===id)||{};return {id:id||'fire',n:E.n||'Fire',c:ELC[id]||E.c||'#ff7a2a',spell:E.spell||'Magic Bolt'}}
function look(S){if(typeof WQ.look==='function'){const l=safe(()=>WQ.look(S));if(l)return l}
 const D=data(),by=(l,id)=>(l||[]).find(x=>x.id===id)||(l||[])[0]||{};const r=by(D.ROBES,S.robe),t=by(D.TOOLS,S.tool);
 return {gender:S.gender||'boy',skin:S.skin||'#ffe0c2',hairC:S.hairC||'#7a4a21',hairS:S.hairS||'short',eyeC:S.eyeC||'#2fa4ff',robe:r.c||'#3a7bd5',hat:S.hat||'h0',tool:{t:t.t||'wand',c:t.c||'#ffd23f'}}}
function heroSVG(S,o){return spr('hero',look(S),o||{})||'<svg viewBox="0 0 200 340"><circle cx="100" cy="120" r="50" fill="#ffe0c2" stroke="#2b2135" stroke-width="3"/><path d="M50 320 L100 170 L150 320Z" fill="#3a7bd5" stroke="#2b2135" stroke-width="3"/></svg>'}
function monSVG(m){return spr('mon',m[0],m[1],{})||`<svg viewBox="0 0 200 200"><g class="mbody"><path d="M30 172 C18 120 58 58 100 50 C142 58 182 120 170 172 C130 186 70 186 30 172Z" fill="${m[1]||'#6fd36b'}" stroke="#2b2135" stroke-width="3"/><circle cx="78" cy="120" r="10" fill="#2b2135"/><circle cx="122" cy="120" r="10" fill="#2b2135"/></g></svg>`}
function maxHearts(S){return Math.min(8,5+Math.floor(((S.lvl||1)-1)/3))}
function hpFor(b){const c=b.cfg;if(c.mode==='endless')return 6+Math.min(8,b.kills||0);if(c.max)return c.max;if(b.m[0]==='dragon')return 24+4*(b.S.dragonWins||0);return 6+(c.si||0)*2}
function fallbackQ(){const a=rnd(1,9),b=rnd(1,9),ans=a+b,s=new Set([ans]);while(s.size<4)s.add(Math.max(0,ans+rnd(-3,3)));
 return {kind:'math',skill:'add20',sub:'math',html:`${a} + ${b} = ?`,say:`${a} plus ${b} equals what?`,choices:[...s].sort(()=>Math.random()-.5),ans,hint:'',explain:`${a} + ${b} = ${ans}`,expSay:`${a} plus ${b} equals ${ans}`,story:'',visual:'',word:false,timeMul:1}}
function circleSVG(){let runes='';for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=100+Math.cos(a)*87,y=100+Math.sin(a)*87;runes+=`<rect x="${(x-3).toFixed(1)}" y="${(y-3).toFixed(1)}" width="6" height="6" transform="rotate(${(a*57.3+45).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="currentColor" stroke="none"/>`}
 return `<svg viewBox="0 0 200 200" aria-hidden="true"><g class="bt-mcg" fill="none" stroke="currentColor" stroke-width="4"><circle cx="100" cy="100" r="94" fill="currentColor" fill-opacity=".18" stroke="none"/><circle cx="100" cy="100" r="94"/><circle cx="100" cy="100" r="80" stroke-width="1.5"/><circle cx="100" cy="100" r="40"/><path d="M100 20 L169 140 L31 140Z M100 180 L31 60 L169 60Z" stroke-width="2"/>${runes}</g></svg>`}

/* ---------- api helpers ---------- */
function A(b,name,...a){const f=b&&b.api&&b.api[name];if(typeof f!=='function')return undefined;return safe(()=>f(...a))}
function rel(b,el,x,y){if(!el)return {x:0,y:0};const r=WQ.fx&&typeof WQ.fx.rel==='function'?safe(()=>WQ.fx.rel(el,x,y)):null;if(r&&isFinite(r.x))return r;
 const s=b.el.arena.getBoundingClientRect(),q=el.getBoundingClientRect();return {x:q.left-s.left+q.width*(x==null?.5:x),y:q.top-s.top+q.height*(y==null?.5:y)}}
function turn(b,text,kind){const t=b.el&&b.el.turn;if(!t)return;t.textContent=text;t.className='bt-turn on '+(kind||'info');cssAnim(t,'pop',500)}
function combo(b,text){const c=b.el.combo;if(!c)return;c.textContent=text;cssAnim(c,'show',1300)}
function drawHearts(b){const h=b.el.hearts;if(!h)return;h.innerHTML=Array.from({length:b.mh},(_,i)=>ICON.heart(i<b.hearts)).join('')+(b.shield?`<span class="bt-shield" title="Frost shield">${ICON.shield}</span>`:'');h.setAttribute('aria-label',`${b.hearts} of ${b.mh} hearts`)}
function drawHP(b){const i=b.el.mhp,t=b.el.hptxt,p=Math.max(0,b.hp/b.max*100);if(i){const g=G();if(g)g.to(i,{width:p+'%',duration:.5,ease:'power2.out'});else i.style.width=p+'%'}if(t)t.textContent=`${Math.max(0,b.hp)} / ${b.max}`}
function circle(b,on){const mc=b.el.mc;if(!mc)return;mc.style.color=b.E.c;const g=G();
 if(g){if(on){g.to(mc,{opacity:1,duration:.25});g.fromTo(mc.querySelector('svg'),{scale:.2},{scale:1,duration:.45,ease:'back.out(2)'});g.to(mc.querySelector('.bt-mcg'),{rotation:360,svgOrigin:'100 100',duration:4,ease:'none'})}else g.to(mc,{opacity:0,duration:.4,delay:.15})}
 else mc.style.opacity=on?'.9':'0'}

/* ---------- start / render ---------- */
function start(root,cfg,api){leave();
 if(!root||!cfg||!api||!api.S)return;
 const S=api.S,c=Object.assign({mode:'classic',si:0,zone:'woods',pool:'mix'},cfg);
 const m=(c.m&&c.m.length)?c.m.slice():['slime','#6fd36b','Blip the Slime'];
 const pet=(S.pets&&S.pet>=0&&S.pets[S.pet])||null;
 const b={root,cfg:c,api,S,m,pet,E:elemInfo(S.elem),live:true,lock:true,streak:0,right:0,lost:0,kills:0,supers:0,hits:0,shield:S.elem==='ice',tm:0,el:{}};
 b.max=b.hp=hpFor(b);b.mh=b.hearts=maxHearts(S);
 B=b;render(b);bindKeys();
 run(b).catch(e=>{err(e);if(alive(b)){b.lock=false;nextQ(b)}})}
async function run(b){await intro(b);if(!alive(b))return;
 const S=b.S;
 if(!S.right&&!S.wrong&&typeof b.api.modal==='function'){
  A(b,'speak',`Your first battle! Pick the right answer to cast your ${b.E.spell}. Then your pet friends help too!`);
  A(b,'modal',`<div class="tut">${heroSVG(S,{cls:'tut-hero'})}</div><h2 id="mtitle">Your first battle!</h2><p>Pick the right answer to cast your <b>${esc(b.E.spell)}</b>. Tap the yellow speaker to hear the question again.</p>`,
   [["Let's go!",'go',()=>{A(b,'close');nextQ(b)}]]);return}
 nextQ(b)}
function render(b){const S=b.S,c=b.cfg,m=b.m,bgId=c.arena?'arena':(c.zone||'woods'),pet=b.pet;
 const bg=WQ.stage&&typeof WQ.stage.bg==='function'?safe(()=>WQ.stage.bg(bgId),''):'';
 b.root.innerHTML=`<section class="page bt" data-zone="${esc(bgId)}">
 <div class="bt-arena" id="btArena">
  <div class="bt-bg">${bg||'<div class="bt-bgfb"></div>'}</div>
  <div class="bt-mc" id="btMc">${circleSVG()}</div>
  <div class="bt-fig bt-hero" id="btHero">${heroSVG(S,{cls:'bt-herosvg'})}</div>
  <div class="bt-fig bt-mon${m[0]==='dragon'?' boss':''}" id="btMon">${monSVG(m)}</div>
  ${pet?`<div class="bt-fig bt-pet" id="btPet" title="${esc(pet.n)}">${monSVG([pet.k,pet.c,pet.n])}</div>`:''}
  <div class="bt-hp l"><div class="bt-hpin"><b class="bt-nm"><i class="bt-el" style="background:${b.E.c}"></i>${esc(S.name||'Wizard')}<small>${esc(b.E.n)} wizard</small></b><div class="bt-hearts" id="btHearts" role="img"></div>${pet?`<small class="bt-petnm">with ${esc(pet.n)} · Lv ${pet.lv||1}</small>`:''}</div></div>
  <div class="bt-hp r"><div class="bt-hpin"><b id="btMname">${esc(m[2])}</b><div class="bt-bar"><i id="btMhp"></i></div><small><span id="btHpTxt"></span>${c.mode==='endless'?` · <span id="btKills">Beaten: 0</span>`:''}${c.mode==='speed'?' · Speed round':''}</small></div></div>
  <div class="bt-turn" id="btTurn" aria-live="polite"></div>
  <div class="bt-combo" id="btCombo" aria-hidden="true"></div>
 </div>
 <div class="qcard bt-q" id="btQ"><div class="bt-ready">Get ready…</div></div></section>`;
 const $=id=>b.root.querySelector('#'+id);
 b.el={arena:$('btArena'),mc:$('btMc'),hero:$('btHero'),mon:$('btMon'),pet:$('btPet'),hearts:$('btHearts'),mhp:$('btMhp'),hptxt:$('btHpTxt'),mname:$('btMname'),kills:$('btKills'),turn:$('btTurn'),combo:$('btCombo'),q:$('btQ')};
 drawHearts(b);if(b.el.mhp)b.el.mhp.style.width='100%';drawHP(b);
 fx('init',b.el.arena);fx('ambient',AMB[bgId]||null);
 if(WQ.stage&&typeof WQ.stage.parallax==='function')safe(()=>WQ.stage.parallax(b.el.arena));
 spr('life',b.el.hero,'hero');spr('life',b.el.mon,m[0]);if(b.el.pet)spr('life',b.el.pet,pet.k);
 b.el.q.addEventListener('click',e=>{const w=e.target.closest('.w');if(w){A(b,'speak',w.dataset.w||w.textContent);cssAnim(w,'said',700)}})}

async function intro(b){const g=G(),{hero,mon,pet}=b.el;turn(b,`${b.m[2]} appears!`,'mon');A(b,'sfx','whoosh');
 if(g){g.from(hero,{x:-260,duration:.9,ease:'power2.out'});spr('pose',hero,'walk');
  g.from(mon,{y:-420,duration:.75,delay:.35,ease:'bounce.out'});
  if(pet)g.from(pet,{y:-140,x:-40,opacity:0,duration:.7,delay:.8,ease:'back.out(2.5)'});
  await wait(900);if(!alive(b))return;A(b,'sfx','thud');fx('burst',rel(b,mon,.5,.95),{c:'#d8c7a4',c2:'#fff',shape:'dot',g:.05},18,4);fx('shake',b.el.arena,5);
  await wait(650)}
 else await wait(300)}

/* ---------- questions ---------- */
function nextQ(b){if(!alive(b))return;const S=b.S;
 let q=WQ.q&&typeof WQ.q.make==='function'?safe(()=>WQ.q.make(b.cfg.pool,S),null):null;
 if(!q||!Array.isArray(q.choices)||!q.choices.length)q=fallbackQ();
 b.q=q;b.lock=false;
 const ch=q.choices.slice(0,4),long=ch.some(c=>String(c).length>12),isMath=q.kind==='math'&&!q.word&&!q.story,wordy=q.kind==='read'||q.word;
 b.el.q.innerHTML=`${b.cfg.mode==='speed'?'<div class="bt-timer" aria-hidden="true"><i id="btT"></i></div>':''}
 ${q.story?`<div class="storybox">${q.story}</div>`:''}
 <div class="qtop"><button class="say" id="btSay" aria-label="Read the question aloud">${ICON.speak}</button><div class="qtext${isMath?' math':''}${wordy?' read':''}">${q.html}</div></div>
 ${q.visual?`<div class="qvisual">${q.visual}</div>`:''}
 <div class="choices${long?' one':''}" role="group" aria-label="Answers">${ch.map((c,i)=>`<button class="choice${wordy?' word':''}" data-i="${i}"><span class="k" aria-hidden="true">${i+1}</span><span class="cv">${esc(c)}</span></button>`).join('')}</div>
 <div class="tools">${q.hint?`<button class="ib" id="btHint">${q.kind==='math'?'Show dots':'Show a hint'}</button>`:''}</div><div id="btHintBox"></div>`;
 const $=id=>b.el.q.querySelector('#'+id);
 $('btSay').onclick=()=>A(b,'speak',q.say||'');
 const h=$('btHint');if(h)h.onclick=()=>{$('btHintBox').innerHTML=`<div class="hintbox">${q.hint}</div>`;h.remove();A(b,'sfx','pop')};
 b.el.q.querySelectorAll('.choice').forEach(btn=>btn.onclick=()=>answer(b,+btn.dataset.i,btn));
 turn(b,'Your turn! Pick an answer.','hero');
 if(b.cfg.mode==='speed')startTimer(b);
 if(S.auto)setTimeout(()=>{if(alive(b)&&b.q===q&&!b.lock)A(b,'speak',q.say||'')},300);
 const g=G();if(g)g.from(b.el.q.querySelectorAll('.choice'),{y:16,scale:.9,duration:.3,stagger:.05,ease:'back.out(2)',clearProps:'transform'})}
function secsFor(q){const base=(q.story||q.sub==='story')?40:q.word?25:15;return Math.max(5,Math.round(base*(+q.timeMul||1)))}
function startTimer(b){const q=b.q,bar=b.el.q.querySelector('#btT');if(!bar||!q)return;clearTimeout(b.tm);
 const secs=b.left!=null&&b.leftQ===q?b.left:secsFor(q);b.tStart=Date.now();b.tSecs=secs;b.leftQ=q;b.left=null;
 bar.style.transition='none';bar.style.width=(secs/secsFor(q)*100)+'%';void bar.offsetWidth;bar.style.transition=`width ${secs}s linear`;bar.style.width='0%';
 b.tm=setTimeout(()=>{if(alive(b)&&b.q===q&&!b.lock){A(b,'toast','Time is up!');answer(b,-1,null)}},secs*1000)}
function freezeTimer(b){clearTimeout(b.tm);const bar=b.el.q&&b.el.q.querySelector('#btT');if(bar){const w=getComputedStyle(bar).width;bar.style.transition='none';bar.style.width=w}}

async function answer(b,i,btn){if(!alive(b)||b.lock)return;b.lock=true;freezeTimer(b);
 const S=b.S,q=b.q,ok=i>=0&&String(q.choices[i])===String(q.ans);
 const btns=[...b.el.q.querySelectorAll('.choice')];btns.forEach(x=>x.disabled=true);
 const r=WQ.q&&typeof WQ.q.result==='function'?safe(()=>WQ.q.result(q,ok,S),null):null;
 if(r&&r.levelUp){const n=WQ.q.label?safe(()=>WQ.q.label(r.skill||q.skill),''):'';A(b,'toast',`Your ${n||'magic'} spells got stronger!`);A(b,'sfx','lvl')}
 if(ok){if(btn)btn.classList.add('right');A(b,'sfx','ok');b.streak++;b.right++;S.right=(S.right||0)+1;A(b,'gainXP',10);
  A(b,'qEvent',q.kind==='math'?'math':(q.sub||'word'));if(q.kind!=='math')A(b,'qEvent','read');if(b.streak===5)A(b,'qEvent','streak5');
  const every=S.elem==='storm'?2:3,crit=b.streak%every===0,dmg=crit?(S.elem==='fire'?5:4):2;
  combo(b,crit?`${b.streak} in a row! SUPER ${b.E.spell.toUpperCase()}!`:(b.streak>=2?`${b.streak} in a row! ${b.E.spell}!`:`${b.E.spell}!`));
  if(crit){b.supers++;A(b,'qEvent','super');A(b,'speak',`Super ${b.E.spell}!`)}
  else if(b.streak===5)A(b,'speak',pick(['Five in a row! You are on fire!','Amazing! Five in a row!']));
  await heroTurn(b,crit,dmg);if(!alive(b))return;
  if(S.elem==='nature'&&b.right%4===0&&b.hearts<b.mh){b.hearts++;drawHearts(b);A(b,'sfx','heal');const p=rel(b,b.el.hero,.5,.3);fx('burst',p,'nature',30,5);fx('dmgText','+1 heart',p,'#7ee08f');await wait(400)}
  if(b.hp<=0){await killed(b);return}
  await petTurn(b);if(!alive(b))return;
  A(b,'save');
  if(b.hp<=0){await killed(b);return}
  await wait(300);nextQ(b)}
 else{if(btn)btn.classList.add('wrong');A(b,'sfx','bad');b.streak=0;S.wrong=(S.wrong||0)+1;
  btns.forEach((x,j)=>{if(String(q.choices[j])===String(q.ans))x.classList.add('right')});
  const got=explain(b,q,i<0);
  A(b,'speak',(i<0?'Time is up! ':pick(['Almost! ','Good try! ','Nearly! ']))+(q.expSay||''));
  await monTurn(b);if(!alive(b))return;
  if(b.hearts>0&&b.hp>0){await petTurn(b);if(!alive(b))return}
  A(b,'save');
  turn(b,b.hearts>0?'Ready? Tap "Got it!"':'Out of hearts…','info');
  got.removeAttribute('aria-disabled');got.classList.remove('waiting');got.querySelector('.gl').textContent='Got it!';
  try{got.focus({preventScroll:true})}catch(e){}
  got.onclick=()=>{if(!alive(b)||got.dataset.done)return;got.dataset.done='1';A(b,'sfx','click');
   const ex=got.closest('.explain');if(ex)ex.remove();
   if(b.hp<=0)killed(b);else if(b.hearts<=0)lose(b);else nextQ(b)}}}
function explain(b,q,timeUp){const ex=document.createElement('div');ex.className='explain';
 ex.innerHTML=`<div class="exhead"><b>${timeUp?'Time is up!':'Almost!'} Here's how:</b><button class="say sm" aria-label="Hear the explanation again">${ICON.speak}</button></div><div class="exbody">${q.explain||''}</div>${q.kind==='math'&&q.hint?`<div class="hintbox">${q.hint}</div>`:''}
 <div class="row"><button class="btn go gotit waiting" aria-disabled="true"><span class="gl">Watch…</span></button></div>`;
 const hb=b.el.q.querySelector('#btHintBox');if(hb)hb.innerHTML='';const tools=b.el.q.querySelector('.tools');if(tools)tools.innerHTML='';
 b.el.q.appendChild(ex);ex.querySelector('.say').onclick=()=>A(b,'speak',q.expSay||'');
 try{ex.scrollIntoView({behavior:reduce()?'auto':'smooth',block:'nearest'})}catch(e){}
 return ex.querySelector('.gotit')}

/* ---------- hero turn ---------- */
async function heroTurn(b,crit,dmg){const {hero,mon,arena}=b.el,E=b.E;turn(b,crit?'SUPER SPELL!':'Your spell!','hero');
 A(b,'sfx','charge');const pose=P(spr('pose',hero,'cast'),2500);circle(b,true);
 const g=G();if(g)g.to(hero,{x:10,duration:.2,yoyo:true,repeat:1,ease:'power1.inOut'});
 await wait(200);if(!alive(b))return;
 const cr=hero.querySelector('.crystal')||hero,a=rel(b,cr,.5,.5);
 await P(fx('charge',a,E.id,crit?650:420),1300);if(!alive(b))return;
 if(crit){const face=heroSVG(b.S,{crop:'face'});const ci=fx('cutin',face,`SUPER ${E.spell.toUpperCase()}!`,E.c);if(ci&&ci.then)await P(ci,1800);else await wait(300);if(!alive(b))return}
 A(b,'sfx','zap');
 const t=rel(b,mon,.5,.55),a2=rel(b,cr,.5,.5);
 if(E.id==='storm'){const bp=fx('bolt',a2,t,E.c);if(bp&&bp.then)await P(bp,900);else await wait(160)}
 else{const sp=fx('shoot',a2,t,E.id,{big:crit,arc:E.id==='nature'?70:40});if(sp&&sp.then)await P(sp,1500);else await wait(450)}
 if(!alive(b))return;
 A(b,'sfx','boom');fx('flash',crit?1:.6);fx('shake',arena,crit?16:9);fx('burst',t,E.id,crit?80:40,crit?11:7);
 monHit(b,dmg,t,crit);circle(b,false);
 await pose;await wait(350)}
function monHit(b,dmg,t,crit,label){const mon=b.el.mon;b.hp=Math.max(0,b.hp-dmg);b.hits++;drawHP(b);
 const g=G(),mb=mon.querySelector('.mbody');
 if(g){if(mb)g.fromTo(mb,{scaleX:1.3,scaleY:.7,transformOrigin:'50% 100%'},{scaleX:1,scaleY:1,duration:.7,ease:'elastic.out(1,.35)'});
  g.fromTo(mon,{filter:'brightness(3) saturate(0)'},{filter:'brightness(1) saturate(1)',duration:.35,clearProps:'filter'});
  g.fromTo(mon,{x:0},{x:crit?40:20,duration:.1,yoyo:true,repeat:1})}
 else cssAnim(mon.firstElementChild,'bt-hit',500);
 const p=t||rel(b,mon,.5,.4);fx('dmgText',label||`-${dmg}`,{x:p.x,y:p.y-40},crit?'#ffe14d':'#fff')}

/* ---------- monster turn ---------- */
function dx(b,from,to){const f=from.getBoundingClientRect(),t=to.getBoundingClientRect();return (t.left+t.width/2)-(f.left+f.width/2)}
async function monTurn(b){const {mon,hero}=b.el,k=b.m[0];turn(b,`${b.m[2]} attacks!`,'mon');await wait(250);if(!alive(b))return;
 const a=rel(b,mon,.5,.62),t=rel(b,hero,.5,.4),g=G(),d=dx(b,mon,hero);
 switch(k){
  case 'dragon':A(b,'sfx','roar');if(g)await tw(mon,{x:-14,rotation:-4,duration:.25,ease:'power2.out'});{const s=fx('stream',rel(b,mon.querySelector('.dhead')||mon,.45,.6),t,'fire',800);if(s&&s.then)await P(s,1500);else await wait(500)}
   if(g)g.to(mon,{x:0,rotation:0,duration:.4});break;
  case 'frog':if(g)await tw(mon,{y:-26,duration:.16,yoyo:true,repeat:1,ease:'power2.out'});A(b,'sfx','tongue');{const s=fx('tongue',a,t,'#ff7aa0',420);if(s&&s.then)await P(s,1200);else await wait(300)}break;
  case 'mush':if(g)await tw(mon,{scaleY:.85,transformOrigin:'50% 100%',duration:.18,yoyo:true,repeat:1});A(b,'sfx','spore');{const s=fx('stream',rel(b,mon,.5,.3),t,'nature',700);if(s&&s.then)await P(s,1400);else await wait(450)}break;
  case 'rock':if(g)await tw(mon,{rotation:-10,transformOrigin:'50% 100%',duration:.22});A(b,'sfx','whoosh');{const s=fx('rock',rel(b,mon,.35,.3),t);if(s&&s.then)await P(s,1400);else await wait(450)}if(g)g.to(mon,{rotation:0,duration:.35});break;
  case 'wisp':A(b,'sfx','zap');{const s=fx('shoot',a,t,'fire',{arc:30});if(s&&s.then)await P(s,1300);else await wait(400)}break;
  case 'bat':A(b,'sfx','whoosh');if(g){await tl(x=>x.to(mon,{x:d*.4,y:-70,duration:.25,ease:'power2.out'}).to(mon,{x:d*.78,y:0,duration:.16,ease:'power3.in'}))}else await wait(300);break;
  case 'ghost':A(b,'sfx','whoosh');if(g){await tl(x=>x.to(mon,{opacity:.4,x:d*.2,duration:.18}).to(mon,{opacity:.9,x:d*.78,duration:.14,ease:'power3.in'}))}else await wait(300);break;
  default:A(b,'sfx','whoosh');if(g){await tl(x=>x.to(mon,{x:d*.12,y:-24,scaleY:.8,duration:.18,ease:'power2.in'}).to(mon,{x:d*.72,y:0,scaleY:1,duration:.14,ease:'power3.in'}))}else{cssAnim(mon.firstElementChild,'bt-lunge',500);await wait(260)}}
 if(!alive(b))return;
 const hurt=heroHurt(b,t);
 if(g&&!['dragon','frog','mush','rock','wisp'].includes(k))g.to(mon,{x:0,y:0,opacity:1,scaleY:1,duration:.45,ease:'power2.out',delay:.1});
 await hurt}
async function heroHurt(b,t){const {hero,arena}=b.el;
 if(b.shield){b.shield=false;drawHearts(b);A(b,'sfx','shield');fx('burst',t,'ice',40,7);fx('dmgText','Frost shield!',t,'#bfefff');turn(b,'Your frost shield blocked it!','hero');await wait(700);return}
 b.lost++;b.hearts=Math.max(0,b.hearts-1);drawHearts(b);A(b,'sfx','hurt');fx('shake',arena,12);fx('vignette','#ff2a4a');
 fx('burst',t,{c:'#ff5a6e',c2:'#ffffff',shape:'star',g:.1},24,6);fx('dmgText','-1',t,'#ff8a9a');
 const g=G();if(!g)cssAnim(hero.firstElementChild,'bt-hit',500);
 await P(spr('pose',hero,'hurt'),1500);await wait(200)}

/* ---------- pet turn ---------- */
async function petTurn(b){const p=b.pet,{pet,mon}=b.el;if(!p||!pet||!alive(b)||b.hp<=0)return;
 turn(b,`${p.n}'s turn!`,'pet');await wait(350);if(!alive(b))return;
 const g=G(),a=rel(b,pet,.5,.55),t=rel(b,mon,.5,.55),d=dx(b,pet,mon),dmg=1+Math.floor(((p.lv||1)-1)/2);
 switch(p.k){
  case 'frog':if(g)await tw(pet,{y:-20,duration:.15,yoyo:true,repeat:1});A(b,'sfx','tongue');{const s=fx('tongue',a,t,'#ff7aa0',380);if(s&&s.then)await P(s,1200);else await wait(300)}break;
  case 'ghost':A(b,'sfx','boo');if(g)await tw(pet,{scale:1.35,duration:.2,yoyo:true,repeat:1,ease:'back.out(3)'});fx('dmgText','BOO!',{x:a.x,y:a.y-30},'#e8e4ff');if(g)g.to(mon,{y:-30,duration:.15,yoyo:true,repeat:1});await wait(300);break;
  case 'mush':A(b,'sfx','spore');{const s=fx('stream',rel(b,pet,.5,.3),t,'nature',600);if(s&&s.then)await P(s,1300);else await wait(400)}break;
  case 'rock':A(b,'sfx','whoosh');{const s=fx('rock',rel(b,pet,.5,.3),t);if(s&&s.then)await P(s,1400);else await wait(400)}break;
  case 'bat':A(b,'sfx','whoosh');if(g)await tl(x=>x.to(pet,{x:d*.45,y:-90,duration:.25,ease:'power2.out'}).to(pet,{x:d*.82,y:-10,duration:.16,ease:'power3.in'}));else await wait(300);break;
  case 'slime':A(b,'sfx','boing');if(g)await tl(x=>x.to(pet,{scaleY:.7,transformOrigin:'50% 100%',duration:.12}).to(pet,{x:d*.45,y:-110,scaleY:1.1,duration:.28,ease:'power2.out'}).to(pet,{x:d*.82,y:0,scaleY:.8,duration:.2,ease:'power3.in'}));else await wait(300);break;
  default:A(b,'sfx','zap');{const s=fx('shoot',a,t,'star',{arc:50});if(s&&s.then)await P(s,1300);else await wait(400)}}
 if(!alive(b))return;
 A(b,'sfx','boom');fx('burst',t,p.k==='mush'?'nature':'star',26,6);fx('shake',b.el.arena,6);
 monHit(b,dmg,t,false,`-${dmg}`);combo(b,`${p.n} helps!`);
 if(g)g.to(pet,{x:0,y:0,scale:1,scaleY:1,duration:.5,ease:'power2.out',delay:.15});
 await wait(550)}

/* ---------- kills, victory, loss ---------- */
async function killed(b){if(!alive(b))return;b.lock=true;
 if(b.cfg.mode==='endless'){await nextMonster(b);return}
 await victory(b);if(!alive(b))return;finish(b,true)}
async function dissolve(b){const {mon}=b.el,at=rel(b,mon,.5,.5),g=G(),mb=mon.querySelector('.mbody')||mon;
 if(g)await tw(mb,{scale:1.15,transformOrigin:'50% 60%',duration:.25,ease:'power2.out'});
 fx('burst',at,b.E.id,110,12);fx('burst',at,{c:'#ffe14d',c2:'#fff',shape:'star',g:.05},40,9);fx('flash',.7);
 if(g)await tw(mon,{opacity:0,scale:.3,duration:.35});else{mon.style.opacity='0';await wait(200)}}
async function nextMonster(b){const S=b.S;b.kills++;A(b,'qEvent',b.m[0]);if(b.kills===5)A(b,'qEvent','endless5');A(b,'sfx','coin');
 turn(b,`${b.m[2]} is beaten! ${b.kills} so far!`,'hero');await dissolve(b);if(!alive(b))return;
 const pool=[];(data().ZONES||[]).forEach(z=>(z.m||[]).forEach(m=>{if(m[0]!=='dragon')pool.push(m)}));
 b.m=(pool.length?pick(pool):['slime','#4fc3e8','Wobble Slime']).slice();b.max=b.hp=hpFor(b);
 const {mon}=b.el;mon.innerHTML=monSVG(b.m);mon.classList.remove('boss');if(b.el.mname)b.el.mname.textContent=b.m[2];if(b.el.kills)b.el.kills.textContent=`Beaten: ${b.kills}`;
 if(b.el.mhp)b.el.mhp.style.width='100%';drawHP(b);spr('life',mon,b.m[0]);
 const g=G();if(g){g.set(mon,{opacity:1,scale:1,x:0,y:0});g.from(mon,{y:-420,duration:.7,ease:'bounce.out'})}else mon.style.opacity='1';
 turn(b,`A new monster: ${b.m[2]}!`,'mon');await wait(800);nextQ(b)}
async function victory(b){const {hero,pet}=b.el,g=G();turn(b,'You won!','hero');A(b,'sfx','win');
 await dissolve(b);if(!alive(b))return;
 spr('pose',hero,'victory');if(pet&&g)g.timeline().to(pet,{y:-50,duration:.25,ease:'power2.out'}).to(pet,{y:0,duration:.35,ease:'bounce.out'}).to(pet,{y:-34,duration:.22,ease:'power2.out'}).to(pet,{y:0,duration:.35,ease:'bounce.out'});
 const W=b.el.arena.clientWidth,H=b.el.arena.clientHeight;let n=0;
 b.iv=setInterval(()=>{if(!alive(b)||++n>10){clearInterval(b.iv);return}fx('burst',{x:W*(.1+Math.random()*.8),y:H*(.1+Math.random()*.4)},{c:pick(['#ff6b4a','#ffe14d','#6fdcff','#5fd65a','#ff6fd6']),c2:'#fff',shape:'star',g:.12},14,6)},180);
 const bp=fx('banner','VICTORY!');if(bp&&bp.then)await P(bp,3200);else await wait(1600)}
async function lose(b){if(!alive(b))return;b.lock=true;const {hero}=b.el;
 if(b.cfg.mode!=='endless')turn(b,'Time for a rest…','info');else turn(b,`You beat ${b.kills} monster${b.kills===1?'':'s'}!`,'hero');
 A(b,'sfx','fall');const dz=document.createElement('div');dz.className='bt-dizzy';dz.innerHTML='<span>★</span><span>★</span><span>★</span>';hero.appendChild(dz);
 await P(spr('pose',hero,'fall'),2000);await wait(900);if(!alive(b))return;finish(b,false)}
function finish(b,won){if(!b.live)return;b.live=false;b.lock=true;clearTimeout(b.tm);
 const stars=b.lost===0?3:b.lost<=2?2:1;
 const res={won:!!won,lost:b.lost,mode:b.cfg.mode,m:b.m,kills:b.kills,stars,right:b.right,supers:b.supers,perfect:b.lost===0,cfg:b.cfg};
 A(b,'save');
 if(won)A(b,'onWin',res);else A(b,'onLose',res)}

/* ---------- keys, pause, leave ---------- */
function onKey(e){const b=B;if(!alive(b))return;const mo=document.getElementById('modal');if(mo&&mo.classList.contains('open'))return;
 if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 if(!b.lock&&/^[1-4]$/.test(e.key)){const btn=b.el.q.querySelector(`.choice[data-i="${+e.key-1}"]`);if(btn){e.preventDefault();btn.click()}}}
function bindKeys(){if(keyBound)return;keyBound=true;document.addEventListener('keydown',onKey)}
function pause(){const b=B;if(!alive(b)||b.lock||b.cfg.mode!=='speed')return;const bar=b.el.q.querySelector('#btT');clearTimeout(b.tm);
 const el=(Date.now()-(b.tStart||Date.now()))/1000;b.left=Math.max(2,(b.tSecs||secsFor(b.q))-el);b.leftQ=b.q;if(bar){const w=getComputedStyle(bar).width;bar.style.transition='none';bar.style.width=w}}
function resume(){const b=B;if(!alive(b)||b.lock||b.cfg.mode!=='speed')return;startTimer(b)}
function leave(){const b=B;B=null;if(!b)return;b.live=false;clearTimeout(b.tm);clearInterval(b.iv);
 try{const g=window.gsap;if(g&&b.el.arena)g.killTweensOf(b.el.arena.querySelectorAll('*'))}catch(e){err(e)}
 fx('ambient',null);fx('destroy')}
function live(){return !!(B&&B.live)}
function state(){const b=B;return b?{hp:b.hp,max:b.max,hearts:b.hearts,lock:b.lock,live:b.live,kills:b.kills,streak:b.streak,m:b.m}:null}

WQ.battle={start,leave,live,pause,resume,state};
})();
