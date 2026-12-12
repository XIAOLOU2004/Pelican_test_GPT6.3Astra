/**
 * 钱塘江南岸，奥体中心体育场和网球中心。为远景把尺度统一压至约 0.24。
 * 大莲花 333 × 285 m、28+27 瓣及渐变看台
 * https://hznews.hangzhou.com.cn/chengshi/content/2018-09/28/content_7074778.htm
 * https://town.zjol.com.cn/czjsb/201907/t20190709_10553953.shtml
 * 小莲花 24 片固定瓣及 8 片转动瓣。活动瓣为近似曲面，非机械施工图。
 * https://zjnews.zjol.com.cn/202204/t20220413_24076208_ext.shtml
 * https://hznews.hangzhou.com.cn/chengshi/content/2019-07/16/content_7228387.htm
 * https://zjtyol.zjol.com.cn/tyjsb/202601/t20260107_31442481.shtml
 */
import * as T from '../vendor/three.module.js';
import {part,painter,v,box,limb,put,tau} from './shapes.mjs';
const {PI,sin,cos,sqrt,min,max,abs,pow,exp}=Math, sides=[-1,1];
const mix=(a,b,t)=>a+(b-a)*t,clip=t=>min(1,max(0,t)),bump=(x,w)=>exp(-((x/w)**2));
const C=h=>new T.Color(h),blend=(c,d,t)=>C(c).lerp(C(d),clip(t));
const pearl=0xfffdf3,ivory=0xfff2d3,matte=0xdbe4ed,blue=0x6e89a1,shade=0x53677e,
  cool=0xabbecb,silver=0xc1cdd9,rim=0x90a5b4,iron=0x456072,navy=0x213c53,black=0x152b3e,
  stone=0xb6bab7,paving=0xd0d1c8,glassBlue=0x44778c,gold=0xffcd77;
