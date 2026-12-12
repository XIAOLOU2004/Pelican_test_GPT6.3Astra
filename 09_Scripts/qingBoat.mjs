// Flat bow and a tea terrace inspired by Xu Yang's southern inspection scroll.
// The planking and scull use the project's established waterline convention.
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau} from './shapes.mjs';
const {sin,cos,PI,pow,abs,max}=Math;
const sides=[-1,1];
const black=0x271d26,navy=0x22536b,blue=0x24527b,green=0x297570,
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
 const L=large?4.058:2.362,B=large?1.138:.613,deck=large?.45:.185;
 const half=t=>B*(1-(large?.174:(t<0?.395:.863))*pow(abs(t),large?4.63:2.766));
 const y=t=>deck+(large?.025:t<0?.075:.281)*pow(max(0,(abs(t)-.87)/.13),1.7);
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
    face(g,168,1,(u,h)=>[point(u*2-1,.695+.083*direction*cos(8*tau*u)+.013*(h-.5),s,.009),gold],s>0);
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


const creamLamp=new T.MeshStandardMaterial({color:0xffcc72,emissive:0xff851b,emissiveIntensity:.93});
const lit=new T.MeshStandardMaterial({color:0xe22711,emissive:0xff3910,emissiveIntensity:.95});
const ink=0x122537,brown=0x622716,teal=0x277c77,honey=0xffb73b;
function panels(g){
 const cabin=part(g,'MoonSalon');
 block(cabin,0,2.132,0,5.17,.18,2.237,teal);
 for(const s of sides){
  const z=s*.913;
  for(let j=0;j<5;j++){
   const x=-2.14+j*1.07;
   bar(cabin,v(x,.444,z),v(x,2.155,z),.058,red,9);
   for(const y of [.51,1.87,1.97])bar(cabin,v(x,y,z),v(x,y+.038,z),.072,honey,9);
   if(j===4)continue;
   const c=x+.535;
   block(cabin,c,.62,z,1.03,.347,.046,teal);
   block(cabin,c,.629,z+.03*s,.88,.268,.021,honey);
   block(cabin,c,.629,z+.045*s,.818,.213,.023,0x143956);
   for(let k=-2;k<3;k++)block(cabin,c+k*.147,.63,z+.059*s,.087,.087,.025,k===0?sun:gold).rotation.z=PI/4;
   block(cabin,c,1.33,z-.03*s,1.024,1.023,.028,creamLamp);
   for(const m of sides){
    block(cabin,c,1.344+.491*m,z,1.011,.065,.051,rosewood);
    block(cabin,c+.435*m,1.344,z,.038,.989,.066,rosewood);
    for(let k=0;k<4;k++){
     const a=m*.19*(k-1.5);
     bar(cabin,v(c+a,1.025,z+s*.049),v(c+a,1.663,z+s*.049),.012,brown,5)
    }
    for(let k=-2;k<=2;k++){
     const y=1.342+m*.39;
     block(cabin,c+k*.157,y,z+s*.054,.112,.112,.012,brown).rotation.z=PI/4;
     block(cabin,c+k*.157,y,z+s*.063,.066,.066,.015,creamLamp).rotation.z=PI/4
    }
    for(const k of [.305,.469])block(cabin,c,1.344+m*k,z+s*.055,.892,.031,.021,brown)
   }
   block(cabin,c,1.952,z,1.023,.146,.066,teal);
   for(let k=-2;k<=2;k++)block(cabin,c+k*.157,1.951,z+s*.046,.122,.03,.032,sun)
  }
  for(let i=0;i<3;i++)block(cabin,0,2.028+i*.068,1.147*s,5.28,.039,.064,[red,honey,brown][i]);
  for(let j=-1;j<=1;j++){
   const x=j*2.27;
   bar(cabin,v(x,2.07,1.131*s),v(x,1.827,1.131*s),.012,black);
   pot(cabin,v(x,1.508,1.131*s),[[.036,0],[.133,.034],[.16,.109],[.16,.202],[.128,.279],[.055,.316]],lit,16);
   for(const y of [1.511,1.808])bar(cabin,v(x,y,1.131*s),v(x,y+.027,1.131*s),.087,gold,12);
   bar(cabin,v(x,1.503,1.131*s),v(x,1.37,1.131*s),.018,honey)
  }
  for(const z1 of [1.028,.862]){
   block(cabin,0,2.297,z1*s,5.077,.042,.04,red);
   block(cabin,0,2.626,z1*s,5.111,.046,.043,honey)
  }
  for(let j=-7;j<=7;j++){
   const x=j*.354;
   bar(cabin,v(x,2.183,1.031*s),v(x,2.663,1.031*s),.023,red);
   if(j%2===1)blob(cabin,v(x,2.68,1.031*s),.043,.059,.046,honey);
   if(j===7)continue;
   for(let h of sides)bar(cabin,v(x,2.447,s*1.035),v(x+.177,2.447+h*.148,s*1.035),.014,gold,5),
   bar(cabin,v(x+.354,2.447,s*1.035),v(x+.177,2.447+h*.148,s*1.035),.014,gold,5)
  }
  for(const x of [2.272,-2.274]){
   bar(cabin,v(x,2.179,s*1.03),v(x,2.179,s*1.168),.032,amber);
   block(cabin,x,1.153,s*.689,.044,1.404,.411,red);
   for(let i=0;i<8;i++)block(cabin,x+.028,1.127,s*(.518+i*.045),.038,1.27,.013,honey)
  }
  for(let j=0;j<6;j++){
   const x=2.277+j*.298;
   bar(cabin,v(x,.462,s*.752),v(x,.955,s*.752),.021,red);
   blob(cabin,v(x,.942,s*.752),.038,.068,.039,honey,true)
  }
  for(const h of [.57,.815,.924])block(cabin,3.019,h,s*.752,1.531,.038,.05,h===.924?gold:navy);
  block(cabin,s*2.482,2.61,0,.053,.049,2.069,red);
  for(let j=-2;j<3;j++)bar(cabin,v(2.486*s,2.178,j*.363),v(s*2.486,2.62,j*.363),.024,dark)
 }
 // Open upper deck with rosewood chairs, porcelain and a miniature pine.
 for(const x of [-1.024,1.024]){
  const s=Math.sign(x);
  for(let a of sides)for(let b of sides)block(g,x+.209*a,2.413,.239*b,.043,.391,.041,brown);
  block(g,x,2.641,0,.52,.072,.573,clay);
  for(let z of [-.237,0,.237])block(g,x+.223*s,2.894,z,.042,.55,.049,brown);
  block(g,x+.22*s,3.146,0,.056,.074,.659,brown);
  for(let z of sides){
   const p=v(1.898*s,2.215,.59*z);
   pot(g,p,[[.115,0],[.209,.25],[.219,.281],[.012,.267]],0x357b99);
   const b=p.clone().add(v(0,.663,0));
   bar(g,p,b,.029,brown);
   for(let k=0;k<6;k++)blob(g,b.clone().add(v(.117*sin(2.4*k),-.056*k,.101*cos(2.4*k))),.181,.141,.168,k%2?0x699644:0x417d4c,true);
  }
 }
 bar(g,v(0,2.21,0),v(0,2.789,0),.079,brown);
 pot(g,v(0,2.762,0),[[.315,0],[.431,.021],[.431,.072],[0,.072]],clay,20);
 pot(g,v(.046,2.834,0),[[.072,0],[.134,.093],[.056,.17],[.01,.19]],0x53acaf);
 for(const s of sides)pot(g,v(.234*s,2.834,.093),[[.036,0],[.056,.082],[.041,.084],[.024,.029]],0xffedcf);
}
function awning(g){
 // Bound bamboo ribs and overlapping reed panels over an open-sided cabin.
 const loc=(x,a,h=0)=>v(x,.273+(.906+h)*sin(a),(.57+h)*cos(a));
 const reed=painter(g,'WovenReeds');
 for(let j=0;j<3;j++){
  const a=-1.03+j*.704;
  reed.grid(21,21,(u,w)=>{
   const x=a+.703*u;
   const tint=tone(j%2?0x744928:0x935934,.63+.23*sin(u*45)+.19*sin(w*46)+.17*sin(w*PI));
   return [loc(x,PI*w,.012*sin(u*PI)),tint]
  });
  for(const x of [a,a+.347,a+.698])stripe(g,Array.from({length:17},(_,k)=>loc(x,k*PI/16,.023)),.023,j===1?honey:0x422315,19);
 }
 reed.end();
 for(let s of sides){
  bar(g,v(-1.157,.263,.523*s),v(1.294,.263,.523*s),.028,cedar);
  for(const x of [-.932,.95])block(g,x,.23,0,.119,.09,.952,clay)
 }
 for(let i=0;i<3;i++)hoop(g,v(1.48,.228+i*.023,0),.149-.014*i,.013,cord,16).rotation.x=PI/2;
 bar(g,v(1.46,.234,.328),v(1.46,1.034,.328),.023,cedar);
 bar(g,v(1.37,1.036,.327),v(1.822,1.036,.327),.022,cedar);
 bar(g,v(1.729,1.036,.327),v(1.729,.941,.327),.008,dark);
 pot(g,v(1.729,.645,.327),[[.061,0],[.133,.039],[.132,.246],[.077,.301]],creamLamp,12);
 for(let i=0;i<4;i++)hoop(g,v(1.729,.684+i*.071,.327),.132,.011,red,12).rotation.x=PI/2
}
function scull(g,big){
 const origin=big?v(-3.303,.65,.471):v(-1.839,.38,.414);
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

export function buildQingBoat(){
 const root=new T.Group();root.name='MoonlitBoats';
 const deck=part(root,'FlatBarge'),boat=part(root,'CanopyBoat');
 hull(deck,true);panels(deck);scull(deck,true);
 hull(boat,false);awning(boat);scull(boat,false);return root
}
