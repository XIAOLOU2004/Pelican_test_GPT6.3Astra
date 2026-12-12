/**
 * Qiantang No. 1, metres. River at y=0, north bank towards -X.
 * https://civil.swjtu.edu.cn/info/1333/61592.htm
 * https://www.mysf.org.cn/Detail/index.html?aid=1549&id=705
 * https://historicbridges.org/bridges/browser/?bridgebrowser=china/qiantang/
 * https://zjnews.zjol.com.cn/system/2015/03/11/020545775.shtml
 * https://www.ehangzhou.gov.cn/2025-07/25/c_294538.htm
 * 16 x 67 m modules with a 65.84 m bearing span, 8 Warren panels,
 * 10.70 m truss depth, 6.10 m between truss planes. The height relative
 * to the moving tide, rivet patterns and finishes are scenic estimates.
 */
import * as T from '../vendor/three.module.js';
import {part,put,box,blob,limb,painter,v,Y,tau} from './shapes.mjs';
const {sin,cos,PI,abs}=Math,sides=[-1,1];
const road=22.7,bot=10.942,top=bot+10.7,pitch=67,span=65.84;
const grey=0x657076,steel=0x505d62,iron=0x354148,bright=0x929b9e,black=0x242b30,
 tar=0x4d5055,cement=0xb5b1a4,stone=0x928f85,ivory=0xe8e2d3,white=0xf7eedc;
const light=(c,e,w)=>new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:w,roughness:.42});
const lamp=light(0xffe7af,0xffc46b,1.5),running=light(0xffdf86,0xff9732,.85),
 tail=light(0xf63421,0xff3c10,.46),windowLight=light(0xffdfa3,0xffae42,.49);
