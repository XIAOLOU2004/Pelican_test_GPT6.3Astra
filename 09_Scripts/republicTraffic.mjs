/**
 * Lakeside transport c.1930. Local metres, +X forward, Y=0 tyre contact.
 * The Hangzhou archives photograph in 杭州记忆 shows the bonnet, central
 * entry, split windshield, circular lamps, curved wings and light canopy.
 * https://hznews.hangzhou.com.cn/chengshi/content/2017-02/06/content_6457774_0.htm
 * https://www.mj.org.cn/hkxy/201911/t20191125_103954.htm
 * Colour, luggage, cabin fittings and dimensions are scenic interpretations.
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau} from './shapes.mjs';
const {sin,cos,abs,sign,pow,PI,sqrt}=Math;
const sides=[-1,1],square=(t,n)=>sign(t)*pow(abs(t),n);
const coal=0x1a1e23,iron=0x333a3c,tyre=0x212327,black=0x0e171b,
   wine=0x83291e,red=0xa33725,burgundy=0x64221e,ochre=0xae703a,
   warm=0xe5aa54,ivory=0xffe3ae,cream=0xf2d5a3,sun=0xffedbb,
   bronze=0x8d6335,ash=0x776552,oak=0x70422a,leather=0x492d25;
const metal=c=>new T.MeshStandardMaterial({color:c,metalness:.56,roughness:.36});
const brass=metal(0xebbb68),chrome=metal(0xc4cdca),steel=metal(0x879899);
const pane=new T.MeshStandardMaterial({color:0x689299,transparent:true,opacity:.18,roughness:.22,side:T.DoubleSide});
const lamp=new T.MeshStandardMaterial({color:0xffebad,emissive:0xffbc53,emissiveIntensity:.25,roughness:.3});
const block=(g,x,y,z,a,b,c,m)=>box(g,v(x,y,z),a,b,c,m);
const bar=(g,p,q,r,m,n=7,r2=r)=>limb(g,p,q,r,r2,m,n);
function disk(g,p,q,r,m,n=16,r2=r){
 const d=q.clone().sub(p);
 const o=put(g,new T.CylinderGeometry(r2,r,d.length(),n),m,p.clone().lerp(q,.5));
 o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return o
}
function torus(g,p,R,r,c,n=24,k=5,axis){
 const o=put(g,new T.TorusGeometry(R,r,k,n),c,p);
 if(axis)o.quaternion.setFromUnitVectors(v(0,0,1),axis.clone().normalize());
 return o;
}
function bend(g,pts,r,m,n=15,k=5){
 return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,k),m)
}
function strip(g,n,k,fn,flip=false){
 const p=painter(g,'Coachwork');
 p.grid(n,k,fn,flip);return p.end()
}
function section(g,rows,m,n=16){
 // Vertical loft with elliptical horizontal sections.
 strip(g,n,rows.length-1,(u,t,i,j)=>{
  const [y,x,z,a,b]=rows[j];return [v(x+a*cos(tau*u),y,z+b*sin(tau*u)),m]
 },true);
}

function wheels(bus,front){
 const pair=part(bus,front?'BusFrontWheels':'BusRearWheels');
 pair.position.set(front?1.91:-1.91,.47,0);
 for(const s of sides){
  const z=s*.853;
  const profile=[[.307,-.095],[.371,-.112],[.425,-.103],[.461,-.068],
   [.47,-.045],[.47,.045],[.461,.068],[.425,.103],[.371,.112],[.307,.095]];
  strip(pair,36,profile.length-1,(u,t,i,j)=>{
   const [r,w]=profile[j];return [v(r*cos(tau*u),r*sin(tau*u),z+w),j===4||j===5?tyre:0x26272b]
  });
  disk(pair,v(0,0,z-.087),v(0,0,z+.087),.322,iron,28);
  disk(pair,v(0,0,z+.086*s),v(0,0,z+.089*s),.27,black,28);
  torus(pair,v(0,0,z+.096*s),.30,.021,cream,28);
  torus(pair,v(0,0,z+.103*s),.266,.012,steel,24);
  torus(pair,v(0,0,z+.111*s),.388,.005,iron,32,4);
  for(let k=0;k<10;k++){
   const a=tau*k/10;
   bar(pair,v(.071*cos(a),.071*sin(a),z+.119*s),v(.279*cos(a),.279*sin(a),z+.092*s),.036,red,7,.019);
   if(k%2===0)blob(pair,v(.077*cos(a),.077*sin(a),z+.136*s),.012,.012,.011,chrome,true);
  }
  disk(pair,v(0,0,z+.082*s),v(0,0,z+.131*s),.104,wine,18);
  disk(pair,v(0,0,z+.13*s),v(0,0,z+.158*s),.063,chrome,14,.054);
  disk(pair,v(0,0,z+.157*s),v(0,0,z+.163*s),.034,brass,12);
 }
}
function mudguards(g){
 for(const s of sides){
  for(const x of [-1.91,1.91]){
   const front=x>0;
   const profile=front?[[.42,.48],[.48,.548],[.613,.579],[.932,.58],[1.009,.561],[1.026,.515],[.977,.499],[.54,.5]]:
    [[.812,.478],[.838,.54],[.966,.564],[1.023,.536],[1.028,.493],[.987,.487],[.854,.478]];
   const edge=(t,j)=>{
    const [z,r]=profile[j],a=(-.135+t*1.203)*PI;
    return v(x+cos(a)*r*(front?1.19:1.054),.47+sin(a)*r,s*z);
   };
   strip(g,27,profile.length,(u,t,i,j)=>[edge(u,j%profile.length),j===2?iron:black],s===1);
   bend(g,Array.from({length:12},(_,i)=>edge(i/11,front?4:3)),.009,chrome,24);
  }
  block(g,.006,.345,.9*s,2.716,.071,.285,coal);
  block(g,.012,.369,1.044*s,2.731,.024,.021,chrome);
  for(let i=0;i<3;i++)block(g,-.013,.385,(.933+.043*i)*s,2.576,.012,.011,iron);
 }
}

function coach(g){
 // Undercarriage, leaf springs, stepped centre entrance and rear wheel well.
 block(g,-.057,.518,0,5.852,.183,1.206,coal);
 for(const x of [-1.91,1.91]){
  bar(g,v(x,.47,-.87),v(x,.47,.87),.065,iron,10);
  for(const s of sides){
   const z=s*.573;
   bend(g,[v(x-.642,.564,z),v(x,.354,z),v(x+.642,.564,z)],.039,black,10,5)
  }
 }
 block(g,-.91,.78,0,4.324,.135,1.444,leather);
 block(g,-1.91,.986,0,1.072,.094,1.756,coal);
 const bays=[-3.02,-2.278,-1.534,-.766,-.146,.508,1.196];
 for(const s of sides){
  const z=.858*s;
  const side=(x,y,w,h,d,m,dz=0)=>block(g,x,y,z+s*dz,w,h,d,m);
  // Leave space behind the curved rear wing rather than burying the tyre.
  const panel=[[-3.044,-2.483],[-1.336,-.76],[-.149,1.245]];
  for(const [a,b] of panel)side((a+b)/2,.816,b-a,.561,.075,wine);
  for(const [a,b] of [[-3.04,-.763],[-.15,1.242]]){
   side((a+b)/2,1.278,b-a,.421,.079,red);
   side((a+b)/2,1.44,b-a,.039,.094,ivory,.012);
   side((a+b)/2,1.306,b-a,.012,.084,brass,.014);
   side((a+b)/2,1.492,b-a,.067,.104,black,.004);
  }
  strip(g,32,1,(u,t)=>{
   const dx=(u-.5)*1.149;
   const low=.47+sqrt(Math.max(.066**2,.513**2-(dx/1.054)**2));
   return [v(-1.91+dx,low+t*(1.071-low),.8955*s),wine];
  },s<0);
  for(const [x,w] of [[-2.765,.546],[.55,1.37],[-1.063,.55]]){
   side(x,.579,w,.026,.081,burgundy,.009);
   side(x,.608,w,.009,.081,ochre,.009)
  }
  for(const x of bays){
   side(x,1.938,.069,.885,.076,oak);
   side(x,1.947,.036,.875,.09,cream,.012)
  }
  for(let i=1;i< bays.length;i++){
   const x=(bays[i]+bays[i-1])*.5,w=bays[i]-bays[i-1];
   side(x,2.259,w-.042,.058,.081,oak);
   side(x,2.26,w-.055,.017,.092,brass,.006);
   if(i===4){
    // Closed folding leaves inside the centre bay. The upper lights share
    // the glazing of the saloon. Recess the leaves behind the grab rails.
    for(const d of sides){
     const cx=x+d*.137;
     side(cx,1.055,.272,.894,.044,oak,-.016);
     side(cx,1.048,.209,.776,.014,burgundy,.012);
     side(cx,1.048,.179,.746,.01,red,.021);
     side(cx,1.439,.269,.025,.014,cream,.016);
     side(cx,1.507,.274,.054,.064,ochre,-.01);
     side(cx,1.881,.222,.7,.008,pane,-.018);
     for(const edge of sides){
      const ex=cx+.12*edge;
      side(ex,1.42,.032,1.632,.057,oak,-.011);
      side(ex,1.422,.011,1.596,.008,ochre,.021);
     }
     side(cx,.638,.267,.039,.057,bronze,-.009);
    }
    side(x,1.421,.009,1.621,.043,black,-.002);
    for(const y of [.741,1.51,2.133])disk(g,v(x,y-.044,z+.026*s),v(x,y+.044,z+.026*s),.016,brass,8);
    continue
   }
   side(x,1.891,w-.072,.74,.008,pane,-.018);
   side(x,1.557,w-.042,.051,.071,cream);
   if(i<4){
    side(x,1.699,w-.056,.025,.036,brass,.018);
    side(x,1.762,w-.056,.017,.033,bronze,.016)
   }
  }
  side(-.45,2.373,.704,.139,.126,burgundy);
  side(-.462,.805,.615,.088,.272,oak,-.19);
  side(-.462,.698,.608,.181,.038,burgundy,-.118);
  side(-.462,.469,.612,.133,.033,coal,-.051);
  side(-.46,.569,.616,.079,.309,coal,-.042);
  side(-.46,.598,.626,.019,.023,chrome,.118);
  for(const x of [-.766,-.146]){
   side(x,.986,.071,1.074,.117,red);
   const a=(x<-.5?1:-1)*.052;
   bend(g,[v(x,.84,z),v(x+a,.911,z+.07*s),v(x+a,1.686,z+.07*s),v(x,1.744,z)],.014,brass,11)
  }
  side(-.892,2.377,4.384,.151,.143,burgundy);
  side(-.892,2.415,4.391,.029,.148,ivory);
  side(-.874,2.464,4.448,.051,.15,black);
  // Coachbuilder's enamel roundel. No modern bus line number or brand.
  disk(g,v(.577,.974,z),v(.577,.974,z+.05*s),.16,cream,24);
  torus(g,v(.577,.974,z+.053*s),.143,.011,bronze);
  for(let i=-1;i<=1;i++)side(.577,.974+.044*i,.194-.026*abs(i),.015,.009,red,.055);
  side(.582,.971,.039,.185,.011,red,.056);
  for(const x of [-2.935,-.899,.016,1.139])for(const y of [1.192,1.374])blob(g,v(x,y,s*.903),.012,.012,.011,brass,true);
 }
 // Split front screen and a smaller rear pair.
 for(const [x,d] of [[1.212,1],[-3.026,-1]]){
  block(g,x,1.014,0,.11,.957,1.766,wine);
  block(g,x,1.468,0,.119,.112,1.801,cream);
  block(g,x,1.95,0,.078,.898,.067,oak);
  block(g,x,2.346,0,.144,.214,1.835,burgundy);
  block(g,x,2.447,0,.148,.056,1.874,black);
  for(const z of [-.432,.432]){
   block(g,x,1.89,z,.009,.718,.8,pane);
   if(d>0)bar(g,v(1.26,2.23,z-.166),v(1.26,1.778,z+.107),.011,coal);
   else disk(g,v(-3.077,.89,z*1.618),v(-3.133,.89,z*1.618),.072,0xbe2c19,12);
  }
  block(g,d>0?3.128:-3.161,.479,0,.129,.119,1.86,iron);
  block(g,d>0?3.193:-3.226,.489,0,.014,.057,1.801,chrome);
  for(const s of sides)block(g,d>0?3.124:-3.151,.512,s*.536,.166,.227,.057,steel)
 }
 block(g,2.863,.49,0,.5,.074,.572,coal);
 // Stylised fleet plate. Its numerals identify the fictional vehicle only.
 for(const s of sides){
  const x=s>0?3.209:-3.244;
  block(g,x,.459,0,.03,.164,.422,coal);
  const strokes=[[-1,1,1,1],[1,1,1,0],[1,0,1,-1],[1,-1,-1,-1],[-1,-1,-1,0],[-1,0,-1,1],[-1,0,1,0]];
  for(const [k,id] of ['012345','01236','023456'].entries()){
   for(const index of id){
    const [x0,y0,x1,y1]=strokes[+index];
    const pt=(a,b)=>v(x+s*.019,.458+b*.051,s*(.111*(1-k)-a*.031));
    bar(g,pt(x0,y0),pt(x1,y1),.007,ivory,5)
   }
  }
  for(const d of sides)blob(g,v(x+.019*s,.503,d*.189),.009,.009,.009,chrome,true);
 }
 block(g,-3.09,.519,0,.221,.084,1.21,coal)
}

function bonnet(g){
 const rows=[[1.191,.595,1.506],[1.308,.591,1.505],[1.437,.561,1.486],[2.67,.443,1.363],[2.799,.426,1.353],[2.851,.409,1.33]];
 strip(g,28,rows.length-1,(u,t,i,j)=>{
  const [x,w,h]=rows[j],a=tau*u;
  return [v(x,.58+(h-.58)*(.5+.5*square(cos(a),.42)),w*square(sin(a),.42)),j<2?red:0xad402d]
 });
 bar(g,v(1.255,1.513,0),v(2.842,1.35,0),.012,brass);
 for(const s of sides){
  for(let j=0;j<12;j++){
   const x=1.598+j*.071,y=1.322-.100*(x-1.598);
   bar(g,v(x,y,s*(.543-.094*(x-1.598))),v(x-.027,y-.196,s*(.55-.094*(x-1.598))),.011,burgundy,5);
  }
  bar(g,v(2.526,.741,.451*s),v(2.633,1.028,.669*s),.023,steel);
  const axis=v(1,0,0);
  disk(g,v(2.446,1.066,.658*s),v(2.655,1.066,.658*s),.055,black,18,.166);
  disk(g,v(2.66,1.066,.658*s),v(2.713,1.066,.658*s),.155,lamp,22,.133);
  torus(g,v(2.663,1.066,.658*s),.152,.023,chrome,24,6,axis);
  torus(g,v(2.715,1.066,.658*s),.113,.005,ivory,20,4,axis);
  bend(g,[v(1.22,1.92,.893*s),v(1.345,2.098,1.102*s),v(1.311,2.121,1.151*s)],.015,steel,8);
  disk(g,v(1.294,2.137,1.144*s),v(1.33,2.137,1.144*s),.079,chrome,12);
  disk(g,v(1.288,2.137,1.144*s),v(1.296,2.137,1.144*s),.07,0x7eacb4,12);
 }
 // A tall nickel radiator with a rounded top, narrow flutes and filler cap.
 const rim=[[.573,.319],[.636,.37],[1.16,.371],[1.287,.332],[1.362,.191],[1.38,.004]];
 strip(g,2,rim.length-1,(u,t,i,j)=>[v(2.862,rim[j][0],rim[j][1]*(2*u-1)),black],true);
 for(const s of sides)bend(g,rim.map(([h,w])=>v(2.877,h,s*w)),.039,chrome,17,7);
 for(let i=-9;i<=9;i++){
  const z=i*.034;
  bar(g,v(2.886,.604,z),v(2.886,1.329-.94*z*z,z),.007,steel,5);
 }
 block(g,2.871,.576,0,.064,.069,.681,chrome);
 disk(g,v(2.79,1.332,0),v(2.79,1.443,0),.045,chrome,14);
 disk(g,v(2.79,1.436,0),v(2.79,1.466,0),.071,brass,14);
 block(g,2.894,1.236,0,.033,.078,.114,brass).rotation.x=.22;
 // A small brass bell hung at the driver's door.
 bar(g,v(1.245,1.761,.888),v(1.236,1.773,.99),.016,steel);
 put(g,new T.LatheGeometry([[.08,0],[.057,.026],[.04,.083],[.022,.1],[.001,.1]].map(([r,h])=>new T.Vector2(r,h)),14),brass,v(1.234,1.675,.991));
 blob(g,v(1.234,1.658,.991),.018,.029,.018,brass,true)
}

function roof(g){
 // Rolled canvas edges above a nearly flat timber rack.
 const rows=[[2.422,2.24,.951],[2.476,2.297,1.018],[2.525,2.293,1.011],
  [2.578,2.221,.945],[2.63,2.141,.76],[2.668,1.826,.376],[2.68,.01,.01]];
 strip(g,56,rows.length-1,(u,t,i,j)=>{
  const [y,a,b]=rows[j],k=tau*u;
  return [v(-.886+a*square(cos(k),.195),y,b*square(sin(k),.195)),j<2?ash:cream]
 },true);
 for(const s of sides){
  bar(g,v(-2.751,2.742,.677*s),v(.529,2.742,.677*s),.022,iron);
  bar(g,v(-2.751,2.92,.677*s),v(.529,2.92,.677*s),.017,iron);
  for(let j=0;j<5;j++){
   const x=-2.75+j*.819;
   bar(g,v(x,2.592,.677*s),v(x,2.93,.677*s),.022,coal);
   if(j===0||j===4)bar(g,v(x,2.917,-.677),v(x,2.917,.677),.016,iron)
  }
 }
 for(let i=0;i<13;i++)block(g,-2.726+.271*i,2.723,0,.129,.046,1.34,oak);
 for(const [x,z,w,d,h,c] of [[-2.29,.282,.751,.51,.32,0x98532d],[-1.447,.268,.763,.542,.351,0x6e4a39],[-.573,.212,.821,.518,.251,0xb27444],[-1.966,-.319,.982,.5,.251,0xb98b55],[-.895,-.321,.855,.448,.318,0x535947]]){
  const y=2.746+h*.5;
  block(g,x,y,z,w,h,d,c);
  block(g,x,y+h*.217,z,w+.018,.034,d+.012,leather);
  for(const s of sides){
   block(g,x+s*w*.314,y,z,.041,h+.01,d+.015,leather);
   block(g,x+s*w*.314,y-.016,z+d*.5+.012,.063,.047,.017,brass);
   for(const f of sides)block(g,x+s*(w/2-.032),y+f*(h/2-.025),z+d*.5,.068,.057,.016,bronze)
  }
  bend(g,[v(x-.081,y,z+d*.5),v(x-.061,y+.03,z+d*.5+.023),v(x+.065,y+.03,z+d*.5+.023),v(x+.081,y,z+d*.5)],.012,coal,8)
 }
 for(const z of [-.58,.58])bar(g,v(-3.184,.639,z),v(-3.184,2.618,z),.019,steel);
 for(let j=0;j<7;j++){
  const y=.74+j*.29;
  bar(g,v(-3.178,y,-.581),v(-3.178,y,.58),.016,steel)
 }
 for(const z of [-.58,.58])for(const y of [.66,2.379])bar(g,v(-3.19,y,z),v(-3.031,y,z),.02,steel)
}
function passenger(bus,x,z,style){
 const g=new T.Group();bus.add(g);g.position.set(x,0,z);
 const woman=style===1,hat=style===0;
 const cloth=[0x405366,0x387673,0xb38a5c][style],trim=[0xa7b5b5,0xf3ca88,0x624433][style];
 const skin=[0xcb885f,0xf1b48b,0xe59f70][style],hair=0x261e20;
 const shoulder=[1.677,1.632,1.65][style],lean=[.008,.038,.064][style];
 const trousers=woman?cloth:0x303843;
 section(g,[[1.195,0,0,.13,.181],[1.299,.003,0,.141,.17],
  [1.426,lean*.5,0,.113,.153],[shoulder-.064,lean,0,.12,.189],
  [shoulder,lean,0,.109,.188],[shoulder+.051,lean,0,.068,.082]],cloth,12);
 disk(g,v(lean,shoulder,0),v(lean+.015,shoulder+.122,0),.06,skin,10);
 disk(g,v(lean,shoulder+.021,0),v(lean,shoulder+.067,0),.08,cloth,12);
 disk(g,v(lean,shoulder+.063,0),v(lean,shoulder+.072,0),.081,trim,12);
 for(let j=0;j<3;j++){
  const y=shoulder-.059*j;
  bar(g,v(lean+.113,y,-.028),v(lean+.113,y,.028),.005,trim,5);
  blob(g,v(lean+.119,y,.011),.008,.008,.008,trim,true);
 }
 for(const s of sides){
  const knee=v(.329+.02*s,1.215,.097*s),foot=v(.345+.039*s,x<-1.4?1.066:.885,.11*s);
  bar(g,v(0,1.235,.091*s),knee,.099,trousers,8,.084);
  blob(g,knee,.088,.083,.08,trousers);
  bar(g,knee,foot,.081,trousers,8,.059);
  blob(g,foot.clone().add(v(.038,0,0)),.12,.049,.067,black);
  const elbow=v(.061,1.396,.212*s),hand=v(.238,1.361+.024*s,.046*s);
  blob(g,v(lean,shoulder-.046,.178*s),.077,.078,.073,cloth);
  bar(g,v(lean,shoulder-.037,.174*s),elbow,.076,cloth,9,.062);
  blob(g,elbow,.068,.068,.068,cloth);
  const cuff=elbow.clone().lerp(hand,.81);
  bar(g,elbow,cuff,.066,cloth,9,.051);
  bar(g,cuff,elbow.clone().lerp(hand,.87),.052,trim,9);
  blob(g,hand,.063,.035,.059,skin);
 }
 const h=new T.Group();g.add(h);h.position.set(lean+.041,shoulder+.224,0);
 h.rotation.set(0,[-.31,.56,-.67][style],[.015,.058,-.079][style]);
 section(h,[[-.149,.051,0,.038,.049],[-.121,.022,0,.093,.079],
  [-.061,.006,0,.118,.106],[.011,0,0,.13,.112],[.087,-.005,0,.122,.109],
  [.149,-.016,0,.064,.079]],skin,14);
 blob(h,v(-.061,.02,0),.104,.151,.117,hair);
 blob(h,v(-.02,.114,0),.146,.081,.133,hair);
 if(hat){
  section(h,[[.074,0,0,.189,.168],[.084,0,0,.191,.17],[.096,0,0,.141,.123],
   [.175,-.007,0,.129,.12],[.19,-.009,0,.089,.094],[.181,-.009,0,.002,.002]],0x57453a,16);
  disk(h,v(0,.093,0),v(-.003,.123,0),.141,leather,16,.138);
 }else if(woman){
  blob(h,v(-.139,.018,0),.085,.082,.082,hair);
  torus(h,v(-.105,.021,0),.075,.007,0x883526,12,4,v(1,0,0));
 }else blob(h,v(.065,.114,.024),.083,.056,.087,hair).rotation.x=.36;
 blob(h,v(.127,-.047,0),.027,.032,.018,skin);
 blob(h,v(.119,-.085,0),.006,.005,.028,burgundy,true);
 for(const s of sides){
  blob(h,v(-.008,-.034,.104*s),.026,.039,.019,skin);
  blob(h,v(.114,-.013,.052*s),.008,.007,.014,black);
  bar(h,v(.119,.012,.031*s),v(.101,.018,.076*s),.005,hair,5);
  if(woman)blob(h,v(-.006,-.072,.109*s),.009,.012,.009,ivory,true);
 }
}
function driver(g){
 const cloth=0x263b48,cap=0x263235,skin=0xd58e5a;
 for(const x of [-2.611,-1.876,-1.135,.306]){
  for(const s of sides){
   const z=s*.476;
   block(g,x,1.14,z,.427,.145,.558,leather);
   block(g,x-.21,1.37,z,.101,.511,.548,oak).rotation.z=.088;
   block(g,x-.202,1.55,z,.139,.126,.562,leather);
   block(g,x,.961,z,.106,.37,.427,iron)
  }
 }
 const x=.391,z=.452;
 section(g,[[1.179,x-.08,z,.137,.185],[1.301,x-.08,z,.14,.165],[1.464,x-.049,z,.125,.16],
   [1.621,x-.036,z,.119,.216],[1.688,x-.016,z,.113,.21],[1.766,x,z,.068,.074]],cloth);
 disk(g,v(x,1.691,z),v(x+.024,1.83,z),.063,skin,10);
 disk(g,v(x,1.704,z),v(x,1.758,z),.084,cream,12);
 section(g,[[1.755,x+.07,z,.037,.06],[1.787,x+.041,z,.106,.087],[1.867,x+.03,z,.126,.112],
   [1.933,x+.019,z,.139,.113],[2.008,x+.004,z,.136,.104],[2.089,x,z,.064,.079]],skin);
 blob(g,v(x+.15,1.864,z),.034,.035,.025,skin);
 blob(g,v(x-.04,1.949,z),.119,.138,.108,black);
 blob(g,v(x+.149,1.826,z),.009,.004,.035,burgundy,true);
 for(const s of sides){
  block(g,x+.079,1.705,z+.061*s,.022,.085,.053,cream).rotation.x=-.52*s;
  block(g,x-.005,1.886,z+.101*s,.037,.088,.019,black).rotation.z=.14;
 }
 for(let i=0;i<3;i++)blob(g,v(.484-i*.009,1.664-.072*i,z),.009,.009,.009,brass,true);
 section(g,[[1.97,x+.026,z,.152,.126],[2.012,x+.028,z,.154,.128],[2.055,x+.033,z,.177,.143],
  [2.108,x+.013,z,.139,.132],[2.128,x+.016,z,.003,.004]],cap);
 blob(g,v(x+.164,1.985,z),.113,.018,.136,black);
 blob(g,v(x+.188,2.03,z),.013,.021,.023,brass,true);
 const steer=v(.922,1.482,z),normal=v(.65,-.76,0);
 torus(g,steer,.218,.018,coal,22,6,normal);
 bar(g,steer,v(1.174,1.18,z),.035,steel,9);
 for(const s of sides){
  blob(g,v(x-.011,1.869,z+.109*s),.037,.05,.025,skin);
  blob(g,v(x+.143,1.91,z+.071*s),.013,.012,.022,black,true);
  bar(g,v(x+.13,1.945,z+.09*s),v(x+.156,1.942,z+.045*s),.008,black,5);
  const hand=steer.clone().add(v(.024,.02,.216*s));
  const elbow=v(.526,1.358,z+.241*s);
  bar(g,v(x-.024,1.671,z+.165*s),elbow,.085,cloth,10,.071);
  blob(g,v(x-.022,1.652,z+.164*s),.093,.103,.093,cloth);
  blob(g,elbow,.073,.071,.077,cloth);
  bar(g,elbow,hand,.078,cloth,10,.046);
  blob(g,hand,.071,.049,.042,skin);
  bar(g,steer,hand,.009,steel)
 }
 block(g,1.062,1.391,0,.191,.147,1.583,oak)
}

// Painted right-to-left route board: 湖濱　靈隱. Individual strokes are
// cut directly from the coloured mesh, requiring no fonts or textures.
function destination(g){
 block(g,1.299,2.349,0,.042,.209,1.119,iron);
 block(g,1.325,2.349,0,.014,.185,1.063,ivory);
 const chars=[
  ['1,1 3,3','0,6 2,7','1,14 3,10','4,5 9,5','6,1 6,9','4,14 4,9 8,9 8,14','4,13 8,13','8,15 10,11 10,2 14,2 14,15 12,15','10,6 14,6','10,10 14,10'],
  ['1,1 3,3','0,6 2,7','1,14 3,10','9,0 10,2','4,4 4,2 15,2 15,4','6,4 13,4','8,4 5,7','7,5 9,7','12,5 14,7','6,8 13,8 13,13 6,13 6,8','6,10 13,10','6,11.5 13,11.5','8,13 4,15','11,13 15,15'],
  ['3,0 13,0','1,5 1,2 15,2 15,5','8,0 8,6','3,3.5 6,3.5','10,3.5 13,3.5','3,5 6,5','10,5 13,5','1,6.5 4,6.5 4,9 1,9 1,6.5','6,6.5 10,6.5 10,9 6,9 6,6.5','12,6.5 15,6.5 15,9 12,9 12,6.5','1,10.5 15,10.5','6.5,10.5 6.5,15','9.5,10.5 9.5,15','4,10.5 1,14','3,12 5,14','13,10.5 11,14','12,12 15,14','0,15 16,15'],
  ['1,15 1,1 5,1 3,6 5,9 4,12 2,12','6,2 14,0','6,3 8,4','10,2 11,4','14,2 13,4','6,5 14,5','10,4 10,7','6,7 14,7 14,11 6,11','6,9 15,9','6,12 5,15','8,12 8,15 13,15','10,12 11,13','14,12 15,15']
 ];
 const p=painter(g,'Route');
 for(const [i,strokes] of chars.entries()){
  const z=[-.376,-.148,.148,.376][i];
  for(const str of strokes){
   const pts=str.split(' ').map(pair=>{const [x,y]=pair.split(',').map(Number);return v(1.334,2.349+(7.5-y)*.0102,z+(.0103*(7.6-x)))});
   for(let j=1;j<pts.length;j++){
    const a=pts[j-1],b=pts[j],dir=b.clone().sub(a).normalize();
    const d=v(0,dir.z,-dir.y);
    p.grid(1,1,(k,t)=>[(k?b:a).clone().addScaledVector(dir,(k-.5)*.007).addScaledVector(d,(t-.5)*.009),coal])
   }
  }
 }
 p.end();
 for(const s of sides)disk(g,v(1.253,2.356,s*.714),v(1.306,2.356,s*.714),.061,brass,12)
}
function rickshaw(g){
 const r=.558,paint=0x192b2a,seat=0xb34025,canopy=0x202e37;
 bar(g,v(-.294,r,-.642),v(-.294,r,.642),.027,steel);
 for(const s of sides){
  const z=.557*s;
  const center=v(-.294,r,z);
  torus(g,center,.529,.029,tyre,40,7);
  torus(g,center,.49,.018,chrome,36);
  disk(g,v(-.294,r,z-.046),v(-.294,r,z+.046),.052,coal,14);
  disk(g,v(-.294,r,z+.046*s),v(-.294,r,z+.073*s),.039,brass,12);
  for(let i=0;i<32;i++){
   const a=tau*i/32,b=a+(i%2?.78:-.78);
   bar(g,v(-.294+.045*cos(b),r+.045*sin(b),z+(i%2?.033:-.033)),v(-.294+.494*cos(a),r+.494*sin(a),z),.0047,steel,5);
  }
  bend(g,Array.from({length:12},(_,k)=>v(-.294+.631*cos(.29+k*.222),r+.587*sin(.29+k*.222),z)),.032,paint,22);
  const p=.389*s;
  for(let k=0;k<3;k++)bend(g,[v(-.696,.687+.013*k,p),v(-.294,.582+.014*k,p),v(.136,.681+.015*k,p)],.012,iron,9);
  bend(g,[v(-.715,.766,p),v(-.322,.663,p),v(.073,.562,p),v(.632,.531,.347*s),v(1.256,.483,.316*s),v(1.828,.428,.294*s)],.027,paint,20,7);
  bar(g,v(1.624,.447,.304*s),v(1.84,.425,.294*s),.034,ochre,9);
  bar(g,v(1.59,.45,.306*s),v(1.635,.445,.304*s),.038,brass);
  bar(g,v(.535,.551,.349*s),v(.617,.021,.328*s),.025,coal);
  block(g,.613,.02,.328*s,.133,.04,.068,iron);
  bend(g,[v(-.589,1.15,p),v(-.136,1.042,p),v(.041,.965,p),v(.058,.737,p),v(.253,.575,p)],.028,paint,18);
  block(g,-.285,1.059,p,.432,.072,.079,oak).rotation.z=-.18;
  block(g,.083,.934,p,.08,.1,.093,coal);
  disk(g,v(.087,.953,p),v(.157,.953,p),.049,brass,10);
  disk(g,v(.157,.953,p),v(.161,.953,p),.04,lamp,10);
  for(const [x,y] of [[-.749,1.51],[-.625,1.804],[-.241,1.935],[.184,1.927]])
   bar(g,v(-.337,1.064,s*.414),v(x,y,s*.451),.012,bronze);
  disk(g,v(-.337,1.064,s*.421),v(-.337,1.064,s*.46),.046,brass,12)
 }
 block(g,-.322,.734,0,.717,.116,.795,paint);
 block(g,-.302,.825,0,.611,.127,.756,seat);
 for(const s of sides){
  bend(g,[v(-.577,.904,.346*s),v(-.246,.901,.366*s),v(.009,.896,.327*s),v(.018,.807,.279*s),v(.018,.802,.05*s)],.011,ochre,14);
  bar(g,v(-.616,.919,.376*s),v(-.729,1.371,.376*s),.018,paint);
  bar(g,v(.017,.737,.324*s),v(.181,.568,.332*s),.031,paint);
 }
 block(g,-.632,1.159,0,.116,.824,.78,paint).rotation.z=.152;
 block(g,-.553,1.138,0,.109,.641,.738,seat).rotation.z=.152;
 block(g,.259,.542,0,.378,.075,.738,paint);
 for(let i=-4;i<=4;i++)block(g,.251,.59,i*.074,.354,.023,.062,ochre);
 for(const i of [-2,-1,0,1,2])blob(g,v(-.485,1.162,i*.144),.018,.021,.02,warm,true);
 const fold=[[-.667,1.18],[-.774,1.462],[-.837,1.696],[-.697,1.869],[-.433,1.962],[-.114,1.983],[.236,1.903]];
 const fabric=(u,t)=>{
  const p=new T.CatmullRomCurve3(fold.map(([x,y])=>v(x,y,0))).getPoint(t);
  const side=2*u-1;
  p.y+=.079*(1-side*side)*sin(PI*t*.75)-.017*sin(7*PI*t)**2;
  p.z=side*(.418+.052*t);return p;
 };
 strip(g,16,22,(u,t)=>[fabric(u,t),new T.Color(canopy).multiplyScalar(1-.145*sin(t*PI*12))]);
 for(const s of [0,1]){
  bend(g,Array.from({length:13},(_,k)=>fabric(s,k/12)),.018,ochre,23);
  strip(g,15,1,(u,t)=>[fabric(s,.085+.889*u).lerp(v(-.334,1.065,.416*(2*s-1)),t*(.71-.52*u)),canopy]);
 }
 strip(g,16,1,(u,t)=>[fabric(u,1).add(v(0,-t*(.079+.021*sin(PI*u*6)**2),0)),t?burgundy:paint]);
 bend(g,Array.from({length:9},(_,k)=>fabric(k/8,1)),.017,brass,12)
}

export function buildRepublicTraffic(){
 const root=new T.Group();root.name='HubinTraffic';
 const bus=part(root,'RepublicBus'),cab=part(root,'Rickshaw');
 coach(bus);wheels(bus,false);wheels(bus,true);mudguards(bus);
 bonnet(bus);roof(bus);driver(bus);destination(bus);
 passenger(bus,-2.611,.476,0);
 passenger(bus,-1.876,-.476,1);
 passenger(bus,-1.135,.476,2);
 rickshaw(cab);return root
}
