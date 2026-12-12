// A chapter audition takes the corresponding samples of the complete music mix.
const rate=48000,chapter=360000;
const ids=['tang','song','yuan','ming','qing','republic','coop','reform','modern'];
const id=ids.indexOf(document.querySelector('main').dataset.stage);
if(id<0)throw Error('无法识别试听章节');
const first=id*chapter,length=id===8?21*rate:chapter;
const start=44+first*4;
const response=await fetch(new URL('../08_Final/Edition2/WestLake_Mix.wav',import.meta.url),{headers:{Range:'bytes='+start+'-'+(start+length*4-1)}});
if(!response.ok)throw Error('缺少全片混音文件');
const data=new Int16Array(await response.arrayBuffer(),response.status===206?0:start,length*2);
let master,ctx,active;
const min=Math.min,max=Math.max,seconds=length/rate;
export function soundtrack(){
 if(master)return master;
 master=new AudioBuffer({numberOfChannels:2,length,sampleRate:rate});
 for(let c=0;c<2;c++){
  const ch=master.getChannelData(c);
  for(let i=0;i<length;i++)ch[i]=data[i*2+c]/32768*Math.min(1,i/490,(length-1-i)/490)
 }
 return master
}
export async function soundBus(){
 ctx??=new AudioContext({sampleRate:rate});await ctx.resume();return ctx;
}
export function stopSound(){
 if(!active)return;
 const {context,bus,source}=active;active=null;
 const now=context.currentTime;
 bus.gain.cancelScheduledValues(now);
 bus.gain.setValueAtTime(bus.gain.value,now);
 bus.gain.linearRampToValueAtTime(0,now+.009);
 source.stop(now+.012);
}
export function startSound(context,t=0,output=context.destination){
 stopSound();
 const source=context.createBufferSource(),bus=context.createGain();
 source.buffer=soundtrack();source.connect(bus);bus.connect(output);
 const handle=active={context,source,bus};
 source.onended=()=>{source.disconnect();bus.disconnect();if(active===handle)active=null};
 const now=context.currentTime;
 if(t>0){bus.gain.setValueAtTime(0,now);bus.gain.linearRampToValueAtTime(1,now+.009)}
 source.start(now,max(0,min(t,seconds)));
}
