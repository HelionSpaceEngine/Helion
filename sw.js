const edition="7c17eb78e1ad725d86fb9796cb9d7716f5c64a7bcd6a060d08b552751cc73902",assets={"assets/helion192-d43ba382b5b9411d.png":"d43ba382b5b9411d9c6f80f7970377743c79b96229917a0cb41413c65a6b49ea","assets/helion512-af4c1aaded837262.png":"af4c1aaded8372629332c671a219a2b5d5cb5db92be87952f3c88f2be5d51616","manifest.webmanifest":"44b57b21fe13f1f65b9efd45c0a9568e05882a3b1e160d1591872b501810dc3f","assets/stars0-4abc3511694ae275.bin":"4abc3511694ae27530602e55bf64b0d343c95b9464a255cbb75f30c3713d1f23","assets/stars12000000-e4e05ac4d976a7dc.bin":"e4e05ac4d976a7dcd389eee71203a3aa493d3ff7e5a90caed87573f66352db72","assets/stars24000000-5d2093ce48314b88.bin":"5d2093ce48314b888023253c63675ca9bda3696a73e52e2bb325444f94ffceb9","assets/importer-f1bdf715fb65a5bd.js":"f1bdf715fb65a5bd66415635ca6297184d8b4e628a6a398b3aefb154e6d5d2f5","assets/engine-ede84d4930b4e50b.js":"ede84d4930b4e50bc01907eddf7685b917d303e21cd5d0993b1b9706ff738d3d","assets/updates-6800051cd0bc87ca.js":"6800051cd0bc87ca502e44bdfac9d54fd171c108c0932cd920ca3f73e7ce136c","assets/earth-6202270f9e6d3c30.js":"6202270f9e6d3c300fe4f15e030077a85398612e7ca3b9d2de514faeedf33973","assets/archives-18cf6c9bd25fbf8f.js":"18cf6c9bd25fbf8f22a668a0f756f3fd135e60bf8ff5d73bae41def913b57fee","assets/sky-7699673df33bb5d9.js":"7699673df33bb5d9147e5f3da351a9968b48d807de98f1ea8494b09d2af0ec73","assets/theme-fff0428b59ebb6a5.css":"fff0428b59ebb6a57530890a20613394029ad3aa61ef2be9f14e2008f8e185b8","index.html":"8c8229e31de7d0fdeb3084dd841a2bbbb13e73e3d5f385c7ccee9362ad9f6907","updates/index.html":"c335c1a2363c50e7b5e53dd6357a225b0e9966c3f64302bf7341dfe1599aac1d"};
const prefix='helion:'+self.registration.scope+':',cacheID=prefix+edition;
const absolute=file=>new URL(file,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 let cache=await caches.open(cacheID);
 try{
 for(let [file,expected] of Object.entries(assets)){
  let url=absolute(file),response;
  if(file.startsWith('assets/'))response=await caches.match(url);
  if(!response)response=await fetch(url,{cache:'no-cache'});
  if(!response.ok)throw Error(file);
  let digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==expected)throw Error('Incomplete release '+file);
  await cache.put(url,response)
 }
 }catch(e){await caches.delete(cacheID);throw e}
})()));
self.addEventListener('message',e=>{if(e.data==='apply')self.skipWaiting()});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 let old=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==cacheID);
 for(let key of old.slice(0,-1))await caches.delete(key)
})()));
self.addEventListener('fetch',event=>{
 let req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 let file=u.pathname.slice(new URL(self.registration.scope).pathname.length);
 if(!file||file.endsWith('/'))file+='index.html';
 if(!Object.hasOwn(assets,file)&&!file.startsWith('assets/'))return;
 event.respondWith((async()=>{let url=absolute(file);return await (await caches.open(cacheID)).match(url)||await caches.match(url)||fetch(req)})())
});
