import * as T from '../vendor/three.module.js';
import {road,lakeLevel as L} from '../06_Scenes/path.js';
import {v,tau,seed,r,choose,part,blob,box,limb,painter} from './shapes.mjs';
const {sin,cos,abs,sqrt,PI}=Math,col=h=>new T.Color(h);
const paving=[0xb7a993,0xa8987a,0xc2b29c,0xb7aa8a,0xb1a48e],rock=[0x767965,0x8c8269,0x9b8970,0x838270];
function pier(g){
 const timber=[0x985e37,0xad7144,0x764728,0xaf7641,0x996139];
 for(const s of [-1,1]){
  box(g,v(s*.74,-.298,0),.127,.204,3.72,0x552d1a);
  for(const j of [-1,0,1]){
   const x=s*.926,z=j*1.58;
   limb(g,v(x,-1.04,z),v(x,.173,z),.084,.083,0x553423,10);
   for(let k=0;k<5;k++)limb(g,v(x,.012+.024*k,z),v(x,.033+.024*k,z),.096,.096,k%2?0xad8954:0xceac73,10);
   blob(g,v(x,.169,z),.083,.021,.083,0x8b5e37)
  }
 }
 for(let j=-9;j<=9;j++){
  box(g,v(0,-.138,j*.193),r(1.91,2.04),.116,.186,choose(timber));
  for(const s of [-1,1])box(g,v(.728*s,-.077,j*.193),.031,.008,.033,0x4b3d2a)
 }
}
function stall(root){
 const stand=part(root,'SilkFrame');pier(stand);
 const pole=(x,y,x2,y2,w)=>limb(stand,v(x,y,0),v(x2,y2,0),w,w*.92,0x82512a,10);
 for(const d of [-1,1]){
  const x=.827*d;pole(x,-.08,x,3.64,.043);
  for(let k=0;k<=10;k++)pole(x,k*.353-.017,x,k*.353+.012,.049);
  for(let i=0;i<5;i++)pole(x,3.38+.019*i,x,3.4+.019*i,.052);
  for(const side of [-1,1])limb(stand,v(x,-.09,side*.42),v(x,.54,0),.028,.029,0x62421c)
 }
 pole(-1.013,3.437,1.013,3.437,.047);
 // Woven panels: arced selvage, narrow stripes and a repeating lozenge brocade.
 for(let k=0;k<2;k++){
  const name=['Saffron','Madder'][k],g=part(stand,name),face=painter(g,'Loom');
  const width=k?.796:.421,offset=k?.287:-.483,len=k?2.93:2.46;
  const at=(u,w,d=0)=>{
   let x=(u-.5)*width,y=3.469-w*len+.036*w*w*sin(u*8.1);
   let z=.046+(.018+.025*w)*sin((k?19:10)*u+3.4*w)+.082*w*w+d;
   return v(x+offset,y,z)
  };
  const shade=k?0xb0232e:0xe79626;
  face.grid(32,42,(u,w)=>[at(u,w),col(shade).multiplyScalar(.793+.16*cos((k?19:10)*u+3.4*w)+.15*w)]);
  for(const s of [0,1])for(let [start,extent,c] of [[0,.033,0x552735],[.034,.017,0xffcd69],[.076,.007,0xffce79]]){
   face.grid(1,32,(u,t)=>[at(abs(s-start-extent*u),t,.004),c]);
  }
  for(let i=0;i<6;i++)face.grid(28,1,(u,t)=>[at(u,.913+.013*i+t*.007,.004),i%2?0x632738:0xffdb77]);
  for(let i=0;i<5;i++){
   const mid=.086+i*.181;
   for(let j=0;j<3;j++)face.grid(40,1,(u,t)=>{
    const a=tau*u,rad=(j===0?.363:j===1?.311:.174)+.017*t+.03*cos(a*8);
    return [at(.5+rad*cos(a),mid+rad*sin(a)*.183,.006),j===1?0xf3ac40:0xffda7b]
   });
   for(let j=0;j<8;j++)face.grid(6,2,(u,t)=>{
    const a=j*PI/4+(t-.5)*.5*sin(PI*u),rad=.017+u*.21;
    return [at(.5+rad*cos(a),mid+rad*sin(a)*.183,.008),0xffcf75]
   });
  }
  for(let i=0;i<18;i++){const p=at((i+.5)/18,.998);limb(g,p,p.clone().add(v(0,r(-.16,-.08),.008)),.007,.004,0xd59642,4)}
  face.end()
 }
}
function coast(root){
 const g=part(root,'Wharf');
 box(g,v(10.5,-.447,-7.1),38,1.12,14.55,0x8d785d);
 box(g,v(10.5,.1,-6.84),38,.081,14.1,0xddc399);
 for(let j=0;j<4;j++){
  for(let x=-8.5;x<29.49;){
   const w=Math.min(29.5-x,r(.62,1.49));
   box(g,v(x+w*.5,.04-.22*j,.281),w-.009,.209,.327,j<2?choose(paving):choose(rock));x+=w;
  }
 }
 for(let x=-8.5;x<29;x+=.89)box(g,v(x+.44,.138,.221),.878,.086,.53,choose(paving));
 for(let x of [-5.35,5.75,14.91,24.84]){
  for(let j=0;j<6;j++)box(g,v(x,.07-.146*j,.61+j*.344),2.7,.172,.366,choose(paving));
  for(let s of [-1,1])for(let i=0;i<3;i++)box(g,v(x+s*1.34,.12-i*.279,.774+i*.685),.187,.342,.69,0x9f9174)
 }
 for(let i=0;i<220;i++){
  const x=r(-13.8,33),z=(x<-8.42||x>29.43)?r(-9,-.28):r(.4,.87),s=z<0?r(.8,1.8):r(.11,.41);
  if(z>0&&[-5.35,5.75,14.91,24.84].some(c=>abs(c-x)<1.43))continue;
  blob(g,v(x,L+r(-.16,.11),z),1.48*s,s,s*.9,choose(rock),true)
 }
 const dock=part(root,'Pier');pier(dock);
 const packs=part(root,'Bales');
 for(const [x,y,z,size] of [[-.34,0,0,1],[.33,0,.13,.94],[-.02,.304,.08,.81]]){
  const w=.642*size,h=.31*size,d=.57*size;
  box(packs,v(x,y+h/2,z),w,h,d,choose([0xb9814a,0xbb844c,0x8e5734]));
  for(let k=0;k<6;k++)box(packs,v(x,y+k*.051*size,z),w+.008,.014,d+.009,0x73472b);
  for(let s of [-1,1])box(packs,v(x+s*w*.3,y+h/2,z),.026,h+.025,d+.03,0xe6c283)
 }
 const row=part(root,'Hamlet');
 for(let j=0;j<6;j++){
  let x=j*4.12-10.3,z=r(-.63,.62),h=r(2.44,4.14);
  box(row,v(x,h/2,z),4.13,h,3.62,choose([0xe1ccab,0xc2ab91,0xd0c1aa]));
  for(let side of [-1,1])box(row,v(x,h+.44,z+side*1.08),4.44,.15,2.416,0x35424a).rotation.x=side*.42;
  box(row,v(x,h+.994,z),4.37,.139,.154,0x333539);
  for(let b=-1;b<2;b++){
   box(row,v(x+1.25*b,h-1.074,z+1.836),.81,1.23,.096,0x614031);
   for(let q=-2;q<=2;q++)box(row,v(x+1.25*b+q*.15,h-1.074,z+1.896),.08,1.037,.048,0x996949)
  }
 }
}
function trail(root){
 const g=part(root,'Embankment'),p=painter(g,'Gravel');
 p.grid(103,14,(u,t)=>{
  const x=85+u*43,z=(t-.5)*3.46;
  const c=col(0xefd7aa).lerp(col(0xc4b483),Math.min(1,abs(z)*.48+.15*sin(5*x+z*4)));
  if(abs(z)>1.2)c.lerp(col(0x98a253),r(.1,.92));
  return [v(x,-Math.max(0,abs(z)-1.45)*.26,road(x)+z),c.multiplyScalar(r(.91,1.03))]
 },true);
 for(let s of [-1,1]){
  p.grid(119,3,(u,t)=>{const x=85+u*43;return [v(x,-.06-t,road(x)+s*(1.62+t*.26)),0x6a6255]},s===1);
  for(let j=0;j<3;j++)for(let x=76.92;x<110;x+=.657){
   let a=x+.329;
   box(g,v(a,-.118-.248*j,road(a)+s*(1.63+.067*j)),.65*Math.hypot(1,.01*(a-10)),.24,.339,choose(paving)).rotation.y=-Math.atan((a-10)*.01)
  }
  for(let x=66.555;x<110;x+=.661){
   box(g,v(x,-.046,road(x)+s*1.613),.659*Math.hypot(1,.01*(x-10)),.107,.45,choose(paving)).rotation.y=-Math.atan((x-10)*.01)
  }
 }
 p.end()
}

