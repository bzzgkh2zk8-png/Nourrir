const V="mep-v13";
const FILES=["./","index.html","data.js","extra.js","visuals.js","enc.js","gen.js","fiches.js","monde.js","sport.js","archeo.js","search.js","arch_src.js","arch1.js","arch2.js","arch3.js","arch4.js","arch_subs.js","quiz.js","nut.js","sportn.js","kids.js","pets.js","appareils.js","features.js","sante.js","sante_ui.js","themes.js","app.js","install.js","alim.json","alim_extra.json","wiki.json","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin&&!/fonts\.(googleapis|gstatic)\.com/.test(u.host))return; // API Wikipédia etc. : réseau direct
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
