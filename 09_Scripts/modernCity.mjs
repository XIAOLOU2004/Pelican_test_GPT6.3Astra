/**
 * 当代杭州 · 日月同辉。远景为压缩比例意象，非测绘，地标可单独放置。
 * 杭州国际会议中心椭圆裙房与球体 https://ori.hangzhou.com.cn/ornews/content/2011-04/27/content_3706829.htm
 * 大剧院曲面钛板屋盖与玻璃幕墙 https://hznews.hangzhou.com.cn/wenti/content/2014-11/21/content_5535291.htm
 * 双曲面与倒圆锥幕墙 https://pubs.cstam.org.cn/article/id/jem_sylx200401002
 */
import * as T from '../vendor/three.module.js';
import {v,tau,part,painter,put,limb,box,blob} from './shapes.mjs';
const {PI,sin,cos,abs,sqrt,atan2,pow,exp,min,max}=Math,C=x=>new T.Color(x),both=[-1,1];
const charcoal=0x21343a,slate=0x405963,steel=0x7899a0,silver=0xa6bfc2,shell=0xd5ded8,
 ivory=0xfff4d9,wheat=0xe7c692,oak=0xa56b40,honey=0xe9a450,cream=0xefdac0,
 deep=0x163d47,teal=0x397d7f,leaf=0x527548,pine=0x234f42,amber=0xffcf79;
const glass=new T.MeshStandardMaterial({color:0xffffff,metalness:.25,roughness:.26,side:T.DoubleSide});
const glow=new T.MeshStandardMaterial({color:0xffefbf,emissive:0xffc275,emissiveIntensity:.59});
const finish=p=>{const o=p.end();o.material=glass;return o};
const gauss=(u,w)=>exp(-(u*u)/(w*w));
const b=(g,c,x,y,z,w,h,d)=>box(g,v(x,y,z),w,h,d,c);
function partAt(g,x=0,y=0,z=0,angle=0){
 const q=new T.Group();g.add(q);q.position.set(x,y,z);q.rotation.y=angle;return q;
}
function rod(g,c,x,y,z,r,h,n=10,top=r){
 return put(g,new T.CylinderGeometry(top,r,h,n),c,v(x,y,z));
}

function frame(g,c,x,y,z,w,h,r,d=r){
 for(const s of both){
  b(g,c,x+s*w/2,y,z,r,h+r,d);b(g,c,x,y+s*h/2,z,w,r,d);
 }
}
function surface(g,name='Paint'){
 const p=painter(g,name);
 function poly(pts,c,z=0){
  const id=p.point(v(...pts[0],z),c);
  for(let i=1;i<pts.length;i++){
   p.point(v(...pts[i],z),c);
   if(i>1)p.I.push(id,id+i-1,id+i);
  }
 }
 function stroke(a,q,t,c,z=0){
  const [x,y]=a,[x1,y1]=q,L=Math.hypot(x1-x,y1-y);
  if(L<.0001)return;
  const u=(x1-x)*t*.5/L,w=(y1-y)*t*.5/L;
  poly([[x-w-u*.74,y+u-w*.74],[x+w-u*.74,y-u-w*.74],
        [x1+w+u*.74,y1-u+w*.74],[x1-w+u*.74,y1+u+w*.74]],c,z);
 }
 return {poly,stroke,end:p.end};
}

// 招牌均为网格笔画，随店面一同导出 GLB。

