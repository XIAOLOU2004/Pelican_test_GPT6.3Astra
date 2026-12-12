import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url);
const mod=p=>import(new URL(p,root));
const [T,{GLTFLoader},{fitRiders},{motion,fps,seconds},{setupChain}]=await Promise.all(['vendor/three.module.js','vendor/GLTFLoader.js','06_Scenes/riders.js','06_Scenes/path.js','06_Scenes/chain.js'].map(mod));
const loader=new GLTFLoader(), assets={}, hashes={};
const incoming=process.argv.includes('--incoming');
loader.loadAsync=async p=>{
 const url=new URL(incoming?p.replace("/04_Clothing/","/04_Clothing/Coop/"):p.replace("/04_Clothing/","/04_Clothing/Reform/").replace("/Reform/traveler.glb","/Reform/jacket.glb").replace("/travelerHead.glb","/reformHead.glb"),root),data=await readFile(url);
 const glb=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
 // Use the same blink controllers as the original rig for a full-cycle stress test.
 for(const side of ['L','R']){
  const eye=glb.scene.getObjectByName('ReformEye'+side);if(eye)eye.name='Eye'+side
 }
 const short=url.pathname.split('/').at(-1);
 assets[short]=glb.scene;
 hashes[short]=createHash('sha256').update(data).digest('hex');
 return glb;
};
const {scene:bike}=await loader.loadAsync('03_Bicycle/bicycle.glb');
const actor=await fitRiders(bike,loader);
const chain=setupChain(bike);
const V=(...a)=>new T.Vector3(...a),M=()=>new T.Matrix4();
const named=n=>{const node=bike.getObjectByName(n);if(!node)throw Error('missing '+n);return node;};
const pose=t=>{
 const {x,z,heading,spin,phase}=motion(t);
 bike.position.set(x,0,z);bike.rotation.y=heading;
 actor(phase,t);
 named('FrontWheel').rotation.z=named('RearWheel').rotation.z=spin;
 named('Crank').rotation.z=phase;
 named('PedalR').rotation.z=named('PedalL').rotation.z=-phase;
 chain(phase);
 bike.updateMatrixWorld(true);
};
const start=52.5;
pose(start);
const relative=(o,r=bike)=>M().copy(r.matrixWorld).invert().multiply(o.matrixWorld);
const eachVertex=(node,cb,rel=bike)=>{
 const temp=V();
 node.traverseVisible(m=>{
  if(!m.isMesh)return;
  const A=m.geometry.attributes,local=relative(m,rel);
  for(let i=0;i<A.position.count;i++){
   temp.fromBufferAttribute(A.position,i).applyMatrix4(local);
   cb(temp,A.color,i,m);
  }
 });
};
const col=(C,i)=>[C.getX(i),C.getY(i),C.getZ(i)].map(t=>Math.round(t*255)).join(',');
import assert from 'node:assert/strict';
const points=(node,pred,rel=bike)=>{
 const out=[];
 eachVertex(node,(p,c,i)=>{if(pred(p,c,i))out.push(p.clone())},rel);
 return out;
};
const triangles=(node,pred,rel=bike)=>{
 const result=[];
 node.traverseVisible(m=>{
  if(!m.isMesh)return;
  const {position:P,color:C}=m.geometry.attributes;
  const index=m.geometry.index,mat=relative(m,rel);
  const pts=Array.from({length:P.count},(_,i)=>{
   const p=V().fromBufferAttribute(P,i).applyMatrix4(mat);
   return pred(p,C,i)?p:null;
  });
  for(let i=0;i<index.count;i+=3){
   const a=pts[index.getX(i)],b=pts[index.getX(i+1)],c=pts[index.getX(i+2)];
   if(a&&b&&c)result.push(new T.Triangle(a,b,c));
  }
 });
 const cell=(x,z)=>Math.floor(50*x)*5000+Math.floor(50*z);
 const grid=new Map();
 for(const tri of result){
  const X=[tri.a.x,tri.b.x,tri.c.x],Z=[tri.a.z,tri.b.z,tri.c.z];
  for(let ix=Math.floor(Math.min(...X)*50);ix<=Math.floor(Math.max(...X)*50);ix++)
  for(let iz=Math.floor(Math.min(...Z)*50);iz<=Math.floor(Math.max(...Z)*50);iz++){
   const k=ix*5000+iz;
   if(!grid.has(k))grid.set(k,[]);
   grid.get(k).push(tri);
  }
 }
 result.atXZ=(x,z)=>grid.get(cell(x,z))||[];
 return result;
};
const vec=V();
const ray=new T.Ray(V(),V(0,1,0));
function project(tris,x,z,up){
 ray.origin.set(x,up?-4:5,z);ray.direction.y=up?1:-1;
 let height=up?Infinity:-Infinity;
 for(const q of tris.atXZ(x,z)){
  if(ray.intersectTriangle(q.a,q.b,q.c,false,vec)){
    height=(up?Math.min:Math.max)(height,vec.y)
  }
 }
 return height;
}
const colorIs=code=>(p,C,i)=>col(C,i)===code;
const road=named('WestLakeRoadster'),robe=named('Robe'),trav=named(incoming?'JadeTraveler':'CasualTraveler');
const leather=colorIs('74,14,3');
const saddle=triangles(road,(p,C,i)=>p.x<0&&p.y>1.10&&leather(p,C,i),road);
const hem=points(robe,p=>p.y<1.21,robe);
const seat=triangles(robe,(p,C,i)=>['30,8,4','173,65,9','34,8,8'].includes(col(C,i)),robe);
const thighs=points(trav,colorIs(incoming?'1,15,21':'15,44,84'),trav);
const hems=points(trav,(p,C,i)=>p.y<2.03&&p.y>1.70&&Math.abs(p.z)<.31,trav);
const neck=points(trav,p=>p.y>2.71,trav);
const head=named(incoming?'TravelerHead':'ReformHead');
const skull=triangles(head,p=>p.y<-.065,head);
assert(saddle.length&&hem.length&&seat.length&&thighs.length&&neck.length&&skull.length);
const summarize=a=>[Math.min(...a),Math.max(...a)];
const grab=named('GrippingFeathers');
const limits={contact:.0005,slip:.0001,hip:.0001,seatAir:.002,clothDepth:.080,grip:.003,neck:.002};
const sideInfo=['R','L'].map((side,j)=>{
 const s=j===0?1:-1;
 const pedal=named('Pedal'+side),shoe=named('Boot'+side),hip=named('Breeches'+side);
 const top=points(pedal,()=>true,pedal);
 const height=Math.max(...top.map(p=>p.y));
 const pads=[-1,1].map(dir=>new T.Box3().setFromPoints(top.filter(p=>Math.abs(p.y-height)<1e-7&&dir*p.x>0)));
 const sole=triangles(shoe,p=>p.y<.05,shoe);
 // A cylinder cap in the original GLB repeats the centre once per facet.
 // Recover both centres directly from the leather grip, without markers.
 const gripPts=points(road,(p,C,i)=>p.x>.21&&p.y>1.2&&p.z*s>0&&leather(p,C,i),road);
 const map=new Map();
 for(const p of gripPts){
   const k=p.toArray().map(x=>x.toFixed(6)).join('|');
   const x=map.get(k)||{p,n:0};x.n++;map.set(k,x);
 }
 const ends=[...map.values()].filter(x=>x.n>=10).sort((a,b)=>b.p.x-a.p.x).map(x=>x.p);
 assert.equal(ends.length,2);
 const axis=new T.Line3(...ends);
 const radii=ends.map(p=>Math.max(...gripPts.map(v=>v.distanceTo(p)).filter(d=>d<.04)));
 const feathers=points(grab,p=>p.z*s>0,grab);
 assert(sole.length>0&&feathers.length>100);
 return {s,pedal,shoe,hip,height,pads,sole,axis,radii,feathers,side};
});
const baseGrip=relative(grab,road),baseRider=relative(trav,robe);
const baseHips=sideInfo.map(r=>V().setFromMatrixPosition(relative(r.hip,robe)));
const p=V(),q=V(),u=V();
const measureGaps=(pts,tri,mat,side=0)=>{
  let best=Infinity;
  for(const v of pts){
   p.copy(v).applyMatrix4(mat);
   if(side&&p.z*side<0)continue;
   const top=project(tri,p.x,p.z,false);
   if(Number.isFinite(top))best=Math.min(best,p.y-top);
  }
  return best;
};
const torsoFrame=relative(trav,robe);
const legsOnSeat=[1,-1].map(s=>measureGaps(thighs,seat,torsoFrame,s));
const garmentOnSeat=[1,-1].map(s=>measureGaps(hems,seat,torsoFrame,s));
const abs=Math.abs;
const sleeve=named('WingSilk');
const cuffPoints=[];
sleeve.traverse(m=>{
 if(!m.isMesh)return;
 const pos=m.geometry.attributes.position;
 const mat=relative(m,road);
 for(let i=0;i<pos.count;i++){
  if(pos.getX(i)>.34)cuffPoints.push({i,m,origin:V().fromBufferAttribute(pos,i).applyMatrix4(mat)});
 }
});
assert(cuffPoints.length>0);
const travelerBottom=points(trav,p=>p.y<1.3,trav);
const frames=[];
const issues=[];
assert.equal(fps,24);assert.equal(seconds*fps,180);
const sampleCount=incoming?26:fps*seconds;
for(let i=0;i<sampleCount;i++){
 const t=start+i/fps;pose(t);
 const row={i,globalTime:t};
 const verify=(ok,code)=>{if(!ok)issues.push([i,code])};
 let driftCuff=0,mesh,mat;
 for(const {i:k,m,origin} of cuffPoints){
   if(m!==mesh){mesh=m;mat=relative(m,road)}
   const d=p.fromBufferAttribute(m.geometry.attributes.position,k).applyMatrix4(mat).distanceTo(origin);
   driftCuff=Math.max(driftCuff,d);
 }
 row.cuffDrift=driftCuff;verify(row.cuffDrift<=limits.slip,'cuff drift');
 const travelerMatrix=relative(trav,road);
 row.travelerFootMinY=Infinity;
 for(const v of travelerBottom)row.travelerFootMinY=Math.min(row.travelerFootMinY,p.copy(v).applyMatrix4(travelerMatrix).y);
 verify(row.travelerFootMinY>.87,'passenger wheel clearance');
 const gripFrame=relative(grab,road);
 const currentSeat=relative(trav,robe);
 const seatDrift=Math.max(...currentSeat.elements.map((x,j)=>abs(x-baseRider.elements[j])));
 row.seatDrift=seatDrift;verify(seatDrift<=limits.slip,'passenger-seat drift');
 row.thighRightToSaddle=seatDrift<1e-8?legsOnSeat[0]:measureGaps(thighs,seat,currentSeat,1);
 row.thighLeftToSaddle=seatDrift<1e-8?legsOnSeat[1]:measureGaps(thighs,seat,currentSeat,-1);
 verify(row.thighRightToSaddle<.002&&row.thighLeftToSaddle<.002,'passenger floats');
 row.robeToSaddle=measureGaps(hem,saddle,relative(robe,road));
 verify(row.robeToSaddle<=limits.seatAir&&row.robeToSaddle>=-limits.clothDepth,'robe-seat');
 const headFrame=relative(trav,head);
 row.neckAir=Infinity;
 for(const n of neck){
  p.copy(n).applyMatrix4(headFrame);
  const bottom=project(skull,p.x,p.z,true);
  if(Number.isFinite(bottom))row.neckAir=Math.min(row.neckAir,bottom-p.y);
 }
 verify(row.neckAir<=limits.neck,'head-neck');
 for(const [j,{s,pedal,shoe,hip,height,pads,sole,axis,radii,feathers,side}] of sideInfo.entries()){
  const rel=relative(shoe,pedal);
  const center=V().setFromMatrixPosition(rel);
  const normal=V(0,1,0).transformDirection(rel);
  row[side+'tilt']=Math.abs(1-normal.y);
  verify(row[side+'tilt']<1e-8,side+' tilted shoe');
  const inv=rel.clone().invert();
  for(let k=0;k<2;k++){
   const pad=pads[k];
   const pc=pad.getCenter(V());pc.z=center.z;pc.y=height;
   verify(pc.z>=pad.min.z&&pc.z<=pad.max.z,side+' outside tread');
   pc.applyMatrix4(inv);
   const bottom=project(sole,pc.x,pc.z,true);
   const gap=bottom-pc.y;
   row[side+'tread'+k]=gap;
   verify(abs(gap)<=limits.contact,side+' contact '+k);
  }
  row[side+'hipDrift']=V().setFromMatrixPosition(relative(hip,robe)).distanceTo(baseHips[j]);
  verify(row[side+'hipDrift']<=limits.hip,side+' hip position');
  let drift=0,closest=Infinity,min=Infinity,n=0;
  const currentTips=points(grab,p=>p.z*s>0,grab);assert.equal(currentTips.length,feathers.length);let tipIndex=0;
  for(const tip of currentTips){
   p.copy(tip).applyMatrix4(gripFrame);
   drift=Math.max(drift,q.copy(feathers[tipIndex++]).applyMatrix4(baseGrip).distanceTo(p));
   const t=axis.closestPointToPointParameter(p,false);
   if(t<.045||t>.955)continue;
   const gap=axis.at(t,u).distanceTo(p)-T.MathUtils.lerp(radii[0],radii[1],t);
   closest=Math.min(closest,abs(gap));min=Math.min(min,gap);if(abs(gap)<limits.grip)n++;
  }
  row[side+'gripDrift']=drift;
  row[side+'featherGap']=closest;
  row[side+'featherDepth']=min;
  row[side+'featherContacts']=n;
  verify(drift<=limits.slip&&closest<=limits.grip&&n>2,side+' wing-grip');
 }
 frames.push(row);
}
const ranges=Object.fromEntries(Object.keys(frames[0]).map(k=>[k,summarize(frames.map(r=>r[k]))]));
const summary={stage:'Reform',costumeSource:incoming?'04_Clothing/Coop/':'04_Clothing/Reform/',start,endExclusive:start+sampleCount/fps,n:frames.length,fps,seconds:sampleCount/fps,ranges,legsOnSeat,garmentOnSeat,limits,issues:issues.length};
const report={summary,hashes,issues,frames};
if(process.argv.includes('--json')) console.log(JSON.stringify(report));else
{console.log(JSON.stringify(summary,null,2));if(issues.length)console.log(issues.slice(0,8));}
if(issues.length)process.exitCode=1;
