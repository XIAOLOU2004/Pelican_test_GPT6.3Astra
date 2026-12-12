/** Early 1990s Hangzhou saloon taxi. Original unbranded teal livery.
 * https://hznews.hangzhou.com.cn/chengshi/content/2018-04/26/content_6857011_0.htm
 * X forward, +Z right. Axles at x=±1.275. Roll about Z by -distance/.307.
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,box,blob,limb,painter,tau,Y} from './shapes.mjs';
const {sin,cos,abs,PI,sqrt,max,min}=Math,sides=[-1,1],Z=v(0,0,1);
const teal=0x06715f,deep=0x154c44,green=0x188575,gold=0xe5c588,ivory=0xffedbd,
  coal=0x1c272b,ink=0x10191d,iron=0x38454a,tire=0x22252a,claret=0x901825;
const glass=new T.MeshStandardMaterial({color:0x437781,transparent:true,opacity:.31,roughness:.23,side:T.DoubleSide});
const metal=new T.MeshStandardMaterial({color:0xc3cccc,metalness:.53,roughness:.35});
const glow=(color,emissive)=>new T.MeshStandardMaterial({color,emissive,emissiveIntensity:.31,roughness:.3});
const lamp=glow(0xffedc9,0xffefc1),amber=glow(0xf88d20,0xff8025),red=glow(0xc62226,0xd31211),signlight=glow(0xffd35b,0xffd14f);
const rod=(g,a,b,r,c,n=6,r2=r)=>limb(g,a,b,r,r2,c,n);
const block=(g,x,y,z,a,b,c,m)=>box(g,v(x,y,z),a,b,c,m);
function disk(g,a,b,r,c,n=12,r2=r){
 const d=b.clone().sub(a);
 const o=put(g,new T.CylinderGeometry(r2,r,d.length(),n),c,a.clone().lerp(b,.5));
 o.quaternion.setFromUnitVectors(Y,d.normalize());return o
}
function ring(g,p,r,d,c,n=20,k=5,axis=Z){
 const o=put(g,new T.TorusGeometry(r,d,k,n),c,p);
 o.quaternion.setFromUnitVectors(Z,axis);return o
}
function grid(g,n,h,fn,rev=false,m){
 const p=painter(g,'Surface');p.grid(n,h,fn,rev);const o=p.end();if(m)o.material=m;return o
}
function wheel(g,f,s){
 const w=part(g,'Taxi'+(f>0?'F':'R')+(s>0?'R':'L'));
 w.position.set(f*1.275,.307,s*.712);
 const p=(z,r=0,a=0)=>v(r*cos(a),r*sin(a),s*z);
 const section=[[.171,-.076],[.222,-.092],[.273,-.089],[.298,-.071],[.307,-.046],
  [.307,.046],[.298,.071],[.273,.089],[.222,.092],[.171,.076]];
 grid(w,40,section.length-1,(u,t,i,j)=>[p(section[j][1],section[j][0],u*tau),j===4||j===5?ink:tire],s<0);
 disk(w,p(-.079),p(.082),.184,iron,28);
 ring(w,p(.088),.248,.004,iron,32,4);
 ring(w,p(.084),.181,.011,metal,28,6);
 disk(w,p(.079),p(.091),.163,metal,24,.157);
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  const hole=blob(w,p(.092,.134,a),.016,.026,.005,ink,true);hole.rotation.z=a;
 }
 disk(w,p(.09),p(.112),.108,metal,24,.081);
 ring(w,p(.112),.079,.004,iron,24,4);
 disk(w,p(.112),p(.12),.041,coal,16);
 disk(w,p(.119),p(.122),.018,metal,12);
 for(let i=0;i<4;i++)disk(w,p(.109,.06,i*PI/2),p(.119,.06,i*PI/2),.011,iron,6);
}
const shoulder=x=>.887-.024*x-.051*max(0,x-1.037)-.037*max(0,-x-1.794);
const width=x=>.852-.041*max(0,abs(x)-1.725)-.573*max(0,abs(x)-2.125);
const arch=x=>abs(abs(x)-1.275)<.36?.309+sqrt(.36**2-(abs(x)-1.275)**2):.216;
const side=(x,y,s,d=0)=>v(x,y,s*(width(x)+d-.051*max(0,.412-y)/.196-.051*max(0,y-.676)/.221));
function body(g){
 const paint=new T.MeshStandardMaterial({vertexColors:true,metalness:.23,roughness:.37,side:T.DoubleSide});
 for(const [a,b] of [[-2.211,-1.494],[.904,2.211]])grid(g,24,12,(u,t)=>{
  const x=a+(b-a)*u,z=2*t-1;
  return [v(x,shoulder(x)+.036*(1-z*z),side(x,shoulder(x),z).z),teal]
 },true,paint);
 block(g,-1.242,.851,0,.559,.129,1.55,iron);
 block(g,.828,.829,0,.255,.09,1.545,iron);
 block(g,0,.274,0,4.364,.213,1.123,ink);
 for(const s of sides){
  const stations=[-2.21,-2.125,-1.73,-1.637,-1.635];
  for(const f of sides){
   if(f>0)stations.push(-.713,.713,.913,.915);
   for(let i=0;i<=26;i++)stations.push(1.275*f-.359999*cos(PI*i/26));
   if(f<0)stations.push(-.915,-.913)
  }
  stations.push(1.635,1.637,1.73,2.125,2.21);
  const sts=stations.sort((a,b)=>a-b);
  const layers=[0,.162,.338,.693,.889,1];
  const panel=grid(g,sts.length-1,5,(u,t,i,j)=>{
   const x=sts[i],y=arch(x)+(shoulder(x)-arch(x))*layers[j];
   return [side(x,y,s),[deep,teal,teal,teal,green,teal][j]]
  },s<0);
  panel.material=paint;
  for(const f of sides){
   const pt=(u,d,z)=>{
    const a=PI*(1-u),x=1.275*f+d*cos(a);
    return side(x,.309+d*sin(a),s,z)
   };
   grid(g,30,3,(a,t,i,j)=>[pt(a,[.344,.352,.369,.388][j],[-.014,.018,.022,0][j]),[ink,deep,green,teal][j]],s<0);
   grid(g,30,1,(a,t)=>[pt(a,.344,-.309*t),ink]);
   block(g,1.275*f,.419,.553*s,.83,.479,.137,ink);
   for(const k of sides)block(g,1.275*f+.36*k,.261,.797*s,.019,.103,.093,deep);
  }
  // Paint and chrome follow the waist around the wheel openings.
  for(const [a,b,c,d] of [[.029,.055,coal,.009],[.058,.068,metal,.01],[.076,.129,ivory,.013],[.138,.151,gold,.012]]){
   grid(g,62,1,(u,t)=>{
    const x=-2.206+4.412*u,y=shoulder(x)-a-(b-a)*t;
    return [side(x,y,s,d),c===metal?0xd3dfdc:c]
   },s>0);
  }
  for(const [x,w] of [[0,1.864],[-1.913,.471],[1.913,.471]]){
   block(g,x,.418,.853*s,w,.065,.026,coal);
   block(g,x,.439,.868*s,w,.012,.011,metal)
  }
  block(g,0,.237,.811*s,1.842,.051,.073,deep);
  for(const [x,dx,y] of [[-.175,.034,.245],[.829,.011,.245],[-1.124,.215,.64]]){
   grid(g,1,9,(u,t)=>{
    const X=x+.009*u+t*dx;
    return [side(X,(1-t)*shoulder(x)+t*y,s,.018),ink]
   })
  }
  for(const x of [-.946,-.029]){
   const y=shoulder(x)-.173;
   block(g,x,y,.854*s,.168,.043,.026,ink);
   block(g,x-.01,y+.006,.875*s,.129,.019,.019,metal);
   disk(g,v(x+.097,y,.842*s),v(x+.097,y,.861*s),.012,metal,8)
  }
  // Small fleet roundel with a lake wave, no company trademark.
  const z=.858*s;
  disk(g,v(.365,.578,.84*s),v(.365,.578,z),.103,ivory,20);
  for(let j=-1;j<=1;j++)for(let i=0;i<6;i++){
   const p=k=>v(.302+.021*k,.578+.023*j+.009*sin(k),z+.004*s);
   rod(g,p(i),p(i+1),.006,deep,4)
  }
  block(g,1.787,.625,.856*s,.107,.045,.026,amber);
  block(g,-2.094,.658,.838*s,.155,.147,.029,red);
 }
}
function trim(g){
 for(const f of sides){
  const nose=f===1;
  block(g,2.184*f,.537,0,.071,.421,1.579,teal);
  block(g,2.176*f,nose?.713:.793,0,.073,nose?.129:.251,1.505,teal);
  block(g,2.206*f,.373,0,.165,.162,1.693,coal);
  block(g,2.29*f,.402,0,.012,.018,1.646,metal);
  block(g,2.177*f,.252,0,.109,.102,1.529,deep);
  block(g,2.304*f,nose?.356:.642,0,.021,.142,.446,0x17467d);
  block(g,2.317*f,nose?.356:.642,0,.008,.115,.412,0x214c85);
  for(const s of sides){
   block(g,1.982*f,.373,.837*s,.532,.161,.046,coal);
   block(g,1.985*f,.402,.861*s,.526,.016,.009,metal);
   block(g,2.222*f,.585,.558*s,.046,.223,.465,ink);
   if(nose){
    block(g,2.249,.588,.528*s,.034,.166,.326,lamp);
    block(g,2.246,.588,.741*s,.039,.17,.092,amber);
    for(let j=0;j<7;j++)block(g,2.268,.59,s*(.393+.045*j),.008,.152,.005,ivory);
    block(g,2.292,.355,s*.597,.021,.069,.176,amber);
    block(g,2.231,.255,s*.546,.027,.069,.171,lamp);
   }else{
    block(g,-2.246,.619,.56*s,.049,.218,.463,claret);
    block(g,-2.273,.578,.557*s,.014,.091,.445,red);
    block(g,-2.273,.679,.709*s,.014,.072,.146,amber);
    block(g,-2.273,.679,.393*s,.014,.072,.109,lamp);
    block(g,-2.273,.679,.549*s,.014,.072,.179,red);
    block(g,-2.226,.814,s*.467,.009,.03,.143,metal);
   }
  }
 }
 block(g,2.225,.582,0,.041,.214,.7,ink);
 for(let i=0;i<6;i++)block(g,2.247,.495+i*.033,0,.014,.011,.676,iron);
 ring(g,v(2.264,.588,0),.061,.008,metal,20,5,v(1,0,0));
 block(g,2.268,.588,0,.023,.017,.082,metal);
 block(g,-2.244,.638,0,.084,.259,.636,iron);
 block(g,-2.207,.902,0,.057,.031,1.463,deep);
 disk(g,v(-2.164,.206,.49),v(-2.296,.179,.49),.041,iron);
}
function cabin(g){
 const along=(x,t,s)=>v(x,(1-t)*shoulder(x)+t*1.392,s*(.793-.171*t+.011*sin(PI*t)));
 const back=t=>-1.506+.632*t,front=t=>.938-.672*t;
 for(const s of sides){
  grid(g,12,4,(u,t)=>[along(back(t)+(front(t)-back(t))*u,t,s),ivory],s<0,glass);
  for(const [a,b,c] of [[-.03,.069,teal],[.068,.085,ink],[.934,.976,ink],[.976,1,teal]]){
   grid(g,20,1,(u,j)=>{
    const t=a+(b-a)*j;
    return [along(back(t)+(front(t)-back(t))*u,t,s*1.011),c]
   })
  }
  for(const [x,dx,w,c] of [[-1.502,.632,.127,teal],[-1.367,.609,.022,ink],
    [-1.064,.397,.025,coal],[-.231,.016,.111,coal],[-.197,.015,.034,teal],
    [.841,-.669,.026,ink],[.866,-.674,.083,teal]]){
   grid(g,1,4,(u,t)=>[along(x+dx*t+u*w,t,s*(c===teal?1.019:1.013)),c])
  }
  const face=s>0?front:back;
  const screen=(u,t)=>along(face(t)+s*.036*(1-u*u),t,u);
  grid(g,14,4,(u,t)=>[screen(2*u-1,t),ivory],false,glass);
  for(const t of [0,.961])grid(g,14,1,(u,a)=>[screen(2*u-1,t+a*.044),ink]);
  for(const k of sides)rod(g,screen(k,0),screen(k,1),.038,teal,7);
  for(let i=0;i<2;i++){
   const x=s>0?1.002+i*1.135:-1.554-i*.569;
   rod(g,v(x,shoulder(x)+.019,.632*s),v(x,shoulder(x)+.019,-.632*s),.006,deep,5)
  }
  rod(g,v(.719,.934,.77*s),v(.697,.984,.895*s),.028,ink,7);
  const mirror=block(g,.686,1.015,.898*s,.093,.094,.176,coal);mirror.rotation.y=.136*s;
  block(g,.639,1.017,.904*s,.009,.071,.143,metal).rotation.y=.136*s;
  const a=v(.875,.957,s*.325),b=v(.825,1.004,s*.325+.243);
  rod(g,a,b,.009,ink);rod(g,b.clone().add(v(0,0,-.234)),b.clone().add(v(0,0,.171)),.012,coal)
 }
 grid(g,18,14,(u,t)=>{
  const z=2*t-1;
  return [v(-.926+1.231*u,1.382+.069*(1-z*z)+.019*sin(PI*u),.656*z),teal]
 },true);
 block(g,-.312,1.384,0,1.221,.037,1.295,teal);
 for(const s of sides)rod(g,v(-.915,1.39,.646*s),v(.292,1.39,.646*s),.014,metal,6);
}

function roofSign(g){
 const x=-.184;
 block(g,x,1.475,0,.398,.043,.615,coal);
 block(g,x,1.563,0,.358,.158,.564,signlight);
 block(g,x,1.647,0,.339,.016,.538,ivory);
 const strokes=[
  [[0,1,1,1],[.5,0,.5,1]],[[0,0,.5,1],[.5,1,1,0],[.18,.375,.82,.375]],
  [[0,0,1,1],[0,1,1,0]],[[0,1,1,1],[.5,0,.5,1],[0,0,1,0]]
 ];
 for(const s of sides)for(const front of [true,false]){
  const pos=(i,a,b)=>{
   const u=i-1.5+.71*(a-.5),y=1.514+.097*b;
   return front?v(x+.182*s,y,-.103*u*s):v(x+.077*u*s,y,.286*s)
  };
  strokes.forEach((letter,i)=>letter.forEach(([a,b,c,d])=>disk(g,pos(i,a,b),pos(i,c,d),.009,ink,6)))
 }
}
function driver(g){
 const skin=0xd89666,hair=0x241c1b,shirt=0xe6e2c9,chair=0x494941;
 block(g,-.431,.716,0,2.26,.253,1.429,chair);
 for(const s of sides){
  for(const x of [-.862,.067]){
   const z=s*.368;
   block(g,x-.192,.856,z,.089,.441,.516,chair).rotation.z=.188;
   block(g,x-.236,1.129,z,.111,.155,.314,chair);
   block(g,x-.223,1.035,z,.128,.082,.499,0xc6bb99)
  }
 }
 block(g,.66,.847,0,.251,.144,1.461,iron);
 block(g,.55,.907,-.374,.162,.099,.377,coal);
 const z=-.368;
 const rows=[[.673,0,.148,.173],[.839,0,.114,.166],[.916,.014,.117,.205],
  [.968,.024,.111,.189],[1.018,.04,.071,.074]];
 grid(g,12,4,(u,t,i,j)=>{
  const [y,x,a,b]=rows[j];return [v(x+a*cos(tau*u),y,z+b*sin(tau*u)),shirt]
 },true);
 disk(g,v(.039,.99,z),v(.061,1.103,z),.053,skin);
 blob(g,v(.07,1.158,z),.114,.146,.101,skin);
 blob(g,v(.024,1.195,z),.101,.134,.104,hair);
 blob(g,v(.084,1.256,z),.102,.071,.099,hair);
 blob(g,v(.179,1.143,z),.024,.029,.017,skin);
 blob(g,v(.167,1.106,z),.007,.004,.028,claret,true);
 const p=v(.399,.921,z),axis=v(.798,-.602,0);
 ring(g,p,.159,.016,coal,20,6,axis);
 rod(g,p,v(.56,.8,z),.032,coal,8);
 for(const s of sides){
  blob(g,v(.169,1.174,z+.043*s),.008,.007,.011,ink,true);
  blob(g,v(.054,1.145,z+.094*s),.023,.031,.014,skin);
  const a=v(.021,.921,z+.173*s),b=v(.173,.798,z+.221*s),c=v(.398,.918,z+.16*s);
  blob(g,a,.071,.074,.069,shirt);
  rod(g,a,b,.073,shirt,8,.058);
  blob(g,b,.055,.053,.048,skin,true);
  rod(g,b,c,.048,skin,8,.036);
  blob(g,c,.051,.052,.043,skin);
  rod(g,p,c,.018,coal);
  block(g,.11,.985,z+s*.059,.049,.083,.069,ivory).rotation.x=-s*.74;
 }
 rod(g,v(.276,1.375,0),v(.334,1.342,0),.012,coal);
 block(g,.333,1.335,0,.033,.044,.168,coal)
}
export function buildReformTaxi(){
 const root=new T.Group();root.name='LakeTraffic';
 const car=part(root,'LakeTaxi');
 body(car);trim(car);cabin(car);driver(car);roofSign(car);
 for(const f of sides)for(const s of sides)wheel(car,f,s);
 return root
}
