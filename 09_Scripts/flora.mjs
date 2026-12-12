import * as T from '../vendor/three.module.js';
import {v,tau,r,seed,choose,part,blob,limb,painter} from './shapes.mjs';
const cos=Math.cos,sin=Math.sin,C=h=>new T.Color(h);
function willow(g){
 const branches=[v(0,-.22,0),v(.13,.82,-.07),v(.31,1.63,-.13),v(.22,2.41,0),v(-.12,3.19,.06),v(-.27,3.64,.08)];
 const bark=0x58452c;
 for(let i=1;i<branches.length;i++){
  limb(g,branches[i-1],branches[i],.241-.028*i,.212-.028*i,bark,10);
  let rad=.221-.028*i;blob(g,branches[i],rad,rad,rad,bark)
 }
 for(let i=0;i<6;i++)limb(g,v(.06,.63,0),v(.46*cos(i),-.07,.5*sin(i)),.128,.046,bark);
 const veins=painter(g,'Boughs'),leaves=painter(g,'Leaves');
 for(let i=0;i<15;i++){
  const a=i*2.399,rad=r(1.34,2.61),h=r(3.22,4.54)+(2.2-rad)*.8;
  const origin=branches[2+i%4],end=v(rad*cos(a),h,rad*sin(a)),mid=origin.clone().lerp(end,.56).add(v(.29*cos(a),.24,.29*sin(a)));
  limb(g,origin,mid,.112-i%4*.012,.062,bark);
  limb(g,mid,end,.064,.024,0x6e5833);
  for(let k=0;k<11;k++){
   const b=a+r(-1.5,1.5),len=r(.34,1.15),start=mid.clone().lerp(end,r(.19,1));
   const drop=r(.8,2.92)*(i%3?.98:.72);
   const f=t=>{const p=start.clone().add(v(cos(b)*len*Math.sin(t*1.95)+.13*t*t, .37*sin(t*4)-drop*t*t, sin(b)*len*Math.sin(t*2)));
    if(p.y<3.5){p.x*=.56+.44*(p.y/3.5);p.z*=.56+.44*(p.y/3.5)}
    return p
   };
   const tone=C(choose([0xa3b638,0x79a336,0x9cb436,0xb9bd46,0x658d32,0x83a435]));
   veins.grid(1,9,(u,t)=>[f(t).add(v(u*.012*(1-.82*t),0,0)),0x7b822b]);
   for(let l=0;l<26;l++){
    const t=(l+r())/26,base=f(t),rot=l*2.4+b,ll=r(.114,.264),s=ll*r(.079,.123);
    const dx=cos(rot)*ll*.62,dz=sin(rot)*ll*.62;
    const tint=tone.clone().multiplyScalar(r(.72,1.34)*(1.13-.42*t));
    const id=leaves.point(base,tint);
    leaves.point(base.clone().add(v(dx*.54+s*sin(rot),-ll*.32,dz*.54-s*cos(rot))),tint);
    leaves.point(base.clone().add(v(dx,-ll,dz)),tint.clone().multiplyScalar(1.22));
    leaves.point(base.clone().add(v(dx*.54-s*sin(rot),-ll*.32,dz*.54+s*cos(rot))),tint);
    leaves.I.push(id,id+1,id+2,id,id+2,id+3)
   }
  }
 }
 veins.end();leaves.end()
}
function pine(g){
 const bark=0x503727;
 limb(g,v(0,-.6,0),v(.12,2.02,0),.213,.132,bark);
 limb(g,v(.12,1.97,0),v(-.19,3.12,.1),.14,.083,bark);
 limb(g,v(-.19,3.12,.1),v(.14,4.39,0),.093,.046,bark);
 for(let i=0;i<10;i++){
  const a=i*2.4,d=(9-i)*.149+.14,pt=v(cos(a)*d,2.1+i*.267,sin(a)*d);
  limb(g,v(0,pt.y-.58,0),pt,.078,.043,bark,5);
  for(let j=0;j<5;j++){
   let o=blob(g,pt.clone().add(v(r(-.37,.37),r(.05,.32),r(-.4,.4))),r(.44,.91),r(.25,.58),r(.46,.95),choose([0x264739,0x3a5c34,0x254e3d,0x496638,0x507438]),true);
   o.rotation.y=r()*tau;
  }
 }
}
function lotus(g,flower){
 const p=painter(g,'Blades');
 if(!flower){
  p.grid(32,4,(u,w)=>{
   let a=u*6.12,radius=.31*(.012+w)*(1+.042*sin(8*a));
   let tint=C(0x417f47).lerp(C(0x9bba45),w*.57+.095*sin(a*16));
   return [v(radius*cos(a),.016+w*w*(.043+.022*sin(a*5))+.07*w*sin(a),radius*sin(a)),tint]
  });p.end();return
 }
 const y=.53;
 limb(g,v(0,-.13,0),v(0,y-.04,0),.009,.006,0x5b8739,6);
 for(let j=0;j<18;j++){
  const a=j*2.4,len=.18-(j%6)*.005,op=.88-.29*Math.floor(j/6),width=.056-j*.0008;
  p.grid(4,6,(u,t)=>{
   const w=(u-.5)*2,spread=.009+len*op*Math.pow(t,.88)+.024*sin(t*Math.PI)-.009*w*w;
   const h=y-.055+len*t*(1.19-op*.65)+.027*w*w*sin(t*Math.PI);
   let b=width*w*(.012+Math.pow(sin(t*Math.PI),.83));
   const col=C(0xffdcbe).lerp(C(0xfdf0df),sin(Math.PI*t)).lerp(C(0xec4474),Math.pow(t,2.35)*.92+w*w*.04);
   return [v(cos(a)*spread-b*sin(a),h,sin(a)*spread+b*cos(a)),col]
  })
 }
 p.end();blob(g,v(0,y+.011,0),.04,.03,.04,0xf9b926)
}
function thicket(g,far=false){
 // Alternate shoots fill the middle and the low spreading skirt of the shrub.
 // One double-sided, vertex-coloured mesh contains the wood and all the foliage.
 const p=painter(g,'ThicketSprays'),up=v(0,1,0);
 const radial=(a,d,h)=>v(cos(a)*d,h,sin(a)*d);
 function twig(start,end,root,tip,n){
  const axis=end.clone().sub(start).normalize();
  const side=axis.clone().cross(up).normalize(),other=axis.clone().cross(side);
  let k;
  for(let j=0;j<n;j++){
   const a=tau*j/n,b=side.clone().multiplyScalar(cos(a)).addScaledVector(other,sin(a));
   const id=p.point(start.clone().addScaledVector(b,root),0x493b20);
   if(!j)k=id;
   p.point(end.clone().addScaledVector(b,tip),0x766132);
   const next=k+(j+1)%n*2;
   p.I.push(id,next,id+1,id+1,next,next+1);
  }
 }
 function leaf(at,angle,len,slope,tint,fold){
  const axis=radial(angle,cos(slope),sin(slope));
  const side=radial(angle+tau/4,1,0).applyAxisAngle(axis,r(-.78,.78));
  const normal=side.clone().cross(axis);
  const w=len*r(.201,.323),bend=len*r(.041,.148),curl=r(-.16,.16)*len;
  function pt(t,u,lift,tone){
   const pos=at.clone().addScaledVector(axis,t*len)
    .addScaledVector(side,w*u+curl*t*t)
    .addScaledVector(normal,lift*bend);
   return p.point(pos,tint.clone().multiplyScalar(tone));
  }
  // The two shoulders lie on different planes; the tip bends with the shoot.
  if(far){
   const a=pt(0,0,0,.62),b=pt(.47,-1.12,.73,.83),d=pt(1,0,-.34,1.34),c=pt(.53,1.12,.53,.93);
   p.I.push(a,b,c,b,d,c);return
  }
  const a=pt(0,0,0,.52),b=pt(.31,-.91,.61,.88),c=pt(.68,-.76,.28,1.12);
  const d=pt(1,0,-.34,1.43),e=pt(.68,.76,.28,.97),f=pt(.31,.91,.61,.77);
  if(fold){
   const m=pt(.48,0,1.28,1.3);
   p.I.push(a,b,m,b,c,m,c,d,m,d,e,m,e,f,m,f,a,m);
  }else p.I.push(a,b,f,f,b,e,b,c,e,e,c,d);
 }
 for(let i=0;i<(far?11:16);i++){
  const a=i*2.39996+r(-.16,.16),outer=i%3!==0;
  const d=outer?r(.66,.86):r(.19,.5),h=outer?r(.44,.63):r(.63,.83);
  const root=radial(a,.135,-.074),bend=radial(a+r(-.27,.27),d*.42,h*.35);
  const fork=radial(a,d*.81,h*.65);
  twig(root,bend,.026,.019,5);twig(bend,fork,.019,.012,4);
  const base=C(choose([0x5a7a30,0x506f31,0x658539,0x436338,0x688737]));
  for(let j=0;j<5;j++){
   const b=a+(j-2)*.65+r(-.18,.18),low=j===0||j===4;
   const start=bend.clone().lerp(fork,low ? r(0,.37) : r(.63,1));
   const tip=radial(a,d*(low ? .84 : 1),h*(low ? r(.28,.63) : r(.83,1.09)))
    .add(radial(b,low ? .27 : .214,0));
   twig(start,tip,.011,.0038,3);
   const warm=C(choose([0x89aa41,0xaabe43,0x94ae42,0x739937]));
   const leafPhase=b+r(-.5,.5);
   const count=far?7:12;
   for(let l=0;l<count;l++){
    const t=(l+r(.11,1))/count,at=start.clone().lerp(tip,t);
    const az=leafPhase+l*2.39996+r(-.19,.19);
    const slope=r(-.43,.46)+.44*t+(low ? -.25 : .08);
    const sun=Math.min(1,.55*at.y+.32*t+.18*Math.hypot(at.x,at.z));
    const tint=base.clone().lerp(warm,sun*sun)
     .multiplyScalar((.45+.77*sun)*r(.77,1.16));
    leaf(at,az,r(.183,.267)*(far?1.86:1)*(1-.26*t*t),slope,tint,l%4===3);
   }
  }
 }
 // Match the existing placement envelope so this near-field replacement
 // never pushes foliage into the path or lifts the roots off the ground.
 const geom=p.end().geometry;geom.computeBoundingBox();
 const bounds=geom.boundingBox,sz=bounds.getSize(v());
 geom.translate(-bounds.min.x,-bounds.min.y,-bounds.min.z);
 geom.scale(2.259/sz.x,1.013/sz.y,2.315/sz.z);
 geom.translate(-1.026,-.052,-1.157);
}
export function buildFlora(){
 seed(5);
 const group=new T.Group();willow(part(group,'Willow'));pine(part(group,'Pine'));thicket(part(group,'Thicket'));
 lotus(part(group,'Pad'),false);lotus(part(group,'Bloom'),true);thicket(part(group,'Grove'),true);
 return group
}