const water='1 2 3.4 3.7/1 6 3 7.3/1 14 3.5 10';
const words={
 湖:water+'/4 4.7 9.3 4.7/6.6 1 6.6 8/4.8 13.4 4.8 8 8.1 8 8.1 12.5 4.8 12.5/8.1 12.4 8.1 13.3/8.8 15 10 12.1 10.5 8.5 10.5 1.75 14.5 1.75 14.5 14.7 12.8 14.5/10.5 5.7 14.5 5.7/10.5 9.5 14.5 9.5',
 畔:'1.3 13.8 1.3 2.4 6.3 2.4 6.3 13.4/1.3 12.2 6.3 12.2/1.3 7.4 6.3 7.4/3.8 2.4 3.8 12.2/11 1 11 15/7.5 2.4 9 5.2/14.8 2.4 13 5.2/7.6 6.8 14.3 6.8/7.1 10.4 15 10.4',
 咖:'1.1 12.3 1.1 3.8 4.1 3.8 4.1 11.1 1.1 11.1/5.1 4.6 9.8 4.6 9.4 14.2 7.7 14.1/7 1.4 6.8 7 6.3 11 4.5 14.6/11.5 14 11.5 3.6 14.8 3.6 14.8 13.9/11.5 12.7 14.8 12.7',
 啡:'1.1 12.1 1.1 3.8 4.2 3.8 4.2 11 1.1 11/8.4 1 8.4 15/11.4 1 11.4 15/5.6 4.2 8.4 4.2/11.4 4.2 14.9 4.2/5.6 8 8.4 8/11.4 8 14.9 8/5.2 12.4 8.4 11.9/11.4 12 15.1 12'
};
function letters(g,text,x,y,z,size,step,color,shade,vertical=false){
 const p=surface(g,'ShopLettering');
 for(let j=0;j<text.length;j++){
  const ch=words[text[j]],a=(j-(text.length-1)/2)*step,m=size/16;
  const w=(ch.length>250?1.09:ch.length>158?1.28:1.48)*m;
  for(const path of ch.split('/')){
   const xy=path.split(' ').map(Number);
   for(const k of [1,0]){
    const pt=i=>[x+(vertical?0:a)+(xy[i]-8+.57*k)*m,y+(vertical?-a:0)+(8-xy[i+1]-.63*k)*m];
    for(let i=2;i<xy.length;i+=2)p.stroke(pt(i-2),pt(i),w*(k?1.34:1),k?shade:color,z-k*.018);
   }
  }
 }
 p.end();
}

