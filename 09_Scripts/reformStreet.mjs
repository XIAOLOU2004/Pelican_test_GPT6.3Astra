/**
 * 1993–95 · 湖滨新色。名称为美术设定，临街店面、住宅和工地可独立摆放。
 * https://hznews.hangzhou.com.cn/chengshi/content/2019-01/08/content_7128954_0.htm
 * https://zjnews.zjol.com.cn/zjnews/hznews/202008/t20200817_12226548.shtml
 * https://hznews.hangzhou.com.cn/wghz/content/2018-09/03/content_7061675.htm
 */
import * as T from '../vendor/three.module.js';
import {v,tau,part,painter,put,limb,box} from './shapes.mjs';
const {PI,sin,cos,abs,sqrt,atan2}=Math,C=x=>new T.Color(x),both=[-1,1];
const navy=0x162843,ink=0x142229,coal=0x273238,metal=0x53656a,silver=0xa5b1b0,
 fog=0xc9d3cc,white=0xfff3d8,cream=0xf7e2ae,sand=0xdbbb87,ochre=0xdb8537,
 scarlet=0xc32f1c,red=0xe34425,claret=0x84232b,rose=0xcf4671,sky=0x4cbccf,
 teal=0x087979,blue=0x175977,sea=0x3b9d93,lemon=0xffde67,yellow=0xffb821,
 concrete=0x9b988c,stone=0xc1b7a5,tile=0xd8cfbd;
const colors=[red,yellow,sky,rose,white,sea,cream,blue];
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

