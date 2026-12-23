const WP=[
{n:'AK-47',tag:'Assault Rifle',rate:110,auto:1,spd:1,ads:52,mag:30,rl:2000,kick:.008,st:[45,60,70]},
{n:'MAC-10',tag:'SMG',rate:65,auto:1,spd:1,ads:56,mag:32,rl:1800,kick:.006,st:[25,90,35]},
{n:'DL Q33',tag:'Sniper Rifle',rate:1300,auto:0,spd:1,ads:12,mag:5,rl:2600,kick:.03,st:[95,10,100],sn:1},
{n:'Karambit',tag:'Melee',rate:420,auto:0,spd:1.35,mag:0,kick:0,melee:1,st:[60,55,5]}];
const _m={},_g={};
const M=c=>_m[c]||(_m[c]=new THREE.MeshLambertMaterial({color:c}));
function bx(g,s,p,c,r,ry){const k=s.join(),m=new THREE.Mesh(_g[k]||(_g[k]=new THREE.BoxGeometry(s[0],s[1],s[2])),M(c));m.position.set(p[0],p[1],p[2]);if(r)m.rotation.x=r;if(ry)m.rotation.y=ry;if(s[0]>=.06&&s[1]>=.06&&s[2]>=.06)m.castShadow=true;g.add(m);return m}
function cy(g,r,l,p,c,sg){const k='c'+r+'_'+l+'_'+(sg||8),m=new THREE.Mesh(_g[k]||(_g[k]=new THREE.CylinderGeometry(r,r,l,sg||8).rotateX(Math.PI/2)),M(c));m.position.set(p[0],p[1],p[2]);m.castShadow=true;g.add(m);return m}
function wModel(i){const g=new THREE.Group(),K=0x1c2026;
if(i==0){const W=0x8a5524;
bx(g,[.055,.1,.42],[0,.03,.2],K);bx(g,[.05,.03,.3],[0,.09,.22],0x2a2a2a);bx(g,[.06,.065,.26],[0,0,.52],W);bx(g,[.05,.03,.2],[0,.06,.55],W);
cy(g,.011,.34,[0,.035,.82],K);cy(g,.013,.28,[0,.075,.68],0x2a2a2a);cy(g,.02,.05,[0,.035,1],K);bx(g,[.012,.05,.012],[0,.075,.98],K);
bx(g,[.045,.17,.07],[0,-.1,.26],0x2c2c2c,.22);bx(g,[.045,.1,.07],[0,-.23,.31],0x2c2c2c,.5);bx(g,[.05,.12,.05],[0,-.09,.02],K,-.25);bx(g,[.05,.11,.3],[0,0,-.2],W,.08)}
else if(i==1){
bx(g,[.07,.12,.24],[0,.03,.1],K);bx(g,[.06,.03,.2],[0,.1,.1],0x333333);cy(g,.026,.24,[0,.045,.34],0x222222);
bx(g,[.045,.13,.05],[0,-.08,.04],K,-.15);bx(g,[.04,.2,.055],[0,-.1,.12],0x333333);
bx(g,[.012,.012,.2],[-.025,.04,-.12],0x888888);bx(g,[.012,.012,.2],[.025,.04,-.12],0x888888);bx(g,[.07,.05,.012],[0,.04,-.22],0x888888);bx(g,[.01,.03,.01],[0,.13,.18],K)}
else if(i==2){const G=0x232b22;
bx(g,[.06,.1,.36],[0,.03,.16],G);cy(g,.014,.8,[0,.04,.76],0x151515);cy(g,.02,.08,[0,.04,1.2],0x151515);
cy(g,.027,.3,[0,.115,.2],0x111111,10);cy(g,.036,.05,[0,.115,.06],0x111111,10);cy(g,.032,.05,[0,.115,.36],0x111111,10);cy(g,.03,.005,[0,.115,.385],0x3399ff,10);
bx(g,[.03,.03,.03],[0,.07,.12],K);bx(g,[.03,.03,.03],[0,.07,.3],K);
bx(g,[.07,.014,.014],[.055,.04,.02],0x888888);bx(g,[.025,.025,.025],[.09,.04,.02],K);
bx(g,[.055,.13,.34],[0,0,-.2],G,.05);bx(g,[.05,.04,.18],[0,.07,-.15],G);bx(g,[.045,.12,.05],[0,-.09,0],G,-.2);bx(g,[.04,.07,.1],[0,-.07,.18],K);
bx(g,[.012,.12,.012],[.03,-.07,.7],0x333333,.2);bx(g,[.012,.12,.012],[-.03,-.07,.7],0x333333,.2)}
else{
const s=new THREE.Shape();s.moveTo(0,.015);s.bezierCurveTo(.05,.05,.13,.035,.15,-.09);s.bezierCurveTo(.12,-.01,.06,-.012,0,-.016);s.closePath();
const ge=new THREE.ExtrudeGeometry(s,{depth:.007,bevelEnabled:false});ge.translate(0,0,-.0035);ge.rotateY(-Math.PI/2);
const bl=new THREE.Mesh(ge,new THREE.MeshLambertMaterial({color:0xe8edf2,emissive:0x3a444c,side:THREE.DoubleSide}));bl.position.z=.08;bl.scale.set(1.3,1,1);bl.castShadow=true;g.add(bl);
bx(g,[.034,.034,.1],[0,0,0],0x15181c);bx(g,[.037,.037,.018],[0,.001,.04],0xff6a00);bx(g,[.034,.04,.04],[0,-.012,-.06],0x15181c,.35);
const rg=new THREE.Mesh(new THREE.TorusGeometry(.022,.006,6,12).rotateY(Math.PI/2),M(0x9aa0a6));rg.position.set(0,-.03,-.095);g.add(rg);
g.scale.setScalar(2)}
const f=bx(g,[.1,.1,.1],[0,.04,[1.05,.5,1.28,0][i]],0xffdd55);f.material=new THREE.MeshBasicMaterial({color:0xffdd55});f.castShadow=false;f.visible=false;g.userData.f=f;return g}
// First-person viewmodels: built pointing away from camera (-Z is forward).
function fpModel(i){const g=new THREE.Group(),K=0x20242a;
const flash=(z)=>{const f=bx(g,[.18,.18,.18],[0,.01,z],0xffdd55);f.material=new THREE.MeshBasicMaterial({color:0xffdd55});f.castShadow=false;f.visible=false;g.userData.f=f};
if(i==0){ // AK-47
 bx(g,[.07,.09,.34],[0,-.01,-.28],K);bx(g,[.03,.02,.26],[0,.04,-.28],0x2f343b);
 bx(g,[.06,.07,.24],[0,-.01,-.56],0x8a5524);cy(g,.012,.38,[0,.015,-.78],K);
 cy(g,.018,.05,[0,.015,-.96],0x2f343b);bx(g,[.014,.05,.014],[0,.06,-.7],K);
 bx(g,[.02,.06,.02],[0,.06,-.18],K);bx(g,[.05,.14,.08],[0,-.11,-.3],K,-.35);
 bx(g,[.05,.12,.05],[0,-.1,-.12],K,.3);bx(g,[.06,.09,.18],[0,-.01,.08],K);
 bx(g,[.05,.07,.08],[0,-.02,.2],K);flash(-1.05)}
else if(i==1){ // MAC-10
 bx(g,[.075,.11,.3],[0,-.01,-.16],K);bx(g,[.06,.03,.22],[0,.055,-.16],0x33383f);
 cy(g,.03,.22,[0,.01,-.42],0x2b3037);cy(g,.013,.12,[0,.01,-.55],K);
 bx(g,[.012,.04,.012],[0,.06,-.45],K);bx(g,[.05,.16,.07],[0,-.1,-.18],K,-.18);
 bx(g,[.045,.06,.14],[0,-.02,.12],0x33383f);bx(g,[.05,.05,.05],[0,-.02,.22],K);
 bx(g,[.05,.11,.05],[0,-.09,-.06],K,.25);flash(-.62)}
else{ // DL Q33
 bx(g,[.07,.1,.42],[0,-.02,-.35],0x232b22);cy(g,.014,.85,[0,.01,-.85],0x14181c);
 cy(g,.022,.08,[0,.01,-1.26],0x2f343b);
 cy(g,.035,.24,[0,.085,-.32],0x11151a,10);cy(g,.042,.03,[0,.085,-.44],0x3399ff,10);
 bx(g,[.05,.06,.02],[0,.08,-.28],K);bx(g,[.05,.06,.02],[0,.08,-.38],K);
 bx(g,[.02,.08,.02],[.04,.02,-.28],K);bx(g,[.03,.03,.03],[.065,.03,-.28],0x888888);
 bx(g,[.045,.12,.08],[0,-.09,-.3],K,-.2);bx(g,[.06,.1,.2],[0,-.02,.12],0x232b22);
 bx(g,[.05,.04,.14],[0,.05,.1],0x2a3138);bx(g,[.05,.12,.05],[0,-.1,-.05],K,.3);
 bx(g,[.02,.18,.02],[.04,-.12,-.6],0x2f343b,.25);flash(-1.34)}
g.traverse(o=>{if(o.isMesh)o.castShadow=false});return g}
