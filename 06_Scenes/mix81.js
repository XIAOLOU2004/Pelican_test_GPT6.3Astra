import {compose} from './score81.js';
const rate=48000,size=rate*7.5,n=size*8+rate*21;
const sources=['sound','songSound','yuanSound','mingSound','qingSound','republicSound','coopSound','reformSound','modernSound81'];
const gains=[.74,.69,.69,.67,.56,.49,.42,.53,.53];
const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*(3-2*x)};
export async function mix(){
 const result=compose();
 for(const [j,id] of sources.entries()){
  const section=await import('./'+(j<5?'ambience/':'')+id+'.js');
  const buf=j<5?section.ambiance():section.soundtrack();
  const duration=j===8?n-8*size:size;
  for(let c=0;c<2;c++){
   const amb=j<5?buf[c]:buf.getChannelData(c),channel=result[c];
   if(amb.length!==duration)throw Error(id+' 声轨长度异常 '+amb.length);
   for(let t=0;t<duration;t++){
    const i=j*size+t,edge=Math.min(t,duration-t-1);
    const f=gains[j]*ease(edge/(j===6?12600:j===7?8700:4300))*ease((n-i-1)/33300);
    channel[i]+=amb[t]*f;
    if(!Number.isFinite(channel[i]))throw Error('声音采样异常 '+i)
   }
  }
 }
 // One unbroken low air / water bed fills the brief fades of the individual effects.
 let seed=1304,low=0,high=0;
 for(let i=0;i<n;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  low+=.029*(seed/2147483648-1-low);high+=.081*(seed/2147483648-1-high);
  const air=(.031*low+.005*high)*ease(i/11042)*ease((n-i-1)/41671)*(.84+.16*Math.sin(i*.000039));
  for(let c=0;c<2;c++){
   const x=result[c][i]+air;
   result[c][i]=Math.abs(x)>.81?Math.sign(x)*(.81+.101*Math.tanh((Math.abs(x)-.81)/.101)):x
  }
 }
 return result
}
export function wave(pair){
 if(pair.length!==2||pair.some(ch=>ch.length!==n))throw Error('需要81秒双声道混音');
 const a=new ArrayBuffer(n*4+44),d=new DataView(a);
 const tag=(pos,str)=>[...str].forEach((k,j)=>d.setUint8(pos+j,k.charCodeAt(0)));
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data');
 for(const [k,v] of [[4,n*4+36],[16,16],[24,rate],[28,rate*4],[40,n*4]])d.setUint32(k,v,true);
 for(const [k,v] of [[20,1],[22,2],[32,4],[34,16]])d.setUint16(k,v,true);
 const out=new Int16Array(a,44);
 for(let i=0;i<n;i++)for(let c=0;c<2;c++)out[2*i+c]=Math.round(pair[c][i]*32767);
 return a
}
