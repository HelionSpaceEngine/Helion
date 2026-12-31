const edition="3a6d82600da4f263544f90b6f4d43b0b81ffb16bf83b0cfe66240cdc6cf9aebf",assets={"manifest.webmanifest":"c6b348e15c94203e709bc78420f3cdb9ec00b0e4dcf029949e83c67fdb91c614","assets/stars0-4abc3511694ae275.bin":"4abc3511694ae27530602e55bf64b0d343c95b9464a255cbb75f30c3713d1f23","assets/stars12000000-e4e05ac4d976a7dc.bin":"e4e05ac4d976a7dcd389eee71203a3aa493d3ff7e5a90caed87573f66352db72","assets/stars24000000-5d2093ce48314b88.bin":"5d2093ce48314b888023253c63675ca9bda3696a73e52e2bb325444f94ffceb9","assets/importer-f1bdf715fb65a5bd.js":"f1bdf715fb65a5bd66415635ca6297184d8b4e628a6a398b3aefb154e6d5d2f5","assets/earth-6202270f9e6d3c30.js":"6202270f9e6d3c300fe4f15e030077a85398612e7ca3b9d2de514faeedf33973","assets/archives-18cf6c9bd25fbf8f.js":"18cf6c9bd25fbf8f22a668a0f756f3fd135e60bf8ff5d73bae41def913b57fee","assets/sky-7699673df33bb5d9.js":"7699673df33bb5d9147e5f3da351a9968b48d807de98f1ea8494b09d2af0ec73","assets/theme-fff0428b59ebb6a5.css":"fff0428b59ebb6a57530890a20613394029ad3aa61ef2be9f14e2008f8e185b8","index.html":"dbcd82139a01d2ba9b5bafb3c65a05dd48097a942b384f7ff8b1d060ab5114c3","updates/index.html":"17393b0685034f24f5de9325972fa3d6f964fb3946ce018b9a4032bd4493493a","assets/glade6-1-07e155fd63e1b4f3.json":"07e155fd63e1b4f36d6b7c1a8cd1aa40483e02b0f8da58eab4b6212b5bad03fd","assets/glade6-4-13506b98a433ddde.json":"13506b98a433ddde0db561a8b0c32f5c5f225599916ff36903b7640405940204","assets/glade6-5-8e7d915e0e9e432c.json":"8e7d915e0e9e432c8d2d47391cd33e769700383c07a5bd329a9737b238db9f87","assets/glade6-6-e2e8c37c661640cc.json":"e2e8c37c661640cc22b1d25145a8b6f2ea148c9bd5d0dede5df69a2670b168ef","assets/glade6-7-58f0a43dbe02943a.json":"58f0a43dbe02943ad5bbdd1840ab373f163080055e2d456f29135d1d3a735553","assets/glade6-8-10c264ccb95ac0a7.json":"10c264ccb95ac0a707349fb1de4417637132dfc5716620d2ace82ab1754fc5f1","assets/glade6-10-c7bea828144c39f0.json":"c7bea828144c39f09fed0d5d7710d7913f08b6b9cc9ce11709f3b21c37f96747","assets/glade6-11-ede67580f6f4f2cd.json":"ede67580f6f4f2cdbc1b33f4b97d6be585e3e0426e604a43aabf39f53083023a","assets/touch6-5b9561a5d25fb011.css":"5b9561a5d25fb011d5ed6fc858e31baf7214ac0edd2250ffaa7b6773f48b2263","cosmic-time.html":"619958ac8de6d7e4d3191a7522b366c88f88ef91ef33c18ead864de895b4964a","assets/cosmic-time.js":"22d09d9e9bd8dd41bfad8026d5d8a49b8aca0c6baff25b22809c93d141e8591f","README.md":"473f82e62b2b2b2ddab112e22c0c1f72a34ae394216044f483ff68e4ebdef598","assets/sdss6-0-635da53575fd655c.json":"635da53575fd655c551d5ff5e3b9815af67eb435493cf26bf4c1945db8c1ec70","assets/sdss6-1-406df3d5d56add33.json":"406df3d5d56add33b35e4d8e5783f6da8c3645ff04df0599d11abaa395511078","assets/sdss6-2-21a6c66322581ae7.json":"21a6c66322581ae771270f54bea6ece3a7087711bd92555b4a57af1a093a70bc","assets/sdss6-3-eb69cb155fab323c.json":"eb69cb155fab323ca28c028003d9a8dedb76cf82305f7cde4243e582197a569e","assets/engine7.js":"d0d89e6a6fe465c1c19a219417d5382bf86ebef250cc5f388e88a33e8c3920e7","assets/atlas7.js":"50b64330d5a833246f4b6becbeb62b8ef0dabf2a577457cfae8ab7340b1ad7c1","assets/updates7.js":"5ab9f512ee6edca424b2b3e94ba44069556fdc9a8286f6760ea0fd40b856a6d5","assets/horizon-180.png":"50993441f2ad54ff575428f6c718f754045ad0316d611e41e7970fc853678ded","assets/horizon-192.png":"fdefdf2a8c071754191044c157b5d00db2bded0ad4e87855001c0ba0e71dee53","assets/horizon-512.png":"a8aa5516fb7d12c0bff145f50771db2f55687fa5a5c6a4ec24c5ab32f46e3e99"};

const prefix='helion:'+self.registration.scope+':',cacheID=prefix+edition;
const absolute=file=>new URL(file,self.registration.scope).href;
const optional=file=>file.endsWith('.bin')||/assets\/(glade6-|sdss6-)/.test(file)||file==='README.md';
const required=Object.keys(assets).filter(f=>!optional(f));
const all=Object.keys(assets).filter(f=>f!=='README.md');
let warming=null;
async function valid(response,expected){
 if(!response||!response.ok||response.status===206)return false;
 try{
  let digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')===expected
 }catch{return false}
}
async function ensure(file){
 let url=absolute(file),cache=await caches.open(cacheID),res=await cache.match(url);
 if(res&&await valid(res,assets[file]))return res;
 if(file.startsWith('assets/')){res=await caches.match(url);if(res&&await valid(res,assets[file])){await cache.put(url,res.clone());return res}}
 res=await fetch(url,{cache:'no-store'});
 if(!await valid(res,assets[file]))throw Error('Download failed '+file);
 await cache.put(url,res.clone());return res
}
async function tell(data){for(let client of await self.clients.matchAll({includeUncontrolled:true,type:'window'}))client.postMessage(data)}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 try{for(let f of required)await ensure(f)}
 catch(err){await caches.delete(cacheID);throw err}
})()));
self.addEventListener('message',e=>{
 if(e.data==='apply')self.skipWaiting();
 if(e.data==='warm'){
  if(!warming)warming=(async()=>{
   let done=0;
   try{
    for(let f of all){
     let c=await caches.open(cacheID);
     if(!await c.match(absolute(f))){await ensure(f)}
     done++;await tell({type:'cache-progress',done,total:all.length})
    }
    await tell({type:'cache-complete'})
   }catch{await tell({type:'cache-failed'})}
  })().finally(()=>warming=null);
  e.waitUntil(warming)
 }
});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 let req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
 let file=u.pathname.slice(new URL(self.registration.scope).pathname.length);
 if(!file||file.endsWith('/'))file+='index.html';
 if(!Object.hasOwn(assets,file)||file==='README.md')return;
 e.respondWith((async()=>{
  let cache=await caches.open(cacheID),cached=await cache.match(absolute(file));
  if(cached)return cached;
  try{return await ensure(file)}catch{return fetch(req)}
 })())
});
