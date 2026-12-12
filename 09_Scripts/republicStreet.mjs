/**
 * 第六段 · 湖滨街景。店名、报帖和招牌均为虚构。旧照中的西湖拱券门面、
 * 北山街新式旅馆和湖滨商圈影戏院为造型参考，不对某个真实街角作测绘复原。
 * https://wbdl.hzwbzx.cn/house?id=97
 * https://hznews.hangzhou.com.cn/wghz/content/2019-04/25/content_7182909_0.htm
 * https://fashion.hangzhou.com.cn/rdzx/content/content_8677671.html
 */
import * as T from '../vendor/three.module.js';
import {v,tau,part,painter,put,limb,box} from './shapes.mjs';
const {PI,sin,cos,abs,sqrt,atan2}=Math,C=x=>new T.Color(x),both=[-1,1];
const cocoa=0x412b24,oak=0x74422c,cedar=0x9b5d38,reed=0xc08242,red=0xa73424,wine=0x772223,
 stucco=0xefd4a9,ivory=0xffe8bc,honey=0xe7b357,brass=0xc08c43,tea=0x234948,
 fern=0x28675d,jade=0x498d80,iron=0x223137,slate=0x42535a,steel=0x677573,
 grey=0x948f80,stone=0xb6a992,brick=0xaa4c33,ochre=0xc9773c,shadow=0x302626;
