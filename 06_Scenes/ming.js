import {mountBrocade} from './yuanWharf.js';
import {mountGarden,changeDyes} from './mingPond.js';
import {summerRain} from './mingRain.js';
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
export async function createMing(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,16/9,.04,260),time={value:0};
 scene.background=new T.Color(0xffebbc);
 scene.fog=new T.FogExp2(0xb8d2cd,.0164);
 const loader=new GLTFLoader();
 const files=['03_Bicycle/bicycle','05_Environments/lake','05_Environments/flora'];
 const [vehicle,lake,flora]=await Promise.all(files.map(async path=>(await loader.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene));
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
 const plant=name=>requireNode(flora,name);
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
 const body=vehicle;scene.add(body);
 const rigLoader={loadAsync:url=>loader.loadAsync(url.replace('/04_Clothing/','/04_Clothing/Yuan/'))};
 const act=await fitRiders(body,rigLoader);
 body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const parts=['RearWheel','FrontWheel','Crank','PedalR','PedalL'].map(k=>requireNode(body,k)),chain=setupChain(body);
 for(const x of [-.65,.65,0]){
  const patch=shade.clone();patch.material=contact();patch.position.set(x,.008,0);
  patch.scale.set(x===0?1.4:.24,1,x===0?.37:.096);if(!x)patch.material.uniformsNeedUpdate=true;
  body.add(patch)
 }
 // Keep the incoming hull, plants and cast from the approved end pose.
 // Only the previous bank and the new garden are resident.
 const shared=new T.Group();
 for(const path of ['05_Environments/songShore','02_Characters/strollers']){
  shared.add((await loader.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene);
 }
 const cap=requireNode(shared,'ShorePath').clone();
 cap.traverse(o=>{if(o.isMesh){o.material=groundMaterial(o.material);o.receiveShadow=true}});
 scene.add(cap);
 const cut={value:2};
 const [market,dye]=await Promise.all([
  mountBrocade({scene,plant,populate,loader,time,shared,camera,cut}),
  changeDyes(body,loader)
 ]);
 const pond=await mountGarden({scene,plant,populate,loader,time,shared,camera,cut});
 const weather=summerRain(scene,sky,water,requireNode(scene,'Embankment'),time);
 const sight=V(),eye=V(),oldSun=V(.611,.215,-.842).normalize(),newSun=V(.431,.29,-.584).normalize();
 const spline=rows=>new T.CatmullRomCurve3(rows.map(p=>V(...p)),false,'catmullrom',.42);
 const move=spline([[-.61,1.89,7.24],[-2.39,2.235,8.395],[-2.52,1.56,7.77],[-1.06,1.02,7.35],[.03,1.18,7.61],[.68,2.21,8.89],[1.54,4.28,8.47],[3.21,4.11,6.39],[4.13,2.58,5.12],[3.26,1.89,5.33],[1.28,1.927,6.38]]);
 const look=spline([[.59,1.63,0],[.81,1.71,0],[.78,1.73,0],[.62,1.64,0],[.597,1.62,0],[.47,1.61,0],[.41,1.21,0],[.57,1.406,0],[.531,1.683,0],[.441,1.672,0],[.461,1.647,0]]);
 const forward=V(0,1,0);
 // A mirror must never sample last frame's shadow texture when scrubbing.
 scene.onBeforeRender=(r,s,cam)=>{key.castShadow=cam===camera};
 const currentSky=new T.Color(0xc2d8db),cloudy=new T.Color(0xacc7c7);
 function draw(local){
  const t=local+seconds*3;time.value=t;
  const {x,z,heading,spin,phase}=motion(t);
  body.position.set(x,0,z);body.rotation.y=heading;act(phase,t);
  for(const [tag,moments] of [['BirdEye',[1.365,3.317,5.94]],['Eye',[1.64,3.83,6.46]]]){
   const open=1-moments.reduce((a,m)=>a+.957*Math.exp(-(((local-m)/.052)**2)),0);
   for(const side of ['R','L'])requireNode(body,tag+side).scale.y=open
  }
  const gauss=(c,d)=>Math.exp(-(((local-c)/d)**2));
  const turn=gauss(5.344,.872),entering=gauss(5.38-seconds,.784),lookUp=gauss(3.291,.814);
  const head=requireNode(body,'BirdHead');head.rotation.y-=.276*entering+.23*gauss(4.25-seconds*2,.91)+smooth(local,0,.6)*(.25*turn-.135*lookUp);
  head.rotation.z+=.062*gauss(2.4-seconds,.652)+smooth(local,0,.6)*(.132*lookUp-.078*turn);
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  const passenger=requireNode(body,'TravelerHead');
  passenger.rotation.y=-.26*(entering+gauss(4.25-seconds*2,.91))+.44*gauss(3.41-seconds,.91)+smooth(local,0,.51)*(.55*gauss(2.756,.739)-.28*turn);
  passenger.rotation.z=.084*lookUp*smooth(local,0,.5);
  parts[0].rotation.z=parts[1].rotation.z=spin;parts[2].rotation.z=phase;
  parts[3].rotation.z=parts[4].rotation.z=-phase;chain(phase);
  if(local<2.69)market(seconds+local);
  dye(local);
  const summer=smooth(local,.51,2.21),wet=smooth(local,1.12,3.19)*(1-smooth(local,5.956,7.06));
  weather(summer,wet);
  fx.sun.value.copy(oldSun).lerp(newSun,summer).normalize();
  key.position.set(x+4-6.7*summer,6.68+4.41*summer,z-7.2);key.target.position.set(x,0,z);
  key.color.setHex(0xffc78a).lerp(new T.Color(0xffebbc),summer).lerp(new T.Color(0xd5f2ff),wet);
  key.intensity=3.88-.23*summer-1.58*wet;
  fill.intensity=1.15+.24*wet;fill.color.setHex(0xffdfc0).lerp(new T.Color(0xdcf6fe),summer);
  scene.fog.color.setHex(0xe8cabe).lerp(currentSky,summer).lerp(cloudy,wet);
  scene.fog.density=.016+.0012*summer+.006*wet;
  const u=Math.min(local/seconds,1);
  move.getPoint(u,eye).applyAxisAngle(forward,heading);
  look.getPoint(u,sight).applyAxisAngle(forward,heading);
  camera.position.set(x+eye.x,eye.y,z+eye.z);
  sight.add(V(x,0,z));camera.lookAt(sight);
  camera.fov=37.99+1.54*smooth(local,.014,1.442)+3.1*smooth(local,2.06,4.348)-5.046*smooth(local,4.536,6.128)+2.26*smooth(local,6.463,7.5);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);sky.position.set(x,0,z);
  pond(local);
  fx.draw(sight,camera.position.distanceTo(V(x,.85,z)),true,body);
 }
 return {draw,resize:fx.resize,graphics:renderer.getContext().getParameter(renderer.getContext().VERSION)}
}
