import * as T from '../vendor/three.module.js';
import {road} from '../06_Scenes/path.js';
import {v,tau,seed,r,choose,part,blob,box,limb,painter} from './shapes.mjs';
const {sin,cos,PI,abs,pow}=Math,C=c=>new T.Color(c);
const side=[-1,1],stones=[0x8f8975,0x62706c,0x767972,0x7f877c,0x9f9d88];
const color=(c,t)=>C(c).multiplyScalar(t);
function boardwalk(g,w,d){
 for(let s of side){
  const x=s*w*.43;
  box(g,v(x,-.232,0),.146,.233,d,0x54291c);
  for(let z of [-.44,0,.44]){
   const p=z*d;
   limb(g,v(x,-1.29,p),v(x,.126,p),.106,.086,0x533322,9);
   for(let i=0;i<5;i++)limb(g,v(x,.013+i*.018,p),v(x,.031+i*.018,p),.094,.094,i%2?0xcb9e61:0x946136,11);
   blob(g,v(x,.119,p),.087,.02,.087,0x845c31)
  }
 }
 const n=Math.round(d/.17);
 for(let i=0;i<n;i++){
  const z=(i+.5-n*.5)*d/n;
  box(g,v(0,-.084,z),w+r(-.036,.04),.148,d/n-.006,choose([0x98562d,0x996238,0x945738,0x8a4d2a,0xaf7648]));
  for(const s of side)box(g,v(.398*w*s,-.007,z),.017,.011,.017,0x45321c)
 }
}
// Translucent-beige paper simulated with a warm diffuse lining and raised bamboo ribs.
// Coordinates on the shallow cone double as the drawing surface of the lotus decoration.
function umbrella(g){
 const p=painter(g,'LotusInk'),dark=0x193b38,scarlet=0xba392d;
 const at=(x,y,h=0)=>{const d=Math.hypot(x,y);return v(x,y,.292*(1-d)+h+.003*sin(Math.atan2(y,x)*32)*d)};
 const polar=(a,d,h=0)=>at(d*cos(a),d*sin(a),h);
 p.grid(192,8,(u,vv)=>{
  const a=tau*u,d=.01+.99*vv;
  return [polar(a,d),color(0xffebbf,.912+.067*sin(a*32)+.074*d+.047*sin(81*d))]
 });
 for(const [t,w,c] of [[.962,.039,0x6d3523],[.946,.017,0xe39e32],[.914,.009,dark],[.101,.012,0xbc783a]]){
  p.grid(192,1,(u,t0)=>[polar(tau*u,t+t0*w,.005),c]);
 }
 for(let i=0;i<32;i++){
  const a=i*tau/32;
  p.grid(1,8,(u,t)=>[polar(a+.01*(u-.5),.034+t*.942,.007),0xbb8452]);
  limb(g,polar(a,.04,-.009),polar(a,1,-.012),.008,.004,0xc6934e,5);
  limb(g,v(0,0,-.206),polar(a,.523,-.009),.007,.005,0x80512b,5);
 }
 // Two faded flower heads and a cluster of blue-green leaves.
 for(const [x,y,d,ang] of [[-.403,.225,.287,.42],[.38,.369,.18,-.39],[-.071,-.373,.148,-1.67]]){
  p.grid(1,16,(u,t)=>[at(x-.133*t+.08*sin(t*PI)+.008*u,y-(y+.728)*t,.012),0x43654d]);
  for(let j=0;j<13;j++){
   const a=ang+sin(j*7.1)*1.36*(1-.042*j),h=d*(1.11+.21*cos(j*4.3));
   p.grid(5,8,(u,t)=>{
    const w=pow(sin(t*PI),.94)*(u-.5)*h*.46,q=.029+j*.0013;
    return [at(x+sin(a)*h*t+w*cos(a),y+cos(a)*h*t-w*sin(a),q),C(0xf5b89a).lerp(C(j%3?0xc32740:0xeb4c51),t*t*.99+abs(u-.5)*.43)]
   });
  }
 }
 for(const [x,y,w,h,b] of [[.438,-.233,.308,.214,.43],[-.476,-.121,.294,.144,-.21],[-.32,-.553,.275,.154,-.28],[.356,-.576,.189,.161,.12]]){
  const base=C(choose([0x245548,0x2a6961,0x316757,0x243e37]));
  p.grid(44,6,(u,t)=>{
   let a=u*5.79+b,rr=t*(1+.049*sin(a*9)),dx=cos(a)*w*rr,dy=sin(a)*h*rr;
   return [at(x+dx,y+dy+b*dx,.018),base.clone().lerp(C(0x88a77c),.43*t+.21*sin(u*PI*22))]
  })
 }
 // Small seal.
 p.grid(2,2,(u,t)=>[at(.681+u*.063,.23+.107*t,.031),scarlet]);
 for(const s of [0,1,2])p.grid(1,1,(u,t)=>[at(.69+.045*u,.252+s*.027+t*.007,.036),0xffd288]);
 p.end();
 limb(g,v(0,0,-.649),v(0,0,.396),.023,.03,0x805231,14);
 limb(g,v(0,0,.264),v(0,0,.304),.085,.086,dark,32);
 limb(g,v(0,0,.301),v(0,0,.349),.057,.044,0xb77323,24);
 blob(g,v(0,0,.373),.042,.051,.042,0x612d18)
}
function umbrellaBase(g){
 limb(g,v(0,-.1,0),v(0,1.642,0),.043,.032,0x865133,11);
 for(let s of [-1,1]){
  limb(g,v(.22*s,-.01,0),v(0,.366,0),.029,.021,0x734326,9);
  limb(g,v(0,-.01,.22*s),v(0,.366,0),.029,.021,0x734326,9)
 }
 for(let i=0;i<7;i++)limb(g,v(0,1.542+.017*i,0),v(0,1.559+.017*i,0),.062,.062,i%2?0xd8ac59:0x99612d,10)
}
function lotus(root){
 const leaf=part(root,'CupLeaf'),acc=painter(leaf,'Emerald');
 const uv=(a,t)=>{const d=t*(1+.043*cos(11*a))*.375;return v(.067+d*cos(a),.385+.111*t**1.65+(.059*sin(a*4)+.145*sin(a)+.016*cos(15*a))*t*t,d*sin(a))};
 acc.grid(44,5,(u,t)=>{
  let a=u*6.067;
  return [uv(a,t),C(0x185b46).lerp(C(0x9cbf4a),t*.51+.118*sin(a*19)+.041*sin(a*6))]
 },true);
 for(let i=0;i<17;i++){
  const a=6.067*(i+.5)/17;
  acc.grid(1,6,(f,t)=>[uv(a+(f-.5)*.021,.01+t*.951).add(v(0,.003,0)),t>.66?0x749838:0xabc253])
 }
 acc.end();limb(leaf,v(0,-.22,0),v(.067,.388,0),.011,.008,0x60833d,7);
 for(const [a,d,s] of [[1.65,.1,.024],[.28,.7,.012],[2.2,.43,.013]]){
  let j=uv(a,d);
  blob(leaf,j,s,s*.88,s,0xaaccb5,true);blob(leaf,j.add(v(-s*.23,s*.74,s*.34)),s*.468,s*.32,s*.412,0xffffff,true);
 }
 for(let closed of [false,true]){
  const blossom=part(root,closed?'PinkBud':'PinkLotus'),f=painter(blossom,'Petals'),h=closed?.875:.716;
  const tilt=closed?.087:-.045;
  f.grid(7,8,(u,t)=>[v(.01*cos(u*tau)+tilt*sin(t*PI),-.15+(h+.154)*t,.01*sin(u*tau)),color(0x518335,.83+.26*sin(u*tau))]);
  for(let j=0;j<(closed?9:24);j++){
   const a=j*2.4,o=closed?.096:1.025-.032*j,width=closed?.047:.071-.0011*j;
   const len=closed?.233:.221-.0024*j;
   f.grid(5,7,(u,t)=>{
    const w=2*u-1,fac=sin(PI*t),b=width*w*(.02+fac**.79);
    const d=.014+len*o*t+fac*(.049-w*w*.021);
    const y=h+len*t*(1.21-o*.796)+.042*w*w*fac;
    const c=C(closed&&j<3?0x82a532:0xffcfa3).lerp(C(0xffeff1),fac*.817).lerp(C(0xef2d68),t**1.95*.93+.18*w*w);
    return [v(d*cos(a)-b*sin(a),y,d*sin(a)+b*cos(a)),c];
   })
  }
  f.end();
  if(!closed){
   for(let j=0;j<19;j++){
    const a=j*2.399,d=.051;
    limb(blossom,v(.014*cos(a),h+.018,.014*sin(a)),v(d*cos(a),h+.094+.013*sin(j),d*sin(a)),.004,.007,0xfab727,4)
   }
   blob(blossom,v(0,h+.069,0),.041,.044,.042,0xf4c532)
  }
 }
}
function shore(root){
 let g=part(root,'GardenBank');
 box(g,v(0,-.513,-5.73),25.16,1.325,11.46,0x8c9680);
 for(let i=-14;i<=14;i++)for(let j=-3;j<3;j++){
  box(g,v(i*.867,.12,-2.495+j*.793),.863,.062,.785,choose([0xb2aa9a,0xb9b6a3,0xa8a993,0xbab5a6]))
 }
 for(let k=0;k<3;k++)for(let i=-14;i<=14;i++)box(g,v(i*.868,-.024-.28*k,0),.859,.27,.181,choose(stones));
 for(let i=-11;i<=11;i++){
  let a=r(.14,.416);
  blob(g,v(i*1.04,-.553,.17),a*1.45,a*.577,a*.746,choose(stones),true).rotation.y=i
 }
 const rim=part(root,'Flagstones');
 for(let s of side)for(let j=0;j<3;j++)for(let x=110.428;x<130;x+=.657){
  box(rim,v(x,-.118-.248*j,road(x)+s*(1.63+.067*j)),.65*Math.hypot(1,.01*(x-10)),.24,.339,choose(stones)).rotation.y=-Math.atan((x-10)*.01)
 }
 for(let s of side)for(let x=110.181;x<130;x+=.661)box(rim,v(x,-.046,road(x)+s*1.613),.658*Math.hypot(1,.01*(x-10)),.107,.45,choose(stones)).rotation.y=-Math.atan((x-10)*.01);
 const crag=part(root,'Moss'),fern=painter(crag,'Sedge');
 for(let j=0;j<13;j++){
  let u=r(.078,.27),x=r(-.8,.8),z=r(-.47,.47);
  blob(crag,v(x,-.02,z),1.64*u,.83*u,.81*u,choose(stones),true).rotation.y=j;
  blob(crag,v(x,.51*u,z),1.19*u,.35*u,.592*u,choose([0x6c942d,0x4f762d,0x5e8a47]),true)
 }
 for(let j=0;j<54;j++){
  const h=r(.26,.61),x=r(-.84,.84),z=r(-.26,.26),dx=r(-.36,.28),dz=r(-.12,.19);
  fern.grid(1,4,(u,t)=>[v(x+t*t*dx+(u-.5)*.042*(1-t),-.08+h*t-.12*t**3,z+t*dz),C(0x345b34).lerp(C(0xb5c75b),t)]);
 }
 fern.end();
}
export function buildMingShore(){
 seed(1604);const root=new T.Group();root.name='LotusPonds';
 shore(root);boardwalk(part(root,'Landing'),2.46,4.84);umbrella(part(root,'InkParasol'));umbrellaBase(part(root,'ParasolBase'));lotus(root);
 return root
}
