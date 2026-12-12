import {mountInlet,changeDyes} from './inletV2.js';
import {mountWalk} from './republicWalk.js';
import {summerRain} from './mingRain.js';
import * as T from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {setupChain} from './chain.js';
import {fitRiders} from './riders.js';
import {seconds,road,lakeLevel as L,motion} from './path.js';
import {lens,contact,skyMaterial,groundMaterial} from './journeyOptics.js';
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
export async function createCoop(canvas){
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
 const rigLoader={loadAsync:url=>loader.loadAsync(url.replace('/04_Clothing/','/04_Clothing/Republic/'))};
 const act=await fitRiders(body,rigLoader);
 body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const parts=['RearWheel','FrontWheel','Crank','PedalR','PedalL'].map(k=>requireNode(body,k)),chain=setupChain(body);
 for(const x of [-.65,.65,0]){
  const patch=shade.clone();patch.material=contact();patch.position.set(x,.008,0);
  patch.scale.set(x===0?1.4:.24,1,x===0?.37:.096);if(!x)patch.material.uniformsNeedUpdate=true;
  body.add(patch)
 }
 // Carry only the approach to the final bend of the previous chapter.
 const cache=new Map(),use={loadAsync:key=>{
  if(!cache.has(key))cache.set(key,loader.loadAsync(key));
  return cache.get(key)
 }};
 const shared=new T.Group();
 for(const path of ['05_Environments/songShore','02_Characters/strollers'])shared.add((await use.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene);
 // The street can be mounted without fetching the earlier island or the previous wardrobing.
 const back=new T.Group();back.name='三潭印月';scene.add(back);
 const mooring=new T.Group();mooring.name='MoonPath';back.add(mooring);
 const cut={value:-2},dye=await changeDyes(body,use);
 const batches=[];
 // Keep the full-resolution export path deterministic. During realtime playback,
 // frustum-cull short stretches of the hedge independently for each camera.
 function streetBatch(group,model,poses,shadow){
  if(group.name!=='湖滨晨曲'||poses.length<34)return populate(group,model,poses,shadow);
  const all=new T.Group(),tiles=new T.Group();group.add(all,tiles);batches.push({all,tiles});
  populate(all,model,poses,shadow);all.visible=false;
  const cells=new Map();
  for(const p of poses){
   const id=Math.floor((p[0]*.554+p[2]*.832)/8);
   if(!cells.has(id))cells.set(id,[]);
   cells.get(id).push(p)
  }
  for(const section of cells.values())populate(tiles,model,section,shadow)
 }
 function resize(w,h,quality=false){
  for(const {all,tiles} of batches){all.visible=quality;tiles.visible=!quality}
  fx.resize(w,h,quality)
 }
 const walk=await mountWalk({scene,plant,populate:streetBatch,loader:use,time,shared,camera,cut});
 const harvest=await mountInlet({scene,plant,populate,loader:use,time,shared,camera,cut});
 cache.clear();
 const weather=summerRain(scene,sky,water,back,time);weather(1,0);
 const sight=V(),eye=V(),forward=V(0,1,0);
 const spline=rows=>new T.CatmullRomCurve3(rows.map(p=>V(...p)),false,'catmullrom',.42);
 const move=spline([[-.371,2.158,-6.717],[.724,2.386,-7.014],[1.31,2.469,-7.432],[1.42,2.446,-7.815],[.73,2.46,-8.015],[-.631,2.721,-8.36],[-1.429,3.282,-8.66],[-1.23,3.58,-8.95],[.061,3.543,-9.101],[1.54,3.091,-8.766],[2.11,2.554,-8.124],[1.193,2.276,-7.717],[.024,2.321,-7.627],[-.43,2.431,-7.561],[.207,2.19,-7.123],[1.43,1.753,-6.728]]);
 const look=spline([[.486,1.713,0],[.47,1.682,0],[.465,1.69,0],[.604,1.792,0],[.749,1.741,.428],[.521,1.592,.651],[.438,1.453,1.132],[1.345,1.215,1.179],[1.509,1.271,.845],[.731,1.693,.574],[.676,1.877,.225],[.528,2.036,0],[.743,1.851,.349],[.789,1.267,1.044],[.62,1.551,.661],[.418,1.66,0]]);
 const hemi=scene.children.find(k=>k.isHemisphereLight);
 const sunA=V(.949,.231,-.126).normalize(),sunB=V(-.834,.253,.586).normalize();
 const colour=h=>new T.Color(h);

 function afternoon(local,p){
  const t=smooth(local,.643,2.64),{x,z}=p;
  fx.sun.value.copy(sunA).lerp(sunB,t).normalize();
  key.position.set(x+7.45-14.27*t,11.09-4.191*t,z-4.26+8.37*t);key.target.position.set(x,0,z);
  key.color.setHex(0xffe3b8).lerp(colour(0xffd08a),t);key.intensity=3.413+t*.697;
  hemi.color.setHex(0xe4f2ff).lerp(colour(0xe0edff),t);
  hemi.groundColor.setHex(0xd1b8a2).lerp(colour(0xe7c083),t);hemi.intensity=1.15+.093*t;
  fill.intensity=1.364+.342*t;fill.color.setHex(0xe2f2ff).lerp(colour(0xffefd5),t);
  fill.position.set(2+4*t,4,6-8*t);
  scene.fog.color.setHex(0xd1d8c7).lerp(colour(0xf2deb0),t);scene.fog.density=.01485+.00136*t;
  water.scale.set(1.864+.588*t,1,2+.668*t)
 }
 scene.onBeforeRender=(r,s,cam)=>{key.castShadow=cam===camera};
 function draw(local){
  const t=local+seconds*6;time.value=t;
  const p=motion(t),{x,z,heading,spin,phase}=p;
  body.position.set(x,0,z);body.rotation.y=heading;act(phase,t);
  for(const [tag,moments] of [['BirdEye',[.781,2.333,4.48,6.951]],['Eye',[1.47,3.068,5.72,7.187]]]){
   const open=1-moments.reduce((a,m)=>a+.957*Math.exp(-(((local-m)/.052)**2)),0);
   for(const side of ['R','L'])requireNode(body,tag+side).scale.y=open
  }
  const gauss=(c,d)=>Math.exp(-(((local+seconds*2-c)/d)**2));
  const turn=gauss(5.344-seconds,.872),entering=gauss(5.38-2*seconds,.784),lookUp=gauss(3.291-seconds,.814);
  const head=requireNode(body,'BirdHead'),watch=gauss(4.151,.852),see=gauss(6.124,.627);
  head.rotation.y-=.276*entering+.23*gauss(4.25-seconds*3,.91)+.25*turn-.135*lookUp+.235*see-.191*watch+.293*gauss(seconds+2.24,.821)-.263*gauss(seconds+5.422,.839);
  head.rotation.z+=.062*gauss(2.4-2*seconds,.652)+.132*lookUp-.078*turn+.186*watch-.06*see-.102*gauss(seconds+2.411,.741)+.064*gauss(seconds+5.533,.737);
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  const passenger=requireNode(body,'TravelerHead');
  passenger.rotation.y=-.26*(entering+gauss(4.25-seconds*3,.91))+.44*gauss(3.41-seconds*2,.91)+.55*gauss(2.756-seconds,.739)-.28*turn+.68*watch-.22*see+.52*gauss(seconds+2.116,.798)-.623*gauss(seconds+5.477,.735);
  passenger.rotation.z=.084*lookUp+.126*watch+.035*see+.083*gauss(seconds+5.883,1.014);
  const g=(at,width)=>Math.exp(-(((local-at)/width)**2))*smooth(local,.132,.737);
  const seeNet=g(3.477,.663),wing=g(4.984,.813),wave=g(6.727,.604);
  head.rotation.y+=.256*seeNet-.153*wing+.16*wave;head.rotation.z+=.189*wing-.08*seeNet;
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  passenger.rotation.y+=.471*g(1.926,.618)-.582*seeNet-.488*wing+.325*wave;
  passenger.rotation.z+=.169*wing-.079*seeNet;
  parts[0].rotation.z=parts[1].rotation.z=spin;parts[2].rotation.z=phase;
  parts[3].rotation.z=parts[4].rotation.z=-phase;chain(phase);
  dye(local);afternoon(local,p);
  const u=Math.min(local/seconds,1);
  move.getPoint(u,eye).applyAxisAngle(forward,heading);
  look.getPoint(u,sight).applyAxisAngle(forward,heading);
  camera.position.set(x+eye.x,eye.y,z+eye.z);
  sight.add(V(x,0,z));camera.lookAt(sight);
  camera.fov=38.967+1.15*smooth(local,.51,1.93)+1.747*smooth(local,2.21,3.717)-1.526*smooth(local,4.12,5.638)-1.445*smooth(local,6.63,7.5);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);sky.position.set(x,0,z);
  if(local<2.336)walk(seconds+local);
  harvest(local);
  const old=scene.getObjectByName('湖滨晨曲'),fresh=scene.getObjectByName('稻香渔歌');
  const fade=T.MathUtils.clamp((local-.35)/1.56,0,1);
  const frame=(forward,pass)=>{
   old.visible=!forward;fresh.visible=forward;cut.value=forward?2:-2;
   fx.draw(sight,camera.position.distanceTo(V(x,.85,z)),local>.722,body,pass,fade)
  };
  if(fade>0&&fade<1){frame(false,1);frame(true,2)}else frame(fade===1,0)
 }
 return {draw,resize,graphics:renderer.getContext().getParameter(renderer.getContext().VERSION)}
}
