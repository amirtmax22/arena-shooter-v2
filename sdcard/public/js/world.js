const SH=(navigator.hardwareConcurrency||4)>=4;
const PAL=[[0x6a7b46,0x505b36,0x3e482c,0xe0b48c],[0x8a7850,0x66583a,0x51462e,0xd8ab84],[0x586d82,0x3e4d60,0x33404f,0xd8ab84],[0x7a5858,0x574040,0x463333,0xe8c39a],[0x66557a,0x493e59,0x3a324a,0xd8ab84]];
const rnd=(()=>{let s=7;return()=>(s=s*16807%2147483647)/2147483647})();
function ctex(sz,fn){const c=document.createElement('canvas');c.width=c.height=sz;fn(c.getContext('2d'),sz);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const sp=(x,s,n,col,w)=>{for(let i=0;i<n;i++){x.fillStyle=col;x.fillRect(rnd()*s,rnd()*s,w,w)}};
const TX={},MT={};
function TXI(){
TX.grass=ctex(128,(x,s)=>{x.fillStyle='#5d7f45';x.fillRect(0,0,s,s);sp(x,s,600,'rgba(40,70,30,.4)',3);sp(x,s,450,'rgba(130,160,85,.35)',2);sp(x,s,60,'rgba(110,90,60,.45)',4);sp(x,s,30,'rgba(200,200,120,.3)',2)});TX.grass.repeat.set(15,15);
TX.conc=ctex(64,(x,s)=>{x.fillStyle='#9a9da3';x.fillRect(0,0,s,s);sp(x,s,250,'rgba(0,0,0,.09)',2);sp(x,s,150,'rgba(255,255,255,.08)',2);x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=2;x.strokeRect(0,0,s,s);x.beginPath();x.moveTo(0,s/2);x.lineTo(s,s/2);x.stroke()});
TX.wood=ctex(64,(x,s)=>{x.fillStyle='#a8793a';x.fillRect(0,0,s,s);for(let i=0;i<4;i++){x.fillStyle=i%2?'rgba(0,0,0,.12)':'rgba(255,255,255,.06)';x.fillRect(0,i*16,s,16);x.fillStyle='rgba(0,0,0,.5)';x.fillRect(0,i*16,s,1)}sp(x,s,120,'rgba(60,30,0,.25)',2);x.strokeStyle='#5b3a17';x.lineWidth=4;x.strokeRect(2,2,s-4,s-4)});
TX.corr=ctex(64,(x,s)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#bbb':'#888';x.fillRect(i*4,0,4,s)}sp(x,s,100,'rgba(0,0,0,.15)',2)});
TX.sand=ctex(64,(x,s)=>{x.fillStyle='#b9a574';x.fillRect(0,0,s,s);for(let i=0;i<4;i++){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i*16,s,2)}sp(x,s,120,'rgba(0,0,0,.12)',2)});
TX.road=ctex(64,(x,s)=>{x.fillStyle='#3e4146';x.fillRect(0,0,s,s);sp(x,s,300,'rgba(255,255,255,.07)',2);x.fillStyle='#d8d8cc';x.fillRect(30,6,4,20);x.fillStyle='#caa';x.fillRect(2,0,2,s);x.fillRect(60,0,2,s)});TX.road.repeat.set(1,10);
const L=o=>new THREE.MeshLambertMaterial(o);
MT.wall=L({map:TX.conc});MT.crate=L({map:TX.wood});MT.sand=L({map:TX.sand});MT.cap=L({color:0x4a4d52});MT.barrel=L({map:TX.corr,color:0xb03a2e});MT.cont={};
MT.pad=L({color:0x6c7075});MT.get=[MT.wall,MT.crate,null,MT.sand]}
function bmesh(sx,sy,sz,mat){const g=new THREE.BoxGeometry(sx,sy,sz),u=g.attributes.uv,d=[[sz,sy],[sz,sy],[sx,sz],[sx,sz],[sx,sy],[sx,sy]];
for(let f=0;f<6;f++)for(let v=0;v<4;v++){const i=f*4+v;u.setXY(i,u.getX(i)*d[f][0]/2,u.getY(i)*d[f][1]/2)}return new THREE.Mesh(g,mat)}
function buildWorld(sc,boxes){TXI();
const pl=(w,h,x,z,y,mat,rot)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=SH;sc.add(m)};
pl(62,62,0,0,0,new THREE.MeshLambertMaterial({map:TX.grass}));pl(6,62,0,0,.01,new THREE.MeshLambertMaterial({map:TX.road}));
pl(10,8,-14,-12,.02,MT.pad);pl(10,8,14,12,.02,MT.pad);
for(const b of boxes){const t=b[5]||0,[x,z,sx,sz,h]=b;let m;
 if(t==4)m=new THREE.Mesh(new THREE.CylinderGeometry(sx/2,sx/2,h,10),MT.barrel);
 else{let mat=MT.get[t];if(t==2)mat=MT.cont[b[6]]||(MT.cont[b[6]]=new THREE.MeshLambertMaterial({map:TX.corr,color:b[6]}));m=bmesh(sx,h,sz,mat)}
 m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=SH;sc.add(m);
 if(t==0&&h>=3){const c=bmesh(sx+.2,.2,sz+.2,MT.cap);c.position.set(x,h+.1,z);c.castShadow=SH;sc.add(c)}}
[[-14,-8],[14,8]].forEach(([x,z])=>{const m=bmesh(2,.6,.6,MT.wall);m.position.set(x,2.9,z);m.castShadow=SH;sc.add(m)});
// trees
const tm=new THREE.MeshLambertMaterial({color:0x5b3a1e}),f1=new THREE.MeshLambertMaterial({color:0x2f5d34}),f2=new THREE.MeshLambertMaterial({color:0x3a7040});
const tg=new THREE.CylinderGeometry(.25,.3,2,5),cg=new THREE.ConeGeometry(1.7,3.2,6);
for(let i=0;i<44;i++){const a=rnd()*6.283,R=40+rnd()*18,x=Math.cos(a)*R,z=Math.sin(a)*R,s=.8+rnd()*.7;
 const g=new THREE.Group();const t=new THREE.Mesh(tg,tm);t.position.y=1;t.castShadow=SH;g.add(t);const c1=new THREE.Mesh(cg,i%2?f1:f2);c1.position.y=3.2;c1.castShadow=SH;g.add(c1);const c2=new THREE.Mesh(cg,i%2?f1:f2);c2.position.y=4.6;c2.scale.setScalar(.7);c2.castShadow=SH;g.add(c2);g.position.set(x,0,z);g.scale.setScalar(s);sc.add(g)}
// mountain ring
const hm=new THREE.MeshLambertMaterial({color:0x56744f});
for(let i=0;i<12;i++){const a=i/12*6.283+rnd()*.3,r=14+rnd()*8,h=12+rnd()*10,m=new THREE.Mesh(new THREE.ConeGeometry(r,h,7),hm);m.position.set(Math.cos(a)*85,h/2-1,Math.sin(a)*85);sc.add(m)}
buildEnv(sc)}
function buildEnv(sc){
// sky dome gradient
const cv=document.createElement('canvas');cv.width=cv.height=16;const x=cv.getContext('2d');
const g=x.createLinearGradient(0,0,0,16);g.addColorStop(0,'#3d7fb8');g.addColorStop(.5,'#8fc3e8');g.addColorStop(.78,'#cfe7f5');g.addColorStop(1,'#e6f2f9');
x.fillStyle=g;x.fillRect(0,0,16,16);
const sky=new THREE.Mesh(new THREE.SphereGeometry(150,16,10),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.BackSide,depthWrite:false,fog:false}));
sc.add(sky);
// darker ground patches
const pc=document.createElement('canvas');pc.width=pc.height=64;const px=pc.getContext('2d');
const rg=px.createRadialGradient(32,32,2,32,32,32);rg.addColorStop(0,'rgba(34,60,28,.32)');rg.addColorStop(1,'rgba(34,60,28,0)');
px.fillStyle=rg;px.fillRect(0,0,64,64);
const pm=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(pc),transparent:true,depthWrite:false});
for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(14+rnd()*18,14+rnd()*18),pm);m.rotation.x=-Math.PI/2;m.position.set((rnd()-.5)*52,.006,(rnd()-.5)*52);sc.add(m)}
// rocks
const rockG=new THREE.IcosahedronGeometry(1,0),rockM=new THREE.MeshLambertMaterial({color:0x8a8d92});
for(let i=0;i<34;i++){const m=new THREE.Mesh(rockG,rockM),s=.15+rnd()*.5;m.scale.set(s,s*.75,s);m.position.set((rnd()-.5)*56,s*.35,(rnd()-.5)*56);m.rotation.set(rnd()*3,rnd()*3,rnd()*3);m.castShadow=m.receiveShadow=SH;sc.add(m)}
// ambient dust motes
const N=110,pos=new Float32Array(N*3),base=new Float32Array(N);
for(let i=0;i<N;i++){pos[i*3]=(rnd()-.5)*64;pos[i*3+1]=.5+rnd()*7;pos[i*3+2]=(rnd()-.5)*64;base[i]=pos[i*3+1]}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:0xfff2cf,size:.12,transparent:true,opacity:.38,depthWrite:false}));
sc.add(pts);sc.userData.pts=pts;sc.userData.ptsBase=base}
function soldier(pal){const g=new THREE.Group(),[jk,pn,hl,sk]=pal,K=0x15181c;
const leg=x=>{const q=new THREE.Group();q.position.set(x,.95,0);bx(q,[.18,.8,.2],[0,-.42,0],pn);bx(q,[.2,.14,.3],[0,-.85,.04],K);g.add(q);return q};
const legL=leg(.12),legR=leg(-.12);
bx(g,[.46,.55,.26],[0,1.2,0],jk);bx(g,[.5,.42,.3],[0,1.27,0],0x2b2f2b);bx(g,[.48,.07,.28],[0,.95,0],0x3a3328);
for(const x of[-.15,0,.15])bx(g,[.1,.12,.06],[x,1.12,.17],0x3b3f3a);
bx(g,[.1,.08,.1],[0,1.5,0],sk);bx(g,[.2,.22,.22],[0,1.62,0],sk);
bx(g,[.27,.13,.29],[0,1.75,0],hl);bx(g,[.31,.03,.33],[0,1.68,0],hl);bx(g,[.2,.05,.03],[0,1.63,.12],K);
bx(g,[.3,.38,.14],[0,1.25,-.21],0x4e4a3a);
bx(g,[.14,.06,.26],[0,1.02,-.14],0x2a2e33); // belt
const up=new THREE.Group();up.position.y=1.42;g.add(up);
bx(up,[.11,.11,.5],[-.28,-.02,.25],jk);bx(up,[.1,.1,.1],[-.28,-.02,.53],sk);
bx(up,[.1,.1,.73],[.04,-.05,.275],jk,0,-.72);bx(up,[.1,.1,.1],[-.2,-.1,.55],sk);
const hand=new THREE.Group();hand.position.set(-.28,-.1,.42);up.add(hand);
return{g,up,hand,legL,legR}}
function lobbyScene(){const s=new THREE.Scene();s.background=new THREE.Color(0x0d1117);s.fog=new THREE.Fog(0x0d1117,9,24);
s.add(new THREE.HemisphereLight(0x8899bb,0x222222,.9));
const l1=new THREE.PointLight(0xff8a00,1.3,22);l1.position.set(3,3,3);s.add(l1);const l2=new THREE.PointLight(0x3399ff,1,22);l2.position.set(-4,2,2);s.add(l2);
const pf=new THREE.Mesh(new THREE.CylinderGeometry(3,3.2,.15,28),new THREE.MeshLambertMaterial({color:0x1b2128}));pf.position.y=-.07;pf.receiveShadow=false;s.add(pf);
const rg=new THREE.Mesh(new THREE.TorusGeometry(3,.03,6,48),new THREE.MeshBasicMaterial({color:0xffb000}));rg.rotation.x=Math.PI/2;s.add(rg);
const S=soldier(PAL[0]);S.g.position.set(-1.6,0,0);s.add(S.g);
const wg=new THREE.Group();wg.position.set(1.7,1.25,0);s.add(wg);return{s,S,wg}}
