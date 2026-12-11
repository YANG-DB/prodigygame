window.WQ=window.WQ||{};
/* WQ.sprites: anime-style hero, monsters and NPCs as SVG strings, plus GSAP idle life and poses. */
(function(){
'use strict';
var LINE='#2b2135';
var uid=0;
function nid(){uid+=1;return 'wqs'+uid+'_';}
function hx(h,d){h=String(h==null?'':h).trim();if(h&&h[0]!=='#')h='#'+h;if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return /^#[0-9a-fA-F]{6}$/.test(h)?h.toLowerCase():(d||'#888888');}
function shade(hex,p){hex=hx(hex);var n=parseInt(hex.slice(1),16);var f=function(v){return Math.max(0,Math.min(255,Math.round(v+(p<0?v:255-v)*p/100)));};
 return '#'+[n>>16,n>>8&255,n&255].map(f).map(function(v){return v.toString(16).padStart(2,'0');}).join('');}
function mix(a,b,t){a=hx(a);b=hx(b);var A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);
 var r=[16,8,0].map(function(s){var x=A>>s&255,y=B>>s&255;return Math.round(x+(y-x)*t).toString(16).padStart(2,'0');});return '#'+r.join('');}
function rand(a,b){return a+Math.random()*(b-a);}
function css(){
 if(typeof document==='undefined'||document.getElementById('wq-sprites-css'))return;
 var s=document.createElement('style');s.id='wq-sprites-css';
 s.textContent='.ln{stroke:#2b2135;stroke-width:1.8;stroke-linejoin:round}.wqsprites-svg{overflow:visible}.wqsprites-crop{overflow:hidden}';
 (document.head||document.documentElement).appendChild(s);
}
/* ---------- shared bits ---------- */
function irisGrad(id,ec){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+shade(ec,-62)+'"/><stop offset=".55" stop-color="'+ec+'"/><stop offset="1" stop-color="'+shade(ec,55)+'"/></linearGradient>';}
function radGrad(id,c,cx,cy){return '<radialGradient id="'+id+'" cx="'+(cx||.35)+'" cy="'+(cy||.3)+'" r=".85"><stop offset="0" stop-color="'+shade(c,55)+'"/><stop offset=".45" stop-color="'+c+'"/><stop offset="1" stop-color="'+shade(c,-42)+'"/></radialGradient>';}
function linGrad(id,a,b,x2,y2){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(x2==null?0:x2)+'" y2="'+(y2==null?1:y2)+'"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';}
function glowGrad(id,c){return '<radialGradient id="'+id+'"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="'+c+'"/><stop offset="1" stop-color="'+c+'" stop-opacity="0"/></radialGradient>';}
/* A glossy anime eye drawn at (cx,cy). side -1 = viewer-left eye, 1 = viewer-right eye. */
function eyeAt(cx,cy,s,gid,ec,side,o){
 o=o||{};var t='<g transform="translate('+cx+' '+cy+') scale('+s+')">';
 t+='<ellipse rx="10.5" ry="12.5" fill="#fff"/>';
 t+='<ellipse cx="'+(-side)+'" cy="1.5" rx="8.6" ry="11" fill="url(#'+gid+')"/>';
 t+='<ellipse cx="'+(-side)+'" cy="2" rx="4" ry="6" fill="'+shade(ec,-78)+'"/>';
 t+='<ellipse cx="'+(-side)+'" cy="6.5" rx="6" ry="3.6" fill="'+shade(ec,65)+'" opacity=".55"/>';
 t+='<ellipse cx="-3" cy="-5" rx="3.4" ry="4.4" fill="#fff"/><circle cx="3.5" cy="6" r="1.8" fill="#fff"/>';
 if(o.lid!==false){
  t+=o.girl?'<path d="M-13 -6.5 Q0 -19 13 -6.5 L12.5 -11 Q0 -22.5 -12.5 -11Z" fill="'+LINE+'"/>'
           :'<path d="M-12.5 -7 Q0 -18 12.5 -7 L12 -10.5 Q0 -21.5 -12 -10.5Z" fill="'+LINE+'"/>';
  if(o.girl){
   t+='<path d="M'+(side*12)+' -8.5 l'+(side*6.5)+' -5.5 M'+(side*12.6)+' -5 l'+(side*7)+' -1.6" stroke="'+LINE+'" stroke-width="2.4" stroke-linecap="round" fill="none"/>';
   t+='<path d="M'+(side*9)+' 10 l'+(side*2.6)+' 2.6 M'+(side*5.5)+' 12.2 l'+(side*1.4)+' 3" stroke="'+LINE+'" stroke-width="1.3" stroke-linecap="round" fill="none"/>';
  }else if(o.flick!==false){
   t+='<path d="M'+(side*12)+' -8.5 l'+(side*4)+' -3.4" stroke="'+LINE+'" stroke-width="2.4" stroke-linecap="round"/>';
  }
 }else{
  t+='<ellipse rx="10.5" ry="12.5" fill="none" stroke="'+LINE+'" stroke-width="1.8"/>';
 }
 t+='<path d="M-5 13.5 Q0 15 5 13.5" stroke="'+LINE+'" stroke-width="1.2" fill="none"/></g>';
 return t;
}
function blush(x1,x2,y,rx,o){rx=rx||7;return '<g opacity="'+(o||.55)+'"><ellipse cx="'+x1+'" cy="'+y+'" rx="'+rx+'" ry="'+(rx/2)+'" fill="#ff8fa3"/><ellipse cx="'+x2+'" cy="'+y+'" rx="'+rx+'" ry="'+(rx/2)+'" fill="#ff8fa3"/></g>';}
function star(x,y,r,fill,extra){var p=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p.push((x+Math.cos(a)*rr).toFixed(1)+' '+(y+Math.sin(a)*rr).toFixed(1));}
 return '<path d="M'+p.join(' L')+'Z" fill="'+fill+'" '+(extra||'')+'/>';}
function twinkle(x,y,r,fill){return '<path d="M'+x+' '+(y-r)+' Q'+x+' '+y+' '+(x+r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y+r)+' Q'+x+' '+y+' '+(x-r)+' '+y+' Q'+x+' '+y+' '+x+' '+(y-r)+'Z" fill="'+fill+'"/>';}
function svgOpen(vb,cls,extra){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'" class="wqsprites-svg '+(cls||'')+'" overflow="visible" aria-hidden="true" focusable="false"'+(extra||'')+'>';}

/* ================= HERO ================= */
var HAIRS=['short','long','spiky','buns','ponytail'];
function heroHat(p,hat,rc,rd,hc,girl,cc){
 switch(hat){
 case 'h0': return '<g class="hat"><ellipse class="ln" cx="100" cy="72" rx="58" ry="12" fill="'+rd+'"/>'+
  '<path class="ln" d="M71 72 C79 46 93 26 119 10 C127 6 135 14 129 20 C113 30 117 50 129 72Z" fill="url(#'+p+'r)"/>'+
  '<path d="M119 14 C108 26 104 46 112 70 L129 72 C117 50 113 30 129 20Z" fill="#0002"/>'+
  '<path d="M73 66 Q100 74 127 66 L129 72 Q100 81 71 72Z" fill="#f5c542"/>'+
  '<path d="M100 58 l2.5 5 5.5.8-4 3.8 1 5.4-5-2.6-5 2.6 1-5.4-4-3.8 5.5-.8z" fill="#fff6c2"/>'+
  '<path d="M82 52 Q90 34 108 20" stroke="#fff" stroke-width="2.5" fill="none" opacity=".35" stroke-linecap="round"/></g>';
 case 'h1': return '<g class="hat"><ellipse class="ln" cx="100" cy="72" rx="56" ry="11" fill="#232563"/>'+
  '<path class="ln" d="M70 72 C80 52 90 30 98 6 C100 2 104 2 105 6 C110 30 120 52 130 72Z" fill="url(#'+p+'n)"/>'+
  '<path d="M102 8 C108 30 116 52 124 72 L130 72 C120 52 110 30 105 6Z" fill="#0003"/>'+
  '<path d="M72 66 Q100 74 128 66 L130 72 Q100 81 70 72Z" fill="#ffd34d"/>'+
  star(90,50,4,'#ffe680')+star(110,34,3.2,'#ffe680')+star(112,58,3.6,'#ffe680')+
  '<path d="M92 26 a6 6 0 1 0 6 8 a4.6 4.6 0 1 1 -6 -8z" fill="#ffe680"/>'+
  '<g class="hatstar">'+star(101.5,6,9,'#ffd34d','class="ln"')+'</g></g>';
 case 'h2': return '<g class="hat"><path class="ln" d="M70 72 L66 38 L82 54 L92 30 L100 50 L108 30 L118 54 L134 38 L130 72 Q100 80 70 72Z" fill="url(#'+p+'g)"/>'+
  '<path d="M70 66 Q100 74 130 66 L130 72 Q100 80 70 72Z" fill="#c98f1c"/>'+
  '<circle class="ln" cx="100" cy="64" r="4.6" fill="'+cc+'"/><circle cx="84" cy="66" r="3" fill="#e8445a"/><circle cx="116" cy="66" r="3" fill="#3aa8d8"/>'+
  '<circle cx="66" cy="38" r="3" fill="#fff6c2" class="ln"/><circle cx="92" cy="30" r="3" fill="#fff6c2" class="ln"/><circle cx="108" cy="30" r="3" fill="#fff6c2" class="ln"/><circle cx="134" cy="38" r="3" fill="#fff6c2" class="ln"/>'+
  '<path d="M74 60 L72 44" stroke="#fff" stroke-width="2" opacity=".6" stroke-linecap="round"/></g>';
 case 'h3': return '<g class="hat"><g transform="rotate(-6 100 68)"><ellipse class="ln" cx="100" cy="68" rx="44" ry="9" fill="#2a2433"/>'+
  '<path class="ln" d="M76 68 L74 22 Q100 16 126 22 L124 68 Q100 74 76 68Z" fill="url(#'+p+'t)"/>'+
  '<ellipse class="ln" cx="100" cy="22" rx="26" ry="5" fill="#463d55"/>'+
  '<path d="M75 52 Q100 58 125 52 L124 64 Q100 70 76 64Z" fill="'+rc+'"/>'+
  '<path d="M80 26 L81 50" stroke="#fff" stroke-width="3" opacity=".22" stroke-linecap="round"/>'+
  star(116,58,5,'#ffd34d','class="ln"')+'</g></g>';
 case 'h4': return '<g class="hat hoodfront"><path class="ln" d="M58 122 C52 74 76 50 100 50 C124 50 148 74 142 122 L134 118 C138 80 120 61 100 61 C80 61 62 80 66 118Z" fill="url(#'+p+'r)"/>'+
  '<path d="M64 100 C64 74 82 58 100 57" stroke="#fff" stroke-width="2.5" opacity=".3" fill="none" stroke-linecap="round"/></g>';
 case 'h5': return '<g class="hat"><path class="ln" d="M68 68 C54 64 44 48 48 26 C54 40 62 48 76 56Z" fill="#fff4dc"/><path class="ln" d="M132 68 C146 64 156 48 152 26 C146 40 138 48 124 56Z" fill="#fff4dc"/>'+
  '<path d="M52 40 C56 48 62 54 70 58 M148 40 C144 48 138 54 130 58" stroke="#d9c39a" stroke-width="2" fill="none"/>'+
  '<path class="ln" d="M64 84 C62 46 138 46 136 84Z" fill="url(#'+p+'m)"/>'+
  '<path class="ln" d="M62 80 Q100 70 138 80 L138 90 Q100 80 62 90Z" fill="#b98a3a"/>'+
  '<circle cx="74" cy="83" r="1.8" fill="#ffe9a8"/><circle cx="100" cy="78" r="1.8" fill="#ffe9a8"/><circle cx="126" cy="83" r="1.8" fill="#ffe9a8"/>'+
  '<path class="ln" d="M100 50 L100 78" stroke-width="5" stroke="#b98a3a"/><path d="M80 60 Q86 54 94 52" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/></g>';
 default:
  var t='<path class="ahoge ln" d="M100 58 C102 42 114 36 122 40 C112 42 106 48 103 58Z" fill="url(#'+p+'h)"/>';
  if(girl)t+='<g class="bow"><path class="ln" d="M128 70 C134 56 148 56 150 66 C150 74 140 76 130 72Z" fill="'+mix(rc,'#ff6fae',.55)+'"/>'+
   '<path class="ln" d="M126 72 C120 60 106 62 108 72 C110 80 120 78 126 74Z" fill="'+mix(rc,'#ff6fae',.55)+'"/>'+
   '<path class="ln" d="M128 72 L132 86 L136 84 Z M126 74 L122 88 L118 85Z" fill="'+mix(rc,'#ff6fae',.45)+'"/>'+
   '<circle class="ln" cx="127.5" cy="72" r="4" fill="'+mix(rc,'#ff6fae',.3)+'"/><path d="M134 61 Q142 59 146 64" stroke="#fff" stroke-width="1.6" opacity=".6" fill="none"/></g>';
  return t;
 }
}
function bangsPath(style,hat){
 var full=!hat||hat==='hx'||hat==='h2';
 if(style==='spiky'&&full)return 'M60 108 C54 82 60 66 70 58 L60 40 L82 50 L86 28 L102 46 L116 26 L120 50 L140 38 L134 62 C142 72 144 90 140 108 L133 92 L128 110 L121 88 L113 106 L105 84 L97 104 L89 86 L81 108 L73 90 L67 108Z';
 if(style==='long')return 'M62 108 C58 70 80 56 100 56 C120 56 142 70 138 108 L132 92 Q128 104 124 110 Q120 94 112 86 Q106 98 96 104 Q100 92 98 82 Q90 96 78 106 Q78 96 76 88 Q70 98 62 108Z';
 if(style==='ponytail')return 'M62 108 C58 70 80 56 100 56 C120 56 142 70 138 108 L134 96 L130 108 Q124 92 114 84 Q110 96 100 102 Q102 92 100 84 Q90 98 76 104 L72 94 L66 108Z';
 return 'M62 106 C58 70 80 56 100 56 C120 56 142 70 138 106 L133 92 L128 110 L121 88 L113 106 L105 84 L97 104 L89 86 L81 108 L73 90 L67 108Z';
}
function hero(look,o){
 css();look=look||{};o=o||{};
 var p=nid(),girl=look.gender==='girl',style=HAIRS.indexOf(look.hairS)>=0?look.hairS:'short',hat=look.hat||'h0';
 var sk=hx(look.skin,'#ffe0c2'),skd=mix(sk,'#c0604a',.22),hc=hx(look.hairC,'#7a4a21'),hd=shade(hc,-35),hl=shade(hc,40);
 var ec=hx(look.eyeC,'#2fa4ff'),rc=hx(look.robe,'#3a7bd5'),rd=shade(rc,-38),tool=look.tool||{},tt=tool.t||'wand',cc=hx(tool.c,'#ffd23f');
 var face=o.crop==='face';
 var d='<defs><linearGradient id="'+p+'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+hd+'"/><stop offset=".55" stop-color="'+hc+'"/><stop offset="1" stop-color="'+hl+'"/></linearGradient>'+
  irisGrad(p+'i',ec)+linGrad(p+'r',shade(rc,18),rd,1,1)+glowGrad(p+'c',cc)+
  linGrad(p+'n','#4a52c8','#1d1f52',1,1)+linGrad(p+'g','#fff2a8','#e0a426')+linGrad(p+'t','#4a4258','#1e1a26',1,0)+linGrad(p+'m','#eef3fa','#8c97a8',1,1)+
  radGrad(p+'o',cc,.35,.3)+linGrad(p+'w',shade(cc,-20),shade(cc,-55))+'</defs>';
 /* hair behind */
 var back;
 if(style==='long')back='<path class="ln" d="M60 98 C50 150 50 214 62 246 C74 238 82 224 86 208 L114 208 C118 224 126 238 138 246 C150 214 150 150 140 98 C136 58 64 58 60 98Z" fill="url(#'+p+'h)"/><path d="M66 120 C60 160 62 200 68 232" stroke="#fff" stroke-width="2.5" opacity=".25" fill="none"/>';
 else if(style==='spiky'&&hat!=='h4')back='<path class="ln" d="M62 100 L46 90 L57 112 L44 124 L60 132 L54 152 L72 160 L128 160 L146 152 L140 132 L156 124 L143 112 L154 90 L138 100 C134 60 66 60 62 100Z" fill="url(#'+p+'h)"/>';
 else back='<path class="ln" d="M62 100 C56 128 60 150 70 164 L130 164 C140 150 144 128 138 100 C134 60 66 60 62 100Z" fill="url(#'+p+'h)"/>';
 var tail=style==='ponytail'&&hat!=='h4'?'<g class="tail"><path class="ln" d="M80 72 C54 66 36 86 38 118 C40 150 30 176 40 200 C48 180 58 168 56 146 C60 168 66 178 64 194 C76 172 72 146 68 124 C66 104 72 92 86 86Z" fill="url(#'+p+'h)"/>'+
  '<path d="M50 96 C44 118 46 146 42 176" stroke="#fff" stroke-width="2.5" opacity=".3" fill="none" stroke-linecap="round"/>'+
  '<ellipse class="ln" cx="80" cy="80" rx="6" ry="8" fill="'+mix(rc,'#ff6fae',girl?.5:0)+'" transform="rotate(-30 80 80)"/></g>':'';
 var hood=hat==='h4'?'<path class="ln" d="M68 54 C52 38 38 44 30 62 C44 56 54 60 60 70Z" fill="url(#'+p+'r)"/><path class="ln" d="M52 132 C44 80 66 38 100 36 C134 38 156 80 148 132 C146 152 138 166 128 174 L72 174 C62 166 54 152 52 132Z" fill="url(#'+p+'r)"/><path d="M60 140 C58 160 66 170 74 174 L126 174 C134 170 142 160 140 140 C130 160 70 160 60 140Z" fill="#0002"/>':'';
 var buns=style==='buns'&&hat!=='h4'&&hat!=='h5'?'<circle class="ln" cx="78" cy="50" r="14" fill="url(#'+p+'h)"/><circle class="ln" cx="122" cy="50" r="14" fill="url(#'+p+'h)"/><path class="ln" d="M68 60 Q78 66 88 60 L87 64 Q78 70 69 64Z M112 60 Q122 66 132 60 L131 64 Q122 70 113 64Z" fill="'+mix(rc,'#ff6fae',.5)+'"/>'+
  '<path d="M73 46 a5.5 5.5 0 1 1 6 8 M127 46 a5.5 5.5 0 1 0 -6 8" stroke="'+hd+'" stroke-width="1.6" fill="none" stroke-linecap="round"/>'+
  '<path d="M68 44 Q72 38 80 38 M120 38 Q128 38 132 44" stroke="#fff" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/>':'';
 var locks=style==='long'?'<path class="ln" d="M64 100 C56 132 56 172 62 198 L70 188 L72 152 L70 118Z" fill="url(#'+p+'h)"/><path class="ln" d="M136 100 C144 132 144 172 138 198 L130 188 L128 152 L130 118Z" fill="url(#'+p+'h)"/>'
  :'<path class="ln" d="M64 100 C58 124 60 146 66 158 L72 150 L70 118Z" fill="url(#'+p+'h)"/><path class="ln" d="M136 100 C142 124 140 146 134 158 L128 150 L130 118Z" fill="url(#'+p+'h)"/>';
 var brows=girl?'<path d="M77 97 Q85 92.5 93 95.5 M107 95.5 Q115 92.5 123 97" stroke="'+shade(hc,-50)+'" stroke-width="1.9" fill="none" stroke-linecap="round"/>'
  :'<path d="M75 99 Q84 93 94 96.5 M106 96.5 Q116 93 125 99" stroke="'+shade(hc,-55)+'" stroke-width="3.8" fill="none" stroke-linecap="round"/>';
 var ears=hat==='h4'?'':'<ellipse class="ln" cx="67" cy="117" rx="5" ry="8" fill="'+sk+'"/><ellipse class="ln" cx="133" cy="117" rx="5" ry="8" fill="'+sk+'"/>';
 var head='<g class="head">'+hood+buns+ears+
  '<path class="ln" d="M67 102 C67 74 133 74 133 102 C133 132 120 152 100 160 C80 152 67 132 67 102Z" fill="'+sk+'"/>'+
  '<path d="M68 98 C82 114 118 114 132 98 L132 92 L68 92Z" fill="'+skd+'" opacity=".7"/>'+
  '<g class="eyes">'+eyeAt(85,118,1,p+'i',ec,-1,{girl:girl})+eyeAt(115,118,1,p+'i',ec,1,{girl:girl})+'</g>'+
  '<g class="happy" opacity="0"><path d="M76 122 Q85 109 94 122 M106 122 Q115 109 124 122" stroke="'+LINE+'" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>'+
  '<g class="hurt" opacity="0"><path d="M77 112 L91 118 L77 124 M123 112 L109 118 L123 124" stroke="'+LINE+'" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'+
  '<g class="dizzy" opacity="0"><path d="M85 118 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -5 0 a5 5 0 1 1 9 0 a7 7 0 1 1 -12 0 M115 118 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -5 0 a5 5 0 1 1 9 0 a7 7 0 1 1 -12 0" stroke="'+LINE+'" stroke-width="2" fill="none"/></g>'+
  '<path d="M100 127 l-1.5 3 l2 .3" stroke="'+mix(sk,'#8a3a2a',.35)+'" stroke-width="1.3" fill="none"/>'+
  '<path class="mh" d="M93 136 Q100 145 107 136 Q100 138.5 93 136Z" fill="#b03a48" stroke="'+LINE+'" stroke-width="1.2"/>'+
  '<path class="ms" d="M94 141 Q100 135 106 141" stroke="'+LINE+'" stroke-width="2" fill="none" opacity="0"/>'+
  blush(78,122,131,7)+brows+
  '<path d="M74 133 l3 -4 M78 133 l3 -4 M82 133 l3 -4 M118 133 l3 -4 M122 133 l3 -4 M126 133 l3 -4" stroke="#e8687f" stroke-width="1" opacity=".7"/>'+
  locks+
  '<path class="ln" d="'+bangsPath(style,hat)+'" fill="url(#'+p+'h)"/>'+
  '<path d="M72 76 Q100 62 128 76 L124 80 Q100 70 76 81Z" fill="#fff" opacity=".45"/>'+
  '<g opacity=".55">'+brows+'</g>'+heroHat(p,hat,rc,rd,hc,girl,cc)+
  '<g class="stars" opacity="0">'+star(70,62,6,'#ffe14d','class="ln"')+star(100,48,6,'#ffe14d','class="ln"')+star(130,62,6,'#ffe14d','class="ln"')+'</g>'+
  '</g>';
 /* body */
 var robe,hem,panel;
 if(girl){
  robe='M74 170 C70 196 62 232 44 274 C66 296 134 296 156 274 C138 232 130 196 126 170 C116 162 84 162 74 170Z';
  hem='M44 274 C66 296 134 296 156 274';
  panel='M90 168 L100 184 L110 168 L118 288 Q100 292 82 288Z';
 }else{
  robe='M74 170 C70 200 66 240 60 282 C80 292 120 292 140 282 C134 240 130 200 126 170 C116 162 84 162 74 170Z';
  hem='M60 282 C80 292 120 292 140 282';
  panel='M90 168 L100 184 L110 168 L114 284 Q100 288 86 284Z';
 }
 var ruffle=girl?'<path class="ln" d="M44 274 C66 296 134 296 156 274 L158 280 Q150 292 140 288 Q130 298 118 292 Q108 300 98 294 Q86 300 78 292 Q66 298 58 288 Q48 292 42 280Z" fill="#fdf6ec"/>':'';
 var bodyG='<g class="body">'+
  '<path d="M86 270 L84 300 L96 300 L98 270Z M102 270 L104 300 L116 300 L114 270Z" fill="'+(girl?'#4b3a66':'#3b3550')+'"/>'+
  '<path class="ln" d="M80 296 L98 296 L99 318 Q99 324 92 324 L76 324 Q72 324 74 318Z" fill="#7a523e"/><path class="ln" d="M102 296 L120 296 L126 318 Q128 324 124 324 L108 324 Q101 324 101 318Z" fill="#7a523e"/>'+
  '<path d="M80 300 L98 300 M102 300 L120 300" stroke="#f5c542" stroke-width="2.5"/>'+
  '<path d="M78 320 L96 320 M106 320 L124 320" stroke="#fff" stroke-width="1.5" opacity=".25"/>'+
  '<path d="M92 146 L92 170 L108 170 L108 146Z" fill="'+sk+'"/><path d="M92 154 Q100 163 108 154 L108 148 L92 148Z" fill="'+skd+'"/>'+
  '<path class="ln" d="'+robe+'" fill="url(#'+p+'r)"/>'+
  '<path d="M126 170 C130 200 136 240 '+(girl?'156 274 C148 282 136 288 124 290 C124 240 120 200 116 168Z':'140 282 C132 286 126 288 120 289 C122 240 120 200 116 168Z')+'" fill="#0002"/>'+
  ruffle+
  '<path class="ln" d="'+panel+'" fill="#fdf6ec"/>'+
  '<path d="'+(girl?'M90 168 L82 288 M110 168 L118 288':'M90 168 L86 284 M110 168 L114 284')+'" stroke="#f5c542" stroke-width="3"/>'+
  '<path d="'+hem+'" stroke="#f5c542" stroke-width="3" fill="none"/>'+
  '<rect class="ln" x="84" y="222" width="32" height="8" rx="2" fill="'+(girl?mix(rc,'#ff6fae',.4):'#5a3b2e')+'"/><circle class="ln gem" cx="100" cy="226" r="5" fill="'+cc+'"/>'+
  (girl?'<path class="ln" d="M100 226 C90 232 86 244 88 252 L94 246 Z M100 226 C110 232 114 244 112 252 L106 246Z" fill="'+mix(rc,'#ff6fae',.4)+'"/>':'')+
  '<path class="ln" d="M76 168 C86 182 114 182 124 168 L118 158 C110 168 90 168 82 158Z" fill="'+rc+'"/><path d="M80 166 C90 176 110 176 120 166" stroke="#f5c542" stroke-width="2.5" fill="none"/>'+
  '</g>';
 var cape='<g class="cape"><path class="ln" d="M68 172 C52 228 42 288 36 320 C70 330 130 330 164 320 C158 288 148 228 132 172Z" fill="'+rd+'"/><path d="M132 172 C148 228 158 288 164 320 C150 324 140 325 130 326 C136 280 132 220 120 172Z" fill="#0002"/><path d="M40 316 C70 324 130 324 160 316" stroke="'+shade(rc,10)+'" stroke-width="2" fill="none" opacity=".6"/></g>';
 var larm='<g class="larm"><path class="ln" d="M76 174 C62 194 56 220 56 244 L74 246 C74 224 78 202 86 186Z" fill="url(#'+p+'r)"/><path d="M56 241 L74 243" stroke="#f5c542" stroke-width="3"/><circle class="ln" cx="65" cy="252" r="7.5" fill="'+sk+'"/></g>';
 var toolSvg;
 if(tt==='staff'){
  toolSvg='<path d="M162 316 L152 112" stroke="'+LINE+'" stroke-width="8" stroke-linecap="round"/><path d="M162 316 L152 112" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/>'+
   '<path d="M161 300 L153 130" stroke="#c48a55" stroke-width="1.5" opacity=".7"/>'+
   '<path d="M152 120 L154 128 M151 124 L156 122" stroke="'+cc+'" stroke-width="3" stroke-linecap="round"/>'+
   '<path d="M152 112 C139 104 139 84 151 78 M152 112 C165 104 165 84 153 78" stroke="#c9a24a" stroke-width="3" fill="none"/>'+
   '<circle class="glow" cx="152" cy="94" r="24" fill="url(#'+p+'c)" opacity=".85"/>'+
   '<path class="ln crystal" d="M152 78 L161 94 L152 112 L143 94Z" fill="'+cc+'"/><path d="M152 78 L157 94 L152 112Z" fill="#fff" opacity=".45"/>';
 }else if(tt==='orb'){
  toolSvg='<g class="float"><circle class="glow" cx="160" cy="203" r="30" fill="url(#'+p+'c)" opacity=".8"/>'+
   '<circle class="ln crystal" cx="160" cy="203" r="15" fill="url(#'+p+'o)"/>'+
   '<path d="M151 199 Q156 190 165 192" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8" stroke-linecap="round"/><circle cx="166" cy="209" r="2.4" fill="#fff" opacity=".7"/>'+
   '<path d="M152 206 Q160 214 168 204" stroke="'+shade(cc,50)+'" stroke-width="1.5" fill="none" opacity=".7"/></g>'+
   '<path class="ln" d="M147 214 Q160 224 173 214 L170 222 Q160 228 150 222Z" fill="#c9a24a"/>';
 }else if(tt==='book'){
  toolSvg='<g transform="rotate(-12 160 222)"><path class="ln" d="M138 214 L160 220 L182 214 L182 236 L160 242 L138 236Z" fill="url(#'+p+'w)"/>'+
   '<path class="ln" d="M141 212 Q150 210 160 216 L160 238 Q150 232 141 234Z" fill="#fff8e8"/><path class="ln" d="M179 212 Q170 210 160 216 L160 238 Q170 232 179 234Z" fill="#fff8e8"/>'+
   '<path d="M145 218 L156 221 M145 223 L156 226 M164 221 L175 218 M164 226 L175 223" stroke="#b9a98a" stroke-width="1.2"/></g>'+
   '<circle class="glow" cx="160" cy="192" r="22" fill="url(#'+p+'c)" opacity=".85"/>'+
   '<g class="float"><path class="ln crystal" d="M160 180 L167 192 L160 204 L153 192Z" fill="'+cc+'"/><path d="M160 180 L164 192 L160 204Z" fill="#fff" opacity=".45"/></g>';
 }else{
  toolSvg='<path d="M148 252 L170 172" stroke="'+LINE+'" stroke-width="7" stroke-linecap="round"/><path d="M148 252 L170 172" stroke="#8a5a34" stroke-width="4" stroke-linecap="round"/>'+
   '<path d="M149 247 L154 229" stroke="'+cc+'" stroke-width="4" stroke-linecap="round"/>'+
   '<circle class="glow" cx="172" cy="164" r="20" fill="url(#'+p+'c)" opacity=".85"/>'+
   '<g class="crystal">'+star(172,164,10,cc,'class="ln"')+'</g><circle cx="169" cy="161" r="2.2" fill="#fff" opacity=".8"/>';
 }
 var arm='<g class="arm"><path class="ln" d="M124 174 C140 188 150 204 156 220 L144 230 C138 214 130 200 116 188Z" fill="url(#'+p+'r)"/><path d="M144 230 L156 220" stroke="#f5c542" stroke-width="3"/>'+toolSvg+
  '<circle class="ln" cx="156" cy="228" r="8" fill="'+sk+'"/></g>';
 var vb=face?'40 34 120 120':'0 0 200 340';
 var s=svgOpen(vb,'wq-hero'+(face?' wqsprites-crop':'')+' '+(o.cls||''),face?' preserveAspectRatio="xMidYMid slice" style="overflow:hidden"':'')+d+
  (face?'':'<ellipse cx="100" cy="328" rx="56" ry="8" fill="#0003"/>')+
  '<g class="all"><g class="hairback">'+back+'</g>'+tail+cape+bodyG+(face?'':larm)+head+(face?'':arm)+'</g></svg>';
 return s;
}

/* ================= MONSTERS ================= */
var MEC={slime:'#2fc4a0',mush:'#8a5cf0',frog:'#f5a623',ghost:'#6a5cff',bat:'#ff4d6d',rock:'#ffb02e',dragon:'#ffcf3a',wisp:'#ff6a3a'};
function mEyes(p,xs,y,s,ec,o){o=o||{};return '<g class="meyes">'+eyeAt(xs[0],y,s,p+'i',ec,-1,o)+eyeAt(xs[1],y,s,p+'i',ec,1,o)+'</g>';}
function braveBrows(x1,x2,y,w,col){col=col||LINE;w=w||12;return '<path d="M'+(x1-w)+' '+(y-4)+' L'+(x1+w*.8)+' '+(y+2)+' M'+(x2+w)+' '+(y-4)+' L'+(x2-w*.8)+' '+(y+2)+'" stroke="'+col+'" stroke-width="3.4" stroke-linecap="round"/>';}
var MON={};
MON.slime=function(p,c){var lt=shade(c,60);return {d:radGrad(p+'g',c),sh:'<ellipse cx="100" cy="188" rx="70" ry="9" fill="#0003"/>',b:
 '<path class="ln" d="M100 50 C96 36 104 26 114 28 C110 36 106 42 103 50Z" fill="#5fd65a"/><path class="ln" d="M101 48 C92 40 82 42 80 48 C88 50 94 50 101 48Z" fill="#7fe07a"/>'+
 '<path class="ln" d="M30 172 C18 120 58 58 100 50 C142 58 182 120 170 172 C130 186 70 186 30 172Z" fill="url(#'+p+'g)"/>'+
 '<path d="M162 160 C168 130 150 92 122 68" stroke="#fff" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>'+
 '<ellipse cx="66" cy="96" rx="14" ry="22" fill="#fff" opacity=".6" transform="rotate(30 66 96)"/><circle cx="52" cy="128" r="5" fill="#fff" opacity=".55"/>'+
 '<circle cx="140" cy="152" r="7" fill="'+lt+'" opacity=".6"/><circle cx="124" cy="164" r="4" fill="'+lt+'" opacity=".6"/>'+
 '<path d="M40 172 C60 182 140 182 160 172" stroke="'+shade(c,-50)+'" stroke-width="3" fill="none" opacity=".35"/>'+
 mEyes(p,[78,122],120,1.2,MEC.slime,{lid:false})+
 '<path d="M64 100 L88 106 M136 100 L112 106" stroke="'+LINE+'" stroke-width="3.5" stroke-linecap="round"/>'+
 '<path d="M90 146 Q95 151 100 146 Q105 151 110 146" stroke="'+LINE+'" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M103 148 L106 154 L108 148Z" fill="#fff" stroke="'+LINE+'" stroke-width="1"/>'+
 blush(62,138,140,8)};};
MON.mush=function(p,c){return {d:radGrad(p+'g',c,.35,.25)+linGrad(p+'s','#fff8ea','#e6cfa6',1,0),sh:'<ellipse cx="100" cy="190" rx="56" ry="8" fill="#0003"/>',b:
 '<ellipse class="ln" cx="78" cy="184" rx="15" ry="7" fill="#8a5a44"/><ellipse class="ln" cx="122" cy="184" rx="15" ry="7" fill="#8a5a44"/>'+
 '<path class="ln" d="M62 136 C50 138 44 148 48 156 C56 156 62 150 66 144Z" fill="url(#'+p+'s)"/><path class="ln" d="M138 136 C150 138 156 148 152 156 C144 156 138 150 134 144Z" fill="url(#'+p+'s)"/>'+
 '<path class="ln" d="M66 98 C60 128 58 158 64 176 C82 188 118 188 136 176 C142 158 140 128 134 98Z" fill="url(#'+p+'s)"/>'+
 '<path d="M132 108 C138 132 138 158 132 174" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>'+
 mEyes(p,[83,117],134,.95,MEC.mush,{})+braveBrows(83,117,114,10)+
 '<path d="M92 154 Q96 158 100 154 Q104 158 108 154" stroke="'+LINE+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>'+blush(70,130,150,7)+
 '<g class="cap"><path class="ln" d="M22 104 C20 58 60 24 100 24 C140 24 180 58 178 104 C150 118 50 118 22 104Z" fill="url(#'+p+'g)"/>'+
 '<path d="M34 104 C60 113 140 113 166 104 C152 118 48 118 34 104Z" fill="'+shade(c,-45)+'" opacity=".55"/>'+
 '<ellipse cx="62" cy="62" rx="13" ry="10" fill="#fff" opacity=".92"/><ellipse cx="104" cy="44" rx="11" ry="8" fill="#fff" opacity=".92"/><ellipse cx="144" cy="70" rx="13" ry="10" fill="#fff" opacity=".92"/><ellipse cx="88" cy="86" rx="7" ry="5" fill="#fff" opacity=".92"/><ellipse cx="158" cy="96" rx="6" ry="4" fill="#fff" opacity=".85"/><ellipse cx="38" cy="92" rx="5" ry="4" fill="#fff" opacity=".85"/>'+
 '<path d="M44 66 Q60 40 88 32" stroke="#fff" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>'+
 '<path d="M170 88 Q166 66 150 48" stroke="#fff" stroke-width="2.5" fill="none" opacity=".35" stroke-linecap="round"/></g>'};};
MON.frog=function(p,c){return {d:radGrad(p+'g',c,.4,.3),sh:'<ellipse cx="100" cy="188" rx="66" ry="9" fill="#0003"/>',b:
 '<path class="ln" d="M44 150 C22 146 18 124 36 118 C52 116 62 136 60 160Z" fill="'+shade(c,-15)+'"/><path class="ln" d="M156 150 C178 146 182 124 164 118 C148 116 138 136 140 160Z" fill="'+shade(c,-15)+'"/>'+
 '<path class="ln" d="M30 140 C24 108 36 84 46 74 C40 46 82 34 92 58 C96 56 104 56 108 58 C118 34 160 46 154 74 C164 84 176 108 170 140 C166 172 140 184 100 184 C60 184 34 172 30 140Z" fill="url(#'+p+'g)"/>'+
 '<ellipse cx="100" cy="154" rx="46" ry="26" fill="#fff6d8" opacity=".85"/>'+
 '<path d="M164 96 C172 116 172 140 162 160" stroke="#fff" stroke-width="3.5" fill="none" opacity=".5" stroke-linecap="round"/>'+
 '<circle cx="42" cy="118" r="5" fill="'+shade(c,-30)+'" opacity=".5"/><circle cx="156" cy="124" r="6" fill="'+shade(c,-30)+'" opacity=".5"/><circle cx="148" cy="108" r="3.5" fill="'+shade(c,-30)+'" opacity=".5"/>'+
 mEyes(p,[68,132],64,1.1,MEC.frog,{})+'<path d="M52 40 L76 46 M148 40 L124 46" stroke="'+LINE+'" stroke-width="3.4" stroke-linecap="round"/>'+
 '<path class="ln" d="M62 106 Q100 136 138 106 Q100 124 62 106Z" fill="#b03a48"/><path d="M88 118 Q100 128 112 118 Q100 121 88 118Z" fill="#ff8fa3"/>'+
 blush(50,150,100,8)+
 '<g class="tongue" opacity="0"><path class="ln" d="M96 118 L100 150 L104 118Z" fill="#ff6f8f"/></g>'+
 '<ellipse class="ln" cx="70" cy="182" rx="14" ry="6" fill="'+shade(c,-10)+'"/><ellipse class="ln" cx="130" cy="182" rx="14" ry="6" fill="'+shade(c,-10)+'"/>'+
 '<path d="M62 180 l-3 4 M70 181 v5 M78 180 l3 4 M122 180 l-3 4 M130 181 v5 M138 180 l3 4" stroke="'+LINE+'" stroke-width="1.2"/>'};};
MON.ghost=function(p,c){return {d:'<radialGradient id="'+p+'g" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="'+mix(c,'#ffffff',.55)+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>',sh:'<ellipse class="gshadow" cx="100" cy="190" rx="40" ry="6" fill="#0002"/>',b:
 '<g class="armL"><path class="ln" d="M52 108 C34 104 24 118 28 128 C38 132 48 126 56 120Z" fill="url(#'+p+'g)" opacity=".95"/></g>'+
 '<g class="armR"><path class="ln" d="M148 108 C166 104 176 118 172 128 C162 132 152 126 144 120Z" fill="url(#'+p+'g)" opacity=".95"/></g>'+
 '<path class="ln" d="M100 26 C146 26 160 64 158 110 L160 162 C150 172 142 158 134 166 C126 176 118 162 110 170 C102 178 94 162 86 170 C78 176 70 160 62 168 C54 172 46 160 40 162 L42 110 C40 64 54 26 100 26Z" fill="url(#'+p+'g)" fill-opacity=".95"/>'+
 '<path class="ln" d="M100 27 C94 14 104 4 116 10 C106 12 104 18 106 28Z" fill="url(#'+p+'g)"/>'+
 '<path d="M150 70 C156 90 156 120 154 150" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>'+
 '<ellipse cx="72" cy="58" rx="10" ry="16" fill="#fff" opacity=".7" transform="rotate(25 72 58)"/>'+
 mEyes(p,[80,120],94,1.15,MEC.ghost,{})+braveBrows(80,120,72,10)+
 '<ellipse class="ln" cx="100" cy="126" rx="8" ry="9" fill="#5a2340"/><path d="M94 131 Q100 126 106 131 Q100 136 94 131Z" fill="#ff8fa3"/>'+
 blush(64,136,114,8)};};
MON.bat=function(p,c){var wing=function(cls,m){var tr=m?' transform="matrix(-1 0 0 1 200 0)"':'';return '<g class="'+cls+'"><g'+tr+'><path class="ln" d="M72 96 C52 66 22 60 6 76 C16 82 20 92 16 102 C28 98 36 104 36 116 C48 108 58 112 62 124 C66 114 70 108 76 106Z" fill="url(#'+p+'w)"/><path d="M72 98 L18 100 M72 100 L38 114 M72 102 L60 122" stroke="'+shade(c,-55)+'" stroke-width="1.6" fill="none" opacity=".8"/><path d="M70 92 C52 72 30 68 14 76" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/></g></g>';};
 return {d:radGrad(p+'g',c)+linGrad(p+'w',mix(c,'#ffffff',.2),shade(c,-40)),sh:'<ellipse cx="100" cy="190" rx="34" ry="6" fill="#0002"/>',b:
 wing('wingL',false)+wing('wingR',true)+
 '<path class="ln" d="M70 62 L60 18 L92 50Z" fill="url(#'+p+'g)"/><path d="M70 56 L65 30 L84 50Z" fill="#ff9fb5"/>'+
 '<path class="ln" d="M130 62 L140 18 L108 50Z" fill="url(#'+p+'g)"/><path d="M130 56 L135 30 L116 50Z" fill="#ff9fb5"/>'+
 '<path class="ln" d="M100 44 C136 44 150 72 148 102 C146 134 126 150 100 150 C74 150 54 134 52 102 C50 72 64 44 100 44Z" fill="url(#'+p+'g)"/>'+
 '<path class="ln" d="M92 46 L100 34 L108 46Z" fill="url(#'+p+'g)"/>'+
 '<ellipse cx="100" cy="126" rx="26" ry="18" fill="'+mix(c,'#ffffff',.45)+'" opacity=".7"/>'+
 '<path d="M142 80 C148 96 146 118 138 134" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/>'+
 mEyes(p,[83,117],94,1,MEC.bat,{})+braveBrows(83,117,74,9)+
 '<path d="M88 114 Q100 124 112 114" stroke="'+LINE+'" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M92 116 L94 123 L97 117Z M103 117 L106 123 L108 116Z" fill="#fff" stroke="'+LINE+'" stroke-width="1"/>'+
 blush(68,132,110,7)+
 '<path class="ln" d="M90 150 L88 160 M90 150 L93 159 M110 150 L112 160 M110 150 L107 159" stroke-width="2.5" fill="none" stroke="'+LINE+'"/>'};};
MON.rock=function(p,c){var arm=function(cls,m){var tr=m?' transform="matrix(-1 0 0 1 200 0)"':'';return '<g class="'+cls+'"><g'+tr+'><path class="ln" d="M52 98 C32 100 20 124 22 146 C24 166 42 176 56 166 C64 150 62 122 62 104Z" fill="url(#'+p+'g)"/><path class="ln" d="M26 150 C22 164 30 178 44 176 C56 174 58 160 52 152Z" fill="'+shade(c,-15)+'"/><path d="M34 112 C28 124 28 136 30 146" stroke="#fff" stroke-width="2.5" opacity=".35" fill="none"/></g></g>';};
 return {d:linGrad(p+'g',shade(c,35),shade(c,-40),1,1)+glowGrad(p+'c','#7ff3ff'),sh:'<ellipse cx="100" cy="190" rx="72" ry="9" fill="#0003"/>',b:
 '<rect class="ln" x="60" y="160" width="30" height="26" rx="8" fill="'+shade(c,-25)+'"/><rect class="ln" x="110" y="160" width="30" height="26" rx="8" fill="'+shade(c,-25)+'"/>'+
 '<path class="ln" d="M56 80 L72 50 L106 38 L140 52 L154 86 L152 140 L136 174 L64 174 L48 140Z" fill="url(#'+p+'g)"/>'+
 '<path d="M72 50 L106 38 L100 66 L76 72Z" fill="#fff" opacity=".22"/><path d="M140 52 L154 86 L152 140 L136 120Z" fill="#000" opacity=".12"/>'+
 '<path d="M122 140 L130 152 L126 164 M62 120 L70 128" stroke="'+shade(c,-55)+'" stroke-width="2" fill="none"/>'+
 '<path class="ln" d="M70 52 C78 40 96 36 108 38 C106 46 96 48 88 48 C80 54 76 54 70 52Z" fill="#6fbf4a"/><path d="M74 50 C82 44 94 42 104 42" stroke="#b6f28c" stroke-width="1.6" fill="none"/>'+
 '<circle class="rglow" cx="126" cy="38" r="22" fill="url(#'+p+'c)" opacity=".7"/>'+
 '<path class="ln" d="M118 48 L122 24 L132 42 L128 50Z" fill="#7ff3ff"/><path class="ln" d="M130 48 L138 34 L140 48Z" fill="#b8f8ff"/><path d="M122 24 L125 44 L118 48Z" fill="#fff" opacity=".6"/>'+
 mEyes(p,[83,117],104,1,MEC.rock,{lid:false})+
 '<path class="ln" d="M64 86 L98 92 L96 84 L68 78Z" fill="'+shade(c,-35)+'"/><path class="ln" d="M136 86 L102 92 L104 84 L132 78Z" fill="'+shade(c,-35)+'"/>'+
 '<path d="M90 132 Q100 140 110 132" stroke="'+LINE+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+
 blush(70,130,124,7,.5)+
 arm('armL',false)+arm('armR',true)};};
MON.dragon=function(p,c){var lt=mix(c,'#fff1c2',.45),dk=shade(c,-40);
 var wing=function(cls,m){var tr=m?' transform="matrix(-1 0 0 1 200 0)"':'';return '<g class="'+cls+'"><g'+tr+'><path class="ln" d="M70 118 C50 80 18 62 2 70 C10 80 8 92 4 102 C18 98 26 106 26 118 C38 112 48 118 50 130 C58 124 66 126 70 134Z" fill="url(#'+p+'w)"/><path d="M70 118 C50 80 18 62 2 70" stroke="'+dk+'" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M68 120 L6 98 M68 122 L28 116 M68 126 L50 128" stroke="'+dk+'" stroke-width="1.8" fill="none"/></g></g>';};
 return {d:radGrad(p+'g',c,.4,.3)+linGrad(p+'w',mix(c,'#ffd08a',.45),shade(c,-20))+linGrad(p+'b','#fff2c4','#f2c46a'),sh:'<ellipse cx="100" cy="192" rx="78" ry="9" fill="#0003"/>',b:
 '<g class="tail"><path class="ln" d="M136 166 C166 174 184 158 182 132 C180 118 186 108 192 106 L188 120 C188 138 178 178 140 180Z" fill="url(#'+p+'g)"/><path class="ln" d="M182 112 L184 88 L200 106 L190 112Z" fill="'+dk+'"/></g>'+
 wing('wingL',false)+wing('wingR',true)+
 '<path class="ln" d="M60 124 C52 154 62 184 100 186 C138 184 148 154 140 124 C132 100 68 100 60 124Z" fill="url(#'+p+'g)"/>'+
 '<path class="ln" d="M80 122 C76 150 84 174 100 178 C116 174 124 150 120 122 C110 116 90 116 80 122Z" fill="url(#'+p+'b)"/>'+
 '<path d="M82 136 Q100 141 118 136 M81 150 Q100 155 119 150 M84 164 Q100 169 116 164" stroke="#d29a3c" stroke-width="1.6" fill="none"/>'+
 '<path d="M136 126 C142 146 140 166 130 178" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>'+
 '<path class="ln" d="M68 132 C56 140 56 152 64 156 C70 152 74 146 80 142Z" fill="url(#'+p+'g)"/><path class="ln" d="M132 132 C144 140 144 152 136 156 C130 152 126 146 120 142Z" fill="url(#'+p+'g)"/>'+
 '<ellipse class="ln" cx="74" cy="184" rx="17" ry="8" fill="'+shade(c,-15)+'"/><ellipse class="ln" cx="126" cy="184" rx="17" ry="8" fill="'+shade(c,-15)+'"/>'+
 '<path d="M64 186 l-2 4 M72 188 v4 M80 186 l2 4 M120 186 l-2 4 M128 188 v4 M136 186 l2 4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'+
 '<g class="dhead"><g transform="translate(0 6)">'+
 '<path class="ln" d="M70 48 C58 32 60 16 72 8 C72 22 78 34 86 42Z" fill="#fff4dc"/><path class="ln" d="M130 48 C142 32 140 16 128 8 C128 22 122 34 114 42Z" fill="#fff4dc"/>'+
 '<path class="ln" d="M54 70 L32 56 L48 86Z" fill="'+dk+'"/><path class="ln" d="M146 70 L168 56 L152 86Z" fill="'+dk+'"/>'+
 '<path class="ln" d="M88 32 L94 16 L102 30 L108 16 L114 32Z" fill="'+dk+'"/>'+
 '<path class="ln" d="M100 28 C138 28 154 50 152 78 C152 98 140 112 122 116 L78 116 C60 112 48 98 48 78 C46 50 62 28 100 28Z" fill="url(#'+p+'g)"/>'+
 '<path d="M66 44 Q84 32 104 32" stroke="#fff" stroke-width="3.5" fill="none" opacity=".5" stroke-linecap="round"/>'+
 '<path class="ln" d="M72 96 C72 84 128 84 128 96 C128 110 116 116 100 116 C84 116 72 110 72 96Z" fill="'+lt+'"/>'+
 '<ellipse cx="91" cy="93" rx="3" ry="2" fill="'+LINE+'"/><ellipse cx="109" cy="93" rx="3" ry="2" fill="'+LINE+'"/>'+
 mEyes(p,[78,122],66,1.1,MEC.dragon,{})+'<path d="M62 46 L90 54 M138 46 L110 54" stroke="'+LINE+'" stroke-width="4" stroke-linecap="round"/>'+
 '<path d="M86 104 Q100 112 114 104" stroke="'+LINE+'" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M105 106.5 L108 113 L111 105Z" fill="#fff" stroke="'+LINE+'" stroke-width="1"/>'+
 blush(60,140,90,7)+'</g></g>'};};
MON.wisp=function(p,c){return {d:'<radialGradient id="'+p+'w" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#fffbe0"/><stop offset=".4" stop-color="'+shade(c,40)+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>'+glowGrad(p+'c',c),sh:'<ellipse cx="100" cy="190" rx="44" ry="7" fill="#0002"/>',b:
 '<circle class="wglow" cx="100" cy="116" r="80" fill="url(#'+p+'c)" opacity=".35"/>'+
 '<g class="flame f1"><path class="ln" d="M70 70 C56 54 60 34 68 22 C70 40 80 48 86 58Z" fill="'+shade(c,15)+'"/></g>'+
 '<g class="flame f2"><path class="ln" d="M132 64 C146 50 142 32 136 18 C132 36 122 44 118 54Z" fill="'+shade(c,15)+'"/></g>'+
 '<path class="ln" d="M100 14 C112 46 150 58 152 108 C154 150 130 176 100 176 C70 176 46 150 48 108 C50 78 70 72 76 46 C84 64 92 62 100 14Z" fill="url(#'+p+'w)"/>'+
 '<g class="flame f3"><path d="M100 68 C108 88 130 96 128 122 C126 146 114 158 100 158 C86 158 74 146 72 122 C72 104 90 98 100 68Z" fill="#fff8c8" opacity=".75"/></g>'+
 '<path d="M144 96 C150 116 148 140 136 158" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>'+
 '<linearGradient id="'+p+'j" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2135"/><stop offset="1" stop-color="'+shade(c,-30)+'"/></linearGradient>'+
 '<g class="meyes"><g transform="translate(84 120) scale(.85)"><ellipse rx="10" ry="13" fill="url(#'+p+'j)"/><ellipse cx="-3" cy="-5" rx="3.8" ry="4.8" fill="#fff"/><circle cx="3.5" cy="6" r="2" fill="#fff"/></g>'+
 '<g transform="translate(116 120) scale(.85)"><ellipse rx="10" ry="13" fill="url(#'+p+'j)"/><ellipse cx="-3" cy="-5" rx="3.8" ry="4.8" fill="#fff"/><circle cx="3.5" cy="6" r="2" fill="#fff"/></g></g>'+
 '<path d="M72 102 L92 108 M128 102 L108 108" stroke="'+LINE+'" stroke-width="3" stroke-linecap="round"/>'+
 '<path d="M94 140 Q100 147 106 140" stroke="'+LINE+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>'+
 blush(72,128,136,7,.5)+
 '<g class="embers"><circle cx="60" cy="40" r="3" fill="'+shade(c,40)+'"/><circle cx="146" cy="36" r="2.4" fill="'+shade(c,40)+'"/><circle cx="160" cy="86" r="2" fill="#fff6b0"/><circle cx="40" cy="92" r="2" fill="#fff6b0"/></g>'};};
var MONS=['slime','mush','frog','ghost','bat','rock','dragon','wisp'];
var MDEF={slime:'#3fd58a',mush:'#e8445a',frog:'#5fbf4a',ghost:'#b8a6ff',bat:'#7b4bd1',rock:'#9a8f86',dragon:'#e8553d',wisp:'#ff8a3a'};
function mon(kind,color,o){
 css();o=o||{};if(!MON[kind])kind='slime';
 var p=nid(),c=hx(color,MDEF[kind]),m=MON[kind](p,c);
 var defs='<defs>'+m.d+irisGrad(p+'i',MEC[kind])+'</defs>';
 return svgOpen('0 0 200 200','wq-mon wq-mon-'+kind+' '+(o.cls||''))+defs+m.sh+'<g class="all"><g class="mbody">'+m.b+'</g></g></svg>';
}

/* ================= NPCS ================= */
var NPC={};
NPC.owl=function(p){var br='#9a6a42';return {d:linGrad(p+'b','#b98353','#6e4a2e',1,1)+irisGrad(p+'i','#f5a623'),b:
 '<g class="wingL"><path class="ln" d="M46 118 C26 136 26 182 50 202 C58 182 60 150 58 124Z" fill="#7a5233"/><path d="M40 150 L52 146 M40 166 L52 162 M42 182 L52 178" stroke="#5a3a22" stroke-width="2"/></g>'+
 '<g class="wingR"><path class="ln" d="M154 118 C174 136 174 182 150 202 C142 182 140 150 142 124Z" fill="#7a5233"/><path d="M160 150 L148 146 M160 166 L148 162 M158 182 L148 178" stroke="#5a3a22" stroke-width="2"/></g>'+
 '<path class="ln" d="M58 76 L48 40 L80 62Z" fill="'+br+'"/><path class="ln" d="M142 76 L152 40 L120 62Z" fill="'+br+'"/>'+
 '<path class="ln" d="M100 56 C148 56 166 100 162 150 C158 196 136 222 100 222 C64 222 42 196 38 150 C34 100 52 56 100 56Z" fill="url(#'+p+'b)"/>'+
 '<path class="ln" d="M100 126 C128 126 138 154 134 182 C130 206 116 216 100 216 C84 216 70 206 66 182 C62 154 72 126 100 126Z" fill="#f3e2c0"/>'+
 '<path d="M86 150 l5 5 5 -5 M104 150 l5 5 5 -5 M78 170 l5 5 5 -5 M96 170 l5 5 5 -5 M114 170 l5 5 5 -5 M88 190 l5 5 5 -5 M106 190 l5 5 5 -5" stroke="#c9a77a" stroke-width="1.8" fill="none"/>'+
 '<path d="M152 104 C158 130 158 160 150 186" stroke="#fff" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>'+
 '<path class="ln" d="M100 88 C86 72 50 74 48 106 C48 130 72 138 100 128 C128 138 152 130 152 106 C150 74 114 72 100 88Z" fill="#eed8b0"/>'+
 '<g class="eyes">'+eyeAt(77,106,1.15,p+'i','#f5a623',-1,{})+eyeAt(123,106,1.15,p+'i','#f5a623',1,{})+'</g>'+
 '<g fill="#fff" fill-opacity=".12" stroke="#c9a24a" stroke-width="3"><circle cx="77" cy="106" r="18"/><circle cx="123" cy="106" r="18"/></g><path d="M95 104 Q100 99 105 104" stroke="#c9a24a" stroke-width="3" fill="none"/>'+
 '<path d="M62 96 L68 92" stroke="#fff" stroke-width="2" opacity=".8" stroke-linecap="round"/><path d="M108 96 L114 92" stroke="#fff" stroke-width="2" opacity=".8" stroke-linecap="round"/>'+
 '<path class="ln" d="M93 122 L100 138 L107 122 Q100 117 93 122Z" fill="#f59a3a"/>'+
 blush(62,138,130,7)+
 '<path class="ln" d="M84 216 l-4 8 M88 218 v8 M92 216 l4 8 M108 216 l-4 8 M112 218 v8 M116 216 l4 8" stroke="#f59a3a" stroke-width="3" fill="none" stroke-linecap="round"/>'+
 '<path class="ln" d="M72 58 L72 72 Q100 84 128 72 L128 58 Q100 68 72 58Z" fill="#232848"/>'+
 '<path class="ln" d="M48 52 L100 34 L152 52 L100 70Z" fill="#2b2f5a"/><path d="M60 52 L100 39 L118 45" stroke="#fff" stroke-width="1.6" opacity=".3" fill="none"/>'+
 '<circle class="ln" cx="100" cy="52" r="3.5" fill="#ffc93c"/>'+
 '<g class="tassel"><path d="M100 52 C118 54 132 58 138 64 L138 86" stroke="#ffc93c" stroke-width="2.6" fill="none"/><path class="ln" d="M134 84 L142 84 L144 98 L132 98Z" fill="#ffc93c"/></g>'};};
NPC.toad=function(p){var c='#6fbf5a';return {d:radGrad(p+'b',c,.4,.3)+irisGrad(p+'i','#f5a623'),b:
 '<path class="ln" d="M28 186 C24 150 40 126 52 118 C44 88 88 76 96 100 C98 99 102 99 104 100 C112 76 156 88 148 118 C160 126 176 150 172 186 C168 214 142 226 100 226 C58 226 32 214 28 186Z" fill="url(#'+p+'b)"/>'+
 '<ellipse cx="100" cy="194" rx="50" ry="28" fill="#fff6d8" opacity=".85"/>'+
 '<path d="M164 140 C172 160 172 184 162 204" stroke="#fff" stroke-width="3.5" fill="none" opacity=".5" stroke-linecap="round"/>'+
 '<circle cx="46" cy="166" r="5" fill="'+shade(c,-30)+'" opacity=".5"/><circle cx="156" cy="170" r="6" fill="'+shade(c,-30)+'" opacity=".5"/>'+
 '<g class="eyes">'+eyeAt(73,106,1.05,p+'i','#f5a623',-1,{})+eyeAt(127,106,1.05,p+'i','#f5a623',1,{})+'</g>'+
 '<path class="ln" d="M84 140 Q92 132 100 139 Q108 132 116 140 Q108 146 100 142 Q92 146 84 140Z" fill="#7a523e"/>'+
 '<path d="M76 148 Q100 166 124 148" stroke="'+LINE+'" stroke-width="2.6" fill="none" stroke-linecap="round"/>'+
 blush(56,144,144,8)+
 '<path class="ln" d="M44 152 L58 140 L156 208 L144 220Z" fill="#e8445a"/><path d="M50 148 L150 214" stroke="#ffd34d" stroke-width="2" fill="none"/>'+
 '<circle class="ln" cx="108" cy="182" r="10" fill="#ffc93c"/>'+star(108,182,5.5,'#fff6c2')+
 '<path class="ln" d="M104 192 L100 204 L106 200 L110 206 L112 192Z" fill="#3a7bd5"/>'+
 '<ellipse class="ln" cx="70" cy="224" rx="16" ry="6" fill="'+shade(c,-10)+'"/><ellipse class="ln" cx="130" cy="224" rx="16" ry="6" fill="'+shade(c,-10)+'"/>'+
 '<g class="tophat"><g transform="rotate(-10 100 80)"><ellipse class="ln" cx="100" cy="82" rx="22" ry="5" fill="#2a2433"/><path class="ln" d="M88 82 L89 54 Q100 51 111 54 L112 82 Q100 85 88 82Z" fill="#3a3346"/>'+
 '<path d="M88.5 72 Q100 75 111.5 72 L112 78 Q100 81 88 78Z" fill="#e8445a"/><ellipse class="ln" cx="100" cy="54" rx="11" ry="3" fill="#4a4258"/><path d="M92 58 L92 70" stroke="#fff" stroke-width="2" opacity=".25"/></g></g>'};};
NPC.fairy=function(p){var hc='#c99bff',hd=shade(hc,-35),hl=shade(hc,40),sk='#ffe6d5',dc='#7fe0c4';
 var wing=function(cls,m){var tr=m?' transform="matrix(-1 0 0 1 200 0)"':'';return '<g class="'+cls+'"><g'+tr+'><path d="M92 132 C64 90 20 88 22 118 C24 142 64 146 92 140Z" fill="#d6f6ff" fill-opacity=".7" stroke="#7fc8e8" stroke-width="1.6"/><path d="M92 146 C64 154 44 180 58 194 C74 202 92 172 96 150Z" fill="#ffd6f2" fill-opacity=".7" stroke="#e8a0d0" stroke-width="1.6"/><path d="M86 130 C66 112 44 108 32 116" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>'+twinkle(46,118,4,'#fff')+'</g></g>';};
 return {d:'<linearGradient id="'+p+'h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+hd+'"/><stop offset=".55" stop-color="'+hc+'"/><stop offset="1" stop-color="'+hl+'"/></linearGradient>'+irisGrad(p+'i','#ff6fd6')+linGrad(p+'r',mix(dc,'#ffffff',.3),shade(dc,-30),1,1)+glowGrad(p+'c','#ffe680'),b:
 wing('wingL',false)+wing('wingR',true)+
 '<g transform="translate(20 -10) scale(.8)"><path class="ln" d="M60 98 C50 150 52 200 66 226 C80 214 88 200 92 186 L108 186 C112 200 120 214 134 226 C148 200 150 150 140 98 C136 58 64 58 60 98Z" fill="url(#'+p+'h)"/></g>'+
 '<path d="M96 154 L96 220 M104 154 L104 220" stroke="'+sk+'" stroke-width="5" stroke-linecap="round"/><path class="ln" d="M90 220 Q96 214 100 222 Q96 228 90 226Z M110 220 Q104 214 100 222 Q104 228 110 226Z" fill="#ff8fc8"/>'+
 '<path class="ln" d="M88 116 C82 140 70 172 64 190 Q72 198 82 192 Q90 202 100 194 Q110 202 118 192 Q128 198 136 190 C130 172 118 140 112 116 C104 112 96 112 88 116Z" fill="url(#'+p+'r)"/>'+
 '<path d="M112 116 C118 140 130 172 136 190 Q130 194 124 193 C118 160 112 136 104 114Z" fill="#0001"/>'+
 '<path class="ln" d="M88 120 C80 136 72 146 66 150 L72 156 C80 150 88 140 94 130Z" fill="'+sk+'"/>'+
 '<path class="ln" d="M112 120 C122 132 130 136 140 132 L140 124 C132 126 124 122 116 114Z" fill="'+sk+'"/>'+
 '<g class="wand"><path d="M140 128 L156 96" stroke="#c9a24a" stroke-width="3" stroke-linecap="round"/><circle cx="158" cy="92" r="14" fill="url(#'+p+'c)" opacity=".9"/>'+star(158,92,8,'#ffe680','class="ln"')+'</g>'+
 '<g transform="translate(20 -10) scale(.8)">'+
 '<path class="ln" d="M70 112 L50 96 L70 122Z" fill="'+sk+'"/><path class="ln" d="M130 112 L150 96 L130 122Z" fill="'+sk+'"/>'+
 '<path class="ln" d="M67 102 C67 74 133 74 133 102 C133 132 120 152 100 160 C80 152 67 132 67 102Z" fill="'+sk+'"/>'+
 '<path d="M68 98 C82 114 118 114 132 98 L132 92 L68 92Z" fill="#f4c3ab" opacity=".7"/>'+
 '<g class="eyes">'+eyeAt(85,118,1,p+'i','#ff6fd6',-1,{girl:true})+eyeAt(115,118,1,p+'i','#ff6fd6',1,{girl:true})+'</g>'+
 '<path d="M94 138 Q100 144 106 138" stroke="'+LINE+'" stroke-width="2" fill="none" stroke-linecap="round"/>'+blush(78,122,131,7)+
 '<path class="ln" d="M64 100 C56 132 56 172 62 198 L70 188 L72 152 L70 118Z" fill="url(#'+p+'h)"/><path class="ln" d="M136 100 C144 132 144 172 138 198 L130 188 L128 152 L130 118Z" fill="url(#'+p+'h)"/>'+
 '<path class="ln" d="'+bangsPath('long','hx')+'" fill="url(#'+p+'h)"/><path d="M72 76 Q100 62 128 76 L124 80 Q100 70 76 81Z" fill="#fff" opacity=".45"/>'+
 '<path d="M77 97 Q85 92.5 93 95.5 M107 95.5 Q115 92.5 123 97" stroke="'+hd+'" stroke-width="1.9" fill="none" stroke-linecap="round"/>'+
 '<g transform="translate(124 70)"><circle r="6" cx="-6" cy="-4" fill="#ffd6f2" class="ln"/><circle r="6" cx="6" cy="-4" fill="#ffd6f2" class="ln"/><circle r="6" cx="-4" cy="7" fill="#ffd6f2" class="ln"/><circle r="6" cx="6" cy="6" fill="#ffd6f2" class="ln"/><circle r="4" fill="#ffd34d" class="ln"/></g>'+
 '</g>'+
 '<g class="sparkle">'+twinkle(40,60,6,'#ffe680')+twinkle(162,150,5,'#fff')+twinkle(30,170,4,'#ffd6f2')+twinkle(170,50,4,'#ffe680')+'</g>'};};
NPC.fox=function(p){var c='#f08a3a',sk=c;return {d:radGrad(p+'f',c,.4,.3)+linGrad(p+'a','#f4f8ff','#8e9bb0',1,1)+irisGrad(p+'i','#3fae5a'),b:
 '<g class="cape"><path class="ln" d="M66 120 C52 160 46 200 40 226 C80 236 120 236 160 226 C154 200 148 160 134 120Z" fill="#c8323a"/><path d="M134 120 C148 160 154 200 160 226 C150 230 142 231 134 231 C138 190 134 150 124 120Z" fill="#0002"/></g>'+
 '<g class="tail"><path class="ln" d="M132 196 C166 204 192 178 186 140 C182 122 168 118 162 128 C172 152 160 176 134 182Z" fill="url(#'+p+'f)"/><path class="ln" d="M186 140 C182 122 168 118 162 128 C168 134 172 142 172 150 C178 148 184 146 186 140Z" fill="#fff"/></g>'+
 '<path d="M86 200 L84 226 L98 226 L98 200Z M102 200 L102 226 L116 226 L114 200Z" fill="#4a4258"/>'+
 '<path class="ln" d="M80 220 L98 220 L98 230 L76 230 Q74 224 80 220Z M102 220 L120 220 Q126 224 124 230 L102 230Z" fill="#6b6f80"/>'+
 '<path class="ln" d="M70 124 C66 150 68 186 76 206 L124 206 C132 186 134 150 130 124 C116 116 84 116 70 124Z" fill="url(#'+p+'a)"/>'+
 '<path d="M76 196 L124 196" stroke="#c9a24a" stroke-width="3"/><path d="M80 136 C80 160 84 180 90 196" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>'+
 '<path class="ln" d="M100 140 C112 148 112 166 100 176 C88 166 88 148 100 140Z" fill="#4caf50"/><path d="M100 144 L100 172" stroke="#2e7d32" stroke-width="1.6"/>'+
 '<ellipse class="ln" cx="68" cy="128" rx="16" ry="11" fill="url(#'+p+'a)"/><ellipse class="ln" cx="132" cy="128" rx="16" ry="11" fill="url(#'+p+'a)"/>'+
 '<path class="ln" d="M58 134 C52 154 52 170 56 180 L68 178 C66 166 68 152 72 140Z" fill="url(#'+p+'a)"/><circle class="ln" cx="62" cy="184" r="7" fill="'+sk+'"/>'+
 '<g class="sword"><path class="ln" d="M154 196 L154 92 L159 82 L164 92 L164 196Z" fill="#eef3fa"/><path d="M159 86 L159 192" stroke="#aab4c4" stroke-width="1.5"/>'+
 '<path class="ln" d="M144 196 L174 196 L174 202 L144 202Z" fill="#ffc93c"/><path class="ln" d="M156 202 L162 202 L162 218 L156 218Z" fill="#7a523e"/><circle class="ln" cx="159" cy="221" r="4" fill="#ffc93c"/></g>'+
 '<path class="ln" d="M142 134 C150 152 154 170 154 188 L166 190 C166 170 160 150 152 132Z" fill="url(#'+p+'a)"/><circle class="ln" cx="159" cy="196" r="7" fill="'+sk+'"/>'+
 '<g class="head"><path class="ln" d="M58 62 L64 12 L96 44Z" fill="url(#'+p+'f)"/><path d="M64 50 L67 22 L86 44Z" fill="#5a3a3a"/>'+
 '<path class="ln" d="M142 62 L136 12 L104 44Z" fill="url(#'+p+'f)"/><path d="M136 50 L133 22 L114 44Z" fill="#5a3a3a"/>'+
 '<path class="ln" d="M100 34 C138 34 156 60 154 88 C154 102 148 110 140 116 L150 122 L132 124 C122 132 110 136 100 136 C90 136 78 132 68 124 L50 122 L60 116 C52 110 46 102 46 88 C44 60 62 34 100 34Z" fill="url(#'+p+'f)"/>'+
 '<path class="ln" d="M100 98 C116 98 128 108 126 120 C122 130 110 136 100 136 C90 136 78 130 74 120 C72 108 84 98 100 98Z" fill="#fff8f0"/>'+
 '<path d="M64 52 Q84 40 108 40" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>'+
 '<path class="ln" d="M94 108 Q100 104 106 108 Q104 114 100 115 Q96 114 94 108Z" fill="'+LINE+'"/>'+
 '<path d="M100 115 L100 120 M93 120 Q100 126 107 120" stroke="'+LINE+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>'+
 '<g class="eyes">'+eyeAt(80,84,.95,p+'i','#3fae5a',-1,{})+eyeAt(120,84,.95,p+'i','#3fae5a',1,{})+'</g>'+
 '<path d="M68 64 L90 69 M132 64 L110 69" stroke="'+LINE+'" stroke-width="3" stroke-linecap="round"/>'+
 blush(68,132,104,7)+'</g>'};};
NPC.bunny=function(p){var c='#fff8f0';return {d:linGrad(p+'b','#ffffff','#ecd8c6',1,1)+irisGrad(p+'i','#c25a7a'),b:
 '<path class="ln" d="M66 150 C56 180 58 214 72 228 L128 228 C142 214 144 180 134 150 C122 140 78 140 66 150Z" fill="url(#'+p+'b)"/>'+
 '<ellipse class="ln" cx="80" cy="228" rx="15" ry="7" fill="url(#'+p+'b)"/><ellipse class="ln" cx="120" cy="228" rx="15" ry="7" fill="url(#'+p+'b)"/>'+
 '<path class="ln" d="M76 160 L124 160 L130 220 Q100 228 70 220Z" fill="#fff"/><path d="M76 160 L72 146 M124 160 L128 146" stroke="#ff8fb5" stroke-width="3"/>'+
 '<path d="M70 220 Q100 228 130 220" stroke="#ff8fb5" stroke-width="3" fill="none"/>'+
 '<path class="ln" d="M90 186 L110 186 L110 200 Q100 204 90 200Z" fill="#ffe0ec"/><ellipse cx="116" cy="172" rx="5" ry="3" fill="#e8dccf" opacity=".9"/>'+
 '<path class="ln" d="M68 160 C58 172 58 186 66 192 L74 186 C70 180 72 172 76 166Z" fill="url(#'+p+'b)"/>'+
 '<g class="cupcake"><path class="ln" d="M128 180 L156 180 L152 200 L132 200Z" fill="#ff9fb5"/><path d="M134 182 L135 198 M142 182 L142 198 M150 182 L149 198" stroke="#e66a8e" stroke-width="1.5"/>'+
 '<path class="ln" d="M126 181 C124 168 134 160 142 162 C150 160 160 168 158 181Z" fill="#fff4f8"/><path d="M134 170 Q142 164 150 170" stroke="#ffb3c8" stroke-width="2" fill="none"/>'+
 '<circle class="ln" cx="142" cy="158" r="4.5" fill="#e8445a"/><path d="M142 154 Q144 148 148 147" stroke="#4caf50" stroke-width="1.6" fill="none"/></g>'+
 '<path class="ln" d="M132 160 C140 168 142 180 138 190 L128 190 C130 180 128 172 124 166Z" fill="url(#'+p+'b)"/>'+
 '<g class="earL"><path class="ln" d="M80 64 C66 30 70 0 82 2 C96 4 98 36 94 66Z" fill="url(#'+p+'b)"/><path d="M82 58 C74 34 76 12 82 12 C90 14 90 38 88 60Z" fill="#ffc2d4"/></g>'+
 '<g class="earR"><path class="ln" d="M110 62 C118 36 144 26 158 40 C166 50 158 58 148 56 C134 54 126 62 122 70Z" fill="url(#'+p+'b)"/><path d="M116 60 C124 42 142 36 152 44 C154 50 148 50 142 50 C132 50 126 56 122 62Z" fill="#ffc2d4"/></g>'+
 '<g class="head"><path class="ln" d="M100 52 C138 52 154 78 152 106 C150 134 130 150 100 150 C70 150 50 134 48 106 C46 78 62 52 100 52Z" fill="url(#'+p+'b)"/>'+
 '<path d="M64 76 Q80 60 102 58" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'+
 '<g class="eyes">'+eyeAt(80,104,.95,p+'i','#c25a7a',-1,{girl:true})+eyeAt(120,104,.95,p+'i','#c25a7a',1,{girl:true})+'</g>'+
 '<path class="ln" d="M96 120 L104 120 L100 125Z" fill="#ff8fb5"/>'+
 '<path d="M100 125 L100 129 M93 129 Q96.5 133 100 129 Q103.5 133 107 129" stroke="'+LINE+'" stroke-width="1.8" fill="none" stroke-linecap="round"/>'+
 '<path class="ln" d="M97 131 L97 136 L103 136 L103 131Z" fill="#fff" stroke-width="1"/>'+
 blush(66,134,124,9,.7)+'<ellipse cx="136" cy="134" rx="5" ry="2.5" fill="#fff" opacity=".9"/>'+
 '<path class="ln" d="M68 64 L132 64 L130 48 L70 48Z" fill="#fff"/><path d="M70 58 L130 58" stroke="#e6e6ee" stroke-width="2"/>'+
 '<circle class="ln" cx="78" cy="38" r="16" fill="#fff"/><circle class="ln" cx="122" cy="38" r="16" fill="#fff"/><circle class="ln" cx="100" cy="28" r="20" fill="#fff"/>'+
 '<path d="M72 50 L128 50" stroke="#fff" stroke-width="5"/><path d="M88 22 Q96 14 106 16" stroke="#e6e6ee" stroke-width="2" fill="none"/></g>'};};
var NPCS=['owl','toad','fairy','fox','bunny'];
function npc(id,o){
 css();o=o||{};if(!NPC[id])id='owl';
 var p=nid(),n=NPC[id](p);
 return svgOpen('0 0 200 240','wq-npc wq-npc-'+id+' '+(o.cls||''))+'<defs>'+n.d+'</defs><ellipse cx="100" cy="232" rx="'+(id==='fairy'?30:56)+'" ry="7" fill="#0003"/><g class="all">'+n.b+'</g></svg>';
}

/* ================= LIFE ================= */
var LIVES=[];
function G(){return typeof window!=='undefined'?window.gsap:null;}
function reduced(){try{return !!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
function findLife(root){for(var i=0;i<LIVES.length;i++)if(LIVES[i].root===root)return LIVES[i];return null;}
function killLife(L){if(!L)return;L.tw.forEach(function(t){try{t.kill();}catch(e){}});L.tw=[];var i=LIVES.indexOf(L);if(i>=0)LIVES.splice(i,1);}
function stopLife(){LIVES.slice().forEach(killLife);LIVES=[];}
function life(root,kind){
 var g=G();if(!root||!g||reduced())return;
 killLife(findLife(root));
 var L={root:root,tw:[]};LIVES.push(L);
 var q=function(s){return root.querySelector(s);},qa=function(s){return root.querySelectorAll(s);};
 var add=function(t){if(t)L.tw.push(t);return t;};
 var loop=function(el,v){if(!el||(el.length===0))return null;return add(g.to(el,Object.assign({yoyo:true,repeat:-1,ease:'sine.inOut'},v)));};
 var every=function(a,b,fn,first){var tick=function(){if(!root.isConnected){killLife(L);return;}
   L.tw=L.tw.filter(function(t){return t.totalProgress()<1;});
   if(!L.paused)fn();add(g.delayedCall(rand(a,b),tick));};
  add(g.delayedCall(first!=null?first:rand(a*.4,b*.6),tick));};
 var blink=function(sel,origin){var el=q(sel);if(!el)return;every(2,5,function(){
   var v={scaleY:.08,duration:.07,yoyo:true,repeat:Math.random()<.25?3:1,ease:'power1.inOut'};if(origin)v.svgOrigin=origin;else v.transformOrigin='50% 50%';add(g.to(el,v));});};
 kind=kind||'hero';
 if(kind==='hero'){
  loop(q('.all'),{scaleY:1.012,scaleX:.996,svgOrigin:'100 326',duration:1.6,delay:rand(0,.8)});
  loop(q('.body'),{y:-1,duration:1.6});
  loop(q('.head'),{rotation:2.2,y:-1.5,svgOrigin:'100 160',duration:2.6,delay:rand(0,1)});
  loop(q('.cape'),{skewX:3,transformOrigin:'50% 0%',duration:1.3});
  loop(q('.hairback'),{rotation:1.5,svgOrigin:'100 80',duration:1.9});
  loop(q('.tail'),{rotation:7,svgOrigin:'80 78',duration:1.4});
  loop(q('.ahoge'),{rotation:12,svgOrigin:'102 58',duration:.9});
  loop(q('.bow'),{rotation:5,svgOrigin:'127 72',duration:1.2});
  loop(q('.hatstar'),{rotation:12,svgOrigin:'101.5 6',duration:1.1});
  loop(q('.glow'),{opacity:.35,scale:1.18,transformOrigin:'50% 50%',duration:.8});
  loop(q('.float'),{y:-4,duration:1.1});
  loop(q('.arm'),{rotation:1.8,svgOrigin:'126 178',duration:2.2});
  loop(q('.larm'),{rotation:-3,svgOrigin:'80 178',duration:2.4,delay:.4});
  blink('.eyes','100 118');
  var eyes=q('.eyes');if(eyes)every(4,8,function(){var dx=rand(-2.2,2.2);add(g.to(eyes,{x:dx,duration:.25,ease:'power2.out',yoyo:true,repeat:1,repeatDelay:rand(.6,1.4)}));});
  var crys=q('.crystal');if(crys)every(3,6,function(){add(g.fromTo(crys,{scale:1},{scale:1.25,transformOrigin:'50% 50%',duration:.18,yoyo:true,repeat:1,ease:'power2.out'}));});
  return;
 }
 if(NPC[kind]||kind==='npc'){
  loop(q('.all'),{y:-3,duration:1.8,delay:rand(0,1)});
  blink('.eyes');
  loop(q('.head'),{rotation:2,transformOrigin:'50% 90%',duration:2.4});
  var wl=q('.wingL'),wr=q('.wingR');
  if(root.querySelector('.wq-npc-fairy')){loop(wl,{rotation:-14,svgOrigin:'94 134',duration:.16});loop(wr,{rotation:14,svgOrigin:'106 134',duration:.16});loop(q('.all'),{y:-8,duration:1.4,delay:.2});}
  else{loop(wl,{rotation:4,svgOrigin:'54 124',duration:1.6});loop(wr,{rotation:-4,svgOrigin:'146 124',duration:1.6});}
  loop(q('.tassel'),{rotation:10,svgOrigin:'100 52',duration:1.1});
  loop(q('.tail'),{rotation:8,svgOrigin:'134 190',duration:.9});
  loop(q('.cape'),{skewX:2.5,transformOrigin:'50% 0%',duration:1.5});
  loop(q('.earR'),{rotation:-8,svgOrigin:'122 66',duration:1.3});
  loop(q('.tophat'),{rotation:-4,svgOrigin:'100 82',duration:1.7});
  var sp=qa('.sparkle path');if(sp.length)loop(sp,{opacity:.2,scale:.6,transformOrigin:'50% 50%',duration:.7,stagger:{each:.2,repeat:-1,yoyo:true}});
  var earL=q('.earL');if(earL)every(3,6,function(){add(g.to(earL,{rotation:-10,svgOrigin:'88 64',duration:.12,yoyo:true,repeat:3}));});
  return;
 }
 /* monsters */
 var all=q('.all');
 if(kind!=='wisp')blink('.meyes');
 switch(kind){
 case 'slime':
  loop(all,{scaleY:.92,scaleX:1.07,transformOrigin:'50% 100%',duration:.75});
  every(3,5.5,function(){add(g.timeline().to(all,{y:-22,duration:.22,ease:'power2.out'}).to(all,{y:0,duration:.25,ease:'bounce.out'}));});
  break;
 case 'mush':
  loop(q('.cap'),{rotation:4,svgOrigin:'100 108',duration:1.1});
  loop(all,{scaleY:.97,scaleX:1.02,transformOrigin:'50% 100%',duration:1.1,delay:.3});
  every(3,6,function(){add(g.timeline().to(all,{y:-10,duration:.16,ease:'power2.out'}).to(all,{y:0,duration:.2,ease:'power2.in'}).to(q('.cap'),{y:-6,duration:.12,yoyo:true,repeat:1},'-=.2'));});
  break;
 case 'frog':
  loop(all,{scaleY:1.025,scaleX:.985,transformOrigin:'50% 100%',duration:.55});
  every(2.2,4.2,function(){add(g.timeline()
   .to(all,{scaleY:.82,scaleX:1.12,transformOrigin:'50% 100%',duration:.14,ease:'power2.in'})
   .to(all,{y:-42,scaleY:1.12,scaleX:.92,duration:.24,ease:'power2.out'})
   .to(all,{y:0,scaleY:1,scaleX:1,duration:.22,ease:'power2.in'})
   .to(all,{scaleY:.88,scaleX:1.08,duration:.08,yoyo:true,repeat:1}));});
  break;
 case 'ghost':
  loop(all,{y:-12,duration:1.9});
  loop(all,{rotation:3,transformOrigin:'50% 60%',duration:2.6,delay:.5});
  loop(q('.armL'),{rotation:-16,svgOrigin:'54 116',duration:.9});
  loop(q('.armR'),{rotation:16,svgOrigin:'146 116',duration:.9,delay:.45});
  loop(q('.gshadow'),{scale:.8,opacity:.6,transformOrigin:'50% 50%',duration:1.9});
  break;
 case 'bat':
  loop(q('.wingL'),{rotation:-26,scaleY:.8,svgOrigin:'74 100',duration:.17,ease:'power1.inOut'});
  loop(q('.wingR'),{rotation:26,scaleY:.8,svgOrigin:'126 100',duration:.17,ease:'power1.inOut'});
  loop(all,{y:-10,duration:.34});
  loop(all,{x:6,duration:1.7,delay:.2});
  break;
 case 'rock':
  loop(all,{scaleY:1.035,scaleX:.99,transformOrigin:'50% 100%',duration:1.9,ease:'power1.inOut'});
  loop(q('.armL'),{rotation:4,svgOrigin:'58 102',duration:1.9});
  loop(q('.armR'),{rotation:-4,svgOrigin:'142 102',duration:1.9});
  loop(q('.rglow'),{opacity:.25,scale:1.2,transformOrigin:'50% 50%',duration:1});
  every(4,7,function(){add(g.timeline().to(all,{y:-6,duration:.18,ease:'power2.out'}).to(all,{y:0,duration:.14,ease:'power3.in'}).to(all,{scaleY:.95,scaleX:1.04,transformOrigin:'50% 100%',duration:.08,yoyo:true,repeat:1}));});
  break;
 case 'dragon':
  loop(q('.wingL'),{rotation:-18,scaleX:.85,svgOrigin:'70 120',duration:.7,ease:'power1.inOut'});
  loop(q('.wingR'),{rotation:18,scaleX:.85,svgOrigin:'130 120',duration:.7,ease:'power1.inOut'});
  loop(q('.tail'),{rotation:-8,svgOrigin:'138 172',duration:1.3});
  loop(q('.dhead'),{rotation:3,y:-3,svgOrigin:'100 120',duration:1.8});
  loop(all,{scaleY:1.02,transformOrigin:'50% 100%',duration:1.4});
  every(4,7,function(){var dh=q('.dhead');add(g.timeline().to(dh,{rotation:-6,y:-6,svgOrigin:'100 120',duration:.25,ease:'power2.out'}).to(dh,{rotation:0,y:0,duration:.4,ease:'elastic.out(1,.5)'}));});
  break;
 case 'wisp':
  loop(all,{y:-10,duration:1.5});
  var fl=qa('.flame');if(fl.length)loop(fl,{scaleY:1.18,scaleX:.9,skewX:6,transformOrigin:'50% 100%',duration:.22,stagger:{each:.08,repeat:-1,yoyo:true}});
  loop(q('.mbody'),{skewX:2,transformOrigin:'50% 100%',duration:.6});
  loop(q('.wglow'),{opacity:.15,scale:1.12,transformOrigin:'50% 50%',duration:.5});
  loop(qa('.embers circle'),{y:-16,opacity:0,duration:1.2,stagger:{each:.3,repeat:-1},yoyo:false,ease:'power1.out'});
  var me=q('.meyes');if(me)every(2,5,function(){add(g.to(me,{scaleY:.1,transformOrigin:'50% 50%',duration:.07,yoyo:true,repeat:1}));});
  break;
 default:
  loop(all,{scaleY:.96,transformOrigin:'50% 100%',duration:1});
 }
}

/* ================= POSES ================= */
function pose(root,name){
 return new Promise(function(res){
  var g=G();if(!root||!g){res();return;}
  var q=function(s){return root.querySelector(s);};
  var all=q('.all'),arm=q('.arm'),larm=q('.larm'),head=q('.head');
  var isHero=!!q('.wq-hero')||!!arm;
  var faces={eyes:q('.eyes')||q('.meyes'),mh:q('.mh'),hurt:q('.hurt'),ms:q('.ms'),happy:q('.happy'),dizzy:q('.dizzy'),stars:q('.stars')};
  var setO=function(el,v){if(el)g.set(el,{opacity:v});};
  var normalFace=function(){if(!isHero){if(faces.eyes)g.set(faces.eyes,{scaleY:1});return;}setO(faces.eyes,1);setO(faces.mh,1);setO(faces.hurt,0);setO(faces.ms,0);setO(faces.happy,0);setO(faces.dizzy,0);setO(faces.stars,0);};
  var L=findLife(root);
  var done=function(keep){if(L&&L.tw)L.tw.forEach(function(t){try{t.resume();}catch(e){}});if(L)L.paused=false;res();};
  if(!all){res();return;}
  if(reduced()){
   if(name==='hurt'&&isHero){setO(faces.eyes,0);setO(faces.mh,0);setO(faces.hurt,1);setO(faces.ms,1);setTimeout(function(){normalFace();res();},500);return;}
   if(name==='fall'&&isHero){setO(faces.eyes,0);setO(faces.mh,0);setO(faces.dizzy,1);setO(faces.ms,1);}
   if(name==='reset')normalFace();
   setTimeout(res,250);return;
  }
  if(L){L.paused=true;L.tw.forEach(function(t){try{t.pause();}catch(e){}});}
  var AO='126 178',LO='80 178',FO=isHero?'100 326':'100 190';
  var tl=g.timeline({onComplete:function(){done();}});
  var happy=function(at,dur){if(!faces.happy||!faces.eyes)return;tl.set(faces.eyes,{opacity:0},at).set(faces.happy,{opacity:1},at).set(faces.happy,{opacity:0},at+dur).set(faces.eyes,{opacity:1},at+dur);};
  switch(name){
  case 'wave':
   if(larm){tl.to(larm,{rotation:150,svgOrigin:LO,duration:.3,ease:'back.out(1.6)'});
    for(var i=0;i<3;i++)tl.to(larm,{rotation:128,duration:.14,ease:'sine.inOut'}).to(larm,{rotation:158,duration:.14,ease:'sine.inOut'});
    tl.to(larm,{rotation:0,duration:.35,ease:'power2.inOut'});
    if(head)tl.to(head,{rotation:-5,svgOrigin:'100 160',duration:.3,yoyo:true,repeat:1,repeatDelay:.6},0);
    happy(.1,1.1);
   }else tl.to(all,{rotation:8,svgOrigin:FO,duration:.15,yoyo:true,repeat:5});
   break;
  case 'cheer':
   cheer(0);break;
  case 'spin':
   tl.to(all,{y:-18,duration:.2,ease:'power2.out'},0).to(all,{scaleX:-1,svgOrigin:'100 200',duration:.22,ease:'power1.in'},0)
     .to(all,{scaleX:1,duration:.22,ease:'power1.out'}).to(all,{y:0,duration:.2,ease:'bounce.out'},'-=.12');
   break;
  case 'cast':
   if(arm){
    tl.to(all,{scaleY:.96,svgOrigin:FO,duration:.18,yoyo:true,repeat:1},0)
      .to(arm,{rotation:-8,svgOrigin:AO,duration:.25,ease:'back.out(2)'},0)
      .to(q('.glow'),{scale:1.7,opacity:1,transformOrigin:'50% 50%',duration:.25},0)
      .to(arm,{rotation:42,duration:.12,ease:'power3.out'},.4)
      .to(all,{x:6,duration:.1,yoyo:true,repeat:1},.4)
      .to(arm,{rotation:0,duration:.4,ease:'power2.out'},.75)
      .to(q('.glow'),{scale:1,opacity:.85,duration:.4},.75);
    if(larm)tl.to(larm,{rotation:24,svgOrigin:LO,duration:.2,yoyo:true,repeat:1,repeatDelay:.3},.3);
   }else{
    tl.to(all,{scaleX:1.12,scaleY:.88,transformOrigin:'50% 100%',duration:.2}).to(all,{scaleX:.92,scaleY:1.1,x:-12,duration:.12}).to(all,{scaleX:1,scaleY:1,x:0,duration:.3,ease:'elastic.out(1,.5)'});
   }
   break;
  case 'hurt':
   if(isHero)tl.add(function(){setO(faces.eyes,0);setO(faces.mh,0);setO(faces.hurt,1);setO(faces.ms,1);},0);
   else if(faces.eyes)tl.to(faces.eyes,{scaleY:.25,transformOrigin:'50% 50%',duration:.06},0).to(faces.eyes,{scaleY:1,duration:.15},.6);
   tl.fromTo(all,{x:-14,rotation:-6,svgOrigin:FO},{x:0,rotation:0,svgOrigin:FO,duration:.6,ease:'elastic.out(1,.4)'},0);
   if(head)tl.fromTo(head,{rotation:-6,svgOrigin:'100 160'},{rotation:0,duration:.5,ease:'elastic.out(1,.4)'},0);
   if(!isHero)tl.fromTo(all,{scaleX:1.15,scaleY:.85,transformOrigin:'50% 100%'},{scaleX:1,scaleY:1,duration:.5,ease:'elastic.out(1,.4)'},0);
   tl.add(function(){normalFace();},.85).to({},{duration:.01});
   break;
  case 'victory':
   cheer(0);
   tl.to(all,{scaleX:-1,svgOrigin:'100 200',duration:.2,ease:'power1.in'},.25).to(all,{scaleX:1,duration:.2,ease:'power1.out'},.45);
   tl.to(all,{y:-26,duration:.22,ease:'power2.out'},1.2).to(all,{y:0,duration:.3,ease:'bounce.out'},1.42);
   happy(0,1.8);
   break;
  case 'fall':
   if(isHero)tl.add(function(){setO(faces.eyes,0);setO(faces.mh,0);setO(faces.dizzy,1);setO(faces.ms,1);setO(faces.stars,1);},0);
   else if(faces.eyes)tl.to(faces.eyes,{scaleY:.2,transformOrigin:'50% 50%',duration:.2},0);
   tl.to(all,{x:-6,rotation:-8,svgOrigin:FO,duration:.2,ease:'power2.out'},0)
     .to(all,{rotation:-16,y:26,scaleY:.92,duration:.5,ease:'bounce.out'},.2);
   if(arm)tl.to(arm,{rotation:28,svgOrigin:AO,duration:.5,ease:'bounce.out'},.2);
   if(larm)tl.to(larm,{rotation:18,svgOrigin:LO,duration:.5,ease:'bounce.out'},.2);
   if(head)tl.to(head,{rotation:-8,svgOrigin:'100 160',duration:.5},.2);
   if(faces.stars)tl.fromTo(faces.stars,{rotation:0},{rotation:360,svgOrigin:'100 64',duration:1.2,ease:'none'},.1);
   break;
  case 'walk':
   for(var k=0;k<2;k++){
    tl.to(all,{y:-7,rotation:k?1.5:-1.5,svgOrigin:FO,duration:.15,ease:'power2.out'}).to(all,{y:0,rotation:0,duration:.15,ease:'power2.in'});
   }
   if(larm)tl.to(larm,{rotation:12,svgOrigin:LO,duration:.15,yoyo:true,repeat:3},0);
   if(arm)tl.to(arm,{rotation:-4,svgOrigin:AO,duration:.15,yoyo:true,repeat:3},0);
   if(q('.cape'))tl.to(q('.cape'),{skewX:-5,transformOrigin:'50% 0%',duration:.3,yoyo:true,repeat:1},0);
   break;
  case 'reset':
   normalFace();g.set([all,arm,larm,head].filter(Boolean),{clearProps:'transform'});tl.to({},{duration:.01});
   break;
  default:
   tl.to({},{duration:.01});
  }
  function cheer(at){
   if(larm||arm){
    if(larm)tl.to(larm,{rotation:160,svgOrigin:LO,duration:.25,ease:'back.out(2)'},at).to(larm,{rotation:140,duration:.15,yoyo:true,repeat:3},at+.25).to(larm,{rotation:0,duration:.3},at+.9);
    if(arm)tl.to(arm,{y:-26,rotation:6,svgOrigin:AO,duration:.25,ease:'back.out(2)'},at).to(arm,{y:-20,duration:.15,yoyo:true,repeat:3},at+.25).to(arm,{y:0,rotation:0,duration:.3},at+.9);
    tl.to(all,{y:-14,duration:.2,ease:'power2.out'},at).to(all,{y:0,duration:.3,ease:'bounce.out'},at+.2);
    happy(at,1.1);
   }else{
    tl.to(all,{y:-24,scaleY:1.08,transformOrigin:'50% 100%',duration:.22,ease:'power2.out'},at).to(all,{y:0,scaleY:1,duration:.3,ease:'bounce.out'},at+.22)
      .to(all,{y:-16,duration:.18,ease:'power2.out'},at+.55).to(all,{y:0,duration:.25,ease:'bounce.out'},at+.73);
   }
  }
 });
}

window.WQ.sprites={hero:hero,mon:mon,npc:npc,life:life,stopLife:stopLife,pose:pose,shade:shade,mix:mix,
 MONS:MONS.slice(),NPCS:NPCS.slice(),HAIRS:HAIRS.slice(),HATS:['h0','h1','h2','h3','h4','h5','hx'],TOOLS:['wand','staff','orb','book']};
})();
