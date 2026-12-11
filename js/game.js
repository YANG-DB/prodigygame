window.WQ=window.WQ||{};
/* game.js: state and save, HUD, routing, every screen, the scenario runner and main(). */
(function(){
'use strict';
const WQ=window.WQ;

/* ================= small helpers ================= */
const $=s=>document.querySelector(s);
const app=()=>document.getElementById('app');
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const byId=(l,id)=>(l||[]).find(x=>x.id===id)||(l||[])[0]||{};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const dayStr=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const today=()=>dayStr(new Date());
const reduce=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const G=()=>(window.gsap&&!reduce())?window.gsap:null;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function err(e){try{(WQ.errors=WQ.errors||[]).push('game: '+String(e&&e.stack||e).slice(0,400))}catch(_){}}
function safe(fn,fb){try{return fn()}catch(e){err(e);return fb}}
function call(mod,fn,...a){const M=WQ[mod];if(!M||typeof M[fn]!=='function')return undefined;return safe(()=>M[fn](...a))}
const need=l=>60+l*40;
const maxHearts=()=>Math.min(8,5+Math.floor((S.lvl-1)/3));

/* ================= fallbacks (used only if a module is missing or incomplete) ================= */
const FB_DATA={
 SKINS:['#ffe0c2','#f1c27d','#c68642','#8d5524'],HAIRC:['#7a4a21','#1d1d1d','#e8c15a','#c2502b','#6b4bd1','#3aa8d8'],
 HAIRS:[['short','Short'],['long','Long'],['spiky','Spiky'],['buns','Buns'],['ponytail','Ponytail']],
 EYEC:['#2fa4ff','#33c27a','#b05cff','#8a5a34','#ff7eb6','#3b3b4f'],
 ROBES:[{id:'r0',n:'Sky robe',c:'#3a7bd5',p:0},{id:'r1',n:'Ember robe',c:'#e8553d',p:0},{id:'r2',n:'Forest robe',c:'#2f9e5b',p:0},{id:'r3',n:'Royal robe',c:'#7b4bd1',p:0},{id:'r4',n:'Sunny robe',c:'#f2a81d',p:50},{id:'r5',n:'Midnight robe',c:'#26324f',p:80}],
 HATS:[{id:'h0',n:'Classic hat',p:0},{id:'h4',n:'Cozy hood',p:0},{id:'hx',n:'No hat',p:0},{id:'h1',n:'Star hat',p:70},{id:'h3',n:'Top hat',p:90},{id:'h2',n:'Golden crown',p:160}],
 TOOLS:[{id:'w0',n:'Oak wand',t:'wand',c:'#ffd23f',p:0},{id:'s0',n:'Wizard staff',t:'staff',c:'#9fe7ff',p:0},{id:'o0',n:'Crystal orb',t:'orb',c:'#c58bff',p:0},{id:'b0',n:'Spell book',t:'book',c:'#ff7b39',p:0},{id:'w1',n:'Frost wand',t:'wand',c:'#7fe3ff',p:60}],
 ELEMS:[{id:'fire',n:'Fire',c:'#ff6b2c',spell:'Fireball',perk:'Super spells hit extra hard.',lv:1},{id:'ice',n:'Ice',c:'#7fe3ff',spell:'Ice Shard',perk:'A frost shield blocks your first mistake in each battle.',lv:1},{id:'nature',n:'Nature',c:'#6fdc5a',spell:'Vine Whip',perk:'Heal one heart every 4 right answers.',lv:1},{id:'storm',n:'Storm',c:'#ffe14d',spell:'Lightning Bolt',perk:'Super spells after only 2 right in a row.',lv:3},{id:'star',n:'Star',c:'#ff7ad9',spell:'Star Burst',perk:'Win 50% more coins.',lv:5}],
 ZONES:[{id:'woods',n:'Mossy Woods',subj:'math',d:'Number spells',bg:['#c9f5c4','#3f8f4f'],m:[['slime','#6fd36b','Blip the Slime'],['mush','#e8553d','Spotty Shroom'],['slime','#4fc3e8','Wobble Slime'],['mush','#b06be0','Fizzy Shroom'],['rock','#8a8f98','Pebble Golem']]},
  {id:'lake',n:'Story Lake',subj:'read',d:'Word and story spells',bg:['#c7ecff','#2f86b5'],m:[['frog','#59c38a','Ribbit'],['ghost','#dbe8ff','Boo Bubble'],['frog','#f2a81d','Croaky'],['ghost','#ffd1e8','Misty'],['frog','#7b4bd1','King Toad']]},
  {id:'caves',n:'Crystal Caves',subj:'mix',d:'Math and reading',bg:['#e6dcff','#4b3a8a'],m:[['bat','#8c6be0','Flapper'],['bat','#e05a8c','Squeaky'],['rock','#5ea7a0','Gem Golem'],['bat','#3d4a7a','Night Wing'],['rock','#c9853d','Boulder Boss']]},
  {id:'peak',n:'Dragon Peak',subj:'mix',d:'The final battle',bg:['#ffdcc0','#b5452f'],boss:true,m:[['dragon','#e8553d','Ember the Dragon']]}],
 QUESTS:[{id:'q1',n:'Number Wizard',d:'Get 15 math answers right',k:'math',goal:15,r:40},{id:'q2',n:'Bookworm',d:'Answer 5 story questions right',k:'story',goal:5,r:40},{id:'q3',n:'Hot Streak',d:'Get 5 right in a row',k:'streak5',goal:1,r:30}],
 NPCS:{owl:{n:'Professor Hoot'},toad:{n:'Mayor Ribbons'},fairy:{n:'Glimmer'},fox:{n:'Sir Bramble'},bunny:{n:'Baker Bun'}},
 SCENARIOS:[]};
const STUB={
 q:{SKILLS:[{id:'add10',n:'Adding to 10',subj:'math',desc:'Add small numbers.',unlock:1},{id:'sub10',n:'Taking away to 10',subj:'math',desc:'Take away small numbers.',unlock:1}],
  make(pool,S){const sub=pool==='sub10'||(pool!=='add10'&&Math.random()<.5);let a=rnd(2,9),b=rnd(1,sub?a-1:10-a);const ans=sub?a-b:a+b,s=new Set([ans]);while(s.size<4)s.add(Math.max(0,ans+rnd(-3,3)));
   const sym=sub?'−':'+',w=sub?'minus':'plus';return {kind:'math',skill:sub?'sub10':'add10',sub:'math',html:`${a} ${sym} ${b} = ?`,say:`${a} ${w} ${b} equals what?`,choices:shuffle([...s]),ans,hint:'',explain:`${a} ${sym} ${b} = ${ans}`,expSay:`${a} ${w} ${b} equals ${ans}`,story:'',visual:'',word:false,timeMul:1}},
  result(q,ok,S){const k=S.skills[q.skill]=S.skills[q.skill]||{lvl:0,run:0,right:0,wrong:0};ok?k.right++:k.wrong++;return {levelUp:false,levelDown:false,skill:q.skill}},
  mastery(S,id){return (S.skills[id]&&S.skills[id].lvl)||0},label(id){return id}},
 sprites:{hero(l,o){o=o||{};const vb=o.crop==='face'?'50 60 100 100':'0 0 200 340';return `<svg viewBox="${vb}" class="${o.cls||''}" aria-hidden="true"><g class="all"><path d="M50 320 L100 160 L150 320Z" fill="${l.robe}" stroke="#2b2135" stroke-width="3"/><g class="head"><circle cx="100" cy="110" r="44" fill="${l.skin}" stroke="#2b2135" stroke-width="3"/><path d="M58 100 Q100 50 142 100 Q100 80 58 100Z" fill="${l.hairC}"/><g class="eyes"><circle cx="84" cy="116" r="7" fill="${l.eyeC}"/><circle cx="116" cy="116" r="7" fill="${l.eyeC}"/></g></g><g class="arm"><line x1="150" y1="300" x2="160" y2="120" stroke="#8a5a34" stroke-width="6"/><circle class="crystal" cx="160" cy="112" r="10" fill="${l.tool.c}"/></g></g></svg>`},
  mon(k,c){return `<svg viewBox="0 0 200 200" aria-hidden="true"><g class="mbody"><path d="M30 172 C18 120 58 58 100 50 C142 58 182 120 170 172 C130 186 70 186 30 172Z" fill="${c}" stroke="#2b2135" stroke-width="3"/><circle cx="78" cy="120" r="10" fill="#2b2135"/><circle cx="122" cy="120" r="10" fill="#2b2135"/></g></svg>`},
  npc(id){return `<svg viewBox="0 0 200 240" aria-hidden="true"><circle cx="100" cy="120" r="80" fill="#c9a26a" stroke="#2b2135" stroke-width="3"/><circle cx="75" cy="110" r="12" fill="#2b2135"/><circle cx="125" cy="110" r="12" fill="#2b2135"/></svg>`},
  life(){},stopLife(){},pose(){return Promise.resolve()}},
 fx:{ELEM:{},init(){},destroy(){},rel(){return {x:0,y:0}},burst(){},charge(){return Promise.resolve()},shoot(){return Promise.resolve()},bolt(){},stream(){return Promise.resolve()},tongue(){return Promise.resolve()},rock(){return Promise.resolve()},ambient(){},flash(){},shake(){},dmgText(){},cutin(){return Promise.resolve()},banner(){return Promise.resolve()},vignette(){}},
 stage:{bg(z){return `<div class="stfb stfb-${esc(z)}"></div>`},parallax(){},
  scene(id,p){p=Math.max(0,Math.min(1,+p||0));return `<svg viewBox="0 0 400 220" aria-hidden="true"><rect x="20" y="170" width="360" height="26" rx="13" fill="#fff8" stroke="#2b2135" stroke-width="3"/><rect x="24" y="174" width="${352*p}" height="18" rx="9" fill="#ffc93c"/>${[0,1,2,3,4].map(i=>`<path transform="translate(${80+i*60} 90)" d="M0 -30 L9 -9 L30 -9 L13 5 L19 27 L0 14 L-19 27 L-13 5 L-30 -9 L-9 -9Z" fill="${i<p*5?'#ffe14d':'#ffffff55'}" stroke="#2b2135" stroke-width="3"/>`).join('')}</svg>`}},
 map:{render(el,opts,onPick){const L=[['academy','Wizard Academy'],['arena','Battle Arena'],['board','Quest Board'],['library','Library'],['den','Pet Den'],['woods','Mossy Woods'],['lake','Story Lake'],['caves','Crystal Caves'],['peak','Dragon Peak']];
  el.innerHTML=`<div class="mapfb">${L.map(([id,n])=>`<button class="loc${opts.locked&&opts.locked[id]?' locked':''}" data-loc="${id}">${n}${opts.badges&&opts.badges[id]?` <span class="dot">${opts.badges[id]}</span>`:''}</button>`).join('')}${(opts.markers||[]).map(m=>`<button class="loc mk" data-mk="${esc(m.id)}">! ${esc(m.label)}</button>`).join('')}</div>`;
  el.querySelectorAll('[data-loc]').forEach(b=>b.onclick=()=>onPick(b.dataset.loc));el.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>onPick('scen:'+b.dataset.mk));return {walkTo(){return Promise.resolve()}}}},
 battle:{start(root){root.innerHTML='<div class="page pad">The battle module is missing.</div>'},leave(){},live(){return false}}};
let D=FB_DATA;
function installFallbacks(){
 D=Object.assign({},FB_DATA,WQ.data||{});
 if(!WQ.data)WQ.data=D;else for(const k in FB_DATA)if(!(k in WQ.data))WQ.data[k]=FB_DATA[k];
 const missing=[];
 for(const m in STUB){if(!WQ[m]){WQ[m]={};missing.push(m)}for(const k in STUB[m])if(!(k in WQ[m]))WQ[m][k]=STUB[m][k]}
 WQ.missing=missing}

/* ================= save and migration ================= */
const KEY='wandquest-v1';
let S=null,draft=null,view='',shownCoins=null;
const FREE=()=>[...(D.ROBES||[]),...(D.HATS||[]),...(D.TOOLS||[])].filter(x=>!x.p).map(x=>x.id);
function DEF(){return {name:'',gender:'boy',skin:D.SKINS[0],hairC:D.HAIRC[0],hairS:'short',eyeC:'#2fa4ff',robe:'r0',hat:'h0',tool:'w0',elem:'fire',
 pet:-1,pets:[],coins:0,xp:0,lvl:1,owned:FREE(),prog:{woods:0,lake:0,caves:0,peak:0},stars:{},skills:{},focus:[],scen:{},at:'academy',
 right:0,wrong:0,streak:0,last:'',daily:{day:'',wins:0,claimed:false},q:{active:['q1','q2','q3'],p:{},done:0},arena:{e:0,subj:'mix',mode:'classic'},best:0,auto:true,sound:true,dragonWins:0}}
const V1M=['add10','sub10','add20','sub20','missing','word'];
function migrate(j){const s=Object.assign(DEF(),j);
 s.prog=Object.assign({woods:0,lake:0,caves:0,peak:0},j.prog||{});s.daily=Object.assign({day:'',wins:0,claimed:false},j.daily||{});
 s.q=j.q?Object.assign({active:[],p:{},done:0},j.q):DEF().q;if(!Array.isArray(s.q.active))s.q.active=[];
 s.arena=Object.assign({e:0,subj:'mix',mode:'classic'},j.arena||{});
 s.skills=(j.skills&&typeof j.skills==='object')?j.skills:{};s.focus=Array.isArray(j.focus)?j.focus:[];s.scen=(j.scen&&typeof j.scen==='object')?j.scen:{};s.stars=j.stars||{};
 if(s.gender!=='girl')s.gender='boy';if(!s.eyeC)s.eyeC='#2fa4ff';if(!(D.HAIRS||[]).some(h=>h[0]===s.hairS))s.hairS='short';
 s.pets=(Array.isArray(j.pets)?j.pets:[]).filter(p=>p&&p.k).map(p=>Object.assign({lv:1,xp:0},p));if(!(s.pet>=0&&s.pet<s.pets.length))s.pet=-1;
 const setSk=(id,l)=>{if(!s.skills[id])s.skills[id]={lvl:l,run:0,right:0,wrong:0}};
 if(typeof j.mathL==='number'){V1M.forEach((id,i)=>{if(i<j.mathL)setSk(id,3);else if(i===j.mathL)setSk(id,1)})}
 if(typeof j.readL==='number'){const r=j.readL;['blanks','rhyme','opposites'].forEach(id=>setSk(id,r>=1?3:1));if(r>=1){setSk('spelling',r>=2?3:1);setSk('story',r>=2?2:1)}}
 ['mathL','readL','mRun','rRun'].forEach(k=>delete s[k]);
 ['coins','xp','lvl','right','wrong','streak','best','dragonWins'].forEach(k=>{s[k]=Math.max(k==='lvl'?1:0,Math.floor(+s[k]||0))});
 s.owned=[...new Set([...FREE(),...(Array.isArray(s.owned)?s.owned:[])])];
 if(!s.at)s.at='academy';return s}
function load(){try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.name)return migrate(j)}catch(e){err(e)}return DEF()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function look(s){s=s||S;const r=byId(D.ROBES,s.robe),t=byId(D.TOOLS,s.tool);
 return {gender:s.gender||'boy',skin:s.skin,hairC:s.hairC,hairS:s.hairS||'short',eyeC:s.eyeC||'#2fa4ff',robe:r.c||'#3a7bd5',hat:s.hat||'h0',tool:{t:t.t||'wand',c:t.c||'#ffd23f'}}}
