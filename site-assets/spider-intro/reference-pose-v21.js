(() => {
 const doc=document, html=doc.documentElement, motion=matchMedia('(prefers-reduced-motion: reduce)');
 const duration=8000, dropEnd=790, arrive=7480;
 const stages=[
  ['#education',980],['#skills',1950],['#github',2930],['#projects',3920],
  ['#experience',4900],['[data-dragon-target]',5870],['h1',6830]
 ];
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t*t*(3-2*t);
 let stop=null, pristine=null;
 const banner=()=>doc.querySelector('img[src="/banner-dark.jpg"]')?.parentElement;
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
  q(education,'h2').forEach(n=>add(n,'section-title'));
  for(const group of q(skills,':scope > .gap-5 > div')){
    const title=group.querySelector(':scope > p');
    const chips=q(group,':scope > .flex-wrap > div');
    add(title,'skill-title',group);
    chips.forEach(n=>add(n,'skill',group));
  }
  q(skills,'h2').forEach(n=>add(n,'section-title'));
  const chart=github?.querySelector(':scope > .py-4');
  if(chart)Array.from(chart.children).forEach(n=>add(n,'calendar'));
  q(github,'h2, h2 + p').forEach(n=>add(n,'section-title'));
  q(projects,'article').forEach(n=>add(n,'project'));
  q(projects,'h2,a[href="/projects/"]').forEach(n=>add(n,'section-title'));
  q(experience,'div.group.relative').forEach(n=>add(n,'role'));
  q(experience,'h2,a[href="/experience/"]').forEach(n=>add(n,'section-title'));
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
  if(!hero||(!manual&&motion.matches)){html.classList.remove('dragon-prep');doc.getElementById('dragon-reveal')?.remove();return;}
  markBio();
  const link=replayLink();
  let scene=(!manual||existingDocument)?doc.getElementById('dragon-reveal'):null;
  const first=Boolean(scene);
  if(!scene&&pristine){scene=pristine.cloneNode(true);doc.body.append(scene);}
  if(!scene)return;
  if(manual){scene.classList.add('dragon-replay-active');html.classList.add('dragon-manual');}
  html.classList.add('dragon-prep','granular-sweep');
  const inherited=scene.getAnimations?.().find(a=>a.animationName==='dragon-prerender-overlay');
  const elapsed=first?Math.max(0,Number(inherited?.currentTime??0)):0;
  scene.classList.add('dragon-targeted','single-thread-intro');
  const actor=scene.querySelector('.dragon-actor'),figure=scene.querySelector('.web-flight'),thread=scene.querySelector('.web-thread'),fade=scene.querySelector('#web-tail-fade');
  if(!actor||!figure||!thread){html.classList.remove('dragon-prep','dragon-manual','granular-sweep');scene.remove();return;}
  const y0=scrollY,winH=innerHeight,winW=innerWidth,maxScroll=Math.max(0,html.scrollHeight-winH);
  const heroBox=hero.getBoundingClientRect(),heroY=heroBox.top+y0;
  const w=figure.offsetWidth||clamp(winW*.14,73,133),figureH=figure.offsetHeight||w*1173/719,halfH=figureH*.5;
  const dockH=clamp(heroBox.height*.68,74,143),dockScale=dockH/figureH,grip=.115;
  const anchorX=clamp(heroBox.left+heroBox.width*.54,w*.5+8,winW-w*.5-8);
  const items=revealItems();
  const contentsBottom=Math.max(heroY+145,...items.map(m=>m.node.getBoundingClientRect().bottom+y0));
  const endY=contentsBottom+Math.min(winH*.12,96);
  const lastY=heroY+heroBox.height*.08+dockH*.5;
  const figures=makeSweep(items,y0,Math.max(.3,(endY-lastY)/(arrive-dropEnd)));
  const cameraBottom=clamp(endY-winH*.65,0,maxScroll);
  for(const item of figures)item.node.dataset.sweepItem='waiting';
  let frame=null,lastScroll=-1,closed=false;
  const goTop=()=>window.scrollTo({top:0,behavior:'instant'});
  const escape=e=>{if(e.key==='Escape')stop?.(true)};
  const manualScroll=e=>{if(e.type==='touchmove'||Math.abs(e.deltaY)>36)stop?.(false)};
  const skip=scene.querySelector('#dragon-skip');if(skip)skip.onclick=e=>{e.preventDefault();stop?.(true)};
  stop=returnTop=>{
   closed=true;if(frame!=null)cancelAnimationFrame(frame);
   for(const item of figures)finishItem(item);
   html.classList.remove('dragon-prep','dragon-manual','granular-sweep','spider-docked');
   html.style.removeProperty('--dock-opacity');scene.remove();stop=null;
   doc.removeEventListener('keydown',escape);window.removeEventListener('wheel',manualScroll);window.removeEventListener('touchmove',manualScroll);
   if(returnTop){goTop();if(manual)link.focus({preventScroll:true});}
  };
  doc.addEventListener('keydown',escape);window.addEventListener('wheel',manualScroll,{passive:true});window.addEventListener('touchmove',manualScroll,{passive:true});
  const started=performance.now()-elapsed;
  function draw(now){
    if(closed)return;
    const t=clamp(now-started,0,duration),fall=t<dropEnd;
    const climb=clamp((t-dropEnd)/(arrive-dropEnd),0,1);
    const falling=clamp(t/dropEnd,0,1);
    const worldY=fall?lerp(heroY+Math.min(100,winH*.14),endY,ease(falling)):lerp(endY,lastY,climb);
    // Linear travel and camera motion; headings don't interrupt the climb.
    const requested=fall?cameraBottom*ease(falling):lerp(cameraBottom,0,climb);
    if(Math.abs(requested-lastScroll)>1){window.scrollTo({top:requested,behavior:'instant'});lastScroll=requested;}
    const scale=fall?1:lerp(1,dockScale,ease(clamp((t-(arrive-650))/650,0,1)));
    const scaledH=figureH*scale;
    const dockTop=heroY+heroBox.height*.08-scrollY;
    const sy=clamp(worldY-scrollY,Math.max(8,dockTop)+scaledH*.5,winH-Math.min(halfH*.45,scaledH*.5));
    const figureTop=sy-scaledH*.5;
    // The sole web stays anchored above, reeling in to both hands.
    const ropeX=Math.round(anchorX),ropeTop=heroY-scrollY,fullBottom=endY-scrollY;
    const atGrip=Math.max(ropeTop+2,figureTop+scaledH*grip);
    const ropeBottom=fall?fullBottom:atGrip;
    thread.setAttribute('d','M '+ropeX+' '+Math.round(ropeTop)+' L '+ropeX+' '+Math.round(ropeBottom));
    if(fade){fade.setAttribute('y1',String(Math.max(ropeTop,ropeBottom-20)));fade.setAttribute('y2',String(ropeBottom+3));}
    const cross=clamp((t-arrive)/260,0,1);
    if(t>=arrive){html.classList.add('spider-docked');html.style.setProperty('--dock-opacity',String(cross));}
    thread.style.opacity=String(.96*(1-cross));
    figure.style.transform='translate3d('+Math.round(anchorX-w*.5)+'px,'+Math.round(figureTop)+'px,0) scale('+scale+')';
    figure.style.opacity=String(1-cross);
    if(!fall)for(const item of figures){
      if(t>=arrive){if(!item.done)finishItem(item);}
      else paintItem(item,worldY);
    }
    if(t>=duration){stop?.(false);return;}
    frame=requestAnimationFrame(draw);
  }
  draw(started+elapsed);
 }
 function boot(){
  const overlay=doc.getElementById('dragon-reveal');if(overlay)pristine=overlay.cloneNode(true);
  replayLink();markBio();clearTimeout(window.dragonGuardTimer);
  play(location.pathname==='/spider-intro/replay.html',true);
  window.addEventListener('pageshow',e=>{if(e.persisted)play(false)});
  motion.addEventListener('change',e=>{if(e.matches)stop?.(false)});
 }
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

