import {mountBrocade,changeDyes,wovenWipe} from './yuanWharf.js';
import {createMarket} from './songMarket.js';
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
export async function createYuan(canvas){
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
 const rigLoader={loadAsync:url=>loader.loadAsync(url.replace('/04_Clothing/','/04_Clothing/Song/'))};
 const act=await fitRiders(body,rigLoader);
 body.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const parts=['RearWheel','FrontWheel','Crank','PedalR','PedalL'].map(k=>requireNode(body,k)),chain=setupChain(body);
 for(const x of [-.65,.65,0]){
  const patch=shade.clone();patch.material=contact();patch.position.set(x,.008,0);
  patch.scale.set(x===0?1.4:.24,1,x===0?.37:.096);if(!x)patch.material.uniformsNeedUpdate=true;
  body.add(patch)
 }
 // Cache shared transition assets. The new cast starts in Song clothing.
 const cache=new Map();
 const sharedLoader={loadAsync:src=>{
  if(!cache.has(src))cache.set(src,loader.loadAsync(src));
  return cache.get(src)
 }};
 const [song,dye]=await Promise.all([createMarket({scene,loader:sharedLoader,plant,populate}),changeDyes(body,loader)]);
 const old=scene.getObjectByName('临安');
 const shared=new T.Group();
 for(const path of ['05_Environments/songShore','02_Characters/strollers']){
  shared.add((await sharedLoader.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene);
 }
 const cut={value:2};
 const market=await mountBrocade({scene,plant,populate,loader,time,shared,camera,cut});cache.clear();
 // The old market fades, while the same raised path keeps its exact shape.
 for(const obj of old.children.slice()){
  if(['ShorePath','WildflowersPatch','ThicketPatch'].includes(obj.name))scene.add(obj);
  if(['PadPatch','BloomPatch'].includes(obj.name)){
   // Clear the pier of lotus stems. The pier lies beyond the opening frame.
   const a=new T.Matrix4();
   for(let i=0;i<obj.count;i++){
    obj.getMatrixAt(i,a);
    const p=V().setFromMatrixPosition(a).sub(V(57.65,0,road(58.4)+2.31)).applyAxisAngle(V(0,1,0),.45);
    if(Math.abs(p.x)<1.67&&Math.abs(p.z)<1.61){
     a.elements[14]+=2.3;obj.setMatrixAt(i,a)
    }
   }
   obj.instanceMatrix.needsUpdate=true;obj.computeBoundingSphere();scene.add(obj)
  }
 }
 wovenWipe(old,cut,false);
 const sight=V(),eye=V(),isle=get('Hills'),oldSun=fx.sun.value.clone(),newSun=V(.611,.215,-.842).normalize();
 const spline=rows=>new T.CatmullRomCurve3(rows.map(p=>V(...p)),false,'catmullrom',.42);
 // Local X follows the tangent. Local Z is the lateral distance out over the lake.
 const move=spline([[.929,2.74,7.31],[.36,2.24,7.26],[-.81,1.91,7.64],[-1.79,1.66,8.48],[-1.12,1.44,8.52],[.61,2.51,7.58],[2.42,3.32,6.49],[3.96,2.66,5.71],[3.48,1.59,5.58],[1.44,1.22,6.24],[-.61,1.89,7.24]]);
 const look=spline([[.522,1.52,-.226],[.44,1.49,-.116],[.53,1.54,0],[.74,1.87,0],[.64,1.92,0],[.512,1.76,0],[.4,1.56,0],[.32,1.57,0],[.29,1.58,0],[.38,1.59,0],[.59,1.63,0]]);
 const forward=V(0,1,0),skyTint={value:0};
 const dusk=shader=>{
  shader.uniforms.evening=skyTint;
  shader.fragmentShader='uniform float evening;\n'+shader.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
    c=mix(c,c*vec3(1.19,.834,.8)+vec3(.188,.032,.046)*(1.-smoothstep(.0,.41,h)),evening);
    gl_FragColor=vec4(c,1.);`).replace('vec3 water=mix(deep,refl,f);',`
    deep=mix(deep,deep*vec3(1.36,.69,.99),evening);
    vec3 water=mix(deep,refl,.098*evening+f);`);
 };
 water.material.onBeforeCompile=sky.material.onBeforeCompile=dusk;
 function draw(local){
  const t=local+seconds*2;time.value=t;
  const {x,z,heading,spin,phase}=motion(t);
  body.position.set(x,0,z);body.rotation.y=heading;act(phase,t);
  for(const [tag,moments] of [['BirdEye',[1.17,3.78,6.43]],['Eye',[1.92,4.18,6.95]]]){
   const open=1-moments.reduce((a,m)=>a+.957*Math.exp(-(((local-m)/.052)**2)),0);
   for(const side of ['R','L'])requireNode(body,tag+side).scale.y=open
  }
  const turn=Math.exp(-(((local-5.38)/.784)**2));
  const entering=Math.exp(-(((seconds+local-4.25)/.91)**2));
  const head=requireNode(body,'BirdHead');head.rotation.y-=.276*turn+.23*entering;
  head.rotation.z+=.062*smooth(local,0,1)*Math.exp(-(((local-2.4)/.652)**2));
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  requireNode(body,'TravelerHead').rotation.y=-.26*(turn+entering)+.44*smooth(local,0,1)*Math.exp(-(((local-3.41)/.91)**2));
  parts[0].rotation.z=parts[1].rotation.z=spin;parts[2].rotation.z=phase;parts[3].rotation.z=parts[4].rotation.z=-phase;chain(phase);
  if(local<2.43)song(local+seconds);
  dye(local);
  const w=smooth(local,.61,2.54),e=smooth(local,.68,3.46);
  isle.scale.x=1.84+w*1.49;isle.position.set(-8.4-w*14.9,0,w*7.32);
  skyTint.value=e;fx.sun.value.copy(oldSun).lerp(newSun,w).normalize();
  key.position.set(x-8+w*12,11-e*4.32,z-7.2);key.target.position.set(x,0,z);
  key.color.setHex(0xffebc9).lerp(new T.Color(0xffc78a),e);key.intensity=3.36+.52*e;
  fill.intensity=1.02+.13*e;fill.color.setHex(0xffeece).lerp(new T.Color(0xffdfc0),e);
  scene.fog.color.setHex(0xbcdadd).lerp(new T.Color(0xe8cabe),e);
  scene.fog.density=.0146+.0014*e;
  const u=Math.min(local/seconds,1);
  move.getPoint(u,eye).applyAxisAngle(forward,heading);
  look.getPoint(u,sight).applyAxisAngle(forward,heading);
  if(local<.62){
   const follow=1-smooth(local,0,.62);
   eye.lerp(V(-2.06-.5096*local,2.74-.3588*local,7.07-.3328*local),follow);
   sight.lerp(V(.57-.0468*local,1.52+.0052*local,0),follow);
  }
  camera.position.set(x+eye.x,eye.y,z+eye.z);
  sight.add(V(x,0,z));camera.lookAt(sight);
  camera.fov=38.54+2.5*smooth(local,.2,2.37)-6*smooth(local,2.55,5.8)+2.95*smooth(local,6.27,7.5);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);sky.position.set(x,0,z);
  market(local);old.visible=cut.value> -1.02;
  fx.draw(sight,camera.position.distanceTo(V(x,.85,z)),true,body);
 }
 return {draw,resize:fx.resize,graphics:renderer.getContext().getParameter(renderer.getContext().VERSION)}
}
