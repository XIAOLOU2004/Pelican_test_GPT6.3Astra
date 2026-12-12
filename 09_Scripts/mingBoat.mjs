// A late Ming two-level sightseeing boat with open foredeck and a low lotus punt.
// See 明段考据.md for sources. Keel and oar construction adapted from the in-project wooden boats.
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau} from './shapes.mjs';
const {sin,cos,PI,pow,abs,max}=Math;
const sides=[-1,1];
const black=0x271d26,navy=0x114741,blue=0x24527b,green=0x297570,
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
 const L=large?3.957:2.083,B=large?1.037:.554,deck=large?.45:.185;
 const half=t=>B*(1-(t<0?.45:.82)*pow(abs(t),large?5.33:2.26));
 const y=t=>deck+(t<0?.116:.284)*pow(max(0,(abs(t)-.87)/.13),1.7);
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
    face(g,168,1,(u,h)=>[point(u*2-1,.695+.083*direction*cos(11*tau*u)+.013*(h-.5),s,.009),gold],s>0);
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

const teal=0x155653,ivory=0xf9de99,lacquer=0x9a281e,tile=0x213442;
function canopy(g,level,y,X,Z,rise){
 const dx=-.14,lip=level?.26:.195;
 const at=(u,t,s,d=0)=>v(dx+u*X*(1-.183*t),y+rise*t**1.6+lip*u**6*(1-t)+d,s*(1-t)*Z);
 const frame=painter(g,'FoldedRoof');
 for(const s of sides){
  frame.grid(32,7,(u,t)=>[at(u*2-1,t,s),tone(tile,1+.37*t)]);
  for(let i=-17;i<=17;i++){
   const u=i/17;
   frame.grid(3,6,(f,t)=>[at(u+(f-.5)*.031,t,s,.005+.027*sin(PI*f)),tone(0x46606b,.7+.47*f)]);
  }
  for(let j=0;j<3;j++)frame.grid(38,1,(u,h)=>[at(u*2-1,0,s,-.055*(j+h)),[0x27414d,gold,red][j]]);
  for(const q of sides){
   stripe(g,Array.from({length:7},(_,i)=>at(q,i/6,s,.042)),.039,teal,12);
   const p=at(q,0,s);
   blob(g,p,.04,.079,.043,gold);
   bar(g,p,p.clone().add(v(0,-.22,0)),.008,gold);
   pot(g,p.clone().add(v(0,-.391,0)),[[.012,0],[.105,.028],[.131,.159],[.096,.206],[.01,.216]],lacquer,12);
   for(const y0 of [-.404,-.212])bar(g,p.clone().add(v(0,y0,0)),p.clone().add(v(0,y0-.035,0)),.069,sun,10);
   bar(g,p.clone().add(v(0,-.42,0)),p.clone().add(v(0,-.55,0)),.019,red)
  }
 }
 frame.end();
 block(g,dx,y-.095,0,X*1.92,.088,Z*1.88,0x623320);
 bar(g,at(-1.11,1,1),at(1.11,1,1),.062,teal);
 for(const s of sides)blob(g,at(s*1.1,1,1,.05),.065,.117,.063,gold);
}
function railing(g,l,r,y,z,count){
 for(const h of [.061,.372,.491])block(g,(l+r)*.5,y+h,z,r-l,.042,.048,h>.49?gold:teal);
 for(let i=0;i<=count;i++){
  const x=l+i*(r-l)/count;
  block(g,x,y+.258,z,.052,.52,.052,lacquer);
  blob(g,v(x,y+.536,z),.043,.062,.043,ivory,true);
  if(i<count){
   let b=x+(r-l)/count/2;
   for(const s of sides)bar(g,v(b-.155*s,y+.22,z),v(b,y+.36,z),.018,gold,4),
    bar(g,v(b-.155*s,y+.22,z),v(b,y+.08,z),.018,gold,4)
  }
 }
}
function upper(g){
 const drapes=part(g,'Gauze');
 for(let floor of [0,1]){
  const hi=!!floor,y=hi?2.18:.45,h=hi?1.12:1.46,len=hi?1.33:1.77,depth=hi?.664:.804;
  if(hi)block(g,-.14,y-.067,0,3.39,.139,1.82,cedar);
  for(const s of sides){
   const z=s*depth;
   for(let j=0;j<=4;j++){
    const x=-.14+len*(j*.5-1);
    bar(g,v(x,y,z),v(x,y+h,z),.044,lacquer,9);
    for(let k of [.08,h-.18,h-.073])bar(g,v(x,y+k,z),v(x,y+k+.033,z),.053,gold,8);
    if(j===4)continue;
    const b=x+len*.25;
    block(g,b,y+h-.198,z,len*.5,.178,.042,teal);
    for(let k=0;k<5;k++){
     const o=b+(k-2)*len*.084;
     block(g,o,y+h-.198,z+s*.032,.076,.076,.025,k===2?ivory:gold).rotation.z=PI/4
    }
    if(!hi){
     block(g,b,y+.246,z,len*.5,.48,.046,lacquer);
     block(g,b,y+.262,z+s*.031,len*.421,.324,.017,gold);
     block(g,b,y+.262,z+s*.043,len*.386,.269,.019,teal);
     for(let i=-2;i<=2;i++)blob(g,v(b+i*.108,y+.215+.04*abs(i),z+s*.067),.049,.116-.02*abs(i),.014,i===0?cream:gold).rotation.z=-i*.57;
    }
    if(hi||j===1||j===2){
     for(const side of sides)face(drapes,9,16,(u,t)=>{
      const w=.022+(.21+.077*(1-t))*t+.07*sin(PI*2*t),k=(u-.5)*w;
      return [v(b+side*(len*.25-w*.55+k-.024),y+(hi?.3:.48)+t*(h-(hi?.59:.77)),z+s*(.038+.046*sin(t*3)+.028*cos(u*17))),tone(hi?0xf2b669:0xf1dbad,.86+.23*sin(17*u))]
     });
    }else for(let p=-3;p<=3;p++)block(g,b+p*.101,y+.795,z,.018,.67,.025,cedar);
   }
   if(hi)railing(g,-1.78,1.51,y,s*.86,7);
   else{
    railing(g,1.63,3.27,y,s*.657,4);if(s===1)railing(g,-3.16,-1.91,y,-.706,3);
    block(g,-.14,y+h-.018,z,3.93,.096,.141,gold)
   }
   for(let i=-2;i<=2;i++)block(g,-.14+len*s,y+h*.43,i*depth/2,.043,h*.86,.031,rust);
  }
 }
 canopy(g,1,3.38,1.76,.94,.389);
 for(const s of sides){
  face(g,24,5,(u,t)=>[v(-.14+2.06*(2*u-1),1.914+.216*t+.139*(2*u-1)**6*(1-t),s*(1.086-.25*t)),t<.2?gold:tile]);
  for(let j=-18;j<=18;j++){
   const x=-.14+2.06*j/18;
   bar(g,v(x,1.935+.139*(j/18)**6,s*1.086),v(x,2.15,s*.84),.019,0x467071,5)
  }
  block(g,-.14,1.917,s*.933,4.02,.13,.089,lacquer);
  block(g,-.14,2.188,s*.948,3.764,.064,.064,gold)
 }
 // Teapot and cups on a small rosewood table by the open rail.
 for(const x of [1.99,2.49])for(const z of [-.24,.24])block(g,x,.642,z,.05,.38,.05,dark);
 block(g,2.24,.844,0,.69,.07,.661,rosewood);
 pot(g,v(2.24,.883,0),[[.081,0],[.134,.106],[.054,.145],[.069,.167],[.013,.195]],0x36a49c,12);
 for(const s of sides)pot(g,v(2.31,.88,.19*s),[[.03,0],[.055,.088],[.04,.083],[.03,.029]],cream);
}
function harvest(g){
 for(const x of [-1.31,-.55,.59,1.28])block(g,x,.209,0,.21,.069,abs(x)>1?.843:.983,cedar);
 for(const [x,z,scale] of [[-.78,-.22,.86],[-.32,.182,1.12]]){
  pot(g,v(x,.188,z),[[.135,0],[.207,.26],[.196,.262],[.173,.19],[.04,.085]],0xb97a39,16);
  for(let j=0;j<9;j++)hoop(g,v(x,.213+.028*j,z),.145+.0075*j,.011,j%2?0xe6b56d:0xdc9b44,16).rotation.x=PI/2;
  stripe(g,Array.from({length:13},(_,j)=>v(x,.426+.25*sin(PI*j/12),z+.18*cos(PI*j/12))),.011,cedar,14);
  for(let j=0;j<7;j++){
   const a=j*2.4;
   blob(g,v(x+.109*cos(a),.441+.082*sin(a*4),z+.082*sin(a)),.066,.075*scale,.053,j%3?0x87a72e:0xfa97ac,true)
  }
 }
 for(let i=0;i<3;i++)hoop(g,v(1.326,.258+i*.024,.08),.14-.013*i,.014,cord,16).rotation.x=PI/2;
}
function scull(g,big){
 const origin=big?v(-2.89,.65,.471):v(-1.417,.38,.414);
 const o=part(g,big?'Helm':'Scull');o.position.copy(origin);
 bar(g,v(origin.x,big?.45:.185,origin.z),origin,.03,dark,7);
 const at=t=>v(-.928*t,-.656*t+.302*Math.max(-t,0),.708*t);
 bar(o,at(-.773),at(0),.024,cedar,8);bar(o,at(0),at(big?1.14:.746),.026,cedar,8);
 const edge=v(-.708,0,-.928).normalize(),b=edge.clone().cross(at(1)).normalize();
 face(o,10,7,(a,h)=>{
  const w=.025+.073*pow(sin(PI*h),.57);
  return [at((big?.93:.58)+.573*h).addScaledVector(edge,w*cos(tau*a)).addScaledVector(b,.018*sin(tau*a)),h>.76?teal:clay]
 });
}
export function buildMingBoat(){
 const root=new T.Group();root.name='SummerVoyage';
 const ferry=part(root,'TerraceBoat'),skiff=part(root,'LotusSkiff');
 hull(ferry,true);upper(ferry);scull(ferry,true);
 hull(skiff,false);harvest(skiff);scull(skiff,false);return root
}