// Curved surfaces use broad reflected bands with fine changes between panes.
function sun(g){
 const q=partAt(g,0,0,-11.8),p=painter(q,'GoldFacade');
 for(const [y,h,r,c] of [[.39,.78,1,slate],[1.67,2.02,.975,deep],[2.91,.537,1.005,wheat],[3.25,.178,.992,shell]]){
  const f=rod(q,c,0,y,0,15.9*r,h,52);f.scale.z=.716;
 }
 for(let j=0;j<65;j++){
  const a=tau*j/65;
  b(q,j%4===0?wheat:silver,15.52*sin(a),1.616,11.138*cos(a),.173,2.184,.153).rotation.y=a;
 }
 const pt=(u,t,d=0)=>{
  const a=tau*u,b=-.791+2.349*t,r=10.32+d;
  return v(r*sin(a)*cos(b),10.508+r*sin(b),r*cos(a)*cos(b));
 };
 const sep=17;
 for(let j=0;j<sep;j++){
  const lo=j/sep,hi=(j+1)/sep;
  p.grid(64,3,(u,t,i,l)=>{
   const f=lo+(hi-lo)*[0,.125,.332,1][l],pt0=pt(u,f);
   const x=pt0.x/10.32,y=(pt0.y-10.508)/10.32;
   const refl=gauss(x+.42-.19*y,.19)*gauss(y-.4,.778)+.4*gauss(y-.719,.15);
   const color=C(l===0?0x945523:l===1?0xffcf64:0xd88921).lerp(C(0xffd263),.304+.243*y+.098*sin(i*2.21+j));
   color.lerp(C(0xfff4be),min(.965,refl)).multiplyScalar(.71+.266*gauss(y-.218,.943)+.054*sin(i*4.399+j));
   return [pt0,color];
  });
  p.grid(64,1,(u,t)=>[pt(u,lo+.0047*t,.032),j<10?0x8e5524:0xffde93]);
 }
 for(let i=0;i<64;i++)p.grid(1,14,(u,t)=>[pt((i+.058*u)/64,t,.08),i%5?0xb87d30:0xffdf86]);
 finish(p);rod(q,wheat,0,20.821,0,.265,.037,12);
 for(let i=0;i<4;i++)b(q,i%2?slate:silver,0,.1+.21*i,11.114-.46*i,8.714-.426*i,.201,1.039);
}
function moon(g){
 const q=partAt(g,0,0,-11.89);
 const p=painter(q,'TitaniumAndGlass');
 for(const [h,r,c] of [[.2,1,steel],[.493,.986,shell],[.774,.966,silver]]){
  rod(q,c,0,h,0,19.348*r,.324,56).scale.z=.592;
 }
 // Two curved surfaces share their cut edge, leaving a silver crescent over the glass.
 const roof=(u,t)=>{
  const a=(u-.5)*PI,x=18.871*sin(a),l=cos(a),angle=t*PI;
  return v(x,.947+l*((12.46-.95*sin(a))*sin(angle)+4.857*(1-t)**2),l*(9.11*cos(angle)+1.875*(1-t)));
 };
 const pane=(u,t,d=0)=>{
  const a=(u-.5)*PI,l=cos(a);
  return v(18.871*sin(a)*(.763+.237*t),.947+l*(4.857*t),l*(6.841+t*4.144+d));
 };
 p.grid(40,17,(u,t,i,j)=>{
  const c=C(steel).lerp(C(0xeff5ec),.268+.532*sin(t*PI)+.134*sin(5.172*i));
  c.lerp(C(0xffdfa2),.754*gauss(u-.285,.111)*gauss(t-.224,.213));
  return [roof(u,t),c];
 });
 p.grid(48,9,(u,t,i,j)=>[pane(u,t),C(0x123742).lerp(C(0x95e0e5),.112+.57*t+.104*cos(3*i)).lerp(C(amber),.69*gauss(u-.403,.066)*t)]);
 for(let j=0;j<48;j++){
  const u=j/48;
  p.grid(1,3,(x,t)=>[pane(u+x*.002,t,.073),shell]);
  if(j%2===1)p.grid(1,18,(x,t)=>[roof(u+x*.0014,t).add(v(0,.031,0)),silver]);
 }
 for(let j=1;j<8;j++)p.grid(44,1,(u,t)=>[pane(u,(j+.076*t)/8,.054),j===7?ivory:steel]);
 for(const s of both){
  const a=s===1?1:0;
  p.grid(1,7,(u,t)=>[pane(a,t).add(v(0,.003,-.041*u)),silver]);
  for(let j=0;j<6;j++)b(q,slate,s*(15.22-.246*j),1.055+.287*j,1.702+.767*j,.172,1.037+j*.356,.227);
 }
 finish(p);
 const dome=painter(q,'SilverPearl');
 dome.grid(28,9,(u,t)=>{
  const a=tau*u,r=cos(PI*.497*t);
  return [v(6.149*sin(a)*r,4.28+6.21*sin(PI*.497*t),4.687+5.841*cos(a)*r),C(steel).lerp(C(ivory),.324+.48*t+.136*cos(a+.541))];
 });
 finish(dome);
 for(let i=0;i<5;i++)b(q,i%2?shell:silver,0,.09+i*.181,11.286-i*.373,13.192-i*.521,.184,.723);
}

