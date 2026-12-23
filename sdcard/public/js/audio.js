// Arena Shooter — synthesized audio (Web Audio API, zero assets)
const Snd=(()=>{
 let AC=null,master=null,on=true,vol=.8,last={},voices=0;
 function ensure(){if(AC)return AC;try{AC=new(window.AudioContext||window.webkitAudioContext)();
master=AC.createGain();master.gain.value=vol;
const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=20;comp.ratio.value=8;comp.attack.value=.002;comp.release.value=.18;
master.connect(comp);comp.connect(AC.destination)}catch(e){AC=null}return AC}
 function unlock(){const a=ensure();if(a&&a.state==='suspended')a.resume().catch(()=>{});return a}
 function noise(dur){const a=ensure();if(!a)return null;const len=Math.max(1,a.sampleRate*dur|0),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;return b}
 function env(g,t0,a,dec,peak){g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(peak,.0002),t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+a+dec)}
 function shot(o){const a=ensure();if(!a||!on||voices>24)return;const t=a.currentTime,dur=o.dur||.25,dec=o.dec||.12,peak=o.peak||.6;
  const n=a.createBufferSource();n.buffer=noise(dur);
  const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=o.bp||700;bp.Q.value=o.q||1;
  const g=a.createGain();env(g,t,o.a||.002,dec,peak);
  n.connect(bp).connect(g).connect(master);n.start(t);n.stop(t+dur+.02);voices++;n.onended=()=>voices--;
  if(o.click){const nc=a.createBufferSource();nc.buffer=noise(o.click.dur||.08);
    const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=o.click.hp||1500;
    const cg=a.createGain();env(cg,t,.001,o.click.dec||.06,o.click.peak||.3);
    nc.connect(hp).connect(cg).connect(master);nc.start(t);nc.stop(t+(o.click.dur||.08)+.02);voices++;nc.onended=()=>voices--}
  if(o.thump){const oo=a.createOscillator(),og=a.createGain();oo.type='sine';oo.frequency.setValueAtTime(o.thump,t);oo.frequency.exponentialRampToValueAtTime(o.thumpEnd||55,t+dec);env(og,t,.001,dec,peak*.5);oo.connect(og).connect(master);oo.start(t);oo.stop(t+dec+.02);voices++}}
 function tone(o){const a=ensure();if(!a||!on||voices>24)return;const t=a.currentTime;
  const os=a.createOscillator(),g=a.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(o.f0,t);
  if(o.f1)os.frequency.exponentialRampToValueAtTime(o.f1,t+o.dur);
  env(g,t,o.a||.005,o.dec||.08,o.peak||.3);os.connect(g).connect(master);os.start(t);os.stop(t+o.dur+.05);voices++;os.onended=()=>voices--}
 function blip(f0,f1,dur,peak){tone({f0,f1,dur,peak,type:'triangle'})}
 function play(name){const a=ensure();if(!a||!on)return;const t=a.currentTime;
  if(t-(last[name]||0)<.03)return;last[name]=t;
  switch(name){
   case'ak':shot({dur:.16,bp:950,q:.9,dec:.09,peak:.6,thump:170});break;
   case'mac':shot({dur:.09,bp:1300,q:1.1,dec:.05,peak:.42,thump:220});break;
   case'dlq':shot({dur:.55,bp:240,q:.9,dec:.42,peak:.85,thump:110,thumpEnd:38,click:{dur:.09,hp:1600,dec:.05,peak:.5}});break;
   case'melee':shot({dur:.18,bp:1800,q:.6,dec:.12,peak:.3});break;
   case'reload':tone({f0:900,f1:500,dur:.05,peak:.18,type:'square'});setTimeout(()=>tone({f0:500,f1:900,dur:.05,peak:.16,type:'square'}),110);break;
   case'jump':tone({f0:220,f1:520,dur:.22,peak:.12});break;
   case'land':tone({f0:150,f1:55,dur:.14,peak:.3});break;
   case'step':tone({f0:240,f1:160,dur:.05,peak:.07});break;
   case'switch':tone({f0:300,f1:420,dur:.06,peak:.18,type:'square'});break;
   case'ui':tone({f0:700,f1:680,dur:.04,peak:.14});break;
   case'start':blip(440,660,.12,.25);setTimeout(()=>blip(660,880,.18,.25),140);break;
   case'join':blip(520,780,.09,.18);break;
   case'leave':blip(520,300,.12,.16);break;
   case'hit':tone({f0:950,f1:500,dur:.07,peak:.3,type:'square'});break;
   case'die':tone({f0:300,f1:90,dur:.5,peak:.4});break;
  }}
 return{unlock,play,setVolume(v){vol=Math.max(0,Math.min(1,v));if(master)master.gain.value=vol},get muted(){return !on},mute(m){on=!m;if(master)master.gain.value=on?vol:0}};
})();
