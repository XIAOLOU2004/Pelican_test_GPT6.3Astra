// Build only on explicit authorization. This module has no
// startup action. Supply nine matched exports from export.js in story order.
import {Muxer,StreamTarget} from '../vendor/mp4-muxer.mjs';

// Edition 2 keeps eight 7.5 s chapters followed by the 21 s finale.
const FPS=24,RATE=48000,counts=[180,180,180,180,180,180,180,180,504];
const PARTS=counts.length,FRAMES=counts.reduce((a,n)=>a+n,0);
const SAMPLES=FRAMES*RATE/FPS,AAC=1024,PACKETS=Math.ceil(SAMPLES/AAC);
const us=(n,rate)=>Math.round(n*1e6/rate);
const check=(ok,message)=>{if(!ok)throw Error(message)};
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);

// Only parse the non-fragmented ISO BMFF subset used by the chapter writer.
// Look up children within their parent, never search compressed bytes for tags.
function reader(bytes){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
 const u=n=>view.getUint32(n),short=n=>view.getUint16(n);
 const tag=n=>String.fromCharCode(...bytes.subarray(n,n+4));
 function boxes(start,end){
  const out=[];
  for(let p=start;p<end;){
   check(p+8<=end,'MP4 数据头被截断');
   let n=u(p)||end-p,h=8;
   if(n===1){n=Number(view.getBigUint64(p+8));h=16}
   check(n>=h&&p+n<=end,'MP4 结构不完整 '+tag(p+4));
   out.push({start:p,p:p+h,end:p+n,type:tag(p+4)});
   p+=n
  }
  return out
 }
 function find(parent,type,optional=false){
  const box=boxes(parent.p,parent.end).find(b=>b.type===type);
  check(box||optional,'缺少 '+type);return box
 }
 function path(moov,type){
  const nodes=boxes(moov.p,moov.end).filter(o=>o.type==='trak').filter(o=>{
   const mdia=find(o,'mdia');return tag(find(mdia,'hdlr').p+8)===type
  });
  check(nodes.length===1,'轨道数量错误 '+type);
  const tr=nodes[0],md=find(tr,'mdia'),mi=find(md,'minf'),st=find(mi,'stbl');
  return {tr,md,mi,st}
 }
 return {view,u,short,tag,boxes,find,path}
}
function chapter(bytes,ref,expected){
 const {view,u,short,tag,boxes,find,path}=reader(bytes);
 const file={p:0,end:bytes.length},moov=find(file,'moov');
 const media=boxes(0,file.end).filter(o=>o.type==='mdat');
 const {tr,md,st}=path(moov,'vide');
 check(!find(moov,'mvex',true)&&!find(tr,'edts',true),'不支持分片文件或带剪辑表的视频');
 const header=find(md,'mdhd'),long=bytes[header.p]===1;
 const pos=header.p+(long?20:12),scale=u(pos);
 const duration=long?Number(view.getBigUint64(pos+4)):u(pos+4);
 check(scale>0&&duration*FPS===expected*scale,'时长应为 '+(expected/FPS)+' 秒');
 const sd=find(st,'stsd'),entries=boxes(sd.p+8,sd.end),avc=entries[0];
 check(u(sd.p+4)===1&&entries.length===1&&avc.type==='avc1','只接受单一 avc1 视频轨');
 const width=short(avc.p+24),height=short(avc.p+26);
 check((width===1920&&height===1080)||(width===1280&&height===720),'视频应为 1080p 或 720p');
 const fields={p:avc.p+78,end:avc.end},cfg=find(fields,'avcC'),color=find(fields,'colr',true);
 const desc=bytes.slice(cfg.p,cfg.end),col=color?bytes.slice(color.p,color.end):new Uint8Array();
 check(desc.length>=11&&desc[0]===1&&(desc[5]&31)>0,'无效的 AVC 解码配置');
 if(ref){
  check(width===ref.width&&height===ref.height,'分辨率不一致，请选用全套同分辨率定稿');
  check(scale===ref.scale,'视频时基不一致');
  check(same(desc,ref.desc),'avcC 解码配置不同，不能直接拼接');
  check(same(col,ref.col),'视频色彩空间不一致')
 }
 const info={width,height,scale,desc,col};
 const decoderConfig={description:desc,codedWidth:width,codedHeight:height,
  codec:'avc1.'+[...desc.slice(1,4)].map(v=>v.toString(16).padStart(2,'0')).join('')};
 if(color){
  const c=color.p,cs={primaries:({1:'bt709',5:'bt470bg',6:'smpte170m'})[short(c+4)],
   transfer:({1:'bt709',6:'smpte170m',13:'iec61966-2-1'})[short(c+6)],
   matrix:({0:'rgb',1:'bt709',5:'bt470bg',6:'smpte170m'})[short(c+8)],fullRange:!!(bytes[c+10]&128)};
  check(tag(c)==='nclx'&&col.length===11&&cs.primaries&&cs.transfer&&cs.matrix,'无法保留原视频的色彩标记');
  decoderConfig.colorSpace=cs
 }
 function rows(name,stride,optional=false){
  const box=find(st,name,optional);if(!box)return null;
  const count=u(box.p+4);
  check(count>0&&count<=expected&&box.p+8+count*stride===box.end,'无效的 '+name);
  return Array.from({length:count},(_,i)=>box.p+8+i*stride)
 }
 const times=rows('stts',8);
 check(times.every(i=>u(i)>0&&u(i+4)*FPS===scale)&&times.reduce((n,i)=>n+u(i),0)===expected,
  '视频应为 24 fps、'+expected+' 帧');
 const comp=rows('ctts',8,true);
 check(!comp||comp.every(i=>u(i+4)===0),'存在显示顺序重排，无法安全直拼');
 const sync=rows('stss',4,true);
 const keys=new Set(sync?sync.map(i=>u(i)-1):Array.from({length:expected},(_,i)=>i));
 check(keys.has(0)&&[...keys].every(i=>i>=0&&i<expected),'片首不是独立关键帧');
 const sz=find(st,'stsz'),fixed=u(sz.p+4);
 check(u(sz.p+8)===expected&&sz.p+12+(fixed?0:4*expected)===sz.end,'视频帧数或大小表错误');
 const map=rows('stsc',12),small=rows('stco',4,true),chunks=small||rows('co64',8);
 check(u(map[0])===1&&map.every((p,i)=>u(p)<=chunks.length&&u(p+4)>0&&u(p+8)===1&&(!i||u(p)>u(map[i-1]))),
  '无法确定视频数据块顺序');
 const frames=[],prefix=(desc[4]&3)+1;
 for(let c=0,m=0;c<chunks.length;c++){
  while(m+1<map.length&&u(map[m+1])<=c+1)m++;
  let offset=small?u(chunks[c]):Number(view.getBigUint64(chunks[c]));
  const count=u(map[m]+4);
  check(count+frames.length<=expected,'数据块内帧数越界');
  for(let j=0;j<count;j++){
   const i=frames.length,end=offset+(fixed||u(sz.p+12+4*i));
   check(end>offset&&media.some(b=>offset>=b.p&&end<=b.end),'第 '+(i+1)+' 帧不完整');
   // Check IDR boundaries against stss, including the first access unit.
   let idr=false,vcl=false;
   for(let a=offset;a<end;){
    let len=0;
    for(let k=0;k<prefix;k++)len=len*256+bytes[a++];
    check(len>0&&a+len<=end,'AVC 数据损坏');
    const type=bytes[a]&31;
    if(type===5)idr=true;
    if(type===1||type===5)vcl=true;
    a+=len
   }
   check(vcl&&idr===keys.has(i),'第 '+(i+1)+' 帧的 IDR 与关键帧表不符');
   frames.push({data:bytes.subarray(offset,end),type:idr?'key':'delta'});offset=end
  }
 }
 check(frames.length===expected,'视频帧数不足');
 return {info,frames,decoderConfig}
}

