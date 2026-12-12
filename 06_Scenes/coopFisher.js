import * as T from '../vendor/three.module.js';

// Local frame of CoopFisher at (.34, .24, 0), rotated +PI/2 about Y.
// The boom pivot is (0,.99,1.24) in this frame. a is LiftBoom.rotation.z.
// Both grip centres follow a rigid circle. Inverse hip rotation maps them
// back into the moving torso, where each upper arm has a fixed shoulder.
const {sin,cos}=Math;
const axis=new T.Vector3(0,0,1),delta=new T.Vector3();
const sides=[-1,1];
const pullArm=(s)=>s<0?'FisherNearArm':'FisherFarArm';
const offset=s=>s<0?.32:.49;
export function poseFisher(root,a){
  const torso=root.getObjectByName('FisherTorso');
  if(!torso)return;
  const pitch=1.89*a;
  torso.rotation.x=pitch;
  for(const s of sides){
    const arm=torso.getObjectByName(pullArm(s));
    const reach=offset(s)-1.24;
    const Y=.99-torso.position.y+reach*sin(a),Z=1.24+reach*cos(a);
    const rest=delta.set(0,.99-torso.position.y,offset(s)).sub(arm.position).length();
    delta.set(0,Y*cos(pitch)+Z*sin(pitch),Z*cos(pitch)-Y*sin(pitch)).sub(arm.position);
    arm.scale.z=delta.length()/rest;
    arm.quaternion.setFromUnitVectors(axis,delta.normalize());
  }
}
