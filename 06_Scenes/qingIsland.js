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
  const alt=(await loader.loadAsync(new URL('../04_Clothing/Qing/'+key+'.glb',import.meta.url).href)).scene;
  const root=alt.children[0];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const target=o.name.startsWith('mesh_')?named(vehicle,o.parent.name).children[o.parent.children.indexOf(o)]:named(vehicle,o.name);
   if(!target?.isMesh)throw Error('衣片 '+o.parent.name+' / '+o.name);
   const clr=target.geometry.attributes.color,dyed=o.geometry.attributes.color;
   if(clr.count!==dyed.count||clr.itemSize!==4)throw Error('衣装几何不一致 '+o.name);
   const a=clr.array.slice(),b=dyed.array;
   const mask=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])mask.push(i);
   // Time the front-to-back colour change to the passing hanging lantern.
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
    const i=mask[j],u=smooth(t+delay[j],1.261,1.446);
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

// Billboards are used only for optical halos. Their world-space centres
// are the lamp locations. Depth testing occludes them behind the riders.
function glints(parent,coords){
 const g=new T.BufferGeometry(),points=[],radius=[],seed=[],tints=[];
 coords.forEach(([x,y,z,size,kind],i)=>{
  points.push(x,y,z);radius.push(size);seed.push(i*2.417);
  tints.push(...(kind===1?[1.,.191,.026]:kind===2?[1.,.573,.144]:[1.,.342,.047]))
 });
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('radius',new T.Float32BufferAttribute(radius,1));
 g.setAttribute('tint',new T.Float32BufferAttribute(tints,3));
 g.setAttribute('seed',new T.Float32BufferAttribute(seed,1));
 const stamp={value:0},scale={value:720};
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{stamp,scale},
 vertexShader:`uniform float stamp,scale;
 attribute float radius,seed;attribute vec3 tint;varying vec3 glow;
 void main(){
  vec4 q=modelViewMatrix*vec4(position,1.);
  q.xyz-=normalize(q.xyz)*.135;
  gl_Position=projectionMatrix*q;
  gl_PointSize=clamp(radius*scale*projectionMatrix[1][1]*.5/(-q.z),.5,338.);
  glow=tint*smoothstep(1.16,2.77,stamp)*(.79+.075*sin(stamp*3.+seed));
 }`,
 fragmentShader:`varying vec3 glow;
 void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);
  float intensity=exp(-d*20.)*.202+exp(-d*127.)*.316;
  gl_FragColor=vec4(glow*intensity,1.);
 }`});
 const obj=new T.Points(g,m);obj.renderOrder=6;parent.add(obj);
 obj.onBeforeRender=renderer=>{scale.value=renderer.getRenderTarget()?.height||720};
 return t=>{stamp.value=t;obj.visible=t>1.241}
}
// All coordinates on the island use the centre tangent of the causeway as X.
export async function mountIsland({scene,loader,plant,populate,shared,camera,cut,time}){
 const [shore,houses,vessels,people]=await Promise.all(['05_Environments/qingShore','05_Environments/qingGarden','05_Environments/qingBoat','02_Characters/qingPeople'].map(async key=>(await loader.loadAsync(new URL('../'+key+'.glb',import.meta.url).href)).scene));
 const layer=new T.Group(),old=named(scene,'荷塘听雨'),court=new T.Group();
 layer.name='三潭印月';scene.add(layer);layer.add(court);
 const theta=-Math.atan(1.24);
 court.position.set(134,0,road(134));court.rotation.y=theta;
 reverseEdge(old);
 const ridge=named(scene,'Hills').clone();ridge.scale.set(1.7,.622,1.574);
 ridge.position.set(117,0,77);layer.add(ridge);
 let seed=1789;
 function rand(a,b){seed=(1664525*seed+1013904223)>>>0;return a+(b-a)*seed/4294967296}
 const env=(key,...args)=>place(court,shore,key,...args);
 const build=(key,x,z,yaw=0,y=.041,k=1)=>place(court,houses,key,x,y,z,k,yaw,true);
 const actor=(id,x,y,z,s,angle)=>place(court,people,id,x,y,z,s,angle,true);
 place(layer,shore,'Masonry',0,0,0);
 const path=place(scene,shore,'MoonPath',0,0,0);
 path.traverse(o=>{if(o.isMesh)o.material=groundMaterial(o.material)});
 build('ZigzagBridge',-18.734,-15.32);
 build('QingPavilion',-6.952,-15.32);
 build('LakeChamber',-31.121,-15.32,.084);
 build('LakeChamber',20.318,-16.54,-.097);
 build('ZigzagBridge',32.41,-16.296,-.064);
 build('QingPavilion',44.01,-15.5,-.13,0,.883);
 env('Quay',17.431,.115,-11.383,1.053,.043,true);
 env('Quay',-7.097,.13,-10.881,.835,-.017,true);
 const lady=actor('LanternLady',-18.307,.476,-15.31,1,-.62);
 actor('QingGuest',-19.493,.476,-15.517,.977,.236);
 const man=actor('QingGuest',-7.309,.476,-13.767,1.02,.39);
 actor('LanternLady',17.169,.011,-10.033,.996,-.193);
 actor('QingGuest',20.71,.474,-14.744,1,-.3);
 actor('LanternLady',28.236,.471,-15.09,1.007,.621);
 const farBlooms=[],grass=[],pine=[],lilies=[],pads=[],thicket=[],fire=[],blooms=[],petals=[],cups=[],wild=[],bank=[];
 for(let [x,z,k] of [[-34,-20,1.13],[-7,-20,1.193],[20.6,-21,1.526],[43.5,-20,1.2],[-19,-31,1.39],[-2,-36,1.666],[19,-37,1.45],[37,-32,1.53]]){
  env('Shoal',x,.024,z,k,.016);
  for(let j=0;j<19;j++){
   const a=j*2.4,d=rand(.213,.737);
   const px=x+9.1*k*d*cos(a),pz=z+4.8*k*d*sin(a);
   pine.push([px,.097,pz,k*rand(.44,.89),j]);
   grass.push([px,.147,pz,k*rand(.844,1.45),j]);
  }
  for(let i=0;i<30;i++){
   const a=PI*i/30;
   bank.push([x+7.31*k*cos(a),.048,z+3.825*k*sin(a),rand(.367,.87),i]);
  }
 }
 for(let [x,z,k] of [[-26.166,-18.976,1.13],[-12.637,-17.766,1.027],[-2.037,-17.617,1.26],[13.094,-19.761,1.246],[24.798,-17.866,1.13],[36,-29,1.328],[40.288,-18.02,1.196]]){
  const w=place(court,{getObjectByName:plant},'Willow',x,.137,z,k,x,true);
  w.scale.z*=.794
 }
 populate(court,plant('Pine'),pine);populate(court,plant('Grove'),grass);populate(court,plant('Grove'),bank);
 // Stylised spacing for a moving close-up. The axes of the three stones form an equilateral triangle.
 const side=11.753,x0=6.628;
 for(const [u,d,yaw] of [[-side/2,0,.224],[side/2,0,-.167],[0,-side*Math.sqrt(.75),.055]]){
  const angle=-.1;
  const x=x0+u*cos(angle)-d*sin(angle),z=-6.88+u*sin(angle)+d*cos(angle);
  const tower=env('StonePagoda',x,L,z,1,yaw,true);
  tower.traverse(o=>{if(!o.isMesh)return;
   o.material=o.material.clone();
   if(o.material.emissive.r>0)o.material.emissiveIntensity=2.137;else o.material.emissive.setHex(0x162335)});
  fire.push([x,z]);
 }
 const lamps=[];
 for(const x of [122.73,127.88,130.981,139.343,145.571,149.471,153.666]){
  const m=place(layer,shore,'PathLamp',x,-.01,road(x)-1.338,.842,-Math.atan((x-10)*.01));
  lamps.push([x,.595,road(x)-1.181,1.572,0])
 }
 for(const x of [123.178,128.237,144.831,153.115,157.818]){
  const w=place(layer,{getObjectByName:plant},'Willow',x,0,road(x)-1.386,rand(.991,1.125),-Math.atan(.01*(x-10)),true);
  w.scale.z=.32
 }
 for(let x=119;x<161;x+=.566){
  let a=-Math.atan(.01*(x-10));
  for(const d of [-1,1])wild.push([x,-.015,road(x)+d*rand(1.243,1.493),rand(.61,.985),a]);
  if((x+5)%4.49<2.576)thicket.push([x,-.087,road(x)-1.389,rand(.354,.63),a+rand(-.089,.04)]);
 }
 populate(layer,named(shared,'Wildflowers'),wild);populate(layer,plant('Thicket'),thicket,true);
 for(let j=0;j<394;j++){
  const x=rand(121,156),d=j%3===0?-1:1;
  const depth=rand(1.456,d===1?5.14:2.602),z=road(x)+d*depth*Math.hypot(1,.01*(x-10));
  if(d===1&&Math.cos(1.857*x)<-.413)continue;
  const pose=[x,L,z,rand(.617,1.034),j*2.41];
  if(j%9===0)petals.push(pose);
  else if(j%4===1)cups.push(pose);
  else{
   pads.push([x,L+rand(.021,.053),z,rand(.76,1.293),j]);
   if(j%8===0)blooms.push(pose)
  }
 }
 for(let j=0;j<134;j++){
  let x=rand(-29,36);
  if(x>-2&&x<16.2)continue;
  const z=rand(-13.01,-9.49);
  if(Math.abs(x+7)<1.399||Math.abs(x-17.463)<1.57)continue;
  lilies.push([x,L+.044,z,rand(.83,1.35),j]);
  if(j%4===0)farBlooms.push([x,L,z,rand(.819,1.29),j])
 }
 populate(court,plant('Pad'),lilies);populate(court,plant('Bloom'),farBlooms);
 populate(layer,plant('Pad'),pads);populate(layer,plant('Bloom'),blooms);
 for(let [s,k] of [[cups,'CupLeaf'],[petals,'PinkLotus']]){
  const a=named(shared,k).clone();bend(a,time);populate(layer,a,s)
 }
 const boat=place(court,vessels,'FlatBarge',0,L,-5.294,.91,.041,true);
 const shuttle=place(court,vessels,'CanopyBoat',0,L,-4.191,1.03,PI+.056,true);
 const last=place(court,vessels,'FlatBarge',30.45,L,-7.791,.905,-.074);
 place(last,people,'QingGuest',2.94,.46,-.124,.97,-.24);
 const passenger=place(boat,people,'LanternLady',3.035,.454,-.145,.993,.091,true);
 function row(g,large){
  const rower=place(g,shared,'Boatman',large?-3.207:-1.785,large?.45:.185,.041,.891,1.5,true);
  const o=named(g,large?'Helm':'Scull');
  return t=>{
   o.rotation.y=.258*sin(2.77*t);o.rotation.z=.061*cos(2.77*t);
   const axis=V(.928,.958,-.708).applyQuaternion(o.quaternion).normalize();
   const rel=o.position.clone().sub(rower.position),dot=axis.dot(rel);
   const l=rower.scale.x*Math.hypot(1.024,.245);
   const contact=rel.addScaledVector(axis,Math.sqrt(dot*dot+l*l-rel.lengthSq())-dot);
   const lean=Math.atan2(Math.hypot(contact.x,contact.z),contact.y)-Math.atan2(.245,1.024);
   rower.rotation.set(lean,Math.atan2(contact.x,contact.z),0,'YXZ')
  }
 }
 const scull=row(boat,true),helm=row(shuttle,false);
 // A single lamp suspended from the landing hides the change of clothes and scenery.
 const pier=place(scene,shore,'Quay',119.551,.067,66.164,1.285,-.844,true);
 const frame=place(scene,shore,'LampStand',118.271,.055,67.306,1,-.782,true);
 const lantern=place(scene,shore,'PalaceLantern',118.271,1.731,67.306,1,-.782);
 const mark=V();
 const centres=fire.flatMap(([x,z])=>[[x,.123,z+.46,1.411,2],[x-.368,.124,z+.206,.762,0],[x+.368,.124,z+.206,.762,0]]);
 for(let j=0;j<8;j++){
  const a=j*PI*.25+.394;
  centres.push([-6.952+3.493*sin(a),3.156,-15.32+3.493*cos(a),2.862,1])
 }
 for(const x of [17.154,23.279])centres.push([x,2.547,-14.103,2.16,1]);
 centres.push([17.445,.862,-9.683,1.835,0]);
 const glimmer=[glints(court,centres),glints(layer,lamps),glints(boat,[-2.27,0,2.27].map(x=>[x,1.702,1.29,2.14,1])),glints(shuttle,[[1.73,.801,.381,1.391,0]])];
 // Remove stems that would poke through this landing when the camera rounds the bend.
 for(const o of old.children){
  if(!o.isInstancedMesh||!['CupLeafPatch','PinkLotusPatch','PinkBudPatch','BloomPatch','PadPatch'].includes(o.name))continue;
  const m=new T.Matrix4();
  for(let j=0;j<o.count;j++){
   o.getMatrixAt(j,m);
   const d=V().setFromMatrixPosition(m).sub(pier.position).applyAxisAngle(V(0,1,0),.844);
   if(abs(d.x)<1.857&&abs(d.z)<3.511){
    m.elements[13]-=4;o.setMatrixAt(j,m)
   }
  }
  o.instanceMatrix.needsUpdate=true
 }
 wovenWipe(layer,cut,true);
 return t=>{
  const on=t>.18&&t<2.69;
  lantern.visible=frame.visible=pier.visible=on;
  lantern.rotation.z=.041*sin(4.18*t);
  lantern.rotation.y=-.782+.183*sin(2.15*t);lantern.position.x=118.271+.034*sin(4.18*t);
  lantern.updateMatrixWorld(true);
  cut.value=t<.49?2:t>2.396?-2:mark.set(0,0,0).applyMatrix4(lantern.matrixWorld).project(camera).x;
  layer.visible=cut.value<1.022;old.visible=cut.value> -1.022;
  for(const update of glimmer)update(t);
  scull(t+.453);helm(t);
  boat.position.x=-15.034+.757*t;
  shuttle.position.x=23.112-.721*t;
  for(let [j,o] of [boat,shuttle,last].entries()){
   o.position.y=L+.02*sin(2.48*t+j);
   o.rotation.x=.015*cos(2.3*t+j);o.rotation.z=.009*sin(2.188*t+.638*j)
  }
  man.rotation.y=.31+.204*sin(1.41*t);
  lady.rotation.y=-.62+.161*cos(1.678*t);passenger.rotation.y=.08+.206*sin(1.576*t);
  path.visible=t>.22;
 }
}
