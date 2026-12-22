// Asset map populated by the deterministic build. Keys are local paths only.
const assets = __PORTFOLIO_ASSETS__;
const githubProfile = "https://github.com/users/Ansari-Maaz/contributions";
const noStore = {"cache-control":"no-store","x-content-type-options":"nosniff"};
let lastGood = null;
let inFlight = null;
function parseGitHubCalendar(html) {
 const counts=new Map();
 for(const m of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+|No)\s+contributions?\b/gi)) {
   counts.set(m[1], m[2].toLowerCase()==="no"?0:Number(m[2].replace(/,/g,"")));
 }
 const columns=new Map(), seen=new Set(); let total=0, matched=0;
 for(const m of html.matchAll(/<td\b[^>]*>/gi)){
   const tag=m[0], date=tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1], id=tag.match(/\bid="(contribution-day-component-\d+-(\d+))"/);
   if(!date||!id)continue;
   const c=counts.get(id[1]), level=tag.match(/\bdata-level="(\d+)"/)?.[1];
   if(c===undefined||!Number.isSafeInteger(c)||c<0||!(/^[0-4]$/).test(level??'')||seen.has(date)||(c===0)!==(level==='0'))throw new Error("Invalid GitHub contribution cell");
   seen.add(date);
   if(c!==undefined)matched++;
   const v=c??0,col=Number(id[2]);total+=v;
   if(!columns.has(col))columns.set(col,[]);
   columns.get(col).push({date,contributionCount:v,level:Number(level)});
 }
 if(columns.size<52||columns.size>54||matched<365||matched>372)throw new Error("Unexpected calendar layout");
 const weeks=[...columns].sort(([a],[b])=>a-b).map(([,contributionDays])=>({contributionDays:contributionDays.sort((a,b)=>a.date.localeCompare(b.date))}));
 const months=[];let previous="";
 for(const {contributionDays} of weeks){const date=contributionDays[0].date;let month=date.slice(0,7);if(month!==previous){months.push({name:new Intl.DateTimeFormat("en",{month:"short",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"))});previous=month;}}
 const rawTotal=html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i)?.[1];
 const days=weeks.flatMap(w=>w.contributionDays);
 for(let i=1;i<days.length;i++)if(Date.parse(days[i].date)-Date.parse(days[i-1].date)!==86400000)throw new Error("Non-contiguous GitHub calendar");
 for(const w of weeks)if(w.contributionDays.some(d=>new Date(d.date+"T00:00:00Z").getUTCDay()!==new Date(w.contributionDays[0].date+"T00:00:00Z").getUTCDay()+w.contributionDays.indexOf(d)))throw new Error("Invalid GitHub week");
 if(rawTotal&&Number(rawTotal.replace(/,/g,""))!==total)throw new Error("GitHub total differs from daily cells");
 if(Date.now()-Date.parse(days.at(-1).date)>3*86400000)throw new Error("Stale GitHub calendar");
 return {weeks,months,totalContributions:total};
}
function asset(path, opts={}) {
 const item=Object.hasOwn(assets,path)&&assets[path]; if(!item)return null;
 const [type,packed,b64]=item;
 const headers={"content-type":type,"x-content-type-options":"nosniff","cache-control":path.startsWith("/_next/static/")?"private, max-age=31536000, immutable":"private, no-cache"};
 if(opts.head)return new Response(null,{headers,status:opts.status??200});
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)); const body=packed?new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")):bytes;
 return new Response(body,{headers,status:opts.status??200});
}
async function updateCalendar() {
 const res=await fetch(githubProfile,{headers:{"Accept":"text/html","User-Agent":"Mozilla/5.0 (MaazPortfolio)","Cache-Control":"no-cache"},signal:AbortSignal.timeout(10000),redirect:"error"});
 if(!res.ok)throw new Error("GitHub HTTP "+res.status);
 return {calendar:parseGitHubCalendar(await res.text()),source:"public",provider:"github",fetchedAt:new Date().toISOString()};
}
async function calendarResponse(url,ctx) {
 const cacheReq=new Request(url.origin+"/__cache/portfolio-github-calendar-v3");
 const cache=typeof caches!=="undefined"?caches.default:null;
 const hit=cache?await cache.match(cacheReq).catch(()=>null):null;
 if(hit)return Response.json(await hit.json(),{headers:noStore});
 if(lastGood&&Date.now()-Date.parse(lastGood.fetchedAt)<52_000)return Response.json(lastGood,{headers:noStore});
 try{
   if(!inFlight)inFlight=updateCalendar().then(value=>(lastGood=value)).finally(()=>{inFlight=null});
   const data=await inFlight;
   if(cache&&ctx.waitUntil)ctx.waitUntil(cache.put(cacheReq,Response.json(data,{headers:{"cache-control":"max-age=52"}})).catch(()=>{}));
   return Response.json(data,{headers:noStore});
 }catch(error){
   console.warn('GitHub calendar refresh failed:',error instanceof Error?error.message:'unavailable');
   if(lastGood)return Response.json({...lastGood,source:"snapshot"},{headers:noStore});
   const backup=asset("/data/github.json");
   if(backup)return Response.json(await backup.json(),{headers:noStore});
   return Response.json({error:"GitHub calendar is unavailable"},{status:503,headers:noStore});
 }
}
export {parseGitHubCalendar};
export default {
 async fetch(request,_env,ctx={}){
  const url=new URL(request.url);
  if(request.method!=="GET"&&request.method!=="HEAD")return new Response("Method not allowed",{status:405,headers:{Allow:"GET, HEAD"}});
  if(url.pathname==="/api/github-calendar"&&request.method==="GET")return calendarResponse(url,ctx);
  let path;
  try{path=decodeURIComponent(url.pathname)}catch{return new Response("Bad request",{status:400})}
  if(path==="/dragon-intro/replay.html")return Response.redirect(url.origin+"/spider-intro/replay.html",302);
  const options={head:request.method==="HEAD"};
  if(request.headers.get("RSC")==="1" && !path.endsWith(".txt")) {
   const p=path.endsWith("/")?path:path+"/";
   const response=asset(p+"index.txt",options);
   if(response)return new Response(response.body,{headers:{"content-type":"text/x-component","cache-control":"private, no-cache","vary":"RSC"}});
  }
  if(path==="/" && url.searchParams.get("intro")==="1")return asset("/spider-intro/replay.html",options);
  // Serve the castle at the existing banner URL even before, or without, client JavaScript.
  const exact=asset(path==="/banner-dark.jpg"?"/spider-intro/midtown-after-rain.webp":path,options);if(exact)return exact;
  const index=asset((path.endsWith("/")?path:path+"/")+"index.html",options);if(index)return index;
  return asset("/404/index.html",{...options,status:404})??new Response("Not found",{status:404});
 }
};

