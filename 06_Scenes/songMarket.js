import * as T from '../vendor/three.module.js';
import {road, lakeLevel as L} from './path.js';
import {groundMaterial} from './optics.js';

const smooth=T.MathUtils.smootherstep;
const {sin,cos}=Math;
const named=(g,s)=>{const o=g.getObjectByName(s);if(!o)throw Error(s+' 缺失');return o};
// The approved meshes stay in the rider rig. Only RGB is interpolated, from
// stored source colours so that seeking in either direction is deterministic.
export async function silkTransition(vehicle,loader){
 const dye=[];
 vehicle.updateMatrixWorld(true);
 await Promise.all(['legs','robe','traveler'].map(async key=>{
  const alt=(await loader.loadAsync(new URL('../04_Clothing/Song/'+key+'.glb',import.meta.url).href)).scene;
  const root=alt.children[0];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const target=o.name.startsWith('mesh_')?named(vehicle,o.parent.name).children[o.parent.children.indexOf(o)]:named(vehicle,o.name);
   if(!target?.isMesh)throw Error('衣片 '+o.parent.name+' / '+o.name);
   const clr=target.geometry.attributes.color,dyed=o.geometry.attributes.color;
   if(clr.count!==dyed.count||clr.itemSize!==4)throw Error('衣装几何不一致 '+o.name);
   const a=clr.array.slice(),b=dyed.array;
   const mask=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])mask.push(i);
   // Time the front-to-back colour change to the crossing tree trunk.
   const delay=new Float32Array(mask.length),pos=target.geometry.attributes.position,point=new T.Vector3();
   for(let i=0;i<mask.length;i++){
    point.fromBufferAttribute(pos,mask[i]>>2).applyMatrix4(target.matrixWorld);
    delay[i]=.229*point.x
   }
   dye.push({clr,a,b,mask,delay});
  })
 }));
 let previous=0;
 return t=>{
  const w=smooth(t,.46,1.58);
  if(w===previous)return;
  for(const {clr,a,b,mask,delay} of dye){
   for(let j=0;j<mask.length;j++){
    const i=mask[j],u=smooth(t+delay[j],.838,1.193);
    clr.array[i]=Math.round(a[i]+(b[i]-a[i])*u)
   }
   clr.needsUpdate=true
  }
  previous=w
 }
}
export async function createMarket({scene,loader,plant,populate}){
 const [shore,city,boats,figures]=await Promise.all(['05_Environments/songShore','05_Environments/linan','05_Environments/songBoat','02_Characters/strollers'].map(async name=>(await loader.loadAsync(new URL('../'+name+'.glb',import.meta.url).href)).scene));
 const group=new T.Group(),bank=new T.Group();group.name='临安';scene.add(group);
 bank.position.set(39.35,0,-6.34);bank.rotation.y=-.296;group.add(bank);
 function put(parent,source,name,x,y,z,size=1,angle=0,cast=false){
  const o=named(source,name).clone();o.position.set(x,y,z);o.rotation.y=angle;o.scale.setScalar(size);
  o.traverse(child=>{if(child.isMesh){child.receiveShadow=true;child.castShadow=cast}});
  parent.add(o);return o
 }
 put(bank,shore,'MarketQuay',0,0,0);
 put(bank,shore,'StoneBridge',0,0,0,1,0,true);
 put(bank,shore,'Garden',22.22,.16,-1.64,1.14,.019,true);
 put(bank,shore,'Garden',-16.51,.16,-5.1,1.04,.16);
 put(bank,city,'TeaHouse',-9.36,.16,-1.48,1.01,.016,true);
 put(bank,city,'WineHouse',9.29,.16,-1.61,1.04,-.034,true);
 for(let [x,z,s] of [[-15.55,-2.22,1.01],[-20.26,-2.49,.85],[15.26,-2.19,1],[30.81,-1.92,1.08]])put(bank,city,'Shop',x,.16,z,s,-.04,true);
 put(bank,shore,'Roofline',-1,-.44,-13.42,.87);
 put(bank,shore,'Roofline',18,.21,-14.5,1.31,-.09);
 put(bank,shore,'Roofline',-2,-.47,-19.51,.91,.06);
 put(bank,shore,'Roofline',33,.19,-8.51,.96,-.01);
 put(bank,shore,'NorthTower',-7.56,3.15,-19.51,.638);
 put(bank,shore,'NorthHill',-7.56,0,-19.51);
 const path=put(group,shore,'ShorePath',0,0,0);
 path.traverse(o=>{if(o.isMesh)o.material=groundMaterial(o.material)});
 let seed=32141;
 const rand=(a,b)=>{seed=(1664525*seed+1013904223)>>>0;return T.MathUtils.lerp(a,b,seed/4294967296)};
 const grove=[],pines=[],cherry=[],wild=[],thick=[],pad=[],bloom=[];
 for(let i=0;i<100;i++){
  const x=rand(-22,37);pines.push([x,.16,rand(-19,Math.abs(x)<5?-13.63:-10.6),rand(.51,1.17),i]);
  if(i%2&&Math.abs(x)>5.25)grove.push([x,.16,rand(-8,-6),rand(1,2.4),i]);
 }
 for(let j=0;j<28;j++){
  const x=rand(-5.47,5.5);
  grove.push([x,.15,rand(-14.38,-13.44),rand(1.13,2.56),j])
 }
 for(let i=0;i<70;i++){
  const x=rand(-14.52,-.1),z=rand(-25,-18.7);
  pines.push([x,1.9,z,rand(.84,1.32),i]);grove.push([x,1.75,z,rand(1.34,2.19),i]);
 }
 for(let x of [-21,-18.82,-15.17,-5.59,5.31,14.82,17.66,20.33,27.03,28.96,33.28]){
  const z=rand(-.95,.13);
  cherry.push([x,.2,z,rand(.78,1.13),x]);
  for(let j=0;j<6;j++)grove.push([x+rand(-.72,.72),.14,z+rand(-.27,.53),rand(.4,1),j]);
 }
 for(let [x,z,s] of [[-6.95,-7.58,1.19],[5.86,-6,1.31],[17.96,-5.51,1.25],[31.6,-7.83,1.37],[-18,-.41,1.04]]){
  put(bank,{getObjectByName:plant},'Willow',x,.16,z,s,x)
 }
 for(let x of [44.28,56.8,60.38,68,73]){
  const w=put(group,{getObjectByName:plant},'Willow',x,0,road(x)-1.38,rand(.96,1.31),-Math.atan(.01*(x-10)),true);
  w.scale.z=.37;
 }
 for(let [x,s] of [[31.53,-1],[33.54,-1],[41.04,-1],[44.3,-1],[50.3,-1],[55,-1],[58,1],[61,-1]]){
  for(let i=0;i<6;i++){
   const dx=x+rand(-1.13,1.13);thick.push([dx,-.16,road(dx)+s*1.42,rand(.39,.81),i])
  }
 }
 for(let x=30.2;x<63;x+=1.01)for(const side of [-1,1]){
  wild.push([x,-.014,road(x)+side*rand(1.24,1.44),rand(.56,1.19),-Math.atan((x-10)*.01)])
 }
 for(let [x,off,n] of [[28,-4,22],[30,3.5,35],[33,4.6,24],[36,3.19,32],[40,4.8,28],[45,3.8,59],[48,-3.19,33],[51,4.3,52],[54,-5.1,34],[55,3.17,38],[43,-3,29],[34,-3.01,16],[58,3.1,34]]){
  for(let k=0;k<n;k++){
   const X=x+rand(-2.4,2.4),z=road(X)+off+rand(-.91,1);
   pad.push([X,L+rand(.021,.056),z,rand(.68,1.31),k]);
   if(!(k%5))bloom.push([X-.05,L,z+.02,rand(.74,1.42),k])
  }
 }
 populate(bank,plant('Pine'),pines);populate(bank,plant('Grove'),grove);
 populate(bank,named(shore,'FlowerTree'),cherry,true);
 populate(group,named(shore,'Wildflowers'),wild);
 for(let i=0;i<thick.length;i+=6)populate(group,plant('Thicket'),thick.slice(i,i+6),true);
 populate(group,plant('Pad'),pad);populate(group,plant('Bloom'),bloom);
 const pleasure=put(group,boats,'PleasureBoat',0,L,0,1.06,-.206,true);
 const light=named(pleasure,'SongLantern');
 const small=put(group,boats,'LittleBoat',0,L,0,1.09,Math.PI-.421,true);
 const far=put(group,boats,'LittleBoat',28,L,-4.81,.92,-.12);
 const moored=put(group,boats,'PleasureBoat',56.3,L,1.52,.87,Math.PI-.27);
 // Aim each boatman's folded hands at the moving upper end of the scull.
 const rowers=[pleasure,moored].map(o=>{
  const sailor=put(o,figures,'Boatman',-2.274,.462,.078,.899,.89);
  const pole=named(o,'SternOar'),hand=new T.Vector3();
  return phase=>{
   pole.rotation.order='YXZ';pole.rotation.y=.224*sin(phase);
   pole.rotation.z=.031*cos(phase);
   hand.set(1.039,.987,-.482).multiplyScalar(.47).applyQuaternion(pole.quaternion).add(pole.position).sub(sailor.position);
   const lean=Math.atan2(Math.hypot(hand.x,hand.z),hand.y)-Math.atan2(.245,1.024);
   sailor.rotation.set(lean,Math.atan2(hand.x,hand.z),0,'YXZ')
  }
 });
 const walker=put(bank,figures,'Parasol',0,0,.43,.99,-1.22,true);
 const guest=put(bank,figures,'Scholar',0,0,-.15,.99,1.04,true);
 for(let [n,x,z,a] of [['Scholar',-9.14,-.43,1.86],['Parasol',-10.1,.21,1.01],['Scholar',7.56,-.31,-1.62],['Scholar',11.3,-.5,-.33],['Parasol',18.53,.44,-1.34],['Scholar',20.09,-.13,.013],['Parasol',-14.75,-.68,1.96]]){
  put(bank,figures,n,x,.171,z,rand(.94,1.04),a,true)
 }
 // Fade the new shore behind the passing willow. The mountain silhouette,
 // roadway, water, and cast remain a single uninterrupted depth-tested scene.
 const mats=new Map();
 group.traverse(o=>{
  if(!o.isMesh)return;
  if(!mats.has(o.material)){
   const m=o.material.clone();m.onBeforeCompile=o.material.onBeforeCompile;
   mats.set(o.material,m);
  }
  o.material=mats.get(o.material)
 });
 let opaque=true;
 return t=>{
  const opacity=smooth(t,.36,1.41);
  group.visible=opacity>0;
  for(const m of mats.values()){
   if(opaque!==(opacity===1)){m.transparent=opacity<1;m.needsUpdate=true}
   m.opacity=opacity;
  }
  opaque=opacity===1;
  const boatX=33.64+.46*t;
  pleasure.position.set(boatX,L+.021*sin(2.62*t),road(boatX)-5.84);
  pleasure.rotation.x=.013*sin(2.2*t);pleasure.rotation.z=.009*cos(t*2.6);
  rowers[0](t*3.1);rowers[1](t*1.24+1.61);light.rotation.z=.059*sin(2.2*t+.73);
  const sx=50.8-t*.71;small.position.set(sx,L+.017*cos(3*t),road(sx)-5.82);
  small.rotation.x=.023*sin(t*2.66);far.rotation.x=.014*sin(t*2.1);moored.rotation.z=.007*cos(t*2.182);
  for(const [person,x] of [[walker,1.32],[guest,-1.47]]){
   person.position.x=x;person.position.y=.16+1.53*(1-(x/5.05)**2)**2+.013;
   person.rotation.z=.025*sin(1.91*t+x);person.rotation.y=(person===walker?-1:1)*(1.14+.16*sin(2*t))
  }
 }
}
