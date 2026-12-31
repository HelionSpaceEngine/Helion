const $=id=>document.getElementById(id),TAU=Math.PI*2,clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),mix=(a,b,x)=>a+(b-a)*x;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,b)=>a.map(x=>x*b),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>mul(a,1/(len(a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vMix=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
const zero=[0,0,0],up=[0,1,0];
function hash(k){let h=2166136261;for(let c of String(k))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return (h^h>>>16)>>>0}
function rng(k){let a=hash(k);return ()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
function rgb(s){return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255)}
const galaxies=['Milky Way','Andromeda','Triangulum','Whirlpool','Sombrero','Messier 87','Large Magellanic Cloud','Small Magellanic Cloud','Pinwheel','Centaurus A','Cartwheel','Messier 81','Messier 82','NGC 1300','NGC 5474'];
const stars=['Sun','Sagittarius A*','Sirius A','Betelgeuse','Rigel','Vega','Polaris','Antares','Arcturus','Alpha Centauri A','Aldebaran','Deneb','Altair','Barnard’s Star','Cygnus X-1','VY Canis Majoris','UY Scuti','Canopus','Sirius B','Tau Ceti','Wolf 359','Fomalhaut'];
const names=['Gas giant','Ocean world','Rocky world','Ice world','Volcanic world','Airless body','Star','Black hole'];
const palette=['dcb58a','238ac1','c57449','acd3ea','674333','a09d97','ffcb81','ff8d43'];
const solar=[
 ['Mercury',5,'aca59c',.383,.055,87.97,[]],
 ['Venus',0,'eac384',.949,.815,224.7,[]],
 ['Earth',1,'2772b6',1,1,365.256,['Moon']],
 ['Mars',2,'ce7548',.532,.107,687,['Phobos','Deimos']],
 ['Jupiter',0,'d8ad89',10.97,317.83,4332.6,['Io','Europa','Ganymede','Callisto']],
 ['Saturn',0,'d9bc91',9.14,95.16,10759,['Titan','Enceladus','Mimas','Iapetus','Rhea','Tethys','Dione']],
 ['Uranus',0,'8ed3d7',3.98,14.54,30687,['Titania','Oberon','Miranda']],
 ['Neptune',0,'4779cd',3.86,17.15,60190,['Triton','Nereid']],
 ['Pluto',3,'ceae8f',.186,.00218,90560,['Charon']]
];
const offline=[
 ['TRAPPIST-1','b',1.116,1.374,1.5,4],['TRAPPIST-1','c',1.097,1.308,2.4,2],['TRAPPIST-1','d',.788,.388,4,2],
 ['TRAPPIST-1','f',1.045,1.039,9.2,3],['TRAPPIST-1','g',1.129,1.321,12.4,3],['TRAPPIST-1','h',.755,.326,18.8,3],
 ['TRAPPIST-1','e',.92,.692,6.1,1],['Proxima Centauri','b',1.02,1.055,11.2,2],['Kepler-452','b',1.63,3.29,384.8,1],['K2-18','b',2.37,8.92,32.9,1],['55 Cancri','e',1.875,7.99,.7,4],['HD 209458','b',15.6,232,3.5,0],['51 Pegasi','b',14.1,194,4.2,0]
].map(([hostname,letter,pl_rade,pl_bmasse,pl_orbper,style])=>({hostname,pl_name:hostname+' '+letter,pl_rade,pl_bmasse,pl_orbper,style}));
const archive=new Map(),systems=new Map(),index=new Map(),bookCache=new Map();
let nasaStatus='Offline sample · '+offline.length+' exoplanets',syncing=false;
function remember(key,d){if(bookCache.size>384)bookCache.delete(bookCache.keys().next().value);bookCache.set(key,d);return d}
function slug(n){return encodeURIComponent(n.toLowerCase()).replaceAll('/','%2F')}
function install(rows){
 for(const r of rows){
  if(typeof r?.hostname!=='string'||typeof r.pl_name!=='string'||r.hostname.length>120||r.pl_name.length>140)continue;
  const aliases={'tau cet':19,'gj 699':13,'barnard\'s star':13,'alf cen a':9,'alf psa':21};
  const host=r.hostname.toLowerCase(),matched=stars.findIndex(v=>v.toLowerCase()===host),id=matched>=2?matched:aliases[host];
  let key=typeof id==='number'&&id>=2?'0/'+id:'0/h'+slug(r.hostname),pk=key+'/x'+slug(r.pl_name);
  let linked=aliasesByName.get(canonical(r.hostname));
  if(linked?.split('/').length===2&&linked!=='0/0'&&records.get(linked)?.kind==='star'){key=linked;pk=key+'/x'+slug(r.pl_name)}
  aliasesByName.set(canonical(r.hostname),key);aliasesByName.set(canonical(r.pl_name),pk);
  if(Number.isFinite(r.ra)&&Number.isFinite(r.dec)&&!records.has(key)){
   bindRec(key,{kind:'star',name:r.hostname,source:r.pl_name&&r.__source||'NASA',pc:r.sy_dist>0?+r.sy_dist:300,estimated:!(r.sy_dist>0),ra:r.ra,dec:r.dec})
  }
  if(archive.has(pk))r.style=archive.get(pk).style;
  if(!systems.has(key))systems.set(key,{name:r.hostname,children:new Set()});
  systems.get(key).children.add(pk);archive.set(pk,r);index.set(key,r.hostname);index.set(pk,r.pl_name);bookCache.delete(pk);bookCache.delete(key);
 }
}
galaxies.forEach((n,i)=>index.set(''+i,n));stars.forEach((n,i)=>index.set('0/'+i,n));index.set('5/1','M87*');
solar.forEach(([name,t,c,r,m,o,moons],i)=>{let k='0/0/'+(i+1);index.set(k,name);moons.forEach((v,j)=>index.set(k+'/'+(j+1),v))});

const query='select pl_name,hostname,pl_rade,pl_bmasse,pl_eqt,pl_orbper,ra,dec,st_teff,st_rad,st_mass,sy_dist from pscomppars';
const nasaURL='https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query='+encodeURIComponent(query)+'&format=json';
async function sync(){
 if(syncing)return;syncing=true;nasaStatus='Contacting NASA Exoplanet Archive…';refreshStatus();
 try{
  let url=launcherMode()?'/archive.json':nasaURL;
  let resp=await fetch(url,{signal:AbortSignal.timeout(90000),credentials:'omit'});
  if(!resp.ok)throw Error('No data');
  const rows=await resp.json();if(!Array.isArray(rows)||!rows.some(r=>r?.pl_name))throw Error('Invalid data');
  await streamRows(rows);nasaStatus=archive.size.toLocaleString()+' exoplanets · NASA archive';
  try{localStorage.setItem('helion.nasa',JSON.stringify(rows))}catch{}
 }catch{nasaStatus='Live refresh unavailable · '+archive.size.toLocaleString()+' entries available locally'}
 syncing=false;refreshStatus();
}
async function streamRows(rows){revision++;for(let i=0;i<rows.length;i+=350){install(rows.slice(i,i+350));await new Promise(resolve=>setTimeout(resolve,8))}revision++;rebuildGroups()}
function seededName(k){
 let r=rng(k),pick=l=>l[Math.floor(r()*l.length)];
 return pick(['Vel','Syl','Hal','Arc','Eri','Ori','Oph','Var','Ald','Cal','Ner','Sol','Ves','Al','Cyr','Mir','Ant','Ka','Lyr','Hel','Aes','Vir','Mer','Ith','Thal','Orr','Vela','Rho','Astra','Zen','Ae'])+pick(['a','e','i','y','o','ae','u','ia'])+pick(['ris','lon','sia','nos','th','nus','lis','on','ria','mir','na','dra','rus','da','lia','x','la','re','ra','na','va','ron','this','rae']);
}
function baseDescriptor6(k){
 if(bookCache.has(k)){const hit=bookCache.get(k);bookCache.delete(k);bookCache.set(k,hit);return hit}
 let a=k.split('/'),[g,s,p,m]=a,depth=a.length,r=rng('helion/'+k),choose=l=>l[Math.floor(r()*l.length)];
 let d={k,depth,seed:r()*69+2,axis:norm([r()*.72-.36,1,r()*.53-.18]),rings:0,period:0,source:index.has(k)?'Catalog':'Procedural',size:1};
 if(k==='U')return remember(k,{...d,name:'Universe',depth:0,type:8,cat:'Intergalactic space',color:'bdcbef',source:'Atlas'});
 if(depth===1){
  d.name=index.get(k)||seededName(k)+' G'+g;d.type=8;d.cat=g==='5'?'Elliptical galaxy':index.has(k)?'Galaxy':choose(['Spiral galaxy','Barred spiral','Elliptical galaxy']);d.color='afc6eb';
 }else if(depth===2){
  let bh=s==='1'||k==='0/14'||(!index.has(k)&&r()<.012);
  d.name=index.get(k)||(s==='1'?descriptor(g).name+' nucleus':seededName(k)+' '+(+s).toString(36).toUpperCase());
  d.type=bh?7:6;d.cat=bh?(s==='1'?'Central black hole':'Black hole'):'Star';
  d.color=bh?'ffad63':k==='0/0'?'ffdc91':/^0\/(3|7|8|10|13|15|16|20)$/.test(k)?'ff9454':index.has(k)&&!systems.has(k)?'bbd9ff':choose(['ff965a','ffe5af','fff2dd','c6e0ff','ffb475','8ebaff']);
  if(k==='0/0'){d.smass=1;d.srad=1;d.temp=5772}
  d.size=bh?1.15:2.15;d.axis=bh?norm([-.17,1,.18]):up;
  if(systems.has(k)){
   let row=archive.get(systems.get(k).children.values().next().value);d.source='NASA';d.color=row.st_teff>7000?'b2cffe':row.st_teff>4700?'ffdd9c':'ff9255';d.temp=+row.st_teff;d.srad=+row.st_rad;d.smass=+row.st_mass;
  }
 }else{
  let parent=a.slice(0,-1).join('/'),isMoon=depth===4,sol=g==='0'&&s==='0',row=archive.get(k);
  d.name=index.get(k)||descriptor(parent).name+(isMoon?' · '+m:' '+String.fromCharCode(97+Number(p)));
  d.type=isMoon?choose([3,5,5,5,4,2]):+p<=2?choose([2,4,5,2,1,0]):choose([0,1,0,3,2,1,5,4]);
  if(sol&&!isMoon){
   const [name,t,color,radius,mass,period]=solar[+p-1];
   Object.assign(d,{name,type:t,color,radius,mass,period,rings:+p===6?1:0,cat:['Rocky planet','Cloud-covered planet','Terrestrial planet','Rocky planet','Gas giant','Gas giant','Ice giant','Ice giant','Dwarf planet'][+p-1]});
   if(+p===6)d.axis=norm([-.34,1,.245]);
  }else if(sol){
   d.type=['Europa','Enceladus','Triton','Rhea','Miranda'].includes(d.name)?3:d.name==='Io'?4:d.name==='Titan'?0:5;
   d.color=d.name==='Titan'?'df9e53':palette[d.type];d.cat='Moon';
  }else if(row){
   d.type=Number.isInteger(row.style)&&row.style>=0&&row.style<=5?row.style:(+row.pl_rade>3?0:row.pl_eqt>1100?4:row.pl_eqt&&row.pl_eqt<190?3:choose([1,2,5]));
   Object.assign(d,{source:'NASA',cat:'Exoplanet',radius:+row.pl_rade,mass:+row.pl_bmasse,period:+row.pl_orbper,temp:+row.pl_eqt,dist:+row.sy_dist});
  }else{
   d.radius=isMoon?.05+r()*.41:d.type===0?3+r()*12:.23+r()*1.86;
   d.mass=d.radius**(d.type===0?2.18:3)*(.56+.71*r());d.period=isMoon?1+r()*31:Math.pow(+p,2.45)*(10+r()*8);
   d.temp=Math.round(62+710/(+p+.36)+r()*120);d.rings=d.type===0&&r()<.57?1:0;
  }
  d.color=d.color||(d.type===0?choose(['ccac88','d9b9a4','6593b8','92c8bd','d18963','b8a7c3']):d.type===1?choose(['186b9c','207b87','275a9f']):palette[d.type]);
  d.size=(isMoon?.22:.52)*(d.radius?clamp(Math.pow(d.radius,.36),.58,2.4):.8);
  d.cat=d.cat||(isMoon?'Moon · '+names[d.type]:names[d.type]);
 }
 if(depth===2&&s.startsWith('w'))Object.assign(d,{type:9,cat:'Nebula',name:seededName(k)+' Nebula',color:'e88db1'});
 if(depth===2&&s.startsWith('v'))d.name=seededName(k)+' '+hash(k).toString(36).toUpperCase();
 return remember(k,enrich(d));
}
function children(k){
 if(/^0\/(R|0\/K)/.test(k))return [];
 let a=k.split('/'),d=descriptor(k);
 if(systems.has(k))return [...systems.get(k).children].sort((x,y)=>descriptor(x).period-descriptor(y).period);
 if(k==='0/0')return solar.map((_,i)=>k+'/'+(i+1));
 if(a.length===3&&k.startsWith('0/0/'))return solar[+a[2]-1][6].map((_,i)=>k+'/'+(i+1));
 if(a.length>=4||archive.has(k)||d.type>=7)return [];
 let count=a.length===2?3+hash(k)%8:hash(k)%5;
 return Array.from({length:count},(_,i)=>k+'/'+(i+1));
}
function parent(k){return k.includes('/')?k.slice(0,k.lastIndexOf('/')):'U'}
function address(str){
 let a=str.trim().replace(/^G/i,'').replaceAll(/\s+/g,'').split('/');
 if(a.length>4||a.some(v=>!/^\d+$/.test(v))||+a[0]>=8e9||+a[1]>=4e9)return null;
 let key=String(+a[0]);if(a.length>1)key+='/'+Number(a[1]);
 for(let v of a.slice(2)){if(!children(key).includes(key+'/'+Number(v)))return null;key+='/'+Number(v)}
 return key
}
function randomKey(){let g=Math.floor(Math.random()*8e9),s=100+Math.floor(Math.random()*3999999900),k=g+'/'+s,l=children(k);return l[Math.floor(Math.random()*l.length)]||k}

// One catalog, with native addresses for stars, exoplanets and galaxies.
const records=new Map(), imported=new Map(), aliasesByName=new Map(), skyGroups=new Map();
const PC=500, OUT=200, LOCAL=.000001, sol=[16.4,0,0],LY=3.26156;
let revision=0,importReport='',gaiaBusy=false;
const canonical=n=>String(n??'').trim().toLowerCase().replace(/[\s'_’‐–-]/g,'');
function eqDirection(ra,dec){
 const a=ra*Math.PI/180,b=dec*Math.PI/180,u=[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)];
 return norm([-dot(u,[-.05487556,-.87343709,-.48383502]),dot(u,[-.86766615,-.19807637,.45598378]),dot(u,[.49410943,-.44482963,.74698224])])
}
function truePos(rec){return add(sol,mul(eqDirection(rec.ra,rec.dec),rec.pc/PC))}
function bindRec(k,rec){
 records.set(k,rec);index.set(k,rec.name);bookCache.delete(k);aliasesByName.set(canonical(rec.name),k);
 for(const alias of rec.aliases||[])aliasesByName.set(canonical(alias),k);
}
function catalogStart(){
 for(let [k,v] of index)aliasesByName.set(canonical(v),k);
 // RA, Dec (degrees), approximate distance (light years), apparent magnitude.
 const bright=[
 [2,101.287,-16.716,8.6,-1.46],[3,88.793,7.407,548,.45],[4,78.634,-8.202,863,.13],[5,279.235,38.784,25,.03],[6,37.955,89.264,448,1.98],[7,247.352,-26.432,550,1.06],[8,213.915,19.182,36.7,-.05],[9,219.902,-60.834,4.37,-.27],[10,68.98,16.51,65,.85],[11,310.358,45.28,2600,1.25],[12,297.696,8.868,16.7,.77],[13,269.45,4.69,5.96,9.5],[14,299.59,35.202,7200,8.9],[15,110.744,-25.767,3900,7.9],[16,276.048,-12.46,9500,9],[17,95.988,-52.696,309,-.74],[18,101.289,-16.717,8.6,8.4],[19,26.017,-15.937,11.9,3.5],[20,164.12,7.01,7.9,13.5],[21,344.413,-29.622,25.1,1.16],
 ['Bellatrix',81.283,6.35,250,1.64],['Mintaka',83,-.299,1200,2.23],['Alnilam',84.053,-1.202,2000,1.69],['Alnitak',85.19,-1.943,1260,1.77],['Saiph',86.94,-9.67,650,2.06],['Meissa',83.785,9.934,1100,3.4],
 ['Caph',2.295,59.15,55,2.28],['Schedar',10.127,56.537,228,2.24],['Gamma Cassiopeiae',14.177,60.717,550,2.47],['Ruchbah',21.454,60.235,99,2.68],['Segin',28.598,63.67,440,3.37],
 ['Dubhe',165.932,61.751,123,1.79],['Merak',165.46,56.382,80,2.37],['Phecda',178.457,53.695,83,2.44],['Megrez',183.856,57.033,80,3.31],['Alioth',193.507,55.96,83,1.77],['Mizar',200.981,54.925,83,2.23],['Alkaid',206.885,49.313,104,1.85],
 ['Sadr',305.557,40.257,1800,2.23],['Albireo',292.68,27.96,430,3.05],['Gienah Cygni',311.553,33.97,73,2.48],['Fawaris',296.24,45.131,165,2.87],
 ['Acrux',186.65,-63.1,321,.76],['Mimosa',191.93,-59.69,280,1.25],['Gacrux',187.79,-57.11,89,1.63],['Imai',183.79,-58.75,345,2.8],
 ['Capella',79.17,45.998,43,.08],['Procyon',114.825,5.225,11.5,.34],['Spica',201.298,-11.16,250,.97],['Pollux',116.329,28.027,33.8,1.14],['Castor',113.65,31.89,51,1.58],['Regulus',152.093,11.967,79,1.35],['Achernar',24.428,-57.24,139,.46],['Hadar',210.956,-60.373,390,.61],
 ['TRAPPIST-1',346.622,-5.041,40.7,12],['Proxima Centauri',217.429,-62.68,4.25,11],['Kepler-452',296.004,44.278,1800,13],['K2-18',172.56,7.59,124,13],['55 Cancri',133.149,28.33,41,6],['HD 209458',330.79,18.88,159,7.6],['51 Pegasi',344.37,20.77,50.5,5.5]
 ];
 for(let [id,ra,dec,ly,mag] of bright){
  let name=typeof id==='string'?id:stars[id],k=aliasesByName.get(canonical(name))||'0/s'+slug(name);
  bindRec(k,{name,ra,dec,pc:ly/LY,mag,kind:id===14?'black hole':'star',source:systems.has(k)?'NASA':'Catalog'})
 }
 bindRec('0/1',{name:'Sagittarius A*',ra:266.417,dec:-29.008,pc:8200,kind:'black hole',source:'Catalog',aliases:['Sgr A*']});
 for(let [name,ra,dec,ly,radius,tag] of [
 ['Orion Nebula',83.822,-5.391,1344,12,'M42'],['Crab Nebula',83.633,22.014,6500,5.5,'M1'],['Eagle Nebula',274.7,-13.807,5700,35,'M16'],['Carina Nebula',161.265,-59.868,7500,110,'NGC 3372'],['Ring Nebula',283.396,33.03,2570,1.3,'M57'],['Lagoon Nebula',270.92,-24.38,4100,55,'M8'],['Horsehead Nebula',85.25,-2.45,1375,2,'Barnard 33'],['Helix Nebula',337.41,-20.84,655,2.8,'NGC 7293'],['North America Nebula',314.8,44.33,2590,50,'NGC 7000']
 ])bindRec('0/n'+slug(tag),{kind:'nebula',name,ra,dec,pc:ly/LY,radiusPc:radius/LY,aliases:[tag],source:'Catalog'});
 for(let [i,ra,dec,mpc,tag] of [[1,10.685,41.269,.78,'M31'],[2,23.46,30.66,.84,'M33'],[3,202.47,47.195,8.58,'M51'],[4,189.998,-11.623,9.5,'M104'],[5,187.706,12.391,16.8,'M87'],[6,80.89,-69.76,.05,'LMC'],[7,13.19,-72.83,.062,'SMC'],[8,210.8,54.35,6.9,'M101'],[9,201.365,-43.02,3.8,'NGC 5128'],[10,9.42,-33.71,150,'PGC 2248'],[11,148.89,69.07,3.6,'M81'],[12,148.97,69.68,3.55,'M82'],[13,49.92,-19.41,19,'NGC 1300'],[14,211.25,53.66,6.8,'NGC 5474']])
  bindRec(String(i),{kind:'galaxy',name:galaxies[i],ra,dec,pc:mpc*1e6,source:'Catalog',aliases:[tag]});
 for(let [name,lines] of [
 ['Orion',[['Betelgeuse','Meissa','Bellatrix','Mintaka','Rigel','Saiph','Alnitak','Betelgeuse'],['Mintaka','Alnilam','Alnitak']]],
 ['Cassiopeia',[['Caph','Schedar','Gamma Cassiopeiae','Ruchbah','Segin']]],
 ['Ursa Major',[['Dubhe','Merak','Phecda','Megrez','Dubhe'],['Megrez','Alioth','Mizar','Alkaid']]],
 ['Cygnus',[['Deneb','Sadr','Albireo'],['Fawaris','Sadr','Gienah Cygni']]],
 ['Crux',[['Gacrux','Acrux'],['Mimosa','Imai']]]
 ])bindRec('0/c'+slug(name),{kind:'constellation',name,lines,source:'Catalog'});
 rebuildGroups()
}
function rebuildGroups(){
 skyGroups.clear();
 for(let [k,r] of records)if(r.kind==='constellation'){
  const lines=(r.lines||[]).map(line=>line.map(n=>aliasesByName.get(canonical(n))).filter(key=>records.get(key)?.pc)).filter(a=>a.length>1);
  skyGroups.set(k,lines)
 }
}
function enrich(d){
 let r=records.get(d.k);
 if(!r)return d;
 d.source=r.source;d.name=r.name;d.ra=r.ra;d.dec=r.dec;d.dist=r.pc;d.estimated=r.estimated;
 if(r.kind==='star'){
  d.type=6;d.cat='Star';d.temp=r.temp||d.temp;
  if(r.bp!=null)d.color=r.bp<.36?'b8d8ff':r.bp<1?'fff5de':r.bp<2?'ffcf91':'ff9052';
 }else if(r.kind==='black hole'){d.type=7;d.cat='Black hole';d.color='ff9659';d.size=1.15;d.axis=norm([-.17,1,.18])}
 else if(r.kind==='galaxy'){d.type=8;d.cat=r.morph||d.cat}
 else if(r.kind==='nebula'||r.kind==='field'||r.kind==='constellation'){
  d.type=r.kind==='nebula'?9:r.kind==='constellation'?10:11;
  d.cat=['Nebula','Constellation','Observation field'][d.type-9];d.color=d.type===9?'ed8f98':'9dd5ff';
 }else if(r.kind==='planet')d.cat='Planet';
 return d
}
function parseCatalog(text){
 // Preserve Gaia identifiers before JSON numbers can be rounded to 53 bits.
 const raw=JSON.parse(text.replace(/^\uFEFF/,'').replace(/"(?:\\.|[^"\\])*"|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g,s=>/^-?\d{16,}$/.test(s)?'"'+s+'"':s));
 let data,format;
 if(Array.isArray(raw)){data=raw;format='Record list'}
 else if(raw&&typeof raw==='object'){
  let cols=raw.metadata||raw.columns||raw.fields,rows=raw.data||raw.rows;
  if(Array.isArray(cols)&&Array.isArray(rows)&&Array.isArray(rows[0])){
   let headings=cols.map(c=>typeof c==='string'?c:c?.name||c?.id);
   if(headings.some(x=>typeof x!=='string'||!x.trim())||new Set(headings).size!==headings.length)throw Error('Missing or repeated column name.');
   data=rows.map(row=>Array.isArray(row)&&row.length===headings.length?Object.fromEntries(headings.map((v,i)=>[v,row[i]])):null);format='Column table'
  }else{
   format='Catalog object';data=raw.objects||raw.results||raw.data||raw.rows||raw.records;
   if(!Array.isArray(data)){
    data=[];for(let [group,kind] of Object.entries({planets:'planet',stars:'star',black_holes:'black hole',blackHoles:'black hole',nebulae:'nebula',nebulas:'nebula',constellations:'constellation',galaxies:'galaxy'}))
     if(Array.isArray(raw[group]))for(let r of raw[group])data.push({...r,kind});
    if(!data.length)data=[raw]
   }
  }
 }
 if(!data?.length)throw Error('No catalog rows found. Select a list, a catalog object or a column table.');
 return {data,format}
}
const numberOf=v=>(typeof v==='number'||typeof v==='string'&&v.trim())&&Number.isFinite(+v)?+v:null;
const cleanText=v=>typeof v==='string'||typeof v==='number'?String(v).trim().replace(/[\u0000-\u001f]/g,'').slice(0,120):'';
function interpret(input,mission){
 if(!input||typeof input!=='object'||Array.isArray(input))return;
 let r=Object.fromEntries(Object.entries(input).map(([k,v])=>[k.toLowerCase(),v]));
 let raw=cleanText(r.kind||r.type||r.object_type||r.otype||r.target_classification||r.classification||r.classlabel_dsc);
 let gaia=r.source_id!=null||r.phot_g_mean_mag!=null||r.designation?.toString?.().startsWith('Gaia');
 let name=cleanText(r.pl_name||r.name||r.target_name||r.main_id||r.designation||r.object_name||r.target||(r.source_id!=null?'Gaia DR3 '+r.source_id:''));
 if(!name)return;
 let quasar=/quasar|^qso$/i.test(raw);let kind=quasar?'black hole':r.pl_name?'planet':/black[\s_-]*hole|^bh$|^smbh$/i.test(raw)?'black hole':/constellation/i.test(raw)?'constellation':/nebula|^PN$|^HII$|^SNR$/i.test(raw)?'nebula':/galax|^G$/i.test(raw)?'galaxy':/planet/i.test(raw)?'planet':/star|stellar|^\*$/i.test(raw)?'star':gaia&&(!raw||raw==='single_star')?'star':r.target_name||r.obs_collection||gaia?'field':null;
 if(!kind)return;
 const ra=numberOf(r.ra??r.s_ra??r.ra_deg??r.ra_icrs??r.raj2000??r.ra_icrs_deg),dec=numberOf(r.dec??r.s_dec??r.dec_deg??r.de_icrs??r.dej2000);
 if((ra===null)!==(dec===null)||ra<0||ra>=360||dec< -90||dec>90)return;
 const plx=numberOf(r.parallax??r.plx),dist=numberOf(r.sy_dist??r.distance_pc??r.dist_pc??r.pc??r.r_med_geo)??(numberOf(r.distance_ly)/LY);
 let pc=dist>0?dist:plx>0?1000/plx:null;
 const estimated=pc===null||pc>1e10;
 if(estimated)pc=kind==='galaxy'?15000000:kind==='nebula'?1200:300;
 let source=mission||cleanText(r.obs_collection||r.telescope||r.mission||r.catalog)||(gaia?'Gaia format':r.pl_name?'NASA format':'Imported');
 let lines=r.lines??r.segments??(Array.isArray(r.members||r.stars)?[r.members||r.stars]:[]);
 if(Array.isArray(lines)&&typeof lines[0]==='string')lines=[lines];
 lines=Array.isArray(lines)?lines.filter(Array.isArray).map(a=>a.map(cleanText).filter(Boolean)).filter(a=>a.length>1):[];
 if(kind==='constellation'&&!lines.length&&ra===null)return;
 if(kind==='field'&&ra===null)return;
 let hostname=cleanText(r.hostname||r.host||r.host_star||r.star||r.parent);
 if(kind==='planet'&&!hostname)hostname=name.replace(/\s+[b-z]$/i,'')===name?name+' host':name.replace(/\s+[b-z]$/i,'');
 let row=kind==='planet'?{__source:source,pl_name:name,hostname,pl_rade:numberOf(r.pl_rade??r.radius_earth??r.radius),pl_bmasse:numberOf(r.pl_bmasse??r.mass_earth??r.mass),pl_orbper:numberOf(r.pl_orbper??r.period_days??r.period),pl_eqt:numberOf(r.pl_eqt??r.temperature),sy_dist:estimated?null:pc,st_teff:numberOf(r.st_teff),st_mass:numberOf(r.st_mass),st_rad:numberOf(r.st_rad),ra,dec}:null;
 let rec={category:quasar?'Quasar':undefined,kind,name,source,pc,estimated,ra,dec,mag:numberOf(r.phot_g_mean_mag??r.magnitude??r.mag),bp:numberOf(r.bp_rp),temp:numberOf(r.teff_gspphot??r.st_teff??r.temperature),radiusPc:clamp(numberOf(r.radius_pc)||12,.02,1000),lines,row};
 if(gaia&&r.source_id!=null)rec.aliases=[String(r.source_id),'Gaia DR3 '+r.source_id];
 return rec
}
function putRecord(r){
 const existing=aliasesByName.get(canonical(r.name));
 let k;
 if(r.kind==='planet'){
  if(existing?.startsWith('0/0/'))return;
  install([r.row]);k=aliasesByName.get(canonical(r.name));
  if(!k)return
 }else if(r.kind==='galaxy'){
  k=existing&&!existing.includes('/')?existing:String(7000000000+hash('catalog:'+canonical(r.name))%1000000000);
  while(records.has(k)&&k!==existing)k=String(+k+1)
 }else{
  if(r.kind==='star'&&existing==='0/0')return;
  k=existing?.split('/').length===2&&(records.get(existing)?.kind===r.kind||!records.has(existing)&&r.kind==='star')?existing:
    '0/'+({'star':'h','nebula':'n','black hole':'b','field':'f','constellation':'c'})[r.kind]+slug(r.name);
 }
 let old=records.get(k);
 if(old&&r.ra==null&&old.ra!=null){r.ra=old.ra;r.dec=old.dec;r.pc=old.pc;r.estimated=old.estimated}
 if(!r.aliases&&old?.aliases)r.aliases=old.aliases;
 bindRec(k,r);imported.set(k,r);return k
}
async function ingest(text,mission,silent=false){
 const {data,format}=parseCatalog(text);
 let skipped=0,unique=new Set(),kinds=new Set();
 for(let i=0;i<data.length;i++){
  try{
   const r=interpret(data[i],mission),k=r&&putRecord(r);
   if(k){unique.add(k);kinds.add(r.kind)}else skipped++
  }catch{skipped++}
  if(i%600===599)await new Promise(resolve=>setTimeout(resolve,0))
 }
 if(!unique.size)throw Error('No usable objects. Check names, types and coordinates.');
 rebuildGroups();revision++;
 const kept=await saveObjects();
 importReport=format+' · '+unique.size.toLocaleString()+' loaded · '+skipped+' skipped'+(kept?'':' · session only');
 refreshStatus();if(!silent)toast(importReport);return unique.size
}
function catalogDB(write){
 return new Promise((resolve,reject)=>{
  let request=indexedDB.open('HelionSky',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('sky');
  request.onerror=()=>reject(request.error);
  request.onsuccess=()=>{
   const db=request.result,tx=db.transaction('sky',write?'readwrite':'readonly'),table=tx.objectStore('sky');
   const q=write?table.put([...imported.values()],'catalog'):table.get('catalog');
   tx.oncomplete=()=>{db.close();resolve(q.result)};
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
async function saveObjects(){try{await catalogDB(true);return true}catch{return store('sky',Array.from(imported.values()))}}
async function restoreObjects(){
 let data;try{data=await catalogDB(false)}catch{}
 data??=read('sky',[]);
 if(!Array.isArray(data)||!data.length)return;
 for(let r of data)putRecord(r);rebuildGroups();revision++;importReport=imported.size.toLocaleString()+' cached sky objects';refreshStatus()
}
const gaiaQuery='SELECT TOP 25000 source_id, ra, dec, parallax, phot_g_mean_mag, bp_rp FROM gaiadr3.gaia_source WHERE phot_g_mean_mag < 7.5 AND parallax > 0 ORDER BY phot_g_mean_mag ASC';
const gaiaURL='https://gea.esac.esa.int/tap-server/tap/sync?REQUEST=doQuery&LANG=ADQL&FORMAT=json&QUERY='+encodeURIComponent(gaiaQuery);
async function loadBundledCatalogs(){
 if(typeof bundledCatalogs==='undefined')return;
 for(const [key,source] of [['nasa','NASA Exoplanet Archive'],['gaia','Gaia DR3']]){
  if(!bundledCatalogs[key])continue;
  try{
   if(key==='nasa'){
    await streamRows(bundledCatalogs.nasa);
    nasaStatus=archive.size.toLocaleString()+' exoplanets · bundled NASA';
   }else{
    if(![...imported.values()].some(r=>r.source==='Gaia DR3'))await ingest(JSON.stringify(bundledCatalogs.gaia),source,true);
    importReport='Bundled Gaia DR3 · '+imported.size.toLocaleString()+' sky objects';
   }
  }catch(e){console.warn('Catalog loading failed',key,e)}
 }
 refreshStatus()
}
function launcherMode(){return false}
async function gaiaSync(){
 if(gaiaBusy)return;gaiaBusy=true;importReport='Reading ESA Gaia DR3…';refreshStatus();
 try{
  let res=await fetch(launcherMode()?'/gaia.json':gaiaURL,{signal:AbortSignal.timeout(90000),credentials:'omit'});
  if(!res.ok)throw Error();
  await ingest(await res.text(),'Gaia DR3',true)
 }catch(err){importReport=err instanceof SyntaxError?'Gaia returned an unreadable response. Try importing its JSON table.':'Gaia offline · local data retained.'}
 finally{gaiaBusy=false;refreshStatus()}
}
install(offline);
catalogStart();

const quad=`#version 300 es
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`;
const common=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D noiseTex,skyTex;
uniform vec2 res,shift;
uniform mat3 view;
uniform float tm,skyGain,fov;
uniform int detail;
in vec2 uv;
out vec4 frag;
const float PI=3.14159265;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 ray(){vec2 v=(uv-.5-shift)*vec2(res.x/res.y,1.)*2.*fov;return normalize(view*vec3(v,1.));}
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float n(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec2 z=textureLod(noiseTex,(i.xy+vec2(37,17)*i.z+f.xy+.5)/256.,0.).rg;
 return mix(z.x,z.y,f.z);
}
float fb(vec3 p,int depth){
 float a=.5,v=0.;
 for(int i=0;i<10;i++){if(i>=depth)break;v+=a*n(p);p=p.yzx*2.07+vec3(11.,-9.,3.);a*=.505;}
 return v;
}
vec3 sky(vec3 rd){
 vec2 st=vec2(atan(rd.x,-rd.z)/(2.*PI)+.5,asin(clamp(rd.y,-1.,1.))/PI+.5);
 return textureLod(skyTex,st,0.).rgb*skyGain;
}
`;
const bakeSky=common+`
float dustStar(vec2 p,float rarity){
 vec2 k=floor(p);float h=hash(k);if(h<rarity)return 0.;
 float r=length(fract(p)-.5);
 return (exp(-r*r*44.)+.09*exp(-r*5.))*(.19+.81*pow(hash(k+5.29),4.));
}
void main(){
 float b=(uv.y-.5)*PI,a=(uv.x-.5)*2.*PI;
 vec3 d=vec3(sin(a)*cos(b),sin(b),-cos(a)*cos(b));
 vec3 p=d*3.7+vec3(7.4,8.,2.);
 float f=fb(p,6);
 float band=d.y-.33*d.x+.13*d.z+.46*(f-.46);
 float lane=exp(-abs(band)*7.5);
 float q=fb(p*2.7+f*2.,8);
 float r=fb(p*7.1+q*2.,8);
 float cloud=pow(sat(q*1.37+.34*r-.17),3.);
 float dark=smoothstep(.35,.76,r+.18*q)*exp(-abs(band-.012)*17.);
 vec3 col=vec3(.006,.011,.023)+vec3(.018,.037,.068)*f*f;
 vec3 tint=mix(vec3(.19,.37,.59),vec3(.53,.34,.27),smoothstep(.4,.65,f));
 col+=tint*(lane*.92+.095)*cloud*(1.04-dark);
 col+=vec3(.33,.37,.43)*pow(r,3.)*(.18+lane)*(.6+.4*hash(gl_FragCoord.xy))*(1.-dark);
 vec2 s=uv*vec2(2.,1.);
 float st=dustStar(s*290.,.966)+dustStar(s*620.,.966)+dustStar(s*990.,.952);
 col+=st*(.48+.92*lane)*mix(vec3(.67,.79,1.),vec3(1.,.87,.75),hash(floor(s*290.)));
 col+=pow(hash(gl_FragCoord.xy),18.)*(.026+lane*.23)*(1.-dark);
 frag=vec4(col,1.);
}`;
const background=common+`
uniform vec3 sunDir,lightColor;
uniform float flare;
uniform int ground;
void main(){
 vec3 rd=ray();
 vec3 c=sky(rd)+vec3(.003,.006,.013);float ds=length(rd-sunDir);
 float h=abs(rd.y-sunDir.y);
 if(flare>0.){
  c+=lightColor*flare*(.0015/(.00045+ds*ds)+.058/(.12+ds*3.)+.35*exp(-h*490.-ds*6.)+.11*exp(-h*70.-ds*5.));
  c+=vec3(1.,.96,.84)*flare*(1.-smoothstep(.008,.012,ds));
 }
 if(ground>0){
  float x=exp(-max(0.,rd.y)*5.);
  vec3 haze=mix(vec3(.12,.24,.4),vec3(.87,.64,.45),pow(sat(dot(rd,sunDir)),5.));
  c=mix(c,haze*(.38+.62*x),sat(.3+.67*x));
 }
 frag=vec4(c,1.);
}`;
const pointVert=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec4 color;
uniform mat3 view;
uniform vec3 eye;
uniform vec2 res;
uniform float fov,scale,fog;
uniform int fuzzy;
uniform vec3 exclude;
uniform float clipSelf;
out vec4 tint;
void main(){
 vec3 v=(pos-eye)*view;
 gl_Position=vec4(v.x*res.y/res.x/fov,v.y/fov,0.,v.z);
 float d=length(pos-eye),opacity=fog;
 float sz=clamp(scale*color.a/max(.16,d),.64,56.);
 if(fuzzy==0){
  sz=clamp(scale*color.a/(d+11.),.7,3.6);
  opacity*=smoothstep(.0001,.001,d);
 }else if(fuzzy==2){
  sz=clamp(scale*color.a,1.1,7.);
  float w=1.-smoothstep(.55,7.,d);
  sz=mix(min(sz,1.85),sz,w);opacity*=.008+.992/(1.+d*d*3.);opacity*=smoothstep(.000001,.00001,d);
 }else if(fuzzy==3){
  sz=clamp(scale*color.a,1.,3.7);opacity*=smoothstep(.00001,.0002,d)*(1.-smoothstep(.30,.49,d));
 }else if(fuzzy==1){
  opacity*=1.-smoothstep(49.,70.,d);
 }
 if(clipSelf>.5&&distance(pos,exclude)<.000002)opacity=0.;
 gl_PointSize=sz*3.2;
 tint=vec4(color.rgb,min(1.,sz*.74)*opacity);
}`;
const pointFrag=`#version 300 es
precision highp float;
precision highp int;
in vec4 tint;out vec4 frag;
uniform int fuzzy;
void main(){
 vec2 p=gl_PointCoord-.5;float r=length(p);
 if(r>.5)discard;
 float a=exp(-r*r*80.)+.12*exp(-r*7.);
 if(fuzzy==1){
  float phi=tint.r*43.;
  p=mat2(cos(phi),sin(phi),-sin(phi),cos(phi))*p;
  p.y*=1.1+2.1*fract(phi);
  float d=length(p);
  float arm=.5+.5*cos(atan(p.y,p.x)*2.+log(.03+d)*6.);
  a=.14*exp(-r*10.)+exp(-d*17.)*1.8+(.26+.72*arm*arm)*exp(-d*6.)*(1.-smoothstep(.28,.45,d));
 }
 frag=vec4(tint.rgb*a*tint.a,1.);
}`;

const galaxyDust=common+`
uniform vec3 eye,shape;
uniform int elliptic;uniform float strength;
void main(){
 vec3 rd=ray();
 float plane=1.-smoothstep(.5,3.5,abs(eye.y));
 vec3 inner=vec3(0.);
 if(plane>.001&&length(eye.xz)<30.){
  float column=exp(-abs(rd.y+.09*eye.y)*7.);
  float u=fb(rd*6.+eye*.098+shape.x,4);
  float clumps=fb(rd*29.+u*3.+eye*.38,5);
  float light=(.35+.65*max(0.,dot(rd,normalize(-eye+vec3(.0001)))));
  inner=mix(vec3(.17,.32,.51),vec3(.63,.39,.27),smoothstep(.41,.69,u))*column*light*plane*
     pow(clamp(clumps+u*.49-.24,0.,1.),2.2)*(1.-smoothstep(20.,30.,length(eye.xz)));
 }
 float t=-eye.y/rd.y;
 if(t<=0.){frag=vec4(inner*strength,1.);return;}
 vec3 p=eye+rd*t;
 float s=length(p.xz)/27.;
 if(s>1.32){frag=vec4(inner*strength,1.);return;}
 float a=atan(p.z,p.x),spin=shape.x+shape.y*log(.115+s*3.75);
 float q=fb(p*.42+shape.x,5);
 float ridge=fb(p*1.47+vec3(q*3.),5);
 float arm=.5+.5*cos((a-spin+q*.98-.46)*shape.z);
 float cloud=pow(sat(q+.54*ridge-.22),2.4);
 float armMask=pow(arm,3.)*.81+.19;
 float density=smoothstep(.0,.07,s)*(1.-smoothstep(.63,1.11,s))*(1.-s*.43);
 float shadow=smoothstep(.56,.73,ridge)*.61;
 vec3 c=mix(vec3(.38,.59,1.),vec3(1.,.45,.36),smoothstep(.56,.8,q));
 c*=density*armMask*(.091+.89*cloud)*(1.-shadow);
 float fil=fb(p*4.7+ridge*3.,4);float dustLane=pow(arm,5.)*smoothstep(.42,.72,fil+.17*q);c*=1.-.83*dustLane;c+=density*armMask*(vec3(.9,.15,.32)*2.3*smoothstep(.68,.87,fil+.08*ridge)+vec3(.19,.38,.85)*pow(ridge,3.)*1.6);c+=vec3(1.,.72,.42)*.13*exp(-s*5.)*pow(arm,2.);
 float lane=fb(vec3(p.xz*2.6,shape.x)+ridge*1.8,4);c*=1.-.56*armMask*smoothstep(.42,.68,lane);c+=vec3(.31,.56,1.)*pow(arm,8.)*density*pow(fil,2.)*.76;c+=vec3(1.,.64,.34)*exp(-length(p.xz*vec2(.38,1.5))*.7)*.32;if(elliptic==1)c=vec3(.83,.68,.58)*(.14+.24*cloud)*(1.-smoothstep(.1,1.,s));
 c+=vec3(1.,.72,.48)*(.61*exp(-s*12.)+.12*exp(-s*3.1))*(.69+q*.61);
 frag=vec4(strength*(inner+c*smoothstep(.08,4.4,abs(eye.y))),1.);
}`;
let dustProg=null;

const sphere=common+`
uniform vec3 ro,light,base,axis;
uniform float seed,spin,rings;
uniform int type,earth,jet,giant,biosphere,quasar;
uniform sampler2D globe,seaMap;
float band(float x){return textureLod(noiseTex,vec2(x,.37),0.).x;}
float ring(vec3 p){
 float d=length(p),t=1.-smoothstep(2.26,2.31,d);
 float w=smoothstep(1.19,1.24,d)*t;
 float tex=band(d*.27)*.32+band(d*2.73)*.28+band(d*8.)*.2+band(d*.062)*.2;
 float gap=1.-smoothstep(.019,.025,abs(d-1.95));
 float main=smoothstep(1.48,1.56,d)*(1.-smoothstep(1.925,1.94,d));
 float cut=1.-.85*(1.-smoothstep(.004,.008,abs(d-2.19)));
 return w*cut*(1.-gap*.94)*(.18+main*.41+.26*smoothstep(1.96,1.99,d))*(.55+tex);
}
vec3 gas(vec3 p){
 float s=p.y;
 float u=fb(p*vec3(3.,10.,3.)+seed,4);
 float z=fb(p*vec3(11.,23.,11.)+u*3.,4+detail);
 float w=.055*(u-.5)+.045*(z-.5);
 float eddy=fb(p*58.+z*2.5,3+detail);
 float v=s+w+.008*(eddy-.5);
 float a=n(vec3(v*10.,seed,8.)),b=n(vec3(v*33.,seed,1.));
 float belt=band(v*.43+seed*.02)*.17+band(v*1.8)*.066+band(v*4.9)*.033;
 float jet=.36*a+.26*b+belt+.17*eddy+.09*z;
 vec3 c=mix(base*.42,base*1.33+vec3(.09,.074,.053),smoothstep(.15,.84,jet));
 c+=vec3(.08,.068,.062)*smoothstep(.69,.8,jet);
 c*=1.-.32*smoothstep(.52,1.,abs(s));
 return c;
}
vec3 land(vec3 p,float mu,float v,vec3 rd){
 vec3 k=p*3.12+seed;
 float a=fb(k,4);
 float h=fb(k+1.65*(a-.5),5+detail);
 float m=fb(k*5.5+h,4+detail);
 float micro=fb(k*41.+m*3.,3+detail);
 float ridge=pow(1.-abs(m-.47)*2.,4.);
 float high=h+.065*(micro-.5)+.054*ridge;
 float lat=abs(p.y)+.4*(m-.5);
 float spec=pow(sat(dot(reflect(rd,normalize(ro+rd*(-dot(ro,rd)-sqrt(max(0.,pow(abs(dot(ro,rd)),2.)-dot(ro,ro)+1.))))),light)),48.);
 float water=type==1 ? 1.-smoothstep(.50,.506,high) : 0.;
 vec3 col=base*(.38+.8*h+.34*micro+.14*ridge);
 if(type==1){
  vec3 dry=mix(vec3(.25,.34,.19),vec3(.65,.5,.31),smoothstep(.45,.64,a));
  dry=mix(dry,vec3(.55,.51,.4),smoothstep(.55,.78,high));
  vec3 ocean=mix(base*.38,base*1.12,smoothstep(.31,.52,high));
  col=mix(dry,ocean,water);
  col=mix(col,vec3(.81,.87,.91),smoothstep(.79,.93,lat+max(high-.56,0.)*.82));
 }
 if(earth==1){vec2 st=vec2(.5+atan(-p.z,p.x)/6.2831853,.5-asin(clamp(p.y,-1.,1.))/3.14159265);float lod=max(0.,log2(325.*max(length(dFdx(p)),length(dFdy(p)))));col=textureLod(globe,st,lod).rgb*1.19;water=textureLod(seaMap,st,lod).r;}
 if(type==3)col=mix(col*.73,vec3(.87,.91,.95),smoothstep(.38,.68,h+.15*ridge));
 if(type==2)col=mix(col,vec3(.93,.85,.74),smoothstep(.92,1.01,lat));
 if(biosphere==1)col=mix(col,vec3(.08,.31,.115)*(.62+micro),smoothstep(.42,.66,m)*(1.-water)*(1.-smoothstep(.55,.85,lat)));if(biosphere==2)col+=vec3(.0,.26,.24)*water*smoothstep(.47,.68,m);float bump=(earth==1?.08:1.)*high*(1.-water)+.012*micro;
 vec2 slope=vec2(dFdx(bump),dFdy(bump))/max(.0001,length(dFdx(p))+length(dFdy(p)));
 col*=clamp(1.-dot(slope,vec2(.045,.034)),.6,1.32);
 col*=.026+.99*pow(max(0.,mu),.61);
 col+=vec3(.85,.81,.71)*water*spec*sat(mu*3.)*.8;
 if(type==4){
  float heat=1.-smoothstep(.0,.055,abs(h-.485)+.05*(micro-.42));
  col+=vec3(1.1,.235,.025)*heat*heat*(.5+micro);
 }
 if(type==1){
  vec3 wp=p;wp.xz=rot(.06*spin)*wp.xz;
  float cloud=fb(wp*6.9+vec3(seed,1.,3.)+vec3(m*.63,a*1.9,h*.76),5+detail);
  float alpha=smoothstep(.49,.76,cloud+.085*(micro-.5))*.92;
  col=mix(col,vec3(.945,.96,1.)*(.041+.96*pow(max(0.,mu),.52)),alpha);
 }
 return col;
}
vec3 hole(vec3 rd,float b,float c){
 vec3 center=normalize(-ro);
 vec3 tangent=normalize(rd-center*dot(rd,center));
 vec3 lensed=normalize(center*cos(1.15/max(c-.69,.16))+tangent*sin(1.15/max(c-.69,.16)));
 vec3 col=mix(sky(rd),sky(lensed),1.-smoothstep(2.,5.8,c));
 vec3 right=normalize(cross(axis,center));
 vec3 up=cross(center,right);
 vec2 p=vec2(dot(tangent,right),dot(tangent,up))*c;
 float tilt=dot(axis,center);
 float d=length(vec2(p.x,p.y/(.02+abs(tilt))));
 float ring=abs(c-1.015),arc=c+.5*abs(p.y)-.29;
 float y=p.y*sign(tilt+.0001);
 float rr=mix(d,arc*1.78,smoothstep(.23,.92,y));
 float acc=smoothstep(1.11,1.51,rr)*(1.-smoothstep(2.,5.3,rr));
 float t=atan(p.y,p.x)+spin;
 float a=n(vec3(rr*21.,t*.79,1.))+.42*n(vec3(rr*75.,t*1.36,4.));
 float glow=exp(-ring*14.)*.51+exp(-ring*108.)*1.8;
 float k=sat(.56+.35*p.x/max(.9,c));
 vec3 hot=mix(vec3(.94,.21,.045),vec3(1.,.93,.73),pow(k,1.55));
 float beam=.5+k*1.1;
 col+=hot*(glow+acc*(a+.1)*beam+.24*exp(-abs(p.y)*2.-.35*c));
 col+=hot*exp(-abs(c-1.15)*4.)*.36;
 if(jet==1){float shear=atan(p.y,p.x)+spin*4./max(.8,rr);float ed=fb(vec3(cos(shear)*rr,sin(shear)*rr,rr*9.)+seed,5);float stream=.5+.5*sin(rr*73.+ed*10.+3.*shear);col+=mix(vec3(.18,.42,1.),vec3(1.,.63,.27),smoothstep(1.,3.,rr))*acc*(ed*1.6+stream*.65);col+=vec3(.28,.52,1.)*exp(-ring*34.)*1.6;}col*=smoothstep(.958,.99,c);
 return col;
}
void main(){
 vec3 rd=ray();float b=-dot(ro,rd);if(b<=0.)discard;
 float d=length(cross(ro,rd));float mu=0.,alpha=0.;
 vec3 col=vec3(0.);
 if(type==7){
  if(d>5.8)discard;
  vec3 disk=hole(rd,b,d);if(quasar>0){vec3 nearV=ro+rd*b;float h=abs(dot(nearV,axis));float band=exp(-h*(2.2+.75*sin(seed)))*exp(-.37*d);float knot=fb(nearV*4.+vec3(0.,tm*.22,0.),5);disk+=vec3(.7,.31,.1)*band*(.2+1.3*knot)*smoothstep(1.,1.45,d);disk+=vec3(.5,.64,1.)*exp(-abs(d-1.052)*30.)*(quasar==2?1.45:.7);disk=1.-exp(-disk*(quasar==2?1.43:1.18));}
  if(jet==1&&quasar!=2&&d>1.02){
   vec3 v=ro+b*rd;
   vec3 along=axis-rd*dot(axis,rd);
   float facing=length(along);
   along/=max(.001,facing);
   float h=dot(v,along),z=abs(h);
   float drift=z*.027*sin(z*3.-tm*.32+seed);
   float radius=.075+.086*z;
   float t=abs(dot(v,cross(rd,along))+drift)/radius;
   if(t<3.){
    float flow=z*3.7-tm*1.3;
    float plasma=fb(vec3(t*1.8,flow,seed+sign(h)),4);
    float shock=pow(.5+.5*cos(flow*2.+plasma*4.),4.);
    float fade=smoothstep(1.,1.5,z)*(1.-smoothstep(2.3,5.75,z))*facing;
    vec3 ion=mix(vec3(.36,.11,.84),vec3(.22,.78,1.),exp(-t*t*2.));
    disk+=ion*fade*exp(-t*t)*(.26+plasma*.84+shock*.72)*(h>0.?1.:.48);
   }
  }
  float alpha=skyGain>.0||d<1.02?1.:clamp(max(max(disk.r,disk.g),disk.b)*1.8,0.,1.);
  frag=vec4(disk/max(alpha,.001),alpha*(1.-smoothstep(4.5,5.8,d)));return;
 }
 float limb=1.;if(giant==1){vec3 rim=normalize(ro+b*rd+vec3(.000001));limb=.96+.19*(fb(rim*3.8+seed+tm*.017,5)-.45)+.05*(fb(rim*17.+seed,3)-.5)-.085*rim.y*rim.y;d/=limb;}float t=b-limb*sqrt(max(0.,1.-d*d));
 if(d<1.){
  vec3 normal=normalize(ro+t*rd);
  vec3 z=normalize(cross(vec3(1.,0.,0.),axis));vec3 x=cross(axis,z);
  vec3 p=vec3(dot(normal,x),dot(normal,axis),dot(normal,z));
  p.xz=rot(spin)*p.xz;
  mu=dot(normal,light);float face=sat(-dot(normal,rd));alpha=1.;
  if(type==6){
   vec3 uvw=p*(giant==1?3.5:9.)+seed;
   float f=fb(uvw+fb(uvw*.7,4)*2.,5+detail);
   float spots=fb(p*31.+3.*f,4);
   col=base*(.53+.81*f+.38*spots+.33*n(p*275.))*(.54+.58*pow(face,.4));
   if(giant==1){float granules=fb(p*22.+seed+tm*.032,5);col*=.72+.53*granules;col+=vec3(.33,.095,.01)*pow(1.-face,2.)*granules;float cells=fb(p*4.7+seed+tm*.015,5);col*=.42+1.08*smoothstep(.27,.66,cells);col+=vec3(1.,.23,.035)*pow(cells,3.)*2.;}col+=(jet>=2?vec3(.08,.19,.38):vec3(.31,.15,.01))*smoothstep(.31,.81,f);
  }else{
   if(type==0)col=gas(p)*(.018+1.06*pow(max(0.,mu),.59));
   else col=land(p,mu,face,rd);
   if(rings>0.){
    float l=-dot(normal,axis)/dot(light,axis);
    if(l>0.)col*=1.-sat(ring(normal+l*light)*1.07);
   }
   vec3 atm=type==1 ? vec3(.19,.55,1.) : type==2 ? vec3(.9,.44,.22) : type==5 ? vec3(.05) : mix(base,vec3(.65,.81,1.),.44);
   col+=atm*(pow(1.-face,3.)*.53+pow(1.-face,12.)*.41)*smoothstep(-.38,.6,mu);
   col+=vec3(.008,.014,.026)*(.7+.3*face);
  }
 }else{
  float e=d-1.;vec3 normal=normalize(ro+b*rd);
  float fuel=smoothstep(-.47,.81,dot(normal,light));
  if(type==6){
   float warp=fb(normal*9.+seed,4);
   col=base*vec3(1.,.74,.49);alpha=.83*exp(-e*4.5)+.63*exp(-e*35.)+.42*exp(-e*(6.+16.*warp))*warp;
   if(jet>=2){float q=length(cross(normal,normalize(axis-rd*dot(axis,rd))));float beam=exp(-q*18.)*(.72+.23*sin(tm*6.+seed))*exp(-e*.54);col=mix(base,vec3(.95,.98,1.),beam);alpha+=beam*(1.-smoothstep(2.5,3.1,d));}
  }else if(type!=5){
   col=type==1 ? vec3(.24,.59,1.) : mix(base,vec3(.85,.86,1.),.47);
   alpha=(.69*exp(-e*116.)+.23*exp(-e*23.)+.065*exp(-e*5.))*fuel;
  }
 }
 if(rings>0.){
  float u=-dot(ro,axis)/dot(rd,axis);
  if(u>0.&&(d>=1.||u<t)){
   vec3 p=ro+u*rd; float r=length(p);
   float a=sat(1.22*ring(p));
   float shade=dot(p,light)<0. ? smoothstep(.96,1.055,length(cross(p,light))) : 1.;
   vec3 rc=mix(vec3(.08,.092,.12),vec3(.95,.84,.7),shade)*(.62+.44*band(r*.094)+.16*band(r*3.));
   float outA=a+alpha*(1.-a);
   col=(rc*a+col*alpha*(1.-a))/max(outA,.001);alpha=outA;
  }
 }
 if(alpha<.002)discard;
 col+=(hash(gl_FragCoord.xy)-.5)*.008;
 frag=vec4(col,sat(alpha));
}`;

const terrainBake=common+`
uniform float seed,span;
uniform vec2 landing;
uniform sampler2D relief;
uniform vec2 tile,corner;
float elevation(vec2 p){
 vec3 a=vec3(p*.19,seed);
 float m=fb(a,4);
 float r=0.,w=.55;
 a.xy+=m*1.42;
 for(int i=0;i<8;i++){
  float e=1.-abs(n(a)-.48)*2.;
  r+=w*e*e;
  w*=.45;a=a.yzx*2.09+vec3(7.3,4.,-2.);
 }
 // World-scale ridge belts, erosion terraces and impact basins.
 float baseHeight=(r*.94+m*.63-.58)*1.55;
 float province=fb(vec3(p*.047,seed+17.),3);
 float flats=smoothstep(.25,.72,province);
 float level=baseHeight*7.;
 float bench=(floor(level)+smoothstep(.25,.76,fract(level)))/7.;
 vec2 cell=p*.23+.5;
 float radius=length(fract(cell)-.5);
 float size=.12+.24*n(vec3(floor(cell),seed));
 float x=radius/size;
 float rim=.11*exp(-68.*(x-1.)*(x-1.))-.21*(1.-smoothstep(.5,1.,x));
 return mix(baseHeight,bench,flats)*(.55+.66*flats)+rim*smoothstep(.46,.64,n(vec3(floor(cell),seed+13.)));

}
void main(){
 vec2 coord=tile+(gl_FragCoord.xy-corner-1.5)/32.;
 float h=clamp(elevation(coord)*.32+.42,0.,.99999);
 if(span>0.){vec2 uv=landing+coord/span;vec3 el=texture(relief,clamp(uv,.002,.998)).rgb*255.;float km=(dot(el,vec3(256.,1.,.00390625))-32768.)*.001;float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));h=mix(h,clamp(.452+km*.032,.001,.999),smoothstep(0.,.035,edge));}
 frag=vec4(floor(h*255.)/255.,fract(h*255.),0.,1.);
}`;
const terrainVert=common.replace('in vec2 uv;','vec2 uv;').replace('out vec4 frag;','')+`
layout(location=0) in vec2 vertex;
uniform vec3 eye;
uniform vec2 tile,corner;
uniform sampler2D heights;
uniform int type;
out vec3 position;
out float ht;
out vec3 slope;
float readH(ivec2 p){vec2 a=texelFetch(heights,p,0).rg;return (a.x+a.y/255.-.42)/.32;}
void main(){
 vec2 p=tile+vertex/32.;
 ivec2 t=ivec2(corner+vertex+1.);
 ht=readH(t);
 float a=readH(t-ivec2(1,0))-readH(t+ivec2(1,0));
 float b=readH(t-ivec2(0,1))-readH(t+ivec2(0,1));
 slope=vec3(a,.0625,b);
 position=vec3(p.x,type==1?max(.10,ht):ht,p.y);
 vec3 v=(position-eye)*view;
 gl_Position=vec4(v.x*res.y/res.x/fov,v.y/fov,v.z*1.0001-.004,v.z);
}`;
const terrainFrag=common.replace('in vec2 uv;','vec2 uv;')+`
in vec3 position;
in float ht;
in vec3 slope;
uniform vec3 eye,base,sunDir;
uniform int type;
void main(){
 vec3 rd=normalize(position-eye);
 float range=length(position-eye);
 float grain=fb(position*31.,3+detail);
 float strata=fb(position*vec3(3.,22.,3.)+grain*.39,4);
 vec3 normal=normalize(normalize(slope)+vec3(grain-.5,0.,strata-.5)*.75);
 vec3 stone=base*(.37+.78*grain)*(.66+.74*strata);
 if(type==1)stone=mix(vec3(.26,.26,.21),vec3(.28,.42,.21),grain)*(.67+.6*strata);
 float cap=smoothstep(.36,.78,ht+grain*.11)*smoothstep(.3,.68,normal.y);
 if(type==1||type==3)stone=mix(stone,vec3(.86,.9,.94),cap);
 vec3 col=stone*(.18+.94*max(dot(normal,sunDir),0.))+.076*vec3(.52,.66,1.)*normal.y;
 if(type==4)col+=vec3(1.,.22,.02)*(1.-smoothstep(-.15,-.05,ht+.12*grain));
 if(type==1&&ht<.101){
  float wave=n(vec3(position.xz*vec2(76.,256.),tm*.32));
  vec3 surface=normalize(vec3(.04*(grain-.5),1.,.11*(wave-.5)));
  col=mix(vec3(.018,.099,.145),vec3(.14,.32,.43),sat(.33+ht*2.));
  col+=vec3(.34,.43,.55)*pow(sat(1.+dot(rd,surface)),4.);
  col+=vec3(1.,.86,.63)*pow(sat(dot(reflect(rd,surface),sunDir)),170.);
 }
 vec3 haze=mix(vec3(.12,.24,.4),vec3(.87,.64,.45),pow(sat(dot(rd,sunDir)),5.));
 col=mix(col,haze,1.-exp(-range*.12));
 frag=vec4(col,1.);
}`;
let terrainMesh,tiles=[],heightMap,heightFbo,terrainBaker,tileSeed=-1;
const tileResolution=131;
function mesh(){
 if(terrainMesh)return;
 let v=[],z=64,idx=[];
 for(let j=0;j<=z;j++)for(let i=0;i<=z;i++){
  v.push(2*i,2*j);
  if(i<z&&j<z){let t=j*(z+1)+i;idx.push(t,t+1,t+z+1,t+1,t+z+2,t+z+1)}
 }
 terrainMesh=buffer(new Float32Array(v),2);
 gl.bindVertexArray(terrainMesh.vao);terrainMesh.ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,terrainMesh.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);gl.bindVertexArray(null);terrainMesh.n=idx.length;
 terrainBaker=program(quad,terrainBake);
 heightMap=texture(2,12*tileResolution,12*tileResolution,gl.RG8,gl.RG,null);
 heightFbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,heightFbo);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,heightMap,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
function terrain(){
 mesh();
 let size=4,cx=Math.floor(eye[0]/size),cz=Math.floor(eye[2]/size);
 if(tiles.cx!==cx||tiles.cz!==cz||tileSeed!==obj.seed){
  let old=tileSeed===obj.seed?new Set(tiles.filter(t=>t.ready).map(t=>t.id)):new Set();
  tileSeed=obj.seed;tiles=[];tiles.cx=cx;tiles.cz=cz;
  for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)if(i*i+j*j<32){
   let x=cx+i,z=cz+j,id=x+','+z,p=[x*size,z*size],corner=[(x%12+12)%12*tileResolution,(z%12+12)%12*tileResolution];
   tiles.push({p,corner,id,ready:old.has(id),radius:i*i+j*j})
  }
  tiles.sort((a,b)=>a.radius-b.radius)
 }
 // Only bake visible tiles. Recheck visibility on turns, even within one cell.
 const visibleTile=t=>(t.p[0]+2-eye[0])*front[0]+(t.p[1]+2-eye[2])*front[2]>=-3.6;
 let budget=prefs.quality===0?8:16, baking=false;
 for(const tile of tiles){
   if(tile.ready||!visibleTile(tile))continue;
   if(!baking){
     baking=true;
  gl.bindFramebuffer(gl.FRAMEBUFFER,heightFbo);use(terrainBaker);I('relief',5);U('span',obj.k==='0/0/3'?siteSpan:0);U('landing',siteUV);U('seed',obj.seed);
   }
   const {corner,p}=tile;
   gl.viewport(corner[0],corner[1],tileResolution,tileResolution);U('corner',corner);U('tile',p);gl.drawArrays(gl.TRIANGLES,0,3)
   tile.ready=true;
   if(--budget===0)break
 }
 if(baking){
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height)
 }
 use(groundProg);U('eye',eye);U('base',rgb(obj.color));I('type',obj.type);U('sunDir',sun);I('heights',2);
 gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindVertexArray(terrainMesh.vao);
 for(let tile of tiles){
  if(!tile.ready||!visibleTile(tile))continue;
  U('tile',tile.p);U('corner',tile.corner);gl.drawElements(gl.TRIANGLES,terrainMesh.n,gl.UNSIGNED_SHORT,0)
 }
 gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST)
}
function clearGround(){
 if(!terrainMesh)return;
 gl.deleteBuffer(terrainMesh.ibo);release(terrainMesh);gl.deleteFramebuffer(heightFbo);gl.deleteTexture(heightMap);gl.deleteProgram(terrainBaker.p);
 terrainMesh=null;tileSeed=-1;tiles=[]
}

let canvas=$('space'),tags=$('tags'),ctx=tags.getContext('2d'),gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
function fail(e){$('fatal').hidden=false;$('fatal').textContent=String(e);console.error(e)}
if(!gl){fail('Helion requires WebGL 2. Enable graphics acceleration in your browser and restart it.');throw Error('WebGL 2 unavailable')}
let backProg,bodyProg,starProg,groundProg,active,skyMap,skyPoints;
let W,H,A,fov=.48,shift=[0,0],sun=[0,0,0],eye=[0,0,3],front=[0,0,-1],right=[1,0,0],topV=up,view,now=0,clock=0;
let prefs={generated:true,lines:false,quality:2,res:'auto',fps:true,labels:true,orbits:true,motion:true,volume:false},adaptive=1;
function program(vs,fs){
 let p=gl.createProgram();
 for(let [t,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  let sh=gl.createShader(t);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(p,sh);gl.deleteShader(sh);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 let loc={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){let {name}=gl.getActiveUniform(p,i);loc[name]=gl.getUniformLocation(p,name)}
 return {p,loc};
}
function U(key,v){
 const l=active.loc[key];if(!l||v==null)return;
 if(typeof v==='number')gl.uniform1f(l,v);
 else if(v.length===2)gl.uniform2fv(l,v);
 else if(v.length===3)gl.uniform3fv(l,v);
 else if(v.length===9)gl.uniformMatrix3fv(l,false,v)
}
function I(k,v){let l=active.loc[k];if(l)gl.uniform1i(l,v)}
function use(p){
 gl.useProgram(p.p);active=p;
 U('res',[canvas.width,canvas.height]);U('view',view);U('shift',shift);U('tm',clock);U('fov',fov);U('skyGain',mode==='home'?1.06:0.);I('detail',prefs.quality);I('noiseTex',0);I('skyTex',1);return p
}
function buffer(data,stride=7){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,stride===7?3:2,gl.FLOAT,false,stride*4,0);
 if(stride===7){gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12)}
 gl.bindVertexArray(null);return {vao,b,n:data.length/stride};
}
function release(mesh){if(mesh){gl.deleteBuffer(mesh.b);gl.deleteVertexArray(mesh.vao)}}
function texture(unit,w,h,format,fmt,arr){
 gl.activeTexture(gl.TEXTURE0+unit);let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,format,w,h,0,fmt,gl.UNSIGNED_BYTE,arr);
 for(let a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.LINEAR);
 return t;
}
function init(){
 let r=rng(99),noise=new Uint8Array(256*256*2);
 for(let i=0;i<65536;i++)noise[2*i]=Math.floor(r()*256);
 for(let i=0;i<65536;i++)noise[2*i+1]=noise[2*((i+37&255)+256*((i>>8)+17&255))];
 texture(0,256,256,gl.RG8,gl.RG,noise);
 let bake=program(quad,bakeSky);
 skyMap=texture(1,3072,1536,gl.RGBA8,gl.RGBA,null);
 let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,skyMap,0);
 gl.viewport(0,0,3072,1536);active=bake;gl.useProgram(bake.p);I('noiseTex',0);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteProgram(bake.p);
 backProg=program(quad,background);bodyProg=program(quad,sphere);starProg=program(pointVert,pointFrag);
 resize();
}
function resize(){
 W=innerWidth;H=innerHeight;A=W/H;let d=window.devicePixelRatio||1;
 let q=prefs.res==='auto'?Math.min(d,matchMedia('(pointer:coarse)').matches?720/H:2)*adaptive:prefs.res==='native'?d:Number(prefs.res)/H;
 q=Math.min(q,3840/W,2160/H);
 canvas.width=Math.max(1,Math.round(W*q));canvas.height=Math.max(1,Math.round(H*q));gl.viewport(0,0,canvas.width,canvas.height);
 tags.width=W*d;tags.height=H*d;ctx.setTransform(d,0,0,d,0,0);
}
function basis(dir){
 front=norm(dir);right=norm(cross(front,up));topV=cross(right,front);view=[...right,...topV,...front]
}
function project(p){
 let v=sub(p,eye),z=dot(v,front);if(z<.001)return null;
 let k=H/(2*fov*z);return [W*(.5+shift[0])+dot(v,right)*k,H*(.5-shift[1])-dot(v,topV)*k,k,z]
}
function points(mesh,scale,amount,fuzzy=0){
 if(!mesh)return;
 use(starProg);U('eye',eye);U('scale',scale*canvas.height/850);U('fog',amount);I('fuzzy',fuzzy);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.POINTS,0,mesh.n);
 gl.bindVertexArray(null);gl.disable(gl.BLEND)
}
function backgroundDraw(light,gain,lightColor=[1,.79,.56]){
 use(backProg);U('sunDir',light);U('lightColor',lightColor);U('flare',gain);I('ground',+(mode==='ground'));gl.drawArrays(gl.TRIANGLES,0,3)
}
function body(d,p,r,light,spin=clock,axis=d.axis){
 
 let pos=sub(p,eye),dist=len(pos),pr=project(p),ratio=r/dist;
 if(dot(pos,front)<-r*2.4)return;
 const ext=d.type===7?5.9:d.type===6?3.2:d.rings?2.36:1.31;
 if(pr&&ratio*ext<.5&&pr[3]>r*ext*1.7){
  let reach=pr[2]*r*ext*(1+Math.abs(dot(pos,right)/pr[3])+Math.abs(dot(pos,topV)/pr[3]))/(1-ext*r/pr[3])+3;
  if(pr[0]+reach<0||pr[0]-reach>W||pr[1]+reach<0||pr[1]-reach>H)return;
  let q=canvas.height/H;
  gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.floor((pr[0]-reach)*q),Math.floor((H-pr[1]-reach)*q),Math.ceil(2*reach*q)+1,Math.ceil(2*reach*q)+1)
 }
 use(bodyProg);U('ro',mul(pos,-1/r));U('light',light);U('spin',spin*.033+d.seed);U('seed',d.seed);U('axis',axis);U('rings',d.rings);I('earth',+(d.k==='0/0/3'));I('globe',3);I('seaMap',4);I('biosphere',d.life||0);I('quasar',d.name==='TON 618'?2:d.jet===1?1:0);I('giant',+(d.type===6&&(d.size>=3.5||d.srad>50)));I('jet',d.jet||0);I('type',d.type);U('base',rgb(d.color));
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST)
}
let scene=0,pointer=[0,0],cinema=0;
const shows=['Blue hour','First light','Earth & Moon'].map(name=>['0/0/3','Earth orbit',name]);
function showcase(){
 let t=cinema,s=shows[scene],d=descriptor(s[0]);
 let v=.065*Math.sin(t*.071)+pointer[0]*.033;
 fov=A<.85?.68:.45;shift=[A>1.15?.232:.245,A>1.15?.012:.178];
 eye=[0,0,([2.82,2.37,3.42][scene])+.068*Math.sin(t*.135)];basis([v,.018*Math.cos(.089*t)+pointer[1]*.022,-1]);
 let light=norm([-.91,.57,[.46,-.43,.85][scene]]);
 let dir=norm([-.301,.202,-1]);backgroundDraw(dir,scene===1?0:.43);
 body(d,zero,1,light,t*.65+[122,56,187][scene],scene===0?norm([-.38+.04*Math.sin(t*.09),1,.225+.056*Math.sin(t*.11)]):d.axis);
 if(scene!==1){
  let m=descriptor('0/0/3/1');
  body(m,[-.935+.09*Math.sin(t*.088),-.404+.055*Math.cos(t*.064),.81],scene===0?.073:.107,light,t);
 }
}