function office(g,x,z,w,d,h,kind=0,n=18){
 const q=partAt(g,x,0,z-d*.5),p=painter(q,'MirroredCurtain');
 const colors=[0x20546b,0x478486,0x205069,0x406279,0x547786],dark=colors[kind%5];
 const chamfer=kind%2?.19:.074;
 // Eight-sided plan. High floors twist towards the river, brass and silver fins follow.
 const a=w*.5,bx=a*(1-chamfer*2),e=d*.5,ez=e*(1-chamfer*2);
 const corners=[[-bx,e],[bx,e],[a,ez],[a,-ez],[bx,-e],[-bx,-e],[-a,-ez],[-a,ez]];
 const warp=(i,u,t,r=0)=>{
  const [x,z]=corners[i%8],[x1,z1]=corners[(i+1)%8];
  const f=1+[0,-.107,-.182,0,-.048][kind]*t*t+(kind===1?.086*sin(PI*t):0)+r;
  const angle=kind===2?.259*t:0,px=(x+(x1-x)*u)*f,pz=(z+(z1-z)*u)*f;
  const ty=kind===1?-.063*t**4*(1-px/a):kind===4?-.045*t**2*(1+pz/e):0;
  return v(px*cos(angle)-pz*sin(angle),h*(t+ty),pz*cos(angle)+px*sin(angle));
 };
 for(let i=0;i<8;i++){
  const m=i%2?1:7;
  const front=i===0||i>=6;
  const color=(u,t)=>{
   const reflection=.23+.263*t+.099*sin(t*6.18+1.4*i)+.076*cos(13.1*t+7.45*u);
   const c=C(dark).lerp(C(0xb5e1e4),reflection);
   const gold=gauss(u-.76+.51*t-.118*kind,.076+.047*abs(sin(i+t*3)))*gauss(t-.787,.427);
   if(front)c.lerp(C(0xffdfa6),.763*gold);
   c.multiplyScalar((front?.9:.69)+.11*sin(i*5.38+t*13));
   return c;
  };
  p.grid(m,n,(u,t,j,k)=>[warp(i,u,t),color(u,t).multiplyScalar(.95+.116*cos(j*2.8+k*5.38))]);
  for(let j=0;j<n;j++){
   const l=j/n;
   p.grid(i%2?1:2,1,(u,t)=>[warp(i,u,l+t*.137/n,.008),kind===3?shell:color(u,l).multiplyScalar(kind===0?.477:.613)]);
  }
  for(let j=0;j<m;j++)p.grid(1,kind===2?6:3,(u,t)=>[warp(i,(j+.065*u)/m,t,.019),j===0||kind===2?shell:steel]);
  p.grid(1,1,(u,t)=>[warp(i,u,.989+t*.011,.014),kind===1?wheat:shell]);
  // Close over the rooftop so a high camera can see the building.
  const k=p.point(warp(i,0,1),silver);
  p.point(warp(i,1,1),shell);p.point(v(0,h*(kind===1?.938:kind===4?.955:1),0),slate);
  p.I.push(k,k+1,k+2);
 }
 finish(p);
 if(kind===0||kind===3){
  b(q,slate,0,h*.998,0,w*.68,h*.046,d*.593);
  b(q,shell,0,h*1.021,0,w*.702,h*.006,d*.617);
 }
 if(kind===2){
  for(const s of both){
   const edge=warp(0,.5+s*.5,1,.018);
   rod(q,shell,edge.x,h*1.027,edge.z,.062,h*.092,7);
  }
 }
}
function block(g){
 office(g,-15.28,-1.5,13.411,12.021,23.614,4,11);
 office(g,-2.631,-11.9,11.84,10.694,34.737,2,16);
 office(g,12.811,-4.5,15.538,13.41,26.438,3,12);
 office(g,-.336,0,16.594,10.27,9.372,0,4);
 b(g,shell,0,1.073,-10.42,44.5,2.146,20.737);
 b(g,slate,0,.918,-.013,44.42,1.527,.154);
 for(let i=-11;i<=11;i++)b(g,wheat,i*1.901,.954,.094,.169,1.896,.154);
}
function skyline(g){
 const s=part(g,'Sun');s.position.set(-19.313,.322,-.705);sun(s);
 const m=part(g,'Moon');m.position.set(19.724,.322,-.705);moon(m);
 const set=[
  [-54,-12,10.8,11,32,3],[-42,-22,11.924,11.712,49,1],[-27,-32,11.779,12.45,38,4],
  [-9,-36,11.871,9.858,29,3],[7,-30,11.95,12.611,24.891,0],[23,-32,12.164,12.583,51.015,2],
  [40,-25,13.67,12.458,42.857,3],[53.463,-16,11.443,13.57,32.556,1],
  [-48,-2,12.69,10,18.93,0],[48,-1.86,13.511,11.559,21.392,4]
 ];
 set.forEach(([x,z,w,d,h,k])=>office(g,x,z,w,d,h,k,Math.ceil(h*.462)));
 b(g,slate,0,.165,-22.983,119.977,.33,45.952);
 b(g,shell,0,.346,-.34,119.774,.089,.678);

 b(g,steel,0,.355,-11.723,6.84,.047,21.94);
 for(let j=0;j<4;j++)b(g,shell,0,.446,-3.621-j*4.126,7.181,.172,.882);
}
function glazing(g,w,h,count,rows,seed=0){
 const p=painter(g,'SkyAndSun');
 p.grid(count*2,rows*3,(u,t,i,j)=>{
  const light=.211+.379*gauss(t-.657,.315)+.123*t+.036*sin(i*1.658+j*.59);
  const col=C(0x112f38).lerp(C(0x84b5bf),light);
  const highlight=.622*gauss(u-.206-.185*t+.039*seed,.083)*gauss(t-.745,.351);
  col.lerp(C(0xffdaa1),highlight+.122*gauss(t-.196,.215));
  return [v((u-.5)*w,h*t,.029),col];
 });
 for(let i=0;i<count;i++){
  const x=w*(i/count-.5);
  for(let j=0;j<rows;j++){
   const y=h*j/rows;
   const bright=cos(i*2.433+j*4.311+seed);
   if(bright>.75)p.grid(1,1,(u,t)=>[v(x+(u*.976+.012)*w/count,y+(t*.316+.601)*h/rows,.034),t===1?wheat:0x867e62]);
   if(bright<-.833)p.grid(1,1,(u,t)=>[v(x+(.141+.073*u+.426*t)*w/count,y+(.135+.668*t)*h/rows,.038),0x98b9b8]);
  }
 }
 finish(p);
 for(let i=0;i<=count;i++)b(g,slate,(i/count-.5)*w,h*.5,.067,.084,h,.143);
 for(let j=0;j<=rows;j++)b(g,silver,0,h*j/rows+.073,.068,w,.146,.157);
}
function apartment(g){
 b(g,cream,0,16.087,-6.4,21.31,32.174,12.8);
 for(const s of both){
  const q=partAt(g,0,0,s>0?0:-12.8,s===1?0:PI);
  glazing(q,20.72,32.084,13,10,2);
  for(let i=0;i<10;i++){
   const y=i*3.211;
   for(const t of both){
    const x=t*6.373;
    b(q,shell,x,y+.127,.641,6.368,.254,1.44);
    b(q,steel,x,y+.626,1.306,6.181,.933,.104);
    b(q,slate,x,y+1.121,1.331,6.311,.082,.121);
    for(let j=-2;j<=2;j++)b(q,silver,x+1.291*j,y+.621,1.383,.047,1.039,.074);
    if(s>0&&(i+t)%3===0)b(q,pine,x+.47*t,y+1.117,1.021,1.724,.351,.421);
   }
   b(q,shell,0,y+.172,.21,21.68,.344,.628);
  }
  for(const x of [-10.104,-3.131,3.131,10.104])b(q,ivory,x,16.113,.57,.621,32.226,1.268);
  for(let j=-2;j<=2;j++)b(q,oak,j*.726,16.029,.224,.163,32.058,.275);
  const end=partAt(g,s*10.655,0,-6.4,s*PI/2);
  glazing(partAt(end,0,0,.017),5.722,32.107,4,10,1);
  for(const t of both)b(end,ivory,4.823*t,16.27,.132,.394,32.54,.426);
 }
 b(g,shell,0,32.411,-6.4,22.1,.456,15.528);
 b(g,steel,0,33.396,-6.4,10.721,1.804,7.653);
 b(g,ivory,0,34.46,-6.4,11.067,.324,8.121);
}
function commercial(g){
 office(g,.217,-3.198,19.63,13.433,20.273,1,6);
 for(let j=0;j<3;j++){
  const y=j*3.58;
  b(g,j%2?cream:shell,0,y+.183,-7.612,23.31,.366,15.871);
  glazing(partAt(g,0,y+.347,.012),22.88,3.224,13,1,j);
  for(const s of both){
   b(g,deep,s*11.32,y+1.872,-7.633,.226,3.129,15.171);
   for(let i=0;i<10;i++)b(g,silver,s*11.44,y+1.842,-i*1.594-.333,.207,3.21,.099);
  }
 }
 b(g,ivory,0,10.925,-7.612,23.31,.454,15.85);
 for(let i=-3;i<=3;i++)b(g,oak,i*3.677,5.461,.438,.222,10.922,.406);
 for(const x of [-8.942,1.745,5.342])for(let i=-3;i<=3;i++)b(g,wheat,x+.367*i,7.29,.253,.147,6.891,.363);
 b(g,charcoal,0,3.377,.972,11.731,.24,2.331);
 for(const s of both)rod(g,silver,s*5.167,1.656,1.786,.119,3.312);
}

