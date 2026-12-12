import * as T from '../vendor/three.module.js';
import {part,put,box,blob,limb,painter,v,tau} from './shapes.mjs';

// Hangzhou, Gongchen Bridge. Dimensions in metres. Both banks use the bridge origin.
// Length, tapered deck, 48 posts and four fenders: Gongshu Canal Research Institute
// https://www.gongshu.gov.cn/art/2024/4/30/art_1229789753_59080389.html
// Spans, stone ring thicknesses, drum stones: Gongshu Construction Bureau
// https://z.hangzhou.com.cn/2020/rwwhql/content/content_7732849.htm
// Spring heights relative to today's water, quay, foliage and streets are scenic choices.
const signs=[-1,1], limestone=0xc9c1aa, edge=0xaba894, dark=0x524f48;
const deck=x=>14.83-12.63*(Math.hypot(x,5)-5)/(Math.hypot(49,5)-5);
const width=x=>2.95+3.15*(Math.abs(x)/49)**2.46;
const spans=[[-16.9,5.95,3.68],[0,7.9,5.11],[16.9,5.95,3.68]];
const stone=[0xa19885,0x938f81,0x948b79,0x918e81,0x857f72,0xa29c8a,0x989783,0x888579];
const lerp=(a,b,t)=>a+(b-a)*t;
function beam(g,a,b,h,d,c){
 const o=box(g,a.clone().lerp(b,.5),a.distanceTo(b),h,d,c);
 o.quaternion.setFromUnitVectors(v(1,0,0),b.clone().sub(a).normalize());
 return o;
}
function drum(g,x,y,z,s){
 box(g,v(x,y+.2,z),1.28,.49,.64,edge);
 box(g,v(x,y+.48,z),1.18,.17,.7,limestone);
 for(const [r,d,c] of [[.6,.56,edge],[.52,.6,limestone],[.37,.63,edge],[.29,.65,limestone],[.13,.69,edge]]){
  put(g,new T.CylinderGeometry(r,r,d,16),c,v(x,y+1.04,z)).rotation.x=Math.PI/2;
 }
 box(g,v(x-s*.55,y+.74,z),.26,1.2,.5,limestone);
}
function fender(g,s,d){
 const x=s*9.425,z=d*5.02;
 for(const [y,r,rt,h,c] of [[.47,1.32,1.16,2.38,0x726f61],[1.76,1.2,1.2,.23,edge],[2.02,1.08,.94,.32,0x928f7f]]){
  put(g,new T.CylinderGeometry(rt,r,h,10),c,v(x,y,z));
 }
 // Baxià, in low relief, crouching with its paws towards the river.
 const shape=(a,b,c,rx,ry,rz,t)=>blob(g,v(x+a,b,z+c*d),rx,ry,rz,t,true);
 shape(0,2.46,-.05,.86,.51,.92,0x858576);
 shape(0,2.83,.34,.48,.47,.52,edge);
 shape(0,2.64,.8,.49,.23,.43,0x93917e);
 for(const a of signs){
  shape(a*.54,2.32,.54,.26,.23,.48,edge);
  shape(a*.28,2.91,.75,.088,.085,.065,dark);
  limb(g,v(x+a*.25,3,z+d*.2),v(x+a*.38,3.41,z-d*.25),.16,.038,edge,5);
 }
}
function masonry(g){
 const p=painter(g,'DovetailedStonework');
 // The reveal, face and voussoirs share the same sampled semicircle.
 for(const [cx,r,h] of spans){
  const n=cx===0?45:35;
  for(let k=0;k<n;k++){
   const theta=t=>Math.PI*(k+t)/n;
   p.grid(1,4,(u,t)=>{
    const x=cx-r*Math.cos(theta(u));
    return [v(x,h+r*Math.sin(theta(u)),width(x)*(2*t-1)),t===0||t===1?0x847e70:0x514e46];
   });
   for(const d of signs)for(const [offset,size,clr] of [[0,.3,stone[(k*5+2)%8]],[.3,.2,limestone]]){
    p.grid(1,1,(u,t)=>{
     const q=theta(u),rr=r+offset+t*size,x=cx-rr*Math.cos(q);
     return [v(x,h+rr*Math.sin(q),d*(width(x)+.075+offset*.15)),clr];
    },d<0);
   }
  }
  for(const s of signs){
   const x=cx+s*r;
   p.grid(1,2,(u,t)=>[v(x,lerp(-1,h,u),width(x)*(2*t-1)),t===.5?0x4d4a43:0x7e796a]);
   for(const d of signs) box(g,v(x+s*.24,(h-1)/2,d*width(x)),.48,h+1,.16,edge);
  }
 }
 // Staggered courses. Clip each stone against the adjacent arches and top edge.
 const rights=(a,y)=>a[0]+Math.sqrt(Math.max(0,a[1]**2-Math.max(0,y-a[2])**2));
 const lefts=(a,y)=>2*a[0]-rights(a,y);
 const limit=y=>Math.sqrt(Math.max(0,((14.83-y)*(Math.hypot(49,5)-5)/12.63+5)**2-25));
 const breaks=[-1,...Array.from({length:37},(_,i)=>-.6+i*.42),...spans.flatMap(([,r,h])=>[h+r-.13,h+r-.024,h+r]),14.83];
 const rows=[...new Set(breaks)].sort((a,b)=>a-b);
 for(const d of signs){
  for(let j=1;j<rows.length;j++)for(let k=0;k<=3;k++){
   const y0=rows[j-1],y1=rows[j],a=spans[k-1],b=spans[k];
   const lo=y=>Math.max(a?rights(a,y):-49,-limit(y)),hi=y=>Math.min(b?lefts(b,y):49,limit(y));
   const l=Math.min(lo(y0),lo(y1)),r=Math.max(hi(y0),hi(y1));
   if(l>=r)continue;
   for(let i=Math.floor((l-.71)/1.42);i*1.42<r;i++){
    const x=i*1.42+(j%2)*.71;
    if(x+1.42<l||x>=r)continue;
    const color=new T.Color(stone[(i*3+j*7+256)%8]).multiplyScalar(y1<.9?.54:y1<1.7?.77:1);
    const point=(u,t,gap)=>{
     const y=lerp(y0,y1,t)-gap*t;
     const X=Math.max(lo(y),Math.min(hi(y),x+u*(1.42-gap)));
     return [v(X,y,d*(width(X)+(gap?.039:0))),gap?color:dark];
    };
    p.grid(1,1,(u,t)=>point(u,t,0),d<0);
    p.grid(1,1,(u,t)=>point(u,t,Math.min(.024,(y1-y0)*.14)),d<0);
   }
  }
  for(const s of signs)fender(g,s,d);
 }
 p.end();
}
function stairs(g){
 for(const s of signs){
  for(let i=0;i<105;i++){
   const x=(i+.5)*49/105;
   box(g,v(s*x,deck(x)-.085,0),49/105+.001,.27,2*width(x)+.06,i%3===2?0xbcb7a6:0xcac4b0);
  }
  const post=i=>-46+4*i;
  const rail=(x,h)=>v(x,deck(x)+h,s*(width(x)-.15));
  for(let i=0;i<24;i++){
   const x=post(i);
   box(g,rail(x,.5),.38,1.17,.41,edge);
   box(g,rail(x,1.035),.435,.13,.47,limestone);
   put(g,new T.CylinderGeometry(.18,.275,.14,4),limestone,rail(x,1.17)).rotation.y=Math.PI/4;
   if(i%2===0)box(g,rail(x,-.56),.42,.39,.85,edge);
  }
  for(let i=0;i<48;i++){
   const a=i===0?-49:i*2-48,b=i===47?49:i*2-46;
   beam(g,rail(a,.408),rail(b,.408),.79,.22,i%2?0xc0baa6:0xbab39e);
   beam(g,rail(a,.83),rail(b,.83),.14,.31,0xd6d0bc);
   beam(g,rail(a,-.135),rail(b,-.135),.265,.54,edge);
  }
  for(const d of signs)drum(g,d*48.3,deck(48.3),s*(width(48.3)-.21),d);
 }
}
const wood=0x54372d, tile=0x354046, paper=0xf1e6ce;
function house(g,x,z,d,w,h,i){
 const m=new T.Group();g.add(m);m.position.set(x,2.2,z);m.rotation.y=-d*Math.PI/2;
 const wall=[paper,0xe2dac9,0xf4eadc,0xe6ddc5][i%4];
 box(m,v(0,h/2,0),w,h,7.2,wall);
 box(m,v(0,.29,0),w+.04,.58,7.23,0x786c5b);
 const p=painter(m,'CanalTiles');
 for(const s of signs){
  p.grid(16,4,(u,t,a)=>{
   const lift=.42*(2*u-1)**6*t*t;
   return [v((u-.5)*(w+.6),h+1.89*(1-t)**1.48+lift,s*4.47*t),a%2?0x4b5051:tile];
  });
  p.grid(1,8,(u,t)=>[v(s*w/2,h-.05+1.94*(1-Math.abs(t-.5)*1.62)**1.48*u,(t-.5)*7.25),wall]);
  // Raised, capped gable walls, stepped at the end houses.
  const edgeX=s*(w/2+.04);
  if(i%3===0)for(let k=-2;k<=2;k++){
   const rise=2.46-.6*Math.abs(k);
   box(m,v(edgeX,h+rise/2-.11,k*1.51),.22,rise+.36,1.51,wall);
   box(m,v(edgeX,h+rise+.09,k*1.51),.41,.2,1.67,tile);
  }
  for(const z of [-1.75,1.75]){
   box(m,v(edgeX,h-1.5,z),.13,1.39,.96,wood);
   for(const a of signs)box(m,v(edgeX+s*.076,h-1.5,z+a*.203),.06,1.13,.327,0x455257);
   box(m,v(edgeX+s*.138,h-.79,z),.49,.15,1.29,tile);
  }
  for(let j=0;j<8;j++){
   const a=j/8,b=(j+1)/8;
   const pt=u=>v((u-.5)*(w+.6),h+.42*(2*u-1)**6,s*4.46);
   beam(m,pt(a),pt(b),.23,.22,tile);
  }
  for(const r of signs)for(let j=0;j<4;j++){
   const pt=t=>v(r*(w+.6)/2,h+1.89*(1-t)**1.48+.42*t*t+.08,s*4.47*t);
   beam(m,pt(j/4),pt((j+1)/4),.18,.18,0x515859);
  }
 }
 p.end();
 box(m,v(0,h+1.91,0),w+.9,.28,.33,tile);
 for(const s of signs)beam(m,v(s*w/2,h+1.88,0),v(s*(w/2+.64),h+2.28,0),.25,.33,tile);
 for(const level of [0,1]){
  if(level&&h<5)continue;
  const y=level?h-1.59:1.68;
  for(let k=-1;k<=1;k++){
   const X=k*w*.3,b=w*.248;
   box(m,v(X,y,3.63),b,1.68,.15,wood);
   box(m,v(X,y,3.72),b-.21,1.39,.08,(k+i)%3?0x455257:0xba8b56);
   for(const a of [-1,0,1])box(m,v(X+a*b*.2,y,3.78),.075,1.4,.07,wood);
   box(m,v(X,y+.29,3.78),b,.09,.07,wood);
   if(!k&&!level)box(m,v(0,.62,3.64),b,1.25,.2,wood);
  }
 }
 box(m,v(0,2.91,3.95),w+.21,.13,1.41,tile).rotation.x=.18;
 for(const s of signs){
  box(m,v(s*(w/2-.47),1.43,4.22),.16,2.86,.16,wood);
  if(i%2===0){
   const X=s*(w/2-.96);
   box(m,v(X,2.36,4.28),.055,1.09,.055,0xbe752c);
   blob(m,v(X,2.31,4.28),.33,.41,.33,0xc84c2f);
  }
 }
}
function bank(g,s){
 box(g,v(47.55*s,.62,0),25,3.06,86,0x827e72);
 box(g,v(47.55*s,2.13,0),25.1,.14,86.1,edge);
 for(const d of signs){
  for(let i=0;i<12;i++){
   const z=d*(6+i*3);
   box(g,v(35*s,1.92,z),.42,.34,2.97,limestone);
   if(i%3===0)box(g,v(34.95*s,.45,z),.42,2.04,.52,0x656559);
  }
  for(let i=0;i<4;i++){
   const id=i+(s===d?0:3),z=d*(11.8+i*8.66),x=45.1+(id%3)*.91;
   house(g,s*x,z,s,8.36,[6.3,7.03,4.04,6.7,5.97,6.42,7.4][id],id);
  }
  for(let i=0;i<3;i++){
   const pos=v(s*37.23,2.21,d*(8.1+13*i));
    box(g,pos,1.71,.162,1.71,0x96867b)
   }
   for(let i=0;i<12;i++){
   const top=.28+.174*i;
   box(g,v(s*(31.08+i*.35),(top-.8)/2,28*d),.355,top+.8,4.08,i%2?edge:0x939080);
  }
 }
}
export function buildCanal(){
 const root=new T.Group();root.name='GrandCanal';
 const bridge=part(root,'GongchenBridge');
 masonry(bridge);stairs(bridge);
 bank(part(root,'CanalWest'),-1);bank(part(root,'CanalEast'),1);
 return root;
}
