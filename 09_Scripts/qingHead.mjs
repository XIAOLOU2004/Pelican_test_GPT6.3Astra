/**
 * Qing travelling dress. The six gores, silk knot and shaved front draw on
 * https://www.chinasilkmuseum.com/zggd/info_21.aspx?itemid=2811
 * https://www.dpm.org.cn/research_talk/251907.html
 * https://www.dpm.org.cn/collection/embroider/231414.html
 * The blue-black silk, small forehead ornament and bindings are scenic choices.
 * Measurements below use millimetres in the approved traveler's head frame.
 */
import * as T from '../vendor/three.module.js';
import {buildTravelerHead} from './travelerHead.mjs';
import {v,part,put,painter,tau,Y} from './shapes.mjs';
const {sin,cos,PI,pow,abs,max,min,exp}=Math;
const mix=(a,b,t)=>a+(b-a)*t,C=c=>new T.Color(c);
const smooth=t=>T.MathUtils.smootherstep(t,0,1);
const fabric=new T.MeshStandardMaterial({color:0xffffff,roughness:.56,side:T.DoubleSide});
const hair=new T.MeshStandardMaterial({color:0xffffff,roughness:.51,side:T.DoubleSide});
const gilt=new T.MeshStandardMaterial({color:0xc99150,metalness:.51,roughness:.36});
const jade=new T.MeshStandardMaterial({color:0x76ac96,roughness:.246});
const thread=new T.MeshStandardMaterial({color:0x982933,roughness:.59});
function mesh(g,n,k,fn,finish=fabric){
 const b=painter(g,'Silk');
 b.grid(n,k,(u,t,i,j)=>{
  const [p,c]=fn(u,t,i,j);
  return [p.multiplyScalar(.001),c]
 },true);
 b.end().material=finish
}
function bead(g,p,r,c){
 const o=put(g,new T.SphereGeometry(1,16,10),c,p.clone().multiplyScalar(.001));
 o.scale.set(r[0]*.001,r[1]*.001,r[2]*.001);return o
}
function stitch(g,points,diam,c,n=24,k=5){
 const line=new T.CatmullRomCurve3(points.map(p=>p.clone().multiplyScalar(.001)));
 return put(g,new T.TubeGeometry(line,n,diam*.0005,k),c)
}
function cap(g){
 // Six separately curved and piped satin panels. The lower edge recedes
 // towards the ears, leaving the smooth brow and temple hairline exposed.
 function oval(a,y,k,dx=0){
  const f=cos(a);
  return v(-16+dx+(f>0?161*pow(f,.756):164*f)*k,y,153*k*sin(a))
 }
 function crown(a,t){
  const phi=t*PI*.5,side=cos(a),seam=.5-.5*cos(a*6);
  const y=75+22*side+(144-22*side)*sin(phi);
  const r=pow(max(0,cos(phi)),.851)*(1.019-.022*seam+.005*cos(a*12));
  return oval(a,y,r,-11*sin(phi))
 }
 for(let i=0;i<6;i++){
  const start=(i-.5)*tau/6;
  mesh(g,16,22,(u,t)=>{
   const a=start+u*tau/6;
   const bright=(.41+.156*cos(2*a+.78)+.057*sin(3*a+t*PI))*sin(PI*u)**.618;
   const col=C(i%2?0x131d2c:0x162537).lerp(C(0x364d64),bright*(.76+.24*sin(PI*t)));
   col.multiplyScalar(.84+.14*t+.049*sin(a*78+sin(PI*t)*2));
   return [crown(a,t),col]
  });
  stitch(g,Array.from({length:13},(_,j)=>crown(start,.963*j/12)),3.86,0x405064,21);
 }
 const low=(a,t,k)=>oval(a,46+22*cos(a)+t*33.2,k);
 const rings=[[0,.918,0x501b26],[0,1.018,0x762431],[.072,1.046,0xab4534],
  [.113,1.05,0x312631],[.192,1.05,0x293344],[.755,1.049,0x202c39],
  [.898,1.044,0x243449],[.965,1.039,0x394450],[1,1.025,0x2d3541],[1,.969,0x171c25]];
 mesh(g,96,rings.length-1,(u,t,i,j)=>{
  const [h,k,c]=rings[j],a=u*tau;
  return [low(a,h,k),C(c).multiplyScalar(.982+.061*cos(48*a+j*.35))]
 });
 for(const t of [.208,.871]){
  mesh(g,96,1,(u,w)=>[low(tau*u,t+.043*w,1.053),w?0xeabd74:0x9e683b])
 }
 for(let i=0;i<24;i++){
  const angle=i*tau/24;
  for(const s of [-1,1])mesh(g,5,1,(u,t)=>{
   const a=angle+.064*(2*u-1);
   return [low(a,.531+s*.166*sin(PI*u)+.038*t,1.051),0x72624e]
  })
 }
 // Fine gilded bezel around a small green front clasp, not a rank badge.
 bead(g,v(153.1,86.2,0),[4.88,14.6,13.2],gilt);
 bead(g,v(156.4,86.2,0),[5.41,11.7,10.6],jade);
 for(let j=0;j<8;j++){
  const a=j*PI/4;
  bead(g,v(155.5,86.2+13.45*sin(a),12*cos(a)),[1.46,1.47,1.47],gilt)
 }
 // Coiled crimson silk forms the button on top of the gathered panels.
 bead(g,v(-27,217,0),[25.6,6.9,25.6],0x141c26);
 bead(g,v(-27,221,0),[22.3,5.5,22.3],gilt);
 bead(g,v(-27,233,0),[18.77,15.5,18.77],thread);
 for(let j=0;j<16;j++){
  const b=j*PI/8;
  stitch(g,Array.from({length:9},(_,i)=>{
   const a=PI*(i/8-.5),r=18.41*cos(a),q=b+.474*sin(a);
   return v(-27+r*cos(q),233+15.06*sin(a),r*sin(q))
  }),2.1,j%2?0x781e2a:0xbc3c36,11,5)
 }
}
// Only the posterior part of the scalp carries hair. The contours are
// taken from the negative-X half of the original skin's cross sections.
function occiput(g){
 const rows=[[-113,3,-96,111],[-89,-4,-126,125],[-66,-9,-149,136],
  [-39,-11,-163,143],[-10,-12,-171,144],[17,-13,-172,142],[44,-14,-169,144],
  [75,-16,-161,145],[111,-21,-147,136]];
 function surface(a,t,d){
  const lower=-102+92*pow(abs(a),2.353);
  const y=mix(lower,44+24*abs(a),t);
  let i=0;while(i<rows.length-2&&rows[i+1][0]<y)i++;
  const L=rows[i],R=rows[i+1],k=(y-L[0])/(R[0]-L[0]);
  const [x,b,w]=L.slice(1).map((q,j)=>mix(q,R[j+1],k));
  const phi=a*(1.104+.242*t);
  const h=(11.2+7.1*exp(-a*a*14)+d)*smooth(t*7)*smooth((1-abs(a))*11)-2.12;
  return v(x-(x-b+h)*cos(phi),y,(w+h)*sin(phi))
 }
 mesh(g,62,19,(u,t)=>{
  const a=u*2-1;
  const col=C(0x211a21).lerp(C(0x53352b),.243+.12*cos(41*a+t*3));
  return [surface(a,t,1.13*sin(a*43)),col]
 },hair);
 for(const s of [-1,1])for(let j=0;j<11;j++){
  mesh(g,4,13,(u,t)=>{
   const a=s*mix(.025+(j+.5)*.079,.052,t)+.061*(u-.5)*(1-.68*t);
   const h=mix(.947,.374-.214*cos(j*.298),t);
   const r=3.41*sin(u*PI)*sin(PI*t)**.52-1.03;
   return [surface(a,h,r),C(0x241b22).lerp(C(0x513833),u*.63)]
  },hair)
 }
 bead(g,v(-165,-32,0),[25,32,37],0x221b22)
}

