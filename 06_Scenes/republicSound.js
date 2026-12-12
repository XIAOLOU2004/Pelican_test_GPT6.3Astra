import {seconds} from './path.js';

// Temporary stereo effects stem. The final score will be mixed after picture approval.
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
  const t=i/rate,u=37.5+t;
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
 oar(.22,.21,.722);oar(1.94,.17,.933);oar(3.78,-.34,.75);
 // Mechanical bell, birds and a passing, low-revving petrol engine.
 for(const at of [2.96,3.094]){
  span(at,1.56,.12,t=>.041*(1-exp(-780*t))*exp(-4.5*t)*(sin(t*12391)+.56*sin(t*12419)+.33*sin(t*17312)+.21*sin(t*22650)));
 }
 for(let [at,f,p] of [[1.27,2410,-.38],[1.525,2210,-.47],[3.617,2321,.33],[6.54,1980,.541],[6.794,2130,.473]]){
  span(at,.179,p,t=>.019*sin(Math.PI*t/.179)**2*sin(t*tau*(f+295*sin(22*t))))
 }
 let motor=0,rumble=0,air=0,rough=0;
 for(let i=0;i<length;i++){
  const t=i/rate,u=t-5.349,d=sqrt(u*u+.157),w=.41/d;
  motor+=tau*(39.72-1.96*u/d+.84*sin(9*t))/rate;
  rumble+=.095*(noise()-rumble);air+=.333*(noise()-air);rough+=.132*(noise()-rough);
  const middle=w*(.031*sin(motor)+.061*sin(2*motor+.103*sin(17*t))+.035*sin(motor*4)+.028*sin(6*motor)*(.45+.26*cos(motor))+.114*rumble+.032*air);
  add(i,middle*smooth((t-3.41)/1.099),.808*u/d);
  add(i,rough*(.031+.093*exp(-29*((2.95*(t+37.5)+.055*(t+37.5)**2)%1)))*smooth((t-1.03)/.71),0);
  const gain=1.239*smooth(t/.038)*smooth((seconds-t)/.116);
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
