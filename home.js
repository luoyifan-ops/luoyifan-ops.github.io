const $ = selector => document.querySelector(selector);
const field = $('.field'), canvas = $('.field canvas'), ctx = canvas.getContext('2d');
const buttons = [...document.querySelectorAll('.stats button')];
const pause = $('.motion'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = x => Math.min(1, Math.max(0,x));
const ease = x => (x = clamp(x), x*x*(3-2*x));
const mix = (a,b,t) => a+(b-a)*t;
const {sin,cos,PI} = Math;
let active=0, elapsed=0, clock=0, last=0, frame=0, paused=false, hovering=false;
let width,height,base,travel,plotTop,visible=true;
let pointer=null;
const dots=Array.from({length:720},(_,i)=>{
  const u=(i%48)/47, v=Math.floor(i/48)/14;
  const angle=i*2.399963, r=Math.sqrt((i%180+.5)/180);
  return {u,v,angle,r,phase:(i*.618034)%1,group:Math.floor(i/180),
    gold:i%19===0, weights:[1,0,0],dx:0,dy:0};
});

// The same member of the lattice carries the opening circle across all three shapes.
const carrier=dots[311];
carrier.gold=true;
let point={u:.5,v:.5,diameter:5}, inField=false;
function measure(){
  const box=field.getBoundingClientRect();
  base=box.top+scrollY;
  width=box.width;
  height=box.height;
  plotTop=$('.plot').getBoundingClientRect().top+scrollY;
  travel=height;
  const ratio=Math.min(devicePixelRatio,2);
  canvas.style.height=travel+'px';
  canvas.width=Math.ceil(width*ratio);
  canvas.height=Math.ceil(travel*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  wake();
}

function choose(index){
  if(index!==active){
    for(const selector of ['.proof p']){
      const group=[...document.querySelectorAll(selector)];
      group.forEach((el,i)=>{
        el.onanimationend=null;
        el.classList.remove('leaving');
        el.hidden=i!==index;
        el.setAttribute('aria-hidden',String(i!==index));
      });
      if(!reduced.matches&&!paused){
        const out=group[active];
        out.hidden=false;
        out.classList.add('leaving');
        out.onanimationend=()=>{out.hidden=true;out.classList.remove('leaving')};
      }
    }
  }
  active=index;
  elapsed=0;
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  wake();
}
function wake(){
  if(!frame && !document.hidden) frame=requestAnimationFrame(render);
}
function render(now){
  frame=0;
  const dt=last ? Math.min(50,now-last) : 0;
  last=now;
  const still=paused||reduced.matches;
  const top=base-scrollY;
  visible=top+travel>0 && top<innerHeight;
  const progress=still ? 1 : ease((innerHeight*.98-plotTop+scrollY)/Math.min(230,innerHeight*.33));
  const plot=$('.plot');
  plot.style.setProperty('--spread',(.04+.96*progress).toFixed(3));
  plot.style.setProperty('--mark',(.35+.65*progress).toFixed(3));
  ctx.clearRect(0,0,width,travel);
  if(!visible) return;
  if(!still){
    clock+=dt/1000;
    if(!hovering && top+height>80){
      elapsed+=dt;
      if(elapsed>=6000) choose((active+1)%3);
    }
  }
  const t=clock, size=Math.min(width/205,height/104);
  const pull=1-Math.exp(-dt/95);
  for(const [i,d] of dots.entries()){
    const {u,v,phase,r,angle,group,gold,weights}=d;
    const blend=still?1:1-Math.exp(-dt/(160+phase*190));
    for(let k=0;k<3;k++) weights[k]=mix(weights[k],+(active===k),blend);
    // Layered sine surface, four sunflower clusters, and a tilted lattice.
    const a=angle+t*.115*(group%2?1:-1);
    const z=sin(u*6.4+v*2.8-t*.72);
    const x0=.5+(u-.5)*(.8+.13*v)+.035*sin(v*4+t*.55);
    const y0=.5+.19*z+(v-.5)*.39+.055*cos(u*10+t*.8);
    const x1=.275+.45*(group%2)+.153*r*cos(a)+.022*sin(t+group);
    const y1=.265+.46*Math.floor(group/2)+.188*r*sin(a)+.018*cos(t+group);
    const x2=.5+(u-.5)*.77+(v-.5)*.13;
    const y2=.5+(v-.5)*.58-(u-.5)*.21+.045*sin(u*5+t);
    let x=width*(weights[0]*x0+weights[1]*x1+weights[2]*x2);
    let y=height*(weights[0]*y0+weights[1]*y1+weights[2]*y2);
    const dx=pointer?x-pointer.x:0, dy=pointer?y-pointer.y:0;
    const force=pointer && !still ? 1.6*Math.exp(-(dx*dx+dy*dy)/2000):0;
    d.dx=still?0:mix(d.dx,dx*force,pull);
    d.dy=still?0:mix(d.dy,dy*force,pull);
    x+=d.dx; y+=d.dy;
    const radius=size*(.55+.57*v+.14*z+(gold?.32:0));
    if(d===carrier){
      point.u=x/width;
      point.v=y/height;
      point.diameter=2*radius;
      if(!inField&&!reduced.matches) continue;
    }
    ctx.globalAlpha=gold?.98:.42+.38*v+.16*sin(t*1.3+u*6+v*2);
    ctx.fillStyle=gold?'#d0a437':'#305d79';
    ctx.beginPath();
    ctx.arc(x,y,radius,0,2*PI);
    ctx.fill();
  }
  if(!inField) placeBeacon();
  if(!still) wake();
}

buttons.forEach((button,i)=>{
  button.onpointerenter=e=>{if(e.pointerType==='mouse'){hovering=true;choose(i)}};
  button.onpointerleave=()=>{hovering=false};
  button.onclick=()=>choose(i);
  button.onfocus=()=>choose(i);
});
field.onpointermove=e=>{
  if(e.pointerType==='touch') return;
  const rect=field.getBoundingClientRect();
  pointer={x:e.clientX-rect.left,y:e.clientY-rect.top};
};
field.onpointerleave=()=>{pointer=null};
function sync(){
  const coverPause=$('.cover-toggle');
  $('.intro').classList.toggle('paused',paused);
  coverPause.hidden=pause.hidden=reduced.matches;
  pause.textContent=paused?'▶':'Ⅱ';
  pause.title=paused?'Resume animation':'Pause animation';
  pause.setAttribute('aria-label',pause.title);
  coverPause.textContent=pause.textContent;
  coverPause.setAttribute('aria-label',pause.title);
  wake();
}
$('.cover-toggle').onclick=pause.onclick=()=>{paused=!paused;sync();requestAmbient()};
reduced.addEventListener('change',sync);
window.addEventListener('resize',measure);
window.addEventListener('scroll',wake,{passive:true});
document.addEventListener('visibilitychange',()=>{last=0;wake()});
document.fonts.ready.then(measure);
new ResizeObserver(measure).observe($('#numbers'));
const entry=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries) if(isIntersecting){
    target.classList.add('arrived');
    entry.unobserve(target);
  }
},{threshold:.18});
document.querySelectorAll('.tile,.bio').forEach(el=>entry.observe(el));
measure();
sync();

