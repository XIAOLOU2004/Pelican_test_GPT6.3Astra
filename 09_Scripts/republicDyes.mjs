// Apply dyes to copies of the three accepted GLBs. Measured linear RGB ranges
// distinguish the two textiles from skin, feathers, jade, leather and gilt thread.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const asset=path=>new URL('../'+path,import.meta.url);
const locks=JSON.parse(readFileSync(asset('progress.json'))).characterContinuity;
const sha=b=>createHash('sha256').update(b).digest('hex');
const folder=asset('04_Clothing/Republic/');mkdirSync(folder,{recursive:true});
for(const id of ['legs','robe','traveler']){
 const filename='04_Clothing/'+id+'.glb',raw=readFileSync(asset(filename));
 if(sha(raw)!==locks.originalFileSHA256[filename])throw Error('Source no longer matches accepted model '+filename);
 const end=raw.readUInt32LE(12)+20,doc=JSON.parse(raw.toString('utf8',20,end));
 const clean=Buffer.from(raw);let count=0;
 for(const mesh of doc.meshes)for(const p of mesh.primitives){
  const attr=doc.accessors[p.attributes.COLOR_0],start=end+8+doc.bufferViews[attr.bufferView].byteOffset;
  for(let i=start;i<start+4*attr.count;i+=4){
   clean.fill(0,i,i+3);const [r,g,b]=raw.subarray(i,i+3);
   let rgb;
   if(id==='traveler'){
    if(b>1.7*g&&g>1.5*r)rgb=b<=25?[b*.315,b*.436,b*.783]:[b*1.931,b*2.80,b*3.61];
   }else if(r>35&&g<27&&r>6*g&&b<=6){
    rgb=[.069*r,.114*r,.223*r];
   }
   if(rgb){for(let k=0;k<3;k++)raw[i+k]=Math.round(Math.min(255,rgb[k]));count++}
  }
 }
 if(sha(clean)!==locks.sha256[filename]||!count||(id==='traveler'&&count!==11237))throw Error('Dye mask changed: '+id);
 const dst=new URL(id+'.glb',folder);
 writeFileSync(dst,raw);console.log(id,count,'recoloured vertices');
}
