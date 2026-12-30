const canvas=document.getElementById('view'),ctx=canvas.getContext('2d'),$=id=>document.getElementById(id);
let frames=[],centers=[],playing=true,frame=0,angle=.2,tilt=.46,zoom=1,seed=1,worker,revision=0;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function simulate(){
 const token=++revision;if(worker)worker.terminate();
 frames=[];centers=[];frame=0;$('time').value=0;$('loading').hidden=false;
 const source=`
 onmessage=({data})=>{
 let seed=data.seed;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 let n=data.mobile?3200:7500,N=160,dt=.035,steps=5;
 let c=[[-4,0,0],[4,0,0]],v=[[.19,.10,0],[-.19,-.10,0]];
 if(data.mode==='antennae'){c=[[-3.5,0,0],[3.5,0,0]];v=[[.13,.15,0],[-.13,-.15,0]]}
 if(data.mode==='custom'){v[0][1]=.04+rand()*.16;v[1][1]=-v[0][1]}
 let p=new Float32Array(n*3),u=new Float32Array(n*3),mass=[4,4];
 for(let i=0;i<n;i++){
  let g=i%2,a=rand()*Math.PI*2,r=.14+Math.pow(rand(),.65)*2.1,
   x=Math.cos(a)*r,y=Math.sin(a)*r,vel=Math.sqrt(mass[g]*r*r/Math.pow(r*r+.18,1.5));
  p.set([c[g][0]+x,c[g][1]+y*.76,c[g][2]+y*.65+(rand()-.5)*.12],3*i);
  u.set([v[g][0]-Math.sin(a)*vel,v[g][1]+Math.cos(a)*vel*.76,v[g][2]+Math.cos(a)*vel*.65],3*i)
 }
 for(let f=0;f<=N;f++){
  if(f>0)for(let step=0;step<steps;step++){
   let d=c[1].map((x,j)=>x-c[0][j]),r2=d.reduce((s,x)=>s+x*x,0),den=Math.pow(r2+.32,1.5);
   for(let g=0;g<2;g++)for(let j=0;j<3;j++){
    v[g][j]+=(g===0?1:-1)*mass[1-g]*d[j]/den*dt;
    v[g][j]*=1-dt*.045/(1+r2*.18);c[g][j]+=v[g][j]*dt
   }
   for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    let acc=0;
    for(let g=0;g<2;g++){
     let dx=c[g][0]-p[i*3],dy=c[g][1]-p[i*3+1],dz=c[g][2]-p[i*3+2];
     acc+=mass[g]*[dx,dy,dz][j]/Math.pow(dx*dx+dy*dy+dz*dz+.18,1.5)
    }
    u[i*3+j]+=acc*dt;p[i*3+j]+=u[i*3+j]*dt
   }
  }
  let snapshot=p.slice();postMessage({f,p:snapshot,c:c.map(x=>x.slice())},[snapshot.buffer])
 }
 }`;
 let url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
 try{worker=new Worker(url);URL.revokeObjectURL(url)}catch{URL.revokeObjectURL(url);$('loading').textContent='This browser cannot start the simulation worker.';return}
 worker.onmessage=({data})=>{if(token!==revision)return;frames[data.f]=data.p;centers[data.f]=data.c;if(data.f===0)$('loading').hidden=true};
 worker.onerror=()=>{$('loading').hidden=false;$('loading').textContent='Simulation could not start.'};
 worker.postMessage({mode:$('scenario').value,mobile:matchMedia('(pointer:coarse)').matches,seed:++seed})
}
function resize(){let d=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',resize);resize();
let prev=0,stars=Array.from({length:360},()=>[random(),random(),random()]);
function draw(t){
 let dt=Math.min(.08,(t-prev)/1000||0);prev=t;
 if(playing&&frames.length>1){frame=Math.min(160,frame+dt*8*Number($('rate').value));if(frame===160)playing=false}
 let f=Math.floor(frame),p=frames[f]||frames[0],w=innerWidth,h=innerHeight;
 ctx.fillStyle='#03060e';ctx.fillRect(0,0,w,h);
 for(let [x,y,b] of stars){ctx.fillStyle='rgba(200,223,255,'+(.15+b*.55)+')';ctx.fillRect(x*w,y*h,b*1.5+.4,b*1.5+.4)}
 if(p){
  let scale=Math.min(w/12,h/8)*zoom,ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
  function project(x,y,z){let xx=x*ca-y*sa,yy=x*sa+y*ca;return [w/2+xx*scale,h*.53+(yy*ct-z*st)*scale]}
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<p.length;i+=3){
   let [x,y]=project(p[i],p[i+1],p[i+2]);let g=(i/3)%2;
   ctx.fillStyle=g?'rgba(110,171,255,.43)':'rgba(255,183,113,.43)';
   ctx.fillRect(x,y,1.4,1.4)
  }
  for(let [i,c] of (centers[f]||[]).entries()){
   let [x,y]=project(...c),g=ctx.createRadialGradient(x,y,0,x,y,scale*.42);
   g.addColorStop(0,'#fff8df');g.addColorStop(.15,i?'#a4c9ffbb':'#ffcb90bb');g.addColorStop(1,'#00000000');
   ctx.fillStyle=g;ctx.fillRect(x-scale*.42,y-scale*.42,scale*.84,scale*.84)
  }
  ctx.globalCompositeOperation='source-over'
 }
 $('time').value=f;$('clock').textContent=(frame/40).toFixed(2)+' Gyr';$('play').textContent=playing?'Pause':'Play';
 requestAnimationFrame(draw)
}
$('play').onclick=()=>{if(frame===160)frame=0;playing=!playing};
$('reset').onclick=()=>{frame=0;playing=true};
$('time').oninput=e=>{frame=+e.target.value;playing=false};
$('scenario').onchange=()=>{playing=true;simulate()};
let pointers=new Map(),pinch=0;
canvas.onpointerdown=e=>{pointers.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;
 let old=pointers.get(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===1){angle+=(e.clientX-old[0])*.008;tilt=Math.max(-1.5,Math.min(1.5,tilt+(e.clientY-old[1])*.008))}
 else{let [a,b]=[...pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch&&d)zoom=Math.max(.2,Math.min(5,zoom*d/pinch));pinch=d}
};
canvas.onpointerup=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);pinch=0};
canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.2,Math.min(5,zoom*Math.exp(-e.deltaY*.001)))};
simulate();requestAnimationFrame(draw)
