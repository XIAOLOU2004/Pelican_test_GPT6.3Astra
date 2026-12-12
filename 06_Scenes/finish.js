import {assemble} from './assemble.js';
export const chapters=['tang','song','yuan','ming','qing','republic','coop','reform','modern'];
export const urls=chapters.map((id,i)=>new URL('../07_Renders/Continuity/0'+(i+1)+'_'+id+'_1080p.mp4',import.meta.url).href);
export const fullName='Pelican_WestLake_Through_History_1080p24.mp4';
export async function makeFilm(report,preview=false){
 const res=await fetch(new URL('../08_Final/WestLake_Mix.wav',import.meta.url));
 if(!res.ok)throw Error('找不到混音文件');
 const source=await res.arrayBuffer();
 const view=new DataView(source);
 if(view.getUint32(24,true)!==48000||view.getUint16(22,true)!==2||view.getUint16(34,true)!==16||view.getUint32(40,true)!==12960000)throw Error('混音格式错误');
 const pcm=new Int16Array(source,44),score=new AudioBuffer({numberOfChannels:2,length:3240000,sampleRate:48000});
 for(let c=0;c<2;c++){
  const a=score.getChannelData(c);
  for(let i=0;i<a.length;i++)a[i]=pcm[2*i+c]/32768
 }
 return assemble(urls,score,report,preview)
}