WQ.look=look;
const hero=(s,o)=>call('sprites','hero',look(s),o||{})||'';
const mon=(k,c,o)=>call('sprites','mon',k,c,o||{})||'';
const life=(el,k)=>{if(el)call('sprites','life',el,k)};
const pose=(el,n)=>{const p=el?call('sprites','pose',el,n):null;return p&&p.then?Promise.race([p.catch(err),wait(2500)]):Promise.resolve()};

/* ================= sound and voice ================= */
let AC=null;
function tone(f,d=.12,type='sine',v=.14,delay=0,f2){if(!S||!S.sound)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const SFX={ok:()=>{tone(660,.12);tone(990,.2,'sine',.14,.1)},bad:()=>tone(200,.3,'triangle',.12,0,120),coin:()=>{tone(988,.08,'square',.05);tone(1319,.18,'square',.05,.08)},
 zap:()=>{const e=S.elem;if(e==='ice')tone(1800,.3,'sine',.08,0,600);else if(e==='storm')tone(900,.25,'sawtooth',.07,0,90);else if(e==='nature')tone(400,.3,'triangle',.1,0,800);else if(e==='star')[1047,1319,1568].forEach((f,i)=>tone(f,.12,'sine',.07,i*.05));else tone(300,.35,'sawtooth',.06,0,1400)},
 charge:()=>tone(200,.45,'sine',.08,0,900),boom:()=>{tone(120,.3,'square',.07,0,40);tone(60,.4,'sine',.14,0,30)},
 hurt:()=>tone(160,.3,'square',.06,0,80),heal:()=>[523,784].forEach((f,i)=>tone(f,.2,'sine',.1,i*.1)),shield:()=>tone(1500,.3,'sine',.08,0,700),
 win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.22,'triangle',.14,i*.11)),lvl:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,.3,'square',.06,i*.09)),
 whoosh:()=>tone(500,.25,'sine',.06,0,150),thud:()=>tone(90,.25,'sine',.16,0,40),roar:()=>{tone(110,.6,'sawtooth',.07,0,70);tone(160,.5,'square',.04,.05,90)},
 tongue:()=>tone(700,.15,'triangle',.1,0,1400),spore:()=>[600,700,800].forEach((f,i)=>tone(f,.1,'sine',.05,i*.06)),boo:()=>tone(300,.45,'sine',.1,0,600),
 boing:()=>tone(220,.3,'sine',.12,0,660),fall:()=>tone(500,.6,'triangle',.08,0,120),pop:()=>tone(880,.08,'sine',.1),click:()=>tone(660,.05,'sine',.06),type:()=>tone(1200,.02,'square',.015)};
function sfx(n){const f=SFX[n];if(f)safe(f)}
let VO=null;
function pickVoice(){try{const v=speechSynthesis.getVoices();VO=v.find(x=>/^en[-_]US/i.test(x.lang)&&/Samantha|Google US|Aria|Jenny|Ava|Allison/i.test(x.name))||v.find(x=>/^en[-_]US/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}catch(e){}}
function hush(){try{speechSynthesis.cancel()}catch(e){}}
function speak(t){try{if(!t||!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/<[^>]*>/g,' '));if(VO)u.voice=VO;u.lang='en-US';u.rate=.82;u.pitch=1.08;speechSynthesis.speak(u)}catch(e){}}
const sayAuto=t=>{if(S&&S.auto)speak(t)};
const CHEER=['Great job!','You are a super wizard!','Awesome magic!','Wow, well done!','Brilliant!','You did it!'];

