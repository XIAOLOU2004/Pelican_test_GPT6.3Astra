import {seconds} from './path.js';
const rate=48000, length=rate*seconds;
const {sin,cos,exp,PI}=Math,tau=PI*2;
let master=null,ctx=null,active=null;
export function soundtrack(){
 if(master)return master;
 let seed=893;
 const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1};
 const l=new Float32Array(length),r=new Float32Array(length);
 // Filtered surf and a quiet ticking freewheel. Both channels share the same clock.
 let slow=0,fast=0,left=0,right=0;
 for(let i=0;i<length;i++){
  const t=i/rate;
  slow+=.036*(rnd()-slow);fast+=.173*(rnd()-fast);
  left+=.033*(rnd()-left);right+=.033*(rnd()-right);
  const swell=.38+.39*Math.pow(.5+.5*sin(t*4.13+.75*sin(t*1.3)),2)+.37*exp(-t*1.05);
  const lake=swell*(.069*slow+.012*fast);
  const chain=.005*Math.min(1,t*.82)*rnd()*exp(-((t*19+t*t*.35)%1)*9);
  l[i]=lake+.027*left+chain;r[i]=lake+.027*right+chain
 }
 function strike(at,freq,amp,pan,bell=false){
  const start=Math.round(at*rate),decay=bell?1.5:.84+freq/1220;
  const tones=bell?[1,2.004,2.709,4.15,5.44]:[1,2.001,3.003,4.007,5.015,6.021];
  for(let i=0;i<Math.min(length-start,rate*3.4);i++){
   const t=i/rate,a=exp(-t*decay)*(1-exp(-t*290))*amp,phase=tau*freq*(t+.00028*(1-exp(-25*t)))+.032*sin(t*31);
   let value=0;
   for(let k=0;k<tones.length;k++)value+=sin(tones[k]*phase)*exp(-k*t*1.53)*[1,.41,.31,.156,.076,.037][k];
   value=a*(value+.13*exp(-t*110)*rnd());
   l[start+i]+=value*(1-pan);r[start+i]+=value*(1+pan)
  }
 }
 // Original pentatonic motif. Delayed crossfeed gives the attacks a short tail.
 for(const [at,n,a] of [[.09,50,.16],[.26,69,.1],[.69,71,.086],[.92,74,.121],[1.51,78,.112],[1.55,54,.115],[1.96,76,.087],[2.24,74,.099],[2.85,57,.131],[2.89,69,.119],[3.49,66,.093],[3.79,69,.083],[4.14,71,.126],[4.18,47,.123],[4.63,74,.086],[4.97,76,.086],[5.48,57,.134],[5.52,78,.107],[5.98,81,.069],[6.22,76,.076],[6.49,74,.106],[6.52,50,.175],[6.599,57,.071],[6.77,69,.065]])strike(at,440*2**((n-69)/12),a,rnd()*.22);
 strike(2.58,1133,.032,.28,true);strike(2.696,1139,.027,.1,true);
 for(const [at,f0] of [[.13,2020],[.37,2340],[5.74,1780],[5.97,1960]]){
  for(let i=0;i<7200;i++){
   const u=i/7200,s=.014*sin(PI*u)**2*sin(tau*(f0+242*sin(u*3))*i/rate);
   l[Math.floor(at*rate)+i]+=s;r[Math.floor(at*rate)+i]+=s*.48
  }
 }
 for(let i=0;i<length;i++){
  const fade=Math.min(1,i/1500,(length-i)/17300);
  l[i]=(l[i]+.16*(r[i-7490]||0)+.09*(l[i-13722]||0))*fade;
  r[i]=(r[i]+.15*(l[i-8373]||0)+.08*(r[i-12578]||0))*fade;
 }
 master=new AudioBuffer({numberOfChannels:2,length,sampleRate:rate});
 master.copyToChannel(l,0);master.copyToChannel(r,1);
 return master
}
export function stopSound(){if(active){active.stop();active.disconnect();active=null}}
export async function soundBus(){
 ctx??=new AudioContext({sampleRate:rate});await ctx.resume();
 return ctx;
}
export function startSound(context,t=0,output=context.destination){
 stopSound();active=context.createBufferSource();active.buffer=soundtrack();active.connect(output);active.start(0,t);
}
