import {seconds} from './path.js';

// Temporary stereo effects stem. The final score will be mixed after picture approval.
const rate=48000,length=Math.round(rate*seconds),tau=Math.PI*2;
const {sin,cos,exp,min,max,sqrt,abs}=Math;
const sample=t=>Math.round(t*rate);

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
  const t=i/rate,u=45+t;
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
 oar(3.013,-.3,.879);oar(3.36,-.21,.816);oar(4.19,.23,.735);
 // Low wicker creak as the net is lifted, then drops from the lower twine.
 span(3.078,.851,-.26,t=>.013*sin(tau*(186+51*t)*t)*sin(Math.PI*t/.851)**2*(.75+.19*sin(86*t)));
 for(let j=0;j<71;j++){
  const f=451+random()*1064;
  span(3.195+random()*1.071,.058,.214*noise(),t=>.019*sin(tau*f*t*(.71+4*t))*smooth(t/.002)*exp(-108*t));
 }
 // Bicycle bell, swallows and a varying bed of reeds and insects.
 for(const at of [1.718,1.863]){
  span(at,1.385,-.09,t=>.028*(1-exp(-730*t))*exp(-4.41*t)*(sin(t*12391)+.56*sin(t*12419)+.28*sin(t*17312)+.17*sin(t*22650)));
 }
 for(let [at,f,p] of [[.726,1820,-.41],[.902,2350,-.422],[2.411,1981,.382],[2.659,2531,.285],[4.682,1855,.197],[5.502,2051,-.567],[6.281,2101,-.473],[6.5,2450,-.455]]){
  span(at,.19,p,t=>.016*sin(Math.PI*t/.19)**2*sin(t*tau*(f+289*sin(19*t))))
 }
 let wind=0,grass=0,tick=0;
 for(let i=0;i<length;i++){
  const t=i/rate,day=smooth((t-.85)/.87);
  wind+=.037*(noise()-wind);grass+=.238*(noise()-grass);
  tick+=.432*(noise()-tick);
  const breeze=.32+.46*exp(-((t-1.22)**2)*10)+.71*smooth((t-4.9)/1.5);
  add(i,breeze*(.129*wind+.028*grass)+.028*tick*exp(-38*((2.95*(t+45)+.055*(t+45)**2)%1)),.34*sin(3.13*t));
  add(i,day*.004*(.5+.5*sin(19*t))**5*sin(24804*t)*(.4+.291*sin(1.14*t)),.48);
  const gain=1.42*smooth(t/.042)*smooth((seconds-t)/.105);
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
