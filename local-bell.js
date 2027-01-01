/* Only this game's responses, under its own GitHub Pages scope. */
const ROOT=self.registration.scope,KEY='twin-hours-dawn-bell-03';
const MEDIA=['plant-b2.webp','dawn-b2.webp','brass-b2.webp','rail-b2.webp','dial-b2.webp','theme.mp3','fx-b2.json'];
const allowed=new Set(MEDIA.map(s=>new URL(s,ROOT).href));
function documentPath(url){const u=new URL(url);u.search='';return u.href===ROOT||u.href===ROOT+'index.html'}
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(KEY);
 try{
 const tabs=await clients.matchAll({type:'window',includeUncontrolled:true});
 const active=tabs.find(w=>documentPath(w.url));
 const resp=await fetch(active?active.url:ROOT,{cache:'reload'});
 if(resp.ok&&resp.type==='basic'&&(resp.headers.get('content-type')||'').includes('text/html'))await cache.put(ROOT,resp);
 }catch{}
 await self.skipWaiting()
})()));
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('twin-hours-dawn-bell-')&&key!==KEY)await caches.delete(key);
 await clients.claim()
})()));
self.addEventListener('fetch',ev=>{
 const req=ev.request;
 if(req.method!=='GET'||req.headers.has('range'))return;
 const doc=req.mode==='navigate'&&documentPath(req.url);
 if(!doc&&!allowed.has(req.url))return;
 const key=doc?ROOT:req.url;
 const record=caches.open(KEY);
 const update=async cache=>{
  const response=await fetch(req);
  if(response.status===200&&response.type==='basic'&&(!doc||(response.headers.get('content-type')||'').includes('text/html')))await cache.put(key,response.clone()).catch(()=>{});
  return response;
 };
 const lookup=record.then(c=>c.match(key));
 const fresh=doc&&new URL(req.url).searchParams.has('v');
 const network=Promise.all([record,lookup]).then(([cache,hit])=>(doc||!hit)?update(cache):null);
 ev.waitUntil(network.then(()=>{},()=>{}));
 ev.respondWith(fresh?network.catch(()=>lookup):lookup.then(hit=>hit||network))
})