const cube=(g,x,y,z,w,h,d,c)=>box(g,v(x,y,z),w,h,d,c);
const round=(g,p,q,r,c,n=7,r2=r)=>limb(g,p,q,r,r2,c,n);
function disc(g,p,q,r,c,n=10,r2=r){
 const dir=q.clone().sub(p);
 const o=put(g,new T.CylinderGeometry(r2,r,dir.length(),n),c,p.clone().lerp(q,.5));
 o.quaternion.setFromUnitVectors(Y,dir.normalize());return o
}
function bar(g,a,b,w,d,c){
 const o=box(g,a.clone().lerp(b,.5),w,a.distanceTo(b),d,c);
 o.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize());return o
}
function grid(g,w,h,fn,rev=false){
 const p=painter(g,'Plate');p.grid(w,h,fn,rev);return p.end()
}
function panel(g,x,y,z,w,h,c){
 const p=put(g,new T.PlaneGeometry(w,h),c,v(x,y,z));
 if(z<0)p.rotation.y=PI;return p
}
function pier(g){
 // Reinforced concrete, not a masonry pier. 2.60 by 9.75 m at the
 // capital with rounded cutwaters. The batter continues below water.
 const stations=[[-3.2,0x554f43],[.124,0x625c50],[.395,0x716b5f],
  [.78,0x968c78],[1.54,0xa69c88],[2.067,0x9a9384],[2.221,0xaaa696],
  [6.61,0xbcb6a4],[8.939,0xaaa597],[9.183,0x89867e],[9.338,0xa29e93,.079],
  [9.464,0xc2beb0,.158],[9.862,0xaaa699,.158],[9.964,cement,.125],[10.015,cement,0]];
 grid(g,26,stations.length-1,(u,t,i,j)=>{
  const [y,c,cap=0]=stations[j],r=1.3+Math.max(0,9.338-y)/18+cap;
  const k=i%26,s=k<13?1:-1,a=(k%13)*PI/12;
  const tint=new T.Color(c).multiplyScalar(.977+.043*cos(i*2.34+j*.2)+.025*sin(2.31*i+1.39*j));
  return [v(s*r*cos(a),y,s*(3.575+r*sin(a))),tint]
 },true);
 cube(g,0,10.005,0,2.596,.024,7.157,cement);
 for(const s of sides){
  disc(g,v(0,9.983,s*3.575),v(0,10.017,s*3.575),1.299,cement,16);
  for(const side of sides){
   const z=3.05*s,x=.58*side;
   cube(g,x,10.112,z,1.113,.224,1.319,grey);
   cube(g,x,10.295,z,.872,.215,1.016,black);
   cube(g,x,10.499,z,1.015,.252,1.105,grey);
   for(let j=-2;j<=2;j++)panel(g,x+.17*j,10.302,z+.547*s,.109,.129,bright);
  }
 }
}
function roadway(g,start,len,bays,detail=true){
 const x=start+len*.5,step=len/bays;
 cube(g,x,22.38,0,len,.436,9.14,stone);
 cube(g,x,22.639,0,len,.122,6.1,tar);
 cube(g,x,22.711,0,len,.022,.128,0xdba452);
 for(const s of sides){
  const z=4.451*s;
  cube(g,x,road+.015,2.911*s,len,.018,.096,ivory);
  cube(g,x,22.727,3.81*s,len,.287,1.52,cement);
  cube(g,x,22.8,3.125*s,len,.236,.15,stone);
  cube(g,x,22.417,4.563*s,len,.087,.057,bright);
  cube(g,x,22.255,4.569*s,len,.042,.05,running);
  // Outer reinforced concrete posts and coping with dark iron infill.
  cube(g,x,23.967,z,len,.144,.21,cement);
  cube(g,x,22.948,z,len,.159,.226,stone);
  for(const y of [23.115,23.774])cube(g,x,y,z,len,.052,.079,iron);
  // Added roadside pedestrian barrier, independent of the outer rail.
  for(const y of [23.02,23.61])cube(g,x,y,3.143*s,len,.065,.063,bright);
  const infill=painter(g,'Balustrade');
  const slat=(cx,cy,cz,w,h,c)=>infill.grid(1,1,(u,t)=>[v(cx+w*(u-.5),cy+h*(t-.5),cz),c],s<0);
  for(let j=0;j<bays;j++){
   const px=start+j*step;
   cube(g,px,23.435,z,.197,1.157,.191,cement);
   cube(g,px,23.241,3.143*s,.067,.832,.075,bright);
   if(detail)cube(g,px,23.887,z,.255,.157,.23,ivory);
   for(let i=1;i<12;i++){
    const xx=px+step*i/12;
    slat(xx,23.449,z,.039,.654,iron);
    if(i%2)slat(xx,23.313,s*3.143,.036,.584,bright)
   }
   if(detail)for(const sign of sides){
    const a=px+step*.5;
    infill.grid(1,2,(u,t)=>[v(a+(u-.5)*.061+sign*.217*sin(PI*t),23.152+.583*t,z+s*.013),iron])
   }
  }
  infill.end();
  // Stagger the lights along the two edges so their silhouettes separate.
  const lamps=Math.max(1,Math.round(len/33.5));
  for(let i=0;i<lamps;i++){
   const a=start+(i+(s>0?.248:.748))*len/lamps;
   const p=(y,d=0)=>v(a,y,z-s*d);
   disc(g,p(22.846),p(23.972),.138,iron,8,.109);
   round(g,p(23.95),p(29.46),.091,grey,7,.054);
   round(g,p(29.449),p(29.951,.229),.056,grey);
   round(g,p(29.95,.228),p(30.15,1.542),.052,grey);
   cube(g,a,30.128,z-s*1.881,.368,.136,1.022,steel);
   cube(g,a,30.018,z-s*1.912,.312,.084,.816,lamp)
  }
 }
}
function railway(g,start,len,ties){
 const x=start+len*.5;
 for(const s of sides){
  const z=.7175*s;
  cube(g,x,10.865,z,len,.541,.273,iron);
  cube(g,x,11.1,z,len,.082,.451,steel);
  cube(g,x,11.402,z,len,.151,.105,iron);
  cube(g,x,11.477,z,len,.046,.144,bright);
  cube(g,x,11.376,.439*s,len,.076,.087,steel);
 }
 for(let i=0;i<ties;i++)cube(g,start+(i+.5)*len/ties,11.234,0,.234,.193,2.716,0x594e44);
 round(g,v(start,17.567,0),v(start+len,17.567,0),.028,0x4a4038,5);
 round(g,v(start,18.214,0),v(start+len,18.214,0),.021,iron,5)
}
function trusses(g){
 const at=i=>.58+i*span/8;
 for(const s of sides){
  const z=s*3.05;
  for(const y of [bot,top]){
   cube(g,33.5,y,z,66.67,.632,.467,steel);
   cube(g,33.5,y+.302,z,66.673,.095,.668,bright);
   cube(g,33.5,y-.302,z,66.673,.095,.669,iron);
   cube(g,33.5,y,z+s*.239,66.67,.362,.044,grey)
  }
  const plate=painter(g,'Riveted joints');
  for(let j=0;j<=8;j++){
   const x=at(j),end=j===0||j===8;
   for(const k of sides)cube(g,x+k*(end?.213:.143),bot+5.35,z,.109,10.591,.475,grey);
   cube(g,x,bot+5.35,z,end?.427:.287,10.568,.116,steel);
   for(const k of sides){
    const y=k<0?bot:top,large=j%2===0?k<0:k>0;
    const W=large?1.206:.696,H=large?1.267:.816;
    const point=(a,b,o=0)=>v(x+Math.max(-x+.042,Math.min(66.958-x,a*W)),y-b*k,z+s*(.354+o));
    // Flared connecting plate with two rows of rivet heads.
    plate.grid(4,2,(u,t)=>[point((u*2-1)*(1-.689*t*t),-.281+(H+.281)*t),t>.5?steel:grey]);
    for(const a of [-.738,-.452,-.186,.186,.452,.738]){
     if(end&&abs(a)>.44)continue;
     plate.grid(1,1,(u,t)=>[point(a+(u-.5)*.095,.055+.096*(t-.5),.011),bright])
    }
    if(large)for(const a of [-.307,0,.307])
     plate.grid(1,1,(u,t)=>[point(a+.078*(u-.5),.731+.079*(t-.5),.016),bright])
   }
   if(j===8)continue;
   const a=v(x,j%2?top:bot,z),b=v(at(j+1),j%2?bot:top,z);
   // The diagonal is a built-up girder. Cap strips project past its web.
   const normal=v(b.y-a.y,a.x-b.x,0).normalize();
   bar(g,a,b,.468,.384,steel);
   for(const k of sides){
    const n=normal.clone().multiplyScalar(.231*k);
    bar(g,a.clone().add(n),b.clone().add(n),.072,.553,k>0?grey:bright);
   }
   for(let i=1;i<8;i++){
    const p=a.clone().lerp(b,i/8);
    p.z+=s*.216;
    bar(g,p.clone().addScaledVector(normal,-.222),p.clone().addScaledVector(normal,.222),.078,.061,grey)
   }
   // Upper and lower horizontal wind bracing.
   for(const y of [bot-.225,top-.302])bar(g,v(x,y,z),v(at(j+1),y,-z),.16,.189,iron)
  }
  plate.end();
  for(const y of [11.274,11.826])cube(g,33.5,y,s*2.526,67,.069,.061,grey);
  for(let j=0;j<17;j++)cube(g,at(j/2),11.432,s*2.526,.065,.836,.07,grey)
 }
 for(let i=0;i<=8;i++){
  const x=at(i);
  cube(g,x,bot-.143,0,.393,.642,6.136,steel);
  cube(g,x,top+.093,0,.427,.645,8.954,grey);
  cube(g,x,top-.307,0,.527,.157,8.963,iron);
  cube(g,x,19.373,0,.174,.217,5.984,steel);
  round(g,v(x,19.277,0),v(x,17.569,0),.044,iron);
  for(const s of sides){
   bar(g,v(x,20.302,3.129*s),v(x,21.472,4.463*s),.202,.168,steel);
   bar(g,v(x,18.315,2.969*s),v(x,21.42,.24*s),.232,.227,steel);
   if(i!==8)cube(g,at(i+.5),21.942,2.402*s,.239,.402,4.113,steel)
  }
 }
}
function approach(g){
 // North approach, starting at the riverward junction x=0. A 15 m
 // platform at each end brackets three 50 m two-hinged steel arches.
 roadway(g,-180,180,72,false);
 railway(g,-180,180,217);
 cube(g,-90,10.493,0,180,1.111,4.671,stone);
 for(let j=0;j<4;j++){
  const x=-15-50*j;
  for(const s of sides){
   cube(g,x,12.087,s*3.486,2.131,20.112,1.225,cement);
   cube(g,x,11.319,s*3.452,3.049,.747,1.583,stone);
   cube(g,x,21.881,s*3.634,2.761,.709,1.925,stone)
  }
  cube(g,x,4.529,0,3.68,10.809,9.214,stone);
  if(j===3)break;
  for(const s of sides){
   const p=(i,h=0)=>v(x-50*i/16,11.81+9.11*(1-(i/8-1)**2)+h,s*3.461);
   for(let i=0;i<16;i++){
    const a=p(i),b=p(i+1);
    bar(g,a,b,.641,.429,steel);
    bar(g,p(i,.307),p(i+1,.307),.094,.642,bright);
    bar(g,p(i,-.311),p(i+1,-.311),.094,.652,iron);
    if(i%2===0){
     const hi=a.clone().setY(22.024);
     bar(g,a,hi,.273,.372,grey);
     bar(g,hi,p(i+2),.226,.263,steel);
     bar(g,a,p(i+2).setY(22.024),.191,.212,steel);
     if(s>0)cube(g,a.x,21.937,0,.361,.466,8.746,steel)
    }
   }
  }
 }
 for(const x of [-7.5,-172.5])for(const s of sides){
  cube(g,x,21.43,s*3.48,15,1.491,1.438,cement);
  cube(g,x,15.295,s*3.48,1.19,10.836,1.163,stone)
 }
}
function ramp(g){
 // Optional straight connection, falling 4% towards the shore. The real
 // road branches beyond the arch platforms. The track remains level.
 const incline=new T.Group();g.add(incline);incline.position.set(-180,0,0);
 incline.matrixAutoUpdate=false;
 incline.matrix.set(1,0,0,-180,.04,1,0,0,0,0,1,0,0,0,0,1);
 // Bake the shear into vertices because static glTF nodes are TRS.
 roadway(incline,-46,46,18,false);
 for(const m of incline.children){
  m.updateMatrix();
  m.geometry=m.geometry.clone().applyMatrix4(incline.matrix.clone().multiply(m.matrix));
  m.position.set(0,0,0);m.quaternion.identity();m.scale.setScalar(1);m.updateMatrix()
 }
 incline.matrix.identity();incline.matrixAutoUpdate=true;incline.position.set(0,0,0);
 railway(g,-226,46,62);cube(g,-203,10.493,0,46,1.111,4.671,stone);
 for(let i=0;i<5;i++){
  const x=-180-(i+.5)*9.2,H=22.15+(x+180)*.04;
  cube(g,x,H-.431,0,1.022,.92,8.928,cement);
  for(const s of sides)cube(g,x,H*.5,3.491*s,1.082,H,1.145,cement)
 }
}

