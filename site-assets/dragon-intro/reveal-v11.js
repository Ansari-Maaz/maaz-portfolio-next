(() => {
  const doc=document, html=doc.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let finish=null, held=null;
  const flag=location.pathname==='/dragon-intro/replay.html'?'1':new URLSearchParams(location.search).get('intro');
  const forced=flag==='1';
  const wyvern=(flight)=>`<svg class="${flight?'dragon-flight':'dragon-roost'}" viewBox="0 0 170 105" aria-hidden="true" focusable="false">
    <g stroke="#250e14" stroke-width="2.1" stroke-linejoin="round">
      <path class="dragon-wing" d="M82 48 60 16 30 6 38 23 13 18 27 31 8 36 32 43 21 57 45 55 54 69 74 65 98 59 127 20 114 24 113 13 105 27 91 32z" fill="#793830"/>
      <path d="M99 52q-16 14-34 10-12-3-28-9-13 0-22 13 11-3 24 0 29 14 48 9 13-3 24-15l14-6 18 1 10-7-4-4-14-2-4-6-8 2-7-9 1 13-13 9z" fill="#b5613d"/>
      <path d="M54 65Q40 65 29 72 16 81 5 74l4 9q15 5 29-7l26-4M89 72l9 13 13-3 5 3m-9-20 11 11 9-3 5 4" fill="none" stroke="#d29250"/>
      <path d="M80 55 68 45 58 23M71 54 47 38 28 37m16 15 12-9" fill="none" stroke="#c37653" opacity=".8"/>
      <path d="M124 37 132 27l-1 13m-17 4 5-8 3 8" fill="#d79c59"/>
      <circle cx="137" cy="44" r="1.8" fill="#fff7b0" stroke="none"/>
    </g>
    ${flight?'<g class="dragon-fire"><path d="M148 50Q161 34 176 40T203 35L197 44Q219 37 238 43L223 48 245 56Q217 64 200 59L211 69Q188 71 175 60L164 62Z" fill="#e84915"/><path d="M149 50Q168 41 182 46 193 53 216 47L204 53 224 55Q194 64 181 56L168 57Z" fill="#ff982f"/><path d="M149 50 174 46 199 53 176 54 188 57 168 55Z" fill="#fff0a3"/><g fill="#ffb953"><circle cx="215" cy="40" r="2"/><circle cx="238" cy="64" r="1.9"/><circle cx="226" cy="32" r="1.4"/></g></g>':''}
  </svg>`;

  function header() { return doc.querySelector('img[src="/banner-dark.jpg"]')?.parentElement; }
  function mount() {
    const h=header(); if(!h||h.querySelector('#dragon-replay'))return;
    const replay=doc.createElement('button');
    replay.type='button';replay.id='dragon-replay';replay.textContent='Replay intro';
    replay.disabled=false;
    replay.addEventListener('click',()=>start(false));
    h.append(replay);
    const headerText=doc.querySelector('h1');
    const lead=[...doc.querySelectorAll('p')].find(p=>p.textContent.trim()==='I build data pipelines and APIs for financial data.');
    if(lead&&headerText)lead.parentElement.setAttribute('data-dragon-target','');
  }
  function start(auto) {
    const h=header();
    if(!h||(auto&&!forced&&reduce.matches)||finish){html.classList.remove('dragon-prep');return;}
    mount();
    html.classList.add('dragon-prep');
    const pre=doc.getElementById('dragon-reveal');
    const scene=pre??doc.createElement('div');
    scene.id='dragon-reveal';
    scene.className=(forced||!auto)?'dragon-replay-active':'';
    const r=h.getBoundingClientRect();
    scene.style.setProperty('--dragon-dock-left',(r.left+r.width*.72)+'px');
    scene.style.setProperty('--dragon-dock-top',Math.max(44,r.top+scrollY+r.height*.57)+'px');
    scene.innerHTML=wyvern(true);
    const skip=doc.createElement('button');
    skip.type='button';skip.id='dragon-skip';skip.textContent='Skip intro';
    scene.append(skip);
    const timerIds=[];
    const stages=[
      ['Education & Certifications','#education',250],
      ['Skills & Technologies','#skills',1820],
      ['GitHub Activity','#github',3410],
      ['Projects','#projects',5020],
      ['Experience','#experience',6660],
      ['About','[data-dragon-target]',8300],
      ['Maaz Ansari','h1',9880],
    ];
    function visit(selector,instant=false) {
      const section=doc.querySelector(selector); if(!section)return;
      const top=selector==='h1'?0:Math.max(0,section.getBoundingClientRect().top+scrollY-innerHeight*.26);
      window.scrollTo({top,behavior:instant?'instant':'smooth'});
    }
    visit('#education',true);
    const tailFlame=scene.querySelector('.dragon-fire');
    for(const [label,selector,time] of stages){
      timerIds.push(setTimeout(()=>{
        visit(selector);
        scene.querySelector('.dragon-word')?.remove();
        const word=doc.createElement('span');word.className='dragon-word';word.textContent=label;word.setAttribute('aria-hidden','true');scene.append(word);
        if(tailFlame){
          tailFlame.classList.remove('dragon-burst');
          tailFlame.getBoundingClientRect();
          tailFlame.classList.add('dragon-burst');
        }
      },time));
    }
    held=doc.activeElement;
    const escape=e=>{if(e.key==='Escape')finish?.(true);};
    const manual=()=>finish?.(false);
    finish=(restore=false)=>{
      for(const timer of timerIds)clearTimeout(timer);
      html.classList.remove('dragon-prep');
      scene.remove();
      doc.removeEventListener('keydown',escape);
      window.removeEventListener('wheel',manual);
      window.removeEventListener('touchmove',manual);
      finish=null;
      if(restore){window.scrollTo({top:0,behavior:'instant'});(held?.closest?.('#dragon-replay')??doc.getElementById('dragon-replay'))?.focus?.({preventScroll:true});}
    };
    skip.onclick=()=>finish?.(true);
    doc.addEventListener('keydown',escape);
    window.addEventListener('wheel',manual,{passive:true});
    window.addEventListener('touchmove',manual,{passive:true});
    doc.body.append(scene);
    timerIds.push(setTimeout(()=>finish?.(false),12000));
    if(!auto)skip.focus({preventScroll:true});
  }
  function boot(){
    if(!header()){html.classList.remove('dragon-prep');return}
    mount();
    let repeat=false; try{repeat=sessionStorage.getItem('maaz-dragon-intro-v2')==='done';sessionStorage.setItem('maaz-dragon-intro-v2','done')}catch{}
    if(forced||(flag!=='0'&&!repeat&&!reduce.matches&&!location.hash&&!window.dragonDeepLink))start(true);else html.classList.remove('dragon-prep');
    reduce.addEventListener('change',()=>{if(reduce.matches)finish?.(false);});
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();

