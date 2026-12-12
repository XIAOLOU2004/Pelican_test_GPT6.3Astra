/**
 * The north bank at Yuelun Hill. The tower is in metres. Outer cornices
 * and 7 accessible / 6 enclosed galleries follow the architectural record.
 * The site plan, intermediate dimensions and lighting are scenic choices.
 * https://z.hangzhou.com.cn/2021/syjy/content/content_8159557.html
 * https://z.hangzhou.com.cn/2022/syjy/content/content_8420767.html
 * https://culture.people.com.cn/BIG5/n/2014/0411/c22219-24877393.html
 * https://www.chinanews.com/m/tp/hd/2023/0929/162890.shtml
 * The double-deck Warren span is compressed from 65.84 to 40 scene metres.
 * https://civil.swjtu.edu.cn/info/1333/61592.htm
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau,Y} from './shapes.mjs';
const {sin,cos,abs,PI,tan,pow}=Math,sides=[-1,1],K=tan(PI/8);
const wood=0x703121,red=0x963a25,lip=0xc46533,mahogany=0x50271d,shadow=0x321e1b,
 tile=0x343a3f,slate=0x515456,ridge=0x666768,old=0xb9ad99,silver=0xe8dac3,
 stone=0x99978a,plaster=0xeed2a2,iron=0x312d2b,bronze=0x745036;
const light=(c,e,k)=>new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:k,roughness:.83});
const glow=light(0xfabb6a,0xff8129,1.05),amber=light(0xc88339,0xff6617,.42);
const block=(g,x,y,z,a,b,c,m)=>box(g,v(x,y,z),a,b,c,m);
const rod=(g,a,b,r,c,n=6,r2=r)=>limb(g,a,b,r,r2,c,n);
function group(g,x,y,z,a=0){
 const o=new T.Group();g.add(o);o.position.set(x,y,z);o.rotation.y=a;return o
}
function grid(g,w,d,fun,reverse=false){
 const b=painter(g,'Detail');b.grid(w,d,fun,reverse);return b.end()
}
function shaft(g,y,r,h,c,r2=r,n=8){
 const o=put(g,new T.CylinderGeometry(r2,r,h,n),c,v(0,y+h/2,0));
 o.rotation.y=PI/n;return o
}
function beam(g,a,b,w,d,c){
 const o=box(g,a.clone().lerp(b,.5),w,a.distanceTo(b),d,c);
 o.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize());return o
}
// Inset wall detail never presents a visible return. Use a single plane
// for each painted reveal or glazed light instead of a full box.
function panel(g,x,y,z,w,h,c){
 put(g,new T.PlaneGeometry(w,h),c,v(x,y,z))
}
// One octant of one eave. Increasing slope toward the inner ridge, a
// separate lifted hip and a hanging bell keep all 104 corners legible.
function eave(g,y,R,r,top){
 const rise=top?56.34-y:1.144;
 const band=top?[0,.132,.254,.389,.586,.781,.953,1]:[0,.293,.622,1];
 const edge=(u,t,h=0)=>{
  const wing=pow(abs(u),3.74),lift=wing*pow(1-t,2);
  const z=r+(R-r)*(1-t)+.28*lift;
  return v(z*u*K,y+rise*(.316*t+.684*t*t)+.743*lift+h,z)
 };
 grid(g,10,band.length-1,(a,b,i,j)=>{
  const p=edge(2*a-1,band[j]);
  return [p,[ridge,slate,0x44484c,slate,0x4b5258,slate,tile,tile][j]]
 });
 grid(g,10,3,(a,b,i,j)=>{
  const p=edge(2*a-1,[0,0,.033,1][j],[0,-.14,-.252,top?-1.03:-.34][j]);
  return [p,[slate,0x2d2e32,lip,mahogany][j]]
 },true);
 // Raised corner ridge, with a compact upturned terminal.
 const path=[...band].reverse().map(t=>edge(-1,t,.082));
 path.push(edge(-1,0,.38).add(v(-.102,0,.24)));
 for(let j=1;j<path.length;j++)rod(g,path[j-1],path[j],.114,slate,5,j===path.length-1?.057:.114);
 const q=edge(-1,0,-.128);
 rod(g,q,q.clone().add(v(0,-.251,0)),.032,iron,4);
 rod(g,q.clone().add(v(0,-.201,0)),q.clone().add(v(0,-.485,0)),.082,bronze,7,.169);
 rod(g,q.clone().add(v(0,-.464,0)),q.clone().add(v(0,-.654,0)),.039,iron,4);
 if(top)for(let i=-5;i<=5;i++){
  const u=i/6;
  grid(g,1,6,(a,t)=>[edge(u+.015*a,t,.036),ridge]);
 }
}
function octant(g,j,y,R,floor,top){
 const lit=j%2===0,d=R*K,wall=R-.941,k=j===0?.239:.147-j*.002;
 const H=y-floor;
 // Dark inner brick wall, warm recessed doors and timber reveals.
 block(g,0,floor+H*.5,wall,2*wall*K+.14,H+.76,.274,lit?shadow:mahogany);
 block(g,0,floor+.156,R-.347,d*2+.22,.312,1.051,wood);
 const rail=lit&&j!==0;
 for(const m of [-1,0,1]){
  const x=m*.658*d;
  if(lit){
   panel(g,x*.92,floor+H*.52,wall+.185,d*.431,H*.685,m===0?glow:amber);
   for(const s of sides)
    panel(g,x*.92+s*.122*d,floor+H*.53,wall+.215,.057,H*.709,mahogany);
   panel(g,x*.92,floor+H*.716,wall+.235,d*.455,.105,wood);
  }else{
   panel(g,x*.96,floor+H*.54,wall+.198,d*.501,H*.508,wood);
   panel(g,x*.96,floor+H*.54,wall+.219,d*.413,H*.36,shadow)
  }
  const cx=(m-0.5)*d*2/3;
  rod(g,v(cx,floor,R),v(cx,y+.15,R),k,red,7,k*.926);
  block(g,cx,y-.138,R,k*3.94,.274,.618,lip);
  block(g,cx,y+.093,R,k*4.51,.224,.887,wood);
 }
 block(g,0,y-.405,R,d*2,.156,.283,red);
 block(g,0,y-.522,R+.104,d*2,.069,.071,amber);
 if(rail){
  block(g,0,floor+.976,R+.053,2*d+.132,.132,.155,lip);
  block(g,0,floor+.456,R+.053,2*d+.131,.141,.123,red);
  for(const i of [-5,-3,-1,1,3,5])block(g,d*i/6,floor+.695,R+.053,.092,.591,.107,red);
 }
 eave(g,y,R+(j===0?2.397:2.062),top?.085:R-.594,top)
}
function tower(g){
 // Eave elevations are a stylised taper between the documented top
 // cornice at 49.39 m and the platform. Columns are shared at corners.
 const eaves=[5.57,8.766,12.966,16.14,20.348,23.522,27.69,30.808,34.873,37.912,41.993,45.173,49.39];
 shaft(g,-.471,17.36,1.136,stone,17.138);
 shaft(g,.665,17.263,.179,silver);
 shaft(g,.844,13.83,.333,old,13.27);
 shaft(g,1.177,13.41,.226,silver);
 for(let i=0;i<8;i++){
  const face=group(g,0,0,0,i*PI/4);
  for(const [j,y] of eaves.entries()){
   const R=10.59-.231*j-.0113*j*j;
   octant(face,j,y,R,j?eaves[j-1]+.873:1.403,j===12);
  }
  const D=15.412;
  for(const s of sides){
   const end=i===0?2.93:0;
   const length=D*K-end;
   for(const y of [1.142,1.77])block(face,s*(end+length*.5),y,D,length,.14,.175,old);
   for(let j=0;j<5;j++){
    const x=s*(end+length*j/5);
    block(face,x,1.35,D,.207,1.022,.217,old);
    block(face,x,1.909,D,.279,.122,.277,silver)
   }
  }
 }
 // A dark, cast-iron double-gourd finial. Its tip sets the model height.
 const p=[[.931,56.178],[.932,56.411],[.628,56.537],[.411,56.719],[.51,56.862],
  [.687,57.098],[.741,57.431],[.623,57.77],[.286,58.016],[.235,58.151],
  [.371,58.301],[.437,58.592],[.361,58.831],[.165,59.071],[.139,59.368],[.024,59.89]];
 put(g,new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),18),iron);
 for(const [y,r] of [[56.487,.875],[56.711,.543],[58.114,.313],[59.137,.203]])
  shaft(g,y,r,.081,bronze,r,14);
 // The two flights meet a level landing at the octagonal court.
 for(const [start,end,top,base,count] of [[12.27,13.99,1.413,.844,4],[15.733,18.38,.849,0,6]]){
  const step=(end-start)/count;
  for(let j=0;j<count;j++){
   const h=top+(base-top)*j/count;
   block(g,0,(h+base)/2-.04,start+step*(j+.5),5.666,h-base+.08,step+.013,j%2?silver:old)
  }
  for(const s of sides){
   const x=s*2.842;
   beam(g,v(x,base+.115,end),v(x,top+.093,start),.346,.27,old);
   beam(g,v(x,base+1.026,end),v(x,top+1.041,start),.164,.18,silver);
   for(let i=0;i<=count;i+=2)block(g,x,top+.498+(base-top)*i/count,start+step*i,.195,1.246,.203,silver)
  }
 }
}

function hall(g,x,z,w,d,a){
 const h=group(g,x,0,z,a),H=4.526;
 block(h,0,.276,0,2*w+.935,.564,2*d+.895,old);
 block(h,0,2.344,0,w*1.851,3.625,d*1.786,plaster);
 for(const s of sides){
  block(h,0,H-.425,s*d,w*2,.395,.263,wood);
  for(let i=-3;i<=3;i++){
   rod(h,v(i*w/3,.53,s*d),v(i*w/3,H,s*d),.161,red,7);
   if(i===3)continue;
   const cx=(i+.5)*w/3;
   block(h,cx,2.102,s*d*.905,w*.285,2.978,.139,wood);
   block(h,cx,2.479,s*d*.935,w*.249,1.916,.147,amber);
   for(const k of sides)block(h,cx+k*.051*w,2.479,s*d*.961,.084,2.071,.115,wood);
   block(h,cx,2.88,s*d*.965,w*.269,.086,.129,wood)
  }
  const p=(u,t)=>{
   const k=2*u-1,rise=pow(abs(k),4)*.772*pow(1-t,2);
   return v(k*(w+1.31-(d*.56+1.28)*t),H+.827*t+2.171*t*t+rise,s*(d+1.363)*(1-t))
  };
  grid(h,18,6,(u,t,i)=>[p(u,t),i%2?tile:slate]);
  grid(h,18,1,(u,t)=>[p(u,0).add(v(0,-.26*t,0)),tile]);
  grid(h,6,1,(u,t)=>[p(s>0?1:0,u).setZ((d+1.363)*(1-u)*(2*t-1)),slate]);
  for(const j of [0,1])for(let i=0;i<5;i++)
   rod(h,p(j,i/5),p(j,(i+1)/5),.18,ridge,6);
 }
 block(h,0,H+3.071,0,2*(w-d*.56)+.74,.338,.293,ridge);
 for(const s of sides)rod(h,v(s*(w-.56*d),H+3.031,0),v(s*(w-.56*d+.834),H+3.669,0),.232,tile,6,.11)
}
function grounds(g,bare=false){
 hall(g,-19.85,-4.803,8.127,3.671,PI/2);
 hall(g,20.611,2.101,7.11,3.532,-PI/2);
 hall(g,1.578,-20.92,9.641,4.172,0);
 if(bare)return;let state=173;
 const next=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 for(let j=0;j<41;j++){
  const a=.34+(.5*tau-.34)*2*j/40,r=26.471+next()*3.29;
  const x=r*sin(a),z=r*cos(a),size=.632+.613*next(),h=size*(z>12?5.783:8.41);
  rod(g,v(x,-3.5,z),v(x,h,z),.436*size,wood,5,.114);
  const palette=[0x31543a,0x436337,0x687637,0x285447,0x707b3b,0x4b6f43];
  for(let i=0;i<5;i++){
   const u=tau*i/5,rr=size*(2.179+next()*.947);
   blob(g,v(x+size*1.947*cos(u),h+size*(next()*2.555-1.52),z+size*1.966*sin(u)),
    rr,rr*(.79+next()*.605),rr,palette[Math.floor(next()*6)],true)
  }
  if(j%3===1)blob(g,v(x,h+size*2.492,z),2.594*size,3.788*size,2.718*size,0x3d684d,true)
 }
}

// Start of the 40 m module is the pier centre. The road and railway fill
// [0,40]. The following module supplies the bearing at x=40.
function bridge(g){
 const steel=0x5d635c,edge=0x95978a,dark=0x363f43,mortar=0x948c7d;
 const cement=0xb8ad98,road=0x55575a,walk=0xb9b3a6;
 const bedding=[[ -2.3,1.76,4.99,0x57544d],[.48,1.76,4.99,0x6d695f],
  [.85,1.566,4.68,mortar],[1.164,1.5,4.61,cement],[6.819,1.217,4.317,mortar],
  [7.175,1.509,4.64,cement],[7.589,1.521,4.669,old],[7.697,1.358,4.461,mortar]];
 grid(g,22,bedding.length-1,(t,b,i,j)=>{
  const [y,w,d,c]=bedding[j],end=i<11?1:-1,a=i===22?0:i<11?PI*i/10:PI*(i-1)/10;
  return [v(w*cos(a),y,(d-w)*(i===22?1:end)+w*sin(a)),c]
 },true);
 block(g,0,7.697,0,2.76,.159,8.681,cement);
 const bottom=8.447,top=16.309;
 block(g,20,8.393,0,40,.272,5.914,steel);
 block(g,20,16.769,0,40,.362,9.14,walk);
 block(g,20,16.95,0,40,.1,6.1,road);
 for(let i=0;i<8;i++)block(g,i*5+1.28,17.007,0,2.51,.016,.094,silver);
 for(let i=0;i<39;i++)block(g,.51+i,8.615,0,.279,.197,2.849,0x604a3a);
 for(const s of sides){
  const z=3.05*s;
  block(g,20,8.748,.7175*s,40,.152,.112,dark);
  block(g,20,8.849,.7175*s,40,.077,.143,edge);
  block(g,20,17.073,z,40,.211,.193,cement);
  for(let k=0;k<2;k++){
   const X=.499*(k?1:-1);
   block(g,X,7.874,z,.88,.218,1.047,dark);
   block(g,X,8.102,z,.693,.247,.884,steel)
  }
  for(const y of [bottom,top]){
   block(g,20,y,z,39.92,.526,.417,steel);
   block(g,20,y+.208,z,39.92,.116,.562,edge);
   block(g,20,y-.207,z,39.92,.113,.566,dark)
  }
  for(let i=0;i<8;i++){
   const x0=.381+4.90475*i,x1=x0+4.90475;
   const y0=i%2===0?bottom:top,y1=i%2===0?top:bottom;
   const a=v(x0,y0,z),b=v(x1,y1,z);
   beam(g,a,b,.378,.337,steel);
   const offset=v(0,0,s*.196);
   beam(g,a.clone().add(offset),b.clone().add(offset),.171,.072,edge);
   if(i!==0)block(g,x0,12.392,z,.18,7.806,.218,dark);
   for(const y of [bottom,top]){
    block(g,x0,y,z,.847,.698,.523,steel);
    block(g,x0,y,z+.268*s,.649,.609,.041,edge)
   }
   if(i%2===0){
    const o=v(x0,bottom-.044,z),q=v(x0+9.8095,bottom-.044,-z);
    beam(g,o,q,.146,.16,dark);
    beam(g,o.clone().setY(top-.232),q.clone().setY(top-.232),.172,.174,dark)
   }
  }
  for(const x of [.381,39.619])block(g,x,12.37,z,.511,8.255,.505,steel);
  for(let i=0;i<17;i++)block(g,.067+2.49*i,17.454,4.429*s,.13,1.067,.147,edge);
  for(const y of [17.171,17.54,17.965])block(g,20,y,4.429*s,40,.113,.139,y>17.9?old:edge);
  block(g,20,16.734,4.576*s,40,.086,.019,amber);
 }
 for(let i=0;i<9;i++){
  const x=.381+i*4.90475;
  block(g,x,bottom,0,.339,.408,6.53,steel);
  block(g,x,16.396,0,.371,.402,8.963,steel);
  for(const s of sides)
   beam(g,v(x,15.352,3.109*s),v(x,16.434,4.39*s),.181,.194,steel)
 }
}
export function buildCleanTower(){
 const root=new T.Group(),pagoda=part(root,'LiuhePagoda');tower(pagoda);grounds(pagoda,true);return root;
}
export function buildModernTower(){
 const root=new T.Group();root.name='YuelunHill';
 const pagoda=part(root,'LiuhePagoda');
 tower(pagoda);grounds(pagoda);
 bridge(part(root,'QiantangSpan'));
 return root
}