/* ================= icons ================= */
const I={
 coin:(s=26)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#ffc93c" stroke="#a06d00" stroke-width="2"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#ffe48a" stroke-width="1.5"/><path d="M12 7.5l1.3 2.8 3 .3-2.3 2 .7 3-2.7-1.6-2.7 1.6.7-3-2.3-2 3-.3z" fill="#a06d00"/></svg>`,
 map:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15" fill="#9fe0a8" stroke="#2b2135" stroke-width="2" stroke-linejoin="round"/></svg>',
 quest:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v15a3 3 0 01-3 3H6z" fill="#fff3c4" stroke="#2b2135" stroke-width="2"/><path d="M9 8h6M9 12h6M9 16h4" stroke="#2b2135" stroke-width="2" stroke-linecap="round"/></svg>',
 arena:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20L17 7M20 20L7 7" stroke="#7a4a21" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="6" r="3.2" fill="#ff6b4a" stroke="#2b2135" stroke-width="1.5"/><circle cx="6" cy="6" r="3.2" fill="#4fc3e8" stroke="#2b2135" stroke-width="1.5"/></svg>',
 shop:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-1 11H5z" fill="#ffc93c" stroke="#2b2135" stroke-width="2" stroke-linejoin="round"/><path d="M8 9V7a4 4 0 018 0v2" fill="none" stroke="#2b2135" stroke-width="2"/></svg>',
 team:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20q0-9 9-9t9 9z" fill="#6fd36b" stroke="#2b2135" stroke-width="2"/><circle cx="9" cy="15" r="1.6" fill="#2b2135"/><circle cx="15" cy="15" r="1.6" fill="#2b2135"/></svg>',
 me:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20h20M6 20L12 2l6 18" fill="#7b4bd1" stroke="#2b2135" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="1.8" fill="#ffd23f"/></svg>',
 book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7a2 2 0 012 2v14a2 2 0 00-2-2H4z M20 4h-7a2 2 0 00-2 2v14a2 2 0 012-2h7z" fill="#c9a4ff" stroke="#2b2135" stroke-width="2" stroke-linejoin="round"/><path d="M16 8l.8 1.6 1.7.2-1.3 1.2.3 1.7-1.5-.8-1.5.8.3-1.7-1.3-1.2 1.7-.2z" fill="#ffe14d"/></svg>',
 gear:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="#2b2135" stroke-width="2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="#2b2135" stroke-width="2.4" stroke-linecap="round"/></svg>',
 speak:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M16 8q3 4 0 8M19 5q5 7 0 14" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
 flame:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-6 1-9z" fill="#ff6b2c" stroke="#2b2135" stroke-width="1.5"/><path d="M12 13c1 2 3 3 3 5a3 3 0 01-6 0c0-1 1-2 1.5-2.5 0 1 .5 1.5 1 1.5 0-2 0-3 .5-4z" fill="#ffd23f"/></svg>',
 back:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="#2b2135" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 lock:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2" fill="#c9c3d6" stroke="#2b2135" stroke-width="2"/><path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="#2b2135" stroke-width="2"/></svg>'};
const EI={
 fire:'<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4 0-6 1-9z" fill="#ff6b2c" stroke="#2b2135" stroke-width="1.5"/><path d="M12 13c1 2 3 3 3 5a3 3 0 01-6 0c0-1 1-2 1.5-2.5 0 1 .5 1.5 1 1.5 0-2 0-3 .5-4z" fill="#ffd23f"/>',
 ice:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3" stroke="#2f9fd0" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 nature:'<path d="M4 20C4 9 11 4 21 3c0 10-6 17-17 17z" fill="#5cbf5f" stroke="#2b2135" stroke-width="1.5"/><path d="M4 20L14 10" stroke="#2b2135" stroke-width="1.5"/>',
 storm:'<path d="M13 2L4 14h7l-2 8 9-12h-7z" fill="#ffe14d" stroke="#2b2135" stroke-width="1.5" stroke-linejoin="round"/>',
 star:'<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" fill="#ff7ad9" stroke="#2b2135" stroke-width="1.5" stroke-linejoin="round"/>'};
const eIcon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="eic">${EI[id]||EI.star}</svg>`;
const starRow=(n,of=3)=>`<span class="stars" role="img" aria-label="${n} of ${of} stars">${Array.from({length:of},(_,i)=>`<span class="${i<n?'':'e'}">★</span>`).join('')}</span>`;

/* ================= modal, toast, celebrations ================= */
let modalBtns=[];
function modal(html,btns){btns=btns||[['OK','go',close]];modalBtns=btns;const mb=$('#mbox');
 mb.innerHTML=html+`<div class="row">${btns.map((b,i)=>`<button class="btn ${b[1]||''}" data-m="${i}">${b[0]}</button>`).join('')}</div>`;
 $('#modal').classList.add('open');mb.querySelectorAll('[data-m]').forEach(el=>el.onclick=()=>{sfx('click');safe(()=>modalBtns[+el.dataset.m][2]())});
 const f=mb.querySelector('[data-m]');if(f)try{f.focus({preventScroll:true})}catch(e){}}
function close(){$('#modal').classList.remove('open')}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2800)}
function confetti(n){if(reduce())return;const cs=['#ff6b4a','#ffc93c','#4fc3e8','#6fd36b','#ff5fd2'];for(let i=0;i<(n||50);i++){const d=document.createElement('i');d.className='conf';d.style.left=rnd(0,100)+'vw';d.style.background=pick(cs);document.body.appendChild(d);
 try{d.animate([{transform:'translateY(0) rotate(0)'},{transform:`translateY(${innerHeight+40}px) rotate(${rnd(200,720)}deg)`}],{duration:rnd(1400,2600),delay:rnd(0,400),easing:'ease-in'}).onfinish=()=>d.remove()}catch(e){d.remove()}}}
function celebrate(big,small){const o=document.createElement('div');o.className='celebrate';o.setAttribute('role','status');o.innerHTML=`<div class="cb-rays"></div><div class="cb-in"><b>${esc(big)}</b><span>${esc(small||'')}</span></div>`;document.body.appendChild(o);
 confetti(70);setTimeout(()=>o.classList.add('out'),2300);setTimeout(()=>o.remove(),2800)}

/* ================= progress helpers ================= */
const quest=id=>byId(D.QUESTS,id);
const qDone=id=>(S.q.p[id]||0)>=(quest(id).goal||1);
function qEvent(k,n=1){for(const id of S.q.active){const q=quest(id);if(q.id!==id||q.k!==k||qDone(id))continue;S.q.p[id]=(S.q.p[id]||0)+n;if(qDone(id)){sfx('coin');toast(`Quest done: ${q.n}! Get your reward on the Quest Board.`)}}}
function gainXP(n){S.xp+=n;let up=false;while(S.xp>=need(S.lvl)){S.xp-=need(S.lvl);S.lvl++;up=true}hud();
 if(up){sfx('lvl');const nu=(D.ELEMS||[]).find(e=>e.lv===S.lvl);const sk=SKILLS().filter(s=>s.unlock===S.lvl);
  celebrate('LEVEL UP!',`You are level ${S.lvl}!`);
  const extra=nu?` ${nu.n} magic is open in your Wizard studio!`:sk.length?` New spells in the Spellbook: ${sk.map(s=>s.n).join(', ')}.`:'';
  speak(`Level up! You are now level ${S.lvl}!${extra}`);if(extra)setTimeout(()=>toast(extra.trim()),2900)}}
function petXP(){const p=S.pets[S.pet];if(!p)return '';p.xp=(p.xp||0)+1;p.lv=p.lv||1;let line=`${esc(p.n)} +1 pet XP`;
 if(p.xp>=3*p.lv){p.xp-=3*p.lv;p.lv++;line=`<b>${esc(p.n)} grew to level ${p.lv}!</b> Pet power ${petPow(p)}.`;setTimeout(()=>{sfx('lvl');speak(`${p.n} grew to level ${p.lv}!`)},1400)}return line}
const petPow=p=>1+Math.floor(((p.lv||1)-1)/2);
const zoneById=id=>(D.ZONES||[]).find(z=>z.id===id);
const peakOpen=()=>['woods','lake','caves'].every(id=>(S.prog[id]||0)>=5);
const zoneOpen=id=>id!=='peak'||peakOpen();
const SKILLS=()=>(WQ.q&&WQ.q.SKILLS)||[];
const scenUnlocked=sc=>{if(!zoneOpen(sc.zone))return false;const u=sc.unlock;if(!u)return true;return (S.prog[u.zone]||0)>=(u.prog||0)};
const scenDone=sc=>S.scen[sc.id]==='done';
function daily(){const t=today(),y=new Date();y.setDate(y.getDate()-1);if(S.last!==t){S.streak=S.last===dayStr(y)?S.streak+1:1;S.last=t}if(S.daily.day!==t)S.daily={day:t,wins:0,claimed:false};save()}

/* ================= HUD and routing ================= */
function hud(){const h=$('#hud');if(!S||!S.name){h.hidden=true;return}h.hidden=false;const claim=S.q.active.filter(qDone).length;
 const nb=(v,ic,t)=>`<button class="ib nav-${v}${view===v?' cur':''}" data-go="${v}" aria-label="${t}">${ic}<span class="t">${t}</span>${v==='quests'&&claim?`<span class="dot">${claim}</span>`:''}</button>`;
 const face=hero(S,{crop:'face'});
 h.innerHTML=`<button class="me" data-go="studio" aria-label="My wizard"><span class="ava">${face}</span><span class="mei"><span class="nm">${esc(S.name)}</span><span class="lv">Level ${S.lvl}</span><span class="xp" title="Experience ${S.xp} of ${need(S.lvl)}"><i style="width:${Math.min(100,S.xp/need(S.lvl)*100)}%"></i></span></span></button>
 <div class="hchips"><div class="coins" aria-label="${S.coins} coins">${I.coin()}<span id="hudCoins">${shownCoins==null?S.coins:shownCoins}</span></div><div class="streakc" title="Day streak" aria-label="Day streak ${S.streak}">${I.flame}<span>${S.streak}</span></div></div>
 <nav class="nav" aria-label="Main">${nb('map',I.map,'Map')}${nb('quests',I.quest,'Quests')}${nb('arena',I.arena,'Arena')}${nb('book',I.book,'Spells')}${nb('shop',I.shop,'Shop')}${nb('pets',I.team,'Pets')}${nb('studio',I.me,'Wizard')}<button class="ib" data-go="settings" aria-label="Settings">${I.gear}</button></nav>`;
 animateCoins()}
function animateCoins(){const el=$('#hudCoins');if(!el)return;const from=shownCoins==null?S.coins:shownCoins,to=S.coins;shownCoins=to;if(from===to){el.textContent=to;return}
 const box=el.parentNode;box.classList.remove('bump');void box.offsetWidth;box.classList.add('bump');if(to>from)sfx('coin');
 if(reduce()){el.textContent=to;return}const t0=performance.now(),dur=Math.min(1200,300+Math.abs(to-from)*15);
 const step=t=>{const k=Math.min(1,(t-t0)/dur),v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(el.isConnected)el.textContent=v;if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
let typeTimer=0,mapApi=null;
function leaveScreen(){hush();clearInterval(typeTimer);if(mapApi&&typeof mapApi.destroy==='function')safe(()=>mapApi.destroy());mapApi=null;call('sprites','stopLife');call('battle','leave');call('fx','destroy');pz=null}
const ROUTES={title:()=>title(),studio:()=>studio(false),map:()=>mapScreen(),zone:a=>zone(a),arena:()=>arena(),quests:()=>quests(),shop:()=>shop(),pets:()=>pets(),book:()=>book(),scen:a=>scenario(a)};
function go(v,arg){if(v==='settings')return settings();close();leaveScreen();view=v;
 try{(ROUTES[v]||ROUTES.map)(arg)}catch(e){err(e);app().innerHTML=`<section class="page pad"><h2>Oops! A spell fizzled.</h2><p>Let's go back to the map.</p><button class="btn go" data-go="map">Back to map</button></section>`}
 try{scrollTo(0,0)}catch(e){}}