// 招牌均为网格笔画，随店面一同导出 GLB。
const water='1 2 3.4 3.7/1 6 3 7.3/1 14 3.5 10';
const words={
 湖:water+'/4 4.7 9.3 4.7/6.6 1 6.6 8/4.8 13.4 4.8 8 8.1 8 8.1 12.5 4.8 12.5/8.1 12.4 8.1 13.3/8.8 15 10 12.1 10.5 8.5 10.5 1.75 14.5 1.75 14.5 14.7 12.8 14.5/10.5 5.7 14.5 5.7/10.5 9.5 14.5 9.5',
 春:'2.6 2.6 13.6 2.6/3 4.83 13.08 4.83/1 7.04 15 7.04/7.85 1 7.17 4.72 5.83 7.3 3.4 9.75 .74 11.6/10.12 7.2 12.71 9.66 15.2 10.92/4.68 14.96 4.68 9.45 11.48 9.45 11.48 14.96/4.68 11.74 11.48 11.74/4.68 14.21 11.48 14.21',
 江:water+'/5.67 3.13 14.09 3.13/9.68 3.13 9.68 13.16/4.39 13.16 15.05 13.16',
 西:'1 2 15 2/1.8 14.8 1.8 5.5 14.2 5.5 14.2 14.8/2 13.8 14 13.8/6.2 2 6.2 7 5.6 9.4 3.5 11.2/9.9 2 9.9 9.9 10.5 10.6 13 10.6',
 照:'1.7 11.3 1.7 1.8 6 1.8 6 10.6 1.7 10.6/1.7 6 6 6/7.7 1.8 14.6 1.8 14.1 5.5 12.2 5.5/10.7 2 9.9 4.3 7.6 6/8.2 7.4 14.1 7.4 14.1 10.8 8.2 10.8 8.2 7.4/3 12.3 1.4 14.9/6 12.6 6.6 14.8/9.6 12.6 10.5 14.7/13.5 12.2 15 14.6',
 相:'1 4.8 7 4.8/4.3 1 4.3 15/4.3 5 2.7 8.9 .7 11.6/4.4 6.4 7.1 9.2/8.5 14.8 8.5 2 14.3 2 14.3 14.8/8.5 6 14.3 6/8.5 9.9 14.3 9.9/8.5 13.9 14.3 13.9',
 馆:'3.1 1 2.2 3.9 .8 6/2.5 3.8 5.9 3.8 5 6/3.1 6.1 3.1 14.4 5.8 12.5/10 1 11.1 2.6/7 5.5 7 3.1 14.9 3.1 14.7 5.4/8.1 14.9 8.1 5.6 13.4 5.6 13.4 8.6 8.1 8.6/8.1 10.9 14.1 10.9 14.1 14.9/8.1 14.1 14.1 14.1',
 音:'7.4 .9 8.5 2.6/2.6 3 13.5 3/4.5 3.9 5.6 6.1/11.8 3.9 10.6 6.1/1 6.7 15 6.7/3.5 15 3.5 8.8 12.5 8.8 12.5 15/3.5 11.5 12.5 11.5/3.5 14.1 12.5 14.1',
 像:'4.3 1 3 4.3 .7 7.2/3.1 4.4 3.1 15/8.1 1 6.9 2.9 4.9 4.9/7.3 2.1 12.6 2.1 10.6 4.4/6.6 4.6 14.4 4.6 14.4 7.2 6.6 7.2 6.6 4.6/10.6 4.6 10.6 7.2 8.9 8.5 5.3 9.9/9.3 8.4 10.9 10.5 11.2 13.6 10.5 14.8 8.6 14.8/10 9.7 7.6 11.2 5.3 12.1/10.8 11.5 8.2 13.2 5.4 14.4/14.6 8.6 11.7 10.6/11.8 10.4 13.4 12.8 15.2 14',
 店:'7.9 1 9 2.9/1 14.8 2.5 11.3 2.9 3.2 14.9 3.2/9 4.2 9 9.1/9 6.7 14.2 6.7/5.6 14.8 5.6 9.3 13.4 9.3 13.4 14.8/5.6 14 13.4 14',
 百:'1 1.9 15 1.9/8 1.9 7 5/3 15 3 5.2 13 5.2 13 15/3 9.7 13 9.7/3 14 13 14',
 货:'6 1 4.2 3.1 .9 5.1/4.2 3.1 4.2 6.9/8.8 1 8.8 5.4 9.5 6.1 14 6.1 14.9 4.2/13.7 1.8 9 3.9/3.5 12.7 3.5 8 12.6 8 12.6 12.4/8 9.4 7.9 11.6 6.2 13.4 1.6 14.9/9.2 12.4 14.6 14.7',
 商:'7.3 1 8.3 2.6/1 3 15 3/4.6 3.9 5.6 5.5/11.5 3.9 10.5 5.5/2 15 2 6 14 6 14 14.7 12.3 14.7/6.1 6.7 3.7 8.8/9.7 6.7 12.4 8.8/5.7 9.4 10.4 9.4 10.4 12.6 5.7 12.6 5.7 9.4',
 场:'1 5.6 5.8 5.6/3.4 1.2 3.4 12.5/.9 13.6 6 11.5/6.8 2 13.5 2 7.2 6.7 14.6 6.7 14 14.4 11.6 14.4/9.3 7.1 8 9.5 6.3 10.5/12.1 7 11 10.2 8.7 13.1 6.2 14.6'
};
function letters(g,text,x,y,z,size,step,color,shade,vertical=false){
 const p=surface(g,'ShopLettering');
 for(let j=0;j<text.length;j++){
  const ch=words[text[j]],a=(j-(text.length-1)/2)*step,m=size/16;
  const w=(ch.length>250?1.09:ch.length>158?1.28:1.48)*m;
  for(const path of ch.split('/')){
   const xy=path.split(' ').map(Number);
   for(const k of [1,0]){
    const pt=i=>[x+(vertical?0:a)+(xy[i]-8+.57*k)*m,y+(vertical?-a:0)+(8-xy[i+1]-.63*k)*m];
    for(let i=2;i<xy.length;i+=2)p.stroke(pt(i-2),pt(i),w*(k?1.34:1),k?shade:color,z-k*.018);
   }
  }
 }
 p.end();
}
function strut(g,c,a,b,t){limb(g,v(...a),v(...b),t,t,c,5)}
function window(g,x,y,w,h,idx,detail=true){
 const q=partAt(g,x,y,.034),p=painter(q,'SkyGlass');
 b(q,metal,0,0,0,w+.075,h+.078,.11);
 const hue=[0x55838b,0x627f87,0xbaa982,0x406471,0x749a9c][idx%5];
 p.grid(2,4,(u,t)=>[v((u-.5)*w,(t-.5)*h,.064),C(hue).lerp(C(ink),.07+.72*t**3+.09*u)]);
 p.end();
 b(q,fog,0,.003,.099,.058,h,.052);
 if(detail){
  frame(q,fog,0,0,.093,w,h,.052);
  b(q,fog,0,h*.283,.096,w,.048,.054);
  b(q,tile,0,-h/2-.068,.079,w+.319,.135,.267);
  for(let k=0;k<2;k++)bar(q,0x95aead,-.43*w+.08*k,-.211*h,-.196*w+.08*k,.216*h,.071,k?.025:.056,.009);
 }
}
function air(g,x,y){
 const q=partAt(g,x,y,.293);
 b(q,stone,0,0,0,.916,.58,.39);b(q,white,0,0,.197,.871,.522,.025);
 disc(q,metal,.144,0,.218,.225,.016,18);
 for(let i=-5;i<=5;i++)b(q,fog,.144,i*.037,.241,2*sqrt(.222**2-(i*.037)**2),.018,.017);
 disc(q,silver,.144,0,.259,.073,.024,10);
 b(q,red,-.255,.121,.219,.184,.052,.016);
 for(const s of both){
  b(q,metal,.36*s,-.327,-.054,.046,.046,.503);
  b(q,metal,.36*s,-.46,-.228,.046,.35,.043);
 }
}
function balcony(g,x,y,w,col){
 const q=partAt(g,x,y);
 b(q,concrete,0,0,.566,w,.183,1.174);
 b(q,col,0,.277,1.058,w,.45,.153);
 for(const s of both)b(q,col,s*(w/2-.082),.277,.517,.154,.45,1.111);
 b(q,metal,0,.961,1.085,w,.072,.071);
 for(let i=0;i<=12;i++)b(q,silver,w*.97*(i/12-.5),.736,1.082,.031,.455,.042);
 for(const s of both){
  b(q,metal,s*(w/2-.044),.961,.553,.078,.072,1.103);
  for(let j=0;j<4;j++)b(q,silver,s*(w/2-.044),.736,j*.233+.123,.036,.448,.036);
 }
}
function awning(g,w,photo){
 const p=painter(g,'StripedCanvas'),h=2.96,n=19;
 const shade=photo?[red,yellow,red,cream]:[teal,sea,teal,white],z0=.23;
 const pt=(x,t)=>v(x,h-.551*(1-cos(t*PI*.482)),z0+1.77*sin(t*PI*.482));
 for(let j=0;j<n;j++){
  const col=shade[j%4],a=u=>w*((j+u)/n-.5);
  p.grid(1,9,(u,t)=>[pt(a(u),t),C(col).multiplyScalar(.87+.17*sin(PI*t))]);
  p.grid(6,1,(u,t)=>[pt(a(u),1).add(v(0,-t*(.166+.076*sin(PI*u)),.004*t)),col]);
 }
 p.end();
 for(const s of both){
  const x=s*(w/2-.038);
  strut(g,metal,[x,2.2,.202],[x,2.381,2.029],.026);
  strut(g,metal,[x,2.91,.17],[x,2.386,2.022],.023);
 }
}

