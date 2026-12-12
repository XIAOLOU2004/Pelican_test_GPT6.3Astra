/**
 * 元 · 杭州湖岸市集，商楼和织物图样是艺术设计。
 * 丝织背景见《浙江省丝绸志》与中国丝绸博物馆所述织金锦。
 * 江南元代木构取意于延福寺铺作，仅借鉴梁枋、拱昂的层次。
 * https://www.zhongguoguoqing.cn/zsgq/xfz/201905/t20190529_5037736.shtml
 * https://chinasilkmuseum.com/zggd/info_21.aspx?itemid=2506
 * https://z.hangzhou.com.cn/2019/whhzrycr/content/content_7318314.html
 */
import * as T from '../vendor/three.module.js';
import {v,tau,part,box,put,limb,painter} from './shapes.mjs';
const {sin,cos,abs,min,max,pow,PI}=Math,C=x=>new T.Color(x);
const tan=0xebcd99,dark=0x3c251d,beam=0x73381e,oak=0x935029,honey=0xc78a46,
 umber=0x63211a,rose=0xa42036,red=0xbf442a,sky=0x32898d,sea=0x185556,
 blue=0x24395e,lapis=0x1d3451,ochre=0xd08924,gold=0xf9c763,cream=0xffe9b1,
 grey=0x858475,slate=0x28383b,black=0x1b292c,steel=0x486061;
