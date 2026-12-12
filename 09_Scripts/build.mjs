// Minimal, deterministic GLB writer for these rigid parts. Linear vertex colours
// let the renderer batch meshes while preserving the painted colour of each detail.
import * as T from '../vendor/three.module.js';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const assets={
  riverBird:['05_Environments/riverBird.glb','buildRiverBird','coopShore'],
  cleanTower:['05_Environments/cleanTower.glb','buildCleanTower','modernTower'],
  firstBridge:['05_Environments/firstBridge.glb','buildFirstBridge'],
  feilai:['05_Environments/feilai.glb','buildFeilai'],
  lotusPark:['05_Environments/lotusPark.glb','buildLotusPark'],
  woodland:['05_Environments/woodland.glb','buildWoodland'],
  canal:['05_Environments/canal.glb','buildCanal'],
  southBank:['05_Environments/southBank.glb','buildSouthBank'],
  songHead:['02_Characters/songHead.glb','buildSongHead','periodCaps'],
  yuanHead:['02_Characters/yuanHead.glb','buildYuanHead','periodCaps'],
  mingHead:['02_Characters/mingHead.glb','buildMingHead','periodCaps'],
  qingHead:['02_Characters/qingHead.glb','buildQingHead'],
  coopHead:['02_Characters/coopHead.glb','buildCoopHead'],
  modernCity:['05_Environments/modernCity.glb','buildModernCity'],
  modernTower:['05_Environments/modernTower.glb','buildModernTower'],
  modernLife:['05_Environments/modernLife.glb','buildModernLife'],
  modernBanks:['05_Environments/modernBanks.glb','buildModernBanks'],
  modernJacket:['04_Clothing/Modern/jacket.glb','buildModernJacket'],
  reformHead:['02_Characters/reformHead.glb','buildReformHead'],
  reformJacket:['04_Clothing/Reform/jacket.glb','buildReformJacket'],
  reformShore:['05_Environments/reformShore.glb','buildReformShore'],
  reformTaxi:['05_Environments/reformTaxi.glb','buildReformTaxi'],
  reformBoat:['05_Environments/reformBoat.glb','buildReformBoat'],
  reformStreet:['05_Environments/reformStreet.glb','buildReformStreet'],
  reformPeople:['02_Characters/reformPeople.glb','buildReformPeople'],
  coopFields:['05_Environments/coopFields.glb','buildCoopFields'],
  coopShore:['05_Environments/coopShore.glb','buildCoopShore'],
  coopBoat:['05_Environments/coopBoat.glb','buildCoopBoat'],
  coopVillage:['05_Environments/coopVillage.glb','buildCoopVillage'],
  coopPeople:['02_Characters/coopPeople.glb','buildCoopPeople'],
  republicStreet:['05_Environments/republicStreet.glb','buildRepublicStreet'],
  republicShore:['05_Environments/republicShore.glb','buildRepublicShore'],
  republicTraffic:['05_Environments/republicTraffic.glb','buildRepublicTraffic'],
  republicBoat:['05_Environments/republicBoat.glb','buildRepublicBoat'],
  republicPeople:['02_Characters/republicPeople.glb','buildRepublicPeople'],
  qingGarden:['05_Environments/qingGarden.glb','buildQingGarden'],
  qingShore:['05_Environments/qingShore.glb','buildQingShore'],
  qingBoat:['05_Environments/qingBoat.glb','buildQingBoat'],
  qingPeople:['02_Characters/qingPeople.glb','buildQingPeople'],
  mingGarden:['05_Environments/mingGarden.glb','buildMingGarden'],
  mingShore:['05_Environments/mingShore.glb','buildMingShore'],
  mingBoat:['05_Environments/mingBoat.glb','buildMingBoat'],
  mingPeople:['02_Characters/mingPeople.glb','buildMingPeople'],
  travelerHead:['02_Characters/travelerHead.glb','buildTravelerHead'],
  traveler:['04_Clothing/traveler.glb','buildTraveler'],
  legs:['04_Clothing/legs.glb','buildLegs'],
  pelican:['02_Characters/pelican.glb','buildPelican'],
  robe:['04_Clothing/robe.glb','buildRobe'],
  bicycle:['03_Bicycle/bicycle.glb','buildBicycle'],
  architecture:['05_Environments/architecture.glb','buildArchitecture'],
  lake:['05_Environments/lake.glb','buildLake'],
  flora:['05_Environments/flora.glb','buildFlora'],
  skiff:['05_Environments/skiff.glb','buildSkiff'],
  songShore:['05_Environments/songShore.glb','buildSongShore'],
  songBoat:['05_Environments/songBoat.glb','buildSongBoat'],
  linan:['05_Environments/linan.glb','buildLinan'],
  strollers:['02_Characters/strollers.glb','buildStrollers'],
  yuanShore:['05_Environments/yuanShore.glb','buildYuanShore'],
  yuanBoat:['05_Environments/yuanBoat.glb','buildYuanBoat'],
  yuanBazaar:['05_Environments/yuanBazaar.glb','buildYuanBazaar'],
  yuanPeople:['02_Characters/yuanPeople.glb','buildYuanPeople']
};
function encode(root) {
 const doc={asset:{version:'2.0',generator:'West Lake • mesh baker'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],buffers:[],bufferViews:[],accessors:[]};
 const chunks=[],mats=new Map();let bytes=0,tris=0;
 function block(arr,type,dim,normalized=false,bounds) {
  const b=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength),id=doc.bufferViews.push({buffer:0,byteOffset:bytes,byteLength:b.length})-1;
  chunks.push(b);bytes+=b.length;
  if(bytes%4){const pad=4-bytes%4;chunks.push(Buffer.alloc(pad));bytes+=pad}
  return doc.accessors.push({bufferView:id,componentType:type,count:arr.length/dim,type:dim===1?'SCALAR':'VEC3',normalized,...bounds})-1;
 }
 const p=new T.Vector3(),n=new T.Vector3(),c=new T.Color();
 function part(obj,parent=null,local=new T.Matrix4()) {
  const node={name:obj.name||'Geometry',children:[]},i=doc.nodes.push(node)-1;
  if(parent!==null){doc.nodes[parent].children.push(i);node.matrix=local.toArray()}
  const groups=new Map();
  function collect(o,m){
   if(!o.visible)return;
   if(o.isMesh){
    const g=o.geometry;
    if(!g.attributes.normal)g.computeVertexNormals();
    const pos=g.attributes.position,nor=g.attributes.normal,clr=g.attributes.color;
    const matN=new T.Matrix3().getNormalMatrix(m),flip=m.determinant()<0;
    const parts=Array.isArray(o.material)?g.groups:[{start:0,count:g.index?.count??pos.count}];
    for(const sub of parts) {
     const a=Array.isArray(o.material)?o.material[sub.materialIndex]:o.material;
     const met=Math.round((a.metalness||0)*4)/4,rough=Math.round((a.roughness??0.9)*5)/5,alpha=a.opacity??1;
     const em=a.emissive?.clone().multiplyScalar(a.emissiveIntensity||0).toArray().map(x=>Math.min(1,x))||[0,0,0];
     const mat={pbrMetallicRoughness:{baseColorFactor:[1,1,1,alpha],metallicFactor:met,roughnessFactor:rough},emissiveFactor:em,doubleSided:a.side===T.DoubleSide,alphaMode:alpha<1?'BLEND':'OPAQUE'};
     const key=JSON.stringify(mat);
     if(!mats.has(key))mats.set(key,doc.materials.push(mat)-1);
     const matID=mats.get(key);
     if(!groups.has(matID))groups.set(matID,{P:[],N:[],C:[],I:[],box:new T.Box3()});
     const {P,N,C,I,box}=groups.get(matID),mapping=new Map();
     for(let j=0;j<sub.count;j++){
      const idx=sub.start+j+(flip?[0,1,-1][j%3]:0);
      const k=g.index?g.index.getX(idx):idx;
      if(mapping.has(k)){I.push(mapping.get(k));continue}
      const id=P.length/3;mapping.set(k,id);I.push(id);
      p.fromBufferAttribute(pos,k).applyMatrix4(m);
      n.fromBufferAttribute(nor,k).applyMatrix3(matN).normalize();
      if(!Number.isFinite(p.x+p.y+p.z+n.x+n.y+n.z))throw Error('Invalid vertex: '+o.name);
      if(n.lengthSq()<.1)n.set(0,1,0);
      P.push(...p);N.push(...n);box.expandByPoint(p);
      c.copy(a.color);if(clr)c.multiply(new T.Color().fromBufferAttribute(clr,k));
      C.push(...c.toArray().map(x=>Math.round(255*Math.min(1,Math.max(0,x)))));
     }
    }
   }
   for(const child of o.children){
    child.updateMatrix();const cm=m.clone().multiply(child.matrix);
    if(child.userData.pivot)part(child,i,cm);else collect(child,cm)
   }
  }
  collect(obj,new T.Matrix4());
  if(node.children.length===0)delete node.children;
  const primitives=[];
  for(const [material,{P,N,C,I,box}] of groups){
   if(!I.length)continue;
   tris+=I.length/3;
   const big=P.length/3>65534;
   // Vertex attributes use a 4-byte aligned stride.
   const colors=new Uint8Array(C.length/3*4);for(let i=0;i<C.length/3;i++)colors.set([C[i*3],C[i*3+1],C[i*3+2],255],i*4);
   const color=block(colors,5121,4,true);doc.accessors[color].type='VEC4';
   const attributes={POSITION:block(new Float32Array(P),5126,3,false,{min:box.min.toArray().map(Math.fround),max:box.max.toArray().map(Math.fround)}),NORMAL:block(new Float32Array(N),5126,3),COLOR_0:color};
   primitives.push({material,attributes,indices:block(big?new Uint32Array(I):new Uint16Array(I),big?5125:5123,1)});
  }
  if(primitives.length)node.mesh=doc.meshes.push({primitives})-1;
 }
 part(root);
 doc.buffers.push({byteLength:bytes});
 const json=Buffer.from(JSON.stringify(doc)),nJ=Math.ceil(json.length/4)*4;
 const head=Buffer.alloc(20),tail=Buffer.alloc(8);
 [0x46546c67,2,28+nJ+bytes,nJ,0x4e4f534a].forEach((v,i)=>head.writeUInt32LE(v,4*i));
 tail.writeUInt32LE(bytes);tail.writeUInt32LE(0x004e4942,4);
 console.log(root.name,tris+' triangles',doc.materials.length+' materials',(bytes/1e6).toFixed(2)+' MB');
 return Buffer.concat([head,json,Buffer.alloc(nJ-json.length,32),tail,...chunks]);
}
const jobs=process.argv.slice(2);
for(const name of jobs.length?jobs:Object.keys(assets)){
 const [path,fn,source=name]=assets[name],mod=await import('./'+source+'.mjs'),root=mod[fn]();
 if(!root.name)root.name=name;
 writeFileSync(fileURLToPath(new URL('../'+path,import.meta.url)),encode(root));
}
