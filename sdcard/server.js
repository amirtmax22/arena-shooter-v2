const express=require('express'),http=require('http'),{WebSocketServer}=require('ws');
const app=express();app.use(express.static(__dirname+'/public',{setHeaders:res=>res.set('Cache-Control','no-store'),etag:false}));
const srv=http.createServer(app),wss=new WebSocketServer({server:srv,maxPayload:2048});
// map box: [cx,cz,sx,sz,h,type(0 wall,1 crate,2 container,3 sandbag,4 barrel),color]
const MAP=[[0,-30.5,62,1,4,0],[0,30.5,62,1,4,0],[-30.5,0,1,62,4,0],[30.5,0,1,62,4,0]];
[[-14,-16,10,.6,3.2,0],[-19,-12,.6,8,3.2,0],[-9,-12,.6,8,3.2,0],[-17,-8,4,.6,3.2,0],[-11,-8,4,.6,3.2,0],
[-16.5,-14,1,1,.9,1],[-11.5,-11,1.2,.8,1,3],
[0,0,3,3,1.4,1],[-6,8,2,2,1.2,1],[8,-6,2,2,1.2,1],[-22,10,3,1,1.5,3],[0,-14,6,.8,1.6,3],[-8,-24,2,2,2,1],[-3,18,1.5,1.5,1,1],[14,-20,4,1,1.4,3],
[-22,-4,6,2.4,2.6,2,0x2f6fb0],[20,18,2.4,6,2.6,2,0xb03a2e],[-4,-8,.9,.9,1.1,4],[-3,-9.2,.9,.9,1.1,4],[10,6,2,.8,1.1,3]]
.forEach(b=>{MAP.push(b);if(b[0]||b[1])MAP.push([-b[0],-b[1],...b.slice(2)])});
const SP=[[-25,25],[25,-25],[-25,-25],[25,25],[0,22],[0,-22],[-24,0],[24,0]];
const WS=[{rate:110,dmg:22,range:120,sp:.006,hp:.035,mag:30,rl:2000},{rate:65,dmg:12,range:60,sp:.02,hp:.06,mag:32,rl:1800},
{rate:1300,dmg:95,range:300,sp:0,hp:.07,mag:5,rl:2600},{rate:420,dmg:50,range:2.6,sp:0,hp:0,mag:0,rl:0,melee:1}];
const SPD=[1,1,1,1.35],KL=15;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
function rb(o,d,b){let t0=0,t1=1e9;const mn=[b[0]-b[2]/2,0,b[1]-b[3]/2],mx=[b[0]+b[2]/2,b[4],b[1]+b[3]/2];
for(let i=0;i<3;i++){const oi=o[i],di=d[i];if(Math.abs(di)<1e-9){if(oi<mn[i]||oi>mx[i])return 1e9}else{let a=(mn[i]-oi)/di,c=(mx[i]-oi)/di;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1)return 1e9}}return t0}
function rs(o,d,c,r){const x=o[0]-c[0],y=o[1]-c[1],z=o[2]-c[2],b=x*d[0]+y*d[1]+z*d[2],D=b*b-(x*x+y*y+z*z-r*r);if(D<0)return null;const s=Math.sqrt(D);let t=-b-s;if(t<0)t=-b+s;return t<0?null:Math.max(t,0)}
const rooms={};let nid=1;
const send=(w,o)=>{if(w.readyState===1)w.send(JSON.stringify(o))};
const bc=(r,o,ex,all)=>{const s=JSON.stringify(o);for(const p of r.p.values())if(p!==ex&&(all||p.m)&&p.ws.readyState===1)p.ws.send(s)};
const score=r=>[...r.p.values()].filter(p=>p.m).map(p=>[p.id,p.name,p.k,p.d]);
const lobby=r=>bc(r,{t:'lob',m:r.m,s:[...r.p.values()].map(p=>[p.id,p.name,p.rd,p.m,p.pri])},null,1);
const mags=()=>WS.map(w=>w.mag);
const spawn=()=>SP[Math.random()*SP.length|0];
function enter(r,p){const s=spawn();Object.assign(p,{m:1,hp:100,dead:0,k:0,d:0,w:p.pri,am:mags(),x:s[0],y:0,z:s[1],ls:Date.now(),lf:0});clearTimeout(p.rt);p.rt=0;
 send(p.ws,{t:'start',me:[p.x,p.y,p.z],w:p.w,am:p.am,pl:[...r.p.values()].filter(o=>o!==p&&o.m).map(o=>[o.id,o.name,o.w,o.x,o.y,o.z,o.ry])});
 bc(r,{t:'join',id:p.id,name:p.name,w:p.w,x:p.x,y:p.y,z:p.z},p);bc(r,{t:'sc',s:score(r)})}
