const CACHE='icd-forensic-v2-branding-20261222';
const ASSETS=['./manifest.webmanifest','./icon.svg','./app.1.txt','./app.2.txt','./app.3.txt','./app.4.txt'];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE)
      .then(cache=>cache.addAll(ASSETS))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET') return;

  const req=event.request;
  const url=new URL(req.url);
  const isNavigation=req.mode==='navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/icd10-icd11-forensic/');

  if(isNavigation){
    event.respondWith(
      fetch(req,{cache:'no-store'})
        .then(resp=>resp)
        .catch(()=>caches.match('./index.html').then(r=>r || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached=>{
      const network=fetch(req).then(resp=>{
        if(resp && resp.ok){
          const copy=resp.clone();
          caches.open(CACHE).then(cache=>cache.put(req,copy));
        }
        return resp;
      });
      return cached || network;
    })
  );
});