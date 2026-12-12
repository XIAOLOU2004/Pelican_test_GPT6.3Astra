import * as T from '../vendor/three.module.js';
import {station} from './modernPath.js';
import {wovenWipe} from './yuanWharf.js';
import {lakeLevel as L} from './path.js';
import {groundMaterial} from './optics.js';
const {PI,sin,cos}=Math;
const get=(g,n)=>{const o=g.getObjectByName(n);if(!o)throw Error(n);return o};
const align=(o,u,w,h=0,a=0,k=1)=>{
 const [x,y,z,r]=station(u,h,w);o.position.set(x,y,z);o.rotation.y=r+a;o.scale.setScalar(k);return o
};
export async function mountRiver({scene,camera,cut,loader,populate,plant,shared}){
 const [city,monument,life,bank,old]=await Promise.all(['modernCity','modernTower','modernLife','modernBanks','reformShore'].map(async name=>(await loader.loadAsync(new URL('../05_Environments/'+name+'.glb',import.meta.url).href)).scene));
 const out=get(scene,'湖滨新色'),group=new T.Group();scene.add(group);group.name='钱塘向晚';
 function prop(src,name,u=0,w=0,h=0,a=0,k=1,shadow=false){
  const o=get(src,name).clone();
  o.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=shadow}});
  group.add(o);return align(o,u,w,h,a,k)
 }
 const street=(n,...p)=>prop(life,n,...p);
 const bankMesh=prop(bank,'Embankment');bankMesh.position.set(0,0,0);bankMesh.rotation.y=0;
 bankMesh.traverse(m=>{if(m.isMesh)m.material=groundMaterial(m.material)});
 prop(bank,'DistantRidges',72,0,-1,0,1.04);
 const hill=prop(bank,'Yuelun',131,-5.93,7.6,-.17);
 const tower=prop(monument,'LiuhePagoda',131,-5.93,7.6,-.81,.402);
 const bridge=prop(monument,'QiantangSpan',111,-13.92,L,-PI*.52,.438);
 const axis=new T.Vector3(.438*40,0,0).applyQuaternion(bridge.quaternion);
 for(let i=1;i<=5;i++){
  const span=bridge.clone();span.position.addScaledVector(axis,i);group.add(span)
 }
 function batch(src,key,poses,cast=false){
  const groups=new Map();
  for(const [u,w,h=0,k=1,yaw=0] of poses){
   const [x,y,z,a]=station(u,h,w),b=Math.floor(u/18);
   if(!groups.has(b))groups.set(b,[]);
   groups.get(b).push([x,y,z,k,a+yaw])
  }
  for(const a of groups.values())populate(group,get(src,key),a,cast)
 }
 const plants={getObjectByName:plant};
 const seq=(start,end,d,fn)=>Array.from({length:Math.floor((end-start)/d)+1},(_,i)=>fn(start+d*i,i));
 batch(life,'CyclePath',seq(-24,141,3,u=>[u,0,0,1.001]));
 batch(life,'RiverRail',seq(-24,141,3,u=>[u,3.77,0,1]),true);
 batch(life,'RiverLamp',[-4,16,47,65,87,108].map(u=>[u,3.43,0,1]),true);
 batch(life,'ShareBike',[10,11,12,15,16.6,22,33,34,69,71,73,74].map(u=>[u,-4.649,.02,1,-.87]),true);
 batch(old,'PlaneTree',[-10,5,19,32,58,67,77,93,109,126,141].map(u=>[u,-6.98,0,1.05]),true);
 batch(plants,'Willow',[[7,3,0,.88],[48,6.75,-.1,.88],[59,7.57,-.2,.689],[84,5.96,-.22,1.35],[95,5.31,-.26,.873]],true);
 const barge=street('ElectricBarge',22,12,L,0,.864);
 street('ElectricBarge',-7,32,L,PI,.736);
 const bus=prop(bank,'Tram',77,-12.869,0,PI,1,true);
 prop(bank,'Tram',58,-9.4,0,0,1,true);
 prop(city,'Cafe',13,-15.8,.012,0,1.05);
 prop(city,'Commercial',37.4,-16,-.008,0,.942);
 prop(city,'Apartment',58,-30,-.11,0,.691);
 prop(city,'CityBlock',34,-36,-.3,.07,.939);
 prop(city,'Tower',68,-37,-.21,.28,1.067);
 prop(city,'Tower',13,-34,-.05,.27,.889);
 prop(bank,'LinearPark',97,-37.9,-.02,-.38,1.089);
 prop(city,'Commercial',79,-36,-.211,0,.461);
 prop(city,'Cafe',86,-28,-.17,0,.415);
 prop(city,'Commercial',100,-29,-.11,.222,.371);
 prop(city,'Skyline',135,-55.7,-.26,-1.041,.735);
 prop(city,'CityBlock',86,-57,-.23,.07,.75);
 for(const [u,w,h] of [[76,98,.42],[110,96,.47],[144,101,.74],[176,94,.48]])prop(city,'CityBlock',u,w,-.44,PI,.83*h);
 let seed=888;
 const rand=(x,y)=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return x+(y-x)*seed/4294967296};
 batch(plants,'Thicket',seq(-8,93,.53,(u,i)=>[u,3.448,.036,.48+.123*sin(8*u),u]).filter(([u])=>sin(u*.292)>.11),true);
 batch(shared,'Wildflowers',seq(-7,92,.72,(u,i)=>[u,3.291,.039,.616,u]).filter(([u])=>sin(u*.292)>.24));
 batch(plants,'Thicket',seq(-7,99,.48,u=>[u,-6.242,0,rand(.6,.98),u]));
 const pads=seq(-12,44,.184,u=>[u,rand(4.103,8.15),L+.047,rand(.579,1.1),u*1.45]);
 batch(plants,'Pad',pads);
 batch(plants,'Bloom',pads.filter(()=>rand(0,1)<.185).map(([u,w])=>[u,w,L,.874,u]));
 batch(shared,'Wildflowers',seq(59,116,.45,u=>[u,6.725,-.084,rand(.8,1.428),u]));
 batch(plants,'Thicket',seq(47,59,.071,u=>[u,rand(8.2,47),-.22,rand(1.1,2.781),u]));
 batch(plants,'Thicket',seq(60,128,.5,u=>[u,rand(7.04,7.68),-.25,rand(.64,1.17),u]));
 batch(plants,'Thicket',seq(70,125,.24,u=>[u,rand(-18,-23),-.183,rand(1.051,2.63),u]));
 batch(plants,'Pine',seq(-20,55,.47,u=>[u,rand(54,65),-.19,rand(.82,1.86),u]));
 batch(plants,'Pine',seq(49,57,.13,u=>[u,rand(15,56),-.18,rand(.565,1.08),u]));
 batch(plants,'Pine',seq(80,166,.59,u=>[u,rand(-18,-29),-.183,rand(.47,1.083),u]));
 batch(plants,'Pine',seq(63,180,1.15,u=>[u,rand(85,90),-.24,rand(1.124,1.81),u]));
 for(const [id,u,w,a] of [['Selfie',12.4,2.52,PI],['Backpacker',14.11,2.77,PI+.35],['Backpacker',20.5,3.044,PI-.23],['Selfie',29,2.43,-.4],['Selfie',34,-4.18,.31],['Backpacker',36,-3.93,.74],['Selfie',57,2.6,1.25],['Backpacker',58,2.51,.6],['Backpacker',71,-4.11,-.8],['Selfie',82,-3.94,.5]])street(id,u,w,0,a,1,true);
 wovenWipe(group,cut,true);
 const veil=get(old,'PlaneTree').clone();scene.add(veil);align(veil,8.95,5.68,-.41,PI,1.29);
 veil.updateMatrixWorld(true);
 const probe=new T.Vector3();
 return t=>{
  veil.visible=t>.237&&t<1.7;
  cut.value=t<.612?2:t>1.356?-2:probe.set(0,1.71,0).applyMatrix4(veil.matrixWorld).project(camera).x;
  out.visible=cut.value>-1.02;group.visible=cut.value<1.024;
  align(barge,24.11+2.49*t,15.88+.77*cos(t*.813),L+.044*sin(1.938*t),.173*sin(.716*t),.864);
  barge.rotation.x=.016*cos(t*2.05);barge.rotation.z=.006*sin(t*1.877);
  align(bus,74.913-8.79*t,-12.966,0,PI);
 }
}
