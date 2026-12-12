import {seconds} from '../path.js';
const rate=48000, length=rate*seconds;
const {sin,cos,exp,PI}=Math,tau=PI*2;

export function ambiance(){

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
 return [l,r]
}