let matrixKeys=[],drawn=[],sys=[],anchor=zero,region=0;
function unload(){drawn=[];matrixKeys=[];sys=[];paintLayers=[]}
function mark(k,p,size=3,force=false){
 let pr=project(p);if(!pr||pr[0]<-6||pr[0]>W+6||pr[1]<-6||pr[1]>H+6)return;
 let [x,y]=pr;
 drawn.push({x,y,k,r:size});if(!prefs.labels||!visible)return;
 if(y<80||y>H-110||x<20||x>W-20)return;
 if(!force&&drawn.some(v=>v.label&&Math.abs(v.x-x)<125&&Math.abs(v.y-y)<34))return;
 drawn[drawn.length-1].label=true;
 ctx.font='12px "Segoe UI",sans-serif';ctx.textAlign='left';ctx.shadowBlur=6;ctx.shadowColor='#000';
 ctx.strokeStyle=force?'#f4cf98':'#c6d8e477';ctx.lineWidth=1;
 ctx.beginPath();ctx.arc(x,y,Math.max(5,Math.min(22,size+3)),0,TAU);ctx.stroke();
 ctx.fillStyle=force?'#ffe3bc':'#d5e0ec';ctx.fillText(descriptor(k).name,x+Math.min(24,size+9),y-8);ctx.shadowBlur=0
}
function mapRender(){
 backgroundDraw(zero,0);frameSky()
}
function pick(x,y){
 let best=Infinity,hit=null;
 for(let t of drawn){
  if(t.label&&t.left!=null&&x>=t.left&&x<=t.left+t.width&&y>=t.y-20&&y<=t.y-3)return t.k;
  let ds=Math.hypot(t.x-x,t.y-y);
  if(ds<Math.max(t.r,t.mist?4:10)&&ds<best){best=ds;hit=t.k}
 }
 return hit||skyPick(x,y)
}
function makeSystem(k){
 const sk=k.split('/').slice(0,2).join('/');
 function newBody(key,orbit,center){
  let d=descriptor(key),b={d,orbit,center,phase:rng('phase'+key)()*TAU,pos:zero,inc:(rng(key)()-.5)*.12};
  sys.push(b);return b
 }
 let star=newBody(sk,0,null);sysOrigin=positionOf(sk);
 if(objects7.get(k)?.group==='Comets'){let b=newBody(k,0,star);b.comet=objects7.get(k)}
 children(sk).forEach((pk,i)=>{
  let a=newBody(pk,8.4+6.85*i,star);
  // Preserve major moons. Resolve small satellites only at their host.
  const focused=k===pk||k.startsWith(pk+'/');
  if(sk!=='0/0'&&!focused&&k!==sk)return;
  children(pk).forEach((mk,j)=>{
   if(j>=7&&mk!==k&&(!focused||j>=16))return;
   const satellite=newBody(mk,a.d.size*(2.72+Math.min(j,16)*.32),a);
   if(j>=7)satellite.d={...satellite.d,size:.055};
  });
 });
 matrixKeys=sys.map(b=>b.d.k);positions();
}
function positions(){
 for(let b of sys){
  if(!b.center)continue;
  if(b.comet){
   const arc=Math.acos(-1/Math.max(1,b.comet.e))*.93;
   b.pos=cometPos7(b.comet,arc*Math.sin(clock*.0003));continue
  }
  let ang=b.phase+clock*TAU/(Math.max(2,b.d.period||23)*150);
  b.pos=add(b.center.pos,mul([Math.sin(ang),Math.cos(ang)*b.inc,Math.cos(ang)],b.orbit))
 }
}
function orbitLines(){
 ctx.lineWidth=.8;ctx.strokeStyle='rgba(190,219,255,.28)';
 for(let b of sys){
  if(!b.center||b.center.center&&b.center.d.k!==obj.k&&b.d.k!==obj.k)continue;
  if(b.comet)continue;
  ctx.beginPath();let gap=true;
  for(let j=0;j<=120;j++){
   let a=j*TAU/120,q=project(add(b.center.pos,mul([Math.sin(a),Math.cos(a)*b.inc,Math.cos(a)],b.orbit)));
   if(!q){gap=true;continue}if(gap)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]);gap=false
  }
  ctx.stroke()
 }
}
function systemRender(){
 let star=sys[0],dist=len(eye);
 backgroundDraw(norm(mul(eye,-1)),star.d.type===6?clamp(7/dist,.08,.89):0,rgb(star.d.color));
 frameSky();
 let sorted=sys.map(b=>[b,len(sub(b.pos,eye))]).sort((a,b)=>b[1]-a[1]);
 let wide=len(sub(anchor,eye))>obj.size*9;
 if(visible&&prefs.orbits&&wide)orbitLines();
 for(let [b,range] of sorted){
  if(b.d.size/range*H<.8&&b!==target)continue;
  body(b.d,b.pos,b.d.size,b.d.cat.includes('ogue')||b.d.cat.includes('floating')?norm([-.5,.25,1]):norm(mul(b.pos,-1)));
  if(b.comet)tail7(b)
 }
 for(let [b,dist] of sorted.reverse()){
  if(b===target&&!wide)continue;
  let pr=project(b.pos);if(!pr||pr[3]<0)continue;
  if(!wide&&b!==target.center&&b.center!==target&&b.center!==target.center)continue;
  if(!wide&&b.center?.center&&b.center!==target)continue;
  if(b.center?.center&&wide&&target!==b.center&&b!==target)continue;
  let inside=false;
  for(let [other,d] of sorted){
   if(d>=dist)break;
   if(dot(sub(other.pos,eye),sub(b.pos,eye))>0&&len(cross(sub(other.pos,eye),norm(sub(b.pos,eye))))<other.d.size){inside=true;break}
  }
  if(!inside)mark(b.d.k,b.pos,pr[2]*b.d.size,b===target)
 }
}

