/**
 * 唐段原创书生 • 以毫米雕刻截面和局部起伏，输出统一米制坐标。
 * 正面 +X，镜头侧 +Z。左右眼沿各自中心压缩可作眨眼。
 * 黑罗软脚幞头的巾子和系结参考故宫《巾子幞头》
 * https://www.dpm.org.cn/lemmas/239535.html
 * 面貌、饰扣、眉眼与布纹由造型曲线原创。
 */
import * as T from '../vendor/three.module.js';
const {PI,exp,sin,cos,sqrt,pow,abs,min,max}=Math;
const tau=2*PI,C=c=>new T.Color(c),clamp=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
const G=(a,w)=>exp(-((a/w)**2));
const smooth=t=>clamp(t)**2*(3-2*clamp(t));
const base=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.71});
const gloss=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.31});
const foil=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.36,metalness:.61});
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
function face(y,z){
  const [f,c,,w]=profile(skull,y);
  return c+(f-c)*pow(max(0,1-(z/w)**2),.362)+height(y,z);
}
function skin(y,z,front=1){
  const g=(l,w,h,d)=>G(abs(z)-l,w)*G(y-h,d);
  const col=C(0xefad7d).lerp(C(0xffce96),.36*g(0,97,47,88))
    .lerp(C(0xe5755b),.52*g(85,39,-45,25)+.38*g(0,28,-55,15))
    .lerp(C(0xb2553d),.41*g(0,30,-69,7)+.34*g(61,36,7,15)+.25*g(0,32,-128,8))
    .lerp(C(0x984832),.34*g(50,8,-97,7)+.26*smooth((y-50)/59));
  return col.lerp(C(0xbb6953),.44*(1-front)+.35*smooth((-y-156)/33));
}
function cranial(y,a){
  const [f,c,b,w]=profile(skull,y),z=sin(a)*w,m=cos(a);
  const x=m>0?c+(f-c)*pow(m,.724)+height(y,z)*smooth(m*4):c+(c-b)*m;
  return [x,y,z,skin(y,z,smooth(m*1.3))];
}
function cheeks(g){
  patch(g,108,76,(u,v)=>{
    const a=tau*(u-.5);
    // Extra rings concentrate samples around the eyes and nose.
    const y=profile([[0,-185],[.06,-174],[.24,-112],[.40,-64],[.62,3],[.79,65],[.94,166],[1,189]],v)[0];
    return cranial(y,a-.56*sin(a));
  });
}
// Irises and whites are drawn onto a convex almond-shaped patch. Their contours
// share the eyelid function, so iris edges cannot protrude through the upper lid.
function eye(g,s){
  const a=34.7,mid=60,cy=-6,group=new T.Group();
  group.name=s>0?'EyeR':'EyeL';group.userData.pivot=true;
  group.position.set(.001*face(cy,mid),cy*.001,s*mid*.001);g.add(group);
  const align=s>0;
  function bounds(z){
    const k=(z-mid)/a;
    const sz=pow(max(0,1-k*k),.73),m=cy+2.6*k;
    return [m-11.4*sz,m+16.3*sz,k,sz];
  }
  function cornea(y,z){
    const [bottom,top,k,sz]=bounds(z);
    const v=(y-bottom)/max(.1,top-bottom);
    return face(y,z)+1.3+sz*(4+6.8*max(0,4*v*(1-v)))+1.5*k;
  }
  patch(group,22,7,(u,v)=>{
    const z=mid+(2*u-1)*a,[l,h,,sz]=bounds(z),y=mix(l,h,v);
    const c=C(0xfff6e0).lerp(C(0xe79a83),.49*(1-sz)+.32*v**4);
    return [cornea(y,z),y,s*z,c];
  },align,gloss);
  for(const [z0,y0,rz,ry,extra,baseColor] of [[58.5,-3.6,15.85,15.82,.88,0x522516],[58.5,-3.6,10.7,11.3,1.66,0x1f1111],[56+2*s,1.1,3.61,3.82,2.46,0xfffefa],[65,-9.3,1.73,1.73,2.33,0xffd192]]){
    patch(group,extra<2?18:9,extra===.88?6:3,(u,v)=>{
      const k=u*2-1,z=z0+k*rz,h=ry*sqrt(max(0,1-k*k)),[lo,hi]=bounds(z);
      const y=mix(max(lo,y0-h),min(hi,y0+h),v);
      const r=Math.hypot(k,(y-y0)/ry);
      const col=extra===.88?C(baseColor).lerp(C(0xc47a32),.87*(1-v)).lerp(C(0x210f0d),smooth((r-.72)/.25)):C(baseColor);
      return [cornea(y,z)+extra,y,s*z,col];
    },align,gloss);
  }
  for(const top of [false,true]){
    patch(group,24,4,(u,v)=>{
      const z=mid+a*(2*u-1),[l,h,k,sz]=bounds(z),line=top?h:l;
      const y=line+(top?1:-1)*v*(1+(top?7:5)*sz);
      const x=mix(cornea(line,z)+.36,face(y,z)+.24,v)+1.7*sin(v*PI)*sz;
      const c=C(top?0xba6550:0xd78962).lerp(skin(y,z),v);
      return [x,y,s*z,c];
    },top===align);
    patch(group,28,2,(u,v)=>{
      const z=mid+a*(2*u-1),[l,h,k,sz]=bounds(z),line=top?h:l;
      const w=(top?4:1.67)*pow(sin(u*PI),.42)*(1+.28*k);
      const y=line+(v-.38)*w;
      const x=cornea(line,z)+1.41+.63*sin(v*PI);
      return [x,y,s*z,top?0x321717:0x85412c];
    },align);
  }
  // When the eye pivots close, a slim dark line remains visible on the skin.
  patch(g,24,2,(u,v)=>{
    const z=mid+a*.947*(2*u-1),y=cy-1.85*sin(PI*u)+2.84*(v-.5)*sin(PI*u);
    return [face(y,z)+.83,y,s*z,0x58372c];
  },align);
  // Brow arches are part of the immobile face, separate from animated lids.
  patch(g,24,4,(u,v)=>{
    const z=22+82*u,y=29+10*sin(PI*u*.98)-1.5*u+s*2*G(u-.45,.53)+(v-.5)*(1+10.7*pow(sin(PI*pow(u,.69)),.65));
    const c=C(0x281620).lerp(C(0x592922),.45*v);
    return [face(y,z)+1.1+2*sin(PI*v),y,s*z,c];
  },align);
}
function smile(g){
  function lip(z){
    const k=z/50,s=pow(max(0,1-k*k),.73),mid=-109+11*k*k+1.36*k;
    return [mid-4.9*s,mid+4.3*s+1.3*G(z,11),s];
  }
  patch(g,28,4,(u,v)=>{
    const z=100*u-50,[lo,hi,s]=lip(z),y=mix(lo,hi,v);
    return [face(y,z)+1.35+s*sin(PI*v),y,z,C(0x45171b).lerp(C(0x9c3b32),.45*(1-v))];
  });
  patch(g,24,3,(u,v)=>{
    const z=84*u-42,[lo,hi,s]=lip(z),y=hi-(1-v)*4.43*(1-(z/42)**4);
    return [face(y,z)+2.9,y,z,C(0xffeed6).lerp(C(0xe5ad84),v*.63)];
  });
  for(const top of [false,true]){
    patch(g,28,5,(u,v)=>{
      const z=100*u-50,[l,h,s]=lip(z),y=(top?h:l)+(top?1:-1)*v*s*(top?6+1.44*G(abs(z)-10,7):9.5);
      const x=face(y,z)+(1-v)*3+.37+(top?2.36:3.64)*s*sin(v*PI);
      const col=C(top?0xa74833:0xd15d44).lerp(skin(y,z),v*v).lerp(C(0xffc098),top?0:.49*G(z,16)*sin(v*PI));
      return [x,y,z,col];
    },top);
  }
  for(const s of [-1,1]) {
    patch(g,14,4,(u,v)=>{
      const z=8+14*u,y=-66+3*sin(PI*u)+(v-.54)*4.4*sin(PI*u);
      return [face(y,z)+1.46,y,s*z,C(0x632d20).lerp(C(0xa9553c),v)];
    },s>0);
  }
}
function ear(g,s){
  patch(g,32,14,(u,v)=>{
    const a=tau*u,m=sin(a),q=cos(a),x=-21+22*q*v-9*m*v+2.5*sin(3*a)*v;
    const y=-39+37*m*v-3*q*v,z=148-10*q*v+2.7*m*v+3*G(q-.28,.49)*G(v-.49,.2)+profile([[0,0],[.23,2],[.4,5],[.5,2],[.64,4],[.80,13],[.90,11],[1,-24]],v)[0];
    const c=skin(y,z).lerp(C(0xe08161),.53).lerp(C(0x9e422d),.67*G(v,.43)+.3*G(v-.54,.08)+.38*G(q-.67,.41)*G(v-.28,.26)).lerp(C(0xffb380),.7*G(v-.83,.11));
    return [x,y,s*z,c];
  },s>0);
}
function hair(g){
  function scalp(a,y,extra=0) {
    const p=cranial(y,a),m=cos(a),n=sin(a);
    const depth=5+extra+4*G(y-55,77)+5*smooth(-m);
    const x=p[0]+depth*m,z=p[2]+depth*n;
    const c=C(0x21161c).lerp(C(0x472826),.42*G(y-33,31)+.11*cos(35*a+y*.037));
    return [x,y,z,c];
  }
  function edge(a){
    return profile([[0,105],[.46,97],[.73,83],[.90,60],[1,38],[1.14,22],
     [1.25,-15],[1.33,-54],[1.409,-24],[1.56,0],[1.79,-9],[1.95,-65],
     [2.15,-92],[2.44,-106],[2.91,-110],[PI,-122]],abs(a))[0];
  }
  patch(g,108,16,(u,v)=>{
    const a=tau*(u-.5),y=mix(edge(a),158,v);
    return scalp(a,y,v<.02?-14:1.1*sin(31*a+.022*y)-7*smooth((y-58)/21));
  });
  for(const s of [-1,1]){
    for(const [from,to,tip,wide] of [[1.25,.84,-18,.08],[1.32,1.04,-60,.089],[1.39,1.26,-34,.059],[1.92,2.36,-80,.14],[2.16,2.60,-102,.13],[2.38,2.81,-112,.16]]){
      patch(g,6,14,(u,v)=>{
        const y=mix(tip,126,v),w=wide*pow(sin(v*PI),.6);
        const t=mix(from,to,v)+.045*sin(v*PI)+w*(2*u-1);
        const [x,,z]=scalp(s*t,y,4.6*sin(PI*u)*pow(sin(v*PI),.3)-1-16*smooth((y-50)/23));
        const c=C(0x26161a).lerp(C(0x50302c),.8*G(u-.38,.17)*sin(v*PI));
        return [x,y,z,c];
      },s>0);
    }
  }
}
function round(g,center,radii,col,material=base,tilt=0){
  patch(g,16,10,(u,v)=>{
    const [x,y,z]=center,[rx,ry,rz]=radii,a=tau*u,b=PI*(v-.5);
    const dx=rx*cos(a)*cos(b),dy=ry*sin(b);
    return [x+dx*cos(tilt)-dy*sin(tilt),y+dx*sin(tilt)+dy*cos(tilt),z+rz*sin(a)*cos(b),col];
  },true,material);
}
function headdress(g){
  // Two layers of folded black silk over the raised inner support.
  const rows=[[0,141,-195,151],[.1,150,-198,157],[.23,146,-187,154],[.43,128,-170,148],
    [.53,94,-161,128],[.62,48,-151,107],[.77,30,-137,94],[.91,7,-115,72],
    [.983,-31,-80,30],[1,-56,-56,0]];
  function cap(a,v,extra=0){
    const [front,back,width]=profile(rows,v),m=cos(a),n=sin(a);
    const bottom=51+31*m+2*m*m+6*cos(2*a);
    let y=mix(bottom,302,v);
    y+=11*G(v-.88,.22)*(1-2*G(width*n,32))-10*m*G(v-.57,.2);
    const fold=1.6*sin(a*6+v*4)+2.6*sin(a*9-v*6)+1.1*cos(18*a+v*9);
    const depth=extra+fold*(1-v)*smooth(v*8);
    const x=mix(back,front,.5+.5*m)+depth*m;
    const z=(width+depth)*n;
    const c=C(0x191a26).lerp(C(0x414055),.3*G(v-.44,.14)+.28*G(v-.91,.18)+.12*sin(6*a+v*5));
    return [x,y,z,c];
  }
  patch(g,72,36,(u,v)=>cap(tau*u,v));
  patch(g,72,16,(u,v)=>{
    const a=tau*u,t=.024+v*(.268+.026*cos(a)-.049*sin(a));
    const [x,y,z]=cap(a,t,5.1+2.7*sin(v*PI*3.5+a*2)+2*sin(v*PI)-10*G(v,.035));
    const c=C(0x20202f).lerp(C(0x434255),.31*sin(v*PI)**2+.25*G(v-.14,.1)).lerp(C(0x545262),.4*G(v-.10,.047));
    return [x,y-10,z,c];
  });
  // Scarf knot at the back with two soft feet swept by the breeze.
  round(g,[-188,65,0],[27,35,53],0x20212e);
  round(g,[-209,60,7],[19,31,23],0x2d2c3b,base,.3);
  for(const s of [-1,1]){
    const trail=s>0?179:139;
    patch(g,14,28,(u,v)=>{
      const a=u*tau,m=cos(a),n=sin(a),wave=sin(PI*v);
      const width=(19+4*wave)*(.64+.36*smooth(8*v))*sqrt(1-smooth((v-.89)/.11));
      const x=-193-trail*v-21*wave+m*width*(.41-.63*v);
      const y=67-(s>0?84:127)*v-18*wave+8*sin(8*v)+m*width;
      const z=s*(16+v*66+25*wave+n*4.4+m*width*sin(v*7)*.7);
      const c=C(0x21212f).lerp(C(0x474557),.35+.29*sin(v*10+m*2)).lerp(C(0x716868),.55*G(abs(m)-.91,.078));
      return [x,y,z,c];
    },s>0);
  }
  // Small bronze clasp and a single cabochon.
  round(g,[156,111,0],[5.8,14,13],0xd59c58,foil);
  round(g,[160,111,0],[5.1,10,8.5],0x277067,gloss);
}
export function buildTravelerHead(){
  const root=new T.Group();root.name='TravelerHead';
  cheeks(root);smile(root);
  for(const s of [-1,1]){
    ear(root,s);eye(root,s);
  }
  hair(root);headdress(root);
  return root;
}
