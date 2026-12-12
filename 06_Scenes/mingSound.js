import {seconds} from './path.js';

// 荷塘听雨 · an original D-pentatonic miniature. No audio files or libraries.
// All cues are in local seconds except the continuing bicycle drivetrain.
const rate=48000,length=Math.round(rate*seconds),tau=2*Math.PI;
const {sin,cos,exp,min,max,abs,sqrt}=Math;
const pitch=n=>440*2**((n-69)/12);
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
const rain=t=>ease((t-1.1)/2.1)*(1-ease((t-6)/.97));
const sample=t=>Math.round(rate*t);
let master,ctx,active;

export function soundtrack(){
 if(master)return master;
 const L=new Float32Array(length),R=new Float32Array(length);
 let seed=1426;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const noise=()=>2*rnd()-1;
 const place=(i,x,p)=>{L[i]+=x*sqrt(1-p);R[i]+=x*sqrt(1+p)};

 // Close ripples, diffuse rain behind them, and a low, lightly damped chain.
 let lake=0,left=0,right=0,tick=0,dripL=0,dripR=0,mistL=0,mistR=0;
 for(let i=0;i<length;i++){
  const t=i/rate,u=22.5+t;
  lake+=.038*(noise()-lake);left+=.072*(noise()-left);right+=.072*(noise()-right);
  const water=(.052+.014*sin(t*3.7+.83*cos(1.23*t)))*lake;
  const phase=((2.95*u+.055*u*u)/.42*18/tau)%1;
  tick+=.54*(noise()-tick);
  const click=.015*tick*exp(-phase*14);
  dripL+=.32*(noise()-dripL);dripR+=.32*(noise()-dripR);
  mistL+=.031*(dripL-mistL);mistR+=.031*(dripR-mistR);
  const wet=rain(t)*(.052+.005*sin(6*t+.7*cos(t*11)));
  L[i]=water+.024*left+click+wet*(dripL-.84*mistL);
  R[i]=water+.024*right+.85*click+wet*(dripR-.84*mistR);
 }

 // A broad lotus leaf responds with two short, falling resonances. A bead
 // slipping over its edge has a much shorter upward water-bubble chirp.
 function drop(at,volume,pan,leaf){
  const first=sample(at),count=min(length-first,sample(leaf?.104:.071));
  const f=leaf?350+rnd()*485:820+rnd()*1170;
  const ring=leaf?39+rnd()*48:101+40*rnd();
  let a=0,brush=0,grain=0;
  for(let i=0;i<count;i++){
   const t=i/rate;
   a+=tau/rate*f*(leaf?1+.34*exp(-168*t):1.07+.535*ease(t*42));
   grain+=.49*(noise()-grain);brush+=.089*(grain-brush);
   const tap=leaf?.49*sin(a)+.28*sin(1.71*a+.72)+.197*sin(2.65*a+.07):.57*sin(a);
   const sound=(tap*exp(-ring*t)+(grain-brush)*1.59*exp(-238*t))
     *(1-exp(-1830*t))*ease((count-i)/522);
   place(first+i,volume*sound,pan);
  }
 }
 for(const [at,gain,pan,leaf] of [
  [1.12,.048,-.38,true],[1.455,.053,.36,true],[1.804,.04,.20,false],
  [2.077,.057,-.54,true],[2.563,.056,.42,true],[2.905,.036,.36,false],
  [3.151,.074,-.25,true],[3.375,.052,-.44,false],[3.54,.053,.34,true],
  [4.067,.068,.54,true],[4.799,.062,-.34,true],[5.31,.04,.39,false],
  [5.637,.071,-.47,true],[6.13,.06,.27,true],[6.582,.036,.33,false]
 ])drop(at,gain,pan,leaf);
 for(let t=1.2;t<6.955;t+=.0017-rndLog()/112){
  const amount=rain(t);
  if(rnd()<amount)drop(t,(.014+.032*rnd()**2)*sqrt(amount),.88*noise(),rnd()<.72);
 }
 function rndLog(){return Math.log(.00001+.99999*rnd())}

 // Plucked silk. Short wood resonances ride under a longer string decay.
 // Individual partials lose energy at different rates. Stopped notes include
 // a small left-hand slide, harmonics suppress the noisy bridge attack.
 function qin(at,n,amp,pan,slide=0,harmonic=false){
  const start=sample(at),freq=pitch(n),count=min(length-start,sample(3.44));
  const pick=.194+noise()*.04;
  const strings=Array.from({length:harmonic?4:8},(_,j)=>{
   const k=j+1;
   return {a:0,w:tau*freq*k*sqrt(1+.000084*k*k)/rate,
    g:sin(k*pick*Math.PI)/(sin(pick*Math.PI)*k**(harmonic?2.63:1.51)),
    decay:exp(-(1.12+freq*.00089+j*1.265)/rate)};
  });
  let rasp=0;
  for(let i=0;i<count;i++){
   const t=i/rate;
   const tuning=1+.0053*exp(-38*t)+.0015*ease(t*6)*sin(t*27)+
     slide*ease((t-.169)/.258);
   let wave=0;
   for(const p of strings){p.a+=p.w*tuning;wave+=p.g*sin(p.a);p.g*=p.decay}
   rasp+=.239*(noise()-rasp);
   const wood=.11*sin(1298*t)*exp(-17*t)+.093*sin(2241*t)*exp(-24*t)+.37*rasp*exp(-91*t);
   const env=(1-exp(-t*(harmonic?171:412)))*ease((count-i)/2750);
   place(start+i,amp*env*(wave+(harmonic?.19:1)*wood),pan);
  }
 }
 // One breath, one continuous oscillator. Brief dips in pressure articulate
 // the fingering; a filtered jet and shallow late vibrato soften held pitches.
 function xiao(at,duration,points,amp,pan){
  const start=sample(at),count=min(length-start,sample(duration));
  let jet=0,slow=0,wander=0,a=0,p=0;
  for(let i=0;i<count;i++){
   const t=i/rate;
   if(p+1<points.length&&t>=points[p+1][0])p++;
   const [when,n,rise,weight]=points[p],prev=p?points[p-1][1]:n-.33;
   const step=ease((t-when)/rise);
   const vibrato=sin(tau*(4.97*t+.053*sin(4.58*t)))*.072*ease((t-when)/.27);
   jet+=.367*(noise()-jet);slow+=.098*(jet-slow);wander+=.0021*(noise()-wander);
   const note=prev+(n-prev)*step+vibrato+.36*wander-.12*ease((t-duration+.18)/.18);
   a+=tau*pitch(note)/rate;
   const swell=ease(t/.141)*ease((duration-t)/.286);
   const accent=p?points[p-1][3]*(1-step)+weight*step:weight;
   const breath=accent*(1-.175*4*step*(1-step))*(.941+.043*sin(t*7.21)+.024*sin(t*31.2));
   const flute=sin(a)+.151*sin(a*2+.34)+.094*sin(a*3+.81)+.043*sin(a*4+.25);
   const air=(jet-slow)*(.253+.217*exp(-11*t))*(1+.35*sin(a));
   place(start+i,amp*breath*(swell*flute+air*ease(t/.051)*ease((duration-t)/.161)),pan+.035*cos(t*2));
  }
 }
 // Two asymmetric phrases leave an open bar for the leaves, then lift to
 // the upper D as the shower thins. A pair of harmonics answers the flute.
 for(const note of [
  [.035,50,.166,.16],[.132,57,.092,.19],[.391,62,.102,.24],
  [.723,64,.083,.25],[.942,66,.094,.19],
  [1.529,47,.139,.13],[1.635,59,.091,.17,.012],
  [2.268,57,.137,.21],[2.455,64,.071,.27],[2.849,62,.081,.20],
  [3.743,50,.143,.14],[3.843,57,.074,.23],[4.162,66,.102,.25],
  [4.766,59,.117,.14],[4.966,62,.076,.24,.014],
  [5.598,57,.136,.13],[5.785,64,.084,.27],[6.039,69,.071,.25],
  [6.34,50,.159,.12],[6.423,57,.094,.20],[6.812,78,.068,.28,0,true],[7.041,81,.049,.18,0,true]
 ])qin(...note);
 xiao(.595,2.39,[[0,69,.106,.94],[.49,71,.041,1.01],[.733,69,.059,.95],
    [1.101,66,.077,.84],[1.533,64,.062,.85],[1.844,62,.106,.71]],.137,-.19);
 xiao(3.927,3.284,[[0,66,.119,.83],[.464,69,.058,1],[.823,71,.048,.95],
    [1.173,74,.071,.99],[1.583,76,.038,.92],[1.777,74,.065,.85],
    [2.083,69,.075,.868],[2.431,74,.121,.96]],.137,-.17);

 // Short reflections from the water alternate across the two banks.
 let tailL=0,tailR=0,peak=0;
 for(let i=0;i<length;i++){
  tailL+=.123*((R[i-7079]||0)-tailL);tailR+=.152*((L[i-8253]||0)-tailR);
  const fade=ease(i/1150)*ease((length-1-i)/14400);
  L[i]=fade*(L[i]+.139*tailL+.082*(L[i-13937]||0));
  R[i]=fade*(R[i]+.132*tailR+.093*(R[i-12687]||0));
  peak=max(peak,abs(L[i]),abs(R[i]));
 }
 const gain=min(.874,.81/max(peak,.001));
 for(let i=0;i<length;i++){L[i]*=gain;R[i]*=gain}
 master=new AudioBuffer({numberOfChannels:2,length,sampleRate:rate});
 master.copyToChannel(L,0);master.copyToChannel(R,1);return master;
}
export async function soundBus(){
 ctx??=new AudioContext({sampleRate:rate});await ctx.resume();return ctx;
}
export function stopSound(){
 if(!active)return;
 const {context,bus,source}=active;active=null;
 const now=context.currentTime;
 bus.gain.cancelScheduledValues(now);
 bus.gain.setValueAtTime(bus.gain.value,now);
 bus.gain.linearRampToValueAtTime(0,now+.009);
 source.stop(now+.012);
}
export function startSound(context,t=0,output=context.destination){
 stopSound();
 const source=context.createBufferSource(),bus=context.createGain();
 source.buffer=soundtrack();source.connect(bus);bus.connect(output);
 const handle=active={context,source,bus};
 source.onended=()=>{source.disconnect();bus.disconnect();if(active===handle)active=null};
 const now=context.currentTime;
 if(t>0){bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(1,now+.009)}
 source.start(now,max(0,min(t,seconds)));
}