// One encoder for the whole mix. Pad just the final AAC unit with silence.
async function encodeScore(score){
 check(score?.sampleRate===RATE&&score.numberOfChannels===2&&score.length===SAMPLES,
  '配乐须为 81 秒、48 kHz 双声道 AudioBuffer');
 check(globalThis.AudioEncoder&&globalThis.AudioData,'请使用支持 WebCodecs 音频编码的 Chrome 或 Edge');
 const config={codec:'mp4a.40.2',numberOfChannels:2,sampleRate:RATE,bitrate:192000};
 check((await AudioEncoder.isConfigSupported(config)).supported,'当前浏览器不能编码 AAC-LC');
 const packets=[],channels=[score.getChannelData(0),score.getChannelData(1)];
 let failure,metadata;
 const encoder=new AudioEncoder({error:e=>{failure=e},output:(chunk,meta)=>{
  const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);
  if(meta?.decoderConfig&&!metadata)metadata=meta;
  packets.push({data,time:chunk.timestamp})
 }});
 try{
  encoder.configure(config);
  for(let i=0;i<SAMPLES;i+=4096){
   if(failure)throw failure;
   const n=Math.min(4096,PACKETS*AAC-i),data=new Float32Array(2*n);
   for(let k=0;k<2;k++)data.set(channels[k].subarray(i,i+n),k*n);
   const samples=new AudioData({format:'f32-planar',data,sampleRate:RATE,numberOfChannels:2,
    numberOfFrames:n,timestamp:us(i,RATE)});
   try{encoder.encode(samples)}finally{samples.close()}
   while(encoder.encodeQueueSize>16&&!failure)await new Promise(r=>setTimeout(r,3))
  }
  await encoder.flush();if(failure)throw failure;
  // Some encoders expose negative preroll. Discard complete preroll units
  // only if we also received the whole programme after timestamp zero.
  while(packets.length>PACKETS&&packets[0].time<=-us(AAC,RATE)+1)packets.shift();
  check(packets.length>=PACKETS,'整轨 AAC 编码长度不足');
  return {packets,metadata}
 }finally{if(encoder.state!=='closed')encoder.close()}
}

