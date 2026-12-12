/**
 * Southern Song West Lake. Wu Zimu, Mengliang lu, juan 12, 湖船
 * https://zh.wikisource.org/zh-hans/夢粱錄/卷12#湖船
 * Carved railings, painted brackets and small boats with blue fabric awnings
 * are documented. Hull lines, sizes, cabin, colours and fittings are original
 * scenic interpretations, not measurements of a named historical vessel.
 * Local metres: +X bow, Y=0 waterline, +Z near side.
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau} from './shapes.mjs';
const {sin,cos,abs,pow,PI}=Math;
const chestnut=0x804324, cedar=0xa85e33, teak=0xc7884f, umber=0x4d271e,
  ink=0x172f38, pine=0x134946, jade=0x236960, grey=0x487779,
  wine=0x703431,red=0xb03f29, coral=0xe26334, ivory=0xffe9bf,
  gold=0xe6af55, ochre=0xc8803d, pale=0x96b5a1, blue=0x225475;
const sides=[-1,1];
const tint=(c,k)=>new T.Color(c).multiplyScalar(k);
const block=(g,x,y,z,w,h,d,c)=>box(g,v(x,y,z),w,h,d,c);
const bar=(g,a,b,r,c,k=7)=>limb(g,v(...a),v(...b),r,r,c,k);
function tube(g,ps,r,c,u=16){
 const curve=new T.CatmullRomCurve3(ps);
 return put(g,new T.TubeGeometry(curve,u,r,5),c)
}
function turned(g,x,y,z,rows,c,n=12){
 const geo=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n);
 return put(g,geo,c,v(x,y,z));
}
function loft(g,n,m,f,rev=false){
 const p=painter(g,'PaintedWood');p.grid(n,m,f,rev);return p.end();
}
function hull(g,small=false){
 const L=small?1.75:3, B=small?.477:.784;
 const half=u=>B*(1-(small?(u>0?.98:.81):(u>0?.84:.52))*pow(abs(u),small?2.32:3.38));
 const top=u=>(small?.251:.421)+pow(abs(u),3)*(u>0?(small?.24:.203):.136);
 const floor=u=>(small?-.15:-.225)+.20*u**4;
 const shell=(u,f,s,d=0)=>v(u*(L-(1-f)*(.09+.105*u*u)),
   floor(u)+(top(u)-floor(u))*f,s*(half(u)*(.59+.41*pow(f,.58))+d));
 const row=small?[0x42291d,0x99552d,0xc78348,0x95532b,ink]:[0x331e19,0x63392b,0x874428,wine,pine];
 for(const s of sides){
  for(let j=0;j<5;j++){
   loft(g,36,2,(a,b)=>{
    const u=2*a-1;
    return [shell(u,(j+b)/5,s,.005*sin(PI*b)),tint(row[j],(.73+.32*b)*(.96+.05*sin(a*18+j*3)))];
   },s<0);
  }
  for(const [f,c,r] of [[.58,umber,.013],[.785,gold,.012],[.965,small?teak:gold,.008],[1,small?chestnut:ink,.027]]){
   tube(g,Array.from({length:13},(_,i)=>shell(i/6-1,f,s,.008)),r,c,32);
  }
  if(!small)for(let i=-8;i<=8;i++){
   const u=i*.11;
   loft(g,2,1,(a,b)=>[shell(u+(a-.5)*.046,.883+(2*b-1)*.049*(1-abs(a-.5)*1.98),s,.011),gold],s<0);
  }
  loft(g,8,4,(a,b)=>[shell(s,b,2*a-1),tint(chestnut,.7+.21*b)],s>0);
  bar(g,shell(s,1,1),shell(s,1,-1),.027,ink);
 }
 loft(g,24,1,(a,b)=>[shell(a*2-1,0,2*b-1),umber],false);
 // Longitudinal plank deck with a fine bevel between planks.
 const boards=small?7:13;
 for(let j=0;j<boards;j++){
  loft(g,28,2,(a,b)=>{
   const u=2*a-1;
   return [v(L*u,top(u)-.022+.004*sin(PI*b),half(u)*((j+b)*2/boards-1)),
    tint(j%3?teak:cedar,.82+.13*sin(PI*b)+.06*sin(a*14+j))];
  },true)
 }
 for(const s of sides){
  const x=L*(s>0?.87:-.88),y=top(x/L)-.021;
  block(g,x,y+.078,0,.077,.16,.083,chestnut);
  block(g,x,y+.124,0,.074,.052,.271,ink)
 }
 return {half,top,L};
}

function rails(g,h){
 for(const s of sides){
  const pos=(x,k)=>v(x,h.top(x/h.L)+k,s*(h.half(x/h.L)-.057));
  const posts=[-1.81,-1.32,-.83,-.34,.15,.64,1.13,1.62,2.05,2.43];
  for(const x of posts){
   const y=h.top(x/h.L),z=pos(x,0).z;
   block(g,x,y+.146,z,.048,.35,.048,red);
   block(g,x,y+.285,z,.067,.042,.066,ink);
   blob(g,v(x,y+.328,z),.039,.045,.039,gold,true);
  }
  for(let i=1;i<posts.length;i++){
   const a=posts[i-1],b=posts[i],m=(a+b)/2;
   for(const [y,r,c] of [[.062,.022,cedar],[.247,.026,red],[.273,.011,gold]])
    bar(g,pos(a,y),pos(b,y),r,c,6);
   for(const d of [-1,1])for(const Y of [.07,.236])
    bar(g,pos(m,Y),pos(m+d*(b-a)*.39,.154),.011,ochre,5);
   blob(g,pos(m,.154),.041,.041,.021,jade,true)
  }
 }
}
function canopy(g){
 // Painted lightweight hipped roof. Each surface is bounded by a raised rib.
 const roof=(u,t,s)=>{
  const a=u*2-1, x=a*(1.11+.704*t)-.086;
  const lift=.219*pow(abs(a),3.2)*(.37+.63*t);
  return v(x,2.069-.42*t+.135*t*t+lift,s*.876*t)
 };
 for(const s of sides){
  loft(g,36,10,(u,t)=>[roof(u,t,s),tint(pine,1.07-.30*t+.055*cos(u*PI*48))],s>0);
  loft(g,36,1,(u,t)=>[roof(u,1,s).add(v(0,-.082*t,0)),t?ink:jade],s<0);
  for(let k=0;k<=22;k++){
   const p=Array.from({length:5},(_,i)=>roof(k/22,i/4,s));
   tube(g,p,k===0||k===22?.028:.012,k===0||k===22?gold:grey,7);
  }
  const trim=Array.from({length:15},(_,i)=>roof(i/14,1,s));
  tube(g,trim,.022,ink,24);
  tube(g,trim.map(p=>p.clone().add(v(0,-.066,0))),.014,gold,24);
  // The two triangular ends converge on the same four hip rafters.
  const cap=(a,t)=>v(-.086+s*(1.11+.704*t),
   2.069-.42*t+.135*t*t+.219*(.37+.63*t)-.154*t*(1-a*a),.876*a*t);
  loft(g,16,8,(u,t)=>[cap(u*2-1,t),jade],s>0);
  for(let j=-5;j<=5;j++)tube(g,Array.from({length:5},(_,i)=>cap(j/6,i/4)),.013,pine,6);
  const eave=Array.from({length:13},(_,i)=>cap(i/6-1,1));
  tube(g,eave,.035,ink,20);
  tube(g,eave.map(p=>p.clone().add(v(0,-.03,0))),.012,gold,20);
  block(g,-.084,1.673,.595*s,3.124,.094,.104,pine);
  block(g,-.084,1.70,.652*s,3.103,.022,.017,gold);
 }
 const ridge=Array.from({length:13},(_,i)=>roof(i/12,0,1));
 tube(g,ridge,.053,ink,24);
 tube(g,ridge.map(q=>q.clone().add(v(0,.043,0))),.018,gold,24);
 for(const s of sides){
  const x=-.086+s*1.11;
  tube(g,[v(x,2.14,0),v(x+s*.096,2.181,0),v(x+s*.108,2.268,0)],.031,jade,8);
  blob(g,v(x+s*.109,2.259,0),.036,.054,.036,gold)
 }
}
function pavilion(g){
 const posts=[-1.467,-.544,.381,1.305];
 for(const s of sides){
  const z=s*.597;
  for(const x of posts){
   bar(g,[x,.39,z],[x,1.721,z],.042,red,10);
   for(const y of [.461,.703,1.49,1.579])bar(g,[x,y,z],[x,y+.028,z],.051,gold,10);
   block(g,x,1.59,z,.186,.075,.116,jade);
   block(g,x,1.641,z,.307,.054,.119,chestnut);
   block(g,x,1.708,0,.083,.077,1.535,cedar);
   for(const d of sides)bar(g,[x,1.43,z],[x+d*.177,1.632,z],.021,gold,6);
  }
  // Folded, hand-tied ivory drapes at both ends, with warm ochre edges.
  for(const d of sides){
   const x=d>0?posts.at(-1):posts[0];
   const sheet=(u,t)=>{
    const w=.161+.286*t*t+.104*Math.exp(-(((t-.16)/.177)**2));
    return v(x-d*(w*u-.027),.721+t*.92+.043*cos(PI*u)*((1-t)**3),
      z+s*(.048+.024*sin(t*PI)+(.016+.018*t)*cos(u*7*PI+t*2)));
   };
   loft(g,24,18,(u,t)=>[sheet(u,t),tint(ivory,.83+.18*cos(u*7*PI+t*2))],d*s>0);
   tube(g,Array.from({length:12},(_,i)=>sheet(1,i/11)),.01,gold,14);
   tube(g,Array.from({length:10},(_,i)=>sheet(i/9,.372).add(v(0,0,.017*s))),.022,red,14);
   tube(g,[sheet(.35,.37),sheet(.62,.31).add(v(0,0,.041*s)),sheet(.54,.14).add(v(0,0,.044*s))],.01,red,7);
  }
  for(let j=0;j<3;j++){
   const x=posts[j]+.044;
   const fold=(u,t)=>v(x+.834*u,1.635-t*(.063+.084*sin(PI*u)),z+s*(.026+.014*sin(31*u)));
   loft(g,22,4,(u,t)=>[fold(u,t),tint(j===1?jade:wine,.75+.19*sin(u*31))],s>0);
   tube(g,Array.from({length:13},(_,i)=>fold(i/12,1)),.012,gold,16);
  }
  // Cushioned benches and narrow slatted backrests.
  block(g,-.082,.588,s*.439,2.409,.071,.265,chestnut);
  block(g,-.082,.642,s*.439,2.354,.051,.244,0xcd7350);
  for(const x of [-1.15,-.426,.3,1.03])block(g,x,.469,s*.45,.066,.185,.223,umber);
  for(let i=0;i<=16;i++)block(g,-1.247+.145*i,.76,s*.566,.026,.26,.024,cedar);
  block(g,-.088,.897,.566*s,2.472,.042,.05,teak)
 }
 // Low tea table with celadon ewer, cups and a shallow dish.
 block(g,.071,.732,0,.71,.052,.471,cedar);
 for(const s of sides)for(const d of sides)block(g,.071+.27*s,.565,.168*d,.044,.324,.044,umber);
 turned(g,-.086,.758,0,[[.047,0],[.065,.032],[.073,.098],[.037,.144],[.037,.184],[.009,.201],[0,.216]],pale);
 tube(g,[v(-.05,.81,0),v(.01,.837,0),v(.052,.934,0)],.017,pale,9);
 tube(g,[v(-.118,.825,0),v(-.192,.873,0),v(-.13,.904,0)],.012,pale,10);
 for(const d of sides){
  turned(g,.148,.758,d*.132,[[.021,0],[.032,.016],[.044,.049],[.036,.049],[.021,.019],[0,.019]],ivory);
 }
 turned(g,.291,.76,0,[[.036,0],[.107,.023],[.105,.029],[.027,.012],[0,.012]],jade)
}
function lantern(g){
 bar(g,[0,0,0],[0,-.16,0],.008,umber);
 turned(g,0,-.392,0,[[0,0],[.064,0],[.101,.054],[.114,.13],[.096,.194],[.054,.248],[0,.248]],coral,12);
 for(const h of [-.403,-.16])bar(g,[0,h,0],[0,h+.025,0],.069,gold,10);
 for(let j=0;j<6;j++){
  const a=j*PI/3;
  tube(g,[[.057,-.39],[.102,-.328],[.114,-.256],[.093,-.194],[.055,-.149]].map(([r,y])=>v(cos(a)*r,y,sin(a)*r)),.005,ochre,6)
 }
 bar(g,[0,-.404,0],[0,-.452,0],.007,wine);
 turned(g,0,-.573,0,[[.024,0],[.015,.107],[.022,.116],[0,.139]],red,8)
}

function scull(g,h){
 const pivot=v(-2.415,.822,.549);
 const o=part(g,'SternOar');o.position.copy(pivot);
 const d=v(-1.039,-.987,.482),axis=d.clone().normalize();
 const side=v(.25,.135,.924).cross(axis).normalize(),normal=side.clone().cross(axis).normalize();
 const at=t=>d.clone().multiplyScalar(t);
 bar(g,[-2.415,h.top(-2.415/3)-.029,.533],pivot,.037,umber,9);
 blob(g,pivot,.061,.052,.055,gold);
 bar(o,at(-.525),at(.74),.026,teak,10);
 bar(o,at(-.531),at(-.356),.031,wine,9);
 const rows=[[.6,.026],[.72,.061],[.92,.083],[1.021,.082],[1.06,.056],[1.068,.002]];
 loft(o,10,rows.length-1,(a,t,i,j)=>{
  const [f,w]=rows[Math.round(t*(rows.length-1))];
  return [at(f).addScaledVector(side,w*cos(a*tau)).addScaledVector(normal,.012*sin(a*tau)),j>2?chestnut:cedar]
 });
}
function little(g){
 hull(g,true);
 // A taut blue cloth shade for one or two guests, distinct from a rigid cabin.
 const awning=(u,t)=>v(-1.05+1.55*u,1.109+.165*sin(PI*t)-.052*sin(PI*u)**2+.021*cos(u*25),.968*(t-.5));
 loft(g,32,14,(u,t)=>[awning(u,t),tint(blue,.98+.114*cos(u*25))],true);
 for(const s of sides){
  const x=s>0?.481:-1.026;
  for(const d of sides){
   bar(g,[x,.233,d*.36],[x,1.156,d*.438],.017,teak,8);
   tube(g,[v(x,.65,d*.39),v(x+s*.18,.445,d*.356),v(x+s*.342,.278,d*.3)],.008,ochre,8);
  }
  tube(g,Array.from({length:12},(_,i)=>awning(s>0?1:0,i/11)),.016,gold,15);
  const flap=(u,t)=>awning(u,s>0?1:0).add(v(0,-t*(.088+.038*sin(u*PI*5)**2),.011*s*t));
  loft(g,32,3,(u,t)=>[flap(u,t),t<1?blue:grey],s>0);
  tube(g,Array.from({length:23},(_,i)=>flap(i/22,1)),.009,pale,24);
  block(g,-.28+s*.385,.332,0,.283,.124,.663,chestnut);
  block(g,-.28+s*.385,.411,0,.24,.038,.599,0xcb9360);
 }
 bar(g,[-1.61,.416,-.242],[1.028,.312,-.358],.017,teak);
 // Woven creel and freshly gathered lotus flowers.
 turned(g,.792,.284,.073,[[.116,0],[.164,.079],[.174,.235],[.161,.239],[.139,.076],[0,.029]],ochre,14);
 for(let j=0;j<4;j++){
  const ring=put(g,new T.TorusGeometry(.164+j*.003,.007,5,14),gold,v(.792,.37+j*.044,.073));
  ring.rotation.x=PI/2;
 }
 for(let j=0;j<4;j++){
  const tip=v(.976+j*.047,.661+.115*sin(3.79*j),.08+.093*cos(j*1.724));
  bar(g,[.754,.367,.052],tip,.007,jade,5);
  for(let i=0;i<6;i++){
   const a=tau*i/6,p=tip.clone().add(v(.03*cos(a),.024,.03*sin(a)));
   const petal=blob(g,p,.021,.063,.026,j%2?0xf19b85:0xffdac0,true);
   petal.rotation.z=-.51*cos(a);petal.rotation.x=.51*sin(a);
  }
 }
}

export function buildSongBoat(){
 const root=new T.Group();root.name='LinAnBoats';
 const boat=part(root,'PleasureBoat'),skiff=part(root,'LittleBoat');
 const h=hull(boat);
 rails(boat,h);canopy(boat);pavilion(boat);scull(boat,h);
 for(const s of sides){
  const lamp=s>0?part(boat,'SongLantern'):new T.Group();
  if(s<0)boat.add(lamp);
  lamp.position.set(1.454,1.79,.657*s);lantern(lamp);
 }
 little(skiff);return root
}
