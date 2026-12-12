import * as T from '../vendor/three.module.js';
import {v,tau,r,choose,seed,part,put,blob,box,limb,painter} from './shapes.mjs';
import {station} from '../06_Scenes/modernPath.js';
const {PI,cos,sin,abs,sqrt,max,min,pow}=Math,C=h=>new T.Color(h);
const at=(u,h,w)=>v(...station(u,h,w).slice(0,3));
export function buildModernBanks(){
 seed(8909);
 const root=new T.Group(),g=part(root,'Embankment'),p=painter(g,'Bank');
 const line=(a,b,h1,h2,c,from=-59,to=227)=>p.grid(184,1,(f,t)=>{
  const u=from+(to-from)*f;return [at(u,h1+t*(h2-h1),a+(b-a)*t),C(c).multiplyScalar(r(.89,1.073))]
 },true);
 line(-149,4,-.18,-.036,0x83a770);
 line(-4.01,-7.73,-.012,-.012,0xdbd7c7);
 line(-7.73,-14.7,-.018,-.018,0x515965);
 line(-14.7,-25,-.011,-.011,0xb9b9af);
 for(const k of [-7.74,-14.63,-11.22])line(k,k+.081,-.005,-.005,k===-11.22?0xffcb40:0xfff9d2);
 line(3.91,4.04,-.021,-1.6,0x7e7564);
 // Solid land separates the lake basin from the river channel.
 line(3.95,119,-.18,-.34,0x73965a,46,59);
 line(3.9,8.2,-.13,-.18,0x769440,59,222);
 line(3.9,10.3,-.15,-.13,0x738e4d,94,220);
 line(4,131,-.31,-.31,0x608766,196,231);
 line(84,137,-.24,-.28,0x73946d,57,201);
 line(53,130,-.16,-.15,0x6a9650,-48,52);
 for(const [u,w,d] of [[46,4,54],[59,8,84]])p.grid(56,1,(x,y)=>[at(u,-.17-y,w+(d-w)*x),0x817967]);
 p.end();
 const tile=(u,w,y,len,h,d,c)=>{const b=box(g,at(u,y,w),len,h,d,c);b.rotation.y=station(u)[3];return b};
 for(let u=-24;u<159;u+=1.5){
  tile(u,-5.87,.001,.022,.016,3.69,0xa2ab9b);
  if(u%3===0)tile(u,-11.097,.002,1.88,.015,.059,0xfeebc0);
  if(u%6===0){
   tile(u,-7.006,.057,3.57,.154,1.164,0x86867a);
   for(let i=-3;i<=3;i++)blob(g,at(u+i*.48,.38,-7),.461,r(.361,.538),.54,choose([0x689351,0x538747,0x40795d]),true)
  }
 }
 const hill=part(root,'Yuelun'),m=painter(hill,'slope');
 m.grid(92,20,(u,t)=>{
  const a=u*tau,d=t*(1+.057*sin(5*a)+.079*sin(3*a))*1.02;
  const h=-.074-14.3*Math.pow(max(0,(t-.458)/.542),1.59);
  return [v(26*d*cos(a),h,18*d*sin(a)),C(0x4a7843).multiplyScalar(r(.7,1.17))]
 });m.end();
 for(let j=0;j<780;j++){
  const a=r(0,tau),t=r(.29,1),d=t*(1+.057*sin(5*a)+.079*sin(3*a)),x=26*d*cos(a),z=18*d*sin(a);
  if(abs(x)<5&&abs(z)<6)continue;
  const h=-14.3*pow(max(0,(t-.458)/.542),1.59),k=r(1,2.633);
  blob(hill,v(x,h,z),k,k*r(.97,1.78),k,choose([0x1c624e,0x225647,0x406939,0x58733a,0x173e37,0x8e9637]),true);
 }
 const horizon=part(root,'DistantRidges'),q=painter(horizon,'ridges');
 for(let j=0;j<3;j++)q.grid(210,8,(t,f)=>{
  const a=t*tau,d=100+23*j+14*f+4*sin(a*18);
  const h=7+j*6+6*sin(9*a+j)+4*cos(15*a)+3*sin(a*34+j)+r(-.81,.81);
  return [v(d*cos(a),-2+f*h,d*sin(a)),C([0x497f74,0x588584,0x658695][j]).multiplyScalar(r(.87,1.03))]
 });q.end();
 // A linear park between the boulevard and the concert hall.
 const park=part(root,'LinearPark');
 for(let j=0;j<6;j++)for(let i=0;i<12;i++){
  const x=i*4.5-24.75,z=j*4.3-10;
  box(park,v(x,-.16,z),4.465,.28,4.26,0xc7b990);
  if(i%4===0||j===3)continue;
  const garden=choose([0x488057,0x587449,0x739038,0x47745a,0x826956]);
  box(park,v(x,.025,z),3.958,.23,3.846,0x997d66);
  box(park,v(x,.193,z),3.801,.264,3.687,garden);
  for(let n=0;n<6;n++){
   const a=r(-1.32,1.32),b=r(-1.28,1.28),h=r(.45,1.61);
   const col=choose([0x64873b,0xb79739,0x7a8537,0x588542,0x498669,0x376a3f]);
   blob(park,v(x+a,.19+h*.45,z+b),.727,h*.516,.727,col,true);
  }
  if(i%2===0){
   const h=r(2.73,4.43);limb(park,v(x,0,z),v(x,h,z),.164,.112,0x594530,6);
   for(let t=0;t<5;t++)blob(park,v(x+cos(1.29*t)*.976,h+r(-.84,.722),z+sin(1.29*t)*.987),1.57,1.655,1.47,choose([0x47673f,0x70833e,0x52703d,0x3e7455,0x7a913e]),true)
  }
 }
 // A light electric shuttle with a wraparound windscreen.
 const bus=part(root,'Tram');const rect=(x,y,z,w,h,d,c)=>box(bus,v(x,y,z),w,h,d,c);
 rect(0,1.495,0,8.3,2.52,2.4,0xfffae6);rect(0,.827,0,8.37,.519,2.46,0x07968c);
 rect(0,2.06,0,8.388,1.144,2.433,0x132f43);rect(-.71,2.901,0,4.9,.31,2.008,0xcfd9d8);
 for(const s of [-1,1]){
  for(let i=-3;i<=3;i++)rect(i*1.119,2.038,s*1.222,1.01,.961,.012,0x35647a);
  for(let x of [2.514,-2.514]){
   const a=v(x,.459,s*1.264);
   limb(bus,v(x,.459,0),a,.46,.46,0x252c2e,16);
   for(const [d,col,z] of [[.456,0x222933,1.26],[.263,0x9daeb8,1.273],[.145,0x595a62,1.293]])put(bus,new T.CircleGeometry(d,24),col,v(x,.459,z*s)).rotation.y=s<0?PI:0
  }
  rect(4.201,.758,s*.879,.078,.196,.46,0xfff1c5)
 }
 return root
}