function confirmLeave(v){call('battle','pause');modal(`<h2 id="mtitle">Leave the battle?</h2><p>You can come back and fight any time.</p>`,[['Keep fighting','alt',()=>{close();call('battle','resume')}],['Leave',null,()=>{close();go(v)}]])}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(!g)return;const v=g.dataset.go;sfx('click');
 if(v!=='settings'&&call('battle','live')){confirmLeave(v);return}go(v)});

/* ================= title ================= */
function title(){view='title';$('#hud').hidden=true;const ret=!!S.name,L=ret?S:Object.assign(DEF(),{hairC:'#3b5bdb',robe:'r1'});
 app().innerHTML=`<section class="page title"><div class="title-bg">${call('stage','bg','woods')||''}</div>
 <div class="title-in"><div class="stack"><h1 class="logo">Wand <span>Quest</span></h1>
 <p class="tag">Become a wizard! Beat monsters with number spells and word spells, go on story missions, earn coins and make pet friends.</p>
 ${ret?`<button class="btn go big" id="cont">Continue as ${esc(S.name)}</button><button class="btn alt" id="neww">Make a new wizard</button>`:`<button class="btn big" id="neww">Create your wizard</button>`}</div>
 <div class="title-hero" id="tHero">${hero(L,{cls:'thsvg'})}</div></div></section>`;
 const th=$('#tHero');life(th,'hero');setTimeout(()=>{if(view==='title')pose(th,'wave')},600);
 call('stage','parallax',$('.title'));
 if(ret)$('#cont').onclick=()=>{sfx('ok');daily();go('map');sayAuto(`Welcome back, ${S.name}! ${S.streak>1?`That is ${S.streak} days in a row!`:''}`)};
 $('#neww').onclick=()=>{if(ret){modal(`<h2 id="mtitle">Make a new wizard?</h2><p>This starts over and removes ${esc(S.name)}'s coins and pets on this device.</p>`,[['Keep '+esc(S.name),'go',close],['Start over',null,()=>{close();draft=null;studio(true)}]]);return}draft=null;studio(true)}}

/* ================= wizard studio ================= */
function studio(isNew){view='studio';if(isNew){$('#hud').hidden=true;draft=draft||Object.assign(DEF(),{auto:S.auto,sound:S.sound})}else hud();
 const Dr=isNew?draft:S,lvl=isNew?1:S.lvl,own=id=>isNew?FREE().includes(id):S.owned.includes(id);
 const sw=(k,v,c,l)=>`<button class="sw" data-k="${k}" data-v="${v}" aria-label="${l}" aria-pressed="${Dr[k]===v}" style="--c:${c}"></button>`;
 const chip=(k,v,l,ic)=>`<button class="chip" data-k="${k}" data-v="${v}" aria-pressed="${Dr[k]===v}">${ic||''}${l}</button>`;
 const opt=(k,v,l,face)=>`<button class="opt${face?' face':''}" data-k="${k}" data-v="${v}" data-face="${face?1:0}" aria-label="${l}" aria-pressed="${Dr[k]===v}"><span class="os"></span><span class="ol">${l}</span></button>`;
 const sec=(t,note,body,cls)=>`<div class="sec"><h3>${t}</h3>${note?`<small class="note">${note}</small>`:''}<div class="opts ${cls||''}">${body}</div></div>`;
 app().innerHTML=`<section class="page studio"><div class="stage-col"><h2>${isNew?'Wizard studio':'My wizard'}</h2><div class="pvbox"><div class="pv" id="pv"></div></div><div id="pvInfo"></div>
  <div class="poses" role="group" aria-label="Try a pose">${[['wave','Wave'],['cheer','Cheer'],['spin','Spin'],['cast','Cast']].map(([p,n])=>`<button class="chip" data-pose="${p}">${n}</button>`).join('')}</div></div>
 <div class="studio-opts">
 ${isNew?`<div class="sec field"><h3><label for="nm">Wizard name</label></h3><input id="nm" maxlength="14" autocomplete="off" placeholder="Type your name" value="${esc(Dr.name)}"></div>`:''}
 ${sec('I am a…','',chip('gender','boy','Boy')+chip('gender','girl','Girl'))}
 ${sec('Skin','',(D.SKINS||[]).map((c,i)=>sw('skin',c,c,'Skin tone '+(i+1))).join(''))}
 ${sec('Hair style','',(D.HAIRS||[]).map(([v,l])=>opt('hairS',v,l,true)).join(''))}
 ${sec('Hair color','',(D.HAIRC||[]).map((c,i)=>sw('hairC',c,c,'Hair color '+(i+1))).join(''))}
 ${sec('Eye color','',(D.EYEC||[]).map((c,i)=>sw('eyeC',c,c,'Eye color '+(i+1))).join(''))}
 ${sec('Robe',isNew?'More robes in the shop.':'',(D.ROBES||[]).filter(r=>own(r.id)).map(r=>sw('robe',r.id,r.c,r.n)).join(''))}
 ${sec('Hat','',(D.HATS||[]).filter(h=>own(h.id)).map(h=>opt('hat',h.id,h.n,true)).join(''))}
 <div class="sec"><h3>Magic element</h3><small class="note">Your element changes your spell and gives you a special power.</small><div class="egrid">${(D.ELEMS||[]).map(e=>{const lk=lvl<e.lv;return `<button class="ecard" data-k="elem" data-v="${e.id}" aria-pressed="${Dr.elem===e.id}" ${lk?'aria-disabled="true"':''} style="--ec:${e.c}">${eIcon(e.id)}<b>${e.n}</b><small>${lk?`Opens at level ${e.lv}`:`${esc(e.spell)}. ${esc(e.perk)}`}</small></button>`}).join('')}</div></div>
 ${sec('Magic tool',isNew?'Find more magic tools in the shop.':'',(D.TOOLS||[]).filter(t=>own(t.id)).map(t=>opt('tool',t.id,t.n,false)).join(''),'tools')}
 <div class="row left">${isNew?'<button class="btn alt" id="cancel">Back</button><button class="btn go big" id="begin">Begin adventure!</button>':'<button class="btn go" data-go="map">Done</button>'}</div></div></section>`;
 const opts=()=>app().querySelectorAll('.opt').forEach(o=>{const k=o.dataset.k,v=o.dataset.v,f=o.dataset.face==='1',L=Object.assign({},Dr,{[k]:v});if(k==='hairS')L.hat='hx';
  o.querySelector('.os').innerHTML=f?hero(L,{crop:'face'}):hero(L,{cls:'mini'})});
 const pv=()=>{const e=byId(D.ELEMS,Dr.elem),el=$('#pv');call('sprites','stopLife');el.innerHTML=hero(Dr,{cls:'hv'});life(el,'hero');
  $('#pvInfo').innerHTML=`<div class="aura" style="--ec:${e.c}">${eIcon(e.id)}${esc(e.n)} wizard</div><p class="pvsub">${esc(byId(D.TOOLS,Dr.tool).n)} · ${esc(byId(D.ROBES,Dr.robe).n)}</p>`};
 opts();pv();
 app().querySelectorAll('[data-pose]').forEach(b=>b.onclick=()=>{sfx(b.dataset.pose==='cast'?'zap':'pop');pose($('#pv'),b.dataset.pose)});
 app().querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k,v=b.dataset.v;
  if(k==='elem'){const e=byId(D.ELEMS,v);if(lvl<e.lv){toast(`Reach level ${e.lv} to open ${e.n} magic!`);speak(`Reach level ${e.lv} to open ${e.n} magic!`);return}speak(`${e.n} magic! ${e.perk}`)}
  Dr[k]=v;app().querySelectorAll(`[data-k="${k}"]`).forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));
  if(['skin','hairC','eyeC','gender','robe','hairS'].includes(k))opts();
  pv();sfx('pop');if(k==='gender')speak(v==='girl'?'A girl wizard!':'A boy wizard!');
  setTimeout(()=>pose($('#pv'),k==='elem'||k==='tool'?'cast':'cheer'),60);
  if(!isNew){save();hud()}});
 if(isNew){$('#nm').oninput=e=>Dr.name=e.target.value;$('#cancel').onclick=()=>go('title');
  $('#begin').onclick=()=>{const n=$('#nm').value.trim().slice(0,14);if(!n){$('#nm').focus();toast('Type your wizard name first!');speak('Type your wizard name first');return}
   Dr.name=n;S=draft;draft=null;shownCoins=null;daily();save();go('map');celebrate('WELCOME!',n);speak(`Welcome to Wand Quest, ${n}! Start in the Mossy Woods, or tap the glowing marks for story missions.`)}}}

