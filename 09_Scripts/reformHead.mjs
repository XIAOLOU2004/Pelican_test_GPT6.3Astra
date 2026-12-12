// The facial surfaces are taken directly from the approved model before GLB packing.
// Measurements below are in millimetres in the original head frame.
import {buildTravelerHead} from './travelerHead.mjs';
import {part} from './shapes.mjs';
import * as T from '../vendor/three.module.js';
const {PI,exp,sin,cos,sqrt,pow,abs,min,max}=Math;
const tau=2*PI,C=c=>new T.Color(c),clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
const G=(a,w)=>exp(-((a/w)**2));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const base=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.71});
function patch(parent,nu,nv,point,reverse=true,material=base){
  const pos=[],col=[],idx=[],o=parent.position;
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const [x,y,z,c]=point(i/nu,j/nv);
    pos.push(x*.001-o.x,y*.001-o.y,z*.001-o.z);
    col.push(...(c?.isColor?c:C(c)).toArray());
    if(i&&j) {
      const d=j*(nu+1)+i,a=d-nu-2,b=a+1,k=d-1;
      if(reverse)idx.push(a,k,b,b,k,d);else idx.push(a,b,k,b,d,k);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  parent.add(new T.Mesh(geo,material));
}
// Smooth through measured cross-sections, allowing unequal spacing between rings.
function profile(a,t){
  const n=a.length; let i=0;
  while(i+2<n && t>a[i+1][0])i++;
  const A=a[max(0,i-1)],B=a[i],D=a[i+1],E=a[min(n-1,i+2)];
  const h=D[0]-B[0],u=clamp((t-B[0])/h),v=1-u;
  return B.slice(1).map((p,j)=>{
    j++;
    const q=D[j],s=(q-A[j])/(D[0]-A[0]),r=(E[j]-p)/(E[0]-B[0]);
    return p+(q-p)*u*u*(1+2*v)+h*u*v*(v*s-u*r);
  });
}
// y, anterior line, widest point, posterior line, half-width.
const skull=[
 [-185,83,82,81,1],[-182,104,73,45,29],[-174,118,58,2,52],
 [-159,127,40,-33,75],[-137,129,17,-67,96],[-113,135,3,-96,111],
 [-89,137,-4,-126,125],[-66,138,-9,-149,136],[-39,137,-11,-163,143],
 [-10,136,-12,-171,144],[17,138,-13,-172,142],[44,141,-14,-169,144],
 [75,138,-16,-161,145],[111,125,-21,-147,136],[145,96,-26,-122,110],
 [171,49,-28,-89,73],[185,0,-29,-48,31],[189,-28,-29,-30,1]
];
function height(y,z){
  const a=abs(z),g=(l,w,h,d)=>G(a-l,w)*G(y-h,d);
  // 节制的鼻梁、鼻翼、鼻尖、唇珠、眼窝、颧骨、下颌。
  const nose=(9*G(y-17,34)+21*G(y+22,34)+33*G(y+52,19))*G(a,19.4)
    +15*g(18,11,-59,11)+5*g(0,9,-67,11);
  return nose+6*g(58,44,30,14)-7*g(60,39,-5,19)+10*g(86,33,-43,31)
    -3*g(94,28,-96,25)+6*g(0,54,-85,32)+2*g(0,35,-105,15)+5*g(0,36,-118,12)
    -1.5*g(0,33,-132,9)+4*g(0,34,-154,17)-2.3*g(50,10,-97,9)
    +1.5*g(6,5,-84,11)-.9*g(0,3,-85,9);
}
function cranial(y,a){
  const [f,c,b,w]=profile(skull,y),z=sin(a)*w,m=cos(a);
  const x=m>0?c+(f-c)*pow(m,.724)+height(y,z)*smooth(m*4):c+(c-b)*m;
  return [x,y,z];
}


// Tapered nape, exposed ears, an off-centre part and gently swept forelock.
function cut(g){
 const rootline=[[0,94],[.32,97],[.642,86],[.828,74],[.943,56],[1.102,28],[1.181,13],
  [1.285,-21],[1.341,-36],[1.393,-23],[1.56,3],[1.747,-1],[1.924,-44],[2.087,-70],
  [2.36,-81],[2.845,-89],[PI,-93]];
 const line=a=>profile(rootline,abs(a))[0]+2.15*sin(19*a)+4.53*sin(a*3)+9*G(a-.41,.17);
 const parting=(a,v)=>G(a-.424-.742*v,.047+.038*v)*G(v,.58);
 const points=(a,t,d=0)=>{
  const lift=1-(1-t)**1.512;
  const h=mix(line(a),189,lift);
  const [x,,z]=cranial(h,a);
  const top=smooth((h-47)/128),temple=G(a+.182,.82)*G(t-.318,.312);
  const crest=G(a+.292,1.4)*G(t-.374,.437);
  const fringe=2*cos(a*14+t*4)+1.26*cos(a*27-6*t)+.514*cos(a*45+t*4);
  const depth=5.117+10.6*smooth((h+26)/132)+11.42*temple+fringe-8*parting(a,t)+d;
  const tip=1-smooth((t-.573)/.427);
  return [x+depth*cos(a)*tip-1.96*top,h+(31+d)*top+tip*top*(20.3*crest+fringe-6*parting(a,t)),z+depth*sin(a)*tip-6.6*top]
 };
 const shine=(a,t)=>{
  const w=sin(PI*t);
  const c=C(0x151321).lerp(C(0x35272a),.653+.152*cos(15*a+t*5)+.103*cos(32*a+t*7));
  return c.lerp(C(0x63514a),.176*G(t-.362+.147*sin(3*a),.218)*w).multiplyScalar(1-.523*parting(a,t))
 };
 patch(g,156,34,(u,t)=>{
  const a=tau*(u-.5);
  return [...points(a,t,-13*G(t,.032)),shine(a,t)]
 });
 // Each lock narrows at its ends and overlaps the next along the comb direction.
 const hairMat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.591,side:T.DoubleSide});
 for(let i=0;i<40;i++){
  const side=i<18?1:-1,k=i<18?i:i-18;
  const baseAngle=.423+side*(.053+(side>0?.142:.154)*k);
  const curve=side*(.29+.101*cos(5.198*i)+.186*G(k-2,3.11));
  const width=(.125+.038*cos(6.74*i))*(k<6?1.19:1);
  const n=k<9?.633:.419;
  patch(g,9,19,(u,f)=>{
    const w=sin(f*PI),b=pow(w,.72);
    const angle=baseAngle+curve*sin(f*2.71)+.149*f+(u-.5)*2*width*b;
    const a=Math.atan2(sin(angle),cos(angle));
    const t=.006+f*n+.021*cos(19.73*i)*w;
    const rise=sin(PI*u)**.78*b;
    const d=rise*(k<7?11.5:7.487)-4.348;
    const [x,y,z]=points(a,t,d);
    const c=shine(a,t).lerp(C(0x6a5950),.246*G(u-.341,.207)*G(f-.53,.227)).multiplyScalar(.766+.34*sin(u*PI));
    return [x,y-3.017*(1-f)**5,z,c]
  },true,hairMat)
 }

 // A curved fan, parted above the right brow. Crown volume fades towards the temples.
 for(let j=0;j<8;j++){
  const a=.605-.149*j;
  patch(g,14,26,(u,t)=>{
   const w=sin(t*PI)**.698,angle=a-(.751-.022*j)*cos(t*PI*.5)+.222*sin(t*PI)+(.228+.091*sin(j*3.211))*(u-.5)*2*w;
   const y=.026+.009*j+.611*t-.044*cos(1.792*j)*sin(t*PI);
   const rise=sin(PI*u)**1.31*w*(9.21+3.461*sin(j*1.407));
   const [x,h,z]=points(angle,y,rise+1.95*w-1.96);
   const c=C(0x231b1c).lerp(C(0x614a3a),.301*G(u-.33,.321)*G(t-.412+.042*j,.332));
   return [x+3.742*w,h-8.41*(1-t)**4+rise*.161,z,c]
  },true,hairMat);
 }

}
export function buildReformHead(){
 const root=buildTravelerHead();
 const first=root.children.findIndex(o=>o.geometry?.attributes.position.count===109*17);
 if(first!==15||root.children[28].geometry.attributes.position.count!==73*37)throw Error('Check profile before separating the headwear.');
 root.remove(...root.children.slice(first));
 root.name='ReformHead';
 for(const s of ['L','R'])root.getObjectByName('Eye'+s).name='ReformEye'+s;
 cut(part(root,'SweptHair'));
 return root
}
