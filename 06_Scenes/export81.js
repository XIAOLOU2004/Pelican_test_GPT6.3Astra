import {fps} from './path.js';
const seconds=document.querySelector('main').dataset.stage==='modern'?21:7.5;
import {startSound,soundtrack,soundBus,stopSound} from './sound.js';
const count=seconds*fps;
const next=()=>new Promise(requestAnimationFrame);
const wait=ms=>new Promise(done=>setTimeout(done,ms));
const us=i=>Math.round(i*1000000/fps);
function recorderFor(stream,high){
 const types=['video/mp4;codecs=avc1.4d002a,mp4a.40.2','video/mp4;codecs=avc1.42002a,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
 for(const mimeType of types){
  if(!MediaRecorder.isTypeSupported(mimeType))continue;
  try{return new MediaRecorder(stream,{mimeType,videoBitsPerSecond:high?18500000:10500000,audioBitsPerSecond:192000})}catch{}
 }
 throw Error('浏览器未提供可用的录制编码器')
}
// Native canvas recording. We paint a complete frame before captureStream and
// again immediately after starting so the encoder never starts on a cleared buffer.
export async function record(tang,canvas,h,report){
 const ac=await soundBus();soundtrack();
 tang.resize(h*16/9,h,false);tang.draw(0);await next();
 const send=ac.createMediaStreamDestination();
 const manual=typeof CanvasCaptureMediaStreamTrack!=='undefined'&&CanvasCaptureMediaStreamTrack.prototype.requestFrame;
 const stream=canvas.captureStream(manual?0:fps);
 const capture=i=>{tang.draw(i/fps);if(manual)stream.getVideoTracks()[0].requestFrame()};
 stream.addTrack(send.stream.getAudioTracks()[0]);
 let rec;
 try{
  rec=recorderFor(stream,h>720);
  const pieces=[];
  const result=new Promise((resolve,reject)=>{
   rec.ondataavailable=e=>{if(e.data.size)pieces.push(e.data)};
   rec.onerror=e=>reject(e.error||Error('录制失败'));
   rec.onstop=()=>resolve(new Blob(pieces,{type:rec.mimeType}))
  });
  rec.start();capture(0);startSound(ac,0,send);
  const start=performance.now();
  let previous=0,painted=1;
  while(performance.now()-start<seconds*1000){
   if(document.hidden)throw Error('录制时请让页面保持可见');
   const i=Math.min(count-1,Math.floor((performance.now()-start)*fps/1000));
   if(i>previous){capture(i);painted++;previous=i;report(i+1)}
   await next();
  }
  await wait(38);
  rec.stop();const file=await result;
  console.info('MediaRecorder',painted,'of',count,'animation frames drawn');
  if(file.size<65536)throw Error('导出内容不完整');
  report(count);return {file,painted}
 }finally{
  if(rec?.state==='recording')rec.stop();
  stopSound();for(const track of stream.getTracks())track.stop();send.disconnect()
 }
}
// A slower computer can encode exactly one VideoFrame per simulation step.
// Timestamps come only from the 24 fps clock. No screenshots are stored or joined.
export async function bake(tang,canvas,h,report){
 const w=h*16/9;
 if(!globalThis.VideoEncoder||!globalThis.AudioEncoder)return null;
 const conf={codec:'avc1.4d002a',width:w,height:h,framerate:fps,bitrate:h>720?24500000:12000000,latencyMode:'realtime',avc:{format:'avc'}};
 const acfg={codec:'mp4a.40.2',numberOfChannels:2,sampleRate:48000,bitrate:192000};
 if(!(await VideoEncoder.isConfigSupported(conf)).supported||!(await AudioEncoder.isConfigSupported(acfg)).supported)return null;
 const {Muxer,ArrayBufferTarget}=await import('../vendor/mp4-muxer.mjs');
 const target=new ArrayBufferTarget();
 const mux=new Muxer({target,video:{codec:'avc',width:w,height:h,frameRate:fps},audio:{codec:'aac',sampleRate:48000,numberOfChannels:2},fastStart:'in-memory',firstTimestampBehavior:'offset'});
 let failure=null,frames=0;
 const error=e=>{failure=e};
 const video=new VideoEncoder({error,output:(chunk,meta)=>{mux.addVideoChunk(chunk,meta);frames++}});
 const audio=new AudioEncoder({error,output:(chunk,meta)=>mux.addAudioChunk(chunk,meta)});
 const score=soundtrack();
 try{
  video.configure(conf);audio.configure(acfg);
  tang.resize(w,h,true);
  for(let i=0;i<count;i++){
   if(failure)throw failure;
   tang.draw(i/fps);
   const frame=new VideoFrame(canvas,{timestamp:us(i),duration:us(i+1)-us(i),alpha:'discard'});
   try{video.encode(frame,{keyFrame:i%48===0})}finally{frame.close()}
   while(video.encodeQueueSize>3&&!failure)await wait(5);
   report(i+1);await next()
  }
  await video.flush();
  if(frames!==count)throw Error('未生成全部 ' + count + ' 帧');
  for(let i=0;i<score.length;i+=2048){
   if(failure)throw failure;
   const n=Math.min(2048,score.length-i);
   const data=new Float32Array(n*2);
   for(let k=0;k<2;k++)data.set(score.getChannelData(k).subarray(i,i+n),k*n);
   const sound=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/48000*1e6),data});
   try{audio.encode(sound)}finally{sound.close()}
   while(audio.encodeQueueSize>12&&!failure)await wait(2)
  }
  await audio.flush();if(failure)throw failure;
  mux.finalize();
  const {exactChapter}=await import('./assemble81.js');
  return new Blob([exactChapter(new Uint8Array(target.buffer),count)],{type:'video/mp4'})
 }finally{
  if(video.state!=='closed')video.close();
  if(audio.state!=='closed')audio.close()
 }
}