/* ================= map ================= */
function mapScreen(){hud();const tot=['woods','lake','caves'].reduce((s,id)=>s+Math.min(5,S.prog[id]||0),0),d=S.daily,claim=S.q.active.filter(qDone).length;
 const scens=(D.SCENARIOS||[]).filter(sc=>scenUnlocked(sc)&&!scenDone(sc));
 const markers=scens.map(sc=>({id:sc.id,loc:sc.zone,label:sc.n}));
 app().innerHTML=`<section class="page mapscreen"><div class="mapbox" id="mapEl"></div>
 <div class="under">
  ${scens.length?`<div class="card missions"><b class="ct">Story missions</b><div class="mlist">${scens.slice(0,4).map(sc=>`<button class="mbtn" data-scen="${esc(sc.id)}"><span class="ex">!</span>${esc(sc.n)}<small>${esc((zoneById(sc.zone)||{}).n||'')}${typeof S.scen[sc.id]==='number'&&S.scen[sc.id]>0?' · keep going':''}</small></button>`).join('')}</div></div>`:''}
  <button class="card" data-go="quests">${I.quest.replace('<svg','<svg class="ic"')}<span class="cb"><b>Quest Board</b><span>${claim?`${claim} reward${claim>1?'s':''} ready!`:`${S.q.active.length} quest${S.q.active.length===1?'':'s'} going. Tap to pick quests.`}</span></span></button>
  <div class="card"><span class="cb"><b>Today: win 3 battles</b><span class="barrow"><span class="bar"><i style="width:${Math.min(3,d.wins)/3*100}%"></i></span><b>${Math.min(3,d.wins)}/3</b></span></span>
   ${d.wins>=3&&!d.claimed?`<button class="btn go sm" id="claim">Get 30 coins</button>`:d.claimed?'<b class="done">Done!</b>':''}</div>
  <div class="card">${I.flame.replace('<svg','<svg class="ic"')}<span class="cb"><b>Day streak: ${S.streak} ${S.streak===1?'day':'days'}</b><span>Land battles won: ${tot}/15 · Pets: ${S.pets.length}</span></span></div>
 </div></section>`;
 const el=$('#mapEl');
 const opts={S,heroSvg:()=>hero(S,{cls:'maphero'}),locked:{peak:!peakOpen()},badges:{board:claim||0},markers};
 const r=call('map','render',el,opts,id=>safe(()=>onPick(id)));mapApi=r||null;
 if(r===undefined&&!el.innerHTML.trim())STUB.map.render(el,opts,id=>safe(()=>onPick(id)));
 app().querySelectorAll('[data-scen]').forEach(b=>b.onclick=()=>scenIntro(b.dataset.scen));
 const c=$('#claim');if(c)c.onclick=()=>{S.daily.claimed=true;S.coins+=30;confetti();save();hud();speak('You got 30 coins! Great job today!');mapScreen()};
 return r}
function onPick(id){if(view!=='map')return;id=String(id||'');
 if(id.startsWith('scen:')){scenIntro(id.slice(5));return}
 const R={academy:'shop',arena:'arena',board:'quests',library:'book',den:'pets'};
 if(['woods','lake','caves','peak'].includes(id)){if(!zoneOpen(id)){toast('Beat Mossy Woods, Story Lake and Crystal Caves first!');speak('Beat all three lands first!');return}S.at=id;save();go('zone',id);return}
 if(R[id]){S.at=id;save();go(R[id])}}

/* ================= zone ================= */
function zone(id){hud();const z=zoneById(id)||D.ZONES[0];id=z.id;const n=z.m.length,p=Math.min(S.prog[id]||0,n);
 const scens=(D.SCENARIOS||[]).filter(sc=>sc.zone===id);
 app().innerHTML=`<section class="page zone" data-zone="${id}"><div class="zone-bg">${call('stage','bg',id)||''}</div>
 <div class="zone-in"><div class="zhead"><button class="ib" data-go="map">${I.back}<span class="t">Map</span></button><div class="ztitle"><h2>${esc(z.n)}</h2><span>${esc(z.d)} · ${p}/${n} won</span></div></div>
 <div class="path${z.boss?' boss':''}">${z.m.map((m,i)=>{const lk=i>(S.prog[id]||0);return `<button class="stg${lk?' lock':''}${i===(S.prog[id]||0)?' next':''}" data-s="${i}" ${lk?'aria-disabled="true"':''}><span class="stn">${i+1}</span><span class="smon" data-k="${m[0]}">${mon(m[0],m[1])}</span><b>${lk?'Locked':esc(m[2])}</b>${starRow(S.stars[id+i]||0)}</button>`}).join('')}</div>
 ${scens.length?`<div class="zmis"><h3>Story missions</h3><div class="mlist">${scens.map(sc=>{const u=scenUnlocked(sc),dn=scenDone(sc);return `<button class="mbtn${u?'':' lock'}${dn?' done':''}" data-scen="${esc(sc.id)}" ${u?'':'aria-disabled="true"'}><span class="ex">${dn?'✓':u?'!':''}</span>${esc(sc.n)}<small>${dn?'Done! Play again':u?esc((D.NPCS[sc.npc]||{}).n||'A friend')+' needs help':`Win ${sc.unlock?sc.unlock.prog:0} battles here first`}</small></button>`}).join('')}</div></div>`:''}
 </div></section>`;
 call('stage','parallax',app().querySelector('.zone'));
 app().querySelectorAll('.stg:not(.lock) .smon').forEach(el=>life(el,el.dataset.k));
 app().querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const i=+b.dataset.s;if(i>(S.prog[id]||0)){toast('Win the battle before this one first!');return}
  fight({m:z.m[i],zone:id,si:i,pool:z.subj||'mix',mode:'classic',story:true,arena:false,scen:null})});
 app().querySelectorAll('[data-scen]').forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-disabled')==='true'){toast('Win more battles in this land to open this mission!');return}scenIntro(b.dataset.scen)})}

/* ================= arena picker ================= */
const MODES=[['classic','Classic','Beat the monster. No rush.'],['speed','Speed round','Beat the clock for double coins!'],['endless','Endless','Beat as many monsters as you can in a row.']];
const SUBJ=[['math','Math spells','Numbers, time, money and shapes'],['read','Reading spells','Stories, sounds and words'],['mix','Both','A mix of math and reading']];
function roster(){const r=[];(D.ZONES||[]).forEach(z=>z.m.forEach((m,si)=>r.push({m,z:z.id,si})));return r}
function arena(){hud();const A=S.arena,R=roster();const pk=peakOpen();if(!R[A.e]||(R[A.e].m[0]==='dragon'&&!pk))A.e=0;
 app().innerHTML=`<section class="page arenap"><div class="pad"><h2>Battle Arena</h2><p class="lede">Choose who to fight, which spells to use and how to battle.</p>
 <div class="sec"><h3>1. Pick your enemy</h3><div class="roster">${R.map((r,i)=>{const lk=r.m[0]==='dragon'&&!pk;return `<button class="sel" data-e="${i}" aria-pressed="${A.e===i}" ${lk?'aria-disabled="true"':''}>${mon(r.m[0],r.m[1])}<span>${lk?'Locked':esc(r.m[2])}</span></button>`}).join('')}</div></div>
 <div class="sec"><h3>2. Pick your spells</h3><div class="big3">${SUBJ.map(([v,n,d])=>`<button class="sel" data-sub="${v}" aria-pressed="${A.subj===v}"><b>${n}</b>${d}</button>`).join('')}</div></div>
 <div class="sec"><h3>3. Pick a battle type</h3><div class="big3">${MODES.map(([v,n,d])=>`<button class="sel" data-mode="${v}" aria-pressed="${A.mode===v}"><b>${n}</b>${d}${v==='endless'&&S.best?`<br><small>Your best: ${S.best}</small>`:''}</button>`).join('')}</div></div></div>
 <div class="fightbar"><b id="sum"></b><button class="btn big" id="fightBtn">Fight!</button></div></section>`;
 const sum=()=>{$('#sum').textContent=`${R[A.e].m[2]} · ${SUBJ.find(s=>s[0]===A.subj)[1]} · ${MODES.find(m=>m[0]===A.mode)[1]}`};sum();
 const bind=(attr,key,cast=x=>x)=>app().querySelectorAll(`[data-${attr}]`).forEach(b=>b.onclick=()=>{if(b.getAttribute('aria-disabled')==='true'){toast('Beat the 3 lands to unlock the dragon!');return}A[key]=cast(b.dataset[attr]);app().querySelectorAll(`[data-${attr}]`).forEach(x=>x.setAttribute('aria-pressed',x===b));sum();save();sfx('pop')});
 bind('e','e',Number);bind('sub','subj');bind('mode','mode');
 $('#fightBtn').onclick=()=>{const r=R[A.e];fight({m:r.m,zone:r.z,si:r.si,pool:A.subj,mode:A.mode,arena:true,story:false,scen:null})}}

/* ================= battle glue ================= */
function battleApi(extra){return Object.assign({S,save,hud,gainXP,qEvent,toast,speak,sfx,modal,close,look,onWin:onWin,onLose:onLose,onExit:()=>go('map')},extra||{})}
function fight(cfg){leaveScreen();view='battle';hud();window.scrollTo&&safe(()=>scrollTo(0,0));
 safe(()=>WQ.battle.start(app(),cfg,battleApi()))}
function backFrom(cfg){if(cfg.practice)go('book');else if(cfg.arena)go('arena');else if(cfg.m&&cfg.m[0]==='dragon')go('map');else go('zone',cfg.zone)}
function onWin(res){const cfg=res.cfg||{},m=res.m||cfg.m,zid=cfg.zone,z=zoneById(zid)||{m:[]};
 qEvent(m[0]);if(m[0]==='dragon')qEvent('dragon');if(res.perfect||res.lost===0)qEvent('perfect');if(cfg.mode==='speed')qEvent('speedwin');
 let coins=m[0]==='dragon'?100:10+(cfg.si||0)*5;const stars=res.stars||1;if(stars===3)coins+=5;if(cfg.mode==='speed')coins*=2;if(S.elem==='star')coins=Math.round(coins*1.5);
 let note='';
 if(cfg.story){const key=zid+cfg.si;S.stars[key]=Math.max(S.stars[key]||0,stars);const first=cfg.si===(S.prog[zid]||0);if(first)S.prog[zid]=(S.prog[zid]||0)+1;
  if(m[0]==='dragon'){S.dragonWins++;note='You saved the land! You are a true Wand Master!'}else if(first&&cfg.si<z.m.length-1)note='A new battle is open!';else if(first)note=`You beat ${esc(z.n)}!`;
  if(first){const nm=(D.SCENARIOS||[]).find(sc=>sc.unlock&&sc.unlock.zone===zid&&sc.unlock.prog===S.prog[zid]&&scenUnlocked(sc));if(nm)note+=`<br>New story mission: <b>${esc(nm.n)}</b>!`}}
 S.coins+=coins;S.daily.wins++;const pl=petXP();gainXP(20);save();
 const canJoin=m[0]!=='dragon'&&!S.pets.some(p=>p.n===m[2])&&!cfg.practice&&Math.random()<(cfg.story&&cfg.si===(S.prog[zid]||0)-1?1:.5);
 const again=()=>{close();fight(cfg)},back=()=>{close();backFrom(cfg)};
 setTimeout(()=>{if(view!=='battle')return;const line=pick(CHEER);speak(`${line} You won ${coins} coins!`);
  modal(`<h2 id="mtitle" class="wintitle">You won!</h2>${starRow(stars)}<p class="reward">${I.coin(30)} <b>+${coins} coins</b> · <b>+20 XP</b>${pl?`<br><span class="petline">${pl}</span>`:''}${note?`<br>${note}`:''}</p>`,
   canJoin?[['Next','go',()=>joinOffer(m,back)]]:[['Back','go',back],['Battle again','alt',again]]);hud()},300)}