const silks=[0x1e566d,0xad293b,0x27827c,0xe29a2e,0x752f49,0x305889,0xc84f2a,0x3e7151];
function group(g,x=0,y=0,z=0,rot=0){
 const q=new T.Group();g.add(q);q.position.set(x,y,z);q.rotation.y=rot;return q;
}
const block=(g,c,x,y,z,w,h,d)=>box(g,v(x,y,z),w,h,d,c);
function bar(g,c,a,b,w,d=w){
 const m=box(g,a.clone().lerp(b,.5),w,d,a.distanceTo(b)+.005,c);
 m.quaternion.setFromUnitVectors(v(0,0,1),b.clone().sub(a).normalize());return m;
}
function rod(g,c,x,y,z,r,h,n=10,top=r){
 return put(g,new T.CylinderGeometry(top,r,h,n),c,v(x,y,z));
}
function disc(g,c,x,y,z,r,depth,n=24){
 const a=rod(g,c,x,y,z,r,depth,n);a.rotation.x=PI*.5;return a;
}
function lattice(g,x,y,z,w,h,paper=tan){
 block(g,paper,x,y,z,w,h,.08);
 for(const k of [-1,1]){
  block(g,beam,x+k*w*.5,y,z+.062,.084,h+.089,.106);
  block(g,beam,x,y+k*h*.5,z+.064,w,.085,.106);
  block(g,oak,x,y+k*h*.303,z+.063,w,.044,.086);
 }
 const n=Math.ceil(w/.184);
 for(let j=1;j<n;j++)block(g,dark,x+(j/n-.5)*w,y,z+.055,.032,h,.051);
}
function column(g,x,z,h,hue){
 rod(g,grey,x,.14,z,.174,.28,10,.141);
 rod(g,hue,x,(h+.21)*.5,z,.128,h-.21,12,.115);
 rod(g,dark,x,.3,z,.146,.075,10);
 rod(g,honey,x,.36,z,.137,.038,10);
 rod(g,umber,x,h-.17,z,.142,.241,10);
 rod(g,gold,x,h-.286,z,.145,.038,10);
}
function bracket(g,x,y,z,s,hue){
 const q=group(g,x,y,z);q.scale.setScalar(s);
 block(q,beam,0,.025,0,.312,.157,.332);
 block(q,hue,0,.132,0,.435,.095,.409);
 for(let j=0;j<3;j++){
  const t=j*.202,dy=.213+t,dz=.075+.23*j,w=.262+.098*j;
  block(q,j%2?sky:hue,0,dy,dz,w*2,.098,.166);
  block(q,oak,0,dy+.03,dz-.067,.121,.125,.591).rotation.x=.224;
  for(const sign of [-1,1]){
   block(q,hue,sign*w,dy+.055,dz,.186,.11,.175).rotation.z=.456*sign;
   block(q,honey,sign*(w+.047),dy+.132,dz,.102,.068,.122);
   block(q,hue,sign*(w+.047),dy+.183,dz,.174,.062,.172);
  }
 }
}
// Four hip lines share a common rise, so ridge tiles meet at a continuous seam.
function roof(g,w,d,cz,low,rise,ridge,lift){
 const p=painter(g,'InkRoof');
 for(let j=0;j<4;j++){
  const side=j%2,angle=PI*.5*j,m=cos(angle),n=sin(angle);
  const outer=side?d:w,inner=side?0:ridge,run=side?w-ridge:d;
  const pos=(x,t,y=0)=>{
   const z=(side?w:d)-t*run;
   const bump=max(0,(abs(x)-inner)/(outer-inner))**3*(1-t)**3;
   return v(x*m+z*n,low+rise*t*(.674+.326*t)+lift*bump+y,cz+z*m-x*n);
  };
  for(const back of [false,true])p.grid(14,5,(u,t)=>{
   const a=(2*u-1)*(outer+(inner-outer)*t);
   return [pos(a,t,back?-.119:0),back?dark:slate];
  },back);
  const no=Math.ceil(outer*2/.178);
  for(let i=0;i<no;i++){
   const x=((i+.5)*2/no-1)*outer,stop=min(1,(outer-abs(x))/(outer-inner));
   p.grid(3,Math.max(1,Math.ceil(6*stop)),(a,t,k)=>{
    const c=C([0x465a5b,0x4e6162,0x394c4d,0x364749][i%4]).multiplyScalar(.8+.27*sin(t*PI));
    return [pos(x+[-.053,-.028,.028,.053][k],t*stop,[-.011,.034,.034,-.011][k]),c];
   });
   if(j===0){
    const a=pos(x,0,-.012);
    disc(g,steel,a.x,a.y,a.z+.045,.054,.078,7);
    if(i%2===0)block(g,honey,a.x,a.y-.157,a.z-.064,.085,.082,.149);
   }
  }
  for(let i=0;i<12;i++){
   const x=outer*(i/6-1);
   bar(g,beam,pos(x,0,-.098),pos(x+outer/6,0,-.098),.135,.145);
   bar(g,black,pos(x,0,-.018),pos(x+outer/6,0,-.018),.136,.061);
  }
  for(let i=0;i<7;i++){
   const h=(k,y)=>pos(outer+(inner-outer)*k/7,k/7,y);
   bar(g,black,h(i,.036),h(i+1,.036),.228,.132);
   bar(g,steel,h(i,.119),h(i+1,.119),.125,.073);
  }
 }
 p.end();
 block(g,black,0,low+rise+.023,cz,2*ridge+.243,.202,.266);
 block(g,steel,0,low+rise+.148,cz,2*ridge+.3,.066,.292);
 for(const s of [-1,1]){
  const y=low+rise;
  bar(g,slate,v(s*ridge,y+.111,cz),v(s*(ridge+.239),y+.317,cz),.19,.139);
  rod(g,steel,s*(ridge+.223),y+.358,cz,.096,.18,9,.025);
 }
}
function walls(g,w,d,h,two){
 block(g,tan,0,h*.5,-d,2*w,h,.155);
 block(g,0x51301e,0,h*.5,-d+.16,2*w-.2,h-.104,.138);
 block(g,0x9e7650,0,.049,-d*.5+.19,2*w,.098,d+.56);
 for(const s of [-1,1]){
  const q=group(g,s*w,0,0,s*PI/2);
  block(q,0xe5c18f,s*d*.5,h*.5,0,d,h,.169);
  for(const y of two?[.244,.452,2.53,2.796,h-.168]:[.242,.477,h-.189])
   block(q,beam,s*d*.5,y,.091,d+.09,.113,.115);
  for(const k of [0,.5,1])block(q,beam,s*(.076+(d-.152)*k),h*.5,.069,.145,h,.188);
  for(const t of [.264,.736]){
   lattice(q,s*d*t,1.636,.138,1.299,1.302);
   if(two)lattice(q,s*d*t,3.587,.138,1.137,1.058);
  }
 }
}

