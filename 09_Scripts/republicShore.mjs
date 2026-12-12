import * as T from '../vendor/three.module.js';
import {station} from '../06_Scenes/republicPath.js';
import {v,tau,seed,r,choose,part,put,blob,box,limb,painter} from './shapes.mjs';
const {sin,cos,abs,sqrt,PI}=Math,C=x=>new T.Color(x),pair=[-1,1];
const brass=0xbe8e51,ink=0x183038,red=0xa33724,cream=0xffedbc,green=0x155854;
const at=(u,h,w)=>v(...station(u,h,w).slice(0,3));
const tube=(g,a,b,w,c,k=7)=>limb(g,a,b,w,w,c,k);
const curve=(g,ps,width,c,n=16)=>put(g,new T.TubeGeometry(new T.CatmullRomCurve3(ps),n,width,5),c);
function ground(root){
 const road=part(root,'LakesideRoad'),p=painter(road,'Paving');
 const slab=(a,b,lo,hi,y,c,grain=0)=>p.grid(1,1,(u,t)=>[at(a+(b-a)*u,y,lo+(hi-lo)*t),C(c).multiplyScalar(1+r(-grain,grain))],true);
 const colors=[0xb4ada1,0xc8bfb1,0xc3b7a6,0xc5bba9,0xb6ada1,0xc1b7a5];
 for(let i=-32;i<102;i++){
  slab(i,i+1,-2.2,2.16,-.016,0x777265);
  slab(i,i+1,2.16,8.4,-.119,0x807974,.046);
  slab(i,i+1,8.4,28,-.018,0x7b7a71);
  for(const [w,k] of [[-2.2,1],[2.153,-1],[8.41,1]])p.grid(1,1,(u,t)=>[at(i+u,-.006-1.06*t,w),0x877d6a],k<0);
  for(let j=0;j<8;j++){
   const w=-2.01+j*.49,a=i+.5*(j%2);
   slab(a+.004,a+.996,w+.004,w+.488,-.001,choose(colors),.046)
  }
  for(let j=0;j<7;j++){
   const w=8.63+j*.62,a=i+.5*(j%2);
   slab(a+.006,a+.994,w+.006,w+.614,0,choose(colors),.051)
  }
  for(let w of [2.035,8.515,-2.073]){
   const [x,y,z,a]=station(i+.5,-.089,w);
   box(road,v(x,y,z),.997,.177,.245,choose(colors)).rotation.y=a
  }
  for(let j=0;j<3;j++)box(road,at(i+.5,-.161-.26*j,-2.114),.996,.253,.21,choose([0x887662,0x817460,0x6f695d])).rotation.y=station(i+.5)[3];
  for(let w of [2.38,8.19])slab(i+.004,i+.995,w-.214,w+.214,-.117,0x8c8172,.081)
 }
 p.end();
 const rail=part(root,'Promenade');
 for(let u=-12;u<85;u+=2.4){
  if(u>8.6&&u<24.8)continue;
  const post=at(u,0,-2.041);
  for(let [y,k,w] of [[.063,.126,.236],[.382,.552,.146],[.686,.087,.181]])box(rail,post.clone().setY(y),w,k,w,0xaba58e).rotation.y=station(u)[3];
  blob(rail,post.clone().setY(.788),.102,.112,.102,0x45413d);
  if(u>6.5&&u<8.6)continue;
  const drape=t=>at(u+2.4*t,.645-.24*sin(t*PI),-2.04);
  curve(rail,Array.from({length:9},(_,j)=>drape(j/8)),.014,ink);
  for(let k=0;k<16;k++)tube(rail,drape(k/16),drape((k+.48)/16),.022,0x514a39,4)
 }
}
function furniture(root){
 const a=part(root,'BoulevardLamp'),pale=0xbbbba8;
 const shaft=[[.215,-.04],[.215,.18],[.181,.22],[.171,.49],[.134,.56],[.113,.822],[.068,3.137],[.123,3.173],[.11,3.26],[.153,3.375]];
 put(a,new T.LatheGeometry(shaft.map(x=>new T.Vector2(...x)),10),pale);
 for(let y of [.217,.581,.721,3.068,3.199,3.272]){
  const R=y<.3?.186:y<1?.133:.12;
  put(a,new T.CylinderGeometry(R,R,.052,12),ink,v(0,y,0))
 }
 for(let i=0;i<4;i++)for(const q of pair){
  const n=i*PI*.5+.29*q;
  tube(a,v(.113*sin(n),.813,.113*cos(n)),v(.068*sin(n),3.065,.068*cos(n)),.009,0x858673,4)
 }
 for(const s of pair)curve(a,[v(0,2.717,0),v(.332*s,2.841,0),v(.55*s,3.02,0),v(.55*s,3.141,0)],.039,ink);
 for(let x of [-.55,0,.55]){
  const y=x?3.129:3.409,w=x?.167:.249;
  put(a,new T.CylinderGeometry(.137,.078,.104,12),ink,v(x,y,0));
  put(a,new T.SphereGeometry(w,14,10),new T.MeshStandardMaterial({color:0xfff7da,emissive:0xffd693,emissiveIntensity:.24}),v(x,y+w+.024,0))
 }
 const seat=part(root,'IronBench');
 for(const s of pair){
  curve(seat,[v(.7*s,0,.234),v(.7*s,.352,.18),v(.7*s,.383,-.186),v(.7*s,.005,-.24)],.032,ink);
  curve(seat,[v(.7*s,.414,.205),v(.7*s,.603,.21),v(.7*s,.582,-.193),v(.7*s,.461,-.184)],.023,ink);
  tube(seat,v(.7*s,.04,-.162),v(.7*s,.926,-.344),.027,ink)
 }
 for(let i=0;i<5;i++)box(seat,v(0,.428,i*.098-.173),1.803,.046,.088,i%2?red:0x912315);
 for(let j=0;j<4;j++)box(seat,v(0,.518+.11*j,-.221-.026*j),1.803,.092,.044,j%2?red:0xb23b26).rotation.x=-.21;
 const pole=part(root,'WirePole');
 limb(pole,v(0,-.12,0),v(0,7.04,0),.122,.076,0x604433,10);
 for(let h of [5.8,6.514]){
  box(pole,v(0,h,0),.13,.139,1.961,0x4f3929);
  for(let z of [-.868,-.457,.457,.868]){
   tube(pole,v(0,h,z),v(0,h+.254,z),.023,ink);
   for(let i=0;i<2;i++)tube(pole,v(0,h+.146+i*.067,z),v(0,h+.197+i*.067,z),.059,0xa7ada4,10)
  }
  for(let s of pair)tube(pole,v(0,h-.56,0),v(0,h,.66*s),.026,ink);
 }
 const span=part(root,'StreetWires');
 for(let i=-24;i<82;i+=19)for(let z of [-.868,-.457,.457,.868]){
  const p=at(i,6.731,8.86+z),q=at(i+19,6.731,8.86+z);
  curve(span,Array.from({length:9},(_,j)=>p.clone().lerp(q,j/8).setY(6.731-(.47+.068*z)*sin(j*PI/8))),.015,ink,12)
 }
 const dock=part(root,'BoatSlip');
 for(let i=0;i<25;i++)box(dock,v(0,-.034-i*.006,-.101-i*.204),2.57,.106,.196,choose([0x976943,0xa1784d,0x81542c]));
 for(let s of pair)for(let z of [-.79,-2.613,-4.918]){
  tube(dock,v(s*1.189,-1.2,z),v(s*1.189,.292,z),.092,0x714931,10);
  tube(dock,v(s*1.189,.222,z),v(s*1.189,.295,z),.107,ink,10);
  blob(dock,v(s*1.189,.292,z),.098,.031,.098,0xc3a178)
 }
}
function tree(root){
 const g=part(root,'AutumnPlane'),trunk=0x756553;
 limb(g,v(0,-.3,0),v(-.096,2.68,.022),.224,.126,trunk,10);
 for(let j=0;j<37;j++){const a=j*2.4,y=r(.2,2.42),d=.22-.036*y;
  blob(g,v(d*sin(a)-.035*y,y,d*cos(a)),.041,r(.064,.264),.034,choose([0xc1b899,0x938465,0x544b36]),true)
 }
 const leaves=[0x878229,0xb58f29,0xad501e,0xe3a034,0xd1ae37,0xd87429,0xce9136,0x79863c];
 const sheet=painter(g,'PlaneLeaves');
 for(let k=0;k<10;k++){
  const a=k*2.397,H=r(3.86,5.23),B=v(-.1,r(2.13,2.6),.01),q=v(1.313*cos(a),H-.554,1.313*sin(a));
  limb(g,B,q,.082,.054,trunk);
  for(let j=-1;j<=1;j++){
   const x=a+j*.366,p=v(1.868*cos(x),H+r(-.125,.669),1.868*sin(x));
   limb(g,q,p,.048,.019,trunk,5);
   const c=choose(leaves);
   blob(g,p,.665,.493,.687,C(c).multiplyScalar(.717).getHex(),true);
   for(let n=0;n<88;n++){
    const a=n*2.39,y=r(-1,1),d=sqrt(1-y*y)*r(.65,1.129);
    const t=p.clone().add(v(d*cos(a),.704*y,d*sin(a))),tint=C(n%3?c:choose(leaves)).multiplyScalar(.94+.26*y+r(-.11,.246));
    const f=v(r(.037,.114),r(-.083,.109),r(-.071,.069)),h=v(r(-.045,.033),r(-.072,.087),r(.047,.121));
    const b=sheet.point(t.clone().sub(f),tint);sheet.point(t.clone().sub(h),tint);sheet.point(t.clone().add(f),tint);sheet.point(t.clone().add(h),tint);sheet.I.push(b,b+1,b+2,b,b+2,b+3)
   }
  }
 }
 sheet.end();
 const leaf=part(root,'FallingLeaf');
 const curve2=new T.Shape([[0,-.089],[-.063,-.041],[-.056,-.002],[-.101,.021],[-.047,.034],[-.069,.084],[-.02,.066],[.001,.132],[.024,.066],[.075,.093],[.054,.037],[.104,.011],[.053,-.002],[.061,-.043]].map(k=>new T.Vector2(...k)));
 put(leaf,new T.ShapeGeometry(curve2),new T.MeshStandardMaterial({side:T.DoubleSide,color:0xe9a139}));
 tube(leaf,v(0,-.129,0),v(0,.104,0),.003,0x804329,4)
}
export function buildRepublicShore(){
 seed(1934);const root=new T.Group();root.name='WestLakePromenade';
 ground(root);furniture(root);tree(root);poster(part(root,'TravelPoster'));return root
}

