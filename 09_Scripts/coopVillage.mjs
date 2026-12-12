/**
 * 江南村口 · 供销门市及秋收农院。所有尺寸以米计。
 * 店铺为年代场景设计，未使用现存商号或真实门市的招牌。
 * 杭州市档案馆 https://www.hzarchives.org.cn/info/4873
 * 杭州博物馆旧柜台 https://pic.hangzhou.com.cn/hzyx/content/content_8722310.html
 * 供销社博物馆 https://jsnews.jschina.com.cn/kjwt/201906/t20190617_2329737.shtml
 */
import * as T from '../vendor/three.module.js';
import {v,tau,part,put,box,limb,painter,blob} from './shapes.mjs';
const {PI,abs,hypot,sqrt,cos,sin,max,min}=Math,C=h=>new T.Color(h),both=[-1,1];
const chestnut=0x65402a,bark=0x4a3122,cedar=0x855132,oak=0x996038,straw=0xd49639,
 bamboo=0xb4803f,wicker=0xd9a656,grain=0xf1b84f,husk=0xffde89,ceramic=0xe8e6d2,
 coal=0x252c2c,tile=0x3e494b,lip=0x647073,grey=0x878679,plinth=0x676c68,
 cream=0xeee4ca,wall=0xe7e0c9,washed=0xc7bc9f,indigo=0x274253,blue=0x49657a,
 villageRed=0xa72d1d,green=0x3b614b,darkGreen=0x2c4739,orange=0xc65823,ochre=0xcd8a36;
