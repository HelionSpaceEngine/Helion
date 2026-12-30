const edition="256f3b5ffc326e13f619c5fd70f710800682a18cb3749f37cbd30a8f2e46207c",assets={"assets/helion192-d43ba382b5b9411d.png":"d43ba382b5b9411d9c6f80f7970377743c79b96229917a0cb41413c65a6b49ea","assets/helion512-af4c1aaded837262.png":"af4c1aaded8372629332c671a219a2b5d5cb5db92be87952f3c88f2be5d51616","manifest.webmanifest":"44b57b21fe13f1f65b9efd45c0a9568e05882a3b1e160d1591872b501810dc3f","assets/stars0-4abc3511694ae275.bin":"4abc3511694ae27530602e55bf64b0d343c95b9464a255cbb75f30c3713d1f23","assets/stars12000000-e4e05ac4d976a7dc.bin":"e4e05ac4d976a7dcd389eee71203a3aa493d3ff7e5a90caed87573f66352db72","assets/stars24000000-5d2093ce48314b88.bin":"5d2093ce48314b888023253c63675ca9bda3696a73e52e2bb325444f94ffceb9","assets/importer-f1bdf715fb65a5bd.js":"f1bdf715fb65a5bd66415635ca6297184d8b4e628a6a398b3aefb154e6d5d2f5","assets/updates-6800051cd0bc87ca.js":"6800051cd0bc87ca502e44bdfac9d54fd171c108c0932cd920ca3f73e7ce136c","assets/earth-6202270f9e6d3c30.js":"6202270f9e6d3c300fe4f15e030077a85398612e7ca3b9d2de514faeedf33973","assets/archives-18cf6c9bd25fbf8f.js":"18cf6c9bd25fbf8f22a668a0f756f3fd135e60bf8ff5d73bae41def913b57fee","assets/sky-7699673df33bb5d9.js":"7699673df33bb5d9147e5f3da351a9968b48d807de98f1ea8494b09d2af0ec73","assets/theme-fff0428b59ebb6a5.css":"fff0428b59ebb6a57530890a20613394029ad3aa61ef2be9f14e2008f8e185b8","index.html":"a80ec0402cf06882404771fdc859e779acf6b47350f66a62c8be9762db0c253c","updates/index.html":"e951b8f3854993f01383527f4e4d1db9adbfde72f18107e0ef4b13409d50ddee","assets/glade6-1-07e155fd63e1b4f3.json":"07e155fd63e1b4f36d6b7c1a8cd1aa40483e02b0f8da58eab4b6212b5bad03fd","assets/glade6-4-13506b98a433ddde.json":"13506b98a433ddde0db561a8b0c32f5c5f225599916ff36903b7640405940204","assets/glade6-5-8e7d915e0e9e432c.json":"8e7d915e0e9e432c8d2d47391cd33e769700383c07a5bd329a9737b238db9f87","assets/glade6-6-e2e8c37c661640cc.json":"e2e8c37c661640cc22b1d25145a8b6f2ea148c9bd5d0dede5df69a2670b168ef","assets/glade6-7-58f0a43dbe02943a.json":"58f0a43dbe02943ad5bbdd1840ab373f163080055e2d456f29135d1d3a735553","assets/glade6-8-10c264ccb95ac0a7.json":"10c264ccb95ac0a707349fb1de4417637132dfc5716620d2ace82ab1754fc5f1","assets/glade6-10-c7bea828144c39f0.json":"c7bea828144c39f09fed0d5d7710d7913f08b6b9cc9ce11709f3b21c37f96747","assets/glade6-11-ede67580f6f4f2cd.json":"ede67580f6f4f2cdbc1b33f4b97d6be585e3e0426e604a43aabf39f53083023a","assets/touch6-5b9561a5d25fb011.css":"5b9561a5d25fb011d5ed6fc858e31baf7214ac0edd2250ffaa7b6773f48b2263","cosmic-time.html":"619958ac8de6d7e4d3191a7522b366c88f88ef91ef33c18ead864de895b4964a","assets/cosmic-time.js":"22d09d9e9bd8dd41bfad8026d5d8a49b8aca0c6baff25b22809c93d141e8591f","README.md":"dbeb3a3eaae49acb1cbade4d1a7bb7bb205bdcf0b5434d73518bd939e0640b69","assets/sdss6-0-635da53575fd655c.json":"635da53575fd655c551d5ff5e3b9815af67eb435493cf26bf4c1945db8c1ec70","assets/sdss6-1-406df3d5d56add33.json":"406df3d5d56add33b35e4d8e5783f6da8c3645ff04df0599d11abaa395511078","assets/sdss6-2-21a6c66322581ae7.json":"21a6c66322581ae771270f54bea6ece3a7087711bd92555b4a57af1a093a70bc","assets/sdss6-3-eb69cb155fab323c.json":"eb69cb155fab323ca28c028003d9a8dedb76cf82305f7cde4243e582197a569e","assets/engine-9f0bcf780bd31233.js":"9f0bcf780bd312336e3346b39b4edd6cfa5ba650a964afe458a1ff6c99caaab5"};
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
