import {seconds} from './path.js';

// Original D pentatonic miniature. All instruments, water and bicycle share
// the video clock, including when starting a preview partway through the ride.
const rate=48000,length=Math.round(rate*seconds),tau=2*Math.PI;
const {sin,cos,exp,floor,min,max,abs,sqrt}=Math;
const pitch=n=>440*2**((n-69)/12);
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
let master,ctx,active;
export function soundtrack(){
 if(master)return master;
 const L=new Float32Array(length),R=new Float32Array(length);
 let seed=1282;
 const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1};
 const mix=(i,x,p)=>{L[i]+=x*sqrt(1-p);R[i]+=x*sqrt(1+p)};
 let slow=0,ripple=0,a=0,b=0,ratchet=0;
 for(let i=0;i<length;i++){
  const t=i/rate;
  slow+=.031*(noise()-slow);ripple+=.174*(noise()-ripple);
  a+=.041*(noise()-a);b+=.041*(noise()-b);
  const swell=.58+.26*cos(3.92*t+.59*sin(t*1.82))+.135*sin(t*6.2);
  const water=swell*(.074*slow+.011*ripple);
  // Chain advances 42 links per revolution of the cranks.
  const time=t+15;
  const q=((2.95*time+.055*time*time)/.42*18/tau)%1;
  ratchet+=.53*(noise()-ratchet);
  const tick=.013*ratchet*exp(-q*13);
  L[i]=water+.028*a+tick;R[i]=water+.028*b+tick*.8;
 }
 function silk(at,n,amp,pan){
  const f=pitch(n),start=Math.round(at*rate);
  const stop=min(length-start,Math.round(rate*3.28));
  // Slightly stretched partials, a brief attack and damping dependent on
  // string length and the distance of the plectrum from the bridge.
  const touch=.162+.025*noise(),decay=.97+f*.0012;
  const strings=Array.from({length:7},(_,h)=>{
   const k=h+1;
   return {w:tau*f*k*sqrt(1+.00015*k*k)/rate,
    level:amp*sin(k*touch*Math.PI)/(sin(touch*Math.PI)*k**1.52),
    fall:exp(-(decay+h*1.07)/rate),phase:0};
  });
  let grain=0;
  for(let i=0;i<stop;i++){
   const t=i/rate;
   let value=0;
   const pull=1+.006*exp(-19*t)+.00083*sin(t*29);
   for(const s of strings){
    s.phase+=s.w*pull;value+=s.level*sin(s.phase);s.level*=s.fall;
   }
   grain+=.31*(noise()-grain);
   mix(start+i,(value+.31*amp*grain*exp(-112*t))*(1-exp(-510*t))*ease((stop-i)/3100),pan);
  }
 }
 // The answering line shares a continuous bow phase through the slides.
 function bow(at,duration,notes,amp,pan){
  const first=Math.round(rate*at),count=min(length-first,Math.round(duration*rate));
  let angle=0,grit=0,wander=0,k=0;
  for(let i=0;i<count;i++){
   const t=i/rate;
   if(k+1<notes.length&&t>=notes[k+1][0])k++;
   const [change,n]=notes[k],prev=k?notes[k-1][1]:n-.26;
   const note=prev+(n-prev)*ease((t-change)/(k?.138:.213));
   const vibrato=.081*ease(t/.47)*sin(tau*(4.93*t+.047*sin(t*5.4)));
   wander+=.002*(noise()-wander);
   angle+=tau*pitch(note+vibrato+.28*wander)/rate;
   const pressure=.9+.063*sin(t*4.28-.54)+.032*sin(t*17.9);
   const swell=ease(t/.26)*ease((duration-t)/.445)*pressure;
   grit+=.21*(noise()-grit);
   const tone=sin(angle)+.424*sin(angle*2+.15)+.272*sin(angle*3+.76)
    +pressure*(.134*sin(4*angle+.25)+.111*sin(5*angle+1.18)+.062*sin(6*angle+.42))
    +.037*sin(7*angle+.11)+.026*sin(8*angle+1.41);
   mix(first+i,amp*swell*(tone+.069*grit*(1+.32*sin(angle))),pan+.05*sin(t*1.7));
  }
 }
 bow(.23,3.14,[[0,62],[1.06,66],[1.76,69],[2.35,66]],.096,-.21);
 bow(3.57,3.85,[[0,71],[.79,69],[1.56,66],[2.17,64],[2.61,62]],.095,-.16);
 for(const [at,n,amp] of [
  [.021,57,.107],[.11,74,.112],[.359,78,.075],[.58,76,.063],[.83,74,.082],
  [1.193,50,.139],[1.281,69,.076],[1.782,71,.076],[2.082,74,.091],[2.232,78,.052],
  [2.395,76,.071],[2.807,69,.091],[2.922,66,.061],[3.223,62,.074],
  [3.634,47,.125],[3.722,71,.073],[4.044,74,.085],[4.242,76,.063],
  [4.465,69,.076],[4.793,57,.112],[5.003,66,.072],[5.186,69,.071],
  [5.385,71,.077],[5.673,76,.05],[5.896,74,.094],[6.218,50,.145],
  [6.312,57,.081],[6.536,69,.078],[6.816,74,.089],[6.943,78,.046]
 ])silk(at,n,amp,n<60?-.095:.20+.096*noise());
 // A single wooden knock, heard from across the water between the phrases.
 for(let i=0;i<rate*.69;i++){
  const t=i/rate,hit=.049*(1-exp(-1100*t))*exp(-13*t);
  mix(153600+i,hit*(sin(tau*583*t)+.71*sin(tau*998*t)*exp(-6*t)+.37*noise()*exp(-77*t)),.48);
 }
 // A short, damped stereo reflection and soft segment boundaries.
 let echoL=0,echoR=0,peak=0;
 for(let i=0;i<length;i++){
  echoL+=.18*((R[i-6476]||0)-echoL);echoR+=.15*((L[i-7353]||0)-echoR);
  const fade=ease(i/1120)*ease((length-1-i)/16600);
  L[i]=fade*(L[i]+.141*echoL+.096*(L[i-13817]||0));
  R[i]=fade*(R[i]+.145*echoR+.092*(R[i-12403]||0));
  peak=max(peak,abs(L[i]),abs(R[i]));
 }
 const gain=min(.93,.83/max(peak,.001));
 for(let i=0;i<length;i++){L[i]*=gain;R[i]*=gain}
 master=new AudioBuffer({numberOfChannels:2,sampleRate:rate,length});
 master.copyToChannel(L,0);master.copyToChannel(R,1);
 return master;
}
export function stopSound(){
 if(!active)return;
 const current=active;active=null;
 const now=current.context.currentTime;
 current.bus.gain.cancelScheduledValues(now);
 current.bus.gain.setValueAtTime(current.bus.gain.value,now);
 current.bus.gain.linearRampToValueAtTime(0,now+.009);
 current.source.stop(now+.011);
}
export async function soundBus(){
 ctx??=new AudioContext({sampleRate:rate});await ctx.resume();return ctx;
}
export function startSound(context,t=0,output=context.destination){
 stopSound();
 const source=context.createBufferSource(),bus=context.createGain();
 source.buffer=soundtrack();source.connect(bus);bus.connect(output);
 const run=active={context,source,bus};
 source.onended=()=>{source.disconnect();bus.disconnect();if(active===run)active=null};
 const now=context.currentTime;
 if(t>0){bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(1,now+.009)}
 source.start(now,max(0,min(t,seconds)));
}
