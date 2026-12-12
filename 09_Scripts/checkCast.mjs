// Verify the original character files and the shape of the costumes.
// This script never writes files or changes the user's approval status.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const load=name=>readFileSync(new URL('../'+name,import.meta.url));
const files=['02_Characters/pelican.glb','02_Characters/travelerHead.glb',
 '04_Clothing/robe.glb','04_Clothing/traveler.glb','04_Clothing/legs.glb'];
function fingerprint(name){
 const bin=load(name);
 if(name.startsWith('04_Clothing/')){
  // build.mjs packs the dyes as aligned RGBA8. Keep alpha and all other data.
  const end=20+bin.readUInt32LE(12);
  const model=JSON.parse(bin.toString('utf8',20,end));
  for(const mesh of model.meshes)for(const primitive of mesh.primitives){
   const attr=model.accessors[primitive.attributes.COLOR_0],view=model.bufferViews[attr.bufferView];
   if(attr.type!=='VEC4'||attr.componentType!==5121||view.byteLength!==4*attr.count)throw Error('Unexpected vertex format in '+name);
   const offset=end+8+view.byteOffset;
   for(let p=offset;p<offset+view.byteLength;p+=4)bin.fill(0,p,p+3);
  }
 }
 return createHash('sha256').update(bin).digest('hex');
}
const hashes=Object.fromEntries(files.map(file=>[file,fingerprint(file)]));
if(process.argv.includes('--print'))console.log(JSON.stringify(hashes));
else{
 const ref=JSON.parse(load('progress.json')).characterContinuity.sha256;
 for(const name of files){
  const ok=hashes[name]===ref[name];
  console.log(ok?'OK':'CHANGED',name);
  if(!ok)process.exitCode=1;
 }
}