const amber=new T.MeshStandardMaterial({color:0xffdb93,emissive:0xffa44c,emissiveIntensity:.67});
const b=(g,c,x,y,z,w,h,d)=>box(g,v(x,y,z),w,h,d,c);
function partAt(g,x=0,y=0,z=0,angle=0){
 const q=new T.Group();g.add(q);q.position.set(x,y,z);q.rotation.y=angle;return q;
}
function rod(g,c,x,y,z,r,h,n=10,top=r){
 return put(g,new T.CylinderGeometry(top,r,h,n),c,v(x,y,z));
}
function disc(g,c,x,y,z,r,h,n=16){
 const o=rod(g,c,x,y,z,r,h,n);o.rotation.x=PI/2;return o;
}
function bar(g,c,x,y,x1,y1,z,h,d=h){
 const o=b(g,c,(x+x1)/2,(y+y1)/2,z,Math.hypot(x1-x,y1-y)+.005,h,d);
 o.rotation.z=atan2(y1-y,x1-x);return o;
}
function frame(g,c,x,y,z,w,h,r,d=r){
 for(const s of both){
  b(g,c,x+s*w/2,y,z,r,h+r,d);b(g,c,x,y+s*h/2,z,w,r,d);
 }
}
function surface(g,name='Paint'){
 const p=painter(g,name);
 function poly(pts,c,z=0){
  const id=p.point(v(...pts[0],z),c);
  for(let i=1;i<pts.length;i++){
   p.point(v(...pts[i],z),c);
   if(i>1)p.I.push(id,id+i-1,id+i);
  }
 }
 function stroke(a,q,t,c,z=0){
  const [x,y]=a,[x1,y1]=q,L=Math.hypot(x1-x,y1-y);
  if(L<.0001)return;
  const u=(x1-x)*t*.5/L,w=(y1-y)*t*.5/L;
  poly([[x-w-u*.74,y+u-w*.74],[x+w-u*.74,y-u-w*.74],
        [x1+w+u*.74,y1-u+w*.74],[x1-w+u*.74,y1+u+w*.74]],c,z);
 }
 return {poly,stroke,end:p.end};
}
// 本地手绘的招牌笔画，16×16 字格，点列从上往下读。
// 文字和装饰与店面一起进入 GLB，不需字体、贴图或二维叠字。
const water='1 2 3.4 3.7/1 6 3 7.3/1 14 3.5 10';
const words={
 湖:water+'/4 4.7 9.3 4.7/6.6 1 6.6 8/4.8 13.4 4.8 8 8.1 8 8.1 12.5 4.8 12.5/8.1 12.4 8.1 13.3/8.8 15 10 12.1 10.5 8.5 10.5 1.75 14.5 1.75 14.5 14.7 12.8 14.5/10.5 5.7 14.5 5.7/10.5 9.5 14.5 9.5',
 山:'1.6 5.4 1.6 13.4 14.4 13.4/14.4 5.1 14.4 14.8/1.6 13 1.6 14.8/8 1.3 8 13.3',
 旅:'2.4 1 3.8 3/1 4 6.6 4/3.05 4 2.87 9.5 2.2 12.5 .8 14.8/3 7 5.6 7 5.25 14.5 3.7 14.2/9.1 1 8.2 3.2 6.5 5.5/8.3 3.5 14.8 3.5/13.5 5.2 10.5 6.6 7.1 7.7/8.3 7.3 8.3 14.6 11 13.2/10.3 6.9 11.3 10.4 12.6 12.9 15.2 14.9/14.6 7.5 11.9 9.7',
 館:'.7 5.3 3.8 1.1 6.4 3.8/3.6 3.5 4.1 5.1/2 5.3 5.7 5.3 5.7 9.9 2 9.9/2 5.3 2 14.3 5.2 12.9/2 7.6 5.7 7.6/4.3 11.5 6.3 14.4/10.2 1 11.3 2.7/7.25 5 7.25 3 14.8 3 14.6 5/8.5 14.9 8.5 5.5 13.1 5.5 13.1 8.5 8.5 8.5/8.5 10.6 14.1 10.6 14.1 14.8/8.5 14.1 14.1 14.1',
 光:'8 .96 8 7.4/2.6 2.8 5 5.9/13.7 2.5 11.05 5.8/1 7.6 15 7.6/6 7.6 5.4 11.4 3.7 13.5 1.1 14.8/10 7.6 10 13.2 10.6 14.2 14.4 14.2 15 11.8',
 明:'1.2 13.5 1.2 2.3 6.1 2.3 6.1 12.8/1.3 7 6 7/1.3 11.7 6 11.7/6.5 14.8 8 13.3 8.9 10.6 9 1.6 14.4 1.6 14.4 14.7 12.1 14.4/9 5.7 14.4 5.7/9 9.7 14.4 9.7',
 影:'2.1 1.25 8.8 1.25 8.8 5.29 2.1 5.29 2.1 1.25/2.1 3.28 8.8 3.28/5.2 5.4 5.7 6.8/.85 7.05 10.23 7.05/2.3 8.59 8.75 8.59 8.75 11.05 2.3 11.05 2.3 8.59/5.54 11.1 5.54 14.7 4.19 14.46/3.11 12.19 1.1 14.2/7.63 12.24 9.1 13.78/14.26 1.53 12.6 3.47 10.7 4.77/14.75 6.02 12.8 8.21 10.7 9.51/15 10.11 13.2 12.61 10 14.74',
 戲:'5.6 .9 5.6 3.3/5.65 1.9 8.3 1.9/.65 14.7 1.65 11.9 1.9 3.72 9.05 3.72 8.67 5.1/2.8 5.72 7.55 5.15/4.53 4.4 4.53 6.51 8.43 6.51/2.9 8.03 8.54 8.03/3.54 9.36 7.88 9.36 7.88 11.45 3.54 11.45 3.54 9.36/3.81 12.4 4.34 13.76/7.69 12.32 7.05 13.61/2.66 14.3 8.49 13.7/10.88 1.14 11.3 7.2 12.33 11.87 14.39 14.66 15.12 12.4/9.5 6.53 15 5.16/14.56 7.88 12.83 10.68 10.92 12.65 9.1 14.43/12.96 1.74 14.56 3.22',
 院:'1.3 14.9 1.3 1.6 5.14 1.6 3.57 6.03 4.89 8.51 4.7 10.83 3.11 11.46/9.11 1.02 10.11 2.98/6.2 5.58 6.2 3.2 14.61 3.2 14.45 5.57/7.44 5.91 13.48 5.91/5.75 8.6 15 8.6/8.7 8.6 8.27 11.83 7.14 13.53 5.21 14.86/11.83 8.6 11.83 13.84 12.45 14.5 14.82 14.5 15.15 12.3',
 春:'2.6 2.6 13.6 2.6/3 4.83 13.08 4.83/1 7.04 15 7.04/7.85 1 7.17 4.72 5.83 7.3 3.4 9.75 .74 11.6/10.12 7.2 12.71 9.66 15.2 10.92/4.68 14.96 4.68 9.45 11.48 9.45 11.48 14.96/4.68 11.74 11.48 11.74/4.68 14.21 11.48 14.21',
 江:water+'/5.67 3.13 14.09 3.13/9.68 3.13 9.68 13.16/4.39 13.16 15.05 13.16',
 書:'3.3 1.92 12.98 1.92 12.98 5.72 3.3 5.72/1.06 3.8 14.94 3.8/8 1 8 9.42/2.63 7.51 13.41 7.51/1.01 9.35 15 9.35/3.7 15 3.7 10.99 12.25 10.99 12.25 15/3.7 12.67 12.25 12.67/3.7 14.42 12.25 14.42',
 局:'1 14.66 2.41 11.49 2.8 7.3 2.8 1.63 13.14 1.63 13.14 5.3/2.8 4.88 13.1 4.88/2.83 7.15 14.42 7.15 14.06 14.35 11.91 14.55/5.3 13.15 5.3 9.35 10.86 9.35 10.86 12.95/5.3 12.45 10.86 12.45',
 天:'2.4 2.1 13.75 2.1/1 6.66 15 6.66/8.12 2.13 7.87 6.59 6.51 10.66 4.49 13.03 1.14 14.82/8.21 6.67 9.85 10.3 12.15 13 15 14.68',
 一:'1 8.24 15 7.67',
 綢:'3.68 1 1.01 5.57 3.98 5.32/5.3 3.03 2.82 6.52 .9 8.4 5.53 7.7/4.61 6.27 5.92 9.01/3.29 8.34 3.29 14.9/1.4 10.15 .57 13.43/5.04 10.22 5.92 12.47/6.03 14.78 7.1 11.82 7.23 1.62 14.54 1.62 14.54 14.83 12.66 14.56/8.62 4.32 13.18 4.32/10.94 2.79 10.94 6.69/8.32 6.77 13.51 6.77/8.96 12.7 8.96 8.64 12.85 8.64 12.85 12.5/8.96 11.79 12.85 11.79',
 莊:'1 2.62 15 2.62/5.2 .94 5.2 4.06/10.98 .94 10.98 4.06/2.36 5.17 2.36 8.04 5.75 8.04/5.79 4.9 5.79 14.97/1.17 10.25 5.69 10.25/3.25 10.49 2.7 13.1 1.18 14.6/7.07 8.64 15.11 8.64/10.93 4.91 10.93 13.89/7.6 13.94 14.86 13.94'
};
function sign(g,text,x,top,z,size,back,front,edge=honey){
 const w=size*1.122,h=size*(text.length+.268),q=partAt(g,x,top-h*.5,z);
 b(q,back,0,0,0,w,h,.126);frame(q,edge,0,0,.073,w-.052,h-.052,.035,.041);
 frame(q,front,0,0,.085,w-.137,h-.17,.011,.021);
 const p=surface(q,'HandLettering');
 [...text].forEach((symbol,j)=>{
  const t=words[symbol],unit=size/17.6;
  const thickness=unit*(t.length>300 ? .921 : t.length>200 ? 1.107 : t.length>105 ? 1.304 : 1.539);
  for(const path of t.split('/')){
   const xy=path.split(' ').map(Number);
   const a=i=>[(xy[i]-8)*unit,((text.length-1)*.5-j)*size+(8-xy[i+1])*unit];
   for(let i=2;i<xy.length;i+=2)p.stroke(a(i-2),a(i),thickness,front,.103);
  }
 });
 p.end();
 for(const k of [-1,1])b(q,iron,0,k*h*.346,-.527,.091,.111,.998);
}
function facade(g,width,depth,height,hue,levels){
 const r=width/2;
 b(g,hue,0,height/2,-depth*.5-.52,width,height,depth);
 b(g,steel,0,.143,-depth*.5-.52,width+.053,.286,depth+.093);
 for(const s of both){
  const q=partAt(g,s*r,0,-.52-depth/2,s*PI/2);
  for(const y of levels){
   b(q,stucco,0,Math.max(.08,y),.05,depth,.159,.152);
   if(y+.94<height)for(const n of [-1,0,1])window(q,n*depth*.296,y+.619,.016,depth*.183,1.819,false);
  }
  b(q,ivory,-s*(depth*.5-.17),height*.5,.046,.277,height,.104);
 }
 for(const [y,w,h,c] of [[height-.196,.174,.204,stucco],[height,.36,.136,ivory],[height+.103,.414,.069,stone]])
  b(g,c,0,y,-.52-depth/2,width+w,h,depth+w);
}
function window(g,x,y,z,w,h,detailed=true){
 const q=partAt(g,x,y,z),t=h*.5;
 b(q,shadow,0,t,.034,w,h,.079);
 const p=painter(q,'Glass');
 p.grid(1,4,(u,vv)=>[v((u-.5)*(w-.071),.047+vv*(h-.094),.083),C(0x20363c).lerp(C(0x989a81),.33*vv+.236*sin(PI*vv))]);
 p.end();
 frame(q,cocoa,0,t,.116,w,h,.072,.076);
 b(q,oak,0,t,.131,.052,h,.042);
 b(q,cocoa,0,h*.744,.123,w,.061,.063);
 if(detailed){
  b(q,oak,0,h*.386,.125,w,.035,.043);
  for(const s of both)b(q,cocoa,s*w*.252,h*.866,.134,.03,h*.247,.043);
  frame(q,stucco,0,t,.07,w+.145,h+.116,.088,.125);
  b(q,ivory,0,h+.094,.092,w+.271,.124,.198);
 }
 b(q,stone,0,-.063,.114,w+.248,.108,.251);
}
function awning(g,x,y,z,w,reach,c,n){
 const q=partAt(g,x,y,z),p=painter(q,'Canvas');
 for(let i=0;i<n;i++){
  const hue=i%2?ivory:c;
  const dx=u=>w*((u+i)/n-.5);
  p.grid(4,4,(u,t)=>[v(dx(u),-.393*t+.049*sin(PI*t)+.012*sin(PI*u),reach*t),C(hue).multiplyScalar(1-.12*t)]);
  p.grid(8,1,(u,t)=>[v(dx(u),-.388-(.166+.094*sin(PI*u))*t,reach+.008),hue]);
  p.grid(8,1,(u,t)=>[v(dx(u),-.388-(.166+.094*sin(PI*u))*(.884+.067*t),reach+.012),brass]);
 }
 p.end();
 for(const s of both){
  limb(q,v(w*.478*s,-.829,-.578),v(w*.478*s,-.391,reach),.021,.021,iron,6);
  b(q,iron,w*.478*s,-.827,-.525,.058,.102,.276);
 }
 limb(q,v(-w*.5,-.411,reach),v(w*.5,-.411,reach),.028,.028,iron,6);
}
function railing(g,x,y,z,w){
 for(const h of [.086,.537,.738])b(g,iron,x,y+h,z,w,.046,.059);
 const n=Math.ceil(w/.208);
 for(let j=0;j<=n;j++){
  const a=x+(j/n-.5)*w;
  b(g,iron,a,y+.383,z,.024,.704,.029);
  if(j<n&&j%2===0){
   const q=partAt(g,a+w*.5/n,y+.639,z);q.rotation.z=.7854;
   frame(q,steel,0,0,0,.106,.106,.017,.033);
  }
 }
}
function arch(g,x,y,z,r,top,c){
 // Pierced spandrel between the intrados and horizontal lintel.
 const q=partAt(g,x,y,z),p=painter(q,'Vault'),h=r*.811;
 for(const s of both)p.grid(20,1,(u,t)=>[v(r*cos(PI*u),t?top:h*sin(PI*u),s*.159),c]);
 p.grid(20,1,(u,t)=>[v(r*cos(PI*u),h*sin(PI*u),.318*(t-.5)),stone]);
 for(let i=0;i<13;i++){
  const angle=u=>PI*(i+.012+.976*u)/13;
  p.grid(2,1,(u,t)=>[v((r+.147*t)*cos(angle(u)),(h+.154*t)*sin(angle(u)),.179),i%2?stucco:ivory]);
 }
 p.end();
 b(q,ivory,0,h+.057,.189,.19,.295,.119);
}
function column(g,x,y,z,h){
 const q=partAt(g,x,y,z);
 b(q,stone,0,.258,0,.424,.516,.455);
 b(q,ivory,0,.496,0,.494,.112,.511);
 rod(q,stucco,0,(h+.43)/2,0,.153,h-.429,12,.134);
 for(const [dy,r] of [[.608,.189],[h-.2,.172],[h-.123,.204]])rod(q,ivory,0,dy,0,r,.065,12);
 b(q,stucco,0,h-.045,0,.437,.116,.445);
 for(const s of both)disc(q,ivory,.146*s,h-.151,.153,.089,.093,9);
}
function marquee(g){
 const chars={
  C:[[1,0,0,0,0,1,1,1]],I:[[.5,0,.5,1],[.19,0,.81,0],[.19,1,.81,1]],
  N:[[0,0,0,1,1,0,1,1]],E:[[1,1,0,1,0,0,1,0],[0,.5,.79,.5]],
  M:[[0,0,0,1,.5,.439,1,1,1,0]],A:[[0,0,.5,1,1,0],[.24,.459,.759,.459]]
 };
 const label=surface(g,'Deco');
 [...'CINEMA'].forEach((letter,j)=>{
  const a=(j-2.5)*.692-.164;
  for(const line of chars[letter]){
   const at=i=>[a+.328*line[i],3.365+line[i+1]*.371];
   for(let k=2;k<line.length;k+=2)label.stroke(at(k-2),at(k),.059,ivory,1.701);
  }
 });
 for(const s of both){
  for(let j=0;j<3;j++){
   const d=s*(2.048+.17*j);
   label.stroke([d,3.389],[d+s*.174,3.529],.044,honey,1.699);
   label.stroke([d+s*.174,3.529],[d,3.669],.044,honey,1.699);
  }
 }
 label.end();
 // Polygonal ticket kiosk under the marquee.
 const q=partAt(g,0,.127,.469);
 for(const [y,r,h,c] of [[.073,.797,.146,tea],[.497,.726,.775,fern],[.888,.788,.092,brass],
  [1.389,.648,.947,0x284047],[1.917,.761,.117,tea],[2.108,.703,.283,ochre],[2.289,.769,.095,tea]]){
  rod(q,c,0,y,0,r,h,10).rotation.y=PI/10;
 }
 for(let i=-2;i<=2;i++){
  const m=partAt(q,0,0,0,i*PI/5);
  frame(m,brass,0,1.393,.625,.384,.86,.028,.04);
  frame(m,honey,0,.469,.692,.311,.563,.02,.026);
  b(m,brass,0,1.669,.639,.416,.028,.036);
  b(m,ivory,0,2.104,.68,.377,.163,.019);
  for(let j=-1;j<=1;j++)b(m,wine,j*.083,2.104,.699,.049,.095,.017);
 }
 for(const s of both){
  const x=1.48*s;
  for(const k of [-1,1]){
   window(g,x+k*.381,.22,.133,.698,2.423,false);
   b(g,brass,x+k*.107,1.23,.328,.025,.26,.046);
   b(g,tea,x+k*.387,.578,.27,.659,.52,.094);
  }
 }
 b(g,stone,0,.057,.398,4.803,.114,1.762);
 b(g,ivory,0,.139,.289,4.625,.082,1.548);
}
function planter(g,x,y,z,k){
 const q=partAt(g,x,y,z);q.scale.setScalar(k);
 b(q,0x975436,0,.114,0,.879,.224,.246);
 b(q,0xb8764d,0,.225,0,.963,.068,.278);
 const p=painter(q,'Leaves');
 for(let i=0;i<21;i++){
  const a=i*2.399,t=.337+.166*sin(.64*i);
  const x=(i/20-.5)*.866,h=.172+.117*cos(i*.86);
  const hue=[0x355833,0x647530,0x8d923f,0x507049][i%4];
  const id=p.point(v(x,.219,0),0x30462c);
  p.point(v(x+.136*cos(a)-.083*sin(a),t,.117*sin(a)),hue);
  p.point(v(x+.24*cos(a),.327+h,.249*sin(a)),0xa4a34c);
  p.point(v(x+.136*cos(a)+.083*sin(a),t,.117*sin(a)+.08*cos(a)),hue);
  p.I.push(id,id+1,id+2,id,id+2,id+3);
  if(i%3===0)disc(q,i%2?0xd55633:0xeb9b27,x+.163*cos(a),.338+h,.083+.149*sin(a),.042,.068,7);
 }
 p.end();
}
function brickJoints(g,x,y,z,w,h,shade){
 const q=surface(partAt(g,x,y,z),'Masonry');
 const H=h/Math.round(h/.213);
 for(let j=0;j<=Math.round(h/.213);j++){
  const a=H*j;
  q.stroke([-w/2,a],[w/2,a],.012,shade,.001);
  if(j<Math.round(h/.213))for(let k=-w/2+.192*(j%2+1);k<w/2-.034;k+=.479)
   q.stroke([k,a],[k,a+H],.012,shade,.001);
 }
 q.end();
}
function hotel(g){
 const w=14.36;
 facade(g,w,5.987,9.775,brick,[0,3.228,6.416]);
 brickJoints(g,0,.351,-.51,14.22,9.079,0xc3734e);
 for(const s of both){
  const side=partAt(g,s*7.186,0,-3.518,s*PI/2);
  brickJoints(side,0,.247,.004,5.974,9.141,0xb86b48);
 }
 for(let i=0;i<3;i++){
  const y=.153+i*3.183;
  for(const [dy,h,d,c] of [[-.041,.176,1.623,stone],[.053,.064,1.741,ivory],[2.947,.257,1.493,stucco],[3.083,.092,1.713,ivory]])
   b(g,c,0,y+dy,.087,w+.24,h,d);
  for(let k=-3;k<=3;k++){
   const x=k*2;
   window(g,x,y+.383,-.517,1.177,2.116,true);
   arch(g,x,y+2.023,.724,.881,1.005,brick);
   if(i!==0){
    railing(g,x,y+.107,.798,1.78);
    if(k!==0&&(k+i)%3!==0)planter(g,x,y+.124,.968,1);
    for(const s of both){
     b(g,ivory,x+s*.471,y+1.399,-.394,.194,1.865,.076);
     b(g,honey,x+s*.472,y+1.092,-.345,.192,.097,.051);
    }
   }
  }
  for(let k=-7;k<=7;k+=2){
   column(g,k,y+.082,.724,1.944);
   b(g,brick,k,y+2.461,.721,.24,.883,.318);
  }
 }
 // Stepped cornices, mouldings and hipped red tile roof.
 for(const h of [9.577,9.753,9.845])b(g,h===9.753?stucco:ivory,0,h,.126,w+.51,.114,1.714);
 for(let j=-22;j<=22;j++)b(g,ivory,j*.311,9.471,.899,.101,.156,.162);
 const p=painter(g,'RedTile');
 for(const s of both){
  const point=(u,t)=>v((u*2-1)*(7.346-2.338*t),9.892+.824*t,-2.744+s*3.826*(1-t));
  p.grid(1,1,(u,t)=>[point(u,t),0x9d3d27]);
  for(let k=0;k<81;k++){
   const x=(k-40)*.181,stop=Math.min(1,(7.346-abs(x))/2.338);
   p.grid(2,1,(u,t)=>[v(x+(u-.5)*.1,9.892+.824*t*stop+.049*sin(PI*u),-2.744+s*3.826*(1-t*stop)),0xbe593a]);
  }
  p.grid(1,1,(u,t)=>[v(s*(7.346-2.338*t),9.892+.824*t,-2.744+3.826*(2*u-1)*(1-t)),0xaf462e]);
 }
 p.end();b(g,brick,0,10.721,-2.744,10.183,.133,.182);
 for(const s of both){
  for(let j=0;j<4;j++)b(g,ivory,s*(6.713+j*.016),10.013+.192*j,.714,.742-j*.105,.232,.498);
  rod(g,stucco,s*6.742,10.896,.708,.118,.497,8,.045);
  for(const x of [2,4,6])awning(g,s*x,2.328,.113,1.652,.952,wine,7);
 }
 b(g,brick,0,10.049,.759,4.253,.429,.347);
 for(const s of both)bar(g,ivory,0,10.949,s*2.396,10.139,.813,.184,.437);
 const tri=surface(g);
 tri.poly([[-2.285,10.187],[0,10.974],[2.285,10.187]],brick,.831);tri.end();
 disc(g,ivory,0,10.401,.986,.284,.115,20);disc(g,fern,0,10.402,1.055,.191,.071,20);
 b(g,tea,0,2.716,1.066,2.32,.182,1.27);b(g,honey,0,2.681,1.702,2.403,.038,.053);
 for(const s of both)rod(g,iron,s*.948,1.389,1.534,.046,2.559,8);
 for(const s of both){
  window(g,s*.393,.202,-.278,.766,2.246,false);
  b(g,brass,.087*s,1.206,-.074,.031,.296,.057);
  b(g,tea,.394*s,.512,-.127,.709,.452,.049);
 }
 b(g,stone,0,.053,.712,2.011,.106,1.906);
 b(g,stucco,0,.16,.522,1.967,.112,1.473);
 sign(g,'湖山旅館',.001,7.465,1.117,1.016,wine,ivory);
}
function poster(g,x,y,z,w,h,variant){
 const q=partAt(g,x,y,z),p=surface(q,'PrintedBills');q.scale.set(w,h,1);
 const base=variant?0xeabb68:0x8eb8ab;
 b(q,base,0,0,0,1,1,.042);
 frame(q,ivory,0,0,.028,1,1,.037,.056);
 frame(q,iron,0,0,.042,1.072,1.072,.029,.062);
 const circle=(x,y,r,color,depth)=>{
  const pts=[];for(let k=0;k<24;k++)pts.push([x+r*cos(k*tau/24),y+r*w/h*sin(k*tau/24)]);
  p.poly(pts,color,depth);
 };
 circle(-.158,.184,.219,variant?wine:0xd44923,.043);
 p.poly([[-.5,.054],[-.188,.124],[.147,-.069],[-.5,-.095]],variant?oak:fern,.044);
 p.poly([[-.447,-.068],[.215,.155],[.5,.223],[.5,-.079]],tea,.045);
 p.poly([[-.5,-.043],[.5,-.043],[.5,-.481],[-.5,-.481]],variant?0x2e5961:0x25505c,.046);
 for(let i=0;i<6;i++){
  const a=-.076-.034*i;p.stroke([-.25+.067*sin(i),a],[.019+.016*i,a],.008,honey,.047);
 }
 p.poly([[.019,-.172],[.384,-.172],[.304,-.225],[.107,-.225]],cocoa,.049);
 p.poly([[.168,.081],[.17,-.144],[-.005,-.141]],ivory,.05);
 p.poly([[.196,.03],[.196,-.144],[.323,-.144]],0xe59348,.051);
 for(let i=0;i<4;i++){
  const xx=-.39+.199*i;
  p.stroke([xx,-.328],[xx+.133,-.328],.018,ivory,.051);
 }
 for(let i=0;i<3;i++)p.stroke([-.378,-.371-i*.023],[.369-i*.079,-.371-i*.023],.007,ivory,.052);
 p.end();
}
function clock(g,x,y,z){
 disc(g,iron,x,y,z,1.037,.148,36);
 disc(g,brass,x,y,z+.092,.956,.074,36);
 disc(g,ivory,x,y,z+.147,.883,.069,36);
 for(let j=0;j<12;j++){
  const a=PI*j/6;
  b(g,iron,x+.744*sin(a),y+.744*cos(a),z+.19,j%3 ? .044 : .077,j%3 ? .143 : .209,.029).rotation.z=-a;
 }
 bar(g,iron,x,y,x-.409,y+.193,z+.221,.061,.033);
 bar(g,iron,x,y,x+.545,y+.337,z+.225,.042,.036);
 disc(g,wine,x,y,z+.256,.088,.061,12);
}
function cinema(g){
 facade(g,9.641,5.49,7.622,0xd89d5b,[0,3.705]);
 for(const s of both){
  const x=s*4.316;
  b(g,tea,x,4.055,-.187,.992,8.11,.892);
  for(let k=-1;k<=1;k++)b(g,0x548477,x+.234*k,4.15,.306,.142,7.84-.471*abs(k),.099);
  b(g,honey,x,3.715,.437,1.039,.178,.537);
  for(let n=0;n<3;n++)b(g,ivory,s*2.752,7.293-.198*n,-.397,2.311,.099,.338);
 }
 b(g,stucco,.17,4.406,-.264,6.474,8.812,.728);
 b(g,tea,0,4.615,.093,5.89,.314,.232);
 for(let j=-4;j<=4;j++){
  const x=.71*j;
  b(g,iron,x,6.319,.128,.414,2.019,.135);
  b(g,fern,x,6.373,.199,.268,1.818,.045);
  for(let k=-2;k<=2;k++)b(g,brass,x,6.293+k*.331,.225,.302,.039,.028);
 }
 for(const s of both){
  b(g,0xd2aa77,s*3.237,1.913,.039,1.484,3.706,.501);
  poster(g,s*3.184,1.647,.364,1.153,1.956,s<0);
  b(g,tea,s*2.388,1.717,.018,.171,3.434,.645);
 }
 for(let i=-2;i<=2;i++)window(g,i*.906,.292,-.492,.759,2.419,false);
 for(const [y,c,h,d] of [[3.083,tea,.176,1.704],[3.25,honey,.171,1.682],[3.559,wine,.467,1.627],[3.836,honey,.093,1.688],[3.963,fern,.161,1.753]])
  b(g,c,0,y,(d-.592)/2,8.612+(d-1.6),h,d+.592);
 for(let j=-20;j<=20;j++)if(abs(j)>13)disc(g,amber,.203*j,3.551,1.662,.044,.084,7);
 marquee(g);
 for(let j=0;j<4;j++)b(g,j%2?brass:ivory,0,8.145+j*.267,-.068,6.294-j*1.242,.274,.411);
 // Rounded Art Deco corner tower and stepped clock crown.
 const q=partAt(g,3.022,0,-.121);
 rod(q,stucco,0,6.707,0,1.187,5.212,32);
 for(let j=0;j<5;j++){
  const a=(j-2)*.535,s=partAt(q,1.182*sin(a),6.147,1.182*cos(a),a);
  b(s,tea,0,0,0,.301,3.577,.101);
  b(s,brass,0,0,.067,.081,3.392,.063);
 }
 for(const [h,r] of [[4.276,tea],[4.395,honey],[7.938,tea],[8.091,honey],[9.39,tea],[9.551,honey]])
  rod(q,r,0,h,0,1.248,.14,32);
 rod(q,tea,0,9.946,0,1.113,.664,32,.796);
 rod(q,brass,0,10.313,0,.807,.102,32);
 rod(q,fern,0,10.613,0,.711,.523,32,.332);
 rod(q,honey,0,11.094,0,.155,.513,12,.026);
 clock(q,0,8.936,1.152);
 sign(g,'光明影戲院',-1.801,8.872,.527,.857,tea,ivory);
}
const covers=[0x214650,0xe3bb6d,0x963922,0x3c7970,0xd58c3c,0x883847,0xc79963,0x68594f];
function display(g,x,y,z,books){
 const q=partAt(g,x,y,z);
 b(q,shadow,0,.978,-.058,1.757,2.108,.171);
 frame(q,oak,0,.962,.231,1.78,2.111,.094,.124);
 b(q,cedar,0,.138,.119,1.767,.394,.211);
 for(const s of both)frame(q,cocoa,.419*s,.125,.242,.704,.247,.043,.033);
 if(books){
  for(let row=0;row<4;row++){
   const base=.347+.394*row;
   b(q,oak,0,base,.118,1.682,.044,.361);
   for(let j=0;j<13;j++){
    const h=.231+.021*((j*5+row)%6);
    const x=(j-6)*.124;
    b(q,covers[(j*3+row)%8],x,base+h*.5+.021,.127,.108,h,.228);
    b(q,ivory,x,base+.104,.25,.091,.022,.014);
   }
  }
 }else{
  for(let i=0;i<5;i++){
   const a=(i-2)*.32,c=covers[(i+(x>0?0:2))%8];
   const t=painter(q,'DrapedSilk');
   const pos=(u,vv)=>v(a+(u-.5)*.314,1.982-vv*(1.32+.131*sin(i)),.071+.043*sin(tau*u)+vv**4*.19);
   t.grid(7,5,(u,t)=>[pos(u,t),C(c).multiplyScalar(.81+.269*cos(tau*u))]);
   for(const k of [.773,.841,.914])t.grid(7,1,(u,t)=>[pos(u,k+.026*t).add(v(0,0,.006)),honey]);
   t.end();
   rod(q,covers[(i+5)%8],a,.493,.219,.123,.512,10).rotation.x=PI*.5;
   disc(q,honey,a,.493,.479,.103,.027,9);disc(q,cocoa,a,.493,.495,.046,.026,9);
  }
 }
 b(q,oak,0,1.93,.198,1.658,.059,.127);
 for(let j=-2;j<=2;j++)b(q,cocoa,.287*j,1.862,.24,.034,.282,.071);
}
function shop(g,books){
 const w=books?6.629:7.023,r=w/2;
 facade(g,w,4.883,6.666,books?brick:0xefe0bb,[0,3.344]);
 for(const s of both){
  const x=s*(r-.214);
  b(g,books?stucco:slate,x,books?3.44:3.26,-.273,.449,books?6.869:6.516,.687);
  for(let j=0;j<16;j++)b(g,books?stone:steel,x,.472+.388*j,.074,.458,.039,.089);
  b(g,books?ivory:iron,x,books?6.8:6.518,-.204,.557,books ? .356 : .157,.715);
  const dx=s*(r-1.48);
  display(g,dx,.209,-.281,books);
  b(g,oak,s*.974,1.633,-.127,.177,3.25,.616);
  window(g,s*.426,.271,-.336,.783,2.236,false);
  b(g,brass,s*.134,1.247,-.131,.028,.248,.072);
  b(g,oak,dx,2.519,-.105,2.389,.442,.302);
  for(let j=-3;j<=3;j++)b(g,books?tea:slate,dx+j*.276,2.49,.068,.228,.218,.039);
 }
 for(const [y,c,h,z,d] of [[.109,grey,.217,-.082,1.061],[2.811,books?fern:cocoa,.217,-.121,.849],
  [3.194,books?tea:oak,.517,-.174,.734],[3.485,books?stucco:slate,.114,-.044,1.014],
  [6.413,books?ivory:iron,.174,-.229,.679],[6.567,books?stone:slate,.092,-.167,.917]])
  b(g,c,0,y,z,w+.111,h,d);
 for(const h of [2.984,3.359])b(g,honey,0,h,.213,w-.601,.028,.071);
 for(let j=-5;j<=5;j++){
  const q=partAt(g,j*.464,3.169,.239);q.rotation.z=.785;
  frame(q,brass,0,0,0,.157,.157,.026,.041);
 }
 for(let i=-1;i<=1;i++){
  const x=i*1.869;
  window(g,x,4.091,-.416,1.233,1.839);
  if(books){
   arch(g,x,5.781,-.251,.674,.535,brick);
   b(g,cedar,x,5.841,-.47,1.162,.49,.143);
  }else{
   b(g,oak,x,3.959,-.027,1.692,.118,1);
   railing(g,x,4.021,.338,1.608);planter(g,x,4.034,.443,1.08);
   for(const s of both)b(g,iron,x+s*.761,4.431,.328,.061,.91,.077);
  }
 }
 const canopy=books?fern:wine;
 awning(g,0,2.861,.071,w-.551,1.372,canopy,15);
 if(books){
  brickJoints(g,0,3.654,-.507,w-.1,2.801,0xc57956);
  for(let j=0;j<3;j++)b(g,j===1?brick:stucco,0,6.816+j*.19,-.178,w-.531-1.49*j,.231,.576);
  b(g,brick,0,7.307,-.179,1.757,.238,.537);
  disc(g,ivory,0,7.324,-.168,.546,.557,24);
  disc(g,fern,0,7.324,.13,.399,.079,24);
  for(const s of both)b(g,ivory,s*.125,7.326,.192,.23,.313,.039).rotation.z=.217*s;
  const rack=partAt(g,-2.321,0,.724,-.224);
  b(rack,cocoa,0,.67,0,1.191,1.229,.105).rotation.x=-.14;
  for(let j=0;j<3;j++){
   b(rack,cedar,0,.147+j*.387,.124-j*.059,1.25,.055,.27);
   for(let k=-2;k<=2;k++){
    const x=k*.221,z=.199-j*.059;
    b(rack,covers[(j+k+3)%8],x,.334+.387*j,z,.197,.297,.052).rotation.x=-.14;
    b(rack,ivory,x,.419+.387*j,z+.024,.128,.051,.018).rotation.x=-.14;
   }
  }
 }else{
  const tile=painter(g,'Roof');
  for(const s of both){
   const pos=(u,t)=>v((2*u-1)*(r+.296),6.624+1.067*t+.144*(2*u-1)**4*(1-t),-2.724+s*3.124*(1-t));
   tile.grid(13,2,(u,t)=>[pos(u,t),slate]);
   for(let j=0;j<42;j++)tile.grid(3,2,(u,t,k)=>[pos((j+.2+.6*u)/42,t).add(v(0,[-.015,.032,.032,-.015][k],0)),steel]);
   b(g,iron,0,7.729,-2.724,w+.801,.167,.185);
  }
  tile.end();
  for(const s of both){
   const tri=surface(partAt(g,s*(r+.178),0,-2.724,s*PI/2));
   tri.poly([[-2.856,6.524],[0,7.708],[2.856,6.524]],stucco);tri.end();
  }
 }
 sign(g,books?'春江書局':'天一綢莊',books?2.316:-2.433,6.711,.718,.861,books?tea:wine,ivory);
 b(g,steel,0,.061,.203,1.952,.122,.909);
}
export function buildRepublicStreet(){
 const root=new T.Group();root.name='RepublicStreet';
 hotel(part(root,'LakeHotel'));cinema(part(root,'CornerCinema'));
 shop(part(root,'BookShop'),true);shop(part(root,'SilkShop'),false);
 return root;
}