function joinOffer(m,back){speak(`${m[2]} wants to join your team!`);sfx('heal');
 modal(`<div class="joinpet" id="joinPet">${mon(m[0],m[1])}</div><h2 id="mtitle">${esc(m[2])} wants to be your pet!</h2><p>Pets take their own turn in every battle round and help you win!</p>`,
  [['Welcome to the team!','go',()=>{S.pets.push({k:m[0],c:m[1],n:m[2],lv:1,xp:0});if(S.pet<0)S.pet=S.pets.length-1;save();sfx('win');confetti();toast(`${m[2]} joined your team!`);back()}],['Not now','alt',back]]);
 life($('#joinPet'),m[0])}
function onLose(res){const cfg=res.cfg||{};
 if(cfg.mode==='endless'){const k=res.kills||0,coins=Math.round(k*5*(S.elem==='star'?1.5:1)),rec=k>S.best;if(rec)S.best=k;S.coins+=coins;if(k)S.daily.wins++;if(k)petXP();save();hud();
  speak(`You beat ${k} monster${k===1?'':'s'}! ${rec&&k?'A new record!':'Well done!'}`);if(rec&&k)confetti();
  modal(`<h2 id="mtitle">You beat ${k} monster${k===1?'':'s'}!</h2><p class="reward">${rec&&k?'<b>A new record!</b> ':''}Best: ${S.best}<br>${I.coin(30)} <b>+${coins} coins</b></p>`,[['Go again','go',()=>{close();fight(cfg)}],['Arena','alt',()=>{close();go('arena')}]]);return}
 speak('Out of hearts! Every wizard needs a rest. Try again, you can do it!');
 modal(`<div class="restpic">${hero(S,{crop:'face'})}</div><h2 id="mtitle">Time for a rest!</h2><p>Every wizard needs a rest. You keep all your XP. Want to try again?</p>`,[['Try again','go',()=>{close();fight(cfg)}],['Back','alt',()=>{close();backFrom(cfg)}]])}

/* ================= quest board ================= */
function quests(){hud();const act=S.q.active,full=act.length>=3;
 const card=(q,on)=>{const p=Math.min(q.goal,S.q.p[q.id]||0),done=on&&p>=q.goal;return `<div class="quest${done?' ready':''}"><b>${esc(q.n)}</b><span>${esc(q.d)}</span><span class="rw">${I.coin(18)} ${q.r} coins</span>
  ${on?`<span class="row2"><span class="bar"><i style="width:${p/q.goal*100}%"></i></span><b>${p}/${q.goal}</b></span><span class="row2">${done?`<button class="btn go sm" data-claim="${q.id}">Get reward</button>`:`<button class="btn alt sm" data-drop="${q.id}">Stop quest</button>`}</span>`
  :`<span class="row2"><button class="btn sm" data-take="${q.id}" ${full?'aria-disabled="true"':''}>Start quest</button></span>`}</div>`};
 app().innerHTML=`<section class="page pad questsp"><h2>Quest Board</h2><p class="lede">Pick up to 3 quests. Finish them to win coins! Quests finished: ${S.q.done}</p>
 <div class="sec"><h3>My quests (${act.length}/3)</h3>${act.length?`<div class="qgrid">${act.map(id=>card(quest(id),true)).join('')}</div>`:'<div class="empty">No quests yet. Pick one below!</div>'}</div>
 <div class="sec"><h3>Pick a new quest</h3><div class="qgrid">${(D.QUESTS||[]).filter(q=>!act.includes(q.id)).map(q=>card(q,false)).join('')}</div></div></section>`;
 app().querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>{if(S.q.active.length>=3){toast('You have 3 quests. Finish or stop one first!');return}const q=quest(b.dataset.take);S.q.active.push(q.id);S.q.p[q.id]=0;save();sfx('coin');speak(`New quest: ${q.n}. ${q.d}.`);quests()});
 app().querySelectorAll('[data-drop]').forEach(b=>b.onclick=()=>{const id=b.dataset.drop;S.q.active=S.q.active.filter(x=>x!==id);delete S.q.p[id];save();quests()});
 app().querySelectorAll('[data-claim]').forEach(b=>b.onclick=()=>{const q=quest(b.dataset.claim);S.coins+=q.r;S.q.done++;S.q.active=S.q.active.filter(x=>x!==q.id);delete S.q.p[q.id];save();sfx('win');confetti();speak(`Quest complete! You got ${q.r} coins!`);gainXP(30);quests()})}

/* ================= shop ================= */
let tab='robe';
function shop(){hud();const L={robe:D.ROBES,hat:D.HATS,tool:D.TOOLS}[tab]||[];
 app().innerHTML=`<section class="page shop"><div class="preview"><h2>Wizard Shop</h2><div class="pv" id="shopPv">${hero(S,{cls:'hv'})}</div><div class="coins big">${I.coin()}<span>${S.coins}</span></div><p class="pvsub">Tap an item to try it on!</p></div>
 <div><div class="tabs" role="tablist">${[['robe','Robes'],['hat','Hats'],['tool','Magic tools']].map(([k,n])=>`<button class="ib" role="tab" aria-selected="${k===tab}" data-t="${k}">${n}</button>`).join('')}</div>
 <div class="grid">${L.map(it=>{const own=S.owned.includes(it.id),on=S[tab]===it.id;return `<div class="item${on?' on':''}"><button class="try" data-try="${it.id}" aria-label="Try on ${esc(it.n)}">${hero(Object.assign({},S,{[tab]:it.id}),{cls:'mini'})}</button><b>${esc(it.n)}</b>${on?'<span class="using">Using</span>':own?`<button class="btn alt sm" data-wear="${it.id}">Use</button>`:`<button class="btn sm" data-buy="${it.id}" ${S.coins<it.p?'aria-disabled="true"':''}>${I.coin(18)} ${it.p}</button>`}</div>`}).join('')}</div></div></section>`;
 life($('#shopPv'),'hero');
 app().querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;sfx('pop');go('shop')});
 app().querySelectorAll('[data-try]').forEach(b=>b.onclick=()=>{const el=$('#shopPv');call('sprites','stopLife');el.innerHTML=hero(Object.assign({},S,{[tab]:b.dataset.try}),{cls:'hv'});life(el,'hero');pose(el,'spin');sfx('pop')});
 app().querySelectorAll('[data-wear]').forEach(b=>b.onclick=()=>{S[tab]=b.dataset.wear;save();sfx('pop');go('shop')});
 app().querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const it=L.find(x=>x.id===b.dataset.buy);if(S.coins<it.p){toast(`You need ${it.p-S.coins} more coins. Win battles and quests to earn them!`);speak('You need more coins. Win battles to earn them!');return}
  S.coins-=it.p;S.owned.push(it.id);S[tab]=it.id;qEvent('buy');sfx('win');confetti();save();go('shop');toast(`You got the ${it.n}!`);speak(`You got the ${it.n}! Looking great!`);setTimeout(()=>pose($('#shopPv'),'cheer'),200)})}

/* ================= pets ================= */
const PETMOVE={slime:'Body slam',bat:'Swoop',frog:'Tongue zap',ghost:'Boo!',mush:'Spore puff',rock:'Rock throw',wisp:'Spark',dragon:'Fire puff'};
function pets(){hud();
 app().innerHTML=`<section class="page pad petsp"><h2>Pet Den</h2><p class="lede">Bring one pet into battle. Your pet takes its own turn every round! Pets grow stronger when you win.</p>
 ${S.pets.length?`<div class="grid">${S.pets.map((p,i)=>`<div class="item pet${i===S.pet?' on':''}"><span class="petpic" data-pk="${p.k}">${mon(p.k,p.c)}</span><b>${esc(p.n)}</b><span class="plv">Level ${p.lv||1} · Power ${petPow(p)}</span><span class="pmove">${PETMOVE[p.k]||'Helper spell'}</span><span class="row2"><span class="bar xpb"><i style="width:${Math.min(100,(p.xp||0)/(3*(p.lv||1))*100)}%"></i></span><small>${p.xp||0}/${3*(p.lv||1)}</small></span>${i===S.pet?`<button class="btn alt sm" data-p="-1">Rest</button>`:`<button class="btn go sm" data-p="${i}">Bring</button>`}</div>`).join('')}</div>`:`<div class="empty">No pets yet. Win battles and monsters will want to join you!</div>`}</section>`;
 app().querySelectorAll('.petpic').forEach(el=>life(el,el.dataset.pk));
 app().querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{S.pet=+b.dataset.p;save();sfx('boing');const p=S.pets[S.pet];if(p)speak(`${p.n} is coming with you!`);pets()})}

/* ================= spellbook ================= */
let grownOpen=false;
const mastery=id=>Math.max(0,Math.min(5,+call('q','mastery',S,id)||0));
const label=id=>call('q','label',id)||id;
function book(){hud();const sk=SKILLS();
 const card=s=>{const lk=S.lvl<(s.unlock||1),m=mastery(s.id),pin=S.focus.includes(s.id);return `<button class="sk${lk?' lock':''}${pin?' pin':''}" data-sk="${esc(s.id)}" ${lk?'aria-disabled="true"':''}><b>${esc(s.n)}</b><small>${esc(s.desc||'')}</small><span class="mstars" role="img" aria-label="${m} of 5 stars">${[0,1,2,3,4].map(i=>`<span class="${i<m?'':'e'}">★</span>`).join('')}</span>${lk?`<span class="skl">${I.lock} Level ${s.unlock}</span>`:'<span class="skp">Practise</span>'}${pin?'<span class="pintag">Focus</span>':''}</button>`};
 const math=sk.filter(s=>s.subj==='math'),read=sk.filter(s=>s.subj!=='math');
 app().innerHTML=`<section class="page pad bookp"><h2>Spellbook</h2><p class="lede">Every star shows how strong a spell is. Tap a spell to practise it in a battle!</p>
 <div class="sec"><h3>Number spells</h3><div class="skgrid">${math.map(card).join('')}</div></div>
 <div class="sec"><h3>Word spells</h3><div class="skgrid">${read.map(card).join('')}</div></div>
 <div class="sec grown"><h3>For grown-ups</h3><div id="grown">${grownOpen?grownBody():'<p>See how your child is doing, and pick skills to focus on.</p><button class="btn alt sm" id="gate">Open the grown-up area</button>'}</div></div></section>`;
 app().querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const s=sk.find(x=>x.id===b.dataset.sk);if(!s)return;if(S.lvl<(s.unlock||1)){toast(`This spell opens at level ${s.unlock}!`);speak(`${s.n} opens at level ${s.unlock}`);return}practise(s)});
 const g=$('#gate');if(g)g.onclick=gate;bindGrown()}
