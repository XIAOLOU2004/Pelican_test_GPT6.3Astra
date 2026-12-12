/**
 * 唐 · 钱塘湖。木构的风格化解释，并非现存建筑测绘。
 * 局部坐标以米计，正面朝 +Z，X 沿开间，Y 为层高。
 */
import * as T from '../vendor/three.module.js';

const pi=Math.PI;
const cache = new Map();
function mat(c, emission=0) {
  if (c.isMaterial) return c;
  const key=c+'_'+emission;
  if (!cache.has(key)) cache.set(key, new T.MeshStandardMaterial({
    color:c, roughness:.82, metalness:0,
    emissive:emission ? c : 0, emissiveIntensity:emission
  }));
  return cache.get(key);
}
const red=0x9c3726, litRed=0xb24c2f, vermilion=0xb7462d, shadowRed=0x66241d,
      wood=0x70412c, dark=0x422521, plum=0x542e24, straw=0xe5c489,
      green=0x306058, softGreen=0x437469, ochre=0xc89c57,
      grey=0x777b73, rock=0x958e80, plaster=0xe0c8a1,
      roofBase=0x304448, ridge=0x394b4d, tile=0x475e60, tileLip=0x657878,
      windowGlow=mat(0xf5be73,.4), lanternGlow=mat(0xff8b3a,.63);
