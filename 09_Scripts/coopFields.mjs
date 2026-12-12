// Small-scale rice grains line the near rows. In the distance, contiguous
// terraced beds take over from individually modelled blade clusters.
import * as T from '../vendor/three.module.js';
import {v,seed,r,choose,part,put,box,blob,limb,painter,tau} from './shapes.mjs';
import {station,edge,fieldY} from '../06_Scenes/coopPath.js';
const {cos,sin,abs,PI,pow}=Math, C=c=>new T.Color(c);
const loc=(u,w,h=0)=>v(...station(u,h+fieldY(u,w),w).slice(0,3));
function fields(root){
 const base=part(root,'TerracedBank'),land=painter(base,'Farmland');
 const bottom=[0x787830,0x7a8b3f,0x8a9c4a,0x9c963c,0x829446,0x78752c];
 const grass=[0x497332,0x53803d,0x3d6d39,0x8f943c,0x66833b];
 land.grid(272,36,(x,y)=>{
  const u=-38+x*164,w=edge(u)+y*81;
  const col=C(choose(w>24?bottom:grass));
  if((u<19&&u>3&&w<12)||(u>22&&u<44&&w<20)||(u>67&&w<11))col.setHex(0xb69866).multiplyScalar(r(.81,1.05));
  return [loc(u,w),col]
 },true);
 land.grid(342,4,(x,t)=>{
  const u=-38+x*164,w=edge(u)-t*(.249+.097*sin(2.8*u));
  return [loc(u,w,-t*1.129),C(0x5e604b).lerp(C(0x473522),t)]
 });
 for(let i=0;i<370;i++){
  const u=r(-4,88),w=edge(u)+.112;
  const s=r(.152,.52);
  blob(base,loc(u,w,r(-.551,-.247)),s,.8*s,s*.83,choose([0x857a5c,0x6e674c,0x8e7757,0x807767]),true);
 }
 // Raised paths, ridged strips of changing altitude, irregular field boundaries.
 const beds=part(root,'RiceTerraces'),p=painter(beds,'Rows');
 for(let j=0;j<7;j++){
  const w0=3.88+j*7.429;
  for(let i=-3;i<7;i++){
   const x=i*14.19+(j%2)*6.65;
   if(j<3&&x<42.57)continue;
   if(j===0||j===1&&x<70.95||j===2&&x<70.95)continue;
   const amber=choose([0xc29a20,0xd5a829,0x9aab38,0xe3bc36,0xc6861b,0xc9aa32,0xb6b942]);
   const bend=(u,k)=>.722*sin(.152*u+.4*k);
   for(let a=0;a<11;a++){
    const w=w0+a*.637;
    p.grid(11,2,(f,t)=>{
     const u=x+f*13.804,sg=sin(t*PI);
     const c=C(amber).multiplyScalar(.53+.418*sg+r(-.091,.144));
     return [loc(u+bend(w,i),w+t*.72+bend(u,j),.126+sg*.55+r(-.07,.076)),c]
    },true)
   }
  }
 }
 for(let k=0;k<4;k++){
  const w=2.567+4.325*k;
  for(let i=0;i<2;i++){
   const x=44.56+11.873*i+.278*k,b=choose([0xb89122,0xc9a633,0xe5b42a,0xc79e1c]);
   p.grid(45,12,(f,g)=>{
    const u=x+11.343*f,d=w+3.798*g;
    const pad=sin(PI*f)**.15*sin(PI*g)**.15;
    const cut=k===0&&i===0?.27:.65;
    return [loc(u,d,pad*cut+r(-.05,.08)),C(b).multiplyScalar(.47+.372*pad+r(-.11,.103))]
   },true)
  }
 }
 land.end();p.end()
}
function rice(g,fine){
 const a=painter(g,'Heads'),leaf=[0xa39926,0x8b9c28,0xc3aa32,0xd0b425,0x798830],stalk=0xb79921;
 for(let i=0;i<(fine?12:20);i++){
  const x=r(-.43,.43),z=r(-.429,.429),height=r(.767,1.104);
  for(let j=0;j<(fine?5:3);j++){
   const angle=j*2.4+x+z*2.1,reach=r(.124,.385),h=r(.63,1.213)*height,col=choose(leaf);
   a.grid(1,fine?4:2,(f,t)=>{
    const w=(f-.5)*(.041+t*.041)*(1-.96*t*t),d=t*t*reach;
    return [v(x+d*cos(angle)+w*sin(angle),h*(1.298*t-.443*t*t),z+d*sin(angle)-w*cos(angle)),C(col).multiplyScalar(.532+.459*t+.118*f)]
   })
  }
  const alpha=2.4*i+.8,df=v(.242*cos(alpha),0,.242*sin(alpha));
  const tip=t=>v(x,height*(.914+.416*t-.536*t*t),z).addScaledVector(df,.083+t);
  const hue=choose([0xffdb5d,0xf7bb37,0xe29c16,0xe5ae35,0xffda51]);
  if(fine){
   limb(g,v(x,.29,z),tip(0),.007,.0045,stalk,4);
   for(let k=0;k<9;k++){
    const u=k/9;
    for(let s of [-1,1]){
     const point=tip(u+.028*s);
     point.x+=s*.017*sin(alpha);point.z-=s*.017*cos(alpha);
     const w=.0125+.0045*sin(PI*u);
     a.grid(1,2,(f,t)=>[point.clone().add(v(w*(f*2-1)*(.43+sin(PI*t)),.023-.061*t,w*(1-2*f)*sin(3.5*k)-.014*sin(t*PI))),C(hue).multiplyScalar(.903-.212*t+.137*f)])
    }
   }
  }
  a.grid(1,5,(f,t)=>[tip(t).add(v(0,(f-.5)*(.038+.036*sin(t*PI)),.021*(f-.5))),C(hue).multiplyScalar(.78+f*.244)])
 }
 a.end()
}
function bund(g){
 const col=[0xc5881e,0xe1b74e,0xf2c758,0xce8932],t=painter(g,'Straw');
 for(let i=0;i<64;i++){
  const a=i*2.399,b=r(.246,.402),y=r(.915,1.199),c=choose(col);
  t.grid(1,4,(x,h)=>{
   const amp=b*(.149+1.334*(h-.675)**2+.426*(1-h));
   return [v(cos(a)*amp+.028*(x-.5),y*h,sin(a)*amp+.03*sin(PI*h)),c]
  })
 }
 for(let y of [.628,.664,.695])put(g,new T.TorusGeometry(.121,.016,5,14),0x74482a,v(0,y,0)).rotation.x=PI/2;
 for(let i=0;i<34;i++)blob(g,v(r(-.129,.129),r(.912,1.108),r(-.124,.124)),.04,.127,.04,choose(col),true);
 t.end()
}
function herb(g,tall){
 const a=painter(g,'Plume');const len=tall?2.36:.649;
 for(let j=0;j<23;j++){
  const x=r(-.256,.255),z=r(-.218,.218),h=r(.565,1.243)*len,theta=j*2.398;
  const f=v(cos(theta),0,sin(theta));
  const stem=t=>v(x,h*t,z).addScaledVector(f,t*t*(tall?.375:.136));
  const col=choose([0x8f8a3c,0x7b8030,0x46633a,0xa4ab47,0x628341]);
  for(let k=0;k<4;k++){
   const d=theta+k*1.627,H=r(.29,.688)*len;
   a.grid(1,5,(p,t)=>{
    let w=(p-.5)*(.015+.061*sin(t*PI)),b=t*t*.55*H;
    return [stem(.093+.079*k).add(v(b*sin(d)+cos(d)*w,H*(1.32*t-.642*t*t),b*cos(d)-sin(d)*w)),C(col).multiplyScalar(.71+.406*t)]
   })
  }
  if(j%3)continue;
  limb(g,stem(0),stem(.5),.006,.005,col,4);
  limb(g,stem(.5),stem(1),.005,.004,col,4);
  for(let n=0;n<11;n++){
   const c=choose([0xf7d79b,0xd3ad6d,0xffedc0]);
   const d=n*2.37;
   a.grid(1,4,(u,t)=>{const span=(u-.5)*(.001+.041*sin(PI*t)),k=(t*.065+.016)*len*.49;
    return [stem(.87+n*.014+.088*t).add(v(k*cos(d)+span*sin(d),len*.062*t,k*sin(d)-span*cos(d))),c]})
  }
 }
 a.end()
}
export function buildCoopFields(){
 seed(1957);
 const root=new T.Group();root.name='Harvest';
 fields(root);rice(part(root,'GoldCluster'),true);rice(part(root,'DistantCluster'),false);
 bund(part(root,'Sheaf'));herb(part(root,'Reed'),true);herb(part(root,'EdgeGrass'),false);
 return root
}