function gate(){const a=rnd(6,9),b=rnd(6,9);modal(`<h2 id="mtitle">Grown-ups only</h2><p>What is ${a} × ${b}?</p><input id="gateIn" class="gatein" inputmode="numeric" autocomplete="off" aria-label="Answer">`,[['Open','go',()=>{if(+$('#gateIn').value===a*b){grownOpen=true;close();book()}else{toast('Ask a grown-up to help!');close()}}],['Cancel','alt',close]]);
 setTimeout(()=>{const i=$('#gateIn');if(i){i.focus();i.onkeydown=e=>{if(e.key==='Enter')modalBtns[0][2]()}}},50)}
function grownBody(){const tot=S.right+S.wrong,acc=tot?Math.round(S.right/tot*100):0,sk=SKILLS();
 return `<p><b>${tot}</b> answers so far, <b>${acc}%</b> right. Day streak: ${S.streak}. Level ${S.lvl}.</p>
 <p class="note">Pin skills to focus practice on them. With no pins, the game picks skills by itself and adapts to how your child is doing.</p>
 <div class="gtable" role="table"><div class="gr gh" role="row"><span role="columnheader">Skill</span><span role="columnheader">Stars</span><span role="columnheader">Right</span><span role="columnheader">Focus</span></div>
 ${sk.map(s=>{const r=S.skills[s.id]||{},n=(r.right||0)+(r.wrong||0),pc=n?Math.round((r.right||0)/n*100)+'%':'–';return `<div class="gr" role="row"><span role="cell">${esc(s.n)}${S.lvl<(s.unlock||1)?` <small>(level ${s.unlock})</small>`:''}</span><span role="cell">${mastery(s.id)}/5</span><span role="cell">${pc}${n?` <small>of ${n}</small>`:''}</span><span role="cell"><button class="tog" data-pin="${esc(s.id)}" aria-pressed="${S.focus.includes(s.id)}" aria-label="Focus on ${esc(s.n)}"></button></span></div>`}).join('')}</div>
 <div class="row left"><button class="btn alt sm" id="unpin">Clear all pins</button><button class="btn alt sm" id="gclose">Close grown-up area</button></div>`}
function bindGrown(){app().querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{const id=b.dataset.pin;S.focus=S.focus.includes(id)?S.focus.filter(x=>x!==id):[...S.focus,id];save();book()});
 const u=$('#unpin');if(u)u.onclick=()=>{S.focus=[];save();book()};const c=$('#gclose');if(c)c.onclick=()=>{grownOpen=false;book()}}
function practise(s){const zid=s.subj==='math'?'woods':'lake',z=zoneById(zid)||D.ZONES[0],m=pick(z.m);speak(`Let's practise ${s.n}!`);
 fight({m,zone:zid,si:0,pool:s.id,mode:'classic',practice:s.id,story:false,arena:false,scen:null,max:6})}

/* ================= scenario runner ================= */
let pz=null;
const fill=t=>String(t||'').replace(/\{name\}/g,S.name||'Wizard');
function scenIntro(id){const sc=(D.SCENARIOS||[]).find(x=>x.id===id);if(!sc){toast('That mission is not ready yet.');return}
 if(!scenUnlocked(sc)){toast('Win more battles to open this mission!');return}
 const at=S.scen[id],npc=D.NPCS[sc.npc]||{n:'A friend'};
 modal(`<div class="npcpic" id="npcPic">${call('sprites','npc',sc.npc)||''}</div><h2 id="mtitle">${esc(sc.n)}</h2><p>${esc(npc.n)} needs your help in ${esc((zoneById(sc.zone)||{}).n||'the land')}!</p>`,
  [[typeof at==='number'&&at>0?'Keep going!':scenDone(sc)?'Play again':'Start mission!','go',()=>{close();go('scen',id)}],['Not now','alt',close]]);
 sayAuto(`${npc.n} needs your help! ${sc.n}.`)}
function scenario(id){const sc=(D.SCENARIOS||[]).find(x=>x.id===id);if(!sc){go('map');return}hud();
 let i=typeof S.scen[id]==='number'?S.scen[id]:0;if(i>=sc.steps.length)i=0;runStep(sc,i)}
function scenShell(sc,i){const n=sc.steps.length;
 app().innerHTML=`<section class="page scen" data-zone="${esc(sc.zone)}"><div class="scen-stage" id="scStage"><div class="scen-bg">${call('stage','bg',sc.zone)||''}</div>
  <div class="scen-hero" id="scHero">${hero(S,{cls:'schero'})}</div><div class="scen-npc" id="scNpc"></div><div class="scen-scene" id="scScene"></div>
  <div class="scen-top"><button class="ib" data-go="map">${I.back}<span class="t">Map</span></button><b class="scen-name">${esc(sc.n)}</b><span class="sdots" aria-label="Step ${i+1} of ${n}">${sc.steps.map((_,k)=>`<i class="${k<i?'d':k===i?'c':''}"></i>`).join('')}</span></div></div>
  <div class="scen-panel" id="scPanel"></div></section>`;
 call('fx','init',$('#scStage'));life($('#scHero'),'hero')}
function runStep(sc,i){if(view!=='scen')return;clearInterval(typeTimer);pz=null;
 if(i>=sc.steps.length){finishScen(sc);return}
 S.scen[sc.id]=i;save();const st=sc.steps[i]||{};
 if(st.t==='battle'){scenBattle(sc,i,st);return}
 call('sprites','stopLife');call('fx','destroy');scenShell(sc,i);
 if(st.t==='talk')talk(sc,i,st);else if(st.t==='puzzle')puzzle(sc,i,st);else if(st.t==='reward')reward(sc,i,st);else runStep(sc,i+1)}
function talk(sc,i,st){const who=st.who||sc.npc,isHero=who==='hero',npcId=isHero?sc.npc:who,npc=D.NPCS[who]||{n:who};
 const nEl=$('#scNpc');nEl.innerHTML=call('sprites','npc',npcId)||'';life(nEl,'npc');
 const text=fill(st.text),name=isHero?(S.name||'You'):npc.n;
 $('#scHero').classList.toggle('talking',isHero);nEl.classList.toggle('talking',!isHero);
 const g=G();const sp=isHero?$('#scHero'):nEl;if(g)g.fromTo(sp,{y:0},{y:-14,duration:.18,yoyo:true,repeat:1,ease:'power2.out'});
 const portrait=isHero?hero(S,{crop:'face'}):(call('sprites','npc',npcId)||'');
 $('#scPanel').innerHTML=`<div class="dlg${isHero?' me':''}"><div class="dport">${portrait}</div><div class="dmain"><b class="dname">${esc(name)}</b><p class="dtext read" id="dText" aria-live="polite"></p>
  <div class="row left"><button class="say" id="dSay" aria-label="Read aloud">${I.speak}</button><button class="btn go" id="dNext">Next ▸</button></div></div></div>`;
 const el=$('#dText');let k=0,done=false;const full=text;
 const finish=()=>{clearInterval(typeTimer);el.textContent=full;done=true};
 if(reduce())finish();else typeTimer=setInterval(()=>{k+=1;el.textContent=full.slice(0,k);if(k%3===0)sfx('type');if(k>=full.length)finish()},32);
 sayAuto(text);$('#dSay').onclick=()=>speak(text);
 $('#dNext').onclick=()=>{if(!done){finish();return}hush();sfx('click');runStep(sc,i+1)};
 setTimeout(()=>{const b=$('#dNext');if(b)try{b.focus({preventScroll:true})}catch(e){}},50)}
function puzzle(sc,i,st){const goal=Math.max(1,st.goal||3);pz={sc,i,st,goal,got:0,lock:false};
 $('#scNpc').innerHTML='';$('#scHero').classList.add('side');
 const drawScene=(pop)=>{const el=$('#scScene');if(!el)return;el.innerHTML=call('stage','scene',st.scene,pz.got/goal)||STUB.stage.scene(st.scene,pz.got/goal);const g=G();if(pop&&g)g.fromTo(el,{scale:1.06},{scale:1,duration:.5,ease:'elastic.out(1,.4)'})};
 drawScene(false);
 $('#scPanel').innerHTML=`<div class="pzhead"><div><b>${esc(st.title||'Puzzle')}</b><p>${esc(fill(st.text||''))}</p></div><div class="pzcount" id="pzCount">0 / ${goal}</div></div><div class="qcard pz" id="pzQ"></div>`;
 sayAuto(fill(`${st.title||''}. ${st.text||''}`));
 const next=()=>{if(!pz||view!=='scen')return;pz.lock=false;
  let q=call('q','make',st.pool||'mix',S);if(!q||!q.choices)q=STUB.q.make('add10',S);pz.q=q;
  const wordy=q.kind==='read'||q.word,isMath=q.kind==='math'&&!q.word&&!q.story,long=q.choices.some(c=>String(c).length>12);
  $('#pzQ').innerHTML=`${q.story?`<div class="storybox">${q.story}</div>`:''}<div class="qtop"><button class="say" id="pzSay" aria-label="Read the question aloud">${I.speak}</button><div class="qtext${isMath?' math':''}${wordy?' read':''}">${q.html}</div></div>${q.visual?`<div class="qvisual">${q.visual}</div>`:''}
   <div class="choices${long?' one':''}">${q.choices.slice(0,4).map((c,k)=>`<button class="choice${wordy?' word':''}" data-i="${k}"><span class="k" aria-hidden="true">${k+1}</span><span class="cv">${esc(c)}</span></button>`).join('')}</div>
   <div class="tools">${q.hint?`<button class="ib" id="pzHint">${q.kind==='math'?'Show dots':'Show a hint'}</button>`:''}</div><div id="pzHB"></div>`;
  $('#pzSay').onclick=()=>speak(q.say);const h=$('#pzHint');if(h)h.onclick=()=>{$('#pzHB').innerHTML=`<div class="hintbox">${q.hint}</div>`;h.remove()};
  $('#pzQ').querySelectorAll('.w').forEach(w=>w.onclick=()=>speak(w.dataset.w||w.textContent));
  $('#pzQ').querySelectorAll('.choice').forEach(b=>b.onclick=()=>pzAnswer(+b.dataset.i,b));
  if(S.auto)setTimeout(()=>{if(pz&&pz.q===q&&!pz.lock)speak(q.say)},300)};
 pz.next=next;pz.draw=drawScene;next()}
