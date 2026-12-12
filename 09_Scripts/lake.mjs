import * as T from '../vendor/three.module.js';
import {road,lakeLevel as L} from '../06_Scenes/path.js';
import {v,tau,seed,r,choose,part,blob,box,limb,painter} from './shapes.mjs';
const sin=Math.sin,cos=Math.cos,C=h=>new T.Color(h);
export function buildLake(){
 seed(125);
 const root=new T.Group(),shore=part(root,'Causeway'),hills=part(root,'Hills'),pier=part(root,'Dock'),isle=part(root,'Island'),detail=part(root,'Meadow');
 const strip=painter(shore,'Path',false);
 const stone=[0x998973,0xb6a894,0xc3b599,0xac9b83,0xc8b399];
 // Gentle crown, irregular sandy shoulders and stone facing.
 strip.grid(190,22,(u,w)=>{
  const x=-29+u*82,z=(w-.5)*3.46,k=Math.abs(z);
  const y=k>1.45?-(k-1.45)*.26:0;
  const col=C(0xefd7aa).lerp(C(0xc4b483),Math.min(1,k*.48+.15*sin(5*x+z*4)));
  if(k>1.2)col.lerp(C(0x98a253),r(.1,.92));
  return [v(x,y,road(x)+z),col.multiplyScalar(r(.91,1.03))];
 },true);
 strip.end();
 const weeds=painter(detail,'Grass');
 for(let side of [-1,1]){
  const face=painter(shore,'Bank');
  face.grid(164,2,(u,w)=>{let x=-29+u*82;return [v(x,-.06-w*.95,road(x)+side*(1.62+w*.26)),0x726c57]},side===1);face.end();
  for(let row=0;row<3;row++){
   let x=-26+r();
   while(x<48){
    const wide=r(.45,1.17),cx=x+wide/2;
    const brick=box(shore,v(cx,-.116-.25*row+r(-.022,.022),road(cx)+side*(1.641+row*.067)),wide-.008,r(.21,.265),r(.26,.34),choose(stone));
    brick.rotation.set(r(-.05,.05),-Math.atan((cx-10)*.01),r(-.032,.032));x+=wide;
   }
  }
  for(let i=0;i<315;i++){
   const x=r(-12,37),t=r(.06,.35);
   blob(shore,v(x,L+r(-.09,.04),road(x)+side*r(1.8,2.15)),t*1.6,t*.58,t,choose([0x656547,0x887b5c,0x515b3e,0x7e745c]),true).rotation.y=r()*tau;
  }
  for(let i=0;i<750;i++){
   const x=r(-7,30),z=road(x)+side*r(1.28,1.61);
   const tuft=r(.06,.31);
   for(let j=0;j<6;j++){
    const x0=x+r(-.09,.09),z0=z+r(-.09,.09),dy=r(.38,1.15)*tuft;
    weeds.grid(1,1,(u,w)=>[v(x0+u*.018*(1-w*.9)+(j-3)*w*.037,dy*w-.026,z0+side*w*.065),w?choose([0xb7bc4c,0xe3cd64,0xa3b741]):0x526132]);
   }
   if(i%5===0)blob(detail,v(x,tuft*.75,z),.027,.026,.028,choose([0xffb426,0xfff4ca,0xe68641]),true);
  }
 }
 weeds.end();
 // Rings of shaded ridges. Independent silhouettes and haze separate the planes.
 for(let band=0;band<4;band++){
  const m=painter(hills,'Range'),rad=48+band*27;
  m.grid(222,13,(u,w)=>{
   const a=u*tau,off=band*12.71;
   const wave=(1+sin(a*8+off+sin(a*4+off)))*.5;
   const high=rad*(.062+band*.034+.147*wave+.038*sin(a*17+off)+.012*sin(49*a+off));
   const dist=rad*(.92+sin(a*7+off)*.086+.026*sin(a*24+off)+.14*w);
   const tint=C([0x3c6b59,0x527a71,0x6d8e84,0x9aa697][band]).lerp(C(0xb6bca2),.28*(1-w)).multiplyScalar(.84+.15*sin(a*25+off+w*3)+r(-.05,.13));
   return [v(10+dist*sin(a),-2.1+w*(high+2.1)+r(-.19,.19),-dist*cos(a)),tint]
  },true);m.end()
 }
 for(let i=0;i<620;i++){
  let a=r(0,tau),d=r(41,49),k=r(.63,2.8);
  blob(hills,v(10+sin(a)*d,r(-.8,.35),-d*cos(a)),k*1.3,k*r(.8,1.7),k,choose([0x486848,0x3c674d,0x53744a,0x33584a]),true)
 }
 const hummock=painter(isle,'IslandHill');
 hummock.grid(104,12,(u,w)=>{
  let a=u*tau,rad=1.1-w,xx=cos(a)*rad*(19+sin(a*5)),zz=sin(a)*rad*(9.6+.38*sin(7*a));
  let y=Math.min(2.12,-1.33+5.5*w+.32*sin(8*a)+r(-.16,.16));
  return [v(11+xx,y,-27+zz),y<0?0x7f7352:choose([0x657644,0x526843,0x7f8a4f])]
 },true);hummock.end();
 for(let i=0;i<150;i++){
  const a=r()*tau;blob(isle,v(11+cos(a)*19,r(-.85,-.19),-27+sin(a)*9.7),r(.6,1.45),r(.26,.76),r(.4,.95),choose(stone),true)
 }
 for(let j=0;j<14;j++)box(isle,v(11,2.02-.19*j,-22.9+j*.44),3.5,.24,.49,0xbbae95);
 // Jetty, slight variations in plank length and tone.
 const woods=[0x8b5834,0xb07a4a,0xaf7041,0x915632,0xa76b3f];
 for(const side of [-1,1]){
  box(pier,v(.67*side,-.32,1.91),.16,.22,4.4,0x563928);
  for(let i=0;i<3;i++){
   const p=v(.84*side,-1.08,.4+i*1.74);
   limb(pier,p,v(p.x,.22,p.z),.1,.086,0x68412a,9);
   for(let j=0;j<4;j++)limb(pier,v(p.x,.025*j,p.z),v(p.x,.025*j+.02,p.z),.098,.098,j%2?0xba955c:0xcfac75,9)
  }
 }
 for(let i=0;i<18;i++){
  const z=i*.238;
  box(pier,v(0,-.145+r(-.008,.008),z),r(1.64,1.77),.132,.228,choose(woods));
  for(const x of [-.65,.65])box(pier,v(x,-.069,z),.024,.012,.025,0x453427)
 }
 box(part(root,'Water'),v(0,L-.005,0),280,.01,268,0x487e72);
 const sky=part(root,'Sky');sky.add(new T.Mesh(new T.SphereGeometry(180,32,18),new T.MeshStandardMaterial({side:T.DoubleSide})));
 box(part(root,'Shade'),v(0,0,0),2,.001,2,0x131313);
 return root
}
