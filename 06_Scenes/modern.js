import {mountBoulevard} from './reformLake.js';
import {mountRiver} from './modernRiver.js';
import {changeDyes} from './modernDyes.js';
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
export async function createModern(canvas){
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
 const rigLoader={loadAsync:async url=>{
  const link=url.replace('/04_Clothing/','/04_Clothing/Reform/').replace('Reform/traveler.glb','Reform/jacket.glb').replace('/travelerHead.glb','/reformHead.glb');
  const glb=await loader.loadAsync(link);
  for(const side of ['L','R']){
   const eye=glb.scene.getObjectByName('ReformEye'+side);if(eye)eye.name='Eye'+side
  }
  return glb
 }};
 const act=await fitRiders(body,rigLoader);
 const passenger=requireNode(body,'ReformHead');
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
 for(const path of ['05_Environments/songShore'])shared.add((await use.loadAsync(new URL('../'+path+'.glb',import.meta.url).href)).scene);
 // The street can be mounted without fetching the earlier island or the previous wardrobing.
 const back=new T.Group();back.name='稻香渔歌';scene.add(back);

 const cut={value:2},dye=await changeDyes(body,use);

 const resize=(w,h,quality=false)=>fx.resize(w,h,quality);
 get('Hills').visible=false;
 const data={scene,plant,populate,loader:use,time,shared,camera,cut};
 const last=await mountBoulevard(data);
 const city=await mountRiver(data);
 cache.clear();
 const weather=summerRain(scene,sky,water,back,time);weather(1,0);
 const day={value:1},dusk={value:0};
 for(const surface of [sky,water]){
  const m=surface.material,before=m.onBeforeCompile;
  m.onBeforeCompile=(s,r)=>{
   before(s,r);s.uniforms.day=day;s.uniforms.dusk=dusk;
   s.fragmentShader='uniform float day,dusk;\n'+s.fragmentShader
   .replace('gl_FragColor=vec4(c,1.);','c=mix(c,mix(vec3(.79,1.,1.1),vec3(.066,.411,.84),smoothstep(.0,.429,h))+.69*cloud+vec3(1.,.9,.76)*(.43*exp(-g*3.)+1.9*exp(-g*19.)+2.*(1.-smoothstep(.027,.03,g))),day);vec3 eveningSky=mix(vec3(1.43,.545,.266),vec3(.116,.282,.574),smoothstep(.008,.46,h))+.46*cloud*vec3(1.,.505,.361)+vec3(1.,.547,.134)*(.763*exp(-g*3.1)+1.472*exp(-g*16.)+4.*(1.-smoothstep(.038,.04,g)));gl_FragColor=vec4(mix(c,eveningSky,dusk),1.);')
   .replace('water+=shower','water=mix(water,water*vec3(.598,1.035,1.516),day);water=mix(water,water*vec3(1.41,.697,.712)+vec3(.253,.062,.027),dusk);water+=shower')
   .replace('vec3(.93,.84,.62)','mix(vec3(.93,.84,.62),mix(vec3(.393,.733,.917),vec3(.68,.469,.382),dusk),day)');
  }
 }
 const sight=V(),eye=V(),forward=V(0,1,0);
 const spline=rows=>new T.CatmullRomCurve3(rows.map(p=>V(...p)),false,'catmullrom',.423);
 // Half-second spline knots, with incoming camera in the bicycle frame.
 const move=spline([[-1.574,3.315,7.637],[-.507,2.944,7.321],[-.379,2.324,7.262],[1.616,1.647,7.416],[4.611,1.293,6.82],[7.46,2.69,3.745],[7.683,4.104,-1.165],[5.632,3.495,-5.087],[1.417,1.899,-6.592],[-1.587,1.343,-7.163],[-3.953,1.979,-6.573],[-6.481,3.185,-4.351],[-9.717,5.501,-2.159],[-15.23,8.34,-.531],[-23.522,12.13,2.532],[-29.992,14.468,5.741]]);
 const look=spline([[.538,1.509,0],[.695,1.59,0],[.681,1.73,0],[.547,1.763,.13],[.644,1.87,.15],[.499,1.604,.16],[.374,1.451,.337],[.594,1.826,1.478],[.871,1.892,1.472],[.644,1.965,.572],[.855,2.159,.067],[1.862,2.011,-.53],[4.518,3.279,-1.19],[9.97,5.071,-3.089],[17.728,7.347,-6.854],[24.684,9.344,-9.85]]);
 const hemi=scene.children.find(k=>k.isHemisphereLight);
 const startSun=V(-.153,.472,.869).normalize(),endSun=V(.115,.157,1.).normalize();
 const colour=h=>new T.Color(h);
 function golden(local,{x,z}){
  const t=dusk.value=smooth(local,1.31,7.33),dayLight=smooth(local,3.92,7.155);
  fx.sun.value.copy(startSun).lerp(endSun,t).normalize();
  key.position.set(x-8.48-4*t,11.419-5.31*t,z+4.497+1.475*t);key.target.position.set(x,0,z);
  key.color.setHex(0xffe8c5).lerp(colour(0xffb36c),t);key.intensity=3.769+.42*t;
  hemi.color.setHex(0xd7f2ff).lerp(colour(0xffecdd),t);
  hemi.groundColor.setHex(0xd8cebe).lerp(colour(0xef9c85),t);hemi.intensity=1.348-.308*t;
  fill.intensity=1.333-.326*t;fill.color.setHex(0xc1e4ff).lerp(colour(0xb3cbff),t);
  fill.position.set(7.25,4,-3.57);
  scene.fog.color.setHex(0xaccaeb).lerp(colour(0xfcc49a),t);scene.fog.density=.01116-.00751*dayLight;
  water.scale.set(3.102+1.887*t,1,3.382+1.841*t)
 }
 scene.onBeforeRender=(r,s,cam)=>{key.castShadow=cam===camera};
 function draw(local){
  const t=local+seconds*8;time.value=t;
  const p=motion(t),{x,z,heading,spin,phase}=p;
  body.position.set(x,0,z);body.rotation.y=heading;act(phase,t);
  for(const [tag,moments] of [['BirdEye',[.526,2.018,4.039,6.138]],['Eye',[1.165,3.602,6.18,7.4]]]){
   const open=1-moments.reduce((a,m)=>a+.957*Math.exp(-(((local-m)/.052)**2)),0);
   for(const side of ['R','L'])requireNode(body,tag+side).scale.y=open
  }
  const impulse=(a,w)=>Math.exp(-(((local-a)/w)**2));
  const head=requireNode(body,'BirdHead'),ship=impulse(3.92,.864),view=impulse(6.25,1.03);
  head.rotation.y+=.196*impulse(-1.55,.782)-.298*ship+.113*view;
  head.rotation.z+=.087*impulse(-1.55,.782)+.09*ship+.153*view;
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  passenger.rotation.y=.481*impulse(-1.55,.782)+.431*impulse(1.91,.685)-.772*ship+.39*view;
  passenger.rotation.z=.103*impulse(-1.55,.782)+.095*ship+.16*view;
  parts[0].rotation.z=parts[1].rotation.z=spin;parts[2].rotation.z=phase;
  parts[3].rotation.z=parts[4].rotation.z=-phase;chain(phase);
  dye(local);golden(local,p);
  const u=Math.min(local/seconds,1);
  move.getPoint(u,eye).applyAxisAngle(forward,heading);
  look.getPoint(u,sight).applyAxisAngle(forward,heading);
  camera.position.set(x+eye.x,eye.y,z+eye.z);
  sight.add(V(x,0,z));camera.lookAt(sight);
  camera.fov=39.015-2.46*smooth(local,.95,1.916)+5.26*smooth(local,2.322,3.884)+12.92*smooth(local,4.718,7.011);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);sky.position.set(x,0,z);
  if(local<1.818)last(seconds+local);
  city(local);
  fx.draw(sight,camera.position.distanceTo(V(x,.85,z)),local>2.205,body)
 }
 return {draw,resize,graphics:renderer.getContext().getParameter(renderer.getContext().VERSION)}
}