// Units shared by maps and local flight. A layer swap is a change of units only.
const ease=(lo,hi,x)=>{const t=clamp((x-lo)/(hi-lo),0,1);return t*t*(3-2*t)};
const wrapCell=x=>((x+1000)%2000+2000)%2000-1000;
const cellOf=g=>[g%2000,Math.floor(g/2000)%2000,Math.floor(g/4000000)];
const cellId=([x,y,z])=>((x%2000+2000)%2000)+2000*((y%2000+2000)%2000)+4000000*((z%2000+2000)%2000);
function baseGalCenter6(g){
 if(!+g)return [0,0,0];if(+g>=1000000&&+g<1250000){let n=+g-1000000,r=rng('atlas'+g);return [n%63-31,Math.floor(n/63)%63-31,Math.floor(n/3969)-31].map(x=>x*13+10*r()-5)}
 let rec=records.get(String(g));
 if(rec?.ra!=null)return mul(truePos(rec),1/OUT);
 let r=rng('gal/'+g);return cellOf(+g).map(x=>wrapCell(x)*13+(r()-.5)*10)
}
function baseRelativeCenter6(g,ref){
 return sub(galCenter(g),galCenter(ref)).map(x=>Math.abs(x)>13000?wrapCell(x/13)*13:x)
}
function shapeFor(g){
 let r=rng('spiral'+g);
 return {arms:2+hash(g)%4,wind:2.45+r()*1.04,twist:r()*TAU,elliptic:descriptor(String(g)).cat.startsWith('Ellip')}
}
function diskPos(k,shape){
 let r=rng('place'+k),core=r()<.19,s=Math.pow(r(),core?.91:1.18),d=s*(core?3.7:27);
 let angle=shape.twist+shape.wind*Math.log(.115+s*3.75)+TAU*Math.floor(r()*shape.arms)/shape.arms+(r()+r()+r()-1.5)*(.35+s*.45);
 if(shape.elliptic||core||r()<.18)angle=TAU*r();
 let y=(r()+r()+r()-1.5)*(shape.elliptic?10:core?2.25:.85+s*.43);
 return [Math.cos(angle)*d,y,Math.sin(angle)*d*(shape.elliptic?.72:1)]
}
function positionOf(k){
 let [g,s]=k.split('/');
 if(s==='1')return [0,0,0];
 if(k==='0/0')return sol;
 if(s?.startsWith('v'))return cellStar(g,s.slice(1).split('_').map(Number));
 let r=k.startsWith('0/t')?starRecord(k):records.get(k);return r?.ra!=null?truePos(r):diskPos(k,shapeFor(g))
}
function cellStar(g,[x,y,z,i]){
 let r=rng(g+'/v'+[x,y,z,i].join('_'));
 return [(x+r())*.25,(y+r())*.25,(z+r())*.25]
}
function pointList(){return {ps:[],keys:[],sizes:[],data:[],mesh:null}}
function putPoint(list,k,p,c,s){
 list.keys.push(k);list.ps.push(p);list.sizes.push(s);list.data.push(...p,...c,s)
}
function finishList(l){if(l.keys.length)l.mesh=buffer(new Float32Array(l.data));l.data=null;return l}
function dropList(l){if(l?.mesh)release(l.mesh)}
let starfield,farField,nearField,observed,paintLayers=[],localEye=zero,cloudMesh=null,cloudShader=null,spaceAim=0;
function clearSky(){
 if(starfield){starfield.alive=false;starfield.batches.forEach(dropList);starfield=null}
 if(farField){dropList(farField);farField=null}
 if(nearField){dropList(nearField);nearField=null}
 if(observed){dropList(observed);observed=null}
 paintLayers=[]
}
function loadGalaxy(g,sector=0){
 g=String(g);
 if(starfield?.g===g&&starfield.sector===sector&&starfield.quality===prefs.quality)return;
 clearSky();
 let sh=shapeFor(g),sf=starfield={g,alive:true,quality:prefs.quality,sector,batches:[],shape:[sh.twist,sh.wind,sh.arms],elliptic:sh.elliptic};
 let count=[13000,24000,42000,66000][prefs.quality],i=0;
 function batch(){
  if(!sf.alive)return;
  let l=pointList(),end=Math.min(i+2800,count),deadline=performance.now()+(sf.quality===0?1.5:3);
  for(;i<end;i++){
   if(l.keys.length && !(i%128) && performance.now()>=deadline)break;
   let id=100+((Math.imul(i+sector*70000,1664525)+hash(g))>>>0)%3999999900;
   let k=g+'/'+id,p=diskPos(k,sh),r=rng('tint'+k),cool=r();
   // Smoothly mix older bulge stars and a bluer thin disk without moving saved stars.
   const warmth=sh.elliptic?.85:Math.min(1,Math.exp(-dot(p,p)/27)+.25*Math.abs(p[1]));
   let c=[mix(.32+.67*cool,1,warmth),mix(.53+.29*cool,.68+.2*cool,warmth),mix(1-.23*cool,.44+.26*cool,warmth)];
   let special=hash('stellar'+k)%1000;putPoint(l,k,p,special<18?[1,.61,.26]:special<48?[1,.4,.21]:c,special<48?1.45:.16+.85*r()**5)
  }
  sf.batches.push(finishList(l));
  if(i<count)requestAnimationFrame(batch)
 }
 batch()
}
function observedLayer(){
 if(observed?.version===revision&&observed.g===region)return observed;
 dropList(observed);
 let l=pointList();l.version=revision;l.g=region;l.nebulae=[];l.tagged=[];l.near=[];
 if(!region){
  for(let [k,r] of records){
   if(r.kind==='galaxy'||r.kind==='constellation'||r.kind==='planet'||r.ra==null)continue;
   let p=positionOf(k);
   if(r.kind==='nebula'){l.nebulae.push({k,p,r:r.radiusPc/PC});continue}
   let s=clamp(4.65-(r.mag??4.8)*.58,1.34,5.7);
   let color=r.source==='HYG 4.1'?(r.bp<.25?'bbd8ff':r.bp<1?'fff3cd':'ffb175'):r.kind==='black hole'?'ffad7b':r.kind==='field'?'93f7dd':descriptor(k).color;
   putPoint(l,k,p,rgb(color),s);
   if((s>3.38||r.kind!=='star')&&l.tagged.length<150)l.tagged.push([k,p])
  }
  putPoint(l,'0/0',sol,[1,.87,.7],3.82);l.tagged.push(['0/0',sol])
 }else{
  if(region>=1000000&&region<1250000){let key=region+'/6';putPoint(l,key,positionOf(key),[1,.8,.48],3.9);l.tagged.push([key,positionOf(key)])}let k=region+'/1';putPoint(l,k,zero,[1,.7,.39],4.7);l.tagged.push([k,zero])
 }
 for(let i=0;i<17;i++){
  let k=region+'/w'+i,p=diskPos(k,shapeFor(region));
  l.nebulae.push({k,p,r:.07+hash(k)%25*.007,generated:true})
 }
 observed=finishList(l);return observed
}
// Retain nearby CPU samples across cell boundaries. GPU meshes still retire on exit.
const cells7=new Map();
function localLayer(origin){
 const cell=origin.map(n=>Math.floor(n*4)),key=region+':'+cell.join();
 if(nearField?.key===key)return nearField;
 dropList(nearField);let l=pointList();l.key=key;
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let z=-2;z<=2;z++){
  let a=[cell[0]+i,cell[1]+j,cell[2]+z];
  const id=region+':'+a.join();
  let stars=cells7.get(id);
  if(!stars){
   stars=[];
   for(let n=0;n<34;n++){
    let ids=[...a,n],k=region+'/v'+ids.join('_'),p=cellStar(region,ids),r=rng('tint'+k);
    stars.push([k,p,[.62+.36*r(),.74+.23*r(),.83+.17*r()],.65+1.31*r()**4])
   }
  }else cells7.delete(id);
  cells7.set(id,stars);
  while(cells7.size>(prefs.quality===0?160:300))cells7.delete(cells7.keys().next().value);
  for(const star of stars)putPoint(l,...star)
 }
 nearField=finishList(l);return nearField
}
function distantLayer(origin){
 let absolute=add(galCenter(region),origin);
 let cell=absolute.map(v=>Math.round(v/13)),key=region+':'+cell.join()+'|'+revision+'|'+prefs.generated;
 if(farField?.key===key)return farField;
 dropList(farField);let l=pointList();l.key=key;l.nearest=[];l.known=[];let used=new Set();
 function include(id){
  let k=String(id);
  if(+id===region||used.has(k))return;used.add(k);
  let q=relativeCenter(id,region),p=key6(id)>=0||key6(region)>=0?q:add(origin,sub(q,origin).map(x=>wrapCell(x/13)*13)),r=rng(id);
  let known=+id===0||records.has(k)||key6(k)>=0;
  if(known&&l.known.length<90)l.known.push([k,p]);
  putPoint(l,k,p,vMix([.54,.68,1.],[1.,.76,.56],r()),known?1.7:1+r()*1.26)
 }
 include(0);if(prefs.generated)for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++){let a=cell[0]+31+x,b=cell[1]+31+y,c=cell[2]+31+z,n=a+b*63+c*3969;if(Math.min(a,b,c)>=0&&Math.max(a,b,c)<63&&n<250000)include(1000000+n)}
 for(let [k,r] of records)if(r.kind==='galaxy')include(k);
 nearby6(absolute,include);
 if(prefs.generated)for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)for(let z=-5;z<=5;z++)include(cellId(add(cell,[i,j,z])));
 farField=finishList(l);return farField
}
function listDraw(l,where,style,opacity,scale){
 if(!l?.mesh||opacity<.008)return;
 use(starProg);U('eye',where);U('scale',scale*canvas.height/850);U('fog',opacity);I('fuzzy',style);
 U('exclude',sysOrigin);U('clipSelf',(mode==='system'||mode==='ground')&&style!==1?1:0);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(l.mesh.vao);gl.drawArrays(gl.POINTS,0,l.mesh.n);
 gl.bindVertexArray(null);gl.disable(gl.BLEND);
 paintLayers.push({l,where,style,opacity})
}
function projected(p,where){
 let v=sub(p,where),z=dot(v,front);if(z<=.0000001)return null;
 const f=H/(2*fov*z);return [W/2+dot(v,right)*f,H/2-dot(v,topV)*f,f,z]
}
function blocked(rayDir){
 if(mode==='ground')return rayDir[1]<.025;
 if(mode!=='system')return false;
 for(let b of sys){
  let d=sub(b.pos,eye);if(dot(d,rayDir)>0&&len(cross(d,rayDir))<b.d.size)return true
 }
 return false
}
function labelPoint(k,p,where,force=false,offset=0){
 let a=projected(p,where);if(!a)return;
 let [x,y]=a;if(x<8||x>W-12||y<94||y>H-112||blocked(norm(sub(p,where))))return;
 if(!prefs.labels||!visible||drawn.filter(d=>d.label).length>12||drawn.some(d=>d.label&&(d.k===k||Math.abs(d.x-x)<(force?60:123)&&Math.abs(d.y-y)<(force?14:36))))return;
 let name=descriptor(k).name;
 if(name.length>24)name=name.slice(0,21)+'…';
 ctx.font='12px Segoe UI, sans-serif';ctx.textAlign=x>W-170?'right':'left';ctx.fillStyle=force?'#ffe3b4':'#c6d6e4';ctx.shadowColor='#000';ctx.shadowBlur=6;
 let tx=x+(x>W-170?-1:1)*(7+offset),width=ctx.measureText(name).width;
 const left=tx-(x>W-170?width:0);
 if(drawn.some(d=>d.label&&d.left!=null&&d.left<left+width+5&&d.left+d.width+5>left&&Math.abs(d.y-y)<15))return;
 ctx.fillText(name,tx,y-7);ctx.shadowBlur=0;
 drawn.push({x,y,k,r:7,label:true,left,width})
}
function frameSky(){
 if(mode==='system'||mode==='ground')localEye=add(sysOrigin,mul(mode==='ground'?target.pos:eye,LOCAL));
 else localEye=mode==='galaxy'?eye:mul(eye,OUT);
 paintLayers=[];let gu=len(localEye),space=mul(localEye,1/OUT),disk=1-ease(92,208,gu),disc=1-ease(.9,2.7,Math.abs(localEye[1]));
 const deep=distantLayer(space);
 if(mode==='universe'&&gu>190){
  let nearest=-1,best=Infinity;
  for(let i=0;i<deep.ps.length;i++){
   let v=sub(deep.ps[i],space),d=dot(v,v);
   if(d<best){best=d;nearest=i}
  }
  if(best<.88&&nearest>=0){
   const p=deep.ps[nearest],id=+deep.keys[nearest];
   eye=sub(eye,p);anchor=sub(anchor,p);region=id;loadGalaxy(String(region));return frameSky()
  }
 }
 listDraw(deep,space,1,.28+.72*ease(2,85,gu),190);
 if(gu>80){
  let f=1-disk;
  if(f>0){
   if(!starfield.dot){let l=pointList();putPoint(l,String(region),zero,[.99,.84,.63],1.3);starfield.dot=finishList(l);starfield.batches.push(starfield.dot)}
   listDraw(starfield.dot,space,1,f,130)
  }
 }
 let obs=observedLayer(),home=(mode==='system'||mode==='ground')?sys[0].d.k:'';
 const ambient=disc*(1-ease(23,32,Math.hypot(localEye[0],localEye[2])));
 if(disk>.001){
  cloudsAt(localEye,disk);
  if(prefs.generated){
   for(let l of starfield.batches)if(l!==starfield.dot)listDraw(l,localEye,0,.77*disk,175);
   if(ambient>.005)listDraw(localLayer(localEye),localEye,3,ambient*.86,1);
  }
  listDraw(obs,localEye,2,disk,1);drawNeighborhood(localEye,disk);
  if(!region&&(prefs.lines||obj.type===10)&&gu<38)connectStars();
  if(mode==='galaxy'&&obj.type===8)labelPoint(region+'/1',zero,localEye,true,4);
  for(let n of obs.nebulae)if(!n.generated||prefs.generated||obj.k===n.k)paintCloud(n,disk);
  if(mode!=='universe')for(let [k,p] of obs.tagged)if(k!==home&&(records.get(k)?.source!=='HYG 4.1'||len(sub(p,localEye))<.6))labelPoint(k,p,localEye);
 }
 if(mode==='universe'||gu>38){
  if(mode==='universe')labelPoint(String(region),zero,space,true);
  for(let [k,p] of deep.known)labelPoint(k,p,space)
 }
}
function skyPick(x,y){
 let rayDir=norm(add(front,add(mul(right,(x-W*.5)*2*fov/H),mul(topV,(H*.5-y)*2*fov/H))));
 if(blocked(rayDir))return null;
 let closest=null,score=Infinity,scale=H/(2*fov),dx=x-W*.5,dy=H*.5-y;
 for(let {l,where,style,opacity} of paintLayers){
  if(opacity<.03)continue;
  for(let i=0;i<l.ps.length;i++){
   if((mode==='system'||mode==='ground')&&l.keys[i]===sys[0].d.k)continue;
   let point=l.ps[i],a=point[0]-where[0],b=point[1]-where[1],c=point[2]-where[2];
   let z=a*front[0]+b*front[1]+c*front[2];if(z<1e-7)continue;
   let u=(a*right[0]+b*right[1]+c*right[2])*scale/z-dx;
   if(Math.abs(u)>14)continue;
   let v=(a*topV[0]+b*topV[1]+c*topV[2])*scale/z-dy;
   let d=u*u+v*v;if(d>196)continue;
   let dist=a*a+b*b+c*c;
   if(style===3&&dist>.49*.49||style===0&&dist<.00000001||style===2&&dist<1e-8||style===1&&dist>70*70&&!records.has(l.keys[i])&&key6(l.keys[i])<0)continue;
   let rank=d/(style===2?1.8:1);if(rank<score){score=rank;closest=l.keys[i]}
  }
 }
 return closest
}
function cloudsAt(where,amount){
 if(!dustProg)dustProg=program(quad,galaxyDust);
 use(dustProg);U('shape',starfield.shape);U('eye',where);U('strength',amount);I('elliptic',+starfield.elliptic);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND)
}
function setNearby(){
 if(mode==='system'||mode==='ground'){matrixKeys=sys.map(b=>b.d.k);return}
 let near=[];
 for(let {where,l,style} of paintLayers){
  if(mode==='universe'&&style!==1||mode==='galaxy'&&style===1)continue;
  let step=style===0?9:1;
  for(let i=0;i<l.keys.length;i+=step){
   let v=sub(l.ps[i],where),d=dot(v,v);if(style===3&&d>.24)continue;
   near.push([d,l.keys[i]])
  }
 }
 near.sort((a,b)=>a[0]-b[0]);
 matrixKeys=[...new Set([...drawn.filter(d=>d.label).map(d=>d.k),...near.slice(0,32).map(p=>p[1])])].filter(k=>k!==obj.k)
}