// All paths in this section are local to the hanging knot. Counter-rotate
// the Queue joint in the scene to keep gravity independent of head turns.
function plait(root){
 const g=part(root,'Queue');g.position.set(-.177,-.032,0);
 const guide=new T.CatmullRomCurve3([
  v(5,5,0),v(-16,-3,0),v(-32,-28,0),v(-43,-81,3),v(-66,-162,9),
  v(-102,-242,12),v(-128,-341,7),v(-153,-456,-1),v(-179,-562,-5),
  v(-209,-673,1),v(-226,-754,8),v(-243,-825,14),v(-277,-917,23)
 ]);
 const path=u=>guide.getPointAt(u);
 function axes(u){
  const along=guide.getTangentAt(u);
  const normal=v(0,0,1).cross(along).normalize();
  return [normal,along.clone().cross(normal).normalize()]
 }
 const ropeAngle=t=>tau*(5.414*t+1.434*t*t);
 function strand(t,index){
  const u=.027+t*.861,p=path(u),[x,z]=axes(u);
  const a=ropeAngle(t)+index*tau/3;
  const w=(1-.405*t)*(.81+.19*sin(PI*t)**.34);
  return p.addScaledVector(z,14.7*w*sin(a)).addScaledVector(x,7.38*w*sin(2*a))
 }
 // Three strands cross in alternation; each crosses once above and once
 // below its neighbours. Use each strand's own tangent at the crossovers.
 for(let j=0;j<3;j++){
  const sections=Array.from({length:181},(_,k)=>{
   const t=k/180,p=strand(t,j);
   const along=strand(min(1,t+.001),j).sub(strand(max(0,t-.001),j)).normalize();
   const x=v(0,0,1).cross(along).normalize(),z=along.clone().cross(x).normalize();
   const r=(12.9-5.19*t)*(.839+.161*sin(PI*t)**.36);
   return {p,x,z,r}
  });
  mesh(g,9,180,(u,t,i,k)=>{
   const {p,x,z,r}=sections[k],a=u*tau;
   const tone=C([0x251c22,0x211b23,0x2c2024][j]).lerp(C(0x604338),.104+.093*cos(2*a+ropeAngle(t)));
   return [p.clone().addScaledVector(x,r*cos(a)).addScaledVector(z,r*1.016*sin(a)),tone]
  },hair)
 }
 function binding(u,len,r,c){
  mesh(g,18,6,(s,t)=>{
   const k=u+(t-.5)*len,[x,z]=axes(k),a=tau*s;
   const d=r*(1+.037*cos(t*PI*6)+.074*sin(t*PI));
   return [path(k).addScaledVector(x,d*cos(a)).addScaledVector(z,d*sin(a)),c]
  })
 }
 binding(.027,.04,23.6,0x2a1e26);
 binding(.042,.007,24.4,0x8d3031);
 binding(.888,.032,15.01,0x8d2930);
 for(const t of [.878,.899])binding(t,.004,16.63,0xcc824a);
 // Loosened brush at the end of the queue.
 for(let j=0;j<8;j++){
  const angle=j*tau/8;
  mesh(g,7,13,(s,t)=>{
   const k=.886+.114*t*(.84+.157*sin(1.55*j)),[x,z]=axes(k),a=s*tau;
   const w=7.66+4.89*sin(PI*t)+2*t,r=(1-t**2)*6.53;
   return [path(k).addScaledVector(x,w*cos(angle)+r*cos(a))
    .addScaledVector(z,w*sin(angle)+r*sin(a)),j%2?0x291e24:0x342329]
  },hair)
 }
}
export function buildQingHead(){
 const root=buildTravelerHead();root.remove(...root.children.slice(15));
 occiput(root);cap(root);plait(root);
 return root
}
