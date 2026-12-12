/**
 * Hangzhou, c. 1993–95. The battery launch and the pedal boat were
 * established lake craft by 1989. Neither model depicts a named vessel.
 * Hull lines, livery, pennants, fittings and duck motif are original.
 * https://zjrb.zjol.com.cn/html/2009-06/29/content_4915676.htm
 * https://cn.govopendata.com/renminribao/1989/09/08/4/
 * Both roots point along X. The water plane passes through local y = 0.
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau,Y} from './shapes.mjs';
const {sin,cos,PI,abs,sign,pow}=Math,sides=[-1,1],sq=(a,p)=>sign(a)*abs(a)**p;
const white=0xfff6df,snow=0xfffdf4,shadow=0xb7d1cc,ink=0x173442,blue=0x13558b,
 navy=0x193962,lagoon=0x138c9e,aqua=0x51c9c4,orange=0xeb5028,amber=0xfdb631,
 coal=0x1c272f,sand=0xd4b886,wood=0x9b5331,rope=0xf1d4a1,rubber=0x273037;
const glass=new T.MeshStandardMaterial({color:0x478a9d,transparent:true,opacity:.24,roughness:.23,side:T.DoubleSide,depthWrite:false});
const steel=new T.MeshStandardMaterial({color:0xcad8d9,metalness:.52,roughness:.34});
const lamp=new T.MeshStandardMaterial({color:0xffedbf,emissive:0xffe6aa,emissiveIntensity:.32,roughness:.4});
const rod=(g,a,b,r,c,n=6,r2=r)=>limb(g,a,b,r,r2,c,n);
const block=(g,x,y,z,a,b,c,m)=>box(g,v(x,y,z),a,b,c,m);
function disk(g,a,b,r,c,n=12,r2=r){
 const d=b.clone().sub(a);
 const o=put(g,new T.CylinderGeometry(r2,r,d.length(),n),c,a.clone().lerp(b,.5));
 o.quaternion.setFromUnitVectors(Y,d.normalize());return o
}
function ring(g,p,r,d,c,n=20,k=5,axis=v(0,0,1)){
 const o=put(g,new T.TorusGeometry(r,d,k,n),c,p);
 o.quaternion.setFromUnitVectors(v(0,0,1),axis);return o
}
function curve(g,pts,r,c,n=10,k=5){
 return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,k),c);
}
function grid(g,n,h,fn,rev=false,m){
 const p=painter(g,'Surface');p.grid(n,h,fn,rev);const o=p.end();if(m)o.material=m;
 return o
}
function loft(g,rows,n=20,shape=1){
 return grid(g,n,rows.length-1,(a,b,i,j)=>{
  const [y,x,z,w,d,c]=rows[j];
  return [v(x+w*sq(cos(a*tau),shape),y,z+d*sq(sin(a*tau),shape)),c]
 },true)
}

// Waterlines and coloured strakes all follow the same continuously
// changing beam. The fine bow sits higher than the square transom.
function outline(u){
 const f=Math.max(0,(u-.724)/.276),r=Math.max(0,(.138-u)/.138);
 return [11.8*u-5.9,1.566*(1-.974*pow(f,2.48)-.25*r**3),.32*f*f+.078*r*r]
}
function hull(g){
 const rows=[
  [-.58,.91,.134,navy],[-.48,.942,.664,navy],[-.278,.971,.882,blue],
  [.023,.986,.966,blue],[.101,.991,.977,blue],[.105,.991,.978,white],
  [.233,.996,.988,white],[.235,.996,.989,lagoon],[.436,.999,.999,lagoon],
  [.44,.999,.999,white],[.495,1,1,white],[.498,1,1,orange],[.541,1,1,orange],
  [.547,1,1,white],[.644,1,1,white],[.65,1,1,ink],[.67,1.003,1.024,rubber],
  [.726,1.003,1.024,rubber],[.747,1,1,snow],[.785,.999,.99,snow],
  [.792,.995,.962,shadow],[.792,.991,.925,white],[.792,.99,.905,sand]
 ];
 const edge=(u,i,s)=>{
  const [x,w,h]=outline(u),[y,L,W]=rows[i];
  return v(x*L,y+h*Math.max(.05,y+.46)/1.25,s*w*W);
 };
 for(const s of sides){
  grid(g,60,rows.length-1,(u,b,i,j)=>[edge(u,j,s),rows[j][3]],s<0);
  const u=s===1?1:0;
  grid(g,3,rows.length-1,(a,b,i,j)=>[edge(u,j,2*a-1),rows[j][3]],s>0);
 }
 grid(g,54,1,(a,b)=>[edge(a,rows.length-1,b*2-1),0xcba97b],true);
 grid(g,18,1,(a,b)=>[edge(a,0,b*2-1),navy]);
 for(let i=-7;i<=7;i++){
  const z=i*.171;
  const pts=[];
  for(let j=0;j<=36;j++){
   const [x,w,h]=outline(j/36);if(w*.905<abs(z))continue;
   pts.push(v(.99*x,.797+h,z));
  }
  curve(g,pts,.005,0x967451,27,4)
 }
}
function rails(g){
 for(const s of sides){
  for(const [start,end,n] of [[.008,.113,3],[.831,.996,6]]){
   const rail=(u,h)=>{
    const [x,w,y]=outline(u);
    return v(.988*x,.782+y+h,s*w*.89)
   };
   for(let j=0;j<=n;j++){
    const u=start+(end-start)*j/n;
    disk(g,rail(u,0),rail(u,.056),.055,steel,8);
    rod(g,rail(u,0),rail(u,.69),.025,white);
   }
   for(const y of [.305,.682])curve(g,Array.from({length:10},(_,i)=>rail(start+(end-start)*i/9,y)),y>.5?.031:.018,steel,17,6);
   if(end>.9)for(const y of [.305,.682])rod(g,rail(end,y),rail(end,y).setZ(0),.021,steel);
  }
  // Fenders hung from the coaming, with rope eyes and dark blue end caps.
  for(const x of [-4.87,-2.566,.065,2.587,4.176]){
   const [,w,h]=outline((x+5.9)/11.8),z=s*(w+.112),y=.412+h;
   loft(g,[[y-.31,x,z,.01,.01,navy],[y-.279,x,z,.07,.07,blue],
    [y-.212,x,z,.106,.106,blue],[y-.197,x,z,.108,.108,white],
    [y+.206,x,z,.108,.108,white],[y+.223,x,z,.107,.107,blue],
    [y+.281,x,z,.068,.068,blue],[y+.297,x,z,.024,.024,navy]],10);
   ring(g,v(x,y+.314,z),.045,.016,navy,10,4);
   curve(g,[v(x,y+.308,z),v(x,y+.396,z),v(x,.854+h,s*(w-.075)),v(x+.062,.795+h,s*(w-.155))],.013,rope,7)
  }
  for(const x of [-5.161,4.544]){
   const y=.79+outline((x+5.9)/11.8)[2],z=s*.884;
   disk(g,v(x,y,z),v(x,y+.113,z),.059,steel);
   disk(g,v(x-.155,y+.106,z),v(x+.155,y+.106,z),.042,ink,8)
  }
 }
 for(const y of [1.169,1.547])rod(g,v(-5.73,y,-1.11),v(-5.73,y,1.11),.027,steel);
 for(let j=0;j<4;j++){
  const y=.814+j*.023;
  ring(g,v(-5.066,y,.37),.23-.015*j,.015,rope,20,4,Y)
 }
}
function lifering(g,x,y,z){
 const p=v(x,y,z);
 ring(g,p,.269,.069,orange,32,8);
 ring(g,p,.355,.01,rope,32,4);
 for(let j=0;j<4;j++){
  const a=(j+.5)*PI/2;
  const q=put(g,new T.TorusGeometry(.269,.073,7,6,.362),snow,p);q.rotation.z=a-.181;
  rod(g,v(x+.338*cos(a),y+.338*sin(a),z),v(x+.355*cos(a),y+.355*sin(a),z),.013,snow)
 }
}
// Glazing and both rings of a rubber gasket use the same corner radius.
function windowBay(g,x,y,z,w,h,s){
 const round=(j,d)=>{
  const a=PI*.5*Math.floor(j/5),b=a+PI*.5*(j%5)/4;
  const r=.117,ax=(w/2-r)*sign(cos(a+.5)),ay=(h/2-r)*sign(sin(a+.5));
  const height=ay+(r-d)*sin(b);
  return v(x+ax+(r-d)*cos(b),y+height,z)
 };
 grid(g,20,3,(u,t,i,j)=>{
  const p=round(i%20,[0,.028,.061,.077][j]);p.z+=s*[0,.018,.021,.002][j];
  return [p,[shadow,snow,ink,coal][j]]
 });
 grid(g,20,1,(u,t,i)=>[round(i%20,.075).lerp(v(x,y,z),t),snow],false,glass);
 const at=(a,b)=>v(x+a,y+b,z+s*.012);
 rod(g,at(-w*.5+.066,h*.266),at(w*.5-.066,h*.266),.018,steel);
}
function cabin(g){
 const start=-4.51,end=2.09,driverEdge=3.79;
 block(g,-.362,.847,0,8.305,.107,2.602,0x766356);
 for(const s of sides){
  const z=1.292*s;
  block(g,-.361,1.019,z,8.302,.47,.097,white);
  block(g,-.361,1.132,z+.053*s,8.302,.12,.023,lagoon);
  block(g,-.361,.999,z+.05*s,8.302,.041,.029,aqua);
  block(g,-.361,1.243,z,8.333,.049,.153,wood);
  block(g,-.593,2.339,z,7.845,.133,.119,snow);
  block(g,-.593,2.287,z+.062*s,7.845,.04,.02,blue);
  for(let j=0;j<7;j++){
   const x=start+1.1*j;
   block(g,x,1.776,z,.094,1.118,.103,snow);
   if(j<6){
    windowBay(g,x+.55,1.767,z,1.048,1.068,s);
    block(g,x+.55,2.223,z-.035*s,1,.136,.049,0x65aab1);
    if(j===1||j===4)block(g,x+.55,1.355,z-.021*s,.956,.023,.022,steel)
   }
  }
  const bot=v(driverEdge,1.238,z),top=v(3.319,2.376,z);
  rod(g,bot,top,.079,snow,8);
  grid(g,1,1,(u,t)=>[v(end+(driverEdge-end-.467*t)*u,1.243+t*1.134,z),white],false,glass);
  rod(g,v(2.166,1.248,z),v(2.166,2.337,z),.035,navy);
  rod(g,v(3.047,1.248,z),v(2.782,2.333,z),.029,ink);
  rod(g,v(2.096,2.244,z),v(3.39,2.244,z),.027,steel);
  // Boarding grab rails, one small enamel fleet badge, rescue float.
  for(const x of [-4.421,2.126]){
   curve(g,[v(x,1.032,z),v(x,1.103,z+.148*s),v(x,1.868,z+.148*s),v(x,1.942,z)],.019,steel,9)
  }
  lifering(g,-3.407,1.244,1.454*s);
  for(const d of sides)curve(g,[v(-3.407+.21*d,1.032,z),v(-3.407+.21*d,1.006,1.454*s),
   v(-3.407+.21*d,1.051,1.534*s),v(-3.407+.21*d,1.123,1.534*s)],.017,steel,7);
  disk(g,v(2.791,1.049,1.338*s),v(2.791,1.049,1.381*s),.158,blue,18);
  for(let i=-1;i<=1;i++){
   curve(g,Array.from({length:7},(_,j)=>v(2.68+.037*j,1.049+i*.051+.013*sin(j*1.04),1.391*s)),.009,snow,7,4)
  }
 }
 block(g,driverEdge,1.016,0,.089,.445,2.643,snow);
 block(g,driverEdge+.042,1.132,0,.028,.12,2.658,lagoon);
 for(const s of sides){
  grid(g,1,1,(u,t)=>[v(driverEdge-t*.471,1.238+1.138*t,s*1.293*u),white],false,glass);
  const screen=(t,z)=>v(driverEdge+.026-t*.471,1.238+t*1.138,z*s);
  rod(g,screen(0,.831),screen(1,.831),.027,ink);
  rod(g,screen(.054,.7),screen(.519,.293),.013,coal);
  rod(g,screen(.357,.407),screen(.774,.229),.018,coal);
  block(g,-4.506,1.016,s*.846,.106,.456,.956,white);
  block(g,-4.507,1.81,s*.417,.11,1.165,.084,snow);
  block(g,-4.502,1.757,s*.857,.008,1.063,.83,glass)
 }
 rod(g,v(3.801,1.233,0),v(3.33,2.371,0),.046,snow,8);
 block(g,-4.506,2.329,0,.13,.137,2.65,white);
 for(const z of [-.196,.196]){
  block(g,-4.5,1.536,z,.028,1.489,.391,glass);
  block(g,-4.507,1.001,z,.046,.403,.39,lagoon);
  block(g,-4.53,1.746,sign(z)*.022,.045,1.124,.035,ink);
 }
}
function roof(g){
 const rows=[[2.335,4.113,1.333,ink],[2.363,4.266,1.462,blue],[2.402,4.286,1.482,blue],
  [2.41,4.293,1.496,snow],[2.462,4.292,1.496,snow],[2.473,4.291,1.494,lagoon],
  [2.573,4.275,1.471,lagoon],[2.594,4.257,1.451,snow],[2.65,4.154,1.391,snow],
  [2.69,3.983,1.255,white],[2.709,3.22,.61,white],[2.71,.002,.002,white]];
 loft(g,rows.map(([y,x,z,c])=>[y,-.582,0,x,z,c]),72,.126);
 block(g,-.579,2.375,0,8.097,.054,2.657,shadow);
 for(const s of sides){
  const z=1.193*s;
  for(const y of [2.814,2.99]){
   curve(g,[v(-4.289,y,0),v(-4.289,y,.809*s),v(-4.19,y,z),v(-3.785,y,z)],.021,steel,9);
   rod(g,v(-3.785,y,z),v(2.447,y,z),.021,steel);
   curve(g,[v(2.447,y,z),v(2.858,y,z),v(2.993,y,.847*s),v(2.993,y,0)],.021,steel,9)
  }
  for(let i=0;i<=8;i++){
   const x=-4.101+i*.854;
   disk(g,v(x,2.637,z),v(x,2.728,z),.044,white,8);
   rod(g,v(x,2.689,z),v(x,3.008,z),.022,steel);
  }
  const p=v(2.892,2.748,s*1.123);
  block(g,p.x,p.y,p.z,.261,.116,.157,ink);
  blob(g,p.clone().add(v(.057,0,.07*s)),.116,.074,.059,s>0?orange:0x229358);
  for(let j=0;j<2;j++){
   const x=-2.887+j*2.074;
   block(g,x,2.714,.57*s,1.219,.073,.548,shadow);
   for(let i=0;i<6;i++)block(g,x-.504+i*.2,2.754,.57*s,.097,.019,.491,white)
  }
 }
 for(const x of [-4.291,2.994])rod(g,v(x,2.635,0),v(x,3.002,0),.027,steel);
 disk(g,v(1.075,2.685,0),v(1.075,3.874,0),.05,white,9,.029);
 disk(g,v(1.075,3.875,0),v(1.075,3.985,0),.073,lamp);
 disk(g,v(1.075,3.984,0),v(1.075,4.011,0),.076,ink);
 for(const s of sides){
  rod(g,v(1.075,3.226,0),v(1.075,3.226,.376*s),.024,steel);
  disk(g,v(.994,3.241,.326*s),v(1.286,3.241,.326*s),.052,snow,12,.106);
  disk(g,v(1.283,3.241,.326*s),v(1.295,3.241,.326*s),.084,ink,12)
 }
 for(const [x,n] of [[-4.291,10],[2.997,4]]){
  const line=t=>v(1.075+(x-1.075)*t,3.851-.868*t-.112*sin(PI*t),0);
  curve(g,Array.from({length:7},(_,i)=>line(i/6)),.012,ink,12,4);
  for(let i=0;i<n;i++){
   const c=[orange,amber,0x178da4,0xe75361,0x358c55][(i+(x>0?2:0))%5];
   grid(g,5,4,(a,b)=>{
    const t=(i+.59+(a-.5)*.727*(1-b))/n;
    return [line(t).add(v(-.192*b,-.343*b,.063*sin(6.3*a+i*4)*sin(2.2*b)+.084*b*sin(i+2))),c]
   })
  }
 }
 // Round searchlight on a pivot pedestal above the forward screen.
 disk(g,v(3.288,2.605,0),v(3.288,2.921,0),.057,steel);
 disk(g,v(3.188,2.901,0),v(3.433,2.901,0),.091,white,16,.161);
 disk(g,v(3.432,2.901,0),v(3.476,2.901,0),.162,steel,16);
 blob(g,v(3.469,2.901,0),.047,.143,.143,lamp)
}

function tourist(bus,x,z,id){
 const g=new T.Group();bus.add(g);g.position.set(x,1.277,z);
 const woman=id===2||id===3||id===6,hat=id===1||id===6,helm=id===0;
 const skin=woman?0xefab7e:0xd89365,hair=0x302629,pants=helm?navy:0x3f5869;
 const c=[white,0x407399,0xe76253,0xeaad3b,0x38877e,white,0xda4c69][id];
 const H=woman?.432:.474,lean=helm?.058:id===4?.084:.019;
 loft(g,[[-.034,0,0,.128,.159,pants],[.101,0,0,.122,.159,c],[.263,lean*.5,0,.117,.154,c],
  [H-.047,lean,0,.116,.211,c],[H,lean,0,.114,.194,c],[H+.061,lean,0,.059,.084,c]],12);
 disk(g,v(lean,H+.011,0),v(lean+.024,H+.143,0),.061,skin,9);
 disk(g,v(lean,H+.033,0),v(lean,H+.069,0),.084,helm?navy:white,10);
 for(const s of sides){
  const knee=v(.34,.012,s*.107),foot=v(.353,-.335,.106*s);
  rod(g,v(0,.022,s*.098),knee,.095,pants,8,.078);
  rod(g,knee,foot,.078,pants,7,.049);
  blob(g,knee,.081,.082,.078,pants,true);
  blob(g,foot.clone().add(v(.033,0,0)),.127,.048,.063,coal,true);
  const shoulder=v(lean,H-.055,.178*s),elbow=v(.089,.184,.224*s);
  const hand=helm?v(.419,.313,.164*s):v(.222,.124+.04*s,.057*s);
  blob(g,shoulder,.083,.078,.079,c);
  rod(g,shoulder,elbow,.078,c,8,.066);
  blob(g,elbow,.066,.064,.067,c,true);
  rod(g,elbow,hand,.052,id%2===0?skin:c,7,.037);
  blob(g,hand,.058,.041,.045,skin,true);
  if(helm)block(g,.063,H+.003,.153*s,.085,.021,.066,navy)
 }
 const face=new T.Group();g.add(face);face.position.set(lean+.054,H+.202,0);
 face.rotation.y=[.048,-.727,.617,-.524,.974,-.39,.346][id];
 face.rotation.z=[.01,.042,-.05,-.046,-.16,.089,-.026][id];
 loft(face,[[-.139,.057,0,.047,.051,skin],[-.118,.035,0,.089,.084,skin],
   [-.034,.004,0,.132,.109,skin],[.059,-.003,0,.134,.114,skin],
   [.118,-.007,0,.108,.094,skin],[.146,-.018,0,.067,.064,skin]],12);
 blob(face,v(-.066,.028,0),.112,.157,.123,hair);
 blob(face,v(-.015,.106,0),.154,.087,.131,hair);
 blob(face,v(.129,-.046,0),.03,.032,.019,skin);
 blob(face,v(.124,-.081,0),.006,.005,.028,0x97372a,true);
 for(const s of sides){
  blob(face,v(-.017,-.03,.11*s),.028,.037,.019,skin,true);
  blob(face,v(.118,-.008,.055*s),.008,.008,.014,coal,true);
  rod(face,v(.123,.016,.029*s),v(.1,.022,.077*s),.005,hair,5);
  if(woman)blob(face,v(-.083,-.048,.097*s),.087,.148,.036,hair)
 }
 if(helm||hat){
  const band=helm?navy:id===1?orange:amber;
  loft(face,[[.064,.01,0,.15,.134,band],[.094,.012,0,.151,.131,band],
   [.122,.012,0,.163,.148,helm?white:band],[.176,.005,0,.137,.121,helm?white:band],
   [.195,.005,0,.002,.002,helm?white:band]],14);
  if(id===6)disk(face,v(0,.072,0),v(0,.086,0),.207,amber,20);
  else blob(face,v(.156,.068,0),.108,.016,.132,helm?coal:band);
  if(helm)blob(face,v(.166,.125,0),.014,.023,.022,amber,true);
 }
 if(id===2)blob(face,v(-.159,-.023,0),.084,.104,.079,hair);
 if(id===5)for(const s of sides)blob(face,v(.116,-.013,.061*s),.024,.036,.056,ink);
}
function interior(g){
 function chair(x,z,w){
  const back=block(g,x-.216,1.382,z,.087,.521,w,blue);back.rotation.z=.097;
  block(g,x-.24,1.626,z,.097,.079,w+.012,lagoon);
  block(g,x,1.223,z,.428,.109,w,lagoon);
  for(const s of sides)block(g,x,.994,z+s*w*.371,.088,.327,.058,ink);
 }
 for(let j=0;j<6;j++){
  const x=-3.96+1.1*j;
  for(const s of sides)chair(x,.727*s,.952);
  tourist(g,x+.018,j%2===0?.941:-.941,j+1)
 }
 chair(2.621,.553,.576);
 tourist(g,2.621,.553,0);
 block(g,3.356,1.149,0,.407,.585,2.236,ink);
 block(g,3.321,1.404,0,.41,.142,2.241,wood).rotation.z=-.212;
 const p=v(3.052,1.54,.553),a=v(.816,-.577,0);
 ring(g,p,.188,.019,coal,22,6,a);
 rod(g,p,v(3.311,1.36,.553),.041,steel);
 for(let j=0;j<3;j++){
  const b=j*tau/3;
  rod(g,p,p.clone().add(v(.108*sin(b),.153*sin(b),.188*cos(b))),.013,coal);
  disk(g,v(3.168,1.489,.009-.218*j),v(3.177,1.549,.009-.218*j),.072,steel,10)
 }
}

// A moored two-seat pontoon pedal craft. Two moulded floats carry a
// recessed shared footwell, chain case, rudder and stern paddle wheel.
function pedal(g){
 const yellow=0xffcf45,gold=0xf49226,cyan=0x14708d;
 for(const s of sides){
  const z=.51*s;
  loft(g,[[-.23,-.041,z,1.134,.184,gold],[-.154,-.016,z,1.387,.258,gold],
   [.037,0,z,1.514,.302,gold],[.091,.006,z,1.541,.324,yellow],
   [.135,0,z,1.55,.331,white],[.144,0,z,1.554,.331,orange],
   [.199,.004,z,1.558,.331,orange],[.208,.004,z,1.548,.331,white],
   [.235,.004,z,1.546,.328,white],[.249,.004,z,1.541,.325,yellow],
   [.343,.002,z,1.503,.313,yellow],[.388,-.011,z,1.431,.278,yellow],
   [.423,-.017,z,1.273,.203,yellow],[.434,-.024,z,.004,.003,yellow]],40,.638);
  // Folded wing and upturned tail on the outboard side.
  blob(g,v(-1.163,.437,z),.404,.125,.189,yellow).rotation.z=-.312;
  for(let j=0;j<3;j++){
   const feather=blob(g,v(-.573+.066*j,.441+.063*j,.746*s),.581-.049*j,.077,.072,
    j===1?0xffe886:yellow);
   feather.rotation.z=-.207;
  }
  const center=.351*s;
  loft(g,[[.403,-.432,center,.245,.238,blue],[.486,-.432,center,.266,.249,cyan],
   [.538,-.432,center,.231,.232,cyan],[.543,-.432,center,.001,.001,cyan]],16,.499);
  const back=blob(g,v(-.714,.69,center),.074,.297,.255,cyan);back.rotation.z=.237;
  curve(g,[v(-.808,.461,s*.639),v(-.749,.72,s*.639),v(-.313,.708,s*.639),
   v(-.204,.448,s*.639)],.022,steel,11);
  for(const k of sides){
   const p=v(.199,.521,center+k*.139),q=p.clone().add(v(k*.098,k*.102,0));
   rod(g,p,q,.023,steel);
   block(g,q.x,q.y,center+k*.107,.115,.036,.129,ink);
  }
  rod(g,v(-1.114,.145,.131*s),v(-1.114,.145,.28*s),.041,steel,8);
  block(g,-1.52,-.048,z,.133,.324,.023,blue);
 }
 block(g,-.093,.357,0,1.871,.129,1.058,gold);
 block(g,.397,.415,0,.841,.043,1.076,shadow);
 block(g,-.251,.492,0,1.266,.191,.123,orange);
 disk(g,v(.199,.521,-.516),v(.199,.521,.516),.024,steel);
 disk(g,v(.199,.521,-.077),v(.199,.521,.077),.163,orange,16);
 disk(g,v(-1.114,.145,-.149),v(-1.114,.145,.149),.112,ink,14);
 for(let i=0;i<8;i++){
  const a=i*tau/8;
  block(g,-1.114+.171*cos(a),.145+.171*sin(a),0,.145,.031,.298,blue).rotation.z=a;
 }
 curve(g,[v(.457,.42,0),v(.479,.675,0),v(.43,.773,0),v(.326,.791,0)],.024,steel,9);
 ring(g,v(.302,.803,0),.163,.018,cyan,20,6,v(.782,-.626,0));
 for(let j=0;j<3;j++){
  const b=j*tau/3;
  rod(g,v(.302,.803,0),v(.302+.102*sin(b),.803+.127*sin(b),.163*cos(b)),.014,cyan)
 }
 // The duck is a painted fairground moulding, with a broad flat bill.
 loft(g,[[.303,1.075,0,.363,.472,yellow],[.46,1.068,0,.34,.429,yellow],
  [.59,1.037,0,.277,.329,yellow],[.776,1.035,0,.164,.191,yellow],
  [.908,1.069,0,.17,.188,yellow],[1.007,1.12,0,.232,.226,yellow],
  [1.138,1.122,0,.285,.257,yellow],[1.26,1.111,0,.276,.242,yellow],
  [1.387,1.083,0,.214,.186,yellow],[1.459,1.062,0,.127,.122,yellow],
  [1.48,1.061,0,.001,.001,yellow]],24);
 for(const s of sides){
  blob(g,v(1.237,1.242,.207*s),.056,.071,.032,ink);
  blob(g,v(1.256,1.268,.236*s),.017,.019,.009,snow,true);
 }
 for(const [y,w,h,c] of [[1.062,.182,.04,0xd44724],[1.095,.195,.017,wood],[1.126,.215,.056,orange]])
  blob(g,v(1.442,y,0),w,h,.187,c);
 ring(g,v(1.032,.822,0),.186,.032,cyan,22,6,Y)
}
export function buildReformBoat(){
 const root=new T.Group();root.name='LakesideCruises';
 const launch=part(root,'MotorLaunch');
 hull(launch);rails(launch);cabin(launch);interior(launch);roof(launch);
 pedal(part(root,'PedalBoat'));
 return root
}
