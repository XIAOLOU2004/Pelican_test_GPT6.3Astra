/**
 * 清 · 三潭映月。夜园中的重檐亭、水阁和白石曲桥是园林意象，
 * 不等同于现存湖心亭或小瀛洲九曲桥的实测复原。
 * 雍正《西湖志》卷九 https://www.shidianguji.com/zh/book/CADAL02052448/chapter/1l88pa8eqtedm
 * 乾隆《杭州府志》卷二十七 https://www.shidianguji.com/book/HY4719/chapter/1kslc8a5yj0o4
 *
 * +Z 正面，沿 X 展开，地坪标高 0.43 m。仅稳态烛火采用自发光，
 * 保留暗部的青蓝瓦、冷白石栏和受环境光影响的漆木。
 */
import * as T from '../vendor/three.module.js';
import {v,tau,box,put,part,painter,limb} from './shapes.mjs';
const {abs,min,max,sin,cos,tan,PI,sqrt}=Math,C=c=>new T.Color(c),sides=[-1,1],oct=PI/4,K=tan(PI/8);
const red=0x932c22,copper=0xb44528,maroon=0x61251d,shadow=0x361718,
 timber=0x653425,oak=0x965331,ivory=0xf4d49a,ink=0x182c38,slate=0x293e4e,
 ridge=0x426573,lip=0x62838a,blue=0x1b4159,aqua=0x317173,jade=0x5b9c88,
 stone=0xabb8c2,chalk=0xe2e3d7,marble=0xc7d1d2,granite=0x798b9a,grey=0x576977;
const light=(color,emissive,emissiveIntensity=1,other={})=>new T.MeshStandardMaterial({
 color,emissive,emissiveIntensity,roughness:.67,...other
});
const paper=light(0xffd59b,0xffad5b,.89),ember=light(0xff9841,0xff7926,.95),
 silk=light(0xde3d22,0xff2f0e,.69),gold=light(0xe9ab51,0x874111,.37,{metalness:.37,roughness:.46}),
 lattice=light(0x67311c,0x702609,.12);
