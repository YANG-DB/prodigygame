window.WQ=window.WQ||{};
/* WQ.fx: canvas particle engine + screen effects (flash, shake, cut-in, banner, damage text).
   Works without GSAP (Web Animations + CSS). One rAF loop that idles when nothing is happening. */
(function(){
'use strict';
var ELEM={
 fire:{n:'Fire',c:'#ff7a2a',c2:'#ffd34d',shape:'dot',g:-.07,spell:'Fireball'},
 ice:{n:'Ice',c:'#6fdcff',c2:'#ffffff',shape:'diamond',g:.06,spell:'Ice Shard'},
 storm:{n:'Storm',c:'#ffe94d',c2:'#ffffff',shape:'spark',g:0,spell:'Lightning'},
 nature:{n:'Nature',c:'#5fd65a',c2:'#d6ffb0',shape:'leaf',g:.04,spell:'Vine Swirl'},
 star:{n:'Star',c:'#ff6fd6',c2:'#ffe680',shape:'star',g:.03,spell:'Star Burst'}
};
var box=null,cv=null,ctx=null,W=0,H=0,dpr=1,ro=null,raf=0,lastT=0,els=[];
var P=[],SHOTS=[],BOLTS=[],TASKS=[],DRAWS=[],AMB=[],ambType=null;
var PCAP=1100;

function rand(a,b){return a+Math.random()*(b-a)}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function reduced(){try{return window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function dur(ms){return reduced()?Math.max(120,ms*.45):ms}
function rgba(hex,a){
  if(!hex||hex[0]!=='#')return hex||'rgba(255,255,255,'+a+')';
  if(hex.length===4)hex='#'+hex[1]+hex[1]+hex[2]+hex[2]+hex[3]+hex[3];
  var n=parseInt(hex.slice(1,7),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')';
}
function shade(hex,p){
  if(!hex||hex[0]!=='#'||hex.length<7)return hex;
  var n=parseInt(hex.slice(1,7),16);
  function f(v){return Math.max(0,Math.min(255,Math.round(v+(p<0?v:255-v)*p/100)))}
  return '#'+[n>>16,n>>8&255,n&255].map(f).map(function(v){return (v<16?'0':'')+v.toString(16)}).join('');
}
function E_(e){
  if(typeof e==='string')return ELEM[e]||ELEM.star;
  var b=ELEM.star;e=e||{};
  return {c:e.c||b.c,c2:e.c2||e.c||b.c2,shape:e.shape||'dot',g:e.g==null?0:e.g};
}
function elId(e){return typeof e==='string'?e:null}

/* ---------- CSS ---------- */
function css(){
  if(document.getElementById('wq-fx-css'))return;
  var s=document.createElement('style');s.id='wq-fx-css';
  s.textContent=
'.wqfx-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6}'+
'.wqfx-flash,.wqfx-vig{position:absolute;inset:0;pointer-events:none;opacity:0}'+
'.wqfx-flash{background:#fff;z-index:9}'+
'.wqfx-vig{z-index:8}'+
'.wqfx-cutin{position:absolute;left:0;right:0;top:30%;height:34%;z-index:10;display:flex;align-items:center;overflow:hidden;border-block:4px solid #2b2135;pointer-events:none;transform:translateX(-110%) skewY(-6deg)}'+
'.wqfx-lines{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#fff3 0 2px,transparent 2px 22px)}'+
'.wqfx-face{height:150%;aspect-ratio:76/50;margin-left:6%;position:relative;flex:none}'+
'.wqfx-face svg{width:100%;height:100%;display:block}'+
'.wqfx-word{font:400 clamp(26px,6vw,64px)/1 "Dela Gothic One",Fredoka,system-ui,sans-serif;color:#fff;-webkit-text-stroke:3px #2b2135;paint-order:stroke;margin-left:4%;position:relative;letter-spacing:1px;white-space:nowrap}'+
'.wqfx-dmg{position:absolute;z-index:11;pointer-events:none;white-space:nowrap;transform:translate(-50%,-100%)}'+
'.wqfx-dmg span{display:block;font:400 clamp(30px,6vw,64px)/1 "Dela Gothic One",Fredoka,system-ui,sans-serif;color:#fff;-webkit-text-stroke:3px #2b2135;paint-order:stroke;text-shadow:0 5px 0 #2b2135}'+
'.wqfx-ban{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:12;pointer-events:none;overflow:hidden}'+
'.wqfx-rays{position:absolute;width:160%;aspect-ratio:1;background:repeating-conic-gradient(#fff6 0 10deg,#fff0 10deg 20deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000 20%,transparent 68%);mask:radial-gradient(circle,#000 20%,transparent 68%);animation:wqfx-spin 12s linear infinite}'+
'.wqfx-btxt{position:relative;font:400 clamp(40px,10vw,110px)/1 "Dela Gothic One",Fredoka,system-ui,sans-serif;color:#ffe14d;-webkit-text-stroke:5px #2b2135;paint-order:stroke;text-shadow:0 8px 0 #2b2135;text-align:center;padding:0 3%}'+
'@keyframes wqfx-spin{to{transform:rotate(360deg)}}'+
'@media(prefers-reduced-motion:reduce){.wqfx-rays{animation:none}}';
  document.head.appendChild(s);
}
function mk(cls,parent){var d=document.createElement('div');d.className=cls;(parent||box).appendChild(d);els.push(d);return d}
function anim(el,kf,opt){
  if(el.animate){var a=el.animate(kf,opt);return a.finished?a.finished.catch(function(){}):new Promise(function(r){a.onfinish=r})}
  var last=kf[kf.length-1];for(var k in last){if(k!=='offset'&&k!=='easing')el.style[k]=last[k]}
  return new Promise(function(r){setTimeout(r,opt.duration||0)});
}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}

/* ---------- lifecycle ---------- */
function size(){
  if(!box||!cv)return;var r=box.getBoundingClientRect();dpr=Math.min(window.devicePixelRatio||1,2);
  W=r.width;H=r.height;cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
function init(container){
  if(box)destroy();
  if(!container)return;
  css();box=container;
  if(getComputedStyle(box).position==='static')box.style.position='relative';
  cv=document.createElement('canvas');cv.className='wqfx-canvas';cv.setAttribute('aria-hidden','true');
  box.appendChild(cv);ctx=cv.getContext('2d');size();
  if(window.ResizeObserver){ro=new ResizeObserver(size);ro.observe(box)}
  if(ambType)seedAmb(ambType);
  wake();
}
function destroy(){
  if(raf)cancelAnimationFrame(raf);raf=0;
  if(ro){ro.disconnect();ro=null}
  els.forEach(function(e){if(e.parentNode)e.parentNode.removeChild(e)});els=[];
  if(cv&&cv.parentNode)cv.parentNode.removeChild(cv);
  cv=null;ctx=null;box=null;
  var pend=TASKS.concat(DRAWS);P.length=SHOTS.length=BOLTS.length=TASKS.length=DRAWS.length=0;
  pend.forEach(function(t){if(t.done)t.done()});
}
function rel(el,fx,fy){
  if(fx==null)fx=.5;if(fy==null)fy=.5;
  if(!box||!el)return {x:W/2,y:H/2};
  var s=box.getBoundingClientRect(),r=el.getBoundingClientRect();
  return {x:r.left-s.left+r.width*fx,y:r.top-s.top+r.height*fy};
}

/* ---------- particles ---------- */
function emit(o){
  if(P.length>PCAP)P.shift();
  var p={x:0,y:0,vx:0,vy:0,life:0,max:50,size:4,color:'#fff',shape:'dot',rot:rand(0,6),vr:rand(-.2,.2),g:0,drag:.97,grow:0};
  for(var k in o)p[k]=o[k];P.push(p);wake();return p;
}
function shapePath(shape,s){
  ctx.beginPath();
  if(shape==='diamond'){ctx.moveTo(0,-s*1.6);ctx.lineTo(s*.7,0);ctx.lineTo(0,s*1.6);ctx.lineTo(-s*.7,0);ctx.closePath()}
  else if(shape==='star'){for(var i=0;i<10;i++){var r=i%2?s*.45:s*1.3,a=i*Math.PI/5-Math.PI/2;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath()}
  else if(shape==='leaf'){ctx.ellipse(0,0,s*1.5,s*.6,0,0,Math.PI*2)}
  else if(shape==='chunk'){ctx.moveTo(-s,-s*.4);ctx.lineTo(-s*.2,-s);ctx.lineTo(s,-s*.3);ctx.lineTo(s*.7,s*.8);ctx.lineTo(-s*.6,s);ctx.closePath()}
  else ctx.arc(0,0,s,0,Math.PI*2);
}
function glow(x,y,r,c,c2,a){
  if(!(r>0))return;
  var g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c2);g.addColorStop(.3,c);g.addColorStop(1,rgba(c,0));
  ctx.globalAlpha=a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
}
function drawP(p,a){
  var s=Math.max(.1,p.size*(1+p.grow*p.life/p.max));
  ctx.save();ctx.translate(p.x,p.y);
  if(p.shape==='spark'){
    ctx.globalCompositeOperation='lighter';ctx.strokeStyle=p.color;ctx.globalAlpha=a;ctx.lineWidth=s*.6;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-p.vx*3,-p.vy*3);ctx.stroke();ctx.restore();return;
  }
  if(p.shape==='dot'){ctx.globalCompositeOperation='lighter';glow(0,0,s*2.2,p.color,'#fff',a);ctx.restore();return}
  if(p.shape==='dust'){ctx.globalAlpha=a*.55;var g=ctx.createRadialGradient(0,0,0,0,0,s*2);g.addColorStop(0,p.color);g.addColorStop(1,rgba(p.color,0));ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,s*2,0,Math.PI*2);ctx.fill();ctx.restore();return}
  if(p.shape==='spore'){
    ctx.globalAlpha=a*.85;var g2=ctx.createRadialGradient(-s*.3,-s*.3,0,0,0,s*1.6);g2.addColorStop(0,p.c2||'#fff');g2.addColorStop(.5,p.color);g2.addColorStop(1,rgba(p.color,.1));
    ctx.fillStyle=g2;ctx.beginPath();ctx.arc(0,0,s*1.6,0,Math.PI*2);ctx.fill();ctx.restore();return;
  }
  ctx.rotate(p.rot);ctx.globalAlpha=a;ctx.fillStyle=p.color;ctx.strokeStyle='rgba(43,33,53,.4)';ctx.lineWidth=1;
  shapePath(p.shape,s);ctx.fill();
  if(p.shape==='leaf'||p.shape==='chunk')ctx.stroke();
  else{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.5;ctx.fillStyle='#fff';shapePath(p.shape,s*.5);ctx.fill()}
  ctx.restore();
}
function jag(a,b,n,amp){
  n=n||10;amp=amp==null?26:amp;var pts=[a];
  for(var i=1;i<n;i++){var t=i/n;pts.push({x:a.x+(b.x-a.x)*t+rand(-amp,amp),y:a.y+(b.y-a.y)*t+rand(-amp,amp)})}
  pts.push(b);return pts;
}
function sp(E){return E.shape==='spark'?'dot':E.shape}

/* ---------- ambient ---------- */
var AMBCFG={
 pollen:{n:26,c:'#fff3a0',c2:'#d6ff9a'},
 sparkle:{n:30,c:'#fffbe6',c2:'#ffe680'},
 crystal:{n:28,c:'#8fe8ff',c2:'#ff9fe8'},
 ember:{n:34,c:'#ff7a2a',c2:'#ffd34d'},
 snow:{n:48,c:'#ffffff',c2:'#dff4ff'}
};
function seedAmb(t){
  AMB=[];var cfg=AMBCFG[t];if(!cfg)return;var n=reduced()?Math.round(cfg.n/3):cfg.n;
  for(var i=0;i<n;i++){var m={x:Math.random(),y:Math.random(),s:rand(1.5,3.6),ph:rand(0,6),k:Math.random()};AMB.push(m)}
}
function ambient(type){
  ambType=AMBCFG[type]?type:null;seedAmb(ambType);if(ambType)wake();
}
function drawAmb(k){
  var t=ambType,cfg=AMBCFG[t];if(!cfg)return;var slow=reduced()?.3:1;
  for(var i=0;i<AMB.length;i++){
    var m=AMB[i];m.ph+=.02*k*slow;var x,y,a=1,col=m.k<.5?cfg.c:cfg.c2;
    if(t==='pollen'){m.y-=.0004*k*slow*(.5+m.k);m.x+=Math.sin(m.ph)*.0006*k*slow;if(m.y<-.05){m.y=1.05;m.x=Math.random()}
      x=m.x*W;y=m.y*H;ctx.globalCompositeOperation='lighter';glow(x,y,m.s*3.2,col,'#fff',.45+.3*Math.sin(m.ph*2));ctx.globalCompositeOperation='source-over';continue}
    if(t==='sparkle'){m.y-=.00025*k*slow*(.4+m.k);if(m.y<-.05){m.y=1.05;m.x=Math.random()}
      x=m.x*W;y=m.y*H;a=Math.max(0,Math.sin(m.ph*2.2));ctx.save();ctx.translate(x,y);ctx.rotate(m.ph*.5);ctx.globalAlpha=a;ctx.fillStyle=col;ctx.globalCompositeOperation='lighter';
      ctx.beginPath();for(var j=0;j<8;j++){var r=j%2?m.s*.5:m.s*2.4,an=j*Math.PI/4;ctx.lineTo(Math.cos(an)*r,Math.sin(an)*r)}ctx.closePath();ctx.fill();ctx.restore();continue}
    if(t==='crystal'){m.y-=.00018*k*slow*(.3+m.k);m.x+=Math.sin(m.ph*.7)*.0003*k*slow;if(m.y<-.05){m.y=1.05;m.x=Math.random()}
      x=m.x*W;y=m.y*H;a=.35+.5*Math.abs(Math.sin(m.ph*1.3));ctx.save();ctx.translate(x,y);ctx.rotate(m.ph*.3);ctx.globalAlpha=a;ctx.fillStyle=col;ctx.globalCompositeOperation='lighter';
      ctx.beginPath();ctx.moveTo(0,-m.s*2);ctx.lineTo(m.s*.9,0);ctx.lineTo(0,m.s*2);ctx.lineTo(-m.s*.9,0);ctx.closePath();ctx.fill();ctx.restore();continue}
    if(t==='ember'){m.y-=.0016*k*slow*(.5+m.k);m.x+=Math.sin(m.ph*1.5)*.0012*k*slow;if(m.y<-.05){m.y=1.05;m.x=Math.random()}
      x=m.x*W;y=m.y*H;ctx.globalCompositeOperation='lighter';glow(x,y,m.s*3.4,col,'#fff',(.5+.5*Math.sin(m.ph*5))*(.4+.5*(1-Math.max(0,m.y))));ctx.globalCompositeOperation='source-over';continue}
    if(t==='snow'){m.y+=.0009*k*slow*(.5+m.k);m.x+=Math.sin(m.ph)*.0007*k*slow;if(m.y>1.05){m.y=-.05;m.x=Math.random()}
      x=m.x*W;y=m.y*H;ctx.globalAlpha=.55+.4*m.k;ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,m.s*(.6+m.k*.5),0,Math.PI*2);ctx.fill()}
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
}

/* ---------- loop ---------- */
function busy(){return box&&(ambType||P.length||SHOTS.length||BOLTS.length||TASKS.length||DRAWS.length)}
function wake(){if(!raf&&box){lastT=performance.now();raf=requestAnimationFrame(loop)}}
function loop(now){
  raf=0;if(!box||!ctx)return;
  var dt=Math.max(0,Math.min(api._cap,now-lastT));lastT=now;var k=dt/16.667,i;
  ctx.clearRect(0,0,W,H);
  drawAmb(k);
  for(i=TASKS.length-1;i>=0;i--){var tk=TASKS[i];if(tk.update(dt,now)){TASKS.splice(i,1);tk.done&&tk.done()}}
  for(i=SHOTS.length-1;i>=0;i--){
    var s=SHOTS[i];s.t=Math.min(1,s.t+dt/s.dur);var e=s.t*s.t,x=s.a.x+(s.b.x-s.a.x)*e,y=s.a.y+(s.b.y-s.a.y)*e-Math.sin(s.t*Math.PI)*s.arc;
    var E=s.E,n=Math.max(1,Math.round((s.big?5:3)*k*(reduced()?.5:1)));
    for(var q=0;q<n;q++)emit({x:x,y:y,vx:rand(-1,1),vy:rand(-1,1),max:rand(16,30),size:rand(3,6)*(s.big?1.4:1),color:Math.random()<.5?E.c:E.c2,shape:sp(E),g:E.g});
    ctx.save();ctx.globalCompositeOperation='lighter';var r=s.big?46:32;glow(x,y,r,E.c,E.c2,1);ctx.restore();
    if(s.t>=1){SHOTS.splice(i,1);s.done()}
  }
  for(i=P.length-1;i>=0;i--){
    var p=P[i];p.life+=k;if(p.life>p.max){P.splice(i,1);continue}
    if(p.tx!=null){var f=1-Math.pow(.9,k);p.x+=(p.tx-p.x)*f;p.y+=(p.ty-p.y)*f}
    else{var d=Math.pow(p.drag,k);p.vx*=d;p.vy=p.vy*d+p.g*k;p.x+=p.vx*k;p.y+=p.vy*k}
    p.rot+=p.vr*k;drawP(p,Math.max(0,1-p.life/p.max));
  }
  for(i=DRAWS.length-1;i>=0;i--){var dw=DRAWS[i];ctx.save();var fin=dw.draw(dt,now);ctx.restore();if(fin){DRAWS.splice(i,1);dw.done&&dw.done()}}
  for(i=BOLTS.length-1;i>=0;i--){
    var b=BOLTS[i];b.life-=dt;if(b.life<=0){BOLTS.splice(i,1);b.done&&b.done();continue}
    if(Math.floor(b.life/50)!==b.fr){b.fr=Math.floor(b.life/50);b.pts=jag(b.a,b.b)}
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';
    [[16,rgba(b.c,.33)],[7,b.c],[2.5,'#fff']].forEach(function(w){ctx.strokeStyle=w[1];ctx.lineWidth=w[0];ctx.beginPath();b.pts.forEach(function(pt,j){j?ctx.lineTo(pt.x,pt.y):ctx.moveTo(pt.x,pt.y)});ctx.stroke()});
    ctx.restore();
  }
  if(busy())raf=requestAnimationFrame(loop);
}

/* ---------- effects ---------- */
function burst(at,elem,n,speed){
  if(!box||!at)return;var E=E_(elem);n=n==null?40:n;speed=speed||7;if(reduced())n=Math.ceil(n*.5);
  for(var i=0;i<n;i++){var a=rand(0,Math.PI*2),v=rand(2,speed);
    emit({x:at.x,y:at.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,max:rand(26,50),size:rand(3,7),color:Math.random()<.5?E.c:E.c2,shape:E.shape==='spark'?'star':E.shape,g:E.g*2,drag:.93});}
  if(E.shape==='spark'){for(var j=0;j<Math.ceil(n/3);j++){var a2=rand(0,Math.PI*2),v2=rand(4,speed*1.4);emit({x:at.x,y:at.y,vx:Math.cos(a2)*v2,vy:Math.sin(a2)*v2,max:rand(14,26),size:rand(3,5),color:E.c,shape:'spark',drag:.92})}}
}
function charge(at,elem,ms){
  var E=E_(elem);ms=dur(ms==null?500:ms);
  return new Promise(function(res){
    if(!box){res();return}
    var t0=-1,acc=0;
    TASKS.push({update:function(dt,now){if(t0<0)t0=now;acc+=dt;var n=Math.floor(acc/30);acc-=n*30;n=Math.min(n,3)*(reduced()?2:4);
      for(var j=0;j<n;j++){var a=rand(0,Math.PI*2),d=rand(50,110);emit({x:at.x+Math.cos(a)*d,y:at.y+Math.sin(a)*d,tx:at.x,ty:at.y,max:22,size:rand(2.5,4.5),color:Math.random()<.5?E.c:E.c2,shape:sp(E)})}
      return now-t0>ms},done:res});
    wake();
  });
}
function shoot(a,b,elem,opt){
  opt=opt||{};var E=E_(elem),id=elId(elem);
  if(!box)return Promise.resolve();
  if(id==='storm'||E.shape==='spark')return bolt(a,b,E.c);
  return new Promise(function(res){
    SHOTS.push({a:a,b:b,t:0,dur:dur(opt.big?520:420),arc:opt.arc!=null?opt.arc:(id==='nature'?70:40),E:E,big:!!opt.big,done:res});wake();
  });
}
function bolt(a,b,color){
  color=color||ELEM.storm.c;
  return new Promise(function(res){
    if(!box){res();return}
    BOLTS.push({a:a,b:b,pts:jag(a,b),life:dur(260),fr:-1,c:color,done:null});
    // soft impact spark at both ends
    for(var i=0;i<8;i++){var an=rand(0,Math.PI*2),v=rand(2,5);emit({x:b.x,y:b.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,max:16,size:4,color:color,shape:'spark',drag:.92})}
    wake();setTimeout(res,90);
  });
}
function stream(a,b,elem,ms){
  var E=E_(elem),id=elId(elem);ms=dur(ms==null?700:ms);
  var dx=b.x-a.x,dy=b.y-a.y,d=Math.sqrt(dx*dx+dy*dy)||1,ang=Math.atan2(dy,dx);
  var spore=id==='nature';
  return new Promise(function(res){
    if(!box){res();return}
    var t0=-1,acc=0;
    TASKS.push({update:function(dt,now){
      if(t0<0)t0=now;acc+=dt;var el=now-t0;
      var n=Math.floor(acc/16);acc-=n*16;n=Math.min(n,4)*(reduced()?1:2);
      var fade=el>ms-120?0:1;
      for(var j=0;j<n*fade;j++){
        var an=ang+rand(-.17,.17),v=d/rand(24,32);
        if(spore){emit({x:a.x,y:a.y,vx:Math.cos(an)*v*.8,vy:Math.sin(an)*v*.8-.3,max:rand(28,44),size:rand(3,6),grow:.8,color:Math.random()<.5?E.c:'#9be67a',c2:'#eaffc8',shape:'spore',drag:.985,g:-.01})}
        else if(E.shape==='dot'){emit({x:a.x,y:a.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,max:rand(22,34),size:rand(4,8),grow:1.1,color:Math.random()<.5?E.c:E.c2,shape:'dot',drag:1,g:E.g*.5})}
        else{emit({x:a.x,y:a.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,max:rand(22,34),size:rand(3,6),color:Math.random()<.5?E.c:E.c2,shape:sp(E),drag:1,g:E.g*.4})}
      }
      return el>ms},done:res});
    wake();
  });
}
function tongue(a,b,color,ms){
  color=color||'#ff7fa8';ms=dur(ms==null?600:ms);
  var hitRes,hit=new Promise(function(r){hitRes=r});
  var pr=new Promise(function(res){
    if(!box){res();hitRes();return}
    var t0=-1,hitDone=false,dx=b.x-a.x,dy=b.y-a.y,nx=-dy,ny=dx,nl=Math.sqrt(nx*nx+ny*ny)||1;nx/=nl;ny/=nl;
    DRAWS.push({done:function(){hitRes();res()},draw:function(dt,now){
      if(t0<0)t0=now;var t=Math.min(1,(now-t0)/ms),ext;
      if(t<.45){var u=t/.45;ext=1-Math.pow(1-u,3)}
      else if(t<.58)ext=1;
      else{var u2=(t-.58)/.42;ext=1-u2*u2}
      if(t>=.45&&!hitDone){hitDone=true;hitRes()}
      var tx=a.x+dx*ext,ty=a.y+dy*ext,w=Math.sin(t*Math.PI*3)*8*(1-ext*.3),N=14;
      ctx.lineCap='round';ctx.lineJoin='round';
      function path(){ctx.beginPath();for(var i=0;i<=N;i++){var f=i/N,wob=Math.sin(f*Math.PI)*w;var x=a.x+(tx-a.x)*f+nx*wob,y=a.y+(ty-a.y)*f+ny*wob;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}}
      var lw=Math.max(5,Math.min(12,W/90));
      path();ctx.strokeStyle='#2b2135';ctx.lineWidth=lw+5;ctx.stroke();
      path();ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.stroke();
      path();ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=lw*.25;ctx.translate(0,-lw*.22);ctx.stroke();ctx.translate(0,lw*.22);
      ctx.beginPath();ctx.arc(tx,ty,lw*.95,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#2b2135';ctx.lineWidth=2.5;ctx.stroke();
      ctx.beginPath();ctx.arc(tx-lw*.3,ty-lw*.3,lw*.28,0,Math.PI*2);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fill();
      return t>=1;
    }});
    wake();
  });
  pr.hit=hit;return pr;
}
function rock(a,b,opt){
  opt=opt||{};var ms=dur(opt.ms||650),sz=opt.size||(W?Math.max(16,W/40):20);
  var pts=[],N=9;for(var i=0;i<N;i++){var an=i/N*Math.PI*2;pts.push([Math.cos(an),Math.sin(an),rand(.78,1.12)])}
  return new Promise(function(res){
    if(!box){res();return}
    var t0=-1,spin=rand(.012,.02)*(Math.random()<.5?-1:1),rot=rand(0,6),arc=opt.arc!=null?opt.arc:Math.max(50,Math.abs(b.x-a.x)*.25);
    DRAWS.push({done:res,draw:function(dt,now){
      if(t0<0)t0=now;var t=Math.min(1,(now-t0)/ms),e=t*(.6+.4*t),x=a.x+(b.x-a.x)*e,y=a.y+(b.y-a.y)*e-Math.sin(t*Math.PI)*arc;
      rot+=spin*dt;
      // soft shadow-ish dust trail
      if(Math.random()<.5)emit({x:x,y:y,vx:rand(-.4,.4),vy:rand(-.4,.4),max:rand(14,22),size:rand(3,6),color:'#b9a78a',shape:'dust',drag:.95});
      ctx.translate(x,y);ctx.rotate(rot);
      ctx.beginPath();pts.forEach(function(p,j){var r=sz*p[2];j?ctx.lineTo(p[0]*r,p[1]*r):ctx.moveTo(p[0]*r,p[1]*r)});ctx.closePath();
      var g=ctx.createLinearGradient(-sz,-sz,sz,sz);g.addColorStop(0,'#c0b8cf');g.addColorStop(.5,'#8a8497');g.addColorStop(1,'#554e66');
      ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#2b2135';ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke();
      ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-sz*.6,-sz*.1);ctx.lineTo(-sz*.2,-sz*.6);ctx.stroke();
      ctx.fillStyle='rgba(43,33,53,.22)';ctx.beginPath();ctx.arc(sz*.25,sz*.2,sz*.22,0,Math.PI*2);ctx.fill();
      if(t>=1){
        var nd=reduced()?6:16;
        for(var j=0;j<nd;j++){var an2=rand(Math.PI,Math.PI*2)+rand(-.6,.6),v=rand(1.5,5);emit({x:b.x,y:b.y,vx:Math.cos(an2)*v*1.4,vy:Math.sin(an2)*v,max:rand(26,44),size:rand(5,10),color:pick(['#b9a78a','#d8c9a8','#9a8a6c']),shape:'dust',drag:.94,g:.02,grow:.8})}
        for(var c=0;c<(reduced()?3:8);c++){var an3=rand(Math.PI*1.1,Math.PI*1.9),v3=rand(3,8);emit({x:b.x,y:b.y,vx:Math.cos(an3)*v3,vy:Math.sin(an3)*v3,max:rand(30,46),size:rand(3,6),color:pick(['#8a8497','#a8a0b8','#6a6478']),shape:'chunk',drag:.97,g:.28})}
        return true;
      }
      return false;
    }});
    wake();
  });
}

/* ---------- screen effects (DOM) ---------- */
function flash(strength){
  if(!box)return Promise.resolve();css();
  var s=strength==null?1:strength;if(reduced())s*=.4;
  var f=mk('wqfx-flash');
  return anim(f,[{opacity:s},{opacity:0}],{duration:dur(250),easing:'ease-out'}).then(function(){f.remove()});
}
function shake(el,px){
  el=el||box;if(!el||reduced())return Promise.resolve();px=px==null?10:px;
  var kf=[],i;for(i=0;i<6;i++)kf.push({translate:rand(-px,px).toFixed(1)+'px '+rand(-px,px).toFixed(1)+'px'});
  kf.push({translate:'0px 0px'});
  if(!el.animate)return Promise.resolve();
  var a=el.animate(kf,{duration:290,easing:'linear'});
  return (a.finished||Promise.resolve()).catch(function(){});
}
function dmgText(text,pt,color){
  if(!box)return Promise.resolve();css();pt=pt||{x:W/2,y:H/2};
  var d=mk('wqfx-dmg');d.style.left=pt.x+'px';d.style.top=pt.y+'px';
  var s=document.createElement('span');s.textContent=text;if(color)s.style.color=color;d.appendChild(s);
  var r=reduced();
  var p=r?anim(s,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{opacity:0}],{duration:700})
   :anim(s,[
    {transform:'translateY(20px) scale(0) rotate(-10deg)',opacity:1,offset:0},
    {transform:'translateY(-30px) scale(1.25) rotate(0deg)',opacity:1,offset:.25,easing:'ease-out'},
    {transform:'translateY(-30px) scale(1)',opacity:1,offset:.4},
    {transform:'translateY(-30px) scale(1)',opacity:1,offset:.6},
    {transform:'translateY(-80px) scale(1)',opacity:0,offset:1}],{duration:1200,easing:'ease-out'});
  return p.then(function(){d.remove()});
}
function cutin(faceSvg,text,color){
  if(!box)return Promise.resolve();css();color=color||'#ff7a2a';
  var c=mk('wqfx-cutin');c.style.background='linear-gradient(90deg,'+color+','+shade(color,-35)+')';
  c.innerHTML='<div class="wqfx-lines"></div>'+(faceSvg?'<div class="wqfx-face">'+faceSvg+'</div>':'')+'<div class="wqfx-word"></div>';
  c.lastChild.textContent=text||'SUPER SPELL!';
  var R='translateX(0%) skewY(-6deg)',L='translateX(-110%) skewY(-6deg)',O='translateX(110%) skewY(-6deg)';
  var inn=anim(c,[{transform:L},{transform:R}],{duration:dur(220),easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
  return inn.then(function(){return wait(dur(550))}).then(function(){return anim(c,[{transform:R},{transform:O}],{duration:dur(200),easing:'ease-in',fill:'forwards'})}).then(function(){c.remove()});
}
function banner(text){
  if(!box)return Promise.resolve();css();
  var b=mk('wqfx-ban');b.innerHTML='<div class="wqfx-rays"></div><div class="wqfx-btxt"></div>';
  var t=b.lastChild;t.textContent=text||'VICTORY!';var rays=b.firstChild;
  var r=reduced();
  anim(rays,[{opacity:0},{opacity:1}],{duration:dur(300),fill:'forwards'});
  var p=r?anim(t,[{opacity:0},{opacity:1}],{duration:200,fill:'forwards'})
    :anim(t,[{transform:'scale(3) rotate(-12deg)',opacity:0},{transform:'scale(1) rotate(-4deg)',opacity:1}],{duration:450,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'forwards'});
  return p.then(function(){return wait(dur(1700))}).then(function(){return anim(b,[{opacity:1},{opacity:0}],{duration:dur(300),fill:'forwards'})}).then(function(){b.remove()});
}
function vignette(color){
  if(!box)return Promise.resolve();css();color=color||'#ff2a4a';
  var v=mk('wqfx-vig');v.style.background='radial-gradient(circle,transparent 45%,'+rgba(color,.6)+')';
  return anim(v,[{opacity:1},{opacity:0}],{duration:dur(600)}).then(function(){v.remove()});
}

var api=window.WQ.fx={_cap:64,ELEM:ELEM,init:init,destroy:destroy,rel:rel,burst:burst,charge:charge,shoot:shoot,bolt:bolt,stream:stream,tongue:tongue,rock:rock,ambient:ambient,flash:flash,shake:shake,dmgText:dmgText,cutin:cutin,banner:banner,vignette:vignette};
})();
