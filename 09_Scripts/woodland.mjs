import * as T from '../vendor/three.module.js';
import {part,painter,v,limb,seed,choose,r,tau} from './shapes.mjs';
const {sin,cos,pow,sqrt,max,PI}=Math;
const C=x=>new T.Color(x);
function tree(g,style,lod){
 const bark=painter(g,'Bark'),green=painter(g,'Green'),leaves=painter(g,'Leaves');
 const dir=(a,y,d)=>v(d*cos(a),y,d*sin(a));
 const olive=style===0?[0x284b32,0x577636,0x91a53b,0xc1be4a]:
  style===1?[0x184332,0x27694c,0x759438,0xabb946]:[0x294337,0x4f743f,0x93a33b,0xe3aa33];
 function branch(a,b,start,end){
  const delta=b.clone().sub(a),n=delta.clone().normalize(),s=n.clone().cross(v(0,0,1)).normalize(),t=n.clone().cross(s);
  bark.grid(lod?5:9,2,(u,q)=>{
   const angle=tau*u,rad=(start+(end-start)*q)*(1+.083*sin(3*angle));
   const x=a.clone().addScaledVector(delta,q).addScaledVector(s,rad*cos(angle)).addScaledVector(t,rad*sin(angle));
   return [x,C(0x574134).lerp(C(0xa68b60),.46+.237*sin(angle*4+q*1.2)+r(-.19,.14))]
  });
 }
 const top=v(.17,3.43,.09);
 branch(v(0,-.16,0),v(.051,1.51,-.035),.265,.174);
 branch(v(.051,1.45,-.035),top,.189,.106);
 if(!lod)for(let k=0;k<7;k++)branch(dir(k*.89,-.026,r(.352,.647)),v(.01,.455,0),.071,.099);
 const pom=(a,h)=>dir(a,sin(h),cos(h));
 function crown(loc,scale,lum){
  const d=r(0,9),width=r(.973,1.275)*scale,height=r(.665,.977)*scale;
  const sample=(a,h)=>{
   let n=pom(a,h);
   const R=(1+.128*sin(a*5+3*h+d)*cos(h)+.115*cos(h*4+d)+.137*cos(8*a-h*9)*cos(h));
   const pos=v(n.x*R*width,n.y*height*R,n.z*R*scale).add(loc);
   return [pos,n]
  };
  const base=C(choose(olive.slice(0,2))).lerp(C(olive[2]),r(.018,.187)).multiplyScalar(lum);
  const high=C(olive[2]).lerp(C(olive[3]),r(.05,.49)).multiplyScalar(lum);
  green.grid(lod?9:14,lod?5:8,(u,t)=>{
   const a=tau*u,h=PI*(t-.5),[p,n]=sample(a,h);
   const shade=max(0,n.y*.73+.13*n.z+.21);
   const color=base.clone().lerp(high,shade*.817).multiplyScalar(r(.685,1.145));
   return [p.lerp(loc,.09),color]
  },true);
  // Foliage at the perimeter consists of overlapping, individually tilted sprays.
  const steps=lod?37:113;
  for(let k=0;k<steps;k++){
   const a=k*2.3999+d,h=Math.asin(r(-.82,1)),[pos,n]=sample(a,h);
   const hue=base.clone().lerp(high,max(0,n.y*.672+.314+r(-.18,.21))).multiplyScalar(r(.783,1.305));
   for(let j=0;j<(lod?2:4);j++){
    const axis=pom(a+j*1.629,r(-.51,1.05)),w=scale*r(.066,.126)*(lod?1.14:1.14);
    const p=pos.clone().addScaledVector(n,r(-.081,.079)*scale),ac=p.clone().addScaledVector(axis,2.52*w);
    const side=axis.clone().cross(v(.2,.93,-.2)).normalize();
    const m=p.clone().lerp(ac,.47).addScaledVector(n,.43*w);
    const b=leaves.point(p,hue.clone().multiplyScalar(.674));
    leaves.point(m.clone().addScaledVector(side,w*.735),hue);
    leaves.point(ac,hue.clone().multiplyScalar(1.21));
    leaves.point(m.clone().addScaledVector(side,-w*.735),hue);
    leaves.I.push(b,b+1,b+2,b,b+2,b+3);
   }
  }
 }
 const n=lod?9:14;
 for(let i=0;i<n;i++){
  const q=i/(n-1),a=i*2.3999+.58*style,reach=(1-q*.578)*r(1.91,2.98);
  const begin=v(.095,2.14+q*1.229,.06),fork=dir(a,3.36+2.54*q,reach*.62);
  const end=dir(a+.081,3.875+q*3.302+r(-.33,.371),reach);
  branch(begin,fork,.122-q*.046,.07);branch(fork,end,.078,.023);
  crown(end,r(1.013,1.327)*(lod?1.14:1),.78+q*.381);
  if(!lod){
   const side=dir(a-.556,3.375+q*3.24+r(0,.52),reach*.903);
   branch(fork,side,.048,.018);crown(side,r(.69,.954),.765+q*.344);
  }
 }
 crown(v(.18,6.864,0),1.456,1.092);bark.end();green.end();leaves.end()
}
export function buildWoodland(){
 seed(144081);
 const root=new T.Group();root.name='JiangnanWood';
 for(let j=0;j<3;j++)tree(part(root,['Camphor','Laurel','Tallow'][j]),j,false);
 for(let j=0;j<3;j++)tree(part(root,['WoodA','WoodB','WoodC'][j]),j,true);
 return root
}