const b=(g,c,x,y,z,w,h,d)=>box(g,v(x,y,z),w,h,d,c);
function sub(g,x=0,y=0,z=0,angle=0){
 const q=new T.Group();g.add(q);q.position.set(x,y,z);q.rotation.y=angle;return q;
}
function post(g,c,x,y,z,r,h,n=10,t=r){
 return put(g,new T.CylinderGeometry(t,r,h,n),c,v(x,y,z));
}
function drum(g,c,y,apothem,h){
 const o=post(g,c,0,y,0,apothem/cos(PI/8),h,8);o.rotation.y=PI/8;return o;
}
function cup(g,c,x,y,z,profile,n=10){
 return put(g,new T.LatheGeometry(profile.map(q=>new T.Vector2(...q)),n),c,v(x,y,z));
}
function beam(g,c,p,q,w,h=w){
 const o=box(g,p.clone().lerp(q,.5),w,h,p.distanceTo(q)+.006,c);
 o.quaternion.setFromUnitVectors(v(0,0,1),q.clone().sub(p).normalize());return o;
}
function xy(g,c,x,y,u,t,z,h,d=h){
 const o=b(g,c,(x+u)*.5,(y+t)*.5,z,Math.hypot(x-u,y-t)+.003,h,d);
 o.rotation.z=Math.atan2(t-y,u-x);return o;
}
function frame(g,c,x,y,z,w,h,thick,depth,angle=0){
 const q=sub(g,x,y,z);q.rotation.z=angle;
 for(const s of sides){
  b(q,c,s*w*.5,0,0,thick,h+thick,depth);
  b(q,c,0,s*h*.5,0,w,thick,depth);
 }
}
function lantern(g,x,y,z,size=1,center=false){
 const q=sub(g,x,y,z);q.scale.setScalar(size);
 const wall=center?paper:silk;
 post(q,shadow,0,.421,0,.014,.354,6);
 cup(q,wall,0,0,0,[[.126,-.233],[.212,-.172],[.263,-.077],[.267,0],[.263,.077],[.212,.172],[.126,.233]],12);
 for(const s of sides){
  post(q,gold,0,s*.222,0,.169,.031,12);
  post(q,maroon,0,s*.261,0,.121,.055,10);
  post(q,ember,0,s*.144,0,.238,.011,12);
 }
 for(let j=0;j<8;j++){
  const a=j*PI*.25,point=(r,h)=>v(r*cos(a),h,r*sin(a));
  for(const s of sides){
   const hue=center?oak:0xce391c;
   limb(q,point(.271,0),point(.26,.111*s),.008,.008,hue,4);
   limb(q,point(.26,.111*s),point(.166,.217*s),.008,.008,hue,4);
  }
 }
 post(q,gold,0,-.325,0,.04,.076,7);
 post(q,silk,0,-.481,0,.033,.268,8,.018);
 if(center)for(let j=0;j<6;j++){
  const a=j*PI/3;
  post(q,red,.098*cos(a),-.391,.098*sin(a),.012,.236,5);
 }
}
function pillar(g,x,z,y,top,r=.121){
 post(g,granite,x,y+.088,z,r*1.379,.176,10,r*1.272);
 post(g,marble,x,y+.192,z,r*1.279,.052,10,r*1.092);
 post(g,red,x,(top+y+.196)/2,z,r,top-y-.196,12,r*.927);
 post(g,maroon,x,y+.283,z,r*1.086,.129,10);
 post(g,gold,x,y+.357,z,r*1.045,.026,10);
 post(g,maroon,x,top-.121,z,r*1.012,.177,10);
 post(g,gold,x,top-.211,z,r*.996,.038,10);
}
function bracket(g,x,y,z,k){
 const q=sub(g,x,y,z);q.scale.setScalar(k);
 b(q,maroon,0,.031,0,.352,.134,.324);
 b(q,blue,0,.147,0,.479,.097,.437);
 for(let i=0;i<2;i++){
  const a=.235+.209*i,d=.12+.243*i,w=.209+.134*i;
  b(q,aqua,0,a,d,2*w,.119,.161);
  b(q,red,0,a+.037,d-.106,.171,.124,.713).rotation.x=.172;
  for(const s of sides){
   b(q,jade,s*w,a+.043,d,.219,.083,.135).rotation.z=s*.46;
   b(q,gold,s*(w+.061),a+.116,d,.126,.047,.153);
   b(q,blue,s*(w+.061),a+.168,d,.189,.07,.172);
  }
 }
}
// The raised edge of every octagon is solved once in local fascia coordinates.
// The next panel reuses the identical join, including the lift of the corner.
function tier(g,outer,inner,y,rise,lift,upper){
 const run=outer-inner,half=outer*K;
 for(let i=0;i<8;i++){
  const q=sub(g,0,0,0,i*oct),p=painter(q,'GlazedTiles');
  const pos=(x,t,dy=0,dz=0)=>{
   const d=outer-run*t,a=x/half;
   return v(x,y+rise*t*(.524+.476*t)+lift*a**4*(1-t)**2+dy,d+dz);
  };
  for(const back of [false,true]){
   p.grid(12,6,(u,t)=>[pos((2*u-1)*(outer-run*t)*K,t,back?-.124:0),back?maroon:slate],back);
  }
  const count=upper?14:18;
  for(let j=0;j<count;j++){
   const x=half*(2*(j+.5)/count-1),stop=min(1,(outer-abs(x)/K)/run);
   p.grid(3,max(1,Math.ceil(5*stop)),(u,t,k)=>{
    const off=[-.048,-.027,.027,.048][k];
    return [pos(x+off,t*stop,[-.017,.037,.037,-.017][k]),
      C([0x3c6371,0x446b78,0x315463,0x527783][j%4]).multiplyScalar(.86+.187*sin(PI*t))];
   });
   if(j%2===1){
    const a=pos(x,0,-.203,-.069),end=pos(x,min(.186,stop*.91),-.224);
    beam(q,timber,a,end,.071,.098);b(q,ivory,x,a.y,a.z+.009,.069,.067,.039);
   }
  }
  for(const [dy,dh,dz,c] of [[-.139,.125,.014,timber],[-.068,.089,.045,ridge],[.006,.062,.069,lip]]){
   p.grid(16,1,(u,v)=>[pos((2*u-1)*half,0,dy+dh*(v-.5),dz),c]);
  }
  // Curved upper roll at the hip ends in a gilt pear-shaped finial.
  const hip=(t,h)=>pos((outer-run*t)*K,t,h);
  for(let l=0;l<6;l++){
   beam(q,ink,hip(l/6,.061),hip((l+1)/6,.061),.176,.137);
   beam(q,ridge,hip(l/6,.14),hip((l+1)/6,.14),.103,.062);
  }
  const a=hip(0,.129),tip=a.clone().add(v(.073,.239,.162));
  beam(q,ridge,a,tip,.127,.144);
  post(q,gold,tip.x,tip.y+.046,tip.z,.061,.14,7,.009);
  if(upper){
   const x=half*.966,z=outer*.966;
   post(q,gold,x,a.y-.441,z,.009,.391,5);
   post(q,gold,x,a.y-.668,z,.064,.089,8,.018);
   b(q,red,x,a.y-.778,z,.039,.135,.015).rotation.z=.17;
  }
  p.end();
 }
}
function balustrade(g,x,y,z,w){
 const q=sub(g,x,y,z);
 for(const [dy,h,c] of [[.109,.111,maroon],[.562,.082,red],[.722,.077,red],[.778,.037,oak]])
  b(q,c,0,dy,0,w,h,.119);
 const n=Math.max(3,Math.round(w/.387));
 for(let j=0;j<=n;j++){
  const a=w*(j/n-.5);
  b(q,timber,a,.342,0,.05,.417,.072);
  if(j<n){
   const mid=a+w/n/2;
   frame(q,red,mid,.347,0,.192,.192,.03,.064,PI/4);
   b(q,gold,mid,.635,0,.074,.096,.089);
  }
 }
}
function pavilion(g){
 const deck=2.914,postDepth=2.241,span=2*K*postDepth;
 for(const [y,r,h,c] of [[.121,deck-.105,.271,granite],[.279,deck,.089,marble],[.374,deck-.021,.108,chalk]])
  drum(g,c,y,r,h);
 for(const [y,r,h,c] of [[3.01,2.346,.173,maroon],[3.25,2.55,.377,blue],[3.542,2.92,.268,timber],[3.703,2.987,.149,shadow],
 [4.296,1.637,.231,blue],[4.757,1.571,.847,maroon],[5.093,2.041,.211,blue],[5.286,2.305,.235,maroon]])
  drum(g,c,y,r,h);
 for(let j=0;j<8;j++){
  const q=sub(g,0,0,0,j*oct);
  const x=postDepth*K,z=postDepth;
  post(q,timber,x,-.657,z,.168,1.876,10,.146);
  post(q,timber,x*1.149,-.741,z*1.149,.124,1.794,8);
  pillar(q,x,z,.43,3.137,.123);
  bracket(q,x,3.085,z,.857);
  for(const s of sides){
   xy(q,red,x*s,2.531,.487*s,2.931,z,.096,.135);
   xy(q,oak,x*s,2.696,.549*s,2.931,z,.05,.092);
  }
  if(j%2===1)balustrade(q,0,.43,z,span);
  for(const [dy,d,h,c] of [[2.961,2.243,.164,maroon],[3.075,2.285,.056,gold],[3.282,2.455,.113,aqua],
    [3.449,2.602,.078,jade],[3.58,2.721,.142,red],[3.669,2.848,.044,gold]]){
   b(q,c,0,dy,d,2*K*d+.076,h,.153);
  }
  // Painted ruyi brackets and gilt beads break the double fascia into bays.
  b(q,jade,0,3.166,2.579,2.053,.044,.072);
  b(q,aqua,0,3.384,2.605,2.142,.051,.076);
  for(let j=-3;j<=3;j++){
   frame(q,aqua,j*.273,3.275,2.614,.136,.136,.026,.071,PI/4);
   if(j%2===0)b(q,gold,j*.273,3.274,2.661,.067,.067,.025).rotation.z=PI/4;
  }
  // A pierced transom over the open lower gallery.
  for(let k=-2;k<=2;k++)frame(q,aqua,k*.207,2.767,z,.132,.132,.029,.052,PI/4);
  b(q,maroon,0,2.626,z,1.488,.057,.102);
  const a=1.626,w=2*K*a;
  b(q,paper,0,4.672,a,w-.068,.655,.077);
  frame(q,lattice,0,4.672,a+.063,w-.065,.662,.059,.091);
  for(const side of sides){
   b(q,lattice,side*.384,4.672,a+.081,.041,.658,.061);
   b(q,lattice,side*.49,4.672,a+.081,.025,.658,.036);
   b(q,lattice,0,4.672+side*.183,a+.081,w-.081,.028,.053);
  }
  frame(q,lattice,0,4.672,a+.111,.39,.39,.039,.049,PI/4);
  frame(q,lattice,0,4.672,a+.111,.19,.19,.039,.049,PI/4);
  b(q,red,w/2,4.733,a,.147,.799,.143);
  b(q,gold,0,5.019,1.779,1.53,.045,.206);
  b(q,aqua,0,5.103,1.875,1.62,.092,.243);
  b(q,red,0,5.17,2.115,1.831,.102,.22);
  beam(q,timber,v(1.16,3.552,2.679),v(1.447,3.943,3.496),.132,.126);
  lantern(q,1.339,3.136,3.233,1.144);
 }
 lantern(g,0,2.132,0,1.407,true);
 tier(g,3.575,1.57,3.714,.676,.419,false);
 tier(g,2.768,0,5.301,1.596,.428,true);
 cup(g,gold,0,6.896,0,[[.267,-.091],[.361,.021],[.28,.137],[.146,.191],[.198,.263],[.182,.351],[.096,.44],[.055,.572],[.006,.743]],16);
 post(g,gold,0,7.094,0,.191,.052,12);
}
// Nine straight reaches on a common elevation. Bisector joins are exact,
// including the triangular corners on the inside of the bends.
function bridge(g){
 const path=[[-9,0],[-6.65,0],[-5.15,1.5],[-3.1,1.5],[-1.55,0],[1.55,0],[3.1,-1.5],[5.15,-1.5],[6.65,0],[9,0]].map(([x,z])=>v(x,0,z));
 const normals=path.slice(1).map((q,j)=>{
  const dir=q.clone().sub(path[j]).normalize();return v(-dir.z,0,dir.x);
 });
 const joint=path.map((p,j)=>{
  const after=normals[min(8,j)],prev=normals[max(0,j-1)];
  const n=after.clone().add(prev).normalize();
  return n.multiplyScalar(1/n.dot(after));
 });
 const pt=(j,s,y)=>path[j].clone().addScaledVector(joint[j],s).setY(y);
 const slab=painter(g,'NineReaches');
 for(let j=0;j<9;j++){
  const along=(t,s,y)=>pt(j,s,y).lerp(pt(j+1,s,y),t);
  slab.grid(1,1,(u,t)=>[along(t,(2*u-1)*1.009,.289),grey]);
  for(let k=0;k<4;k++){
   slab.grid(1,1,(u,t)=>[along((k+.008+.984*t)/4,(2*u-1)*1.041,.43),[stone,0xafbdc7,0xa3b4bf,marble][(k+j)%4]]);
  }
  for(const s of sides){
   slab.grid(1,1,(u,t)=>[along(t,s*1.04,.289+.141*u),stone]);
   slab.grid(1,1,(u,t)=>[along(t,s*.942,.106+.193*u),granite]);
   slab.grid(1,1,(u,t)=>[along(t,s*(.753+.189*u),.116),grey]);
   for(const [y,h,d,c] of [[.511,.126,.166,marble],[.899,.081,.133,marble],[1.088,.077,.126,chalk]]){
    beam(g,c,pt(j,s*.912,y),pt(j+1,s*.912,y),d,h);
   }
   const lo=pt(j,s*.912,0),hi=pt(j+1,s*.912,0),len=lo.distanceTo(hi);
   const n=max(1,Math.round(len/1.087));
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,a=lo.clone().lerp(hi,t);
    const q=sub(g,a.x,0,a.z,-Math.atan2(hi.z-lo.z,hi.x-lo.x));
    const w=len/n;
    if(i>0){
     b(q,marble,-w/2,.789,0,.117,.648,.134);
     b(q,chalk,-w/2,1.014,0,.156,.063,.147);
    }
    for(const side of sides){
     b(q,stone,w*.302*side,.719,0,.061,.292,.084);
     b(q,chalk,w*.274*side,.996,0,.089,.128,.085);
    }
    const mid=sub(q,0,.712,0);mid.scale.x=w*1.494;
    frame(mid,marble,0,0,0,.167,.167,.041,.089,PI*.25);
    b(mid,stone,0,.134,0,.048,.041,.108);
    b(mid,stone,0,-.134,0,.048,.042,.108);
   }
  }
 }
 slab.end();
 for(let j=0;j<path.length;j++){
  const [x,,z]=path[j].toArray();
  const q=sub(g,x,0,z,Math.atan2(joint[j].x,joint[j].z));
  b(q,grey,0,.083,0,.446,.206,2.203);
  b(q,stone,0,.208,0,.358,.079,2.264);
  for(const s of sides){
   b(q,granite,0,-.758,s*.679,.312,1.662,.327);
   b(q,stone,0,-.103,s*.679,.385,.142,.399);
   const local=sub(q,0,0,s*.912*joint[j].length());
   b(local,stone,0,.544,0,.229,.243,.218);
   b(local,marble,0,.844,0,.147,.709,.153);
   b(local,chalk,0,1.156,0,.194,.065,.188);
   b(local,granite,0,1.211,0,.161,.055,.157);
   if((j===2||j===5||j===7)&&s===(j===5?-1:1)){
    b(local,timber,0,1.277,0,.303,.075,.303);
    b(local,paper,0,1.464,0,.226,.317,.226);
    for(const a of sides)for(const f of sides)b(local,maroon,a*.119,1.469,f*.119,.024,.309,.024);
    b(local,ink,0,1.654,0,.349,.065,.349);
    post(local,ridge,0,1.752,0,.241,.153,4,.042).rotation.y=PI/4;
    post(local,gold,0,1.85,0,.048,.083,6,.011);
   }else{
    cup(local,chalk,0,1.224,0,[[.075,0],[.061,.044],[.081,.086],[.042,.141],[.002,.159]],8);
   }
  }
 }
}
// A shallow hipped roof over the waterfront chamber. The ridge course
// turns up sharply at both ends above the long, sweeping eaves.
function chamberRoof(g){
 const w=4.37,d=2.818,r=2.01,low=3.611,rise=1.436;
 for(let j=0;j<4;j++){
  const q=sub(g,0,0,0,j*PI*.5),p=painter(q,'LakeTiles');
  const cross=j%2,half=cross?d:w,top=cross?0:r,depth=cross?w:d,run=cross?w-r:d;
  const pt=(x,t,h=0)=>{
   const z=depth-t*run,u=cross?z:x,vv=cross?x:z;
   const curl=(max(0,(abs(u)-r)/(w-r))*abs(vv)/d)**3;
   return v(x,low+rise*t*(.59+.41*t)+.42*curl+h,z);
  };
  const span=t=>half+(top-half)*t;
  for(const back of [false,true])p.grid(19,7,(u,t)=>[pt((u*2-1)*span(t),t,back?-.126:0),back?timber:slate],back);
  const n=Math.round(2*half/.169);
  for(let i=0;i<n;i++){
   const x=((i+.5)*2/n-1)*half,tMax=min(1,(half-abs(x))/(half-top));
   p.grid(3,max(1,Math.ceil(6*tMax)),(u,t,k)=>[pt(x+(u-.5)*.105,t*tMax,[-.019,.039,.039,-.019][k]),
    [0x4c6572,0x394f5d,0x35505f,0x3d6170][i%4]]);
   if(i%2===1){
    const a=pt(x,0,-.196),end=pt(x,.152*tMax,-.233);
    a.z-=.054;beam(q,maroon,a,end,.083,.079);b(q,ivory,x,a.y,a.z,.07,.081,.026);
   }
  }
  for(let i=0;i<14;i++){
   const a=half*(i/7-1),b=half*((i+1)/7-1);
   xy(q,maroon,a,pt(a,0).y-.103,b,pt(b,0).y-.103,depth-.061,.136,.138);
   xy(q,lip,a,pt(a,0).y-.029,b,pt(b,0).y-.029,depth,.069,.131);
  }
  const hip=(i,offset)=>pt(span(i/9),i/9,offset);
  for(let i=0;i<9;i++){
   beam(q,ink,hip(i,.052),hip(i+1,.052),.203,.144);
   beam(q,ridge,hip(i,.143),hip(i+1,.143),.124,.083);
  }
  const end=hip(0,.169),tip=end.clone().add(v(.083,.212,.083));
  beam(q,ridge,end,tip,.111,.142);
  post(q,gold,tip.x,tip.y+.027,tip.z,.057,.129,7,.009);
  p.end();
 }
 const y=low+rise;
 b(g,ink,0,y+.081,0,2*r+.184,.181,.246);
 b(g,lip,0,y+.191,0,2*r+.208,.049,.272);
 for(const s of sides){
  const pts=[[-.343,.14],[-.074,.253],[.061,.439],[.242,.553]];
  for(let i=0;i<3;i++){
   const [a,h]=pts[i],[c,d]=pts[i+1];xy(g,ridge,s*(r+a),y+h,s*(r+c),y+d,0,.119,.135);
  }
  post(g,gold,s*(r+.219),y+.574,0,.047,.093,8,.016);
 }
}
function flowerWindow(g,x,y,z,r,lit){
 // The scalloped outline, radial petal veins and base lattice are real geometry.
 const q=sub(g,x,y,z),p=painter(q,'PlumSash');
 function flower(a,dr=0,hh=0){
  const rad=r*(.864+.109*cos(a*5)+dr);
  return v(rad*sin(a),rad*cos(a),hh);
 }
 const hub=p.point(v(0,0,.029),0xffd792);
 for(let i=0;i<65;i++){
  const k=p.point(flower(tau*i/65,0,.029),0xffd792);
  p.I.push(hub,hub+1+(i+1)%65,k);
 }
 const insert=p.end();insert.material=lit?paper:ember;
 const edge=painter(q,'CarvedSill');
 edge.grid(65,1,(u,t)=>[flower(tau*u,t*.087-.007,.049),t?oak:maroon]);
 edge.grid(65,1,(u,t)=>[flower(tau*u,.08,.008+t*.043),timber]);
 edge.grid(65,1,(u,t)=>[flower(tau*u,-.05+t*.041,.05),ivory]);
 edge.end();
 // Five closed petals outlined in the dimmer interior light.
 for(let j=0;j<5;j++){
  const a=tau*j/5;
  const pos=(t,direction)=>{
   const angle=a+direction*.382*sin(PI*t),s=r*(.174+.752*t);
   return v(s*sin(angle),s*cos(angle),.071);
  };
  for(const sign of sides)for(let i=0;i<5;i++)beam(q,lattice,pos(i/5,sign),pos((i+1)/5,sign),.031);
  beam(q,lattice,v(0,0,.057),flower(a+PI/5,-.005,.061),.031);
 }
 const disc=post(q,gold,0,0,.076,.126,.046,12);disc.rotation.x=PI/2;
 const button=post(q,maroon,0,0,.107,.079,.038,10);button.rotation.x=PI/2;
}
function chamber(g){
 const w=3.715,d=2.25;
 b(g,granite,0,.137,0,2*w+.079,.299,2*d+.125);
 b(g,marble,0,.296,0,2*w+.174,.095,2*d+.214);
 b(g,chalk,0,.387,0,2*w+.085,.086,2*d+.143);
 for(const s of sides){
  for(const k of [-1,-1/3,1/3,1]){
   const x=k*(w-.224);
   post(g,timber,x,-.719,s*1.935,.159,1.83,10,.142);
   post(g,oak,x,.046,s*1.935,.189,.158,10);
   pillar(g,x,s*1.867,.43,3.04);
  }
  const q=sub(g,s*3.113,0,0,s*PI/2);
  b(q,0xcbd0c5,0,1.827,0,2.963,2.794,.149);
  flowerWindow(q,0,1.944,.099,.903,true);
  for(const y of [.563,.714,2.959])b(q,timber,0,y,.08,3.037,.12,.149);
  balustrade(q,0,.437,.358,3.694);
 }
 b(g,shadow,0,3.036,0,7.137,.203,3.864);
 b(g,blue,0,3.28,0,7.411,.284,4.156);
 b(g,maroon,0,3.486,0,7.775,.196,4.334);
 for(const side of sides){
  const q=sub(g,0,0,0,side===1?0:PI);
  b(q,timber,0,1.787,1.365,6.229,2.72,.143);
  for(const s of sides){
   const x=2.083*s;
   b(q,0xd6d6bd,x,1.91,1.471,1.879,2.198,.085);
   frame(q,maroon,x,1.91,1.543,1.902,2.188,.088,.098);
   flowerWindow(q,x,1.905,1.515,.831,side===1);
   balustrade(q,2.334*s,.432,1.869,2.273);
   lantern(q,s*3.038,2.486,2.306,.976);
  }
  for(const k of [-1,1]){
   const x=k*.521;
   b(q,paper,x,2.051,1.475,.922,1.693,.068);
   frame(q,maroon,x,2.049,1.548,.938,1.731,.091,.118);
   for(const j of [-2,-1,0,1,2])b(q,lattice,x+j*.152,2.051,1.553,.026,1.649,.062);
   for(const j of [-1,1]){
    b(q,lattice,x,2.051+j*.514,1.556,.925,.046,.061);
    b(q,lattice,x,2.051+j*.629,1.556,.925,.024,.061);
   }
   frame(q,lattice,x,2.051,1.594,.413,.413,.031,.043,PI/4);
   b(q,red,x,.792,1.508,.924,.637,.086);
   frame(q,oak,x,.791,1.573,.746,.495,.039,.047);
  }
  for(const k of [-1,-1/3,1/3,1]){
   const x=k*(w-.224);
   bracket(q,x,2.975,1.891,.821);
   for(const s of sides)if(x*s<3)xy(q,red,x,2.414,x+s*.417,2.842,1.876,.109,.112);
  }
  for(const [h,z,c,dy] of [[2.875,1.872,maroon,.153],[2.991,1.916,gold,.038],[3.132,1.953,blue,.123],
    [3.314,2.103,aqua,.12],[3.429,2.15,jade,.062],[3.493,2.254,timber,.099]]){
   b(q,c,0,h,z,7.695,dy,.184);
  }
  for(const x of [-3.038,3.038]){
   beam(q,oak,v(x,2.891,1.798),v(x,3.261,2.438),.082,.078);
   post(q,maroon,x,3.125,2.306,.016,.314,6);
  }
  for(const x of [-2.307,0,2.307]){
   for(let i=-3;i<=3;i++)frame(q,aqua,x+i*.179,2.699,1.901,.113,.113,.028,.056,PI/4);
   b(q,red,x,2.581,1.903,1.626,.058,.082);
  }
 }
 chamberRoof(g);
}
export function buildQingGarden(){
 const root=new T.Group();root.name='QingGarden';
 pavilion(part(root,'QingPavilion'));
 bridge(part(root,'ZigzagBridge'));
 chamber(part(root,'LakeChamber'));
 return root;
}
