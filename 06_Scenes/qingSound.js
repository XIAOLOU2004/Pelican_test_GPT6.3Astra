import {seconds} from './path.js';

// 三潭印月 · an original call and answer for pipa and bamboo flute.
// Everything is generated in the same stereo buffer, including the effects.
// Note events are local seconds. The bicycle continues on the 30 s clock.
const rate=48000,length=Math.round(rate*seconds),tau=Math.PI*2;
const {sin,cos,exp,min,max,sqrt,abs}=Math;
const sample=t=>Math.round(t*rate);
const pitch=n=>440*2**((n-69)/12);
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
let master,ctx,active;

export function soundtrack(){
 if(master)return master;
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

 // Four-string plucks. The bridge attack is brief, the body resonates
 // below the melody, and the high string partials decay independently.
 function pluck(at,n,amp,pan=.201,roll=false){
  const f=pitch(n),touch=.154+.031*noise(),start=sample(at);
  const end=min(length,start+sample(roll?.63:2.74));
  const modes=Array.from({length:7},(_,j)=>{
   const k=j+1;
   return {a:0,w:tau*f*k*sqrt(1+.000102*k*k)/rate,
    g:sin(Math.PI*k*touch)/(sin(Math.PI*touch)*k**1.42),
    decay:exp(-((roll?6.7:1.38)+.00134*f+1.12*j)/rate)};
  });
  let grain=0;
  for(let i=start;i<end;i++){
   const t=(i-start)/rate;
   const tune=1+.0072*exp(-29*t)+.0017*sin(31*t)*smooth(t/.11);
   let value=0;
   for(const h of modes){h.a+=h.w*tune;h.g*=h.decay;value+=h.g*sin(h.a)}
   grain+=.42*(noise()-grain);
   const bridge=.37*grain*exp(-139*t)+(.143*sin(1731*t)+.106*sin(3908*t))*exp(-38*t);
   add(i,amp*(value+bridge)*(1-exp(-665*t))*smooth((end-1-i)/1520),pan);
  }
 }
 // A–D–B–A is first picked high against an open D, then returned in breath.
 for(const note of [
  [.027,50,.159,-.147],[.093,69,.118],[.338,74,.133],[.673,71,.102],
  [.853,69,.091],[1.098,66,.098],[1.311,47,.121,-.171],[1.385,62,.098],
  [1.557,66,.072],[1.839,69,.083],[2.119,57,.141,-.116],[2.334,64,.097],
  [2.589,62,.093],[3.453,57,.097,-.119],[3.576,62,.074],
  [3.855,66,.087],[4.317,59,.129,-.126],[4.514,62,.097],
  [4.871,66,.092],[5.142,69,.103],[5.499,57,.14,-.137],[5.72,64,.078],
  [6.067,66,.063],[6.34,50,.172,-.123],[6.409,57,.085],[6.72,69,.067],
  [6.915,74,.086],[7.092,78,.042]
 ])pluck(...note);
 // A short five-finger roll at the first lantern, and an answering turn.
 for(const [i,dt] of [0,.062,.118,.169,.233].entries()){
  pluck(1.323+dt,74,.054-.004*i,.307,true);
  pluck(5.159+dt,76,.044-.003*i,.333,true);
 }

 // Soft bowed silk answers from the left. A bamboo flute near the centre
 // articulates notes with brief changes of air pressure and a reed-like buzz.
 function phrase(at,duration,notes,level,pan,flute){
  let index=0,phase=0,air=0,low=0,jitter=0;
  span(at,duration,pan,t=>{
   if(index+1<notes.length&&t>=notes[index+1][0])index++;
   const [change,n,dynamic]=notes[index];
   const prev=index?notes[index-1][1]:n-.24;
   const bend=smooth((t-change)/(flute?(index?.043:.099):.177));
   const f=prev+(n-prev)*bend;
   air+=.41*(noise()-air);low+=.102*(air-low);jitter+=.0019*(air-jitter);
   const vibrato=(flute?.061:.076)*sin(tau*(5.13*t+.044*sin(5.1*t)))*smooth((t-change)/.234);
   phase+=tau*pitch(f+vibrato+.32*jitter)/rate;
   const envelope=smooth(t/(flute?.09:.279))*smooth((duration-t)/(flute?.223:.399));
   const gain=index?notes[index-1][2]*(1-bend)+dynamic*bend:dynamic;
   const tongue=1-(flute?.81:.225)*bend*(1-bend);
   const tone=flute?
    sin(phase)+.242*sin(2*phase+.22)+.174*sin(3*phase+.36)+.064*sin(4*phase+.52)
       +.037*sin(5*phase+.25*air)+.268*(air-low)*(1+.47*sin(phase)):
    sin(phase)+.322*sin(2*phase+.69)+.142*sin(3*phase+.5)+.076*sin(4*phase)+.063*air;
   return tone*envelope*level*gain*tongue*(.948+.049*sin(13*t));
  });
 }
 phrase(.293,2.71,[[0,62,1],[1.014,59,.93],[1.813,57,.93]],.062,-.293,false);
 phrase(1.056,1.834,[[0,66,.76],[.314,69,.89],[.772,71,.88],[.964,69,.81],[1.231,64,.79]],.126,-.121,true);
 phrase(3.278,3.978,[[0,62,1],[1.026,59,.91],[2.175,57,.902],[3.03,62,.934]],.057,-.31,false);
 phrase(3.365,1.844,[[0,69,.91],[.263,74,1],[.582,71,.91],[.793,69,.89],[1.034,66,.839],[1.447,69,.827]],.139,-.104,true);
 phrase(5.325,1.942,[[0,71,.96],[.202,74,1],[.507,76,.932],[.693,74,.878],[.877,69,.79],[1.073,74,.896]],.128,-.128,true);

 let left=0,right=0,peak=0;
 for(let i=0;i<length;i++){
  left+=.17*((R[i-6391]||0)-left);right+=.16*((L[i-7192]||0)-right);
  const fade=smooth(i/960)*smooth((length-1-i)/14320);
  L[i]=fade*(L[i]+.148*left+.097*(L[i-12701]||0));
  R[i]=fade*(R[i]+.154*right+.087*(R[i-13566]||0));
  peak=max(peak,abs(L[i]),abs(R[i]));
 }
 const gain=min(.742,.82/max(.001,peak));
 for(let i=0;i<length;i++){L[i]*=gain;R[i]*=gain}
 master=new AudioBuffer({numberOfChannels:2,length,sampleRate:rate});
 master.copyToChannel(L,0);master.copyToChannel(R,1);
 return master;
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