// Fallback for engines without scroll-linked CSS. Never intercept scrolling.
if (!CSS.supports('(animation-timeline:view()) and (animation-range:entry 0% entry 100%)')) {
  const entrances = new IntersectionObserver(entries => {
    for (const {target,isIntersecting,boundingClientRect:rect} of entries) {
      if (isIntersecting) {
        target.style.setProperty('--entry-distance',rect.top < 70 ? '-18px' : '22px');
      }
      target.classList.toggle('enter-section',isIntersecting);
    }
  },{rootMargin:'-64px 0px 0px'});
  document.querySelectorAll('#projects>h2,.feature,.tile,.lower>h2,#experience details,.bio,#contact>.shell')
    .forEach(node=>entrances.observe(node));
}

// One continuous set of contour lines, drawn only where visible.
const surfaces=[$('.intro'),$('#contact')].map((host,index)=>{
  const layer=document.createElement('canvas');
  layer.className='contours';
  layer.setAttribute('aria-hidden','true');
  host.append(layer);
  return {layer,pen:layer.getContext('2d'),dark:index===1};
});
const links=[...document.querySelectorAll('nav a[href^="#"]:not(.name)')];
const chapters=links.map(a=>$(a.hash));
let ambientFrame=0, ambientTime=0, previous=0, aim=0, offset=0;
const intro=$('.intro'), rings=$('.orbits');
let targetX=0,targetY=0,shiftX=0,shiftY=0;
function steer(e){
  if(paused||reduced.matches||!e.isPrimary) return;
  targetX=clamp(e.clientX/innerWidth)*2-1;
  targetY=clamp(e.clientY/innerHeight)*2-1;
  requestAmbient();
}
function centerCover(){targetX=targetY=0}
intro.addEventListener('pointermove',steer,{passive:true});
intro.addEventListener('pointerdown',steer,{passive:true});
intro.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')centerCover()});
for(const event of ['pointercancel','pointerleave'])intro.addEventListener(event,centerCover);
window.addEventListener('blur',centerCover);
function requestAmbient(){
  if(!ambientFrame&&!document.hidden) ambientFrame=requestAnimationFrame(paint);
}
function paint(now){
  ambientFrame=0;
  const still=paused||reduced.matches;
  const dt=Math.min(50,now-previous);
  previous=now;
  if(!still) ambientTime+=dt*.00038;
  offset=still?0:mix(offset,aim,1-Math.exp(-dt/210));
  let running=false;
  for(const {layer,pen,dark} of surfaces){
    const {width:w,height:h,top:y,bottom}=layer.getBoundingClientRect();
    if(bottom<=0||y>=innerHeight||!w||!h) continue;
    if(!dark){
      const follow=1-Math.exp(-dt/145);
      shiftX=still?0:mix(shiftX,targetX,follow);
      shiftY=still?0:mix(shiftY,targetY,follow);
      const strength=clamp(1-scrollY/(h*.62));
      const dx=shiftX*strength,dy=shiftY*strength;
      rings.style.setProperty('--pitch',(-dy*13).toFixed(2)+'deg');
      rings.style.setProperty('--yaw',(dx*14).toFixed(2)+'deg');
      rings.style.translate=(-dx*20).toFixed(2)+'px '+(-dy*14).toFixed(2)+'px';
      beacon.style.translate=(dx*17).toFixed(2)+'px '+(dy*12).toFixed(2)+'px';
    }
    running=true;
    const scale=Math.min(devicePixelRatio,1.5);
    if(layer.width!==Math.round(w*scale)||layer.height!==Math.round(h*scale)){
      layer.width=Math.round(w*scale);
      layer.height=Math.round(h*scale);
      pen.setTransform(scale,0,0,scale,0,0);
    }
    pen.clearRect(0,0,w,h);
    const time=ambientTime+(still?0:y*.0017);
    const rows=dark?44:28;
    pen.lineWidth=.85;
    for(let k=0;k<rows;k++){
      const v=k/(rows-1);
      pen.strokeStyle=k===11?(dark?'#ffe29a99':'#dbb74766'):(dark?'#abd6f34a':'#537e992f');
      pen.beginPath();
      for(let x=0;x<=w+8;x+=8){
        const u=x/w;
        const crest=sin(u*7.5+time+v*2.3+offset*.45);
        const ripple=cos(u*12-time*.6+v*1.9);
        const depth=dark?.19:.062;
        const py=(dark?.79:.88)+(v-.5)*(dark?.48:.16)+depth*(crest+.42*ripple);
        pen.lineTo(x,h*py);
      }
      pen.stroke();
    }
  }
  if(running&&!still) requestAmbient();
}
let lastY=scrollY;
function trackPage(){
  const y=Math.max(0,scrollY);
  if(Math.abs(y-lastY)>6 || (y===0 && lastY>0)){
    $('nav').classList.toggle('away',y>lastY);
    lastY=y;
  }
  placeBeacon();
  const fraction=clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));
  document.documentElement.style.setProperty('--read',fraction);
  let current=-1;
  chapters.forEach((section,i)=>{if(section.getBoundingClientRect().top<=innerHeight*.36)current=i});
  if(fraction>.997)current=chapters.length-1;
  links.forEach((a,i)=>i===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  requestAmbient();
}
window.addEventListener('pointermove',e=>{aim=e.clientX/innerWidth-.5},{passive:true});
window.addEventListener('scroll',trackPage,{passive:true});
window.addEventListener('resize',trackPage);
pause.addEventListener('click',requestAmbient);
reduced.addEventListener('change',requestAmbient);
document.addEventListener('visibilitychange',requestAmbient);
new ResizeObserver(trackPage).observe(document.body);

