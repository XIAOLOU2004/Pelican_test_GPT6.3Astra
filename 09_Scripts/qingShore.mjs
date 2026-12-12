import * as T from '../vendor/three.module.js';
import {road} from '../06_Scenes/path.js';
import {v,tau,seed,r,choose,part,put,blob,box,limb,painter} from './shapes.mjs';
const {sin,cos,abs,sqrt,PI,atan2}=Math;
const C=h=>new T.Color(h),sides=[-1,1],rock=[0x596462,0x817c6a,0x736f67,0x968873];
const brass=0xcd8034,gold=0xffc961,ink=0x221b29,cinnabar=0x902019,jade=0x206052,bark=0x5d351d;
const glow=(color,emissive,f=.9)=>new T.MeshStandardMaterial({color,emissive,emissiveIntensity:f,side:T.DoubleSide});
const flame=glow(0xffbc31,0xff941d),lamp=glow(0xfd4813,0xff2704,.68),pale=glow(0xffdc8a,0xffc855);
const line=(g,a,b,w,c,k=7)=>limb(g,a,b,w,w,c,k);
function lathe(g,profile,tint,n=32,p=v()){
 return put(g,new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),n),tint,p)
}
function ring(g,y,w,h,c,n=36){
 return put(g,new T.TorusGeometry(w,h,6,n),c,v(0,y,0)).rotateX(PI/2)
}
function base(g){
 const blue=0x759197,white=0xb3beb2,dusk=0x47666d;
 // Total height above the surface 2.32 m. Five windows at 72 degree intervals.
 lathe(g,[[.449,-.187],[.521,-.041],[.552,.026],[.552,.087],[.456,.131],[.401,.153],[.321,.244],[.234,.31]],blue,40);
 ring(g,.138,.422,.018,white);
 lathe(g,[[.254,.239],[.42,.297],[.429,.351],[.38,.379],[.295,.403]],white,40);
 ring(g,.313,.424,.016,dusk);
 const tile=painter(g,'HollowBall'),radius=.46,centre=.733;
 // Five tangent charts on the sphere. Each one has a real circular aperture.
 for(let i=0;i<5;i++){
  const axis=tau*i/5;
  const equator=(a,t)=>v(radius*cos(t)*sin(axis+a),centre+radius*sin(t),radius*cos(t)*cos(axis+a));
  for(let f=0;f<4;f++){
   tile.grid(12,7,(u,w)=>{
    const theta=PI*(f*.5-.25+u*.5),a=cos(theta),b=sin(theta);
    const d=.262+(.5*PI/Math.max(abs(a)*2.5,abs(b))-.262)*w;
    let alpha=a*d,phi=b*d;
    const tint=C(blue).lerp(C(white),.39+.16*sin(theta*7)*cos(w*tau)+.19*phi);
    return [equator(alpha,phi),tint]
   },true)
  }
  const tor=(d,w,offset,col)=>{
   const p=v(sin(axis)*offset,centre,cos(axis)*offset);
   const m=put(g,new T.TorusGeometry(d,w,7,28),col,p);m.rotation.y=axis;
  };
  tor(.137,.018,.44,white);tor(.116,.011,.43,dusk);
  const disc=put(g,new T.CircleGeometry(.129,32),pale,v(.412*sin(axis),centre,.412*cos(axis)));
  disc.rotation.y=axis;
  for(const s of sides){
   const ang=axis+s*.417;
   const o=blob(g,v(.461*sin(ang),centre,.461*cos(ang)),.027,.059,.021,white,true);
   o.rotation.y=ang
  }
 }
 tile.end();
 lathe(g,[[.224,1.096],[.306,1.122],[.289,1.184],[.174,1.209],[.174,1.312],[.227,1.339],[.216,1.398],[.358,1.449],[.417,1.493],[.411,1.537],[.343,1.544],[.247,1.598],[.144,1.631]],white,40);
 for(const [y,w] of [[1.151,.302],[1.318,.209],[1.426,.297],[1.521,.409],[1.558,.337]])ring(g,y,w,.016,dusk);
 for(let j=0;j<15;j++){
  const a=j*tau/15;
  const m=blob(g,v(.307*sin(a),1.403,.307*cos(a)),.054,.134,.06,blue);
  m.rotation.order='YXZ';m.rotation.set(.91,a,0)
 }
 // Slender double gourd and lotus pedestal.
 lathe(g,[[.146,1.612],[.204,1.664],[.172,1.713],[.117,1.741],[.164,1.81],[.171,1.922],[.107,1.994],[.069,2.036],[.109,2.106],[.11,2.174],[.051,2.232],[.036,2.296],[.0,2.32]],white,32);
 ring(g,1.713,.164,.016,dusk);ring(g,2.025,.081,.012,blue)
}
function lantern(g){
 // Fluted red silk and applied gold foil on an elliptical bamboo frame.
 const panel=painter(g,'Silk'),red=0x991808;
 const radial=(a,t,d=0)=>{
  const R=.29+.287*Math.pow(Math.max(0,sin(t*PI)),.61)+.008*cos(24*a)+d;
  return v(R*sin(a),(t-.5)*1.353,R*cos(a))
 };
 panel.grid(120,21,(u,t)=>[radial(u*tau,t),C(0xff1500).lerp(C(0xffac19),.15+.404*Math.pow(sin(t*PI),3)).multiplyScalar(.736+.233*cos(u*24*tau))]);
 const silk=panel.end();silk.material=glow(0xffffff,0xb71100,.688);
 const trim=painter(g,'GoldFiligree');
 for(let j=0;j<24;j++){
  const a=j*tau/24;
  trim.grid(1,18,(u,w)=>[radial(a+.013*(u-.46),w,.005),0xaf2905]);
  for(const s of sides)trim.grid(12,1,(u,t)=>[radial(a+u*tau/24,.5+s*(.319+.029*Math.abs(u-.5)*2+.01*t),.009),0xffd36b])
 }
 for(const s of sides){
  for(const w of [.294,.378,.419])trim.grid(96,1,(u,t)=>[radial(u*tau,.5+s*(w+.013*t),.011),w===.378?0xffebad:0xffb32a]);
  for(let i=0;i<3;i++)ring(g,s*(.681+.037*i),.293-i*.03,.028,[ink,brass,ink][i]);
  line(g,v(0,s*.655,0),v(0,s*.77,0),.247,cinnabar,24);
  ring(g,s*.787,.129,.022,brass)
 }
 // Round seal with an openwork prunus branch on both sides.
 for(const s of [0,PI]){
  const mount=(x,y,off)=>radial(s+x*1.73,.5+y/1.354,off);
  for(const d of [.321,.354])trim.grid(96,1,(u,t)=>[mount((d+.011*t)*cos(tau*u),(d+.011*t)*sin(tau*u),.012),gold]);
  for(const [x,y,z,b] of [[-.253,-.208,.064,.181],[-.164,-.1,.219,-.033],[-.067,.019,-.17,.18],[.064,.181,.146,.199]]){
   trim.grid(1,18,(u,t)=>[mount(x+(z-x)*t+.026*sin(t*7)+(u-.5)*(.021-.013*t),y+(b-y)*t,.014),0x461221])
  }
  for(const [x,y,d] of [[-.151,.16,.09],[.063,.15,.101],[.184,-.049,.083],[-.108,-.075,.061],[.033,-.152,.062],[.152,.186,.037]]){
   for(let j=0;j<5;j++){
    const a=j*tau/5+.52;
    trim.grid(4,6,(u,t)=>{
     const b=(u-.5)*d*.735*sin(t*PI)**.46;
     return [mount(x+cos(a)*t*d-b*sin(a),y+sin(a)*t*d+b*cos(a),.019),C(0xe8a524).lerp(C(0xffefaf),t)]
    })
   }
   trim.grid(16,1,(u,t)=>[mount(x+cos(u*tau)*d*.245*t,y+sin(u*tau)*d*.245*t,.022),0xfc5512])
  }
 }
 const filigree=trim.end();filigree.material=glow(0xffeac7,0x642609,.49);
 line(g,v(0,.77,0),v(0,1.124,0),.021,gold);
 line(g,v(0,-.779,0),v(0,-1,0),.025,brass);
 blob(g,v(0,-.92,0),.058,.094,.058,jade);
 for(let i=0;i<31;i++){
  const a=i*2.4;
  limb(g,v(.036*cos(a),-1,.036*sin(a)),v(.092*cos(a)+.05,-1.53+r(-.046,.04),.072*sin(a)),.008,.011,i%5?red:gold,4)
 }
 ring(g,-1,.044,.017,brass)
}
function jetty(root){
 const g=part(root,'Quay');
 for(let k=0;k<24;k++)box(g,v(0,-.18,-2.275+.199*k),2.646,.141,.19,choose([0x88502f,0x9d6143,0xa26c46,0x7a421e]));
 for(let s of sides){
  box(g,v(s*.976,-.354,0),.161,.234,4.9,bark);
  for(let i of [-2,0,2]){
   const q=s*1.16;
   line(g,v(q,-1.26,i),v(q,.16,i),.081,bark,10);
   for(let j=0;j<4;j++)line(g,v(q,.022*j,i),v(q,.02+.022*j,i),.087,brass,10);
   blob(g,v(q,.147,i),.092,.039,.091,0x916541)
  }
 }
 const arch=part(root,'LampStand');
 for(const s of sides){
  const x=s*1.077;
  line(arch,v(x,-.144,0),v(x,3.058,0),.06,0x693523,12);
  line(arch,v(x,2.217,0),v(.519*s,2.863,0),.035,cinnabar);
  for(const y of [.21,.282,1.65,2.33,2.822,2.996])line(arch,v(x,y,0),v(x,y+.031,0),.067,gold);
  blob(arch,v(x,3.102,0),.078,.139,.078,brass)
 }
 box(arch,v(0,2.882,0),2.496,.101,.099,0x8f2819);
 box(arch,v(0,2.93,.002),2.537,.017,.108,brass);
 const marker=part(root,'PathLamp');
 line(marker,v(0,-.095,0),v(0,.467,0),.055,0x372029);
 box(marker,v(0,.482,0),.267,.072,.267,ink);
 box(marker,v(0,.689,0),.208,.347,.208,flame);
 for(let x of sides)for(let z of sides)box(marker,v(.109*x,.694,.109*z),.018,.351,.018,0x6a3714);
 box(marker,v(0,.874,0),.259,.051,.259,brass);
 limb(marker,v(0,.897,0),v(0,1.046,0),.238,.028,ink,4).rotation.y=PI/4;
 blob(marker,v(0,1.052,0),.031,.051,.031,gold)
}
function bank(root){
 const g=part(root,'Shoal'),a=painter(g,'GardenIsland');
 a.grid(96,12,(u,t)=>{
  const q=u*tau,w=1-t;
  const d=w*(1+.042*sin(q*8)+.061*sin(q*5));
  const y=-.97+1.202*Math.min(1,4.43*t)+.074*cos(q*6)*d;
  return [v(9.1*cos(q)*d,y,4.89*sin(q)*d),y<.02?0x6c716c:0x3f653a]
 },true);a.end();
 for(let i=0;i<138;i++){
  let t=i*2.4,p=r(.17,.603),d=r(.847,.99);
  blob(g,v(9.03*d*cos(t),r(-.628,-.091),4.91*d*sin(t)),1.57*p,p*.892,p,choose(rock),true)
 }
 const rim=part(root,'Masonry'),walk=part(root,'MoonPath'),p=painter(walk,'Rise');
 p.grid(154,12,(u,t)=>{
  const x=128+u*45,d=(t-.5)*3.46;
  return [v(x,-Math.max(0,abs(d)-1.45)*.26,road(x)+d),C(0xe8d8b4).lerp(C(0xabaab0),Math.min(1,abs(d)*.56)).multiplyScalar(r(.86,1.041))]
 },true);
 for(let s of sides){
  p.grid(155,3,(u,t)=>{const x=128+u*45;return [v(x,-.06-t,road(x)+s*(1.62+t*.26)),0x464c52]},s===1);
  for(let j=0;j<4;j++)for(let x=117.702;x<167;x+=.657)
   box(rim,v(x,-.097-j*.228,road(x)+s*(1.633+j*.056)),.656*Math.hypot(1,.01*(x-10)),.227,.32,choose(rock)).rotation.y=-Math.atan(.01*(x-10));
  for(let x=118.059;x<167;x+=.661)box(rim,v(x,-.048,road(x)+s*1.61),.659*Math.hypot(1,.01*(x-10)),.1,.45,0xb6aa92).rotation.y=-Math.atan(.01*(x-10))
 }
 p.end()
}
export function buildQingShore(){
 seed(1741);const root=new T.Group();root.name='CandlelitLake';
 base(part(root,'StonePagoda'));lantern(part(root,'PalaceLantern'));jetty(root);bank(root);
 return root
}
