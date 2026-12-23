const $=id=>document.getElementById(id),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let scene,cam,ren,LS,LC,boxes=[],pl={},cur=0,nextF=0,wasF=0,lastS=0,lt=0,trs=[],ti=0,state='menu',ld={pri:0},rdy=0,selW=0,lobL={m:0,s:[]},lnote='',lastTxt='';
const FP={g:null,m:null};
try{ld.pri=+localStorage.pri||0}catch(e){}
const me={id:0,x:0,y0:0,y:0,z:0,vy:0,yaw:0,pitch:.2,hp:100,dead:0,on:1,ads:0,sm:1,sv:0,bloom:0,am:[30,32,5,0],rl:0,ph:0,rek:0,land:0,camX:0,camY:0,camZ:0,slots:null,stp:0};
const slots=()=>me.slots||[ld.pri,2,3];
function rb(o,d,b){let t0=0,t1=1e9;const mn=[b[0]-b[2]/2,0,b[1]-b[3]/2],mx=[b[0]+b[2]/2,b[4],b[1]+b[3]/2];
for(let i=0;i<3;i++){const oi=o[i],di=d[i];if(Math.abs(di)<1e-9){if(oi<mn[i]||oi>mx[i])return 1e9}else{let a=(mn[i]-oi)/di,c=(mx[i]-oi)/di;if(a>c){const q=a;a=c;c=q}t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1)return 1e9}}return t0}
function hitC(x,z,y){for(const b of boxes){if(y>=b[4]-.05)continue;const dx=Math.abs(x-b[0])-b[2]/2,dz=Math.abs(z-b[1])-b[3]/2;if(dx<.4&&dz<.4&&(dx<0||dz<0||dx*dx+dz*dz<.16))return 1}return 0}
function gnd(x,z,y){let g=0;for(const b of boxes)if(b[4]<=y+.3&&b[4]>g&&Math.abs(x-b[0])<b[2]/2+.3&&Math.abs(z-b[1])<b[3]/2+.3)g=b[4];return g}
function label(n){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='bold 36px sans-serif';x.textAlign='center';x.lineWidth=6;x.strokeStyle='#000';x.fillStyle='#fff';x.strokeText(n,128,44);x.fillText(n,128,44);
const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false}));s.scale.set(2,.5,1);s.position.y=2.15;return s}
function disposeGroup(root){if(!root)return;try{root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(!m)return;for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose()})}})}catch(e){}}
function build(){
disposeGroup(scene);disposeGroup(LS&&LS.s);disposeGroup(FP.g);try{if(ren)ren.dispose()}catch(e){}
scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc5e8);scene.fog=new THREE.Fog(0x9fc5e8,45,140);
cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,220);
if(ren&&ren.domElement.parentNode)ren.domElement.parentNode.removeChild(ren.domElement);
try{ren=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'})}catch(e){try{ren=new THREE.WebGLRenderer({antialias:false})}catch(e2){ren=null}}
if(ren){
ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.setSize(innerWidth,innerHeight);
if(SH){ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap}ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.08;document.body.prepend(ren.domElement);
ren.domElement.addEventListener('webglcontextlost',ev=>{ev.preventDefault();const m=$('msg');if(m)m.textContent='Graphics context lost — reload'});
}else{const m=$('msg');if(m)m.textContent='WebGL not available';}
function dbgProbe(){try{const R=new THREE.WebGLRenderTarget(64,64),g=ren.getContext(),px=new Uint8Array(4);
const rd=(x,y)=>{g.readPixels(x|0,63-(y|0),1,1,g.RGBA,g.UNSIGNED_BYTE,px);return[px[0],px[1],px[2]]};
ren.setRenderTarget(R);ren.render(scene,cam);const c=rd(32,32),b=rd(32,54);
ren.setRenderTarget(null);R.dispose();
return{calls:ren.info.render.calls,center:c,bottom:b}}catch(e){return{err:e.message}}}
try{window.__dbg={rn:()=>ren,sc:()=>scene,cm:()=>cam,probe:dbgProbe}}catch(e){}
scene.add(new THREE.HemisphereLight(0xdfefff,0x6b7a55,.75));
const dl=new THREE.DirectionalLight(0xfff0d0,.75);dl.position.set(25,45,15);
if(SH){dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);const c=dl.shadow.camera;c.left=c.bottom=-38;c.right=c.top=38;c.near=1;c.far=120;dl.shadow.bias=-.0006}
scene.add(dl);const fi=new THREE.DirectionalLight(0x9fc8ff,.22);fi.position.set(-30,18,-22);scene.add(fi);buildWorld(scene,boxes);buildEnv(scene);
const v=new THREE.Vector3();for(let i=0;i<24;i++){const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([v,v]),new THREE.LineBasicMaterial({color:0xffee88}));l.visible=false;l.frustumCulled=false;scene.add(l);trs.push({l,t:0})}
FP.g=new THREE.Group();FP.g.visible=false;cam.add(FP.g);
LS=lobbyScene();LC=new THREE.PerspectiveCamera(40,innerWidth/innerHeight,.1,50);LC.position.set(0,1.5,6.5);LC.lookAt(0,1.1,0);
addEventListener('resize',()=>{if(ren)ren.setSize(innerWidth,innerHeight);cam.aspect=LC.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();LC.updateProjectionMatrix()})}
function tracer(o,e){const t=trs[ti++%trs.length],a=t.l.geometry.attributes.position;a.setXYZ(0,o[0],o[1],o[2]);a.setXYZ(1,e[0],e[1],e[2]);a.needsUpdate=true;t.l.visible=true;t.t=.07}
function setW(p,i){const old=p.w;if(p.wm)p.hand.remove(p.wm);p.wm=wModel(i);p.hand.add(p.wm);p.w=i;p.sw=1;if(p.id==me.id&&i<3)fpSet(i);if(p.id==me.id&&old>=0&&state=='match')Snd.play('switch')}
function fpSet(i){while(FP.g.children.length)FP.g.remove(FP.g.children[0]);FP.m=null;if(i<3){const m=fpModel(i);FP.g.add(m);FP.m=m}}
function addP(id,name,w,x,y,z,ry){if(pl[id])return;const self=id==me.id,S=soldier(PAL[self?0:1+id%4]),g=S.g;
if(!self)g.add(label(name));g.position.set(x,y,z);g.rotation.y=ry;scene.add(g);
const p=pl[id]=Object.assign(S,{id,name,w:-1,tx:x,ty:y,tz:z,tr:ry,pt:0,tp:0,rc:0,fl:0,ph:0,sp:0,px:x,pz:z,dead:0,ads:0,ta:0,sw:0,spr:0,rld:0,land:0});setW(p,w)}
function rm(id){const p=pl[id];if(p){scene.remove(p.g);delete pl[id]}}
const rmAll=()=>{for(const id in pl)rm(id)};
function hudW(){document.querySelectorAll('.wb').forEach(b=>b.classList.toggle('on',+b.dataset.i==cur))}
function hudA(){$('am').textContent=WP[cur].melee?'--':me.am[cur]}
function slotsUI(){document.querySelectorAll('.wb').forEach((b,k)=>{b.dataset.i=slots()[k];b.textContent=WP[slots()[k]].n})}
function setDead(d){if(d==me.dead)return;me.dead=d;$('death').style.display=d?'flex':'none'}
const flash=(id,v)=>{const e=$(id);e.style.opacity=1;setTimeout(()=>e.style.opacity=0,v)};
const esc=s=>String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const feedMsg=(txt,cls)=>{const d=document.createElement('div');if(cls)d.className=cls;d.textContent=txt;$('feed').appendChild(d);setTimeout(()=>d.remove(),5000)};
const setConn=st=>{const el=$('conn');if(!el)return;el.classList.toggle('ok',st==1);el.classList.toggle('bad',st==2);el.querySelector('span').textContent=st==2?'DISCONNECTED':st==1?'ONLINE':'CONNECTING'};
function reload(now){const W=WP[cur];if(!W.melee&&me.am[cur]<W.mag&&me.rl<=now&&!me.dead){Net.send({t:'r'});me.rl=now+W.rl;Snd.play('reload')}}
// lobby
function cards(){const c=$('lcards');c.innerHTML='';
const g=(t,items)=>{const gp=document.createElement('div');gp.className='gp';const sp=document.createElement('span');sp.textContent=t;const box=document.createElement('div');box.className='cards';gp.append(sp,box);
items.forEach(([i,s])=>{const d=document.createElement('div');d.className='card'+((i<2?ld.pri==i:1)?' sel':'')+(i==selW?' pv':'');
const a=document.createElement('small');a.textContent=s;const b=document.createElement('b');b.textContent=WP[i].n;d.append(a,b);
d.onclick=()=>{Snd.play('ui');selW=i;if(i<2){ld.pri=i;try{localStorage.pri=i}catch(e){}Net.send({t:'rd',r:rdy,pri:i})}cards();preview()};box.appendChild(d)});c.appendChild(gp)};
g('PRIMARY WEAPON',[[0,'Assault'],[1,'SMG']]);g('SECONDARY',[[2,'Sniper'],[3,'Melee']])}
function preview(){const wg=LS.wg;while(wg.children.length)wg.remove(wg.children[0]);
const m=wModel(selW);m.rotation.y=-.55;m.rotation.x=.12;
const bb=new THREE.Box3().setFromObject(m),cc=new THREE.Vector3();bb.getCenter(cc);m.position.sub(cc);
wg.add(m);wg.scale.setScalar(selW==2?1.5:selW==3?1:2);
const w=WP[selW];$('lstat').innerHTML=`<b>${w.n}</b><small>${w.tag}</small>`+['Damage','Fire rate','Range'].map((n,i)=>`<div class="bar"><span>${n}</span><i style="width:${w.st[i]*1.2}px"></i></div>`).join('');setW(LS.S,ld.pri)}
function renderPl(){const e=$('lpl');e.innerHTML='';for(const x of lobL.s){const d=document.createElement('div');d.className='pr'+(x[2]?' rd':'');const a=document.createElement('span');a.textContent=x[1];const b=document.createElement('em');b.textContent=x[3]?'IN MATCH':x[2]?'READY':'...';d.append(a,b);e.appendChild(d)}
$('lmsg').textContent=lnote||(lobL.m?'MATCH IN PROGRESS - PRESS READY TO JOIN':'WAITING FOR ALL PLAYERS TO READY UP')}
function rdyBtn(){const b=$('ready');b.textContent=rdy?'CANCEL':'READY';b.classList.toggle('on',!!rdy)}
function enterLobby(){state='lobby';$('lobby').style.display='block';$('hud').style.display=$('ctl').style.display='none';$('menu').style.display='none';$('scope').style.opacity=0;document.body.classList.remove('sd');cards();preview();rdyBtn();renderPl()}
$('ready').onclick=()=>{Snd.play('ui');rdy=rdy?0:1;lnote='';rdyBtn();Net.send({t:'rd',r:rdy,pri:ld.pri})};
// net
Net.on=m=>{switch(m.t){
case'welcome':boxes=m.map;me.id=m.id;build();$('rm').textContent='ROOM: '+Net.room.toUpperCase();setConn(1);enterLobby();requestAnimationFrame(loop);break;
case'lob':lobL=m;if(state=='lobby')renderPl();break;
case'start':rmAll();ld.pri=m.w;cur=m.w;me.slots=[m.w,2,3];me.x=m.me[0];me.y=m.me[1];me.z=m.me[2];Object.assign(me,{vy:0,hp:100,dead:0,ads:0,sm:1,sv:0,rl:0,bloom:0,am:m.am.slice()});Ctl.spr=Ctl.ads=Ctl.fire=0;nextF=0;lnote='';me.camX=me.x-2.6;me.camY=me.y+1.8;me.camZ=me.z-2.6;me.rek=0;me.land=0;fpSet(cur);setConn(1);Snd.play('start');
 addP(me.id,'',cur,me.x,me.y,me.z,0);m.pl.forEach(a=>addP(...a));
 $('lobby').style.display='none';$('hud').style.display=$('ctl').style.display='block';$('death').style.display='none';$('hpf').style.width='100%';$('hpt').textContent=100;slotsUI();hudW();hudA();state='match';break;
case'end':state='lobby';rmAll();rdy=0;me.slots=null;lnote='WINNER: '+m.w.toUpperCase();Ctl.fire=Ctl.ads=0;FP.g.visible=false;enterLobby();break;
case'join':if(state=='match'){addP(m.id,m.name,m.w,m.x,m.y,m.z,0);feedMsg((m.name||'Player')+' joined');Snd.play('join')}break;
case'leave':{if(pl[m.id])feedMsg(pl[m.id].name+' left');rm(m.id);Snd.play('leave')}break;
case'fix':me.x=m.x;me.y=m.y;me.z=m.z;me.vy=0;break;
case'am':me.am=m.a;me.rl=m.rl?performance.now()+m.rl:0;hudA();break;
case'p':if(state!='match')break;for(const a of m.a){const p=pl[a[0]];if(!p)continue;if(a[0]==me.id){me.hp=a[6];$('hpf').style.width=a[6]+'%';$('hpt').textContent=a[6];$('low').style.opacity=a[6]<30?.6:0;setDead(a[7])}
 else{p.tx=a[1];p.ty=a[2];p.tz=a[3];p.tr=a[4];if(p.w!=a[5])setW(p,a[5]);p.dead=a[7];p.tp=a[8];p.ta=a[9]}}break;
case'shot':{const p=pl[m.id];if(p&&m.id!=me.id){p.rc=1;if(m.w<3)p.fl=.06}if(m.w<3)tracer(m.o,m.e);break}
case'hit':$('hm').style.borderColor=m.k?'#f33':'#fff';flash('hm',110);Snd.play('hit');break;
case'hurt':flash('dmg',150);break;
case'kill':{feedMsg(m.kn+' ['+WP[m.w].n+'] '+m.vn);if(m.v==me.id)Snd.play('die');break}
case'sc':{const s=m.s.slice().sort((a,b)=>b[2]-a[2]);const mine=s.find(x=>x[0]==me.id);if(mine)$('kills').lastChild.textContent=mine[2];
$('sc').innerHTML='<div class="sch"><span>NAME</span><span>K/D</span></div>'+s.slice(0,5).map(x=>`<div class="scr${x[0]==me.id?' me':''}"><span>${esc(x[1])}</span><span>${x[2]}/${x[3]}</span></div>`).join('');break}
case'resp':{if(m.id==me.id){me.x=m.x;me.y=m.y;me.z=m.z;me.vy=0;setDead(0)}else{const p=pl[m.id];if(p){p.tx=m.x;p.ty=m.y;p.tz=m.z;p.g.position.set(m.x,m.y,m.z)}}}}};
Net.onclose=()=>{setConn(2);$('menu').style.display='flex';$('lobby').style.display='none';$('msg').textContent='Disconnected. Reload to rejoin.'};
Net.onopen=()=>setConn(1);
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-lt)/1e3)||.016;lt=t;
const PP=scene.userData.pts;if(PP){const pa=PP.geometry.attributes.position,pb=scene.userData.ptsBase;for(let i=0;i<pb.length;i++)pa.setY(i,pb[i]+Math.sin(t*.0004+i)*.35);pa.needsUpdate=true}
if(state=='match'){upd(dt,t);if(ren)ren.render(scene,cam)}else{LS.wg.rotation.y+=dt*.9;LS.S.g.rotation.y=.5+Math.sin(t/1500)*.3;if(ren)ren.render(LS.s,LC)}}
function anim(p,dt){const sw=Math.sin(p.ph)*.75*Math.min(1,p.sp/4);p.legL.rotation.x=sw;p.legR.rotation.x=-sw;
const mel=p.w==3,a=p.ads,wm=p.wm;p.sw=Math.max(0,p.sw-dt*4.5);p.fl-=dt;wm.userData.f.visible=p.fl>0;p.rc=Math.max(0,p.rc-dt*(mel?3.2:9));
p.up.rotation.x=-p.pt*(mel?.3:1)+(mel?0:p.spr*.6+p.rld*.5);
p.up.position.y=1.42-p.land*.12;p.up.rotation.z=p.spr*.1*(1-a);let hz=.42,hr=0,wz=0,wr=p.sw*.9,sway=(1-a)*(Math.sin(lt*.0017+p.ph)*.005);
const sk=mel&&p.rc>0?Math.sin((1-p.rc)*Math.PI):0;if(mel){hr=sk*1.5;hz+=sk*.35;wz=-sk*.9;wm.position.z=0}else{wm.position.z=-p.rc*.1;wr-=p.rc*.15}
p.hand.position.set(-.28+.16*a+sway,-.1+.09*a+sway*.6-p.spr*.07,hz);p.hand.rotation.x=hr+p.spr*.25;p.hand.rotation.z=mel?sk*.5:0;wm.rotation.set(wr,0,wz);if(mel)wm.rotation.y=sk*.8;wm.position.y=-p.sw*.35}
function upd(dt,now){
const S=pl[me.id];
if(Ctl.ks>=0){Ctl.sel=slots()[Ctl.ks];Ctl.ks=-1}
if(Ctl.sel>=0){const w=Ctl.sel;Ctl.sel=-1;if(w!=cur&&!me.dead&&slots().includes(w)){cur=w;setW(S,w);me.rl=0;nextF=Math.max(nextF,now+300);hudW();hudA()}}
const W=WP[cur],k=cam.fov/70;
const ds=1-.55*me.ads;me.yaw-=Ctl.dx*.005*k*ds;me.pitch=cl(me.pitch-Ctl.dy*.004*k*ds,-.7,1);Ctl.dx=Ctl.dy=0;
if(Ctl.rel){Ctl.rel=0;reload(now)}
const sn=Math.sin(me.yaw),cs=Math.cos(me.yaw);
let ix=Ctl.mx+Ctl.kx,iy=Ctl.my+Ctl.ky;const mg=Math.hypot(ix,iy);if(mg>1){ix/=mg;iy/=mg}const mv=mg>.15;
const tgt=Ctl.ads&&!W.melee&&!me.dead?1:0;me.ads+=(tgt-me.ads)*Math.min(1,dt*9);if(Math.abs(me.ads-tgt)<.01)me.ads=tgt;
const e=me.ads*me.ads*(3-2*me.ads);
if(Ctl.spr&&(Ctl.fire||me.ads>.3||me.dead))Ctl.spr=0;
me.sv+=((Ctl.spr&&mv?1:0)-me.sv)*Math.min(1,dt*8);
me.sm+=((1-.3*e)*(1+.4*me.sv)-me.sm)*Math.min(1,dt*10);
if(!me.dead){
 const s=6*W.spd*me.sm*dt,nx=me.x+(sn*iy-cs*ix)*s,nz=me.z+(cs*iy+sn*ix)*s;
 if(!hitC(nx,me.z,me.y))me.x=nx;if(!hitC(me.x,nz,me.y))me.z=nz;
 me.x=cl(me.x,-29.6,29.6);me.z=cl(me.z,-29.6,29.6);
 if(Ctl.jump&&me.on){me.vy=8;me.on=0;Snd.play('jump')}
 me.vy-=22*dt;me.y+=me.vy*dt;const g=gnd(me.x,me.z,me.y);if(me.y<=g&&me.vy<=0){if(me.vy<-5){me.land=1;Snd.play('land')}me.y=g;me.vy=0;me.on=1}else me.on=0;
 if(mv&&me.on)me.ph+=6*W.spd*me.sm*dt*1.3;const st=Math.floor(me.ph/Math.PI);if(st!==me.stp){me.stp=st;Snd.play('step')}}
Ctl.jump=0;$('bs').classList.toggle('on',!!Ctl.spr);
// camera
const cp=Math.cos(me.pitch),dv=[sn*cp,Math.sin(me.pitch),cs*cp],sc=W.sn?e:0;
const sh=.6-(.6-(W.sn?0:.3))*e,dist=4-(4-(W.sn?.05:1.7))*e;
const T=[me.x-cs*sh,me.y+1.6+.08*e,me.z+sn*sh];
let d=dist;if(!(W.sn&&e>.3)){for(const b of boxes)d=Math.min(d,rb(T,[-dv[0],-dv[1],-dv[2]],b)-.3);d=Math.max(d,.4)}
const bob=Math.sin(me.ph*2)*.03*(1-e)*Math.min(1,mg);
const cq=1-Math.pow(.001,dt),cx=T[0]-dv[0]*d,cy=Math.max(.3,T[1]-dv[1]*d+bob),cz=T[2]-dv[2]*d;
me.camX+=(cx-me.camX)*cq;me.camY+=(cy-me.camY)*cq;me.camZ+=(cz-me.camZ)*cq;
const jk=me.rek*2.2;
cam.position.set(me.camX+(Math.random()-.5)*jk,me.camY+(Math.random()-.5)*jk,me.camZ);
cam.lookAt(cam.position.x+dv[0],cam.position.y+dv[1],cam.position.z+dv[2]);
const bf=70+me.sv*6,fov=bf+((W.ads||70)-bf)*e;if(Math.abs(cam.fov-fov)>.02){cam.fov=fov;cam.updateProjectionMatrix()}
// fire
const f=Ctl.fire&&!me.dead;
if(f&&now>=nextF&&me.rl<=now&&(W.auto||!wasF)){
 if(!W.melee&&me.am[cur]<=0){reload(now);nextF=now+300}
 else{nextF=now+W.rate;let dir=dv;
  if(!W.melee){const C=[cam.position.x,cam.position.y,cam.position.z];let t=150;for(const b of boxes)t=Math.min(t,rb(C,dv,b));dir=[C[0]+dv[0]*t-me.x,C[1]+dv[1]*t-me.y-1.5,C[2]+dv[2]*t-me.z];me.am[cur]--;hudA();me.bloom=Math.min(1.5,me.bloom+(W.sn?1:.35))}
  Net.send({t:'f',d:dir.map(v=>+v.toFixed(3)),a:me.ads>.6?1:0});S.rc=1;if(!W.melee)S.fl=.06;me.pitch+=W.kick*(1-.4*e);me.rek=Math.min(.5,me.rek+(W.kick||.01)*16);Snd.play(W.melee?'melee':cur===0?'ak':cur===1?'mac':'dlq')}}
wasF=f;me.bloom=Math.max(0,me.bloom-dt*3);me.rek=Math.max(0,me.rek-dt*2.5);
// players
for(const id in pl){const p=pl[id],g=p.g,self=id==me.id;
 if(self){g.position.set(me.x,me.y,me.z);g.rotation.y=me.yaw;p.pt=me.pitch;p.dead=me.dead;p.ads=e;p.spr=me.sv;p.land=me.land;me.land=Math.max(0,me.land-dt*4);p.rld+=((me.rl>now?1:0)-p.rld)*Math.min(1,dt*8)}
 else{const q=Math.min(1,dt*14);g.position.x+=(p.tx-g.position.x)*q;g.position.y+=(p.ty-g.position.y)*q;g.position.z+=(p.tz-g.position.z)*q;let a=p.tr-g.rotation.y;a-=Math.round(a/6.2832)*6.2832;g.rotation.y+=a*q;p.pt+=(p.tp-p.pt)*q;p.ads+=(p.ta-p.ads)*q}
 g.visible=!p.dead&&!(self&&(sc>.7||(cur<3&&e>.85)));
 if(self){const fqv=!me.dead&&cur<3&&(W.sn?e>.15&&e<.75:e>.22);FP.g.visible=fqv;
 if(fqv){const k=cl((W.sn?(Math.min(e,.75)-.15)/.6:(e-.22)/.5),0,1);
  const bb=(Math.sin(me.ph*2)*.012)*(1-e)+me.sv*.025+S.rc*.1-S.rld*.08;
  FP.g.scale.setScalar(.72+.48*k);FP.g.position.set(.36-.06*k,-.32+.1*k-bb,-.68+.15*k);
  FP.g.rotation.set((1-k)*.5+S.rld*.55+S.rc*.12,0,.045*(1-k));
  if(FP.m)FP.m.userData.f.visible=S.fl>0}}
const dsp=Math.hypot(g.position.x-p.px,g.position.z-p.pz)/dt;p.px=g.position.x;p.pz=g.position.z;p.sp+=(dsp-p.sp)*Math.min(1,dt*10);p.ph+=p.sp*dt*1.6;
 if(!self)p.spr+=((p.sp>6*WP[p.w].spd*1.25?1:0)-p.spr)*Math.min(1,dt*8);
 anim(p,dt)}
for(const t of trs)if(t.t>0&&(t.t-=dt)<=0)t.l.visible=false;
// hud
const gap=(W.melee?3:(W.sn?22:7))*(1-.6*e)+me.bloom*14+(mv?4:0);
$('cross').style.setProperty('--g',gap.toFixed(1)+'px');$('cross').style.opacity=1-cl(sc*3,0,1);
$('scope').style.opacity=cl((sc-.75)/.2,0,1);
const tx=W.n+(me.rl>now?'  RELOADING':'');if(tx!=lastTxt){lastTxt=tx;$('wn').textContent=tx}
if(now-lastS>50){lastS=now;Net.send({t:'s',a:[+me.x.toFixed(2),+me.y.toFixed(2),+me.z.toFixed(2),+me.yaw.toFixed(2),cur,+me.pitch.toFixed(2),me.ads>.5?1:0]})}document.body.classList.toggle('sd',W.sn&&sc>.45)}
const NAMES=['Viper','Ghost','Frost','Reaper','Raven','Nova','Blaze','Hawk','Cipher','Stryker','Jinx','Onyx','Turbo','Delta','Wraith','Echo'];
const muteBtn=$('mute');if(muteBtn)muteBtn.onclick=()=>{const m=!Snd.muted;Snd.mute(m);muteBtn.classList.toggle('off',m);Snd.play('ui')};
$('rand').onclick=()=>{Snd.play('ui');$('name').value=NAMES[Math.random()*NAMES.length|0]+(1+Math.random()*9|0)};
$('play').onclick=()=>{
Snd.unlock();Snd.play('ui');
const el=document.documentElement;try{const r=(el.requestFullscreen||el.webkitRequestFullscreen).call(el);r&&r.catch&&r.catch(()=>{})}catch(e){}
try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}
const raw=$('name').value.trim();if(!raw){$('msg').textContent='ENTER A CALLSIGN';return}
const n=raw.replace(/[<>&"'`]/g,'').slice(0,12)||'Player';
const r=($('room').value.trim()||'main').replace(/[^\w-]/g,'').slice(0,16)||'main';
try{localStorage.n=n}catch(e){}
$('msg').textContent='Connecting...';setConn(0);Net.connect(n,r)};
(()=>{let n='Player'+(Math.random()*900+100|0);try{n=localStorage.n||n}catch(e){}$('name').value=n;$('room').value=new URLSearchParams(location.search).get('room')||'main';Snd.unlock()})();
