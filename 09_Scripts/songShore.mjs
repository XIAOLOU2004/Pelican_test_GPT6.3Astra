import * as T from '../vendor/three.module.js';
import {road,lakeLevel as L} from '../06_Scenes/path.js';
import {v,tau,seed,r,choose,part,blob,box,limb,painter} from './shapes.mjs';
const {sin,cos,abs,PI,sqrt}=Math;
const chalk=[0xd3cab6,0xaaa698,0xbbb6a6,0xc9c0ae,0xb7b2a5],block=()=>choose(chalk);
const clay=[0x4e5450,0x435154,0x4d5e60,0x536365];
const masonry=[0x9b9787,0x9b9686,0x7f806e,0x999789,0xb9b4a3];
export const crown=x=>.16+1.53*(1-(x/5.05)**2)**2;
// A garden canal meets the lake beneath a single masonry arch. The keystones
// and spandrels are laid on the same ellipse as the inner vault.
function crossing(root){
 const bridge=part(root,'StoneBridge'),a=painter(bridge,'Vault');
 function wall(x){return L+1.93*sqrt(Math.max(0,1-(x/3.22)**2))}
 for(const side of [-1,1]){
  a.grid(130,5,(u,t)=>{const x=10.1*u-5.05;return [v(x,T.MathUtils.lerp(wall(x),crown(x)-.09,t),1.17*side),t<.19?0x827f72:0xa9a795]});
  for(let j=0;j<33;j++){
   const shade=block();
   a.grid(3,2,(u,t)=>{
    const phi=(j+.018+.964*u)*PI/33;
    return [v((3.22+.34*t)*cos(phi),L+(1.93+.275*t)*sin(phi),1.193*side),shade];
   });
  }
  for(let k=-8;k<=8;k++){
   const x=k*.63,y=crown(x);
   const z=side*1.083,col=block();
   box(bridge,v(x,y+.303,z),.138,.664,.146,col);
   for(const w of [.032,.565,.632])box(bridge,v(x,y+w,z),.18,.053,.18,0xd4ccb8);
   blob(bridge,v(x,y+.728,z),.092,.114,.092,0xb2ad98);
   if(k===8)continue;
   const h=crown(x+.63),ang=Math.atan2(h-y,.63);
   for(let [b,w,d,tint] of [[.108,.164,.09,0xb8b3a4],[.514,.077,.104,0xe7dfc7],[.302,.043,.056,0x888a7c]]){
    box(bridge,v(x+.315,(y+h)*.5+b,z),.65/cos(ang),w,d,tint).rotation.z=ang
   }
   for(const j of [1,2,3])box(bridge,v(x+j*.1575,y+(h-y)*j/4+.32,z),.035,.31,.05,0xb6ae98)
  }
 }
 a.grid(65,6,(u,t)=>[v(3.22*cos(PI*u),L+1.93*sin(PI*u),t*2.36-1.18),0x585c58]);
 a.end();
 for(let k=-16;k<16;k++){
  const x=(k+.5)*.315;
  box(bridge,v(x,crown(x)-.087,0),.318,.172,2.47,block())
 }
 // Projecting joints and stone relief above the arch.
 for(const side of [-1,1]){
  box(bridge,v(0,1.48,side*1.225),.338,.25,.11,0xc7bdab);
  blob(bridge,v(0,1.48,side*1.29),.123,.105,.051,0x80745b)
 }
}
function quay(root){
 const q=part(root,'MarketQuay');
 for(const [l,h] of [[-22,-5.05],[5.05,35]]){
  const center=(l+h)/2,d=h-l;
  box(q,v(center,-.44,-7.5),d,1.13,17.26,0x908778);
  box(q,v(center,.12,-6.95),d,.078,16.3,0xc5b596);
  for(let j=0;j<4;j++){
   for(let x=l;x<h-.01;){
    const len=Math.min(r(.62,1.35),h-x);
    box(q,v(x+len/2,.058-.215*j,1.18),len-.008,.208,.25,j<2?block():choose(masonry));x+=len;
   }
  }
  for(let x=l+.08;x<h;x+=.95)box(q,v(x+.42,.164,1.085),.938,.044,.52,block());
  for(let x=l+.74;x<h-.5;x+=1.4){
   if(abs(x+9.7)<1.8||abs(x-15.6)<1.8||abs(x-6.7)<1.65)continue;
   for(let j=0;j<4;j++){
    const w=r(.16,.51);
    blob(q,v(x+r(-.52,.52),L+r(0,.12),r(1.3,1.65)),w*1.33,w*.86,w,choose(masonry),true)
   }
  }
 }
 for(let x of [-9.7,6.7,15.6,25]){
  for(let j=0;j<6;j++)box(q,v(x,.06-j*.133,1.45+j*.29),2.4,.16,.34,block());
  for(const d of [-1,1])for(let j=0;j<4;j++)box(q,v(x+1.23*d,.13-j*.188,1.54+j*.432),.194,.41,.44,0xaaa390);
 }
 // The two masonry banks turn in under the bridge.
 for(const side of [-1,1]){
  box(q,v(side*4.6,-.35,-7.48),1,1,17.22,0x868573);
  box(q,v(side*4.19,.166,-6.6),.19,.086,11.6,0xaba696)
 }
 box(q,v(0,-.45,-17),60,1.2,8,0x71704c)
}
function orchard(root){
 const tree=part(root,'FlowerTree'),trunk=0x554332;
 const mass=painter(tree,'Petals');
 for(let i=0;i<7;i++){
  let theta=i*2.4,dx=cos(theta),dz=sin(theta);
  let p=v(0,0,0),q=v(.22*dx,.96+r(-.13,.24),.21*dz),f=v(.55*dx,r(1.3,2.44),.59*dz);
  limb(tree,p,q,.088,.056,trunk);limb(tree,q,f,.059,.037,0x695040);
  for(let j=0;j<3;j++){
   const k=f.clone().add(v(dx*r(.14,.65)+r(-.25,.25),r(.14,.68),dz*r(.2,.75)+r(-.23,.23)));
   limb(tree,f,k,.038,.013,trunk,5);
   for(let l=0;l<4;l++){
    const a=k.clone().add(v(r(-.32,.32),r(-.16,.24),r(-.32,.32)));
    blob(tree,a,.342,.22,.298,choose([0x657732,0x718549,0x4a642e,0x486439]));
    for(let w=0;w<22;w++){
     let beta=r()*tau,s=r(.025,.068),t=r(-.69,1.44);
     const b=a.clone().add(v(.39*cos(beta)*cos(t),.31*sin(t),.39*sin(beta)*cos(t)));
     const petal=w<11?choose([0xffc2b1,0xf18a80,0xffe6d4,0xf7b6a8,0xe17673]):choose([0x93a557,0xb0ae45,0x62733d]);
     const tint=new T.Color(petal),p=r(0,tau),fw=r(.7,1.25);
     mass.grid(1,2,(u,m)=>{
      const xx=(u-.5)*s*(m===.5?1.46:.38),yy=(m-.5)*s*2.02;
      return [b.clone().add(v(xx*cos(p)-yy*sin(p),xx*sin(p)+yy*cos(p),yy*sin(beta)*fw)),tint.clone().multiplyScalar(.74+m*.48)]
     });
    }
   }
  }
 }
 mass.end()
}
function garden(root){
 const g=part(root,'Garden'),wood=0x84472c;
 // White garden wall with circular opening and overlapping tile coping.
 const p=painter(g,'RoundGate');
 for(let s of [-1,1]){
  p.grid(50,2,(u,t)=>{
   let x=(u-.5)*2.46,y=1.27+s*sqrt(Math.max(0,1.23**2-x*x));
   return [v(x,y+(1.27+1.27*s-y)*t,0),0xe1d8b9];
  });
  box(g,v(s*3.61,1.27,-.05),4.77,2.54,.1,0xe1d8b9);
  for(let j=0;j<2;j++){
   let x=s*(2.39+2.36*j);
   box(g,v(x,1.44,.028),1.36,1.14,.1,0x655240);
   for(let a=-4;a<=4;a++)for(let dir of [-1,1]){
    const off=a*.172;
    box(g,v(x+off*.73,1.44,.098+dir*.008),.024,1.31-abs(off)*1.31,.03,0xc9c09c).rotation.z=dir*.63;
   }
  }
 }
 p.end();
 for(let j=0;j<50;j++){
  const t=tau*(j+.5)/50;
  box(g,v(1.21*cos(t),1.27+1.21*sin(t),.031),.13,.152,.17,choose(clay)).rotation.z=t
 }
 box(g,v(0,2.55,.02),12.32,.12,.48,0x384849);
 for(let j=0;j<92;j++)limb(g,v(j*.133-6.05,2.61,-.21),v(j*.133-6.05,2.59,.27),.064,.066,choose(clay),6);
 for(let x of [-5.78,5.78]){
  box(g,v(x,1.32,.048),.198,2.64,.18,wood);
  for(let i=0;i<5;i++)blob(g,v(x+r(-.38,.38),r(.03,.5),r(.27,.63)),r(.21,.42),r(.27,.81),.26,choose(masonry),true)
 }
}
function skyline(root){
 const hill=painter(part(root,'NorthHill'),'StonePine');
 hill.grid(64,16,(u,t)=>{
  const a=u*tau,w=(1-t)*(.97+.052*sin(7*a));
  return [v(13*w*cos(a),-1.2+4.55*(1-(1-t)**2)+.216*cos(a*5)*w,6.8*w*sin(a)),t>.5?0x48694d:0x686953]
 },true);
 hill.end();
 const g=part(root,'NorthTower');
 // Distant silhouette only. A timber gallery and eaves on each octagonal storey.
 for(let k=0;k<7;k++){
  const y=k*1.79,sz=1.49-k*.098;
  limb(g,v(0,y,0),v(0,y+1.85,0),sz,sz-.06,0xc3a77e,8);
  for(let i=0;i<8;i++){
   const a=tau*(i+.5)/8,x=sin(a),z=cos(a);
   box(g,v(x*sz*.925,y+.87,z*sz*.925),sz*.31,.74,.045,0x493934).rotation.y=a;
   limb(g,v(sin(a-.393)*sz,y,cos(a-.393)*sz),v(sin(a-.393)*sz,y+1.49,cos(a-.393)*sz),.063,.05,0x894332,5);
  }
  for(let j=0;j<3;j++)limb(g,v(0,y+1.17+j*.107,0),v(0,y+1.29+j*.107,0),sz*(1.1+.146*j),sz*(1.16+.135*j),j===0?0x774535:0x4c3629,8);
  const roof=painter(g,'Eave');
  for(let i=0;i<8;i++)roof.grid(7,3,(u,w)=>{
   const a=tau*i/8,b=tau*(i+1)/8;
   const rad=sz*(1.64-(k===6?1.6:.64)*w),raise=.28*(2*u-1)**4*(1-w)**3;
   return [v(rad*(cos(a)*(1-u)+cos(b)*u),y+1.485+raise+(k===6?1.34:.42)*w,rad*(sin(a)*(1-u)+sin(b)*u)),0x324448]
  });
  roof.end()
 }
 limb(g,v(0,13.42,0),v(0,16.35,0),.13,.031,0x533e2e,8);
 for(let i=0;i<7;i++)blob(g,v(0,13.64+.263*i,0),.294-i*.031,.112,.294-i*.031,0x9d7242);
 // Low-poly, long-roofed houses for the second and third rows.
 const row=part(root,'Roofline');
 for(let j=0;j<7;j++){
  let x=5.6*j-16.8,h=r(2.3,4.9),z=r(-.94,.93);
  box(row,v(x,h*.5,z),5.5,h,4,choose([0xd7c8ab,0xb7b69c,0xcbc3ac,0xb4af90]));
  for(let s of [-1,1])box(row,v(x,h+.43,z+s*1.18),5.86,.195,2.59,choose(clay)).rotation.x=s*.398;
  box(row,v(x,h+.965,z),5.99,.14,.17,0x3f4744);
  for(let f=-2;f<=2;f++)box(row,v(x+f*.98,h-.96,z+2.014),.64,1.19,.071,0x675040)
 }
}
function track(root){
 const g=part(root,'ShorePath'),s=painter(g,'Trail');
 s.grid(95,12,(u,t)=>{
  const x=53+u*32,d=(t-.5)*3.46;
  const col=new T.Color(0xefd7aa).lerp(new T.Color(0xc4b483),Math.min(1,abs(d)*.48+.15*sin(5*x+d*4)));
  if(abs(d)>1.2)col.lerp(new T.Color(0x98a253),r(.1,.92));
  return [v(x,-Math.max(0,abs(d)-1.45)*.26,road(x)+d),col.multiplyScalar(r(.91,1.03))]
 },true);
 for(const side of [-1,1]){
  s.grid(90,3,(u,t)=>{const x=53+u*32;return [v(x,-.06-.9*t,road(x)+side*(1.62+t*.26)),0x796f5a]},side===1);
  for(let row=0;row<3;row++)for(let x=47.96;x<77;x+=.73){
   const cx=x+.365;
   box(g,v(cx,-.114-row*.248,road(cx)+side*(1.637+.066*row)),.724*Math.hypot(1,.01*(cx-10)),.243,.32,choose([0x998973,0xb6a894,0xc3b599,0xac9b83])).rotation.y=-Math.atan((cx-10)*.01);
  }
 }
 s.end();
 // A continuous top course over the extended embankment.
 for(let side of [-1,1])for(let j=0;j<52;j++){
  const x=25.95+.781*j;
  box(g,v(x,-.048,road(x)+side*1.619),.778*Math.hypot(1,.01*(x-10)),.113,.44,choose([0xbeb19b,0xb1a688,0xd3c6ac,0xc6b79a])).rotation.y=-Math.atan(.01*(x-10))
 }
 const flowers=part(root,'Wildflowers'),grass=painter(flowers,'Clump');
 for(let k=0;k<64;k++){
  let x=r(-.65,.65),z=r(-.11,.11),h=r(.055,.244);
  for(let j=0;j<6;j++){
   let dx=r(-.112,.112),dz=r(-.052,.052);
   grass.grid(1,2,(u,t)=>[v(x+dx*t*t+(u-.5)*.03*(1-.9*t),h*t,z+dz*t),t?choose([0x9bad42,0xc2cb64,0x738b39]):0x415d2f]);
  }
  if(k%4===0)blob(flowers,v(x,h*.91,z),.021,.021,.021,choose([0xffb937,0xfff9c0]),true)
 }
 grass.end()
}
export function buildSongShore(){
 seed(1206);const group=new T.Group();group.name='WestLakeLinan';
 crossing(group);quay(group);orchard(group);garden(group);skyline(group);track(group);
 return group;
}
