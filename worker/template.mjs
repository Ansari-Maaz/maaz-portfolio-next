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
 const columns=new Map(); let total=0, matched=0;
 for(const m of html.matchAll(/<td\b[^>]*>/gi)){
   const tag=m[0], date=tag.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1], id=tag.match(/\bid="(contribution-day-component-\d+-(\d+))"/);
   if(!date||!id)continue;
   const c=counts.get(id[1]), level=tag.match(/\bdata-level="(\d+)"/)?.[1];
   if(c===undefined&&level!=="0")throw new Error("Unknown contribution count");
   if(c!==undefined)matched++;
   const v=c??0,col=Number(id[2]);total+=v;
   if(!columns.has(col))columns.set(col,[]);
   columns.get(col).push({date,contributionCount:v});
 }
 if(columns.size<48||columns.size>54||matched<250)throw new Error("Unexpected calendar layout");
 const weeks=[...columns].sort(([a],[b])=>a-b).map(([,contributionDays])=>({contributionDays:contributionDays.sort((a,b)=>a.date.localeCompare(b.date))}));
 const months=[];let previous="";
 for(const {contributionDays} of weeks){const date=contributionDays[0].date;let month=date.slice(0,7);if(month!==previous){months.push({name:new Intl.DateTimeFormat("en",{month:"short",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"))});previous=month;}}
 const rawTotal=html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i)?.[1];
 return {weeks,months,totalContributions:rawTotal?Number(rawTotal.replace(/,/g,"")):total};
}
function asset(path, opts={}) {
 const item=Object.hasOwn(assets,path)&&assets[path]; if(!item)return null;
 const [type,packed,b64]=item;
 const headers={"content-type":type,"x-content-type-options":"nosniff","cache-control":path.startsWith("/_next/static/")?"private, max-age=31536000, immutable":"private, no-cache"};
 if(opts.head)return new Response(null,{headers,status:opts.status??200});
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)); const body=packed?new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")):bytes;
 return new Response(body,{headers,status:opts.status??200});
}
function parsePublicFeed(data) {
 const days=data.contributions;
 if(!Array.isArray(days)||days.length<350||days.length>380)throw new Error("Unexpected public feed");
 const seen=new Set(), weeks=[], months=[];
 let previous="", total=0;
 for(let i=0;i<days.length;i+=7){
   const contributionDays=days.slice(i,i+7).map(x=>{
     if(!x||typeof x.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||seen.has(x.date)||!Number.isSafeInteger(x.count)||x.count<0)throw new Error("Invalid calendar row");
     seen.add(x.date);total+=x.count;return {date:x.date,contributionCount:x.count};
   });
   const d=contributionDays[0].date, month=d.slice(0,7);
   if(month!==previous){months.push({name:new Intl.DateTimeFormat("en",{month:"short",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"))});previous=month}
   weeks.push({contributionDays});
 }
 const latest=days.at(-1).date;
 if(Date.now()-Date.parse(latest)>3*86_400_000)throw new Error("Stale public feed");
 return {weeks,months,totalContributions:Number.isSafeInteger(data.total?.lastYear)?data.total.lastYear:total};
}
async function updateCalendar() {
 try{
   const res=await fetch(githubProfile,{headers:{"Accept":"text/html","User-Agent":"Mozilla/5.0 (MaazPortfolioPreview)"},signal:AbortSignal.timeout(5500),redirect:"error"});
   if(!res.ok)throw new Error("GitHub HTTP "+res.status);
   const calendar=parseGitHubCalendar(await res.text());
   return {calendar,source:"public",provider:"github",fetchedAt:new Date().toISOString()};
 }catch(error){console.warn("Direct public GitHub calendar:",error instanceof Error?error.message:"unavailable");}
 // Fetch only Maaz's public contributions. No visitor data or GitHub token is sent.
 const res=await fetch("https://github-contributions-api.jogruber.de/v4/Ansari-Maaz?y=last",{headers:{"Accept":"application/json"},signal:AbortSignal.timeout(4500),redirect:"error"});
 if(!res.ok){console.warn("Public calendar feed HTTP",res.status);throw new Error("Public calendar unavailable");}
 return {calendar:parsePublicFeed(await res.json()),source:"public",provider:"public-feed",fetchedAt:new Date().toISOString()};
}
async function calendarResponse(url,ctx) {
 const cacheReq=new Request(url.origin+"/__cache/portfolio-github-calendar-v2");
 const cache=typeof caches!=="undefined"?caches.default:null;
 const hit=cache?await cache.match(cacheReq).catch(()=>null):null;
 if(hit)return Response.json(await hit.json(),{headers:noStore});
 if(lastGood&&Date.now()-Date.parse(lastGood.fetchedAt)<52_000)return Response.json(lastGood,{headers:noStore});
 try{
   if(!inFlight)inFlight=updateCalendar().then(value=>(lastGood=value)).finally(()=>{inFlight=null});
   const data=await inFlight;
   if(cache&&ctx.waitUntil)ctx.waitUntil(cache.put(cacheReq,Response.json(data,{headers:{"cache-control":"max-age=52"}})).catch(()=>{}));
   return Response.json(data,{headers:noStore});
 }catch{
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

