const C='goalz',L=['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js','https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png']),...L.map(u=>c.add(new Request(u,{mode:'no-cors'})).catch(()=>0))])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;const same=new URL(q.url).origin==location.origin;
e.respondWith(caches.open(C).then(c=>c.match(q,{ignoreSearch:true}).then(m=>{if(m&&!same)return m;const f=fetch(q).then(r=>{if(r.ok||r.type=='opaque')c.put(q,r.clone());return r}).catch(()=>m);return m||f})))});
