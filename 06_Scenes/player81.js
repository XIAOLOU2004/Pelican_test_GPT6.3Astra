(()=>{
 const $=id=>document.getElementById(id);
 const film=$('picture'),nav=document.querySelector('nav'),hd=$('stream'),watch=$('watch');
 const names=['唐朝','宋朝','元朝','明朝','清朝','近代革命时期','农村合作社时期','改革开放时期','当代中国'];
 const short=['唐朝','宋朝','元朝','明朝','清朝','近代','合作社','改革开放','当代'];
 const titles=['钱塘湖畔','临安茶市','湖滨锦市','荷塘听雨','三潭印月','湖滨晨曲','稻香渔歌','湖滨新色','钱塘向晚'];
 const ids=['tang','song','yuan','ming','qing','republic','coop','reform','modern'];
 let chapter=-1,resume=0,restart=false;
 function show(t){
  const i=Math.max(0,Math.min(8,Math.floor(t/7.5)));
  if(chapter===i)return;
  chapter=i;
  document.querySelector('.chapter').textContent='壹贰叁肆伍陆柒捌玖'[i];
  $('part').innerHTML=names[i]+' <span>'+titles[i]+'</span>';
  $('studio').href='./edition.html?chapter='+ids[i];
  $('clip').href='./07_Renders/'+(i<6?'Continuity':'Edition2')+'/0'+(i+1)+'_'+ids[i]+'_1080p.mp4';
  [...nav.children].forEach((b,k)=>b.setAttribute('aria-current',k===i?'true':'false'))
 }
 function play(){
  watch.hidden=true;
  film.play().catch(e=>{if(e.name!=='AbortError')watch.hidden=false})
 }
 for(let i=0;i<9;i++){
  const b=document.createElement('button'),t=i*7.5;
  b.innerHTML='<span>'+String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')+(i%2?'.5':'')+'</span>'+short[i];
  b.title=titles[i];b.onclick=()=>{film.currentTime=t;show(t);play()};nav.append(b)
 }
 film.ontimeupdate=()=>show(film.currentTime);
 film.onseeked=()=>show(film.currentTime);
 watch.onclick=play;film.onplay=()=>watch.hidden=true;film.onended=()=>watch.hidden=false;
 function load(){
  const file=hd.value==='720'?'WestLake_720p24.mp4':'Pelican_WestLake_Through_History_1080p24.mp4';
  $('download').href=film.src='./08_Final/Edition2/'+file;
  $('cue').textContent='《水光随行》　·　原创配乐与环境声';
 }
 hd.onchange=()=>{resume=film.currentTime;restart=!film.paused;load()};
 film.onloadedmetadata=()=>{
  if(resume)film.currentTime=resume;
  if(restart)play();
  resume=0;restart=false
 };
 film.onerror=()=>{
  if(hd.value==='1080'){hd.value='720';hd.options[0].disabled=true;load()}
  else $('cue').textContent='请检查 08_Final 中的影片文件'
 };
 if(location.hostname.endsWith('github.io')){hd.value='720';hd.options[0].disabled=true}
 if(location.protocol==='file:'){
  $('studio').onclick=$('build').onclick=e=>{e.preventDefault();$('cue').textContent='制作与合成请通过工程里的 Start.cmd 打开'}
 }
 show(0);load();watch.hidden=false
})();