// The train is one moving root. Gangways and bellows keep the four
// passenger cars articulated visually even in the straight-on river view.
const red=0xba252b,scarlet=0xe13c31,pine=0x245340,leaf=0x327056,gold=0xfbc555;
const glass=0x203640;
function sections(g,stations,n=20){
 const sq=(u,k)=>Math.sign(u)*abs(u)**k;
 grid(g,n,stations.length-1,(u,t,i,j)=>{
  const [x,lo,hi,w,c,k=.251]=stations[j];
  const a=u*tau;
  return [v(x,(hi+lo)*.5+(hi-lo)*.5*sq(cos(a),k),w*sq(sin(a),k)),c];
 })
}
function bogie(g,x,heavy){
 const R=heavy?.625:.457;
 cube(g,x,.807,0,heavy?5.336:3.369,.467,2.089,iron);
 for(const s of sides){
  const z=.757*s;
  cube(g,x,.652,s*1.105,heavy?5.149:3.689,.297,.246,black);
  cube(g,x,.828,s*1.169,heavy?5.195:3.465,.091,.194,grey);
  for(const dx of heavy?[-1.901,0,1.901]:[-1.267,1.267]){
   disc(g,v(x+dx,R,z-s*.104),v(x+dx,R,z+s*.11),R,iron,12);
   cube(g,x+dx,.547,1.236*s,.372,.321,.162,grey)
  }
 }
}
function locomotive(g){
 const center=-10.394;
 // Twin cab ends, inclined windscreen, high copper contact strip.
 const half=[[0,1.686,1.692,.01,red],[-.081,1.337,2.17,1.139,red],
  [-.292,1.128,2.674,1.418,scarlet],[-.419,1.083,2.923,1.533,red],
  [-.961,1.052,3.922,1.541,scarlet],[-1.267,1.046,4.209,1.548,red],
  [-1.718,1.046,4.403,1.548,red],[-2.124,1.046,4.514,1.548,red]];
 sections(g,[...half.map(([x,...r])=>[2*center-x,...r]),...half.slice().reverse()],24);
 cube(g,center,1.103,0,19.849,.26,2.871,iron);
 cube(g,center,.651,0,6.1,.696,2.71,black);
 cube(g,center,4.496,0,15.731,.166,2.327,grey);
 for(const f of sides){
  const X=d=>f>0?-d:2*center+d;
  bogie(g,X(4.22),true);
  cube(g,X(.479),.786,0,.607,.582,2.644,iron);
  cube(g,X(.205),.972,0,.391,.308,.628,black);
  for(const s of sides){
   const p=(u,t)=>v(X(.321+.571*t+.111*u),2.761+1.084*t,s*(.051+1.309*u-.115*t*u));
   grid(g,3,3,(u,t)=>[p(u,t),t>.7?0x314751:glass]);
   for(const [a,b] of [[[0,0],[0,1]],[[0,0],[1,0]],[[1,0],[1,1]],[[1,1],[0,1]]])
    round(g,p(...a),p(...b),.046,black,5);
   round(g,p(.56,.055),p(.334,.629),.019,grey);
   disc(g,v(X(.313),2.396,s*1.084),v(X(.186),2.396,s*1.084),.141,f>0?lamp:tail,10);
   cube(g,X(.168),2.222,.955*s,.039,.091,.491,white);
   const z=1.553*s;
   panel(g,X(1.769),3.197,z,1.162,.969,glass);
   panel(g,X(3.054),2.653,z,.983,2.896,0x8d2428);
   panel(g,X(3.054),2.651,z+s*.014,.891,2.807,red);
   panel(g,X(3.054),3.186,z+s*.033,.568,.763,glass);
   for(const j of sides)round(g,v(X(3.054+j*.452),1.436,z+s*.061),
    v(X(3.054+j*.452),2.631,z+s*.061),.024,bright);
   panel(g,X(5.604),3.571,z,3.629,.692,iron);
   for(let j=0;j<5;j++)panel(g,X(5.604),3.304+.135*j,z+s*.021,3.576,.043,grey);
   for(const h of [1.406,1.602,1.799])panel(g,X(5.592),h,z+s*.01,10.217,.081,ivory);
   const stripe=(u,t)=>v(X(.618+5.53*u),2.458-.626*u+.22*t,s*(1.458+.158*Math.min(1,u*9)));
   grid(g,9,1,(u,t)=>[stripe(u,t),white])
  }
  // Roof equipment and two pantographs, one raised against the wire.
  cube(g,X(4.878),4.643,0,3.156,.228,1.843,iron);
  const height=f>0?.312:1.283;
  for(const s of sides){
   const a=v(X(3.891),4.76,.495*s),b=v(X(5.889),4.761+.53*height,.441*s),c=v(X(4.181),4.76+height,.298*s);
   round(g,a,b,.059,0x782c25);round(g,b,c,.041,iron)
  }
  cube(g,X(4.181),4.76+height,0,.147,.061,1.927,black);
  cube(g,X(7.92),4.688,0,1.113,.284,1.682,bright)
 }
 cube(g,center,4.75,0,2.066,.403,1.871,grey);
 for(const s of sides){
  panel(g,center,2.706,s*1.563,2.143,.151,ivory);
  panel(g,center,2.4,s*1.563,1.363,.061,ivory);
  for(let i=0;i<13;i++)panel(g,center-1.38+i*.23,3.878,s*1.496,.118,.309,iron);
  for(let i=0;i<6;i++){
   cube(g,-5.181-2*i,4.781,s*.853,.169,.516,.174,0x572c25);
   if(i<5)round(g,v(-5.181-2*i,5,s*.853),v(-7.181-2*i,5,s*.853),.035,iron)
  }
  for(const d of [2.451,6.06,14.797,18.319]){
   cube(g,-d,.834,s*1.436,.596,.096,.294,iron);
   for(let j=0;j<3;j++)panel(g,-d,.947+j*.153,s*1.587,.546,.076,bright)
  }
 }
 disc(g,v(-.977,4.007,0),v(-.869,4.007,0),.127,lamp,12);
 cube(g,-.108,1.667,0,.118,.074,1.36,ivory);
 cube(g,-20.89,1.148,0,.62,.187,.501,black)
}
function coach(g,x,j){
 const half=[[13.041,1.224,4.205,1.347,pine],[12.841,1.182,4.261,1.472,pine],
  [12.617,1.154,4.304,1.554,leaf]];
 sections(g,[...half.map(([d,...p])=>[x-d,...p]),...half.slice().reverse().map(([d,...p])=>[x+d,...p])],20);
 cube(g,x,1.079,0,25.752,.262,2.939,iron);
 cube(g,x,.746,0,7.841,.471,2.716,grey);
 cube(g,x,4.293,0,25.609,.128,2.423,bright);
 for(const d of [-8.277,-2.682,2.682,8.277]){
  cube(g,x+d,4.459,0,2.946,.246,1.881,grey);
  cube(g,x+d,4.585,0,2.761,.048,1.751,bright)
 }
 for(const s of sides){
  bogie(g,x+s*9.008,false);
  cube(g,x+s*12.913,2.632,0,.427,2.783,2.713,pine);
  const z=1.563*s;
  for(const y of [1.592,3.592])panel(g,x,y,z,25.296,.104,gold);
  panel(g,x,3.894,s*1.453,24.936,.279,bright);
  panel(g,x,1.272,s*1.378,25.394,.155,pine);
  for(let i=0;i<12;i++){
   const X=x+(i-5.5)*1.839;
   panel(g,X,2.839,z,1.447,1.018,black);
   panel(g,X,2.839,z+.016*s,1.297,.877,(i*7+j*3)%9===4?0x1e3435:windowLight);
   panel(g,X,3.095,z+.027*s,1.371,.044,iron);
   panel(g,X+.481,2.842,z+.036*s,.113,.845,0xc4a974);
   if((i+j)%3!==1){
    panel(g,X-.167,2.532,z+.041*s,.427,.265,0x655748);
    if((i+2*j)%4===0)blob(g,v(X-.151,2.747,z+.051*s),.121,.157,.051,0x44383b,true)
   }
  }
  for(const f of sides){
   const door=x+f*11.935;
   panel(g,door,2.456,z+s*.023,1.06,2.604,pine);
   panel(g,door,2.87,z+s*.042,.596,.829,glass);
   panel(g,door+.392,2.362,z+s*.05,.056,.454,ivory);
   cube(g,door,1.071,1.393*s,.944,.128,.427,black)
  }
  for(let i=0;i<3;i++)panel(g,x,.771-i*.091,1.371*s,6.704,.041,iron);
  for(let i=0;i<8;i++)panel(g,x-6.855+i*1.965,2.065,s*1.576,.301,.05,0xf5d695);
 }
 cube(g,x+13.316,2.628,0,.476,2.828,2.159,black);
 for(const dx of [-.145,.025,.176])cube(g,x+13.316+dx,2.647,0,.061,2.915,2.234,iron)
}
function train(g){
 locomotive(g);
 for(let i=0;i<4;i++)coach(g,-34.158-26.53*i,i);
 for(const s of sides)cube(g,-126.927,2.071,1.116*s,.064,.196,.217,tail)
}
function car(g,body){
 // Small saloon for independent placement in either lane.
 sections(g,[[-2.259,.466,.804,.664,body],[-2.136,.331,.959,.841,body],
  [-1.866,.289,.993,.884,body],[-1.319,.269,.993,.909,body],
  [.924,.269,.93,.909,body],[1.783,.291,.858,.881,body],
  [2.144,.336,.768,.841,body],[2.317,.392,.697,.627,body]],24);
 sections(g,[[-1.634,.919,.934,.737,glass],[-.862,.908,1.426,.699,glass],
  [-.466,.904,1.488,.702,glass],[.258,.889,1.428,.708,glass],
  [1.117,.884,.913,.799,glass]],16);
 sections(g,[[-.973,1.369,1.413,.655,body],[-.757,1.411,1.479,.679,body],
  [-.444,1.438,1.511,.695,body],[.121,1.406,1.476,.691,body],[.351,1.366,1.427,.637,body]],16);
 cube(g,0,.257,0,3.676,.127,1.516,black);
 cube(g,2.315,.541,0,.028,.228,1.257,black);
 cube(g,-2.249,.619,0,.036,.404,1.359,body);
 cube(g,2.337,.556,0,.023,.113,.427,0x274374);
 cube(g,-2.273,.592,0,.022,.117,.419,0x274374);
 cube(g,-2.142,.866,0,.082,.052,1.53,body);
 for(const s of sides){
  bar(g,v(1.078,.892,s*.794),v(.268,1.428,s*.646),.068,.078,body);
  bar(g,v(-1.586,.931,s*.792),v(-.84,1.416,s*.637),.114,.107,body);
  bar(g,v(-.253,.939,s*.79),v(-.267,1.399,s*.673),.093,.146,black);
  cube(g,.691,1.027,.907*s,.157,.093,.189,body);
  cube(g,2.134,.684,.608*s,.189,.097,.312,lamp).rotation.y=.263*s;
  cube(g,-2.16,.785,.624*s,.168,.129,.382,tail).rotation.y=-.188*s;
  for(const x of [-.831,.147])cube(g,x,.846,.894*s,.159,.029,.032,bright);
  cube(g,.069,.931,.836*s,2.053,.027,.069,bright).rotation.z=-.027;
  cube(g,.108,.318,.907*s,1.944,.107,.048,iron);
  for(const f of sides){
   const x=1.379*f;
   disc(g,v(x,.326,.811*s),v(x,.326,.935*s),.326,black,16);
   disc(g,v(x,.326,.932*s),v(x,.326,.948*s),.197,bright,12);
   disc(g,v(x,.326,.944*s),v(x,.326,.957*s),.095,iron,8);
   for(let i=0;i<6;i++){
    const a=i*tau/6;
    blob(g,v(x+.132*cos(a),.326+.132*sin(a),.951*s),.036,.024,.009,iron,true)
   }
  }
 }
}
export function buildFirstBridge(){
 const root=new T.Group();root.name='QiantangFirstBridge';
 const main=part(root,'FirstSpan');
 pier(main);trusses(main);roadway(main,0,pitch,24);railway(main,0,pitch,92);
 approach(part(root,'NorthApproach'));ramp(part(root,'NorthRamp'));
 train(part(root,'Train'));car(part(root,'BridgeCar'),0xe4e9ed);
 car(part(root,'BridgeCarBlue'),0x2d5b78);car(part(root,'BridgeCarRed'),0xb23b29);
 return root
}