const skin=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.47,metalness:.22});
const glass=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.26,metalness:.25});
const fixture=new T.MeshStandardMaterial({color:0xfff4cf,emissive:0xffcf81,emissiveIntensity:.55});
const finish=(p,material)=>{const o=p.end();if(material)o.material=material;return o};
const b=(g,c,x,y,z,w,h,d)=>box(g,v(x,y,z),w,h,d,c);
const group=(g,x,y,z,a=0)=>{const q=new T.Group();q.position.set(x,y,z);q.rotation.y=a;g.add(q);return q};
const cyl=(g,c,x,y,z,r,h,k=12)=>put(g,new T.CylinderGeometry(r,r,h,k),c,v(x,y,z));
const ellipse=(a,x,z,y)=>v(x*sin(a),y,z*cos(a));
const beam=(g,c,p,q,r=.053,n=5)=>limb(g,p,q,r,r,c,n);
// Cubic interpolation through unevenly spaced contour stations.
function profile(table,t){
 let i=0;
 while(i+2<table.length&&t>table[i+1][0])i++;
 const a=table[max(0,i-1)],b=table[i],c=table[i+1],d=table[min(i+2,table.length-1)];
 const span=c[0]-b[0],u=clip((t-b[0])/span),l=1-u;
 return b.slice(1).map((x,j)=>{
  j++;
  const m=(c[j]-a[j])/(c[0]-a[0]),n=(d[j]-b[j])/(d[0]-b[0]);
  return x+(c[j]-x)*u*u*(3-2*u)+span*u*l*(l*m-u*n);
 });
}
function band(p,between,n,from,to,c,d=c){
 const [x,z,y]=from,[X,Z,Y]=to;
 p.grid(n,1,(u,t)=>[ellipse(tau*u,mix(x,X,t),mix(z,Z,t),mix(y,Y,t)),t?d:c],between);
}
function rod(p,fn,r,n,c,k=4){
 let axis=v(0,1,0);
 p.grid(k,n,(u,t,i)=>{
  const slope=fn(min(t+.0005,1)).sub(fn(max(0,t-.0005))).normalize();
  if(i===0){
   if(abs(axis.dot(slope))>.999)axis=v(1,0,0);
   axis.addScaledVector(slope,-axis.dot(slope)).normalize();
  }
  const pos=fn(t),a=u*tau;
  pos.addScaledVector(axis,r*cos(a)).addScaledVector(v().crossVectors(slope,axis),r*sin(a));
  return [pos,c];
 });
}
// Two adjacent petals meet along alternating S-shaped seams. The first leaves
// a teardrop of pearly polycarbonate, the second opens into the foyer below.
const profileBig=[
 // t, setback from edge, height, seam A, seam B
 [0,3.758,1.431,.141,.836],
 [.067,3.19,2.476,.086,.619],
 [.146,1.902,3.941,.034,.457],
 [.224,1.084,5.772,.005,.301],
 [.319,.457,7.977,.074,.176],
 [.407,.153,10.279,.199,.073],
 [.487,.246,11.981,.263,.021],
 [.554,.783,13.153,.225,.012],
 [.629,2.497,14.079,.124,.027],
 [.741,6.84,14.578,.013,.019],
 [.802,9.128,14.495,.003,.005],
 [.884,12.837,14.224,.047,.065],
 [.956,15.496,14.064,.184,.197],
 [1,16.332,13.894,.45,.45]
];
const bigStep=tau/28;
function mainPanel(j,u,t,d=0){
 const [inset,y,left,right]=profile(profileBig,t);
 const odd=(j&1)===0,angle=bigStep*(j+mix(odd?right:left,1-(odd?left:right),u));
 const bend=clip(sin(PI*u))**1.39*clip(sin(PI*t))**.5;
 const crest=sin(PI*t*.841+.094),forward=.41*bend+d;
 const drop=(.989*sin(angle)**2+.196*sin(4*angle))*crest;
 const f=forward*cos(min(.5,1.71*max(0,t-.36))*PI);
 const h=y-drop+forward*sin(min(.5,1.71*max(0,t-.36))*PI);
 return ellipse(angle,40-inset+f,34.23-inset+f,h);
}
function bigShell(g){
 const s=painter(g,'TwentyEightAluminiumPetals'),sill=painter(g,'RaisedWelds');
 const liner=painter(g,'TwentySevenInnerPetals'),film=painter(g,'PearlSkylight');
 for(let j=0;j<28;j++){
  const a=j*bigStep;
  // Fluted reflective cladding. Light blue in the folds, ivory on the outward faces.
  s.grid(11,33,(u,t,i,k)=>{
   const across=.54+.411*sin(PI*u)+.035*cos(k*PI);
   const lit=.23+.531*gaussMid(t)+.092*cos(a+u*.441);
   const c=blend(0x8799ac,pearl,lit*across+.228*t+.176);
   c.lerp(C(0xffe6b9),.209*bump(t-.527,.17)*bump(u-.16,.164));
   return [mainPanel(j,u,t),c];
  });
  for(const u of [0,1]){
   // The folded returns on the edges cast a narrow blue shadow into the seams.
   sill.grid(1,26,(l,t)=>[mainPanel(j,u,t,-.296*l),l?iron:silver]);
   rod(sill,t=>mainPanel(j,u,t,.014),.053,22,pearl,4);
  }
  // Narrow horizontal metal sheet seams on the lower surface.
  for(const h of [.19,.241,.293,.347,.399,.45,.496,.546]){
   sill.grid(5,1,(u,v)=>[mainPanel(j,u,h+v*.0017,.031),0xb6c3ce]);
  }
  // Narrow tubular truss below the broad cantilever opening.
  if(j%2===0){
   for(const s of sides){
    const lip=t=>mainPanel(s===1?j:(j+27)%28,s===1?0:1,.014+.393*t,-.478);
    rod(sill,lip,.062,15,cool,4);
    for(let i=0;i<6;i++){
     const lo=lip(i/6);
     const upper=mainPanel(s===1?j:(j+27)%28,s===1?0:1,.014+.393*(i+.693)/6,-.029);
     beam(g,pearl,lo,upper,.034,4);
     beam(g,silver,upper,lip((i+1)/6),.033,4);
    }
   }
  }
  // Second, recessed row of petals. A gap is left at the principal entrance.
  if(j!==0){
   const point=(u,t)=>{
    const width=.022+.546*clip(sin(t*PI*.696))**.838;
    const phi=a+bigStep*(2*u-1)*width;
    const inset=6.36-2.972*sin(t*PI*.769)-.791*sin(PI*u)*sin(PI*t);
    return ellipse(phi,40-inset,34.23-inset,1.422+t*8.382);
   };
   liner.grid(6,15,(u,t)=>{
    const c=blend(0x526c80,matte,.32+.342*sin(PI*u)+.15*t);
    return [point(u,t),c];
   });
   for(const u of [0,1])rod(liner,t=>point(u,t),.052,9,cool,4);
  }
  // Reflective webs occupy only the narrow upper gaps, leaving actual voids below.
  const web=(u,t,depress=0)=>{
   const v=j%2===0?.413+.587*t:.208+.792*t;
   const lo=mainPanel((27+j)%28,1,v,-.146-depress),hi=mainPanel(j,0,v,-.146-depress);
   return lo.lerp(hi,u);
  };
  film.grid(4,17,(u,t,i,k)=>{
   const c=blend(0x536e88,0xd4e4e8,.178+.43*sin(PI*t)+.117*cos(a+u*3)+.111*cos(k*PI));
   return [web(u,t),c];
  });
  if(j%2===1){
   for(let i=1;i<5;i++)film.grid(1,15,(u,t)=>[web((i+.032*u)/5,t,-.036),iron]);
   for(let k=1;k<14;k++)film.grid(1,1,(u,t)=>[web(u,(k+.073*t)/14,-.027),iron]);
  }
 }
 finish(s,skin);finish(sill,skin);finish(liner,skin);finish(film,glass);
}
const gaussMid=t=>bump(t-.583,.414);
function largeRibs(g){
 const p=painter(g,'CantileverRing');
 const edge=(a,x=0,h=0)=>ellipse(a,23.676+x,17.921+x,13.89+h-.386*sin(a)**2-.078*sin(4*a));
 p.grid(112,1,(u,t)=>[edge(u*tau,0,-.611*t),t?iron:cool]);
 p.grid(112,1,(u,t)=>[edge(u*tau,t*.508,.031),pearl]);
 p.grid(112,1,(u,t)=>[edge(u*tau,t*1.24,-.628),shade]);
 for(let j=0;j<28;j++){
  const a=(j+.5)*bigStep,delta=(j%2===0?1:-1);
  const base=ellipse(a,31.16,25.46,1.38);
  const upper=ellipse(a,33.811,28.041,10.335);
  const seat=ellipse(a,34.006,28.243,12.686-.681*sin(a)**2);
  beam(g,silver,base,upper,.216,6);
  for(const k of sides){
   const foot=ellipse(a+.058*k,33.14,27.593,1.461);
   beam(g,cool,foot,upper,.114);
   beam(g,pearl,upper,mainPanel(j,k>0?.897:.103,.472,-.356),.112);
   beam(g,matte,upper,ellipse(a+k*.062,33.02,27.048,12.481),.115);
  }
  beam(g,pearl,seat,edge(a,.121,-.093),.139);
  beam(g,cool,upper,edge(a,.121,-.619),.109);
  for(let k=0;k<5;k++){
   const t=k/5;
   const lo=upper.clone().lerp(edge(a,.12,-.591),t);
   const hi=seat.clone().lerp(edge(a,.12,-.063),t+.121);
   beam(g,cool,lo,hi,.058,4);
   beam(g,matte,hi,upper.clone().lerp(edge(a,.12,-.601),t+.2),.044,4);
  }
  for(const s of sides){
   const phi=a+s*delta*.038,loc=edge(phi,-.187,-.503);
   const lamp=b(g,fixture,loc.x,loc.y,loc.z,.833,.144,.15);
   lamp.rotation.y=phi;
  }
 }
 finish(p,skin);
}

