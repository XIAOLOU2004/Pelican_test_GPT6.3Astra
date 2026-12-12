import {seconds} from '../path.js';

// Note events are local seconds. The bicycle continues on the 30 s clock.
const rate=48000,length=Math.round(rate*seconds),tau=Math.PI*2;
const {sin,cos,exp,min,max,sqrt,abs}=Math;
const sample=t=>Math.round(t*rate);
const pitch=n=>440*2**((n-69)/12);
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};


export function ambiance(){

 const L=new Float32Array(length),R=new Float32Array(length);
 let seed=1699;
 const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const noise=()=>2*random()-1;
 const add=(i,x,p)=>{L[i]+=x*sqrt(1-p);R[i]+=x*sqrt(1+p)};
 const span=(at,duration,pan,fn)=>{
  const first=sample(at),end=min(length,first+sample(duration));
  for(let i=first;i<end;i++)add(i,fn((i-first)/rate)*smooth((end-1-i)/760),pan);
 };

 // The receding wash of the previous shower, shore ripples, and a subdued
 // metallic click for each of the eighteen teeth on the rear sprocket.
 let shore=0,a=0,b=0,chain=0;
 for(let i=0;i<length;i++){
  const t=i/rate,u=30+t;
  shore+=.032*(noise()-shore);a+=.082*(noise()-a);b+=.082*(noise()-b);
  const crest=.69+.19*sin(t*4.1+.78*sin(1.97*t))+.13*cos(2.9*t);
  const ripple=(.041+.019*exp(-3*t))*crest;
  const tooth=((2.95*u+.055*u*u)*18/(.42*tau))%1;
  chain+=.48*(noise()-chain);
  const click=.014*chain*exp(-13*tooth);
  L[i]=.049*shore+ripple*a+click;
  R[i]=.049*shore+ripple*b+.77*click;
 }
 // The swivel sounds before each blade enters. Trailing water beads vary
 // slightly in timing, resonance, position and pitch on each return stroke.
 function oar(at,pan,level){
  let tilt=0,wood=0,eddy=0,foam=0;
  span(at,.74,pan,t=>{
   wood+=.106*(noise()-wood);
   tilt+=tau*(183+29*sin(18*t)+9*wood)/rate;
   const rub=smooth(t/.042)*exp(-17*t)*(.4*sin(tilt)+.19*sin(2.02*tilt)+wood);
   eddy+=.026*(noise()-eddy);foam+=.35*(noise()-foam);
   const splash=smooth((t-.06)/.124)*smooth((.67-t)/.46);
   return level*(.036*rub+splash*(.128*eddy+.037*foam));
  });
  for(let j=0;j<9;j++){
   const frequency=550+random()*1280;
   span(at+.28+.36*random(),.069,pan+.12*noise(),t=>
    .026*level*sin(tau*frequency*t*(.81+4.8*t))*smooth(t/.004)*exp(-103*t));
  }
 }
 oar(.225,.41,.82);oar(2.18,.21,1.18);oar(4.24,-.26,.89);oar(6.167,-.47,.83);

 // Short paired chirps over a second, farther bank of insects at dusk.
 function insect(at,f,pan,count,amp){
  const dt=.052+.018*random();
  for(let j=0;j<count;j++){
   const onset=at+dt*j,duration=.029+.016*random(),base=f+noise()*66;
   let phase=0;
   span(onset,duration,pan,t=>{
    const u=t/duration;
    phase+=tau*(base+115*sin(Math.PI*u)+24*noise())/rate;
    return amp*sin(Math.PI*u)**2*sin(phase)*(.85+.12*cos(3*u));
   });
  }
 }
 for(const cue of [1.405,2.217,3.126,4.095,5.211,6.157,7.043])
  insect(cue,3710,.64,3,.0055+.0025*smooth((cue-1.3)/2));
 for(const cue of [2.607,3.792,4.68,5.681,6.724])
  insect(cue,4390,-.64,4,.0048);

 // A single distant bronze bell. Two close low modes ring long after the
 // higher, less harmonic partials have decayed.
 const strike=2.958;
 for(const [ratio,gain,damping] of [
  [1,.05,.43],[1.0054,.028,.62],[2.001,.041,.74],[2.715,.023,1.66],
  [3.966,.022,2.21],[5.39,.014,3.1],[7.232,.009,4.4]
 ]){
  const w=tau*pitch(50)*ratio;
  span(strike,4.49,-.36,t=>gain*sin(w*t)*exp(-damping*t)*smooth(t/.027));
 }

 return [L,R]
}