const cloudFrag=common+`
uniform vec3 offset,tone;
uniform float seed,opacity;
void main(){
 vec3 d=ray();float z=dot(d,offset),r=length(cross(offset,d));
 if(r>=1.||z< -1.)discard;
 float h=sqrt(max(0.,1.-r*r)),near=max(0.,z-h),far=z+h;
 if(far<=near)discard;
 float a=0.,hot=0.,fog=0.;
 for(int i=0;i<9;i++){
  float t=mix(near,far,(float(i)+.5)/9.);
  vec3 p=d*t-offset;
  float q=fb(p*2.53+seed,4);
  float w=fb(p*6.8+q*4.5+seed,4+detail);
  float den=(1.-smoothstep(.52,1.,length(p)))*smoothstep(.32,.83,w+.46*(q-.5));
  hot+=den*pow(max(0.,q),3.);
  fog+=den*smoothstep(.54,.77,w);
  a+=den;
 }
 vec3 v=tone*a*.14+vec3(.45,.65,1.)*hot*.74+vec3(.65,.37,.26)*fog*.19;
 frag=vec4(v*opacity*(far-near)*.72,1.);
}`;
function paintCloud(n,disk){
 let delta=sub(n.p,localEye),dist=len(delta),q=projected(n.p,localEye),radius=H*n.r/(2*fov*Math.max(dist,.00001));
 if((!q||dot(delta,front)<0)&&dist>n.r||radius<.32)return;
 let x=q?.[0]??W/2,y=q?.[1]??H/2;
 if(radius<4&&q&&!blocked(norm(delta))){ctx.save();ctx.fillStyle='rgba(188,161,245,'+Math.min(.58,radius*.32*disk)+')';ctx.beginPath();ctx.arc(x,y,Math.max(.65,radius*.66),0,TAU);ctx.fill();ctx.restore();drawn.push({k:n.k,x,y,r:4,mist:true});return}
 let extent=radius*2.25;
 if(dist>2*n.r&&(x< -extent||x>W+extent||y< -extent||y>H+extent))return;
 if(!cloudShader)cloudShader=program(quad,cloudFrag);
 if(dist>2*n.r){
  let f=canvas.height/H;gl.enable(gl.SCISSOR_TEST);gl.scissor(Math.floor((x-extent)*f),Math.floor((H-y-extent)*f),Math.ceil(2*extent*f+2),Math.ceil(2*extent*f+2))
 }
 use(cloudShader);U('offset',mul(delta,1/n.r));U('seed',hash(n.k)%7000*.01);U('opacity',disk);U('tone',[[1,.29,.42],[.27,.57,.9],[.59,.27,.89],[.97,.58,.34]][hash(n.k)%4]);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawArrays(gl.TRIANGLES,0,3);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);
 if(q&&dist>n.r&&!blocked(norm(delta))){
  if(radius>2.5&&obj.k!==n.k)labelPoint(n.k,n.p,localEye,false,Math.min(24,radius));
  drawn.push({k:n.k,x,y,r:clamp(radius*.37,3,50),mist:true})
 }
}
function connectStars(){
 if(!visible)return;
 for(let [k,lines] of skyGroups){
  if(obj.type===10&&k!==obj.k)continue;
  let members=new Set(lines.flat());
  ctx.lineWidth=1;ctx.strokeStyle=obj.k===k?'#b4d7fa93':'#a3ceff57';
  for(let line of lines){
   let prev=null;ctx.beginPath();
   for(let id of line){
    let p=positionOf(id),a=projected(p,localEye);
    if(!a||blocked(norm(sub(p,localEye)))){prev=null;continue}
    if(!prev)ctx.moveTo(a[0],a[1]);else ctx.lineTo(a[0],a[1]);prev=a;if(k.startsWith("0/a")){ctx.fillStyle="#e6f4ff";ctx.fillRect(a[0]-1.5,a[1]-1.5,3,3);drawn.push({k:id,x:a[0],y:a[1],r:8})}
   }
   ctx.stroke()
  }
  if(obj.k===k)for(let id of members)labelPoint(id,positionOf(id),localEye,true);
  else if(members.size){
   let mid=mul([...members].reduce((v,id)=>add(v,norm(sub(positionOf(id),localEye))),[0,0,0]),1/members.size);
   labelPoint(k,add(localEye,mid),localEye)
  }
 }
}
function specialCenter(){
 anchor=positionOf(obj.k);
 if(obj.type===9){
  const n=observedLayer().nebulae.find(x=>x.k===obj.k);
  goal=3.45*(n?.r||.027);angles(region?[0,.18,-1]:norm(sub(anchor,sol)));
 }else{
  let lines=skyGroups.get(obj.k)||[],pts=[...new Set(lines.flat())].map(id=>norm(sub(positionOf(id),sol)));
  let dir=pts.length?norm(pts.reduce((v,p)=>add(v,p),[0,0,0])):obj.ra!=null?eqDirection(obj.ra,obj.dec):[0,0,-1];
  if(!pts.length&&obj.type===10)toast('No matching member stars. This view uses the supplied coordinates when available.');
  let spread=Math.max(.18,...pts.map(p=>Math.acos(clamp(dot(p,dir),-1,1))));
  fov=clamp(Math.tan(Math.min(1.1,spread))*1.54/Math.min(A,1),.31,1.75);
  angles(dir);goal=.1;anchor=add(sol,mul(dir,goal));
 }
}
function moreSky(){
 if(obj.type===9){free=true;eye=add(anchor,mul(direction(),-goal*.15));vel=zero;return}
 let list=skyGroups.get(obj.k)?.flat();
 if(list?.length){matrixKeys=[...new Set(list)];showPanel('near');return}
 showPanel('near')
}

