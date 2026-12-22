'use strict';
const $=(s)=>document.querySelector(s);
const road=$('#road'),returnRoad=$('#returnRoad'),sea=$('#sea'),vehicle=$('#vehicle'),vessel=$('#vessel'),play=$('#play'),seek=$('#seek'),map=$('.map-shell'),buttons=[...document.querySelectorAll('[data-step]')];
const cuts=[0,.09,.34,.64,.87,1], captions=[
 '祝祭の広場で集合。これから海で見る工場の話から、夜が始まります。',
 '貸切e-Paletteで西大分・かんたん港園へ。桟橋で貸切の船に乗り換えます。',
 '船一隻を一組で。光の帯が水面に映る、臨海工業地帯の夜景を海側から。',
 'かんたん港園からe-Paletteで都町へ。祝祭の広場には戻りません。',
 '終点は都町。ここで解散し、ジャングル公園周辺の飲食店などを自由に楽しめます。'
];let t=0,previous=0,raf=0,current=-1,running=false,visible=false,manual=false;
const phase=x=>x<cuts[1]?0:x<cuts[2]?1:x<cuts[3]?2:x<cuts[4]?3:4;
function transform(el,path,p,mirror){const l=path.getTotalLength(),q=path.getPointAtLength(Math.min(1,Math.max(0,p))*l);el.setAttribute('transform','translate('+q.x+' '+q.y+')'+(mirror?' scale(-1 1)':''))}
function render(){const i=phase(t), f=(t-cuts[i])/(cuts[i+1]-cuts[i]);seek.value=String(Math.round(1000*t));seek.setAttribute('aria-valuetext',buttons[i].innerText.replace(/\n/g,' '));vessel.style.display=i===2?'':'none';vehicle.style.display=i===2?'none':'';
 if(i===2)transform(vessel,sea,f,false);else if(i>=3)transform(vehicle,returnRoad,i===3?f:1,true);else transform(vehicle,road,i===0?0:f,false);
 if(i!==current){current=i;buttons.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)));$('#journeyNote').textContent=captions[i];$('#routeCount').textContent='0'+(i+1)+' / 05';}}
function tick(now){if(!running||!visible){previous=0;raf=0;return}if(previous)t+=Math.min(80,now-previous)/20000;previous=now;
 if(t>=1){t=0;previous=0}render();raf=requestAnimationFrame(tick);}
function setRun(on){running=on;play.textContent=on?'一時停止':'再生';play.setAttribute('aria-pressed',String(on));previous=0;
 if(!on&&raf){cancelAnimationFrame(raf);raf=0}if(on&&visible&&!raf)raf=requestAnimationFrame(tick);}
play.onclick=()=>{manual=true;setRun(!running)};
$('#restart').onclick=()=>{manual=true;t=0;render();setRun(true)};
seek.oninput=()=>{manual=true;setRun(false);t=Number(seek.value)/1000;render()};
buttons.forEach((b,i)=>b.onclick=()=>{manual=true;setRun(false);t=cuts[i];render()});
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{const was=visible;visible=e.isIntersecting;if(visible&&!was){if(!manual&&!reduced.matches)setRun(true);else if(running&&!raf)raf=requestAnimationFrame(tick)}else if(!visible&&raf){cancelAnimationFrame(raf);raf=0;previous=0}}, {threshold:.14}).observe(map);
else{visible=true;if(!reduced.matches)setRun(true)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;previous=0}else if(running&&visible&&!raf)raf=requestAnimationFrame(tick)});
render();if(!running)play.textContent='再生';
// A direct Watch link works even if iOS/WebView blocks the embedded player.
const videos=[...document.querySelectorAll('[data-inline]')]; let closeVideo=null;
if(location.protocol==='https:'&&!/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){
 for(const b of videos){
  b.hidden=false;
  b.onclick=()=>{
   if(b.dataset.active){closeVideo?.();return}
   closeVideo?.();const id=b.dataset.inline,p=b.closest('article').querySelector('.player'),cover=p.querySelector('.video-play'),img=p.querySelector('img');
   const iframe=document.createElement('iframe');iframe.title=cover.getAttribute('aria-label');
   iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;
   iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1';
   cover.hidden=true;img.hidden=true;p.append(iframe);p.classList.add('playing');b.dataset.active='1';b.textContent='プレーヤーを閉じる';
   closeVideo=()=>{iframe.remove();cover.hidden=false;img.hidden=false;p.classList.remove('playing');delete b.dataset.active;b.textContent='ページ内で見る';closeVideo=null;};
  };
 }
}
