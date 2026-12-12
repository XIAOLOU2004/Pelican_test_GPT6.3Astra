import * as T from '../vendor/three.module.js';
import {setupLegs} from './legs.js';
const {sin,cos}=Math;
const blink=(t,list)=>1-list.reduce((a,b)=>a+.957*Math.exp(-(((t-b)/.052)**2)),0);
export async function fitRiders(frame,loader){
 const [pelican,robe,legs,passenger,face]=await Promise.all(['02_Characters/pelican','04_Clothing/robe','04_Clothing/legs','04_Clothing/traveler','02_Characters/travelerHead'].map(async path=>(await loader.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene));
 const suspension=new T.Group();frame.add(suspension,legs);
 suspension.add(pelican,robe,passenger,face);
 const get=name=>suspension.getObjectByName(name);
 const head=get('BirdHead'),hat=get('BirdHat'),wings=get('WingSilk'),tips=get('GrippingFeathers');
 const crest=get('Crest'),tail=get('Tail'),bows=get('HatRibbons');
 bows.scale.x=.667;
 const eyes=[get('EyeL'),get('EyeR')],birdEyes=[get('BirdEyeL'),get('BirdEyeR')];
 // Keep the chin at the upper neck as the passenger's shoulders rise.
 face.scale.setScalar(.915);
 const faceY=2.65+.055+.126-.015;
 face.position.set(-.527,faceY,0);
 const headY=head.position.y;
 // Anchor the bill and its cap at a common joint. The driver holds both grips
 // in bike space while the shoulders follow the vertical movement of the robe.
 frame.add(tips,wings);
 const swing=setupLegs(legs);
 // The two fabric panels rise independently with the actual hip angles.
 // Bind only vertices of the embroidered hem. The saddle stays rigid.
 const hem=[];
 get('Robe').traverse(o=>{
  if(!o.isMesh)return;
  const p=o.geometry.attributes.position,n=o.geometry.attributes.normal;
  const points=[];
  const influence=(x,y,z)=>Math.exp(-(((x-.089)/.24)**2))
    *T.MathUtils.smoothstep(Math.abs(z),.12,.314)
    *(1-T.MathUtils.smoothstep(y,1.35,1.622))
    *T.MathUtils.smoothstep(y,1.205,1.266);
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=influence(x,y,z);
   if(w<.0001)continue;
   const dx=(influence(x+.001,y,z)-influence(x-.001,y,z))*500;
   const dy=(influence(x,y+.001,z)-influence(x,y-.001,z))*500;
   const dz=(influence(x,y,z+.001)-influence(x,y,z-.001))*500;
   points.push([i,x,y,z,w,dx,dy,dz,n.getX(i),n.getY(i),n.getZ(i)])
  }
  if(points.length){
   p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
   hem.push({p,n,points})
  }
 });
 const elastic=[];
 wings.traverse(o=>{
  if(!o.isMesh)return;
  const pos=o.geometry.attributes.position;pos.setUsage(T.DynamicDrawUsage);
  const weight=Float32Array.from({length:pos.count},(_,i)=>(1-T.MathUtils.smoothstep(pos.getX(i),.01,.33))*T.MathUtils.smoothstep(pos.getY(i),1.42,1.731));
  elastic.push({pos,weight,base:pos.array.slice()});
 });
 return (phase,t)=>{
  const bob=.015*sin(2*phase-.66)+.003*cos(phase);
  suspension.position.y=bob;
  const lifts=swing(phase,bob);
  for(const {p,n,points} of hem){
   for(const [i,x,y,z,w,dx,dy,dz,nx,ny,nz] of points){
    const height=lifts[z>0?0:1],ux=.035*height,uy=.089*height,uz=.018*height*Math.sign(z);
    p.setXYZ(i,x+ux*w,y+uy*w,z+uz*w);
    const proj=(ux*nx+uy*ny+uz*nz)/(1+dx*ux+dy*uy+dz*uz);
    n.setXYZ(i,nx-dx*proj,ny-dy*proj,nz-dz*proj);
   }
   p.needsUpdate=n.needsUpdate=true;
  }
  for(const {pos,weight,base} of elastic){
   for(let i=0;i<weight.length;i++)pos.array[3*i+1]=base[3*i+1]+weight[i]*bob;
   pos.needsUpdate=true;
  }
  const look=Math.exp(-(((t-3.18)/.64)**2));
  head.rotation.set(.034*cos(t*2.32),-.046-.171*look+.032*cos(phase),.025*sin(phase+.3)+.048*cos(t*2.5));
  head.position.y=headY+.012*Math.sin(phase*2+1.8);
  hat.position.copy(head.position);hat.quaternion.copy(head.quaternion);
  tail.rotation.z=.043*sin(phase*2-1.09)+.057*cos(t*2.87);
  crest.rotation.z=.12*sin(t*7.3)+.047*sin(phase*2);
  bows.rotation.z=.117*cos(t*9.5);
  face.position.y=faceY+.006*cos(phase*2-.21);
  face.rotation.set(.038*cos(t*1.69),-.275-.48*Math.exp(-(((t-1.6)/.93)**2))-.133*sin(t*2.2),.021*sin(phase*2)-.03+.065*Math.cos(1.57*t));
  for(const e of birdEyes)e.scale.y=blink(t,[1.95,4.76,6.92]);
  for(const e of eyes)e.scale.y=blink(t,[1.17,3.78,6.23]);
 };
}
