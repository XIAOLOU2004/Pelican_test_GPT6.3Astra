// Verify exports from this project's non-fragmented AVC writer.
import {readFileSync as read,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const file=p=>new URL('../'+p,import.meta.url);
const progress=JSON.parse(read(file('progress.json')));
const f=progress.edition1?.final??progress.final;
const sha=b=>createHash('sha256').update(b).digest('hex');
const valid=record=>{
 const b=read(file(record.path));
 assert.equal(b.length,record.bytes,record.path);
 assert.equal(sha(b),record.sha256,record.path);
 return b
};
function film(b,width,frames){
 const u=i=>b.readUInt32BE(i);
 function boxes(start,end){
  const rows=[];
  for(let i=start;i<end;){
   const n=u(i),h=n===1?16:8,len=n===1?Number(b.readBigUInt64BE(i+8)):n;
   assert.ok(len>=h&&i+len<=end);
   rows.push({k:b.toString('ascii',i+4,i+8),p:i+h,end:i+len});i+=len
  }
  return rows
 }
 const children=o=>boxes(o.p,o.end),find=(o,k)=>children(o).find(a=>a.k===k);
 const tracks=children(find({p:0,end:b.length},'moov')).filter(a=>a.k==='trak').map(t=>find(t,'mdia'));
 const track=code=>tracks.find(t=>{const a=find(t,'hdlr');return b.toString('ascii',a.p+8,a.p+12)===code});
 const table=code=>find(find(track(code),'minf'),'stbl');
 for(const [kind,rate] of [['vide',24],['soun',48000]]){
  const md=find(track(kind),'mdhd'),st=table(kind),t=find(st,'stts');
  assert.equal(u(md.p+12),rate);
  let duration=0,count=0;
  for(let j=t.p+8;j<t.end;j+=8){duration+=u(j)*u(j+4);count+=u(j)}
  if(kind==='vide'){assert.equal(count,frames);assert.equal(duration,frames)}
  else assert.ok(Math.abs(duration-rate*frames/24)<(frames===180?1024:1))
 }
 const st=table('vide'),sz=find(st,'stsz'),co=find(st,'stco'),sc=find(st,'stsc');
 const sd=find(st,'stsd'),entry=boxes(sd.p+8,sd.end)[0];assert.equal(entry.k,'avc1');
 assert.equal(b.readUInt16BE(entry.p+24),width);
 assert.equal(b.readUInt16BE(entry.p+26),width*9/16);
 const rows=[];
 for(let i=1,j=0;i<=u(co.p+4);i++){
  while(j+1<u(sc.p+4)&&u(sc.p+8+(j+1)*12)<=i)j++;
  let off=u(co.p+4+4*i);
  for(let k=0;k<u(sc.p+12+j*12);k++){
   const n=u(sz.p+4)||u(sz.p+12+rows.length*4);
   assert.ok(off+n<=b.length&&n>4);
   rows.push(sha(b.subarray(off,off+n)));off+=n
  }
 }
 assert.equal(rows.length,frames);return rows
}
assert.equal(f.chapters.length,9);assert.equal(f.duration,67.5);
const parts=f.chapters.flatMap((c,i)=>{assert.equal(c.stage,i+1);return film(valid(c),1920,180)});
if(existsSync(file(f.video.path))){
 const movie=film(valid(f.video),1920,1620);
 assert.equal(movie.filter((d,i)=>d!==parts[i]).length,0);
 console.log('Full edit: all 1620 compressed frame hashes match the nine cuts in order.')
}else console.log('Web edition: master stored separately.');
film(valid(f.proxy),1280,1620);
const mix=valid(f.audio);assert.equal(mix.readUInt32LE(40),3240000*4);
const cover=valid(f.cover);console.log('Cover:',cover.readUInt32BE(16),cover.readUInt32BE(20));
for(const [name,digest] of Object.entries(progress.characterContinuity.originalFileSHA256))assert.equal(sha(read(file(name))),digest);
let originals=0;
for(const {video,sha256} of progress.approvals)if(existsSync(file(video))){
 assert.equal(sha(read(file(video))),sha256);originals++
}
console.log('OK 720p, 1080p chapters, mix and approved source GLBs. Archived approvals verified:',originals);