// A four- or eight-pointed woven medallion on a curved textile.
function motif(p,xy,x,y,r,n,c,inner,elong=1){
 const origin=p.point(xy(x,y,.017),inner),start=origin+1;
 for(let j=0;j<n*2;j++){
  const a=j*PI/n,t=j%2 ? .579 : 1;
  p.point(xy(x+r*t*sin(a),y+r*elong*t*cos(a),.017),c);
  p.I.push(origin,start+j,start+(j+1)%(n*2));
 }
 const mid=p.point(xy(x,y,.026),c);
 for(let j=0;j<8;j++){
  const a=PI*j/4,t=j%2 ? .166 : .396;
  p.point(xy(x+r*t*sin(a),y+r*elong*t*cos(a),.026),inner);
  p.I.push(mid,mid+1+j,mid+1+(j+1)%8);
 }
}
// Six rounded petals around a gilt heart on the figured silks, separate
// from the angular medallions on the piled rugs.
function rosette(p,xy,x,y,r,c,inner){
 const k=p.point(xy(x,y,.026),inner);
 for(let i=0;i<36;i++){
  const a=tau*i/36,d=r*(.77+.23*cos(6*a));
  p.point(xy(x+d*sin(a),y+.45*d*cos(a),.026),c);
  p.I.push(k,k+1+i,k+1+(i+1)%36);
 }
 motif(p,xy,x,y,r*.603,6,inner,c,.445);
}
function frame(p,xy,x,y,rx,ry,c,layer){
 const d=[[0,1],[.26,.71],[.26,.503],[.637,.503],[.637,.279],[1,0]];
 const points=[];
 for(let j=0;j<4;j++){
  const sign=j<2?1:-1;
  for(let k=0;k<5;k++){
   const [x0,y0]=d[j%2?5-k:k];
   points.push([x0*sign,y0*(j%3===0?1:-1)]);
  }
 }
 for(let j=0;j<=points.length;j++){
  const [a,b]=points[j%points.length];
  const k=p.point(xy(x+a*rx,y+b*ry,layer),c);
  p.point(xy(x+a*rx*.868,y+b*ry*.868,layer),c);
  if(j)p.I.push(k-2,k-1,k,k-1,k,k+1);
 }
}
function textile(g,x,top,z,w,h,base,detail,carpet=false){
 const p=painter(g,'Woven');
 const wave=(u,t,d=0)=>v(x+w*(u-.5)+.023*sin(t*7+x),top-h*t+.023*sin(u*tau+.7*x)*t,z+d+.031*sin(3*PI*u+x)+.047*t*t*cos(3*t+x));
 p.grid(12,9,(u,t)=>[wave(u,t),C(base).multiplyScalar(.86+.22*cos(3*PI*u+x)+.13*sin(t*PI))]);
 for(const s of [0,1]){
  const off=s ? .924 : .039;
  p.grid(1,9,(u,t)=>[wave(off+.037*u,t,.008),detail]);
  p.grid(12,1,(u,t)=>[wave(u,off+t*.028,.008),detail]);
  for(let k=0;k<7;k++)motif(p,wave,s?.887:.113,.133+.12*k,.031,4,detail,base,.487);
 }
 if(carpet&&h<w){
  for(const u of [.31,.69]){
   frame(p,wave,u,.5,.163,.344,detail,.022);
   motif(p,wave,u,.5,.104,8,cream,detail,1.831);
  }
 }else for(const y of [.242,.5,.758]){
  if(carpet){
   frame(p,wave,.5,y,.292,.123,detail,.022);
   motif(p,wave,.5,y,.185,8,cream,detail,.438);
   for(const u of [.215,.785])motif(p,wave,u,y,.054,4,gold,base,.601);
  }else{
   rosette(p,wave,.5,y,.222,detail,base);
   for(const u of [.222,.778])motif(p,wave,u,y,.058,4,detail,base,.526);
  }
 }
 if(carpet){
  for(let j=0;j<16;j++){
   const u=(j+.5)/16,k=p.point(wave(u-.014,1),cream);
   p.point(wave(u+.014,1),tan);p.point(wave(u+.005,1.044),honey);p.I.push(k,k+1,k+2);
  }
 }
 p.end();
}
function bolt(g,x,y,z,c,len=.94,rot=PI*.5,rad=.109){
 const q=group(g,x,y,z);q.rotation.z=rot;
 rod(q,c,0,0,0,rad,len,10);
 for(const s of [-1,1]){
  rod(q,honey,0,len*.51*s,0,rad*.665,.044,8);
  rod(q,dark,0,(len*.51+.021)*s,0,rad*.28,.015,7);
  rod(q,gold,0,len*.348*s,0,rad*1.019,.038,10);
 }
}
// Hand-drawn seal on a gilded circular wooden sign. Orthographic XY strokes.
function sign(g,x,y,z,r){
 disc(g,dark,x,y,z,r,.143,40);disc(g,gold,x,y,z+.083,r*.966,.046,40);
 disc(g,umber,x,y,z+.116,r*.904,.044,40);disc(g,rose,x,y,z+.143,r*.81,.032,36);
 const p=painter(g,'SilkGlyph');
 const strokes=[
 [[.211,.04],[.085,.242],[.224,.231]],[[.314,.145],[.064,.45],[.332,.404]],
 [[.283,.321],[.354,.469]],[[.209,.435],[.205,.892],[.157,.925]],
 [[.117,.538],[.052,.779]],[[.29,.532],[.34,.711]],
 [[.435,.108],[.43,.525],[.408,.75],[.325,.919]],
 [[.444,.112],[.89,.075],[.908,.127],[.898,.85],[.861,.918],[.774,.874]],
 [[.522,.264],[.81,.251]],[[.66,.148],[.663,.409]],[[.494,.423],[.834,.406]],
 [[.533,.522],[.536,.781]],[[.536,.524],[.78,.511],[.781,.753]],[[.532,.736],[.78,.727]]
 ];
 const pos=(a,b)=>v(x+r*1.336*(a-.5),y-r*1.336*(b-.5),z+.17);
 for(const line of strokes){
  for(let j=1;j<line.length;j++){
   const [a,b]=line[j-1],[u,t]=line[j],L=.035/Math.hypot(u-a,t-b),dx=L*(t-b),dy=L*(a-u);
   const k=p.point(pos(a+dx+dy*.49,b+dy-dx*.49),cream);
   p.point(pos(a-dx+dy*.49,b-dy-dx*.49),cream);
   p.point(pos(u+dx-dy*.49,t+dy+dx*.49),cream);
   p.point(pos(u-dx-dy*.49,t-dy+dx*.49),cream);
   p.I.push(k,k+1,k+2,k+2,k+1,k+3);
  }
 }
 p.end();
}
function hangingLamp(g,x,y,z,scale=1){
 const q=group(g,x,y,z);q.scale.setScalar(scale);
 rod(q,honey,0,.374,0,.014,.37,6);
 rod(q,ochre,0,.01,0,.193,.364,8);
 for(const s of [-1,1]){
  rod(q,gold,0,s*.18,0,.212,.049,8);
  rod(q,umber,0,s*.226,0,.137,.072,8);
 }
 rod(q,red,0,-.392,0,.036,.278,7,.02);
}
function counter(g,x,z,w,h){
 block(g,beam,x,h*.5,z,w,h,.764);
 const bays=Math.max(1,Math.round(w/.522));
 for(let i=0;i<bays;i++){
  const a=x+w*((i+.5)/bays-.5),d=w/bays;
  block(g,oak,a,h*.5,z+.392,d-.063,h-.137,.034);
  block(g,honey,a,h*.5,z+.417,.187,.187,.025).rotation.z=.25*PI;
  block(g,umber,a,h*.5,z+.437,.115,.115,.031).rotation.z=.25*PI;
 }
 block(g,honey,x,h+.021,z,w+.124,.074,.914);
 block(g,dark,x,.064,z,w+.051,.104,.839);
}
function brocade(g){
 const width=3.451,side=width-.162;
 walls(g,width,4.14,3.476,false);
 roof(g,3.921,3.033,-1.829,3.745,1.396,1.67,.212);
 for(const s of [-1,1]){
  block(g,beam,s*width,3.481,-2.057,.181,.449,4.32);
  block(g,oak,s*(width+.132),3.644,-2.049,.205,.112,4.169);
 }
 block(g,dark,0,3.596,-1.988,2*width+.205,.184,4.957);
 for(const n of [-1,-1/3,1/3,1]){
  const x=n*side;
  column(g,x,.042,3.011,beam);
  bracket(g,x,2.95,.044,.804,sea);
 }
 for(const y of [2.901,3.17,3.416,3.606]){
  const z=.136+(y-2.9)*.616;
  block(g,y>3.3?beam:oak,0,y,z,2*width+.19,.139,.272);
  block(g,y>3.3?sea:honey,0,y-.072,z+.025,2*width+.226,.031,.302);
 }
 for(let i=-6;i<=6;i++){
  const x=i*.532;
  bar(g,oak,v(x,3.611,.416),v(x,3.525,1.01),.071,.091);
  block(g,gold,x,3.521,.998,.073,.052,.059);
 }
 // Warp-offset cloth and the woven ornaments occupy the same node so
 // the breeze can deform their vertices identically about the top rod.
 const cloth=part(g,'SilkDrapes');
 for(const s of [-1,1]){
  const x=2.182*s;
  block(g,0x553628,x,1.453,-1.703,2.115,2.85,.136);
  for(let i=0;i<3;i++){
   const k=s<0?i:i+3;
   textile(cloth,x+(i-1)*.639,2.855,-.51,.612,1.632+.18*((k*5)%3),silks[k],gold);
  }
  bar(g,honey,v(x-.971,2.849,-.515),v(x+.971,2.849,-.515),.071);
  for(let i=0;i<3;i++){
   const mx=x+(i-1)*.639;
   for(const sign of [-1,1]){
    rod(g,honey,mx+sign*.262,2.773,-.536,.021,.219,6);
   }
  }
  for(const t of [-1,1])bar(g,beam,v(x+t*.94,2.866,-.57),v(x+t*.94,2.866,.047),.063);
  counter(g,x,.206,1.989,.746);
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
   const size=.824-.063*j;
   bolt(g,x+(i-.5)*.931,.906+j*.193,.409-.043*j,silks[(j+i*2+(s>0?4:1))%8],size,PI/2,.102);
  }
 }
 // Recessed passage, lit fretwork, stacked folded lengths on the inside.
 for(const s of [-1,1]){
  lattice(g,s*.508,1.636,-3.582,.89,2.519,0xf3b457);
  block(g,beam,s*.878,.584,-1.248,.269,1.011,1.746);
  block(g,honey,s*.878,1.074,-1.248,.415,.071,1.816);
  for(let i=0;i<8;i++){
   block(g,silks[(i+(s>0?4:0))%8],s*.858,1.158+.089*i,-.831,.392,.082,.792);
   block(g,gold,s*.888,1.158+.089*i,-.419,.045,.06,.046);
  }
 }
 // Small translucent valance under the eaves.
 const p=painter(cloth,'Swags');
 for(const k of [-1,0,1]){
  const pos=(u,t)=>v(k*2.19+2.131*(u-.5),2.855-t*(.153+.265*sin(PI*u))-.06*sin(PI*u),.437+.049*cos(6*PI*u)+.073*sin(t*PI));
  p.grid(20,4,(u,t)=>[pos(u,t),C(k?lapis:rose).multiplyScalar(.92+.26*sin(6*PI*u))]);
  p.grid(20,1,(u,t)=>[pos(u,.854+.093*t).add(v(0,0,.007)),gold]);
 }
 p.end();
 // Radially inscribed round sign on the right, readable with no font dependency.
 bar(g,beam,v(2.521,3.273,.221),v(2.521,3.273,1.471),.101);
 bar(g,oak,v(2.521,2.818,.293),v(2.521,3.273,1.418),.066);
 sign(g,2.521,2.514,1.413,.721);
 rod(g,gold,2.521,1.738,1.427,.057,.169,8);
 rod(g,rose,2.521,1.536,1.427,.06,.249,8,.032);
 for(const x of [-3.078,-1.311,1.344])hangingLamp(g,x,2.448,.694,.731);
 // A freestanding, slightly splayed display of upright bolts.
 const rack=group(g,-2.976,0,.917,.248);
 block(rack,beam,0,.195,0,.97,.353,.574);
 for(let j=0;j<4;j++){
  const angle=(j-1.5)*-.159;
  bolt(rack,(j-1.5)*.241,.815,.081*(j%2),silks[(j+2)%8],1.371-(j%2)*.203,angle,.113);
 }
 block(rack,honey,0,.383,0,1.02,.072,.63);
}

