import {seconds} from './path.js';
const rate=48000, length=rate*seconds;
const {sin,cos,exp,PI}=Math,tau=PI*2;
let master=null,ctx=null,active=null;
export function soundtrack(){
 if(master)return master;
 let seed=1276;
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
 for(const [at,n,a] of [[.018,57,.104],[.132,74,.111],[.43,78,.079],[.75,81,.093],[.985,83,.078],[1.18,81,.102],[1.24,50,.126],[1.665,78,.12],[1.92,76,.088],[2.225,74,.119],[2.291,54,.097],[2.76,69,.075],[3.21,71,.083],[3.46,74,.11],[3.488,47,.156],[3.74,76,.089],[4.116,78,.096],[4.348,81,.081],[4.66,78,.111],[4.692,54,.098],[5.19,76,.105],[5.46,74,.097],[5.73,71,.086],[5.79,52,.11],[6.286,69,.107],[6.62,74,.128],[6.677,50,.155],[6.87,78,.072],[7.036,81,.062]])strike(at,440*2**((n-69)/12),a,rnd()*.22);
 strike(1.11,1328,.018,-.19,true);strike(4.23,1120,.025,.22,true);strike(4.39,1125,.022,.15,true);
 for(const [at,f0] of [[.4,1640],[.59,1880],[3.64,2100],[3.83,2220],[6.22,1450]]){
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
