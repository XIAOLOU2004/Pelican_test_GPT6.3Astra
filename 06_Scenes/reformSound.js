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
 let seed=9401;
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
  const t=i/rate,u=52.5+t;
  shore+=.032*(noise()-shore);a+=.082*(noise()-a);b+=.082*(noise()-b);
  const crest=.69+.19*sin(t*4.1+.78*sin(1.97*t))+.13*cos(2.9*t);
  const ripple=(.021+.021*smooth((4.347-t)/.721))*crest;
  const tooth=((2.95*u+.055*u*u)*18/(.42*tau))%1;
  chain+=.48*(noise()-chain);
  const click=.014*chain*exp(-13*tooth);
  L[i]=.049*shore+ripple*a+click;
  R[i]=.049*shore+ripple*b+.77*click;
 }

 // Low wake under an electric launch. A moving source follows the shore.
 let foam=0,eddy=0,rumble=0,traffic=0,hum=0,car=0;
 for(let i=0;i<length;i++){
  const t=i/rate;
  const u=8.725*t+.055*t*t,d=22.251+3.492*t-u;
  const lake=smooth((t-.764)/.839)*smooth((4.666-t)/1.338),w=lake/(1+(d*d)/286);
  const x=101.411-10.343*t-u;
  const a=17.11+u-8.809*t;
  const v=(1/(1+x*x/60)+.132/(1+a*a/500))*smooth((t-3.21)/1.4);
  foam+=.398*(noise()-foam);eddy+=.021*(noise()-eddy);rumble+=.012*(noise()-rumble);
  traffic+=.152*(noise()-traffic);
  hum+=tau*(135+2.77*sin(t*3.14)+.588*d)/rate;
  car+=tau*(89+7.2*x/Math.hypot(x,6)+1.68*t)/rate;
  add(i,w*((.071*foam+.186*eddy)*(.748+.222*sin(t*7.53))+.0092*sin(hum)+.0033*sin(2.61*hum)),.49*(Math.tanh(t-3.451)));
  add(i,v*(.147*rumble+.023*sin(car)+.017*sin(car*2.001)+.06*traffic),.726*x/Math.hypot(x,6));
 }
 // A small shutter spring, mirror return and film winding after the photograph.
 for(const [at,x] of [[5.913,.155],[5.961,.083],[6.046,.051]]){
  let y=0;
  span(at,.058,.401,t=>{y+=.806*(noise()-y);return x*(y+.54*sin(t*5411)+.32*sin(11971*t))*smooth(t/.00077)*exp(-137*t)})
 }
 span(6.071,.342,.263,t=>.013*sin(Math.PI*t/.342)**2*(sin(tau*t*(456-122*t))+.42*noise())*(.88+.12*sin(290*t)));
 // Bicycle bell, swallows and a varying bed of reeds and insects.
 for(const at of [1.433,1.561,4.21]){
  span(at,1.385,-.09,t=>.028*(1-exp(-730*t))*exp(-4.41*t)*(sin(t*12391)+.56*sin(t*12419)+.28*sin(t*17312)+.17*sin(t*22650)));
 }
 for(let [at,f,p] of [[.343,2141,.283],[.615,1886,.328],[1.142,2234,-.112],[2.759,1829,.52],[3.26,2304,.33],[6.681,2017,-.41],[6.824,2224,-.427]]){
  span(at,.19,p,t=>.016*sin(Math.PI*t/.19)**2*sin(t*tau*(f+289*sin(19*t))))
 }
 let wind=0,grass=0,tick=0;
 for(let i=0;i<length;i++){
  const t=i/rate,day=smooth((t-.85)/.87);
  wind+=.037*(noise()-wind);grass+=.238*(noise()-grass);
  tick+=.432*(noise()-tick);
  const breeze=.32+.46*exp(-((t-1.22)**2)*10)+.44*smooth((t-4.9)/1.5);
  add(i,breeze*(.129*wind+.028*grass)+.028*tick*exp(-38*((2.95*(t+52.5)+.055*(t+52.5)**2)%1)),.34*sin(3.13*t));
  add(i,day*.004*(.5+.5*sin(19*t))**5*sin(24804*t)*(.4+.291*sin(1.14*t)),.48);
  const gain=1.555*smooth(t/.042)*smooth((seconds-t)/.105);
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
