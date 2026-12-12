/**
 * 明 · 荷塘听雨。晚明西湖的园亭意象，非现存园址的精确复原。
 * 参考“园亭鳞比相并”的杭州湖岸记述、江南园林的临水四角亭与水院回廊。
 * https://culture.ifeng.com/c/81mb7vuWU44
 * https://lhsr.sh.gov.cn/jnylwh/20230731/97e84acfec034f0a930b23fdadbe390f.html
 * https://fg.suzhou.gov.cn/szfgw/szyl/202311/e31de791ab254942ab931e9e74c31526.shtml
 * 所有部件沿 X 展开，+Z 正面，Y=0 是岸基。桥与水榭木桩向水下延伸。
 */
import * as T from '../vendor/three.module.js';
import {v,part,painter,put,box,limb,tau} from './shapes.mjs';
const {PI,sin,cos,abs,sqrt,pow,min,max,atan2}=Math;
const C=c=>new T.Color(c), signs=[-1,1];
const timber=0x6c392a,bark=0x50291f,oak=0x905035,grain=0xa76943,dark=0x371f1a,
 jade=0x46776e,teal=0x274e4b,blue=0x657e7b,gilt=0xc69b58,
 stone=0x839298,granite=0x677880,basalt=0x43575e,trim=0xaeb7b4,
 plaster=0xe9e9de,shade=0xa0b1b9,ink=0x1d2e35,tile=0x30424a,rib=0x43565f,lip=0x596c72;
