import {seconds} from '../path.js';

// All cues are in local seconds except the continuing bicycle drivetrain.
const rate=48000,length=Math.round(rate*seconds),tau=2*Math.PI;
const {sin,cos,exp,min,max,abs,sqrt}=Math;
const pitch=n=>440*2**((n-69)/12);
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
const rain=t=>ease((t-1.1)/2.1)*(1-ease((t-6)/.97));
const sample=t=>Math.round(rate*t);


export function ambiance(){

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

 return [L,R]
}
