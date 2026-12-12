import * as T from '../vendor/three.module.js';
import {v,tau,r,choose,seed,part,put,blob,box,limb,painter} from './shapes.mjs';
import {station,inlet} from '../06_Scenes/coopPath.js';
const {PI,cos,sin,abs,pow}=Math,C=h=>new T.Color(h),sides=[-1,1];
const stone=[0x968564,0x6d715e,0x796b53,0x97846d,0x847a65];
const tan=0xc7ae72,red=0x96351c,bark=0x48381f;
const rod=(g,p1,p2,w,c,n=7)=>limb(g,p1,p2,w,w,c,n);
const at=(u,h,w)=>v(...station(u,h,w).slice(0,3));
function dike(root){
 const g=part(root,'FieldTrack'),p=painter(g,'Earth');
 // The crown remains exactly at y=0 under both tyres.
 p.grid(328,21,(x,d)=>{
  const u=-33+x*147,w=(d-.5)*3.731,depth=Math.max(0,abs(w)-1.132);
  const clr=C(0xe1b67e).lerp(C(0x938148),depth*.79+.133*sin(u*.91+w*1.105));
  if(abs(w)>1.42)clr.lerp(C(0x617837),r(.131,.798));
  return [at(u,-depth*depth*.23,w),clr.multiplyScalar(r(.784,1.116))]
 },true);
 for(let s of sides){
  p.grid(302,6,(x,d)=>{
   const u=-33+x*147,w=s*(1.825+d*.632+.079*sin(u*1.44)*d);
   return [at(u,-.102-d*1.02,w),C(0x66502e).lerp(C(0x767d38),1-d)]
  },s===1);
  for(let i=-20;i<84;i++){
   if(s>0&&inlet(i)<.19)continue;
   const pos=station(i,-.256,s*1.831);
   const base=box(g,v(...pos.slice(0,3)),1.018,.427,.303,choose(stone));base.rotation.y=pos[3];
   for(let j=0;j<2;j++){
    const u=i+.502*j-.257,pos=station(u,-.528,s*1.989);
    box(g,v(...pos.slice(0,3)),.505,.209,.342,choose(stone)).rotation.y=pos[3];
   }
   for(let j=0;j<3;j++)blob(g,at(i+r(-.534,.531),r(-.701,-.423),s*r(1.962,2.256)),r(.136,.44),r(.126,.27),r(.089,.317),choose(stone),true);
  }
 }
 for(let i=0;i<832;i++){
  const u=r(-4,75),w=r(.702,1.446)*choose(sides),b=r(.009,.051);
  blob(g,at(u,-.005,w),b,b*.382,b*.526,choose(stone),true)
 }
 p.end()
}
function jetty(g){
 for(let j=0;j<20;j++)box(g,v(.023*sin(6.34*j),-.038,.201*j),1.81,.108,.187,choose([0x84532f,0xb68853,0x9a603b]));
 for(let s of sides){
  box(g,v(.592*s,-.171,1.922),.171,.22,4.16,0x5f3722);
  for(let z of [.246,2.084,3.773]){
   const p=v(.818*s,-1.106,z);
   rod(g,p,v(p.x,.389,z),.095,bark,10);
   blob(g,v(p.x,.395,z),.098,.017,.093,0xc29151);
   for(let j=0;j<5;j++)rod(g,v(p.x,.103+.028*j,z),v(p.x,.129+.028*j,z),.107,0x9d733f,12)
  }
 }
}
function longWillow(g){
 // Twisted bark channels follow the branch centre line, with a continuous
 // solid core behind the dangling springy curtains used as the transition.
 const a=painter(g,'Trunk');
 const f=(angle,t,off=0)=>{
  const d=.275+.109*(1-t)+.288*pow(1-t,8)+.031*sin(angle*7+.4*sin(11*t))+.013*sin(22*angle+4*t)+off;
  return v(d*cos(angle)+.064*sin(t*6.2),t*5.58-.8,d*sin(angle)+.174*sin(t*5.31))
 };
 a.grid(112,40,(p,t)=>{
  const z=tau*p,grain=sin(54*z+1.98*sin(9*t+.618*cos(z*11)))+.84*cos(z*13-t*4.123);
  return [f(z,t),C(0x604020).lerp(C(0x70692d),.215+.236*sin(z*9+t*7)).multiplyScalar(r(.74,1.161)+.18*grain)]
 },true);
 for(let j=0;j<116;j++){
  const z=j*2.399,t=r(.05,.644),l=r(.025,.334),col=choose([0x926a38,0x432e20,0x694622,0x5b421d]);
  a.grid(2,8,(x,u)=>[f(z+x*.068+.027*sin(u*4),t+l*u,.012+.009*sin(x*PI)),col],true)
 }
 a.end();
 const wisps=painter(g,'SilkenLeaves');
 for(let s of sides)for(let j=0;j<25;j++){
  const k=(j+.3)/25,reach=.218+2.283*k;
  const y=r(3.352,4.781),z=r(-.482,.542),end=v(s*reach,y,z);
  const elbow=v(s*reach*.55,y-.231,z*.413);
  limb(g,v(0,y-1.23,0),elbow,.091,.046,bark,8);limb(g,elbow,end,.045,.014,bark);
  const len=r(1.611,3.383);
  const line=t=>end.clone().add(v(s*(.112*sin(t*6.1)+.181*t),-len*t,.281*sin(t*4+j)+.196*t));
  wisps.grid(1,14,(i,t)=>[line(t).add(v(i*.008,0,0)),0x796321]);
  for(let k=0;k<43;k++){
   const t=(k+r(.09,.881))/43;
   const b=line(t),a=j+2.4*k,l=r(.12,.296),c=choose([0x849325,0x8c9f34,0x99ac37,0x546c24,0xbea53d,0xeab53a]);
   wisps.grid(1,4,(q,w)=>{
    const d=(q-.5)*(.003+.052*sin(w*PI));
    return [b.clone().add(v(l*.548*sin(a)*w+d*cos(a),-l*w*w,l*w*.571*cos(a)-d*sin(a))),C(c).multiplyScalar(.876+.26*w)]
   })
  }
 }
 wisps.end()
}
function egret(g){
 const white=0xfaf8ec,down=0xdedbd2,black=0x171822;
 const bez=(pts,b,c,n=18)=>put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(pt=>v(...pt))),n,b,8),c);
 put(g,new T.SphereGeometry(1,20,12),white,v(0,0,0)).scale.set(.263,.105,.122);
 bez([[.12,.01,0],[.314,.019,0],[.281,.12,0],[.234,.161,0],[.362,.213,0]],.048,white,22);
 put(g,new T.SphereGeometry(1,16,10),white,v(.381,.206,0)).scale.set(.093,.062,.059);
 limb(g,v(.438,.205,0),v(.641,.19,0),.029,.001,0xd58c17,9);
 for(let s of sides){
  blob(g,v(.414,.218,.052*s),.015,.014,.009,black);
  limb(g,v(-.138,-.03,.039*s),v(-.556,-.087,.06*s),.011,.006,black,6);
  for(let a of [-.022,0,.022])rod(g,v(-.55,-.087,.06*s),v(-.631,-.099,.06*s+a),.004,0x9c7426);
  const w=part(g,s===1?'GreatWing':'NearWing');w.position.set(.044,.066,s*.047);
  const f=part(w,s===1?'GreatTip':'NearTip');f.position.set(.033,.034,.383*s);
  for(let j=0;j<21;j++){
   const t=j/20,k=(j-10)/10,tip=j>10;
   const z=tip?.316*k:.383*t*2;
   const wing=tip?f:w;
   const smooth=new T.SphereGeometry(1,12,6);
   const feather=put(wing,smooth,j%3?white:down,v(tip?-.059-.055*k:-.082+.074*t,tip?-.097*k*k:.033*t*2+.025*sin(t*tau),z*s));
   feather.scale.set(.184-.059*k*k,.019,.06);feather.rotation.y=s*(tip?.369+.72*k:-.06+.215*t);
  }
 }
 for(let j=-3;j<=3;j++){
  const o=put(g,new T.SphereGeometry(1,10,5),down,v(-.224,.021,.022*j));
  o.scale.set(.121,.019,.031);o.rotation.y=j*.138
 }
}
function quayProps(g){
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.463,h=1.021-.04*abs(x);
  rod(g,v(x,0,0),v(x,h,0),.026,0x916033);
  for(const y of [.351,.781])rod(g,v(x,y,0),v(x,y+.065,0),.029,0x704321)
 }
 for(const y of [.175,.626])rod(g,v(-.791,y,.037),v(.791,y,.037),.024,0x9a692e);
 for(let i=0;i<17;i++)rod(g,v(-.731+.093*i,.181,.038),v(-.585+.093*i,.631,.038),.011,0x835938)
}
export function buildCoopShore(){
 seed(1956);const root=new T.Group();root.name='SunlitInlet';dike(root);
 jetty(part(root,'LandingStage'));longWillow(part(root,'VeilWillow'));egret(part(root,'LittleEgret'));
 quayProps(part(root,'LowFence'));
 return root
}

export function buildRiverBird(){const g=new T.Group();egret(part(g,'LittleEgret'));return g}