const cube=new T.BoxGeometry(1,1,1), cylinders=new Map();
function child(root,angle=0,x=0,y=0,z=0){
  const g=new T.Group();
  g.rotation.y=angle; g.position.set(x,y,z);
  root.add(g);
  return g;
}
function mesh(root,geo,c,x=0,y=0,z=0) {
  const obj = new T.Mesh(geo, mat(c));
  obj.position.set(x,y,z);
  root.add(obj);
  return obj;
}
function box(root,c,x,y,z,l,h,w){
  const q = mesh(root,cube,c,x,y,z);
  q.scale.set(l,h,w);
  return q;
}
function post(root,c,x,y,z,r,h,n=12,neck=1){
  const key=n+'_'+neck;
  if(!cylinders.has(key)) cylinders.set(key,new T.CylinderGeometry(neck,1,1,n));
  const b=mesh(root,cylinders.get(key),c,x,y,z);
  b.scale.set(r,h,r);
  return b;
}
function beam(root,c,a,b,w,h){
  const axis=b.clone().sub(a);
  const center=b.clone().add(a).multiplyScalar(.5);
  const v=box(root,c,center.x,center.y,center.z,w,h,axis.length()+.008);
  v.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis.normalize());
  return v;
}
function geometry(pos,index){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex(index); g.computeVertexNormals();
  return g;
}
function sheet(root,c,cols,rows,point,reverse=false) {
  const pos=[],idx=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    pos.push(...point(i/cols,j/rows));
    if(i>0&&j>0) {
      const d=j*(cols+1)+i,a=d-cols-2,b=a+1,k=d-1;
      if(reverse)idx.push(a,k,b,b,k,d);
      else idx.push(a,b,k,b,d,k);
    }
  }
  mesh(root,geometry(pos,idx),c);
}
// Curved horizontal fascia. Retain crisp corners and the copper-coloured inset.
function eaveBand(g,c,half,depth,yAt,dy,dz,h,w,n) {
  for(let i=0;i<n;i++){
    const x0=half*(2*i/n-1),x1=half*(2*(i+1)/n-1);
    const a=yAt(x0,0)+dy,b=yAt(x1,0)+dy;
    const band=box(g,c,(x0+x1)*.5,(a+b)*.5,depth+dz,Math.hypot(x1-x0,b-a)+.005,h,w);
    band.rotation.z=Math.atan2(b-a,x1-x0);
  }
}
function finial(root,x,y,sign,s){
  // 鸱尾。沿脊内收的弧形轮廓和三道压线，避免明清式走兽。
  const g=child(root,sign>0?0:pi,x,y,0);
  g.scale.setScalar(s);
  const p=new T.Shape();
  p.moveTo(-.4,0); p.lineTo(.19,-.13);
  p.bezierCurveTo(.18,.28,.29,.54,.52,.89);
  p.bezierCurveTo(.21,.84,.03,.64,-.10,.42);
  p.quadraticCurveTo(-.22,.19,-.48,.12); p.closePath();
  mesh(g,new T.ExtrudeGeometry(p,{depth:.16,bevelThickness:.018,bevelSize:.017,bevelSegments:1,curveSegments:6}),ridge,0,0,-.08);
  for(const a of [-1,1]) for(let j=0;j<3;j++){
    const b=box(g, j===1?tileLip:tile,.03+j*.042,.18+j*.12,.099*a,.29-j*.028,.033,.024);
    b.rotation.z=.25+j*.11;
  }
}
// 四阿顶。每行筒瓦就近止于垂脊；转角按 x,z 的共同升起量相接。
function roof(root,{w,d,r,y,rise,lift,s=1,hall=false,house=false}){
  const n=hall?20:12, m=hall?8:6;
  const slope=t=>y+rise*t*(.72+.28*t);
  const surface=(x,z,t)=>slope(t)+lift*Math.pow(Math.max(0,(Math.abs(x)-r)/(w-r))*Math.abs(z)/d,3);
  for(let side=0;side<4;side++){
    if(house && side%2)continue;
    const g=child(root,side*pi/2);
    const half=side%2?d:w, high=side%2?0:r;
    const depth=side%2?w:d, run=side%2?w-r:d;
    const zAt=t=>depth-run*t;
    const height=(x,t)=>side%2 ? surface(zAt(t),x,t):surface(x,zAt(t),t);
    const span=t=>half-(half-high)*t;
    const top=(u,t,off=0)=>{
      const x=(u*2-1)*span(t);
      return [x,height(x,t)+off,zAt(t)];
    };
    sheet(g,house?0x3b4a4d:roofBase,n,m,top);
    sheet(g,house?wood:shadowRed,n,m,(u,t)=>top(u,t,-.145*s),true);
    eaveBand(g,house?plum:shadowRed,half,depth,height,-.116*s,-.05*s,.147*s,.15*s,n);
    eaveBand(g,house?wood:ochre,half,depth,height,-.159*s,.028*s,.029*s,.025*s,n);
    eaveBand(g,ridge,half,depth,height,-.032*s,.006*s,.077*s,.105*s,n);
    const ribs=Math.round(2*half/(.225*s));
    for(let k=0;k<ribs;k++){
      const x=half*(2*(k+.5)/ribs-1);
      const limit=house?1:Math.min(1,(half-Math.abs(x))/(half-high));
      const stops=Math.max(1,Math.ceil(m*limit));
      const a=.058*s, dx=[-a,-.5*a,.5*a,a], bumps=[-.015*s,.82*a,.82*a,-.015*s];
      sheet(g, [tile,0x53686a,0x4b6061,0x4e6264,0x415859][(k*47+side)%5],
        3,stops,(u,v)=>{
          const i=Math.round(u*3),t=v*limit;
          return [x+dx[i],height(x+dx[i],t)+bumps[i],zAt(t)+.046*s*(1-v)];
        });
      post(g,tileLip,x,height(x,0)-.013*s,depth+.045*s,.064*s,.04*s,7).rotation.x=pi/2;
      if(k%2===0&&!house){
        const tip=new T.Vector3(x,height(x,0)-.229*s,depth-.068*s);
        const endT=Math.min(.17,limit*.87);
        const inner=new T.Vector3(x,height(x,endT)-.27*s,zAt(endT));
        beam(g,litRed,tip,inner,.083*s,.103*s);
        box(g,straw,x,tip.y,tip.z+.009*s,.084*s,.075*s,.02*s);
      }
    }
    // 垂脊底座与半圆脊筒。由相邻两片屋面共用同一轨迹。
    if(!house){
      const path=[];
      for(let j=0;j<=m;j++){
        const t=j/m,x=span(t);
        path.push(new T.Vector3(x,height(x,t)+.075*s,zAt(t)));
      }
      for(let i=1;i<path.length;i++)beam(g,ridge,path[i-1],path[i],.23*s,.142*s);
      const crest=path.map(v=>v.clone().add(new T.Vector3(0,.074*s,0)));
      mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(crest),m+2,.067*s,7,false),tileLip);
      const end=path[0];
      post(g,ridge,end.x,end.y+.02*s,end.z,.107*s,.202*s,8,.84);
    }
  }
  if(r>0){
    const apex=y+rise;
    box(root,ridge,0,apex+.023*s,0,2*r+.18*s,.25*s,.29*s);
    box(root,tileLip,0,apex+.17*s,0,2*r+.25*s,.083*s,.345*s);
    if(hall)for(const sign of [-1,1]) finial(root,sign*r,apex+.127*s,sign,s);
    if(house)for(const sign of [-1,1])for(const flank of [-1,1]){
      for(let j=0;j<m;j++){
        const a=j/m,b=(j+1)/m;
        const point=t=>new T.Vector3(sign*w,slope(t)-.047*s,flank*d*(1-t));
        beam(root,plum,point(a),point(b),.087*s,.194*s);
      }
    }
  }else{
    const peak=y+rise;
    for(const [dy,rad,h,neck,c] of [[.05,.265,.18,.68,ridge],[.19,.13,.16,1,ochre],[.36,.17,.26,.28,tile],[.56,.069,.24,.02,ochre]])
      post(root,c,0,peak+dy*s,0,rad*s,h*s,10,neck);
  }
}
function stage(root,x,z,base,steps=false){
  box(root,grey,0,.10*base,0,x+.14,.20*base,z+.14);
  box(root,rock,0,.52*base,0,x,.68*base,z);
  box(root,0xb5ab98,0,.92*base,0,x+.13,.16*base,z+.13);
  if(steps) {
    for(let i=0;i<4;i++){
      const h=base*(i+1)/4;
      box(root,0xa69c8c,0,h*.5,z/2+.925-i*.26,2.32,h,.3);
    }
    for(const sign of [-1,1]){
      const curb=box(root,rock,sign*1.23,base*.59,z/2+.49,.16,.205,Math.hypot(1.1,base));
      curb.rotation.x=Math.atan2(base,1.1);
    }
  }
}
function column(root,x,z,start,end,r){
  post(root,0x9c9585,x,start+.07,z,r*1.43,.14,12,.95);
  post(root,0x6c6254,x,start+.152,z,r*1.28,.046,12,.92);
  post(root,red,x,(start+end+.16)/2,z,r,end-start-.16,14,.9);
  post(root,shadowRed,x,start+.211,z,r*1.01,.077,14);
  post(root,ochre,x,start+.261,z,r*1.025,.021,14);
  post(root,shadowRed,x,end-.113,z,r,.13,14);
  post(root,ochre,x,end-.183,z,r*.99,.033,14);
}
function bracket(parent,x,y,z,s,corner=0) {
  // 柱头大斗、逐层出跳的华拱与横向令拱
  const g=child(parent,0,x,y,z);
  g.scale.setScalar(s);
  box(g,shadowRed,0,.044,0,.355,.115,.36);
  box(g,litRed,0,.139,0,.48,.098,.48);
  for(let j=0;j<3;j++){
    const u=.223+j*.237,v=.16+j*.285,r=.255+.11*j;
    box(g,j===0?red:green,0,u,v-.125,.16,.146,.76);
    box(g,j===2?green:litRed,0,u+.042,v,.47+.21*j,.105,.154);
    for(const sign of [-1,1]){
      const elbow=box(g,j===2?softGreen:vermilion,sign*(r-.03),u+.085,v,.185,.092,.15);
      elbow.rotation.z=.43*sign;
      box(g,ochre,sign*r,u+.15,v,.121,.055,.145);
      box(g,green,sign*r,u+.196,v,.182,.053,.19);
    }
    if(corner) {
      const diag=box(g,red,corner*(v*.53),u,v*.53,.136,.153,(v+.26)*1.414);
      diag.rotation.y=pi/4*corner;
      box(g,softGreen,corner*v,u+.146,v,.21,.132,.21);
    }
  }
}
function lantern(g,x,y,z,r) {
  const h=r*1.9;
  post(g,dark,x,y+.38,z,r*.059,.45,6);
  const profile=[[.02,-1.15],[.57,-1.03],[.94,-.64],[1,0],[.94,.64],[.57,1.03],[.02,1.15]];
  mesh(g,new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a*r,b*h*.5)),10),lanternGlow,x,y,z);
  for(const sign of [-1,1])post(g,plum,x,y+sign*.545*h,z,r*.59,.069,10);
  post(g,ochre,x,y-h*.62,z,r*.184,.068,8);
  post(g,red,x,y-h*.97,z,r*.105,h*.59,7,1.52);
}
function screen(g,x,z,base,w,h,door=false,count=6,soft=false){
  const rail=door ? .79 : .38;
  box(g,door?plum:wood,x,base+.5*h,z,w,h,.09);
  box(g,soft?0xe4c594:windowGlow,x,base+(h+rail)*.5,z+.054,w-.09,h-rail-.135,.028);
  for(let k=1;k<count;k++) {
    box(g,plum,x+(k/count-.5)*(w-.08),base+(h+rail)*.5,z+.087,.032,h-rail-.1,.046);
  }
  for(const v of [rail+.14,h-.2,h-.39]) box(g,plum,x,base+v,z+.09,w-.055,.037,.047);
  for(const sign of [-1,1]) box(g,red,x+sign*(w/2-.032),base+h/2,z+.081,.062,h,.098);
  box(g,red,x,base+rail/2,z+.06,w-.17,rail-.13,.035);
  box(g,soft ? wood : litRed,x,base+rail,z+.08,w,.074,.098);
  if(door)post(g,ochre,x+w*.31,base+.89,z+.135,.04,.045,8).rotation.x=pi/2;
}

