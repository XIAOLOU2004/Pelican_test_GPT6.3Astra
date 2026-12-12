import * as T from '../vendor/three.module.js';
import {v,tau,r,choose,seed,part,put,blob,box,limb,painter} from './shapes.mjs';
import {station} from '../06_Scenes/reformPath.js';
const {PI,cos,sin,abs,pow}=Math,C=h=>new T.Color(h),sides=[-1,1];
const ivory=0xffefc5,cream=0xf8e1ae,teal=0x126e72,red=0xd63627,rail=0x223c41,yellow=0xfbb338;
const rod=(g,a,b,k,c,n=8)=>limb(g,a,b,k,k,c,n);
const at=(u,h,w)=>v(...station(u,h,w).slice(0,3));
function road(g){
 const p=painter(g,'Road');
 const line=(a,b,y1,y2,c,rough=0)=>p.grid(268,1,(x,f)=>{
  const u=-61+184*x;return [at(u,y1+(y2-y1)*f,a+(b-a)*f),C(c).multiplyScalar(1+rough*sin(u*1.217))]
 },true);
 line(-7.54,1.25,0,0,0x707577,.041);
 line(1.25,3.858,.112,.112,0xc3b8a7);
 line(-7.54,-44,.125,.125,0xbebab0);
 line(3.858,3.885,.12,-1.245,0x574e41);
 line(-4.543,-4.44,.006,.006,0xe8be66,.094);
 line(-1.189,-1.088,.006,.006,ivory,.07);
 const curb=[0xdacdbb,0xbab5a9,0xbfb6aa,0xcec2a9];
 const tile=(u,w,y,s,h,d,c)=>{
  const b=box(g,at(u,y,w),s,h,d,c);b.rotation.y=station(u)[3]
 };
 for(let i=-36;i<=108;i++){
  for(let w of [-7.548,1.24,3.873]){
   tile(i,w,.033,.993,.184,.209,choose(curb));
   if(w>3)tile(i,w,-.316,.99,.488,.14,choose([0x867b74,0x766e5e,0x867b64]));
  }
  if(i%4===0){
   tile(i+.22,.987,.005,1.735,.009,.084,0xfff5de);
   tile(i+.23,-7.237,.005,1.743,.009,.064,0xf6f1de)
  }
  if(i%8===0){
   tile(i,-7.132,.007,.594,.014,.307,0x2f3436);
   for(let j=0;j<10;j++)tile(i-.245+.054*j,-7.132,.015,.026,.007,.309,0x777171)
  }
  for(let w of [2.54,-10.14])tile(i,w,.114+(w<0?.014:0),.021,.007,w<0?4.96:2.42,0x847e70)
 }
 for(let j=0;j<16;j++)tile(41.04,-7.19+j*.531,.009,2.72,.012,.321,0xeae3d2);
 for(let j=0;j<1900;j++){
  const u=r(-8,85),w=r(-7.47,1.144),t=r(.002,.024);
  const k=p.point(at(u,.003,w),0x393840);
  p.point(at(u+t,.003,w+t),0x777570);p.point(at(u+t*2,.003,w),0xd4ceac);p.I.push(k,k+1,k+2)
 }
 p.end()
}
function pier(g){
 for(let j=0;j<26;j++)box(g,v(0,-.104,.227*j),3.428,.176,.214,choose([0x8f6049,0x956245,0xa97550,0xa37a50]));
 for(let s of sides){
  for(let i=0;i<5;i++){
   const z=1.379*i;
   rod(g,v(s*1.551,-.986,z),v(s*1.551,.884,z),.084,0x336970);
   for(let y of [.11,.8])rod(g,v(s*1.551,y,z),v(s*1.551,y+.067,z),.092,cream)
  }
  for(let y of [.29,.697])rod(g,v(s*1.551,y,0),v(s*1.551,y,4.213),.036,cream);
  const q=put(g,new T.TorusGeometry(.276,.071,10,42),0xf1492a,v(s*1.57,.454,1.984));q.rotation.y=PI/2;
  for(let j=0;j<4;j++){
   const o=put(g,new T.TorusGeometry(.276,.074,8,5,.313),ivory,q.position);
   o.rotation.order='YXZ';o.rotation.y=PI/2;o.rotation.z=j*PI/2-.14
  }
  for(let x of [-.922,.922])rod(g,v(x,-.863,5.38),v(x,.248,5.38),.107,rail)
 }
}
function umbrella(g){
 rod(g,v(0,0,0),v(0,2.759,0),.034,ivory);
 rod(g,v(0,0,0),v(0,.111,0),.307,0x575354,16);
 const q=painter(g,'Canvas');
 for(let i=0;i<12;i++){
  const point=(f,t)=>{
   const a=(i+f)*PI/6,d=t*(1.321-.048*sin(f*PI));
   return v(cos(a)*d,2.651-.491*t-.131*t*t+.058*sin(f*PI)*sin(t*PI),sin(a)*d)
  };
  const c=i%2?ivory:i%4?0xe54226:0x0a9490;
  q.grid(8,9,(f,t)=>[point(f,t),C(c).multiplyScalar(.796+.241*sin(f*PI))]);
  q.grid(8,2,(f,t)=>[point(f,1).add(v(0,-t*(.102+.115*sin(f*PI)),0)),c]);
  rod(g,v(0,2.171,0),point(0,.845),.012,0xc0ab84);
 }
 q.end();blob(g,v(0,2.685,0),.083,.063,.083,red);
}
function wind(g){
 const q=painter(g,'FoldedPaper');
 const cols=[0xe63736,0xffba22,0x139f83,0x2587c3,0xf05e76,0xf09c20];
 for(let i=0;i<6;i++){
  const a=i*PI/3;
  q.grid(13,13,(s,t)=>{
   const f=a+.929*s+.733*t;
   const d=(.055+.32*sin(PI*t*.879))*s+.234*sin(PI*t)*(1-s);
   return [v(d*cos(f),d*sin(f),.116*(1-t)*s+.039*sin(t*PI*2)),C(cols[i]).multiplyScalar(.714+.31*sin(t*PI))]
  });
 }
 q.end();blob(g,v(0,0,.056),.067,.067,.08,0xffe283);
}
function plane(g){
 const q=painter(g,'Bark');
 q.grid(62,42,(f,t)=>{
  const a=tau*f,y=5.33*t-.41;
  const z=.302+.083*sin(PI*t)+.242*pow(1-t,11)+.029*sin(a*7+t*5)+.01*sin(a*21+t*4);
  const c=y<1.091?0xe4e2d3:choose([0x8b8565,0x968967,0x605b44,0x757255,0x574c36]);
  return [v(z*cos(a)+.022*sin(1.1*y),y,z*sin(a)),C(c).multiplyScalar(.86+.193*sin(a*17+3*t)+.077*sin(t*3+a*7))]
 },true);
 for(let i=0;i<9;i++){
  const a=i*2.4,base=v(0,2.665+r(-.1,1),0),end=v(cos(a)*2.256,r(4.172,5.911),sin(a)*1.92);
  const mid=base.clone().lerp(end,.483);mid.y-=.281;
  limb(g,base,mid,.185,.107,0x6f634d);limb(g,mid,end,.107,.061,0x62563c);
  for(let k=0;k<29;k++){
   const point=end.clone().add(v(r(-1.13,1.13),r(-.297,.986),r(-.853,.942)));
   blob(g,point,r(.377,.858),r(.394,.711),r(.342,.741),choose([0x3e732f,0x699849,0x8fa640,0x597f25,0x2d682f,0x38643b]),true);
   for(let j=0;j<6;j++){
    const b=point.clone().add(v(r(-.721,.721),r(-.74,.055),r(-.486,.877))),u=r(.093,.205),c=choose([0x588d38,0x698937,0xb2bc46,0x657b24]);
    q.grid(1,2,(x,t)=>[b.clone().add(v((t-.5)*u*2.1,(x-.5)*u+.055*sin(t*PI),(x-.5)*u*1.4)),c])
   }
  }
 }
 q.end()
}
function kiosk(g){
 box(g,v(0,.434,0),2.005,.868,1.65,teal);box(g,v(0,1.38,-.742),2,1.079,.158,0x145c60);
 for(let i of sides){
  box(g,v(i*.934,1.391,0),.106,1.21,1.598,ivory);
  box(g,v(i*.839,1.484,.772),.135,1.24,.078,0x195655);
 }
 box(g,v(0,.927,.791),2.085,.087,.391,ivory);
 box(g,v(0,2.224,0),2.424,.658,2.023,0x18746f);
 for(let i of sides)box(g,v(0,2.236+.281*i,0),2.495,.068,2.11,0xffec9a);
 box(g,v(0,1.371,-.585),.986,.708,.041,cream);
 for(let i=0;i<7;i++)box(g,v(0,1.133+.077*i,-.552),.77-.072*(i%2),.027,.018,0x764331);
 box(g,v(0,1.49,.649),.049,1.053,.063,0x266461);
 const sale=[[[3,2,2,6],[3,3,15,3],[9,1,7,7],[7,5,7,9],[7,7,14,7],[7,9,14,9],[7,5,14,5],[7,9,7,11,15,11],[1,10,6,14],[2,14,15,14]],[[1,2,15,2],[2,4,2,8,14,8,14,4,2,4],[6,2,6,8],[10,2,10,8],[3,10,13,10],[1,12,15,12],[8,12,8,16,6,16],[4,13,2,15],[12,13,14,15]]];
 // 售票
 sale[0]=[[5,1,1,6],[4,3,4,9],[4,3,15,3],[4,5,14,5],[4,7,14,7],[4,9,15,9],[9,1,10,3,10,9],[4,11,14,11,14,15,4,15,4,11]];
 for(let j=0;j<2;j++)for(let pts of sale[j])for(let k=2;k<pts.length;k+=2){
  const p=n=>v((j-.5)*.564+.029*(pts[n]-8),2.227+.029*(8-pts[n+1]),1.017);
  const a=p(k-2),b=p(k),d=b.clone().sub(a);
  box(g,a.lerp(b,.5),d.length()+.031,.04,.032,ivory).rotation.z=Math.atan2(d.y,d.x)
 }
}
function railPost(g){
 for(const s of sides)rod(g,v(1.115*s,0,0),v(1.115*s,.709,0),.042,rail);
 for(let y of [.125,.654])box(g,v(0,y,0),2.247,.046,.059,rail);
 for(let j=-4;j<=4;j++){
  const q=put(g,new T.TorusGeometry(.156,.016,4,12),0x455f58,v(.2225*j,.39,0));q.scale.set(.634,1.66,1)
 }
}
function lamp(g){
 for(let [y,b,k,c] of [[0,.274,.176,rail],[.275,1.26,.093,0x235857],[1.24,4.73,.06,0xe8e2cd],[4.721,4.862,.107,rail]])
  rod(g,v(0,y,0),v(0,b,0),k,c,10);
 for(const s of sides){
  rod(g,v(0,4.32,0),v(0,4.776,s*.572),.046,0xf0e6c2);
  const p=v(0,4.956,s*.572);
  blob(g,p,.378,.167,.282,0xfff2c7);
  blob(g,p.clone().add(v(0,.103,0)),.396,.108,.298,0x22534f)
 }
}
export function buildReformShore(){
 seed(814);const g=new T.Group();g.name='ReformShore';
 for(let [name,fn] of [['Promenade',road],['Jetty',pier],['Sunshade',umbrella],['Pinwheel',wind],['PlaneTree',plane],['TicketBooth',kiosk],['LakeRail',railPost],['DoubleLamp',lamp]])fn(part(g,name));
 return g
}
