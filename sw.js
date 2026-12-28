const files=["magnet-vi.js","studio-vi.js","games-vi.js","expedition.css","isle-vi.js","isle-friends.png","isle-gifts.png","isles-east.png","isles-west.png","islands.js","islands.css","route-vi.js","names-vi.js","profile.js","talk.js","viet.js","index.html","world.html","world.js","hands.js","hands.css","care.css","care.js","bath.png","chef.css","chef.js","kitchen.png","garden.js","garden.css","garden.png","greens.png","market.js","market.css","market.png","shelves.png","scene0.png","scene1.png","scene2.png","scene3.png","scene4.png","props.png","animals.png","toys.png","set0.png","set1.png","set2.png","set3.png","set4.png","set5.png","icon-180.png","icon-192.png","icon-512.png","app.webmanifest","install.js"]
const prefix='tho-bong-'+self.registration.scope
const version=prefix+'-12'
self.addEventListener("install",e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix+'-')&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return
 const path=url.pathname.slice(new URL(self.registration.scope).pathname.length)||'index.html'
 if(files.includes(path))e.respondWith(caches.open(version).then(async c=>(await c.match(path))||fetch(e.request)))
})

