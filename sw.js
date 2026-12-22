/* Quiz di Geriatria: funziona anche senza rete.
   Con la rete prende sempre la versione piu recente; senza rete (o se e lenta) usa la copia salvata. */
const C="quiz-geriatria-v1",F="quiz-geriatria-font";
const FILES=["./","manifest.webmanifest","icon-180.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("quiz-geriatria-")&&x!==C&&x!==F).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function page(req){
  const c=await caches.open(C),old=await c.match("./");
  const net=fetch(req.url,{cache:"no-cache"}).then(async r=>{if(r.ok)await c.put("./",r.clone());return r});
  if(!old)return net;
  net.catch(()=>{});
  const slow=new Promise(r=>setTimeout(()=>r(old),4000));
  return Promise.race([net.then(r=>r.ok?r:old,()=>old),slow]);
}
async function font(req){
  const c=await caches.open(F),old=await c.match(req);if(old)return old;
  const r=await fetch(req);if(r.ok||r.type==="opaque")c.put(req,r.clone());return r;
}
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(e.request.mode==="navigate")e.respondWith(page(e.request));
  else if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(font(e.request));
  else if(u.origin===location.origin)e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
