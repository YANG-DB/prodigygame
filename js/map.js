window.WQ=window.WQ||{};
(function(){
'use strict';
var W=1000,H=625;
var NAMES={academy:'Wizard Academy',arena:'Battle Arena',board:'Quest Board',library:'Library',den:'Pet Den',woods:'Mossy Woods',lake:'Story Lake',caves:'Crystal Caves',peak:'Dragon Peak'};
var DEFSUB={academy:'Shop',arena:'Fight!',board:'Quests',library:'Spellbook',den:'Pets',woods:'Number spells',lake:'Word spells',caves:'Mixed spells',peak:'Boss battle'};
/* nodes: pos of hero feet; lx/ly: label anchor; my: marker y */
var LOC={
 academy:{x:470,y:222,lx:470,ly:228,my:120},
 library:{x:250,y:236,lx:262,ly:244,my:86},
 woods:{x:205,y:362,lx:175,ly:372,my:222},
 den:{x:236,y:476,lx:205,ly:482,my:398},
 board:{x:395,y:458,lx:395,ly:466,my:372},
 arena:{x:555,y:408,lx:555,ly:416,my:306},
 lake:{x:692,y:468,lx:748,ly:514,my:440,mx:700},
 caves:{x:665,y:318,lx:690,ly:336,my:176},
 peak:{x:830,y:268,lx:830,ly:280,my:70}
};
var JUNC={w:[345,288],jc:[470,305],jb:[602,352]};
var EDGES=[
 ['academy','jc',[440,245,500,275]],
 ['library','w',[265,262,300,292]],
 ['w','academy',[375,268,425,232]],
 ['w','jc',[390,304,430,290]],
 ['woods','w',[240,350,300,310]],
 ['woods','den',[165,410,250,420]],
 ['den','board',[290,505,340,440]],
 ['board','jc',[372,400,450,370]],
 ['board','arena',[450,490,515,440]],
 ['arena','jc',[565,360,505,338]],
 ['arena','jb',[562,386,582,372]],
 ['jb','caves',[622,338,642,330]],
 ['caves','peak',[722,336,792,306]],
 ['arena','lake',[595,444,640,470]]
];
function nodePos(id){return LOC[id]?[LOC[id].x,LOC[id].y]:JUNC[id]}

var TOP='M70 330C60 270 130 215 210 190C300 160 380 150 470 140C580 128 700 120 800 140C890 158 945 215 940 285C935 350 900 400 840 440C770 490 700 540 590 552C480 562 360 560 270 530C180 500 85 440 70 330Z';
var HIGH='M600 250C610 190 700 150 790 135C880 125 935 170 935 230C938 290 900 325 850 332C790 338 720 335 660 332C620 328 596 300 600 250Z';
var LAKE='M625 456C630 416 700 402 760 406C830 411 866 436 861 466C856 500 790 516 730 511C670 507 620 492 625 456Z';

function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(x,y,s,inner,extra){return '<g transform="translate('+x+' '+y+') scale('+(s||1)+')"'+(extra||'')+'>'+inner+'</g>'}

/* ---------- CSS ---------- */
var CSS='\
.wqmap-root{position:relative;width:100%;aspect-ratio:16/10;overflow:hidden;border-radius:20px;perspective:1100px;background:#8fd8f0;box-shadow:0 0 0 3px #2b2135,0 10px 26px rgba(15,58,68,.35);user-select:none;-webkit-user-select:none;touch-action:manipulation;--u:1;--rx:0deg;--ry:0deg}\
.wqmap-tilt{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(var(--rx)) rotateY(var(--ry));transition:transform .25s ease-out;will-change:transform}\
.wqmap-layer{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}\
.wqmap-bg{inset:-6%;width:112%;height:112%;transform:translateZ(-90px) scale(1.12)}\
.wqmap-fg{transform:translateZ(0)}\
.wqmap-ui{position:absolute;inset:0;transform:translateZ(26px);pointer-events:none}\
.wqmap-hero{position:absolute;pointer-events:none;transform:translate(-50%,-95%);z-index:3;filter:drop-shadow(0 2px 0 rgba(43,33,53,.25))}\
.wqmap-hero-in{width:100%;transform-origin:50% 100%}\
.wqmap-hero-in>svg{display:block;width:100%;height:auto;overflow:visible}\
.wqmap-walking .wqmap-hero-in{animation:wqmap-step .3s ease-in-out infinite}\
.wqmap-hshadow{position:absolute;pointer-events:none;transform:translate(-50%,-50%);background:radial-gradient(closest-side,rgba(20,30,50,.45),rgba(20,30,50,0));border-radius:50%;z-index:2}\
.wqmap-loc{position:absolute;pointer-events:auto;transform:translate(-50%,0);font-family:Fredoka,"Baloo 2","Trebuchet MS",system-ui,sans-serif;font-weight:600;font-size:max(10.5px,calc(var(--u)*16px));padding:.26em .8em .3em;border:0;border-radius:999px;background:linear-gradient(#fffef6,#ffe9b0);color:#2b2135;box-shadow:0 0 0 2.5px #2b2135,0 .22em 0 2.5px #2b2135,0 .5em .8em rgba(10,20,40,.3);cursor:pointer;display:flex;flex-direction:column;align-items:center;line-height:1.08;white-space:nowrap;text-align:center;z-index:5;transition:transform .12s,filter .12s;-webkit-tap-highlight-color:transparent}\
.wqmap-loc::after{content:"";position:absolute;inset:-9px -6px}\
.wqmap-loc:hover,.wqmap-loc:focus-visible{transform:translate(-50%,-3px) scale(1.07);filter:brightness(1.05);outline:none}\
.wqmap-loc:active{transform:translate(-50%,1px) scale(.97)}\
.wqmap-loc small{font-size:.66em;font-weight:500;color:#6a4f7a;margin-top:.05em}\
.wqmap-loc svg{width:.9em;height:.9em;margin-right:.3em;vertical-align:-.1em}\
.wqmap-narrow .wqmap-loc small{display:none}\
.wqmap-narrow .wqmap-loc{padding:.18em .55em .24em;font-size:max(8.5px,calc(var(--u)*16px));box-shadow:0 0 0 1.5px #2b2135,0 .18em 0 1.5px #2b2135,0 .4em .6em rgba(10,20,40,.3)}\
.wqmap-locked{background:linear-gradient(#e9e5f2,#b9b2cc);color:#5d5670;filter:saturate(.6)}\
.wqmap-locked small{color:#6d6585}\
.wqmap-badge{position:absolute;top:-.7em;right:-.6em;min-width:1.5em;height:1.5em;padding:0 .3em;box-sizing:border-box;border-radius:99px;background:#ff3b3b;color:#fff;font-size:.78em;font-weight:700;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 2px #fff,0 0 0 3.5px #2b2135;animation:wqmap-pop 1.6s ease-in-out infinite}\
.wqmap-mk{position:absolute;pointer-events:auto;transform:translate(-50%,-100%);width:max(26px,calc(var(--u)*40px));height:max(26px,calc(var(--u)*40px));border-radius:50% 50% 50% 8%;border:0;background:radial-gradient(circle at 35% 30%,#fff7a8,#ffc93c 65%,#f19a1a);box-shadow:0 0 0 2.5px #2b2135,0 5px 10px rgba(0,0,0,.3);font-family:"Dela Gothic One",Fredoka,system-ui,sans-serif;font-size:max(15px,calc(var(--u)*24px));color:#2b2135;cursor:pointer;z-index:6;animation:wqmap-bounce 1s cubic-bezier(.3,0,.4,1) infinite;padding:0;line-height:1}\
.wqmap-mk::after{content:"";position:absolute;inset:-8px}\
.wqmap-mk:hover{filter:brightness(1.1)}\
@keyframes wqmap-bounce{0%,100%{margin-top:0}45%{margin-top:calc(var(--u)*-16px - 3px)}}\
@keyframes wqmap-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}\
@keyframes wqmap-step{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-6%) rotate(2deg)}}\
.wqmap-svg .k{stroke:#2b2135;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}\
.wqmap-svg .k2{stroke:#2b2135;stroke-width:1;stroke-linejoin:round;stroke-linecap:round}\
.wqmap-svg .fb{transform-box:fill-box}\
.wqmap-wave{animation:wqmap-wave 5s ease-in-out infinite;transform-box:fill-box}\
@keyframes wqmap-wave{0%,100%{transform:translateX(-12px);opacity:.15}50%{transform:translateX(12px);opacity:.85}}\
.wqmap-foam{animation:wqmap-foam 4s ease-in-out infinite}\
@keyframes wqmap-foam{0%,100%{opacity:.55;stroke-width:6}50%{opacity:1;stroke-width:9}}\
.wqmap-foam2{stroke-dasharray:14 22;animation:wqmap-dash 6s linear infinite}\
@keyframes wqmap-dash{to{stroke-dashoffset:-144}}\
.wqmap-spark{transform-box:fill-box;transform-origin:center;animation:wqmap-spark 2.4s ease-in-out infinite}\
@keyframes wqmap-spark{0%,100%{transform:scale(0) rotate(0);opacity:0}50%{transform:scale(1) rotate(45deg);opacity:1}}\
.wqmap-cloud{animation:wqmap-cloud 90s linear infinite}\
@keyframes wqmap-cloud{from{transform:translateX(-300px)}to{transform:translateX(1250px)}}\
.wqmap-bird{animation:wqmap-bird 26s linear infinite}\
@keyframes wqmap-bird{from{transform:translate(-80px,0)}50%{transform:translate(520px,-26px)}to{transform:translate(1120px,10px)}}\
.wqmap-flap{transform-box:fill-box;transform-origin:50% 100%;animation:wqmap-flap .45s ease-in-out infinite alternate}\
@keyframes wqmap-flap{from{transform:scaleY(1)}to{transform:scaleY(-.55)}}\
.wqmap-spin{transform-box:fill-box;transform-origin:center;animation:wqmap-spin 8s linear infinite}\
@keyframes wqmap-spin{to{transform:rotate(360deg)}}\
.wqmap-flag{transform-box:fill-box;transform-origin:0 50%;animation:wqmap-flag 1.4s ease-in-out infinite alternate}\
@keyframes wqmap-flag{from{transform:skewY(-9deg) scaleX(1)}to{transform:skewY(9deg) scaleX(.82)}}\
.wqmap-smoke{transform-box:fill-box;transform-origin:center;animation:wqmap-smoke 5s ease-out infinite;opacity:0}\
@keyframes wqmap-smoke{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.85}100%{transform:translate(14px,-78px) scale(2.6);opacity:0}}\
.wqmap-pulse{animation:wqmap-pulse 2.6s ease-in-out infinite}\
@keyframes wqmap-pulse{0%,100%{opacity:.35}50%{opacity:1}}\
.wqmap-fall{stroke-dasharray:10 8;animation:wqmap-fall .55s linear infinite}\
@keyframes wqmap-fall{to{stroke-dashoffset:-18}}\
.wqmap-mist{transform-box:fill-box;transform-origin:center;animation:wqmap-mist 2.4s ease-in-out infinite}\
@keyframes wqmap-mist{0%,100%{transform:scale(.8);opacity:.5}50%{transform:scale(1.3);opacity:.85}}\
.wqmap-fly{transform-box:fill-box;animation:wqmap-fly 7s ease-in-out infinite}\
@keyframes wqmap-fly{0%,100%{transform:translate(0,0);opacity:.2}25%{opacity:1}50%{transform:translate(14px,-12px);opacity:.3}75%{transform:translate(-8px,-20px);opacity:1}}\
.wqmap-paper{transform-box:fill-box;transform-origin:50% 0;animation:wqmap-paper 1.8s ease-in-out infinite alternate}\
@keyframes wqmap-paper{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}\
.wqmap-bob{animation:wqmap-bobk 3.2s ease-in-out infinite}\
@keyframes wqmap-bobk{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}\
.wqmap-wing{transform-box:fill-box;transform-origin:50% 100%;animation:wqmap-flap .35s ease-in-out infinite alternate}\
.wqmap-flipper{animation:wqmap-flip 16s steps(1) infinite}\
@keyframes wqmap-flip{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}}\
.wqmap-rm *,.wqmap-rm *::before,.wqmap-rm *::after{animation:none!important;transition:none!important}\
@media (prefers-reduced-motion:reduce){.wqmap-root *{animation:none!important;transition:none!important}.wqmap-tilt{transition:none}}\
';
function injectCSS(){if(document.getElementById('wq-map-css'))return;var s=document.createElement('style');s.id='wq-map-css';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- defs ---------- */
function lg(id,stops,x1,y1,x2,y2,units){return '<linearGradient id="wqm-'+id+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"'+(units?' gradientUnits="userSpaceOnUse"':'')+'>'+stops.map(function(s,i){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!=null?' stop-opacity="'+s[2]+'"':'')+'/>'}).join('')+'</linearGradient>'}
function rg(id,stops){return '<radialGradient id="wqm-'+id+'">'+stops.map(function(s){return '<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!=null?' stop-opacity="'+s[2]+'"':'')+'/>'}).join('')+'</radialGradient>'}
function lighting(id,freq,oct,seed,scale,az,el,box){
 return '<filter id="wqm-'+id+'" '+(box||'x="-4%" y="-4%" width="108%" height="108%"')+'><feTurbulence type="fractalNoise" baseFrequency="'+freq+'" numOctaves="'+oct+'" seed="'+seed+'" result="t"/><feDiffuseLighting in="t" surfaceScale="'+scale+'" diffuseConstant="1.1" lighting-color="#fff" result="l"><feDistantLight azimuth="'+az+'" elevation="'+el+'"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="in" result="lc"/><feBlend in="SourceGraphic" in2="lc" mode="multiply"/></filter>'}
function defs(){
 return '<defs>'+
 lg('sky',[[0,'#4fb9f0'],[.55,'#a9e3ff'],[1,'#fff0cf']],0,0,0,1)+
 lg('sea',[[0,'#9cf0ee'],[.25,'#4cc3e3'],[.7,'#1f8cc4'],[1,'#13609c']],0,0,0,1)+
 lg('grass',[[0,'#b4ee7a'],[.45,'#6cc65a'],[1,'#3f9a4c']],240,130,760,560,1)+
 lg('high',[[0,'#c6e881'],[.5,'#86c466'],[1,'#58a050']],600,130,930,330,1)+
 lg('stone',[[0,'#fbf2dc'],[.55,'#e6d6b6'],[1,'#b6a284']],0,0,1,0)+
 lg('roof',[[0,'#ff8f6a'],[.6,'#ff5a38'],[1,'#c73a22']],0,0,1,0)+
 lg('roofB',[[0,'#87dcff'],[.6,'#3aa0d8'],[1,'#256aa8']],0,0,1,0)+
 lg('roofP',[[0,'#b79bff'],[.6,'#7c5ad6'],[1,'#523a9c']],0,0,1,0)+
 lg('wood',[[0,'#c99458'],[1,'#86532b']],0,0,0,1)+
 lg('pine',[[0,'#78d77c'],[.55,'#3fa356'],[1,'#256f3f']],0,0,1,0)+
 lg('hill',[[0,'#9e8ce0'],[.5,'#6b58b8'],[1,'#41327f']],0,0,1,0)+
 lg('vol',[[0,'#b06c52'],[.55,'#7a4638'],[1,'#3d2229']],0,0,1,0)+
 lg('cap',[[0,'#ff8a73'],[.6,'#e9402f'],[1,'#b02330']],0,0,1,0)+
 lg('capP',[[0,'#d9a6ff'],[.6,'#a15be0'],[1,'#6b2fa8']],0,0,1,0)+
 lg('capB',[[0,'#9ee4ff'],[.6,'#44a8e8'],[1,'#2a62b8']],0,0,1,0)+
 lg('lava',[[0,'#fff08a'],[.5,'#ff9a2a'],[1,'#ff4a1c']],0,0,0,1)+
 lg('lakeG',[[0,'#8ff4f0'],[.5,'#40b9e4'],[1,'#1c82c0']],0,0,0,1)+
 lg('side',[[0,'#8a6244'],[1,'#3a2a36']],0,0,0,1)+
 lg('fallG',[[0,'#e8fbff'],[1,'#9fe0ff']],0,0,0,1)+
 rg('sun',[[0,'#fff6b0',1],[.35,'#ffe680',.7],[1,'#ffe680',0]])+
 rg('glowO',[[0,'#ffd34d',.95],[.5,'#ff7a2a',.5],[1,'#ff5a1f',0]])+
 rg('glowC',[[0,'#e9b8ff',.95],[.5,'#9d7bff',.5],[1,'#7a5aff',0]])+
 rg('glowY',[[0,'#fff3a0',.9],[1,'#ffd34d',0]])+
 rg('cave',[[0,'#7a4bd0'],[.6,'#2a1650'],[1,'#12082a']])+
 rg('vig',[[.6,'#0a3a6a',0],[1,'#0a3a6a',.2]])+
 lighting('rock','.05 .08',3,4,2.6,235,55)+
 lighting('rockBig','.03 .045',3,9,3.4,235,50,'x="-2%" y="-2%" width="104%" height="104%"')+
 '<filter id="wqm-grass" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".016" numOctaves="3" seed="8" result="m"/><feColorMatrix in="m" type="matrix" values="0 0 0 0 .12  0 0 0 0 .36  0 0 0 0 .2  4.6 0 0 0 -1.9" result="mc"/><feTurbulence type="fractalNoise" baseFrequency=".85 .5" numOctaves="2" seed="2" result="g"/><feDiffuseLighting in="g" surfaceScale="1.5" diffuseConstant="1.1" lighting-color="#fff" result="gl"><feDistantLight azimuth="225" elevation="60"/></feDiffuseLighting><feComposite in="gl" in2="SourceGraphic" operator="in" result="glc"/><feBlend in="SourceGraphic" in2="glc" mode="multiply" result="b"/><feComposite in="mc" in2="SourceGraphic" operator="in" result="mcc"/><feMerge><feMergeNode in="b"/><feMergeNode in="mcc"/></feMerge></filter>'+
 '<filter id="wqm-sand" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="5" result="g"/><feDiffuseLighting in="g" surfaceScale="1.1" diffuseConstant="1.15" lighting-color="#fff"><feDistantLight azimuth="225" elevation="62"/></feDiffuseLighting><feComposite in2="SourceGraphic" operator="in" result="lc"/><feBlend in="SourceGraphic" in2="lc" mode="multiply"/></filter>'+
 '<filter id="wqm-wob" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".02 .03" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="12" xChannelSelector="R" yChannelSelector="G"/></filter>'+
 '<filter id="wqm-seaTex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .05" numOctaves="3" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3.2 -1.5"/></filter>'+
 '<filter id="wqm-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="2" dy="6" stdDeviation="4" flood-color="#10304a" flood-opacity=".38"/></filter>'+
 '<filter id="wqm-blur4"><feGaussianBlur stdDeviation="4"/></filter>'+
 '<filter id="wqm-blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>'+
 '<filter id="wqm-blur2"><feGaussianBlur stdDeviation="2"/></filter>'+
 '<clipPath id="wqm-isl"><path d="'+TOP+'"/></clipPath>'+
 '</defs>'}

/* ---------- sprites ---------- */
function tree(x,y,s,v){
 if(v===1)return T(x,y,s,'<ellipse cx="3" cy="2" rx="17" ry="5" fill="#154a2c" opacity=".35"/><path class="k" d="M-3 1L-3 -12L3 -12L3 1Z" fill="#7a4a2b"/><path class="k" d="M-19 -8L0 -36L19 -8Z" fill="url(#wqm-pine)"/><path class="k" d="M-15 -24L0 -52L15 -24Z" fill="url(#wqm-pine)"/><path class="k" d="M-10 -40L0 -66L10 -40Z" fill="url(#wqm-pine)"/><path d="M-3 -58L-1 -50M-8 -30L-5 -22M-11 -14L-8 -10" stroke="#c8ffb4" stroke-width="2" stroke-linecap="round" opacity=".8"/>');
 var a=v===2?['#2f8a46','#43a655','#7fd97c']:['#3f9e50','#5cbc5e','#a4f08a'];
 return T(x,y,s,'<ellipse cx="4" cy="2" rx="19" ry="6" fill="#154a2c" opacity=".35"/><path class="k" d="M-4 1L-3 -20L3 -20L4 1Z" fill="#8a5630"/><circle class="k" cx="-9" cy="-26" r="14" fill="'+a[0]+'"/><circle class="k" cx="10" cy="-27" r="15" fill="'+a[0]+'"/><circle class="k" cx="0" cy="-40" r="18" fill="'+a[1]+'"/><path d="M-12 -46Q-6 -54 4 -52" stroke="'+a[2]+'" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="-8" cy="-30" r="3" fill="'+a[2]+'" opacity=".6"/>')}
function shroom(x,y,s,cap){
 var c={r:'cap',p:'capP',b:'capB'}[cap]||'cap';
 return T(x,y,s,'<ellipse cx="3" cy="2" rx="16" ry="5" fill="#1f3a25" opacity=".35"/><path class="k" d="M-6 1Q-8 -14 -5 -22L6 -22Q9 -14 7 1Z" fill="#fff3da"/><path d="M2 -20Q4 -12 3 0L7 1Q9 -14 6 -22Z" fill="#e7cfa4" opacity=".7"/><path class="k" d="M-28 -20Q-26 -52 0 -54Q26 -52 28 -20Q0 -14 -28 -20Z" fill="url(#wqm-'+c+')"/><ellipse cx="-8" cy="-42" rx="8" ry="4" fill="#fff" opacity=".45" transform="rotate(-20 -8 -42)"/><circle cx="-14" cy="-30" r="4" fill="#fff8e6"/><circle cx="8" cy="-40" r="4.5" fill="#fff8e6"/><circle cx="14" cy="-27" r="3" fill="#fff8e6"/><circle cx="-2" cy="-24" r="2.4" fill="#fff8e6"/>')}
function flower(x,y,c){return '<g transform="translate('+x+' '+y+')"><circle r="3.4" fill="'+c+'" stroke="#2b2135" stroke-width=".7"/><circle r="1.3" fill="#fff2a0"/></g>'}
function tuft(x,y){return '<path d="M'+x+' '+y+'l-3 -7m3 7l1 -9m-1 9l4 -6" stroke="#2e7d3e" stroke-width="1.6" stroke-linecap="round" fill="none"/>'}
function rock(x,y,s,c){return T(x,y,s||1,'<ellipse cx="2" cy="2" rx="14" ry="4" fill="#1b3a2a" opacity=".3"/><path class="k" d="M-12 0L-9 -9L-2 -13L8 -10L13 0Z" fill="'+(c||'#b9b3c4')+'"/><path d="M-2 -13L8 -10L13 0L3 0Z" fill="#000" opacity=".15"/>')}

function academy(L,V){
 var tower=function(x,roof,flagC){return '<rect class="k" x="'+(x-14)+'" y="-96" width="28" height="96" fill="url(#wqm-stone)"/><path d="M'+(x+4)+' -96h10v96h-10z" fill="#4a3a7a" opacity=".16"/><path class="k" d="M'+(x-20)+' -92L'+x+' -146L'+(x+20)+' -92Z" fill="url(#wqm-'+roof+')"/><path class="k" d="M'+(x-5)+' -64v-14q5 -8 10 0v14z" fill="#ffd85a"/>'};
 L.push(T(470,212,1.12,
 '<ellipse cx="10" cy="5" rx="104" ry="15" fill="#10304a" opacity=".32"/>'+
 '<g filter="url(#wqm-rock)"><rect class="k" x="-66" y="-62" width="132" height="62" fill="url(#wqm-stone)"/><rect class="k" x="-28" y="-116" width="56" height="58" fill="url(#wqm-stone)"/></g>'+
 '<path d="M30 -116h-4v58h-0v-0z" fill="none"/><rect x="12" y="-114" width="14" height="112" fill="#4a3a7a" opacity=".14"/><rect x="44" y="-60" width="20" height="58" fill="#4a3a7a" opacity=".12"/>'+
 [-60,-44,-28,28,44,60].map(function(x){return '<rect class="k2" x="'+(x-6)+'" y="-70" width="12" height="9" fill="#f1e4c8"/>'}).join('')+
 '<g filter="url(#wqm-rock)">'+tower(-82,'roofB')+tower(82,'roofP')+'</g>'+
 '<path class="k" d="M-38 -112L0 -170L38 -112Z" fill="url(#wqm-roof)"/><path d="M0 -170L38 -112L22 -112Z" fill="#7a1c18" opacity=".25"/>'+
 '<path class="k" d="M-16 0V-28Q0 -48 16 -28V0Z" fill="#6b3f22"/><path d="M0 -42V0M-16 -20H16" stroke="#3b2214" stroke-width="1.5"/><path class="k" d="M-6 -86v-16q6 -9 12 0v16z" fill="#ffd85a"/><circle class="k" cx="0" cy="-70" r="6" fill="#7fd0ec"/>'+
 '<path class="k" d="M0 -140l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z" fill="#ffe14d" transform="translate(0 4) scale(.8)"/>'));
 /* flags (live) */
 var fl=function(x,y,c,d){return '<line x1="'+x+'" y1="'+y+'" x2="'+x+'" y2="'+(y-30)+'" stroke="#2b2135" stroke-width="2"/><path class="k wqmap-flag" style="animation-delay:'+d+'s" d="M'+x+' '+(y-30)+'l24 6 -24 8z" fill="'+c+'"/>'};
 V.push(T(470,212,1.12,fl(0,-170,'#ffc93c',0)+fl(-82,-146,'#ff6b4a',.3)+fl(82,-146,'#4fc3e8',.6)));
 V.push('<g class="wqmap-pulse"><circle cx="470" cy="150" r="3" fill="#fff"/></g>');
 V.push(spark(430,118,0)+spark(520,126,1)+spark(470,70,.5));
}
function spark(x,y,d,c){return '<path class="wqmap-spark" style="animation-delay:'+d+'s" d="M'+x+' '+(y-7)+'Q'+x+' '+y+' '+(x+7)+' '+y+'Q'+x+' '+y+' '+x+' '+(y+7)+'Q'+x+' '+y+' '+(x-7)+' '+y+'Q'+x+' '+y+' '+x+' '+(y-7)+'Z" fill="'+(c||'#fff6b0')+'"/>'}

function library(L,V){
 var books='';var cs=['#e9553d','#3a9ad9','#f2b632','#6cc04a','#a15be0'];
 for(var i=0;i<5;i++)books+='<rect class="k2" x="'+(-10+(i%2)*2)+'" y="'+(-7-i*7)+'" width="'+(26-i*2)+'" height="7" rx="1.5" fill="'+cs[i]+'"/>';
 L.push(T(250,230,1.1,
 '<ellipse cx="8" cy="5" rx="46" ry="11" fill="#10304a" opacity=".32"/>'+
 '<g filter="url(#wqm-rock)"><path class="k" d="M-28 0V-118H28V0Q0 12 -28 0Z" fill="url(#wqm-stone)"/><path class="k" d="M-34 -118H34V-108H-34Z" fill="#e0cfae"/></g>'+
 '<path d="M10 -118H28V-2Q20 2 10 3Z" fill="#4a3a7a" opacity=".17"/>'+
 '<path class="k" d="M-26 -52H26" stroke="#b69a6a" fill="none"/><path class="k" d="M-26 -84H26" stroke="#b69a6a" fill="none"/>'+
 '<path class="k" d="M-8 0V-24Q0 -36 8 -24V0Z" fill="#6b3f22"/>'+
 '<path class="k" d="M-6 -66v-12q6 -8 12 0v12z" fill="#ffd85a"/><path class="k" d="M-6 -98v-12q6 -8 12 0v12z" fill="#ffd85a"/>'+
 '<path class="k" d="M-38 -108Q0 -184 38 -108Z" fill="url(#wqm-roofP)"/><path class="k" d="M-30 -118H30" stroke="#2b2135" fill="none"/><path class="k" d="M0 -158l3 7 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z" fill="#ffe14d" transform="translate(0 -22) scale(.9)"/>'+
 T(34,0,1,books)));
 V.push('<g class="wqmap-bob">'+T(250,95,1,'<path class="k" d="M-16 0Q-8 -7 0 0Q8 -7 16 0V10Q8 3 0 10Q-8 3 -16 10Z" fill="#fff8e6"/><path d="M0 0V10" stroke="#2b2135" stroke-width="1.3"/><path d="M-12 3Q-7 0 -3 3M3 3Q8 0 12 3" stroke="#a89878" fill="none"/>')+'</g>');
 V.push(spark(228,84,0,'#d9b8ff')+spark(274,92,.8,'#ffe680')+spark(250,66,1.4,'#fff'));
}
function windmill(L,V){
 L.push(T(335,250,.95,'<ellipse cx="6" cy="4" rx="26" ry="7" fill="#10304a" opacity=".3"/><g filter="url(#wqm-rock)"><path class="k" d="M-17 0L-10 -62H10L17 0Z" fill="url(#wqm-stone)"/></g><path d="M5 -62H10L17 0H7Z" fill="#4a3a7a" opacity=".16"/><path class="k" d="M-15 -60Q0 -86 15 -60Z" fill="url(#wqm-roof)"/><path class="k" d="M-5 0V-14Q0 -22 5 -14V0Z" fill="#6b3f22"/><path class="k" d="M-4 -40v-8q4 -5 8 0v8z" fill="#ffd85a"/><circle class="k" cx="0" cy="-62" r="4" fill="#c99458"/>'));
 var bl='';for(var i=0;i<4;i++)bl+='<g transform="rotate('+(i*90)+')"><rect class="k" x="-2" y="-46" width="4" height="46" fill="#b98a55"/><rect class="k" x="2" y="-46" width="14" height="30" fill="#fff6dc"/><path d="M5 -42v22M9 -42v22M13 -42v22M2 -31h14" stroke="#b98a55" stroke-width="1"/></g>';
 V.push('<g transform="translate(335 191) scale(.8)"><g class="wqmap-spin" style="animation-duration:9s">'+bl+'<circle class="k" r="3.6" fill="#7a4a2b"/></g></g>');
}
function arena(L,V){
 var arch='',i,x,yb;
 for(i=-4;i<=4;i++){x=i*15;yb=-6+26*Math.sqrt(1-Math.pow(x/78,2));arch+='<path class="k2" d="M'+(x-5)+' '+yb.toFixed(1)+'V'+(yb-13).toFixed(1)+'Q'+x+' '+(yb-22).toFixed(1)+' '+(x+5)+' '+(yb-13).toFixed(1)+'V'+yb.toFixed(1)+'Z" fill="#33223f"/>'}
 var up='';for(i=-3;i<=3;i++){x=i*19;yb=-34+26*Math.sqrt(1-Math.pow(x/78,2));up+='<path class="k2" d="M'+(x-3.5)+' '+yb.toFixed(1)+'V'+(yb-8).toFixed(1)+'Q'+x+' '+(yb-13).toFixed(1)+' '+(x+3.5)+' '+(yb-8).toFixed(1)+'V'+yb.toFixed(1)+'Z" fill="#33223f"/>'}
 L.push(T(555,394,1.1,
 '<ellipse cx="8" cy="8" rx="94" ry="22" fill="#10304a" opacity=".32"/>'+
 '<g filter="url(#wqm-rock)"><path class="k" d="M-78 -56V-4A78 26 0 0 0 78 -4V-56Z" fill="url(#wqm-stone)"/><ellipse class="k" cx="0" cy="-56" rx="78" ry="26" fill="#efe1c3"/></g>'+
 '<path d="M30 -56V18A78 26 0 0 0 78 -4V-56Z" fill="#4a3a7a" opacity=".14"/>'+
 '<ellipse class="k" cx="0" cy="-58" rx="62" ry="19" fill="#9d8a74"/><ellipse cx="0" cy="-54" rx="58" ry="16" fill="#e8c98b"/><ellipse cx="-8" cy="-52" rx="40" ry="9" fill="#f4dba5" opacity=".7"/><path d="M-30 -52l12 -3m26 6l14 -2m-60 4l8 -1" stroke="#c9a463" stroke-width="1.5" stroke-linecap="round"/>'+
 arch+up+
 '<g transform="translate(0 -34)"><path class="k" d="M-12 0L12 -14M12 0L-12 -14" stroke-width="2.4" stroke="#2b2135"/><path d="M-12 0L12 -14M12 0L-12 -14" stroke="#e9eef5" stroke-width="1.4" stroke-linecap="round"/></g>'+
 [-72,72].map(function(px){return '<line x1="'+px+'" y1="-52" x2="'+px+'" y2="-92" stroke="#2b2135" stroke-width="2"/>'}).join('')));
 var f=function(px,c,d){return '<path class="k wqmap-flag" style="animation-delay:'+d+'s" d="M'+px+' -92l22 5 -22 9z" fill="'+c+'"/>'};
 V.push(T(555,394,1.1,f(-72,'#ff4a4a',0)+f(72,'#3a9ad9',.5)));
}
function board(L,V){
 L.push(T(395,450,1.05,'<ellipse cx="6" cy="4" rx="42" ry="9" fill="#10304a" opacity=".3"/><rect class="k" x="-34" y="-62" width="7" height="64" fill="url(#wqm-wood)"/><rect class="k" x="27" y="-62" width="7" height="64" fill="url(#wqm-wood)"/>'+
 '<rect class="k" x="-40" y="-70" width="80" height="48" rx="4" fill="#b9824a"/><rect x="-36" y="-66" width="72" height="40" rx="2" fill="#d6a36a"/><path d="M-36 -52H36M-36 -40H36" stroke="#a06e3c" stroke-width="1.2"/>'+
 '<path class="k" d="M-46 -68L0 -90L46 -68Z" fill="url(#wqm-roof)"/><rect class="k" x="-6" y="-24" width="12" height="8" fill="#fff"/>'+
 '<path d="M-20 0l-6 -4M22 0l8 -3" stroke="#2e7d3e" stroke-width="2"/>'));
 var p=function(x,y,r,c,d){return '<g transform="translate(395 450) scale(1.05) translate('+x+' '+y+')"><g class="wqmap-paper" style="animation-delay:'+d+'s"><rect class="k2" x="-9" y="0" width="18" height="22" fill="'+c+'" transform="rotate('+r+')"/><path d="M-5 6h10M-5 10h10M-5 14h6" stroke="#9a8a7a" stroke-width="1.1" transform="rotate('+r+')"/><circle cx="0" cy="1" r="2.2" fill="#e9322d" stroke="#2b2135" stroke-width=".8"/></g></g>'};
 V.push(p(-22,-64,-3,'#fffdf2',0)+p(2,-62,2,'#fff0b8',.4)+p(24,-64,-2,'#ffe0e0',.8));
}
function den(L,V){
 var paw='<ellipse cx="0" cy="3" rx="5.5" ry="4.5" fill="#6b3f22"/><circle cx="-6.5" cy="-3" r="2.3" fill="#6b3f22"/><circle cx="-2.4" cy="-6.5" r="2.3" fill="#6b3f22"/><circle cx="2.4" cy="-6.5" r="2.3" fill="#6b3f22"/><circle cx="6.5" cy="-3" r="2.3" fill="#6b3f22"/>';
 L.push(T(205,466,1.0,'<ellipse cx="6" cy="5" rx="76" ry="12" fill="#10304a" opacity=".3"/>'+
 '<g filter="url(#wqm-grass)"><path class="k" d="M-70 2Q-66 -62 0 -66Q66 -62 70 2Q0 12 -70 2Z" fill="#7fd065"/></g><path d="M-52 -30Q-30 -62 0 -62" stroke="#c6f59a" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>'+
 '<path d="M40 -52Q66 -40 69 0Q60 8 40 6Z" fill="#2f7a3f" opacity=".25"/>'+
 '<path class="k" d="M-22 4V-22Q-22 -44 0 -44Q22 -44 22 -22V4Z" fill="#a8683a"/><path d="M-22 -20Q0 -26 22 -20M-22 -10Q0 -16 22 -10" stroke="#6b3f22" fill="none" stroke-width="1.4"/><path d="M0 -44V4" stroke="#6b3f22" stroke-width="1.4"/><circle class="k2" cx="12" cy="-16" r="2" fill="#ffd34d"/>'+
 '<path class="k" d="M-27 5V-24Q-27 -50 0 -50Q27 -50 27 -24V5" fill="none" stroke="#8c8294" stroke-width="5"/><path class="k2" d="M-27 5V-24Q-27 -50 0 -50Q27 -50 27 -24V5" fill="none"/>'+
 '<circle class="k" cx="-45" cy="-28" r="8" fill="#ffd85a"/><path d="M-45 -36V-20M-53 -28H-37" stroke="#b97a2a"/>'+
 '<rect class="k" x="48" y="-48" width="4" height="52" fill="url(#wqm-wood)"/><path class="k" d="M36 -50H64L61 -30H39Z" fill="#d6a36a" transform="translate(0 0)"/><g transform="translate(50 -39) scale(.8)">'+paw+'</g>'+
 '<rect class="k" x="36" y="-84" width="9" height="22" fill="#9a8aa8"/><rect class="k" x="34" y="-86" width="13" height="5" fill="#b8a8c8"/>'+
 flower(-58,6,'#ff8fd0')+flower(-48,10,'#fff')+flower(60,10,'#ffd34d')+flower(-62,-4,'#ff6b4a')));
 V.push('<g transform="translate(241 380)">'+[0,1.6,3.2].map(function(d){return '<circle class="wqmap-smoke" style="animation-delay:'+d+'s" r="5" fill="#f4f0ff"/>'}).join('')+'</g>');
}
function woodsArt(L,V){
 var r=rng(7),items=[],i,x,y;
 for(i=0;i<22;i++){var a=r()*6.283,d=Math.sqrt(r());x=180+Math.cos(a)*d*108;y=318+Math.sin(a)*d*40;items.push({y:y,t:'t',x:x,s:.8+r()*.55,v:r()<.45?1:(r()<.5?2:0)})}
 items.push({y:346,t:'m',x:120,s:1.4,c:'r'},{y:342,t:'m',x:246,s:1.2,c:'p'},{y:296,t:'m',x:160,s:1.1,c:'b'},{y:356,t:'m',x:186,s:1.0,c:'r'},{y:322,t:'m',x:240,s:.8,c:'b'});
 items.sort(function(a,b){return a.y-b.y});
 var s='';items.forEach(function(it){s+=it.t==='t'?tree(it.x,it.y,it.s,it.v):shroom(it.x,it.y,it.s,it.c)});
 L.push('<g filter="url(#wqm-sh)">'+s+'</g>');
 var ff='';for(i=0;i<9;i++)ff+='<circle class="wqmap-fly" style="animation-delay:'+(-i*.9).toFixed(1)+'s;animation-duration:'+(5+i%4)+'s" cx="'+(110+r()*170).toFixed(0)+'" cy="'+(260+r()*110).toFixed(0)+'" r="2.4" fill="#fff59a"/>';
 V.push('<g>'+ff+'</g>');
}
function mountain(L,V){
 var cr=function(x,y,s,c,r){return '<g transform="translate('+x+' '+y+') scale('+s+') rotate('+(r||0)+')"><path class="k" d="M-6 0L-9 -26L0 -40L9 -26L6 0Z" fill="'+c[0]+'"/><path d="M0 -40L9 -26L6 0L0 0Z" fill="'+c[1]+'"/><path d="M-5 -6L-6 -24L-2 -30" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".9"/></g>'};
 var C1=['#c2f5ff','#6cc4e8'],C2=['#ffb8ee','#d466c0'],C3=['#d9c4ff','#8a6bd8'];
 L.push(T(665,312,1.15,'<ellipse cx="6" cy="6" rx="102" ry="14" fill="#10304a" opacity=".35"/>'+
 '<g filter="url(#wqm-rockBig)"><path class="k" d="M-96 2L-66 -46L-48 -60L-32 -98L-10 -126L8 -104L28 -116L52 -76L66 -58L100 2Q0 14 -96 2Z" fill="url(#wqm-hill)"/></g>'+
 '<path d="M-10 -126L8 -104L28 -116L52 -76L66 -58L100 2Q60 8 40 8Q40 -50 -4 -96Z" fill="#241a5a" opacity=".3"/>'+
 '<path d="M-32 -98L-10 -126L-4 -112L-16 -104L-24 -108Z" fill="#fff" opacity=".85"/><path d="M-10 -126L8 -104L-4 -112Z" fill="#dfe8ff"/>'+
 '<path class="k" d="M-26 6V-18Q-26 -42 0 -42Q26 -42 26 -18V6Z" fill="url(#wqm-cave)"/><path d="M-26 6V-18Q-26 -42 0 -42Q26 -42 26 -18V6" fill="none" stroke="#c9b6ff" stroke-width="3" opacity=".5"/>'+
 cr(-40,4,.75,C1,-8)+cr(-52,-2,.5,C2,-24)+cr(38,4,.85,C2,10)+cr(54,0,.55,C1,24)+cr(-8,-44,.6,C3,-6)+cr(62,-38,.5,C1,16)+cr(-64,-34,.45,C2,-20)+cr(0,4,.35,C1,0)));
 var g=function(x,y,r,k,d){return '<circle class="wqmap-pulse" style="animation-delay:'+d+'s" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#wqm-'+k+')"/>'};
 V.push(g(630,306,22,'glowC',0)+g(606,314,15,'glowC',.8)+g(708,312,24,'glowC',.4)+g(727,314,15,'glowY',1.2)+g(655,262,15,'glowC',1.6)+g(665,318,26,'glowC',.2));
 V.push(spark(626,280,0,'#d9fbff')+spark(712,290,.9,'#ffd9f8')+spark(690,260,1.6,'#fff'));
}
function volcano(L,V){
 L.push(T(832,258,1.05,'<ellipse cx="6" cy="6" rx="124" ry="16" fill="#10304a" opacity=".35"/>'+
 '<g filter="url(#wqm-rockBig)"><path class="k" d="M-118 2L-84 -44L-56 -96L-30 -138H30L56 -96L88 -50L122 2Q0 16 -118 2Z" fill="url(#wqm-vol)"/></g>'+
 '<path d="M30 -138L56 -96L88 -50L122 2Q80 10 52 10Q58 -60 20 -118Z" fill="#1c0e22" opacity=".35"/>'+
 '<path d="M-30 -138L-56 -96L-84 -44L-76 -44L-48 -92L-22 -132Z" fill="#d9946a" opacity=".45"/>'+
 '<ellipse class="k" cx="0" cy="-138" rx="31" ry="8" fill="#3a1c24"/><ellipse cx="0" cy="-137" rx="26" ry="5.5" fill="url(#wqm-lava)"/>'+
 '<path d="M-10 -134Q-18 -108 -30 -88Q-38 -72 -34 -52Q-40 -30 -32 -4" stroke="#ff9a2a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-10 -134Q-18 -108 -30 -88Q-38 -72 -34 -52Q-40 -30 -32 -4" stroke="#ffe66d" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
 '<path d="M12 -132Q22 -110 16 -90Q14 -70 26 -50" stroke="#ff9a2a" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M12 -132Q22 -110 16 -90Q14 -70 26 -50" stroke="#ffe66d" stroke-width="2" fill="none" stroke-linecap="round"/>'));
 V.push('<g transform="translate(832 258) scale(1.05)"><circle class="wqmap-pulse" cx="0" cy="-138" r="56" fill="url(#wqm-glowO)"/><circle class="wqmap-pulse" style="animation-delay:1.1s" cx="-34" cy="-30" r="22" fill="url(#wqm-glowO)"/></g>');
 var sm='';for(var i=0;i<6;i++)sm+='<circle class="wqmap-smoke" style="animation-delay:'+(i*.9).toFixed(1)+'s" r="'+(10+i%3*3)+'" fill="'+(i%2?'#b3a7bf':'#d9d0e2')+'" stroke="#6a5a78" stroke-width="1"/>';
 V.push('<g transform="translate(832 112)">'+sm+'</g>');
 var em='';for(i=0;i<5;i++)em+='<circle class="wqmap-fly" style="animation-delay:'+(-i*1.3).toFixed(1)+'s;animation-duration:'+(3+i%3)+'s" cx="'+(810+i*11)+'" cy="'+(124-i%2*10)+'" r="2.2" fill="#ffb347"/>';
 V.push(em);
 /* dragon circling the peak */
 var dr='<g class="wqmap-flipper"><g transform="scale(1.35)"><path d="M-16 2Q-6 -6 6 -4Q12 -11 21 -13L28 -10L22 -6Q15 0 8 3Q-4 6 -14 4Q-24 11 -36 6Q-25 1 -16 2Z" fill="#2b2135"/><path d="M21 -13L24 -19L26 -12Z" fill="#2b2135"/><path class="wqmap-wing" d="M-2 -4L-22 -28L-13 -24L-10 -34L-3 -25L3 -30L8 -5Z" fill="#2b2135"/><path class="wqmap-wing" style="animation-delay:.12s" d="M4 -4L12 -26L16 -19L22 -24L20 -4Z" fill="#4a3a5e"/><circle cx="23" cy="-10.5" r="1.3" fill="#ff9a2a"/></g></g>';
 var pth='M732 112A100 32 0 0 1 932 112A100 32 0 0 1 732 112';
 V.push('<g>'+(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches?'<g transform="translate(870 96)">'+dr+'</g>':'<g><animateMotion dur="16s" repeatCount="indefinite" path="'+pth+'"/>'+dr+'</g>')+'</g>');
}
function lakeArt(L,V){
 var r=rng(21),lily='',i;
 L.push('<path d="'+LAKE+'" fill="#d9b878" stroke="#2b2135" stroke-width="1.7" stroke-linejoin="round" transform="translate(738 459) scale(1.05 1.1) translate(-743 -459)" filter="url(#wqm-sand)"/>');
 L.push('<path d="'+LAKE+'" fill="url(#wqm-lakeG)" stroke="#2b2135" stroke-width="1.7" stroke-linejoin="round"/>');
 L.push('<path d="M640 456C646 424 710 416 760 420C816 424 846 444 842 466" fill="none" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>');
 [[700,484,9],[760,490,11],[815,470,8],[725,440,7],[790,436,10]].forEach(function(p,k){lily+='<g transform="translate('+p[0]+' '+p[1]+')"><ellipse class="k2" rx="'+p[2]+'" ry="'+(p[2]*.42).toFixed(1)+'" fill="#4fb35a"/><path d="M0 0L'+p[2]+' -1" stroke="#2b2135" stroke-width=".8"/>'+(k%2?'<circle cx="2" cy="-2" r="2.6" fill="#ff9ee6" stroke="#2b2135" stroke-width=".7"/>':'')+'</g>'});
 L.push(lily);
 /* dock */
 var pl='';for(i=0;i<8;i++)pl+='<path class="k2" d="M'+(626+i*9.5)+' '+(461+i*.9)+'l-3 12 9 0 3 -12z" fill="'+(i%2?'#c99458':'#b98a55')+'"/>';
 L.push('<g>'+'<rect x="632" y="474" width="4" height="12" fill="#6b3f22"/><rect x="684" y="480" width="4" height="12" fill="#6b3f22"/>'+pl+'<rect class="k2" x="696" y="460" width="4" height="22" fill="#7a4a26"/><circle class="k2" cx="698" cy="458" r="3" fill="#ffd34d"/></g>');
 /* waterfall off the highland cliff */
 L.push('<path d="M786 336L802 336L806 404L784 404Z" fill="#7fd6f4" opacity=".0"/><path d="M788 366C786 382 796 392 792 408" stroke="#2b2135" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M788 366C786 382 796 392 792 408" stroke="#59c3ea" stroke-width="13" stroke-linecap="round" fill="none"/>');
 var wf=function(x,w,d){return '<path class="wqmap-fall" style="animation-delay:'+d+'s" d="M'+x+' 336V364" stroke="#f4fdff" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>'};
 V.push('<path d="M776 334H808V368H776Z" fill="url(#wqm-fallG)" stroke="#2b2135" stroke-width="1.4"/>'+wf(781,3.4,0)+wf(789,3.6,.2)+wf(797,3.4,.1)+wf(805,3,.3));
 V.push('<g><ellipse class="wqmap-mist" cx="792" cy="410" rx="14" ry="6" fill="#fff"/><ellipse class="wqmap-mist" style="animation-delay:.8s" cx="780" cy="412" rx="9" ry="4" fill="#fff"/><ellipse class="wqmap-mist" style="animation-delay:1.4s" cx="806" cy="412" rx="9" ry="4" fill="#fff"/></g>');
 var rip='';[[735,470,38],[790,495,28],[690,500,20]].forEach(function(p,k){rip+='<ellipse class="wqmap-pulse" style="animation-delay:'+k*.7+'s" cx="'+p[0]+'" cy="'+p[1]+'" rx="'+p[2]+'" ry="'+(p[2]*.28)+'" fill="none" stroke="#fff" stroke-width="1.6"/>'});
 V.push(rip+spark(700,448,0)+spark(780,458,.7)+spark(748,490,1.4)+spark(830,455,2));
 V.push('<g transform="translate(772 494)"><g class="wqmap-bob"><path class="k" d="M-12 0Q0 8 12 0L9 -4H-9Z" fill="#d6a36a"/><path class="k" d="M0 -4V-26L12 -8Z" fill="#fff"/><path d="M0 -26V-4" stroke="#2b2135"/></g></g>');
}
function pathsArt(){
 var d=EDGES.map(function(e,i){var a=nodePos(e[0]),b=nodePos(e[1]),c=e[2];return 'M'+a[0]+' '+a[1]+'C'+c[0]+' '+c[1]+' '+c[2]+' '+c[3]+' '+b[0]+' '+b[1]}).join('');
 return {d:d,list:EDGES.map(function(e){var a=nodePos(e[0]),b=nodePos(e[1]),c=e[2];return 'M'+a[0]+' '+a[1]+'C'+c[0]+' '+c[1]+' '+c[2]+' '+c[3]+' '+b[0]+' '+b[1]})};
}
function cloud(x,y,s,sh){return T(x,y,s,'<path d="M0 34Q-8 16 12 14Q16 -6 38 4Q52 -12 68 6Q90 0 92 22Q106 28 98 38Q50 44 4 38Z" fill="'+(sh?'#0b2b4a':'#fff')+'" '+(sh?'':'stroke="#9bbbe6" stroke-width="1.4"')+'/>'+(sh?'':'<path d="M6 36Q50 44 96 36Q100 40 92 42Q50 48 8 42Z" fill="#c9defa"/><path d="M14 18Q22 10 32 12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'))}

/* ---------- scene builders ---------- */
function buildBgStatic(){
 var s='<defs>'+'</defs>';
 var i,r=rng(3);
 s+='<rect width="1000" height="625" fill="url(#wqm-sea)"/>';
 s+='<rect y="0" width="1000" height="112" fill="url(#wqm-sky)"/>';
 s+='<circle cx="120" cy="52" r="120" fill="url(#wqm-sun)"/><circle cx="120" cy="52" r="34" fill="#fff6b8"/>';
 /* far mountains / islets at horizon */
 s+='<path d="M0 112L0 92L60 70L110 96L170 80L240 108L300 112Z" fill="#9fc3ea" opacity=".75"/><path d="M640 112L720 84L790 100L860 66L930 96L1000 78L1000 112Z" fill="#8fb4e2" opacity=".8"/><path d="M380 112Q420 96 470 112Z" fill="#a6cde8"/>';
 s+='<rect y="106" width="1000" height="16" fill="#fff" opacity=".35" filter="url(#wqm-blur4)"/>';
 s+='<rect y="112" width="1000" height="513" filter="url(#wqm-seaTex)" opacity=".28"/>';
 for(i=0;i<8;i++){var y=125+i*i*8;s+='<path d="M0 '+y+'H1000" stroke="#fff" stroke-width="'+(.8+i*.25)+'" opacity="'+(.12+i*.01)+'" stroke-dasharray="'+(30+i*22)+' '+(40+i*30)+'"/>'}
 s+='<ellipse cx="500" cy="600" rx="650" ry="150" fill="url(#wqm-vig)"/>';
 return s;
}
function buildBgLive(){
 var s='',r=rng(9),i;
 for(i=0;i<46;i++){var y=118+Math.pow(r(),1.4)*500,k=.5+(y-110)/330,x=r()*1000;
  s+='<path class="wqmap-wave" style="animation-delay:'+(-r()*5).toFixed(2)+'s;animation-duration:'+(4+r()*3).toFixed(1)+'s" d="M'+x.toFixed(0)+' '+y.toFixed(0)+'q'+(8*k).toFixed(1)+' '+(-5*k).toFixed(1)+' '+(16*k).toFixed(1)+' 0t'+(16*k).toFixed(1)+' 0" stroke="#e8fcff" stroke-width="'+(1.2*k).toFixed(1)+'" fill="none" stroke-linecap="round"/>'}
 /* sailboat + islets */
 s+='<g transform="translate(110 520)"><g class="wqmap-bob" style="animation-duration:4s"><path class="k" d="M-26 0Q0 14 26 0L20 -7H-20Z" fill="#e9553d"/><path class="k" d="M-2 -7V-48L22 -12Z" fill="#fff"/><path class="k" d="M-4 -7V-40L-20 -12Z" fill="#ffe9a0"/><path class="k" d="M-2 -48l12 4 -12 4" fill="#4fc3e8"/></g><ellipse cx="0" cy="8" rx="34" ry="5" fill="#fff" opacity=".5"/></g>';
 s+='<g transform="translate(905 560)"><path class="k" d="M-34 6Q-20 -22 0 -20Q22 -22 34 6Q0 14 -34 6Z" fill="#d9b878"/><path class="k" d="M-22 -4Q-14 -26 0 -26Q14 -26 22 -4Z" fill="#6cc65a"/><g transform="translate(6 -18)"><path class="k" d="M-2 0Q-1 -14 -4 -22M-2 -20Q-12 -28 -18 -22M-2 -20Q8 -30 16 -22M-2 -20Q-8 -32 -2 -34M-2 -20Q6 -26 12 -14" stroke="#2b2135" fill="none"/><path d="M-2 -20Q-12 -28 -18 -22M-2 -20Q8 -30 16 -22" stroke="#3f9e50" stroke-width="3" fill="none" stroke-linecap="round"/></g><ellipse cx="0" cy="8" rx="44" ry="6" fill="#fff" opacity=".55"/></g>';
 /* clouds in sky */
 s+='<g class="wqmap-cloud" style="animation-duration:110s;animation-delay:-30s">'+cloud(0,22,1,0)+'</g><g class="wqmap-cloud" style="animation-duration:150s;animation-delay:-100s">'+cloud(0,58,.7,0)+'</g><g class="wqmap-cloud" style="animation-duration:130s;animation-delay:-70s">'+cloud(0,8,.55,0)+'</g>';
 /* birds */
 var b=function(y,d,dur,sc){return '<g class="wqmap-bird" style="animation-delay:'+d+'s;animation-duration:'+dur+'s"><g transform="translate(0 '+y+') scale('+sc+')"><g class="wqmap-flap" style="animation-delay:'+(-d%1)+'s"><path d="M-8 0Q-4 -6 0 0Q4 -6 8 0" stroke="#2b2135" stroke-width="2" fill="none" stroke-linecap="round"/></g></g></g>'};
 s+=b(40,-2,32,1.2)+b(52,-5,32,.9)+b(30,-12,44,.8)+b(70,-20,38,1);
 return s;
}
function buildLand(){
 var L=[],V=[],i;
 /* water contact shadow + shallows */
 L.push('<path d="'+TOP+'" transform="translate(0 50)" fill="#0a4d80" opacity=".4" filter="url(#wqm-blur8)"/>');
 L.push('<path d="'+TOP+'" transform="translate(0 36)" fill="#7fe8e6" opacity=".35" stroke="#9ff5ee" stroke-width="42" stroke-linejoin="round" filter="url(#wqm-blur8)"/>');
 /* island cliff layers */
 var cols=['#3d2b35','#51363a','#654338','#7a5239','#8f6540','#a57a4b','#bb9158'],g='<g filter="url(#wqm-rockBig)">';
 cols.forEach(function(c,k){g+='<path class="k" d="'+TOP+'" transform="translate(0 '+(40-k*6)+')" fill="'+c+'"/>'});
 g+='</g>';
 L.push(g);
 L.push('<path d="'+TOP+'" transform="translate(0 40)" fill="url(#wqm-side)" opacity=".22"/>');
 /* sand rim, grass */
 L.push('<path class="k" d="'+TOP+'" fill="#f2dca2" filter="url(#wqm-sand)"/>');
 L.push('<g transform="translate(505 345) scale(.965 .94) translate(-505 -345)"><path d="'+TOP+'" fill="url(#wqm-grass)" filter="url(#wqm-grass)"/></g>');
 /* highland */
 var hg='<g filter="url(#wqm-rock)">';[['#4b3640',24],['#6a4a40',18],['#8a6444',12],['#a98152',6]].forEach(function(c){hg+='<path class="k" d="'+HIGH+'" transform="translate(0 '+c[1]+')" fill="'+c[0]+'"/>'});hg+='</g>';
 L.push('<path d="'+HIGH+'" transform="translate(0 30)" fill="#0a2a1a" opacity=".3" filter="url(#wqm-blur4)"/>');
 L.push(hg);
 L.push('<path class="k" d="'+HIGH+'" fill="url(#wqm-high)" filter="url(#wqm-grass)"/>');
 /* grass tufts, flowers */
 var r=rng(33),fl=['#ff8fd0','#fff','#ffd34d','#ff6b4a','#b58cff'],ds='';
 for(i=0;i<70;i++){var x=100+r()*800,y=170+r()*340;if(!inIsland(x,y))continue;ds+=r()<.6?tuft(x.toFixed(0),y.toFixed(0)):flower(x.toFixed(0),y.toFixed(0),fl[i%5])}
 L.push('<g clip-path="url(#wqm-isl)">'+ds+'</g>');
 /* lake basin before paths */
 lakeArt(L,V);
 /* paths */
 var P=pathsArt();
 L.push('<path d="'+P.d+'" stroke="#8a5a34" stroke-width="17" fill="none" stroke-linecap="round" opacity=".9"/>');
 L.push('<g filter="url(#wqm-sand)"><path d="'+P.d+'" stroke="#ecca8e" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>');
 L.push('<path d="'+P.d+'" stroke="#fbe9bd" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="1 15" opacity=".9"/>');
 /* props sorted loosely back to front */
 mountain(L,V);volcano(L,V);
 library(L,V);windmill(L,V);academy(L,V);
 woodsArt(L,V);
 arena(L,V);board(L,V);den(L,V);
 /* decorative rocks, fences, trees along edges */
 var dec='';[[120,420,1],[300,500,.9],[470,520,1.1],[860,360,1],[620,520,.8],[110,260,.8]].forEach(function(p){dec+=rock(p[0],p[1],p[2])});
 [[90,300,.9,1],[100,400,.95,0],[300,455,.8,0],[320,520,.9,1],[820,170,.0,1],[905,285,.9,1],[930,250,.8,0],[940,200,.0,0],[620,175,.85,1],[610,220,.8,2],[520,470,.9,0],[330,160,.9,1],[400,155,.8,1],[160,215,.9,1],[110,225,.85,0]].forEach(function(p){if(p[2])dec+=tree(p[0],p[1],p[2],p[3])});
 L.push('<g filter="url(#wqm-sh)">'+dec+'</g>');
 return {L:L.join(''),V:V.join('')};
}
function inIsland(x,y){var dx=(x-505)/420,dy=(y-345)/195;return dx*dx+dy*dy<.8}

function buildFoam(){
 var s='';
 /* foam */
 s+='<path class="wqmap-foam" d="'+TOP+'" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round" transform="translate(505 345) scale(1.012 1.02) translate(-505 -345) translate(0 38)" opacity=".8" filter="url(#wqm-blur2)"/>';
 s+='<path class="wqmap-foam2" d="'+TOP+'" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" transform="translate(505 345) scale(1.03 1.04) translate(-505 -345) translate(0 38)" opacity=".7"/>';
return s}
function buildFgLive(){
 var s='';
 s+='<g clip-path="url(#wqm-isl)" style="mix-blend-mode:multiply">';
 [[0,-30,1],[-60,45,.8],[-120,15,1.3]].forEach(function(c,i){s+='<g class="wqmap-cloud" style="animation-duration:'+(110+i*20)+'s;animation-delay:-'+(20+i*38)+'s"><ellipse cx="'+c[0]+'" cy="'+(250+i*95)+'" rx="'+(90*c[2])+'" ry="'+(30*c[2])+'" fill="#1b4a7a" opacity=".22" filter="url(#wqm-blur8)"/></g>'});
 s+='</g>';
 return s;
}

/* ---------- main ---------- */
function render(el,opts,onPick){
 opts=opts||{};onPick=onPick||function(){};
 injectCSS();
 if(el.__wqmap){try{el.__wqmap.destroy()}catch(e){}}
 var S=opts.S||{},locked=opts.locked||{},badges=opts.badges||{},sub=opts.sub||{};
 var rm=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches);
 var land=buildLand(),svgA='class="wqmap-layer wqmap-svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true"';
 var html='<div class="wqmap-root'+(rm?' wqmap-rm':'')+'"><div class="wqmap-tilt">'+
  '<svg class="wqmap-layer wqmap-svg wqmap-bg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+defs()+buildBgStatic()+buildBgLive()+'</svg>'+
  '<svg class="wqmap-layer wqmap-svg wqmap-fg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+buildFoam()+'</svg>'+
  '<svg class="wqmap-layer wqmap-svg wqmap-fg" '+svgA.replace('class="wqmap-layer wqmap-svg" ','')+'>'+land.L+'</svg>'+
  '<svg class="wqmap-layer wqmap-svg wqmap-fg wqmap-live" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+buildFgLive()+land.V+'</svg>'+
  '<div class="wqmap-ui"></div></div></div>';
 el.innerHTML=html;
 var root=el.firstChild,tilt=root.firstChild,ui=tilt.lastChild;
 var pathEls=null;
 /* geometry: build hidden path elements for walking */
 var svgNS='http://www.w3.org/2000/svg',gsvg=document.createElementNS(svgNS,'svg');
 gsvg.setAttribute('viewBox','0 0 '+W+' '+H);gsvg.setAttribute('width','0');gsvg.setAttribute('height','0');gsvg.style.cssText='position:absolute;width:0;height:0;overflow:hidden;visibility:hidden';
 var P=pathsArt();
 var edges=EDGES.map(function(e,i){var p=document.createElementNS(svgNS,'path');p.setAttribute('d',P.list[i]);gsvg.appendChild(p);return {a:e[0],b:e[1],p:p,len:p.getTotalLength?p.getTotalLength():100}});
 root.appendChild(gsvg);
 /* labels */
 var out='';
 Object.keys(LOC).forEach(function(id){
  var l=LOC[id],lk=!!locked[id],sb=sub[id]!=null?sub[id]:(lk?'Locked':(S.prog&&S.prog[id]!=null&&/^(woods|lake|caves|peak)$/.test(id)?(Math.min(S.prog[id],id==='peak'?1:5))+'/'+(id==='peak'?1:5):DEFSUB[id]));
  var bd=badges[id]>0?'<span class="wqmap-badge">'+esc(badges[id])+'</span>':'';
  var lockIc=lk?'<svg viewBox="0 0 16 16"><rect x="3" y="7" width="10" height="7.5" rx="2" fill="#6d6585"/><path d="M5 7V5a3 3 0 016 0v2" stroke="#6d6585" stroke-width="2" fill="none"/></svg>':'';
  out+='<button type="button" class="wqmap-loc'+(lk?' wqmap-locked':'')+'" data-id="'+id+'" aria-label="'+esc(NAMES[id]+(sb?', '+sb:''))+'" style="left:'+(l.lx/10)+'%;top:'+(l.ly/6.25)+'%"><span>'+lockIc+esc(NAMES[id])+'</span><small>'+esc(sb)+'</small>'+bd+'</button>';
 });
 var cnt={};
 (opts.markers||[]).forEach(function(m){
  var l=LOC[m.loc];if(!l)return;var k=cnt[m.loc]=(cnt[m.loc]||0)+1,off=(k-1)*3.4*(k%2?1:-1);
  out+='<button type="button" class="wqmap-mk" data-scen="'+esc(m.id)+'" title="'+esc(m.label||'')+'" aria-label="'+esc(m.label||'Story')+'" style="left:'+((l.mx||l.lx)/10+off)+'%;top:'+(l.my/6.25)+'%">!</button>';
 });
 out+='<div class="wqmap-hshadow"></div><div class="wqmap-hero"><div class="wqmap-hero-in"></div></div>';
 ui.innerHTML=out;
 var heroEl=ui.querySelector('.wqmap-hero'),heroIn=ui.querySelector('.wqmap-hero-in'),hsh=ui.querySelector('.wqmap-hshadow');
 var hs='';try{hs=opts.heroSvg?opts.heroSvg():''}catch(e){}
 heroIn.innerHTML=hs||'<svg viewBox="0 0 200 340"><circle cx="100" cy="80" r="50" fill="#f6c9a0" stroke="#2b2135" stroke-width="5"/><rect x="50" y="130" width="100" height="190" rx="40" fill="#7b5bd6" stroke="#2b2135" stroke-width="5"/></svg>';
 var cur=LOC[S.at]?S.at:'academy',pos=nodePos(cur).slice(),facing=1,walking=false,raf=0,pending=null,dead=false;
 function place(x,y){
  pos=[x,y];var sc=.74+(y-130)/420*.46,w=5.4*sc;
  heroEl.style.left=(x/10)+'%';heroEl.style.top=(y/6.25)+'%';heroEl.style.width=w+'%';
  hsh.style.left=(x/10)+'%';hsh.style.top=((y)/6.25)+'%';hsh.style.width=(w*.9)+'%';hsh.style.height=(w*.9*.16*1.6)+'%';
 }
 function face(d){facing=d;heroIn.style.transform='scaleX('+d+')'}
 place(pos[0],pos[1]);
 /* graph */
 function route(from,to){
  var dist={},prev={},todo={};dist[from]=0;
  var nodes=Object.keys(LOC).concat(Object.keys(JUNC));nodes.forEach(function(n){todo[n]=1;if(n!==from)dist[n]=Infinity});
  while(true){
   var u=null;for(var n in todo)if(u===null||dist[n]<dist[u])u=n;
   if(u===null||dist[u]===Infinity)break;delete todo[u];if(u===to)break;
   edges.forEach(function(e){var v=null;if(e.a===u)v=e.b;else if(e.b===u)v=e.a;if(v&&todo[v]&&dist[u]+e.len<dist[v]){dist[v]=dist[u]+e.len;prev[v]={n:u,e:e}}})
  }
  var steps=[],c=to;while(c!==from&&prev[c]){steps.unshift({e:prev[c].e,rev:prev[c].e.b===prev[c].n});c=prev[c].n}
  return steps;
 }
 function sample(steps){
  var pts=[];
  steps.forEach(function(s){var n=Math.max(2,Math.ceil(s.e.len/3));for(var i=0;i<=n;i++){var t=s.e.len*(s.rev?1-i/n:i/n),p=s.e.p.getPointAtLength(t);pts.push([p.x,p.y])}});
  return pts;
 }
 function walkTo(id){
  if(!LOC[id])return Promise.resolve(false);
  if(walking)return pending;
  if(id===cur)return Promise.resolve(true);
  var steps=route(cur,id);
  if(!steps.length){cur=id;var np=nodePos(id);place(np[0],np[1]);return Promise.resolve(true)}
  var pts=sample(steps),cum=[0],i;
  for(i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  var total=cum[cum.length-1],speed=Math.max(230,total/2.6);
  walking=true;root.classList.add('wqmap-walking');
  pending=new Promise(function(res){
   function finish(){
    cancelAnimationFrame(raf);walking=false;root.classList.remove('wqmap-walking');cur=id;if(S&&typeof S==='object')S.at=id;
    var np=nodePos(id);place(np[0],np[1]);pending=null;res(true)}
   if(rm||dead){var q=nodePos(id);setTimeout(finish,60);return}
   var t0=null,k=0;
   function frame(ts){
    if(dead){walking=false;res(false);return}
    if(t0===null)t0=ts;var d=Math.min(total,(ts-t0)/1000*speed);
    while(k<pts.length-2&&cum[k+1]<d)k++;
    var seg=cum[k+1]-cum[k]||1,f=(d-cum[k])/seg,a=pts[k],b=pts[Math.min(k+1,pts.length-1)];
    var x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;
    var la=pts[Math.min(pts.length-1,k+4)];if(Math.abs(la[0]-a[0])>1.2)face(la[0]>a[0]?1:-1);
    place(x,y);
    if(d>=total)finish();else raf=requestAnimationFrame(frame)}
   raf=requestAnimationFrame(frame)});
  return pending;
 }
 /* events */
 function onClick(ev){
  var m=ev.target.closest&&ev.target.closest('.wqmap-mk');
  if(m){onPick('scen:'+m.getAttribute('data-scen'));return}
  var b=ev.target.closest&&ev.target.closest('.wqmap-loc');if(!b)return;
  var id=b.getAttribute('data-id');
  if(locked[id]){onPick(id);return}
  if(walking)return;
  walkTo(id).then(function(ok){if(ok&&!dead)onPick(id)});
 }
 ui.addEventListener('click',onClick);
 function onMove(ev){
  if(rm||ev.pointerType==='touch')return;
  var r=root.getBoundingClientRect(),px=(ev.clientX-r.left)/r.width-.5,py=(ev.clientY-r.top)/r.height-.5;
  root.style.setProperty('--ry',(px*7).toFixed(2)+'deg');root.style.setProperty('--rx',(-py*5).toFixed(2)+'deg');
 }
 function onLeave(){root.style.setProperty('--ry','0deg');root.style.setProperty('--rx','0deg')}
 root.addEventListener('pointermove',onMove);root.addEventListener('pointerleave',onLeave);
 function size(){var w=root.clientWidth||W;root.style.setProperty('--u',(w/1000).toFixed(3));root.classList.toggle('wqmap-narrow',w<560)}
 size();var ro=null;
 if(window.ResizeObserver){ro=new ResizeObserver(size);ro.observe(root)}else window.addEventListener('resize',size);
 var api={walkTo:walkTo,destroy:function(){dead=true;cancelAnimationFrame(raf);if(ro)ro.disconnect();else window.removeEventListener('resize',size);ui.removeEventListener('click',onClick);root.removeEventListener('pointermove',onMove);root.removeEventListener('pointerleave',onLeave);if(el.__wqmap===api){el.__wqmap=null;el.innerHTML=''}}};
 el.__wqmap=api;
 return api;
}
WQ.map={render:render};
})();
