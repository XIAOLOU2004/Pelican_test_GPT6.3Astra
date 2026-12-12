import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {extname,resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
const base=fileURLToPath(new URL('..',import.meta.url));
const types={'.wav':'audio/wav','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.json':'application/json','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8'};
const service=createServer((req,res)=>{
 try {
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const name=resolve(base,path==='/'?'index.html':path.substring(1)),local=relative(base,name);
  const type=types[extname(name)];
  if(!['HEAD','GET'].includes(req.method)||local.startsWith('..')||isAbsolute(local)||local.split(/[\\/]/).some(a=>a.startsWith('.')||a==='01_References')||!type)throw Error();
  const st=statSync(name);if(!st.isFile())throw Error();
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
  let start=range?+range[1]:0,end=range?.[2]?Math.min(st.size-1,+range[2]):st.size-1;
  if(start>end){res.writeHead(416);res.end();return}
  res.writeHead(range?206:200,{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes','Content-Length':end-start+1,...(range?{'Content-Range':'bytes '+start+'-'+end+'/'+st.size}:{})});
  if(req.method==='HEAD')res.end();else createReadStream(name,{start,end}).on('error',()=>res.destroy()).pipe(res);
 }catch{res.writeHead(404); res.end('Not found')}
});
service.on('error',e=>{if(e.code==='EADDRINUSE'&&process.argv.includes('--open'))service.listen(0,'127.0.0.1');else throw e});
service.on('listening',()=>{
 const url='http://127.0.0.1:'+service.address().port+'/';
 console.log('West Lake   '+url+'    Ctrl+C to stop');
 if(process.argv.includes('--open')&&process.platform==='win32')spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true,stdio:'ignore'});
});
service.listen(47316,'127.0.0.1');
