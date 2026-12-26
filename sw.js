// Cache the whole game on the first visit. Always try for a fresh copy first.
const revision='586022e6290d',prefix='little-landing-'
const root=new URL('./',self.location.href).href
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(prefix+revision)
  await cache.addAll([root,root+'icon-192.png',root+'icon-512.png',root+'game.webmanifest'])
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const names=await caches.keys()
  await Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==prefix+revision).map(n=>caches.delete(n)))
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET'||!req.url.startsWith(root))return
  const path=req.url.split('?')[0]
  if(path!==root&&path!==root+'index.html'&&![root+'icon-192.png',root+'icon-512.png',root+'game.webmanifest'].includes(path))return
  event.respondWith((async()=>{
    const key=path===root+'index.html'?root:path
    const cache=await caches.open(prefix+revision)
    const tries=fetch(req,{cache:'no-cache'}).then(async res=>{
      if(res.ok){await cache.put(key,res.clone());return res}
      return (await cache.match(key))||res
    }).catch(()=>cache.match(key))
    const previous=await cache.match(key)
    if(!previous)return (await tries)||Response.error()
    return (await Promise.race([tries,new Promise(resolve=>setTimeout(()=>resolve(previous),3200))]))||previous
  })())
})
