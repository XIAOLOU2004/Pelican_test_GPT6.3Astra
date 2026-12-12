/**
 * 旅人巾帽。头部原点在双眼之间附近，曲面参数为毫米，输出时换算为米。
 * 宋代直脚幞头 https://www.dpm.org.cn/study_detail/100194.html
 * 蒙元钹笠 https://img.dpm.org.cn/Uploads/File/2019/09/19/u5d82f276eb339.pdf#page=5
 * 蒙古耳后发式 https://www.dpm.org.cn/research_talk/251907.html
 * 明士人方巾与巾饰 https://www.dpm.org.cn/Uploads/pdf/6181/T00125_00.pdf#page=1
 * 造型取时代特征。展脚长度、配色、纹样与系结为骑游角色的美术处理。
 */
import * as T from '../vendor/three.module.js';
import {buildTravelerHead} from './travelerHead.mjs';
import {painter,part,v,tau} from './shapes.mjs';
const {sin,cos,abs,pow,sqrt,PI,exp,min,max,sign}=Math,both=[-1,1];
const C=c=>new T.Color(c),lerp=(x,y,t)=>x+(y-x)*t,clamp=t=>max(0,min(1,t)),gauss=(x,w)=>exp(-((x/w)**2));
const blend=(a,b,t)=>C(a).lerp(C(b),clamp(t));
const cloth=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.77});
const silk=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.49});
const brass=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.37,metalness:.52});
const ink=0x151823,blue=0x293349,edge=0x565f73,coal=0x27181c,russet=0x53332e;
const oxblood=0x641e25,cinna=0xa73f29,indigo=0x173b42,teal=0x365b61,wheat=0xdeb56f;
function grid(g,name,n,m,fn,material=cloth){
 const p=painter(g,name);
 p.grid(n,m,(u,t,i,j)=>{
  const [x,y,z,c]=fn(u,t,i,j);
  return [v(x*.001,y*.001,z*.001),c];
 });
 p.end().material=material;
}
function sample(rows,t){
 let i=0;
 while(i+2<rows.length&&t>rows[i+1][0])i++;
 const a=rows[max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[min(rows.length-1,i+2)];
 const span=c[0]-b[0],s=clamp((t-b[0])/span),l=1-s;
 return b.slice(1).map((q,j)=>{
  j++;
  const m=(c[j]-a[j])/(c[0]-a[0]),n=(d[j]-b[j])/(d[0]-b[0]);
  return q+(c[j]-q)*s*s*(3-2*s)+span*s*l*(l*m-s*n);
 });
}
function bead(g,name,center,rad,color,mat=silk){
 const [x,y,z]=center,[a,b,c]=rad;
 grid(g,name,18,10,(u,t)=>{
  const p=PI*(t-.5),k=tau*u;
  return [x+a*cos(k)*cos(p),y+b*sin(p),z+c*sin(k)*cos(p),color];
 },mat);
}
// Closed cord following the supplied path. A transported cross section keeps the braid tight on bends.
function cord(g,name,fn,r,c,n=32,m=6,mat=silk){
 const pt=t=>v(...fn(clamp(t)));
 let normal=v(0,0,1);
 grid(g,name,m,n,(u,t,i)=>{
  const d=pt(t+.0003).sub(pt(t-.0003)).normalize();
  if(i===0){
   if(abs(d.dot(normal))>.999)normal=v(1,0,0);
   normal.addScaledVector(d,-normal.dot(d)).normalize();
  }
  const k=tau*u,p=pt(t),rr=typeof r==='number'?r:r(t);
  p.addScaledVector(normal,rr*cos(k)).addScaledVector(v().crossVectors(d,normal),rr*sin(k));
  return [p.x,p.y,p.z,typeof c==='number'?c:c(t,u)];
 },mat);
}
function makeHead(name){
 const root=buildTravelerHead();
 root.remove(...root.children.slice(28));
 return [root,part(root,name)];
}
// Cap bands rise towards the forehead and recede behind the ears.
const bottom=a=>53.6+30*cos(a)+4*cos(2*a);
function capPoint(rows,a,t,offset=0){
 const [x,r,w,y,n,roll]=sample(rows,t);
 const cs=cos(a),sn=sin(a),round=k=>sign(k)*abs(k)**n;
 const dy=(bottom(a)-50)*Math.max(0,1-1.35*t)**2;
 return [x+(r+offset)*round(cs),y+dy+roll*cos(4*a), (w+offset)*round(sn)];
}
function temple(g,kind){
 // Small changes to the outline of the side locks keep the same hairline and cheeks.
 for(const s of both){
  const k=kind===0?0:kind===1?1:2;
  for(let i=0;i<3;i++)grid(g,'TempleLocks',7,11,(u,t)=>{
   const a=PI*t,q=sin(a)**.72,m=sin(u*PI),dx=9*q*(2*u-1);
   const y=64-(107+k*6-i*6)*t;
   const x=8+24*(1-t)+7*i+dx+(k===0?6:k===1?3:9)*sin(t*PI)-6*t*t;
   const z=148+5*q+2.1*m-21*t*t-5*(1-t)**3-1.8*i;
   return [x,y,s*z,blend(coal,russet,m*q*(.26+.1*i))];
  },silk);
 }
}
const song=[
 [0,-23,148,146,51,0],[.045,-22,176,163,55,0],[.128,-22,177,164,80,0],
 [.28,-20,174,162,130,0],[.415,-19,169,158,170,0],
 [.512,-22,161,151,189,0],[.556,-34,145,143,196,0],
 [.61,-57,121,137,201,0],[.671,-70,107,132,218,0],
 [.847,-76,94,120,261,0],[.935,-74,82,107,275,0],
 [.978,-73,61,86,280,0],[1,-73,.1,.1,281,0]
].map(([t,x,r,w,y,f])=>[t,x,r,w,y,.926-.247*t,f]);
function songHat(g){
 const at=(a,t,dr=0)=>capPoint(song,a,t,dr);
 for(const s of both){
  const arc=t=>at(s*(1.846-.183*sin(t*PI)),.187+.726*t,1.491);
  cord(g,'SilkPanelJoin',arc,1.91,0x373847,34);
  cord(g,'SilkPanelSeam',t=>at(s*(1.867-.183*sin(t*PI)),.187+.726*t,1.441),.872,ink,34);
 }
 grid(g,'SongLacqueredSilk',88,50,(u,t)=>{
  const a=tau*u,h=.139+.326*gauss(t-.353,.124)+.382*gauss(t-.864,.143)+.062*cos(21*a+.13*t);
  return [...at(a,t,.57*cos(a*7+t*3)),blend(0x10121c,0x38394b,h)];
 });
 grid(g,'SongFoldedBand',88,11,(u,t)=>{
  const a=tau*u;
  const k=.033+t*(.128+.027*cos(a)+.012*sin(a));
  return [...at(a,k,2.71+1.68*sin(PI*t)),blend(0x181a25,0x424458,.44*sin(PI*t)+.244*cos(2*a+t))];
 },silk);
 for(const f of [.054,.155,.514,.924]){
  cord(g,'SongCord',t=>at(t*tau,f+(f===.155?.024*cos(t*tau):0),f<.2?3.68:1.12),
    f<.2?1.16:.969,f>.2?0x343742:0x515064,82,6);
 }
 bead(g,'SilkKnot',[-190,103,0],[20,33,56],ink);
 for(const s of both){
  // Straight, narrow feet in stiffened black gauze with a rolled selvage.
  const wing=(a,t,dr=0)=>{
   const side=cos(a),r=(.584+.416*clamp(6*t))*sqrt(clamp(1-((max(t,.922)-.922)/.078)**2));
   const rise=.583*sin(PI*t)+.49*t**2,sweep=-168-43*t-8*sin(PI*t);
   return [sweep+side*r*(5.23+dr),107+13*t+4*rise+sin(a)*r*(15.52+2.49*cos(PI*t*2)+dr),s*(41+326*t)];
  };
  grid(g,'SongStraightWing',22,48,(u,t)=>{
   const a=tau*u;
   return [...wing(a,t),blend(ink,0x535268,.12+.22*t+.43*abs(sin(a))**6)];
  },silk);
  for(const j of both)cord(g,'WingEdge',t=>wing(j*PI/2,t,.31),.967,edge,27,5);
  for(let i=0;i<3;i++)cord(g,'RetainingSilk',t=>{
   const [x,y,z]=wing(t*tau,.286+.013*i,1.49);return [x,y,z];
  },1.816,0x38394a,18);
  bead(g,'KnotEnd',[-176,105,57*s],[17,21,25],blue);
 }
}
export function buildSongHead(){
 const [root,g]=makeHead('SongCap');
 temple(g,0);songHat(g);return root;
}

function plait(g,s){
 // A coiled plait behind each ear, with a small woven clasp.
 const anchor=t=>[-99+43*cos(t*PI),59-171*sin(t*PI),s*(138+19*sin(PI*t)-32*t+12*cos(t*PI))];
 for(let j=0;j<3;j++){
  const path=t=>{
   const k=10*tau*t+j*tau/3,[x,y,z]=anchor(t),q=sin(t*PI);
   const dx=-43*PI*q,dy=-138*PI*cos(PI*t),len=Math.hypot(dx,dy);
   return [x+dy/len*7.21*sin(k),y-dx/len*7.21*sin(k),z+s*4.23*cos(k*2)];
  };
  cord(g,'EarPlait',path,t=>5.29+.69*cos(t*PI), (t,u)=>blend(0x1b1016,0x673b31,.072+.49*gauss(u-.79,.177)+.175*sin(t*61)),112,6);
 }
 const [x,y,z]=anchor(.5);
 bead(g,'BraidBinding',[x,y,z],[13.9,10.3,10.44],oxblood);
 for(const dx of [-8,8])cord(g,'BraidThread',t=>[x+dx,y+9.729*sin(tau*t),z+9.9*cos(tau*t)],1.697,wheat,14,5,brass);
}
function yuanHat(g){
 // Section from the underside through the turned brim to the top of the felt crown.
 const section=[
  [0,139,137,55],[.064,186,169,63],[.13,237,217,70],
  [.188,260,239,79],[.212,263,242,85],[.25,246,229,92],
  [.327,200,188,110],[.41,168,157,137],[.52,145,140,178],
  [.695,112,108,220],[.849,74,69,254],[.95,37,36,271],[1,.1,.1,275]
 ];
 const at=(a,t,d=0)=>{
  const [rx,rz,y]=sample(section,t),cs=cos(a),sn=sin(a);
  const wave=(.83*cos(8*a)+1.31*cos(a*16))*(sin(PI*t)**2);
  const rise=(31*cs+4*cos(2*a))*max(0,1-2.14*t)+4.1*sin(2*a)*gauss(t-.179,.19);
  return [-19+(rx+d+wave)*cs,y+rise+.25*d,(rz+d+wave)*sn];
 };
 grid(g,'YuanFeltBoli',96,44,(u,t)=>{
  const a=tau*u;
  const shade=.451+.187*cos(8*a)+.185*sin(PI*t)+.142*cos(13*t);
  const c=t<.195?blend(0x381d1c,0x8a3723,shade*.63):blend(oxblood,0xc5532d,shade);
  return [...at(a,t),c];
 });
 grid(g,'BrimLining',108,6,(u,t)=>{
  const a=tau*u;
  return [...at(a,.173+.073*t,2.83+sin(PI*t)),blend(0x123038,teal,.618*sin(PI*t))];
 },silk);
 // Warm woven triangles in a narrow teal brocade band, with gilt piping on both sides.
 grid(g,'YuanSilkBand',96,9,(u,t)=>{
  const a=tau*u;
  return [...at(a,.393+.098*t,3.26+.444*cos(11*a)),blend(indigo,teal,.42+.257*cos(8*a)+.2*sin(PI*t))];
 },silk);
 for(const t of [.188,.224,.4,.484,.876]){
  cord(g,'GildedEdge',u=>at(tau*u,t,t>.79?1.97:4.5),t>.79?2.49:1.76,wheat,94,5,brass);
 }
 for(let j=0;j<32;j++){
  grid(g,'BrocadeLozenge',2,2,(u,t)=>{
   const a=tau*(j+.5+(u-.5)*.914*(1-1.948*abs(t-.5)))/32;
   return [...at(a,.415+.055*t,5.33),t===.5?0xf1c786:0xb4763c];
  },brass);
 }
 for(let j=0;j<8;j++){
  const a=tau*j/8;
  cord(g,'CrownSeam',t=>at(a,.5+.403*t,1.081),1.447,0x742629,20,5);
 }
 bead(g,'FeltFinial',[-19,271,0],[32,9.2,32],indigo);
 bead(g,'FinialBind',[-19,281,0],[21.3,8.6,21.3],wheat,brass);
 bead(g,'CapButton',[-19,291,0],[13.1,13.6,13.1],0x7d2824);
 // A small group of separate forelocks below the brim, well above the brow.
 for(let j=-2;j<=2;j++){
  grid(g,'PluckedFringe',10,12,(u,t)=>{
   const a=tau*u,r=(6.7-.31*abs(j))*sqrt(1-t*t);
   const z=j*(8.86-4*t)+cos(a)*r-9.7*t*t;
   const y=97-(35.1-.877*j*j)*t;
   const x=132+9.8*t+5.41*sin(t*PI)+r*.64*sin(a)-.00083*z*z;
   return [x,y,z,blend(coal,russet,.34+.294*sin(a))];
  },silk);
 }
 for(const s of both)plait(g,s);
}
export function buildYuanHead(){
 const [root,g]=makeHead('YuanCap');
 temple(g,1);yuanHat(g);return root;
}
const ming=[
 [0,-22,154,143,49,.99,0],[.054,-21,175,165,61,.926,-.6],[.17,-22,174,164,103,.823,-1.31],
 [.293,-28,165,153,138,.717,-2.6],[.473,-34,148,133,173,.607,-4],
 [.66,-41,135,119,221,.496,-5],[.833,-48,132,116,265,.423,-7],
 [.939,-51,133,119,288,.365,-10],[.966,-52,129,118,295,.396,-11],
 [.989,-52,104,91,292,.407,-4],[1,-52,.1,.1,289,.442,0]
];
function mingHat(g){
 const at=(a,t,d=0)=>{
  const fold=(2.86*sin(a*8+t*3.8)+1.179*sin(a*16-t*2.3))*sin(t*PI);
  const [x,y,z]=capPoint(ming,a,t,d+fold);
  return [x,y+6.81*sin(a*2+.4)*gauss(t-.908,.24),z];
 };
 grid(g,'MingSquareScarf',104,52,(u,t)=>{
  const a=tau*u,l=.366+.155*sin(a*8+t*3.8)+.24*cos(a*4+.17)+.164*cos(14*t);
  return [...at(a,t),blend(0x111e29,0x3d535d,l)];
 });
 // Folded blue-black cotton, with four raised corners and subtle edge stitching.
 for(const top of [false,true]){
  const f=(a,t)=>top?.891+.067*t:.036+t*(.218+.038*cos(a)+.011*sin(a));
  grid(g,'BoundEdge',104,9,(u,t)=>{
   const a=tau*u;
   const d=(top?2.12:3.81)+1.962*sin(PI*t);
   return [...at(a,f(a,t),d),blend(0x12202d,0x37454e,.396+.351*sin(PI*t)+.158*cos(a*4))];
  },silk);
  for(const t of [.125,.878])cord(g,'Stitch',u=>at(tau*u,f(tau*u,t),top?3.479:5.652),1.173,top?0x455b64:0x546568,104,5);
 }
 for(let j=0;j<4;j++){
  const a=tau*(j+.5)/4;
  cord(g,'CornerFold',t=>at(a,.288+.594*t,1.48),3.066,0x293d48,28);
 }
 // Two short hems falling behind the ears.
 for(const s of both){
  const hem=(u,t)=>{
   const a=tau*u,l=cos(a),dz=sin(a);
   const bend=sin(PI*t),w=(13+5.43*bend)*(.833+.167*cos(t*5.3));
   return [-143-55.78*t-6*bend+l*w,97-182*t+l*4.37,s*(125-29*t+7*bend+dz*4.21+l*6.24*cos(t*4))];
  };
  grid(g,'MingBackHem',16,22,(u,t)=>{
   const c=blend(0x12212b,0x3b505b,.423+.246*sin(t*7+2*cos(u*tau)));
   return [...hem(u,t),c];
  },silk);
  for(const a of [0,.5])cord(g,'HemSelvage',t=>hem(a,t),1.488,0x586871,25,5);
  bead(g,'HemFastener',[-145,93,s*124],[14,20,13],0x20343c);
 }
 // A single small jade ornament.
 bead(g,'JadeSeat',[157,119,0],[5.69,15.81,14.81],0x785d3f);
 bead(g,'Jade',[161,119,0],[5.36,12.99,11.85],0xa3c9ae);
}
export function buildMingHead(){
 const [root,g]=makeHead('MingCap');
 temple(g,2);mingHat(g);return root;
}