// Glazed concourse, shaded doors, horizontal spandrels, stepped podium and approaches.
function podium(g,big){
 const x=big?32.111:12.908,z=big?26.398:12.908;
 const h=big?10.319:5.658,land=big?1.39:.779;
 const stage=big?9.36:4.002,floors=big?4:3;
 const p=painter(g,'ConcourseCurtainWall'),q=painter(g,'PodiumStone'),n=big?112:72;
 const outside=(a,t,d=0)=>ellipse(a,x+t*.923+d,z+t*.886+d,land+(h-land)*t);
 p.grid(n*2,floors*3,(u,t,i,j)=>{
  const a=u*tau,ref=bump((t-.69)*1.4,.395)*.34+.27+.098*sin(52*a-j*.1);
  const c=blend(0x10283a,glassBlue,ref);
  c.lerp(C(0x99b7bb),.291*abs(sin(14*a+t)));
  if((j===1||j===4)&&i%12<4)c.lerp(C(gold),.37);
  return [outside(a,t),c];
 });
 for(let i=0;i<n;i++){
  p.grid(1,1,(u,t)=>[outside(tau*(i+u*.038)/n,t,.061),cool]);
 }
 for(let i=0;i<floors;i++){
  q.grid(n,1,(u,t)=>[outside(u*tau,i/floors+t*.031,.116),t?silver:iron]);
  q.grid(n,1,(u,t)=>[outside(u*tau,i/floors+.031,t*.197),stone]);
 }
 const baseX=x+stage,baseZ=z+stage;
 // Ground behind the stands, and narrow underside beneath the upper deck.
 band(q,false,n,[x,z,.027],[big?22.48:5.623,big?13.12:5.623,.027],navy,black);
 band(q,false,n,[x-.215,z-.215,land],[x-.215,z-.215,.026],iron,black);
 band(q,false,n,[x+.937,z+.912,h-.143],[x+.937,z+.912,h+.316],iron,rim);
 band(q,false,n,[x+.937,z+.912,h+.316],[x-.623,z-.531,h+.316],stone,shade);
 const low=big?.487:.311;
 band(q,false,n,[baseX,baseZ,.003],[baseX,baseZ,low],iron,stone);
 band(q,false,n,[baseX,baseZ,low],[baseX-.27,baseZ-.27,low],paving);
 band(q,false,n,[baseX-.27,baseZ-.27,low],[baseX-.309,baseZ-.309,land-.115],iron,silver);
 band(q,false,n,[baseX-.226,baseZ-.226,land-.115],[baseX-.226,baseZ-.226,land],pearl);
 band(q,false,n,[baseX-.226,baseZ-.226,land],[x-.939,z-.939,land],paving,stone);
 band(q,false,n,[baseX-1.438,baseZ-1.438,land+.012],[baseX-1.514,baseZ-1.514,land+.012],rim);
 // Reveal rings inside the gate below the lowest sliver of each petal.
 const gates=big?14:8;
 for(let j=0;j<gates;j++){
  const a=tau*j/gates,center=outside(a,0,.197);
  const door=group(g,center.x,land,center.z,Math.atan2(sin(a)*z,cos(a)*x));
  const w=big?5.42:2.61,bh=big?1.611:1.201;
  b(door,navy,0,bh*.5,.011,w,bh,.278);
  for(let k=-3;k<=3;k++){
   b(door,steelTint,k*w*.153,bh*.49,.186,.061,bh*.98,.091);
   if(k<3)b(door,k%2===0?glassBlue:iron,(k+.5)*w*.153,bh*.487,.159,w*.144,bh*.811,.051);
  }
  b(door,ivory,0,bh,.17,w+.391,.138,.619);
  b(door,fixture,0,bh-.162,.247,w*.83,.065,.067);
 }
 for(let j=0;j<4;j++){
  const a=j*PI*.5;
  const cx=(baseX-.371)*sin(a),cz=(baseZ-.371)*cos(a);
  const stairs=group(g,cx,0,cz,a),count=big?14:9,run=big?.206:.137;
  const breadth=big?7.316:3.381;
  for(let i=0;i<count;i++){
   const y=land*(1-i/count),d=i*run;
   b(stairs,i%2?stone:0xbec4c0,0,y*.5,d,breadth,y,run+.001);
   b(stairs,matte,0,y-.016,d+run*.475,breadth,.033,.048);
  }
  for(const k of [-1,0,1]){
   const x=k*(breadth*.5-.124),len=(count-1)*run,top=land+.26;
   beam(stairs,silver,v(x,top,0),v(x,.26+land/count,len),.037);
   for(let i=0;i<=4;i++){
    const t=i/4,y=mix(top,.26+land/count,t);
    beam(stairs,cool,v(x,y,t*len),v(x,y-.332,t*len),.024);
   }
  }
 }
 finish(p,glass);finish(q);
}
const steelTint=0x8ca9b2;
// Colour ribbons at the grandstands represent rows of seats at the intended distance.
function bowl(g,big){
 const offset=big?0:.16,n=big?112:72,sections=big?28:16;
 const p=painter(g,'SeatingBowl'),q=painter(g,'StairAisles');
 const levels=big?12:8;
 const point=(a,t,dy=0,d=0)=>{
  const x=(big?22.63+9.422*t:5.796+6.655*t)+d,z=(big?13.019+13.343*t:5.796+6.655*t)+d;
  const y=big?.407+8.926*t+.874*t*t-.317*t*sin(a)**2:.302+4.832*t+.366*t*t;
  return ellipse(a,x,z,y+dy);
 };
 const colors=big?[0x9b4864,0xb65474,0xc3608f,0x90699e,0x7774ac,0x7f85b9,0x4f74a0,0x6191b3,0x6385a5,0xa4a7b9,0x827998,0x705783]:[0x4d759d,0x427cab,0x4287a8,0x36669a,0x315f89,0x457fa5,0x417399,0x3b557a];
 for(let k=0;k<levels;k++){
  const t=k/levels,h=(k+1)/levels,aisle=k===4||big&&k===8;
  const c=colors[k];
  p.grid(n,1,(u,l,i)=>[point(tau*u,mix(t,h,l),-l*(big?.365:.261)),aisle?silver:C(c).multiplyScalar(1.22-.322*l+.149*sin(i*3.81+k*5.16))]);
  p.grid(n,1,(u,l,i)=>[point(tau*u,h,-(1-l)*(big?.365:.261)),aisle?navy:blend(navy,c,.473+.269*l+.099*cos(.96*i+k*3.7))]);
 }
 p.grid(n,1,(u,l)=>[point(u*tau,1,l*.485),navy]);
 p.grid(n,1,(u,l)=>[point(u*tau,1,.486,l*.86),cool]);
 p.grid(n,1,(u,l)=>[point(u*tau,0,-.297*l),l?iron:0x2d5571]);
 for(let j=0;j<sections;j++){
  const a=tau*(j+offset)/sections;
  q.grid(1,levels,(u,t)=>[point(a+(u-.5)*.013,t,.039),silver]);
  for(const f of big?[.34,.686]:[.492]){
   q.grid(1,1,(u,t)=>[point(a+(u-.5)*.057,f+t*.086,.09),black]);
   q.grid(1,1,(u,t)=>[point(a+(u-.5)*.061,f+.086+t*.011,.102),rim]);
  }
 }
 finish(p);finish(q);
}
function athletics(g){
 const p=painter(g,'RunningTrack');
 // Two straight stretches and semicircular bends around the pitch.
 const arcPt=(i,t,r,y)=>{
  const right=i<2,straight=i%2===0,x=10.107,sign=right?1:-1;
  if(straight)return v(sign*mix(-x,x,t),y,sign*r);
  return v(sign*(x+r*sin(PI*t)),y,sign*r*cos(PI*t));
 };
 for(let i=0;i<4;i++){
  const n=i%2===0?1:38;
  const lane=(u,t,r0,r1,y)=>arcPt(i,u,mix(r0,r1,t),y);
  p.grid(n,1,(u,t)=>[lane(u,t,0,8.84,.116),0x377552]);
  p.grid(n,1,(u,t)=>[lane(u,t,8.84,11.877,.122),t?0xb66059:0xb24b52]);
  for(let k=0;k<=10;k++)p.grid(n,1,(u,t)=>[lane(u,t,8.83+.295*k,8.86+.295*k,.139),0xeeccc0]);
 }
 // Continuous foundation under the corners and field.
 const slab=cyl(g,0x356451,0,.043,0,22.684,.086,96);slab.scale.z=.581;
 for(let k=0;k<14;k++)b(g,k%2?0x4a9355:0x488950,(k-6.5)*1.806,.14,0,1.806,.029,16.389);
 const line=(x,z,w,d)=>b(g,pearl,x,.167,z,w,.016,d);
 for(const s of sides){
  line(0,s*8.138,25.223,.041);line(s*12.594,0,.041,16.324);
  for(const [w,d] of [[3.965,4.833],[1.321,2.195]]){
   line(s*(12.594-w),0,.039,d*2);
   for(const k of sides)line(s*(12.594-w/2),k*d,w,.038);
  }
  for(const k of sides){
   beam(g,pearl,v(s*12.601,.165,k*.882),v(s*12.601,.753,k*.882),.036);
   beam(g,silver,v(s*12.941,.156,k*.882),v(s*12.601,.753,k*.882),.024);
  }
  beam(g,pearl,v(s*12.601,.756,.882),v(s*12.601,.756,-.882),.036);
 }
 line(0,0,.042,16.26);
 band(p,false,36,[2.16,2.16,.178],[2.206,2.206,.178],pearl);
 finish(p);
}
function tennis(g){
 cyl(g,0x196897,0,.09,0,5.974,.18,60);
 b(g,0x27548c,0,.181,0,5.715,.022,2.644);
 const line=(x,z,w,d)=>b(g,matte,x,.199,z,w,.016,d);
 for(const s of sides){
  line(s*2.854,0,.024,2.644);
  line(s*1.542,0,.024,1.986);
  for(const d of [1.318,.991])line(0,d*s,5.711,.025);
  cyl(g,pearl,0,.328,s*1.521,.028,.324,8);
 }
 line(0,0,3.097,.033);
 b(g,navy,0,.328,0,.021,.252,3.021);b(g,pearl,0,.468,0,.026,.032,3.078);
}

