import {mountInlet} from './inletV2.js';
import {mountBoulevard,changeDyes} from './boulevardV2.js';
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
export async function createReform(canvas){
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
 const rigLoader={loadAsync:url=>loader.loadAsync(url.replace('/04_Clothing/','/04_Clothing/Coop/'))};
 const act=await fitRiders(body,rigLoader);
 // The previous take remains visible up to the pinwheels. Both new GLBs
 // share the existing rider suspension and the head's local frame.
 const [newFace,newClothes]=await Promise.all(['02_Characters/reformHead','04_Clothing/Reform/jacket'].map(async s=>(await loader.loadAsync(new URL('../'+s+'.glb',import.meta.url).href)).scene));
 const passenger=requireNode(body,'TravelerHead'),oldCoat=requireNode(body,'JadeTraveler');
 const crop=requireNode(newFace,'ReformHead'),outfit=requireNode(newClothes,'CasualTraveler');
 passenger.parent.add(crop);oldCoat.parent.add(outfit);
 const blinkPairs=['R','L'].map(s=>[requireNode(passenger,'Eye'+s),requireNode(crop,'ReformEye'+s)]);
 function dress(t){
  const change=t>=26/24;
  passenger.visible=oldCoat.visible=!change;
  crop.visible=outfit.visible=change;
  crop.position.copy(passenger.position);crop.quaternion.copy(passenger.quaternion);
  for(const [original,now] of blinkPairs)now.scale.copy(original.scale)
 }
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
 const back=new T.Group();back.name='湖滨晨曲';scene.add(back);

 const cut={value:-2},dye=await changeDyes(body,use);

 const resize=(w,h,quality=false)=>fx.resize(w,h,quality);
 const harvest=await mountInlet({scene,plant,populate,loader:use,time,shared,camera,cut});
 get('Hills').visible=false;
 const city=await mountBoulevard({scene,plant,populate,loader:use,time,shared,camera,cut});
 cache.clear();
 const weather=summerRain(scene,sky,water,back,time);weather(1,0);
 const day={value:0};
 for(const surface of [sky,water]){
  const m=surface.material,before=m.onBeforeCompile;
  m.onBeforeCompile=(s,r)=>{
   before(s,r);s.uniforms.day=day;
   s.fragmentShader='uniform float day;\n'+s.fragmentShader
   .replace('gl_FragColor=vec4(c,1.);','c=mix(c,mix(vec3(.79,1.,1.1),vec3(.066,.411,.84),smoothstep(.0,.429,h))+.69*cloud+vec3(1.,.9,.76)*(.43*exp(-g*3.)+1.9*exp(-g*19.)+2.*(1.-smoothstep(.027,.03,g))),day);gl_FragColor=vec4(c,1.);')
   .replace('water+=shower','water=mix(water,water*vec3(.598,1.035,1.516),day);water+=shower')
   .replace('vec3(.93,.84,.62)','mix(vec3(.93,.84,.62),vec3(.393,.733,.917),day)');
  }
 }
 const sight=V(),eye=V(),forward=V(0,1,0);
 const spline=rows=>new T.CatmullRomCurve3(rows.map(p=>V(...p)),false,'catmullrom',.423);
 const move=spline([[1.43,1.753,-6.728],[2.66,1.474,-6.402],[2.127,1.839,-6.973],[.316,2.247,-7.799],[-1.134,3.976,-8.693],[-1.01,5.967,-8.837],[.776,4.186,-8.453],[3.361,1.785,-7.457],[7.943,2.599,-4.487],[9.747,4.754,.419],[7.254,4.224,5.278],[3.25,2.194,7.03],[.214,1.152,7.461],[-1.53,.817,8.19],[-2.744,2.267,8.247],[-1.574,3.315,7.637]]);
 const look=spline([[.418,1.66,0],[.539,1.809,0],[.497,1.691,0],[.605,1.714,.434],[.845,1.456,.887],[1.377,1.619,1.866],[1.036,1.522,1.191],[.762,1.93,.719],[.589,1.753,.277],[.747,1.266,0],[.58,1.34,-.239],[.593,1.762,-.442],[.904,2.226,-.58],[.48,2.353,-.835],[.398,1.921,-.386],[.538,1.509,0]]);
 const hemi=scene.children.find(k=>k.isHemisphereLight);
 const sunA=V(-.834,.253,.586).normalize(),sunB=V(-.153,.472,.869).normalize();
 const colour=h=>new T.Color(h);
 function midday(local,p){
  const t=day.value=smooth(local,.651,2.313),{x,z}=p;
  fx.sun.value.copy(sunA).lerp(sunB,t).normalize();
  key.position.set(x-6.82-1.66*t,6.899+4.52*t,z+4.11+.387*t);key.target.position.set(x,0,z);
  key.color.setHex(0xffd08a).lerp(colour(0xffe8c5),t);key.intensity=4.11-.341*t;
  hemi.color.setHex(0xe0edff).lerp(colour(0xd7f2ff),t);
  hemi.groundColor.setHex(0xe7c083).lerp(colour(0xd8cebe),t);hemi.intensity=1.243+.105*t;
  fill.intensity=1.706-.373*t;fill.color.setHex(0xffefd5).lerp(colour(0xc1e4ff),t);
  fill.position.set(6+1.25*t,4,-2-t*1.57);
  scene.fog.color.setHex(0xf2deb0).lerp(colour(0xaccaeb),t);scene.fog.density=.01621-.00505*t;
  water.scale.set(2.452+.65*t,1,2.668+.714*t)
 }
 scene.onBeforeRender=(r,s,cam)=>{key.castShadow=cam===camera};
 function draw(local){
  const t=local+seconds*7;time.value=t;
  const p=motion(t),{x,z,heading,spin,phase}=p;
  body.position.set(x,0,z);body.rotation.y=heading;act(phase,t);
  for(const [tag,moments] of [['BirdEye',[.526,2.018,4.039,6.138]],['Eye',[1.165,3.602,6.18,7.4]]]){
   const open=1-moments.reduce((a,m)=>a+.957*Math.exp(-(((local-m)/.052)**2)),0);
   for(const side of ['R','L'])requireNode(body,tag+side).scale.y=open
  }
  const gauss=(c,d)=>Math.exp(-(((local+seconds*3-c)/d)**2));
  const turn=gauss(5.344-seconds,.872),entering=gauss(5.38-2*seconds,.784),lookUp=gauss(3.291-seconds,.814);
  const head=requireNode(body,'BirdHead'),watch=gauss(4.151,.852),see=gauss(6.124,.627);
  head.rotation.y-=.276*entering+.23*gauss(4.25-seconds*3,.91)+.25*turn-.135*lookUp+.235*see-.191*watch+.293*gauss(seconds+2.24,.821)-.263*gauss(seconds+5.422,.839);
  head.rotation.z+=.062*gauss(2.4-2*seconds,.652)+.132*lookUp-.078*turn+.186*watch-.06*see-.102*gauss(seconds+2.411,.741)+.064*gauss(seconds+5.533,.737);
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  passenger.rotation.y=-.26*(entering+gauss(4.25-seconds*3,.91))+.44*gauss(3.41-seconds*2,.91)+.55*gauss(2.756-seconds,.739)-.28*turn+.68*watch-.22*see+.52*gauss(seconds+2.116,.798)-.623*gauss(seconds+5.477,.735);
  passenger.rotation.z=.084*lookUp+.126*watch+.035*see+.083*gauss(seconds+5.883,1.014);
  const g=(at,width)=>Math.exp(-(((local+seconds-at)/width)**2));
  const seeNet=g(3.477,.663),wing=g(4.984,.813),wave=g(6.727,.604);
  head.rotation.y+=.256*seeNet-.153*wing+.16*wave;head.rotation.z+=.189*wing-.08*seeNet;
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  passenger.rotation.y+=.471*g(1.926,.618)-.582*seeNet-.488*wing+.325*wave;
  passenger.rotation.z+=.169*wing-.079*seeNet;
  const impulse=(at,d)=>Math.exp(-(((local-at)/d)**2))*smooth(local,.057,.418);
  const boat=impulse(2.871,.734),turnBack=impulse(4.233,.792),photo=impulse(5.951,.782);
  head.rotation.y+=-.285*boat+.209*turnBack+.196*photo;
  head.rotation.z+=.042*boat-.045*turnBack+.087*photo;
  requireNode(body,'BirdHat').quaternion.copy(head.quaternion);
  passenger.rotation.y+=-.644*boat+.188*turnBack+.481*photo;
  passenger.rotation.z+=-.039*boat+.103*photo;
  parts[0].rotation.z=parts[1].rotation.z=spin;parts[2].rotation.z=phase;
  parts[3].rotation.z=parts[4].rotation.z=-phase;chain(phase);
  dye(local);dress(local);midday(local,p);
  const u=Math.min(local/seconds,1);
  move.getPoint(u,eye).applyAxisAngle(forward,heading);
  look.getPoint(u,sight).applyAxisAngle(forward,heading);
  camera.position.set(x+eye.x,eye.y,z+eye.z);
  sight.add(V(x,0,z));camera.lookAt(sight);
  camera.fov=38.893+3.132*smooth(local,.36,2.17)+2.79*smooth(local,3.449,4.183)-3.637*smooth(local,4.653,5.791)-2.163*smooth(local,6.223,7.5)+4.266*smooth(local,5.649,6.366)-4.266*smooth(local,6.479,7.449);
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);sky.position.set(x,0,z);
  if(local<1.995)harvest(seconds+local);
  city(local);
  const old=scene.getObjectByName('稻香渔歌'),fresh=scene.getObjectByName('湖滨新色');
  const fade=T.MathUtils.clamp((local-.35)/1.56,0,1);
  const frame=(forward,pass)=>{
   old.visible=!forward;fresh.visible=forward;cut.value=forward?2:-2;
   fx.draw(sight,camera.position.distanceTo(V(x,.85,z)),local<5.923,body,pass,fade)
  };
  if(fade>0&&fade<1){frame(false,1);frame(true,2)}else frame(fade===1,0)
 }
 return {draw,resize,graphics:renderer.getContext().getParameter(renderer.getContext().VERSION)}
}