function camera(g,x,y,z,k){
 const q=partAt(g,x,y,z);q.scale.setScalar(k);
 b(q,ink,0,0,0,.78,.46,.17);b(q,silver,0,.188,.005,.784,.113,.176);
 b(q,metal,0,.263,.005,.305,.099,.163);b(q,ink,.002,.254,.103,.191,.073,.063);
 for(const [a,c,r] of [[.11,ink,.225],[.155,silver,.195],[.193,coal,.182],[.227,blue,.125]])
  disc(q,c,0,-.012,a,r,.049,18);
 disc(q,white,-.052,.043,.262,.038,.015,9);b(q,red,.298,.108,.108,.051,.048,.035);
}
function cassette(g,x,y,z,k,c){
 const q=partAt(g,x,y,z);q.scale.setScalar(k);
 b(q,coal,0,0,0,.852,.53,.075);b(q,c,0,.041,.048,.744,.34,.027);
 b(q,cream,0,.159,.074,.732,.091,.029);
 b(q,ink,0,-.012,.079,.581,.169,.041);
 b(q,metal,0,-.189,.046,.575,.092,.033);
 for(const s of both){
  disc(q,fog,s*.183,-.012,.103,.069,.023,12);
  disc(q,ink,s*.183,-.012,.116,.034,.017,7);
 }
 return q;
}
function stereo(g,x,y,z,k){
 const q=partAt(g,x,y,z);q.scale.setScalar(k);
 b(q,metal,0,0,0,1.558,.724,.296);b(q,coal,0,-.073,.151,1.534,.563,.022);
 frame(q,ink,0,.304,0,1.251,.629,.051);
 for(const s of both)for(const [r,c,d] of [[.246,ink,.187],[.215,silver,.204],[.199,metal,.222],[.145,coal,.24],[.083,silver,.258]])
  disc(q,c,s*.491,-.067,d,r,.022,16);
 cassette(q,0,-.042,.185,.501,red);
 b(q,ink,-.139,.261,.168,1.128,.138,.054);
 b(q,cream,-.172,.271,.201,.948,.017,.009);
 for(let i=0;i<20;i++)b(q,i===13?red:fog,-.66+i*.052,.251,.208,.013,i===13?.131:.043,.017);
 for(let i=0;i<6;i++)b(q,i===4?red:metal,-.174+i*.068,-.249,.204,.055,.067,.049);
 disc(q,silver,.612,.265,.182,.077,.036,10);
 bar(q,silver,.701,.32,1.106,.836,.009,.018);
}
function poster(g,x,y,z,w,k,i){
 const q=partAt(g,x,y,z);q.scale.setScalar(w);
 b(q,white,0,0,0,1,1.369,.044);
 b(q,[0xe39559,0x87bccc,0x366c89,claret,teal,navy][i],0,.069,.037,.897,1.095,.045);
 const p=surface(q);
 if(k===0){
  disc(q,i?cream:lemon,.183,.347,.071,.141,.017,16);
  for(let j=0;j<3;j++){
   const a=.14-j*.207;
   for(let l=0;l<5;l++){
    const u=n=>[n*.179-.447,a+.116*sin(4.27*n+2*j+i)];
    p.poly([u(l),u(l+1),[u(l+1)[0],-.474],[u(l)[0],-.474]],[sea,blue,navy][j],.088+.019*j);
   }
  }
  const a=-.136+i*.017;
  if(i===1){
   for(const s of both){
    const x=.141*s;
    p.poly([[x-.126,-.061],[x+.126,-.061],[x+.093,-.121],[x-.093,-.121]],ink,.16);
    p.poly([[x-.051,.257],[x-.051,-.047],[x+.106,-.047]],cream,.165);
    p.stroke([x-.051,-.047],[x-.051,.284],.017,ink,.172);
   }
  }else if(i===2){
   for(let t=0;t<8;t++){
    const pt=n=>[(n-4)*.105,.07-.25*((n-4)/4)**2];
    p.stroke(pt(t),pt(t+1),.052,cream,.179);
    const [x,y]=pt(t);p.stroke([x,y],[x,y+.06],.018,cream,.183);
   }
  }else{
  b(q,ink,a,-.002,.149,.061,.639,.021);
  for(let j=0;j<6;j++)b(q,ink,a,.207-.091*j,.148,.127+j*.019,.033,.023);
  }
 }else if(k===1){
  disc(q,ink,.009,.104,.092,.401,.033,24);disc(q,i===4?rose:yellow,.009,.104,.12,.155,.033);
  for(let j=0;j<9;j++)p.stroke([-.358+.09*j,-.383],[-.358+.09*j,-.225+.081*sin(2*j)],.062,colors[j%8],.149);
  if(i===4){
   bar(q,cream,.067,.296,.067,-.073,.161,.061);bar(q,cream,.067,.292,.238,.22,.161,.061);
   disc(q,cream,-.033,-.062,.162,.104,.022,10);
  }else cassette(q,-.124,-.112,.123,.649,i===3?sky:lemon).rotation.z=i===3?-.227:.199;
 }else{
  for(let j=0;j<5;j++)p.stroke([-.374,.48-j*.19],[-.062,.48-j*.19],.096,colors[j],.084);
  if(i===3)camera(q,.037,.046,.114,.858);else if(i===5)cassette(q,.038,.05,.107,.864,yellow).rotation.z=.372;else{
  disc(q,white,.085,.051,.088,.306,.044,20);disc(q,ink,.085,.051,.12,.252,.036);
  bar(q,white,.085,.051,.197,.208,.148,.021);bar(q,white,.085,.051,.003,.128,.149,.021);
  }
 }
 p.stroke([-.411,-.56],[.294,-.56],.045,ink,.046);p.stroke([-.411,-.606],[.099,-.606],.021,red,.046);p.end();
}
function display(g,w,k){
 const q=partAt(g,0,0,0),a=w*.5-1.247,u=a*.5+1.035;
 b(q,ink,0,1.445,.032,2.276,2.873,.095);
 b(q,metal,0,.088,.537,w,.176,1.324);
 b(q,stone,0,.045,1.407,2.589,.09,.524);
 for(const s of both){
  const x=s*u;
  b(q,coal,x,1.521,.022,a,2.804,.15);
  b(q,metal,x,.322,.37,a,.414,.787);
  b(q,silver,x,.532,.374,a,.076,.819);
  frame(q,silver,x,1.665,.632,a,2.316,.068);
  b(q,metal,x,2.351,.632,a,.061,.077);
  for(let n=0;n<3;n++){
   poster(q,x+(n-1)*a*.301,1.811,.128,a*.255,k,k===0?n:n+3);
   if(k===0)camera(q,x+(n-1)*a*.283,.795,.493,n===1?.769:.605);
   if(k===2){
    b(q,colors[(n+(s===1?2:0))%8],x+(n-1)*.837,.87,.381,.704,.541,.405);
    b(q,cream,x+(n-1)*.837,.874,.599,.717,.117,.025);
   }
  }
  if(k===1){
   stereo(q,x,.911,.377,.791);
   for(let i=0;i<3;i++)cassette(q,x+s*.87,.69+i*.203,.567,.334,colors[i]);
  }
  b(q,metal,s*(w/2-.112),1.553,.39,.224,3.093,.828);
  const d=partAt(q,s*1.019,.17,.611,s*(s===1?.071:.581));
  b(d,0x304750,-s*.511,1.24,0,.995,2.476,.052);
  frame(d,silver,-s*.511,1.24,.015,.981,2.459,.066);
  b(d,silver,-s*.511,1.853,.022,.963,.068,.076);
  b(d,cream,-s*.844,1.083,.096,.048,.396,.066);
  b(d,red,-s*.511,1.39,.066,.923,.038,.018);
  bar(d,0x617981,-s*.296,.294,-s*.645,.959,.042,.062,.009);
  b(q,silver,x,k===1?1.29:1.107,.636,a,.034,.048);
 }
}
function frontage(g,w,k){
 const h=[6.712,6.203,12.784][k],c=[0xe9cba1,0xd4d7c4,tile][k],accent=[scarlet,teal,claret][k];
 b(g,c,0,h/2,-3,w,h,6);b(g,concrete,0,h,-3,w+.107,.183,6.33);
 b(g,white,0,h+.128,-3,w+.185,.099,6.38);
 for(const s of both){
  const q=partAt(g,s*w/2,0,-3,s*PI/2);
  for(let j=0;j<(k===2?4:2);j++){
   const y=j?5.166+(j-1)*2.825:1.821;
   for(const x of [-1.521,1.433])window(q,x,y,1.507,1.384,j+2,false);
   b(q,stone,0,y-1.095,.012,6.085,.117,.161);
  }
 }
 display(g,w,k);sidewalk(g,w,k);
 for(let j=0;j<(k===2?3:1);j++){
  const y=[5.32,5.079,5.446][k]+j*2.837,n=k===2?4:3;
  b(g,white,0,y-.927,.099,w,.179,.412);
  for(let i=0;i<n;i++)window(g,(i-(n-1)/2)*w/n,y,w/n-.504,k===2?1.788:1.348,i+j*3);
  if(k===2){
   b(g,sea,0,y+1.117,.052,w,.298,.23);
   balcony(g,1.77*(j%2?-1:1),y-1.012,4.294,0x89ada7);
   air(g,j%2?3.737:-3.711,y-.447);
  }
 }
 if(k!==2)air(g,k===0?2.848:-2.746,4.586);
 if(k===1)balcony(g,.097,4.093,2.518,sea);
 const z=k===2?1.721:.796,y=k===2?3.547:3.511;
 b(g,metal,0,3.036,z/2,w,.232,z);
 for(const s of both){
  const x=s*(w/2-.558);
  for(const h of [3.686,3.968])b(g,metal,x,h,z/2,.074,.072,z);
  strut(g,metal,[x,3.31,.064],[x,3.89,z-.071],.041);
 }
 b(g,accent,0,y,z,w,1.129,.242);
 b(g,[yellow,blue,scarlet][k],0,y,z+.136,w-.102,1.014,.057);
 frame(g,white,0,y,z+.177,w-.068,1.082,.041);
 const title=['西湖照相馆','春江音像店','西湖百货商场'][k];
 const p=k===2?0:.471;
 letters(g,title,p,y+.026,z+.224,k===2?.884:.805,k===2?1.438:1.058,k===0?claret:white,k===0?cream:navy);
 if(k!==2){
  awning(g,w-.271,k===0);
  if(k===0){
   camera(g,-2.804,y,z+.203,1.117);
   for(const s of both){
    b(g,coal,0,y+s*.472,z+.191,w-.108,.089,.021);
    for(let n=0;n<46;n++)b(g,cream,(n-22.5)*.158,y+s*.472,z+.211,.084,.052,.019);
   }
  }else cassette(g,-2.679,y,z+.236,1.263,yellow).rotation.z=.152;
 }else{
  for(const s of both){
   b(g,tile,s*4.593,1.53,1.602,.301,3.06,.339);
   if(s===1)for(let i=0;i<3;i++)b(g,[red,lemon,sky][i],0,2.726+i*.075,1.798,w,.068,.084);
  }
  const q=partAt(g,-4.167,7.083,1.117);
  b(q,navy,0,0,0,1.207,5.611,.627);frame(q,lemon,0,0,.328,1.11,5.491,.057);
  letters(q,'百货商场',0,0,.37,.956,1.292,white,rose,true);
  for(const s of both)b(q,metal,0,s*2.176,-.641,.203,.179,.869);
 }
}