function circleWindow(g,x,y,z,r){
 disc(g,beam,x,y,z,r,.128,32);
 disc(g,honey,x,y,z+.071,r*.891,.052,32);
 disc(g,0xf3c276,x,y,z+.104,r*.803,.046,32);
 for(let i=-3;i<=3;i++){
  const a=i*.19,k=2*r*Math.sqrt(.668-a*a);
  block(g,beam,x+r*a,y,z+.144,.033,k,.038);
  if(abs(i)<3)block(g,beam,x,y+r*a,z+.145,k,.034,.04);
 }
 disc(g,sea,x,y,z+.17,r*.392,.047,16);
 const p=painter(g,'StarWindow');
 motif(p,(u,t,dz)=>v(x+u,y+t,z+.192+dz),0,0,r*.306,8,gold,red);p.end();
}
function rail(g,x,y,z,w){
 for(const [dy,h,c] of [[.069,.122,beam],[.47,.065,oak],[.621,.077,beam],[.678,.036,honey]])
  block(g,c,x,y+dy,z,w,h,.129);
 const n=Math.ceil(w/.321);
 for(let i=0;i<=n;i++){
  const a=x+w*(i/n-.5);
  block(g,oak,a,y+.274,z,.054,.422,.067);
  if(i%2===0)block(g,sea,a,y+.541,z,.075,.104,.086);
  if(i<n){
   const q=group(g,a+w/(n*2),y+.283,z);q.rotation.z=PI*.25;
   for(const k of [-1,1]){
    block(q,oak,.081*k,0,0,.032,.187,.044);
    block(q,oak,0,.081*k,0,.18,.032,.046);
   }
  }
 }
}
function merchants(g){
 const w=3.566,d=4.949,h=4.815;
 walls(g,w,d,h,true);
 // A broad upper roof above a lower veranda. The high strip of round screens
 // brings the colour and geometric motifs of the woven goods into the joinery.
 roof(g,4.416,3.501,-2.24,5.153,1.569,1.981,.278);
 block(g,beam,0,4.862,-2.406,7.321,.297,5.156);
 block(g,dark,0,5.014,-2.272,7.738,.197,5.746);
 block(g,dark,0,3.646,-.864,7.081,2.187,.156);
 block(g,0xb35532,0,3.508,-.716,6.972,2.048,.086);
 block(g,0x51301e,0,2.705,-1.946,7.232,.23,5.492);
 block(g,oak,0,2.85,.272,7.262,.169,1.029);
 for(const [y,c,depth] of [[2.519,beam,.333],[2.695,sea,.562],[2.808,honey,.761],[4.307,beam,.179],[4.545,sea,.281],[4.816,sky,.537],[4.941,beam,.737]]){
  block(g,c,0,y,depth,7.286,.136,.196);
  block(g,honey,0,y-.074,depth+.037,7.315,.026,.228);
 }
 for(const i of [-1,-.327,.327,1]){
  const x=i*(w-.148);
  column(g,x,.085,2.538,umber);
  rod(g,beam,x,3.548,.09,.106,1.662,12);
  block(g,beam,x,3.276,.672,.108,.807,.114);
  rod(g,honey,x,3.72,.671,.085,.142,8,.034);
  bracket(g,x,4.259,.127,.93,sea);
  for(const j of [0,1]){
   block(g,0x8d362b,x,2.39+j*.153,.155,.461+.224*j,.141,.282+.26*j);
   for(const s of [-1,1])block(g,sea,x+s*(.207+.112*j),2.457+j*.153,.263,.25,.093,.253).rotation.z=s*.446;
  }
 }
 for(const i of [-1,0,1]){
  const x=i*2.281;
  circleWindow(g,x,3.651,-.604,.772);
  bracket(g,x,4.384,.161,.793,sea);
  rail(g,x,2.895,.657,2.163);
  for(const s of [-1,1]){
   const a=x+.538*s;
   lattice(g,a,1.663,-1.295,.896,1.506,0xf0bb74);
   block(g,beam,a,.504,-1.296,.987,.746,.101);
   block(g,oak,a,.494,-1.226,.803,.509,.049);
   block(g,0x553628,a,.494,-1.178,.686,.418,.037);
  }
 }
 // Lower eave, with tiled ridges and separate bracket tips.
 const p=painter(g,'BalconyTiles');
 const pt=(u,t)=>v(u,2.89-.301*t+.101*t*t+.146*t*(u/3.916)**6,.716+.88*t);
 p.grid(26,4,(u,t)=>[pt(7.832*(u-.5),t),slate]);
 for(let j=-21;j<=21;j++){
  const a=j*.18;
  p.grid(3,3,(u,t,k)=>[pt(a+.094*(u-.5),t).add(v(0,[0,.039,.039,0][k],0)),steel]);
  const q=pt(a,1);disc(g,steel,a,q.y,q.z,.052,.036,6);
 }
 for(let i=0;i<12;i++){
  const a=pt((i/6-1)*3.916,1),b=pt(((i+1)/6-1)*3.916,1);
  a.y-=.079;b.y-=.079;bar(g,beam,a,b,.121,.141);
 }
 p.end();
 for(const s of [-1,1])for(const x of [.821,2.864])hangingLamp(g,s*x,2.012,.82,.989);
 const arr=[0x1e5e64,0x922b28];
 for(const s of [-1,1]){
  const x=s*2.203;
  textile(g,x,2.433,-.195,1.026,2.13,arr[s===1?1:0],gold,true);
  bar(g,oak,v(x-.646,2.447,-.198),v(x+.646,2.447,-.198),.066);
 }
}

