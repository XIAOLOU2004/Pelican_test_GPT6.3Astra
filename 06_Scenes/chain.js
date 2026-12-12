import * as T from '../vendor/three.module.js';

// Shared by the GLB authoring script and the runtime. A link advances exactly
// one pitch for each tooth. The tangent lengths are solved for 98 pitches.
const tau=2*Math.PI, links=98, rearTeeth=18, frontTeeth=42;
const ax=-.65, ay=.42, bx=.02, by=.43;
const d=Math.hypot(bx-ax, by-ay), tilt=Math.atan2(by-ay,bx-ax);
let pitch=.02, r, R, arc, straight, frontArc;
for(let i=0;i<28;i++){
  r=pitch*rearTeeth/tau; R=pitch*frontTeeth/tau;
  arc=Math.acos((r-R)/d);
  straight=Math.sqrt(d*d-(R-r)**2);
  frontArc=2*arc*R;
  pitch=(2*straight+frontArc+(tau-2*arc)*r)/links;
}
const loop=links*pitch, upper=tilt+arc, lower=tilt-arc;
export const transmission={
  pitch, links, rearRadius:r, frontRadius:R,
  // Roller pins sit in the valleys of each toothed crown.
  rearOffset:upper-.625*tau/rearTeeth,
  frontOffset:upper+straight/R-.625*tau/frontTeeth
};
const leftTop=new T.Vector2(ax+r*Math.cos(upper),ay+r*Math.sin(upper));
const rightTop=new T.Vector2(bx+R*Math.cos(upper),by+R*Math.sin(upper));
const leftLow=new T.Vector2(ax+r*Math.cos(lower),ay+r*Math.sin(lower));
const rightLow=new T.Vector2(bx+R*Math.cos(lower),by+R*Math.sin(lower));

function path(s,out){
  if(s<straight)return out.lerpVectors(leftTop,rightTop,s/straight);
  s-=straight;
  if(s<frontArc){
    const a=upper-s/R;
    return out.set(bx+R*Math.cos(a),by+R*Math.sin(a));
  }
  s-=frontArc;
  if(s<straight)return out.lerpVectors(rightLow,leftLow,s/straight);
  const a=lower-(s-straight)/r;
  return out.set(ax+r*Math.cos(a),ay+r*Math.sin(a));
}

// Reuse scratch storage. Using a phase instead of integrating the speed also
// makes backwards scrubbing and frame-by-frame exports deterministic.
const posA=new T.Vector2(), posB=new T.Vector2(), matrix=new T.Matrix4();
export function linkTransform(i,phase){
  const s=((i*pitch-phase*R)%loop+loop)%loop;
  path(s,posA); path((s+pitch)%loop,posB);
  const dx=posB.x-posA.x,dy=posB.y-posA.y,l=Math.hypot(dx,dy);
  return matrix.set(
    dx/pitch,-dy/l,0,posA.x,
    dy/pitch, dx/l,0,posA.y,
    0,0,1,.095,
    0,0,0,1);
}

const initialized=new WeakMap();
export function setupChain(bicycle){
  if(initialized.has(bicycle))return initialized.get(bicycle);
  // The GLB itself includes the whole chain so that standalone viewers also
  // show it. For the animation we only need the two alternating link shapes.
  const rest=bicycle.getObjectByName('ChainRest');
  const parts=['InnerLink','OuterLink'].map(name=>bicycle.getObjectByName(name));
  if(!rest||!parts.every(p=>p?.isMesh))throw Error('请重新生成 bicycle.glb 以载入链条。');
  rest.visible=false;
  const batches=parts.map(part=>{
    part.visible=false;
    const mesh=new T.InstancedMesh(part.geometry,part.material,links/2);
    mesh.name=part.name+'Run';
    mesh.castShadow=part.castShadow;
    mesh.receiveShadow=part.receiveShadow;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingSphere=new T.Sphere(new T.Vector3(-.28,.425,.095),.47);
    part.parent.add(mesh);
    return mesh;
  });
  function update(phase){
    for(let i=0;i<links;i++)batches[i%2].setMatrixAt(i>>1,linkTransform(i,phase));
    for(const b of batches)b.instanceMatrix.needsUpdate=true;
  }
  initialized.set(bicycle,update);
  update(0);
  return update;
}
