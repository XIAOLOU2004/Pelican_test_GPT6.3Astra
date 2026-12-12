// Validate the approved originals, new garment variants, and each GLB's topology.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=f=>readFileSync(new URL('../'+f,import.meta.url)),hash=b=>createHash('sha256').update(b).digest('hex');
const p=JSON.parse(read('progress.json')),lock=p.characterContinuity,approval=p.approvals.find(a=>a.id===5);
assert.equal(lock.locked,true);
if(!process.argv.includes('--assets-only')){
 assert.equal(hash(read(approval.video)),approval.sha256);
 console.log('OK Qing v1, approved video');
}else console.log('Assets only. Approved videos are stored in the full D: repository.');
if(p.currentStage.id===6&&p.currentVideo){
 assert.equal(hash(read(p.currentVideo)),p.currentVideoSHA256);
 assert.equal(hash(read(p.lightPreview)),p.lightPreviewSHA256);
 console.log('OK Republic v1, both video tracks');
}
for(const [f,digest] of Object.entries(lock.originalFileSHA256)){
 const src=read(f);assert.equal(hash(src),digest,f);
 if(f.startsWith('02_Characters/')){console.log('OK',f);continue}
 const name=f.replace('04_Clothing/','04_Clothing/Republic/');
 const dyed=read(name),end=src.readUInt32LE(12)+20,g=JSON.parse(src.toString('utf8',20,end));let count=0;
 for(const mesh of g.meshes)for(const part of mesh.primitives){
  const attr=g.accessors[part.attributes.COLOR_0],off=end+8+g.bufferViews[attr.bufferView].byteOffset;
  for(let i=off;i<off+4*attr.count;i+=4){
   if(dyed[i]!==src[i]||dyed[i+1]!==src[i+1]||dyed[i+2]!==src[i+2]){
    const [r,g,b]=src.subarray(i,i+3);
    assert.ok(f.includes('traveler')?b>g*1.7&&g>r*1.5:r>35&&g<27&&r>g*6&&b<=6);
    count++;
   }
   dyed.fill(0,i,i+3);
  }
 }
 assert.ok(count>0);assert.equal(hash(dyed),lock.sha256[f],name);
 console.log('OK',name,count,'changed vertices, matched geometry');
}
for(const f of ['02_Characters/republicPeople','05_Environments/republicStreet','05_Environments/republicTraffic','05_Environments/republicBoat','05_Environments/republicShore']){
 const b=read(f+'.glb'),g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(b.readUInt32LE(8),b.length);
 const count=g.meshes.flatMap(m=>m.primitives).reduce((s,n)=>s+g.accessors[n.indices].count/3,0);
 console.log('OK',f,count,'triangles')
}
