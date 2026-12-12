import * as T from '../vendor/three.module.js';
import {v,tau,part,color,cos,sin,PI,pow,mix,dot,line,fit,surface,lathe,quill} from './tailor.mjs';
// Shared pivot keeps the cap on the skull in the rest pose and in motion.
export const birdHeadY=2.666;
function bill(g){
 // Lengthen the middle of both mandibles, keeping the roots and hook intact.
 const reach=x=>x+.142*T.MathUtils.smoothstep(x,.245,.945);
 const extend=rows=>rows.map(([x,...rest])=>[reach(x),...rest]);
 // Upper mandible, broadening slightly at the nail, with a central culmen.
 const upper=extend([[.081,-.011,.135,.096],[.184,-.017,.157,.121],[.287,-.042,.134,.109],[.465,-.061,.122,.088],[.764,-.087,.104,.059],[.931,-.102,.109,.048],[.991,-.121,.091,.044],[1.032,-.148,.052,.033],[1.041,-.158,.005,.004]]);
 surface(g,36,38,(a,t)=>{
  const [x,y,w,h]=fit(upper,t),z=cos(a)*w;
  const arch=sin(a)>0?h*pow(sin(a),.64)*(.81+.21*Math.exp(-z*z*1550)):.021*sin(a);
  const c=mix(0xe57624,0xffc253,Math.max(0,sin(a)));
  return [v(x,y+arch,z),mix(c,0xe95326,T.MathUtils.smoothstep(t,.68,.97))];
 },true);
 const sac=extend([[.021,-.039,.108,.092],[.09,-.023,.163,.228],[.207,-.036,.169,.339],[.359,-.071,.161,.368],[.552,-.091,.151,.287],[.758,-.113,.119,.166],[.924,-.132,.107,.065],[1.008,-.154,.069,.023],[1.025,-.165,.002,.004]]);
 surface(g,52,32,(a,t)=>{
  const [x,y,w,h]=fit(sac,t),b=Math.max(0,-sin(a));
  const fold=1+sin(34*a+t*3)*.012*sin(t*PI)*b;
  const c=mix(0xffaa42,0xe96436,b*.8+.16*sin(34*a+t*3)*b);
  return [v(x,y-b*h*fold+.006*Math.max(0,sin(a)),cos(a)*w*fold*(1+.13*b*sin(t*PI))),mix(c,0xf5c177,1-T.MathUtils.smoothstep(t,0,.37))]
 },true);
 for(const s of [-1,1]){
  line(g,0x8f3b26,upper.slice(0,-1).map(([x,y,w])=>[x,y-.011,s*(w+.001)]),.007,26);
  line(g,0xffc060,upper.slice(1,-1).map(([x,y,w])=>[x,y+.007,s*(w+.002)]),.005,23);
  line(g,0x953f21,[[.232,.045,s*.111],[.253,.044,s*.108],[.277,.04,s*.102]],.005,10);
 }
 dot(g,0xce4025,reach(1.016),-.144,0,.035,.056,.046,.44,16)
}
function eye(g,s){
 const x=.128,y=.082,z=.211*s;
 dot(g,0xf39b31,x-.003,y,z-.021*s,.109,.101,.048,.08,22).rotation.y=s*.31;
 dot(g,0xffd55c,x,y,z-.01*s,.096,.091,.051,.08,22).rotation.y=s*.31;
 const eye=part(g,s===1?'BirdEyeR':'BirdEyeL');eye.position.set(x,y,z);
 dot(eye,0x5e391f,0,.002,.016*s,.078,.082,.045,0,22).rotation.y=s*.31;
 dot(eye,0x2f2117,.009,-.001,.022*s,.073,.075,.05,0,26,.05,.24);
 dot(eye,0x111721,.024,.005,.043*s,.054,.063,.031,0,20,.08,.19);
 dot(eye,0xffffff,.04,.038,.068*s,.019,.018,.009,.05,12,0,.28);
 dot(eye,0xffebbe,-.004,-.024,.069*s,.008,.008,.004,0,10);
 line(g,0x8a5f35,[[.039,.151,.191*s],[.117,.187,.178*s],[.188,.171,.151*s]],.009,16);
}
export function buildPelican(){
 const g=new T.Group();g.name='Pelican';
 const neck=part(g,'Plumage');
 lathe(neck,[[1.776,.05,.25,.227],[1.935,.125,.239,.229],[2.102,.159,.192,.178],[2.311,.162,.15,.136],[2.51,.228,.17,.152],[2.65,.303,.211,.183],[2.726,.349,.16,.151]],(a,t)=>mix(0xeacda0,0xfff9e8,.42+.55*t+.028*cos(22*a+t*3)),36,30);
 for(let i=0;i<12;i++){
  const a=i*tau/12,xx=cos(a),zz=sin(a);
  quill(neck,[[.179+xx*.15,2.39,.136*zz],[.155+xx*.176,2.211,.16*zz],[.106+xx*.235,1.988+.035*sin(4*a),zz*.212]],.046,.021,[xx,0,zz],0xfff9e9,0xecd8b5);
 }
 const head=part(g,'BirdHead');head.position.set(.373,birdHeadY,0);
 lathe(head,[[-.218,-.061,.024,.025],[-.205,-.046,.142,.129],[-.136,-.024,.226,.195],[-.021,-.014,.276,.234],[.097,-.024,.271,.233],[.19,-.043,.228,.194],[.246,-.053,.152,.126],[.273,-.054,.007,.006]],(a,t)=>mix(0xe2c49c,0xfff9e7,.23+.8*T.MathUtils.smoothstep(t,0,.51)),48,34);
 bill(head);
 const crest=part(head,'Crest');crest.position.set(-.169,.094,0);
 for(let s of [-1,1]){
  eye(head,s);
  for(let i=0;i<5;i++){
   const z=s*(.05+.033*i);
   quill(crest,[[.124,.031,z],[.002,.024-.019*i,z*1.11],[-.216+.041*i,.046-.051*i,z*.79]],.055,.029,[0,.2,s],0xfffae6,i%2?0xe8cc99:0xffe3ac)
  }
 }
 // Long central rectrices arc past the passenger's coat. The shorter upper
 // coverts overlap their roots, keeping a single flowing outline in profile.
 const tail=part(g,'Tail');tail.position.set(-.979,1.563,0);
 for(let i=0;i<13;i++){
  const a=(i-6)/6;
  const len=.916-.194*a*a+.023*cos(i*2.87);
  quill(tail,[[.108,.006,a*.149],[-.207,.012,a*.178],[-.55,.069-.058*a*a,a*.236],[-len,.142-.125*a*a+.046*cos(i*2.87),a*.285]],.072,.052,[0,1,0],0xf3ecda,Math.abs(a)>.65?0x273740:0xeee3cb)
 }
 for(let i=0;i<8;i++){
  const a=(i-3.5)/3.5;
  quill(tail,[[.076,.073,a*.123],[-.216,.116,a*.176],[-.45,.144,a*.202],[-.727+.128*a*a,.19+.042*cos(i*2.97),a*.239]],.069,.047,[0,1,0],0xd1c7ae,0xfff9e9)
 }
 // Smaller layered coverts round off the opening at the end of the robe.
 for(let j=0;j<16;j++){
  const angle=tau*j/16,h=cos(angle),side=sin(angle),reach=.583+.038*cos(4*angle+.7);
  quill(tail,[[-.057,.028+h*.067,.103*side],[-.275,.042+h*.11,.208*side],
    [-.429,.061+h*.113,.234*side],[-reach,.078+.089*h+.021*sin(5*angle),.22*side]],
    .064,.027,[0,h,side],0xd8be91,h>-.35?0xfff9e7:0xc7bba8)
 }
 // Each primary folds independently around the leather handlebar grip.
 const tips=part(g,'GrippingFeathers');
 for(let s of [-1,1]){
  dot(tips,0xf3e9d4,.347,1.414,.338*s,.103,.067,.094,-.42,18);
  for(let k=0;k<5;k++){
   let z=(.27+k*.032)*s;
   quill(tips,[[.311,1.435,z],[.407,1.411,z],[.453,1.381,z],[.448,1.336,z],[.421,1.319,z]],.022,.019,[.3,1,0],0xfbf0d9,k===4?0x344149:0x746656)
  }
  for(let k=0;k<4;k++){
   const z=(.284+k*.032)*s;
   quill(tips,[[.267,1.472,z],[.33,1.473,z],[.42,1.423,z]],.032,.015,[0,1,0],0xe9d3a9,0xfff9e3)
  }
 }
 return g
}
