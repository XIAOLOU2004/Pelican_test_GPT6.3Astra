/*
 * 南宋临安 · 临水街肆。按周密所记湖畔酒肆和素屏风作空间想象。
 * 飘幌的茶、酒二字以手绘中线和变化的笔锋构成曲面，脱离系统字体也能显示。
 * 每座的原点在前廊脚下，沿 -Z 入室。
 */
import * as T from '../vendor/three.module.js';
import {v,part,box,limb,put,painter,tau} from './shapes.mjs';
const {PI,sin,cos,abs,pow}=Math, C=x=>new T.Color(x);
const oak=0x8d4f2a,lightWood=0xb7783e,teak=0x6c391f,shade=0x40271e,
  red=0xa63526,oxide=0x78271d,jade=0x21625d,lake=0x39867d,
  gilt=0xe2b564,cream=0xf5db9f,wall=0xebd6ae,stone=0xaaa08c,
  slate=0x35464a,tile=0x47595a,edge=0x627576,ink=0x202e32;
const glimmer=new T.MeshStandardMaterial({color:0xfbb863,emissive:0xe58028,emissiveIntensity:.32,roughness:.8});
const b=(g,c,x,y,z,w,h,d)=>box(g,v(x,y,z),w,h,d,c);
function group(g,x=0,y=0,z=0,angle=0){
 const q=new T.Group();q.position.set(x,y,z);q.rotation.y=angle;g.add(q);return q;
}
function rod(g,c,x,y,z,r,h,segments=10,top=r){
 return put(g,new T.CylinderGeometry(top,r,h,segments),c,v(x,y,z));
}
function beam(g,c,a,d,w,h=w){
 const direction=d.clone().sub(a);
 const m=box(g,a.clone().lerp(d,.5),w,h,direction.length()+.007,c);
 m.quaternion.setFromUnitVectors(v(0,0,1),direction.normalize());return m;
}
function lathe(g,c,x,y,z,points,n=12){
 return put(g,new T.LatheGeometry(points.map(q=>new T.Vector2(...q)),n),c,v(x,y,z));
}
// 旗面以米为单位沿同一波形扭转，笔画与镶边随其弯折。
const brush={
 茶:[
  [[.035,.206,.008],[.074,.226,.059],[.791,.149,.069],[.91,.14,.072],[.961,.185,.013]],
  [[.216,.029,.014],[.29,.072,.085],[.309,.319,.039],[.329,.338,.006]],
  [[.665,.027,.074],[.7,.068,.084],[.598,.307,.018],[.57,.33,.005]],
  [[.473,.236,.077],[.458,.298,.096],[.331,.433,.074],[.162,.553,.036],[.019,.616,.004]],
  [[.47,.287,.042],[.655,.41,.058],[.811,.493,.099],[.934,.502,.08],[.98,.486,.003]],
  [[.216,.619,.008],[.281,.632,.059],[.683,.586,.078],[.766,.621,.005]],
  [[.455,.484,.043],[.504,.515,.093],[.502,.902,.086],[.473,.967,.073],[.37,.888,.003]],
  [[.319,.687,.073],[.307,.75,.079],[.212,.836,.069],[.089,.913,.006]],
  [[.618,.689,.009],[.765,.76,.066],[.846,.843,.093],[.847,.896,.028]]
 ],
 酒:[
  [[.11,.061,.006],[.215,.108,.091],[.23,.187,.031]],
  [[.033,.29,.012],[.14,.323,.085],[.188,.398,.02]],
  [[.056,.738,.009],[.13,.747,.082],[.184,.838,.091],[.158,.936,.013]],
  [[.128,.773,.039],[.274,.412,.016],[.306,.34,.002]],
  [[.292,.123,.01],[.348,.137,.063],[.883,.088,.076],[.956,.125,.004]],
  [[.345,.297,.024],[.388,.344,.081],[.39,.872,.083],[.375,.961,.017]],
  [[.365,.32,.057],[.85,.281,.073],[.904,.317,.083],[.885,.882,.082],[.858,.95,.028]],
  [[.522,.12,.085],[.53,.32,.07],[.51,.477,.06],[.426,.598,.012]],
  [[.69,.099,.074],[.688,.456,.064],[.715,.516,.065],[.85,.503,.059]],
  [[.427,.679,.008],[.49,.684,.056],[.768,.656,.06],[.837,.683,.007]],
  [[.381,.878,.066],[.835,.847,.075],[.879,.87,.006]]
 ]
};
function banner(g,letter,x,y,w,h,dye){
 const p=painter(g,'Calligraphy');
 const wave=(u,t,dz=0)=>v(x+w*(u-.5+.072*t*t),y-h*t+.044*t*sin(u*5.26),1.115+dz+.029*sin(t*8+2.9*u)*t+.017*sin(5*u));
 const band=(u0,u1,t0,t1,d,col)=>p.grid(10,13,(u,t)=>[wave(u0+(u1-u0)*u,t0+(t1-t0)*t,d),col]);
 band(0,1,0,1,0,dye);
 for(const u of [.046,.931])band(u,u+.019,.037,.949,.004,gilt);
 for(const t of [.045,.09,.906,.94])band(.042,.955,t,t+.012,.005,gilt);
 const charP=(x,y)=>wave(.079+x*.845,.481+(y-.5)*w*.88/h,.014);
 for(const stroke of brush[letter]){

  let prev;
  for(let i=0;i<stroke.length;i++){
   const [xx,yy,r]=stroke[i],a=stroke[Math.max(i-1,0)],f=stroke[Math.min(i+1,stroke.length-1)];
   const dx=f[0]-a[0],dy=f[1]-a[1],sz=r*.5/Math.hypot(dx,dy);
   const cur=[xx-dy*sz,yy+dx*sz,xx+dy*sz,yy-dx*sz];
   if(prev)for(let j=0;j<=6;j++){
    const [x0,y0,x1,y1]=prev.map((n,k)=>n+(cur[k]-n)*j/6);
    const id=p.point(charP(x0,y0),0xfff2c8);
    p.point(charP(x1,y1),0xfff2c8);
    if(j)p.I.push(id-2,id-1,id,id,id-1,id+1);
   }
   prev=cur;
  }
 }
 for(let i=0;i<8;i++){
  const a=p.point(wave(i/8,1),dye);
  p.point(wave((i+1)/8,1),dye);p.point(wave((i+.65)/8,1.055+.02*(i%2)),i%2?gilt:dye);
  p.I.push(a,a+1,a+2);
 }
 p.end();
 const poleX=x+Math.sign(x)*(w*.5+.117);
 beam(g,teak,v(poleX,y-.79,.305),v(poleX,y+.042,1.121),.066);
 beam(g,lightWood,v(x-w*.5-.18,y+.013,1.125),v(x+w*.5+.18,y+.013,1.125),.061);
 beam(g,oak,v(poleX,y+.021,-.41),v(poleX,y+.021,1.166),.066);
 rod(g,gilt,poleX,y+.101,1.124,.048,.16,8,.014);
}
function lantern(g,x,y,z,scale=1,lit=false){
 const q=group(g,x,y,z);q.scale.setScalar(scale);
 rod(q,shade,0,.41,0,.012,.34,6);
 lathe(q,lit?glimmer:0xd84726,0,0,0,[[.095,-.273],[.176,-.227],[.209,-.125],[.209,.125],[.176,.227],[.095,.273]],12);
 for(const s of [-1,1]){
  rod(q,shade,0,.273*s,0,.12,.063,10);
  rod(q,gilt,0,.226*s,0,.183,.025,12);
  rod(q,lit?0xc47b37:0xeb6f32,0,.115*s,0,.213,.014,12);
 }
 rod(q,gilt,0,-.347,0,.036,.091,7);
 rod(q,red,0,-.485,0,.04,.23,7,.02);
}
// 两坡瓦屋。每道垄的转折、坡面和檐边共享弧线，压条顺坡收边。
function roof(g,w,front,back,low,rise,kick,half=false){
 const p=painter(g,'Tiles'),ridge=half?back:(front+back)*.5;
 const n=Math.round(2*w/.164);
 for(const sign of (half?[1]:[1,-1])){
  const z0=sign===1?front:back;
  const point=(x,t)=>v(x,low+rise*t*(.69+.31*t)+kick*pow(abs(x/w),5)*(1-t)**2,z0+(ridge-z0)*t);
  p.grid(18,6,(u,t)=>[point((u*2-1)*w,t),C(slate).multiplyScalar(.89+.23*t)]);
  p.grid(18,4,(u,t)=>[point((u*2-1)*w,t).add(v(0,-.103,0)),teak],true);
  for(let i=0;i<n;i++){
   const x=w*((i+.5)*2/n-1),tint=[tile,edge,0x546568,0x475759,0x495e62][i%5];
   p.grid(3,half?3:5,(u,t,j)=>{
    const pt=point(x+[-.045,-.023,.023,.045][j],t);
    pt.y+=[-.008,.033,.033,-.008][j];pt.z+=.047*sign*(1-t);
    return [pt,C(tint).multiplyScalar(.83+.25*sin(t*PI))];
   });
   const end=point(x,0);
   if(sign===1){
    rod(g,edge,x,end.y-.008,end.z+.049,.048,.044,6).rotation.x=PI/2;
    if(i%2===0)b(g,lightWood,x,end.y-.144,end.z-.06,.078,.082,.16);
   }
  }
  for(let i=0;i<12;i++){
   const a=point(w*(i/6-1),0),b=point(w*((i+1)/6-1),0);
   a.y-=.072;b.y-=.072;
   beam(g,teak,a,b,.118,.113);a.y+=.046;b.y+=.046;
   beam(g,slate,a,b,.148,.059);
  }
  for(const s of [-1,1])for(let j=0;j<6;j++){
   const a=point(w*s,j/6),b=point(w*s,(j+1)/6);
   beam(g,ink,a,b,.122,.153);
   a.y+=.086;b.y+=.086;beam(g,edge,a,b,.087,.054);
  }
 }
 if(!half){
  b(g,ink,0,low+rise+.024,ridge,2*w+.09,.175,.194);
  b(g,edge,0,low+rise+.132,ridge,2*w+.17,.056,.222);
  for(const s of [-1,1]){
   beam(g,slate,v(s*(w-.19),low+rise+.085,ridge),v(s*(w+.07),low+rise+.216,ridge),.174,.089);
   rod(g,edge,s*(w+.045),low+rise+.207,ridge,.077,.166,8,.035);
  }
 }
 p.end();
}
function rail(g,x,y,z,w,c,ornate=false){
 for(const [dy,h] of [[.105,.092],[.561,.057],[.698,.065]])b(g,c,x,y+dy,z,w,h,.085);
 b(g,lightWood,x,y+.742,z,w+.051,.024,.097);
 const n=Math.ceil(w/.295);
 for(let i=0;i<=n;i++){
  const a=x+w*(i/n-.5);
  b(g,c,a,y+.366,z,.043,.441,.05);
  if(i%2===0)b(g,gilt,a,y+.623,z,.061,.113,.057);
  if(i<n&&ornate){
   const q=group(g,a+w/n/2,y+.354,z);q.rotation.z=.25*PI;
   for(const s of [-1,1]){
    b(q,c,s*.081,0,0,.027,.18,.031);b(q,c,0,s*.081,0,.18,.027,.031);
   }
  }
 }
}
function windowPanel(g,x,y,z,w,h,angle=0,lit=false){
 const q=group(g,x,y+h,z);q.rotation.x=-angle;
 b(q,lit?glimmer:0xdeb87d,0,-h*.5,-.011,w-.03,h-.046,.037);
 for(const s of [-1,1])b(q,teak,s*(w-.051)*.5,-h*.5,0,.062,h,.094);
 for(const f of [.021,.167,.807,.97])b(q,oak,0,-h*f,.024,w,.054,.071);
 const count=Math.round(w/.149);
 for(let i=1;i<count;i++)b(q,teak,w*(i/count-.5),-.5*h,.023,.028,h-.064,.049);
 b(q,oak,0,-h*.286,.024,w,.023,.058);
}
function column(g,x,y,z,h,c){
 rod(g,stone,x,y+.086,z,.136,.172,10,.119);
 rod(g,c,x,y+h*.5+.067,z,.091,h-.12,10,.086);
 rod(g,shade,x,y+.208,z,.104,.058,10);
 for(const [w,dy,hue] of [[.221,.315,teak],[.359,.24,c],[.526,.157,lightWood],[.643,.091,c]])
  b(g,hue,x,y+h-dy,z,w,.092,.248);
 for(const s of [-1,1]){
  b(g,c,x+s*.28,y+h-.214,z,.272,.077,.167).rotation.z=.54*s;
 }
}
function shell(g,w,deep,eave,apex,upper,wood){
 // Hollow front bays and deep side returns keep the verandah open at oblique angles.
 const back=-deep;
 b(g,0xc3a47e,0,eave/2,back,2*w,eave,.172);
 const mid=(.71-deep-.25)*.5;
 for(const s of [-1,1]){
  const side=group(g,s*w,0,0,s*PI*.5);
  b(side,wall,s*deep/2,eave/2,0,deep,eave,.164);
  for(let j=0;j<15;j++){
   const z=-deep+(j+.5)*deep/15,a=1-abs(z-mid)/(.5*(deep+.96));
   const h=Math.max(.028,-.087+(apex-eave)*a*(.69+.31*a));
   b(side,wall,-z*s,eave+h*.5-.02,0,deep/15+.004,h,.16);
  }
  for(const y of (upper?[.19,.407,2.673,2.9,eave-.16]:[.19,.373,eave-.166]))
   b(side,wood,s*deep*.5,y,.067,deep,.094,.118);
  for(const z of [-.1,-deep*.5,-deep+.1])b(side,wood,-z*s,eave*.5,.08,.123,eave,.136);
  for(const z of [-1.06,-deep+.99]){
   windowPanel(side,-z*s,.82,.114,1.12,1.212);
   if(upper)windowPanel(side,-z*s,3.44,.114,1.09,1.127);
  }
  for(const k of [-1,1])beam(side,wood,v(-mid*s,apex-.174,.093),v((-mid+k*(deep*.51))*s,eave+.005,.093),.116,.13);
 }
 for(const f of [-1,0,1])b(g,wood,f*(w-.09),eave*.5,back-.08,.141,eave,.129);
 for(const h of (upper?[.39,2.73,eave-.19]:[.39,eave-.19]))
  b(g,teak,0,h,back-.12,2*w,.15,.114);
}
function tray(g,x,y,z,s=1){
 const q=group(g,x,y,z);q.scale.setScalar(s);
 rod(q,0x762317,0,.017,0,.264,.034,12);
 for(const i of [-1,1]){
  lathe(q,0xb0d2b1,i*.129,.037,.043,[[.035,0],[.036,.021],[.076,.055],[.081,.091],[.071,.091],[.062,.06]],9);
  rod(q,0x76361c,i*.129,.103,.043,.066,.009,9);
 }
 lathe(q,0x97bba1,0,.035,-.102,[[.047,0],[.084,.045],[.075,.123],[.041,.149],[.039,.202],[.055,.222]],11);
 rod(q,0x527d68,0,.264,-.102,.054,.017,9);
}
function teaSeat(g,x,z){
 const m=group(g,x,.112,z,x*.043);
 b(m,lightWood,0,.685,0,.965,.082,.704);
 b(m,teak,0,.605,0,.891,.091,.626);
 for(const a of [-1,1]){
  for(const d of [-1,1])b(m,oak,.37*a,.302,d*.243,.073,.603,.076);
  const stool=group(m,0,0,.537*a);
  b(stool,oak,0,.387,0,.755,.079,.228);
  for(const d of [-1,1])b(stool,teak,.273*d,.179,0,.092,.367,.154);
  b(stool,lightWood,0,.161,0,.661,.061,.055);
 }
 tray(m,0,.731,0);
}
function jars(g,x,y,z,n,step,large=1){
 for(let i=0;i<n;i++){
  const q=group(g,x+i*step,y,z);
  q.scale.setScalar(large*(.89+(i*7%3)*.064));
  lathe(q,[0x5e3023,0x49746b,0x965232][i%3],0,0,0,
   [[.125,0],[.193,.208],[.171,.325],[.099,.389],[.113,.431]],10);
  rod(q,red,0,.44,0,.129,.054,9,.094);
  rod(q,cream,0,.404,0,.117,.026,9);
  if(i%3!==1){
   b(q,0xb02a17,0,.227,.191,.138,.138,.019).rotation.z=PI*.25;
   b(q,gilt,0,.227,.203,.074,.074,.008).rotation.z=PI*.25;
  }
 }
}
function flowers(g,x,y,z){
 const q=group(g,x,y,z);
 lathe(q,0x4a8c7c,0,0,0,[[.137,0],[.196,.168],[.173,.304],[.081,.39],[.083,.501],[.129,.54]],11);
 const p=painter(q,'FloweringBranches');
 for(let i=0;i<6;i++){
  const t=i*2.398,top=v(.327*cos(t),.817+.115*(i%3),.281*sin(t));
  limb(q,v(0,.44,0),top,.011,.005,0x594322,4);
  for(let j=0;j<5;j++){
   const a=j*2.41+t,base=v(0,.44,0).lerp(top,.26+.158*j);
   const col=j<4?0x719140:0xd6664c;
   const k=p.point(base,col);
   p.point(base.clone().add(v(.067*cos(a)+.047*sin(a),.041,.071*sin(a)-.041*cos(a))),col);
   p.point(base.clone().add(v(.165*cos(a),.058,.163*sin(a))),j<4?0xbec05a:0xf9bb79);
   p.point(base.clone().add(v(.067*cos(a)-.047*sin(a),.054,.071*sin(a)+.041*cos(a))),col);
   p.I.push(k,k+1,k+2,k,k+2,k+3);
  }
 }
 p.end();
}
function drape(g,x,y,z,w,h,c,depth=.18){
 const p=painter(g,'PleatedSilk');
 function fabric(u,t){
  const a=sin(PI*u),fold=sin(8*PI*u+.72*t);
  return v(x+w*(u-.5),y-h*t*(.68+.32*a)+.017*sin(8*PI*u),z+depth*fold*.19+depth*a*sin(PI*t));
 }
 p.grid(24,5,(u,t)=>[fabric(u,t),C(c).multiplyScalar(.81+.23*sin(8*PI*u))]);
 p.grid(24,1,(u,t)=>[fabric(u,.882+t*.06).add(v(0,0,.006)),gilt]);p.end();
}
function upperFloor(g,w,wine){
 const color=wine?red:oak;
 b(g,0x634127,0,2.871,-1.85,2*w,.163,4.62);
 b(g,shade,0,4.088,-1.346,2*w-.19,2.224,.13);
 b(g,wall,0,3.279,-1.089,2*w-.186,.65,.115);
 for(const y of [3.037,3.539,4.933])b(g,teak,0,y,-.98,2*w,.126,.171);
 for(let j=0;j<3;j++){
  const span=(w-.107)*2/3,center=(j-1)*span;
  for(const s of [-1,1]){
   const x=center+span*.23*s;
   windowPanel(g,x,3.592,-.93,span*.444,1.232,(j===1||(!wine&&j===0)) ? .828 : 0,j===2);
  }
  if(wine)drape(g,center,4.912,.218,span-.041,j===1?.308:.235,0xa93224,.045);
  rail(g,center,2.985,.246,span-.065,color,wine);
 }
 for(const n of [-1,-1/3,1/3,1]){
  const x=n*(w-.107);
  column(g,x,2.939,.24,2.162,color);
  b(g,teak,x,3.93,-1,.156,2.051,.183);
  b(g,gilt,x,3.77,.241,.21,.044,.21);
 }
 for(const [y,c,h,d] of [[4.858,color,.126,.21],[5.015,teak,.143,.257],[5.113,wine?red:oak,.083,.332],[5.174,shade,.175,.484]])
  b(g,c,0,y,.306,2*w+.142,h,d);
 b(g,shade,0,5.203,-1.679,2*w,.174,4.16);
}
function restaurant(g,w,wine){
 const height=wine?5.29:5.264,rise=wine?1.018:1.124;
 const color=wine?oxide:teak,span=(w-.107)*2/3;
 shell(g,w,4.026,height,height+rise,true,color);
 roof(g,w+.27,.81,-4.32,height,rise,wine?.211:.112);
 upperFloor(g,w,wine);
 b(g,0x947254,0,.055,-1.68,2*w-.04,.11,4.406);
 b(g,0x543727,0,1.397,-2.285,2*w-.15,2.631,.178);
 for(const i of [-1,0,1]){
  const x=i*span;
  b(g,0x996237,x,1.442,-2.16,span-.163,2.261,.074);
  for(const sign of [-1,1])windowPanel(g,x+sign*span*.225,.798,-2.06,span*.438,1.553,0,i===0);
  if(wine){
   drape(g,x,2.552,.134,span-.109,i===0?.359:.476,red);
   for(const sign of [-1,1]){
    const tie=group(g,x+sign*(span/2-.165),2.516,.081);
    tie.rotation.z=sign*.067;drape(tie,0,0,0,.218,1.21,oxide,.032);
   }
  }
 }
 for(const n of [-1,-1/3,1/3,1])column(g,n*(w-.107),.107,.019,2.574,color);
 b(g,oak,0,2.597,.014,w*2,.213,.227);
 b(g,wine?red:jade,0,2.708,.038,w*2+.057,.116,.273);
 b(g,gilt,0,2.753,.089,w*2+.065,.025,.192);
 for(let i=0;i<12;i++){
  const x=(i-5.5)*w/6;
  beam(g,color,v(x,2.607,.068),v(x,2.571,.915),.078,.124);
  b(g,cream,x,2.581,.901,.079,.042,.044);
 }
 roof(g,w+.175,.973,.308,2.694,.364,.07,true);
 if(wine){
  // 朱帘欢门、红纱灯和靠墙素屏。
  for(const s of [-1,1]){
   const q=group(g,s*span,0,-.68);
   b(q,teak,0,.968,0,1.535,1.657,.117);
   for(const i of [-1,0,1])b(q,0xe6c18d,i*.49,.997,.074,.448,1.455,.043);
   b(g,oak,s*span,.514,.064,span-.191,.817,.559);
   b(g,lightWood,s*span,.964,.064,span-.064,.101,.658);
   for(const j of [-1,0,1]){
    const mid=s*span+j*.521;
    b(g,teak,mid,.519,.359,.489,.629,.052);
    b(g,oak,mid,.519,.389,.397,.543,.028);
    b(g,lightWood,mid,.514,.414,.195,.195,.044).rotation.z=.25*PI;
    b(g,oxide,mid,.514,.441,.128,.128,.018).rotation.z=.25*PI;
   }
   jars(g,s*span-.494,1.018,.106,3,.498,1.16);
  }
  for(const x of [-w+.38,-.76,.76])lantern(g,x,2.035,.648,.935);
  banner(g,'酒',w-.969,4.112,1.115,1.715,0xa12223);
 }else{
  for(const x of [-span,0,span])teaSeat(g,x,-.222);
  for(const s of [-1,1])flowers(g,s*(w-.605),.108,-.065);
  for(const x of [-.786,.786,w-.413])lantern(g,x,2.11,.608,.727,true);
  banner(g,'茶',-w+1.061,4.237,1.167,1.752,0x125950);
 }
}
function shop(g){
 const w=1.989;
 shell(g,w,3.22,2.595,3.347,false,teak);
 roof(g,2.196,.674,-3.485,2.595,.752,.086);
 b(g,0xb7986a,0,.038,-1.395,3.909,.076,3.487);
 b(g,shade,0,1.243,-1.279,3.76,2.449,.111);
 for(const z of [-.97,-.134])for(const s of [-1,1])column(g,s*1.831,.054,z,2.418,oak);
 for(const y of [.866,1.423,1.987]){
  b(g,oak,0,y,-.897,3.677,.074,.604);
  jars(g,-1.448,y+.038,-.852,8,.415,.87);
 }
 b(g,teak,0,.481,.027,3.623,.831,.643);
 for(let i=-3;i<=3;i++)b(g,i%2?oak:lightWood,i*.497,.492,.364,.456,.663,.056);
 b(g,lightWood,0,.925,.033,3.746,.087,.775);
 jars(g,-1.341,.983,.06,4,.478,1.019);tray(g,1.016,.971,.023,1.145);
 b(g,teak,0,2.388,0,3.944,.204,.272);
 for(const s of [-1,1])beam(g,oak,v(s*1.753,1.906,0),v(s*1.753,2.218,.971),.047);
 beam(g,oak,v(-1.93,2.223,.969),v(1.93,2.223,.969),.065);
 const p=painter(g,'ClothAwning');
 for(let i=0;i<6;i++){
  const x=(i-2.5)*.622;
  p.grid(8,5,(u,t)=>[v(x+(u-.5)*.625,2.41-.18*t-.056*sin(PI*t)+.014*sin(u*6*PI),.97*t),i%2?jade:lake]);
  drape(g,x,2.227,.966,.622,.269,i%2?jade:lake,.026);
 }
 p.end();flowers(g,1.688,.076,.664);
}
export function buildLinan(){
 const root=new T.Group();root.name='Linan';
 restaurant(part(root,'TeaHouse'),3.228,false);
 restaurant(part(root,'WineHouse'),3.052,true);
 shop(part(root,'Shop'));return root;
}
