(() => {
 const doc=document, html=doc.documentElement, motion=matchMedia('(prefers-reduced-motion: reduce)');
 const duration=5000, arrive=4620;
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
 let stop=null, pristine=null;
 // Several uneven silk fibers share one load-bearing strand and converge precisely at the grip.
 function silkGeometry(x,a,b,t,h){
  const length=Math.max(2,b-a), start=Math.max(a,-18), end=Math.min(b,h+18);
  const paths={core:'',a:'',b:'',c:'',fray:'',joins:'',anchor:''};
  if(start>end)return paths;
  const at=y=>{
   const s=y-a,u=clamp(s/length,0,1);
   const edge=clamp(Math.min(s/7,(b-y)/7),0,1);
   const envelope=Math.sin(Math.PI*u);
   const sway=envelope*Math.min(15,length*.17)*(.40+.33*Math.sin(t*.0022));
   const kink=edge*(1.65*Math.sin(s*.060-t*.006)+.54*Math.sin(s*.19+t*.003));
   const width=edge*(1.25+.82*Math.sin(s*.09+.6)**2+.48*Math.sin(s*.047-1)**2);
   const twist=s*.31+.57*Math.sin(s*.075)+t*.006;
   return [x+sway+kink,width,twist];
  };
  const xy=(x,y)=>x.toFixed(2)+' '+y.toFixed(2);
  const point=(key,x,y)=>{paths[key]+=(paths[key]?' L':'M')+xy(x,y)};
  const steps=Math.max(1,Math.ceil((end-start)/2.6));
  for(let j=0;j<=steps;j++){
   const y=lerp(start,end,j/steps),[cx,w,tw]=at(y);
   point('core',cx,y);
   point('a',cx+w*Math.sin(tw),y);
   point('b',cx+w*Math.sin(tw+2.1)*.91,y);
   point('c',cx+w*Math.sin(tw+4.2)*.72,y);
  }
  for(let i=Math.floor((start-a)/24);a+i*24<end;i++){
   const y=a+i*24+5*Math.sin(i*2.039)+8;
   if(y<start+5||y>end-8)continue;
   const [cx,w]=at(y), side=i%3===0?-1:1;
   const size=side*(1.6+4.4*Math.sin(i*7.59)**2);
   // Loops open irregularly and rejoin the bundle, like stretched webbing.
   const y2=Math.min(y+9+(i%4+4)%4,end-2),[cx2]=at(y2);
   paths.fray+='M'+xy(cx,y)+' C'+xy(cx+size,y+1.7)+' '+xy(cx2+size*.5,y2-1.8)+' '+xy(cx2,y2);
   if(i%3!==0)paths.joins+='M'+xy(cx-w*.52,y-2)+' Q'+xy(cx+w*.73,y-.7)+' '+xy(cx+w*.65,y+1.7);
  }
  if(a>=-4&&a<h){
   const [near]=at(Math.min(a+11,b));
   for(const n of [-12,-7,8,13]){
    const y=Math.min(a+12+Math.abs(n)*.12,b);
    paths.anchor+='M'+xy(x+n,a+.2)+' Q'+xy(x+n*.21,a+3)+' '+xy(near,y);
   }
  }
  return paths;
 }
 const linkedSection=()=>/^#(?:experience|projects|github|skills|education|contact)$/.test(location.hash);
 const banner=()=>doc.querySelector('img[src="/spider-intro/midtown-after-rain.webp"]')?.parentElement;
 function markBio(){
  const lead=[...doc.querySelectorAll('p')].find(p=>p.textContent.trim()==='I build data pipelines and APIs for financial data.');
  lead?.parentElement?.setAttribute('data-dragon-target','');
 }
 function replayLink(){
  let link=doc.getElementById('dragon-replay');
  if(!link){link=doc.createElement('a');link.id='dragon-replay';link.className='dragon-replay-sticky';link.href='/spider-intro/replay.html';link.textContent='Replay intro';doc.body.append(link);}
  link.onclick=e=>{e.preventDefault();play(true)};
  return link;
 }
 const anchorFor=node=>node?.matches('h1,h2,h3,p')?node:node?.querySelector('h2,h3,p')??node;

 function revealItems(){
  const seen=new Set(),items=[],add=(node,type='item',family=null)=>{
    if(!node||seen.has(node)||node.closest('[aria-hidden="true"],[hidden]'))return;
    seen.add(node);items.push({node,type,family});
  };
  const q=(root,sel)=>Array.from(root?.querySelectorAll(sel)??[]);
  const education=doc.getElementById('education'),skills=doc.getElementById('skills'),github=doc.getElementById('github');
  const projects=doc.getElementById('projects'),experience=doc.getElementById('experience'),socials=doc.getElementById('contact');
  const certTitle=q(education,'h3').find(n=>n.textContent.trim().toLowerCase()==='certifications');
  add(certTitle,'certificate-title');
  q(education,'li').forEach(n=>add(n,'certificate'));
  q(education,'h3').filter(n=>n!==certTitle).forEach(n=>add(n.parentElement,'school'));
  q(education,'h2, .section-caption').forEach(n=>add(n,'section-title'));
  for(const group of q(skills,':scope > .gap-5 > div')){
    const title=group.querySelector(':scope > p');
    const chips=q(group,':scope > .flex-wrap > div');
    add(title,'skill-title',group);
    chips.forEach(n=>add(n,'skill',group));
  }
  q(skills,'h2, .section-caption').forEach(n=>add(n,'section-title'));
  const chart=github?.querySelector(':scope > .py-4');
  if(chart)Array.from(chart.children).forEach(n=>add(n,'calendar'));
  q(github,'h2, h2 + p, .section-caption, p[aria-live]').forEach(n=>add(n,'section-title'));
  q(projects,'article').forEach(n=>add(n,'project'));
  q(projects,'h2,a[href="/projects/"], .section-caption').forEach(n=>add(n,'section-title'));
  q(experience,'div.group.relative').forEach(n=>add(n,'role'));
  q(experience,'h2,a[href="/experience/"], .section-caption').forEach(n=>add(n,'section-title'));
  q(socials,'h2,a').forEach(n=>add(n,'social'));
  q(doc,'[data-dragon-target] > p').forEach(n=>add(n,'bio'));
  const name=doc.querySelector('h1');
  add(name,'name');add(name?.nextElementSibling,'name');
  add(doc.querySelector('img[alt="Profile"]'),'portrait');
  return items;
 }
 function makeSweep(items,origin,rate){
  const metrics=items.map((e,index)=>{
   const r=e.node.getBoundingClientRect();
   return {...e,index,top:r.top+origin,bottom:r.bottom+origin,left:r.left,height:r.height,done:false};
  }).filter(e=>e.height>0);
  const reading=[...metrics].sort((a,b)=>Math.abs(b.bottom-a.bottom)>13?b.bottom-a.bottom:b.left-a.left||b.index-a.index);
  let rowBase=Infinity,rowIndex=0;
  for(const m of reading){
   if(Math.abs(rowBase-m.bottom)>13){rowBase=m.bottom;rowIndex=0;}
   const stagger=Math.min(rowIndex++,6)*rate*(m.type==='skill'?52:100);
   m.start=m.bottom+23-stagger;
   m.span=Math.max(m.height+45,rate*(m.type==='skill'?145:225));
  }
  // Start Certificates before Education even when the cards sit side by side.
  const certs=reading.filter(m=>m.type==='certificate');
  const title=reading.find(m=>m.type==='certificate-title');
  const schools=reading.filter(m=>m.type==='school');
  const edu=[...(title?[title]:[]),...certs,...schools];
  if(edu.length){
    const bottom=Math.max(...edu.map(m=>m.bottom)),top=Math.min(...edu.map(m=>m.top));
    const step=Math.max(rate*115,(bottom-top-10)/Math.max(edu.length-1,1));
    edu.forEach((m,i)=>{m.start=bottom+25-i*step;m.span=Math.max(rate*165,m.height*.89+20);});
  }
  // Introduce each skill group as its first row comes into view.
  for(const label of reading.filter(m=>m.type==='skill-title')){
    const chips=metrics.filter(m=>m.family===label.family&&m.type==='skill');
    if(chips.length){label.start=Math.max(...chips.map(m=>m.start))+rate*85;label.span=Math.max(42,rate*150);}
  }
  return metrics;
 }
 function paintItem(item,worldY){
  if(item.done||worldY>=item.start)return;
  const progress=clamp((item.start-worldY)/item.span,0,1);
  if(progress>=1){finishItem(item);return;}
  const edge=(1-progress)*100;
  item.node.dataset.sweepItem='running';
  item.node.style.setProperty('--sweep-alpha',String(Math.min(1,progress*1.5)));
  item.node.style.setProperty('--sweep-edge',edge.toFixed(2)+'%');
  item.node.style.setProperty('--sweep-soft',Math.min(100,edge+Math.min(24,100-progress*100)/2).toFixed(2)+'%');
 }
 function finishItem(item){
  item.done=true;delete item.node.dataset.sweepItem;
  item.node.style.removeProperty('--sweep-alpha');item.node.style.removeProperty('--sweep-edge');item.node.style.removeProperty('--sweep-soft');
 }

 function play(manual=false,existingDocument=false){
  if(stop)stop(false);
  const hero=banner();
  if(!hero||(!manual&&(motion.matches||linkedSection()))){html.classList.remove('dragon-prep');doc.getElementById('dragon-reveal')?.remove();return;}
  markBio();
  const link=replayLink();
  let scene=(!manual||existingDocument)?doc.getElementById('dragon-reveal'):null;
  if(!scene&&pristine)scene=pristine.cloneNode(true);
  if(!scene)return;
  // Keep the animation outside Next's hydrated body. A replacement of the page
  // tree must not disconnect the web, sprite or Skip control from the viewport.
  const positionStage=()=>{
   if(scene.parentNode===html)return;
   for(const duplicate of doc.querySelectorAll('#dragon-reveal'))if(duplicate!==scene)duplicate.remove();
   html.append(scene);
  };
  positionStage();
  if(manual){scene.classList.add('dragon-replay-active');html.classList.add('dragon-manual');}
  html.classList.add('dragon-prep','granular-sweep');
  scene.classList.add('dragon-targeted','single-thread-intro');
  const figure=scene.querySelector('.web-flight'),thread=scene.querySelector('.web-thread'),fade=scene.querySelector('#web-tail-fade');
  const fiberA=scene.querySelector('.web-fiber-a'),fiberB=scene.querySelector('.web-fiber-b'),fiberC=scene.querySelector('.web-fiber-c'),fray=scene.querySelector('.web-fray'),joins=scene.querySelector('.web-joins'),anchor=scene.querySelector('.web-anchor'),silk=scene.querySelector('.web-silk');
  if(!figure||!thread||!silk){html.classList.remove('dragon-prep','dragon-manual','granular-sweep');scene.remove();return;}
  const y0=scrollY,winH=innerHeight,winW=innerWidth,maxScroll=Math.max(0,html.scrollHeight-winH);
  const heroBox=hero.getBoundingClientRect(),heroY=heroBox.top+y0;
  const w=clamp(winW*.24,96,148),figureH=w*929/728,halfH=figureH*.5;
  figure.style.width=w+'px';
  figure.style.height=figureH+'px';
  const dockH=clamp(heroBox.height*.68,74,143),dockScale=dockH/figureH,grip=.204;
  const anchorX=clamp(heroBox.left+heroBox.width*.54,w*.5+8,winW-w*.5-8);
  const items=revealItems();
  const contentsBottom=Math.max(heroY+145,...items.map(m=>m.node.getBoundingClientRect().bottom+y0));
  const endY=contentsBottom+Math.min(winH*.12,96);
  const lastY=heroY+heroBox.height*.08+dockH*.5;
  const sweepRate=Math.max(.3,(endY-lastY)/arrive);
  let figures=makeSweep(items,y0,sweepRate);
  let currentBody=doc.body;
  const cameraBottom=clamp(endY-winH*.65,0,maxScroll);
  const prime=()=>{for(const item of figures)item.node.dataset.sweepItem='waiting';};
  prime();
  let frame=null,lastScroll=-1,closed=false;
  const goTop=()=>window.scrollTo({top:0,behavior:'instant'});
  const escape=e=>{if(e.key==='Escape')stop?.(true)};
  const manualScroll=e=>{if(e.type==='touchmove'||Math.abs(e.deltaY)>36)stop?.(false)};
  const skip=scene.querySelector('#dragon-skip');if(skip)skip.onclick=e=>{e.preventDefault();stop?.(true)};
  stop=returnTop=>{
   closed=true;if(frame!=null)cancelAnimationFrame(frame);
   for(const item of figures)finishItem(item);
   html.classList.remove('dragon-prep','dragon-manual','granular-sweep','spider-docked');
   html.style.removeProperty('--dock-opacity');scene.remove();
   for(const duplicate of doc.querySelectorAll('#dragon-reveal'))duplicate.remove();
   stop=null;
   doc.removeEventListener('keydown',escape);window.removeEventListener('wheel',manualScroll);window.removeEventListener('touchmove',manualScroll);
   if(returnTop){goTop();if(manual)link.focus({preventScroll:true});}
  };
  doc.addEventListener('keydown',escape);window.addEventListener('wheel',manualScroll,{passive:true});window.addEventListener('touchmove',manualScroll,{passive:true});
  // Position the initial frame behind the startup cover, not as an animated descent.
  window.scrollTo({top:cameraBottom,behavior:'instant'});
  lastScroll=cameraBottom;
  const started=performance.now();
  function draw(now){
    if(closed)return;
    positionStage();
    html.classList.add('dragon-prep','granular-sweep');
    if(manual)html.classList.add('dragon-manual');
    if(doc.body!==currentBody||figures.some(item=>!item.node.isConnected)){
     for(const item of figures)finishItem(item);
     currentBody=doc.body;
     markBio();replayLink();
     figures=makeSweep(revealItems(),scrollY,sweepRate);
     prime();
    }
    const t=clamp(now-started,0,duration);
    const climb=clamp(t/arrive,0,1);
    const worldY=lerp(endY,lastY,climb);
    // Both move up from the first frame; neither accelerates or stops at a section.
    const requested=lerp(cameraBottom,0,climb);
    if(Math.abs(requested-lastScroll)>1||requested===0&&lastScroll!==0){window.scrollTo({top:requested,behavior:'instant'});lastScroll=requested;}
    const scale=lerp(1,dockScale,climb);
    const scaledH=figureH*scale;
    const dockTop=heroY+heroBox.height*.08-scrollY;
    const sy=clamp(worldY-scrollY,Math.max(8,dockTop)+scaledH*.5,winH-Math.min(halfH*.45,scaledH*.5));
    const figureTop=sy-scaledH*.5;
    // The sole web stays anchored above, reeling in to both hands.
    const ropeTop=heroY-scrollY;
    const ropeBottom=Math.max(ropeTop+2,figureTop+scaledH*grip);
    const web=silkGeometry(anchorX,ropeTop,ropeBottom,t,winH);
    thread.setAttribute('d',web.core);
    fiberA?.setAttribute('d',web.a);fiberB?.setAttribute('d',web.b);fiberC?.setAttribute('d',web.c);
    fray?.setAttribute('d',web.fray);joins?.setAttribute('d',web.joins);anchor?.setAttribute('d',web.anchor);
    if(fade){fade.setAttribute('y1',String(Math.max(ropeTop,ropeBottom-11)));fade.setAttribute('y2',String(ropeBottom+1));}
    const cross=clamp((t-arrive)/225,0,1);
    if(t>=arrive){html.classList.add('spider-docked');html.style.setProperty('--dock-opacity',String(cross));}
    silk.style.opacity=String(1-cross);
    figure.style.transform='translate3d('+Math.round(anchorX-w*.5)+'px,'+Math.round(figureTop)+'px,0) scale('+scale+')';
    figure.style.opacity=String(1-cross);
    for(const item of figures){
      if(t>=arrive){if(!item.done)finishItem(item);}
      else paintItem(item,worldY);
    }
    if(t>=duration){stop?.(false);return;}
    frame=requestAnimationFrame(draw);
  }
  draw(started);
  scene.classList.add('dragon-positioned');
 }
 function boot(){
  const overlay=doc.getElementById('dragon-reveal');if(overlay)pristine=overlay.cloneNode(true);
  replayLink();markBio();clearTimeout(window.dragonGuardTimer);
  play(location.pathname==='/spider-intro/replay.html',true);
  window.addEventListener('portfolio-section-jump',()=>stop?.(false));
  window.addEventListener('pageshow',e=>{if(e.persisted&&!linkedSection())play(false)});
  if(linkedSection()&&location.pathname==='/'){
   requestAnimationFrame(()=>doc.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'}));
  }
  motion.addEventListener('change',e=>{if(e.matches)stop?.(false)});
 }
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

