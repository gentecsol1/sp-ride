// For drive.html only. Uses the network first; after four seconds, or with no signal, it uses the copy saved on the phone.
const CACHE='drive-v1',FILES=['drive.html','drive-stops.enc','drive-stops.gz.enc','streets.json','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'].map(f=>new URL(f,self.registration.scope).href)
const plain=u=>u.split(/[?#]/)[0]
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(new Request(f,{cache:'no-cache'}))))))})
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const url=plain(e.request.url)
 if(e.request.method!=='GET'||!FILES.includes(url))return
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),saved=await cache.match(url)
  const live=fetch(e.request).then(async r=>{if(r.ok)await cache.put(url,r.clone());return r})
  e.waitUntil(live.catch(()=>{}))
  if(!saved)return live
  return Promise.race([live.then(r=>r.ok?r:saved).catch(()=>saved),new Promise(done=>setTimeout(done,4000,saved))])
 })())
})
