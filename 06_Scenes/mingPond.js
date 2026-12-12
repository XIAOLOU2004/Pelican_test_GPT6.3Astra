import * as T from '../vendor/three.module.js';
import {road,lakeLevel as L} from './path.js';
import {wovenWipe} from './yuanWharf.js';
const V=(...q)=>new T.Vector3(...q),{sin,cos,PI}=Math,smooth=T.MathUtils.smootherstep;
const named=(g,k)=>{const a=g.getObjectByName(k);if(!a)throw Error(k+' 缺失');return a};
export async function changeDyes(vehicle,loader){
 const dye=[];
 vehicle.updateMatrixWorld(true);
 await Promise.all(['legs','robe','traveler'].map(async key=>{
  const alt=(await loader.loadAsync(new URL('../04_Clothing/Ming/'+key+'.glb',import.meta.url).href)).scene;
  const root=alt.children[0];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const target=o.name.startsWith('mesh_')?named(vehicle,o.parent.name).children[o.parent.children.indexOf(o)]:named(vehicle,o.name);
   if(!target?.isMesh)throw Error('衣片 '+o.parent.name+' / '+o.name);
   const clr=target.geometry.attributes.color,dyed=o.geometry.attributes.color;
   if(clr.count!==dyed.count||clr.itemSize!==4)throw Error('衣装几何不一致 '+o.name);
   const a=clr.array.slice(),b=dyed.array;
   const mask=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])mask.push(i);
   // Time the front-to-back colour change to the passing paper parasol.
   const delay=new Float32Array(mask.length),pos=target.geometry.attributes.position,point=new T.Vector3();
   for(let i=0;i<mask.length;i++){
    point.fromBufferAttribute(pos,mask[i]>>2).applyMatrix4(target.matrixWorld);
    delay[i]=.068*point.x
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
    const i=mask[j],u=smooth(t+delay[j],1.106,1.397);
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
function bend(leaf,time){
 leaf.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material=o.material.clone();m.customProgramCacheKey=()=> 'RainLotus';
  m.onBeforeCompile=s=>{
   s.uniforms.stormTime=time;
   s.vertexShader='uniform float stormTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float sway = stormTime*2.11+instanceMatrix[3].x*2.52+instanceMatrix[3].z;
    float wt = smoothstep(-.08,.79,position.y);
    transformed.xz += wt*vec2(.057*sin(sway),.028*cos(1.8*sway));
    transformed.y += .017*sin(sway*1.9)*wt;
   `);
  }
 })
}
export async function mountGarden({scene,plant,populate,loader,time,shared,camera,cut}){
 const [shore,houses,vessels,people]=await Promise.all(['05_Environments/mingShore','05_Environments/mingGarden','05_Environments/mingBoat','02_Characters/mingPeople'].map(async key=>(await loader.loadAsync(new URL('../'+key+'.glb',import.meta.url).href)).scene));
 const layer=new T.Group(),old=named(scene,'湖滨锦市'),court=new T.Group();
 layer.name='荷塘听雨';scene.add(layer);layer.add(court);
 const theta=-Math.atan(.94);
 court.position.set(104,0,road(104));court.rotation.y=theta;
 reverseEdge(old);
 // Two fixed ridge lines, one behind each bank. Only the distant meshes are
 // reused here, so as the camera rounds the bend no ridges slide across the lake.
 const opening=named(scene,'Hills'),north=opening.clone(),south=north.clone();
 north.position.set(-23.3,0,7.32);north.scale.x=3.33;
 opening.position.copy(north.position);opening.scale.copy(north.scale);
 south.position.set(-6,0,50.42);south.scale.x=3.86;
 layer.add(south);old.add(north);
 // Trim the back of the original valley beyond its old camera frustum.
 north.traverse(o=>{
  if(!o.isMesh||o.material.side===T.DoubleSide)return;
  o.geometry=o.geometry.clone();
  const a=o.geometry.attributes.position;
  for(let j=0;j<a.count;j++){
   const x=a.getX(j)*3.33-23.3,z=a.getZ(j)+7.32;
   if(x>90&&x<130&&z>32-(x-90)*.186) a.setY(j,Math.min(a.getY(j),-3));
  }
 });
 wovenWipe(north,cut,false);
 // Keep the new pier clear of stems, including the tufts growing out of its pilings.
 for(const o of old.children){
  if(!o.isInstancedMesh||!['ReedsPatch','BloomPatch','PadPatch'].includes(o.name))continue;
  const m=new T.Matrix4();
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,m);
   const d=V().setFromMatrixPosition(m).sub(V(87.802,0,35.419)).applyAxisAngle(V(0,1,0),.689);
   if(Math.abs(d.x)<1.736&&Math.abs(d.z)<2.994){
    m.elements[13]-=4;o.setMatrixAt(j,m)
   }
  }
  o.instanceMatrix.needsUpdate=true
 }
 let seed=1597;
 function rand(a,b){seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296}
 const env=(key,...args)=>place(court,shore,key,...args);
 const build=(key,x,z,yaw=0,y=.15,k=1)=>place(court,houses,key,x,y,z,k,yaw,true);
 const actor=(id,x,y,z,s,angle)=>place(court,people,id,x,y,z,s,angle,true);
 place(layer,shore,'Flagstones',0,0,0);
 for(const s of [-1,1])env('GardenBank',s*18.37,0,-11.08);
 env('GardenBank',0,0,-20.63);
 build('MoonWall',-15.86,-13.16,.034);
 build('WaterHall',-23.8,-12.64,.093,.156,1.03);
 build('Gallery',-12.4,-18.017,.083);
 build('RainPavilion',-8.117,-11.473,-.164,.014,1.024);
 build('WoodBridge',0,-11.94,0,.029);
 build('WaterHall',13.22,-11.931,-.036,.073,1.08);
 build('Gallery',22.071,-13.925,.172);
 build('MoonWall',8.44,-16.366,-.13);
 build('RainPavilion',28.13,-11.87,.39);
 env('Landing',-18.16,.036,-8.81,.994,-.08,true);
 env('Landing',8.04,.041,-8.93,1,-.084,true);
 const poet=actor('MingScholar',-7.768,.362,-10.763,.97,-.47);
 const walker=actor('RainWalker',1.831,.169+1.38*(1-(1.831/6)**2),-11.997,1,-.88);
 actor('RainWalker',-15.936,.155,-12.545,.951,1.14);
 actor('MingScholar',12.71,.481,-10.48,1,.633);
 actor('RainWalker',8.12,.034,-8.13,.927,.034);
 actor('MingScholar',21.77,.162,-11.61,.961,-.61);
 const woodland=[],understory=[],fringe=[],clumps=[],blooms=[],pads=[],buds=[],petals=[],leaves=[],sedges=[],wild=[];
 for(let i=0;i<101;i++){
  const x=rand(-37,36);
  woodland.push([x,.099,rand(-26,-21.13),rand(.913,2.211),i]);
  understory.push([x,.122,rand(-21,-19.04),rand(1.17,2.43),i])
 }
 for(let j=0;j<114;j++){
  const x=rand(-31,31);
  if(Math.abs(x)<6.14||Math.abs(x+15.86)<1.71||Math.abs(x-8.15)<1.87)continue;
  const z=rand(-12.79,-11.33);
  if(Math.abs(x-13.22)>4.07&&Math.abs(x+8.117)>1.88)fringe.push([x,.119,z,rand(.643,1.49),j]);
  sedges.push([x,L+.062,rand(-11.02,-10.63),rand(.67,1.33),j])
 }
 for(let x of [-27,-19.561,-11.303,-5.89,5.87,8.686,18.814,25.314,33.77]){
  const ob=place(court,{getObjectByName:plant},'Willow',x,.074,Math.abs(x)<6?-19.319:-12.341,rand(1.036,1.54),x,true);
  ob.scale.z*=.853;
 }
 populate(court,plant('Pine'),woodland);populate(court,plant('Grove'),understory);populate(court,plant('Grove'),fringe);
 populate(court,named(shore,'Moss'),sedges);
 for(let x=86;x<129;x+=.63){
  let a=-Math.atan(.01*(x-10));
  for(const d of [-1,1]){
   wild.push([x,.005,road(x)+d*rand(1.18,1.51),rand(.62,1.06),a]);
  }
  if((x-87)%4.113<2.911)clumps.push([x,-.08,road(x)-1.39,rand(.35,.68),a+rand(-.052,.147)]);
 }
 populate(layer,named(shared,'Wildflowers'),wild);populate(layer,plant('Thicket'),clumps,true);
 for(const x of [91.77,102.021,113.71,122.3]){
  const o=place(layer,{getObjectByName:plant},'Willow',x,0,road(x)-1.362,rand(1,1.19),-Math.atan(.01*(x-10)),true);
  o.scale.z=.411;
 }
 // Lotus beds grow along both faces of the causeway. A clear channel is left for each hull.
 for(let j=0;j<395;j++){
  const x=rand(87,125),d=j%4===0?-1:1;
  const depth=rand(1.445,d===1?4.8:2.28),z=road(x)+d*depth*Math.hypot(1,.01*(x-10));
  if(x<92&&d===1||d===1&&Math.cos(1.62*x)<-.53)continue;
  const pose=[x,L,z,rand(.61,1.18),j*2.41];
  if(j%11===0)buds.push(pose);
  else if(j%8===0)petals.push(pose);
  else if(j%4===3)leaves.push(pose);
  else{
   pads.push([x,L+rand(.014,.056),z,rand(.7,1.354),j]);
   if(j%9===0)blooms.push(pose)
  }
 }
 for(let j=0;j<130;j++){
  const x=rand(-25,29),z=rand(-10.11,-7.46);
  if(Math.abs(x+18)<1.66||Math.abs(x-8.17)<1.67||Math.abs(x)<5.73)continue;
  pads.push([x,L+.032,z,rand(.94,1.45),j]);
  if(j%4===1)blooms.push([x,L,z,rand(.749,1.54),j]);
 }
 for(let [s,k] of [[buds,'PinkBud'],[petals,'PinkLotus'],[leaves,'CupLeaf']]){
  const a=named(shore,k);bend(a,time);populate(layer,a,s)
 }
 // Separate local poses in the second bed from world coordinates by type.
 for(let [s,k] of [[pads,'Pad'],[blooms,'Bloom']]){
  populate(layer,plant(k),s.filter(p=>p[0]>80));
  populate(court,plant(k),s.filter(p=>p[0]<80));
 }
 const showBoat=place(court,vessels,'TerraceBoat',0,L,-5.777,.916,.064,true);
 const collector=place(court,vessels,'LotusSkiff',0,L,-4.98,1.012,PI-.041,true);
 const picker=place(collector,people,'LotusPicker',.591,.244,.046,.998,PI+.139,true);
 const guest=place(showBoat,people,'MingScholar',.298,.451,-.083,.879,-.1,true);
 const docked=place(court,vessels,'TerraceBoat',24.53,L,-8.813,.79,-.031);
 place(docked,people,'MingScholar',1.761,.45,-.091,.948,.21);
 function drive(g,large){
  const sailor=place(g,shared,'Boatman',large?-2.789:-1.355,large?.45:.185,.042,.907,1.5,true);
  const oar=named(g,large?'Helm':'Scull');
  return t=>{
   oar.rotation.y=.261*sin(2.81*t);oar.rotation.z=.057*cos(2.81*t);
   const axis=V(.928,.958,-.708).applyQuaternion(oar.quaternion).normalize();
   const rel=oar.position.clone().sub(sailor.position),dot=axis.dot(rel);
   const l=sailor.scale.x*Math.hypot(1.024,.245);
   const contact=rel.addScaledVector(axis,Math.sqrt(dot*dot+l*l-rel.lengthSq())-dot);
   const lean=Math.atan2(Math.hypot(contact.x,contact.z),contact.y)-Math.atan2(.245,1.024);
   sailor.rotation.set(lean,Math.atan2(contact.x,contact.z),0,'YXZ')
  }
 }
 const sweep=drive(showBoat,true),scull=drive(collector,false);
 const gazebo=place(scene,shore,'Landing',87.802,-.012,35.419,1.042,-.689,true);
 const canopy=place(scene,shore,'InkParasol',86.487,1.78,36.725,1.249,-.477,false);
 const base=place(scene,shore,'ParasolBase',86.816,-.032,36.084,1.046,-.477);
 canopy.rotation.order='YXZ';canopy.rotation.x=-.166;
 // The centre of the bamboo spar gives the projected seam for the passage.
 const mark=V();
 wovenWipe(layer,cut,true);
 return t=>{
  opening.visible=t<.084;north.visible=!opening.visible;
  const nod=sin(t*1.79);
  canopy.rotation.x=-.166+.016*nod;canopy.rotation.z=.15+.043*cos(t*1.76);
  canopy.updateMatrixWorld(true);
  const enabled=t>.096&&t<3.265;
  base.visible=gazebo.visible=canopy.visible=enabled;
  cut.value=t<.5?2:t>2.51?-2:mark.set(0,0,.064).applyMatrix4(canopy.matrixWorld).project(camera).x;
  layer.visible=cut.value<1.021;old.visible=cut.value> -1.021;
  sweep(t);scull(t+.39);
  showBoat.position.x=-12.51+.684*t;
  collector.position.x=13.36-1.036*t;
  for(let [j,o] of [showBoat,collector,docked].entries()){
   o.position.y=L+.027*sin(2.4*t+j);
   o.rotation.x=.016*cos(2.25*t+j);o.rotation.z=.014*sin(2.14*t+.71*j)
  }
  picker.rotation.y=PI+.25*cos(t*1.48);picker.rotation.x=.09+.069*sin(t*2.04);
  guest.rotation.y=.14+.284*cos(t*1.38);
  walker.rotation.y=-.867+.113*nod;poet.rotation.y=-.401+.194*cos(t*1.677)
 }
}
