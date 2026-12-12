import {assemble} from './assemble81.js';
export const chapters=['tang','song','yuan','ming','qing','republic','coop','reform','modern'];
export const urls=chapters.map((id,i)=>new URL('../07_Renders/'+(i<6?'Continuity':'Edition2')+'/0'+(i+1)+'_'+id+'_1080p.mp4',import.meta.url).href);
export const fullName='Pelican_WestLake_Through_History_1080p24.mp4';
export async function makeFilm(report,preview=false){
 const res=await fetch(new URL('../08_Final/Edition2/WestLake_Mix.wav',import.meta.url));
 if(!res.ok)throw Error('找不到混音文件');
 const source=await res.arrayBuffer();
 const view=new DataView(source),samples=81*48000;
 if(source.byteLength!==44+samples*4||view.getUint32(0)!==0x52494646||view.getUint32(8)!==0x57415645||
    view.getUint32(12)!==0x666d7420||view.getUint32(16,true)!==16||view.getUint16(20,true)!==1||
    view.getUint32(24,true)!==48000||view.getUint16(22,true)!==2||view.getUint16(34,true)!==16||
    view.getUint32(36)!==0x64617461||view.getUint32(40,true)!==samples*4)throw Error('混音须为 81 秒 48 kHz 双声道 16 位 PCM WAV');
 const pcm=new Int16Array(source,44),score=new AudioBuffer({numberOfChannels:2,length:samples,sampleRate:48000});
 for(let c=0;c<2;c++){
  const a=score.getChannelData(c);
  for(let i=0;i<a.length;i++)a[i]=pcm[2*i+c]/32768
 }
 return assemble(urls,score,report,preview)
}


