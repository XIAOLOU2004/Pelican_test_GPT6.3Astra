// Lakeside wherry. Scale, painter helpers and oar pivot follow the shared rig.
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau} from './shapes.mjs';
const {sin,cos,PI,pow,abs,max}=Math;
const sides=[-1,1];
const black=0x271d26,navy=0x22536b,blue=0x24527b,green=0x297570,
  sky=0x84bbbf,red=0x8e2e20,dark=0x532326,rust=0xb44c2d,
  gold=0xe6ad4f,amber=0xbb7334,sun=0xffda8d,cream=0xffe1b2,
  rosewood=0x613220,clay=0x9c5d36,cedar=0xbd7942,cord=0xd29b56;
const tone=(c,t)=>new T.Color(c).multiplyScalar(t);
function block(g,x,y,z,w,h,b,c){return box(g,v(x,y,z),w,h,b,c)}
function bar(g,p,q,r,c,n=6){return limb(g,p,q,r,r,c,n)}
function stripe(g,p,r,c,n=16){
 return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(p),n,r,4),c)
}
function hoop(g,p,a,b,c,n=28){
 return put(g,new T.TorusGeometry(a,b,4,n),c,p)
}
function face(g,N,K,fn,reverse=false){
 const b=painter(g,'Enamel');b.grid(N,K,fn,reverse);return b.end()
}
function pot(g,p,rows,c,n=12){
 return put(g,new T.LatheGeometry(rows.map(([w,h])=>new T.Vector2(w,h)),n),c,p)
}
function scull(g){
 const origin=v(-1.839,.38,.414);
 const o=part(g,g.name==='CanvasWherry'?'Scull':'FerryOar');o.position.copy(origin);
 bar(g,v(origin.x,.185,origin.z),origin,.03,dark,7);
 const at=t=>v(-.928*t,-.656*t+.302*Math.max(-t,0),.708*t);
 bar(o,at(-.773),at(0),.024,cedar,8);bar(o,at(0),at(.746),.026,cedar,8);
 const edge=v(-.708,0,-.928).normalize(),b=edge.clone().cross(at(1)).normalize();
 face(o,10,7,(a,h)=>{
  const w=.025+.073*pow(sin(PI*h),.57);
  return [at((.58)+.573*h).addScaledVector(edge,w*cos(tau*a)).addScaledVector(b,.018*sin(tau*a)),h>.76?green:clay]
 });
}

function wherry(g,canopy){
 const w=t=>.722-.315*Math.pow(abs(t),3.51)-.302*Math.pow(max(0,t),2.4);
 const path=(u,s,k)=>v(u*(2.707-.31*(1-k)),k*.424-.173+abs(u)**4*.083,s*w(u)*(.5+.5*pow(k,.526)));
 const shell=painter(g,'Keel');
 for(let s of sides){
  for(let i=0;i<5;i++)shell.grid(42,2,(t,k)=>[path(t*2-1,s,(i+k)/5),tone([dark,clay,clay,canopy?green:navy,cream][i],.772+k*.216)],s===-1);
  for(let j of [1,.747])stripe(g,Array.from({length:30},(_,k)=>path(k/14.5-1,s,j)),.023,j===1?rosewood:gold,31);
  shell.grid(1,5,(u,t)=>[path(s,u*2-1,t),clay],s===1);
  for(let i=0;i<=3;i++)shell.grid(39,1,(t,u)=>[v((t*2-1)*2.689,.185,w(2*t-1)*.238*s*(i+u)),i%2?cedar:clay],s===1);
  const p=x=>v(x,.566,s*w(x/2.707)*.89);
  stripe(g,Array.from({length:17},(_,i)=>p(-1.396+i*.197)),.022,gold);
  for(let i=0;i<13;i++){
   const x=-1.396+i*.26267,b=p(x);bar(g,b.clone().setY(.226),b,.012,amber);
   if(!(i%3))blob(g,b,.041,.041,.041,gold,true)
  }
  bar(g,path(s,-1,1),path(s,1,1),.028,clay)
 }
 shell.end();
 scull(g);
 if(!canopy){
  for(let i=0;i<3;i++)block(g,-.72+i*.986,.395,0,.34,.055,1.13,cedar);
  return
 }
 const fabric=painter(g,'WhiteCanvas');
 for(let s of sides){
  const z=.598*s;
  for(let x of [-1.24,1.571]){
   bar(g,v(x,.178,z),v(x,1.862,z),.024,amber);
   bar(g,v(x,1.449,z),v(x+(x<0?.262:-.262),1.839,z),.013,gold);
   blob(g,v(x,1.888,z),.048,.061,.05,gold)
  }
  for(let j=0;j<13;j++){
   const X=-1.401+.244*j;
   fabric.grid(10,3,(u,t)=>[v(X+.244*u,1.861-t*(.12+.103*pow(sin(u*PI),.7)),s*(.749+t*.036)),tone(0xfff7da,.849+sin(u*PI)*.165)],s===1)
  }
  for(let j=0;j<6;j++)fabric.grid(8,3,(u,t)=>[v(.184+s*(1.585+t*.031),1.876+.156*(1-(u/3+j/3-1)**2)-t*(.128+.096*sin(u*PI)),(j+u)*.25-.75),0xffefcf]);
  for(let i=0;i<2;i++){
   const x=i?1.235:-.884,w=i?1:-1;
   for(let d of sides)bar(g,v(x-.143*d,.187,z*.51),v(x-.143*d,.497,z*.51),.026,rosewood);
   block(g,x,.497,0,.525,.068,.697,cedar);
   block(g,x,.554,0,.464,.066,.632,red);
   const p=k=>v(x+w*(.215+.089*k),.53+.62*k,z*.531);
   bar(g,p(0),p(1),.019,cedar);
   if(s===1){
    for(let k=-6;k<=6;k++)bar(g,p(.021).setZ(k*.051),p(.987).setZ(k*.051),.017,amber,5);
    for(let k=0;k<6;k++){
     const q=p(.14+.171*k);bar(g,q.clone().setZ(-.332),q,.018,gold)
    }
   }
  }
 }
 fabric.grid(38,18,(u,t)=>[v(.184+3.17*(u-.5),1.863+.158*(1-(2*t-1)**2)-.051*sin(3*PI*u)**2,(t-.5)*1.501),tone(0xfff3d7,.85+.108*cos(6*PI*u))],true);
 fabric.end();
 for(let x of [-1.397,-.34,.716,1.757])stripe(g,Array.from({length:15},(_,j)=>v(x,1.86+.16*(1-(j/7-1)**2),.75*(j/7-1))),.013,cord);
 block(g,.17,.657,0,.642,.076,.641,clay);
 bar(g,v(.17,.185,0),v(.17,.651,0),.062,rosewood,10);
 pot(g,v(.197,.69,0),[[.077,0],[.08,.247],[.042,.308],[.012,.314]],green);
 for(let s of sides)pot(g,v(.057,.69,.146*s),[[.034,0],[.057,.063],[.048,.066],[.046,.015]],cream);
}
export function buildRepublicBoat(){
 const root=new T.Group();root.name='Wherries';
 wherry(part(root,'CanvasWherry'),true);wherry(part(root,'OpenWherry'),false);
 return root
}