function sidewalk(g,w,k){
 // A folding sample board, a waist-high music rack and department store display.
 const q=partAt(g,k===0?-2.67:k===1?2.459:3.194,.003,1.575,k===0?.284:-.196);
 if(k===0||k===2){
  for(const s of both){
   const p=partAt(q,0,.013,.31*s);
   p.rotation.x=-.214*s;
   for(const t of both)b(p,coal,.494*t,.698,0,.061,1.396,.062);
   b(p,k===0?red:blue,0,.787,0,.941,1.206,.069);
   if(s===1){
    poster(p,0,.773,.061,.757,k,k===0?2:4);
    b(p,cream,0,.215,.051,.705,.046,.033);
   }
  }
  b(q,silver,0,1.423,0,1.163,.065,.094);
  for(const t of both)b(q,metal,.498*t,.479,.009,.035,.035,.446);
 }else{
  b(q,metal,0,.054,0,1.281,.098,.461);
  b(q,teal,0,.818,-.148,1.284,1.461,.119);
  for(const s of both)b(q,fog,s*.624,.819,.011,.058,1.561,.358);
  for(let j=0;j<4;j++){
   const y=.213+j*.318;
   b(q,metal,0,y,.033,1.241,.065,.385);
   for(let i=0;i<6;i++){
    const a=partAt(q,(i-2.5)*.198,y+.152,.027);
    a.rotation.x=-.328;
    const c=colors[(3*i+5*j)%8];
    b(a,ink,0,0,0,.182,.253,.047);
    b(a,c,0,0,.031,.163,.224,.017);
    b(a,i%2?navy:white,0,.073,.054,.157,.029,.023);
    disc(a,ink,0,-.023,.056,.062,.015,9);
    disc(a,cream,0,-.023,.068,.023,.009,8);
   }
   b(q,silver,0,y+.062,.217,1.221,.037,.033);
  }
  cassette(q,0,1.542,.003,.632,red);
 }
 // Horizontal joints of the tiled facings, drainpipes, decorative cornice.
 for(const s of both){
  const x=s*(w/2-.116),h=[6.7,6.18,12.79][k];
  b(g,[ochre,sea,red][k],x,1.624,.822,.231,2.922,.044);
  for(let j=0;j<10;j++)b(g,stone,x,.336+.282*j,.849,.235,.014,.021);
  rod(g,stone,x,h*.5,.148,.066,h,8);
  for(let j=0;j<h;j++)rod(g,silver,x,j+.116,.148,.084,.055,8);
  const r=partAt(g,s*w/2,0,-3,s*PI/2);
  for(let j=1;j<h*2;j++)b(r,concrete,0,j*.487,.003,5.986,.008,.007);
  b(g,concrete,x,.239,.473,.302,.227,.964);
 }
 // Small planters on the windowsills.
 for(const i of [0,1,2]){
  const x=k===1?1.989+i*.323:-3.063+i*.334;
  const y=k===1?4.328:k===0?4.603:4.51;
  rod(g,i===1?scarlet:ochre,x,y+.103,.141,.073,.21,8,.126);
  rod(g,i===1?claret:0xac6336,x,y+.198,.141,.14,.056,8);
  for(let n=0;n<8;n++){
   const a=tau*n/8,r=.094+.032*cos(i+4*n),d=.283+.108*sin(n*3.47+i);
   const p=painter(g,'WindowPlants');
   p.grid(2,4,(u,t)=>[v(x+r*t*cos(a)+.087*(u-.5)*sin(a)*sin(PI*t),y+.194+d*t*(1.43-.615*t)+.026*sin(u*PI),
    .15+r*t*sin(a)+.087*(u-.5)*cos(a)*sin(PI*t)),t<.5?0x336742:0x83a445]);
   p.end();
  }
 }
}

