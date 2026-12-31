(()=>{
 const status=document.getElementById('connection'),apply=document.getElementById('patch'),
 check=document.getElementById('checkUpdates'),install=document.getElementById('installApp');
 let reg,prompt,controlled=!!navigator.serviceWorker?.controller,checking=false;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;install.hidden=false});
 install.onclick=async()=>{if(prompt){await prompt.prompt();prompt=null;install.hidden=true}};
 if(!('serviceWorker' in navigator)){status.textContent='Offline installation unavailable';check.hidden=true;return}
 function ready(){status.textContent=navigator.onLine?'v7.0.1 online':'Playing offline'}
 function waiting(){apply.hidden=false;status.textContent='Update ready'}
 function warm(){navigator.serviceWorker.controller?.postMessage('warm')}
 apply.onclick=()=>{if(reg?.waiting){status.textContent='Applying update';reg.waiting.postMessage('apply')}};
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(controlled){location.reload();return}controlled=true;ready();warm()});
 navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data?.type==='cache-progress')status.textContent='Preparing offline copy '+e.data.done+'/'+e.data.total;
  if(e.data?.type==='cache-complete')status.textContent='Offline copy ready';
  if(e.data?.type==='cache-failed')status.textContent='Online · offline download incomplete'
 });
 async function update(manual=false){
  if(!reg||checking)return;
  if(!navigator.onLine){status.textContent='Playing offline';return}
  checking=true;if(manual)status.textContent='Checking for updates';
  try{
   await reg.update();
   if(reg.waiting)waiting();
   else if(!reg.installing&&manual){status.textContent='No update available';warm()}
  }catch{if(manual)status.textContent='Update check failed · retry online'}
  finally{checking=false}
 }
 check.onclick=()=>update(true);
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
  reg=r;if(r.waiting)waiting();
  function monitor(w){if(!w)return;w.addEventListener('statechange',()=>{
   if(w.state==='installed'&&navigator.serviceWorker.controller)waiting();
   if(w.state==='redundant'&&!reg.waiting)status.textContent='Update download failed · retry'
  })}
  monitor(r.installing);r.addEventListener('updatefound',()=>monitor(r.installing));
  navigator.serviceWorker.ready.then(()=>{if(!r.waiting){ready();warm()}});
  update();
  setInterval(()=>update(),900000);
  addEventListener('online',()=>{update();warm()});
  addEventListener('offline',()=>{status.textContent='Playing offline'});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)update()})
 }).catch(()=>status.textContent='Offline installation unavailable · play online')
})();
