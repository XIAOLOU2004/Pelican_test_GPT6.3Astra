// Validate the approved originals, new garment variants, and each GLB's topology.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=f=>readFileSync(new URL('../'+f,import.meta.url)),hash=b=>createHash('sha256').update(b).digest('hex');
const p=JSON.parse(read('progress.json')),lock=p.characterContinuity,approval=p.approvals.find(a=>a.id===7);
assert.equal(lock.locked,true);
if(!process.argv.includes('--assets-only')){
 assert.equal(hash(read(approval.video)),approval.sha256);
 console.log('OK Coop v1, approved video');
}else console.log('Assets only. Approved videos are stored in the full D: repository.');
if(p.currentStage.id===8&&p.currentVideo){
 assert.equal(hash(read(p.currentVideo)),p.currentVideoSHA256);
 assert.equal(hash(read(p.lightPreview)),p.lightPreviewSHA256);
 console.log('OK Reform v1, both video tracks');
}
for(const [f,digest] of Object.entries(lock.originalFileSHA256)){
 const src=read(f);assert.equal(hash(src),digest,f);
 if(f.startsWith('02_Characters/')||f.endsWith('/traveler.glb')){console.log('OK',f);continue}
 const name=f.replace('04_Clothing/','04_Clothing/Reform/');
 const dyed=read(name),end=src.readUInt32LE(12)+20,g=JSON.parse(src.toString('utf8',20,end));let count=0;
 for(const mesh of g.meshes)for(const part of mesh.primitives){
  const attr=g.accessors[part.attributes.COLOR_0],off=end+8+g.bufferViews[attr.bufferView].byteOffset;
  for(let i=off;i<off+4*attr.count;i+=4){
   if(dyed[i]!==src[i]||dyed[i+1]!==src[i+1]||dyed[i+2]!==src[i+2]){
    const [r,g,b]=src.subarray(i,i+3);
    assert.ok(r>35&&g<27&&r>g*6&&b<=6);
    count++;
   }
   dyed.fill(0,i,i+3);
  }
 }
 assert.ok(count>0);assert.equal(hash(dyed),lock.sha256[f],name);
 console.log('OK',name,count,'changed vertices, matched geometry');
}
for(const f of ['02_Characters/reformHead','04_Clothing/Reform/jacket','02_Characters/reformPeople','05_Environments/reformStreet','05_Environments/reformTaxi','05_Environments/reformBoat','05_Environments/reformShore']){
 const b=read(f+'.glb'),g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(b.readUInt32LE(8),b.length);
 const count=g.meshes.flatMap(m=>m.primitives).reduce((s,n)=>s+g.accessors[n.indices].count/3,0);
 console.log('OK',f,count,'triangles')
}

// Compare the packed files used in the film. Before the hair and the cap
// were split off, the face shared a primitive with both in the Tang GLB.
function packedHead(name){
 const b=read('02_Characters/'+name+'.glb'),end=b.readUInt32LE(12)+20;
 const g=JSON.parse(b.toString('utf8',20,end));
 const part=(id)=>{
  const a=g.accessors[id],view=g.bufferViews[a.bufferView];
  const off=end+8+(view.byteOffset||0)+(a.byteOffset||0);
  assert.ok(!view.byteStride);
  return {a,data:b.subarray(off,off+view.byteLength)};
 };
 return {g,part};
}
const source=packedHead('travelerHead'),newHead=packedHead('reformHead');
let samples=0;
for(const ending of ['Head','EyeL','EyeR']){
 const get=(g)=>g.nodes.find(n=>n.name.endsWith(ending));
 const a=get(source.g),b=get(newHead.g);
 assert.deepEqual(b.matrix,a.matrix);
 const old=source.g.meshes[a.mesh].primitives;
 const modern=newHead.g.meshes[b.mesh].primitives;
 for(const [i,mesh] of modern.entries()){
  const ref=old[i];
  assert.deepEqual(source.g.materials[ref.material],newHead.g.materials[mesh.material]);
  assert.deepEqual(Object.keys(mesh.attributes).sort(),Object.keys(ref.attributes).sort());
  samples+=newHead.g.accessors[mesh.attributes.POSITION].count;
  for(const channel of [...Object.keys(mesh.attributes),'indices']){
   const take=(src,k)=>src.part(channel==='indices'?k.indices:k.attributes[channel]);
   const x=take(source,ref),y=take(newHead,mesh);
   for(const k of ['componentType','normalized','type'])assert.equal(x.a[k],y.a[k]);
   assert.ok(x.data.subarray(0,y.data.length).equals(y.data),ending+' '+channel);
   if(ending!=='Head')assert.equal(x.a.count,y.a.count);
  }
 }
}
assert.equal(samples,12320);
assert.ok(newHead.g.nodes.some(n=>n.name==='SweptHair'));
console.log('OK Reform face and eyes,',samples,'vertices unchanged');
