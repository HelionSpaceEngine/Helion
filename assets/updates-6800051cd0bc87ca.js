(()=>{
 const status=document.getElementById('connection'),update=document.getElementById('patch'),install=document.getElementById('installApp');
 let prompt,reg,controlled=!!navigator.serviceWorker?.controller;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;install.hidden=false});
 install.onclick=async()=>{await prompt.prompt();install.hidden=true};
 if(!('serviceWorker' in navigator)){status.textContent='Use HTTPS to install';return}
 function ready(){status.textContent=navigator.onLine?'Offline copy ready':'Playing offline'}
 function waiting(){update.hidden=false;status.textContent='Update ready'}
 update.onclick=()=>reg.waiting?.postMessage('apply');
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled)location.reload();else{controlled=true;ready()}});
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
 reg=r;if(r.waiting)waiting();
 function monitor(w){if(!w)return;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)waiting();if(w.state==='redundant')status.textContent='Download interrupted · will retry'})}
 monitor(r.installing);r.addEventListener('updatefound',()=>monitor(r.installing));
 navigator.serviceWorker.ready.then(()=>{if(!r.waiting)ready()});
 function check(){if(navigator.onLine)r.update().catch(()=>{})}
 setInterval(check,3600000);addEventListener('online',check);addEventListener('offline',()=>{if(controlled)ready()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
 }).catch(()=>status.textContent='Offline installation unavailable')
})();