const beacon=$('.beacon');
if(scrollY===0&&!reduced.matches){
  beacon.classList.add('opening');
  beacon.addEventListener('animationend',()=>beacon.classList.remove('opening'),{once:true});
}
function placeBeacon(){
  if(scrollY>0) beacon.classList.remove('opening');
  const numbers=$('#numbers').getBoundingClientRect();
  // Once the second screen arrives, the canvas owns the dot for all later sections.
  inField=numbers.top<=.5;
  if(inField){centerCover();beacon.style.translate='none'}
  beacon.hidden=inField||reduced.matches;
  if(beacon.hidden) return;
  const box=field.getBoundingClientRect();
  const first=ease(scrollY/Math.max(1,numbers.top+scrollY));
  const jump=paused?0:sin(first*2*PI)*(1-first)*Math.min(100,innerHeight*.14);
  const x=mix(innerWidth/2,box.left+box.width*point.u,ease((first-.4)/.6));
  const y=mix(innerHeight/2,box.top-numbers.top+box.height*point.v,first)-jump;
  const diameter=mix(Math.min(innerWidth*.8,innerHeight*.69,680),point.diameter,first);
  beacon.style.setProperty('--disk',first>.98?'#d0a437':'#edc45e');
  beacon.style.transform='translate3d('+(x-50)+'px,'+(y-50)+'px,0) scale('+diameter/100+')';
  beacon.style.opacity=.38+.62*first;
}
const statsObserver=new IntersectionObserver(entries=>{
  if(!entries.some(entry=>entry.isIntersecting))return;
  statsObserver.disconnect();
  const start=performance.now();
  const labels=buttons.map(b=>b.firstChild.data);
  function count(now){
    const t=paused||reduced.matches?1:clamp((now-start)/880);
    buttons.forEach((b,i)=>{
      const n=parseInt(labels[i].replaceAll(',',''),10);
      b.firstChild.data=Math.round(n*(1-(1-t)**3)).toLocaleString('en-US')+(labels[i].endsWith('+')?'+':'');
    });
    if(t<1)requestAnimationFrame(count);
  }
  count(start);
},{threshold:.25});
statsObserver.observe($('.stats'));
pause.addEventListener('click',placeBeacon);
reduced.addEventListener('change',placeBeacon);
document.fonts.ready.then(trackPage);
trackPage();
new ResizeObserver(([entry])=>{
  entry.target.classList.toggle('overflowing',entry.target.offsetHeight>innerHeight+1);
}).observe($('#experience'));
