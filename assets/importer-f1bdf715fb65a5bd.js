// Standalone worker. No WebGL, UI or rendering dependencies.
let positions, cells, next;
const cell=(x,y,z)=>((x+512)*1024+y+512)*1024+z+512;
async function unpack(raw){
 const input=raw;
 const buffer=await new Response(new Blob([input]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 let data=new DataView(buffer),count=data.byteLength/18;
 if(!Number.isInteger(count)||!count)throw Error('Incomplete AT-HYG data');
 positions=new Float32Array(count*3);cells=new Map();next=new Int32Array(count);
 const pi=Math.PI/180;
 let last=0;
 for(let i=0;i<count;i++){
  let o=i*18,id=data.getUint32(o,true),a=data.getInt32(o+4,true)*1e-5*pi,d=data.getInt32(o+8,true)*1e-5*pi,r=data.getFloat32(o+12,true)/500;
  if(id<=last||!Number.isFinite(r)||r<=0||Math.abs(d)>Math.PI/2+.00001||a<0||a>2*Math.PI+.00001)throw Error('Invalid star '+id);
  last=id;
  let u=Math.cos(a)*Math.cos(d)*r,v=Math.sin(a)*Math.cos(d)*r,w=Math.sin(d)*r;
  let x=16.4+.05487556*u+.87343709*v+.48383502*w,y=-.86766615*u-.19807637*v+.45598378*w,z=.49410943*u-.44482963*v+.74698224*w;
  positions.set([x,y,z],3*i);
  let key=cell(Math.floor(x*2),Math.floor(y*2),Math.floor(z*2));
  next[i]=cells.get(key)||0;cells.set(key,i+1)
 }
 postMessage({kind:'stars',buffer},[buffer])
}
function neighborhood(origin){
 if(!cells)return;
 let [a,b,c]=origin.map(v=>Math.floor(v*2)),list=[];
 for(let x=a-1;x<=a+1;x++)for(let y=b-1;y<=b+1;y++)for(let z=c-1;z<=c+1;z++){
  let head=cells.get(cell(x,y,z))||0,n=0;
  while(head&&n<850){
   let i=head-1;list.push(i,positions[3*i],positions[3*i+1],positions[3*i+2]);head=next[i];n++
  }
 }
 let points=new Float32Array(list);postMessage({kind:'near',points},[points.buffer])
}
async function storage(key,value){
 let db=await new Promise((ok,no)=>{let r=indexedDB.open('HelionArchives',1);r.onupgradeneeded=()=>r.result.createObjectStore('snapshots');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 try{return await new Promise((ok,no)=>{let t=db.transaction('snapshots',value?'readwrite':'readonly'),s=t.objectStore('snapshots'),r=value?s.put(value,key):s.get(key);t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error)})}finally{db.close()}
}
async function update(key,url,desktop){
 let old=await storage(key).catch(()=>null);
 if(old){postMessage({kind:key,text:old.text,status:'Cached'});if(Date.now()-old.time<86400000)return}
 for(let i=0;i<3;i++){
  try{
   let res=await fetch(url,{signal:AbortSignal.timeout(35000),credentials:'omit'});
   if(!res.ok)throw Error('HTTP '+res.status);
   let text=await res.text(),json=JSON.parse(text),rows=json.data||json;
   if(!Array.isArray(rows)||rows.length<100||rows.length<(old?.count||0)*.75)throw Error('Partial archive');
   if(key==='gaia'?!json.metadata?.some(c=>c.name==='source_id')||!rows.every(r=>Array.isArray(r)&&r.length===json.metadata.length&&Number.isFinite(r[1])&&Number.isFinite(r[2])):!rows.every(r=>r.pl_name&&r.hostname))throw Error('Invalid archive');
   let stale=res.headers.get('X-Helion-Cache')==='stale';
   let kept=await storage(key,{text,count:rows.length,time:stale?0:Date.now()}).then(()=>true,()=>false);
   postMessage({kind:key,text,status:stale?'SQLite fallback':kept?'Updated':'Session only'});return
  }catch(e){postMessage({kind:key,status:(old?'Cached':'Bundled')+' · '+(i===2?'refresh unavailable':'retry pending')});if(i<2)await new Promise(r=>setTimeout(r,2500*3**i))}
 }
}
onmessage=({data})=>{
 if(data.origin)return neighborhood(data.origin);
 if(data.pack)return unpack(data.pack).catch(e=>postMessage({kind:'error',message:e.message}));
 if(data.urls)for(let [key,url] of Object.entries(data.urls))update(key,url)
}

