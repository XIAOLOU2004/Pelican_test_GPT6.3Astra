const modern=!!document.querySelector('[data-stage=modern]');
const reform=!!document.querySelector('[data-stage=reform]');
const coop=!!document.querySelector('[data-stage=coop]');
const republic=!!document.querySelector('[data-stage=republic]');
const qing=!!document.querySelector('[data-stage=qing]');
const ming=!!document.querySelector('[data-stage=ming]');
const yuan=!!document.querySelector('[data-stage=yuan]');
const song=!!document.querySelector('[data-stage=song]');
import {fps} from './path.js';
const seconds=document.querySelector('main').dataset.stage==='modern'?21:7.5;
import {bake,record} from './export81.js';
import {soundtrack,soundBus,startSound,stopSound} from './sound.js';
const $=id=>document.getElementById(id);
const film=$('film'),save=$('save'),status=$('status'),range=$('seek');
const box=document.querySelector('.progress'),progress=box.querySelector('progress');
const defaultStatus=(modern||reform||coop||republic||qing||ming||yuan?'Pelican 与杭州旅人':song?'Pelican 与临安旅人':'Pelican 与唐代旅人')+'　·　' + seconds + ' 秒　·　24 帧/秒';
const count=fps*seconds;
let stage,t=0,playing=false,busy=false,muted=false,raf=0,start=0,last=-1;
function enable(ready){
 for(const name of ['restart','record','render','size','toggle','seek','sound'])$(name).disabled=!ready;
}
function position(v){
 t=Math.max(0,Math.min(v,seconds));
 range.value=Math.round(t*fps);range.style.setProperty('--at',t/seconds*100+'%');
 $('clock').textContent='00:'+t.toFixed(2).padStart(5,'0')
}
function draw(x){
 position(x);
 const step=Math.min(count-1,Math.floor(t*fps+.00001));
 if(last!==step){stage.draw(step/fps);last=step}
}
function pause(){
 playing=false;cancelAnimationFrame(raf);stopSound();
 $('toggle').setAttribute('aria-label','播放');$('playGlyph').setAttribute('d','M7 4L20 12L7 20Z')
}
function tick(){
 if(!playing)return;
 draw((performance.now()-start)/1000);
 if(t>=seconds){pause();return}
 raf=requestAnimationFrame(tick)
}
async function play(rewind=false){
 if(busy||!stage)return;
 if(playing&&!rewind){pause();return}
 pause();
 if(rewind||t>=seconds)draw(0);
 if(!muted){
  try{const ac=await soundBus();startSound(ac,t)}catch(e){console.warn(e);status.textContent='音频不可用，继续播放画面'}
 }
 start=performance.now()-t*1000;playing=true;
 $('toggle').setAttribute('aria-label','暂停');$('playGlyph').setAttribute('d','M6 5H10V19H6ZM14 5H18V19H14Z');
 tick()
}
function report(i){
 progress.value=i;box.querySelector('b').textContent=Math.floor(i/count*100)+'%';
 position(i/fps)
}
async function output(offline){
 if(busy||!stage)return;
 const h=Number($('size').value);
 const old=t;
 pause();busy=true;enable(false);box.hidden=false;save.hidden=true;report(0);
 try{
  let file,mode;
  if(offline){
   status.textContent='逐帧渲染中，请保持页面可见';
   file=await bake(stage,film,h,report);mode='逐帧渲染'
  }
  if(!file){
   mode='实时录制';
   status.textContent=offline?'当前浏览器改用实时录制，请保持页面可见':'正在实时录制，请保持页面可见';
   const live=await record(stage,film,h,report);
   file=live.file;
   if(live.painted<(modern||reform||coop?count:count-1)){
    status.textContent='实时录制出现掉帧，正在逐帧重绘';report(0);
    try{
     const full=await bake(stage,film,h,report);
     if(full){file=full;mode='逐帧渲染'}else mode='实时录制（有掉帧）';
    }catch(e){console.warn(e);mode='实时录制（有掉帧）'}
   }
  }
  if(save.href.startsWith('blob:'))URL.revokeObjectURL(save.href);
  save.href=URL.createObjectURL(file);
  const ext=file.type.startsWith('video/mp4')?'mp4':'webm';
  save.download=(document.querySelector('[data-edition=film]')?'Pelican_'+document.querySelector('main').dataset.stage+'_film_':modern?'Pelican_09_Modern_v1_':reform?'Pelican_08_Reform_v1_':coop?'Pelican_07_Coop_v1_':republic?'Pelican_06_Republic_v1_':qing?'Pelican_05_Qing_v1_':ming?'Pelican_04_Ming_v1_':yuan?'Pelican_03_Yuan_v1_':song?'Pelican_02_Song_v1_':'Pelican_01_Tang_v4_')+h+'p_'+(mode==='逐帧渲染'?'24fps':'live')+'.'+ext;
  save.hidden=false;
  status.textContent=mode+'完成 · '+h+'p · '+ext.toUpperCase()+' · '+(file.size/1048576).toFixed(1)+' MB';
 }catch(e){
  console.error(e);status.textContent='导出失败　'+e.message+'。可切换 720p 或另一种导出方式。'
  if(save.href)save.hidden=false
 }finally{
  box.hidden=true;enable(true);busy=false;stage.resize(1280,720,false);last=-1;draw(old)
 }
}
$('toggle').onclick=film.onclick=()=>play();
$('restart').onclick=()=>play(true);
$('render').onclick=()=>output(true);$('record').onclick=()=>output(false);
range.oninput=()=>{pause();draw(+range.value/fps)};
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():film.parentElement.requestFullscreen();
$('sound').onclick=async()=>{
 muted=!muted;$('wave').setAttribute('d',muted?'M16 9L22 15M22 9L16 15':'M15 9Q18 12 15 15M18 6Q24 12 18 18');
 $('sound').setAttribute('aria-label',muted?'取消静音':'静音');
 if(muted)stopSound();else if(playing)startSound(await soundBus(),t)
};
document.addEventListener('keydown',e=>{
 if(busy||!stage||e.target.matches('button,select,input,a'))return;
 if(e.code==='Space'){e.preventDefault();play()}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){pause();draw(t+(e.code==='ArrowLeft'?-1:1)/fps)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
film.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();enable(false);$('loading').hidden=false;$('loading').textContent='图形设备已暂停，请刷新页面后重试。'});
try{
 const create=modern?(await import('./modern.js')).createModern:reform?(await import('./reform.js')).createReform:coop?(await import('./coop.js')).createCoop:republic?(await import('./republic.js')).createRepublic:qing?(await import('./qing.js')).createQing:ming?(await import('./ming.js')).createMing:yuan?(await import('./yuan.js')).createYuan:song?(await import('./song.js')).createSong:(await import('./tang.js')).createTang;
 const loaded=await create(film);
 if(coop||reform||modern){
  // Prepare the visible material combinations before starting the playback clock.
  $('loading').textContent=modern?'正在准备湖面与江岸光影…':reform?'正在准备湖面倒影与街市光影…':'正在准备湖面倒影与稻田光影…';
  await new Promise(resolve=>requestAnimationFrame(resolve));
  for(const x of modern?[0,.91,1.21,3.33,5.45,7.47]:reform?[0,1.072,2.757,4.721,5.91666,6.741]:[0,1.21,3.79,6.5])loaded.draw(x);
  const gl=film.getContext('webgl2'),sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  gl.flush();
  if(sync){
   const deadline=performance.now()+15000;
   while(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED&&performance.now()<deadline)
    await new Promise(resolve=>setTimeout(resolve,21));
   gl.deleteSync(sync)
  }
  if(gl.isContextLost())throw Error('显卡未完成场景准备');
 }
 stage=loaded;
 draw(0);soundtrack();enable(true);$('loading').hidden=true;status.textContent=defaultStatus;
}catch(e){
 console.error(e);$('loading').textContent='无法加载场景。请使用 Start.cmd 启动并检查 WebGL 2。';status.textContent=e.message;
}