function planter(g,x,y,z,w){
 const q=partAt(g,x,y,z);
 b(q,slate,0,.241,0,w,.482,.608);
 b(q,silver,0,.473,0,w+.05,.071,.677);
 b(q,pine,0,.552,0,w-.04,.084,.543);
 const p=painter(q,'Foliage');
 for(let i=0;i<w*16;i++){
  const a=i*2.39996,k=(i*1.718)%1,r=.243+.078*cos(i*7.18);
  const h=.338+.124*sin(i*.764),x=(k-.5)*(w-.188),z=.126*sin(3.655*i);
  p.grid(2,3,(u,t)=>{
   const stem=sin(t*PI*.42)*r,offset=(u-.5)*.192*sin(t*PI);
   return [v(x+stem*cos(a)-offset*sin(a),.53+h*t-.181*t**3+.046*sin(u*PI),z+stem*sin(a)+offset*cos(a)),C(pine).lerp(C(i%3?0x95aa54:0xcc9d4f),t*.865)];
  });
 }
 p.end();
}
function tables(g,x,z,umbrella){
 const q=partAt(g,x,0,z);
 rod(q,charcoal,0,.054,0,.277,.108,10);
 rod(q,slate,0,.412,0,.054,.747,8);
 rod(q,oak,0,.788,0,.502,.089,18);
 rod(q,cream,0,.84,0,.502,.021,18);
 for(const s of both){
  const chair=partAt(q,.917*s,0,.119,-s*1.381);
  rod(chair,oak,0,.475,0,.247,.067,10);
  for(const i of both)for(const j of both)limb(chair,v(.195*i,.005,.192*j),v(.147*i,.466,.136*j),.019,.021,charcoal,6);
  for(const i of both)limb(chair,v(.147*i,.458,-.136),v(.166*i,.89,-.248),.019,.022,charcoal,6);
  const back=painter(chair,'CurvedOak');
  back.grid(8,2,(u,t)=>[v(.247*sin((u-.5)*2.407),.637+.241*t+.044*sin(PI*u),-.024-.235*cos((u-.5)*2.407)-.043*t),t===1?wheat:oak]);
  back.end();
  rod(q,ivory,s*.247,.917,0,.058,.132,9,.077);
  rod(q,0x452a21,s*.247,.985,0,.064,.012,9);
  rod(q,cream,s*.247,.859,0,.111,.017,9);
 }
 if(umbrella){
  rod(q,oak,0,1.548,0,.034,2.845,8);
  const p=painter(q,'MarketUmbrella');
  for(let j=0;j<10;j++){
   const at=(u,t,dy=0)=>v(1.386*sin(tau*(u+j)/10)*t,2.895-.534*t-.045*sin(PI*u)*t+dy,1.166*cos(tau*(u+j)/10)*t);
   p.grid(3,2,(u,t)=>[at(u,.011+.989*t),j%2?0xeed6a0:0xffedc6]);
   p.grid(3,1,(u,t)=>[at(u,1,-.136*t),j%2?wheat:cream]);
   limb(q,at(0,0,-.033),at(0,1,-.033),.023,.018,oak,5);
  }
  p.end();
 }
}
function icon(g,x,y,z,c){
 const q=partAt(g,x,y,z),p=surface(q);
 p.poly([[-.304,.126],[-.263,-.134],[-.173,-.254],[.087,-.254],[.186,-.134],[.223,.126]],c);
 for(let i=0;i<9;i++){
  const a=t=>[.208+.13*sin(t*PI),.114*cos(t*PI)];
  p.stroke(a(i/9),a((i+1)/9),.046,c);
 }
 p.stroke([-.316,-.322],[.256,-.322],.035,c);
 for(let j=-1;j<=1;j++)for(let i=0;i<4;i++){
  const a=k=>[-.051+.107*j+.031*cos(k*1.172+j),.226+k*.046];
  p.stroke(a(i),a(i+1),.031,c);
 }
 p.end();
}
function cafe(g){
 b(g,slate,0,7.737,-7.142,24.619,15.474,10.673);
 b(g,charcoal,0,.084,-1.253,24.577,.168,2.749);
 // The ground floor is genuinely recessed under the gallery, with independent furniture.
 glazing(partAt(g,0,.083,-2.804),24.432,3.667,14,1,6);
 for(const s of both){
  b(g,cream,s*12.089,1.973,-1.476,.421,3.946,3.128);
  b(g,charcoal,s*7.016,.513,-1.028,7.571,1.026,.788);
  b(g,oak,s*7.016,1.064,-1.028,7.655,.097,.859);
  for(let j=0;j<14;j++)b(g,oak,s*(3.56+.527*j),.562,-.611,.197,.991,.113);
  for(const i of [-1,0,1]){
   const x=s*7.016+i*2.151;
   rod(g,charcoal,x,3.041,-.931,.016,1.721,6);
   rod(g,oak,x,2.176,-.931,.298,.253,12,.061);
   rod(g,glow,x,2.033,-.931,.231,.046,12);
   for(let j=-1;j<=1;j++){
    rod(g,j?teal:cream,x+.24*j,1.303,-.92,.085,.375,8);
    rod(g,wheat,x+.24*j,1.511,-.92,.083,.057,8);
   }
  }
  const enter=partAt(g,s*1.324,0,0,s*.074);
  frame(enter,charcoal,-s*.65,1.552,.028,1.268,3.017,.086);
  b(enter,wheat,-s*1.118,1.477,.099,.046,.914,.076);
  b(enter,wheat,-s*.644,1.127,.053,1.242,.031,.033);
  for(let j=0;j<=6;j++)b(g,charcoal,s*(1.312+j*1.777),1.912,.127,.118,3.824,.248);
  b(g,steel,s*7.033,.15,.133,10.537,.298,.271);
  b(g,slate,s*7.033,3.144,.117,10.537,.094,.223);
  for(let j=0;j<11;j++)b(g,wheat,s*(9.242+j*.29),1.878,.318,.081,3.756,.183);
  planter(g,s*10.665,0,1.123,2.804);
  tables(g,s*6.937,1.557,true);
  tables(g,s*3.417,1.628,false);
 }
 b(g,deep,0,4.148,-.894,24.613,1.249,3.872);
 b(g,oak,0,3.562,.532,24.774,.133,1.711);
 b(g,glow,0,3.619,1.403,24.762,.035,.054);
 for(const s of both){
  for(let i=0;i<32;i++)b(g,oak,s*(4.19+i*.252),4.121,1.042,.139,.91,.061);
  b(g,wheat,s*8.144,4.143,1.106,7.975,.035,.053);
 }
 letters(g,'湖畔咖啡',.606,4.143,1.138,.841,1.319,ivory,charcoal);
 icon(g,-2.837,4.104,1.161,amber);
 // Upper floors are set back behind wrapped bands, planters, fins and railings.
 for(let j=0;j<3;j++){
  const y=4.883+3.491*j,z=-.51-j*.625;
  b(g,shell,0,y,-5.668,24.894,.337,13.737-j*.317);
  b(g,cream,0,y+.134,-5.684,24.972,.146,13.802-j*.308);
  glazing(partAt(g,0,y+.215,z),24.176,3.209,15,1,3+j);
  for(const s of both){
   const end=partAt(g,s*12.01,y+.206,(z-12.367)*.5,s*PI/2);
   glazing(end,12.367+z,3.213,8,1,3+j);
   planter(g,s*(j===1?3.59:9.135),y+.209,.604-.146*j,3.51);
  }
  b(g,charcoal,0,y+1.237,1.044-.151*j,24.651,.075,.074);
  for(let i=-11;i<=11;i++)b(g,steel,i*1.104,y+.724,1.044-.151*j,.047,1.073,.047);
  for(let i=-3;i<=3;i++)b(g,ivory,3.956*i,y+1.844,z+.183,.243,3.371,.638);
  for(let i=-5;i<=5;i++)b(g,oak,(j===1?-5.907:5.907)+i*.338,y+1.843,z+.348,.147,3.364,.201);
 }
 b(g,shell,0,15.527,-5.741,25,.326,13.615);
 b(g,ivory,0,15.781,-5.741,24.884,.192,13.524);
}
export function buildModernCity(){
 const root=new T.Group();root.name='ModernCity';
 skyline(part(root,'Skyline'));
 block(part(root,'CityBlock'));
 office(part(root,'Tower'),0,-.59,15.511,13.659,50.215,2,19);
 apartment(part(root,'Apartment'));
 commercial(part(root,'Commercial'));
 cafe(part(root,'Cafe'));
 return root;
}
