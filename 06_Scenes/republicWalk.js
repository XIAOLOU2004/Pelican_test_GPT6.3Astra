import {station} from './republicPath.js';
import {groundMaterial} from './optics.js';
import * as T from '../vendor/three.module.js';
import {road,lakeLevel as L} from './path.js';
import {wovenWipe} from './yuanWharf.js';
const V=(...q)=>new T.Vector3(...q),{sin,cos,PI,abs}=Math,smooth=T.MathUtils.smootherstep;
const named=(g,k)=>{const a=g.getObjectByName(k);if(!a)throw Error(k+' 缺失');return a};
export async function changeDyes(vehicle,loader){
 const dye=[];
 vehicle.updateMatrixWorld(true);
 await Promise.all(['legs','robe','traveler'].map(async key=>{
  const alt=(await loader.loadAsync(new URL('../04_Clothing/Republic/'+key+'.glb',import.meta.url).href)).scene;
  const root=alt.children[0];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const target=o.name.startsWith('mesh_')?named(vehicle,o.parent.name).children[o.parent.children.indexOf(o)]:named(vehicle,o.name);
   if(!target?.isMesh)throw Error('衣片 '+o.parent.name+' / '+o.name);
   const clr=target.geometry.attributes.color,dyed=o.geometry.attributes.color;
   if(clr.count!==dyed.count||clr.itemSize!==4)throw Error('衣装几何不一致 '+o.name);
   const a=clr.array.slice(),b=dyed.array;
   const mask=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])mask.push(i);
   // Time the front-to-back colour change to the passing enamel poster.
   const delay=new Float32Array(mask.length),pos=target.geometry.attributes.position,point=new T.Vector3();
   for(let i=0;i<mask.length;i++){
    point.fromBufferAttribute(pos,mask[i]>>2).applyMatrix4(target.matrixWorld);
    delay[i]=.132*point.x
   }
   dye.push({clr,a,b,mask,delay});
  })
 }));
 let previous=0;
 return t=>{
  const w=smooth(t,.7,1.81);
  if(w===previous)return;
  for(const {clr,a,b,mask,delay} of dye){
   for(let j=0;j<mask.length;j++){
    const i=mask[j],u=smooth(t+delay[j],1.239,1.407);
    clr.array[i]=Math.round(a[i]+(b[i]-a[i])*u)
   }
   clr.needsUpdate=true
  }
  previous=w
 }
}


function place(parent,source,name,x,y,z,size=1,angle=0,cast=false){
 const o=named(source,name).clone();o.position.set(x,y,z);o.rotation.y=angle;o.scale.setScalar(size);
 o.traverse(child=>{if(child.isMesh){child.receiveShadow=true;child.castShadow=cast}});
 parent.add(o);return o
}
// The outgoing market already supports a projected edge. Reverse its clipping
// direction in this scene only. This avoids adding a second shader to every mesh.
function reverseEdge(market){
 const seen=new Set();
 market.traverse(o=>{
  if(!o.isMesh||seen.has(o.material))return;
  const m=o.material,update=m.onBeforeCompile;
  m.onBeforeCompile=(shader,renderer)=>{
   update(shader,renderer);
   shader.fragmentShader=shader.fragmentShader.replace('if(clipX.x < selvedge','if(clipX.x >= selvedge')
  };
  const key=m.customProgramCacheKey();m.customProgramCacheKey=()=>key+'exit';seen.add(m)
 })
}

