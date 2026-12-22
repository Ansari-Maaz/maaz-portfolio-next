(() => {
  const doc=document, html=doc.documentElement, media=matchMedia('(prefers-reduced-motion: reduce)');
  const duration=12000;
  const stages=[
    ['#education',250],['#skills',1820],['#github',3410],['#projects',5020],
    ['#experience',6660],['[data-dragon-target]',8300],['h1',9880]
  ];
  let cleanup=null, pristine=null;
  const banner=()=>doc.querySelector('img[src="/banner-dark.jpg"]')?.parentElement;
  function revealTarget(){
    const lead=[...doc.querySelectorAll('p')].find(p=>p.textContent.trim()==='I build data pipelines and APIs for financial data.');
    lead?.parentElement?.setAttribute('data-dragon-target','');
  }
  function makeReplay(){
    let link=doc.getElementById('dragon-replay');
    if(!link){
      link=doc.createElement('a');link.id='dragon-replay';link.className='dragon-replay-sticky';
      link.href='/dragon-intro/replay.html';link.textContent='Replay dragon intro';
      doc.body.append(link);
    }
    link.onclick=(event)=>{event.preventDefault();play(true);};
    return link;
  }
  function toSection(selector,instant=false){
    const node=doc.querySelector(selector);if(!node)return;
    const top=selector==='h1'?0:Math.max(0,node.getBoundingClientRect().top+scrollY-innerHeight*.27);
    window.scrollTo({top,behavior:instant||media.matches?'instant':'smooth'});
  }
  function play(manual,firstDocument=false){
    if(cleanup)cleanup(false);
    const h=banner();if(!h||(!manual&&media.matches)){html.classList.remove('dragon-prep');doc.getElementById('dragon-reveal')?.remove();return;}
    revealTarget();
    const link=makeReplay();
    let scene=(!manual||firstDocument)?doc.getElementById('dragon-reveal'):null;
    const isFirst=!!scene;
    if(!scene&&pristine){scene=pristine.cloneNode(true);doc.body.append(scene);}
    if(!scene)return;
    if(manual)scene.classList.add('dragon-replay-active');
    html.classList.add('dragon-prep');
    if(manual){html.classList.add('dragon-manual');}
    const r=h.getBoundingClientRect();
    scene.style.setProperty('--dragon-dock-left',(r.left+r.width*.72)+'px');
    scene.style.setProperty('--dragon-dock-top',Math.max(44,r.top+scrollY+r.height*.57)+'px');
    const orig=scene.getAnimations?.().find(a=>a.animationName==='dragon-prerender-overlay');
    const elapsed=isFirst?Math.max(0,Number(orig?.currentTime??0)):0;
    const timers=[];
    const skip=scene.querySelector('#dragon-skip');
    const ignore=e=>{if(e.key==='Escape')cleanup?.(true);};
    const manualScroll=e=>{if(e.type==='touchmove'||Math.abs(e.deltaY)>36)cleanup?.(false);};
    cleanup=(returnTop)=>{
      for(const t of timers)clearTimeout(t);
      html.classList.remove('dragon-prep','dragon-manual');
      doc.removeEventListener('keydown',ignore);
      window.removeEventListener('wheel',manualScroll);
      window.removeEventListener('touchmove',manualScroll);
      scene.remove();cleanup=null;
      if(returnTop){toSection('h1',true);if(manual)link.focus({preventScroll:true});}
    };
    if(skip)skip.onclick=e=>{e.preventDefault();cleanup?.(true);};
    doc.addEventListener('keydown',ignore);
    window.addEventListener('wheel',manualScroll,{passive:true});
    window.addEventListener('touchmove',manualScroll,{passive:true});
    if(elapsed>=duration){cleanup(false);return;}
    const previous=stages.filter(([,ms])=>ms<=elapsed).at(-1);
    toSection(previous?.[0]??'#education',true);
    for(const [selector,ms] of stages)if(ms>elapsed)timers.push(setTimeout(()=>toSection(selector),ms-elapsed));
    timers.push(setTimeout(()=>cleanup?.(false),duration-elapsed));
  }
  function boot(){
    const overlay=doc.getElementById('dragon-reveal');
    if(overlay)pristine=overlay.cloneNode(true);
    const explicit=location.pathname==='/dragon-intro/replay.html';
    makeReplay();revealTarget();
    // A new document (including a refresh) always starts the opening shot.
    clearTimeout(window.dragonGuardTimer);
    play(explicit,true);
    window.addEventListener('pageshow',e=>{if(e.persisted)play(false);});
    media.addEventListener('change',e=>{if(e.matches)cleanup?.(false);});
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

