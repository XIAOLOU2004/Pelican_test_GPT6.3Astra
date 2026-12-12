// Edition II. Continuous bicycle, air and water beds over five camera moves.
const seconds=21;
const rate=48000,length=Math.round(rate*seconds),tau=Math.PI*2;
const {sin,cos,exp,min,max,sqrt,abs}=Math;
const sample=t=>Math.round(t*rate);

const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
let master,ctx,active;

export function soundtrack(){
 if(master)return master;
 const L=new Float32Array(length),R=new Float32Array(length);
 let seed=9401;
 const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const noise=()=>2*random()-1;
 const add=(i,x,p)=>{L[i]+=x*sqrt(1-p);R[i]+=x*sqrt(1+p)};
 const span=(at,duration,pan,fn)=>{
  const first=sample(at),end=min(length,first+sample(duration));
  for(let i=first;i<end;i++)add(i,fn((i-first)/rate)*smooth((end-1-i)/760),pan);
 };


 const zone=(t,from,to,feather)=>smooth((t-from+feather)/(2*feather))*smooth((to+feather-t)/(2*feather));
 let water=0,foliage=0,foamL=0,foamR=0,chain=0,engine=0,crowdL=0,crowdR=0;
 let cityL=0,cityR=0,airL=0,airR=0,motor=0,rumble=0;
 for(let i=0;i<length;i++){
  const t=i/rate;
  const lake=smooth((4.13-t)/1.26),ravine=zone(t,3.5,7.6,.736);
  const canal=zone(t,7.6,11.6,.72),stadium=zone(t,11.6,16,.98),river=smooth((t-15)/2);
  const recede=smooth((t-15.6)/4.83),travel=1-.97*recede;
  const distance=2.95*(t+60)+.055*(t+60)**2;
  const spin=distance/(.42*tau),tooth=(spin*18)%1;
  chain+=.521*(noise()-chain);
  const click=travel*(.014*exp(-13*tooth)+.016*exp(-44*(distance%1)))*chain;
  water+=.028*(noise()-water);
  airL+=.031*(noise()-airL);airR+=.029*(noise()-airR);
  foliage+=.263*(noise()-foliage);
  foamL+=.214*(noise()-foamL);foamR+=.231*(noise()-foamR);
  crowdL+=.092*(noise()-crowdL);crowdR+=.085*(noise()-crowdR);
  cityL+=.016*(noise()-cityL);cityR+=.013*(noise()-cityR);
  rumble+=.0073*(noise()-rumble);
  // A shore launch drifts by on the right. A lower, distant canal boat
  // crosses the other way. The two oscillators run through the whole cue.
  const panL=.573*Math.tanh((t-1.98)*1.46),panC=-.553*Math.tanh(t-9.471);
  engine+=tau*(139.23-9.33*panL+.28*sin(4.23*t))/rate;
  motor+=tau*(68.47+4.29*panC+.78*cos(2*t))/rate;
  const wash=lake/(1+((t-2.18)/.89)**2);
  add(i,wash*(.0084*sin(engine)+.0023*sin(2.618*engine)+.044*foamL+.054*water),panL);
  const hull=canal/(1+((t-9.47)/1.29)**2);
  add(i,hull*(.0151*sin(motor)+.0068*sin(2.031*motor)+.144*rumble+.047*foamR),panC);
  // Air through the forest gives way to an open urban space at the stadium.
  const gust=.624+.242*cos(2.008*t)+.212*cos(t*.842);
  const creek=ravine*(.661+.18*sin(t*4.6)+.104*sin(t*2.791));
  const wind=.049+.068*ravine+.042*stadium+.091*river;
  const ripples=(.043*lake+.052*canal+.059*river)*(.721+.28*cos(t*3.254));
  const city=.064*stadium+.043*river*(1-recede)+.023*canal;
  const swell=stadium*(.764+.151*sin(t*4.132)+.112*cos(7.533*t));
  const center=.048*water*(1-.317*ravine)+.018*ravine*foliage*gust;
  L[i]+=center+wind*gust*airL+city*cityL+click+.036*creek*foamL+ripples*foamL+.031*swell*crowdL;
  R[i]+=center+wind*gust*airR+city*cityR+.773*click+.028*creek*foamR+ripples*foamR+.033*swell*crowdR;
 }

 // Bell partials recede before the long view of the bridge.
 for(const [at,pan,g] of [[1.581,-.09,.024],[1.723,-.08,.021],[8.143,.18,.022],[12.682,.023,.018],[16.197,.24,.011]]){
  span(at,1.39,pan,t=>g*(1-exp(-730*t))*exp(-4.41*t)*(sin(t*12391)+.56*sin(t*12419)+.28*sin(t*17312)+.17*sin(t*22650)));
 }
 for(const [at,f,pan] of [[.643,2133,.223],[.884,1873,.352],[3.781,1719,-.536],[4.155,2161,-.419],
   [5.652,1876,.213],[5.883,2148,.33],[6.661,2044,-.278],[7.274,1776,.279],[10.624,1833,-.149],[16.681,1487,.603]]){
  const chirp=t=>.015*sin(Math.PI*t/.217)**2*sin(t*tau*(f+237*sin(t*17)));
  span(at,.217,pan,chirp);
  if(at>3.5&&at<7.6)span(at+.127,.217,-pan,t=>.218*chirp(t));
 }
 // A short set of drops in the ravine, then the rise and fall of bridge traffic.
 for(let i=0;i<42;i++){
  const f=897+633*random();
  span(3.911+3.128*random(),.112,.647*noise(),t=>.012*sin(tau*f*t*(.867+1.578*t))*smooth(t/.003)*exp(-64*t));
 }
 for(const [at,pan,f] of [[12.06,.388,109.72],[14.353,-.462,91.36],[16.85,-.28,73.162]]){
  let tread=0;
  span(at,2.143,pan,t=>{
   tread+=.119*(noise()-tread);
   return (.068*tread+.009*sin(tau*f*t*(1.074-.034*t)))*sin(Math.PI*t/2.143)**4;
  });
 }
 for(let i=0;i<length;i++){
  const t=i/rate,gain=1.39*smooth(t/.042)*smooth((seconds-t)/1.641);
  L[i]*=gain;R[i]*=gain;
 }
 master=new AudioBuffer({numberOfChannels:2,length,sampleRate:rate});
 master.copyToChannel(L,0);master.copyToChannel(R,1);return master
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
