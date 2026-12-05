/* Hiệu ứng lễ hội: tuyết rơi, bí ngô, pháo giấy, hoa đào... Cấu hình lấy từ data.json (mục "fx"). */
(function(){
var g=function(i){return document.getElementById(i)};
var T={
 none:{label:"Không có hiệu ứng"},
 noel:{label:"Noel: tuyết rơi, đèn nháy",fx:"#ff5a5f",greet:"Giáng sinh an lành 🎄",
   p:{kind:"snow",n:90,size:[1.5,4.5],vy:[30,80]},lights:["#ff4d4d","#3ddc84","#ffd34e","#4da3ff"]},
 halloween:{label:"Halloween: bí ngô, dơi, ma",fx:"#ff7a1a",greet:"Halloween vui vẻ 🎃",
   p:{kind:"emoji",chars:["🎃","🦇","👻","🎃"],n:22,size:[18,34],vy:[25,60]},corners:[{c:"🎃",pos:"bl"},{c:"🦇",pos:"tr"}]},
 tetTay:{label:"Tết Dương lịch: pháo giấy, đèn nháy",fx:"#ffd34e",greet:"Chúc mừng năm mới 🎉",
   p:{kind:"confetti",n:80,size:[6,11],vy:[50,120],colors:["#ffd34e","#ff5a5f","#4da3ff","#3ddc84","#ffffff","#ff8fd0"]},lights:["#ffd34e","#ffffff","#ff8fd0"]},
 tetTa:{label:"Tết Nguyên đán: hoa đào, hoa mai, đèn lồng",fx:"#e8423f",greet:"Chúc mừng năm mới, vạn sự như ý 🧧",
   p:{kind:"petal",n:55,size:[5,9],vy:[25,60],colors:["#ff9ec0","#ffc2d6","#ffd34e","#fff0a0"]},corners:[{c:"🏮",pos:"tl",swing:1},{c:"🏮",pos:"tr",swing:1}]},
 valentine:{label:"Valentine: trái tim bay lên",fx:"#ff4f81",greet:"Happy Valentine ❤️",
   p:{kind:"emoji",chars:["❤️","💗","💖","💕"],n:26,size:[14,30],vy:[-25,-60]}},
 phunu:{label:"8/3 và 20/10: hoa tươi",fx:"#ff7eb6",greet:"Chúc mừng ngày Phụ nữ 🌷",
   p:{kind:"emoji",chars:["🌷","🌸","🌹","💐"],n:26,size:[16,32],vy:[25,60]}},
 trungthu:{label:"Trung thu: đèn lồng, trăng sao",fx:"#ffb02e",greet:"Trung thu vui vẻ 🏮",
   p:{kind:"emoji",chars:["🏮","⭐","✨"],n:24,size:[14,30],vy:[-20,-50]},corners:[{c:"🌕",pos:"tr"}]}
};
var cv=document.createElement("canvas");cv.id="fxc";cv.setAttribute("aria-hidden","true");document.body.appendChild(cv);
var dc=document.createElement("div");dc.id="fxd";dc.setAttribute("aria-hidden","true");document.body.appendChild(dc);
var gr=document.createElement("div");gr.id="fxg";gr.hidden=true;
var hero=document.querySelector(".hero");if(hero)hero.parentNode.insertBefore(gr,hero);else document.body.insertBefore(gr,document.body.firstChild);
var ctx=cv.getContext("2d"),P=[],raf=0,cur="none",W=0,H=0,last=0,dens=2;
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function R(a,b){return a+Math.random()*(b-a)}
function size(){W=innerWidth;H=innerHeight;var d=Math.min(2,devicePixelRatio||1);cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
function mk(p,init){var up=p.vy[0]<0,v=R(Math.abs(p.vy[0]),Math.abs(p.vy[1]))*(up?-1:1);
  var o={x:R(0,W),y:init?R(0,H):(up?H+40:-40),s:R(p.size[0],p.size[1]),vy:v,ph:R(0,6.28),sw:R(.4,1.2),amp:R(10,40),rot:R(0,6.28),vr:R(-1.5,1.5),a:R(.55,1)};
  if(p.chars)o.c=p.chars[Math.floor(Math.random()*p.chars.length)];
  if(p.colors)o.col=p.colors[Math.floor(Math.random()*p.colors.length)];
  return o}
function target(p){return Math.round(p.n*([.5,1,1.8][dens-1]||1)*Math.max(.5,Math.min(1.2,W/1280)))}
function frame(t){raf=requestAnimationFrame(frame);var dt=Math.min(.05,(t-last)/1000||0);last=t;
  var p=T[cur].p;ctx.clearRect(0,0,W,H);var n=target(p);
  while(P.length<n)P.push(mk(p,true));if(P.length>n)P.length=n;
  for(var i=0;i<P.length;i++){var o=P[i];o.y+=o.vy*dt;o.ph+=o.sw*dt;o.rot+=o.vr*dt;
    if(o.vy>0?o.y>H+40:o.y<-40){P[i]=mk(p,false);continue}
    ctx.save();ctx.globalAlpha=o.a;ctx.translate(o.x+Math.sin(o.ph)*o.amp,o.y);
    if(p.kind==="snow"){ctx.beginPath();ctx.arc(0,0,o.s,0,6.283);ctx.fillStyle="#fff";ctx.fill()}
    else if(p.kind==="emoji"){ctx.rotate(Math.sin(o.ph)*.4);ctx.font=o.s+"px serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(o.c,0,0)}
    else if(p.kind==="confetti"){ctx.rotate(o.rot);ctx.scale(1,Math.abs(Math.cos(o.ph*3)));ctx.fillStyle=o.col;ctx.fillRect(-o.s/2,-o.s/3,o.s,o.s*.66)}
    else{ctx.rotate(o.rot);ctx.beginPath();ctx.ellipse(0,0,o.s,o.s*.55,0,0,6.283);ctx.fillStyle=o.col;ctx.fill()}
    ctx.restore()}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;P=[];ctx.clearRect(0,0,cv.width,cv.height)}
function today(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function resolve(c){c=c||{};if(c.mode==="manual")return T[c.theme]?c.theme:"none";
  if(c.mode==="auto"){var t=today(),s=(c.schedule||[]).filter(function(r){return r.from&&r.to&&r.from<=t&&t<=r.to})[0];return s&&T[s.t]?s.t:"none"}
  return "none"}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function decor(th){var h="",n,i;
  if(th.lights){n=Math.ceil(innerWidth/36);h+='<div class="fx-lights">';for(i=0;i<n;i++){var c=th.lights[i%th.lights.length];h+='<i style="background:'+c+';box-shadow:0 0 8px 2px '+c+';animation-delay:'+((i%5)*.28)+'s"></i>'}h+='</div>'}
  (th.corners||[]).forEach(function(c){h+='<span class="fx-c fx-'+c.pos+(c.swing?' sw':'')+'">'+c.c+'</span>'});
  dc.innerHTML=h}
function apply(cfg){cfg=cfg||{};var key=resolve(cfg),root=document.documentElement;stop();dens=+cfg.density||2;
  if(key==="none"){root.removeAttribute("data-fx");root.style.removeProperty("--fx");dc.innerHTML="";gr.hidden=true;gr.textContent="";cur="none";return key}
  var th=T[key];cur=key;root.setAttribute("data-fx",key);root.style.setProperty("--fx",th.fx);decor(th);
  var txt=(cfg.greeting&&cfg.greeting.trim())||th.greet;
  if(cfg.showGreeting===false||!txt){gr.hidden=true;gr.textContent=""}else{gr.hidden=false;gr.textContent=txt}
  if(!reduce&&th.p){size();var n=target(th.p);for(var i=0;i<n;i++)P.push(mk(th.p,true));last=performance.now();raf=requestAnimationFrame(frame)}
  return key}
addEventListener("resize",function(){if(raf)size()});
setInterval(function(){if(window.__fxcfg)apply(window.__fxcfg)},3600000);
window.FX={themes:T,apply:function(c){window.__fxcfg=c;return apply(c)},resolve:resolve,today:today};
})();