function autumn(root){
 const g=part(root,'GoldenTree'),crown=painter(g,'Canopy'),bark=0x563829;
 const tr=[v(0,-.31,0),v(-.115,1.24,.07),v(.17,2.1,0),v(.25,2.8,.08),v(.095,3.91,.027),v(.35,4.5,.13)];
 const trunk=painter(g,'PlaneBark',false);
 const stem=new T.CatmullRomCurve3(tr);
 trunk.grid(34,30,(u,t)=>{
  const a=tau*u,p=stem.getPoint(t),q=.041+.148*(1-t)+.198*Math.exp(-t*14);
  const ridge=cos(15*a+1.64*sin(5*t+a))+.51*sin(26*a+10*t);
  const rad=q*(1+.058*ridge);
  return [v(p.x+rad*sin(a),p.y,p.z+rad*cos(a)),col(0x633924).multiplyScalar(.92+.23*ridge+r(-.13,.14))]
 });
 trunk.end();
 for(let i=0;i<8;i++){
  const a=tau*i/8;limb(g,v(.359*cos(a),-.037,.372*sin(a)),v(-.032,.36,0),.091,.069,0x63412e,6)
 }
 for(let j=0;j<13;j++){
  const k=1+Math.floor(j/3.25),a=j*2.4,dx=cos(a),dz=sin(a);
  const elbow=tr[k].clone().add(v(dx*r(.43,.77),r(.56,1.08),dz*.59));
  limb(g,tr[k],elbow,.12-k*.013,.061,bark);
  for(let i=0;i<4;i++){
   const b=a+(i-1.5)*.52,tip=elbow.clone().add(v(cos(b)*r(.6,1.28),r(.38,1.07),sin(b)*r(.57,1.12)));
   limb(g,elbow,tip,.056,.017,0x63442b,5);
   for(let sprig=0;sprig<6;sprig++){
    let end=tip.clone().add(v(r(-.58,.58),r(-.34,.37),r(-.56,.56)));
    limb(g,tip,end,.018,.006,0x78532f,4);
    const base=choose([0xd98021,0xf6ad39,0xf99d07,0xfbc73d,0xd66618,0xdc4816]);
    for(let n=0;n<17;n++){
     const beta=r(0,tau),t=r(-1.42,1.42),d=r(.026,.325),sz=r(.053,.139);
     const p=end.clone().add(v(cos(beta)*cos(t)*d,d*sin(t),sin(beta)*cos(t)*d));
     const color=col(base).lerp(col(t>-.1?0xffdc4e:0x973214),r(.06,.64)),turn=r(-1.43,1.43);
     crown.grid(1,2,(u,w)=>{
      const width=(u-.5)*(w===.5?1.06:.016)*sz;
      const l=(w-.5)*2*sz;
      return [v(p.x+cos(beta)*l-sin(beta)*width,p.y+sin(turn)*l+.45*width+sz*.24*sin(PI*w),p.z+sin(beta)*l+cos(beta)*width),color.clone().multiplyScalar(.74+.36*w)]
     });
    }
   }
  }
 }
 crown.end();
 const leaf=part(root,'LooseLeaf'),p=painter(leaf,'Leaf');
 p.grid(3,4,(u,t)=>[v((u-.5)*.112*sin(t*PI)*(.84+.16*cos(9*u)),.023*sin(u*PI)*sin(t*PI),t*.161-.079),t<.5?0xffb218:0xffdb5a]);p.end();
 const rsh=part(root,'Reeds'),reeds=painter(rsh,'Plumes');
 for(let i=0;i<48;i++){
  const h=r(.21,.82),x=r(-.64,.64),z=r(-.25,.25),dx=r(-.25,.24);
  const pos=(w,t)=>v(x+dx*t*t+w,h*t,z+.08*t);
  reeds.grid(1,4,(u,t)=>[pos((u-.5)*.033*(1-.73*t),t),t>.5?0xb3984c:0x777333]);
  if(i%3===0)for(let a of [0,1,2]){
   const f=pos(0,1);
   reeds.grid(1,4,(u,t)=>[v(f.x+dx*t*.52+(u-.5)*.064*sin(PI*t)+.027*(a-1)*t,f.y+.195*t,f.z+.064*sin(4*a)*t),t<.23?0xca8d4b:0xffedc4]);
  }
 }
 reeds.end();
}
function ridge(root){
 const g=part(root,'IslandPines'),p=painter(g,'Outcrop');
 p.grid(96,17,(u,w)=>{
  const a=tau*u,m=1-w,rad=m*(1+.04*sin(6*a)+.045*cos(3*a+.3));
  const y=-1.17+6.84*(1-m*m)+.57*sin(4*a)*m+r(-.18,.21);
  return [v(12.6*cos(a)*rad,y,6.7*sin(a)*rad),y<.14?0x7c7566:y<1.4?0x74673d:choose([0x596242,0x505846,0x515738])]
 },true);
 p.end();
 for(let j=0;j<183;j++){
  const a=r(0,tau),d=r(.88,1.03),w=r(.19,.84);
  blob(g,v(12.45*d*cos(a),-.37+r(-.37,.48),6.67*d*sin(a)),1.34*w,w*.79,.94*w,choose(rock),true)
 }
}
export function buildYuanShore(){
 seed(1321);const root=new T.Group();root.name='BrocadeQuay';
 stall(root);coast(root);trail(root);autumn(root);ridge(root);return root
}