function carpets(g){
 const cloth=part(g,'CarpetRoof');
 const p=painter(cloth,'IndigoAwning');
 // Bent canopy ribs sit immediately under the cloth, with tension stays.
 for(const x of [-2.103,0,2.103]){
  const rib=t=>v(x,2.47+.763*sin(t*PI)*(.875+.125*cos(3*x))+.029*cos(x*14.381),1.446-3.719*t);
  for(let j=0;j<10;j++)bar(g,oak,rib(j/10),rib((j+1)/10),.044,.045);
 }
 const w=2.294;
 for(const s of [-1,1]){
  for(const z of [-1.963,1.206]){
   rod(g,beam,s*2.118,1.41,z,.063,2.82,8);
   rod(g,honey,s*2.118,2.731,z,.091,.158,8);
   rod(g,gold,s*2.118,2.869,z,.067,.161,8,.009);
  }
  bar(g,oak,v(s*2.118,2.573,1.239),v(s*2.118,2.573,-1.986),.077);
 }
 for(const z of [-1.95,1.21])bar(g,oak,v(-2.157,2.583,z),v(2.157,2.583,z),.092);
 const surface=(x,t)=>v(x,2.548+.763*sin(t*PI)*(.875+.125*cos(3*x))+.029*cos(x*14.381),1.446-3.719*t);
 const tones=[lapis,0xc48738,0x973323,0x21545b,0x8f382a];
 for(let j=0;j<11;j++){
  const c=tones[Math.abs(j-5)%5],f=u=>((u+j)/11-.5)*w*2;
  p.grid(5,10,(u,t)=>[surface(f(u),t),c]);
  p.grid(1,10,(u,t)=>[surface(f(u*.052),t).add(v(0,.011,0)),gold]);
  const flap=(u,t)=>surface(f(u),0).add(v(0,-t*(.164+.133*sin(PI*u)),.019+.026*sin(u*PI)));
  p.grid(9,2,(u,t)=>[flap(u,t),c]);p.grid(9,1,(u,t)=>[flap(u,.72+t*.122).add(v(0,0,.005)),cream]);
  rod(cloth,ochre,f(.5),2.147,1.492,.023,.233,6,.015);
 }
 p.end();
 for(const s of [-1,1]){
  const q=group(g,2.064*s,0,-.544,s*PI/2);
  textile(q,0,2.564,0,1.869,2.194,s===1?rose:lapis,ochre,true);
  bar(g,oak,v(s*2.119,2.588,-.232),v(s*2.115,3.212,-.277),.067);
  bar(g,oak,v(s*2.064,2.58,.453),v(s*2.064,2.58,-1.52),.066);
 }
 bar(g,beam,v(-2.103,2.453,-1.591),v(2.103,2.453,-1.591),.106);
 for(const i of [-1,0,1])textile(g,1.273*i,2.445,-1.58,1.197,2.159,[sea,rose,blue][i+1],gold,true);
 counter(g,.361,.015,3.356,.573);
 for(let j=0;j<3;j++){
  const x=(j-1)*1.045+.35;
  textile(g,x,.672,.539,.97,.568,[rose,blue,sea][j],gold,true);
  for(let k=0;k<2;k++)bolt(g,x,.805+.265*k,.093,silks[3*j+k],.949,PI*.5,.135);
 }
 block(g,beam,-1.638,.124,.767,.914,.248,.608);
 block(g,honey,-1.638,.233,.767,.939,.057,.646);
 for(let i=0;i<3;i++)bolt(g,-1.639+(i-1)*.271,.758,.768-.227*(i%2),[sea,rose,blue][i],1.425,(1-i)*.152,.144);
 for(const s of [-1,1])hangingLamp(g,1.823*s,2.043,1.115,.703);
}
export function buildYuanBazaar(){
 const root=new T.Group();root.name='YuanBazaar';
 brocade(part(root,'BrocadeHouse'));merchants(part(root,'MerchantsHall'));carpets(part(root,'CarpetStand'));
 return root;
}