let pathFlight=null;
let mode='home',obj=null,target=null,visible=true,last=null,panel='',yaw=0,pitch=.1,distance=4,goal=4,free=false,vel=zero,drag=null,speed=1,boost=0,keys={},paused=false,timeIndex=0,rates=[1,10,100,1000],settle=0;
let saves=[],historyKeys=[],inputStamp=0,menuReturn=null;
function store(k,v){try{localStorage.setItem('helion.'+k,JSON.stringify(v));return true}catch{return false}}
function read(k,v){try{return JSON.parse(localStorage.getItem('helion.'+k))??v}catch{return v}}
function angles(v){let n=norm(v);yaw=Math.atan2(n[0],-n[2]);pitch=Math.asin(clamp(n[1],-.999,.999))}
function direction(){return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)]}
function center(wide=false){
 pathFlight=null;
 vel=zero;free=false;
 if(mode==='system'){
  anchor=target.pos;
  let r=obj.size;
  let l=target.center?norm(mul(anchor,-1)):norm([-.5,.25,1]);
  let side=norm(cross(l,up));
  let pos=norm(add(add(mul(l,.58),mul(side,.8)),[0,.2,0]));
  if(obj.type===7)pos=[0,0,1];
  if(obj.rings&&Math.abs(dot(pos,obj.axis))<.18)pos=norm(add(pos,[0,.42,0]));
  angles(mul(pos,-1));goal=(obj.type===7?6.2:obj.rings?4.1:3.34)*r;
  if(wide){yaw=.2;pitch=-.85;goal=Math.max(22,...sys.map(b=>b.orbit*2.47))}
 }else if(mode==='galaxy'&&obj.type>8){specialCenter()}
 else if(mode==='galaxy'){anchor=zero;yaw=.18;pitch=-.79;goal=62}
 else if(mode==='universe'){anchor=zero;yaw=.12;pitch=-.21;goal=8}
 else if(mode==='ground'){free=true;yaw=0;pitch=-.135;eye=[0,1.5,0];basis(direction());return}
 distance=goal;eye=sub(anchor,mul(direction(),distance));basis(direction())
}
function minRange(){if(mode==='galaxy'&&obj.type>8)return .00001;return mode==='system'?obj.size*(obj.type===7?1.4:1.001):.1}
function maxRange(){return mode==='galaxy'?195:mode==='universe'?98:Math.max(110,...sys.map(b=>b.orbit*3.8))}
function landable(){return obj&&obj.depth>=3&&[1,2,3,4,5].includes(obj.type)}
function layerOut(){
 if(mode==='ground'){go(obj.k);return}
 if(mode==='galaxy'&&obj.type>8){go(String(region));return}
 if(mode==='universe'){go(''+region);return}
 if(mode==='system'){
  if(obj.depth===4){go(parent(obj.k));return}
  if(obj.depth===3){go(obj.k.split('/').slice(0,2).join('/'),true);return}
  go(parent(obj.k));return
 }
 go('U',false,+obj.k)
}
function enter(){
 if(obj.type>8){moreSky();return}
 if(mode==='ground'){go(obj.k);return}
 if(mode==='universe'){go(''+region);return}
 if(mode==='galaxy'){showPanel('near');return}
 if(obj.depth===2&&obj.type===6){center(true);return}
 if(obj.k==='0/0/3'){earthPanel();return}
 if(landable()){land();return}
 free=false;angles(norm(sub(anchor,eye)));goal=obj.size*(obj.type===7?2.3:1.08)
}
function transition(){
 if(prefs.motion&&canvas.animate)canvas.animate([{opacity:.1,filter:'blur(4px)'},{opacity:1,filter:'blur(0)'}],{duration:410,easing:'ease-out'})
}
function land(){
 if(!landable())return;
 if(!groundProg)groundProg=program(terrainVert,terrainFrag);
 mode='ground';sun=norm([-.39,.235,-.95]);center();boost=0;transition();updateHUD();
 toast('Drag to look • WASD to fly • Q / E altitude • M to orbit')
}
function go(k,wide=false,regionId=null,state=null){
 plotAsterism(k);site=null;siteSpan=0;siteToken++;
 if(k.startsWith('0/0/p'))return go('0/0/3');if(k.startsWith('0/t')&&!canOpen(k)){toast('Waiting for the star index');return}const before=(mode==='system'&&prefs.motion&&!state&&sys.some(b=>b.d.k===k)&&obj.k!==k)?{origin:eye.slice(),dir:front.slice(),start:performance.now()}:null;
 closePanel();$('toast').hidden=true;let d=descriptor(k);
 if(!d)return;
 if(regionId!==null)region=regionId;else if(k!=='U')region=+k.split('/')[0];
 clearGround();unload();obj=d;last=k;target=null;boost=0;keys={};shift=[0,0];fov=.49;visible=true;
 mode=k==='U'?'universe':d.depth===1||d.type>8?'galaxy':'system';
 if(mode==='system'){makeSystem(k);target=sys.find(b=>b.d.k===k);if(!target){return go('0/0/6')}}
 loadGalaxy(String(region),state?.sector||0);
 center(wide);
 
 if(state){
  if(state.ground&&landable()){if(state.site&&k==='0/0/3')visitSite(...state.site);else land()}
  if(state.fov)fov=state.fov;
  yaw=state.yaw;pitch=state.pitch;free=state.free;goal=distance=state.distance;
  eye=free?(mode==='ground'?state.eye:add(anchor,state.eye)):sub(anchor,mul(direction(),distance));basis(direction())
 }
 historyKeys=[...new Set([k,...historyKeys])].slice(0,15);store('history',historyKeys);
 document.body.classList.add('sim');$('home').hidden=true;$('readout').hidden=false;$('hud').hidden=false;
 updateHUD();if(before)pathFlight=before;else transition();settle=performance.now()+680;
}
function stateNow(){return {site:mode==="ground"&&obj.k==="0/0/3"?site:null,k:obj.k,region,yaw,pitch,free,distance,eye:mode==='ground'?eye:sub(eye,anchor),ground:mode==='ground',sector:starfield?.sector||0,fov}}
function home(){
 closePanel();$('toast').hidden=true;if(mode==='home')return;
 menuReturn=stateNow();mode='home';keys={};clearGround();unload();clearSky();visible=true;
 $('playLabel').textContent='Resume exploration';$('home').hidden=false;$('hud').hidden=true;$('hover').hidden=true;$('readout').hidden=false;
 document.body.classList.remove('sim');changeScene(0);transition()
}
function changeScene(step){
 scene=(scene+step+shows.length)%shows.length;store('scene13',scene);let s=shows[scene];$('sceneType').textContent=s[1];$('sceneName').textContent=s[2];
 if(step){transition()}
}
function zoom(delta){
 pathFlight=null;
 if(mode==='ground'){eye[1]=clamp(eye[1]+delta*.003,1.03,16);if(eye[1]===16&&delta>0)go(obj.k);return}
 if(free){boost=clamp(boost-Math.sign(delta),-7,9);return}
 let min=minRange(),max=maxRange(),v=(goal-min*.988)*Math.exp(clamp(delta*.0016,-1.2,1.2))+min*.988;
 if(performance.now()>settle){
  if(v>max&&mode!=='universe'){
   if(mode==='system'&&obj.depth>2)go(obj.k.split('/').slice(0,2).join('/'),true);else layerOut();return
  }
  if(v<min&&mode==='system'&&landable()){if(obj.k==='0/0/3')earthPanel();else land();return}
  if(v<min*1.7&&mode==='galaxy'&&obj.type===8){go(obj.k+'/1');return}
  if(v<min*1.7&&mode==='universe'){go(String(region));return}
 }
 goal=clamp(v,min,max)
}
function cameraUpdate(dt){
 if(mode==='system'){
  positions();let diff=sub(target.pos,anchor);anchor=target.pos;if(free)eye=add(eye,diff);
 }
 if(pathFlight){
  const u=clamp((performance.now()-pathFlight.start)/1350,0,1),e=u*u*(3-2*u);
  const destination=sub(anchor,mul(direction(),distance));
  eye=vMix(pathFlight.origin,destination,e);
  eye[1]+=Math.sin(Math.PI*e)*len(sub(destination,pathFlight.origin))*.095;
  for(let b of sys){let offset=sub(eye,b.pos);if(len(offset)<b.d.size*1.03)eye=add(b.pos,mul(norm(offset),b.d.size*1.03))}
  basis(norm(vMix(pathFlight.dir,norm(sub(anchor,eye)),Math.min(1,e*3))));
  if(u>=1)pathFlight=null;return
 }
 let movement=[(keys.KeyD?1:0)-(keys.KeyA?1:0)+touch6.axes[0],(keys.KeyE?1:0)-(keys.KeyQ?1:0)+touch6.axes[1],(keys.KeyW?1:0)-(keys.KeyS?1:0)+touch6.axes[2]];
 if(keys.ArrowUp)pitch+=dt;if(keys.ArrowDown)pitch-=dt;if(keys.ArrowLeft)yaw-=dt;if(keys.ArrowRight)yaw+=dt;
 pitch=clamp(pitch,-1.555,1.555);basis(direction());
 if(len(movement)>0)free=true;
 if(!free){
  distance=mix(distance,goal,prefs.motion?1-Math.exp(-12*dt):1);
  eye=sub(anchor,mul(front,distance));
 }else{
  let wish=add(add(mul(right,movement[0]),mul(topV,movement[1])),mul(front,movement[2]));
  cruise(dt,wish)
 }
}
canvas.addEventListener('wheel',e=>{e.preventDefault();if(!panel&&mode!=='home')zoom(e.deltaY*(e.deltaMode?16:1))},{passive:false});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(mode==='home'||panel)return;pathFlight=null;drag={x:e.clientX,y:e.clientY,dist:0,id:e.pointerId,secondary:e.button===2};
 canvas.setPointerCapture(e.pointerId);if(drag.secondary)free=true
};
addEventListener('pointermove',e=>{
 pointer=[e.clientX/W-.5,.5-e.clientY/H];
 let h=$('hover');if(e.target!==canvas||drag||panel||mode==='home')h.hidden=true;
 if(panel||mode==='home')return;
 if(drag&&drag.id===e.pointerId){
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.dist+=Math.abs(dx)+Math.abs(dy);
  yaw+=dx*(free?.004:-.005);pitch+=dy*(free?-.004:.005);
 }else if(e.target===canvas&&visible&&performance.now()-inputStamp>50){
  inputStamp=performance.now();let k=pick(e.clientX,e.clientY);h.hidden=!k;canvas.style.cursor=k?'pointer':'grab';
  if(k){h.hidden=false;h.style.left=Math.max(0,Math.min(W-190,e.clientX+16))+'px';h.style.top=Math.max(6,e.clientY-33)+'px';let d=descriptor(k);h.textContent=d.name+' · '+d.cat+' · '+d.source;h.style.left=Math.max(4,Math.min(W-h.offsetWidth-5,e.clientX+16))+'px'}
 }
});
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;let tap=drag.dist<6&&!drag.secondary;drag=null;
 if(tap){let k=pick(e.clientX,e.clientY);if(k){$('hover').hidden=true;go(k)}}
};
canvas.onpointercancel=()=>drag=null;
addEventListener('blur',()=>{keys={};drag=null});
addEventListener('keyup',e=>delete keys[e.code]);
addEventListener('keydown',e=>{
 if(e.code==='Escape'){e.preventDefault();if(panel)closePanel();else if(!visible){toggleHUD()}else home();return}
 if(panel||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='KeyC')e.preventDefault();
 if(mode==='home'){
  if(e.target.tagName==='BUTTON')return;
  if(e.key==='Enter')action('play');if(e.key==='ArrowRight'||e.key==='ArrowLeft')changeScene(e.key==='ArrowRight'?1:-1);return
 }
 if(['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 keys[e.code]=true;if(/^Key[WASDQE]$/.test(e.code))pathFlight=null;if(e.repeat)return;
 let a={KeyJ:'catalog',KeyC:'catalog',Tab:'near',KeyB:'bookmark',KeyR:'random',KeyM:'up',KeyF:'focus',KeyL:'enter',Space:'pause',KeyH:'hide',Equal:'fast',Minus:'slow',Slash:'help',KeyT:'time',KeyO:'orbits',KeyN:'lines',KeyP:'generated'}[e.code];if(a)action(a)
});

let sysOrigin=sol;
function reframe(next,factor){
 const origin=mode==='system'?sysOrigin:zero;
 eye=add(origin,mul(eye,factor));vel=mul(vel,factor);
 mode=next;obj=descriptor(mode==='universe'?'U':String(region));
 target=null;sys=[];anchor=[0,0,0];goal=distance=len(eye);free=true;
 matrixKeys=[];updateHUD()
}
function continuousTrip(){
 if(mode==='system'&&len(eye)*LOCAL>.018){
  reframe('galaxy',LOCAL)
 }
 if(mode==='galaxy'&&len(eye)>127){
  reframe('universe',1/OUT)
 }else if(mode==='universe'&&len(eye)<.51){
  reframe('galaxy',OUT)
 }
}
function flightRate(){
 let rate;
 if(mode==='system'){
  const clearance=len(sub(eye,anchor))-obj.size;
  rate=clamp(.86*clearance,obj.size*.04,.018/LOCAL*.87)
 }else if(mode==='galaxy'){
  rate=clamp(.79*Math.max(.02,len(sub(eye,anchor))),.018,66);
  if(obj.type===9||obj.type===10||obj.type===11)rate=clamp(len(sub(eye,anchor))*.84,.01,66)
 }else if(mode==='universe'){
  rate=clamp(len(eye)*.57,66/OUT,15)
 }else rate=1.1;
 return rate*2**boost*(keys.ShiftLeft||keys.ShiftRight||touch6.boost?6:1)
}
function cruise(dt,wish){
 let rate=flightRate(),desired=mul(norm(wish),rate),prev=len(vel);
 let a=1-Math.exp(-dt*11);
 vel=vMix(vel,desired,a);
 if(mode!=='ground'&&prev>1e-8&&len(wish)>.001){
  const ceiling=Math.max(rate*.013,prev*Math.exp(dt*(keys.ShiftLeft||keys.ShiftRight?5.2:1.7)));
  if(len(vel)>ceiling)vel=mul(norm(vel),ceiling)
 }
 if(len(wish)===0&&len(vel)<1e-7)vel=[0,0,0];
 eye=add(eye,mul(vel,dt));
 if(mode==='ground'){eye[1]=clamp(eye[1],1.03,20);return}
 if(mode==='system'){
  for(let b of sys){
   let off=sub(eye,b.pos),lim=b.d.size*(b.d.type===7?1.33:1.001);
   if(len(off)<lim){
    // Skim around obstacles, including a head-on course, without changing orientation.
    const radial=len(off)>1e-9?norm(off):mul(norm(wish),-1);
    const normal=len(radial)?radial:[0,0,1];
    let tangent=sub(wish,mul(normal,dot(wish,normal)));
    if(len(tangent)<1e-4)tangent=cross(normal,Math.abs(normal[1])>.9?[1,0,0]:up);
    const turn=Math.min(.14,Math.max(.56*dt,len(vel)*dt/lim));
    let next=len(wish)>0?norm(add(normal,mul(norm(tangent),turn))):normal;
    eye=add(b.pos,mul(next,lim*1.00001));
    if(dot(vel,next)<0)vel=sub(vel,mul(next,dot(vel,next)))
   }
  }
 }
 continuousTrip()
}

const icons={
 arrow:'M3 12H21M14 5L21 12L14 19',right:'M9 5L16 12L9 19',left:'M15 5L8 12L15 19',
 menu:'M3 6H21M3 12H21M3 18H21',close:'M5 5L19 19M19 5L5 19',
 search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 star:'M12 2L15 8.5L22 9.5L17 14.4L18.2 21.6L12 18.2L5.8 21.6L7 14.4L2 9.5L9 8.5Z',
 book:'M6 3H18V21L12 17L6 21Z',
 keys:'M2 5H22V19H2ZM6 9H6.3M10 9H10.3M14 9H14.3M18 9H18.3M6 12H6.3M10 12H10.3M14 12H14.3M18 12H18.3M8 15H16',
 orbit:'M19 12A7 7 0 1 1 5 12A7 7 0 1 1 19 12M5 12C-6 24 25 10 22 5Q21 3 17 5',
 dice:'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3ZM8 8L8.4 8.4M12 12L12.4 12.4M16 16L16.4 16.4',
 gear:'M3 6H8M12 6H21M3 12H14M18 12H21M3 18H6M10 18H21M12 6A2 2 0 1 1 8 6A2 2 0 1 1 12 6M18 12A2 2 0 1 1 14 12A2 2 0 1 1 18 12M10 18A2 2 0 1 1 6 18A2 2 0 1 1 10 18',
 help:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9A3 3 0 1 1 13 12L12 13V14M12 17H12.1'
};
const svg=name=>`<svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const fmt=x=>Number(x.toPrecision(4)).toLocaleString('en-US',{maximumSignificantDigits:4});
const group=s=>'<small class="group">'+esc(s)+'</small>';
let notice,timer=0,filter='All',searchText='',audioContext,volume;
function toast(s){if(!visible)return;clearTimeout(notice);$('toast').textContent=s;$('toast').hidden=false;notice=setTimeout(()=>$('toast').hidden=true,3200)}
function sound(){
 try{
  if(!audioContext){
   let a=audioContext=new AudioContext(),b=a.createBuffer(2,a.sampleRate*7,a.sampleRate);
   for(let j=0;j<2;j++){let v=b.getChannelData(j),z=0;for(let i=0;i<v.length;i++){z=(z+(Math.random()-.5)*.11)*.993;v[i]=z}}
   let s=a.createBufferSource(),low=a.createBiquadFilter();s.buffer=b;s.loop=true;low.type='lowpass';low.frequency.value=155;
   volume=a.createGain();volume.gain.value=0;s.connect(low);low.connect(volume);volume.connect(a.destination);s.start()
  }
  audioContext.resume();prefs.volume=!prefs.volume;volume.gain.setTargetAtTime(prefs.volume?.24:0,audioContext.currentTime,.28);
  $('audio').innerHTML=svg(prefs.volume?'sound':'mute')
 }catch{toast('Audio is unavailable in this browser')}
}
function toggleHUD(){visible=!visible;$('toast').hidden=true;$('hud').hidden=!visible;$('readout').hidden=!visible;$('hover').hidden=true}
function baseUpdateHUD6(){
 let a=obj.k.split('/'),parts=['U'];
 if(obj.k!=='U')for(let i=1;i<a.length;i++)parts.push(a.slice(0,i).join('/'));
 $('crumb').innerHTML=parts.map(k=>`<button data-go="${esc(k)}">${esc(descriptor(k).name)}</button>`).join('<span>›</span>');
 $('kind').textContent=(mode==='ground'?'Surface flight':obj.cat)+'   ·   '+obj.source;
 $('name').textContent=obj.name;$('bookmark').classList.toggle('on',saves.some(s=>s.k===obj.k));
 let facts=[];
 if(obj.radius)facts.push(fmt(obj.radius)+' R⊕');
 if(obj.mass)facts.push(fmt(obj.mass)+' M⊕');
 if(obj.mass&&obj.radius)facts.push(fmt(obj.mass/obj.radius**2)+' g');
 if(obj.temp)facts.push(fmt(obj.temp)+' K');
 if(obj.life)facts.push('Simulated life · '+bioNames[obj.life]);if(obj.period)facts.push(fmt(obj.period)+' d orbit');
 if(obj.srad)facts.push(fmt(obj.srad)+' R☉');if(obj.smass)facts.push(fmt(obj.smass)+' M☉');
 if(obj.depth===2&&obj.type===6)facts.push(children(obj.k).length+' orbiting bodies');
 if(obj.dist&&!obj.estimated)facts.push(fmt(obj.dist*LY)+' ly');
 if(obj.ra!=null)facts.push('RA '+obj.ra.toFixed(2)+'° · Dec '+obj.dec.toFixed(2)+'°');
 if(obj.estimated)facts.push('Illustrative distance');
 if(mode==='universe')facts=['8 billion galaxy addresses'];
 if(mode==='galaxy'&&obj.type===8)facts=['Select a star or browse the region'];
 if(obj.source==='Procedural'&&mode!=='galaxy'&&!obj.k.includes('/v'))facts.push('G'+obj.k);
 if(obj.type===7)facts.push('Simulated accretion disk');
 $('stats').textContent=facts.join('  ·  ');
 $('enter').textContent=obj.type===9?'Fly inside':obj.type===10?'Member stars':obj.type===11?'Nearby stars':mode==='ground'?'Return to orbit':mode==='universe'?'Enter galaxy':mode==='galaxy'?'Browse stars':obj.type===6?'System view':obj.k==='0/0/3'?'Explore Earth':landable()?'Surface flight':'Approach';
 $('up').textContent=obj.type>8?'Galaxy':mode==='galaxy'?'Universe':obj.depth===2?'Galaxy':obj.depth===3?'System view':'Parent';
 $('up').hidden=mode==='universe'||mode==='ground';
 $('pause').textContent=paused?'▶':'Ⅱ';$('time').textContent='Time ×'+rates[timeIndex];
 updateReadout()
}
function baseUpdateReadout6(){
 let h=mode==='ground',s=mode==='system',u=mode==='universe';
 let dist=len(sub(eye,anchor)),val=h?eye[1]:s?dist/obj.size:dist;
 $('range').textContent=h?'Elevation '+fmt(site&&siteSpan?(val-.1)*10:val)+' km':s?fmt(val)+' radii':u?'Intergalactic flight':fmt(len(eye)*PC*LY)+' ly from core';
 $('speed').textContent=(free?'Fly ':'Orbit ')+fmt(2**boost)+'×';$('reticle').hidden=!free
}
function closePanel(){
 panel='';$('overlay').hidden=true;$('content').innerHTML='';document.activeElement?.blur();keys={};drag=null
}
function entry(k,sub='',attr='go'){
 let d=descriptor(k);
 return `<button class="item" data-${attr}="${esc(k)}"><i class="orb" style="--t:#${d.color}"></i><span>${esc(d.name)}<span class="sub">${esc(sub||d.cat+' · '+d.source)}</span></span><em>›</em></button>`
}
function canOpen(k){if(k.startsWith('0/0/p'))return false;if(k.startsWith('0/t'))return starOffset(+k.split('/')[1].slice(1))>=0;return !/\/[hsnbcfx]/.test(k)||index.has(k)}
function listSaved(){
 if(!saves.length)return '<p>Press B during flight to save the current destination and camera position.</p>';
 return saves.map((s,i)=>`<div class="row">${canOpen(s.k)?entry(s.k,s.ground?'Surface flight':'Saved view','restore'):'<span>'+esc(s.name)+' · Reload catalog to open</span>'}<button class="ico" title="Remove" data-delete="${i}">${svg('close')}</button></div>`).join('')
}
function save(){
 let at=saves.findIndex(s=>s.k===obj.k);
 if(at>=0)saves.splice(at,1);else saves.unshift({...stateNow(),name:obj.name});
 let ok=store('saved',saves);toast(at>=0?'Removed from saved locations':ok?'Location saved':'Saved for this session only');updateHUD()
}
function baseSearchResults6(){
 let str=$('search').value.trim();searchText=str;if(astraSearch(str))return;
 const clean=t=>t.toLowerCase().replace(/[\s\-’']/g,'');
 let q=clean(str),items=[];if(!q&&filter==='All'){$('items').innerHTML=[...highlights,'0/0/3','0/1','1','5/1'].map(k=>entry(k)).join('');return}
 let exactKey=aliasesByName.get(canonical(str));if(str&&filter==='All'&&exactKey){$('items').innerHTML=entry(exactKey);return}let found=surveySearch(str);if(found){$('items').innerHTML=found;return}
 let addr=aliasesByName.get(canonical(str))&&/^\d{9,}$/.test(str)?null:address(str);
 if(str&&addr!==null){$('items').innerHTML=entry(addr,'Address G'+addr);return}
 let pre=[...highlights,'0/0/3','0/0/6','0/0/4','0/1','1','5/1','0/0','0/0/5/2','0/0/5','0/0/8','0/2','0/3','0/4','0/0/6/1'];
 let allowed=k=>{
  if(filter==='All')return true;
  if(filter==='NASA')return archive.has(k)&&descriptor(k).source.startsWith('NASA');
  if(filter==='Gaia')return /^gaia/i.test(records.get(k)?.source||'');
  if(filter==='Galaxies')return k!=='U'&&!k.includes('/');
  if(filter==='Planets')return k.split('/').length===3;
  if(k.split('/').length!==2)return false;
  return ({Stars:6,'Black holes':7,Nebulae:9,Constellations:10,Fields:11})[filter]===descriptor(k).type
 };
 const pool=new Set([...pre,...index.keys(),...historyKeys.filter(canOpen),...saves.map(s=>s.k).filter(canOpen)]);
 for(let k of pool){
  let name=index.get(k)||descriptor(k).name;
  let extra=k==='0/0'?'sol solar system':k==='1'?'M31':k==='5'?'M87':k==='0/1'?'sgr a black hole':k==='5/1'?'m87 black hole':'';
  if(q&&!clean(name+' '+extra+' '+(records.get(k)?.aliases||[]).join(' ')).includes(q))continue;
  if(allowed(k))items.push(k);if(!q&&items.length>=76)break
 }
 if(q)items.sort((a,b)=>+(clean(index.get(b)||'')===q)-+(clean(index.get(a)||'')===q));
 let html=items.slice(0,75).map(k=>entry(k)).join('');if(q&&filter==='All'){let i=surveyTypes.findIndex(([code,cat])=>[clean(cat),clean(cat)+'s',clean(code)].includes(q));if(i>=0)html+=Array.from({length:24},(_,j)=>entry(surveyKey(i,j+1))).join('')}
 if(!html&&str&&filter!=='All'){html='<p>No match in this category. Select All to search every loaded object.</p>'}else if(!html&&str&&syncing){html='<p>Checking NASA before generating a destination…</p>'}else if(!html&&str){
  let k=''+(hash(str.toLowerCase())%3999999900+100)+'/'+(hash('star'+str)%3999999800+100);
  let key=children(k)[0]||k;
  html='<p>No match in the loaded catalog. This generated destination uses your search as its seed.</p>'+entry(key,'Procedural · G'+key)
 }else if(items.length>75)html+='<p>Showing 75 of '+items.length.toLocaleString()+' matches. Type more to narrow the list.</p>';
 $('items').innerHTML=html||'<p>No objects in this category.</p>'
}
function refreshStatus(){if($('nasa')){$('sampleStar').disabled=!starTotal;$('dbStatus').textContent=sqliteStatus;$('nasa').textContent=census+' · '+fresh;$('report').textContent=importReport;if($('search'))searchResults()}}
function settings(){
 const sel=(title,key,options)=>`<label class="row">${title}<select id="${key}">${options.map(([v,t])=>`<option value="${v}" ${String(prefs[key])===String(v)?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const check=(key,title)=>`<label class="row">${title}<input type="checkbox" id="set-${key}" ${prefs[key]?'checked':''}></label>`;
 return group('Rendering')+sel('Resolution','res',[['auto','Adaptive · 120 FPS'],['native','Native'],[720,'720p'],[1080,'1080p'],[1440,'1440p'],[2160,'4K · 2160p']])+sel('Detail','quality',[[0,'Low'],[1,'Medium'],[2,'High'],[3,'Ultra']])+
 '<p id="dimensions"></p>'+check('fps','Frame counter')+check('motion','Camera easing & transitions')+check('labels','Object labels')+check('orbits','Orbit paths')+check('generated','Procedural sky layer · P')+check('lines','Constellation guides · N')+
 '<div class="row"><button data-a="sound" class="btn">Toggle ambience</button><button class="btn" data-a="full">Full screen</button></div>'+group('Catalog data')+syncHtml()+
 '<p>Known objects use catalog names and selected physical data. Surfaces, spacing and flight scales are artistic simulations. Procedural objects are reproducible by address.</p>'
}
function syncHtml(){return '<p id="nasa"></p><div class="row"><button class="btn" id="sampleStar">Visit catalog star</button><button class="mini" id="sampleLife">Find simulated life</button></div><div class="row"><button class="btn" data-a="import">Import catalog</button><span class="sub">JSON · CSV · TSV · VOTable · FITS</span></div><div id="dbStatus" class="sub"></div><div id="report" class="sub"></div><input hidden type="file" id="datafile">'}
function controls(){
 return [['Drag','Orbit or look around'],['Right drag','Free look'],['Scroll','Zoom or adjust flight speed'],['W A S D','Fly forward, left, back, right'],['Q / E','Descend or ascend'],['Shift','Hold for faster flight'],['− / +','Adjust speed'],['Click','Travel to a sky object'],['N / P','Constellations or generated sky'],['F','Recenter and orbit'],['L / M','Approach or go up a level'],['J','Universe catalog'],['Tab / C','Browse region or catalog'],['R / B','Random world or save view'],['Space / T','Pause or change time scale'],['H / O','Toggle display or orbit paths'],['Esc','Close panel or main menu']].map(([k,v])=>'<div class="row"><kbd>'+k+'</kbd><span class="sub">'+v+'</span></div>').join('')+'<p>Use Surface flight on a solid world. Q and E change altitude. To revisit a procedural address, type it in the catalog, for example G245/70/2.</p>'
}

// Generated destinations have a reserved numeric galaxy range and stable addresses.
const surveyTypes=[
 ['QSO','Quasar','/6',7,'ffcd85',1],['BH','Black hole','/6',7,'ffaa62'],
 ['NS','Neutron star','/6',6,'8dcaff',2],['PSR','Pulsar','/6',6,'91e2ff',3],
 ['MAG','Magnetar','/6',6,'bc9fff',4],['WD','White dwarf','/6',6,'e0f5ff'],
 ['BD','Brown dwarf','/6',6,'a04429'],['RG','Red giant','/6',6,'ff7245'],
 ['BS','Blue supergiant','/6',6,'729aff'],['ST','Star','/6',6],
 ['GAL','Galaxy','',8],['NEB','Nebula','/w0',9],
 ['AST','Asterism','',10],['EXO','Exoplanet','/6/1',-1],
 ['GAS','Gas giant','/6/1',0],['RNG','Ringed giant','/6/1',0],
 ['TER','Temperate planet','/6/1',1],['DES','Desert planet','/6/1',2],
 ['ICE','Ice world','/6/1',3],['LAV','Lava world','/6/1',4],
 ['ROC','Rocky planet','/6/1',5],['MO','Moon','/6/1/1',-1],
 ['CAR','Airless world','/6/1',5],['DW','Dwarf planet','/6/1',3],
 ['RD','Red dwarf','/6',6,'ff9762']
];
function surveyKey(i,n){return surveyTypes[i][0]==='AST'?'0/a'+n:String(1000000+i*10000+n-1)+surveyTypes[i][2]}
const baseDescriptor=descriptor,baseChildren=children;
descriptor=function(k){
 const ast=/^0\/a(\d+)$/.exec(k);
 let id=parseInt(k,10)-1000000,i=ast?12:Math.floor(id/10000),n=ast?+ast[1]:id%10000+1;
 if(!surveyTypes[i])return baseDescriptor(k);
 if(surveyKey(i,n)!==k){
  let d=baseDescriptor(k);
  if(d.depth===2&&k.endsWith('/6')&&d.type===7&&surveyTypes[i][2].startsWith('/6/'))return {...d,type:6,cat:'Star',color:'ffdc91',size:2.15};
  return d
 }
 let [code,cat,,t,color,jet]=surveyTypes[i],name=cat+' '+code+'-'+String(n).padStart(5,'0');
 let d={...baseDescriptor(k),name,cat,jet,source:'Procedural'};
 if(t>=0)d.type=t;
 if(color)d.color=color;
 if(t===10){d.cat='Fictional constellation';d.color='bddaff'}
 if(t===6){
  let scale={NS:.33,PSR:.32,MAG:.36,WD:.53,BD:.82,RG:3.8,BS:3.6,RD:1};
  d.size=(scale[code]||2.15)*(.9+.2*rng(k)());d.axis=norm([.48*Math.sin(d.seed),1,.19]);
  if(jet)d.temp=Math.round(340000+d.seed*17000)
 }
 if(t===7){d.size=code==='QSO'?1.65:1.12;d.axis=norm([.37*Math.sin(d.seed),1,.21]);}
 if(t>=0&&t<6){
  let r=rng(k),giant=t===0;
  d.rings=+(code==='RNG');d.radius=giant?4+r()*11:code==='DW'?.07+r()*.26:.55+r()*1.4;
  d.mass=Math.pow(d.radius,giant?2.15:3)*(.7+.6*r());d.size=.54*d.radius**.36;
  d.color=giant?['85b0c4','dca579','c7b59b','b79576'][n%4]:palette[t];
  d.temp=Math.round([90,254,360,40,1200,160][t]+r()*[280,51,240,106,900,260][t])
 }
 return d
};
children=function(k){
 let d=descriptor(k);
 if(d.type===7)return [];
 let list=baseChildren(k);
 if(k.endsWith('/6/1')&&Math.floor((parseInt(k)-1000000)/10000)===21&&!list.length)return [k+'/1'];
 return list
};
function plotAsterism(k){
 for(let id of skyGroups.keys())if(/^0\/a\d+$/.test(id))skyGroups.delete(id);
 if(!/^0\/a\d+$/.test(k))return;
 let r=rng(k),a=r()*TAU,line=[];
 for(let i=0;i<7;i++){
  let dir=norm([Math.sin(a+i*.1),r()*.48-.24,Math.cos(a+i*.1)]);
  let cell=add(sol,mul(dir,2+r()*3)).map(v=>Math.floor(v*4));
  line.push('0/v'+[...cell,i].join('_'))
 }
 skyGroups.set(k,[line])
}
function surveySearch(str){
 let s=str.trim().toLowerCase();if(!s||filter!=="All")return '';
 for(let i=0;i<surveyTypes.length;i++){
  let [code,cat]=surveyTypes[i],match=s.match(new RegExp('^(?:'+cat+' )?(?:'+code+'|'+cat+'s?)[ -]*(\\d{1,5})?$','i'));
  if(!match||!match[1])continue;
  if(match[1])return +match[1]>=1&&+match[1]<=10000?entry(surveyKey(i,+match[1])):'<p>Choose a number from 1 to 10,000.</p>';
  return Array.from({length:12},(_,j)=>entry(surveyKey(i,j+1))).join('')
 }
 return ''
}

let site=null,siteUV=[.5,.5],siteSpan=0,siteToken=0;
const earthSites=[['Everest',27.988,86.925],['K2',35.88,76.51],['Central Himalayas',28.6,84]];
scene=clamp(Math.floor(+read('scene13',0))||0,0,2);
function imageTexture(unit,src,done){
 const im=new Image();im.crossOrigin='anonymous';
 im.onload=()=>{
  gl.activeTexture(gl.TEXTURE0+unit);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
  if(unit!==5){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
  gl.activeTexture(gl.TEXTURE0);done?.(true)
 };
 im.onerror=()=>done?.(false);im.src=src
}
function earthInit(){
 for(let unit=3;unit<=5;unit++){
  texture(unit,1,1,gl.RGBA8,gl.RGBA,new Uint8Array([23,64,100,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  if(unit<5)imageTexture(unit,'data:image/jpeg;base64,'+earthFiles[unit-3])
 }
 gl.activeTexture(gl.TEXTURE0)
}
function earthPanel(){
 showPanel('earth');$('title').textContent='Explore Earth';
 $('content').innerHTML='<p>Choose a mountain region for offline elevation data or enter coordinates to request a local terrain tile. Nearby terrain beyond the tile is simulated.</p>'+earthSites.map(([name,lat,lon],i)=>'<button class="item" id="site'+i+'"><span>'+name+'<span class="sub">'+lat+'° N · '+lon+'° E</span></span><em>›</em></button>').join('')+group('Custom coordinates')+'<form id="coordinates"><div class="row"><label>Latitude<input type="number" id="lat" min="-85" max="85" step="any" value="31.52" required></label><label>Longitude<input type="number" id="lon" min="-180" max="180" step="any" value="74.36" required></label></div><p>Use negative values for south and west. Online elevation covers 85° S to 85° N.</p><button class="btn">Start surface flight</button></form>';
 earthSites.forEach((args,i)=>$('site'+i).onclick=()=>visitSite(...args));
 $('coordinates').onsubmit=e=>{e.preventDefault();visitSite('Earth',+$('lat').value,+$('lon').value)}
}
function visitSite(name,lat,lon){
 closePanel();site=[name,lat,lon];let token=++siteToken;
 let x=(lon+180)/360*512,y=(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*256;
 let tx=Math.min(511,Math.floor(x)),ty=Math.floor(y),id=earthSites.findIndex(a=>a[1]===lat&&a[2]===lon);
 siteUV=[x-tx,y-ty];siteSpan=0;
 let label=name+' · '+lat.toFixed(3)+'°, '+lon.toFixed(3)+'°';
 obj={...descriptor('0/0/3'),name:label,source:'Loading elevation',seed:hash(site.join('/'))%69000/1000+1};
 land();pitch=-.32;eye=[0,1.42,1.95];basis(direction());
 let im=new Image();im.crossOrigin='anonymous';
 function result(ok){
  if(token!==siteToken||mode!=='ground'||obj.k!=='0/0/3')return;
  if(ok){
   gl.activeTexture(gl.TEXTURE5);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.activeTexture(gl.TEXTURE0);
   siteSpan=4007.5*Math.cos(lat*Math.PI/180)/512;tileSeed=-1
  }
  obj.source=ok?'Mapzen elevation · simulated surroundings':'Simulated terrain · tile unavailable';updateHUD()
 }
 im.onload=()=>result(true);im.onerror=()=>result(false);
 im.src=id>=0?'data:image/png;base64,'+earthFiles[id+2]:'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/9/'+tx+'/'+ty+'.png'
}

const highlights=[];
function special14(name,kind,ra,dec,pc,category,aliases=[]){
 let k='0/'+(kind==='star'?'h':'b')+slug(name);
 bindRec(k,{name,kind,ra,dec,pc,estimated:true,source:'Reference · illustrative scale',category,aliases});
 highlights.push(k)
}
special14('TON 618','black hole',187.996,31.477,33000,'Quasar',['Tonantzintla 618']);
special14('Stephenson 2-18','star',279.564,-6.03,5800,'Red supergiant',['St2-18','Stephenson 18']);
special14('UY Scuti','star',276.045,-12.46,1800,'Red supergiant');
special14('VY Canis Majoris','star',110.743,-25.768,1200,'Red hypergiant');
special14('3C 273','black hole',187.278,2.052,29000,'Quasar');
special14('3C 48','black hole',24.423,33.159,31000,'Quasar');
special14('Cygnus X-1','black hole',299.59,35.202,2200,'Stellar black hole');
special14('Gaia BH1','black hole',262.17,-.58,480,'Stellar black hole');
special14('Gaia BH3','black hole',294.83,14.93,590,'Stellar black hole');
const describe13=descriptor;
descriptor=function(k){
 let d=describe13(k),r=records.get(k);
 if(!r&&!d.jet&&d.type===6&&d.source==='Procedural'){
 let m=hash('stellar'+k)%1000;
 if(m<18&&!k.endsWith('/6'))return {...d,cat:m<4?'Quasar':'Black hole',type:7,jet:m<4?1:0,size:1.2,color:'ff9856',axis:norm([.15,1,.22])};
 if(m<48&&!k.endsWith('/6'))return {...d,cat:'Red supergiant',size:4.4,color:'ff7532'}
 }
 if(!r)return d;
 let cat=r.category||d.cat;
 if(cat==='Quasar')return {...d,cat,jet:1,size:1.7,axis:norm(d.name==='TON 618'?[.28,1,.34]:d.name==='3C 273'?[-.5,.73,.67]:[.1,1,.18])};
 if(/supergiant|hypergiant|red giant/i.test(cat)||d.type===6&&d.srad>50||['Antares','Betelgeuse'].includes(d.name))return {...d,cat:cat==='Star'?'Giant star':cat,size:4.55,color:r.blue?'93baff':'ff793c'};
 return r.category?{...d,cat}:d
};
let census='Indexing local sky',fresh='Offline copies available';
async function startAtlas(){
 let [stars,deep]=sky14;
 for(let [id,name,ra,dec,pc,mag,spec,ci] of stars){
 let hip='HIP '+id;
 if(name&&aliasesByName.has(canonical(name)))continue;
 let giant=/[OBAFGKM]\d[^ ]*?(?:Ia|Ib|Iab|II\b)/.test(spec);
 bindRec('0/hHIP'+id,{kind:'star',name:name||hip,aliases:[hip],source:'HYG 4.1',ra,dec,pc,mag,bp:ci?+ci:null,category:giant?'Supergiant':undefined,blue:/^[OBA]/.test(spec)});
 if(+id%3000===0)await new Promise(resolve=>setTimeout(resolve,0))
 }
 for(let [name,type,ra,dec,z,morph,common,m] of deep){
 let gal=type==='G',cluster=type.endsWith('Cl'),k=gal?String(6000000000+Number(name.replace(/\D/g,''))+(name.startsWith('IC')?50000:0)+100000*(' ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(name.slice(-1))+1)):'0/n'+name;
 if(records.has(k))k=String(6200000000+hash(name)%100000000);
 let pc=gal?(+z>0?Math.min(9e8,+z*4.28e9):1e7+hash(name)%30000000):500+hash(name)%6500;
 bindRec(k,{kind:gal?'galaxy':cluster?'field':'nebula',name:name.replace(/^([A-Z]+)0*/,'$1 '),aliases:[name,common,m?'M'+Number(m):''].filter(Boolean),ra,dec,pc,estimated:true,source:'OpenNGC',radiusPc:4,category:cluster?'Star cluster':undefined,morph:/^E/.test(morph)?'Elliptical galaxy':/^SB/.test(morph)?'Barred spiral galaxy':'Galaxy'})
 }
 revision++;census=records.size.toLocaleString()+' sky records · '+archive.size.toLocaleString()+' planet entries';refreshStatus();

}
function table14(text){
 let t=text.trim();if(/^[\[{]/.test(t))return t;
 let rows=[];
 if(t.startsWith('<')){
 let doc=new DOMParser().parseFromString(t,'application/xml');
 let head=Array.from(doc.getElementsByTagNameNS('*','FIELD'),e=>e.getAttribute('name')||e.getAttribute('ID'));
 rows=[head,...Array.from(doc.getElementsByTagNameNS('*','TR'),e=>Array.from(e.children,c=>c.textContent))]
 }else{
 let sep=t.split('\n')[0].includes('\t')?'\t':t.split('\n')[0].includes(';')?';':',',row=[],field='',quoted=false;
 for(let i=0;i<=t.length;i++){
 let c=t[i]??'\n';
 if(c==='"'){if(quoted&&t[i+1]==='"'){field+=c;i++}else quoted=!quoted}
 else if(!quoted&&(c===sep||c==='\n')){row.push(field.trim());field='';if(c==='\n'){rows.push(row);row=[]}}else field+=c
 }
 }
 return JSON.stringify({columns:rows.shift(),rows})
}
function import14(buf){
 let bytes=new Uint8Array(buf),decode=(i,n)=>new TextDecoder().decode(bytes.subarray(i,i+n));
 if(!decode(0,9).startsWith('SIMPLE  ='))return table14(decode(0,bytes.length));
 let pos=0,v=new DataView(buf);
 while(pos<bytes.length){
 let h={},card;
 do{if(pos+80>bytes.length)throw Error('Incomplete FITS header');card=decode(pos,80);pos+=80;h[card.slice(0,8).trim()]=card.slice(10).split('/')[0].replaceAll("'","").trim()}while(card.trim()!=='END');
 pos=Math.ceil(pos/2880)*2880;
 if(h.XTENSION==='BINTABLE'){
 let cols=[],offset=0;
 for(let i=1;i<=+h.TFIELDS;i++){
 let match=/^(\d*)([AIJKEDB])$/.exec(h['TFORM'+i]);if(!match)throw Error('FITS requires a scalar or text table.');
 let [,n,c]=match,size=({A:1,I:2,J:4,K:8,E:4,D:8,B:1})[c]*(+n||1);
 if(c!=='A'&&+n>1||h['TSCAL'+i]||h['TZERO'+i])throw Error('Export scaled or vector FITS columns as CSV.');
 cols.push([h['TTYPE'+i],offset,c,size]);offset+=size
 }
 if(offset!==+h.NAXIS1||pos+offset*h.NAXIS2>bytes.length)throw Error('Invalid FITS table');
 let rows=[];for(let i=0;i<h.NAXIS2;i++,pos+=offset)rows.push(cols.map(([,j,c,n])=>c==='A'?decode(pos+j,n).trim():String(v[({B:'getUint8',I:'getInt16',J:'getInt32',K:'getBigInt64',E:'getFloat32',D:'getFloat64'})[c]](pos+j))));
 return JSON.stringify({columns:cols.map(c=>c[0]),rows})
 }
 let n=+h.NAXIS?Math.abs(+h.BITPIX)/8:0;for(let j=1;j<=+h.NAXIS;j++)n*=+h['NAXIS'+j];pos+=Math.ceil(n/2880)*2880
 }
 throw Error('No FITS binary table found.')
}

let sqliteStatus='',stars15,starTotal=0,field15=null,lastCell15='',starWorker,archiveWorker,skyStatus='Verifying AT-HYG',serviceStatus={nasa:'Bundled',gaia:'Bundled'};
const bioNames=['','Terrestrial · surface vegetation','Oceanic · marine microbes','Subsurface · protected microbes'];
function starOffset(id){
 if(!stars15)return -1;
 let lo=0,hi=starTotal;
 while(lo<hi){let mid=(lo+hi)>>>1;if(stars15.getUint32(mid*18,true)<id)lo=mid+1;else hi=mid}
 return lo<starTotal&&stars15.getUint32(lo*18,true)===id?lo*18:-1
}
function starRecord(k){
 let o=starOffset(Number(k.slice(3)));if(o<0)return null;
 return {name:'AT-HYG '+k.slice(3),kind:'star',ra:stars15.getInt32(o+4,true)/1e5,dec:stars15.getInt32(o+8,true)/1e5,pc:stars15.getFloat32(o+12,true),mag:stars15.getInt8(o+16)/8,bp:stars15.getInt8(o+17)/32,source:'AT-HYG 3.2'}
}
const earlier15=descriptor;
descriptor=function(k){
 if(/^0\/t\d+$/.test(k)){
  let r=starRecord(k);if(!r)throw Error('Star index unavailable');
  return {...earlier15(k),type:6,cat:'Catalog star',name:r.name,source:r.source,ra:r.ra,dec:r.dec,dist:r.pc,color:r.bp<.3?'b5d5ff':r.bp<.8?'fff1db':r.bp<1.3?'ffd69c':'ff9861',axis:up,size:2.15}
 }
 let d=earlier15(k);
 if(d.depth>=3&&d.source==='Procedural'&&[1,2,3,5].includes(d.type)){
  let roll=hash('biosphere15'+k)%10000;
  let life=d.type===1&&d.temp>=245&&d.temp<=345&&roll<650?(roll%2?1:2):[2,3,5].includes(d.type)&&d.temp>65&&d.temp<360&&roll<55?3:0;
  if(life)return {...d,life}
 }
 return d
};
function sample15(i){return '0/t'+stars15.getUint32(18*i,true)}
function astraSearch(str){
 if(!/^(at[\s-]?hyg|astra star)\s*[-#]?\s*\d*$/i.test(str.trim()))return false;
 let id=str.match(/\d+/)?.[0],html='';
 if(!starTotal)html='<p>'+esc(skyStatus)+'</p>';
 else if(id){let o=starOffset(+id);html=o<0?'<p>This ID has no usable record in the installed subset.</p>':entry('0/t'+Number(id))}
 else for(let i=0;i<30;i++)html+=entry(sample15(Math.floor(i*starTotal/30)));
 $('items').innerHTML=html;return true
}
function refresh15(){
 fresh=skyStatus+' · NASA '+serviceStatus.nasa+' · Gaia '+serviceStatus.gaia;
 if($('snapshot'))$('snapshot').textContent=skyStatus;
 refreshStatus()
}
function drawNeighborhood(origin,opacity){
 if(!starTotal||region)return;
 let key=origin.map(x=>Math.floor(2*x)).join();
 if(key!==lastCell15){lastCell15=key;starWorker.postMessage({origin})}
 if(field15)listDraw(field15,origin,2,.38*opacity,1)
}
function launch15(){
 if(launcherMode())(async function status15(){try{let r=await fetch('/status');let data=await r.json();sqliteStatus=data.stars?'SQLite · '+data.stars.toLocaleString()+' star rows':'Building SQLite index';if($('dbStatus'))$('dbStatus').textContent=sqliteStatus;if(!data.stars)setTimeout(status15,6000)}catch{sqliteStatus='SQLite unavailable · using embedded stars'}})();
 let url="assets/importer-f1bdf715fb65a5bd.js";
 try{
 starWorker=new Worker(url);archiveWorker=new Worker(url);
 starWorker.onerror=()=>{skyStatus='Star index unavailable · base catalog ready';refresh15()};
 starWorker.onmessage=({data})=>{
  if(data.kind==='stars'){
   stars15=new DataView(data.buffer);starTotal=stars15.byteLength/18;
   skyStatus=starTotal.toLocaleString('en-US')+' AT-HYG stars verified';refresh15();
   if($('search'))searchResults();if(panel==='saved')showPanel('saved')
  }else if(data.kind==='near'){
   let l=pointList(),a=data.points;
   for(let j=0;j<a.length;j+=4){let i=a[j],ci=stars15.getInt8(i*18+17)/32;putPoint(l,sample15(i),[a[j+1],a[j+2],a[j+3]],ci<.4?[.7,.82,1]:ci<1?[1,.92,.81]:[1,.61,.33],1.18)}
   dropList(field15);field15=finishList(l)
  }else{skyStatus=data.message;refresh15()}
 };
 Promise.all(["assets/stars0-4abc3511694ae275.bin","assets/stars12000000-e4e05ac4d976a7dc.bin","assets/stars24000000-5d2093ce48314b88.bin"].map(async f=>{let r=await fetch(f);if(!r.ok)throw Error();return r.arrayBuffer()})).then(async a=>{let pack=await new Blob(a).arrayBuffer();starWorker.postMessage({pack},[pack])}).catch(()=>{skyStatus='Star download interrupted · reload when online';refresh15()})
 }catch(e){skyStatus='Worker unavailable · basic catalogs only';refresh15()}
 URL.revokeObjectURL(url);
 async function load(){
  for(let task of [restoreObjects,loadBundledCatalogs,startAtlas]){
   try{await task()}catch(e){console.warn(e);importReport='One local source unavailable'}
  }
  refresh15();
  if(!archiveWorker)return;
  let queue=Promise.resolve();
  archiveWorker.onmessage=({data})=>{
   queue=queue.then(async()=>{
    let {kind,text,status}=data;
    if(text){
     if(kind==='nasa')await streamRows(JSON.parse(text));
     if(kind==='gaia')await ingest(text,'Gaia DR3',true)
    }
    serviceStatus[kind]=status;census=records.size.toLocaleString()+' sky records · '+archive.size.toLocaleString()+' planet entries';refresh15()
   }).catch(e=>{serviceStatus[data.kind]='Using local data';refresh15()})
  };
  function check(){let local=launcherMode();archiveWorker.postMessage({urls:{nasa:local?location.origin+'/archive.json':nasaURL,gaia:local?location.origin+'/gaia.json':gaiaURL}})}
  check();setInterval(check,86400000)
 }
 load()
}
document.addEventListener('click',e=>{
 if(e.target.closest('#sampleStar')&&starTotal)go(sample15(Math.floor(Math.random()*starTotal)));
 if(e.target.closest('#sampleLife')){
  for(let i=0;i<1200;i++){let k=surveyKey(16,1+Math.floor(Math.random()*10000));if(descriptor(k).life){go(k);return}}
 }
})

function showPanel(p){
 $('toast').hidden=true;panel=p;keys={};drag=null;$('hover').hidden=true;
 $('title').textContent=({catalog:'Astronomical catalog',near:mode==='system'||mode==='ground'?'Star system':'Explore nearby',saved:'Saved locations',settings:'Settings',help:'Flight controls'})[p];
 $('overlay').hidden=false;let body=$('content');
 if(p==='catalog'){
  body.innerHTML=`<input type="search" id="search" placeholder="Name or ID, e.g. AT-HYG 1276083" autocomplete="off"><div class="tabs">${['All','Planets',...groups7,'Stars','Galaxies','Black holes','Nebulae','Constellations','Fields','Gaia','NASA'].map(t=>`<button data-filter="${t}" class="${filter===t?'on':''}">${t}</button>`).join('')}</div>${syncHtml()}<div id="items"></div>`;
  $('search').value=searchText;$('search').focus();$('search').oninput=searchResults;$('search').onkeydown=e=>{if(e.key==='Enter')$('items').querySelector('button.item')?.click()};
  refreshStatus();
 }else if(p==='near'){
  if(obj.type===10&&skyGroups.get(obj.k)?.length)matrixKeys=[...new Set(skyGroups.get(obj.k).flat())];else setNearby();
  let list=matrixKeys;
  body.innerHTML=(mode==='galaxy'?'<button class="btn" data-a="sector">Explore another star field</button>':'')+
    (mode==='system'||mode==='ground'?'<p>Orbits and sizes are compressed for exploration. Select a body to move into orbit.</p>':'')+
    list.map(k=>entry(k,(k===obj.k?'Here · ':'')+descriptor(k).cat+' · '+descriptor(k).source)).join('')
 }else if(p==='settings'){body.innerHTML=settings();refreshStatus();dimensions()}
 else if(p==='saved'){body.innerHTML=listSaved()+group('Recently visited')+historyKeys.filter(canOpen).map(k=>entry(k)).join('')}
 else body.innerHTML=controls();
 body.scrollTop=0;
 if($('datafile'))$('datafile').onchange=async e=>{
  try{
   const file=e.target.files[0];if(!file)return;e.target.value='';
   if(file.size>30000000)throw Error('This file exceeds 30 MB. Choose a smaller catalog.');
   await ingest(import14(await file.arrayBuffer()))
  }catch(err){importReport=err instanceof SyntaxError?'Invalid JSON. The previous catalog is still available.':err.message;refreshStatus();toast(importReport)}
 }
}
function dimensions(){if($('dimensions'))$('dimensions').textContent=canvas.width+' × '+canvas.height+' render pixels. Adaptive mode varies resolution with frame time. Maximum frame rate depends on your hardware and display.'}
$('content').addEventListener('change',e=>{
 let t=e.target,k=t.id.replace('set-','');if(!(k in prefs))return;
 prefs[k]=t.type==='checkbox'?t.checked:k==='quality'?+t.value:t.value;
 store('prefs',prefs);adaptive=1;resize();dimensions();if(k==='quality'&&mode!=='home')loadGalaxy(String(region),starfield?.sector||0)
});
function action(a){
 switch(a){
  
  case 'catalog':case 'saved':case 'near':case 'help':case 'settings':showPanel(a);break;
  case 'play':if(menuReturn){let s=menuReturn;go(s.k,false,s.region,s)}else go(shows[scene][0]);if(!read('guide',false)){toast('Drag to orbit • Scroll to zoom • Tab to choose a destination');store('guide',true)}break;
  case 'home':home();break;
  case 'close':closePanel();break;
  case 'prev':changeScene(-1);break;
  case 'next':changeScene(1);break;
  case 'sound':sound();break;
  case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('Fullscreen is unavailable here. Try F11.'));break;
  case 'focus':center();break;
  case 'bookmark':save();break;
  case 'fast':case 'slow':boost=clamp(boost+(a==='fast'?1:-1),-7,9);break;
  case 'random':go(randomKey());break;
  case 'pause':paused=!paused;updateHUD();break;
  case 'time':timeIndex=(timeIndex+1)%rates.length;paused=false;updateHUD();break;
  case 'enter':enter();break;
  case 'up':layerOut();break;
  case 'hide':toggleHUD();break;
  case 'orbits':prefs.orbits=!prefs.orbits;store('prefs',prefs);toast(prefs.orbits?'Orbit paths on':'Orbit paths off');break;
  case 'sector':{let sec=(starfield.sector+1)%40000;loadGalaxy(String(region),sec);closePanel();center();transition();break}
  
  case 'lines':case 'generated':prefs[a]=!prefs[a];store('prefs',prefs);toast((a==='lines'?'Constellation lines':'Procedural sky')+(prefs[a]?' on':' off'));break;
  
  case 'import':$('datafile').click();break
 }
}
document.addEventListener('click',e=>{
 if(e.target===$('overlay')){closePanel();return}
 let button=e.target.closest('button');if(!button)return;
 let d=button.dataset;button.blur();
 if(d.a)action(d.a);
 else if(d.go)go(d.go);
 else if(d.restore){let s=saves.find(v=>v.k===d.restore);if(s)go(s.k,false,s.region,s)}
 else if(d.filter){searchText='';page7=0;filter=d.filter;showPanel('catalog')}
 else if(d.delete!=null){saves.splice(+d.delete,1);store('saved',saves);showPanel('saved');if(obj)updateHUD()}
});
let lastFrame=0,sample=0,frames=0;
let pendingSize=false;function frame(ms){if(pendingSize){pendingSize=false;resize();dimensions()}
 try{
  let dt=Math.min(.085,(ms-lastFrame)/1000||0);lastFrame=ms;now=ms/1000;
  ctx.clearRect(0,0,W,H);
  if(mode==='home'){cinema+=dt;showcase()}
  else{
   if(!paused)clock+=dt*rates[timeIndex];
   shift=[0,0];cameraUpdate(dt);drawn=[];
   if(mode==='system')systemRender();
   else if(mode==='ground'){backgroundDraw(sun,1);frameSky();terrain()}
   else mapRender()
  }
  if(!sample)sample=ms;
  frames++;
  if(ms-sample>750){
   let fps=1000*frames/(ms-sample);
   $('fps').textContent=prefs.fps?Math.round(fps)+' FPS':'';
   if(mode!=='home')updateReadout();
   if(!panel&&prefs.res==='auto'&&sample>0&&document.visibilityState==='visible'){
    let next=adaptive;
    if(fps<52||fps>=73&&fps<107)next*=.9;else if(fps>116||fps>57&&fps<65)next*=1.04;
    next=clamp(next,.54,1);
    if(Math.abs(next-adaptive)>.018){adaptive=next;pendingSize=true}
   }
   frames=0;sample=ms
  }
  requestAnimationFrame(frame)
 }catch(e){fail(e.stack||e)}
}
function start(){
 prefs={...prefs,...(matchMedia('(pointer:coarse)').matches?{quality:0,res:'auto'}:{}),...read('prefs',{}),volume:false};saves=read('saved',[]);historyKeys=read('history',[]);
 document.querySelectorAll('[data-i]').forEach(el=>{el.innerHTML=svg(el.dataset.i);if(el.title)el.setAttribute('aria-label',el.title)});
 launch15();changeScene(0);basis([0,0,-1]);init();earthInit();addEventListener('resize',resize);
 canvas.onwebglcontextlost=e=>{e.preventDefault();fail('Graphics context lost. Reload to resume.')};
 requestAnimationFrame(frame);

}

const SHARDS6=["assets/sdss6-0-635da53575fd655c.json","assets/glade6-1-07e155fd63e1b4f3.json","assets/sdss6-1-406df3d5d56add33.json","assets/sdss6-2-21a6c66322581ae7.json","assets/glade6-4-13506b98a433ddde.json","assets/glade6-5-8e7d915e0e9e432c.json","assets/glade6-6-e2e8c37c661640cc.json","assets/glade6-7-58f0a43dbe02943a.json","assets/glade6-8-10c264ccb95ac0a7.json","assets/sdss6-3-eb69cb155fab323c.json","assets/glade6-10-c7bea828144c39f0.json","assets/glade6-11-ede67580f6f4f2cd.json"];
// HELION v6.0. Catalog coordinates are J2000. Flight distances are compressed.
const G6=5000000000, TON6=G6+120000;
let galaxies6=[], positions6=[], grid6=new Map(), catalog6Status='Loading GLADE';
const specials6=[
 ['TON 618',187.1041,31.4794,2.219,'Quasar'],
 ['3C 273',187.2779,2.0524,.158,'Quasar'],
 ['3C 48',24.4221,33.1598,.367,'Quasar'],
 ['UGC 2885',58.260245,35.589493,.01976,'Barred spiral galaxy'],
 ['NGC 4889',195.0337375,27.977025,.0215,'Elliptical galaxy']
];
function cos6(z){
 let n=512,h=z/n,sum=0;
 for(let i=0;i<n;i++){let a=(i+.5)*h;sum+=1/Math.sqrt(.3*(1+a)**3+.7)}
 return 299792.458/70*sum*h;
}
function map6(mpc){return mpc<=1000?mpc*10:10000+1000*Math.log(mpc/1000)}
function key6(k){let id=Number(String(k).split('/')[0]);return Number.isInteger(id)&&id>=G6&&id<TON6+specials6.length?id-G6:-1}
function row6(i){
 if(i<120000)return galaxies6[i];
 let a=specials6[i-120000];if(!a)return null;
 let com=cos6(a[3]);return [a[0],a[1],a[2],com*(1+a[3]),a[3],null]
}
function pos6(i){
 if(positions6[i])return positions6[i];
 let r=row6(i);if(!r)return null;
 let com=r[3]/(1+Math.max(0,r[4]||0));
 return add(mul(sol,1/OUT),mul(eqDirection(r[1],r[2]),map6(com)))
}
function cell6(p){return p.map(x=>Math.floor(x/350)).join(',')}
async function load6(){
 try{
  let batches=await Promise.all(SHARDS6.map(async path=>{
   let response=await fetch(new URL(path,document.baseURI));
   if(!response.ok)throw Error('Catalog unavailable');
   return response.json()
  }));
  galaxies6=batches.flat();
  for(let i=0;i<galaxies6.length+specials6.length;i++){
   let p=pos6(i);if(!p)continue;positions6[i]=p;
   let c=cell6(p);if(!grid6.has(c))grid6.set(c,[]);grid6.get(c).push(i);
   if(i%2500===2499)await new Promise(r=>setTimeout(r,0));
  }
  catalog6Status=galaxies6.length.toLocaleString()+' catalog galaxies';revision++;
  if(typeof farField!=='undefined'&&farField){dropList(farField);farField=null}
  if($('search'))searchResults();
  if(mode!=='home')updateHUD();
 }catch(e){catalog6Status='Galaxy catalog unavailable';console.warn(e)}
 let snap=$('snapshot');if(snap&&!snap.textContent.includes('GLADE'))snap.textContent+=' · '+catalog6Status;
}
function realDistance6(k){
 let i=key6(k),r=i>=0?row6(i):null;
 if(r)return r[3]/(1+Math.max(0,r[4]||0))*1e6*LY;
 let rec=records.get(k);
 if(rec?.pc>0&&!rec.estimated)return rec.pc*LY;
 if(k.startsWith('0/t')){let s=starRecord(k);if(s?.pc>0)return s.pc*LY}
 if(k==='0/0')return 0;
 if(k.startsWith('0/0/'))return 0;
 return null
}
function ly6(n){
 if(n>=1e9)return (n/1e9).toFixed(2)+' billion ly';
 if(n>=1e6)return (n/1e6).toFixed(2)+' million ly';
 return n.toLocaleString(undefined,{maximumFractionDigits:n<100?2:0})+' ly'
}
function descriptor(k){
 let i=key6(k),r=i>=0?row6(i):null;
 if(!r)return baseDescriptor6(k);
 let depth=k.split('/').length,quasar=i>=120000&&specials6[i-120000]?.[4]==='Quasar';
 if(depth>2)return baseDescriptor6(k);
 if(depth===2&&k.split('/')[1]!=='1')return baseDescriptor6(k);
 return {k,depth,name:depth===1||quasar?r[0]:r[0]+' nucleus',
 jet:depth===2&&quasar?1:0,type:depth===1?8:7,cat:depth===1?(quasar?'Quasar host galaxy':i>=120000?specials6[i-120000][4]:/^IC\s*1101$/i.test(r[0])?'Elliptical galaxy':'Galaxy'):quasar?'Quasar':'Central black hole',
 source:r[6]||(i>=120000?'SIMBAD coordinates':'GLADE v2.4'),color:depth===1?'afc6eb':'ffad63',
 axis:norm([-.17,1,.18]),rings:0,period:0,size:depth===1?1:1.15,seed:hash(k)/4294967296*69,
 ra:r[1],dec:r[2],redshift:r[4],dist:realDistance6(k)/LY};
}
function nearby6(center,include){
 let c=center.map(x=>Math.floor(x/350));
 for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
  let ids=grid6.get([c[0]+x,c[1]+y,c[2]+z].join(','));
  if(ids)for(let i of ids.slice(0,1800))include(G6+i);
 }
 // A sparse all-sky layer makes distant real objects visible during flight.
 for(let i=0;i<galaxies6.length;i+=80)include(G6+i);
 for(let i=0;i<specials6.length;i++)include(TON6+i);
}
function search6(str){
 // Resolve featured objects even before the galaxy shards have downloaded.
 const special=specials6.findIndex(row=>canonical(row[0])===canonical(str));
 if(special!==-1)return [String(TON6+special)+(specials6[special][4]==='Quasar'?'/1':'')];
 let q=canonical(str);if(!q)return [];
 let result=[];
 for(let i=0;i<galaxies6.length+specials6.length;i++){
  let r=row6(i);if(!r)continue;
  if(canonical(r[0]).includes(q)||('pgc'+r[5]===q)){
   result.push(String(G6+i)+(i>=120000&&specials6[i-120000][4]==='Quasar'?'/1':''));
   if(result.length>=40)break;
  }
 }
 return result
}
const touch6={axes:[0,0,0],boost:false};
function mobile6(){
 let root=document.createElement('div');root.id='touch6';
 root.innerHTML='<div id="stick6" aria-label="Flight joystick"><span></span></div>'+
 '<div class="touchSide"><button id="rise6" aria-label="Ascend">↑</button><button id="fall6" aria-label="Descend">↓</button><button id="boost6">Boost</button></div>'+
 '<div class="touchTop"><button id="zoomIn6" aria-label="Zoom in">＋</button><button id="zoomOut6" aria-label="Zoom out">−</button><button id="hud6">HUD</button></div>';
 document.body.append(root);
 let stick=$('stick6'),pid=null;
 function move(e){
  if(e.pointerId!==pid)return;
  let b=stick.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(b.width*.34),y=(e.clientY-b.top-b.height/2)/(b.height*.34);
  let n=Math.max(1,Math.hypot(x,y));x/=n;y/=n;
  touch6.axes[0]=Math.abs(x)<.08?0:x;touch6.axes[2]=Math.abs(y)<.08?0:-y;
  stick.firstChild.style.transform='translate('+x*26+'px,'+y*26+'px)';
  pathFlight=null;e.preventDefault()
 }
 function release(e){if(e.pointerId!==pid)return;pid=null;touch6.axes[0]=touch6.axes[2]=0;stick.firstChild.style.transform=''}
 stick.onpointerdown=e=>{if(pid!==null)return;pid=e.pointerId;stick.setPointerCapture(pid);move(e)};
 stick.onpointermove=move;stick.onpointerup=release;stick.onpointercancel=release;stick.onlostpointercapture=release;
 function hold(id,set){
  let b=$(id),active=new Set();
  b.onpointerdown=e=>{active.add(e.pointerId);b.setPointerCapture(e.pointerId);set(true);b.classList.add('held');pathFlight=null;e.preventDefault()};
  let end=e=>{active.delete(e.pointerId);if(!active.size){set(false);b.classList.remove('held')}};
  b.onpointerup=end;b.onpointercancel=end;b.onlostpointercapture=end
 }
 hold('rise6',v=>touch6.axes[1]=v?1:0);
 hold('fall6',v=>touch6.axes[1]=v?-1:0);
 hold('boost6',v=>touch6.boost=v);
 $('zoomIn6').onclick=()=>zoom(-120);$('zoomOut6').onclick=()=>zoom(120);
 $('hud6').onclick=()=>{toggleHUD();root.classList.toggle('hiddenHud6',!visible)};
 // Two-finger pinch on the canvas changes zoom or flight speed.
 let pts=new Map(),last=0,pinching=false;
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||mode==='home'||panel)return;
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2){let [a,b]=[...pts.values()];last=Math.hypot(a[0]-b[0],a[1]-b[1]);pinching=true;drag=null;e.stopImmediatePropagation()}
 },true);
 window.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;
  pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinching&&pts.size>=2){let [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(last>0&&d>0)zoom((last-d)*3);last=d;drag=null;e.stopImmediatePropagation()}
 },true);
 function end(e){
  // This runs before canvas.onpointerup. Leave single taps for the picker.
  if(!pts.delete(e.pointerId)||!pinching||pts.size>=2)return;
  pinching=false;last=0;drag=null
 }
 window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
 window.addEventListener('blur',()=>{touch6.axes=[0,0,0];touch6.boost=false;pts.clear();pid=null;stick.firstChild.style.transform=''})
}

function galCenter(g){let i=key6(g);return i>=0&&row6(i)?pos6(i):baseGalCenter6(g)}
function relativeCenter(g,ref){return key6(g)>=0||key6(ref)>=0?sub(galCenter(g),galCenter(ref)):baseRelativeCenter6(g,ref)}
function searchResults(){
 let q=$('search')?.value.trim()||'';
 if(catalog7(q))return;
 if(q&&['All','Galaxies','Black holes'].includes(filter)){
  let hits=search6(q).filter(k=>filter==='All'||(filter==='Galaxies'?!k.includes('/'):k.includes('/')));
  if(hits.length){searchText=q;$('items').innerHTML=hits.map(k=>entry(k)).join('');return}
 }
 baseSearchResults6()
}
function updateHUD(){
 baseUpdateHUD6();
 const item=objects7.get(obj.k);
 if(item?.q!=null)$('stats').textContent='Perihelion '+item.q+' AU · e '+item.e+' · inclination '+item.i+'° · illustrative time';
 if(item?.alias&&item.alias!==item.name)$('stats').textContent=item.alias;
 let i=key6(obj.k),r=i>=0?row6(i):null,d=realDistance6(obj.k);
 if(r){
  let facts=['From Earth ≈ '+ly6(d),'RA '+r[1].toFixed(4)+'°','Dec '+r[2].toFixed(4)+'°'];
  if(r[4]>0)facts.push('z '+r[4].toFixed(4));
  if(r[3]>0)facts.push('Luminosity distance '+ly6(r[3]*1e6*LY));
  facts.push(r[6]?'SDSS redshift distance':i>=120000?'Redshift distance':'GLADE distance');
  $('stats').textContent=facts.join(' · ')
 }else if(d!=null&&d>0){$('stats').textContent+=' · From Earth '+ly6(d)}
}
function updateReadout(){
 baseUpdateReadout6();
 let d=realDistance6(obj.k);
 if(d!=null&&d>0)$('range').textContent='Target from Earth '+ly6(d);
 else if(obj.k.startsWith('0/0/'))$('range').textContent='Within Solar System'
}

// Horizon atlas. Preserve v6 numeric addresses, including Pluto and its first moon.
const objects7=new Map(), groups7=['Moons','Dwarfs','Comets','Rogues'];
function register7(k,name,group,extra={}){
 objects7.set(k,{k,name,group,...extra});
}
function init7(){
 solar.push(['Ceres',5,'a49f98',.074,.000157,1682,[]],
 ['Eris',3,'ebe9e6',.182,.00276,203830,['Dysnomia']],
 ['Haumea',3,'d6e1ec',.122,.00067,103774,['Hiʻiaka','Namaka']],
 ['Makemake',3,'cd9279',.112,null,111845,['MK 2']]);
 solar.forEach(([name,,,,,,moons],i)=>{
  const key='0/0/'+(i+1),table=atlas7.moons[name]||[];
  for(const [n] of table)if(!moons.includes(n))moons.push(n);
  index.set(key,name);
  if(i>=8)register7(key,name,'Dwarfs');
  moons.forEach((n,j)=>{
   const k=key+'/'+(j+1);
   index.set(k,n);
   register7(k,n,'Moons',{host:name,alias:table.find(t=>t[0]===n)?.[1]||''});
  })
 });
 for(const [id,name,q,e,i,node,w,tp] of atlas7.comets)
  register7('0/0/K'+id,name,'Comets',{id,q,e,i,node,w,tp});
 for(let i=0;i<128;i++)register7('0/R'+i,i===0?'PSO J318.5−22':i===1?'CFBDSIR 2149−0403':'Drifter '+String(i).padStart(3,'0'),'Rogues',{candidate:i<2});
 for(const r of objects7.values())r.lookup=normalize7([r.name,r.alias,r.host,r.id,r.group].join(' '));
}
function normalize7(s){return s.toLowerCase().replace(/[^a-z0-9]/g,'')}
const describe6=descriptor;
descriptor=function(k){
 const r=objects7.get(k);
 if(!r)return describe6(k);
 if(r.group==='Moons'||r.group==='Dwarfs'){
  let d=describe6(k);
  if(r.group==='Moons'&&+k.split('/')[3]>7)d={...d,size:.055};
  return {...d,cat:r.group==='Moons'?'Moon of '+r.host:'Dwarf planet',source:'Solar System · illustrative orbit'};
 }
 const seed=hash(k)/4294967296*69,axis=norm([.38*Math.sin(seed),1,.2]);
 const d={k,name:r.name,seed,axis,rings:0,period:0};
 if(r.group==='Comets')return {...d,depth:3,type:5,color:'97a2ac',cat:'Comet',size:.12,source:'JPL SBDB · compressed orbit'};
 return {...d,depth:2,type:0,size:1.1,color:['876fa9','a6775a','547392','69748e'][hash(k)%4],
 cat:r.candidate?'Free-floating candidate':'Rogue planet',source:r.candidate?'Illustrative location':'Procedural'};
};
let page7=0,last7='';
function catalog7(q){
 const tab=groups7.includes(filter),needle=normalize7(q);
 if(!tab&&(!needle||!['All','Planets'].includes(filter)))return false;
 const key=filter+'|'+needle;
 if(last7!==key){page7=0;last7=key}
 let hits=[];
 for(const r of objects7.values()){
  if(tab&&filter!==r.group||filter==='Planets'&&!['Dwarfs','Rogues'].includes(r.group))continue;
  if(!needle||normalize7(r.name)===needle||((tab||needle.length>=3)&&r.lookup.includes(needle)))hits.push(r)
 }
 if(!tab){
  const exact=hits.filter(r=>normalize7(r.name)===needle);
  if(exact.length)hits=exact;
  else if(!hits.length||aliasesByName.has(canonical(q))||solar.some(row=>normalize7(row[0])===needle))return false;
 }
 searchText=q;
 const pages=Math.max(1,Math.ceil(hits.length/40));
 page7=clamp(page7,0,pages-1);
 $('items').innerHTML='<div class="pager7"><button class="btn" id="prev7">‹</button><span>'+hits.length+' results · '+(page7+1)+' / '+pages+'</span><button class="btn" id="next7">›</button></div>'+
 hits.slice(page7*40,page7*40+40).map(r=>entry(r.k,r.q!=null?'Perihelion '+r.q+' AU · e '+r.e:'')).join('');
 for(const [id,delta] of [['prev7',-1],['next7',1]]){
  $(id).disabled=page7+delta<0||page7+delta>=pages;
  $(id).onclick=()=>{page7+=delta;catalog7(q);$('items').scrollTop=0};
 }
 return true
}
// A bounded true-anomaly arc around perihelion. Time is illustrative.
function cometPos7(r,a){
 const rad=Math.PI/180, u=r.w*rad+a, n=r.node*rad, inc=r.i*rad;
 const dist=6+12*Math.log1p(r.q*(1+r.e)/Math.max(.001,1+r.e*Math.cos(a)));
 const x=dist*Math.cos(u),z=dist*Math.sin(u);
 return [x*Math.cos(n)-z*Math.cos(inc)*Math.sin(n),z*Math.sin(inc),x*Math.sin(n)+z*Math.cos(inc)*Math.cos(n)]
}
function tail7(b){
 const p=project(b.pos),end=project(mul(b.pos,1+3/len(b.pos)));
 if(!p||!end||p[3]<=0||end[3]<=0)return;
 const dx=end[0]-p[0],dy=end[1]-p[1],l=Math.min(Math.hypot(dx,dy),W*.55);
 if(l<4)return;
 ctx.save();ctx.translate(p[0],p[1]);ctx.rotate(Math.atan2(dy,dx));ctx.globalCompositeOperation='lighter';
 for(const [bend,width,color] of [[0,.047,'rgba(77,172,255,.65)'],[.16,.11,'rgba(255,208,144,.4)']]){
  let g=ctx.createLinearGradient(0,0,l,0);g.addColorStop(0,color);g.addColorStop(1,'transparent');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(.45*l,-width*l,l,(bend-width)*l);ctx.lineTo(l,(bend+width)*l);ctx.quadraticCurveTo(.5*l,width*l,0,0);ctx.fill()
 }
 ctx.restore()
}
init7();

try{start();mobile6();load6()}catch(e){fail(e.stack||e)}


