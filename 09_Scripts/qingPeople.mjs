/**
 * 三潭印月 · Two adult onlookers. Grounded on y=0 and facing +Z.
 * Ring and sleeve helpers follow our earlier passers-by. The lantern shade
 * uses emissive PBR, and does not require a point light or postprocessing.
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,limb,painter,tau} from './shapes.mjs';
const {PI,cos,sin,abs,pow,min,max}=Math;
const shade=(c,k)=>new T.Color(c).multiplyScalar(k);
const ink=0x231e24, brown=0x76412d, cream=0xffedd1, gold=0xe5ac55, red=0xb14737;
const sides=[-1,1],mix=(x,y,t)=>x+(y-x)*t;
const dot=(g,p,r,c,n=8,m=5)=>{
  const obj=put(g,new T.SphereGeometry(1,n,m),c,v(...p));
  obj.scale.set(...r);return obj;
};
function wire(g,pts,r,c,n=8){
  return put(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>v(...p))),n,r,4),c);
}
function fit(rows,t){
  const u=t*(rows.length-1),j=min(rows.length-2,Math.floor(u)),s=u-j;
  return rows[j].map((b,i)=>{
    const a=rows[max(0,j-1)][i],c=rows[j+1][i],d=rows[min(rows.length-1,j+2)][i];
    return b+s*.5*(c-a+s*(2*a-5*b+4*c-d+s*(3*b-a-3*c+d)));
  });
}
function cloth(g,n,m,fn,c,closed=true){
  const b=painter(g,'Tailored');
  b.grid(n,m,(u,t)=>[fn(u,t),typeof c==='function'?c(u,t):c]);
  const out=b.end();
  if(closed){
    const a=out.geometry.attributes.normal;
    for(let j=0;j<=m;j++){
      const i=(n+1)*j;
      const avg=v().fromBufferAttribute(a,i).add(v().fromBufferAttribute(a,i+n)).normalize();
      a.setXYZ(i,...avg);a.setXYZ(i+n,...avg);
    }
  }
  return out;
}
// Transverse rings, with the seam at the back. Clothing profiles carry the
// position, half-width, half-depth and an optional pleat amplitude.
function cut(rows,a,t,pad=0){
  const [y,x,z,w,d,f=0]=fit(rows,t);
  const pleat=f*(sin(9*a+t*3)+.43*cos(5*a-6*t)) + pad;
  return v(x+sin(a)*(w+pleat),y+.32*f*sin(5*a-t*7),z+cos(a)*(d+pleat));
}
function loft(g,rows,c,n=16,m=rows.length-1){
  return cloth(g,n,m,(u,t)=>cut(rows,tau*(u-.5),t),c);
}


const lady={skin:0xf4b58b,robe:0xf3b572,rim:0x613747,skirt:0xbf5157,limb:0xffc885};
const guest={skin:0xe59a68,robe:0x385269,rim:0x1a303e,skirt:0xc48d5c,limb:0x3d6179};
function head(g,sty){
  const q=new T.Group();g.add(q);
  const girl=sty===lady;
  q.position.set(0,girl?1.407:1.437,.021);
  q.rotation.y=girl?.25:-.226;
  q.rotation.x=girl?.081:-.059;
  const c=sty.skin;
  limb(q,v(0,-.116,-.019),v(0,.081,-.014),.059,.051,c,10);
  const skull=[[0,0,.053,.019,.019],[.015,0,.041,.047,.047],[.048,0,.021,.075,.071],
    [.08,0,.008,.087,.094],[.113,0,.004,.089,.098],[.152,0,.0,.091,.101],
    [.188,0,-.01,.081,.097],[.215,0,-.014,.059,.066],[.227,0,-.012,.006,.01]];
  cloth(q,24,14,(u,t)=>{
    const a=tau*(u-.5),p=cut(skull,a,t);
    // Nasal bridge, cheek and chin are part of the underlying face surface.
    p.z+=Math.exp(-38*a*a)*.029*Math.exp(-(((t-.35)/.124)**2));
    return p;
  },(u,t)=>shade(c,.76+.20*sin(t*PI)+.056*cos(8*PI*u)));
  for(const s of sides){
    dot(q,[s*.088,.085,.002],[.013,.023,.016],c);
    dot(q,[s*.037,.096,.096],[.0125,.0054,.004],ink).rotation.y=s*.29;
    wire(q,[[s*.018,.115,.104],[s*.042,.12,.097],[s*.06,.115,.081]],.0036,ink,4);
    if(girl)dot(q,[s*.091,.051,.008],[.007,.017,.007],0xf5d7ab,6,4);
    if(!girl)wire(q,[[s*.001,.047,.093],[s*.018,.045,.089],[s*.039,.035,.082]],.006,0x4a3027,5);
  }
  wire(q,[[-.023,.033,.088],[0,.031,.093],[.021,.035,.088]],.0037,girl?red:0x814337,5);
  if(girl){
    cloth(q,20,8,(u,t)=>{
      const a=tau*(u-.5),phi=mix(1.735-.592*cos(a)+.096*cos(4*a),.02,t);
      return v(.101*sin(phi)*sin(a),.125+.123*cos(phi),-.015+.129*sin(phi)*cos(a));
    },(u,t)=>shade(ink,.8+.18*cos(7*tau*u+t)));
    // Low chignon. The double pin carries a silk blossom and a string of pearls.
    dot(q,[0,.143,-.126],[.086,.085,.08],0x2d1f27,12,8);
    dot(q,[.002,.191,-.107],[.09,.081,.075],ink,12,6);
    for(const s of sides){
      wire(q,[[0,.222,.05],[s*.062,.189,.078],[s*.089,.129,.03],[s*.092,.1,-.036],[s*.049,.114,-.139]],.017,ink,9);
      limb(q,v(-.114,.218,-.081),v(.124,.196+.012*s,-.03+.012*s),.004,.004,gold,6);
      wire(q,[[s*.057,.165,.081],[s*.08,.107,.047],[s*.079,.069,.033]],.005,ink,4);
    }
    for(let i=0;i<7;i++){
      const a=i*tau/7;
      dot(q,[.092+.022*sin(a),.203+.022*cos(a),-.018],[.016,.013,.012],i%2?0xf46a52:0xff9675,6,4);
    }
    dot(q,[.091,.202,-.004],[.011,.011,.007],gold,6,4);
    for(let i=0;i<5;i++)dot(q,[.123,.187-i*.016,-.019],[.007,.008,.008],cream,6,4);
    wire(q,[[-.089,.164,.035],[0,.192,.096],[.087,.162,.046]],.006,0x904248);
    dot(q,[0,.193,.099],[.012,.011,.006],0x7eaea1);
  }else{
    // Six panels run to a red silk knot. The queue crosses his shoulder.
    loft(q,[[.041,0,-.071,.039,.018],[.076,0,-.068,.073,.039],[.143,0,-.049,.089,.067],
      [.176,0,-.018,.085,.08]],0x261c22,12,4);
    const cap=[[.141,0,-.007,.107,.122],[.169,0,-.009,.11,.125],
      [.202,0,-.014,.105,.119],[.246,0,-.018,.082,.097],
      [.268,0,-.019,.047,.055],[.275,0,-.017,.004,.004]];
    loft(q,cap,(u,t)=>shade(t<.251?0x171b25:0x302932,.8+.14*sin(6*tau*u)),24,10);
    for(let j=0;j<6;j++){
      wire(q,Array.from({length:8},(_,k)=>[...cut(cap,(j+.5)*tau/6,.195+k*.114,.002)]),.002,0x825749,7);
    }
    dot(q,[0,.278,-.017],[.019,.013,.02],red);
    dot(q,[0,.16,.117],[.013,.012,.005],0xbacdb7);
    const queue=new T.CatmullRomCurve3([v(.021,1.61,-.085),v(.044,1.5,-.09),
      v(.08,1.397,-.062),v(.12,1.355,.008),v(.12,1.309,.097),v(.109,1.196,.13),
      v(.119,1.083,.128),v(.103,1.014,.118)]);
    const frames=queue.computeFrenetFrames(38,false);
    for(let i=0;i<3;i++){
      const ps=Array.from({length:39},(_,k)=>{
        const t=k/38;
        return [...queue.getPointAt(t).addScaledVector(frames.normals[k],.010*sin(7*tau*t+i*tau/3))
          .addScaledVector(frames.binormals[k],.009*cos(14*tau*t+i*tau*2/3))];
      });
      wire(g,ps,.0095,[0x1e171e,0x392628,0x211f23][i],45);
    }
    loft(g,[[.917,.109,.132,.003,.005],[.959,.1,.132,.016,.014],
      [1.009,.103,.12,.01,.009],[1.025,.103,.12,.018,.018],
      [1.04,.103,.12,.017,.017]],(u,t)=>t>.65?red:ink,10,7);
  }
}
// Sleeves follow a bent arm with extra fabric below the elbow.
function sleeve(g,sty,s,wrist){
  const slim=sty===lady;
  const shoulder=v(s*(slim?.143:.169),1.297,.005);
  const elbow=v(s*(slim&&s>0?.239:.214),slim&&s>0?1.057:1.009,.074);
  const path=new T.CatmullRomCurve3([shoulder.clone().add(v(-s*.029,.038,0)),shoulder,
    shoulder.clone().lerp(elbow,.47),elbow,elbow.clone().lerp(wrist,.53).add(v(0,-.018,0)),wrist]);
  const frames=path.computeFrenetFrames(15,false);
  const profile=slim?[.024,.071,.071,.089,.089,.078]:[.032,.086,.079,.078,.068,.06];
  const front=frames.tangents[15];
  const outer=(u,t)=>{
    const k=Math.round(t*15),p=path.getPointAt(t),a=tau*u,f=t*5,i=min(4,Math.floor(f));
    const r=mix(profile[i],profile[i+1],f-i)+.005*sin(5*a+11*t);
    const d=frames.normals[k].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[k],sin(a));
    d.y*=1+max(0,-d.y)*sin(PI*t)*(slim?.47:.21);
    return p.addScaledVector(d,r);
  };
  cloth(g,14,15,outer,(u,t)=>shade(t>.925?cream:t>.862?sty.rim:t>.789?gold:t>.73?sty.rim:sty.limb,.9+.105*sin(5*tau*u+11*t)));
  cloth(g,14,3,(u,t)=>outer(u,1).lerp(wrist,t).addScaledVector(front,.006-.018*t),
    (u,t)=>t===0?cream:shade(sty.rim,.5));
  dot(g,[...wrist],[.036,.034,.035],sty.skin,7,4);
}
function hand(g,sty,p,from){
  const d=v(...p).sub(from),avg=from.clone().lerp(v(...p),.65);
  const h=dot(g,[...avg],[.034,.032,.059],sty.skin,8,6);
  h.quaternion.setFromUnitVectors(v(0,0,1),d.normalize());
  dot(g,[p[0]-.011,p[1]+.015,p[2]],[.017,.018,.023],sty.skin,6,4);
}
function footwear(g,x,z,c){
  loft(g,[[0,x,z+.044,.001,.001],[.002,x,z+.044,.054,.119],[.018,x,z+.044,.056,.121],
    [.045,x,z+.047,.057,.119],[.076,x,z+.023,.051,.081],[.099,x,z,.044,.048]],
    (u,t)=>t<.3?0xb79568:c,12,5);
}
// Pleats and bands are evaluated on the very same garment surface.
function body(g,sty){
  const girl=sty===lady;
  for(const s of sides){
    const x=s*(girl?.071:.093),z=s*(girl?.078:.05);
    footwear(g,x,z,girl?red:ink);
    limb(g,v(x,.06,z),v(x,.253,z),.044,.056,ink,8);
  }
  const skirt=[[girl?.081:.123,0,-.009,girl?.264:.229,.219,.013],
    [.236,0,-.009,girl?.247:.218,.208,.012],
    [.423,0,0,.21,.19,.014],[.66,0,0,.174,.137,.006],
    [.822,0,0,.143,.116,.004],[.957,0,0,.13,.091,.003]];
  loft(g,skirt,(u,t)=>shade(sty.skirt,.75+.22*t+.183*sin(9*tau*u+3*t)),36,15);
  for(const [t,w,c] of [[.005,.03,sty.rim],[.044,.009,gold],[.152,.015,gold]]){
    cloth(g,36,1,(u,f)=>cut(skirt,(u-.5)*tau,t+w*f,.005),c);
  }
  if(girl)for(let k=-3;k<=3;k++){
    const a=k*.43;
    cloth(g,14,2,(u,t)=>{
      const r=t*(.76+.24*cos(tau*u*7));
      return cut(skirt,a+.134*r*sin(tau*u),.103+.048*r*cos(tau*u),.004);
    },0xf8cc85);
  }
  const rows=[[girl?.617:.807,0,0,girl?.225:.218,girl?.195:.178,.006],
    [girl?.708:.865,0,0,girl?.214:.196,.163,.005],
    [.927,0,0,girl?.166:.178,.14,.006],[1.029,0,0,girl?.143:.174,.126,.006],
    [1.116,0,.002,girl?.147:.18,.136,.005],[1.21,0,.002,girl?.164:.192,.127,.005],
    [1.29,0,.002,girl?.165:.193,.108,.003],[1.335,0,.003,girl?.137:.168,.088,.002],
    [1.367,0,0,.071,.062,.001]];
  loft(g,rows,(u,t)=>shade(sty.robe,.805+.2*t+.11*sin(9*tau*u+3*t)),32,20);
  for(const [t,w,c] of [[.001,.031,sty.rim],[.033,.012,gold],[.047,.014,sty.rim]]){
    cloth(g,32,1,(u,f)=>cut(rows,(u-.5)*tau,t+w*f,.008),c);
  }
  const collar=[[1.322,0,.003,.078,.083],[1.338,0,.002,.092,.097],[1.375,0,.002,.082,.077],
    [1.391,0,.003,.082,.077],[1.396,0,.004,.04,.043]];
  loft(g,collar,(u,t)=>t>.785?cream:t>.665?gold:sty.rim,18,7);
  // One-sided curved fastening for the woman's tunic, centred on the man's jacket.
  const edge=(u,t,pad=0)=>cut(rows,(girl?-1.094*(1-t**5):0)+u,.023+.898*t,.012+pad);
  cloth(g,3,24,(u,t)=>edge(.148*(u-.5),t),(u,t)=>u<.33?gold:sty.rim,false);
  for(const t of girl?[.598,.777,.881,.985]:[.115,.318,.541,.752,.918]){
    const ps=[-.185,-.086,0,.086,.185].map((u,i)=>[...edge(u,t,.01-.002*abs(i-2))]);
    wire(g,ps,.0052,girl?sty.rim:0xe3ba7b,5);
    dot(g,ps[2],[.011,.011,.011],girl?gold:cream,6,4);
  }
  if(girl){
    // Sprig of embroidered blossoms over the tunic.
    for(const a of [-.6,.135,.665,1.87,-1.87,2.74,-2.74]){
      const t=.167+.078*sin(a*2);
      const sprig=(u,f)=>cut(rows,a+u,t+f,.011);
      wire(g,[[-.095,-.054],[.006,.019],[.139,.088]].map(p=>[...sprig(...p)]),.0036,0x697c56,5);
      for(let k=0;k<5;k++){
        const phi=k*tau/5;
        dot(g,[...sprig(.117+.056*cos(phi),.071+.016*sin(phi))],[.012,.012,.011],0xb54149,6,4);
      }
      dot(g,[...sprig(.117,.071)],[.011,.011,.011],cream,6,4);
    }
  }
}
function lantern(g){
  const lamp=new T.Group();lamp.position.set(.35,.84,.28);g.add(lamp);
  const dark=0x832929;
  // Soft warm paper lit from within, with narrow bamboo staves and silk fringe.
  const cage=[[-.135,0,0,.082,.082],[-.109,0,0,.114,.114],[-.063,0,0,.131,.131],
    [0,0,0,.137,.137],[.063,0,0,.131,.131],[.109,0,0,.114,.114],[.135,0,0,.082,.082]];
  const paper=loft(lamp,cage,(u,t)=>shade(0xffbb58,.75+.21*cos(tau*u*12)+.18*sin(t*PI)),36,12);
  paper.material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,emissive:0xff9033,emissiveIntensity:.985,roughness:.92});
  for(let k=0;k<12;k++){
    const a=k*tau/12;
    wire(lamp,Array.from({length:7},(_,j)=>[...cut(cage,a,j/6,.002)]),.0034,0xad4324,10);
  }
  for(const s of sides){
    limb(lamp,v(0,s*.122,0),v(0,s*.155,0),.098,.079,dark,18);
    limb(lamp,v(0,s*.128,0),v(0,s*.135,0),.098,.095,gold,18);
    limb(lamp,v(0,s*.153,0),v(0,s*.163,0),.082,.066,brown,18);
    dot(lamp,[0,s*.161,0],[.066,.009,.066],gold,14,4);
  }
  wire(lamp,[[-.064,.156,0],[-.066,.255,0],[0,.317,0],[.069,.247,0],[.064,.156,0]],.006,brown,16);
  wire(lamp,[[0,-.153,0],[.005,-.174,-.001],[0,-.219,0]],.008,dark);
  dot(lamp,[0,-.206,0],[.021,.021,.021],gold,8,6);
  loft(lamp,[[-.348,-.013,.012,.03,.03,.003],[-.287,-.008,.006,.019,.019,.002],
    [-.239,0,0,.013,.013,.003],[-.218,0,0,.021,.021,.002]],(u,t)=>shade(0xc43b25,.78+.21*sin(tau*u*6)),16,6);
  const wrist=v(.293,1.123,.227);
  sleeve(g,lady,1,wrist);hand(g,lady,[.35,1.158,.28],wrist);
  const left=v(-.128,.949,.172);
  sleeve(g,lady,-1,left);hand(g,lady,[-.057,.925,.195],left);
}
function gaze(g){
  const left=v(-.171,1.012,.166),right=v(.227,.803,.039);
  sleeve(g,guest,-1,left);hand(g,guest,[-.11,1.031,.218],left);
  sleeve(g,guest,1,right);hand(g,guest,[.208,.73,.066],right);
  // Fan folds span two carved guarding sticks.
  const fan=new T.Group();g.add(fan);
  fan.position.set(-.118,1.02,.221);fan.rotation.z=.39;fan.rotation.y=.128;
  const leaf=(u,t)=>{
    const d=.115+.159*t,a=1.34*(u-.5);
    return v(d*sin(a),d*cos(a),.009*cos(12*u*PI)*t);
  };
  cloth(fan,24,4,leaf,(u,t)=>shade(t===1?0xbe824c:cream,.87+.124*cos(12*PI*u)),false);
  for(let i=0;i<=6;i++){
    const a=leaf(i/6,1);
    limb(fan,v(),a,i%6?.0033:.008,i%6?.0021:.006,i%6?0xcf9159:brown,6);
  }
  dot(fan,[0,0,0],[.012,.012,.009],gold);
}
export function buildQingPeople(){
  const root=new T.Group();root.name='QingPeople';
  for(const [name,sty] of [['LanternLady',lady],['QingGuest',guest]]){
    const g=part(root,name);
    head(g,sty);body(g,sty);
    if(sty===lady)lantern(g);else gaze(g);
  }
  return root;
}
