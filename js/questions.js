window.WQ=window.WQ||{};
(function(){
'use strict';
/* ---------- helpers ---------- */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const D=()=>(window.WQ&&WQ.data)||{};
const same=(a,b)=>String(a)===String(b);
const BLANK='<u>&nbsp;?&nbsp;</u>';
function dat(k,fb){const v=D()[k];return Array.isArray(v)&&v.length?v:fb}

/* build choices: right answer exactly once, distinct strings, 3 or 4 total */
function choose(ans,others,n){
  n=n||4;const seen=new Set([String(ans)]),out=[ans];
  for(const o of shuffle(others)){if(out.length>=n)break;const s=String(o);if(o===undefined||o===null||s==='NaN'||seen.has(s))continue;seen.add(s);out.push(o)}
  return shuffle(out);
}
function numOpts(ans,lo,hi,deltas){
  lo=lo==null?0:lo;hi=hi==null?Math.max(20,ans+10):hi;
  const d=deltas||[1,-1,2,-2,10,-10,3,-3,4,-4];
  const near=shuffle(d.slice(0,4)).concat(shuffle(d.slice(4)));
  const s=new Set([ans]);
  for(const x of near){if(s.size>=4)break;const v=ans+x;if(v>=lo&&v<=hi)s.add(v)}
  let g=0;while(s.size<4&&g++<200)s.add(rnd(lo,hi));
  return shuffle([...s]);
}
function dots(a,b,op){
  const tot=op==='sub'?a:a+b;if(tot>20||tot<1)return '';
  let h='';
  for(let i=0;i<tot;i++){const c=op==='sub'?(i>=a-b?'x':'a'):(i<a?'a':'b');h+=`<i class="${c}"></i>`;if(i%10===4)h+='<span class="gap"></span>';if(i%10===9&&i<tot-1)h+='<br>'}
  return `<div class="dots" aria-hidden="true">${h}</div>`;
}
const SKILLS=[
 {id:'add10',n:'Add to 10',subj:'math',desc:'Put numbers together up to 10.',unlock:1},
 {id:'sub10',n:'Take away to 10',subj:'math',desc:'Take numbers away within 10.',unlock:1},
 {id:'add20',n:'Add to 20',subj:'math',desc:'Adding bigger numbers up to 20.',unlock:1},
 {id:'sub20',n:'Take away to 20',subj:'math',desc:'Taking away within 20.',unlock:2},
 {id:'doubles',n:'Doubles',subj:'math',desc:'Same number twice, like 4 + 4.',unlock:2},
 {id:'missing',n:'Missing number',subj:'math',desc:'Find the hidden number in a sum.',unlock:3},
 {id:'compare',n:'Bigger or smaller',subj:'math',desc:'Use > < = to compare numbers.',unlock:1},
 {id:'placevalue',n:'Tens and ones',subj:'math',desc:'How many tens and ones in a number.',unlock:3},
 {id:'skipcount',n:'Skip counting',subj:'math',desc:'Count by 2s, 5s and 10s.',unlock:2},
 {id:'evenodd',n:'Even or odd',subj:'math',desc:'Which numbers are even or odd.',unlock:3},
 {id:'word',n:'Story problems',subj:'math',desc:'Solve little math stories.',unlock:2},
 {id:'time',n:'Clocks',subj:'math',desc:'Tell time: o\'clock and half past.',unlock:2},
 {id:'money',n:'Coins',subj:'math',desc:'Count pennies, nickels, dimes and quarters.',unlock:3},
 {id:'shapes',n:'Shapes',subj:'math',desc:'Name shapes and count their sides.',unlock:1},
 {id:'patterns',n:'Patterns',subj:'math',desc:'What comes next in the pattern?',unlock:2},
 {id:'phonics',n:'Letter sounds',subj:'read',desc:'Beginning sounds, sh, ch and th.',unlock:1},
 {id:'sightwords',n:'Sight words',subj:'read',desc:'Words you can read at a glance.',unlock:1},
 {id:'blanks',n:'Fill the blank',subj:'read',desc:'Pick the word that fits.',unlock:1},
 {id:'rhyme',n:'Rhymes',subj:'read',desc:'Words that end with the same sound.',unlock:1},
 {id:'opposites',n:'Opposites',subj:'read',desc:'Words that mean the reverse.',unlock:1},
 {id:'spelling',n:'Spelling',subj:'read',desc:'Choose the right spelling.',unlock:2},
 {id:'story',n:'Story time',subj:'read',desc:'Read a short story and answer.',unlock:1},
 {id:'sentence',n:'Sentence builder',subj:'read',desc:'Pick the sentence in the right order.',unlock:3},
 {id:'punctuation',n:'Punctuation',subj:'read',desc:'End marks: . ? !',unlock:2},
 {id:'synonyms',n:'Same meaning',subj:'read',desc:'Words that mean almost the same.',unlock:4},
 {id:'plurals',n:'More than one',subj:'read',desc:'Make words plural.',unlock:3},
 {id:'compound',n:'Word mash-up',subj:'read',desc:'Join two words into a new word.',unlock:3},
 {id:'syllables',n:'Word claps',subj:'read',desc:'Count the beats in a word.',unlock:2}
];
const SK={};SKILLS.forEach(s=>SK[s.id]=s);

function B(skill,o){
  const m=SK[skill].subj==='math';
  return Object.assign({kind:m?'math':'read',skill,sub:m?'math':'word',html:'',say:'',choices:[],ans:'',hint:'',explain:'',expSay:'',story:'',visual:'',word:false,timeMul:1},o);
}
const SIGN=(op)=>op==='add'?'+':'−';
const WORD=(op)=>op==='add'?'plus':'minus';
function countSeq(a,b,op){
  if(b>5||b<1)return '';
  const r=[];for(let i=1;i<=b;i++)r.push(op==='add'?a+i:a-i);
  return ` Start at ${a} and count ${op==='add'?'up':'back'} ${b}: ${r.join(', ')}.`;
}
function arith(skill,a,b,op,extra){
  const ans=op==='add'?a+b:a-b;
  let tip='';
  if(op==='add'&&a<10&&b<10&&a+b>10){const m=10-a;tip=`<br>Make a ten: ${a} + ${m} = 10, then 10 + ${b-m} = ${ans}.`}
  else if(op==='sub'&&a>10&&b>a-10&&b<10){const m=a-10;tip=`<br>Back to ten: ${a} − ${m} = 10, then 10 − ${b-m} = ${ans}.`}
  else if(op==='add'&&a>=10&&a+b<=20&&b<10)tip=`<br>Add the ones: ${a%10} + ${b} = ${a%10+b}, so ${a} + ${b} = ${ans}.`;
  else if(!tip)tip=countSeq(a,b,op)?'<br>'+countSeq(a,b,op).trim():'';
  return B(skill,Object.assign({html:`${a} ${SIGN(op)} ${b} = ?`,say:`${a} ${WORD(op)} ${b} equals what?`,choices:numOpts(ans,0,Math.max(20,ans+6)),ans,hint:dots(a,b,op),
    explain:`${a} ${SIGN(op)} ${b} = <b>${ans}</b>.${tip}`,expSay:`${a} ${WORD(op)} ${b} equals ${ans}.${tip?' '+tip.replace(/<[^>]+>/g,' ').replace(/−/g,'minus'):''}`},extra||{}));
}

/* ---------- SVG helpers ---------- */
const PAL=[['red','#ff6b4a'],['blue','#3fa9f5'],['green','#5fd65a'],['yellow','#ffc93c'],['purple','#a56bff']];
const LINE='#2b2135';
function clockSvg(h,m){
  let t='';
  for(let i=1;i<=12;i++){const a=i*Math.PI/6;t+=`<text x="${(60+43*Math.sin(a)).toFixed(1)}" y="${(60-43*Math.cos(a)+4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="${LINE}" font-family="Fredoka,sans-serif">${i}</text>`}
  for(let i=0;i<60;i++){const a=i*Math.PI/30,r1=i%5?53:51;t+=`<line x1="${(60+r1*Math.sin(a)).toFixed(1)}" y1="${(60-r1*Math.cos(a)).toFixed(1)}" x2="${(60+55*Math.sin(a)).toFixed(1)}" y2="${(60-55*Math.cos(a)).toFixed(1)}" stroke="${LINE}" stroke-width="${i%5?.6:1.2}"/>`}
  const ha=((h%12)*30+m*.5)*Math.PI/180,ma=m*6*Math.PI/180;
  const hand=(a,len,w,c)=>`<line x1="60" y1="60" x2="${(60+len*Math.sin(a)).toFixed(1)}" y2="${(60-len*Math.cos(a)).toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 120 120" width="170" height="170" class="wq-clock" role="img" aria-label="An analog clock"><circle cx="60" cy="60" r="57" fill="#fff" stroke="${LINE}" stroke-width="3"/>${t}${hand(ha,26,5,LINE)}${hand(ma,38,3,'#ff6b4a')}<circle cx="60" cy="60" r="4" fill="${LINE}"/></svg>`;
}
const COINS={p:{v:1,n:'penny',c:'#c9803f',s:'#8a5223',r:16},n:{v:5,n:'nickel',c:'#cfd5dc',s:'#8d96a1',r:18},d:{v:10,n:'dime',c:'#dfe4ea',s:'#8d96a1',r:14},q:{v:25,n:'quarter',c:'#d6dbe2',s:'#8d96a1',r:22}};
function coinsSvg(list){
  const per=Math.min(list.length,6),rows=Math.ceil(list.length/6),W=per*52+8,H=rows*52+8;
  let s='';
  list.forEach((k,i)=>{const c=COINS[k],x=30+(i%6)*52,y=30+Math.floor(i/6)*52;
    s+=`<circle cx="${x}" cy="${y}" r="${c.r}" fill="${c.c}" stroke="${c.s}" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${c.r-4}" fill="none" stroke="${c.s}" stroke-width=".8" opacity=".6"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${c.v>=10?10:11}" font-weight="700" fill="#2b2135" font-family="Fredoka,sans-serif">${c.v}¢</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" width="${Math.min(W,330)}" class="wq-coins" role="img" aria-label="Some coins">${s}</svg>`;
}
const SHAPES={circle:{n:'circle',sides:0},square:{n:'square',sides:4},rectangle:{n:'rectangle',sides:4},triangle:{n:'triangle',sides:3},pentagon:{n:'pentagon',sides:5},hexagon:{n:'hexagon',sides:6},octagon:{n:'octagon',sides:8}};
function polyPts(n,r,cx,cy,start){let p=[];for(let i=0;i<n;i++){const a=start+i*2*Math.PI/n;p.push((cx+r*Math.cos(a)).toFixed(1)+','+(cy+r*Math.sin(a)).toFixed(1))}return p.join(' ')}
function shapeEl(k,col,cx,cy,r){
  const st=`fill="${col}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"`;
  if(k==='circle')return `<circle cx="${cx}" cy="${cy}" r="${r}" ${st}/>`;
  if(k==='rectangle')return `<rect x="${cx-r}" y="${cy-r*.6}" width="${r*2}" height="${r*1.2}" ${st}/>`;
  if(k==='square')return `<rect x="${cx-r*.85}" y="${cy-r*.85}" width="${r*1.7}" height="${r*1.7}" ${st}/>`;
  if(k==='diamond')return `<polygon points="${cx},${cy-r} ${cx+r},${cy} ${cx},${cy+r} ${cx-r},${cy}" ${st}/>`;
  const n=SHAPES[k].sides;return `<polygon points="${polyPts(n,r,cx,cy,k==='triangle'?-Math.PI/2:-Math.PI/2+(n===6?Math.PI/6:0))}" ${st}/>`;
}
const shapeSvg=(k,col)=>`<svg viewBox="0 0 120 120" width="150" height="150" class="wq-shape" role="img" aria-label="A shape">${shapeEl(k,col,60,60,46)}</svg>`;

/* ---------- MATH generators: g(L) ---------- */
const G={};
G.add10=L=>{
  const max=[5,6,8,10,10,10][L];
  if(L>=4&&Math.random()<.5){
    if(L===5&&Math.random()<.5){const a=rnd(1,4),b=rnd(1,4),c=rnd(1,Math.max(1,10-a-b)),ans=a+b+c;
      return B('add10',{html:`${a} + ${b} + ${c} = ?`,say:`${a} plus ${b} plus ${c} equals what?`,choices:numOpts(ans,0,12),ans,explain:`${a} + ${b} = ${a+b}, and ${a+b} + ${c} = <b>${ans}</b>. Add two numbers first, then the next one.`,expSay:`${a} plus ${b} is ${a+b}, and ${a+b} plus ${c} is ${ans}.`})}
    const a=rnd(1,8),ans=rnd(1,10-a),c=a+ans;
    return B('add10',{html:`${a} + ${BLANK} = ${c}`,say:`${a} plus what equals ${c}?`,choices:numOpts(ans,0,10),ans,hint:dots(a,ans,'add'),explain:`${a} + ${ans} = ${c}. Count up from ${a} to ${c}: that is ${ans} steps.`,expSay:`${a} plus ${ans} equals ${c}. Count up from ${a} to ${c}.`});
  }
  const lo=L>=3?0:1;let a=rnd(lo,max-lo),b=rnd(lo,max-a);
  return arith('add10',a,b,'add');
};
G.sub10=L=>{
  const max=[5,6,8,10,10,10][L];
  if(L>=4&&Math.random()<.4){const c=rnd(1,9),ans=rnd(1,10-c),a=c+ans;
    return B('sub10',{html:`${a} − ${BLANK} = ${c}`,say:`${a} minus what equals ${c}?`,choices:numOpts(ans,0,10),ans,hint:dots(a,ans,'sub'),explain:`${a} − ${ans} = ${c}. How many steps back from ${a} to ${c}? ${ans}.`,expSay:`${a} minus ${ans} equals ${c}.`})}
  const a=rnd(2,max),b=L>=3?rnd(0,a):rnd(1,a-1);
  return arith('sub10',a,b,'sub');
};
G.add20=L=>{
  let a,b;
  if(L===0){a=10;b=rnd(1,9)}
  else if(L===1){const x=rnd(0,8);a=10+x;b=rnd(1,9-x)}
  else if(L===2){a=rnd(3,9);b=rnd(11-a,9)}
  else if(L===3){if(Math.random()<.5){a=rnd(6,9);b=rnd(11-a,9)}else{a=rnd(11,15);b=rnd(2,Math.min(9,20-a))}}
  else if(L===4){a=rnd(4,16);b=rnd(3,Math.min(12,20-a))}
  else{const x=rnd(2,8),y=rnd(2,8),z=rnd(2,Math.min(8,20-x-y)),ans=x+y+z;
    return B('add20',{html:`${x} + ${y} + ${z} = ?`,say:`${x} plus ${y} plus ${z} equals what?`,choices:numOpts(ans,0,24),ans,explain:`${x} + ${y} = ${x+y}, then ${x+y} + ${z} = <b>${ans}</b>. Look for two numbers that make ten first!`,expSay:`${x} plus ${y} is ${x+y}, and ${x+y} plus ${z} is ${ans}.`})}
  if(L>=2&&a<10&&Math.random()<.5)[a,b]=[b,a];
  return arith('add20',a,b,'add');
};
G.sub20=L=>{
  let a,b;
  if(L===0){a=rnd(11,15);b=rnd(1,a-10)}
  else if(L===1){a=rnd(11,20);b=rnd(1,a-10)}
  else if(L===2){a=rnd(11,18);b=rnd(a-9,9)}
  else if(L===3){a=rnd(11,20);b=rnd(2,Math.min(9,a-1))}
  else if(L===4){a=rnd(12,20);b=rnd(10,a-1)}
  else{
    if(Math.random()<.5){const ans=rnd(2,9),bb=rnd(2,20-ans-0),aa=ans+bb;if(aa<=20)return B('sub20',{html:`${aa} − ${BLANK} = ${ans}`,say:`${aa} minus what equals ${ans}?`,choices:numOpts(bb,0,20),ans:bb,hint:dots(aa,bb,'sub'),explain:`${aa} − ${bb} = ${ans}. Count up from ${ans} to ${aa}: that is ${bb} steps.`,expSay:`${aa} minus ${bb} equals ${ans}.`})}
    a=rnd(13,20);b=rnd(2,a-1);
  }
  return arith('sub20',a,b,'sub');
};
G.doubles=L=>{
  const mx=[3,5,7,10,9,10][L];
  if(L===5&&Math.random()<.5){const h=rnd(1,10),n=h*2;
    return B('doubles',{html:`Half of ${n} is ${BLANK}`,say:`What is half of ${n}?`,choices:numOpts(h,0,12),ans:h,hint:dots(h,h,'add'),explain:`Half means two equal groups. ${h} + ${h} = ${n}, so half of ${n} is <b>${h}</b>.`,expSay:`${h} plus ${h} equals ${n}, so half of ${n} is ${h}.`})}
  if(L>=4&&Math.random()<.7){const n=rnd(3,9),a=n,b=n+1,ans=a+b;
    return B('doubles',{html:`${a} + ${b} = ?`,say:`${a} plus ${b} equals what?`,choices:numOpts(ans,0,20),ans,hint:dots(a,b,'add'),explain:`${a} + ${b} is a near double! Double ${a} is ${a*2}, plus 1 more is <b>${ans}</b>.`,expSay:`Double ${a} is ${a*2}, plus one is ${ans}.`})}
  const n=rnd(1,mx),ans=n*2;
  const html=L>=2&&Math.random()<.5?`Double ${n} = ?`:`${n} + ${n} = ?`;
  return B('doubles',{html,say:html.startsWith('Double')?`What is double ${n}?`:`${n} plus ${n} equals what?`,choices:numOpts(ans,0,22),ans,hint:dots(n,n,'add'),explain:`A double means the same number twice. ${n} + ${n} = <b>${ans}</b>.`,expSay:`${n} plus ${n} equals ${ans}.`});
};
G.missing=L=>{
  const mx=[10,10,15,20,20,20][L];
  const forms=L===0?['a+?']:L===1?['a+?','c-?']:L===2?['a+?','c-?','?+b']:['a+?','c-?','?+b','?-b'];
  const f=pick(forms);
  if(f==='a+?'){const a=rnd(1,mx-1),ans=rnd(1,mx-a),c=a+ans;return B('missing',{html:`${a} + ${BLANK} = ${c}`,say:`${a} plus what equals ${c}?`,choices:numOpts(ans,0,mx),ans,hint:dots(a,ans,'add'),explain:`${a} + ${ans} = ${c}. Count up from ${a} to ${c}: that is ${ans} steps.`,expSay:`${a} plus ${ans} equals ${c}. Count up from ${a} to ${c}.`})}
  if(f==='?+b'){const b=rnd(1,mx-1),ans=rnd(1,mx-b),c=ans+b;return B('missing',{html:`${BLANK} + ${b} = ${c}`,say:`What plus ${b} equals ${c}?`,choices:numOpts(ans,0,mx),ans,hint:dots(ans,b,'add'),explain:`${ans} + ${b} = ${c}. Take ${b} away from ${c} to find the hidden number: ${c} − ${b} = <b>${ans}</b>.`,expSay:`${ans} plus ${b} equals ${c}.`})}
  if(f==='c-?'){const c=rnd(2,mx),ans=rnd(1,c-1),a=c-ans;return B('missing',{html:`${c} − ${BLANK} = ${a}`,say:`${c} minus what equals ${a}?`,choices:numOpts(ans,0,mx),ans,hint:dots(c,ans,'sub'),explain:`${c} − ${ans} = ${a}. Count up from ${a} to ${c} to see how much was taken away: ${ans}.`,expSay:`${c} minus ${ans} equals ${a}.`})}
  const b=rnd(1,mx-2),c=rnd(1,mx-b),ans=c+b;
  return B('missing',{html:`${BLANK} − ${b} = ${c}`,say:`What minus ${b} equals ${c}?`,choices:numOpts(ans,0,mx),ans,hint:dots(ans,b,'sub'),explain:`${ans} − ${b} = ${c}. Add them back: ${c} + ${b} = <b>${ans}</b>.`,expSay:`${ans} minus ${b} equals ${c}.`});
};
G.compare=L=>{
  let A,Bv,sa,sb,tA,tB;
  const ex=()=>{const op=Math.random()<.5?'+':'−';let a,b;if(op==='+'){a=rnd(1,9);b=rnd(1,Math.min(9,20-a));return[`${a} + ${b}`,a+b,`${a} plus ${b}`]}a=rnd(4,15);b=rnd(1,a-1);return[`${a} − ${b}`,a-b,`${a} minus ${b}`]};
  const eq=Math.random()<(L===0?0:.2);
  if(L<=2){const m=L<2?10:20;A=rnd(0,m);Bv=eq?A:rnd(0,m);if(!eq&&A===Bv)Bv=A===m?A-1:A+1;tA=String(A);tB=String(Bv);sa=A;sb=Bv}
  else if(L===3){const e=ex();A=e[1];tA=e[0];sa=e[2];Bv=eq?A:rnd(1,20);if(!eq&&Bv===A)Bv=A+1;tB=String(Bv);sb=Bv}
  else if(L===4){const t=rnd(1,9);A=t*10+rnd(0,9);Bv=eq?A:(Math.random()<.6?t*10+rnd(0,9):rnd(10,99));tA=String(A);tB=String(Bv);sa=A;sb=Bv;if(!eq&&A===Bv){Bv=A<99?A+1:A-1;tB=String(Bv);sb=Bv}}
  else{const e=ex(),f=ex();A=e[1];Bv=f[1];tA=e[0];tB=f[0];sa=e[2];sb=f[2]}
  const ans=A>Bv?'>':A<Bv?'<':'=';
  const why=ans==='='?`${tA} and ${tB} are the same size (${A}), so use <b>=</b>.`:`${A>Bv?A:Bv} is bigger than ${A>Bv?Bv:A}. The mouth opens toward the bigger number: ${A} ${ans} ${Bv}.`;
  return B('compare',{html:`${tA} ${BLANK} ${tB}`,say:`Which sign goes between ${sa} and ${sb}: greater than, less than, or equal to?`,choices:shuffle(['>','<','=']),ans,hint:'',explain:why,expSay:ans==='='?`They are the same, so use equals.`:`${A>Bv?A:Bv} is bigger than ${A>Bv?Bv:A}. The mouth opens toward the bigger number.`,timeMul:1.2});
};
function blocksSvg(n){
  const t=Math.floor(n/10),o=n%10,W=Math.max(60,t*16+(o?o*14+10:0)+10);let s='';
  for(let i=0;i<t;i++){const x=6+i*16;s+=`<rect x="${x}" y="4" width="12" height="52" rx="2" fill="#4fb3e0" stroke="${LINE}" stroke-width="1.5"/>`;for(let j=1;j<10;j++)s+=`<line x1="${x}" y1="${4+j*5.2}" x2="${x+12}" y2="${4+j*5.2}" stroke="${LINE}" stroke-width=".6"/>`}
  for(let i=0;i<o;i++)s+=`<rect x="${6+t*16+8+i*14}" y="44" width="11" height="11" rx="2" fill="#ff6b4a" stroke="${LINE}" stroke-width="1.5"/>`;
  return `<svg viewBox="0 0 ${W} 60" width="${Math.min(W*1.6,320)}" class="wq-blocks" role="img" aria-label="Tens rods and ones blocks">${s}</svg>`;
}
G.placevalue=L=>{
  const tip=(n)=>`${n} has ${Math.floor(n/10)} ${Math.floor(n/10)===1?'ten':'tens'} and ${n%10} ${n%10===1?'one':'ones'}.`;
  if(L<=2){
    const n=L===0?rnd(11,19):L===1?rnd(10,50):rnd(10,99);const askT=Math.random()<.5,ans=askT?Math.floor(n/10):n%10;
    return B('placevalue',{html:`How many <b>${askT?'tens':'ones'}</b> are in ${n}?`,say:`How many ${askT?'tens':'ones'} are in ${n}?`,visual:L<2?blocksSvg(n):'',choices:numOpts(ans,0,9,[1,-1,2,-2,3,-3,4,-4]),ans,explain:`${tip(n)} The tens digit is on the left, the ones digit is on the right. So the answer is <b>${ans}</b>.`,expSay:tip(n)});
  }
  if(L===3){const t=rnd(1,9),o=rnd(0,9),n=t*10+o;
    return B('placevalue',{html:`${t} tens and ${o} ones = ?`,say:`${t} tens and ${o} ones make what number?`,visual:blocksSvg(n),choices:numOpts(n,10,99,[1,-1,10,-10,9,-9,11,-11]).map(x=>x),ans:n,explain:`${t} tens is ${t*10}. Add ${o} ones: ${t*10} + ${o} = <b>${n}</b>.`,expSay:`${t} tens is ${t*10}. Plus ${o} ones is ${n}.`});}
  if(L===4){const t=rnd(1,9);let o=rnd(1,9);if(o===t)o=o%9+1;const n=t*10+o,askT=Math.random()<.5,d=askT?t:o,ans=askT?t*10:o;
    return B('placevalue',{html:`What is the value of the <b>${d}</b> in ${n}?`,say:`What is the value of the digit ${d} in ${n}?`,choices:choose(ans,[d*(askT?1:10),askT?o:t*10,askT?o*10:t,n],4),ans,explain:`In ${n} the ${d} is in the ${askT?'tens':'ones'} place, so it is worth <b>${ans}</b>.`,expSay:`In ${n} the ${d} is in the ${askT?'tens':'ones'} place, so it is worth ${ans}.`});}
  const h=rnd(1,9),t=rnd(0,9),o=rnd(0,9),n=h*100+t*10+o;
  if(Math.random()<.5){const w=pick([['hundreds',h],['tens',t],['ones',o]]);
    return B('placevalue',{html:`How many <b>${w[0]}</b> are in ${n}?`,say:`How many ${w[0]} are in ${n}?`,choices:numOpts(w[1],0,9,[1,-1,2,-2,3,-3,4,-4]),ans:w[1],explain:`${n}: the digits are hundreds ${h}, tens ${t}, ones ${o}. So the answer is <b>${w[1]}</b>.`,expSay:`${n} has ${h} hundreds, ${t} tens and ${o} ones.`});}
  return B('placevalue',{html:`${h} hundreds + ${t} tens + ${o} ones = ?`,say:`${h} hundreds, ${t} tens and ${o} ones make what number?`,choices:numOpts(n,100,999,[1,-1,10,-10,100,-100,11,-11]),ans:n,explain:`${h*100} + ${t*10} + ${o} = <b>${n}</b>.`,expSay:`${h*100} plus ${t*10} plus ${o} equals ${n}.`});
};
G.skipcount=L=>{
  let step=L===0?2:L===1?5:L===2?10:pick([2,5,10]),back=L>=4&&Math.random()<.5;
  let start=L>=5?step*rnd(1,Math.floor(40/step)):step;
  if(L<5&&!back)start=L>=3&&Math.random()<.4?step*rnd(1,4):step;
  if(L===0||L===1||L===2)start=step;
  const len=L<3?5:6,seq=[];
  if(back){const top=step*rnd(len,Math.min(len+4,Math.floor(100/step)));for(let i=0;i<len;i++)seq.push(top-i*step)}
  else for(let i=0;i<len;i++)seq.push(start+i*step);
  const bi=L<3?len-1:rnd(2,len-1),ans=seq[bi];
  const txt=seq.map((v,i)=>i===bi?BLANK:v).join(', ');
  return B('skipcount',{html:`Count by ${step}s${back?' backwards':''}:<br><span class="read">${txt}</span>`,say:`Count by ${step}s${back?' backwards':''}. What number is missing?`,choices:numOpts(ans,0,100,[step,-step,1,-1,2*step,-2*step,2,-2]),ans,explain:`Counting by ${step}s ${back?'backwards, we take away':'we add'} ${step} each jump: ${seq.join(', ')}. The missing number is <b>${ans}</b>.`,expSay:`Counting by ${step}s: ${seq.join(', ')}. The missing number is ${ans}.`});
};
G.evenodd=L=>{
  const mx=[10,20,50,99,99,199][L];
  if(L>=4&&Math.random()<.5){const ev=Math.random()<.5,n=rnd(2,mx-3),ans=ev?(n%2?n+1:n+2):(n%2?n+2:n+1);
    return B('evenodd',{html:`What is the next <b>${ev?'even':'odd'}</b> number after ${n}?`,say:`What is the next ${ev?'even':'odd'} number after ${n}?`,choices:numOpts(ans,0,mx+5,[1,-1,2,-2,3,-3,4,-4,10,-10]),ans,explain:`${ev?'Even':'Odd'} numbers jump by 2. After ${n} the next ${ev?'even':'odd'} number is <b>${ans}</b>.`,expSay:`After ${n} the next ${ev?'even':'odd'} number is ${ans}.`})}
  const ev=Math.random()<.5,s=new Set();const ans=(()=>{let n;do{n=rnd(1,mx)}while((n%2===0)!==ev);return n})();
  s.add(ans);const others=[];let g=0;while(others.length<3&&g++<200){const n=rnd(1,mx);if((n%2===0)!==ev&&!s.has(n)){s.add(n);others.push(n)}}
  const ch=L<2?others.slice(0,2):others;
  return B('evenodd',{html:`Which number is <b>${ev?'even':'odd'}</b>?`,say:`Which number is ${ev?'even':'odd'}?`,choices:choose(ans,ch,4),ans,
    explain:ev?`Even numbers end in 0, 2, 4, 6 or 8. You can share ${ans} into pairs with none left over. So <b>${ans}</b> is even.`:`Odd numbers end in 1, 3, 5, 7 or 9. If you make pairs with ${ans}, one is left alone. So <b>${ans}</b> is odd.`,
    expSay:ev?`${ans} is even. It ends in ${ans%10} and can be shared into pairs.`:`${ans} is odd. It ends in ${ans%10}, so one is left over.`});
};
G.word=L=>{
  const WP=dat('WP',[['add','{n} has {a} magic stones and finds {b} more. How many stones now?'],['sub','There are {a} frogs on a log. {b} frogs hop away. How many frogs are left?']]);
  const m=[8,10,14,20,20,20][L],name=(CUR&&CUR.name)||'Pip';
  if(L>=4&&Math.random()<.4){const a=rnd(4,12),b=rnd(2,Math.min(8,20-a)),c=rnd(1,a+b-1),ans=a+b-c;
    const txt=`${name} had ${a} gold coins, found ${b} more, and then spent ${c}. How many coins are left?`;
    return B('word',{word:true,html:`<div class="read">${esc(txt)}</div>`,say:txt,choices:numOpts(ans,0,20),ans,hint:dots(a,b,'add'),timeMul:1.4,explain:`First add: ${a} + ${b} = ${a+b}. Then take away: ${a+b} − ${c} = <b>${ans}</b>. Two steps!`,expSay:`First ${a} plus ${b} is ${a+b}. Then ${a+b} minus ${c} is ${ans}.`})}
  const w=pick(WP),op=w[0]==='sub'?'sub':'add';let a,b;
  if(op==='add'){a=rnd(1,m-1);b=rnd(1,m-a)}else{a=rnd(3,m);b=rnd(1,a-1)}
  const txt=String(w[1]).replace(/\{n\}/g,name).replace(/\{a\}/g,a).replace(/\{b\}/g,b);
  const ans=op==='add'?a+b:a-b;
  return B('word',{word:true,html:`<div class="read">${esc(txt)}</div>`,say:txt,choices:numOpts(ans,0,Math.max(20,ans+5)),ans,hint:dots(a,b,op),timeMul:1.4,
    explain:`${op==='add'?'Putting together means add':'Going away means take away'}: ${a} ${SIGN(op)} ${b} = <b>${ans}</b>.${countSeq(a,b,op)}`,expSay:`${a} ${WORD(op)} ${b} equals ${ans}.`});
};
const fmtT=(h,m)=>`${h}:${m===0?'00':'30'}`;
G.time=L=>{
  const h=rnd(1,12);
  const m=L<=1?0:L===2?30:pick([0,30]);
  const ans=fmtT(h,m),say=m===0?`${h} o'clock`:`half past ${h}`;
  const nh=h%12+1,ph=(h+10)%12+1;
  const mk=(hh,mm)=>fmtT(hh,mm);
  const others=[mk(h,m?0:30),mk(nh,m),mk(ph,m),mk(nh,m?0:30)];
  const why=m===0?`The short hour hand points to ${h} and the long minute hand points to 12. That is ${h} o'clock, written <b>${ans}</b>.`
    :`The long minute hand points to 6, so it is half past. The short hand is between ${h} and ${nh}, so it is half past ${h}: <b>${ans}</b>.`;
  const whyS=m===0?`The short hand points to ${h} and the long hand points to 12. It is ${h} o'clock.`:`The long hand points to 6, so it is half past. The short hand is just past ${h}, so it is half past ${h}.`;
  if(L===4&&Math.random()<.5)return B('time',{html:`Which time is <b>${say}</b>?`,say:`Which time is ${say}?`,choices:choose(ans,others,4),ans,explain:`${m===0?`O'clock means the long hand is on 12.`:`Half past means 30 minutes after the hour.`} <b>${say}</b> is written <b>${ans}</b>.`,expSay:`${say} is written ${ans}.`,timeMul:1.3});
  if(L===5){const hrs=Math.random()<.6,hh=hrs?h%12+1:h,mm=hrs?m:(m?0:30),hh2=hrs?hh:(m?h%12+1:h);
    const a2=fmtT(hrs?hh:hh2,mm);
    return B('time',{html:`It is <b>${say}</b> now. What time will it be ${hrs?'in 1 hour':'in 30 minutes'}?`,say:`It is ${say} now. What time will it be ${hrs?'in one hour':'in thirty minutes'}?`,visual:clockSvg(h,m),choices:choose(a2,[ans,mk(ph,m),mk(nh%12+1,m),fmtT(h,m?0:30)],4),ans:a2,explain:`${hrs?`One hour later the hour hand moves to the next number: ${a2}.`:`Thirty minutes is half an hour. ${m?`Half past ${h} plus half an hour is ${nh} o'clock`:`${h} o'clock plus half an hour is half past ${h}`}: ${a2}.`}`,expSay:`The new time is ${a2}.`,timeMul:1.4});}
  return B('time',{html:`What time does the clock show?`,say:`What time does the clock show?`,visual:clockSvg(h,m),choices:choose(ans,others,4),ans,explain:why,expSay:whyS,timeMul:1.3});
};
G.money=L=>{
  const rows={0:()=>({p:rnd(2,5)}),1:()=>({d:rnd(1,5)}),2:()=>({n:rnd(1,5),p:rnd(0,2)}),3:()=>({d:rnd(1,3),n:rnd(0,2),p:rnd(0,3)}),4:()=>({q:rnd(1,2),d:rnd(0,2),n:rnd(0,1),p:rnd(0,3)}),5:()=>({q:rnd(1,3),d:rnd(0,3),n:rnd(0,2),p:rnd(0,4)})};
  let c,tot;let g=0;do{c=rows[L]();tot=Object.keys(c).reduce((s,k)=>s+c[k]*COINS[k].v,0)}while((tot>99||Object.keys(c).reduce((s,k)=>s+c[k],0)>9)&&g++<50);
  const order=['q','d','n','p'],list=[];order.forEach(k=>{for(let i=0;i<(c[k]||0);i++)list.push(k)});
  let run=0;const parts=list.map(k=>run+=COINS[k].v);
  const ans=tot+'¢';
  const others=[tot+1,tot-1,tot+5,tot-5,tot+10,tot-10,tot+2].filter(x=>x>0).map(x=>x+'¢');
  const names={q:'quarter',d:'dime',n:'nickel',p:'penny'};
  const used=order.filter(k=>c[k]).map(k=>`${c[k]} ${names[k]}${c[k]>1?'s':''} (${COINS[k].v}¢ each)`).join(', ');
  return B('money',{html:`How much money is this?`,say:`How much money is this?`,visual:coinsSvg(list),choices:choose(ans,others,4),ans,
    explain:`Count the biggest coins first. Say the totals as you go: ${parts.join(', ')}. The total is <b>${ans}</b>. (${used})`,expSay:`Count the biggest coins first: ${parts.join(', ')}. The total is ${tot} cents.`,timeMul:1.5});
};
G.shapes=L=>{
  const pools=[['circle','square','triangle'],['circle','square','triangle','rectangle'],['circle','square','triangle','rectangle','hexagon'],['square','triangle','rectangle','pentagon','hexagon'],['triangle','rectangle','pentagon','hexagon','octagon','square'],['triangle','rectangle','pentagon','hexagon','octagon','square']];
  const k=pick(pools[L]),col=pick(PAL)[1],sh=SHAPES[k];
  if(L>=3&&k!=='circle'&&Math.random()<(L===3?.5:.8)){
    const ans=sh.sides;
    return B('shapes',{html:`How many <b>sides</b> does this shape have?`,say:`How many sides does this shape have?`,visual:shapeSvg(k,col),choices:choose(ans,[3,4,5,6,8,7],4),ans,hint:'Touch each straight side and count.',explain:`A ${sh.n} has <b>${ans}</b> straight sides. Count them one by one along the edge.`,expSay:`A ${sh.n} has ${ans} sides.`,timeMul:1.3});
  }
  const names=Object.keys(SHAPES).filter(x=>(pools[L].includes(x)||L>=2));
  const why={circle:'A circle is perfectly round with no corners.',square:'A square has 4 equal sides.',rectangle:'A rectangle has 4 sides: 2 long and 2 short.',triangle:'A triangle has 3 sides.',pentagon:'A pentagon has 5 sides.',hexagon:'A hexagon has 6 sides.',octagon:'An octagon has 8 sides, like a stop sign.'}[k];
  return B('shapes',{html:`What is the name of this shape?`,say:`What is the name of this shape?`,visual:shapeSvg(k,col),choices:choose(sh.n,names.filter(x=>x!==k).map(x=>SHAPES[x].n),L<2?3:4),ans:sh.n,explain:`This is a <b>${sh.n}</b>. ${why}`,expSay:`This is a ${sh.n}. ${why}`,timeMul:1.2});
};
function patSvg(items,mark){
  const W=items.length*42+(mark?42:0)+6;let s='';
  items.forEach((it,i)=>{s+=shapeEl(it[0],it[1],25+i*42,25,15)});
  if(mark){const x=25+items.length*42;s+=`<rect x="${x-17}" y="8" width="34" height="34" rx="6" fill="#fff" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="5 4"/><text x="${x}" y="33" text-anchor="middle" font-size="20" font-weight="700" fill="${LINE}" font-family="Fredoka,sans-serif">?</text>`}
  return `<svg viewBox="0 0 ${W} 50" width="${Math.min(W*1.4,340)}" class="wq-pattern" role="img" aria-label="A pattern of shapes">${s}</svg>`;
}
G.patterns=L=>{
  const numPat=L>=4||(L===3&&Math.random()<.35);
  if(numPat){
    let seq=[],rule='';
    if(L===5&&Math.random()<.6){const a=rnd(1,3),b=rnd(1,3),s0=rnd(1,10);let v=s0;seq=[v];for(let i=0;i<6;i++){v+=i%2?b:a;seq.push(v)}rule=`The pattern adds ${a}, then ${b}, then ${a}, then ${b}...`}
    else{const step=L===3?pick([1,2,5,10]):pick([2,3,4,5,10,-2,-3,-5,-10]);let v=step>0?rnd(0,10):rnd(-step*6+1,-step*6+20);seq=[v];for(let i=0;i<6;i++){v+=step;seq.push(v)}rule=step>0?`Each number is ${step} more than the one before.`:`Each number is ${-step} less than the one before.`}
    const n=L===5?6:5,shown=seq.slice(0,n),ans=seq[n];
    return B('patterns',{html:`What number comes next?<br><span class="read">${shown.join(', ')}, ${BLANK}</span>`,say:`What number comes next? ${shown.join(', ')}`,choices:numOpts(ans,0,100,[1,-1,2,-2,3,-3,5,-5]),ans,hint:'Look at how much the numbers change each time.',explain:`${rule} So after ${shown[n-1]} comes <b>${ans}</b>.`,expSay:`${rule} After ${shown[n-1]} comes ${ans}.`});
  }
  const cols=shuffle(PAL),shs=shuffle(['circle','square','triangle','diamond']);
  const C=(i)=>cols[i],S2=(i)=>shs[i];
  let unit,attr,names,vals;
  if(L===0){unit=[0,1];attr='color'}
  else if(L===1){unit=[0,1];attr='shape'}
  else if(L===2){unit=pick([[0,0,1],[0,1,1]]);attr=Math.random()<.5?'color':'shape'}
  else{unit=pick([[0,1,2],[0,0,1],[0,1,1]]);attr=Math.random()<.5?'color':'shape'}
  if(L===5&&attr==='color'&&Math.random()<.5)attr='shape';
  const len=unit.length,n=len*2+rnd(0,len-1),mk=i=>attr==='color'?['circle',C(unit[i%len])[1]]:[S2(unit[i%len]),'#3fa9f5'];
  const items=[];for(let i=0;i<n;i++)items.push(mk(i));
  const ansIdx=unit[n%len],ans=attr==='color'?C(ansIdx)[0]:S2(ansIdx);
  const pool=attr==='color'?PAL.map(x=>x[0]):['circle','square','triangle','diamond'];
  return B('patterns',{html:`What comes next in the pattern?`,say:`What comes next in the pattern?`,visual:patSvg(items,true),choices:choose(ans,pool.filter(x=>x!==ans),L<2?3:4),ans,hint:'Say the pattern out loud and see when it starts to repeat.',explain:`The pattern repeats: ${unit.map(u=>attr==='color'?C(u)[0]:S2(u)).join(', ')}. So the next one is <b>${ans}</b>.`,expSay:`The pattern repeats ${unit.map(u=>attr==='color'?C(u)[0]:S2(u)).join(', ')}. The next one is ${ans}.`,timeMul:1.3});
};

/* ---------- READING word lists ---------- */
const START={b:['ball','bed','bus','bat','box'],d:['dog','duck','door','dig','doll'],f:['fish','fan','fox','fork','farm'],g:['goat','gift','game','girl','gum'],h:['hat','hen','hill','horse','home'],j:['jam','jet','jump','jar','juice'],l:['lamp','leaf','log','lion','leg'],m:['moon','milk','mop','mouse','map'],n:['nest','net','nut','nose','nine'],p:['pig','pen','pot','pan','pie'],r:['rat','ring','rain','rug','road'],s:['sun','sock','sit','seal','soup'],t:['top','tent','toy','tiger','tub'],w:['web','wet','worm','wing','wind'],z:['zip','zoo','zebra','zero','zigzag']};
const STARTK={c:['cat','cup','cow','cap','cake'],k:['kite','king','kid','key','kick']};
const DGS={sh:['ship','shell','shop','shed','sheep','shirt'],ch:['chip','chin','chair','cheese','chick','chest'],th:['thin','thumb','three','think','thank','thick']};
const DGE={sh:['fish','dish','wish','brush','splash','crash'],ch:['much','such','rich','lunch','beach','peach'],th:['bath','path','math','moth','teeth','tooth']};
const ENDS={t:['cat','hat','net','pot','bit','kit'],n:['sun','pan','ten','win','run','fan'],g:['dog','pig','bag','log','bug','rug'],p:['cup','map','top','hop','nap','lip'],d:['bed','red','sad','mud','kid','lid']};
G.phonics=L=>{
  const startKeys=Object.keys(START).concat(['c','k']);const S1=Object.assign({},START,STARTK);
  const pickOther=(groups,not,n)=>{const ks=shuffle(Object.keys(groups).filter(k=>k!==not));return ks.slice(0,n).map(k=>pick(groups[k]))};
  if(L<=1){
    const letters=L===0?['b','d','f','h','m','p','s','t']:Object.keys(START);
    const k=pick(letters),w=shuffle(START[k]),ex=w[0],ans=w[1];
    const others=pickOther(START,k,4);
    return B('phonics',{html:`Which word starts with the same sound as <b>${ex}</b>?`,say:`Which word starts with the same sound as ${ex}?`,choices:choose(ans,others,L===0?3:4),ans,hint:`${ex} starts with the letter ${k.toUpperCase()}.`,explain:`<b>${ex}</b> and <b>${ans}</b> both start with the letter <b>${k}</b>. They begin with the same sound!`,expSay:`${ex} and ${ans} both start with the same sound, ${k}.`});
  }
  if(L<=3){
    const k=pick(Object.keys(DGS)),w=shuffle(DGS[k]),ex=w[0],ans=w[1];
    const easy=pickOther(START,'',3),hard=[pick(START.s),pick(STARTK.c),pick(START.t)].filter(x=>!DGS[k].includes(x));
    return B('phonics',{html:`Which word starts with <b>${k}</b>, like <b>${ex}</b>?`,say:`Which word starts with the same sound as ${ex}?`,choices:choose(ans,L===2?easy:hard.concat(easy),4),ans,hint:`Say ${ex} slowly. Listen to the first sound.`,explain:`The letters <b>${k}</b> work together to make one sound. <b>${ans}</b> starts with <b>${k}</b>, just like ${ex}.`,expSay:`The letters ${k.split('').join(' ')} make one sound together. ${ans} starts with ${k}, like ${ex}.`});
  }
  if(L===4){
    const k=pick(Object.keys(ENDS)),w=shuffle(ENDS[k]),ex=w[0],ans=w[1];
    const others=pickOther(ENDS,k,3).map(x=>x);
    return B('phonics',{html:`Which word <b>ends</b> with the same sound as <b>${ex}</b>?`,say:`Which word ends with the same sound as ${ex}?`,choices:choose(ans,others,4),ans,hint:`Say the word and listen to the last sound.`,explain:`<b>${ex}</b> and <b>${ans}</b> both end with the sound <b>${k}</b>.`,expSay:`${ex} and ${ans} both end with the same sound, ${k}.`});
  }
  const begin=Math.random()<.4,src=begin?DGS:DGE,k=pick(Object.keys(src)),w=shuffle(src[k]),ans=w[0];
  const others=begin?[pick(START.s),pick(STARTK.c),pick(START.t),pick(START.w)]:Object.keys(ENDS).map(x=>pick(ENDS[x]));
  return B('phonics',{html:`Which word ${begin?'begins':'<b>ends</b>'} with <b>${k}</b>?`,say:`Which word ${begin?'begins':'ends'} with the letters ${k.split('').join(' ')}?`,choices:choose(ans,others,4),ans,hint:`Look at the ${begin?'first':'last'} two letters.`,explain:`<b>${ans}</b> ${begin?'begins':'ends'} with <b>${k}</b>. The two letters make one sound.`,expSay:`${ans} ${begin?'begins':'ends'} with ${k.split('').join(' ')}.`});
};
const SIGHT=[
 ['the','and','you','can','see','look','like','is','it','to','go','we','my','he','she','me','in','on','at','up'],
 ['said','was','are','have','they','with','for','his','her','but','not','all','were','into','this','that'],
 ['what','when','where','there','then','from','come','some','want','put','give','one','two','who','how','too'],
 ['would','could','should','because','friend','again','their','about','before','every','other','people'],
 ['enough','through','thought','together','always','another','beautiful','different','country','against']
];
G.sightwords=L=>{
  const lv=Math.min(L,4),tl=Math.random()<.35&&lv>0?rnd(0,lv-1):lv,w=pick(SIGHT[tl]);
  const pool=[].concat(...SIGHT.slice(0,Math.min(4,tl+1)+1)).filter(x=>x!==w);
  const score=x=>(x[0]===w[0]?2:0)+(x.length===w.length?1.2:0)+(Math.abs(x.length-w.length)<=1?.6:0)+Math.random();
  const others=pool.sort((a,b)=>score(b)-score(a)).slice(0,3);
  return B('sightwords',{html:`Which word says <b>“${w}”</b>?`,say:`Find the word. ${w}.`,choices:choose(w,others,L<2?3:4),ans:w,hint:`It starts with the letter ${w[0].toUpperCase()}.`,explain:`This word is <b>${w}</b>. Spell it out: ${w.split('').join(' - ')}. Tap it to hear it again.`,expSay:`This word is ${w}. It is spelled ${w.split('').join(', ')}.`});
};
G.blanks=L=>{
  const BL=dat('BLANKS',[['I wear a ___ on my head.','hat','cup','fish'],['We sleep in a ___.','bed','tree','shoe'],['The cow says ___.','moo','quack','meow']]);
  const lst=L<=1?BL.slice().sort((a,b)=>a[0].length-b[0].length).slice(0,Math.max(3,Math.ceil(BL.length*.6))):BL;
  const b=pick(lst),full=b[0].replace('___',b[1]);
  return B('blanks',{html:`<span class="read">${esc(b[0].replace('___','_____'))}</span><br><small>Which word fits?</small>`,say:b[0].replace('___','blank')+'. Which word fits?',choices:shuffle(b.slice(1)),ans:b[1],hint:'Read the sentence with each word. Which one makes sense?',explain:`“${esc(full)}” <b>${esc(b[1])}</b> makes the sentence make sense.`,expSay:full});
};
const rimeOf=w=>w.slice(-2);
G.rhyme=L=>{
  const R=dat('RHY',[['cat','hat'],['dog','log'],['sun','run'],['cake','lake']]);
  const p=pick(R),dir=Math.random()<.5,t=dir?p[0]:p[1],ans=dir?p[1]:p[0];
  const bad=[].concat(...R.filter(x=>x!==p)).filter(x=>x!==t&&x!==ans&&rimeOf(x)!==rimeOf(t)&&rimeOf(x)!==rimeOf(ans));
  const ds=L>=3?bad.sort((a,b)=>(a[0]===t[0]?-1:0)-(b[0]===t[0]?-1:0)||Math.random()-.5):bad;
  return B('rhyme',{html:`Which word rhymes with <b class="read">${t}</b>?`,say:`Which word rhymes with ${t}?`,choices:choose(ans,ds,L<2?3:4),ans,hint:`Say ${t} and listen to how it ends.`,explain:`<b>${t}</b> and <b>${ans}</b> rhyme. They end with the same sound.`,expSay:`${t} and ${ans} rhyme. They end with the same sound.`});
};
G.opposites=L=>{
  const O=dat('OPP',[['hot','cold'],['big','small'],['up','down'],['happy','sad']]);
  const p=pick(O),dir=Math.random()<.5,t=dir?p[0]:p[1],ans=dir?p[1]:p[0];
  const others=[].concat(...O.filter(x=>x!==p)).filter(x=>x!==t&&x!==ans);
  return B('opposites',{html:`What is the opposite of <b class="read">${t}</b>?`,say:`What is the opposite of ${t}?`,choices:choose(ans,others,L<2?3:4),ans,hint:'Opposites are as different as can be.',explain:`The opposite of <b>${t}</b> is <b>${ans}</b>.`,expSay:`The opposite of ${t} is ${ans}.`});
};
G.spelling=L=>{
  const SP=dat('SPELL',[['friend','frend','freind','My best friend is kind.'],['said','sed','siad','"Hello," said the wizard.']]);
  const p=pick(SP),sent=p[3].replace(new RegExp('\\b'+p[0]+'\\b','i'),'_____');
  return B('spelling',{html:`Which spelling is right?<br><span class="read">${esc(sent)}</span>`,say:`Which spelling is right? ${p[3].replace(new RegExp('\\b'+p[0]+'\\b','i'),'blank')}`,choices:shuffle(p.slice(0,3)),ans:p[0],hint:'Say the word slowly, then check each spelling.',explain:`It is spelled <b>${p[0].split('').join(' - ')}</b>. Tricky words get easier each time you see them!`,expSay:`${p[0]} is spelled ${p[0].split('').join(', ')}.`,timeMul:1.2});
};
G.story=L=>{
  const ST=dat('STORIES',[{t:'Sam has a red kite. He takes it to the park. The wind is strong.',q:[['What color is Sam\'s kite?','red','blue','green'],['Where does Sam go?','the park','the shop','the beach']]}]);
  const len=s=>s.t.split(' ').length;
  const sorted=ST.slice().sort((a,b)=>len(a)-len(b));
  const pool=L<=1?sorted.slice(0,Math.max(3,Math.ceil(sorted.length*.5))):L<=3?sorted.slice(0,Math.max(3,Math.ceil(sorted.length*.8))):sorted;
  const st=pick(pool),qq=st.q[L<2?0:rnd(0,st.q.length-1)];
  const words=st.t.split(' ').map(w=>`<span class="w" data-w="${esc(w.replace(/[^A-Za-z']/g,''))}">${esc(w)}</span>`).join(' ');
  return B('story',{sub:'story',story:`<p class="story">${words}</p>`,html:esc(qq[0]),say:st.t+' ... '+qq[0],choices:shuffle(qq.slice(1)),ans:qq[1],hint:'Look back at the story for the answer.',explain:`The answer is <b>${esc(qq[1])}</b>. Look in the story to find it. Tap the story words to hear them again.`,expSay:`The answer is ${qq[1]}. Look in the story to find it.`,timeMul:1});
};
const SENT=[
 [['I see a cat.','The dog can run.','We like to play.','The sun is hot.','I have a red hat.','Mom has a big bag.','He can hop up.'],0],
 [['The frog sat on a log.','My dad can fix the car.','We went to the park today.','The bird sings a song.','She likes to read books.','Can you see the moon?'],2],
 [['The little bird sang in the tall tree.','We will eat lunch at the picnic table.','My friend and I made a snowman.','Do you want to play with me?','The wizard waved his magic wand.'],4]
];
G.sentence=L=>{
  const pool=L<=1?SENT[0][0]:L<=3?SENT[0][0].concat(SENT[1][0]):SENT[1][0].concat(SENT[2][0]);
  const s=pick(L>=5?SENT[2][0]:pool),punc=s.slice(-1),toks=s.slice(0,-1).split(' ').map((w,i)=>i===0&&w!=='I'?w.toLowerCase():w);
  const norm=x=>x.toLowerCase();
  const seen=new Set([norm(toks.join(' '))]),bad=[];let g=0;
  while(bad.length<(L<2?2:3)&&g++<200){const t=shuffle(toks);let j=t.join(' ');if(!seen.has(norm(j))){seen.add(norm(j));let o=t.slice();if(o[0]!=='I')o[0]=o[0][0].toUpperCase()+o[0].slice(1);bad.push(o.join(' ')+punc)}}
  return B('sentence',{html:`Which sentence is in the <b>right order</b>?`,say:`Which sentence is in the right order?`,choices:choose(s,bad,L<2?3:4),ans:s,hint:'A sentence starts with a capital letter and tells a whole idea.',explain:`<b>${esc(s)}</b> makes sense. It starts with a capital letter, the words are in order, and it ends with a "${punc}".`,expSay:`${s} makes sense. The words are in the right order.`,timeMul:1.4});
};
const PUN={
 easy:{'.':['I like my dog','The sun is hot','We play at the park','The cat is soft','I have a red ball'],'?':['Where is my hat','What is your name','Who is at the door','How old are you','When do we eat'],'!':['Wow, that is big','Look out','Hooray, we won','Stop that now','I love this game']},
 hard:{'.':['The wizard has a wand','It is time for bed','We walked home','My brother can swim','She reads every night'],'?':['Can you jump high','Is it raining','Do you like pizza','Are we there yet','Will you help me'],'!':['That was so scary','Watch out for the dragon','Happy birthday to you','What a great day','Come quick']}
};
G.punctuation=L=>{
  const set=L<=1?PUN.easy:L<=3?PUN.easy:PUN.hard;
  const keys=L<=1?['.','?']:['.','?','!'],ans=pick(L>=4?['.','?','!']:keys),s=pick((L>=4&&Math.random()<.6?PUN.hard:set)[ans]);
  const names={'.':'a period (.) ends a telling sentence','?':'a question mark (?) ends an asking sentence','!':'an exclamation mark (!) shows excitement'};
  const why={'.':'This sentence <b>tells</b> something, so it ends with a period <b>.</b>','?':'This sentence <b>asks</b> something, so it ends with a question mark <b>?</b>','!':'This sentence shows a <b>big feeling</b>, so it ends with an exclamation mark <b>!</b>'}[ans];
  return B('punctuation',{html:`Which mark goes at the end?<br><span class="read">${esc(s)}<u>&nbsp;&nbsp;&nbsp;</u></span>`,say:`${s}. Which mark goes at the end of this sentence?`,choices:shuffle(['.','?','!']),ans,hint:'Does it tell, ask, or shout?',explain:`${why}`,expSay:{'.':'This sentence tells something, so it ends with a period.','?':'This sentence asks something, so it ends with a question mark.','!':'This sentence shows a big feeling, so it ends with an exclamation mark.'}[ans],timeMul:1.2});
};
const SYN=[['big','large','huge','giant'],['small','tiny','little'],['happy','glad','joyful'],['fast','quick','speedy'],['sad','unhappy','gloomy'],['begin','start'],['pretty','beautiful','lovely'],['shout','yell','holler'],['smart','clever','bright'],['shut','close'],['rock','stone'],['mad','angry','cross'],['cold','chilly','freezing'],['fix','repair','mend'],['sleepy','tired','drowsy'],['kind','nice','gentle'],['story','tale'],['silly','funny','goofy'],['scared','afraid','frightened'],['easy','simple'],['path','trail'],['talk','speak','chat']];
G.synonyms=L=>{
  const gs=L<=3?SYN.slice(0,12):SYN,g=pick(gs.filter(x=>x.length>=2)),w=shuffle(g),t=w[0],ans=w[1];
  const others=[].concat(...SYN.filter(x=>x!==g));
  return B('synonyms',{html:`Which word means almost the same as <b class="read">${t}</b>?`,say:`Which word means almost the same as ${t}?`,choices:choose(ans,others,L<4?3:4),ans,hint:'Pick the word you could use instead.',explain:`<b>${t}</b> and <b>${ans}</b> mean almost the same thing. You can use either one!`,expSay:`${t} and ${ans} mean almost the same thing.`});
};
const PLU=[
 [0,'cat','cats'],[0,'dog','dogs'],[0,'hat','hats'],[0,'frog','frogs'],[0,'book','books'],[0,'star','stars'],[0,'tree','trees'],
 [1,'box','boxes'],[1,'dish','dishes'],[1,'bus','buses'],[1,'bench','benches'],[1,'dress','dresses'],[1,'fox','foxes'],[1,'wish','wishes'],
 [2,'baby','babies'],[2,'puppy','puppies'],[2,'story','stories'],[2,'fly','flies'],[2,'berry','berries'],[2,'cherry','cherries'],[2,'lady','ladies'],
 [3,'child','children'],[3,'mouse','mice'],[3,'foot','feet'],[3,'tooth','teeth'],[3,'man','men'],[3,'woman','women'],[3,'goose','geese']
];
function pluWrong(s,p,k){
  const c=[s+'s',s+'es',p+'s',s.replace(/y$/,'ies'),s.replace(/y$/,'ys'),s+'ies'];
  if(k===3)c.push(s+'s',s+'ren',p+'s',p+'es');
  if(k===1)c.push(s+'ies',s+'ses');
  return c.filter(x=>x!==p&&x!==s);
}
G.plurals=L=>{
  const maxK=L<=1?0:L===2?1:L===3?2:3;
  const item=pick(PLU.filter(x=>L>=5?true:L===4?x[0]>=2:x[0]<=maxK&&(L<2?true:x[0]>=maxK-1)));
  const [k,s,p]=item,rule=['Most words just add <b>s</b>.','Words that end in x, s, sh or ch add <b>es</b>.','When a word ends in a consonant plus y, change the y to <b>i</b> and add <b>es</b>.','This word is special. Its plural does not follow the usual rule, so you just learn it.'][k];
  return B('plurals',{html:`One <b>${s}</b>, many ... ?`,say:`One ${s}, many what?`,choices:choose(p,pluWrong(s,p,k),L<2?3:4),ans:p,hint:'Plural means more than one.',explain:`More than one ${s} is <b>${p}</b>. ${rule}`,expSay:`More than one ${s} is ${p}.`});
};
const COMP=[['sun','flower'],['rain','bow'],['cup','cake'],['butter','fly'],['star','fish'],['snow','man'],['foot','ball'],['moon','light'],['play','ground'],['tooth','brush'],['pop','corn'],['sail','boat'],['bed','room'],['air','plane'],['back','pack'],['dog','house'],['sea','shell'],['news','paper'],['pan','cake'],['hair','cut'],['fire','fly'],['bath','tub'],['sand','box'],['rain','coat'],['gold','fish'],['bee','hive'],['cow','boy'],['sun','shine'],['water','melon'],['basket','ball'],['lady','bug'],['eye','lash']];
const COMPSET=new Set(COMP.map(x=>x[0]+x[1]).concat(['raincoat','sunshine','football','sunfish','starlight','moonbeam','cupboard','snowball','homework','bedtime','airport','toothpaste','rainfall','sunrise','mailbox','daylight']));
G.compound=L=>{
  const pool=L<=1?COMP.slice(0,16):COMP,p=pick(pool),ans=p[0]+p[1];
  const q=pick(COMP.filter(x=>x!==p)),cand=[p[1]+p[0],p[0]+q[1],q[0]+p[1],p[0]+p[0].slice(-1)+p[1]].filter(x=>!COMPSET.has(x)&&x!==ans);
  if(L>=3&&Math.random()<.4){
    const wrong=COMP.filter(x=>x!==p).map(x=>`${x[0]} + ${x[1]}`);
    return B('compound',{html:`Which two words make <b>${ans}</b>?`,say:`Which two words make the word ${ans}?`,choices:choose(`${p[0]} + ${p[1]}`,[`${p[1]} + ${p[0]}`].filter(x=>!COMPSET.has(p[1]+p[0])).concat(`${p[0]} + ${q[1]}`,`${q[0]} + ${p[1]}`),3),ans:`${p[0]} + ${p[1]}`,explain:`<b>${ans}</b> is made from <b>${p[0]}</b> and <b>${p[1]}</b>.`,expSay:`${ans} is made from ${p[0]} and ${p[1]}.`});
  }
  return B('compound',{html:`<b>${p[0]}</b> + <b>${p[1]}</b> = ?`,say:`${p[0]} plus ${p[1]} makes what word?`,choices:choose(ans,cand,L<2?3:4),ans,hint:'Put the two words side by side.',explain:`<b>${p[0]}</b> + <b>${p[1]}</b> = <b>${ans}</b>. Two small words join to make one new word!`,expSay:`${p[0]} plus ${p[1]} makes ${ans}.`});
};
const SYL=[['cat',1],['dog',1],['sun',1],['fish',1],['frog',1],['tree',1],['moon',1],['apple','ap-ple'],['tiger','ti-ger'],['happy','hap-py'],['rabbit','rab-bit'],['pizza','piz-za'],['window','win-dow'],['monkey','mon-key'],['banana','ba-na-na'],['elephant','el-e-phant'],['umbrella','um-brel-la'],['tomato','to-ma-to'],['butterfly','but-ter-fly'],['dinosaur','di-no-saur'],['watermelon','wa-ter-mel-on'],['caterpillar','cat-er-pil-lar'],['alligator','al-li-ga-tor'],['helicopter','hel-i-cop-ter'],['octopus','oc-to-pus']];
G.syllables=L=>{
  const mx=L<=1?2:L<=3?3:4,items=SYL.map(x=>({w:x[0],p:x[1]===1?x[0]:x[1]})).map(x=>({w:x.w,p:x.p,n:x.p.split('-').length})).filter(x=>x.n<=mx&&(L>=2||x.n<=2));
  const it=pick(L<=1?items.filter(x=>x.n<=2):items),ans=it.n;
  const ch=L<=1?[1,2,3]:[1,2,3,4];
  const names=['','one','two','three','four'];
  return B('syllables',{html:`How many <b>syllables</b> (claps) are in <b class="read">${it.w}</b>?`,say:`How many syllables, or claps, are in the word ${it.w}?`,choices:choose(ans,ch.filter(x=>x!==ans),L<=1?3:4),ans,hint:'Clap once for each beat as you say the word.',explain:`${it.p.replace(/-/g,' - ')}: that is <b>${ans}</b> ${ans===1?'clap':'claps'}. Each beat has a vowel sound.`,expSay:`${it.w.split('').length&&it.p.replace(/-/g,', ')}. That is ${names[ans]} ${ans===1?'clap':'claps'}.`});
};

/* ---------- state, make, result ---------- */
const RECENT=[],RSK=[];let CUR=null;
function init(S,id){
  S.skills=S.skills||{};
  const s=S.skills[id]=S.skills[id]||{lvl:1,run:0,right:0,wrong:0};
  s.lvl=cl(+s.lvl||0,0,5);s.run=+s.run||0;s.right=+s.right||0;s.wrong=+s.wrong||0;return s;
}
function expand(pool){
  if(Array.isArray(pool))return pool.filter(id=>SK[id]);
  if(pool==='math'||pool==='read')return SKILLS.filter(s=>s.subj===pool).map(s=>s.id);
  if(pool==='mix'||!pool)return SKILLS.map(s=>s.id);
  return SK[pool]?[pool]:SKILLS.map(s=>s.id);
}
function choosers(pool,S){
  let ids=expand(pool);
  const generic=!(Array.isArray(pool)||SK[pool]);
  if(generic){const pl=(S&&S.lvl)||1,u=ids.filter(id=>SK[id].unlock<=pl);if(u.length)ids=u}
  const focus=(S&&Array.isArray(S.focus))?S.focus:[];
  return ids.map(id=>{
    const s=init(S,id);let w=1+(5-s.lvl)*.25;
    if(focus.length&&focus.includes(id))w*=4;
    const ri=RSK.lastIndexOf(id);if(ri>=0)w*=ri>=RSK.length-1?.15:.5;
    return [id,w];
  });
}
function wpick(ws){let t=ws.reduce((a,x)=>a+x[1],0),r=Math.random()*t;for(const x of ws){if((r-=x[1])<=0)return x[0]}return ws[ws.length-1][0]}
function make(pool,S){
  S=S||{};CUR=S;
  const ws=choosers(pool,S);
  let q=null;
  for(let t=0;t<14;t++){
    const id=wpick(ws),L=init(S,id).lvl;
    try{q=G[id](L)}catch(e){q=null}
    if(!q)continue;
    const key=id+'|'+q.html+'|'+q.say+'|'+(q.visual?q.visual.length:0);
    if(RECENT.indexOf(key)>=0&&t<13)continue;
    RECENT.push(key);if(RECENT.length>40)RECENT.shift();
    RSK.push(id);if(RSK.length>3)RSK.shift();
    return q;
  }
  return q||G.add10(1);
}
function result(q,ok,S){
  const s=init(S,q.skill),r={levelUp:false,levelDown:false,skill:q.skill};
  if(ok){s.right++;s.run=Math.max(0,s.run)+1;if(s.run>=4&&s.lvl<5){s.lvl++;s.run=0;r.levelUp=true}else if(s.run>=4&&s.lvl>=5)s.run=0}
  else{s.wrong++;s.run=Math.min(0,s.run)-1;if(s.run<=-2&&s.lvl>0){s.lvl--;s.run=0;r.levelDown=true}else if(s.run<=-2)s.run=0}
  return r;
}
const mastery=(S,id)=>{const s=S&&S.skills&&S.skills[id];return s?cl(+s.lvl||0,0,5):0};
const label=id=>SK[id]?SK[id].n:String(id);
WQ.q={SKILLS,make,result,mastery,label,gen:(id,L)=>G[id](L)};
})();
