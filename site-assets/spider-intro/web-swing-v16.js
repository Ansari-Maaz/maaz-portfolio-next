(() => {
 const doc=document,html=doc.documentElement,media=matchMedia('(prefers-reduced-motion: reduce)');
 const stages=[['#education',80],['#skills',1780],['#github',3400],['#projects',5020],['#experience',6660],['[data-dragon-target]',8300],['h1',9840]];
 const duration=12000, contactDelay=485, flightMs=455;
 let cleanup=null,pristine=null;
 const banner=()=>doc.querySelector('img[src="/banner-dark.jpg"]')?.parentElement;
 function revealTarget(){
  const lead=[...doc.querySelectorAll('p')].find(p=>p.textContent.trim()==='I build data pipelines and APIs for financial data.');
  lead?.parentElement?.setAttribute('data-dragon-target','');
 }
 function makeReplay(){
  let link=doc.getElementById('dragon-replay');
  if(!link){link=doc.createElement('a');link.id='dragon-replay';link.className='dragon-replay-sticky';link.href='/spider-intro/replay.html';link.textContent='Replay intro';doc.body.append(link);}
  link.onclick=e=>{e.preventDefault();play(true)};
  return link;
 }
 function elementFor(selector){return doc.querySelector(selector)}
 function headingFor(node){return node?.matches('h1,h2,h3,p')?node:node?.querySelector('h2,h3,p')??node}
 function toSection(selector,instant=false){
  const target=headingFor(elementFor(selector));if(!target)return;
  const top=selector==='h1'?0:Math.max(0,target.getBoundingClientRect().top+scrollY-innerHeight*.35);
  window.scrollTo({top,behavior:instant||media.matches?'instant':'smooth'});
 }
 function textRect(target){
  try{const sample=doc.createRange();sample.selectNodeContents(target);const r=sample.getBoundingClientRect();if(r.width>0&&r.height>0)return r;}catch{}
  return target.getBoundingClientRect();
 }
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function play(manual,firstDocument=false){
  if(cleanup)cleanup(false);
  const h=banner();if(!h||(!manual&&media.matches)){html.classList.remove('dragon-prep');doc.getElementById('dragon-reveal')?.remove();return;}
  revealTarget();
  const link=makeReplay();
  let scene=(!manual||firstDocument)?doc.getElementById('dragon-reveal'):null;
  const existing=Boolean(scene);
  if(!scene&&pristine){scene=pristine.cloneNode(true);doc.body.append(scene);}
  if(!scene)return;
  if(manual){scene.classList.add('dragon-replay-active');html.classList.add('dragon-manual');}
  html.classList.add('dragon-prep');
  const inherited=scene.getAnimations?.().find(a=>a.animationName==='dragon-prerender-overlay');
  const elapsed=existing?Math.max(0,Number(inherited?.currentTime??0)):0;
  scene.classList.add('dragon-targeted');
  const flyer=scene.querySelector('.dragon-flight'), actor=flyer?.querySelector('.dragon-actor');
  const shot=scene.querySelector('.web-shot'),branches=scene.querySelector('.web-branches'),tether=scene.querySelector('.web-tether');
  if(!flyer||!actor||!shot||!branches||!tether){html.classList.remove('dragon-prep','dragon-manual');scene.remove();return;}
  const targets=stages.map(([sel,at])=>({sel,at,node:elementFor(sel)})).filter(s=>s.node).map(s=>({...s,heading:headingFor(s.node)}));
  for(const s of targets){
    s.node.classList.add('dragon-controlled');
    if(s.at+contactDelay<=elapsed)s.node.classList.add('dragon-revealed');else s.node.classList.add('dragon-waiting');
  }
  const width=()=>flyer.offsetWidth||clamp(innerWidth*.15,80,150);
  let pose={x:innerWidth*.44,y:innerHeight*.86,pitch:-18,face:1}, frame=null, trajectory=null;
  const aim=({heading,landing})=>{
    const w=width(),pad=w*.5+7;
    if(landing){const r=h.getBoundingClientRect();return {x:clamp(r.left+r.width*.62,pad,innerWidth-pad),y:clamp(r.top+r.height*.48,w*.62,innerHeight-w*.62),face:1,pitch:170};}
    const r=textRect(heading), tx=clamp(r.left+r.width*.52,28,innerWidth-28);
    const face=tx>=w*.92?1:-1;
    return {x:clamp(tx-face*w*.86,pad,innerWidth-pad),y:clamp(r.top+r.height*.5+w*.56,w*.80,innerHeight-w*.70),face,pitch:0};
  };
  function position(p){
    const w=width();
    flyer.style.transform='translate3d('+Math.round(p.x-w*.5)+'px,'+Math.round(p.y-w*.76)+'px,0) rotate('+p.pitch+'deg)';
    actor.style.setProperty('--dragon-facing',String(p.face));
    if(trajectory&&!trajectory.landing&&!shot.classList.contains('web-on')){
      const handX=p.x+p.face*w*.28,handY=p.y-w*.56;
      const peg=trajectory.anchor;
      tether.setAttribute('d','M '+peg+' -8 Q '+(peg+p.face*35)+' '+Math.round(handY*.47)+' '+handX+' '+handY);
    }else tether.removeAttribute('d');
  }
  function tick(now){
    if(trajectory){
      const aimNow=aim(trajectory), progress=clamp((now-trajectory.begin)/flightMs,0,1), f=ease(progress), arch=Math.sin(Math.PI*progress);
      pose={x:trajectory.from.x+(aimNow.x-trajectory.from.x)*f+trajectory.bend*arch,
            y:trajectory.from.y+(aimNow.y-trajectory.from.y)*f-Math.min(innerHeight*.13,88)*arch,
            face:aimNow.face,pitch:aimNow.pitch-arch*18};
      if(trajectory.landing&&progress>.78)flyer.style.opacity=String(1-(progress-.78)/.22);
    }
    position(pose);
    frame=requestAnimationFrame(tick);
  }
  function curve(stage,index){
    shot.classList.remove('web-on');branches.classList.remove('web-on');
    trajectory={...stage,begin:performance.now(),from:{...pose},anchor:clamp(pose.x+(index%2===0?68:-68),18,innerWidth-18),bend:(index%2===0?1:-1)*Math.min(110,innerWidth*.14)};
  }
  function ignite(s){
    if(trajectory?.node!==s.node||!s.heading.isConnected)return;
    const rect=textRect(s.heading);
    if(rect.bottom<=0||rect.top>=innerHeight){s.node.classList.remove('dragon-waiting');s.node.classList.add('dragon-revealed');return;}
    s.node.classList.remove('dragon-waiting');s.node.classList.add('dragon-revealed');
    s.heading.classList.remove('dragon-lit');shot.classList.remove('web-on');branches.classList.remove('web-on');
    const targetX=clamp(rect.left+rect.width*.52,24,innerWidth-24),targetY=rect.top+rect.height*.5;
    const w=width(), x=pose.x+pose.face*w*.28,y=pose.y-w*.56;
    const bend=(targetX-x)*.48;
    shot.setAttribute('d','M '+x+' '+y+' Q '+(x+bend)+' '+(Math.min(y,targetY)-10)+' '+targetX+' '+targetY);
    const path=[];
    for(let k=0;k<7;k++){const t=k*Math.PI*2/7,dx=Math.cos(t)*19,dy=Math.sin(t)*13;path.push('M '+targetX+' '+targetY+' Q '+(targetX+dx*.6)+' '+(targetY+dy*.4-2)+' '+(targetX+dx)+' '+(targetY+dy));}
    branches.setAttribute('d',path.join(' '));void shot.getBoundingClientRect();
    s.heading.classList.add('dragon-lit');shot.classList.add('web-on');branches.classList.add('web-on');
    timers.push(setTimeout(()=>{shot.classList.remove('web-on');branches.classList.remove('web-on');s.heading.classList.remove('dragon-lit')},770));
  }
  const timers=[],skip=scene.querySelector('#dragon-skip');
  const escape=e=>{if(e.key==='Escape')cleanup?.(true)};
  const manualScroll=e=>{if(e.type==='touchmove'||Math.abs(e.deltaY)>36)cleanup?.(false)};
  cleanup=returnTop=>{
    timers.forEach(clearTimeout);if(frame!=null)cancelAnimationFrame(frame);
    for(const s of targets){s.node.classList.remove('dragon-controlled','dragon-waiting','dragon-revealed');s.heading.classList.remove('dragon-lit');}
    html.classList.remove('dragon-prep','dragon-manual');
    doc.removeEventListener('keydown',escape);window.removeEventListener('wheel',manualScroll);window.removeEventListener('touchmove',manualScroll);
    scene.remove();cleanup=null;
    if(returnTop){toSection('h1',true);if(manual)link.focus({preventScroll:true});}
  };
  if(elapsed>=duration){cleanup(false);return;}
  if(skip)skip.onclick=e=>{e.preventDefault();cleanup?.(true)};
  doc.addEventListener('keydown',escape);window.addEventListener('wheel',manualScroll,{passive:true});window.addEventListener('touchmove',manualScroll,{passive:true});
  const open=targets.filter(t=>t.at<=elapsed).at(-1)??targets[0];
  if(open)toSection(open.sel,true);
  position(pose);frame=requestAnimationFrame(tick);
  targets.forEach((s,i)=>{
    if(s.at+contactDelay<=elapsed)return;
    timers.push(setTimeout(()=>{toSection(s.sel);curve(s,i)},Math.max(0,s.at-elapsed)));
    timers.push(setTimeout(()=>ignite(s),Math.max(0,s.at+contactDelay-elapsed)));
  });
  timers.push(setTimeout(()=>{window.scrollTo({top:0,behavior:media.matches?'instant':'smooth'});curve({landing:true},7)},Math.max(0,11200-elapsed)));
  timers.push(setTimeout(()=>cleanup?.(false),duration-elapsed));
 }
 function boot(){
  const overlay=doc.getElementById('dragon-reveal');
  if(overlay)pristine=overlay.cloneNode(true);
  makeReplay();revealTarget();clearTimeout(window.dragonGuardTimer);
  play(location.pathname==='/spider-intro/replay.html',true);
  window.addEventListener('pageshow',e=>{if(e.persisted)play(false)});
  media.addEventListener('change',e=>{if(e.matches)cleanup?.(false)});
 }
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