function hall(g){
  stage(g,11.42,7.1,.6,true);
  box(g,shadowRed,0,3.68,0,10.86,.20,6.62);
  box(g,plum,0,4.206,0,10.714,.925,6.237);
  box(g,shadowRed,0,4.616,0,12.014,.38,7.901);
  box(g,plum,0,2.03,0,8.33,2.85,4.3);
  for(let i=0;i<4;i++){
    const side=child(g,i*pi/2),front=i%2===0;
    const n=front?5:3,a=front?4.13:2.15,z=front?2.15:4.13;
    const step=2*a/n;
    for(let j=0;j<n;j++){
      const x=-a+step*(j+.5);
      for(const sign of [-1,1])screen(side,x+sign*step*.236,z,.676,step*.466,2.48,front&&j===2,5,i!==0);
    }
    for(let j=0;j<=n;j++) {
      const x=-a+step*j;
      box(side,red,x,2.08,z+.056,.143,2.92,.135);
    }
    box(side,shadowRed,0,3.23,z+.071,2*a+.09,.18,.13);
    const width=front?5.025:2.97,depth=front?2.97:5.025;
    for(let k=0;k<=n;k++){
      const x=width*(2*k/n-1);
      if(front||k>0&&k<n)column(side,x,depth,.6,3.535,.158);
      bracket(side,x,3.535,depth,1,k===0?-1:k===n?1:0);
      if(k<n){
        const center=x+width/n;
        box(side,green,center,3.83,depth+.12,.61,.16,.38);
        box(side,softGreen,center,3.948,depth+.238,.914,.107,.302);
        box(side,red,center,4.069,depth+.365,.201,.17,.695);
        box(side,softGreen,center,4.18,depth+.648,1.04,.109,.221);
      }
    }
    for(const [c,y,dz,len,h,b] of [
      [shadowRed,3.39,0,.31,.196,.257],[red,3.523,.015,.36,.041,.28],
      [green,3.75,.174,.48,.115,.203],[green,4.008,.44,1,.106,.212],
      [softGreen,4.28,.803,1.61,.154,.25],[straw,4.368,.82,1.73,.038,.251],
      [shadowRed,4.41,1.02,2.01,.103,.25]
    ])box(side,c,0,y,depth+dz,width*2+len,h,b);
    if(front)for(const sign of [-1,1])lantern(side,sign*1.48,2.875,depth+.21,.203);
  }
  roof(g,{w:6.62,d:4.46,r:2.22,y:4.643,rise:2.46,lift:.365,hall:true});
}
function pavilion(g) {
  stage(g,3.82,3.82,.335);
  box(g,shadowRed,0,2.73,0,3.36,.14,3.36);
  box(g,plum,0,3.045,0,3.065,.56,3.065);
  box(g,shadowRed,0,3.421,0,4.065,.28,4.065);
  for(let i=0;i<4;i++){
    const q=child(g,i*pi/2);
    column(q,-1.478,1.478,.335,2.675,.126);
    bracket(q,-1.478,2.675,1.478,.729,-1);
    bracket(q, 1.478,2.675,1.478,.729);
    box(q,red,0,2.609,1.478,3.13,.147,.188);
    box(q,ochre,0,2.524,1.48,3.14,.03,.19);
    box(q,green,0,2.857,1.588,3.42,.115,.186);
    box(q,softGreen,0,3.026,1.77,3.64,.079,.144);
    box(q,plum,0,3.234,2.072,4.28,.123,.177);
    box(q,ochre,0,3.29,2.099,4.29,.023,.178);
    for(const sign of [-1,1]) {
      const corner=box(q,red,sign*1.171,2.398,1.47,.606,.091,.092);
      corner.rotation.z=-sign*.42;
    }
    if(i===0 || i===2) {
      for(const sign of [-1,1])lantern(q,sign*.954,2.156,1.553,.15);
    }
    if(i===0)continue;
    for(const [c,y,h,d] of [[shadowRed,.531,.102,.132],[red,.889,.091,.151],[litRed,1.043,.064,.12]])
      box(q,c,0,y,1.465,2.99,h,d);
    for(let j=-4;j<=4;j++){
      box(q,red,j*.301,.707,1.465,.061,.29,.065);
      if(j%2===0)box(q,red,j*.301,.966,1.465,.068,.134,.076);
    }
    box(q,wood,0,.625,1.265,2.48,.075,.294);
    for(const sign of [-1,1]) box(q,red,sign*.899,.461,1.259,.077,.265,.208);
  }
  roof(g,{w:2.575,d:2.575,r:0,y:3.397,rise:1.398,lift:.272,s:.742});
}
function house(g){
  stage(g,5.655,3.785,.234);
  box(g,plaster,0,1.502,0,5.25,2.541,3.08);
  box(g,plum,0,2.805,0,5.499,.213,3.42);
  for(let k=0;k<2;k++){
    const a=child(g,pi*k);
    box(a,plum,0,2.65,1.72,5.823,.138,.169);
    for(const x of [-2.58,-.87,.87,2.58]){
      box(a,wood,x,1.43,1.615,.118,2.451,.16);
      const arm=box(a,wood,x,2.494,1.757,.111,.107,.455);
      arm.rotation.x=-.694;
    }
    for(const y of [.37,.585,2.24,2.39]) box(a,wood,0,y,1.573,5.289,.073,.088);
    for(const sign of [-1,1]){
      screen(a,sign*1.723,1.577,.807,1.198,1.252,false,8,k===1);
      box(a,wood,sign*1.723,.787,1.623,1.376,.092,.263);
    }
    for(const sign of [-1,1])screen(a,sign*.346,1.586,.245,.69,1.969,true,5,true);
    const flank=child(a,pi/2);
    box(flank,wood,0,2.563,2.635,3.477,.153,.17);
    box(flank,wood,0,.408,2.637,3.167,.116,.092);
    for(const sign of [-1,1])box(flank,wood,sign*1.504,1.46,2.624,.106,2.485,.109);
    screen(flank,0,2.686,.90,1.145,1.16,false,8,true);
    // Gable boards follow the curved underside of the roof.
    for(let i=0;i<23;i++){
      const x=(i-11)*.142,t=1-Math.abs(x)/2.285;
      const h=.025+1.145*t*(.72+.28*t);
      box(flank,i%3===0?plum:wood,x,2.716+h*.5,2.596,.145,h,.128);
    }
    for(let i=-2;i<=2;i++){
      const x=i*.739,t=1-Math.abs(x)/2.285;
      post(flank,plum,x,2.586+1.16*t*(.72+.28*t),2.897,.085,.713,8).rotation.x=pi/2;
    }
  }
  roof(g,{w:3.279,d:2.285,r:3.278,y:2.805,rise:1.16,lift:0,s:.88,house:true});
}

export function buildArchitecture(){
  const root=new T.Group();
  for(const [name,builder] of [['Hall',hall],['Pavilion',pavilion],['House',house]]){
    const part=child(root);
    part.name=name; part.userData.pivot=true;
    builder(part);
  }
  return root;
}
