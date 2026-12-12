import {seconds} from '../path.js';

// the video clock, including when starting a preview partway through the ride.
const rate=48000,length=Math.round(rate*seconds),tau=2*Math.PI;
const {sin,cos,exp,floor,min,max,abs,sqrt}=Math;
const pitch=n=>440*2**((n-69)/12);
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};

export function ambiance(){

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
 return [L,R]
}