// Enamel travel advertisement. The poster is built from geometric inlays, not a texture.
function poster(g){
 const amber=0xe2ac51,blue=0x427e81,paper=0xffde9d,brown=0x572c23;
 for(const s of pair){
  box(g,v(s*.938,1.836,0),.101,3.818,.143,ink);
  blob(g,v(s*.938,3.815,0),.089,.112,.089,brass);
  box(g,v(s*.938,.137,0),.193,.298,.237,ink)
 }
 const flat=(x,y,z,w,h,c)=>box(g,v(x,y,z),w,h,.009,c);
 box(g,v(0,1.963,0),1.872,3.401,.086,green);
 flat(0,1.961,.05,1.771,3.282,amber);
 flat(0,1.961,.061,1.731,3.235,ink);
 flat(0,1.963,.068,1.649,3.159,paper);
 const poly=(pts,z,c)=>{
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
  return put(g,new T.ShapeGeometry(shape),c,v(0,0,z))
 };
 for(let i=0;i<21;i++){
  const u=(i-10)/10;
  poly([[-.35,2.089],[u*.79-.025,3.526],[u*.79+.025,3.526]],.075,0xf7c877)
 }
 put(g,new T.CircleGeometry(.356,56),red,v(-.328,2.116,.082));
 for(const [a,b,c,col,z] of [[2.07,.169,.172,0x85a690,.093],[1.953,.036,.11,0x407579,.1],[1.82,.141,.043,0x215864,.107]]){
  const points=Array.from({length:61},(_,k)=>{let x=(k-30)/38;return [x,a+b*sin(3*x)+c*sin(8*x+.452)+.022*sin(22*x)]});
  poly([[-.79,1.417],...points,[.79,1.417]],z,col)
 }
 flat(0,1.198,.116,1.58,.61,blue);
 for(let j=0;j<22;j++)flat(r(-.596,.591),1.477-.026*j,.126+j*.0006,r(.047,.36),.01,j%3?0xc1b981:cream);
 poly([[.79,1.319],[.09,1.31],[.188,1.454],[.306,1.489],[.326,1.714],[.679,1.615],[.79,1.73]],.146,ink);
 const x=.448;for(let j=0;j<7;j++){
  const w=.226-j*.019,y=1.562+j*.133;
  flat(x,y,.151+j*.009,w*1.124,.128,ink);
  poly([[x-w,y+.032],[x-w*.9,y+.035],[x,y+.161],[x+w*.894,y+.035],[x+w,y+.052],[x+w*.887,y-.005],[x-w*.888,y-.005]],.159+j*.009,ink);
  for(let f of [-1,0,1])flat(x+f*w*.319,y-.021,.16+j*.009,.016,.046,amber)
 }
 flat(x,2.553,.187,.014,.217,ink);
 for(let [x,y] of [[-.447,2.616],[-.252,2.733],[-.068,2.515]])poly([[x-.111,y+.035],[x,y+.019],[x+.079,y+.069],[x,y-.022]],.21,ink);
 // A pair of brush-style characters, read right to left.
 const glyph=(x,y,segments)=>{
  for(const line of segments)for(let j=2;j<line.length;j+=2){
   const xy=n=>v(x+.049*line[n],y-.05*line[n+1],.171);
   tube(g,xy(j-2),xy(j),.019,ink,7);blob(g,xy(j),.019,.019,.019,ink,true)
  }
 };
 glyph(.065,3.441,[[0,0,11,0],[3.9,0,3.9,4.8,3.4,6.48,2.3,7.9],[6.9,0,6.9,6.39,7.4,6.9,9.7,6.9],[.8,3,10.1,3,10.1,9.98,.8,9.98,.8,2.91]]);
 glyph(-.662,3.44,[[0,0,1,1],[0,3,1,4],[0,9,1.6,6],[2.28,2.6,6.27,2.6],[4.38,0,4.38,5.36],[2.72,5.36,5.71,5.36,5.71,8.67,2.72,8.67,2.72,5.36],[6.4,10,7.21,7.2,7.21,.31,10.72,.31,10.72,10.05,9.37,10.05],[7.21,3.28,10.72,3.28],[7.21,6.4,10.72,6.4]]);
 flat(0,.706,.084,1.58,.372,red);
 for(let k of [-1,1])for(let j=0;j<3;j++)flat(k*.446,.706+.057*(j-1),.108,.479-.11*abs(j-1),.016,cream);
 box(g,v(0,4.033,0),1.76,.602,.074,green);
 for(let j=0;j<3;j++)flat(0,4.14-j*.102,.054,1.39-j*.226,.017,amber);
 flat(0,.706,.12,.178,.178,cream).rotation.z=PI/4;
 for(let j=0;j<3;j++)flat(0,3.635+.055*j,.062,2.069-.146*j,.074,j===1?brass:ink)
}