// The bundled muxer uses the penultimate timestamp delta for the last
// stts entry. Split off the 896 genuine samples of the final AAC packet
// using 8 bytes of reserved fast-start space. No mdat offset changes.
function trimAudioTable(head){
 const {boxes,find,path,u,view,tag}=reader(head);
 let end=0;
 while(end+8<head.length&&tag(end+4)!=='moov'){
  const size=u(end);check(size>=8,'成片文件头损坏');end+=size
 }
 const moov=boxes(0,end+u(end)).find(o=>o.type==='moov');
 const {tr,md,mi,st}=path(moov,'soun'),times=find(st,'stts'),last=times.end-8;
 const tail=SAMPLES-(PACKETS-1)*AAC;
 check(tail>0&&tail<=AAC&&u(find(st,'stsz').p+8)===PACKETS,'AAC 包数量异常');
 if(u(last+4)===tail)return;
 check(u(last+4)===AAC&&u(last)>1&&tag(moov.end+4)==='free'&&u(moov.end)>=16,'无法调整 AAC 尾帧');
 const free=u(moov.end);
 head.copyWithin(times.end+8,times.end,moov.end);
 for(const box of [moov,tr,md,mi,st,times])view.setUint32(box.start,u(box.start)+8);
 view.setUint32(times.p+4,u(times.p+4)+1);
 view.setUint32(last,u(last)-1);
 view.setUint32(times.end,1);view.setUint32(times.end+4,tail);
 view.setUint32(moov.end+8,free-8);view.setUint32(moov.end+12,0x66726565)
}

