import {createMarket,silkTransition} from './songMarket.js';
import * as T from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {setupChain} from './chain.js';
import {fitRiders} from './riders.js';
import {seconds,road,lakeLevel as L,motion} from './path.js';
import {lens,contact,skyMaterial,groundMaterial} from './optics.js';
const V=(...p)=>new T.Vector3(...p),mix=T.MathUtils.lerp,smooth=T.MathUtils.smootherstep;
const PI=Math.PI;
const requireNode=(model,name)=>{const o=model.getObjectByName(name);if(!o)throw Error(name+' 缺失');return o};
function populate(scene,model,poses,shadow=false){
 model.updateMatrixWorld(true);
 model.traverse(o=>{
  if(!o.isMesh)return;
  const batch=new T.InstancedMesh(o.geometry,o.material,poses.length);
  const place=new T.Object3D();batch.receiveShadow=true;batch.castShadow=shadow;
  poses.forEach(([x,y,z,s=1,a=0],i)=>{
   place.position.set(x,y,z);place.rotation.y=a;place.scale.setScalar(s);place.updateMatrix();
   batch.setMatrixAt(i,place.matrix.multiply(o.matrixWorld))
  });
  batch.name=model.name+'Patch';scene.add(batch);
 })
}
export async function createSong(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,16/9,.04,260),time={value:0};
 scene.background=new T.Color(0xffebbc);
 scene.fog=new T.FogExp2(0xb8d2cd,.0164);
 const loader=new GLTFLoader();
 const files=['03_Bicycle/bicycle','05_Environments/lake','05_Environments/architecture','05_Environments/skiff','05_Environments/flora'];
 const [vehicle,lake,buildings,boat,flora]=await Promise.all(files.map(async path=>(await loader.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene));
 const key=new T.DirectionalLight(0xffdfad,3.36);
 key.position.set(2,11,-7.2);key.target.position.set(10,0,0);key.castShadow=true;
 Object.assign(key.shadow.camera,{left:-15,right:15,bottom:-14,top:14,near:.5,far:39});
 key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.00036;key.shadow.normalBias=.027;
 const fill=new T.DirectionalLight(0xffeece,.81);fill.position.set(2,4,6);
 scene.add(new T.HemisphereLight(0xe4f2ff,0xd1b8a2,1.15),key,key.target,fill);
 const get=name=>requireNode(lake,name);
 const water=get('Water'),sky=get('Sky'),shade=get('Shade');
 const fx=lens(renderer,scene,camera,water,time);fx.resize(1280,720);
 sky.material=skyMaterial(fx.sun);sky.frustumCulled=false;sky.renderOrder=-4;shade.removeFromParent();
 const causeway=get('Causeway');
 causeway.traverse(o=>{if(o.isMesh){o.material=groundMaterial(o.material);o.receiveShadow=true}});
 get('Island').receiveShadow=true;
 scene.add(lake);
 let rng=128321;
 const r=(a=0,b=1)=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return mix(a,b,rng/4294967296)};
 function add(model,x,y,z,s=1,rot=0,shadow=true){
  const o=model.clone();o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=rot;o.traverse(m=>{if(m.isMesh){m.castShadow=shadow;m.receiveShadow=true}});scene.add(o);return o
 }
 const arch=name=>requireNode(buildings,name),plant=name=>requireNode(flora,name);
 add(arch('Hall'),11,2.05,-27.3,1,.03,false);
 add(arch('House'),-1,.16,-25.3,1,.54,false);
 add(arch('House'),24,.35,-25.9,.99,-.49,false);
 add(arch('Pavilion'),-6.5,-.13,-3.5,1.02,.36);
 add(arch('Pavilion'),19.5,-.21,-4.05,.9,-.1);
 for(let [x,z,k] of [[-6.5,-3.5,1.14],[19.5,-4.05,.99]]){
  const pad=get('Dock').clone();pad.position.set(x,-.18,z-1.56);pad.scale.set(k*2.64,1,1.17);scene.add(pad)
 }
 const pier=get('Dock');pier.position.set(2.8,0,road(2.8)+1.68);
 const farPier=add(pier,16.4,-.03,-1.3,.99,Math.PI);
 const first=add(boat,1.65,L,road(2.8)+6.77,1,.075);
 const second=add(boat,14.6,L,-6.15,1,-.083);
 const third=add(boat,7,L,-15.88,.94,.12,false);
 const tree=plant('Willow');
 tree.traverse(o=>{if(o.isMesh){
  const m=o.material=o.material.clone();
  m.onBeforeCompile=s=>{
   s.uniforms.breeze=time;
   s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float bend=smoothstep(.53,2.54,length(position.xz));
    transformed.x+=bend*.108*sin(breeze*1.66+position.z*1.4+modelMatrix[3].x+position.y*.78);
    transformed.z+=bend*.071*cos(breeze*1.97+position.x+position.y*.93);
   `);
  };
 }});
 for(const [x,s,a] of [[-8,1.34,1],[-3.8,1.08,0],[5.95,1.17,1.7],[13,1.06,3.7],[23.2,1.32,-1],[30,1.12,.8]]){
  const willow=add(tree,x,0,road(x)-1.38,s,a);
  willow.rotation.y=0;willow.scale.z=.42;willow.scale.x=(x===13||x===5.95)?1:s;
 }
 add(tree,26.63,0,road(26.63)+1.36,1.31,2.11);
 const pines=[],shrubs=[],islandShrubs=[],pads=[],blooms=[];
 for(let i=0;i<43;i++){
  const a=r(0,2*PI);
  let x=11+Math.cos(a)*r(11,16),z=-27+Math.sin(a)*r(4.5,8.1);
  if(z>-26&&Math.abs(x-11)<6.5)continue;
  pines.push([x,z<-25?.48:.16,z,r(.71,1.68),a])
 }
 for(let i=0;i<15;i++)pines.push([r(0,20),1.51,r(-34,-31),r(1.17,2.2),i]);
 for(let i=0;i<140;i++){
  const a=r(0,2*PI);
  const x=11+Math.cos(a)*r(13,18),z=-27+Math.sin(a)*r(6.5,9.54);
  if(Math.abs(x-11)>2||z<-27)islandShrubs.push([x,r(-.45,.52),z,r(.8,2.14),a])
 }
 for(let x of [-7,-3.9,5.95,13.04,20.2,23.5,26]){
  for(let j=0;j<9;j++)shrubs.push([x+r(-1.3,1.3),-.17,road(x)-1.39,r(.36,.9),r(0,6)])
 }
 for(const [cx,cz,count] of [[-3,8,25],[-1.1,7.8,13],[4.94,4,21],[8.9,3.64,23],[15,3.1,27],[18,4.7,17],[23,4.51,22],[4,-3.5,18],[11,-3.91,28],[19,-8,21],[15,-12,21]]){
  for(let i=0;i<count;i++){
   const x=cx+r(-1.83,1.83),z=cz+r(-1,1)+road(x);
   pads.push([x,L+r(.011,.048),z,r(.58,1.33),r(0,6.28)]);
   if(i%6===0)blooms.push([x+.11,L,z-.14,r(.58,1.24),r(0,6)])
  }
 }
 populate(scene,plant('Pine'),pines);
 populate(scene,plant('Grove'),islandShrubs);
 // Each roadside patch culls independently as the camera moves past.
 for(let i=0;i<shrubs.length;i+=9)populate(scene,plant('Thicket'),shrubs.slice(i,i+9),true);
 populate(scene,plant('Pad'),pads);
 populate(scene,plant('Bloom'),blooms);
 const body=vehicle;scene.add(body);
 const act=await fitRiders(body,loader);
 body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const parts=['RearWheel','FrontWheel','Crank','PedalR','PedalL'].map(k=>requireNode(body,k)),chain=setupChain(body);
 for(const x of [-.65,.65,0]){
  const patch=shade.clone();patch.material=contact();patch.position.set(x,.008,0);
  patch.scale.set(x===0?1.4:.24,1,x===0?.37:.096);if(!x)patch.material.uniformsNeedUpdate=true;
  body.add(patch)
 }
 // Local time addresses this 7.5 s chapter. All mechanical motion and the lake
 // use global time, with no held frame at the Tang/Song boundary.
 const dress=await silkTransition(body,loader);
 const market=await createMarket({scene,loader,plant,populate,time});
 const sight=V(),eye=V(),isle=get('Hills');
 const curve=points=>new T.CatmullRomCurve3(points.map(p=>V(...p)),false,'catmullrom',.39);
 const dolly=curve([[-2.73,1.73,7.1],[-3.07,1.54,7.11],[-2.53,1.79,7.95],[-.99,1.95,7.43],[.88,1.61,6.87],[2.04,1.27,6.55],[2.53,1.12,6.12],[1.89,1.54,6.29],[.58,2.7,7.51],[-1.08,3.43,7.71],[-2.06,2.74,7.07]]);
 const rail=curve([[.52,1.558,0],[.57,1.552,0],[.65,1.55,0],[.46,1.71,0],[.39,1.77,0],[.36,1.796,0],[.39,1.775,0],[.28,1.572,0],[.49,1.54,0],[.66,1.51,0],[.57,1.52,0]]);
 const before=V(),goal=V();
 function draw(local){
  const t=local+seconds;time.value=t;
  const {x,z,heading,spin,phase}=motion(t);
  body.position.set(x,0,z);body.rotation.y=heading;act(phase,t);
  // The glances and blinks continue independently from the cycling cadence.
  for(const [tag,moments] of [['BirdEye',[1.14,3.97,6.72]],['Eye',[.92,3.29,5.43]]]){
   const open=1-moments.reduce((a,m)=>a+.957*Math.exp(-(((local-m)/.052)**2)),0);
   for(const side of ['R','L'])requireNode(body,tag+side).scale.y=open
  }
  const turn=Math.exp(-(((local-4.25)/.91)**2));
  const beak=requireNode(body,'BirdHead');
  beak.rotation.y-=.23*turn;requireNode(body,'BirdHat').quaternion.copy(beak.quaternion);
  requireNode(body,'TravelerHead').rotation.y=-.26*turn;
  parts[0].rotation.z=parts[1].rotation.z=spin;parts[2].rotation.z=phase;parts[3].rotation.z=parts[4].rotation.z=-phase;chain(phase);
  [first,second,third].forEach((o,i)=>{
   o.position.y=L+.012*Math.sin(t*2.17+i*1.4);
   o.rotation.x=.016*Math.sin(1.51*t+i*2.4);o.rotation.z=.0045*Math.sin(1.86*t+i)
  });
  const u=Math.min(local/seconds,1),e=smooth(local,.38,1.86);
  dress(local);market(local);
  // Keep an uninterrupted far ridge on the extended reach of the causeway.
  isle.scale.x=1+e*.84;isle.position.x=-8.4*e;
  key.position.set(2+(x-10)*e,11,-7.2+z*e);key.target.position.set(10+(x-10)*e,0,z*e);
  key.color.setHex(0xffdfad).lerp(new T.Color(0xffebc9),e);
  fill.intensity=.81+.21*e;
  scene.fog.color.setHex(0xb8d2cd).lerp(new T.Color(0xbcdadd),e);
  scene.fog.density=.0164-.0018*e;
  dolly.getPoint(u,eye);rail.getPoint(u,sight);
  if(local<.48){
   // Match the incoming camera's position, velocity and framing exactly.
   const w=smooth(local,0,.48);
   before.set(-2.73-.7072*local,1.73-.3276*local,7.1+.0052*local);
   goal.set(.52+.0572*local,1.558-.0104*local,0);
   eye.lerp(before,1-w);sight.lerp(goal,1-w)
  }
  camera.position.set(x+eye.x,eye.y,z+eye.z);sight.add(V(x,0,z));
  camera.lookAt(sight);camera.fov=36.5+2.37*smooth(local,.16,1.88)-4.25*smooth(local,2.44,4.55)+3.92*smooth(local,4.8,6.88);camera.updateProjectionMatrix();
  sky.position.set(x,0,z);
  fx.draw(sight,camera.position.distanceTo(V(x,.85,z)),true,body)
 }
 return {draw,resize:fx.resize,graphics:renderer.getContext().getParameter(renderer.getContext().VERSION)}
}
