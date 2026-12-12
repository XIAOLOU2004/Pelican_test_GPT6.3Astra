/**
 * Yuan West Lake. Y=0 waterline, +X forward.
 * Painted passenger cabins and round windows: Hangzhou CPPCC's account
 * https://www.hzzx.gov.cn/hzzx/content/2010-10/26/content_5138858.htm
 * Punting from a flat deck: Smithsonian National Museum of Asian Art
 * https://asia.si.edu/explore-art-culture/collections/search/edanmdm%3Afsg_F1911.209/
 * The dimensions, four-bay plan, palette and cargo lashings are an artistic
 * interpretation. The smaller shuttle is a reconstruction for the scene.
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau} from './shapes.mjs';
const {sin,cos,PI,pow,abs,max}=Math;
const sides=[-1,1];
const black=0x271d26,navy=0x172e49,blue=0x24527b,green=0x297570,
  sky=0x84bbbf,red=0x8e2e20,dark=0x532326,rust=0xb44c2d,
  gold=0xe6ad4f,amber=0xbb7334,sun=0xffda8d,cream=0xffe1b2,
  rosewood=0x613220,clay=0x9c5d36,cedar=0xbd7942,cord=0xd29b56;
const tone=(c,t)=>new T.Color(c).multiplyScalar(t);
function block(g,x,y,z,w,h,b,c){return box(g,v(x,y,z),w,h,b,c)}
function bar(g,p,q,r,c,n=6){return limb(g,p,q,r,r,c,n)}
function stripe(g,p,r,c,n=16){
 return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(p),n,r,4),c)
}
function hoop(g,p,a,b,c,n=28){
 return put(g,new T.TorusGeometry(a,b,4,n),c,p)
}
function face(g,N,K,fn,reverse=false){
 const b=painter(g,'Enamel');b.grid(N,K,fn,reverse);return b.end()
}
function pot(g,p,rows,c,n=12){
 return put(g,new T.LatheGeometry(rows.map(([w,h])=>new T.Vector2(w,h)),n),c,p)
}
function hull(g,large){
 const L=large?3.32:2.025,B=large?.911:.57,deck=large?.45:.226;
 const half=t=>B*(1-(t<0?.45:.82)*pow(abs(t),large?4.73:2.91));
 const y=t=>deck+(t<0?.072:.23)*pow(max(0,(abs(t)-.87)/.13),1.7);
 const point=(t,k,z,b=0)=>{
  const keel=(large?-.242:-.146)+.155*t**4;
  return v(t*(L-(1-k)*(.099+.211*t*t)),keel+(y(t)+.053-keel)*k,
   z*(half(t)*(.585+.415*pow(k,.62))+b))
 };
 const coats=large?[0x361e22,0x693228,red,navy,rust]:[0x42271c,rosewood,clay,cedar,rosewood];
 for(const s of sides){
  for(let j=0;j<5;j++){
   face(g,32,2,(u,f)=>[point(2*u-1,(j+f)/5,s,.005*sin(PI*f)),
    tone(coats[j],.76+.29*f+.048*sin(u*22+j))],s<0)
  }
  for(const [k,r,c] of [[.575,.013,large?gold:rosewood],[.81,.011,large?amber:clay],[1,.028,large?black:cedar]]){
   stripe(g,Array.from({length:19},(_,i)=>point(i/9-1,k,s,.006)),r,c,30)
  }
  if(large){
   // A pair of gilded scrolls run continuously along the strakes.
   for(const direction of sides){
    face(g,168,1,(u,h)=>[point(u*2-1,.695+.083*direction*cos(14*tau*u)+.013*(h-.5),s,.009),gold],s>0);
   }
   for(let j=0;j<14;j++)blob(g,point((j+.5)/7-1,.695,s,.011),.063,.037,.009,sky,true)
  }
  face(g,8,5,(u,k)=>[point(s,k,2*u-1),tone(large?red:clay,.73+.21*k)],s>0);
  bar(g,point(s,1,-1),point(s,1,1),.027,black);
 }
 face(g,28,1,(u,k)=>[point(u*2-1,0,2*k-1),rosewood]);
 const n=large?13:9;
 for(let j=0;j<n;j++){
  face(g,32,1,(u,h)=>{
   const t=2*u-1;
   return [v(t*L,y(t),half(t)*(2*(j+h)/n-1)*.99),tone(j%2?cedar:clay,.9+.07*cos(j*4+u*9))];
  },true)
 }
 // Inner gunwales bridge the small step between the deck and the sheer.
 for(const s of sides){
  face(g,32,1,(u,h)=>[v((2*u-1)*L,y(2*u-1)+.056*h,s*half(2*u-1)*(.958+.04*h)),rosewood],s>0);
  const t=s*.916;
  block(g,t*L,y(t)+.077,0,.076,.178,.095,rosewood);
  block(g,t*L,y(t)+.14,0,.08,.053,.292,black)
 }
 return {half,L,deck};
}
function rosette(g,x,y,z,s,r){
 // Polychrome raised quatrefoils with a tiny gilt centre.
 face(g,24,2,(u,h)=>{
  const a=tau*u,k=h*r*(.76+.24*cos(4*a));
  return [v(x+k*cos(a),y+k*sin(a),z+s*(.009+.013*(1-h))),h===1?gold:sky]
 },s>0);
 blob(g,v(x,y,z+.021*s),r*.213,r*.213,.011,sun,true)
}
function roundBay(g,x,s,i){
 const y=1.226,z=.759*s;
 const at=(a,r,d)=>v(x+cos(a)*r,y+sin(a)*r,z+s*d);
 // Actual circular openings through both painted walls. Grid boundaries
 // land on the square corners, with an inset dark jamb and two brass lips.
 face(g,36,3,(u,t)=>{
  const a=tau*u+PI/4,r=.355+(.5/max(abs(cos(a)),abs(sin(a)))-.355)*t;
  return [at(a,r,0),tone(i%2?red:0x953625,.78+.24*t+.065*cos(12*a))]
 },s>0);
 face(g,36,1,(u,t)=>[at(tau*u,.351,-.067*t),t?navy:dark],s<0);
 hoop(g,v(x,y,z+.001*s),.367,.03,navy,36);
 hoop(g,v(x,y,z+.023*s),.353,.016,sun,36);
 hoop(g,v(x,y,z+.008*s),.408,.011,gold,36);
 for(const dx of sides)for(const dy of sides){
  const a=Math.atan2(dy,dx);
  const q=at(a,.521,.013);
  rosette(g,q.x,q.y,q.z,s,.083);
 }
 // Half-open silk shades sit behind the top rim. The opening remains clear.
 if(i===0||i===3){
  face(g,22,5,(u,t)=>{
   const a=.376+u*(PI-.752),dx=.346*cos(a);
   return [v(x+dx,y+.35-.21*t*(1-.63*(dx/.35)**2),z-.055*s+.012*sin(u*35)),tone(cream,.84+.15*cos(35*u))];
  },s<0)
 }
 const sill=v(x,.62,.763*s);
 block(g,...sill,.917,.151,.049,blue);
 for(const k of [-1,0,1]){
  const a=x+.26*k;
  face(g,12,1,(u,t)=>{
   const b=u*tau;
   return [v(a+.125*(.6+.4*t)*cos(b),.62+.054*(.65+.35*t)*sin(b),s*.79),t?gold:green]
  },s>0)
 }
}
function cabin(g){
 const center=.026;
 for(const s of sides){
  for(let i=0;i<4;i++)roundBay(g,center+i-1.5,s,i);
  for(let i=0;i<=4;i++){
   const x=center+i-2;
   block(g,x,1.198,.756*s,.077,1.483,.092,dark);
   block(g,x,1.222,.806*s,.021,1.35,.013,gold);
   for(const h of [.545,.727,1.702,1.821])block(g,x,h,.758*s,.109,.048,.11,amber);
  }
  for(const [h,c,w] of [[.501,navy,.106],[.72,gold,.038],[1.756,gold,.052],[1.804,dark,.071],[1.887,navy,.103]]){
   block(g,center,h,.758*s,4.116,w,.096,c)
  }
  block(g,center,1.846,.813*s,4.152,.07,.023,blue);
  for(let i=0;i<24;i++)block(g,center-1.95+.17*i,1.846,.839*s,.049,.049,.036,gold).rotation.z=PI/4;
  const x=center+2*s;
  block(g,x,1.794,0,.102,.202,1.491,navy);
  for(const d of sides){
   block(g,x,1.096,d*.518,.064,1.29,.428,red);
   block(g,x+.036*s,1.156,d*.531,.022,1.013,.344,blue);
   for(let k=-2;k<=2;k++)block(g,x+.051*s,1.154,d*.531+.064*k,.016,1.019,.017,gold);
   for(let k=-1;k<=1;k++)block(g,x+.063*s,1.154+.382*k,d*.531,.018,.019,.36,amber)
  }
  const cabinSeat=.456*s;
  block(g,0,.65,cabinSeat,3.347,.382,.274,rosewood);
  block(g,0,.861,cabinSeat,3.383,.053,.294,0xb35436)
 }
 // Flat roof doubles as a working deck. No parapet at the punting station.
 block(g,center,1.942,0,4.392,.092,1.85,navy);
 for(let i=-6;i<=6;i++)block(g,center,1.994,i*.141,4.343,.012,.14,i%2?0x945433:0x855134);
 for(const s of sides){
  block(g,center,1.952,.931*s,4.409,.026,.025,gold);
  block(g,center+2.2*s,1.95,0,.021,.022,1.875,gold);
  for(const d of sides){
   block(g,center+2.159*d,1.938,.91*s,.104,.113,.106,rust);
   blob(g,v(center+2.158*d,2.011,.91*s),.054,.058,.054,gold,true)
  }
 }
 for(const x of [-.956,.932]){
  block(g,x,.743,0,.193,.59,.208,rosewood);
  block(g,x,1.055,0,.866,.045,.489,cedar);
  for(const d of sides)pot(g,v(x+.203*d,1.078,.094*d),[[.024,0],[.035,.02],[.055,.065],[.05,.065],[0,.018]],cream,9);
  pot(g,v(x,1.078,0),[[.048,0],[.076,.072],[.049,.133],[.023,.154],[.041,.202],[0,.195]],sky)
 }
}
function punt(g){
 // Pivot between the worker's palms. The pole crosses deck height beyond
 // the roof perimeter, then extends away from the hull into the lake.
 const p=part(g,'PuntPole');p.position.set(-1.461,2.922,.799);
 const at=h=>v(.757*h,h,-.36*h);
 bar(p,at(-3.57),at(.559),.022,cedar,9);
 for(let j=-7;j<=1;j++)bar(p,at(j*.472),at(j*.472+.021),.024,cord,8);
 bar(p,at(-3.57),at(-3.19),.026,black,9);
 bar(p,at(.55),at(.59),.024,rosewood,9);
}
function bow(g,h){
 for(const s of sides){
  const pt=(x,y)=>v(x,.45+y,s*(h.half(x/h.L)-.069));
  for(const x of [2.153,2.485,2.817]){
   block(g,x,.646,pt(x,0).z,.049,.344,.049,navy);
   blob(g,pt(x,.39),.047,.071,.047,gold,true)
  }
  for(const y of [.153,.316])stripe(g,[2.107,2.485,2.847].map(x=>pt(x,y)),.021,y>.2?gold:red,8);
  for(let j=0;j<8;j++){
   const x=2.154+j*.083;bar(g,pt(x,.145),pt(x,.31),.009,red,5)
  }
 }
}
function bolt(g,x,y,z,w,c){
 // Silk wrapped around a wood core, with visible spiral edges and two ties.
 const r=.115;
 const cylinder=(d,h,a,tint)=>{const b=put(g,new T.CylinderGeometry(a,a,h,14),tint,v(x,y,z+d));b.rotation.x=PI/2;return b};
 cylinder(0,w,r,c);
 cylinder(0,w+.062,.029,cedar);
 for(const s of sides){
  cylinder(s*w*.334,.032,r+.006,cord);
  cylinder(s*(w*.5-.028),.017,r+.001,gold);
  if(s===1)stripe(g,Array.from({length:18},(_,i)=>{
   const a=tau*i/7,R=.03+.0047*i;return v(x+R*cos(a),y+R*sin(a),z+s*(w*.5+.002))
  }),.004,cream,17)
 }
}
function cargo(g){
 hull(g,false);
 // Stepped cargo secured to cleats on both sides of the gunwale.
 for(const z of sides)block(g,.025,.265,.282*z,1.307,.072,.067,rosewood);
 const colours=[0x235168,0xb7492c,0xdc9c46,0x357265,0xc46955,0x5f689a];
 for(let j=0;j<5;j++)bolt(g,-.481+.245*j,.423,.009*sin(j*3),.814+.06*cos(j),colours[j]);
 for(let j=0;j<4;j++)bolt(g,-.359+.245*j,.626,-.011*cos(j*2),.772+.06*cos(j),colours[5-j]);
 for(const s of sides){
  const x=.29*s;
  stripe(g,[v(x,.267,-.502),v(x,.757,-.316),v(x,.752,0),v(x,.757,.316),v(x,.267,.509)],.016,cord,15);
  block(g,x,.286,.507*s,.153,.089,.05,clay)
 }
 pot(g,v(.927,.226,.104),[[.162,0],[.206,.207],[.191,.346],[.174,.343],[.168,.267],[0,.062]],cedar,14);
 for(let i=0;i<6;i++)hoop(g,v(.927,.294+i*.054,.104),.19+.01*sin(i*.628),.009,cord,14).rotation.x=PI/2;
 stripe(g,Array.from({length:11},(_,j)=>v(.927,.565+.231*sin(PI*j/10),.104+.19*cos(PI*j/10))),.012,cord,13);
 for(let j=0;j<4;j++)hoop(g,v(1.4,.241+.021*j,-.087),.17-.013*j,.015,cord,15).rotation.x=PI/2;
 const o=part(g,'SilkOar');o.position.set(-1.417,.423,.414);
 const at=t=>v(-.928*t,-.656*t+.302*Math.max(-t,0),.708*t);
 bar(g,v(-1.402,.224,.379),o.position,.03,rosewood,8);
 blob(g,o.position,.054,.044,.042,amber,true);
 bar(o,at(-.658),at(0),.024,cedar,8);bar(o,at(0),at(.954),.024,cedar,8);
 const edge=v(-.708,0,-.928).normalize();
 const b=edge.clone().cross(at(1)).normalize();
 face(o,12,6,(a,h)=>{
  const w=.025+.059*pow(sin(PI*h),.57);
  return [at(.536+.51*h).addScaledVector(edge,w*cos(tau*a)).addScaledVector(b,.016*sin(tau*a)),h>.72?navy:clay]
 });
}
export function buildYuanBoat(){
 const root=new T.Group();root.name='QingsaiLakeBoats';
 const barge=part(root,'RoundBarge'),shuttle=part(root,'SilkSkiff');
 const shell=hull(barge,true);
 cabin(barge);bow(barge,shell);punt(barge);cargo(shuttle);
 return root;
}
