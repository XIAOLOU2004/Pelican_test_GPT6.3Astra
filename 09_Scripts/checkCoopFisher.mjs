// Test arc, hand registration and net clearance with the delivered GLBs.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {poseFisher} from '../06_Scenes/coopFisher.js';
const node=async(f,n)=>{
 const data=await readFile(new URL('../'+f+'.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
 return scene.getObjectByName(n).removeFromParent()
};
const boat=await node('05_Environments/coopBoat','FishingBoat');
const man=await node('02_Characters/coopPeople','CoopFisher');
man.position.set(.34,.24,0);man.rotation.y=Math.PI/2;boat.add(man);
const boom=boat.getObjectByName('LiftBoom'),net=boat.getObjectByName('LiftNet');
const arms=['FisherNearArm','FisherFarArm'].map((n,i)=>{
 const arm=man.getObjectByName(n),x=(i?.49:.32)-1.24;
 const grip=new T.Vector3(x,0,0);
 const rest=arm.worldToLocal(boom.localToWorld(grip.clone()));
 return {arm,grip,rest}
});
let low=1,high=1,maxErr=0,maxTilt=0;
const clearance=[];
for(let i=0;i<=60;i++){
 const a=-.125+.435*i/60;
 boom.rotation.z=a;net.rotation.z=-a;poseFisher(man,a);
 boat.updateMatrixWorld(true);
 for(const {arm,grip,rest} of arms){
  maxErr=Math.max(maxErr,arm.localToWorld(rest.clone()).distanceTo(boom.localToWorld(grip.clone())));
  low=Math.min(low,arm.scale.z);high=Math.max(high,arm.scale.z)
 }
 maxTilt=Math.max(maxTilt,net.getWorldQuaternion(new T.Quaternion()).angleTo(new T.Quaternion()));
 if(i===0||i===60)clearance.push(new T.Box3().setFromObject(net,true).min.y)
}
assert.ok(maxTilt<1e-6&&maxErr<1e-6&&low>.92&&high<1.2);
assert.ok(clearance[0]<0&&clearance[1]>.25);
console.log({angles:61,maxErr,low,high,maxTilt,clearance});
