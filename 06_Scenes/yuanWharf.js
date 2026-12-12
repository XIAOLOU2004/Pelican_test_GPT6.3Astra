import * as T from '../vendor/three.module.js';
import {road, lakeLevel as L} from './path.js';
import {groundMaterial} from './optics.js';

const smooth=T.MathUtils.smootherstep;
const {sin,cos}=Math;
const named=(g,s)=>{const o=g.getObjectByName(s);if(!o)throw Error(s+' 缺失');return o};
// The approved meshes stay in the rider rig. Only RGB is interpolated, from
// stored source colours so that seeking in either direction is deterministic.
export async function changeDyes(vehicle,loader){
 const dye=[];
 vehicle.updateMatrixWorld(true);
 await Promise.all(['legs','robe','traveler'].map(async key=>{
  const alt=(await loader.loadAsync(new URL('../04_Clothing/Yuan/'+key+'.glb',import.meta.url).href)).scene;
  const root=alt.children[0];
  root.traverse(o=>{
   if(!o.isMesh)return;
   const target=o.name.startsWith('mesh_')?named(vehicle,o.parent.name).children[o.parent.children.indexOf(o)]:named(vehicle,o.name);
   if(!target?.isMesh)throw Error('衣片 '+o.parent.name+' / '+o.name);
   const clr=target.geometry.attributes.color,dyed=o.geometry.attributes.color;
   if(clr.count!==dyed.count||clr.itemSize!==4)throw Error('衣装几何不一致 '+o.name);
   const a=clr.array.slice(),b=dyed.array;
   const mask=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])mask.push(i);
   // Time the front-to-back colour change to the passing brocade.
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
  const w=smooth(t,.7,1.81);
  if(w===previous)return;
  for(const {clr,a,b,mask,delay} of dye){
   for(let j=0;j<mask.length;j++){
    const i=mask[j],u=smooth(t+delay[j],1.03,1.39);
    clr.array[i]=Math.round(a[i]+(b[i]-a[i])*u)
   }
   clr.needsUpdate=true
  }
  previous=w
 }
}

const V=(...p)=>new T.Vector3(...p);
function breeze(node,clock,kind){
 node.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const mat=mesh.material=mesh.material.clone();
  mat.customProgramCacheKey=()=>kind+'Silk';
  mat.onBeforeCompile=shader=>{
   shader.uniforms.air=clock;
   let weight=kind==='loom'?'smoothstep(.0,3.,3.47-position.y)':kind==='roof'?'smoothstep(1.34,1.64,position.z)*smoothstep(.0,.48,2.57-position.y)':'smoothstep(0.,2.,2.855-position.y)';
   shader.vertexShader='uniform float air;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float f=${weight};
    float u=air*2.46+position.y*2.28+position.x*.87;
    transformed.z+=f*(.183*sin(u)+.063*sin(1.93*u+position.x*3.5));
    transformed.x+=f*(.097*cos(air*2.85+position.y)+.033*sin(u));
    transformed.y+=f*(.028+.028*cos(u*1.1));
   `);
  }
 })
}
// Each stage has a separate material set. Keep the shared path fully opaque.
export function dissolve(root){
 const map=new Map();
 root.traverse(o=>{
  if(!o.isMesh)return;
  if(!map.has(o.material)){
   const m=o.material.clone();
   m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey;
   map.set(o.material,m)
  }
  o.material=map.get(o.material)
 });
 return v=>{
  root.visible=v>.0001;
  for(const m of map.values()){
   m.opacity=v;
   if(m.transparent!==(v<1)){m.transparent=v<1;m.needsUpdate=true}
  }
 }
}
// Project the actual hanging silk through the active lens. The two quays
// meet at that line, without translucent geometry bleeding through the road.
export function wovenWipe(root,cut,next){
 const choices=new Map();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const mat=o.material;
  if(!choices.has(mat)){
   const m=mat.clone(),tag=mat.customProgramCacheKey();
   m.customProgramCacheKey=()=>tag+'BrocadeWipe'+Number(next);
   m.onBeforeCompile=(shader,renderer)=>{
    mat.onBeforeCompile(shader,renderer);
    shader.uniforms.selvedge=cut;
    shader.vertexShader='varying vec2 clipX;\n'+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     clipX=gl_Position.xw;
    `);
    shader.fragmentShader='uniform float selvedge; varying vec2 clipX;\n'+shader.fragmentShader.replace('void main() {',`
     void main() {
      if(clipX.x ${next?'<':'>='} selvedge*clipX.y) discard;
    `);
   };
   choices.set(mat,m)
  }
  o.material=choices.get(mat)
 })
}
export async function mountBrocade({scene,loader,plant,populate,time,shared,camera,cut}){
 const [foreshore,architecture,fleet,people]=await Promise.all(['05_Environments/yuanShore','05_Environments/yuanBazaar','05_Environments/yuanBoat','02_Characters/yuanPeople'].map(async path=>(await loader.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene));
 const layer=new T.Group(),land=new T.Group();layer.name='湖滨锦市';scene.add(layer);
 const alpha=.569;
 land.position.set(79.44,0,8.47);land.rotation.y=-alpha;layer.add(land);
 function place(parent,source,name,x,y,z,s=1,a=0,cast=false){
  const m=named(source,name).clone();m.position.set(x,y,z);m.rotation.y=a;m.scale.setScalar(s);
  m.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=cast}});
  parent.add(m);return m
 }
 const shore=(id,...args)=>place(land,foreshore,id,...args);
 const path=place(scene,foreshore,'Embankment',0,0,0);
 path.traverse(o=>{if(o.isMesh)o.material=groundMaterial(o.material)});
 shore('Wharf',0,0,0);
 const house=place(land,architecture,'BrocadeHouse',.29,.146,-2.62,1.05,.012,true);
 const tent=place(land,architecture,'CarpetStand',-6.03,.146,-1.67,1.02,.146,true);
 place(land,architecture,'MerchantsHall',10.09,.142,-3.32,1.065,-.096,true);
 const second=place(land,architecture,'CarpetStand',17.44,.143,-2.51,1.03,-.106,true);
 breeze(named(house,'SilkDrapes'),time,'hang');
 for(const t of [tent,second])breeze(named(t,'CarpetRoof'),time,'roof');
 shore('Hamlet',.6,.14,-11.15,1.08,.073);
 shore('Hamlet',21,.09,-10.64,.93,-.15);
 shore('Hamlet',11.12,.42,-13.24,1.18,.013);
 shore('Pier',-3.05,0,2.28,1.08,-.045,true);
 shore('Pier',8.03,0,2.14,1.04,.076,true);
 for(const [x,z,k] of [[-3.39,2.11,.85],[-3.51,1.29,.94],[8.3,2.84,.8],[7.43,1.04,.75],[-4.78,-.23,1.06],[4.11,-1.17,.98],[16.08,-.21,.89]])shore('Bales',x,z>1?-.071:.16,z,k,.09,true);
 const actors=[];
 for(const [id,x,y,z,s,angle] of [
  ['Merchant',-1.6,.15,-.57,1.015,1.15],['SilkSeller',-.45,.15,-.68,1,-.52],
  ['YuanPorter',-2.64,-.082,2.82,1,.59],['SilkSeller',-6.8,.155,-.18,.92,.21],
  ['Merchant',6.54,.154,-.583,.95,.89],['YuanPorter',7.38,.15,-.471,1,-1.45],
  ['YuanPorter',8.29,-.084,1.88,.941,-.36],['Merchant',16.22,.156,-.63,.96,.89],
  ['SilkSeller',17.46,.145,-.81,.914,-.563],['YuanPorter',11.07,.158,-.78,.93,1.13]
 ])actors.push([place(land,people,id,x,y,z,s,angle,true),angle]);
 let seed=1297;
 const rand=(a,b)=>{seed=(1664525*seed+1013904223)>>>0;return T.MathUtils.lerp(a,b,seed/4294967296)};
 const pines=[],shoal=[],reeds=[],flora=[],understory=[],wild=[],islet=[];
 for(let k=0;k<57;k++){
  const x=rand(-9.5,30);
  pines.push([x,.1,rand(-15,-12.4),rand(1.04,1.85),k])
 }
 for(const x of [-8.25,5.29,14.91,20.67,23.14,27.44,29]){
  const tree=shore('GoldenTree',x,.172,rand(-2.07,-.67),rand(.79,1.25),x,true);
  if(x>9)tree.scale.x*=.93;
  for(let j=0;j<8;j++)understory.push([x+rand(-1.39,1.39),.126,rand(-1.41,-.2),rand(.61,1.162),j]);
 }
 for(let i=0;i<46;i++){
  const x=rand(-8,28),z=rand(-6,-3.55);
  if(x>=20||x< -5){understory.push([x,.12,z,rand(.9,1.85),i])}
 }
 // A wooded islet leaves a band of open water before the first shops.
 const isl=place(layer,foreshore,'IslandPines',68,.03,-19.36,1.25,-.245);
 for(let j=0;j<75;j++){
  let a=j*2.4,q=rand(.19,.864);
  islet.push([11.76*q*cos(a),-1.84+6.35*(1-q*q),5.74*q*sin(a),rand(.51,1.17),j])
 }
 populate(isl,plant('Pine'),islet);
 const rim=Array.from({length:134},(_,i)=>{
  const a=i*2.4,q=.72+.201*(.5+.5*cos(i*5.57));
  return [12.35*q*cos(a),-1.6+6.82*(1-q*q),6.51*q*sin(a),1.63+.44*cos(i*3),a]
 });
 populate(isl,plant('Grove'),rim);
 populate(land,plant('Pine'),pines);populate(land,plant('Grove'),understory);
 for(let x of [62.99,76.71,89.32,96.63,105.4]){
  const tr=place(layer,foreshore,'GoldenTree',x,0,road(x)-1.362,rand(.9,1.16),-Math.atan(.01*(x-10)),true);
  tr.scale.z=.51;
 }
 for(let x=62;x<98;x+=.86)for(const s of [-1,1]){
  wild.push([x,.01,road(x)+s*rand(1.19,1.52),rand(.74,1),-Math.atan(.01*(x-10))])
 }
 for(let [x,d,s] of [[63,-1,8],[65.32,-1,4],[69.48,-1,7],[75.97,-1,9],[80.11,-1,6],[83.82,-1,5],[87.48,-1,6],[91.87,-1,7]]){
  const clump=[];
  for(let i=0;i<s;i++){
   const a=x+rand(-1.15,1.21);
   clump.push([a,-.13,road(a)+d*1.37,rand(.37,.77),rand(0,6.28)])
  }
  populate(layer,plant('Thicket'),clump,true);
 }
 for(let j=0;j<160;j++){
  let x=rand(60.98,95),z=road(x)+(j%2?-1:1)*rand(2.13,3.69);
  if((x>66&&x<71||x>77&&x<81)&&z<road(x))continue;
  if(j%6===0)reeds.push([x,L,z,rand(.8,1.24),rand(0,4)]);
  else shoal.push([x,L+rand(.012,.05),z,rand(.51,1.19),rand(0,6)]);
  if(j%15===0)flora.push([x,L,z,rand(.72,1.02),j]);
 }
 populate(layer,named(foreshore,'Reeds'),reeds);populate(layer,named(shared,'Wildflowers'),wild);
 populate(layer,plant('Pad'),shoal);populate(layer,plant('Bloom'),flora);
 // Hanging silk on the near pier is the physical wipe between the two eras.
 const rack=place(scene,foreshore,'SilkFrame',57.65,-.028,road(58.4)+2.31,1.13,-.45,true);
 rack.scale.z=.54;
 for(const tag of ['Saffron','Madder'])breeze(named(rack,tag),time,'loom');
 const rackFade=dissolve(rack);
 const boat=place(layer,fleet,'RoundBarge',0,L,0,.963,-.421,true);
 const punter=place(boat,shared,'Boatman',-1.53,2,.59,.90,.32,true);
 const pole=named(boat,'PuntPole');
 const cargo=place(layer,fleet,'SilkSkiff',0,L,0,1.064,Math.PI-.62,true);
 const paddle=named(cargo,'SilkOar');
 const rower=place(cargo,shared,'Boatman',-1.357,.23,.033,.882,1.47);
 const near=place(layer,fleet,'SilkSkiff',62,L,-2,.96,-.17);
 const other=place(near,shared,'Boatman',-1.357,.23,.033,.882,1.51);
 // Intersect the handle with the reach sphere of the boatman's joined hands.
 function steer(sailor,oar){
  const axis=V(.928,.958,-.708).applyQuaternion(oar.quaternion).normalize();
  const rel=oar.position.clone().sub(sailor.position),dot=axis.dot(rel);
  const arm=sailor.scale.x*Math.hypot(1.024,.245);
  const contact=rel.addScaledVector(axis,Math.sqrt(dot*dot+arm*arm-rel.lengthSq())-dot);
  const lean=Math.atan2(Math.hypot(contact.x,contact.z),contact.y)-Math.atan2(.245,1.024);
  sailor.rotation.set(lean,Math.atan2(contact.x,contact.z),0,'YXZ')
 }
 steer(other,named(near,'SilkOar'));
 const last=place(layer,fleet,'RoundBarge',93.3,L,21.44,.931,Math.PI-.51);
 place(last,shared,'Boatman',-1.53,2,.59,.9,.32);
 const leaves=[],leaf=named(foreshore,'LooseLeaf');
 const falling=new T.InstancedMesh(leaf.geometry,leaf.material,68);
 falling.instanceMatrix.setUsage(T.DynamicDrawUsage);falling.frustumCulled=false;layer.add(falling);
 for(let j=0;j<68;j++){
  const x=rand(60.2,94),z=road(x)+rand(-2.5,1.2),scale=rand(.54,1.11);
  leaves.push([new T.Object3D(),x,z,rand(0,5.6),rand(.69,1.51),scale,j])
 }
 wovenWipe(layer,cut,true);
 const mark=V();rack.updateMatrixWorld(true);
 return t=>{
  rackFade(smooth(t,.03,.38));
  cut.value=t<.39?2:t>2.42?-2:mark.set(.287,1.8,.12).applyMatrix4(rack.matrixWorld).project(camera).x;
  layer.visible=cut.value<1.02;
  const x=67.82+t*.344;
  boat.position.set(x,L+.019*sin(2.71*t),road(x)-6.54);
  boat.rotation.x=.011*cos(t*1.67);boat.rotation.z=.008*sin(t*2.55);
  pole.rotation.z=.125*sin(2.1*t);pole.rotation.x=.022*cos(2.1*t);
  punter.rotation.y=.32+.035*sin(t*2.1);
  const c=84.88-t*.75;
  cargo.position.set(c,L+.017*cos(t*2.93),road(c)-5.48);
  cargo.rotation.x=.015*sin(t*2.63);
  paddle.rotation.y=.22*sin(3*t);paddle.rotation.z=.04*cos(3*t);
  steer(rower,paddle);
  near.position.x=62+.04*sin(t*1.45);near.position.y=L+.02*cos(t*2.95);last.rotation.z=.009*sin(t*2.18);
  actors.forEach(([o,a],j)=>{o.rotation.y=a+.142*cos(t*1.45+j);o.rotation.x=.026*sin(1.89*t+j)});
  for(const [o,x,z,at,s,scale,j] of leaves){
   const u=(at+t*s)%5.6;
   o.position.set(x+.61*u+.238*cos(u*3+x),Math.max(.023,5.45-u+.088*cos(u*8+z)),z+.23*sin(2*u+x));
   o.rotation.set(.41+sin(u*4+x),u*2+z,.93*sin(5*u+z));
   o.scale.setScalar(scale*smooth(u,0,.38)*(1-smooth(u,5.12,5.49)));o.updateMatrix();falling.setMatrixAt(j,o.matrix);
  }
  falling.instanceMatrix.needsUpdate=true;
 }
}