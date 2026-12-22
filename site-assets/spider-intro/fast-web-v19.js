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
  const actor=scene.querySelector('.dragon-actor'),figure=scene.querySelector('.web-flight'),thread=scene.querySelector('.web-thread'),fade=scene.querySelector('#web-tail-fade');
  if(!actor||!figure||!thread){html.classList.remove('dragon-prep','dragon-manual');scene.remove();return;}
  const y0=scrollY,winH=innerHeight,winW=innerWidth,maxScroll=Math.max(0,html.scrollHeight-winH);
  const heroBox=hero.getBoundingClientRect(),heroY=heroBox.top+y0;
  const w=figure.offsetWidth||clamp(winW*.15,80,150),halfH=w*.76;
  const anchorX=clamp(heroBox.left+heroBox.width*.54,14,winW-w-12);
  const targets=stages.map(([selector,time])=>{
    const node=doc.querySelector(selector),head=anchorFor(node);
    if(!head)return null;
    const r=head.getBoundingClientRect();
    return {node,head,time,y:r.top+y0+r.height*.55,revealed:false};
  }).filter(Boolean);
  const endY=Math.max(heroY+65,(targets[0]?.y??html.scrollHeight-180)+Math.min(winH*.22,165));
  const lastY=heroY+heroBox.height*.45;
  const cameraBottom=clamp(endY-winH*.65,0,maxScroll);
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
    const climb=clamp((t-dropEnd)/(arrive-dropEnd),0,1);
    const falling=clamp(t/dropEnd,0,1);
    const worldY=fall?lerp(heroY+Math.min(100,winH*.14),endY,ease(falling)):lerp(endY,lastY,climb);
    // Linear travel and camera motion; headings don't interrupt the climb.
    const requested=fall?cameraBottom*ease(falling):lerp(cameraBottom,0,climb);
    if(Math.abs(requested-lastScroll)>1){window.scrollTo({top:requested,behavior:'instant'});lastScroll=requested;}
    const sy=clamp(worldY-scrollY,halfH*.66,winH-halfH*.45);
    // Fixed top and a taper at his feet: no visible trailing web.
    const ropeX=Math.round(anchorX),ropeTop=heroY-scrollY,fullBottom=endY-scrollY;
    const atFeet=Math.max(ropeTop+2,Math.min(fullBottom,sy-halfH+31));
    const ropeBottom=fall?fullBottom:lerp(fullBottom,atFeet,ease(clamp((t-dropEnd)/175,0,1)));
    thread.setAttribute('d','M '+ropeX+' '+Math.round(ropeTop)+' L '+ropeX+' '+Math.round(ropeBottom));
    if(fade){fade.setAttribute('y1',String(Math.max(ropeTop,ropeBottom-45)));fade.setAttribute('y2',String(ropeBottom+1));}
    thread.style.opacity=String(.96*(1-clamp((t-7600)/290,0,1)));
    figure.style.transform='translate3d('+Math.round(anchorX-3)+'px,'+Math.round(sy-halfH)+'px,0) rotate(180deg)';
    actor.style.setProperty('--dragon-facing','-1');
    figure.style.opacity=String(1-clamp((t-7545)/300,0,1));
    if(!fall){
      for(const s of targets)if(!s.revealed&&(worldY<=s.y||t>=arrive)){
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

