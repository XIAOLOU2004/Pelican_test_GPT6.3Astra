/**
 * Lake workboats and an unbranded 28-inch roadster, Hangzhou, late 1950s.
 * The fishery is documented. Hull form, loads, and adapting an inland
 * bamboo lift net to a boat are scenic interpretations, not surveyed plans.
 * https://pic.hangzhou.com.cn/hzyx/content/content_8543981_0.html
 * https://www.chiculture.org.hk/tc/china-five-thousand-years/3454
 * https://xinwen.bjd.com.cn/content/s6465e74ae4b02cf67bcf8df2.html
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau,Y} from './shapes.mjs';
const {sin,cos,abs,PI}=Math,sides=[-1,1];
const tar=0x382825,bilge=0x472f22,oak=0x72442b,rail=0x925a33,elm=0xa66d3e,
  bamboo=0xd3a451,joint=0x7b5727,hemp=0xdab776,flax=0xb18452,teal=0x305954,
  cord=0x4b392b,fishnet=0x49605b,red=0x963b2c,ivory=0xf1dbc0;
const rod=(g,a,b,r,c,n=6,r2=r)=>limb(g,a,b,r,r2,c,n);
const block=(g,x,y,z,a,b,c,m)=>box(g,v(x,y,z),a,b,c,m);
function disk(g,a,b,r,c,n=12,r2=r){
 const line=b.clone().sub(a);
 const o=put(g,new T.CylinderGeometry(r2,r,line.length(),n),c,a.clone().lerp(b,.5));
 o.quaternion.setFromUnitVectors(Y,line.normalize());return o
}
function ring(g,p,r,d,c,n=20,k=5,axis=Y){
 const o=put(g,new T.TorusGeometry(r,d,k,n),c,p);
 o.quaternion.setFromUnitVectors(v(0,0,1),axis);return o
}
function curve(g,pts,r,c,n=10,k=5){
 return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,k),c);
}
function grid(g,n,h,fn,rev=false){
 const p=painter(g,'Surface');p.grid(n,h,fn,rev);return p.end()
}
function cane(g,a,b,r,R=r*.73,count=5){
 disk(g,a,b,r,bamboo,9,R);
 for(let j=1;j<count;j++){
  const u=j/count,d=(r+(R-r)*u)*1.146;
  rod(g,a.clone().lerp(b,u-.006),a.clone().lerp(b,u+.006),d,j%2?joint:0x957038,8);
 }
}
function rope(g,x,y,z,r){
 for(let j=0;j<4;j++){
  const o=ring(g,v(x,y+j*.021,z),r*(1-.036*j),.014,j%2?hemp:flax,16,4);
  o.scale.x=1.14;o.rotateZ(.19*j);
 }
 curve(g,[v(x-r,y+.082,z),v(x,y+.1,z+r*.76),v(x+r*.95,y+.078,z),
  v(x+r*1.24,y,z-r*.74),v(x+r*1.44,y,z-r*.62)],.012,hemp,11)
}

// Slightly flared, lapstrake sides. The plank seams, end grain, raised
// sheer and internal frames follow the same stations as the deck.
function hull(g,cargo){
 const l=cargo?2.80:2.47,w=cargo?.84:.72,tint=cargo?teal:0x374c54;
 const width=u=>w*(1-(u<0?(cargo?.41:.49):(cargo?.56:.88))*abs(u)**(cargo?3.1:2.5));
 const top=u=>(cargo?.411:.357)+(u>0?(cargo?.2:.292):.164)*abs(u)**3;
 const base=u=>-.226+.251*abs(u)**3;
 const side=(u,t,s,offset=0)=>v(l*u*(.954+.046*t),base(u)+(top(u)-base(u))*t,s*(width(u)*(.69+.31*t)+offset));
 for(const s of sides){
  const planks=cargo?[bilge,0x76482f,0x875437,elm,teal]:[bilge,0x653d29,0x70442d,0x935934,0x815334];
  planks.forEach((c,j)=>{
   grid(g,26,2,(a,b,i,k)=>{
    const u=a*2-1,p=side(u,(j+b)/5,s,.008*(1-b));
    return [p,new T.Color(c).multiplyScalar((k===0?.68:1)*(.95+.084*sin(i*2+j*1.91)))];
   },s<0);
   grid(g,26,1,(a,b)=>[side(a*2-1,(j+b*.087)/5,s,.01),tar],s<0);
  });
  grid(g,22,1,(a,b)=>[side(2*a-1,.49+.51*b,s,-.029),oak],s>0);
  const rim=[[-.054,-.072],[-.054,.008],[.014,.008],[.014,-.034],[.011,-.058],[-.054,-.072]];
  grid(g,28,5,(a,b,i,j)=>{
   const u=a*2-1,[d,h]=rim[j];
   return [v(l*u,top(u)+h,s*(width(u)+d)),[bilge,elm,tar,cargo?hemp:tint,tar,tar][j]];
  },s>0);
  for(let i=-6;i<=6;i++){
   const u=i/7;
   rod(g,side(u,.44,s,-.081),side(u,.981,s,-.068),.028,rail,5);
   blob(g,side(u,.855,s,.009),.014,.014,.011,tar,true);
  }
  for(const end of sides){
   const x=l*end*.816,z=s*(width(end*.816)-.028),y=top(end*.816);
   disk(g,v(x,y-.089,z),v(x,y+.136,z),.045,oak,8,.039);
   disk(g,v(x,y+.099,z),v(x,y+.136,z),.044,bilge,8);
   for(let i=0;i<3;i++)ring(g,v(x,y+.02+.019*i,z),.043,.009,hemp,8,4);
  }
 }
 for(const s of sides){
  grid(g,10,5,(u,t,i,j)=>[side(s,t,u*2-1),[tar,bilge,oak,rail,oak,tint][j]],s<0);
  block(g,l*s,top(s)-.001,0,.044,.066,width(s)*2+.022,tar);
  const cut=cargo?.767:.715;
  for(let j=0;j<5;j++){
   grid(g,2,1,(a,b)=>{
    const u=(cut+(j+a*.98)*(1-cut)/5)*s;
    return [v(l*u,top(u)-.043,(width(u)-.025)*(b*2-1)),j%2?rail:elm]
   },s>0);
  }
 }
 grid(g,24,1,(a,b)=>[side(a*2-1,0,b*2-1),tar]);
 const count=cargo?26:23;
 for(let i=0;i<count;i++){
  // Cut each board at the local intersection of the hull with y=.24.
  // The bow narrows much faster than the stern, especially on the skiff.
  grid(g,2,1,(a,b)=>{
   const u=.801*((i+a*.98)*2/count-1),t=(.24-base(u))/(top(u)-base(u));
   return [side(u,t,b*2-1,-.012),[0x99653f,0xa16d45,0xa8754b][i%3]];
  },true);
 }
 // Merchant's long sweep or a shorter paddle secured inboard.
 const a=cargo?v(-2.39,.57,-.646):v(-1.832,.493,-.465);
 const b=cargo?v(.596,.462,-.78):v(.983,.412,-.597);
 const line=b.clone().sub(a).normalize();
 rod(g,a,b,.034,elm,9,.025);
 rod(g,b.clone().lerp(a,.08),b,.031,oak,8);
 const blade=blob(g,a.clone().addScaledVector(line,.251),.388,.031,.095,rail);
 blade.quaternion.setFromUnitVectors(v(1,0,0),line);
 for(const t of [.286,.832]){
  const p=a.clone().lerp(b,t);
  for(let j=-1;j<=1;j++)ring(g,p.clone().addScaledVector(line,j*.015),.034,.01,hemp,8,4,line);
  rod(g,p,p.clone().add(v(0,-.203,0)),.021,bilge,6)
 }
}

// Bands of split bamboo around a tapered basket, or a narrow-necked creel.
function basket(g,x,y,z,R,H,kind='plain'){
 const trap=kind==='trap',size=R<.21?16:24;
 const rows=trap?[.71,.8,.92,.986,1,.985,.95,.86,.73,.567,.485,.523]:
  [.711,.759,.817,.863,.903,.937,.965,.988,1,1];
 const last=rows.length-1,upper=R*rows[last];
 const at=(a,j,off=0)=>v(x+(R*rows[j]+off)*cos(a),y+H*j/last,z+(R*rows[j]+off)*sin(a));
 grid(g,size,last,(a,b,i,j)=>[at(a*tau,j),[0xb67e39,0xe7b863,0xc69751,0xf0c573][(j*2+i+(j%2))%4]],true);
 for(let i=0;i<size;i+=2){
  const a=tau*i/size;
  grid(g,1,last,(u,t,k,j)=>[at(a+u*.047,j,j%2?.003:.001),j%2?0xa26f36:0xdeab5b],true);
 }
 for(const j of [0,last-1,last])ring(g,at(0,j).setX(x),R*rows[j],j===last?.014:.009,j===last?bamboo:joint,size,4);
 disk(g,v(x,y+H-.026,z),v(x,y+H-.021,z),upper*.989,bilge,16);
 if(trap){
  disk(g,v(x,y+H-.016,z),v(x,y+H+.013,z),upper,flax,16,.88*upper);
  disk(g,v(x,y+H+.011,z),v(x,y+H+.016,z),upper*.59,tar,16);
  curve(g,[v(x,y+.56*H,z+R),v(x,y+H+.087,z+R*.7),v(x,y+H+.126,z),
   v(x,y+H+.087,z-R*.7),v(x,y+.56*H,z-R)],.012,hemp,13);
  return
 }
 for(const s of sides){
  const q=(a,b)=>v(x+s*R*.964,y+H+b,z+R*a);
  curve(g,[q(-.23,-.05),q(-.2,.031),q(0,.059),q(.2,.031),q(.23,-.05)],.013,flax,8);
 }
 if(kind==='greens'){
  for(let j=0;j<6;j++){
   const a=j*tau/6,head=v(x+R*.527*cos(a),y+H+.015,z+R*.527*sin(a));
   blob(g,head,R*.39,R*.33,R*.39,0x6b873f,true);
   for(let i=0;i<4;i++){
    const b=a+i*1.57,off=v(cos(b),0,sin(b));
    const leaf=blob(g,head.clone().addScaledVector(off,.21*R),R*.178,R*(.38+.074*sin(j+i)),R*.24,
      [0x739840,0x476837,0xabc161,0x638043][i],true);
    leaf.quaternion.setFromUnitVectors(Y,off.multiplyScalar(.57).add(Y).normalize())
   }
  }
  blob(g,v(x,y+H+.056,z),R*.37,R*.33,R*.36,0x9eae4a,true);
 }else{
  for(let j=0;j<19;j++){
   const a=j*2.4,r=R*.83*Math.sqrt(j/19);
   blob(g,v(x+r*cos(a),y+H+.068-.099*r/R,z+r*sin(a)),R*.212,R*.219,R*.211,
    [0xe29937,0xde722c,0xf2b33c,0xc76421][j%4],true)
  }
 }
}

function lift(g){
 // Boom pivots about the trestle. Cancel the angle at the hanging joint
 // so that the net stays level as its centre follows a circular arc.
 const pivot=v(1.58,1.23,0);
 for(const s of sides){
  cane(g,v(1.58,.24,s*.441),v(1.58,1.317,s*.079),.047,.04,4);
  rod(g,v(1.98,.39,s*.238),v(1.58,1.09,s*.154),.026,oak,7);
  block(g,1.58,.261,.43*s,.274,.044,.135,bilge);
 }
 disk(g,v(1.58,1.23,-.181),v(1.58,1.23,.181),.036,bilge);
 const boom=part(g,'LiftBoom');boom.position.copy(pivot);
 cane(boom,v(-1.039,0,0),v(2.601,0,0),.039,.026,11);
 for(const x of [-1.016,-.645,0,2.541])for(let i=-1;i<=1;i++)
  ring(boom,v(x+i*.016,0,0),x>2?.029:.039,.009,x<-.4?cord:hemp,8,4,v(1,0,0));
 const net=part(boom,'LiftNet');net.position.set(2.57,0,0);
 rod(net,v(0,0,0),v(0,-.171,0),.024,cord,7);
 for(const a of sides)for(const b of sides){
  const pt=t=>v(a*(1.425*t-.425*t*t),-.161-.946*t*t,b*(1.425*t-.425*t*t));
  curve(net,Array.from({length:7},(_,i)=>pt(i/6)),.023,bamboo,14,6);
  for(const t of [.297,.578,.804,.964])rod(net,pt(t-.011),pt(t+.011),.027,joint,7);
  blob(net,pt(1),.041,.043,.041,hemp,true)
 }
 for(let i=0;i<3;i++)ring(net,v(0,-.114-.021*i,0),.052,.016,flax,9,4);
 const point=(x,z)=>v(x,-1.107-.149*(2-x*x-z*z)-.144*(1-x*x)*(1-z*z),z);
 const cells=18;
 for(let i=0;i<=cells;i++){
  const u=2*i/cells-1,edge=i===0||i===cells;
  for(let d=0;d<2;d++){
   const pts=Array.from({length:9},(_,j)=>d?point(u,j/4-1):point(j/4-1,u));
   curve(net,pts,edge?.012:.0058,edge?hemp:fishnet,12,4)
  }
 }
 for(const s of sides)for(let j=-3;j<=3;j+=2)for(const p of [point(s,j/4),point(j/4,s)])
  blob(net,p,.026,.028,.027,flax,true);
 // A faint gauze layer makes the fine threads legible against specular water.
 const gauze=grid(net,12,12,(a,b)=>[point(2*a-1,2*b-1),0x406861],true);
 gauze.material=new T.MeshStandardMaterial({transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,roughness:.94});
}

function fishing(g){
 hull(g,false);lift(g);
 basket(g,-.702,.24,.285,.257,.536,'trap');
 basket(g,-.852,.24,-.222,.217,.449,'trap');
 block(g,-1.498,.369,0,.431,.061,1.042,elm);
 rope(g,-1.486,.414,.156,.153);
 // Tied indigo cloth over the aft thwart, with a small landing net.
 disk(g,v(-1.363,.351,-.247),v(-1.09,.351,-.247),.11,0x344a58,12);
 for(const x of [-1.313,-1.137])ring(g,v(x,.351,-.247),.109,.011,hemp,12,4,v(1,0,0));
 rod(g,v(-1.914,.473,.254),v(-.631,.451,.641),.021,elm,8);
 ring(g,v(-.472,.451,.685),.166,.016,oak,16,5);
 for(let i=0;i<8;i++){
  const a=tau*i/8;
  rod(g,v(-.472+.166*cos(a),.451,.685+.166*sin(a)),v(-.468,.303,.707),.006,fishnet,4)
 }
}
function cargo(g){
 hull(g,true);
 for(const [i,x] of [-.85,-.111,.623,1.334].entries()){
  for(const s of sides){
   const r=[.321,.336,.324,.284][i],h=[.415,.463,.41,.38][i]+.04*s;
   basket(g,x,.24,s*(r+.016),r,h,(i+s*.5+1.5)%2?'greens':'fruit');
  }
 }
 block(g,1.927,.425,0,.315,.047,1.102,elm);
 rope(g,1.91,.46,.073,.123);
 cane(g,v(-2.177,.535,.724),v(2.015,.531,.723),.028,.023,12);
 for(const x of [-1.84,1.899])rod(g,v(x,.39,.655),v(x,.529,.724),.031,rail,6);
 for(const x of [-2.562,2.562])block(g,x,.531,0,.086,.121,.08,oak)
}

// 28-inch single-speed roadster. Both feet of the rear stand touch y=0.
const enamel=new T.MeshStandardMaterial({color:0x1c2222,metalness:.38,roughness:.32});
const nickel=new T.MeshStandardMaterial({color:0xcdd2c9,metalness:.54,roughness:.34});
const rubber=0x19191b,iron=0x313737,seat=0x422c23,gold=0xc89a54,spoke=0x989a93;
const Z=v(0,0,1),radius=.3556,axle=.535;
function cycleWheel(g,front){
 const x=front?axle:-axle,C=v(x,radius,0);
 const point=(r,a,z)=>v(x+cos(a)*r,radius+sin(a)*r,z);
 ring(g,C,.3326,.023,rubber,48,8,Z);
 ring(g,C,.313,.013,nickel,40,6,Z);
 disk(g,C.clone().setZ(-.062),C.clone().setZ(.062),.019,nickel,12);
 for(const s of sides){
  ring(g,C.clone().setZ(.0213*s),.325,.0027,0x635f51,40,4,Z);
  disk(g,C.clone().setZ(.034*s),C.clone().setZ(.044*s),.031,iron,12);
  disk(g,C.clone().setZ(.059*s),C.clone().setZ(.073*s),.012,nickel,6);
  for(let i=0;i<18;i++){
   const a=(i+(s>0?.5:0))*tau/18;
   rod(g,point(.025,a+(i%2?.539:-.539),s*.038),point(.314,a,0),.00185,spoke,4)
  }
 }
 const low=front?.717:-.29,high=front?3.476:3.279;
 grid(g,32,6,(a,b)=>[point(.348+.032*sin(PI*b),low+(high-low)*a,.032*cos(PI*b)),0x1b2121]);
 for(const s of sides){
  const end=high-.119;
  const pts=Array.from({length:13},(_,i)=>point(.364,low+(high-low)*i/12,.029*s));
  curve(g,pts,.0035,nickel,28,4);
  rod(g,C.clone().setZ(.05*s),point(.368,end,.031*s),.0047,iron,5);
  if(!front)rod(g,C.clone().setZ(.05*s),point(.369,2.425,.031*s),.0047,iron,5);
 }
 if(!front){
  block(g,-.912,.391,0,.024,.102,.057,iron).rotation.z=.081;
  disk(g,v(-.917,.407,0),v(-.942,.407,0),.028,nickel,12);
  disk(g,v(-.94,.407,0),v(-.953,.407,0),.023,0xa21c14,12,.017)
 }
}
function transmission(g){
 const q=v(-.082,.309,0),rear=v(-axle,radius,0);
 disk(g,q.clone().setZ(-.061),q.clone().setZ(.079),.026,nickel,12);
 const outline=[];
 for(let j=0;j<=16;j++){
  const a=-PI/2+PI*j/16;
  outline.push(v(q.x+.108*cos(a),q.y+.108*sin(a),0));
 }
 for(let j=0;j<=12;j++){
  const a=PI/2+PI*j/12;
  outline.push(v(rear.x+.059*cos(a),rear.y+.059*sin(a),0));
 }
 const skin=[[.046,.995],[.048,1],[.073,1],[.078,.985],[.079,0]];
 grid(g,outline.length,skin.length-1,(u,t,i,j)=>{
  const [z,f]=skin[j],p=v(-.236,.332,0).lerp(outline[i%outline.length],f);
  return [p.setZ(z),j===2?iron:0x1c2324]
 });
 ring(g,q.clone().setZ(.079),.097,.004,iron,26,4,Z);
 ring(g,q.clone().setZ(.079),.083,.0019,gold,26,4,Z);
 rod(g,v(-.49,.38,.079),v(-.206,.374,.079),.0036,gold,5);
 for(const s of sides){
  const a=q.clone().setZ(s*.089),b=a.clone().add(v(.117*s,-.119*s,0));
  disk(g,a,b,.014,nickel,7,.011);
  disk(g,q.clone().setZ(.023*s),q.clone().setZ(.096*s),.017,nickel,8);
  disk(g,b,b.clone().setZ(.213*s),.008,nickel,8);
  for(const t of sides)block(g,b.x+.032*t,b.y,.159*s,.026,.022,.098,rubber);
  for(const z of [.113,.204])block(g,b.x,b.y,s*z,.081,.014,.007,nickel);
 }
}
function roadster(g){
 cycleWheel(g,false);cycleWheel(g,true);
 const bb=v(-.082,.309,0),seatLug=v(-.228,.84,0),head=v(.352,.84,0),fork=v(.395,.707,0);
 for(const [a,b] of [[bb,seatLug],[head,seatLug],[bb,fork],[fork,head]]){
  disk(g,a,b,.0185,enamel,10);
  for(const t of [.057,.931]){
   const u=.004/a.distanceTo(b);
   rod(g,a.clone().lerp(b,t-u),a.clone().lerp(b,t+u),.0196,gold,10)
  }
 }
 disk(g,fork.clone().add(v(.008,-.024,0)),head.clone().add(v(-.011,.03,0)),.024,enamel,12);
 for(const y of [.697,.856]){
  const p=v(.352-.323*(y-.84),y,0);
  disk(g,p,p.clone().add(v(-.003,.011,0)),.028,nickel)
 }
 for(const s of sides){
  const a=v(-axle,radius,s*.055);
  rod(g,a,v(-.085,.313,.026*s),.011,enamel,8,.015);
  rod(g,a,v(-.228,.84,.013*s),.01,enamel,8,.013);
  curve(g,[v(axle,radius,.052*s),v(.467,.42,.055*s),v(.42,.578,.051*s),
    v(.389,.725,.046*s),v(.371,.77,.007*s)],.014,enamel,11,7);
  rod(g,v(.389,.726,.046*s),v(.407,.674,.05*s),.016,nickel,8);
  rod(g,v(.414,.65,.05*s),v(.417,.641,.05*s),.015,gold,8);
  // Carrier, stays and independent twin-legged stand.
  for(const x of [-.782,-.443])rod(g,a,v(x,.774,.089*s),.007,enamel,6);
  curve(g,[v(-.811,.772,0),v(-.808,.772,.083*s),v(-.697,.774,.089*s),
   v(-.387,.774,.089*s),v(-.328,.774,.067*s),v(-.223,.803,.028*s)],.01,enamel,13);
  curve(g,[v(-.535,.35,.081*s),v(-.578,.247,.087*s),v(-.644,.038,.122*s),
    v(-.662,.014,.134*s)],.009,iron,9);
  block(g,-.658,.007,.134*s,.054,.014,.021,rubber);
  disk(g,v(-.535,.3556,.065*s),v(-.535,.3556,.089*s),.015,nickel,7);
  rod(g,v(-.687,.787,.052*s),v(-.411,.812,.052*s),.006,nickel,6);
  rod(g,v(-.411,.812,.052*s),v(-.404,.774,.052*s),.006,nickel,6);
  for(let j=0;j<4;j++)ring(g,v(-.43,.79,(.04+.011*j)*s),.016,.0045,iron,8,4,Z);
 }
 for(let j=0;j<6;j++)rod(g,v(-.764+.079*j,.774,-.088),v(-.764+.079*j,.774,.088),.007,enamel,6);
 rod(g,v(-.687,.787,-.052),v(-.687,.787,.052),.006,nickel,6);
 transmission(g);
 // Sprung leather saddle and curved handlebar with rod brakes.
 disk(g,seatLug,v(-.251,.919,0),.015,nickel,10);
 for(const s of sides){
  rod(g,v(-.328,.909,.061*s),v(-.146,.926,.012*s),.007,iron,6);
  for(let j=0;j<4;j++)ring(g,v(-.324,.916+j*.011,.06*s),.023,.005,iron,9,4);
 }
 const saddle=[[-.377,.042,.015],[-.357,.091,.029],[-.295,.093,.033],[-.235,.074,.031],[-.175,.042,.021],[-.103,.029,.024],[-.093,.002,.002]];
 grid(g,14,saddle.length-1,(a,t,i,j)=>{
  const [x,w,h]=saddle[j];
  return [v(x,.951+.012*(j<2?1:0)+h*cos(tau*a),w*sin(tau*a)),seat]
 });
 for(const s of sides)for(let j=0;j<3;j++)blob(g,v(-.35+.031*j,.961,.092*s),.005,.005,.004,gold,true);
 const stem=v(.366,1.024,0);
 curve(g,[v(.347,.851,0),v(.318,.969,0),v(.324,1.008,0),stem],.014,nickel,10,7);
 disk(g,v(.366,1.024,-.033),v(.366,1.024,.033),.023,nickel,10);
 for(const s of sides){
  curve(g,[stem,v(.366,1.022,.115*s),v(.346,1.04,.208*s),v(.272,1.074,.249*s),
    v(.211,1.079,.265*s)],.014,nickel,12,7);
  disk(g,v(.261,1.076,.252*s),v(.135,1.082,.283*s),.019,rubber,10,.021);
  for(let j=0;j<5;j++)rod(g,v(.149+.021*j,1.082,.279*s-.005*j*s),
   v(.154+.021*j,1.082,.278*s-.005*j*s),.021,iron,8);
  curve(g,[v(.157,1.025,.276*s),v(.291,1.014,.242*s),v(.353,.986,.142*s),
    v(.36,.993,.027*s)],.006,nickel,9);
 }
 disk(g,v(.308,1.042,.217),v(.308,1.088,.217),.016,nickel,8);
 blob(g,v(.308,1.09,.217),.036,.024,.036,nickel);
 curve(g,[v(.361,.993,0),v(.391,.969,0),v(.399,.842,0),v(.445,.716,0),
   v(.469,.677,.037)],.005,nickel,12);
 rod(g,v(.456,.679,-.04),v(.456,.679,.04),.009,iron,6);
 disk(g,v(.424,.798,0),v(.519,.798,0),.032,enamel,12,.054);
 disk(g,v(.519,.798,0),v(.529,.798,0),.055,nickel,12);
 blob(g,v(.528,.798,0),.021,.049,.049,ivory);
 rod(g,v(.379,.751,0),v(.465,.798,0),.012,iron,6);
}

export function buildCoopBoat(){
 const root=new T.Group();root.name='LakeCooperative';
 fishing(part(root,'FishingBoat'));
 cargo(part(root,'CargoBoat'));
 roadster(part(root,'Roadster'));
 return root
}
