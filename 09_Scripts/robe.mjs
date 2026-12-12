import {birdHeadY} from './pelican.mjs';
import * as T from '../vendor/three.module.js';
import {v,tau,part,cos,sin,PI,pow,mix,dot,line,fit,surface,lathe,quill} from './tailor.mjs';
const dark=0x203139,gold=0xffc45a,jade=0x18a79e,red=0xae251e,maroon=0x7e161b;
function cuff(g,s){
 // Cross-section axes ease from a broad inset armhole into the elbow.
 // x, y, lateral centre, depth, breadth, pitch, angle of the outer seam
 const rows=[
  [-.035,1.829,.165,.15,.139,.51,.06],
  [-.045,1.82,.273,.158,.144,.48,.58],
  [-.047,1.788,.346,.151,.136,.42,1.12],
  [-.036,1.728,.391,.143,.115,.41,1.43],
  [.016,1.644,.421,.13,.104,.63,1.53],
  [.077,1.582,.425,.125,.104,.925,1.58],
  [.153,1.547,.411,.117,.097,1.107,1.64],
  [.21,1.522,.394,.115,.095,1.1,1.66],
  [.244,1.501,.387,.107,.094,1.035,1.68],
  [.286,1.465,.362,.101,.088,.96,1.66],
  [.325,1.439,.349,.097,.081,.93,1.63]
 ];
 function shell(a,t,pad=0){
  const [x,y,z,w,h,pitch,roll]=fit(rows,t);
  const fold=.004*sin(a*7+sin(9*t))+.003*cos(a*3-19*t)
     +.008*Math.exp(-(((t-.49)/.141)**2))*sin(48*t-2.2*cos(a))*Math.max(0,cos(a));
  const radial=cos(a)*(w+pad+fold),across=sin(a)*(h+pad+fold);
  const sag=.021*(1-cos(a))*.5*Math.exp(-(((t-.49)/.18)**2));
  return v(x+radial*cos(pitch)-across*sin(pitch)*cos(roll),
           y+radial*sin(pitch)+across*cos(pitch)*cos(roll)-sag,
           (z+across*sin(roll))*s);
 }
 surface(g,40,50,(a,t)=>[shell(a,t),mix(0x942223,0xe83f21,.54+.24*cos(a)+.095*sin(6*a+13*t))],s<0);
 for(const [t,w,c] of [[.36,.013,gold],[.391,.008,0xffd079],[.73,.015,gold],[.775,.216,dark],[.788,.015,gold],[.946,.027,gold],[.997,.043,0xffedd1]]){
  surface(g,32,4,(a,h)=>[shell(a,t+h*w,.004),c],s<0)
 }
 // Shoulder shaping and two sewn darts lead from the yoke into the sleeve.
 for(const angle of [1.86,2.16]){
  line(g,0xa42a1b,Array.from({length:10},(_,i)=>[...shell(angle+.068*sin(i*.41),.113+.023*i,.001)]),.0028,10,4)
 }
 for(let j=0;j<12;j++){
  const p=shell(tau*j/12,.876,.009);
  dot(g,j%2?gold:jade,...p,.011,.011,.011,-.42,8)
 }
 for(let i=0;i<8;i++){
  const a=PI*.5+tau*i/8,pt=shell(a,.548,.006);
  dot(g,0xf9a246,...pt,.011,.011,.011,0,8);
  for(let j=0;j<5;j++){
   const b=tau*j/5,p=shell(a+cos(b)*.213,.548+sin(b)*.047,.006);
   dot(g,j%2?0xf8a33d:0xf17a26,...p,.008,.01,.008,b,7)
  }
 }
}
export function buildRobe(){
 const g=new T.Group();g.name='VermilionSilk';
 const robe=part(g,'Robe');
 // The seat, breast and collar retain their old coordinates. A separate
 // posterior radius shapes the rump instead of scaling the complete rider.
 const outline=[
  [1.182,-.205,.124,.12,0],[1.213,-.195,.297,.24,.043],
  [1.317,-.213,.49,.306,.251],[1.451,-.207,.59,.347,.409],
  [1.579,-.195,.629,.371,.471],[1.694,-.16,.587,.358,.476],
  [1.81,-.083,.474,.338,.419],[1.912,.002,.374,.291,.135],
  [2.015,.095,.291,.253,0],[2.055,.123,.226,.214,0]
 ];
 function cut(a,t,edge=0){
  const [y,x,rad,wide,train]=fit(outline,t),ca=cos(a),sa=sin(a);
  const back=Math.pow(Math.max(0,-ca),1.46);
  const fold=.008*sin(15*a+3*t)*sin(t*PI)+.003*sin(21*a-t*4.6);
  const xx=x+ca*(rad+edge+fold)-train*back;
  const wrap=T.MathUtils.smoothstep(t,.035,.151)*(1-T.MathUtils.smoothstep(t,.254,.51));
  const side=wrap*T.MathUtils.smoothstep(Math.abs(sa),.13,.69)*Math.exp(-(((xx+.018)/.317)**2));
  const lift=.044*side+.033*back*sin(PI*t);
  const zz=sa*(wide+edge+fold)+Math.sign(sa)*side*(.133+.04*ca);
  return v(xx,y+lift+.005*sin(a*3+1.4),zz)
 }
 surface(robe,96,54,(a,t)=>[cut(a,t),mix(maroon,0xe73e20,.49+.28*sin(t*PI)+.11*sin(a*15+3*t)+.095*cos(a))],true);
 for(const [t,w,c] of [[.17,.043,dark],[.195,.013,gold],[.237,.009,0xf8ae3c],[.534,.113,dark],[.536,.012,gold],[.634,.012,gold],[.816,.013,gold],[.866,.061,0x801616],[.893,.019,gold],[.947,.044,0xffefd6]]){
  surface(robe,96,4,(a,h)=>[cut(a,t+h*w,.006),c],true)
 }
 for(let j=0;j<25;j++){
  const a=tau*j/25,p=cut(a,.588,.014);let o=dot(robe,gold,...p,.016,.033,.035,0,13,.47,.35);o.rotation.y=-a;
  o=dot(robe,j%2?jade:0xb56624,...cut(a,.588,.027),.012,.021,.023,0,12);o.rotation.y=-a
 }
 // Ridge of folded fabric and small knotted buttons across the breast.
 line(robe,gold,Array.from({length:12},(_,i)=>[...cut(.47*i/11,.88-.227*i/11,.009)]),.005);
 for(let i=0;i<4;i++)dot(robe,0xfbba55,...cut(.09+i*.112,.846-.055*i,.016),.013,.012,.011,0,9);
 const vest=part(g,'WingSilk');
 for(let s of [-1,1])cuff(vest,s);
 // Passenger saddle and the bound cloth across the back.
 dot(robe,0x603324,-.58,1.79,0,.307,.104,.291,.253,24);
 dot(robe,0xd78a36,-.573,1.821,0,.284,.078,.268,.243,24);
 dot(robe,0x663032,-.577,1.84,0,.28,.071,.272,.196,24);
 const hat=part(g,'BirdHat');hat.position.set(.373,birdHeadY,0);
 lathe(hat,[[.164,-.054,.226,.196],[.195,-.051,.229,.194],[.227,-.054,.212,.177],[.272,-.062,.191,.158],[.302,-.082,.158,.137],[.32,-.104,.109,.103],[.322,-.098,.004,.004]],(a,t)=>mix(0x8a171d,red,.67+.195*cos(a*7)),36,20);
 lathe(hat,[[.17,-.051,.235,.199],[.214,-.05,.229,.19],[.237,-.05,.222,.182]],dark,36,6);
 for(let j of [0,1]){
  lathe(hat,[[.172+j*.049,-.05,.238-j*.009,.201-j*.008],[.185+j*.049,-.05,.237-j*.01,.201-j*.01]],gold,36,2)
 }
 dot(hat,gold,.178,.213,0,.023,.048,.046,0,14);
 dot(hat,jade,.196,.216,0,.018,.034,.033,0,14);
 dot(hat,gold,-.109,.329,0,.044,.026,.043,0,15);
 for(let s of [-1,1]){
  line(hat,0xffad40,[[-.111,.33,0],[-.06,.31,s*.138],[-.052,.235,s*.184]],.005);
  dot(hat,0xffcb59,-.055,.204,s*.196,.025,.026,.009,0,10);
 }
 const knot=part(hat,'HatRibbons');knot.position.set(-.254,.215,0);
 for(let k=0;k<2;k++){
  surface(knot,10,24,(a,t)=>{
   const b=sin(t*6)*.025;
   return [v(-(.34-.04*k)*t,.045*sin(t*4.7)-.029*t-.052*k*t+.023*cos(a)*(1-.7*t*t*t),b+.043*k+.006*sin(a)),Math.abs(cos(a))>.93?gold:k?red:0xb72920]
  })
 }
 return g
}
