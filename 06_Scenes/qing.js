import {mountIsland,changeDyes} from './qingIsland.js';
import {moonlight} from './qingLight.js';
import {mountGarden} from './mingPond.js';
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
export async function createQing(canvas){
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
 const rigLoader={loadAsync:url=>loader.loadAsync(url.replace('/04_Clothing/','/04_Clothing/Ming/'))};
 const act=await fitRiders(body,rigLoader);
 body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const parts=['RearWheel','FrontWheel','Crank','PedalR','PedalL'].map(k=>requireNode(body,k)),chain=setupChain(body);
 for(const x of [-.65,.65,0]){
  const patch=shade.clone();patch.material=contact();patch.position.set(x,.008,0);
  patch.scale.set(x===0?1.4:.24,1,x===0?.37:.096);if(!x)patch.material.uniformsNeedUpdate=true;
  body.add(patch)
 }
 // Keep the incoming Ming bank, its working craft and its original time base.
 const cache=new Map(),use={loadAsync:key=>{
  if(!cache.has(key))cache.set(key,loader.loadAsync(key));
  return cache.get(key)
 }};
 const shared=new T.Group();
 for(const path of ['05_Environments/songShore','02_Characters/strollers','05_Environments/mingShore']){
  shared.add((await use.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene);
 }
 const built=(await use.loadAsync(new URL('../05_Environments/yuanShore.glb',import.meta.url).href)).scene;
 const bank=requireNode(built,'Embankment').clone();
 bank.traverse(o=>{if(o.isMesh){o.material=groundMaterial(o.material);o.receiveShadow=true}});
 scene.add(bank);
 // The garden loader assigns the back slope to the earlier shore, invisible by 30 s.
 const back= new T.Group();back.name='湖滨锦市';scene.add(back);
 const cut={value:2};
 const [pond,dye]=await Promise.all([mountGarden({scene,plant,populate,loader:use,time,shared,camera,cut}),changeDyes(body,use)]);
 const island=await mountIsland({scene,plant,populate,loader:use,time,shared,camera,cut});
 cache.clear();
 const weather=summerRain(scene,sky,water,bank,time);weather(1,0);
 const light=moonlight({scene,sky,water,key,fill,fx,body});
 const sight=V(),eye=V(),forward=V(0,1,0);
 const spline=rows=>new T.CatmullRomCurve3(rows.map(p=>V(...p)),false,'catmullrom',.42);
 const move=spline([[1.28,1.927,6.38],[-.861,2.111,7.416],[-1.722,1.473,7.612],[-1.446,1.992,8.221],[-1.694,3.714,9.113],[-.568,2.308,8.771],[.4,1.182,8.715],[1.414,1.336,8.527],[3.517,3.384,7.453],[3.761,2.04,5.85],[1.89,1.497,6.48]]);
 const look=spline([[.461,1.647,0],[.601,1.629,0],[.69,1.588,0],[.627,1.636,0],[1.193,1.413,0],[1.415,1.673,0],[1.571,1.968,0],[1.177,1.917,0],[.612,1.424,0],[.476,1.621,0],[.506,1.66,0]]);
 scene.onBeforeRender=(r,s,cam)=>{key.castShadow=cam===camera};
 function draw(local){
  const t=local+seconds*4;time.value=t;
  const p=motion(t),{x,z,heading,spin,phase}=p;
  body.position.set(x,0,z);body.rotation.y=heading;act(phase,t);
  for(const [tag,moments] of [['BirdEye',[.747,2.817,5.29,7.18]],['Eye',[1.463,3.017,5.58,6.855]]]){
   const open=1-moments.reduce((a,m)=>a+.957*Math.exp(-(((local-m)/.052)**2)),0);
   for(const side of ['R','L'])requireNode(body,tag+side).scale.y=open
  }
  const gauss=(c,d)=>Math.exp(-(((local-c)/d)**2));
  const turn=gauss(5.344-seconds,.872),entering=gauss(5.38-2*seconds,.784),lookUp=gauss(3.291-seconds,.814);
  const head=requireNode(body,'BirdHead'),watch=gauss(4.151,.852),see=gauss(6.124,.627);
  head.rotation.y-=.276*entering+.23*gauss(4.25-seconds*3,.91)+.25*turn-.135*lookUp+.235*see-.191*watch;
  head.rotation.z+=.062*gauss(2.4-2*seconds,.652)+.132*lookUp-.078*turn+.186*watch-.06*see;
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  const passenger=requireNode(body,'TravelerHead');
  passenger.rotation.y=-.26*(entering+gauss(4.25-seconds*3,.91))+.44*gauss(3.41-seconds*2,.91)+.55*gauss(2.756-seconds,.739)-.28*turn+.68*watch-.22*see;
  passenger.rotation.z=.084*lookUp+.126*watch+.035*see;
  parts[0].rotation.z=parts[1].rotation.z=spin;parts[2].rotation.z=phase;
  parts[3].rotation.z=parts[4].rotation.z=-phase;chain(phase);
  if(local<2.648)pond(seconds+local);
  dye(local);light(local,p);
  // Extend the shared water plane beyond the original eastern crop.
  water.scale.x=1+smooth(local,.091,1.191)*.864;
  const u=Math.min(local/seconds,1);
  move.getPoint(u,eye).applyAxisAngle(forward,heading);
  look.getPoint(u,sight).applyAxisAngle(forward,heading);
  camera.position.set(x+eye.x,eye.y,z+eye.z);
  sight.add(V(x,0,z));camera.lookAt(sight);
  camera.fov=39.844+.675*smooth(local,.048,1.26)+2.28*smooth(local,2.412,3.983)-5.4*smooth(local,4.89,6.617)+1.59*smooth(local,6.663,7.5);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);sky.position.set(x,0,z);
  island(local);
  fx.draw(sight,camera.position.distanceTo(V(x,.85,z)),true,body)
 }
 return {draw,resize:fx.resize,graphics:renderer.getContext().getParameter(renderer.getContext().VERSION)}
}