function tryStart(r){const a=[...r.p.values()];if(!r.m&&a.length&&a.every(p=>p.rd)){r.m=1;a.forEach(p=>enter(r,p))}}
function endMatch(r,w){bc(r,{t:'end',w:w.name,s:score(r)});r.m=0;for(const p of r.p.values()){p.m=0;p.rd=0;clearTimeout(p.rt);p.rt=0}lobby(r)}
function fire(r,p,d,ads){
 const W=WS[p.w],n=Date.now();
 if(!p.m||p.dead||n-p.last<W.rate*.8||d.length!==3||!d.every(isFinite))return;
 if(!W.melee&&(p.am[p.w]<=0||p.rt))return;
 p.last=n;if(!W.melee){p.am[p.w]--;send(p.ws,{t:'am',a:p.am,rl:0})}
 const sp=ads?W.sp:W.hp;
 let l=Math.hypot(d[0],d[1],d[2])||1;d=d.map(v=>v/l+(Math.random()-.5)*sp);l=Math.hypot(d[0],d[1],d[2])||1;d=d.map(v=>v/l);
 const o=[p.x,p.y+1.5,p.z];let tm=W.range;
 for(const b of MAP)tm=Math.min(tm,rb(o,d,b));
 let bt=tm,bq=null,hs=1;
 for(const q of r.p.values()){if(q===p||q.dead||!q.m)continue;const ex=W.melee?.5:0;
  for(const [dy,rad,m] of [[.45,.5,1],[1.05,.45,1],[1.65,.3,2]]){const t=rs(o,d,[q.x,q.y+dy,q.z],rad+ex);if(t!==null&&t<=bt){bt=t;bq=q;hs=m}}}
 bc(r,{t:'shot',id:p.id,w:p.w,o:o.map(v=>+v.toFixed(2)),e:o.map((v,i)=>+(v+d[i]*bt).toFixed(2))});
 if(!bq)return;
 bq.hp-=W.dmg*hs;
 send(p.ws,{t:'hit',hs:hs>1,k:bq.hp<=0});send(bq.ws,{t:'hurt',from:p.id});
 if(bq.hp<=0){bq.hp=0;bq.dead=1;bq.d++;p.k++;clearTimeout(bq.rt);bq.rt=0;
  bc(r,{t:'kill',k:p.id,v:bq.id,kn:p.name,vn:bq.name,w:p.w});bc(r,{t:'sc',s:score(r)});
  if(p.k>=KL){endMatch(r,p);return}
  setTimeout(()=>{if(!r.p.has(bq.id)||!bq.m||!bq.dead)return;const s=spawn();bq.x=s[0];bq.y=0;bq.z=s[1];bq.hp=100;bq.dead=0;bq.am=mags();bq.ls=Date.now();
   send(bq.ws,{t:'am',a:bq.am,rl:0});bc(r,{t:'resp',id:bq.id,x:s[0],y:0,z:s[1]})},3000)}
}
wss.on('connection',(ws,req)=>{
 const q=new URL(req.url,'http://x').searchParams;
 const rn=(q.get('room')||'main').replace(/[^\w-]/g,'').slice(0,16)||'main';
 const r=rooms[rn]||(rooms[rn]={p:new Map(),m:0});
 if(r.p.size>=12){ws.close();return}
 const p={id:nid++,ws,name:(q.get('name')||'Player').replace(/[<>&"'`]/g,'').slice(0,12)||'Player',x:0,y:0,z:0,ry:0,pt:0,ad:0,w:0,pri:0,hp:100,k:0,d:0,dead:0,last:0,m:0,rd:0,am:mags(),rt:0,ls:0,lf:0};
 r.p.set(p.id,p);
 send(ws,{t:'welcome',id:p.id,map:MAP});lobby(r);
 ws.on('message',m=>{let o;try{o=JSON.parse(m)}catch{return}
  if(o.t==='rd'){if(!p.m)p.pri=o.pri==1?1:0;if(!p.m||!o.r)p.rd=o.r?1:0;if(p.rd&&!p.m){if(r.m)enter(r,p);else tryStart(r)}lobby(r)}
  else if(o.t==='s'&&p.m&&!p.dead&&Array.isArray(o.a)){const a=o.a.map(Number);if(a.length>=7&&a.every(isFinite)){
   const now=Date.now(),dt=Math.min(.5,(now-p.ls)/1000);p.ls=now;
   const w=a[4]|0;if(w!==p.w&&(w===p.pri||w===2||w===3)){p.w=w;if(p.rt){clearTimeout(p.rt);p.rt=0;send(ws,{t:'am',a:p.am,rl:0})}}
   const nx=cl(a[0],-30,30),nz=cl(a[2],-30,30),mx=6*SPD[p.w]*1.4*1.3*dt+.5;
   if(Math.hypot(nx-p.x,nz-p.z)>mx){if(now-p.lf>300){p.lf=now;send(ws,{t:'fix',x:p.x,y:p.y,z:p.z})}}
   else{p.x=nx;p.z=nz;p.y=cl(a[1],0,10)}
   p.ry=a[3];p.pt=cl(a[5],-1.2,1.2);p.ad=a[6]?1:0}}
  else if(o.t==='f'&&Array.isArray(o.d))fire(r,p,o.d.map(Number),o.a)
  else if(o.t==='r'){const W=WS[p.w];if(!p.m||p.dead||W.melee||p.rt||p.am[p.w]>=W.mag)return;const w=p.w;
   p.rt=setTimeout(()=>{p.rt=0;p.am[w]=W.mag;send(ws,{t:'am',a:p.am,rl:0})},W.rl);send(ws,{t:'am',a:p.am,rl:W.rl})}});
 ws.on('close',()=>{clearTimeout(p.rt);r.p.delete(p.id);bc(r,{t:'leave',id:p.id});bc(r,{t:'sc',s:score(r)});
  if(!r.p.size){delete rooms[rn];return}
  if(r.m&&![...r.p.values()].some(o=>o.m))r.m=0;
  tryStart(r);lobby(r)});
});
setInterval(()=>{for(const r of Object.values(rooms))if(r.m)bc(r,{t:'p',a:[...r.p.values()].filter(p=>p.m).map(p=>[p.id,+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2),+p.ry.toFixed(2),p.w,p.hp,p.dead,+p.pt.toFixed(2),p.ad])})},50);
srv.listen(process.env.PORT||3000,()=>console.log('listening'));