function align(o,u,h,w,turn=0){
 const [x,y,z,theta]=station(u,h,w);o.position.set(x,y,z);o.rotation.y=theta+turn;return o
}
export async function mountWalk({scene,loader,plant,populate,shared,camera,cut,time}){
 const [shore,city,boats,crowd,vehicle]=await Promise.all(['05_Environments/republicShore','05_Environments/republicStreet','05_Environments/republicBoat','02_Characters/republicPeople','05_Environments/republicTraffic'].map(async key=>(await loader.loadAsync(new URL('../'+key+'.glb',import.meta.url).href)).scene));
 const old=named(scene,'三潭印月'),layer=new T.Group();layer.name='湖滨晨曲';scene.add(layer);
 // Existing MoonPath was originally a separate, continuously visible strip.
 const mooring=named(scene,'MoonPath');old.add(mooring);wovenWipe(mooring,cut,true);
 reverseEdge(old);
 const add=(lib,id,u,w,angle=0,h=0,k=1,cast=true)=>align(place(layer,lib,id,0,0,0,k,0,cast),u,h,w,angle);
 const prop=(id,...args)=>add(shore,id,...args);
 const actor=(id,...args)=>add(crowd,id,...args);
 const ridge=named(scene,'Hills').clone();ridge.scale.set(1.627,1.21,1.583);
 ridge.position.set(154,0,125);layer.add(ridge);
 const roadMesh=place(layer,shore,'LakesideRoad',0,0,0);
 roadMesh.traverse(o=>{if(o.isMesh)o.material=groundMaterial(o.material)});
 place(layer,shore,'Promenade',0,0,0,1,0,true);
 place(layer,shore,'StreetWires',0,0,0);
 for(let u=-24;u<93;u+=19)prop('WirePole',u,8.86,0,0,1,false);
 for(let u of [-15,-4,8.21,45.99,62.9,77.4])prop('BoulevardLamp',u,1.768,0,0,1,true);
 for(let u of [4,15.8,26.72,50.5,63.5,71.8])prop('IronBench',u,1.538,PI,0,.935,true);
 prop('BoulevardLamp',19.973,-1.79,0,0,.922);
 const storeys=[[-11,'CornerCinema'],[-1.01,'SilkShop'],[10.72,'LakeHotel'],[22.92,'BookShop'],[31.91,'SilkShop'],[43.714,'LakeHotel'],[55.84,'BookShop'],[65.46,'CornerCinema'],[75.192,'SilkShop'],[87.92,'LakeHotel']];
 for(const [u,key] of storeys)add(city,key,u,11.968,PI,0,1,true);
 add(vehicle,'Rickshaw',48.591,7.295,PI+.185,-.119);
 add(vehicle,'Rickshaw',60.048,7.358,.072,-.119,.967);
 const bus=add(vehicle,'RepublicBus',70,4.355,PI,-.119);
 const wheels=['BusFrontWheels','BusRearWheels'].map(key=>named(bus,key));
 const cast=[];
 for(const [n,u,w,r,k] of [
  ['QipaoLady',10.8,-1.479,.337,1],['ZhongshanMan',10.12,-1.151,.682,.99],
  ['BlueStudent',17.976,-1.507,.31,1],['ZhongshanMan',23.71,-1.464,.88,.98],
  ['QipaoLady',28.92,9.357,3.316,1],['BlueStudent',34.927,9.443,3.316,.98],
  ['ZhongshanMan',36.193,9.632,-2.4,.97],['BlueStudent',42.362,9.174,2.89,1.022],
  ['QipaoLady',43.37,9.151,-2.779,1.037],['ZhongshanMan',46.227,10.119,-.646,.986],
  ['ZhongshanMan',49.012,8.974,-1.352,1],['BlueStudent',54.63,9.478,2.541,1.01],
  ['QipaoLady',57.594,1.399,3.09,1.014],['BlueStudent',58.485,1.294,-2.275,.968],
  ['ZhongshanMan',64.14,9.121,-2.719,1.08],['BlueStudent',66.01,9.8,.547,1]
 ]){
  const a=actor(n,u,w,r,0,k);cast.push([a,a.rotation.y])
 }
 let seed=1935;
 const rand=(a,b)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296};
 const trees=[],thickets=[],flowers=[],woods=[],lilies=[],lotus=[],gold=[];
 const pose=(u,h,w,k=1,turn=0)=>{const [x,y,z,theta]=station(u,h,w);return [x,y,z,k,turn+theta]};
 for(let u of [-9,-1,1.735,28.106,40.531,52.67,62.437,73.932,84.06]){
  trees.push(pose(u,0,8.833,rand(.929,1.294),rand(0,6)));
  for(let j=0;j<5;j++)thickets.push(pose(u+rand(-1.3,1.3),-.04,8.853,rand(.43,.786),j))
 }
 for(let u of [-7,4,59.79,74.17,80.48]){
  trees.push(pose(u,0,1.691,rand(.99,1.153),rand(0,6)))
 }
 for(let u of [-7,5.37,66.33,80.49]){
  const tree=add({getObjectByName:plant},'Willow',u,-1.79,0,0,1.015);
  tree.scale.z=.647
 }
 for(let u=-10;u<83;u+=.37){
  if([15.8,26.72,50.5,63.5].every(a=>abs(a-u)>1.3)&&sin(u*.53)>.12){
   thickets.push(pose(u,-.049,1.752,rand(.334,.568),rand(0,1)));
   flowers.push(pose(u,-.01,1.478,rand(.656,.994),rand(0,1)))
  }
  flowers.push(pose(u,.012,8.677,rand(.648,1.051),u*.934));
 }
 for(let j=0;j<435;j++){
  const u=rand(-16,83);
  if(u>7.68&&u<27.879)continue;
  const w=rand(-2.19,-3.665);lilies.push(pose(u,L+.041,w,rand(.637,1.063),j));
  if(j%9===0)lotus.push(pose(u,L,w,rand(.716,1.033),j));
 }
 for(let j=0;j<208;j++)woods.push(pose(rand(-11,91),-.024,rand(17.5,24.35),rand(.882,1.978),j));
 for(let j=0;j<427;j++){
  const u=rand(5,70),w=j%3?rand(-2.023,2.106):rand(2.199,8.33);
  gold.push(pose(u,w<2.158?.008:-.107,w,rand(.238,.604),j))
 }
 const crown=named(shore,'AutumnPlane');
 populate(layer,crown,trees,true);populate(layer,plant('Pine'),woods);
 populate(layer,plant('Thicket'),thickets,true);populate(layer,named(shared,'Wildflowers'),flowers);
 populate(layer,plant('Pad'),lilies);populate(layer,plant('Bloom'),lotus);
 const fallen=named(shore,'FallingLeaf').clone();
 fallen.rotation.x=-1.558;populate(layer,fallen,gold);
 const floaters=Array.from({length:69},(_,j)=>{
  const leaf=prop('FallingLeaf',0,0,0,0,rand(.299,.688),false);
  return [leaf,rand(16,65),rand(-1.8,5),rand(0,5.1),rand(.68,1.472),rand(1.5,4.8)]
 });
 function pull(u,w,kind,dir){
  const c=add(boats,kind,u,w,dir,L,1.064);
  const o=named(c,kind==='CanvasWherry'?'Scull':'FerryOar'),rower=place(c,shared,'Boatman',-1.785,.185,.041,.884,1.51,true);
  if(kind==='CanvasWherry')place(c,crowd,'TeaPassenger',1.227,-.114,.014,.936,-1.587,true);
  const amp=dir>1?-1:1;
  return t=>{
   const a=2.991*t+u;
   align(c,u+amp*(u===20.852?(.822*t-.053*t*t):t*.764),L+.016*sin(a),w+.131*sin(.676*t),dir);
   c.rotation.z=.009*sin(a-.6);c.rotation.x=.013*sin(a);
   o.rotation.y=.256*sin(a);o.rotation.z=.066*cos(a);
   const axis=V(.928,.958,-.708).applyQuaternion(o.quaternion).normalize();
   const rel=o.position.clone().sub(rower.position),dot=axis.dot(rel),b=rower.scale.x*Math.hypot(1.024,.245);
   const grip=rel.addScaledVector(axis,Math.sqrt(dot*dot+b*b-rel.lengthSq())-dot);
   rower.rotation.set(Math.atan2(Math.hypot(grip.x,grip.z),grip.y)-Math.atan2(.245,1.024),Math.atan2(grip.x,grip.z),0,'YXZ')
  }
 }
 const fleet=[pull(20.852,-5.262,'CanvasWherry',PI+.046),pull(7.713,-9.846,'OpenWherry',.141),pull(26.88,-13.249,'CanvasWherry',.077),pull(32.632,-6.106,'OpenWherry',PI-.079),pull(-.243,-7.626,'CanvasWherry',.375)];
 prop('BoatSlip',13.444,-2.17,0,-.011);
 actor('ZhongshanMan',13.969,-5.079,.728,-.069,.98);
 const island=named(scene,'Island').clone();island.position.set(178,-.53,103);island.rotation.y=-1.018;island.scale.set(1.161,1.047,.863);layer.add(island);
 const fringe=[];for(let i=0;i<119;i++)fringe.push([rand(-2.3,21),.877,rand(-29.841,-23.376),rand(.36,1.19),i]);
 populate(island,plant('Pine'),fringe);populate(island,plant('Grove'),fringe.map(([x,y,z,k,a])=>[x,y,z+2.977,k*1.655,a]));
 const art=align(place(scene,shore,'TravelPoster',0,0,0,.861),9.697,-.037,4.439,-.041);
 art.traverse(o=>{if(o.isMesh){o.material=new T.MeshBasicMaterial({vertexColors:true,color:0xd6ccbf})}});
 const target=V(),originalHills=named(scene,'Hills');
 wovenWipe(layer,cut,true);
 return t=>{
  originalHills.visible=t<1.846;art.visible=t>.393&&t<2.289;
  art.updateMatrixWorld(true);
  cut.value=t<.62?2:t>2.09?-2:target.set(0,2,.12).applyMatrix4(art.matrixWorld).project(camera).x;
  layer.visible=cut.value<1.07;old.visible=cut.value> -1.08;
  old.traverseVisible(o=>{if(o.isPoints)o.visible=t<1.31});
  const distance=t*5.274;
  align(bus,67.771-distance,-.119,4.355,PI);
  for(const wheel of wheels)wheel.rotation.z=-distance/.47;
  for(const fn of fleet)fn(t);
  for(let i=0;i<cast.length;i++){const [who,y]=cast[i];who.rotation.y=y+.217*sin(1.544*t+i*2.374)}
  for(const [leaf,u,w,y,k,f] of floaters){
   const air=(y+14.7-k*t)%4.9;
   align(leaf,u-.61*t+.512*cos(t*f),air,w+.384*cos(t*2.6),t*2.887+u);
   leaf.rotation.x=t*f+w;leaf.rotation.z=2.94*t+y;
   leaf.visible=air>.059&&air<4.65
  }
 }
}