// Confirm that both media tracks end on the same instant. For the 81 s
// edition the final AAC frame carries 896 real samples and 128 pad samples.
function verifyTables(head){
 const {u,view,find,path,tag,boxes}=reader(head);
 let p=0;
 while(p+8<=head.length&&tag(p+4)!=='moov'){
  const size=u(p);check(size>=8,'成片文件头损坏');p+=size
 }
 check(p+8<=head.length&&p+u(p)<=head.length,'成片文件头越界');
 const moov=boxes(p,p+u(p))[0];
 for(const [type,count] of [['vide',FRAMES],['soun',PACKETS]]){
  const {md,st}=path(moov,type);
  const mdhd=find(md,'mdhd'),start=mdhd.p+(head[mdhd.p]===1?20:12);
  const scale=u(start),duration=head[mdhd.p]===1?Number(view.getBigUint64(start+4)):u(start+4);
  const t=find(st,'stts');
  check(t.p+8+u(t.p+4)*8===t.end,'时间表长度异常 '+type);
  let samples=0,elapsed=0;
  for(let j=t.p+8;j<t.end;j+=8){
   samples+=u(j);elapsed+=u(j)*u(j+4)
  }
  check(scale>0&&samples===count&&elapsed===duration&&duration*FPS===FRAMES*scale,'成片时间轴异常 '+type)
 }
}

/** Returns a downloadable MP4 Blob. Progress is measured in output frames. */
export async function assemble(urls,score,report=()=>{},preview=false){
 check(Array.isArray(urls)&&urls.length===PARTS,'请按顺序提供九个已通过的 MP4 文件');
 report(0,FRAMES);
 const {packets,metadata}=await encodeScore(score);
 // Keep the rewritable header in memory. Compressed samples are flushed
 // to immutable Blob parts so only one chapter buffer is needed at a time.
 const head=new Uint8Array(512*1024),parts=[];
 let written=0;
 const target=new StreamTarget({onData(data,pos){
  const end=pos+data.length;
  if(pos<head.length)head.set(data.subarray(0,head.length-pos),pos);
  if(end>head.length){
   check(Math.max(pos,head.length)===Math.max(written,head.length),'MP4 数据块偏移异常');
   parts.push(new Blob([data.subarray(Math.max(0,head.length-pos))]))
  }
  written=Math.max(written,end)
 }});
 let mux,ref,outputRef,n=0,a=0;
 for(const [index,url] of urls.entries()){
  try{
   const response=await fetch(url);
   check(response.ok,'读取失败 HTTP '+response.status);
   const input=chapter(new Uint8Array(await response.arrayBuffer()),ref,counts[index]);
   ref??=input.info;
   const {info,frames,decoderConfig}=preview?await shrink(input):input;
   if(outputRef)check(same(outputRef.desc,info.desc),'解码配置不一致');
   outputRef??=info;
   if(!mux){
    mux=new Muxer({target,video:{codec:'avc',width:info.width,height:info.height,frameRate:FPS},
     audio:{codec:'aac',numberOfChannels:2,sampleRate:RATE},
     fastStart:{expectedVideoChunks:FRAMES,expectedAudioChunks:PACKETS}})
   }
   for(const {data,type} of frames){
    const start=us(n,FPS);
    mux.addVideoChunkRaw(data,type,start,us(n+1,FPS)-start,n===0?{decoderConfig}:undefined);
    n++;
    while(a<PACKETS&&a*AAC*FPS<n*RATE){
     const pts=us(a*AAC,RATE),stop=us(Math.min(SAMPLES,(a+1)*AAC),RATE);
     mux.addAudioChunkRaw(packets[a].data,'key',pts,stop-pts,a===0?metadata:undefined);a++
    }
    if(n<FRAMES&&n%12===0)report(n,FRAMES)
   }
  }catch(e){throw Error('第 '+(index+1)+' 段：'+e.message,{cause:e})}
 }
 check(n===FRAMES&&a===PACKETS,'时间轴不完整');
 mux.finalize();trimAudioTable(head);
 verifyTables(head);
 const file=new Blob([head.subarray(0,Math.min(written,head.length)),...parts],{type:'video/mp4'});
 check(file.size===written,'MP4 输出长度不符');report(FRAMES,FRAMES);
 return file
}

