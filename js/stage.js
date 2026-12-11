window.WQ=window.WQ||{};
/* WQ.stage: pseudo-3D battle backgrounds, parallax, and puzzle scene art (SVG, cel style, line #2b2135). */
(function(){
'use strict';
var INK='#2b2135',uid=0,cssDone=false;

/* ---------- utils ---------- */
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function f1(n){return Math.round(n*10)/10}
function uri(w,h,inner){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+inner+'</svg>')+'")'}
function reduced(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}

/* ---------- tileable textures (data-URI SVG with feTurbulence) ---------- */
function texGrass(){var r=rng(7),s='<defs><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".018 .03" numOctaves="3" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .38 0 0 0 0 .18 1.7 0 0 0 -.5"/></filter><filter id="b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="9" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .8 0 0 0 0 .98 0 0 0 0 .4 0 1.6 0 0 -.7"/></filter></defs><rect width="256" height="256" fill="#57b84a"/><rect width="256" height="256" filter="url(#a)"/><rect width="256" height="256" filter="url(#b)" opacity=".55"/>';
 for(var i=0;i<150;i++){var x=r()*256,y=r()*256,h=5+r()*9,lean=(r()-.5)*5,c=r()<.5?'#2f8a3f':'#a6e66a';s+='<path d="M'+f1(x)+' '+f1(y)+' q'+f1(lean*.4)+' '+f1(-h*.5)+' '+f1(lean)+' '+f1(-h)+'" stroke="'+c+'" stroke-width="1.7" stroke-linecap="round" fill="none" opacity=".8"/>'}
 for(i=0;i<9;i++){var fx=r()*256,fy=r()*256;s+='<circle cx="'+f1(fx)+'" cy="'+f1(fy)+'" r="2.4" fill="'+(i%2?'#fff':'#ffd84d')+'"/>'}
 return uri(256,256,s)}
function texWater(){var r=rng(11),s='<defs><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .05" numOctaves="3" seed="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .05 0 0 0 0 .45 0 0 0 0 .8 1.4 0 0 0 -.5"/></filter></defs><rect width="256" height="256" filter="url(#a)"/>';
 for(var i=0;i<26;i++){var x=r()*220+10,y=r()*240+8,w=24+r()*44;s+='<path d="M'+f1(x)+' '+f1(y)+' q'+f1(w/4)+' -6 '+f1(w/2)+' 0 t'+f1(w/2)+' 0" stroke="#fff" stroke-opacity="'+f1(.25+r()*.3)+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>'}
 return uri(256,256,s)}
function texSparkle(){var r=rng(5),s='';for(var i=0;i<34;i++){var x=r()*256,y=r()*256,w=6+r()*18;s+='<ellipse cx="'+f1(x)+'" cy="'+f1(y)+'" rx="'+f1(w)+'" ry="1.6" fill="#fff" opacity="'+f1(.3+r()*.6)+'"/>'}return uri(256,256,s)}
function texStone(){var r=rng(3),s='<defs><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="6" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .1 0 0 0 0 .05 0 0 0 0 .2 1.3 0 0 0 -.35"/></filter></defs>',pal=['#6d6392','#7a70a0','#5f5684','#837aa8','#685e8c'],y=0,row=0;
 while(y<256){var h=64,x=row%2?-40:0;while(x<256){var w=70+r()*40;if(x+w>256&&x<256)w=256-x+(row%2?0:0);s+='<rect x="'+f1(x+2)+'" y="'+(y+2)+'" width="'+f1(w-4)+'" height="'+(h-4)+'" rx="9" fill="'+pal[Math.floor(r()*5)]+'" stroke="#2b2145" stroke-width="3"/><path d="M'+f1(x+8)+' '+(y+9)+' H'+f1(x+w*.55)+'" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>';x+=w}y+=h;row++}
 s+='<rect width="256" height="256" filter="url(#a)" opacity=".7"/>';return uri(256,256,s)}
function texLava(){var r=rng(17),s='<defs><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".03 .04" numOctaves="3" seed="8" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .55 0 0 0 0 .2 0 0 0 0 .12 1.4 0 0 0 -.5"/></filter></defs><rect width="256" height="256" fill="#2b1c30"/><rect width="256" height="256" filter="url(#a)" opacity=".8"/>';
 for(var i=0;i<7;i++){var x=20+r()*216,y=20+r()*216,d='M'+f1(x)+' '+f1(y);for(var k=0;k<4;k++){x=clamp(x+(r()-.5)*70,8,248);y=clamp(y+(r()-.5)*70,8,248);d+=' L'+f1(x)+' '+f1(y)}
  s+='<path d="'+d+'" stroke="#ff8a1a" stroke-opacity=".35" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="'+d+'" stroke="#ffb02e" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="'+d+'" stroke="#fff3b0" stroke-width="1" fill="none" stroke-linejoin="round"/>'}
 for(i=0;i<22;i++){s+='<circle cx="'+f1(r()*256)+'" cy="'+f1(r()*256)+'" r="'+f1(2+r()*5)+'" fill="#0006"/>'}
 return uri(256,256,s)}
function texSand(){var r=rng(23),s='<defs><filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="5" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .35 0 0 0 0 .15 1.2 0 0 0 -.45"/></filter><filter id="b" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="3" seed="12" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 1 0 0 0 0 .95 0 0 0 0 .75 1.5 0 0 0 -.6"/></filter></defs><rect width="256" height="256" fill="#e9c98a"/><rect width="256" height="256" filter="url(#b)" opacity=".7"/><rect width="256" height="256" filter="url(#a)" opacity=".7"/>';
 for(var i=0;i<26;i++){s+='<ellipse cx="'+f1(r()*256)+'" cy="'+f1(r()*256)+'" rx="'+f1(1.5+r()*3)+'" ry="'+f1(1+r()*2)+'" fill="'+(r()<.5?'#b88a4c':'#fff3d0')+'" opacity=".7"/>'}
 for(i=0;i<5;i++){var x=r()*256,y=r()*256;s+='<path d="M'+f1(x)+' '+f1(y)+' q18 -5 36 0" stroke="#b88a4c" stroke-opacity=".5" stroke-width="2" fill="none" stroke-linecap="round"/>'}
 return uri(256,256,s)}

/* ---------- reusable SVG props ---------- */
function sway(inner,dur,delay,cls){return '<g class="wqst-sw'+(cls?' '+cls:'')+'" style="animation-duration:'+f1(dur)+'s;animation-delay:-'+f1(delay)+'s">'+inner+'</g>'}
function pine(x,y,h,w,c1,c2,line){var st=line?' stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"':'',s='<rect x="'+f1(x-w*.06)+'" y="'+f1(y-h*.16)+'" width="'+f1(w*.12)+'" height="'+f1(h*.16)+'" fill="#5a3b2e"/>';
 for(var i=0;i<3;i++){var b=y-h*.1-i*h*.26,t=b-h*.46,hw=w*(.5-.1*i);s+='<path d="M'+f1(x-hw)+' '+f1(b)+' L'+f1(x)+' '+f1(t)+' L'+f1(x+hw)+' '+f1(b)+' Q'+f1(x)+' '+f1(b+h*.05)+' '+f1(x-hw)+' '+f1(b)+'Z" fill="'+(i%2?c1:c2)+'"'+st+'/><path d="M'+f1(x)+' '+f1(t)+' L'+f1(x+hw)+' '+f1(b)+' L'+f1(x+hw*.2)+' '+f1(b)+'Z" fill="#0002"/>'}
 return sway(s,4+(x%5)*.6,(x%7))}
function rtree(x,y,r,c1,c2,line){var st=line?' stroke="'+INK+'" stroke-width="2.6" stroke-linejoin="round"':'';
 var s='<path d="M'+f1(x-r*.14)+' '+y+' L'+f1(x-r*.1)+' '+f1(y-r*1.3)+' L'+f1(x+r*.1)+' '+f1(y-r*1.3)+' L'+f1(x+r*.14)+' '+y+'Z" fill="#7a523e"'+st+'/>'+
 '<circle cx="'+f1(x-r*.7)+'" cy="'+f1(y-r*1.15)+'" r="'+f1(r*.72)+'" fill="'+c1+'"'+st+'/><circle cx="'+f1(x+r*.72)+'" cy="'+f1(y-r*1.2)+'" r="'+f1(r*.7)+'" fill="'+c1+'"'+st+'/><circle cx="'+x+'" cy="'+f1(y-r*1.7)+'" r="'+r+'" fill="'+c1+'"'+st+'/>'+
 '<path d="M'+f1(x-r*.9)+' '+f1(y-r*1.9)+' Q'+f1(x-r*.2)+' '+f1(y-r*2.6)+' '+f1(x+r*.5)+' '+f1(y-r*2.2)+' Q'+f1(x-r*.3)+' '+f1(y-r*2.2)+' '+f1(x-r*.9)+' '+f1(y-r*1.9)+'Z" fill="'+c2+'" opacity=".75"/>'+
 '<path d="M'+f1(x+r*.2)+' '+f1(y-r*.9)+' Q'+f1(x+r*1.2)+' '+f1(y-r*1.3)+' '+f1(x+r*1.1)+' '+f1(y-r*1.9)+' Q'+f1(x+r*1.5)+' '+f1(y-r*1.2)+' '+f1(x+r*.5)+' '+f1(y-r*.7)+'Z" fill="#0002"/>';
 return sway(s,5+(x%4)*.5,(x%6))}
function mush(x,y,s,cap,line){var st=line===false?'':' stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"';
 return '<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-9 0 Q-7 -22 -6 -26 L6 -26 Q7 -22 9 0Z" fill="#fff0d4"'+st+'/><path d="M2 -24 L6 -26 Q7 -22 9 0 L3 0Z" fill="#0002"/><ellipse cx="0" cy="1" rx="14" ry="3" fill="#0003"/><path d="M-30 -24 Q-28 -52 0 -54 Q28 -52 30 -24 Q0 -17 -30 -24Z" fill="'+cap+'"'+st+'/><path d="M-22 -36 Q-18 -46 -6 -48" stroke="#fff" stroke-opacity=".6" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-12" cy="-32" r="4.5" fill="#fff"/><circle cx="10" cy="-40" r="5.5" fill="#fff"/><circle cx="18" cy="-29" r="3.5" fill="#fff"/><circle cx="-2" cy="-24" r="3" fill="#fff"/></g>'}
function crystal(x,y,h,w,c,line,delay){var d=delay||0,st=line?' stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"':'';
 return '<g><ellipse class="wqst-pulse" style="filter:blur(7px);animation-delay:-'+d+'s" cx="'+x+'" cy="'+f1(y-h*.5)+'" rx="'+f1(w*1.2)+'" ry="'+f1(h*.75)+'" fill="'+c+'" opacity=".3"/><g>'+
 '<path d="M'+f1(x-w/2)+' '+y+' L'+f1(x-w*.38)+' '+f1(y-h*.62)+' L'+x+' '+f1(y-h)+' L'+f1(x+w*.36)+' '+f1(y-h*.58)+' L'+f1(x+w/2)+' '+y+'Z" fill="'+c+'"'+st+'/>'+
 '<path d="M'+f1(x-w*.38)+' '+f1(y-h*.62)+' L'+x+' '+f1(y-h)+' L'+f1(x-w*.04)+' '+y+' L'+f1(x-w/2)+' '+y+'Z" fill="#fff" opacity=".42"/>'+
 '<path d="M'+x+' '+f1(y-h)+' L'+f1(x+w*.36)+' '+f1(y-h*.58)+' L'+f1(x+w/2)+' '+y+' L'+f1(x-w*.04)+' '+y+'Z" fill="#000" opacity=".2"/>'+
 '<path d="M'+f1(x-w*.2)+' '+f1(y-h*.5)+' L'+f1(x-w*.12)+' '+f1(y-h*.82)+'" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8" fill="none"/></g></g>'}
function cloudG(x,y,s,o){return '<g class="wqst-dr" style="animation-duration:'+f1(40+(x%30))+'s;animation-delay:-'+f1(x%20)+'s"><g transform="translate('+x+' '+y+') scale('+s+')" opacity="'+(o||1)+'"><rect x="-10" y="18" width="160" height="36" rx="18" fill="#fff"/><circle cx="0" cy="22" r="30" fill="#fff"/><circle cx="42" cy="2" r="44" fill="#fff"/><circle cx="92" cy="14" r="36" fill="#fff"/><circle cx="128" cy="28" r="24" fill="#fff"/><path d="M-10 50 Q70 60 150 50 L150 40 Q70 52 -10 40Z" fill="#b9d3ef" opacity=".7"/></g></g>'}
function blob(cx,cy,r,c,hl,line){var st=line?' stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"':'';return '<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+c+'"'+st+'/><path d="M'+f1(cx-r*.7)+' '+f1(cy-r*.2)+' A'+r*.75+' '+r*.75+' 0 0 1 '+f1(cx+r*.1)+' '+f1(cy-r*.72)+' A'+r*.9+' '+r*.9+' 0 0 0 '+f1(cx-r*.7)+' '+f1(cy-r*.2)+'Z" fill="'+hl+'" opacity=".6"/>'}
function shadowE(x,y,rx,ry,o){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#000" opacity="'+(o||.22)+'"/>'}
function flame(x,y,s,c1,c2){return '<g transform="translate('+x+' '+y+') scale('+s+')"><g class="wqst-fl"><path d="M0 0 C-14 -2 -16 -18 -6 -30 C-6 -20 -2 -18 0 -26 C2 -38 12 -42 10 -50 C20 -38 18 -10 8 -2 Q0 4 0 0Z" fill="'+c1+'" stroke="'+INK+'" stroke-width="2"/><path d="M0 -2 C-7 -4 -6 -14 -1 -20 C0 -14 4 -14 6 -22 C10 -14 8 -4 3 -2Z" fill="'+c2+'"/></g></g>'}

/* ---------- zones ---------- */
function haze(c,y0,y1,a){return '<defs><linearGradient id="HZ'+c.replace('#','')+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c+'" stop-opacity="0"/><stop offset="1" stop-color="'+c+'" stop-opacity="'+a+'"/></linearGradient></defs><rect x="-20" y="'+y0+'" width="1040" height="'+(y1-y0)+'" fill="url(#HZ'+c.replace('#','')+')"/>'}

var ZONES={};

/* WOODS */
ZONES.woods={
 sky:'linear-gradient(#3f9bea 0%,#78c4fb 25%,#b9e3ff 40%,#ffeccc 50%)',sun:[78,13,'#fff6c0'],ray:'255,250,210',fog:'255,244,214',
 clouds:function(){return cloudG(70,70,.9)+cloudG(380,40,.6,.9)+cloudG(560,95,.75)+cloudG(850,60,.5,.85)},
 far:function(){var s='<path d="M-10 252 L-10 205 L70 150 L120 190 L215 95 L300 175 L355 135 L450 200 L560 105 L670 190 L760 140 L870 185 L1010 120 L1010 252Z" fill="#a5bfe6"/>'+
  '<path d="M215 95 L246 128 L225 120 L212 135 L196 120 L186 128Z M560 105 L588 135 L570 128 L556 142 L540 128 L530 134Z M1010 120 L1010 150 L985 140 L970 150 L960 140 Z M70 150 L92 170 L70 165 L58 175 L48 168Z" fill="#fff" opacity=".6"/>'+
  '<path d="M-10 252 L-10 215 Q60 170 140 205 Q240 150 330 205 Q430 160 520 210 Q640 150 730 205 Q830 165 920 205 Q980 180 1010 200 L1010 252Z" fill="#8cb9c8"/>'+
  '<path d="M-10 252 L-10 232 Q110 205 220 232 Q330 210 450 235 Q570 208 690 236 Q800 214 900 234 Q960 222 1010 230 L1010 252Z" fill="#7fb7a2"/>'+haze('#ffeccc',130,252,.75);return s},
 mid:function(){var s='',i,x;for(i=0;i<26;i++){x=i*40+(i%3)*9-10;s+=pine(x,254,70+(i*37%40),46+(i*13%14),'#2a7448','#3a9157')}
  for(i=0;i<9;i++){x=i*125+25+(i%2)*30;s+=shadowE(x,262,48,9,.2)+rtree(x,262,24+(i*7%11),'#3f9e4f','#8be07c')}
  s+=shadowE(330,270,40,8,.22)+mush(330,270,.95,'#ff5a4a')+shadowE(690,268,32,7,.22)+mush(690,268,.7,'#b568ff')+mush(740,266,.45,'#ff7a5a');
  s+='<path d="M-10 262 Q200 250 380 262 T760 260 T1010 256 L1010 280 L-10 280Z" fill="#4fae55" opacity=".9"/>';return s},
 near:function(){var s='';
  s+='<g class="wqst-sw" style="animation-duration:7s"><path d="M-30 520 L-20 -40 L52 -40 L62 520Z" fill="#7a523e" stroke="'+INK+'" stroke-width="3"/><path d="M30 520 L28 -40 L52 -40 L62 520Z" fill="#0003"/><path d="M-8 120 Q8 150 6 200 M16 40 Q30 80 22 130 M2 300 Q18 340 12 400" stroke="#4b3022" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
  s+=blob(30,10,100,'#2f8f45','#6fd36b',1)+blob(100,-20,74,'#2a7a3c','#5fc86a',1)+blob(-10,110,62,'#2a7a3c','#5fc86a',1)+blob(120,70,44,'#35a04e','#8be07c',1);
  s+='<g class="wqst-sw" style="animation-duration:8s;animation-delay:-2s"><path d="M945 520 L952 -40 L1010 -40 L1030 520Z" fill="#7a523e" stroke="'+INK+'" stroke-width="3"/><path d="M990 520 L992 -40 L1010 -40 L1030 520Z" fill="#0003"/></g>';
  s+=blob(985,0,92,'#2f8f45','#6fd36b',1)+blob(910,-18,62,'#2a7a3c','#5fc86a',1)+blob(1020,110,56,'#2a7a3c','#5fc86a',1);
  s+=shadowE(60,486,70,12,.25)+mush(70,488,1.7,'#ff5a4a')+mush(135,492,.9,'#ffb23d')+shadowE(930,492,60,10,.25)+mush(935,494,1.2,'#b568ff');
  for(var i=0;i<9;i++){var x=i<5?150+i*24:810+(i-5)*28;s+=sway('<path d="M'+x+' 505 Q'+(x-9)+' 470 '+(x-3)+' 440 Q'+(x+8)+' 470 '+(x+10)+' 505Z" fill="#2f8f45" stroke="'+INK+'" stroke-width="2.4"/>',3+i*.3,i*.7)}
  var fl=[[205,490,'#ff7eb6'],[250,498,'#fff'],[840,490,'#ffd84d'],[880,500,'#ff7eb6']];fl.forEach(function(f){s+='<path d="M'+f[0]+' '+f[1]+' v-22" stroke="#2f8f45" stroke-width="3"/><g transform="translate('+f[0]+' '+(f[1]-26)+')">'+[0,72,144,216,288].map(function(a){return '<ellipse cx="0" cy="-7" rx="5" ry="7" fill="'+f[2]+'" stroke="'+INK+'" stroke-width="1.8" transform="rotate('+a+')"/>'}).join('')+'<circle r="4" fill="#ffd84d" stroke="'+INK+'" stroke-width="1.8"/></g>'});
  return s},
 tex:'grass',tint:'#6cc35a',tint2:'#2f7d3f',
 plane:function(){return '<div class="wqst-stripes" style="--sa:rgba(255,255,255,.08);--sb:rgba(0,0,0,.07)"></div><svg class="wqst-pls" viewBox="0 0 600 300" preserveAspectRatio="none"><path d="M283 0 L317 0 C322 70 352 110 350 170 C348 230 338 262 352 300 L238 300 C254 262 266 230 272 180 C280 130 278 60 283 0Z" fill="#d9b177" opacity=".92"/><path d="M283 0 C278 60 280 130 272 180 C266 230 254 262 238 300" stroke="#8a5a2a" stroke-opacity=".35" stroke-width="3" fill="none"/><path d="M317 0 C322 70 352 110 350 170 C348 230 338 262 352 300" stroke="#fff3c8" stroke-opacity=".35" stroke-width="3" fill="none"/></svg>'},
 hz:''
};

/* LAKE */
ZONES.lake={
 sky:'linear-gradient(#4fc3ea 0%,#93e0f2 28%,#d3f4f1 42%,#ffe6cf 50%)',sun:[24,15,'#fff0c0'],ray:'255,244,214',fog:'236,252,255',
 clouds:function(){return cloudG(520,60,.8)+cloudG(120,100,.55,.9)+cloudG(800,85,.7)},
 far:function(){var s='<path d="M-10 252 L-10 190 L90 130 L170 185 L270 105 L370 190 L450 150 L560 200 L680 120 L790 190 L880 140 L1010 190 L1010 252Z" fill="#8fc2d6"/>'+
  '<path d="M270 105 L298 135 L278 128 L264 144 L250 130 L240 138Z M680 120 L708 150 L690 142 L676 158 L660 143Z" fill="#fff" opacity=".6"/>'+
  '<path d="M-10 252 L-10 215 Q100 175 210 215 Q320 180 430 218 Q560 170 680 218 Q800 185 910 215 Q970 200 1010 210 L1010 252Z" fill="#6fa8a6"/>'+haze('#e9fbff',120,252,.8);return s},
 mid:function(){var s='',i;for(i=0;i<30;i++){var x=i*36+(i%4)*6-10;s+=pine(x,252,40+(i*23%28),28+(i*7%8),'#2d7d5a','#46a272')}
  s+='<path d="M110 256 Q180 238 270 256Z" fill="#6b8f5a"/>'+pine(160,252,76,48,'#2a7448','#3a9157')+pine(205,252,58,38,'#2a7448','#3a9157')+shadowE(190,258,70,5,.2);
  s+='<g class="wqst-bob" style="animation-delay:-1s"><path d="M640 262 L720 262 L706 276 L654 276Z" fill="#fff" stroke="'+INK+'" stroke-width="2"/><path d="M680 262 V212 L714 258Z" fill="#ffe6a8" stroke="'+INK+'" stroke-width="2"/><path d="M676 262 V222 L650 258Z" fill="#fff" stroke="'+INK+'" stroke-width="2"/><path d="M680 212 V204 l10 3 -10 3" fill="#ff5a4a"/></g>';
  s+='<path d="M-10 255 Q150 248 330 256 T700 254 T1010 255 L1010 262 L-10 262Z" fill="#8fd08a" opacity=".9"/>';
  for(i=0;i<14;i++){var rx=i<7?40+i*34:790+(i-7)*30;s+=sway('<path d="M'+rx+' 266 Q'+(rx-3)+' 240 '+(rx+1)+' '+(222+i%3*8)+'" stroke="#4b9a52" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="'+(rx-3)+'" y="'+(214+i%3*8)+'" width="6" height="18" rx="3" fill="#7a523e" stroke="'+INK+'" stroke-width="1.5"/>',3+i%4,i)}
  return s},
 refl:function(){return '<g transform="translate(0 500) scale(1 -1)" opacity=".4" filter="url(#WBLUR)"><path d="M-10 252 L-10 190 L90 130 L170 185 L270 105 L370 190 L450 150 L560 200 L680 120 L790 190 L880 140 L1010 190 L1010 252Z" fill="#6fa8c8"/></g><defs><filter id="WBLUR" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3 1.5"/></filter></defs>'},
 near:function(){var s='';
  s+='<path d="M-10 500 L-10 400 Q40 380 90 410 Q130 430 160 500Z" fill="#4b9a52" stroke="'+INK+'" stroke-width="3"/><path d="M-10 460 Q60 440 120 480 L130 500 L-10 500Z" fill="#2f7d3f"/>';
  s+='<path d="M1010 500 L1010 410 Q960 395 910 420 Q880 440 860 500Z" fill="#4b9a52" stroke="'+INK+'" stroke-width="3"/><path d="M1010 460 Q950 450 900 480 L890 500 L1010 500Z" fill="#2f7d3f"/>';
  s+='<path d="M20 420 L8 340 L36 340Z" fill="none"/>'+blob(110,478,34,'#9a93ab','#d6d1e2',1)+blob(75,490,24,'#8a839b','#c6c0d6',1);
  [[30,430,0],[58,440,1],[950,430,2],[978,445,3],[925,445,1]].forEach(function(c){s+=sway('<path d="M'+c[0]+' 500 Q'+(c[0]-3)+' '+(c[1]+30)+' '+c[0]+' '+c[1]+'" stroke="#3f8f48" stroke-width="4" fill="none"/><rect x="'+(c[0]-5)+'" y="'+(c[1]-34)+'" width="10" height="40" rx="5" fill="#7a523e" stroke="'+INK+'" stroke-width="2.4"/>',3.5+c[2],c[2]*1.3)});
  var pads=[[250,478,40],[400,492,30],[640,486,34],[760,496,26]];
  pads.forEach(function(p,i){s+='<g class="wqst-bob" style="animation-delay:-'+i*.8+'s"><ellipse cx="'+p[0]+'" cy="'+(p[1]+4)+'" rx="'+p[2]*1.05+'" ry="'+p[2]*.28+'" fill="#0a3b5a" opacity=".3"/><path d="M'+p[0]+' '+p[1]+' L'+(p[0]+p[2]*.9)+' '+(p[1]-p[2]*.12)+' A'+p[2]+' '+p[2]*.3+' 0 1 1 '+(p[0]+p[2]*.7)+' '+(p[1]+p[2]*.2)+'Z" fill="#4fc46a" stroke="'+INK+'" stroke-width="2.6" stroke-linejoin="round" transform="translate(0 0)"/><path d="M'+(p[0]-p[2]*.7)+' '+p[1]+' Q'+p[0]+' '+(p[1]-p[2]*.25)+' '+(p[0]+p[2]*.5)+' '+(p[1]-p[2]*.1)+'" stroke="#c9ffb0" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></g>'});
  s+='<g class="wqst-bob"><g transform="translate(250 468)">'+[0,45,90,135,180,225,270,315].map(function(a){return '<ellipse cx="0" cy="-11" rx="6" ry="12" fill="#ff9fcf" stroke="'+INK+'" stroke-width="2" transform="rotate('+a+')"/>'}).join('')+'<circle r="6" fill="#ffe14d" stroke="'+INK+'" stroke-width="2"/></g></g>';
  s+='<g class="wqst-bob" style="animation-delay:-2s"><g transform="translate(640 478) scale(.8)">'+[0,45,90,135,180,225,270,315].map(function(a){return '<ellipse cx="0" cy="-11" rx="6" ry="12" fill="#fff" stroke="'+INK+'" stroke-width="2" transform="rotate('+a+')"/>'}).join('')+'<circle r="6" fill="#ffe14d" stroke="'+INK+'" stroke-width="2"/></g></g>';
  return s},
 tex:'water',tint:'#8fe3f2',tint2:'#1779bd',
 plane:function(){return '<div class="wqst-shim"></div><div class="wqst-rip" style="left:30%;top:60%;animation-delay:-1s"></div><div class="wqst-rip" style="left:62%;top:40%;animation-delay:-3s"></div><div class="wqst-rip" style="left:46%;top:76%;animation-delay:-2s"></div>'},
 hz:'refl'
};

/* CAVES */
ZONES.caves={
 sky:'radial-gradient(ellipse 55% 60% at 50% 50%,#8f6fd8 0%,#5b3f9a 28%,#2e2063 58%,#140d33 100%)',sun:[50,48,'#a8f0ff'],ray:'170,240,255',fog:'150,110,230',dark:1,
 clouds:function(){return ''},
 far:function(){var s='',i,cols=['#1b1240','#2a1b5c','#3a2680','#4f33a3','#6a47c4','#8c66e0'];
  for(i=0;i<6;i++){var w=520-i*80,h=300-i*45,x0=500-w/2,y0=252;
   s+='<path d="M'+(x0)+' '+y0+' L'+(x0)+' '+(y0-h*.45)+' Q'+(x0+w*.02)+' '+(y0-h)+' '+500+' '+(y0-h)+' Q'+(x0+w*.98)+' '+(y0-h)+' '+(x0+w)+' '+(y0-h*.45)+' L'+(x0+w)+' '+y0+'Z" fill="'+cols[i]+'" stroke="#0e0828" stroke-width="2.5" opacity=".95"/>'}
  s+='<ellipse cx="500" cy="236" rx="44" ry="38" fill="#c9fbff" opacity=".9"/><ellipse cx="500" cy="236" rx="90" ry="66" fill="#8fe8ff" opacity=".35"/>';
  [[430,226,16,'#ff8fe8'],[575,230,18,'#7fe9ff'],[470,244,10,'#ffd4ff'],[540,246,12,'#9ff'],[505,214,14,'#c8a8ff']].forEach(function(c,k){s+=crystal(c[0],c[1]+18,c[2]*1.5,c[2]*.8,c[3],false,k)});
  s+=haze('#7a5ad8',120,252,.55);return s},
 mid:function(){var s='',cs=[['#5fe7ff',150,262,76,34],['#ff7fe6',232,266,58,26],['#b58cff',320,262,92,40],['#5fe7ff',690,264,84,36],['#ff7fe6',775,262,70,30],['#7fffc8',860,266,60,26]];
  cs.forEach(function(c,i){s+=shadowE(c[1],c[2]+4,c[4]*1.6,6,.35)+crystal(c[1],c[2],c[3]*1.15,c[4],c[0],true,i*.9)+crystal(c[1]+c[4]*.55,c[2]+2,c[3]*.6,c[4]*.6,c[0],true,i*.9+.5)});
  s+='<path d="M380 262 L400 238 L416 262Z M590 262 L606 232 L626 262Z" fill="#3a2a70" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"/>';return s},
 near:function(){var s='',i;
  s+='<path d="M-10 -10 L1010 -10 L1010 24 L960 18 L940 90 L910 24 L860 34 L840 110 L810 40 L760 22 L740 70 L716 26 L660 16 L640 48 L618 14 L560 30 L540 96 L512 28 L450 14 L430 60 L408 18 L350 26 L330 128 L300 30 L240 16 L218 74 L196 20 L140 32 L120 150 L90 36 L40 20 L20 90 L-10 30Z" fill="#241a4e" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
  s+='<path d="M330 128 L300 30 L318 26Z M120 150 L90 36 L108 30Z M540 96 L512 28 L530 24Z M840 110 L810 40 L828 36Z" fill="#6a4fc0" opacity=".5"/>';
  s+=crystal(60,512,240,120,'#4fe0ff',true,0)+crystal(140,512,140,70,'#ff7fe6',true,1.2)+crystal(20,512,110,60,'#b58cff',true,2.1);
  s+=crystal(950,512,260,120,'#ff7fe6',true,.6)+crystal(880,512,150,72,'#5fe7ff',true,1.8)+crystal(1000,512,110,60,'#7fffc8',true,2.6);
  s+='<path d="M300 520 L316 470 L332 520Z M690 520 L704 478 L722 520Z" fill="#3a2a70" stroke="'+INK+'" stroke-width="2.6" stroke-linejoin="round"/>';
  return s},
 tex:'stone',tint:'#4b3a86',tint2:'#1b1342',
 plane:function(){return '<div class="wqst-puddle"></div>'},
 hz:''
};

/* PEAK */
ZONES.peak={
 sky:'linear-gradient(#2a1650 0%,#6a2a7a 24%,#d4545a 42%,#ffb15e 50%)',sun:[60,46,'#ffd27a'],ray:'255,170,110',fog:'255,120,80',
 clouds:function(){return '<g opacity=".7">'+cloudG(100,60,.8,.45).replace(/#fff/g,'#8a4a8a')+cloudG(700,40,.9,.4).replace(/#fff/g,'#a2506e')+'</g>'},
 far:function(){var s='<path d="M-10 252 L-10 170 L60 120 L110 170 L190 80 L260 160 L330 130 L420 210 L520 150 L600 205 L700 120 L780 190 L860 100 L940 170 L1010 130 L1010 252Z" fill="#5a2f72"/>'+
  '<path d="M190 80 L214 112 L196 106 L186 120 L170 108Z M860 100 L882 130 L864 124 L852 136 L840 124Z M60 120 L80 146 L62 140 L48 150Z" fill="#ffd4b0" opacity=".6"/>'+
  '<path d="M190 80 L260 160 L230 150Z M860 100 L940 170 L900 160Z M700 120 L780 190 L745 180Z" fill="#ff9a4a" opacity=".3"/>'+
  '<path d="M-10 252 L-10 205 Q120 160 240 215 Q330 175 430 220 Q560 185 650 225 Q780 175 880 220 Q960 195 1010 210 L1010 252Z" fill="#43235e"/>'+haze('#ff9a5a',110,252,.6);return s},
 mid:function(){var s='';
  s+='<g class="wqst-smoke">'+[0,1,2,3].map(function(i){return '<circle class="wqst-sm" style="animation-delay:-'+i*2.2+'s" cx="660" cy="80" r="'+(34+i*5)+'" fill="#4a2a52" opacity=".7"/>'}).join('')+'</g>';
  s+=shadowE(640,262,250,14,.3);
  s+='<path d="M470 262 L590 98 Q610 82 640 80 Q670 82 690 98 L830 262Z" fill="#4b2a55" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
  s+='<path d="M640 80 Q670 82 690 98 L830 262 L700 262 L660 160Z" fill="#2a1a3a"/><path d="M510 210 L590 98 L612 90 L560 190Z" fill="#8a4a72" opacity=".5"/>';
  s+='<path d="M590 98 Q610 84 640 84 Q670 84 690 98 Q660 108 640 104 Q615 108 590 98Z" fill="#ffc24a" stroke="'+INK+'" stroke-width="2.4"/><ellipse cx="640" cy="92" rx="34" ry="7" fill="#fff2a8"/>';
  s+='<path class="wqst-lv" d="M628 104 Q618 150 632 190 Q624 230 600 262" stroke="#ff9a2a" stroke-width="9" fill="none" stroke-linecap="round"/><path class="wqst-lv" d="M652 104 Q668 140 660 175 Q690 220 710 262" stroke="#ff7a1a" stroke-width="7" fill="none" stroke-linecap="round" style="animation-delay:-1.3s"/>';
  s+='<path d="M628 104 Q618 150 632 190 Q624 230 600 262" stroke="#fff0a0" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".8"/>';
  [[120,262,60,34],[230,262,90,26],[900,262,100,30],[980,262,70,24]].forEach(function(r,i){s+=shadowE(r[0],264,r[3]*1.4,5,.3)+'<path d="M'+(r[0]-r[3])+' '+r[1]+' L'+(r[0]-r[3]*.5)+' '+(r[1]-r[2]*.7)+' L'+r[0]+' '+(r[1]-r[2])+' L'+(r[0]+r[3]*.55)+' '+(r[1]-r[2]*.6)+' L'+(r[0]+r[3])+' '+r[1]+'Z" fill="#3b2a52" stroke="'+INK+'" stroke-width="2.6" stroke-linejoin="round"/><path d="M'+(r[0]+r[3]*.55)+' '+(r[1]-r[2]*.6)+' L'+(r[0]+r[3])+' '+r[1]+' L'+r[0]+' '+r[1]+'Z" fill="#0004"/><path d="M'+(r[0]-r[3]*.5)+' '+(r[1]-r[2]*.7)+' L'+r[0]+' '+(r[1]-r[2])+' L'+(r[0]-r[3]*.1)+' '+(r[1]-r[2]*.6)+'Z" fill="#ff9a4a" opacity=".5"/>'});
  return s},
 near:function(){var s='';
  s+='<path d="M-10 520 L-10 380 L30 340 L70 372 L110 330 L150 400 L190 440 L230 520Z" fill="#2f2040" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/><path d="M-10 520 L-10 440 L40 430 L90 470 L130 520Z" fill="#1c1228"/><path d="M30 340 L70 372 L52 380 L34 360Z M110 330 L150 400 L128 380Z" fill="#ff9a4a" opacity=".55"/>';
  s+='<path d="M1010 520 L1010 360 L970 330 L930 380 L890 350 L850 420 L820 470 L790 520Z" fill="#2f2040" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/><path d="M1010 520 L1010 450 L960 440 L900 480 L870 520Z" fill="#1c1228"/><path d="M970 330 L930 380 L952 384Z M890 350 L850 420 L872 400Z" fill="#ff9a4a" opacity=".55"/>';
  s+='<path class="wqst-lv" d="M40 420 L54 450 L48 480 L70 500" stroke="#ff9a2a" stroke-width="4" fill="none" stroke-linecap="round"/><path class="wqst-lv" d="M960 440 L946 470 L958 500" stroke="#ff9a2a" stroke-width="4" fill="none" stroke-linecap="round" style="animation-delay:-1s"/>';
  return s},
 tex:'lava',tint:'#5a2d5a',tint2:'#1a0f20',
 plane:function(){return '<svg class="wqst-pls wqst-river" viewBox="0 0 600 300" preserveAspectRatio="none"><path d="M270 0 C280 60 230 90 250 140 C270 190 330 190 340 230 C350 270 300 290 320 300 L380 300 C360 280 410 260 400 220 C390 170 330 160 320 130 C310 90 350 60 322 0Z" fill="#ff7a1a" opacity=".85"/><path class="wqst-flow" d="M285 0 C295 60 245 90 265 140 C285 190 345 190 355 230 C365 270 315 290 335 300" stroke="#fff3a0" stroke-width="5" fill="none" stroke-dasharray="26 40" stroke-linecap="round"/></svg><div class="wqst-lavaglow"></div>'},
 hz:''
};

/* ARENA */
ZONES.arena={
 sky:'linear-gradient(#2f8fe6 0%,#6ec0fb 28%,#bfe8ff 42%,#fff0d2 50%)',sun:[82,12,'#fff6c0'],ray:'255,250,210',fog:'255,244,224',
 clouds:function(){return cloudG(60,60,.8)+cloudG(430,35,.55,.9)+cloudG(760,75,.7)},
 far:function(){var s='<path d="M-10 252 L-10 200 Q150 150 300 205 Q460 150 620 205 Q790 155 1010 200 L1010 252Z" fill="#9fb8d8"/><path d="M-10 252 L-10 225 Q200 195 400 225 Q620 190 820 225 Q930 210 1010 220 L1010 252Z" fill="#8fb7a0"/>';
  [[60,190],[180,176],[880,182],[960,168]].forEach(function(t,i){s+='<rect x="'+(t[0]-12)+'" y="'+t[1]+'" width="24" height="'+(252-t[1])+'" fill="#d9c9b0"/><path d="M'+(t[0]-16)+' '+t[1]+' L'+t[0]+' '+(t[1]-26)+' L'+(t[0]+16)+' '+t[1]+'Z" fill="#c9533d"/><rect x="'+(t[0]-3)+'" y="'+(t[1]+14)+'" width="6" height="12" rx="3" fill="#4a3a5a"/>'});
  return s+haze('#fff0d2',130,252,.7)},
 mid:function(){var s=shadowE(500,262,470,12,.22),i,x;
  s+='<path d="M60 262 L60 140 Q500 70 940 140 L940 262Z" fill="#e8d3a6" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/>';
  s+='<path d="M60 140 Q500 70 940 140 L940 160 Q500 92 60 160Z" fill="#fff0cf" stroke="'+INK+'" stroke-width="2.4"/>';
  
  for(i=0;i<22;i++){x=84+i*38.9;var yy=(function(x){var t=(x-60)/880;return 117-Math.sin(t*Math.PI)*0})(x);
   s+='<path d="M'+(x-11)+' 196 L'+(x-11)+' 182 A11 11 0 0 1 '+(x+11)+' 182 L'+(x+11)+' 196Z" fill="#3a2a4a"/>';
   s+='<path d="M'+(x-11)+' 240 L'+(x-11)+' 224 A11 11 0 0 1 '+(x+11)+' 224 L'+(x+11)+' 240Z" fill="#2a1d38"/>'}
  s+='<path d="M60 202 H940 M60 246 H940" stroke="'+INK+'" stroke-width="2.6" opacity=".6"/>';
  var cols=['#ff5a4a','#ffd84d','#5fb6ff','#7be07b','#ff7eb6','#fff'];
  for(i=0;i<60;i++){var cx=78+i*14.3,cy=162-Math.sin(((cx-60)/880)*Math.PI)*22+((i*7)%3)*2;s+='<circle cx="'+f1(cx)+'" cy="'+f1(cy)+'" r="4.6" fill="'+cols[i%6]+'" stroke="'+INK+'" stroke-width="1.4" class="wqst-crowd" style="animation-delay:-'+f1((i*.37)%2)+'s"/>'}
  [[170,'#ff5a4a'],[500,'#5fb6ff'],[830,'#ffd84d']].forEach(function(f,k){var fy=100-Math.sin(((f[0]-60)/880)*Math.PI)*22+22;s+='<path d="M'+f[0]+' '+(fy+20)+' V'+(fy-44)+'" stroke="'+INK+'" stroke-width="3"/>'+sway('<path d="M'+f[0]+' '+(fy-44)+' q22 -6 40 4 q-6 10 0 18 q-20 -8 -40 -2Z" fill="'+f[1]+'" stroke="'+INK+'" stroke-width="2.4" stroke-linejoin="round"/>',2+k*.3,k*.5,'wqst-flag')});
  return s},
 near:function(){var s='',cols=[[60,0],[950,1]];
  cols.forEach(function(c){var x=c[0];
   s+=shadowE(x,500,90,12,.3)+'<rect x="'+(x-58)+'" y="470" width="116" height="30" rx="5" fill="#d8c8aa" stroke="'+INK+'" stroke-width="3"/><rect x="'+(x-48)+'" y="440" width="96" height="30" rx="4" fill="#e8dbc0" stroke="'+INK+'" stroke-width="3"/>';
   s+='<path d="M'+(x-38)+' 440 L'+(x-34)+' 40 L'+(x+34)+' 40 L'+(x+38)+' 440Z" fill="#f2e6cc" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round"/><path d="M'+(x+6)+' 440 L'+(x+10)+' 40 L'+(x+34)+' 40 L'+(x+38)+' 440Z" fill="#0002"/>';
   for(var k=-2;k<=2;k++)s+='<path d="M'+(x+k*14)+' 60 V430" stroke="#c9b894" stroke-width="3" stroke-linecap="round"/>';
   s+='<rect x="'+(x-52)+'" y="12" width="104" height="30" rx="5" fill="#d8c8aa" stroke="'+INK+'" stroke-width="3"/><rect x="'+(x-60)+'" y="-6" width="120" height="22" rx="5" fill="#e8dbc0" stroke="'+INK+'" stroke-width="3"/>';
   var tx=c[1]?x-72:x+72;s+='<path d="M'+tx+' 330 V280" stroke="'+INK+'" stroke-width="3"/>'+'<path d="M'+(tx-14)+' 280 L'+(tx-10)+' 300 L'+(tx+10)+' 300 L'+(tx+14)+' 280Z" fill="#5a3b2e" stroke="'+INK+'" stroke-width="2.4"/>'+flame(tx,282,.9,'#ff8a2a','#ffe27a')});
  s+='<path d="M120 -6 L120 70 L156 52 L192 70 L192 -6Z" fill="#c9533d" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round" class="wqst-bn"/><path d="M810 -6 L810 70 L846 52 L882 70 L882 -6Z" fill="#3d7ac9" stroke="'+INK+'" stroke-width="3" stroke-linejoin="round" class="wqst-bn" style="animation-delay:-1.4s"/>';
  s+='<path d="M140 18 l16 14 l16 -14 M830 18 l16 14 l16 -14" stroke="#ffd84d" stroke-width="4" fill="none" stroke-linecap="round"/>';
  return s},
 tex:'sand',tint:'#f0d49a',tint2:'#c99a58',
 plane:function(){return '<svg class="wqst-pls" viewBox="0 0 600 300" preserveAspectRatio="none"><g fill="none" stroke="#9a6a3a" stroke-opacity=".5" stroke-width="3"><ellipse cx="300" cy="160" rx="250" ry="140"/><ellipse cx="300" cy="160" rx="180" ry="96"/><ellipse cx="300" cy="160" rx="90" ry="46"/></g><path d="M300 20 V300 M50 160 H550" stroke="#9a6a3a" stroke-opacity=".3" stroke-width="3"/></svg>'},
 hz:''
};

/* ---------- CSS ---------- */
function injectCSS(){
  if(cssDone||document.getElementById('wq-stage-css')){cssDone=true;return}
  cssDone=true;
  var tx={grass:texGrass(),water:texWater(),stone:texStone(),lava:texLava(),sand:texSand(),spark:texSparkle()};
  var c='.wqst{position:absolute;inset:0;overflow:hidden;container-type:size;isolation:isolate;background:#1a1a2a}'+
'.wqst *{box-sizing:border-box}'+
'.wqst-l{position:absolute;inset:-3%;translate:calc(var(--px,0)*var(--d,0)*1px) calc(var(--py,0)*var(--d,0)*.5px);pointer-events:none}'+
'.wqst-l>svg,.wqst-ar{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}'+
'.wqst-sky{position:absolute;inset:0}'+
'.wqst-sun{position:absolute;inset:0}'+
'.wqst-rays{position:absolute;inset:0;animation:wqst-ray 7s ease-in-out infinite alternate;opacity:.8}'+
'.wqst-gr{position:absolute;left:0;right:0;top:50%;bottom:0;overflow:hidden}'+
'.wqst-gf{position:absolute;inset:0}'+
'.wqst-pw{position:absolute;inset:0;perspective:70cqh;perspective-origin:50% 66%}'+
'.wqst-pl{position:absolute;left:-300%;width:700%;bottom:0;height:760%;transform-origin:50% 100%;transform:rotateX(65deg);-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 11%);mask-image:linear-gradient(to bottom,transparent 0,#000 11%);overflow:hidden}'+
'.wqst-tx{position:absolute;inset:0;background-repeat:repeat}'+
'.wqst-pl>.wqst-pls{position:absolute;left:20%;width:60%;top:0;height:100%;display:block}'+
'.wqst-stripes{position:absolute;inset:0;background:repeating-linear-gradient(0deg,var(--sa) 0 14cqw,var(--sb) 14cqw 28cqw)}'+
'.wqst-hzl{position:absolute;left:0;right:0;top:0;height:16%;pointer-events:none}'+
'.wqst-refl{position:absolute;inset:-3%;pointer-events:none;opacity:.9}'+
'.wqst-refl svg{position:absolute;inset:0;width:100%;height:100%}'+
'.wqst-fog{position:absolute;left:-10%;width:120%;pointer-events:none;animation:wqst-fogd 22s ease-in-out infinite alternate}'+
'.wqst-vg{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 80% 70% at 50% 55%,transparent 55%,rgba(10,5,30,.38) 100%)}'+
'.wqst-bn{transform-box:fill-box;transform-origin:50% 0;animation:wqst-sway 3.2s ease-in-out infinite alternate}'+
/* zone textures */
'.wqst-woods .wqst-tx{background-image:'+tx.grass+';background-size:26cqw 26cqw}'+
'.wqst-lake .wqst-tx{background-image:'+tx.water+';background-size:26cqw 26cqw}'+
'.wqst-caves .wqst-tx{background-image:'+tx.stone+';background-size:30cqw 30cqw}'+
'.wqst-peak .wqst-tx{background-image:'+tx.lava+';background-size:30cqw 30cqw}'+
'.wqst-arena .wqst-tx{background-image:'+tx.sand+';background-size:26cqw 26cqw}'+
'.wqst-lake .wqst-shim{position:absolute;left:0;right:0;top:-26cqw;bottom:0;background:'+tx.spark+';background-size:26cqw 26cqw;opacity:.8;animation:wqst-flowy 9s linear infinite}'+
'.wqst-lake .wqst-tx{top:-26cqw;animation:wqst-flowy 24s linear infinite;bottom:0}'+
'.wqst-peak .wqst-tx{top:-30cqw;animation:wqst-flowy2 40s linear infinite;bottom:0}'+
'.wqst-rip{position:absolute;width:20%;aspect-ratio:2/1;border:5px solid rgba(255,255,255,.7);border-radius:50%;animation:wqst-rip 5s ease-out infinite;opacity:0}'+
'.wqst-puddle{position:absolute;left:20%;right:20%;top:20%;bottom:10%;background:radial-gradient(ellipse,rgba(120,230,255,.45),transparent 65%);animation:wqst-glow 3.4s ease-in-out infinite alternate}'+
'.wqst-lavaglow{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(255,140,30,.38),transparent 60%);animation:wqst-glow 2.6s ease-in-out infinite alternate}'+
'.wqst-river path:first-child{filter:drop-shadow(0 0 14px #ff7a1a)}'+
'.wqst-flow{animation:wqst-dash 3.5s linear infinite}'+
/* animations */
'.wqst-sw{transform-box:fill-box;transform-origin:50% 100%;animation:wqst-sway 5s ease-in-out infinite alternate}'+
'.wqst-flag{transform-origin:0 50%}'+
'.wqst-dr{animation:wqst-drift 50s ease-in-out infinite alternate}'+
'.wqst-bob{animation:wqst-bob 3.6s ease-in-out infinite alternate}'+
'.wqst-pulse{transform-box:fill-box;transform-origin:50% 50%;animation:wqst-pulse 3.2s ease-in-out infinite alternate}'+
'.wqst-fl{transform-box:fill-box;transform-origin:50% 100%;animation:wqst-flick .45s ease-in-out infinite alternate}'+
'.wqst-lv{stroke-dasharray:3 0;animation:wqst-lava 2.2s ease-in-out infinite alternate}'+
'.wqst-sm{transform-box:fill-box;transform-origin:50% 100%;animation:wqst-smoke 8s linear infinite}'+
'.wqst-crowd{animation:wqst-cheer 1.1s ease-in-out infinite alternate}'+
'@keyframes wqst-sway{from{transform:rotate(-1.6deg) skewX(-1.2deg)}to{transform:rotate(1.6deg) skewX(1.2deg)}}'+
'@keyframes wqst-drift{from{transform:translateX(-50px)}to{transform:translateX(70px)}}'+
'@keyframes wqst-bob{from{transform:translateY(-2px)}to{transform:translateY(3px)}}'+
'@keyframes wqst-pulse{from{opacity:.15}to{opacity:.55}}'+
'@keyframes wqst-flick{from{transform:scale(1,.9) skewX(-3deg)}to{transform:scale(.94,1.08) skewX(3deg)}}'+
'@keyframes wqst-lava{from{opacity:.75;filter:brightness(1)}to{opacity:1;filter:brightness(1.35)}}'+
'@keyframes wqst-smoke{0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.7}100%{transform:translate(40px,-150px) scale(2.2);opacity:0}}'+
'@keyframes wqst-cheer{from{transform:translateY(0)}to{transform:translateY(-3px)}}'+
'@keyframes wqst-ray{from{opacity:.35}to{opacity:.85}}'+
'@keyframes wqst-fogd{from{transform:translateX(-4%)}to{transform:translateX(4%)}}'+
'@keyframes wqst-flowy{to{transform:translateY(26cqw)}}'+
'@keyframes wqst-flowy2{to{transform:translateY(30cqw)}}'+
'@keyframes wqst-rip{0%{transform:scale(.2);opacity:.9}100%{transform:scale(1.6);opacity:0}}'+
'@keyframes wqst-glow{from{opacity:.45}to{opacity:1}}'+
'@keyframes wqst-dash{to{stroke-dashoffset:-132}}'+
'@keyframes wqst-pop{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.12);opacity:1}100%{transform:scale(1);opacity:1}}'+
'@keyframes wqst-bub{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-70px);opacity:0}}'+
'@keyframes wqst-tw{from{opacity:.55}to{opacity:1}}'+
/* scenes */
'.wqst-scene{display:block;width:100%;height:auto}'+
'.wqst-scene .ln{stroke:'+INK+';stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}'+
'.wqst-scene .wqst-pop{transform-box:fill-box;transform-origin:50% 100%;animation:wqst-pop .55s cubic-bezier(.3,1.5,.5,1) both}'+
'.wqst-scene .wqst-bubb{animation:wqst-bub 2.6s ease-in infinite}'+
'.wqst-scene .wqst-twk{animation:wqst-tw 1.2s ease-in-out infinite alternate}'+
'.wqst-scene .wqst-gl{animation:wqst-glow 1.6s ease-in-out infinite alternate}'+
'@media(prefers-reduced-motion:reduce){.wqst *{animation:none!important}.wqst-scene *{animation:none!important}}';
  var st=document.createElement('style');st.id='wq-stage-css';st.textContent=c;document.head.appendChild(st);
}

/* ---------- bg ---------- */
function bg(zoneId){
  injectCSS();
  var id=ZONES[zoneId]?zoneId:'woods',Z=ZONES[id],u=++uid;
  var sx=Z.sun[0],sy=Z.sun[1];
  var html='<div class="wqst wqst-'+id+'" data-zone="'+id+'" aria-hidden="true">';
  html+='<div class="wqst-l" style="--d:2"><div class="wqst-sky" style="background:'+Z.sky+'"></div>'+
   '<div class="wqst-sun" style="background:radial-gradient(circle at '+sx+'% '+sy+'%,'+Z.sun[2]+' 0,'+Z.sun[2]+'cc 3%,'+Z.sun[2]+'55 12%,transparent 38%)"></div>'+
   '<div class="wqst-rays" style="background:repeating-conic-gradient(from 180deg at '+sx+'% '+sy+'%,rgba('+Z.ray+',0) 0 5deg,rgba('+Z.ray+',.34) 5deg 8deg,rgba('+Z.ray+',0) 8deg 15deg);-webkit-mask-image:conic-gradient(from 180deg at '+sx+'% '+sy+'%,#000 0deg 80deg,transparent 80deg);mask-image:conic-gradient(from 180deg at '+sx+'% '+sy+'%,#000 0deg 80deg,transparent 80deg);-webkit-mask-composite:source-over"></div>'+
   '<svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'+Z.clouds()+'</svg></div>';
  html+='<div class="wqst-l" style="--d:6"><svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'+Z.far()+'</svg></div>';
  html+='<div class="wqst-gr"><div class="wqst-gf" style="background:linear-gradient('+Z.tint+','+Z.tint2+')"></div><div class="wqst-pw"><div class="wqst-pl"><div class="wqst-tx"></div>'+Z.plane()+'</div></div>'+
   '<div class="wqst-hzl" style="background:linear-gradient(rgba('+Z.fog+',.75),rgba('+Z.fog+',0))"></div>'+
   '<div style="position:absolute;inset:0;background:radial-gradient(ellipse 70% 100% at 50% 100%,transparent 30%,rgba(0,0,0,.22))"></div></div>';
  if(Z.hz==='refl')html+='<div class="wqst-refl" style="top:50%;bottom:-3%;overflow:hidden"><svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice" style="top:-50%;height:200%">'+Z.refl()+'</svg></div>';
  html+='<div class="wqst-l" style="--d:12"><svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'+Z.mid()+'</svg></div>';
  html+='<div class="wqst-fog" style="top:42%;height:16%;background:linear-gradient(transparent,rgba('+Z.fog+',.5),transparent)"></div>';
  html+='<div class="wqst-l" style="--d:26"><svg viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">'+Z.near()+'</svg></div>';
  html+='<div class="wqst-fog" style="bottom:0;height:22%;animation-duration:30s;background:linear-gradient(transparent,rgba('+Z.fog+',.28))"></div>';
  html+='<div class="wqst-vg"></div></div>';
  return html.replace(/WBLUR/g,'WBLUR'+u);
}

/* ---------- parallax ---------- */
function parallax(root){
  if(!root)return function(){};
  injectCSS();
  if(reduced()){root.style.setProperty('--px','0');root.style.setProperty('--py','0');return function(){}}
  var tx=0,ty=0,cx=0,cy=0,last=-1e9,raf=0,alive=true;
  function mv(e){var r=root.getBoundingClientRect();if(!r.width||!r.height)return;tx=clamp(((e.clientX-r.left)/r.width-.5)*2,-1,1);ty=clamp(((e.clientY-r.top)/r.height-.5)*2,-1,1);last=performance.now()}
  function tick(now){
    if(!alive)return;
    if(!root.isConnected){stop();return}
    var idle=now-last>2500,gx=idle?Math.sin(now/5200)*.5:tx,gy=idle?Math.cos(now/7300)*.2:ty;
    cx+=(gx-cx)*.05;cy+=(gy-cy)*.05;
    root.style.setProperty('--px',cx.toFixed(3));root.style.setProperty('--py',cy.toFixed(3));
    raf=requestAnimationFrame(tick);
  }
  function stop(){alive=false;if(raf)cancelAnimationFrame(raf);window.removeEventListener('pointermove',mv)}
  window.addEventListener('pointermove',mv,{passive:true});
  raf=requestAnimationFrame(tick);
  return stop;
}

/* ---------- puzzle scenes ---------- */
function gradDef(id,a,b,x2,y2){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(x2||0)+'" y2="'+(y2==null?1:y2)+'"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>'}
function frame(u,defs,inner){return '<svg class="wqst-scene" viewBox="0 0 400 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true"><defs><clipPath id="c'+u+'"><rect width="400" height="260" rx="18"/></clipPath>'+defs+'</defs><g clip-path="url(#c'+u+')">'+inner+'</g><rect x="1.5" y="1.5" width="397" height="257" rx="17" fill="none" stroke="'+INK+'" stroke-width="3"/></svg>'}
function popc(i,vis){return i===vis-1?' wqst-pop':''}
function sparkle(x,y,s,c,d){return '<path class="wqst-twk" style="animation-delay:-'+(d||0)+'s" d="M'+x+' '+(y-8*s)+' Q'+(x+1.5*s)+' '+(y-1.5*s)+' '+(x+8*s)+' '+y+' Q'+(x+1.5*s)+' '+(y+1.5*s)+' '+x+' '+(y+8*s)+' Q'+(x-1.5*s)+' '+(y+1.5*s)+' '+(x-8*s)+' '+y+' Q'+(x-1.5*s)+' '+(y-1.5*s)+' '+x+' '+(y-8*s)+'Z" fill="'+(c||'#fff6a8')+'"/>'}
function sCloud(x,y,s){return '<g transform="translate('+x+' '+y+') scale('+s+')" fill="#fff"><circle r="12"/><circle cx="16" cy="-6" r="16"/><circle cx="34" cy="0" r="12"/><rect x="-12" y="2" width="56" height="10" rx="5"/></g>'}
function ease(t){t=clamp(t,0,1);return t*t*(3-2*t)}

function sBridge(p,u){
  var N=7,vis=Math.floor(p*N+1e-6),s='',i;
  s+='<rect width="400" height="260" fill="url(#sk'+u+')"/><circle cx="330" cy="46" r="26" fill="#fff7c4" opacity=".9"/><circle cx="330" cy="46" r="40" fill="#fff7c4" opacity=".3"/>'+sCloud(60,50,1)+sCloud(220,34,.7);
  s+='<path d="M0 170 L50 120 L100 165 L160 110 L215 165 L270 125 L330 160 L400 118 L400 200 L0 200Z" fill="#b6c8ee" opacity=".7"/>';
  s+='<rect y="214" width="400" height="46" fill="url(#wt'+u+')"/>'+[0,1,2,3,4].map(function(k){return '<path class="wqst-twk" style="animation-delay:-'+k*.3+'s" d="M'+(130+k*30)+' '+(228+k%2*8)+' q8 -4 16 0 t16 0" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" fill="none" stroke-linecap="round"/>'}).join('');
  s+='<path d="M0 150 L120 150 L116 175 L124 200 L110 230 L116 260 L0 260Z" fill="#8a6a4a" class="ln"/><path d="M0 150 L120 150 L120 164 L0 164Z" fill="#5fb85a" class="ln"/><path d="M0 164 L120 164 L116 175 L124 200 L110 230 L116 260 L90 260 L96 220 L90 190Z" fill="#0002"/>';
  s+='<path d="M400 150 L280 150 L284 175 L276 200 L290 230 L284 260 L400 260Z" fill="#8a6a4a" class="ln"/><path d="M400 150 L280 150 L280 164 L400 164Z" fill="#5fb85a" class="ln"/><path d="M400 164 L280 164 L284 175 L276 200 L290 230 L284 260 L310 260 L304 220 L310 190Z" fill="#0002"/>';
  s+='<g stroke="#2f8f45" stroke-width="3" stroke-linecap="round"><path d="M20 150 v-8 M30 150 v-12 M40 150 v-7 M350 150 v-9 M362 150 v-13 M376 150 v-7"/></g>';
  s+='<g class="ln"><path d="M60 150 V108 H90 V150" fill="#a6764a"/><path d="M52 108 L75 88 L98 108Z" fill="#e0654a"/></g>';
  // pile of planks
  var left=N-vis;for(i=0;i<Math.min(left,4);i++)s+='<rect class="ln" x="14" y="'+(140-i*7)+'" width="40" height="7" rx="1.5" fill="#c98a4b"/>';
  var x0=120,w=160/N;
  for(i=0;i<N;i++){var x=x0+i*w;
   if(i<vis)s+='<g class="'+popc(i,vis).trim()+'"><rect class="ln" x="'+f1(x+1)+'" y="144" width="'+f1(w-2)+'" height="15" rx="2" fill="'+(i%2?'#d89a55':'#c98a4b')+'"/><path d="M'+f1(x+4)+' 149.5 H'+f1(x+w-5)+'" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-linecap="round"/><circle cx="'+f1(x+4.5)+'" cy="153" r="1.3" fill="'+INK+'"/><circle cx="'+f1(x+w-4.5)+'" cy="153" r="1.3" fill="'+INK+'"/></g>';
   else s+='<rect x="'+f1(x+1)+'" y="144" width="'+f1(w-2)+'" height="15" rx="2" fill="#fff" fill-opacity=".35" stroke="'+INK+'" stroke-width="2" stroke-dasharray="4 3" opacity=".7" class="wqst-twk" style="animation-delay:-'+i*.2+'s"/>'}
  if(p>=.999){s+='<g class="wqst-pop"><path d="M120 146 V118 M280 146 V118" class="ln" stroke-width="5"/><path d="M120 120 Q200 142 280 120 M120 134 Q200 154 280 134" stroke="#8a5a3a" stroke-width="3" fill="none" stroke-linecap="round"/></g>'+sparkle(200,120,1.4,'#fff6a8',0)+sparkle(150,110,1,'#fff',.4)+sparkle(255,112,1.1,'#fff',.8)}
  return frame(u,gradDef('sk'+u,'#6ec6ff','#e4f6ff')+gradDef('wt'+u,'#4fb6f0','#1a79c0'),s)}

function sBakery(p,u){
  var N=16,vis=Math.round(p*N),s='',i;
  s+='<rect width="400" height="260" fill="#ffe6c4"/><rect y="170" width="400" height="90" fill="#c98a5a"/><path d="M0 170 H400" class="ln"/>';
  for(i=0;i<9;i++)s+='<path d="M'+(i*50)+' 170 L'+(i*50-30)+' 260" stroke="#a8693f" stroke-width="2" opacity=".6"/>';
  // awning
  for(i=0;i<8;i++)s+='<path d="M'+(i*50)+' 0 H'+(i*50+50)+' V28 Q'+(i*50+25)+' 46 '+(i*50)+' 28Z" fill="'+(i%2?'#fff':'#ff6b5a')+'" class="ln"/>';
  // window
  s+='<rect x="300" y="64" width="78" height="76" rx="8" fill="#bfe6ff" class="ln"/><circle cx="350" cy="90" r="11" fill="#fff0a0"/><path d="M339 64 V140 M300 102 H378" stroke="'+INK+'" stroke-width="2.4"/>';
  // shelf with bread
  s+='<rect x="18" y="124" width="86" height="8" rx="2" fill="#a6764a" class="ln"/><ellipse cx="42" cy="114" rx="20" ry="10" fill="#e8b062" class="ln"/><path d="M32 110 l4 6 M42 108 l4 6 M52 110 l4 6" stroke="#b97a3a" stroke-width="2.2" stroke-linecap="round"/><circle cx="82" cy="112" r="11" fill="#f2c27a" class="ln"/><path d="M76 110 q6 -4 12 0" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none"/>';
  s+='<rect x="18" y="74" width="86" height="8" rx="2" fill="#a6764a" class="ln"/><path d="M30 74 q0 -22 14 -22 q14 0 14 22Z" fill="#fff" class="ln"/><circle cx="82" cy="62" r="12" fill="#ff9fb8" class="ln"/><circle cx="82" cy="62" r="4" fill="#fff"/>';
  // counter
  s+='<rect x="0" y="196" width="400" height="64" fill="#e0a56a" class="ln"/><rect x="0" y="196" width="400" height="12" fill="#f4c88e" class="ln"/>';
  // jar
  var jl=128,jr=272,jt=92,jb=206;
  s+='<ellipse cx="200" cy="208" rx="86" ry="8" fill="#000" opacity=".18"/>';
  s+='<path d="M'+(jl+6)+' '+jt+' Q'+(jl-6)+' '+(jt+30)+' '+(jl-2)+' '+(jt+60)+' L'+(jl-2)+' '+(jb-18)+' Q'+(jl-2)+' '+jb+' '+(jl+16)+' '+jb+' L'+(jr-16)+' '+jb+' Q'+(jr+2)+' '+jb+' '+(jr+2)+' '+(jb-18)+' L'+(jr+2)+' '+(jt+60)+' Q'+(jr+6)+' '+(jt+30)+' '+(jr-6)+' '+jt+'Z" fill="#e6f6ff" fill-opacity=".55"/>';
  var cols=4,rows=Math.ceil(N/cols),cw=(jr-jl-14)/cols;
  for(i=0;i<N;i++){if(i>=vis)break;var r=Math.floor(i/cols),c=i%cols,cxp=jl+9+cw*(c+.5)+(r%2?cw*.18:-cw*.1),cyp=jb-14-r*24-(c%2)*3;
   s+='<g class="'+popc(i,vis).trim()+'"><circle cx="'+f1(cxp)+'" cy="'+f1(cyp)+'" r="17" fill="#dd9a50" class="ln"/><circle cx="'+f1(cxp-4)+'" cy="'+f1(cyp-5)+'" r="3.2" fill="#5a3320"/><circle cx="'+f1(cxp+6)+'" cy="'+f1(cyp-1)+'" r="2.8" fill="#5a3320"/><circle cx="'+f1(cxp-2)+'" cy="'+f1(cyp+7)+'" r="3" fill="#5a3320"/><path d="M'+f1(cxp-11)+' '+f1(cyp-6)+' q4 -8 11 -9" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>'}
  s+='<path d="M'+(jl+6)+' '+jt+' Q'+(jl-6)+' '+(jt+30)+' '+(jl-2)+' '+(jt+60)+' L'+(jl-2)+' '+(jb-18)+' Q'+(jl-2)+' '+jb+' '+(jl+16)+' '+jb+' L'+(jr-16)+' '+jb+' Q'+(jr+2)+' '+jb+' '+(jr+2)+' '+(jb-18)+' L'+(jr+2)+' '+(jt+60)+' Q'+(jr+6)+' '+(jt+30)+' '+(jr-6)+' '+jt+'Z" fill="none" class="ln" stroke-width="3"/>';
  s+='<path d="M'+(jl+10)+' '+(jt+16)+' Q'+(jl+2)+' '+(jt+50)+' '+(jl+4)+' '+(jb-30)+'" stroke="#fff" stroke-opacity=".7" stroke-width="6" fill="none" stroke-linecap="round"/>';
  // label heart
  s+='<rect x="168" y="150" width="64" height="28" rx="8" fill="#fff" class="ln" opacity=".95"/><path d="M200 172 C186 162 190 154 196 155 Q200 156 200 160 Q200 156 204 155 C210 154 214 162 200 172Z" fill="#ff6b8a" stroke="'+INK+'" stroke-width="1.6"/>';
  // lid
  s+='<rect x="'+(jl+4)+'" y="'+(jt-12)+'" width="'+(jr-jl-8)+'" height="16" rx="7" fill="#ff8a5a" class="ln"/><path d="M'+(jl+12)+' '+(jt-8)+' H'+(jl+60)+'" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><circle cx="200" cy="'+(jt-20)+'" r="9" fill="#ffd84d" class="ln"/>';
  if(vis>=N){s+=sparkle(120,90,1.5,'#fff6a8',0)+sparkle(285,104,1.2,'#fff',.5)+sparkle(210,70,1.1,'#fff6a8',.9)+'<path class="wqst-gl" d="M150 70 q-8 -12 0 -22 M200 62 q8 -12 0 -22 M250 70 q-8 -12 0 -22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>'}
  s+='<rect x="146" y="226" width="108" height="22" rx="6" fill="#fff" class="ln"/><rect x="152" y="232" width="'+f1(96*p)+'" height="10" rx="4" fill="#ff8a5a"/>';
  return frame(u,'',s)}

function sChest(p,u){
  var o=ease((p-.12)/.88),s='';
  s+='<rect width="400" height="260" fill="url(#bk'+u+')"/>';
  for(var i=0;i<7;i++)s+='<path d="M'+(i*70-10)+' 0 L'+(i*70+10)+' 0 L'+(i*70+30)+' 70" stroke="#1a3a4a" stroke-width="3" opacity=".25"/>';
  s+='<ellipse cx="200" cy="228" rx="150" ry="24" fill="#2a6a78" opacity=".7"/><ellipse cx="200" cy="226" rx="120" ry="18" fill="#4fa0a8" opacity=".5"/>';
  // light beam
  if(o>0)s+='<path d="M120 150 L40 -10 L360 -10 L280 150Z" fill="url(#bm'+u+')" opacity="'+f1(o)+'" class="wqst-gl"/>';
  s+='<ellipse cx="200" cy="224" rx="104" ry="12" fill="#000" opacity=".25"/>';
  // base
  s+='<path d="M110 150 H290 L284 216 Q200 232 116 216Z" fill="#b8763e" class="ln"/><path d="M200 150 H290 L284 216 Q240 224 200 226Z" fill="#000" opacity=".14"/>';
  s+='<path d="M140 156 V222 M200 156 V228 M260 156 V222" stroke="#8a5528" stroke-width="2" opacity=".7"/>';
  s+='<rect x="106" y="146" width="188" height="14" rx="4" fill="#f2c24a" class="ln"/><rect x="164" y="190" width="72" height="12" rx="3" fill="#f2c24a" class="ln" opacity="0"/>';
  // cavity
  var lift=o*38,hh=44*(1-o*.82);
  s+='<ellipse cx="200" cy="148" rx="90" ry="'+f1(4+o*12)+'" fill="#3a1c0f" class="ln"/>';
  if(o>.05)s+='<ellipse cx="200" cy="'+f1(148-o*3)+'" rx="'+f1(80)+'" ry="'+f1(2+o*9)+'" fill="#ffe27a" opacity="'+f1(o)+'"/>';
  // gold heap
  if(p>.35){var hg=ease((p-.35)/.65)*20;s+='<g class="wqst-gl"><path d="M120 148 Q160 '+f1(142-hg)+' 200 '+f1(138-hg*1.2)+' Q244 '+f1(142-hg)+' 280 148Z" fill="#ffd84d" class="ln"/>'+[[150,142],[176,136],[204,134],[232,138],[256,143]].map(function(c,k){return '<circle cx="'+c[0]+'" cy="'+f1(c[1]-hg*(k%2?1:.8))+'" r="7" fill="#ffe680" class="ln"/><path d="M'+(c[0]-3)+' '+f1(c[1]-hg*(k%2?1:.8))+' h6" stroke="#c99a1a" stroke-width="2"/>'}).join('')+'<g transform="translate(206 '+f1(126-hg*1.3)+')"><path d="M0 -10 L8 0 L0 10 L-8 0Z" fill="#7be8ff" class="ln"/><path d="M0 -10 L-4 0 L0 4Z" fill="#fff" opacity=".7"/></g></g>'}
  // lid front (lifts and thins)
  var ly=146-lift;
  s+='<path d="M106 '+f1(ly)+' Q106 '+f1(ly-hh*1.25)+' 200 '+f1(ly-hh*1.25)+' Q294 '+f1(ly-hh*1.25)+' 294 '+f1(ly)+'Z" fill="#c98446" class="ln"/><path d="M106 '+f1(ly)+' Q106 '+f1(ly-hh*1.25)+' 200 '+f1(ly-hh*1.25)+' Q150 '+f1(ly-hh*.7)+' 150 '+f1(ly)+'Z" fill="#fff" opacity=".18"/>';
  s+='<path d="M150 '+f1(ly)+' Q150 '+f1(ly-hh*1.1)+' 156 '+f1(ly-hh*1.2)+' M250 '+f1(ly)+' Q250 '+f1(ly-hh*1.1)+' 244 '+f1(ly-hh*1.2)+'" stroke="#8a5528" stroke-width="2.4" fill="none" opacity=".7"/>';
  s+='<rect x="106" y="'+f1(ly-8)+'" width="188" height="12" rx="4" fill="#f2c24a" class="ln"/>';
  s+='<path d="M140 '+f1(ly-6)+' H156" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>';
  // lock
  if(p<.15)s+='<g><rect x="184" y="152" width="32" height="26" rx="5" fill="#ffd84d" class="ln"/><circle cx="200" cy="162" r="4" fill="'+INK+'"/><path d="M200 164 v8" stroke="'+INK+'" stroke-width="3" stroke-linecap="round"/><path d="M190 152 v-8 a10 10 0 0 1 20 0 v8" fill="none" class="ln" stroke-width="3.5"/></g>';
  if(p>=.5){s+=sparkle(120,100,1.3,'#fff6a8',0)+sparkle(285,92,1.1,'#fff',.4)+sparkle(200,60,1.6,'#fff6a8',.8)}
  if(p>=.85){s+=sparkle(150,50,1,'#fff',.2)+sparkle(250,56,1.2,'#fff6a8',.6)+sparkle(80,140,1,'#fff',1)+sparkle(320,130,1,'#fff6a8',.7)}
  return frame(u,gradDef('bk'+u,'#2a7a8a','#16384a')+'<linearGradient id="bm'+u+'" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff2a0" stop-opacity=".85"/><stop offset="1" stop-color="#fff2a0" stop-opacity="0"/></linearGradient>',s)}

function sGarden(p,u){
  var N=5,s='',i,xs=[70,135,200,265,330],cols=['#ff6fa8','#ffd84d','#b58cff','#ff8a5a','#6fd8ff'];
  s+='<rect width="400" height="260" fill="url(#sk'+u+')"/><circle cx="48" cy="48" r="24" fill="#fff7c4"/><circle cx="48" cy="48" r="38" fill="#fff7c4" opacity=".35"/>'+sCloud(230,40,.9)+sCloud(330,76,.6);
  s+='<path d="M0 150 Q100 126 200 148 T400 140 V260 H0Z" fill="#7bd86a" class="ln"/>';
  // fence
  for(i=0;i<9;i++)s+='<path d="M'+(i*46+6)+' 150 V118 L'+(i*46+14)+' 110 L'+(i*46+22)+' 118 V150Z" fill="#fff" class="ln"/>';
  s+='<path d="M0 128 H400 M0 142 H400" class="ln" stroke-width="3"/>';
  s+='<path d="M0 190 Q200 176 400 190 V260 H0Z" fill="#8a5a3a" class="ln"/><path d="M0 214 Q200 200 400 214" stroke="#6a4028" stroke-width="3" fill="none"/><path d="M0 238 Q200 226 400 238" stroke="#6a4028" stroke-width="3" fill="none"/>';
  for(i=0;i<N;i++){
   var x=xs[i],gp=clamp(p*(N+.6)-i*.9,0,1),by=204+(i%2)*10,H=96+(i%3)*14,sh=H*ease(gp);
   s+='<ellipse cx="'+x+'" cy="'+(by+3)+'" rx="22" ry="6" fill="#4a2a18" opacity=".6"/>';
   if(gp<=0)s+='<path d="M'+(x-9)+' '+(by+2)+' q9 -14 18 0Z" fill="#6a4028" class="ln"/>';
   else{
    s+='<g class="'+(gp>0&&gp<1?'':'')+'"><path d="M'+x+' '+by+' q'+(i%2?6:-6)+' '+f1(-sh*.5)+' 0 '+f1(-sh)+'" stroke="#2f8f45" stroke-width="5" fill="none" stroke-linecap="round"/>';
    if(gp>.3)s+='<path d="M'+x+' '+f1(by-sh*.35)+' q-20 -4 -26 -18 q18 -2 26 18Z" fill="#4fc46a" class="ln"/>';
    if(gp>.5)s+='<path d="M'+x+' '+f1(by-sh*.55)+' q20 -4 26 -18 q-18 -2 -26 18Z" fill="#4fc46a" class="ln"/>';
    if(gp<=.65)s+='<ellipse cx="'+x+'" cy="'+f1(by-sh-4)+'" rx="'+f1(4+gp*5)+'" ry="'+f1(6+gp*6)+'" fill="#6fd86a" class="ln"/>';
    if(gp>.65){var br=ease((gp-.65)/.35)*17;s+='<g transform="translate('+x+' '+f1(by-sh)+')">'+[0,72,144,216,288].map(function(a){return '<ellipse cx="0" cy="'+f1(-br*.75)+'" rx="'+f1(br*.62)+'" ry="'+f1(br*.85)+'" fill="'+cols[i]+'" class="ln" stroke-width="2.2" transform="rotate('+a+')"/>'}).join('')+'<circle r="'+f1(br*.5)+'" fill="#fff3a0" class="ln" stroke-width="2.2"/></g>'}
    s+='</g>'}
  }
  if(p>=.999)s+='<g class="wqst-bob"><g transform="translate(200 78)"><ellipse cx="-9" cy="-4" rx="10" ry="7" fill="#ff9a4a" class="ln" transform="rotate(-25)"/><ellipse cx="9" cy="-4" rx="10" ry="7" fill="#ffd84d" class="ln" transform="rotate(25)"/><rect x="-1.6" y="-6" width="3.2" height="14" rx="1.6" fill="'+INK+'"/></g></g>'+sparkle(100,100,1.2,'#fff',0)+sparkle(300,96,1.2,'#fff6a8',.5);
  // watering can
  s+='<g transform="translate(350 232)"><path d="M-22 -14 H10 L14 12 H-24Z" fill="#6fa8ff" class="ln"/><path d="M10 -6 L30 -16 L32 -10 L12 2Z" fill="#6fa8ff" class="ln"/><path d="M-22 -8 q-14 0 -14 10 q0 10 14 10" fill="none" class="ln" stroke-width="3"/><path d="M-16 -10 v18" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/></g>';
  return frame(u,gradDef('sk'+u,'#79ccff','#e8f7ff'),s)}

function sPotion(p,u){
  var s='',lvlTop=230-p*130,vis=Math.round(p*9),i,cx=200,cy=166,R=62;
  s+='<rect width="400" height="260" fill="url(#bk'+u+')"/>';
  s+='<path d="M0 0 H400 V30" fill="none"/>'+[[40,40],[350,60],[90,120],[320,150],[160,30],[300,26]].map(function(c,k){return '<g opacity=".6">'+sparkle(c[0],c[1],.8,'#d6c8ff',k*.5)+'</g>'}).join('');
  // shelf with books
  s+='<rect x="0" y="222" width="400" height="38" fill="#7a523e" class="ln"/><rect x="0" y="222" width="400" height="9" fill="#a6764a" class="ln"/>';
  s+='<g transform="translate(30 220)"><rect x="0" y="-48" width="16" height="48" fill="#ff6b5a" class="ln"/><rect x="16" y="-40" width="14" height="40" fill="#5fb6ff" class="ln"/><rect x="30" y="-52" width="16" height="52" fill="#7be07b" class="ln"/></g>';
  s+='<g transform="translate(330 220)"><path d="M0 0 V-14 Q0 -30 14 -30 Q28 -30 28 -14 V0Z" fill="#ffd84d" class="ln"/><path d="M8 -26 v18" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><rect x="8" y="-38" width="12" height="8" rx="2" fill="#a6764a" class="ln"/></g>';
  s+='<ellipse cx="200" cy="224" rx="84" ry="8" fill="#000" opacity=".25"/>';
  // glow aura
  if(p>=.999)s+='<circle cx="200" cy="166" r="96" fill="#ff9fe8" opacity=".3" class="wqst-gl" style="filter:blur(14px)"/>';
  // flask path (round bottom + neck)
  var fl='M178 40 H222 V92 Q262 108 262 164 Q262 224 200 224 Q138 224 138 164 Q138 108 178 92Z';
  s+='<clipPath id="fc'+u+'"><path d="'+fl+'"/></clipPath>';
  s+='<path d="'+fl+'" fill="#e8f6ff" fill-opacity=".35"/>';
  s+='<g clip-path="url(#fc'+u+')"><g><rect x="130" y="'+f1(lvlTop)+'" width="140" height="240" fill="url(#lq'+u+')"/>'+
   '<path d="M130 '+f1(lvlTop)+' q17 -8 35 0 t35 0 t35 0 t35 0 V'+f1(lvlTop+12)+' H130Z" fill="#ffd0f6" opacity=".9" class="wqst-bob"/>'+
   '<path d="M150 '+f1(lvlTop+20)+' Q148 190 168 212" stroke="#fff" stroke-opacity=".45" stroke-width="6" fill="none" stroke-linecap="round"/></g>';
  var bp=[[170,200],[200,208],[228,196],[186,180],[214,172],[172,160],[240,176],[200,150],[224,140]];
  for(i=0;i<vis;i++){var b=bp[i];if(b[1]<lvlTop+8)continue;s+='<circle class="wqst-bubb" style="animation-delay:-'+f1(i*.45)+'s" cx="'+b[0]+'" cy="'+b[1]+'" r="'+(4+(i%3)*2.5)+'" fill="#fff" fill-opacity=".55" stroke="#fff" stroke-width="1.6"/>'}
  s+='</g>';
  s+='<path d="'+fl+'" fill="none" class="ln" stroke-width="3.2"/><rect x="172" y="32" width="56" height="12" rx="5" fill="#a6764a" class="ln"/>';
  s+='<path d="M152 120 Q146 150 150 176" stroke="#fff" stroke-opacity=".8" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M186 52 V86" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>';
  // measuring marks
  for(i=0;i<4;i++)s+='<path d="M250 '+(120+i*24)+' h-10" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>';
  // steam / bubbles popping out of the top
  if(p>.6)for(i=0;i<3;i++)s+='<circle class="wqst-bubb" style="animation-delay:-'+f1(i*.8)+'s" cx="'+(190+i*10)+'" cy="30" r="'+(5+i*1.5)+'" fill="#fff" fill-opacity=".6" stroke="#cbb8ff" stroke-width="1.5"/>';
  if(p>=.999)s+=sparkle(120,100,1.4,'#fff6a8',0)+sparkle(290,120,1.2,'#fff',.4)+sparkle(200,20,1.3,'#ffd0f6',.8);
  return frame(u,gradDef('bk'+u,'#3a2a7a','#1a1140')+gradDef('lq'+u,'#ff7be0','#8a3cff'),s)}

function sStars(p,u){
  var P_=[[56,150],[104,104],[158,128],[204,76],[252,118],[300,92],[342,146],[200,28]],vis=Math.round(p*P_.length),s='',i;
  var order=[0,1,2,3,4,5,6,7];
  s+='<rect width="400" height="260" fill="url(#bk'+u+')"/>';
  var r=rng(41);for(i=0;i<44;i++)s+='<circle class="wqst-twk" style="animation-delay:-'+f1(r()*3)+'s" cx="'+f1(r()*400)+'" cy="'+f1(r()*190)+'" r="'+f1(.6+r()*1.3)+'" fill="#fff" opacity=".7"/>';
  s+='<circle cx="338" cy="44" r="22" fill="#fff6c8"/><circle cx="348" cy="38" r="20" fill="#2a2a6a" opacity="0"/><circle cx="338" cy="44" r="34" fill="#fff6c8" opacity=".18"/><circle cx="330" cy="40" r="5" fill="#e8dca0" opacity=".7"/><circle cx="346" cy="52" r="3.4" fill="#e8dca0" opacity=".7"/>';
  s+='<path d="M0 196 Q80 160 160 190 T320 180 T400 190 V260 H0Z" fill="#1e2a5a" class="ln"/><path d="M0 226 Q120 200 230 224 T400 214 V260 H0Z" fill="#141c44" class="ln"/>';
  s+='<g transform="translate(330 150)"><rect x="-10" y="0" width="20" height="40" fill="#2a2a5a" class="ln"/><path d="M-14 0 L0 -26 L14 0Z" fill="#3a3a8a" class="ln"/><rect x="-3" y="12" width="6" height="8" rx="3" fill="#ffd84d"/></g>';
  // lines
  for(i=0;i<P_.length-1;i++){var a=P_[order[i]],b=P_[order[i+1]];if(order[i+1]<vis&&order[i]<vis)s+='<path d="M'+a[0]+' '+a[1]+' L'+b[0]+' '+b[1]+'" stroke="#ffe680" stroke-width="2.4" stroke-dasharray="5 4" stroke-linecap="round" opacity=".85"/>'}
  P_.forEach(function(q,k){
   if(k<vis)s+='<g class="'+popc(k,vis).trim()+'"><circle cx="'+q[0]+'" cy="'+q[1]+'" r="22" fill="#ffe680" opacity=".25" class="wqst-gl"/><path d="M'+q[0]+' '+(q[1]-15)+' L'+f1(q[0]+4.4)+' '+f1(q[1]-4.6)+' L'+(q[0]+15)+' '+(q[1]-2)+' L'+f1(q[0]+7)+' '+f1(q[1]+4.6)+' L'+f1(q[0]+9.3)+' '+f1(q[1]+14)+' L'+q[0]+' '+f1(q[1]+8)+' L'+f1(q[0]-9.3)+' '+f1(q[1]+14)+' L'+f1(q[0]-7)+' '+f1(q[1]+4.6)+' L'+(q[0]-15)+' '+(q[1]-2)+' L'+f1(q[0]-4.4)+' '+f1(q[1]-4.6)+'Z" fill="#ffe14d" class="ln" stroke-width="2.2"/></g>';
   else s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="10" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-opacity=".85" stroke-width="2.2" stroke-dasharray="3 3"/>'});
  if(p>=.999)s+='<path class="wqst-twk" d="M30 30 L110 80" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>'+sparkle(110,80,1.3,'#fff',0);
  return frame(u,gradDef('bk'+u,'#0f1546','#4a3a9a'),s)}

function sBoat(p,u){
  var s='',hullP=ease(p/.38),mastP=ease((p-.38)/.22),sailP=ease((p-.6)/.28),flagP=ease((p-.88)/.12),i;
  s+='<rect width="400" height="260" fill="url(#sk'+u+')"/><circle cx="330" cy="50" r="26" fill="#fff4b8"/><circle cx="330" cy="50" r="42" fill="#fff4b8" opacity=".3"/>'+sCloud(60,54,1)+sCloud(210,36,.7);
  s+='<path d="M0 150 L60 112 L120 150Z M250 150 L310 100 L380 150Z" fill="#9ab8e0" opacity=".7"/><rect y="150" width="400" height="110" fill="url(#wt'+u+')"/>';
  for(i=0;i<5;i++)s+='<path class="wqst-twk" style="animation-delay:-'+i*.4+'s" d="M'+(20+i*80)+' '+(170+i*9)+' q10 -5 20 0 t20 0" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
  // dock
  s+='<path d="M0 176 H92 V188 H0Z" fill="#a6764a" class="ln"/><path d="M20 188 v40 M70 188 v40" stroke="#6a4028" stroke-width="7" stroke-linecap="round"/><rect x="26" y="162" width="26" height="14" fill="#c98a4b" class="ln"/><rect x="40" y="150" width="20" height="12" fill="#d89a55" class="ln"/>';
  s+='<g class="wqst-bob"><g transform="translate(0 0)">';
  // hull revealed with clip rising
  var hy=190+(1-hullP)*40;
  s+='<clipPath id="hc'+u+'"><rect x="100" y="'+f1(hy-60)+'" width="250" height="80"/></clipPath>';
  if(hullP<1)s+='<path d="M120 178 H330 L306 214 Q220 226 144 214Z" fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="5 4" opacity=".8"/>';
  if(hullP>0)s+='<g clip-path="url(#hc'+u+')"><path d="M120 178 H330 L306 214 Q220 226 144 214Z" fill="#c98446" class="ln"/><path d="M128 190 H322 M136 202 H314" stroke="#8a5528" stroke-width="2.4" fill="none"/><path d="M120 178 H330 L326 184 H124Z" fill="#e8b068" class="ln"/><circle cx="170" cy="196" r="5" fill="#bfe6ff" class="ln"/><circle cx="212" cy="198" r="5" fill="#bfe6ff" class="ln"/><circle cx="254" cy="198" r="5" fill="#bfe6ff" class="ln"/><path d="M144 214 Q220 226 306 214 L300 222 Q222 234 150 222Z" fill="#0003"/></g>';
  // mast
  if(mastP>0){var mh=118*mastP;s+='<path d="M222 180 V'+f1(180-mh)+'" class="ln" stroke-width="7"/><path d="M222 180 V'+f1(180-mh)+'" stroke="#a6764a" stroke-width="4" stroke-linecap="round"/>'+(mastP>.95?'<circle cx="222" cy="62" r="5" fill="#ffd84d" class="ln"/>':'')}
  if(sailP>0){s+='<g transform="translate(222 120) scale('+f1(sailP)+' 1) translate(-222 -120)"><path d="M226 66 Q284 90 292 168 L226 172Z" fill="#fff" class="ln"/><path d="M226 90 Q262 108 270 140" stroke="#cfe0f5" stroke-width="3" fill="none"/><path d="M226 66 Q250 80 262 98 L226 110Z" fill="#fff" opacity=".6"/><path d="M226 172 Q262 166 292 168 L286 176 Q258 174 226 180Z" fill="#c9d8ee" class="ln"/></g>';
   s+='<g transform="translate(222 130) scale('+f1(sailP)+' 1) translate(-222 -130)"><path d="M214 84 Q172 108 160 168 L218 172Z" fill="#ffd0e0" class="ln"/></g>'}
  if(flagP>0)s+='<g transform="translate(222 62) scale('+f1(flagP)+')"><g class="wqst-sw" style="transform-origin:0 50%"><path d="M0 0 L30 -2 Q22 8 30 18 L0 14Z" fill="#ff5a6a" class="ln" transform="translate(0 -22)"/></g></g>';
  s+='</g></g>';
  s+='<path d="M100 214 Q120 222 140 216 t40 2 t40 -2 t40 2 t40 -2 t40 2 t30 -2" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>';
  if(p>=.999)s+=sparkle(300,90,1.3,'#fff',0)+sparkle(160,130,1.1,'#fff6a8',.5)+sparkle(260,60,1,'#fff',.9);
  return frame(u,gradDef('sk'+u,'#72c8ff','#dff4ff')+gradDef('wt'+u,'#4fb6f0','#1769b8'),s)}

function sTower(p,u){
  var F=5,vis=Math.min(F,Math.floor(p*(F+1)+1e-6)),roof=p>=.84,flag=p>=.995,s='',i;
  s+='<rect width="400" height="260" fill="url(#sk'+u+')"/><circle cx="60" cy="46" r="24" fill="#fff7c4"/><circle cx="60" cy="46" r="38" fill="#fff7c4" opacity=".3"/>'+sCloud(250,48,1)+sCloud(330,100,.6);
  s+='<path d="M0 160 L70 110 L140 160Z M280 160 L350 104 L420 160Z" fill="#b4c8ee" opacity=".7"/>';
  s+='<path d="M0 200 Q100 170 200 196 T400 186 V260 H0Z" fill="#6fcf62" class="ln"/><path d="M0 230 Q120 208 240 226 T400 220 V260 H0Z" fill="#58b84e"/>';
  var bw=100,fh=32,by=212;
  s+='<ellipse cx="200" cy="'+(by+8)+'" rx="86" ry="11" fill="#000" opacity=".22"/>';
  // base + door always
  s+='<path d="M'+(200-bw/2-4)+' '+by+' L'+(200-bw/2)+' '+(by-fh)+' H'+(200+bw/2)+' L'+(200+bw/2+4)+' '+by+'Z" fill="#e8dcc8" class="ln"/><path d="M'+(200+10)+' '+(by-fh)+' H'+(200+bw/2)+' L'+(200+bw/2+4)+' '+by+' H'+(200+10)+'Z" fill="#0002"/>';
  s+='<path d="M186 '+by+' V'+(by-20)+' Q200 '+(by-34)+' 214 '+(by-20)+' V'+by+'Z" fill="#7a523e" class="ln"/><circle cx="208" cy="'+(by-12)+'" r="1.8" fill="#ffd84d"/>';
  for(i=0;i<F;i++){var y1=by-fh-i*fh,w=bw-i*8-6;
   if(i<vis)s+='<g class="'+popc(i,vis).trim()+'"><path d="M'+(200-w/2-4)+' '+y1+' L'+(200-w/2-4)+' '+(y1-fh)+' H'+(200+w/2+4)+' V'+y1+'Z" fill="'+(i%2?'#dcd0f0':'#e8dcc8')+'" class="ln"/><path d="M'+(200+w/6)+' '+(y1-fh)+' H'+(200+w/2+4)+' V'+y1+' H'+(200+w/6)+'Z" fill="#0002"/><path d="M'+(200-w/2)+' '+(y1-fh*.5)+' H'+(200+w/2)+'" stroke="#b8a888" stroke-width="2" opacity=".7"/><path d="M'+(200-w/4)+' '+(y1-fh)+' v'+(fh*.5)+' M'+(200+w/4)+' '+(y1-fh*.5)+' v'+(fh*.5)+'" stroke="#b8a888" stroke-width="2" opacity=".7"/><rect x="194" y="'+(y1-fh*.72)+'" width="12" height="'+(fh*.5)+'" rx="6" fill="#ffd84d" class="ln"/><rect x="'+(200-w/2-8)+'" y="'+(y1-4)+'" width="'+(w+16)+'" height="6" rx="2" fill="#bfb09a" class="ln"/></g>';
   else if(i===vis)s+='<path d="M'+(200-w/2-4)+' '+y1+' L'+(200-w/2-4)+' '+(y1-fh)+' H'+(200+w/2+4)+' V'+y1+'Z" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" class="wqst-twk"/>'}
  var topY=by-fh-(vis-1)*fh-fh;if(vis===0)topY=by-fh;
  // scaffold crane while building
  if(!roof)s+='<g opacity=".95"><path d="M300 212 V90 H250" class="ln" stroke-width="5" fill="none"/><path d="M252 90 V'+f1(Math.min(150,topY+10))+'" stroke="'+INK+'" stroke-width="2.4"/><rect x="242" y="'+f1(Math.min(150,topY+10))+'" width="20" height="12" fill="#c98a4b" class="ln"/></g>';
  if(roof){var rw=bw-Math.max(0,vis-1)*8+8,ry=topY+fh;s+='<g class="wqst-pop"><path d="M'+(200-rw/2-8)+' '+f1(ry)+' L200 '+f1(ry-64)+' L'+(200+rw/2+8)+' '+f1(ry)+'Z" fill="#7b4bd1" class="ln"/><path d="M200 '+f1(ry-64)+' L'+(200+rw/2+8)+' '+f1(ry)+' L'+(200+rw/6)+' '+f1(ry)+'Z" fill="#000" opacity=".2"/><path d="M'+(200-rw/4)+' '+f1(ry-20)+' L200 '+f1(ry-58)+' L'+(200-rw/8)+' '+f1(ry-14)+'Z" fill="#fff" opacity=".28"/><path d="M200 '+f1(ry-52)+' l3 7 7.5 .6 -5.6 5 1.8 7.4 -6.7 -4 -6.7 4 1.8 -7.4 -5.6 -5 7.5 -.6z" fill="#ffe14d" stroke="'+INK+'" stroke-width="1.4"/></g>';
   if(flag)s+='<path d="M200 '+f1(ry-64)+' V'+f1(ry-92)+'" class="ln" stroke-width="3.5"/>'+'<g class="wqst-sw" style="transform-origin:0 50%;animation-duration:1.6s"><path d="M200 '+f1(ry-92)+' L'+(236)+' '+f1(ry-88)+' Q226 '+f1(ry-80)+' 236 '+f1(ry-72)+' L200 '+f1(ry-76)+'Z" fill="#ff5a6a" class="ln"/></g>'+sparkle(150,ry-50,1.2,'#fff6a8',0)+sparkle(255,ry-40,1.1,'#fff',.5)+sparkle(200,ry-110,1,'#fff6a8',.9)}
  // brick pile
  if(!roof)s+='<g><rect x="40" y="212" width="26" height="12" fill="#e0654a" class="ln"/><rect x="62" y="212" width="26" height="12" fill="#d8553a" class="ln"/><rect x="50" y="200" width="26" height="12" fill="#e0654a" class="ln"/></g>';
  return frame(u,gradDef('sk'+u,'#79ccff','#e8f7ff'),s)}

var SC={bridge:sBridge,bakery:sBakery,chest:sChest,garden:sGarden,potion:sPotion,stars:sStars,boat:sBoat,tower:sTower};
function scene(id,p){
  injectCSS();
  p=clamp(+p||0,0,1);var fn=SC[id]||SC.bridge;
  return fn(p,++uid);
}

window.WQ.stage={bg:bg,parallax:parallax,scene:scene,ZONES:Object.keys(ZONES)};
})();