// The tennis stadium has a steady circular rhythm, distinct from the stadium’s paired petals.
const profileLittle=[
 // t, radius, height, sweep, angular half-width
 [0,13.461,.782,0,.043],[.101,14.123,1.796,.018,.242],
 [.28,15.538,3.995,.069,.395],[.434,15.97,5.998,.136,.458],
 [.51,15.787,6.771,.176,.468],[.655,14.126,7.449,.27,.49],
 [.816,10.916,7.918,.416,.494],[1,7.228,8.025,.543,.492]
];
function fixedPetals(g){
 const p=painter(g,'TennisTwentyFour'),q=painter(g,'RibsAndGlazing'),n=24,step=tau/n;
 const section=(j,u,t,offset=0)=>{
  const [r,y,sw,w]=profile(profileLittle,t);
  const a=step*(j+(2*u-1)*w)+sw;
  const lift=.328*sin(PI*u)**.85*sqrt(max(0,sin(t*PI)))+offset;
  const curve=clip((t-.337)*3.203)*PI*.5;
  const R=r+cos(curve)*lift;
  return ellipse(a,R,R,y+sin(curve)*lift);
 };
 for(let j=0;j<n;j++){
  p.grid(8,22,(u,t,i,k)=>{
   const f=.289+.419*sin(PI*u)+.21*t+.064*cos(k*PI);
   return [section(j,u,t),blend(0x94a9bb,pearl,f)];
  });
  for(const u of [0,1]){
   q.grid(1,18,(s,t)=>[section(j,u,t,-.142*s),s?shade:silver]);
   rod(q,t=>section(j,u,t,.017),.032,15,pearl,4);
  }
  q.grid(3,11,(u,t)=>{
   const k=t*.629+.371;
   return [section(j,1,k,-.101).lerp(section(j+1,0,k,-.101),u),blend(iron,cool,t+.051*cos(t*PI*11))];
  });
  const a=j*step,top=ellipse(a+.104,13.332,13.332,5.611);
  beam(g,silver,ellipse(a,12.995,12.995,.719),top,.113);
  beam(g,matte,top,section(j,.468,.449,-.12),.095);
  beam(g,cool,top,section(j,.518,.994,-.087),.082);
  beam(g,cool,top,section(j,.513,.674,-.12),.085);
  const foot=section(j,.5,.019);
  cyl(g,rim,foot.x,.896,foot.z,.227,.262,7);
 }
 for(const [r1,y1,r2,y2,c] of [[7.201,7.497,7.201,8.105,cool],[7.201,8.106,8.297,8.106,matte],
  [10.451,8.02,10.651,8.111,shade],[13.511,7.74,13.648,7.791,silver]]){
  band(q,false,80,[r1,r1,y1],[r2,r2,y2],c);
 }
 finish(p,skin);finish(q);
}
// Planform of each blade in its closed pose. Curved edges tile at 0 rad.
// Individual centres pivot around Y. All eight local angles can move together
// between 0 (closed) and PI/4 (open) without changing the fixed supporting shell.
function movingPetal(g,j){
 const name='Iris'+String(j+1).padStart(2,'0'),pivot=part(g,name);
 const a=tau*j/8,R=10.65,Y=8.436;
 pivot.position.copy(ellipse(a,R,R,Y));pivot.rotation.y=PI/4;
 const root=group(pivot,0,0,0,a);
 const p=painter(root,'MovingShell'),q=painter(root,'Gasket');
 const at=(u,t,depth=0)=>{
  const r=t*11.11,shoulder=max(0,(t-.681)/.319),cut=.5-.499*sqrt(max(0,1-shoulder*shoulder));
  const phi=.242-.49*t+(PI/4)*((1-cut*2)*u+cut-1);
  const height=1.088*(sin(PI*t)**.41)*sin(PI*u)**.933+.206*(1-t)+.112*sin(PI*t);
  return v(r*sin(phi),height+depth,r*cos(phi)-R);
 };
 p.grid(12,19,(u,t,i,k)=>{
  const c=blend(0x9faebe,pearl,.45+.421*sin(u*PI)+.063*cos(k*PI)+.046*cos(i*.87+a));
  return [at(u,t),c];
 });
 for(const s of [0,1]){
  q.grid(1,19,(u,t)=>[at(s,t,-.232*u),u?iron:blue]);
  rod(q,t=>at(s,t,.014),.036,19,pearl,4);
 }
 for(const u of [.251,.503,.755]){
  q.grid(1,16,(l,t)=>[at(u+l*.017,t,.024),u<.45?silver:matte]);
 }
 const hinge=at(.84,.821,-.298);
 beam(root,silver,v(0,-.241,0),hinge,.118,6);
 beam(root,iron,v(0,-.355,0),at(.435,.749,-.612),.102,6);
 beam(root,cool,at(.095,.814,-.123),at(.804,.814,-.287),.093,5);
 cyl(g,iron,pivot.position.x,7.932,pivot.position.z,.241,.829);
 cyl(g,silver,pivot.position.x,8.295,pivot.position.z,.302,.171);
 for(const f of [.78,.932])rod(q,t=>at(f,t,-.161),.044,11,shade,4);
 if(j===0){
  cyl(root,silver,0,.269,-R,.546,.124,18);
  cyl(root,pearl,0,.359,-R,.499,.101,18);
 }
 finish(p,skin);finish(q);
}
export function buildLotusPark(){
 const root=new T.Group();root.name='LotusPark';
 const large=part(root,'BigLotus'),small=part(root,'LittleLotus');
 podium(large,true);bowl(large,true);athletics(large);largeRibs(large);bigShell(large);
 podium(small,false);bowl(small,false);tennis(small);fixedPetals(small);
 for(let j=0;j<8;j++)movingPetal(small,j);
 return root;
}