function pzAnswer(k,btn){if(!pz||pz.lock)return;pz.lock=true;const q=pz.q,ok=String(q.choices[k])===String(q.ans);
 $('#pzQ').querySelectorAll('.choice').forEach(b=>b.disabled=true);const r=call('q','result',q,ok,S);
 if(r&&r.levelUp)toast(`Your ${label(r.skill||q.skill)} spells got stronger!`);
 if(ok){btn.classList.add('right');sfx('ok');S.right++;gainXP(5);qEvent(q.kind==='math'?'math':(q.sub||'word'));pz.got++;$('#pzCount').textContent=`${pz.got} / ${pz.goal}`;pz.draw(true);
  const sc=$('#scScene');if(sc){const pt=call('fx','rel',sc,.5,.5);if(pt)call('fx','burst',pt,S.elem,40,7)}save();
  if(pz.got>=pz.goal){const p=pz;setTimeout(()=>{if(pz!==p)return;sfx('win');celebrate('PUZZLE DONE!',pick(CHEER));speak(pick(CHEER));setTimeout(()=>{if(pz===p)runStep(p.sc,p.i+1)},1800)},600)}
  else{if(pz.got===1||Math.random()<.4)sayAuto(pick(['Yes!','Great!','Well done!','Super!']));setTimeout(()=>pz&&pz.next(),900)}}
 else{btn.classList.add('wrong');sfx('bad');S.wrong++;$('#pzQ').querySelectorAll('.choice').forEach((b,j)=>{if(String(q.choices[j])===String(q.ans))b.classList.add('right')});
  const ex=document.createElement('div');ex.className='explain';ex.innerHTML=`<div class="exhead"><b>Almost! Here's how:</b></div><div class="exbody">${q.explain||''}</div>${q.kind==='math'&&q.hint?`<div class="hintbox">${q.hint}</div>`:''}<div class="row"><button class="btn go gotit">Got it!</button></div>`;
  $('#pzHB').innerHTML='';$('#pzQ').appendChild(ex);speak('Almost! '+(q.expSay||''));save();const g=ex.querySelector('.gotit');try{g.focus({preventScroll:true})}catch(e){}
  try{ex.scrollIntoView({behavior:reduce()?'auto':'smooth',block:'nearest'})}catch(e){}g.onclick=()=>{hush();pz&&pz.next()}}}
function scenBattle(sc,i,st){leaveScreen();view='scen';hud();const zi=Math.max(0,(D.ZONES||[]).findIndex(z=>z.id===sc.zone));
 const cfg={m:st.m||['slime','#6fd36b','Bandit Slime'],zone:sc.zone,si:zi,pool:st.pool||'mix',mode:'classic',max:st.max||8,story:false,arena:false,scen:sc.id};
 safe(()=>WQ.battle.start(app(),cfg,battleApi({
  onWin:res=>{S.daily.wins++;qEvent((res.m||cfg.m)[0]);if(res.lost===0)qEvent('perfect');const pl=petXP();const coins=Math.round(15*(S.elem==='star'?1.5:1));S.coins+=coins;gainXP(20);S.scen[sc.id]=i+1;save();hud();
   setTimeout(()=>{if(view!=='scen')return;speak(`${pick(CHEER)} On with the mission!`);modal(`<h2 id="mtitle" class="wintitle">You won!</h2>${starRow(res.stars||1)}<p class="reward">${I.coin(30)} <b>+${coins} coins</b> · <b>+20 XP</b>${pl?`<br><span class="petline">${pl}</span>`:''}</p>`,[['Continue the mission','go',()=>{close();leaveScreen();view='scen';runStep(sc,i+1)}]])},300)},
  onLose:()=>{speak('Out of hearts! Rest a moment and try again. You can do it!');modal(`<div class="restpic">${hero(S,{crop:'face'})}</div><h2 id="mtitle">Time for a rest!</h2><p>Your mission is saved. Want to try this battle again?</p>`,[['Try again','go',()=>{close();scenBattle(sc,i,st)}],['Back to map','alt',()=>{close();go('map')}]])},
  onExit:()=>go('map')})))}
function reward(sc,i,st){const replay=S.scen[sc.id+'_r']==='1';const item=st.item?[...(D.ROBES||[]),...(D.HATS||[]),...(D.TOOLS||[])].find(x=>x.id===st.item):null;
 const coins=replay?10:(st.coins||0);const nEl=$('#scNpc');nEl.innerHTML=call('sprites','npc',sc.npc)||'';life(nEl,'npc');
 const kind=item?((D.ROBES||[]).includes(item)?'robe':(D.HATS||[]).includes(item)?'hat':'tool'):null;
 $('#scPanel').innerHTML=`<div class="rewardbox"><div class="chest" aria-hidden="true">${I.coin(64)}</div><div><b class="rtitle">Reward!</b><p class="read">${esc(fill(st.text||''))}</p>
  <p class="reward">${I.coin(26)} <b>+${coins} coins</b>${item&&!replay?` · <b>${esc(item.n)}</b>`:''}</p>${item&&!replay?`<div class="ritem">${hero(Object.assign({},S,{[kind]:item.id}),{cls:'mini'})}</div>`:''}
  <button class="btn go big" id="collect">Collect!</button></div></div>`;
 sayAuto(fill(st.text||''));
 $('#collect').onclick=()=>{const b=$('#collect');if(b.dataset.done)return;b.dataset.done='1';S.coins+=coins;if(item&&!replay&&!S.owned.includes(item.id))S.owned.push(item.id);save();hud();sfx('win');confetti();
  const pt=call('fx','rel',$('.chest'),.5,.5);if(pt)call('fx','burst',pt,{c:'#ffc93c',c2:'#fff',shape:'star',g:.1},60,9);
  if(item&&!replay)toast(`You got the ${item.n}! Wear it in your Wizard studio.`);setTimeout(()=>runStep(sc,i+1),1200)}}
function finishScen(sc){const first=S.scen[sc.id+'_r']!=='1';S.scen[sc.id]='done';S.scen[sc.id+'_r']='1';qEvent('scenario');if(first)gainXP(40);save();hud();
 celebrate('MISSION DONE!',sc.n);speak(`Mission complete! ${pick(CHEER)}`);
 setTimeout(()=>modal(`<div class="npcpic" id="npcPic">${call('sprites','npc',sc.npc)||''}</div><h2 id="mtitle">Mission complete!</h2><p>${esc(sc.n)}${first?' · <b>+40 XP</b>':''}</p>`,[['Back to the map','go',()=>{close();go('map')}]]),900)}

/* ================= settings ================= */
function settings(){call('battle','pause');const acc=S.right+S.wrong?Math.round(S.right/(S.right+S.wrong)*100):0;
 const done=()=>{close();call('battle','resume')};
 modal(`<h2 id="mtitle">Settings</h2><div class="sets">
 <div class="set"><span>Read questions and stories aloud</span><button class="tog" id="tA" aria-pressed="${S.auto}" aria-label="Read aloud"></button></div>
 <div class="set"><span>Sounds</span><button class="tog" id="tS" aria-pressed="${S.sound}" aria-label="Sounds"></button></div>
 <p class="note">For grown-ups: skills adapt by themselves as your child plays. ${S.right+S.wrong} answers so far, ${acc}% right. To pick focus skills, open the Spellbook and its grown-up area.</p></div>`,
 [['Done','go',done],['New wizard','alt',()=>modal('<h2 id="mtitle">Start over?</h2><p>This removes the current wizard, coins and pets on this device.</p>',[['Keep playing','go',settings],['Start over',null,()=>{try{localStorage.removeItem(KEY)}catch(e){}close();leaveScreen();S=DEF();draft=null;shownCoins=null;go('title')}]])]]);
 $('#tA').onclick=e=>{S.auto=!S.auto;e.currentTarget.setAttribute('aria-pressed',S.auto);if(!S.auto)hush();save()};
 $('#tS').onclick=e=>{S.sound=!S.sound;e.currentTarget.setAttribute('aria-pressed',S.sound);save()}}
document.addEventListener('keydown',e=>{const open=$('#modal').classList.contains('open');
 if(e.key==='Escape'&&open){const b=[...$('#mbox').querySelectorAll('.btn')].find(x=>/Done|Keep|Not now|Cancel/.test(x.textContent));if(b)b.click();return}
 if(!open&&view==='scen'&&pz&&!pz.lock&&/^[1-4]$/.test(e.key)&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))){const b=document.querySelector(`#pzQ .choice[data-i="${+e.key-1}"]`);if(b){e.preventDefault();b.click()}}});

/* ================= main ================= */
function main(){installFallbacks();S=load();
 if('speechSynthesis' in window){pickVoice();try{speechSynthesis.onvoiceschanged=pickVoice}catch(e){}}
 window.addEventListener('error',e=>err(e.error||e.message));window.addEventListener('unhandledrejection',e=>err(e.reason));
 try{title()}catch(e){err(e);app().innerHTML='<div class="page pad">Wand Quest could not start. Please reload the page.</div>'}}
WQ.game={main,go,get S(){return S},look,fight,scenario:id=>go('scen',id)};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',main);else main();
})();
