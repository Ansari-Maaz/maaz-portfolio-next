(() => {
 const doc=document, html=doc.documentElement, motion=matchMedia('(prefers-reduced-motion: reduce)');
 const duration=12000, dropEnd=1180, arrive=11220;
 const stages=[
  ['#education',1470],['#skills',2920],['#github',4400],['#projects',5880],
  ['#experience',7350],['[data-dragon-target]',8810],['h1',10240]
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
  html.classList.add('dragon-prep');
  const inherited=scene.getAnimations?.().find(a=>a.animationName==='dragon-prerender-overlay');
  const elapsed=first?Math.max(0,Number(inherited?.currentTime??0)):0;
  scene.classList.add('dragon-targeted','single-thread-intro');
  const actor=scene.querySelector('.dragon-actor'),figure=scene.querySelector('.web-flight'),thread=scene.querySelector('.web-thread');
  if(!actor||!figure||!thread){html.classList.remove('dragon-prep','dragon-manual');scene.remove();return;}
  const y0=scrollY,winH=innerHeight,winW=innerWidth,maxScroll=Math.max(0,html.scrollHeight-winH);
  const heroBox=hero.getBoundingClientRect(),heroY=heroBox.top+y0;
  const w=figure.offsetWidth||clamp(winW*.15,80,150),halfH=w*.76;
  const finalX=clamp(heroBox.left+heroBox.width*.60,w*.55,winW-w*.55);
  const dropX=clamp(winW>=940?heroBox.right+35:winW*.79,w*.55,winW-w*.57);
  const targets=stages.map(([selector,time])=>{
    const node=doc.querySelector(selector),head=anchorFor(node);
    if(!head)return null;
    const r=head.getBoundingClientRect();
    return {node,head,time,y:r.top+y0+r.height*.55,revealed:false};
  }).filter(Boolean);
  const endY=Math.max(heroY+65,(targets[0]?.y??html.scrollHeight-180)+Math.min(winH*.22,165));
  const lastY=heroY+heroBox.height*.45;
  const points=[{time:dropEnd,y:endY},...targets,{time:arrive,y:lastY}];
  for(const s of targets)s.node.classList.add('dragon-controlled','dragon-waiting');
  let frame=null,lastScroll=-1,closed=false;
  const goTop=()=>window.scrollTo({top:0,behavior:'instant'});
  const escape=e=>{if(e.key==='Escape')stop?.(true)};
  const manualScroll=e=>{if(e.type==='touchmove'||Math.abs(e.deltaY)>36)stop?.(false)};
  const skip=scene.querySelector('#dragon-skip');if(skip)skip.onclick=e=>{e.preventDefault();stop?.(true)};
  stop=returnTop=>{
   closed=true;if(frame!=null)cancelAnimationFrame(frame);
   for(const s of targets){s.node.classList.remove('dragon-controlled','dragon-waiting','dragon-revealed');s.head.classList.remove('dragon-lit');}
   html.classList.remove('dragon-prep','dragon-manual');scene.remove();stop=null;
   doc.removeEventListener('keydown',escape);window.removeEventListener('wheel',manualScroll);window.removeEventListener('touchmove',manualScroll);
   if(returnTop){goTop();if(manual)link.focus({preventScroll:true});}
  };
  doc.addEventListener('keydown',escape);window.addEventListener('wheel',manualScroll,{passive:true});window.addEventListener('touchmove',manualScroll,{passive:true});
  const started=performance.now()-elapsed;
  function draw(now){
    if(closed)return;
    const t=clamp(now-started,0,duration),fall=t<dropEnd;
    let worldY;
    if(fall)worldY=lerp(heroY+Math.min(100,winH*.14),endY,ease(t/dropEnd));
    else {
      const seg=points.findIndex(p=>p.time>=t);
      if(seg<=0)worldY=seg<0?lastY:endY;
      else {const [a,b]=[points[seg-1],points[seg]];worldY=lerp(a.y,b.y,ease((t-a.time)/(b.time-a.time)));}
    }
    const land=clamp((t-10400)/950,0,1);
    const guidance=fall?lerp(winH*.14,winH*.73,t/dropEnd):lerp(winH*.62,winH*.34,clamp((t-dropEnd)/(arrive-dropEnd),0,1));
    const requested=clamp(worldY-guidance,0,maxScroll)*(1-ease(land));
    if(Math.abs(requested-lastScroll)>1){window.scrollTo({top:requested,behavior:'instant'});lastScroll=requested;}
    const naturalY=clamp(worldY-scrollY,halfH*.65,winH-halfH*.45);
    const sx=fall?dropX:lerp(dropX,finalX,ease(land))+Math.sin((t-dropEnd)/640)*8*(1-land);
    const sy=lerp(naturalY,Math.max(halfH*.66,lastY-scrollY),ease(land));
    const tilt=fall?10:lerp(-12,178,ease(land))+Math.sin((t-dropEnd)/780)*8*(1-land);
    figure.style.transform='translate3d('+Math.round(sx-w*.5)+'px,'+Math.round(sy-halfH)+'px,0) rotate('+Math.round(tilt)+'deg)';
    actor.style.setProperty('--dragon-facing','1');
    figure.style.opacity=String(1-clamp((t-11200)/510,0,1));
    if(fall){thread.removeAttribute('d');thread.style.opacity='0';}
    else{
      const tailY=Math.max(sy,Math.min(endY-scrollY,winH+85));
      const handX=sx+w*.24,handY=sy-w*.51;
      const growth=clamp((t-dropEnd)/370,0,1);
      thread.style.opacity=String(growth*(1-clamp((t-11200)/600,0,1)));
      thread.setAttribute('d','M '+Math.round(dropX+w*.23)+' '+Math.round(tailY)+' Q '+Math.round(handX-13)+' '+Math.round((tailY+handY)*.5)+' '+Math.round(handX)+' '+Math.round(handY));
      for(const s of targets)if(!s.revealed&&t>=s.time){
        s.revealed=true;s.node.classList.remove('dragon-waiting');s.node.classList.add('dragon-revealed');s.head.classList.add('dragon-lit');
      }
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