const b=(g,c,x,y,z,w,h,d)=>box(g,v(x,y,z),w,h,d,c);
function sub(g,x=0,y=0,z=0,a=0){
 const q=new T.Group();q.position.set(x,y,z);q.rotation.y=a;g.add(q);return q;
}
function cyl(g,c,x,y,z,r,h,n=9,t=r){
 return put(g,new T.CylinderGeometry(t,r,h,n),c,v(x,y,z));
}
function ring(g,c,x,y,z,r,d,n=16){
 const m=put(g,new T.TorusGeometry(r,d,4,n),c,v(x,y,z));m.rotation.x=PI/2;return m;
}
function form(g,c,x,y,z,points,n=10){
 return put(g,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n),c,v(x,y,z));
}
function beam(g,c,p,q,w,h=w){
 const o=box(g,p.clone().lerp(q,.5),w,h,p.distanceTo(q)+.005,c);
 o.quaternion.setFromUnitVectors(v(0,0,1),q.clone().sub(p).normalize());return o;
}
function frame(g,c,x,y,z,w,h,t,d=t){
 for(const s of both){
  b(g,c,x+s*w/2,y,z,t,h+t,d);b(g,c,x,y+s*h/2,z,w,t,d);
 }
}
function paint(p,c,x,y,u,t,w,z){
 const f=.5*w/hypot(u-x,t-y),a=f*(y-t),d=f*(u-x);
 const k=p.point(v(x+a-d*.785,y+d+a*.785,z),c);
 p.point(v(x-a-d*.785,y-d+a*.785,z),c);p.point(v(u-a+d*.785,t-d-a*.785,z),c);
 p.point(v(u+a+d*.785,t+d-a*.785,z),c);p.I.push(k,k+1,k+2,k,k+2,k+3);
}
function window(g,x,y,z,w,h,rails=true){
 const q=sub(g,x,y,z);
 b(q,0x282c25,0,0,.022,w,h,.048);
 const p=painter(q,'Pane');
 p.grid(1,4,(u,t)=>[v((u-.5)*(w-.069),(t-.5)*(h-.069),.059),
 C(0x28332e).lerp(C(0x9c9273),.071+.32*t+.208*sin(4*t))]);p.end();
 frame(q,bark,0,0,.084,w,h,.082,.116);
 b(q,cedar,0,-h*.5-.067,.107,w+.195,.091,.274);
 b(q,chestnut,0,h*.5+.059,.091,w+.162,.101,.172);
 b(q,oak,0,.182*h,.096,w,.045,.063);
 if(rails)b(q,oak,0,-.197*h,.096,w,.036,.063);
 const count=rails?6:4;
 for(let i=1;i<count;i++)b(q,i===count/2?bark:chestnut,w*(i/count-.5),0,.099,i===count/2?.061:.031,h,.063);
}
function door(g,x,y,z,w){
 const q=sub(g,x,y,z);
 b(q,coal,0,1.062,-.003,w,2.124,.065);frame(q,bark,0,1.061,.067,w,2.124,.131,.169);
 for(const s of both){
  const k=sub(q,.483*w*s,0,.109,s===1?.052:-.177);
  for(let i=0;i<4;i++)b(k,[oak,cedar,chestnut,cedar][i],-s*(i+.5)*w*.119,.957,0,w*.115,1.907,.055);
  for(const h of [.19,1.057,1.711])b(k,chestnut,-s*.242*w,h,.043,w*.48,.107,.055);
  for(const h of [.35,1.503])b(k,coal,-s*.074*w,h,.071,.191,.054,.021);
  const loop=ring(k,0x815d31,-s*.413*w,1.048,.108,.056,.012,10);loop.rotation.x=.15;
 }
 for(let i=-3;i<=3;i++)b(q,oak,i*w*.126,2.012,.118,.039,.189,.072);
 b(q,grey,0,.055,.192,w+.306,.11,.568);
}
// Streaks of lime and dark blue brick at the plinth, with real clay tile courses.
function lime(g,w,h,c){
 const p=painter(g,'Whitewash');
 p.grid(Math.ceil(w*3),10,(t,u,i,j)=>{
  const humidity=.11+.44*(1-u)**4+.144*u**7+.049*sin(5.517*i+.72*j)+.027*sin(12.83*i+7.31*j);
  return [v(w*(t-.5),h*u,0),C(c).lerp(C(0x968e76),humidity)];
 });
 p.end();
 b(g,plinth,0,.209,.018,w,.418,.092);b(g,grey,0,.429,.029,w,.058,.106);
 const n=Math.ceil(w/.482);
 for(let j=0;j<2;j++)for(let i=0;i<n;i++){
  const a=w*i/n-w/2+(j?.164:0),width=min(w/n,w/2-a);
  b(g,[0x757a74,0x747973,0x696c65,0x858279][(i*5+j)%4],a+width/2,.106+j*.195,.069,width-.012,.181,.022);
 }
}
function roof(g,w,z0,z1,eave,rise,lean=false){
 const peak=lean?z1:(z0+z1)*.5,p=painter(g,'BlackTiles');
 const n=Math.ceil(2*w/.172);
 for(const front of lean?[true]:[true,false]){
  const edge=front?z0:z1,dir=front?1:-1;
  const pt=(x,t,dy=0,dz=0)=>v(x,eave+rise*t*(.881+.119*t)+.068*(x/w)**6*(1-t)+dy,edge+(peak-edge)*t+dz);
  for(const under of [false,true])p.grid(12,4,(u,t)=>[pt((2*u-1)*w,t,under?-.098:0),under?bark:coal],under);
  for(let j=0;j<n;j++){
   const x=(2*(j+.5)/n-1)*w,c=[tile,0x404b4e,0x536062,0x4c5658,0x475356,0x576160][j%6];
   p.grid(3,lean?2:5,(u,t,k)=>[pt(x+(u-.5)*.096,t,[-.012,.036,.036,-.012][k],.042*dir*(1-t)),
    C(c).multiplyScalar(.84+.259*sin(PI*t+.1*j))]);
   if(front&&j%2===0){
    const o=pt(x,0,-.143,-.045);
    beam(g,chestnut,o,pt(x,.23,-.154),.069,.083);b(g,oak,x,o.y,o.z+.021,.067,.073,.027);
   }
  }
  for(let k=0;k<10;k++){
   const left=(k/5-1)*w;
   beam(g,bark,pt(left,0,-.086),pt(left+w/5,0,-.086),.103,.132);
   beam(g,tile,pt(left,0,-.012,.041*dir),pt(left+w/5,0,-.012,.041*dir),.078,.057);
  }
  for(const s of both)for(let i=0;i<4;i++){
   beam(g,coal,pt(w*s,i/4,-.021),pt(w*s,(i+1)/4,-.021),.098,.161);
   beam(g,lip,pt(w*s,i/4,.062),pt(w*s,(i+1)/4,.062),.101,.034);
  }
 }
 p.end();
 if(!lean){
  b(g,coal,0,eave+rise+.057,peak,w*2+.114,.143,.201);
  b(g,lip,0,eave+rise+.151,peak,w*2+.191,.044,.224);
 }
}
function shell(g,w,d,h,rise,{loft=false,shop=false,front=.66,color=wall}={}){
 const peak=(front-d-.316)*.5;
 if(!shop)b(g,washed,0,h*.5,-(d+.103)/2,w*2-.188,h,d-.122);
 if(shop){
  // Recess the interior behind the counter and shelves.
  b(g,washed,0,h*.5,-(d+1.979)*.5,w*2-.188,h,d-1.998);
  b(g,0x493021,0,1.47,-1.975,w*2-.14,2.909,.079);
 }
 if(!shop)lime(g,2*w,h,color);
 b(g,grey,0,.056,-d*.5+.147,w*2+.132,.112,d+.531);
 for(const s of both){
  const q=sub(g,w*s,0,-d*.5,s*PI/2);
  b(q,washed,0,h*.5,-.079,d,h,.137);
  lime(q,d,h,color);
  const face=painter(q,'PlasterGable');
  face.grid(14,1,(u,t)=>{
   const a=(u-.5)*d,z=-d*.5-a*s,progress=1-abs(z-peak)/((front+d+.316)*.5);
   return [v(a,h-.033+t*max(.042,rise*progress*(.881+.119*progress)-.041),-.004),t?washed:color];
  });face.end();
  for(const i of [-1,1]){
   b(q,chestnut,i*(d*.5-.058),h*.5,.037,.104,h,.124);
   if(i===s||!shop)window(q,i*d*.211,1.563,.017,1.071,.917,false);
   if(loft)window(q,i*d*.211,3.81,.013,.952,1.166,true);
  }
  b(q,bark,0,h-.117,.067,d+.163,.134,.14);
  if(loft)b(q,chestnut,0,2.686,.043,d,.125,.156);
  for(let i=-3;i<=3;i++){
   const a=i*.411;
   b(q,bark,a,h+.144,.029,.137,.171,.144);
  }
 }
 b(g,bark,0,h-.204,0,w*2+.068,.16,.223);
 roof(g,w+.248,front,-d-.316,h,rise);
}
function bambooPole(g,p,q,r=.034){
 limb(g,p,q,r,r*.77,0xb8843e,8);
 const n=Math.ceil(p.distanceTo(q)/.406);
 for(let i=1;i<n;i++){
  const a=i/n,rad=r*(1.13-.21*a);
  limb(g,p.clone().lerp(q,a-.0037),p.clone().lerp(q,a+.0037),rad,rad,0x926133,7);
 }
}
function squash(g,x,y,z,r,c){
 const q=sub(g,x,y,z);
 for(let i=0;i<8;i++){
  const t=i*tau/8;
  const a=blob(q,v(r*.437*cos(t),r*.598,r*.437*sin(t)),r*.518,r*.661,r*.494,c);
  a.rotation.y=-t;
 }
 limb(q,v(0,r*.965,0),v(r*.103,r*1.53,0),r*.078,r*.044,0x6d612d,6);
}
function jar(g,x,y,z,scale=1,c=0x5c3d28){
 const q=sub(g,x,y,z);q.scale.setScalar(scale);
 form(q,c,0,0,0,[[.223,0],[.27,.226],[.324,.456],[.305,.589],[.226,.684],[.247,.716],[.22,.717],[.21,.67]],14);
 ring(q,0x33281c,0,.695,0,.247,.018);
 cyl(q,0x223536,0,.643,0,.233,.022,12);
}
function chair(g,x,y,z,angle=0){
 const q=sub(g,x,y,z,angle);
 b(q,oak,0,.428,0,.882,.074,.282);
 for(const s of both)b(q,cedar,s*.318,.201,0,.074,.408,.224).rotation.z=.117*s;
 b(q,chestnut,0,.156,0,.719,.062,.069);
}
function peppers(g,x,y,z,n){
 limb(g,v(x,y,z),v(x,y-.113*n,z),.012,.01,bamboo,5);
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){
  const a=i*2.41+j*PI,base=v(x+.009*cos(a),y-.099*i,z+.011*sin(a));
  const mid=base.clone().add(v(.083*cos(a),-.074,.079*sin(a)));
  limb(g,base,mid,.025,.046,i%2?0xc63516:0xa92412,6);
  limb(g,mid,mid.clone().add(v(.023*cos(a),-.139,.027*sin(a))),.046,.005,i%3?0xcb371a:0xda5121,6);
 }
}
function house(g,loft){
 const w=loft?3.839:3.393,d=loft?4.946:4.414,h=loft?4.941:3.068;
 shell(g,w,d,h,loft?1.392:1.245,{loft,front:loft?1.024:.681,color:loft?0xe8e5d6:wall});
 door(g,loft?-.537:0,.104,.045,1.541);
 for(const s of both){
  const x=loft?s*2.497:s*2.117;
  window(g,x,1.496,.062,loft?1.473:1.35,1.072);
  b(g,chestnut,s*(w-.067),h*.5,.067,.127,h,.155);
  b(g,bark,s*(w-.064),h-.389,.285,.134,.107,.682).rotation.x=-.294;
 }
 if(loft){
  // Stepped limewashed ends with a dark tile cap.
  for(const s of both){
   const q=sub(g,s*(w+.158),0,(1.024-d-.316)/2,PI*.5*s),step=(d+.316+1.024)*.2;
   for(let k=-2;k<=2;k++){
    const hi=h+1.604-[0,.206,.818][abs(k)],low=h-.131;
    b(q,wall,k*step,(low+hi)/2,0,step+.001,hi-low,.194);
    b(q,coal,k*step,hi,0,step+.05,.117,.282);
    b(q,lip,k*step,hi+.067,0,step+.106,.044,.314);
   }
  }
  for(let j=-1;j<=1;j++)window(g,j*2.384,3.782,.046,1.379,1.313);
  b(g,cedar,0,2.661,.422,2*w+.091,.115,1.107);
  b(g,chestnut,0,2.532,.891,2*w+.168,.16,.171);
  b(g,0x7c492e,0,3.49,.829,2*w,.103,.123);
  b(g,oak,0,2.974,.829,2*w,.079,.093);
  for(let i=-13;i<=13;i++)b(g,chestnut,i*.286,3.085,.829,.043,.763,.069);
  for(const n of [-1,-.377,.377,1]){
   const x=n*(w-.103);
   b(g,bark,x,h*.5,.824,.124,h-.036,.14);
   b(g,plinth,x,.197,.824,.194,.357,.196);
   for(const s of both)if(x*s<3)beam(g,cedar,v(x,2.047,.822),v(x+.426*s,2.487,.822),.091);
  }
  const cloth=painter(g,'HouseholdLinen');
  for(let k=0;k<4;k++){
   const x=-3.186+.947*k,c=[indigo,0xdcc49f,0x6e858b,0x355b70][k];
   const drape=(u,t)=>v(x+.724*(u-.5),3.577-t*(.743+.053*k)+.04*sin(PI*u)*t,1.008+.022*sin(4*PI*u)+.025*cos(3*t+k));
   cloth.grid(12,5,(u,t)=>[drape(u,t),C(c).multiplyScalar(.859+.179*sin(u*4*PI))]);
   cloth.grid(12,1,(u,t)=>[drape(u,0).add(v(0,-.009*t,-.204*t)),c]);
   for(const a of [.822,.89])cloth.grid(12,1,(u,t)=>[drape(u,a+.03*t).add(v(0,0,.009)),k===1?indigo:cream]);
  }
  cloth.end();
  jar(g,-3.142,.119,.371,.883);chair(g,1.173,.111,.391,.113);
  const ladder=sub(g,2.518,.108,1.226);ladder.rotation.x=-.353;
  for(const s of both)b(ladder,cedar,s*.237,1.444,0,.061,2.856,.074);
  for(let i=0;i<8;i++)b(ladder,bamboo,0,.228+i*.331,0,.565,.049,.054);
 }else{
  b(g,bark,0,2.537,.075,w*2,.101,.122);
  for(const s of both){
   b(g,chestnut,1.194*s,1.345,.044,.096,2.685,.136);
   b(g,bark,s*1.194,2.665,.341,.084,.129,.618).rotation.x=-.293;
  }
  roof(g,1.117,1.032,.006,2.429,.414,true);
  for(const s of both)beam(g,cedar,v(.914*s,1.991,.095),v(.914*s,2.327,.887),.079);
  for(let i=0;i<3;i++)peppers(g,1.416+i*.365,2.576,.263,4+i%2);
  const fire=sub(g,-2.227,0,-3.312);
  b(fire,0xb47c5a,0,4.147,0,.596,1.468,.466);
  for(let k=0;k<7;k++)b(fire,washed,0,4.062+k*.107,0,.614,.016,.479);
  b(fire,plinth,0,4.843,0,.693,.113,.592);
  jar(g,2.627,.113,.392,1.17);jar(g,1.998,.112,.376,.578,0x744523);
  chair(g,-2.576,.111,.473,-.182);
  squash(g,-1.709,.12,.326,.193,0xca6921);
  squash(g,-1.363,.12,.42,.137,0xd89522);
 }
}
// 横匾字稿用独立笔画绘制。商号采用通称，不指认某一门店。
const title=[
 [[4.5,1,3,4.4,.6,7.4],[3.1,4.6,3.1,14.9],[5.1,5.1,14.6,5.1],[7.55,1.5,7.55,9.77],[12.05,1.5,12.05,9.77],[4.78,9.8,15,9.8],[8.04,11.41,6.7,13.17,5.2,14.49],[11.9,11.51,14.71,14.58]],
 [[3.2,1.06,2.12,3.92,.76,5.71],[2.48,3.56,6.07,3.56],[1.63,6.63,6.01,6.63],[.89,9.5,6.42,9.5],[3.78,6.64,3.78,14.44,6.07,12.72],[7.83,1.94,9.33,4.24],[11.08,1,11.08,5.68],[14.67,1.84,13.23,4.32],[7.91,14.86,7.91,5.86,14.39,5.86,14.39,14.33,12.62,14.33],[7.94,8.81,14.31,8.81],[7.94,11.49,14.31,11.49]],
 [[7.92,1.1,5.84,3.41,3.24,5.28,.64,6.44],[8,1.1,10.2,3.41,12.83,5.23,15.36,6.25],[4.48,6.55,11.61,6.55],[3.23,14.84,3.23,9.54,12.92,9.54,12.92,14.89],[3.25,13.84,12.88,13.84]],
 [[4.97,1.34,3.37,4.63,.58,7.98],[3.46,4.71,3.46,14.93],[8.64,1.09,7.45,4.35,5.59,7.09],[7.8,4.26,15,4.26],[9.38,4.33,9.38,14.86],[9.45,8.04,14.11,8.04],[9.44,11.72,14.63,11.72]],
 [[2.88,1.08,4.28,2.91],[.99,4.46,6.23,4.46,4.25,7.72,1.07,10.7],[4.14,7.96,4.14,14.94],[4.78,8.12,6.57,10.31],[7.25,6.39,14.54,6.39],[10.84,1.24,10.84,13.58],[6.31,13.64,15.1,13.64]]
];
function shopSign(g){
 const q=sub(g,0,2.821,1.089);
 b(q,cedar,0,0,0,5.923,1.029,.137);
 b(q,0xf7e4b4,0,0,.084,5.787,.938,.051);
 frame(q,0x9d371d,0,0,.122,5.67,.855,.018,.01);
 const glyphs=painter(q,'HandPaintedCoop');
 for(let i=0;i<5;i++){
  const spread=1.063,u=.04686;
  for(const pen of title[i]){
   for(let j=2;j<pen.length;j+=2){
    const x=n=>spread*(i-2)+u*(pen[n]-8),y=n=>u*(8-pen[n]);
    const thickness=[.07,.065,.078,.074,.074][i];
    paint(glyphs,0xa52213,x(j-2),y(j-1),x(j),y(j+1),thickness,.135);
   }
  }
 }
 glyphs.end();
 for(const s of both)b(q,bark,s*2.426,.037,-.299,.091,.093,.533);
}
function thermos(g,x,y,z,scale,c){
 const q=sub(g,x,y,z);q.scale.setScalar(scale);
 const basket=c===wicker;
 form(q,c,0,0,0,[[.091,0],[.106,.032],[.106,.333],[.091,.379],[.064,.422],[.059,.451]],10);
 if(basket)for(let j=0;j<7;j++)cyl(q,oak,0,.083+.036*j,0,.107,.005,10);
 cyl(q,basket?cedar:coal,0,.407,0,.083,.029,10,.074);
 cyl(q,plinth,0,.445,0,.069,.055,10,.061);
 cyl(q,oak,0,.484,0,.038,.035,8);
 for(const h of [.092,.337])cyl(q,basket?cedar:cream,0,h,0,.109,.018,10);
 for(const s of both)b(q,bark,.136,.232+.088*s,0,.083,.023,.027);
 b(q,chestnut,.169,.232,0,.032,.189,.034);
 if(!basket){
  cyl(q,cream,0,.22,0,.107,.069,10);
  b(q,villageRed,0,.219,.108,.041,.044,.011).rotation.z=.785;
 }
}
function cup(g,x,y,z,k,c){
 const q=sub(g,x,y,z);q.scale.setScalar(k);
 cyl(q,ceramic,0,.09,0,.071,.179,10,.079);
 cyl(q,c,0,.177,0,.084,.016,10);
 cyl(q,ceramic,0,.192,0,.076,.021,10,.019);
 cyl(q,c,0,.213,0,.023,.026,8);
 const loop=ring(q,c,.078,.101,0,.044,.012,10);loop.rotation.x=PI/2;
 b(q,c,0,.097,.075,.043,.045,.009).rotation.z=PI/4;
}
function basin(g,x,y,z,k,c){
 const q=sub(g,x,y,z);q.scale.setScalar(k);
 form(q,ceramic,0,0,0,[[.105,.007],[.157,.045],[.215,.154],[.227,.165],[.201,.155],[.156,.056],[.084,.027],[0,.027]],12);
 ring(q,c,0,.158,0,.224,.012,12);
}
function shop(g){
 shell(g,3.723,4.571,3.282,1.311,{shop:true,front:1.079,color:cream});
 const goods=[indigo,0xb48746,0x828b69,0xb54a32,0x4e7149,0xd2a96d,0x7e4b32];
 for(const s of both){
  const x=s*2.099;
  // Solid plank counters, integrated shelves and open central passage.
  b(g,cedar,x,.546,.002,2.475,.857,.753);
  for(let j=-4;j<=4;j++)b(g,j%2?cedar:oak,x+j*.266,.548,.391,.254,.695,.052);
  for(const h of [.255,.849])b(g,chestnut,x,h,.414,2.488,.106,.092);
  b(g,0xb17a45,x,.977,.018,2.582,.085,.911);
  for(const j of [-1,0,1])b(g,chestnut,x+1.181*j,1.767,-1.754,.086,1.869,.514);
  for(let j=0;j<4;j++)b(g,oak,x,.923+.477*j,-1.743,2.429,.055,.525);
  for(let row=0;row<3;row++)for(let j=0;j<8;j++){
   const xx=x+(j-3.5)*.279,yy=.954+.476*row,c=goods[(j+row*3+(s>0?0:2))%7];
   if(j===3||j===4)continue;
   if(s<0&&row===1){
    thermos(g,xx,yy,-1.66,.786,[wicker,green,villageRed][j%3]);
   }else if(row===0){
    for(let i=0;i<3;i++)b(g,goods[(i+j+2)%7],xx,yy+.049+i*.094,-1.675,.242,.085,.334);
   }else{
    b(g,c,xx,yy+.147,-1.673,.226,.284,.318);
    b(g,cream,xx,yy+.167,-1.506,.177,.087,.016);
    b(g,villageRed,xx,yy+.166,-1.492,.082,.032,.013);
   }
  }
  const column=s*3.548;
  lime(sub(g,column,0,0),.372,3.139,cream);
  b(g,green,column,1.396,.071,.291,2.562,.179);
  for(const dx of [s*3.186,s*.912]){
   b(g,darkGreen,dx,1.673,.738,.142,3.128,.149);
   b(g,plinth,dx,.143,.738,.19,.286,.204);
   beam(g,cedar,v(dx,2.764,.823),v(dx,3.154,1.002),.084);
  }
  const panel=sub(g,s*3.349,0,.048,s*.841);
  b(panel,green,0,1.389,0,.641,2.494,.098);
  frame(panel,darkGreen,0,1.382,.074,.563,2.432,.065);
  for(const y of [.729,1.977])frame(panel,0x587258,0,y,.089,.449,1.025,.041);
 }
 door(g,0,.129,-1.921,1.239);
 b(g,green,0,2.813,.799,7.467,.546,.161);
 b(g,darkGreen,0,3.083,.837,7.416,.107,.223);
 for(let j=0;j<4;j++)thermos(g,-2.725+.429*j,1.022,.177,1.11+(j%2)*.122,[wicker,green,villageRed,wicker][j]);
 for(let i=0;i<3;i++)basin(g,2.635,1.021+.089*i,.132,1.17,i%2?indigo:villageRed);
 for(let i=0;i<4;i++)cup(g,1.203+i*.269,1.026,.19,1.201,i%2?indigo:villageRed);
 for(let j=0;j<6;j++){
  const c=goods[j];
  b(g,c,1.695+.137*j,1.659,-1.399,.112,1.263,.167).rotation.z=.096;
  b(g,cream,1.695+.137*j,1.895,-1.297,.104,.103,.021);
 }
 for(const x of [-2.05,2.114]){
  limb(g,v(x,3.163,.274),v(x,2.08,.274),.009,.009,darkGreen,5);
  cyl(g,green,x,2.081,.274,.155,.094,10,.056);
  cyl(g,cream,x,2.013,.274,.058,.078,8,.049);
 }
 shopSign(g);
}
// Each tier of the thatch has a slightly different skirt. Fine tapered
// stalks end outside the core so the edges read as straw in the backlight.
function hayStack(g,x,z){
 const q=sub(g,x,0,z),p=painter(q,'RiceStraw');
 const colors=[0xa86b24,0xda9738,0xb6782d,0xd29b42,0xf0be61,0xc38231];
 function tier(y,bottom,top,h,k){
  function pos(a,t,off=0){
   const rad=(bottom+(top-bottom)*t)*(1+.047*sin(a*5+k)+.033*cos(a*9-3*t))+.041*sin(PI*t)+off;
   return v(rad*cos(a)+.025*t,max(.005,y+h*t+.087*sin(a*6+2*k)*(1-t)),rad*sin(a));
  }
  p.grid(60,4,(u,t,i)=>[pos(tau*u,t),C(colors[(i*5+k)%6]).multiplyScalar(.63+.325*sin(t*PI))]);
  for(let i=0;i<179;i++){
   const a=i*2.3992,w=.021+.011*cos(i*6.452),tone=colors[(i*7+k)%6];
   const tip=pos(a,-.083,.066);tip.y-=.132*(.51+.49*sin(i*31.521));tip.y=max(.009,tip.y);
   const index=p.point(tip,C(tone).multiplyScalar(.708));
   p.point(pos(a-w,.415,.032),tone);p.point(pos(a+w,.415,.036),tone);
   p.point(pos(a+.012,.936,.019),C(tone).multiplyScalar(.844));
   p.I.push(index,index+1,index+2,index+1,index+3,index+2);
  }
 }
 tier(.026,.917,.86,1.142,0);tier(.842,.994,.773,.859,1);
 tier(1.389,.924,.537,.779,2);tier(1.935,.703,.125,.799,3);
 p.end();
 for(let i=0;i<2;i++)ring(q,0x87602f,0,2.57+.038*i,0,.293-.038*i,.017,22);
 cyl(q,straw,0,.198,0,.912,.394,12,.91);
 cyl(q,bamboo,0,2.756,0,.107,.161,9,.031);
}
function riceArea(g){
 const q=sub(g,-.514,0,2.071,-.104),p=painter(q,'RakedGrain');
 const pt=(u,t,off=0)=>{
  const a=u*2-1,z=t*2-1;
  const h=(.034+.109*(1-a**8)*(1-z**8)+.017*cos(u*71+.37*sin(t*5))+.006*sin(t*29+u*43));
  return v(a*1.513*(1-.078*z**8),h+off,z*.918*(1-.097*a**8));
 };
 b(q,wicker,0,.013,0,3.16,.026,1.923);
 for(const s of both){
  b(q,chestnut,0,.024,s*.969,3.219,.044,.044);
  b(q,chestnut,s*1.59,.024,0,.038,.044,1.977);
 }
 p.grid(72,15,(u,t)=>[pt(u,t),C(0xd49831).lerp(C(husk),.39+.22*sin(2*u+5*t)+.121*cos(u*72))]);
 for(let i=0;i<642;i++){
  const u=(.5+i*.61803399)%1,t=(i*.42864261+.74)%1,pos=pt(u,t,.006);
  const dx=.015*cos(i*31.82),dz=.017*sin(i*31.82);
  const c=[grain,husk,0xb37422,cream,0xecbd50][i%5];
  const k=p.point(pos.clone().add(v(dx,0,dz)),c);
  p.point(pos.clone().add(v(-dz*.36,.007,dx*.36)),c);
  p.point(pos.clone().add(v(-dx,0,-dz)),c);
  p.point(pos.clone().add(v(dz*.42,0,-dx*.42)),grain);
  p.I.push(k,k+1,k+2,k,k+2,k+3);
 }
 p.end();
}
function tray(g,x,y,z,r,tilt,fill){
 const q=sub(g,x,y,z,.172);q.rotation.x=tilt;
 const p=painter(q,'WinnowingTray');
 cyl(q,0xb67b35,0,.006,0,r*.928,.017,24);
 form(q,wicker,0,0,0,[[r*.931,.009],[r*.985,.053],[r,.139]],28);
 for(let i=-12;i<=12;i++){
  const a=r*.069*i,d=sqrt((r*.916)**2-a*a);
  for(const side of both){
   p.grid(1,18,(u,t,j,k)=>{
    const l=(2*t-1)*d,s=a+.019*(2*u-1),h=.022+side*.003*cos(19*t+PI*i);
    return [v(side===1?s:l,h,side===1?l:s),k%2?0xe0b569:0xd19b50];
   });
  }
 }
 ring(q,oak,0,.051,0,r*.982,.019,26);ring(q,wicker,0,.139,0,r,.019,30);
 for(let i=0;i<30;i++){
  const a=i*tau/30;
  limb(q,v(r*.968*cos(a),.049,r*.968*sin(a)),v(r*cos(a),.146,r*sin(a)),.009,.012,0x82562c,4);
 }
 if(fill){
  p.grid(24,5,(u,t)=>[v(.89*r*t*cos(tau*u),.187-.077*t*t,.89*r*t*sin(tau*u)),C(grain).multiplyScalar(.92+.12*sin(43*u+t))]);
  for(let i=0;i<137;i++){
   const a=2.4123*i,s=sqrt((i+.5)/137),o=v(r*.892*s*cos(a),.191-.077*s*s,r*.892*s*sin(a));
   const k=p.point(o.clone().add(v(-.021,0,0)),0xb47227);
   p.point(o.clone().add(v(-.002,.014,-.015)),husk);p.point(o.clone().add(v(.016,.011,.008)),straw);
   p.I.push(k,k+1,k+2);
  }
 }
 p.end();
}
function maize(g,x,y,z,i){
 const q=sub(g,x,y,z);q.rotation.z=.17*sin(i*2.431);
 const p=painter(q,'Corn');
 // Narrow glints along each row distinguish the dried kernels at grazing light.
 p.grid(16,18,(u,t,k,j)=>{
  const a=tau*u,r=(.053+.027*sin(t*PI)-.024*t)*(.98+.068*cos(k*PI)+.038*cos(j*PI));
  const col=C(i%3===0?0xd58314:0xf3a71f).lerp(C(0xffda63),.18+.15*cos(j*PI)+.11*cos(i*7.11+k*PI));
  return [v(r*cos(a),-.306*t,r*sin(a)),col];
 });
 for(let j=0;j<5;j++){
  const a=j*2.31+i;
  p.grid(1,3,(u,t)=>[v((.02+.055*sin(t*PI))*cos(a)+.049*(u-.5)*sin(a),-.028+t*.221,(.036+.031*sin(PI*t))*sin(a)-.042*(u-.5)*cos(a)),j%2?0xd4ad63:0xf5d28d]);
 }
 p.end();
}
function tools(g){
 const q=sub(g,-1.672,.072,1.886,-.243);
 q.rotation.x=-.329;q.rotation.z=-.236;
 bambooPole(q,v(0,0,0),v(0,1.834,0),.029);
 b(q,chestnut,0,.107,0,.708,.067,.076);
 for(let i=-4;i<=4;i++)b(q,oak,.075*i,.066,.066,.026,.033,.176).rotation.x=.346;
 for(const s of both)beam(q,cedar,v(0,.443,0),v(.244*s,.114,0),.026);
 const stool=sub(g,3.094,.016,2.472,.238);
 stool.rotation.z=.512;stool.rotation.x=-.246;
 bambooPole(stool,v(0,0,0),v(0,1.66,0),.032);
 b(stool,grey,0,.081,.106,.205,.055,.314).rotation.x=.201;
 b(stool,bark,0,.114,0,.117,.121,.142);
}
function yard(g){
 hayStack(g,-2.518,1.32);
 riceArea(g);tools(g);
 for(const x of [-1.139,1.371]){
  bambooPole(g,v(x-.146,.0054,.251),v(x+.128,2.168,.379),.041);
  bambooPole(g,v(x+.045,.0082,.796),v(x,2.136,.328),.038);
 }
 bambooPole(g,v(-1.413,1.824,.381),v(1.622,1.824,.381),.038);
 for(let i=0;i<6;i++){
  const x=-.972+.41*i;
  for(let k=0;k<3;k++){
   const y=1.637-k*.236,z=.455+.038*cos(i+k);
   maize(g,x+(k%2?.092:-.037),y,z,i*7+k);
   limb(g,v(x,1.826,.398),v(x+(k%2?.092:-.037),y+.166,z),.009,.009,bark,5);
  }
 }
 tray(g,2.598,.782,.787,.772,1.107,false);
 for(const [x,z,r,y] of [[1.556,1.498,.594,.692],[2.509,2.463,.538,.412]]){
  for(let i=0;i<3;i++){
   const a=tau*i/3;
   limb(g,v(x+.699*r*cos(a),y>.6?.0061:.0091,z+.699*r*sin(a)),v(x+.467*r*cos(a),y,z+.467*r*sin(a)),.031,.036,cedar,7);
  }
  ring(g,bark,x,y-.023,z,.496*r,.032);
  tray(g,x,y,z,r,.016,true);
 }
 for(let row=0;row<4;row++)for(let i=0;i<4-row;i++){
  const x=3.31+(i-(3-row)*.5)*.131,y=.068+row*.118,z=1.841+.084*sin(3*i+row),xo=x+.014*sin(i);
  limb(g,v(x,y,.861),v(xo,y,z),.067,.066,(i+row)%2?bark:cedar,8);
  cyl(g,bamboo,xo,y,z,.055,.016,8).rotation.x=PI/2;
 }
 squash(g,.711,.0146,.695,.231,0xe38221);squash(g,.246,.0125,.645,.197,0x8a7835);
}
export function buildCoopVillage(){
 const root=new T.Group();root.name='CoopVillage';
 house(part(root,'FarmHouse'),false);
 house(part(root,'LoftHouse'),true);
 shop(part(root,'SupplyShop'));
 yard(part(root,'HarvestYard'));
 return root;
}