const b=(g,c,x,y,z,w,h,d)=>box(g,v(x,y,z),w,h,d,c);
function group(g,x=0,y=0,z=0,a=0){
 const q=new T.Group();q.position.set(x,y,z);q.rotation.y=a;g.add(q);return q;
}
function post(g,c,x,y,z,r,h,n=10,t=r){
 return put(g,new T.CylinderGeometry(t,r,h,n),c,v(x,y,z));
}
function medallion(g,c,x,y,z,r,h,n=10){
 const m=post(g,c,x,y,z,r,h,n);
 m.rotation.x=PI/2;return m;
}
function beam(g,c,p,q,w,h=w){
 const m=box(g,p.clone().lerp(q,.5),w,h,p.distanceTo(q)+.007,c);
 m.quaternion.setFromUnitVectors(v(0,0,1),q.clone().sub(p).normalize());return m;
}
function line(g,c,x1,y1,x2,y2,z,h,d=h){
 const m=b(g,c,(x1+x2)*.5,(y1+y2)*.5,z,Math.hypot(x2-x1,y2-y1)+.004,h,d);
 m.rotation.z=atan2(y2-y1,x2-x1);return m;
}
function profile(g,c,x,y,z,pts,n=10){
 return put(g,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),c,v(x,y,z));
}
function square(g,c,x,y,z,r,w,d,a=0){
 const q=group(g,x,y,z);q.rotation.z=a;
 for(const s of signs){
  b(q,c,s*r,0,0,w,2*r+w,d);b(q,c,0,s*r,0,2*r,w,d);
 }
}
function bell(g,x,y,z){
 post(g,dark,x,y-.104,z,.009,.224,5);
 profile(g,gilt,x,y-.238,z,[[.078,-.082],[.049,-.024],[.045,.041],[.018,.064]],9);
 post(g,bark,x,y-.376,z,.008,.192,5);
 b(g,jade,x,y-.471,z,.071,.113,.014).rotation.z=-.32;
}
function woodBridge(g){
 // Parabolic walkway. The transverse planks, handrail, stanchions and both
 // visible bowstring ribs are evaluated analytically at their own abscissae.
 const deck=x=>.14+1.38*(1-(x/6)**2);
 const belly=x=>1.046-1.889*(x/5.74)**2;
 const along=(c,f,x0,x1,z,h,d)=>line(g,c,x0,f(x0),x1,f(x1),z,h,d);
 const boards=68,dx=12/boards;
 const wood=painter(g,'OakGrain');
 for(let i=0;i<boards;i++){
  const x=(i+.5)*dx-6,slope=-2.76*x/36;
  const c=[0x86513a,0x8b5338,0x9c6242,0x90593d,0x8b5135,0x855034][i%6];
  b(g,c,x,deck(x)-.058,0,dx*Math.hypot(1,slope)-.006,.118,2.554).rotation.z=Math.atan(slope);
  // Two brush-thin grain lines and a pair of flush pegs on alternating boards.
  for(const side of signs){
   wood.grid(1,4,(u,t)=>{
    const px=x+side*.049+.011*sin(t*6+i*1.31)+u*.006*sin(PI*t);
    return [v(px,deck(x)+slope*(px-x)+.009,(2*t-1)*1.073),side>0?grain:timber];
   });
   if(i%2===0)post(g,bark,x,deck(x)+.005,.971*side,.016,.014,6);
  }
 }
 wood.end();
 for(const s of signs){
  const z=s*1.193;
  for(let i=0;i<24;i++){
   const x=i*.5-6;
   along(bark,q=>deck(q)-.182,x,x+.5,z,.193,.155);
   along(oak,q=>deck(q)-.068,x,x+.5,z+s*.074,.081,.059);
   along(timber,q=>deck(q)+.18,x,x+.5,z,.091,.111);
   along(timber,q=>deck(q)+.694,x,x+.5,z,.062,.092);
   along(oak,q=>deck(q)+.844,x,x+.5,z,.089,.141);
   along(grain,q=>deck(q)+.897,x,x+.5,z,.021,.118);
  }
  // Mortised rail panels. Alternating returns give the water a visible rhythm
  // through the fretwork, with the centre of every bay left open.
  for(let i=-6;i<6;i++){
   const x=i+.5,y=deck(x),q=group(g,x,y,z);q.rotation.z=Math.atan(-x*2.76/36);
   const factor=Math.hypot(1,x*2.76/36);
   q.scale.set(factor,1,1);
   for(const sign of signs){
    b(q,timber,sign*.318,.434,0,.045,.447,.075);
    b(q,oak,sign*.181,.434,0,.041,.37,.062);
    b(q,timber,sign*.247,.434+sign*.134,0,.138,.039,.061);
    b(q,timber,sign*.235,.772,0,.062,.118,.081);
   }
   square(q,timber,0,.439,0,.121,.04,.056,PI*.25);
   b(q,gilt,0,.439,0,.067,.067,.058).rotation.z=PI*.25;
   limb(q,v(-.002,.439,0),v(-.002,.291,0),.012,.012,oak,5);
  }
  for(let x=-6;x<=6;x++){
   const y=deck(x),main=x===0||abs(x)===6,sz=main ? .151 : .124;
   b(g,timber,x,y+.41,z,sz,1.073,sz);
   b(g,bark,x,y+.106,z,sz+.054,.153,sz+.054);
   b(g,oak,x,y+.951,z,sz+.045,.066,sz+.045);
   b(g,gilt,x,y+.909,z,sz+.037,.019,sz+.037);
   post(g,timber,x,y+.999,z,sz*.752,.08,4,sz*.277).rotation.y=PI*.25;
   if(main)post(g,gilt,x,y+1.061,z,.043,.062,8,.013);
  }
  for(let i=-12;i<12;i++){
   const x=i*5.74/12,f=x+5.74/12;
   along(timber,belly,x,f,s*1.036,.194,.217);
   along(oak,q=>belly(q)-.104,x,f,s*1.043,.056,.254);
   along(bark,q=>belly(q)+.103,x,f,s*1.046,.047,.248);
   const end=x+.239;
   const top=deck(end)-.201,bot=belly(end)+.056;
   if(i%2===0)b(g,bark,end,(top+bot)/2,s*1.035,.142,top-bot,.153);
   if(abs(end)>2.1)line(g,oak,x,belly(x)+.078,f,deck(f)-.232,s*.988,.092,.073);
   medallion(g,gilt,end,belly(end),s*1.154,.023,.028,6);
  }
 }
 for(let i=-11;i<=11;i+=2){
  const x=i*5.74/12;
  b(g,bark,x,deck(x)-.252,0,.135,.136,2.548);
  b(g,oak,x,belly(x),0,.105,.126,2.081);
 }
 for(const s of signs){
  b(g,basalt,s*5.665,-.681,0,.778,1.474,2.74);
  b(g,stone,s*5.665,-.052,0,.791,.146,2.782);
  for(const j of signs){
   post(g,dark,4.796*s,-.618,1.013*j,.125,1.688,9);
   post(g,oak,4.796*s,.152,1.013*j,.145,.071,9);
  }
 }
}
// Chamfered blue-grey rim, a genuine void and a deep reveal on each side.
function ring(g,x,y,z,outer,inner,depth,c,n=56){
 const p=painter(g,'StoneReveal');
 const point=(a,t,h)=>v(x+cos(tau*a)*t,outer>1?max(.006,y+sin(tau*a)*t):y+sin(tau*a)*t,z+h);
 const profile=[[outer,-depth/2],[outer,depth/2-.012],[outer-.012,depth/2],[inner+.01,depth/2],[inner,depth/2-.012],[inner,-depth/2]];
 for(let i=0;i<profile.length;i++){
  const a=profile[i],d=profile[(i+1)%profile.length];
  p.grid(n,1,(u,t)=>[point(u,...(t?d:a)),C(c).multiplyScalar([.78,1.07,1.01,.88,.68,.76][i])]);
 }
 p.end();
}
function fret(g,x,y,r,variant){
 const q=group(g,x,y,0);
 for(const s of signs)square(q,basalt,0,0,s*.151,r+.018,.067,.075);
 square(q,blue,0,0,0,r,.068,.31);
 if(variant){
  // Plum lattice. Four smaller petals spring from the central oculus.
  ring(q,0,0,0,.172,.133,.086,basalt,22);
  for(const s of signs){
   ring(q,s*.324,0,0,.181,.137,.084,stone,18);
   ring(q,0,s*.324,0,.181,.137,.084,stone,18);
   for(const t of signs){
    line(q,basalt,s*.107,t*.107,s*r,t*r,0,.037,.072);
    square(q,stone,s*.335,t*.335,0,.112,.032,.062);
   }
  }
 }else{
  // Angular, interlocking lozenges.
  square(q,basalt,0,0,0,.352,.045,.079,PI*.25);
  square(q,blue,0,0,0,.196,.04,.061,PI*.25);
  for(const s of signs)for(const t of signs){
   const a=group(q,s*.37,t*.37,0);
   square(a,stone,0,0,0,.124,.037,.072);
   line(q,basalt,s*.118,.118*t,s*.256,t*.256,0,.034,.064);
  }
 }
}
function moonWall(g){
 const shape=new T.Shape();
 shape.moveTo(-6,0);shape.lineTo(6,0);shape.lineTo(6,2.864);shape.lineTo(-6,2.864);shape.closePath();
 const moon=new T.Path();moon.absarc(0,1.27,1.238,0,tau,true);shape.holes.push(moon);
 for(const s of signs)for(const x of [2.58,4.717]){
  const win=new T.Path(),a=s*x,y=1.446,r=.546;
  win.moveTo(a-r,y-r);win.lineTo(a-r,y+r);win.lineTo(a+r,y+r);win.lineTo(a+r,y-r);win.closePath();
  shape.holes.push(win);fret(g,a,y,r,x<3);
 }
 const wall=new T.ExtrudeGeometry(shape,{depth:.282,bevelEnabled:false,curveSegments:48});
 const cols=[],p=wall.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);
  const mix=.198+.134*(1-y/2.864)+.025*sin(x*1.3);
  cols.push(...C(plaster).lerp(C(shade),mix).toArray());
 }
 wall.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 put(g,wall,0xffffff,v(0,0,-.141));
 for(const s of signs){
  const q=group(g,0,0,0,s===1?0:PI);
  ring(q,0,1.27,.067,1.327,1.212,.232,basalt);
  ring(q,0,1.27,.184,1.317,1.284,.043,stone);
  ring(q,0,1.27,.181,1.244,1.202,.041,trim);
  b(g,basalt,s*3.531,.1455,0,4.935,.291,.344);
  b(g,stone,s*3.531,.308,0,4.935,.051,.396);
  b(g,stone,s*1.094,.136,0,.46,.26,.366);
 }
 b(g,granite,0,.071,0,2.207,.142,.511);
 const wash=painter(g,'EaveShadow');
 for(const sign of signs){
  wash.grid(8,3,(u,t)=>[v(12*(u-.5),2.61+t*.206,sign*.142),
   C(plaster).lerp(C(shade),.211+.419*t*t+.025*sin((u-.5)*15.6))]);
  for(const a of signs){
   for(let row=0;row<2;row++)for(let k=0;k<8;k++){
    const w=.599,x=a*(1.114+w*(k+.5)+row*.048);
    b(g,[0x485e65,0x4a5f6b,0x506369][(k+row)%3],x,.071+.142*row,.173*sign,w-.006,.134,.014);
   }
  }
 }
 wash.end();
 b(g,ink,0,2.842,0,12,.096,.397);
 b(g,lip,0,2.905,0,12,.063,.494);
 const cover=painter(g,'WallTile');
 for(const s of signs){
  cover.grid(1,1,(u,t)=>[v(12*u-6,2.905+.142*t,.313*(1-t)*s),tile]);
  for(let j=0;j<80;j++){
   const x=(j+.5)*.15-6;
   cover.grid(3,1,(u,t,k)=>[v(x+.083*(u-.5),2.903+.142*t+[0,.037,.037,0][k],.32*(1-t)*s),j%2?rib:lip]);
   if(s===1)medallion(g,rib,x,2.901,.313,.044,.038,6);
  }
 }
 cover.end();
 b(g,ink,0,3.061,0,12.011,.106,.149);
 b(g,lip,0,3.128,0,12.025,.035,.165);
}
// A raised corner is part of the roof surface: both adjacent slopes share the
// same boundary curve, while individual tile courses stop at the hip line.
function roof(g,{w,d,y,rise,lift,r=0,gable=1,detail=1}){
 const paint=painter(g,'WetRoof');
 const h=t=>y+rise*t*(.591+.409*t),e=lift;
 for(let j=0;j<4;j++){
  const flank=j%2!==0;
  if(flank&&r===w)continue;
  const q=group(g,0,0,0,PI*j/2);
  const half=flank?d:w,depth=flank?w:d;
  const maxT=flank?gable:1;
  const span=t=>flank?d*(1-t):w-(w-r)*min(1,t/gable);
  const z=t=>flank?w-(w-r)*t/gable:d*(1-t);
  const f=(x,t,dy=0)=>{
   const X=flank?z(t):x,Z=flank?x:z(t);
   const corner=w>r?max(0,(abs(X)-r)/(w-r))*abs(Z)/d:0;
   const point=v(x,h(t)+dy+e*corner**3,z(t));
   return point.applyAxisAngle(v(0,1,0),j*PI*.5);
  };
  const m=detail===2?10:6;
  const tAt=a=>!flank&&gable<1?(a<=.5?a*2*gable:gable+(a-.5)*2*(1-gable)):a*maxT;
  for(const under of [false,true])paint.grid(16,m,(u,t)=>{
   const a=tAt(t);
   return [f(span(a)*(2*u-1),a,under?-.121:0),under?bark:tile];
  },under);
  const ribs=Math.ceil(2*half/(detail===2 ? .153 : .179));
  for(let k=0;k<ribs;k++){
   const x=((k+.5)/ribs*2-1)*half;
   const stop=flank?min(gable,1-abs(x)/d):abs(x)<r||w===r?1:gable*(w-abs(x))/(w-r);
   const tint=[0x384d57,0x465e65,0x3e555f,0x405661,0x4c626a][(3*k+j)%5];
   paint.grid(3,max(1,Math.ceil(stop*(detail===2?7:5))),(u,t,index)=>{
    const off=[-.047,-.026,.023,.047][index];
    const pt=f(x+off,stop*t,[-.015,.034,.034,-.015][index]);
    return [pt,C(tint).multiplyScalar(.792+.321*sin(PI*t))];
   });
   const yy=f(x,0).y;
   if(j===0||detail===2)medallion(q,lip,x,yy-.008,depth+.022,.049,.061,7);
   if(k%2===1){
    const len=min(.17,stop*.79),end=f(x,len,-.219);
    beam(q,timber,v(x,yy-.193,depth-.062),v(x,end.y,z(len)),.068,.088);
    b(q,0xd2b990,x,yy-.193,depth-.049,.069,.064,.037);
   }
  }
  for(let k=0;k<16;k++){
   const a=half*(k/8-1),u=a+half/8;
   const aY=f(a,0).y,uY=f(u,0).y;
   line(q,bark,a,aY-.108,u,uY-.108,depth-.04,.13,.122);
   line(q,ink,a,aY-.032,u,uY-.032,depth+.003,.081,.151);
  }
  if(w>r){
   const rim=(t,offset)=>f(span(t),t,offset);
   for(let k=0;k<8;k++){
    const a=k*gable/8,t=(k+1)*gable/8;
    beam(g,ink,rim(a,.034),rim(t,.034),.187,.146);
    beam(g,rib,rim(a,.123),rim(t,.123),.128,.071);
   }
   const tip=rim(0,.131),out=tip.clone().sub(rim(.056,.124));
   out.y=.144;out.setLength(.223);
   const end=tip.clone().add(out);end.y=max(end.y,tip.y+.144);
   beam(g,rib,tip,end,.12,.128);post(g,lip,end.x,end.y+.039,end.z,.068,.152,7,.027);
   if(detail===2)bell(g,tip.x*.962,tip.y-.293,tip.z*.962);
  }
 }
 paint.end();
 const top=y+rise;
 if(r===0){
  profile(g,ink,0,top,0,[[.292,-.079],[.246,.046],[.161,.109],[.192,.146],[.108,.202],[.086,.265],[.151,.313],[.095,.396],[.054,.458],[.003,.64]],12);
  post(g,gilt,0,top+.241,0,.098,.033,12);
  post(g,gilt,0,top+.476,0,.048,.109,10,.016);
 }else{
  b(g,ink,0,top+.051,0,r*2+.114,.159,.201);
  b(g,lip,0,top+.138,0,r*2+.171,.04,.233);
  for(const s of signs){
   if(lift>0)beam(g,rib,v(s*(r-.131),top+.117,0),v(s*(r+.139),top+.32,0),.166,.122);
   if(gable<1||r===w){
    const q=group(g,r*s,0,0,s*PI*.5),t0=r===w?0:gable;
    const a=painter(q,'Bargeboard');
    a.grid(16,1,(u,t)=>{
     const x=(u*2-1)*d*(1-t0);
     return [v(x,h(t0)-.125+t*(h(1-abs(x)/d)-h(t0)+.081),-.081),t?timber:bark];
    });a.end();
    for(const k of signs)for(let j=0;j<8;j++){
     const ax=j*(1-t0)/8,bx=(j+1)*(1-t0)/8;
     line(q,ink,k*d*ax,h(1-ax)-.029,k*d*bx,h(1-bx)-.029,.001,.151,.146);
     line(q,lip,k*d*ax,h(1-ax)+.056,k*d*bx,h(1-bx)+.056,.001,.046,.14);
    }
    b(q,teal,0,h(t0)+.063,-.039,2*d*(1-t0),.143,.155);
    for(let j=-4;j<=4;j++){
     const x=j*.174*d*(1-t0),hi=h(1-abs(x)/d)-.113,lo=h(t0);
     if(hi>lo)b(q,oak,x,(hi+lo)*.5,-.021,.046,hi-lo,.071);
    }
   }
  }
 }
}
function shaft(g,x,z,foot,top,r=.102){
 post(g,granite,x,foot+.089,z,r*1.39,.178,10,r*1.236);
 post(g,trim,x,foot+.183,z,r*1.244,.043,10,r*.975);
 post(g,timber,x,(top+foot+.205)/2,z,r,top-foot-.203,12,r*.887);
 post(g,bark,x,top-.104,z,r*1.064,.157,10);
 post(g,gilt,x,top-.191,z,r*.987,.026,10);
}
function arm(g,x,y,z,s){
 const q=group(g,x,y,z);q.scale.setScalar(s);
 b(q,bark,0,.022,0,.266,.114,.284);
 b(q,jade,0,.109,0,.378,.077,.328);
 for(let j=0;j<2;j++){
  const d=j*.204,h=.174+d,k=.239+j*.112;
  b(q,teal,0,h,d+.069,2*k,.105,.122);
  b(q,timber,0,h+.023,d+.068,.106,.119,.554).rotation.x=.202;
  for(const a of signs){
   b(q,jade,k*a,h+.052,d+.068,.183,.089,.121).rotation.z=.53*a;
   b(q,gilt,(k+.047)*a,h+.12,d+.068,.086,.043,.106);
   b(q,teal,(k+.047)*a,h+.164,d+.068,.152,.057,.143);
  }
 }
}
function platform(g,w,d,floor){
 b(g,basalt,0,floor-.207,0,2*w-.116,.235,2*d-.116);
 b(g,stone,0,floor-.099,0,2*w+.024,.093,2*d+.024);
 b(g,trim,0,floor-.033,0,2*w,.066,2*d);
 for(const s of signs){
  const n=w>3?4:3;
  for(let j=0;j<n;j++){
   const x=(w-.242)*(2*j/(n-1)-1);
   post(g,dark,x,-.665,s*(d-.257),.151,1.675,9,.142);
   post(g,timber,x,.023,s*(d-.257),.184,.145,9);
  }
 }
}
function bench(g,w,z,h){
 b(g,bark,0,h+.214,z,w,.123,.105);
 b(g,oak,0,h+.411,z-.124,w,.092,.343);
 b(g,timber,0,h+.77,z+.017,w,.087,.101);
 b(g,grain,0,h+.826,z+.017,w,.036,.111);
 const n=Math.ceil(w/.361);
 for(let j=0;j<=n;j++){
  const x=w*(j/n-.5);
  b(g,timber,x,h+.403,z,.051,.653,.066);
  if(j<n){
   const a=x+w/(2*n);
   if(j%2===0)square(g,oak,a,h+.591,z,.088,.031,.046,PI*.25);
   else b(g,oak,a,h+.592,z,.036,.258,.066);
  }
  if(j%3===0)b(g,bark,x,h+.227,z-.126,.091,.329,.109);
 }
}
const glow=new T.MeshStandardMaterial({color:0xffbb6e,emissive:0xdc6715,emissiveIntensity:.294,roughness:.84});
function silkLamp(g,x,y,z,k){
 const q=group(g,x,y,z);q.scale.setScalar(k);
 post(q,dark,0,.332,0,.011,.292,5);
 profile(q,glow,0,0,0,[[.065,-.222],[.135,-.179],[.156,-.097],[.156,.097],[.135,.179],[.065,.222]],10);
 for(const s of signs){
  post(q,bark,0,.22*s,0,.092,.052,10);
  post(q,gilt,0,.187*s,0,.135,.022,10);
 }
 post(q,gilt,0,-.28,0,.022,.091,7);post(q,0x993720,0,-.421,0,.032,.219,7,.013);
}
function pavilion(g){
 platform(g,2.052,2.052,.343);
 for(let j=0;j<4;j++){
  const q=group(g,0,0,0,j*PI/2);
  shaft(q,-1.632,1.632,.343,2.682,.115);
  for(const s of signs){
   arm(q,s*1.632,2.635,1.632,.922);
   line(q,timber,s*1.564,2.155,s*.968,2.59,1.635,.099,.111);
   line(q,oak,s*1.514,2.359,s*1.069,2.584,1.631,.052,.092);
  }
  for(const [dy,w,h,z,c] of [[2.553,3.42,.169,1.633,timber],[2.683,3.52,.072,1.633,oak],[2.847,3.676,.092,1.775,teal],[3.062,3.986,.102,1.939,jade],[3.141,4.115,.052,1.989,gilt],[3.219,4.366,.129,2.148,bark]]){
   b(q,c,0,dy,z,w,h,.182);
  }
  const n=9;
  for(let k=0;k<n;k++){
   const x=2.091*(k/(n-1)-.5);
   square(q,teal,x,2.414,1.642,.086,.023,.047,PI*.25);
  }
  b(q,teal,0,2.282,1.645,2.503,.058,.084);
  if(j!==0)bench(q,3.27,1.637,.346);
  if(j%2===0)for(const s of signs)silkLamp(q,s*1.211,2.073,1.731,.774);
 }
 b(g,bark,0,2.795,0,3.367,.186,3.367);
 b(g,dark,0,3.069,0,3.742,.302,3.742);
 b(g,timber,0,3.372,0,4.302,.254,4.302);
 // Low tea table with celadon bowls and two square stools under the canopy.
 post(g,bark,0,.713,0,.136,.684,8);
 post(g,oak,0,1.046,0,.508,.084,12);
 for(const s of signs){
  b(g,oak,s*.832,.716,.042,.374,.065,.332);
  for(const k of signs)b(g,bark,s*.832,.526,.042+k*.116,.248,.34,.064);
  profile(g,0xaad2bd,s*.214,1.089,.064,[[.031,0],[.038,.021],[.077,.068],[.061,.072],[.038,.042]],9);
 }
 profile(g,jade,0,1.088,-.14,[[.059,0],[.101,.049],[.113,.108],[.058,.159],[.072,.179],[.019,.197]],10);
 roof(g,{w:2.717,d:2.717,y:3.346,rise:1.544,lift:.488,detail:2});
}
function gallery(g){
 const base=.139;
 b(g,granite,0,.06,0,9.568,.12,2.203);b(g,trim,0,.129,0,9.592,.047,2.248);
 for(const s of signs){
  const z=.915*s;
  for(let k=-2;k<=2;k++){
   const x=k*2.313;
   shaft(g,x,z,base,2.452,.083);
   b(g,jade,x,2.495,z,.427,.091,.245);
   for(const side of signs)if(x*side<4)line(g,timber,x,2.018,x+.376*side,2.362,z,.078,.084);
   beam(g,bark,v(x,2.47,z-.148*s),v(x,2.52,1.26*s),.088,.116);
   if(k===2||k===-2){
    const q=group(g,x,0,0,PI*.5);
    line(q,timber,s*.915,2.014,s*.598,2.354,0,.071,.098);
    b(q,bark,0,2.399,0,1.831,.138,.143);
   }
  }
  for(const [y,h,d,c] of [[2.374,.131,.15,bark],[2.485,.071,.197,teal],[2.601,.094,.237,oak]])
   b(g,c,0,y,z,9.587,h,d);
  for(const k of [-1.5,-.5,.5,1.5]){
   const x=k*2.313;
   if(s===1&&abs(k)<1)continue;
   b(g,timber,x,.649,z,2.283,.076,.144);
   b(g,oak,x,.466,z-.097*s,2.307,.089,.298);
   for(let i=-2;i<=2;i++)b(g,bark,x+.371*i,.402,z,.064,.502,.079);
  }
 }
 b(g,dark,0,2.643,0,9.369,.137,1.893);
 roof(g,{w:4.72,d:1.346,r:4.72,y:2.738,rise:.714,lift:0});
}
function screen(g,x,y,z,w,h,rotate=0){
 const q=group(g,x,y,z,rotate);
 b(q,shade,0,h*.5,-.061,w,h,.076);
 b(q,0xe1c29a,0,h*.61,-.012,w*.94,h*.69,.054);
 for(const s of signs)b(q,timber,s*w*.492,h*.5,.047,.062,h,.113);
 for(const u of [.026,.251,.769,.919,.985])b(q,timber,0,h*u,.052,w,.061,.083);
 b(q,oak,0,h*.136,.043,w-.074,h*.181,.104);
 b(q,bark,0,h*.136,.101,w-.153,h*.117,.026);
 for(let j=-2;j<=2;j++)b(q,timber,w*j*.162,h*.599,.033,.027,h*.73,.047);
 for(const k of [-1,0,1])square(q,timber,k*.312*w,h*.847,.064,.067,.019,.041,PI/4);
}
function hall(g){
 const floor=.391;
 platform(g,3.91,2.313,floor);
 // The doorway and the end windows are recessed behind an open timber gallery.
 b(g,shade,0,1.711,-1.59,6.75,2.649,.16);
 b(g,bark,0,2.958,-.516,6.723,.177,2.223);
 for(const s of signs){
  const q=group(g,3.233*s,0,-.561,PI*.5*s);
  b(q,plaster,0,1.687,0,2.055,2.591,.16);
  screen(q,0,.86,.116,1.169,1.515);
  b(q,bark,0,.557,.102,2.149,.184,.147);
  for(const z of [-1.618,.483])shaft(g,3.262*s,z,floor,3.022,.098);
  for(const i of [-1,1]){
   screen(g,s*2.091+i*.491,.41,.503,.945,2.482);
   screen(g,s*2.091+i*.491,.417,-1.711,.959,2.382,PI);
  }
  screen(g,s*.521,.441,-1.408,.996,2.399);
  screen(g,s*1.099,.404,.196,.669,2.449,s*.98);
  b(g,oak,s*1.109,1.693,.496,.142,2.594,.216);
  b(g,teal,s*2.181,2.887,.569,2.339,.104,.182);
  bench(group(g,2.207*s),2.241,1.864,floor);
  bench(group(g,s*3.466,0,.194,PI*.5*s),3.406,0,floor);
 }
 for(const k of [-1,-1/3,1/3,1]){
  const x=k*3.434;
  shaft(g,x,1.859,floor,2.866,.115);
  arm(g,x,2.804,1.846,.816);
  for(const s of signs)if(x*s<3)line(g,timber,x,2.313,x+s*.432,2.696,1.866,.092,.103);
 }
 for(const [y,h,z,w,c] of [[2.697,.147,1.85,7.232,timber],[2.821,.073,1.86,7.369,jade],[3.012,.112,2.009,7.576,teal],[3.182,.141,2.127,7.786,timber],[3.263,.031,2.164,7.817,gilt]]){
  b(g,c,0,y,z,w,h,.201);
 }
 b(g,dark,0,3.042,0,7.009,.332,3.765);
 b(g,bark,0,3.339,0,7.608,.302,4.268);
 b(g,timber,0,2.886,-1.822,7.256,.221,.156);
 b(g,teal,0,2.737,-1.806,7.207,.078,.146);
 for(const sign of signs){
  const end=group(g,3.391*sign,0,0,PI*.5);
  line(end,timber,-1.869,2.324,-1.491,2.763,0,.094,.119);
  line(end,timber,1.624,2.318,1.246,2.763,0,.094,.119);
 }
 for(const s of signs){
  silkLamp(g,2.287*s,2.312,1.928,.797);
  const q=group(g,s*3.549,0,0,s*PI*.5);
  for(const y of [2.749,2.895,3.067])b(q,y<2.9?bark:teal,0,y,0,4.115,.108,.261);
  for(let j=-2;j<=2;j++)b(q,oak,j*.816,2.937,0,.116,.424,.129);
 }
 roof(g,{w:4.117,d:2.648,r:2.963,y:3.419,rise:1.409,lift:.337,gable:.419});
}
export function buildMingGarden(){
 const root=new T.Group();root.name='MingGarden';
 for(const [name,make] of [['MoonWall',moonWall],['Gallery',gallery],['RainPavilion',pavilion],['WaterHall',hall],['WoodBridge',woodBridge]])
  make(part(root,name));
 return root;
}
