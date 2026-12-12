// Loaded via the film edition import map only. Archive scenes keep their original heads.
import {fitRiders as base} from './riders.js?archive';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
const ids=['tang','song','yuan','ming','qing','republic','coop','reform','modern'];
const stages=['traveler','song','yuan','ming','qing','reform','coop','reform','reform'];
const crossing=[0,26,32,31,34,34,32,26,0];
export async function fitRiders(frame,loader){
 const i=ids.indexOf(document.querySelector('main').dataset.stage);
 const act=await base(frame,loader);
 if(i===0||i===8)return act;
 const anchor=frame.getObjectByName('TravelerHead'),original=anchor.children.slice();
 const eyes=['EyeL','EyeR'].map(n=>anchor.getObjectByName(n));
 const gltf=new GLTFLoader();
 async function model(n){
  if(!n||n===7)return null;
  const {scene}=await gltf.loadAsync(new URL('../02_Characters/'+stages[n]+'Head.glb',import.meta.url).href);
  const root=scene.children[0];root.name='Era'+n;
  const pupils=['EyeL','EyeR'].map(name=>{
   const eye=root.getObjectByName((n===5?'Reform':'')+name);
   eye.name='Era'+n+name;return eye
  });
  const queue=root.getObjectByName('Queue');
  root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
  anchor.add(root);
  return {root,pupils,queue}
 }
 const [prev,next]=await Promise.all([model(i-1),model(i)]);
 // Use complementary blue-noise-like coverage, including on uncovered willow transitions.
 const fade={value:0};
 function blend(objects,enter){
  const materials=new Map();
  for(const group of objects)group.traverse(o=>{
   if(!o.isMesh)return;
   const old=o.material;
   if(!materials.has(old)){
    const mat=old.clone();mat.customProgramCacheKey=()=> 'HeadChange'+Number(enter);
    mat.onBeforeCompile=s=>{
     s.uniforms.reveal=fade;
     s.fragmentShader='uniform float reveal;\n'+s.fragmentShader.replace('void main() {',`void main() {
      float coverage=fract(52.982*.99999*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if (coverage ${enter?'>=':'<'} reveal) discard;`);
    };
    materials.set(old,mat)
   }
   o.material=materials.get(old)
  })
 }
 if(next){blend(prev?[prev.root]:original,false);blend([next.root],true)}
 let phase=0;
 const update=anchor.updateMatrixWorld;
 anchor.updateMatrixWorld=function(force){
  for(const head of [prev,next]){
   if(!head?.root.visible)continue;
   head.pupils.forEach((o,j)=>o.scale.copy(eyes[j].scale));
   const q=head.queue;
   if(q){
    q.quaternion.copy(anchor.parent.quaternion).multiply(anchor.quaternion).invert();
    q.rotateX(.035*Math.sin(phase+.3));q.rotateZ(.019*Math.cos(phase*2-.4))
   }
  }
  return update.call(this,force)
 };
 return (p,t)=>{
  phase=p;act(p,t);
  const f=(t-7.5*i)*24,span=i===1?8:4;
  const u=next?Math.max(0,Math.min(1,.5+(f-crossing[i])/span)):0;
  fade.value=u*u*(3-2*u);
  for(const o of original)o.visible=!prev&&u<1;
  if(prev)prev.root.visible=u<1;
  if(next)next.root.visible=u>0
 }
}