function skyline(g,hotel){
 const w=hotel?16:15,d=hotel?11:9,h=hotel?29.463:17.427,n=hotel?9:6;
 b(g,hotel?tile:0xbd977e,0,h/2,-d/2,w,h,d);
 b(g,stone,0,h,-d/2,w+.301,.237,d+.325);
 b(g,hotel?tile:concrete,hotel?0:-3.465,h+.817,-d/2,hotel?9:3.711,1.514,d-.927);
 if(hotel){
  b(g,blue,0,h+1.723,-d/2,9.534,.396,d-.862);
  b(g,white,0,h+2.043,-d/2,9.757,.299,d-.675);
 }
 for(const s of both){
  for(const front of [true,false]){
   const q=front?partAt(g,0,0,s===1?0:-d,s===1?0:PI):partAt(g,s*w/2,0,-d/2,s*PI/2);
   const span=front?w:d;
   for(let j=0;j<n;j++){
    const y=(j+.5)*h/n;
    b(q,hotel?white:tile,0,Math.max(.113,y-h/n*.473),.094,span+.223,.226,.374);
    if(hotel){
     b(q,blue,0,y,.026,span-.609,1.948,.09);
     const count=front?11:7;
     for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*(span-.582)/count;
      b(q,[0x34606a,0x447a85,0x527a86,0x58828a][(7*i+3*j)%4],x,y,.086,(span-.741)/count-.063,1.782,.065);
      b(q,fog,x,y,.134,.067,1.916,.041);
     }
    }else{
     const count=front?7:4;
     for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*span/count;
      b(q,[0x586069,0x486266,0x546573,0x76756b][(i+7*j)%4],x,y,.046,1.275,1.386,.124);
      b(q,fog,x,y,.141,.077,1.428,.088);
      b(q,tile,x,y-.729,.093,1.519,.117,.256);
      if(front&&i%3===0){
       b(q,concrete,x,y-1.221,.548,1.968,.127,1.114);
       b(q,tile,x,y-.842,1.014,1.96,.691,.148);
       for(const sign of both)b(q,stone,x+.907*sign,y-.852,.501,.155,.705,1.029);
       if((j+2*i)%3!==0)for(let f=0;f<3;f++)b(q,colors[(i+f+j)%8],x+.49*(f-1),y-.027,.732,.424,.812,.051);
      }
     }
    }
   }
   for(const k of both)b(q,hotel?white:tile,k*(span/2-.212),h/2,.117,.362,h,.347);
  }
 }
 if(hotel){
  b(g,0x276170,0,h/2,.428,3.321,h,.967);
  for(const k of [-1,0,1])b(g,white,k*1.607,h/2,.91,.153,h,.178);
  for(let j=0;j<=9;j++)b(g,silver,0,.17+j*h/9,.94,3.278,.113,.137);
  b(g,white,0,3.578,1.082,w+.256,.393,3.817);
 }
}
function construction(g){
 const post=0x938575,slab=0xc3b5a0,mesh=0x487869;
 for(let j=0;j<8;j++){
  const y=j*2.726;
  b(g,slab,0,y+.117,-5.5,15,.234,11);
  for(let i=0;i<=5;i++)for(let k=0;k<4;k++){
   const x=(i-2.5)*2.902,z=-.276-k*3.489;
   b(g,post,x,y+1.378,z,.397,2.755,.414);
   if(j===7)for(const s of both)b(g,coal,x+.126*s,y+3.013,z,.045,1.183,.045);
  }
  b(g,concrete,1.178,y+1.396,-5.817,3.141,2.792,4.483);
  if(j<4){
   b(g,0x91604b,0,y+1.219,-10.483,14.738,2.381,.226);
   for(let i=-2;i<=2;i++){
    const x=i*2.901;
    b(g,0xab7155,x,y+.472,-.344,2.638,.791,.188);
    for(const s of both)b(g,0xb37856,x+s*1.115,y+1.348,-.346,.463,2.397,.204);
   }
  }
  if(j>=4&&j<7){
   for(const s of both){
    const q=partAt(g,s*7.679,y,-5.5,s*PI/2);
    b(q,mesh,0,1.416,0,11.518,2.691,.149);
    for(let n=0;n<5;n++)bar(q,stone,-5.68+n*2.271,.067,-3.409+n*2.271,2.779,.147,.069);
   }
   b(g,mesh,0,y+1.394,.316,15.415,2.698,.162);
   for(let n=0;n<6;n++)bar(g,stone,-7.5+n*2.5,y+.024,-5+n*2.5,y+2.682,.426,.063);
   b(g,concrete,0,y+.06,.392,15.592,.114,.196);
  }
 }
 for(let i=-5;i<=5;i++)b(g,silver,i*1.518,14.853,.486,.062,9.255,.073);
 // The complete crane jib, hoist block and counterweight rotate as a single unit.
 const tower=partAt(g,-5.194,0,1.941),paint=0xf8a522;
 for(const s of both)for(const t of both)b(tower,paint,s*.661,12.676,t*.661,.155,25.352,.155);
 for(let j=0;j<17;j++){
  const y=j*1.482;
  for(const k of [0,1,2,3]){
   const q=partAt(tower,0,y,0,k*PI/2);
   b(q,paint,0,.056,.669,1.354,.109,.103);
   bar(q,yellow,-.66,.038,.66,1.51,.667,.091);
  }
 }
 b(tower,ochre,0,25.284,0,2.07,.376,2.074);
 const jib=part(g,'CraneJib');jib.position.set(-5.194,25.676,1.941);
 rod(jib,metal,0,-.081,0,.91,.347,14);
 for(const s of both){
  b(jib,paint,4.23,.1,.553*s,19.897,.164,.171);
  b(jib,paint,4.23,1.017,.553*s,19.897,.109,.111);
  for(let j=0;j<23;j++){
   const x=-5.669+j*.858;
   bar(jib,yellow,x,j%2?.137:1.013,x+.858,j%2?1.013:.137,.553*s,.105);
   if(s===1)b(jib,paint,x,.169,0,.073,.089,1.134);
  }
  bar(jib,paint,-.568,.874,0,4.16,.403*s,.149);
  bar(jib,paint,.568,.874,0,4.16,.403*s,.149);
  bar(jib,metal,-5.448,1.023,0,4.176,.404*s,.046);
  bar(jib,metal,0,4.176,12.728,1.027,.404*s,.046);
 }
 for(let j=0;j<3;j++)b(jib,concrete,-5.366+.529*j,-.55,0,.461,1.263,1.391);
 b(jib,yellow,.723,-.479,.876,1.606,1.971,1.067);
 b(jib,blue,.723,-.367,1.418,1.31,1.139,.115);
 b(jib,fog,.723,.541,.876,1.818,.12,1.254);
 b(jib,metal,1.003,-.371,1.49,.081,1.168,.074);
 b(jib,ochre,11.562,-.065,0,.994,.296,1.127);
 for(const s of both)b(jib,ink,11.562+s*.213,-3.879,0,.035,7.663,.035);
 b(jib,paint,11.562,-7.697,0,.774,.597,.549);
}
export function buildReformStreet(){
 const root=new T.Group();root.name='ReformStreet';
 frontage(part(root,'PhotoShop'),7.386,0);
 frontage(part(root,'MusicShop'),6.904,1);
 frontage(part(root,'Department'),9.562,2);
 skyline(part(root,'Hotel'),true);
 skyline(part(root,'Apartment'),false);
 construction(part(root,'TowerSite'));
 return root;
}