// Distribution proxy only. The full-resolution edit never invokes this conversion.
async function shrink(input){
 const width=1280,height=720,canvas=new OffscreenCanvas(width,height);
 const ctx=canvas.getContext('2d',{alpha:false});ctx.imageSmoothingQuality='high';
 let count=0,decoderConfig,failure;
 const error=e=>{failure=e},frames=[];
 const enc=new VideoEncoder({error,output(chunk,meta){
  const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);
  if(meta?.decoderConfig)decoderConfig??=meta.decoderConfig;
  frames.push({type:chunk.type,data})
 }});
 enc.configure({codec:'avc1.4d002a',width,height,bitrate:7750000,framerate:FPS,latencyMode:'realtime',avc:{format:'avc'}});
 const dec=new VideoDecoder({error,output(frame){
  const i=count++;
  try{
   ctx.drawImage(frame,0,0,width,height);
   const small=new VideoFrame(canvas,{timestamp:us(i,FPS),duration:us(i+1,FPS)-us(i,FPS),alpha:'discard'});
   try{enc.encode(small,{keyFrame:i%48===0})}finally{small.close()}
  }catch(e){error(e)}finally{frame.close()}
 }});
 try{
  dec.configure(input.decoderConfig);
  for(const [i,{type,data}] of input.frames.entries()){
   if(failure)throw failure;
   dec.decode(new EncodedVideoChunk({data,type,timestamp:us(i,FPS)}));
   while((dec.decodeQueueSize>5||enc.encodeQueueSize>6)&&!failure)await new Promise(r=>setTimeout(r,4))
  }
  await dec.flush();await enc.flush();if(failure)throw failure;
  check(frames.length===input.frames.length&&decoderConfig&&frames[0].type==='key','轻量版转码失败');
  return {info:{width,height,desc:new Uint8Array(decoderConfig.description)},frames,decoderConfig}
 }finally{
  if(enc.state!=='closed')enc.close();
  if(dec.state!=='closed')dec.close()
 }
}




// Change the last AAC packet's presentation length only. Chapter writer stores
// one moov before mdat, with 32-bit chunk offsets and one constant AAC run.
export function exactChapter(bytes,n){
 const {view,u,boxes,find,path}=reader(bytes);
 const moov=find({p:0,end:bytes.length},'moov'),{tr,md,mi,st}=path(moov,'soun');
 const mvhd=find(moov,'mvhd'),tkhd=find(tr,'tkhd'),mdhd=find(md,'mdhd');
 const times=find(st,'stts'),last=times.end-8,total=n*RATE/FPS,count=Math.ceil(total/AAC);
 if(u(mdhd.p+16)===total)return bytes;
 check(!bytes[mvhd.p]&&!bytes[tkhd.p]&&!bytes[mdhd.p]&&u(mdhd.p+12)===RATE,'AAC 时间基不符合导出配置');
 check(u(times.p+4)===1&&u(last)===count&&u(last+4)===AAC,'无法定位 AAC 尾帧');
 check(boxes(0,bytes.length).find(b=>b.type==='mdat').start===moov.end,'导出封装顺序异常');
 const dst=new Uint8Array(bytes.length+8);
 const movieDuration=Math.round(n*u(mvhd.p+12)/FPS);
 view.setUint32(mvhd.p+16,movieDuration);view.setUint32(tkhd.p+20,movieDuration);view.setUint32(mdhd.p+16,total);
 for(const type of ['vide','soun']){
  const co=find(path(moov,type).st,'stco');
  for(let i=co.p+8;i<co.end;i+=4)view.setUint32(i,u(i)+8)
 }
 for(const box of [moov,tr,md,mi,st,times])view.setUint32(box.start,u(box.start)+8);
 view.setUint32(times.p+4,2);view.setUint32(last,count-1);
 dst.set(bytes.subarray(0,times.end));dst.set(bytes.subarray(times.end),times.end+8);
 const w=new DataView(dst.buffer);w.setUint32(times.end,1);w.setUint32(times.end+4,total-(count-1)*AAC);
 return dst
}
