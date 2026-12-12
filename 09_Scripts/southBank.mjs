import * as T from '../vendor/three.module.js';
import {station} from '../06_Scenes/modernPath.js';
import {curve,hill} from '../06_Scenes/bend.js';
import {v,tau,r,seed,part,painter} from './shapes.mjs';
const {sin,cos}=Math;
export function buildSouthBank(){
 const root=new T.Group();root.name='Banks';
 seed(7615);
 const p=painter(part(root,'Greenway'),'Riverside');
 function line(z1,z2,h1,h2,c,u1=-177,u2=411){
  p.grid(290,1,(a,f)=>{
   const u=u1+(u2-u1)*a,w=z1+(z2-z1)*f+curve(u);
   return [v(...station(u,h1+(h2-h1)*f,w).slice(0,3)),new T.Color(c).multiplyScalar(r(.935,1.029))]
  },true)
 }
 line(-4.07,4.07,-.09,-.09,0x9da3a1);
 for(const s of [-1,1]){
  line(3.96*s,5.89*s,-.012,-.012,0xcecabc);
  line(4.06*s,4.13*s,-.005,-.005,0x747d76);
  line(5.89*s,6.32*s,-.023,-.024,0x999686);
  line(6.32*s,6.42*s,-.025,-1.32,0x746558);
  line(6.24*s,6.34*s,.056,.056,0xe3ded0);
 }
 // The last reach angles inland on the viewer's right (north bank).
 p.grid(208,72,(a,f)=>{
  const u=184+227*a,w=5.94+curve(u)+95*f;
  const h=hill(u,w)+(f>.69?Math.pow((f-.69)*3.226,2)*(12+3*sin(u*.16)):0);
  return [v(...station(u,h,w).slice(0,3)),new T.Color(0x537f50).multiplyScalar(r(.83,1.1)+.09*cos(u*.51+w))]
 },true);p.end();
 const q=painter(part(root,'Horizon'),'Dawn');
 for(let i=0;i<3;i++)q.grid(420,9,(a,f)=>{
  const t=a*tau,d=112+i*22+f*15;
  const h=8+5*i+4.25*sin(t*11+i)+2.8*sin(t*29-i)+1.41*cos(t*47)+.81*sin(t*62+2*i)+.59*cos(t*85);
  return [v(cos(t)*d,-3.3+f*h,sin(t)*d),new T.Color([0x477772,0x739596,0xa2b8b4][i]).multiplyScalar(r(.95,1.07))]
 });q.end();
 for(const [name,base,c] of [['ForestFloor',0,0x598553],['StonePlaza',-.071,0xc4c7c1],['Meadow',-.125,0x81a860]]){
  const g=painter(part(root,name),name);
  g.grid(60,18,(a,b)=>[v((a-.5)*200,base,b*100),new T.Color(c).multiplyScalar(r(.878,1.075))],true);
  g.grid(60,1,(a,b)=>[v((a-.5)*200,base-b*2,0),0x797973],true);g.end()
 }
 return root
}
