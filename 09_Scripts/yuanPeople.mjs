/**
 * 湖滨锦市 · Three fictional adults. Each part faces +Z, soles at Y=0.
 * Ring / sleeve construction shares the small-figure technique used in Lin'an.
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

const lady={skin:0xefa984,robe:0x368e83,rim:0x133e44,waist:0xb45132,limb:0x419688};
const dealer={skin:0xbb754c,robe:0x703a59,rim:0x331e35,waist:0x267476,limb:0x65324c};
const worker={skin:0xdd9466,robe:0xc36536,rim:0x5c2727,waist:0x37212a,limb:0xc96530};
function head(g,sty){
  const q=new T.Group();g.add(q);
  const girl=sty===lady, river=sty===worker;
  q.position.set(girl?-.01:0,girl?1.406:river?1.396:1.43,river?.055:.017);
  q.rotation.y=girl?-.21:river?.22:.16;
  q.rotation.x=river?.078:girl?.005:.04;
  const c=sty.skin;
  limb(q,v(0,-.116,-.019),v(0,.081,-.014),.059,.051,c,10);
  const skull=[[0,0,.053,.019,.019],[.015,0,.041,.047,.047],[.048,0,.021,.075,.071],
    [.08,0,.008,.087,.094],[.113,0,.004,.089,.098],[.152,0,.0,.091,.101],
    [.188,0,-.01,.081,.097],[.215,0,-.014,.059,.066],[.227,0,-.012,.006,.01]];
  cloth(q,24,14,(u,t)=>{
    const a=tau*(u-.5),p=cut(skull,a,t);
    // Nasal bridge, cheek and chin are part of the underlying face surface.
    p.z+=Math.exp(-38*a*a)*.029*Math.exp(-(((t-.35)/.124)**2));
    p.x*=girl?.98:river?1.03:1.09;
    return p;
  },(u,t)=>shade(c,.76+.20*sin(t*PI)+.056*cos(8*PI*u)));
  for(const s of sides){
    dot(q,[s*(girl?.088:.095),.085,.002],[.013,.023,.016],c);
    dot(q,[s*.037,.095,.095],[.0125,.0054,.004],ink).rotation.y=s*.29;
    wire(q,[[s*.018,.115,.104],[s*.042,.12,.097],[s*.06,.115,.081]],.0036,ink,4);
    if(girl)dot(q,[s*.091,.053,.004],[.006,.014,.007],gold,6,4);
    if(!girl)wire(q,[[s*.001,.047,.093],[s*.018,.045,.089],[s*.039,.035,.082]],.006,0x4a3027,5);
  }
  wire(q,[[-.023,.033,.088],[0,.031,.093],[.021,.035,.088]],.0037,girl?red:0x814337,5);
  cloth(q,18,8,(u,t)=>{
    const a=tau*(u-.5),phi=mix(1.73-.684*cos(a)+.055*cos(5*a),.02,t);
    return v(.101*sin(phi)*sin(a),.125+.126*cos(phi),-.015+.128*sin(phi)*cos(a));
  },(u,t)=>shade(ink,.8+.18*cos(7*tau*u+t)));
  if(girl){
    dot(q,[0,.202,-.086],[.099,.084,.096],ink,11,6);
    for(const s of sides){
      dot(q,[s*.034,.248,-.064],[.046,.07,.057],0x30212a,10,6).rotation.z=-.32*s;
      wire(q,[[.006,.196,.054],[.046*s,.165,.096],[.094*s,.102,.025],[.081*s,.068,-.065]],.018,ink,8);
    }
    limb(q,v(-.133,.245,-.035),v(.117,.271,-.035),.006,.004,gold,6);
    for(let i=0;i<6;i++){
      const a=i*tau/6;
      dot(q,[-.112+.019*sin(a),.248+.018*cos(a),-.024],[.012,.013,.012],i%2?red:0xf89c5a,6,4);
    }
    dot(q,[-.11,.244,-.009],[.009,.009,.009],gold,6,4);
  }else if(river){
    const felt=[[.159,0,-.015,.172,.185],[.166,0,-.015,.173,.186],[.193,0,-.015,.113,.125],
      [.259,0,-.015,.089,.098],[.293,0,-.021,.062,.073],[.3,0,-.023,.01,.01]];
    loft(q,felt,(u,t)=>shade(t<.22?0x76422c:t<.45?0x9c3931:0x34313e,.91+.083*cos(u*tau*8)),24,10);
    cloth(q,24,1,(u,t)=>cut(felt,tau*u,.468+.024*t,.004),gold);
    for(const s of sides)wire(q,[[s*.104,.189,.012],[s*.088,.051,.042],[0,-.006,.055]],.0035,0x74402f,6);
  }else{
    // Close cropped beard with a long tip, angled wrappings over a felt cap.
    loft(q,[[-.049,0,.056,.005,.006],[-.022,0,.054,.041,.04],[.01,0,.043,.07,.055],
      [.035,0,.026,.084,.057],[.063,0,-.003,.09,.025],[.116,0,-.004,.092,.013]],0x352024,18,8);
    loft(q,[[.15,0,-.009,.106,.126],[.208,0,-.01,.129,.135],[.273,0,-.021,.10,.115],
      [.302,0,-.017,.065,.079],[.309,0,-.017,.01,.008]],0xeacc99,18,6);
    for(let j=0;j<4;j++){
      cloth(q,21,4,(u,t)=>{
        const a=tau*u,r=.114+.014*sin(t*PI)-.005*abs(j-1);
        return v(r*sin(a),.139+.031*j+.053*t+.023*sin(a)*(j%2?1:-1)+.006*cos(a*3),-.01+(r+.017)*cos(a));
      },(u,t)=>shade(j%2?cream:0xf5d9ac,.75+.25*sin(PI*t)));
    }
    dot(q,[.04,.207,.128],[.024,.026,.012],gold);
    dot(q,[.04,.207,.136],[.015,.019,.011],0x1e837e);
    cloth(q,6,8,(u,t)=>v(.061+.09*u+.02*sin(t*5),.193-.32*t,-.12-.012*cos(11*u)-.043*sin(t*4)),cream,false);
  }
}
// Sleeves follow a bent arm with extra fabric below the elbow.
function sleeve(g,sty,s,wrist){
  const slim=sty===lady, river=sty===worker;
  const shoulder=v(s*(slim?.143:.169),river?1.273:1.305,.005);
  const elbow=v(s*(slim?.193:.23),river?.999:1.03,.071);
  const path=new T.CatmullRomCurve3([shoulder.clone().add(v(-s*.024,.044,0)),shoulder,
    shoulder.clone().lerp(elbow,.47),elbow,elbow.clone().lerp(wrist,.53).add(v(0,-.018,0)),wrist]);
  const frames=path.computeFrenetFrames(15,false);
  const profile=slim?[.024,.068,.067,.082,.079,.061]:river?[.033,.086,.08,.081,.065,.055]:[.032,.087,.083,.083,.075,.06];
  const front=frames.tangents[15];
  const outer=(u,t)=>{
    const k=Math.round(t*15),p=path.getPointAt(t),a=tau*u,f=t*5,i=min(4,Math.floor(f));
    const r=mix(profile[i],profile[i+1],f-i)+.005*sin(5*a+11*t);
    const d=frames.normals[k].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[k],sin(a));
    d.y*=1+max(0,-d.y)*sin(PI*t)*(slim?.24:.11);
    return p.addScaledVector(d,r);
  };
  cloth(g,14,15,outer,(u,t)=>shade(t>.925?cream:t>.786?sty.rim:sty.limb,.9+.105*sin(5*tau*u+11*t)));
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
function body(g,sty){
  const girl=sty===lady, porter=sty===worker;
  for(const s of sides){
    const x=s*(girl?.071:porter?.123:.1),z=s*(porter?.067:.045);
    footwear(g,x,z,girl?0x88342e:0x30282a);
    loft(g,[[.058,x,z,.047,.05],[.123,x,z,.049,.052],[.281,x*.94,z,.06,.063],
      [.341,x*.915,z,.065,.069],[.375,x*.87,z*.88,.065,.068],[.538,x*.726,z*.62,.076,.077]],
      (u,t)=>t>.79?0x483339:t>.71?0x724631:0x302227,12);
  }
  const rows=[
    [porter?.373:girl?.058:.198,0,-.012,porter?.25:girl?.298:.274,porter?.201:.232,.014],
    [porter?.419:girl?.166:.303,0,-.01,porter?.238:girl?.26:.25,.21,.012],
    [porter?.645:.558,0,0,.208,.182,.012],[.845,0,0,.17,.138,.009],
    [.937,0,0,girl?.124:.15,.111,.007],[1.025,0,0,girl?.128:.156,.12,.006],
    [1.11,0,0,girl?.14:.176,.133,.007],[1.208,0,.002,girl?.149:.189,.131,.005],
    [1.292,0,.002,girl?.159:.196,.113,.003],[1.335,0,.002,girl?.14:.174,.083,.002],
    [1.365,0,0,.066,.056,0]
  ];
  loft(g,rows,(u,t)=>shade(girl&&t<.367?0x803850:sty.robe,.78+.18*t+.14*sin(9*u*tau+t*3)),32,20);
  loft(g,[[1.287,0,0,.109,.107],[1.331,0,.007,.101,.095],[1.361,0,.009,.078,.081],
    [1.377,0,.014,.068,.062],[1.382,0,.012,.042,.033]],(u,t)=>t<.38?sty.rim:cream,16,6);
  const band=(start,h,pad,col)=>cloth(g,32,2,(u,t)=>cut(rows,tau*(u-.5),start+t*h,pad),col);
  band(.012,.034,.007,sty.rim);band(.051,.006,.007,gold);
  if(girl){
    // Curved crossover jacket over pleated skirt.
    const jacket=(u,t,pad=0)=>cut(rows,mix(.56-.49*t,tau-.56+.49*t,u),.167+t*.833,.023+pad);
    cloth(g,26,15,(u,t)=>jacket(u,t),(u,t)=>shade(lady.robe,.88+.12*cos(7*u*tau-.57*t)),false);
    for(const j of [0,1]){
      cloth(g,2,15,(u,t)=>jacket(abs(j-.022*u),t,.004),lady.rim,false);
      cloth(g,1,15,(u,t)=>jacket(abs(j-.023-.006*u),t,.006),gold,false);
    }
    cloth(g,26,1,(u,t)=>jacket(u,.007+.015*t,.005),lady.rim,false);
  }else{
    for(const s of sides){
      const edge=(u,f)=>{
        const t=f*(s===1?1:.438);
        return cut(rows,s*(.79-t*1.96+.142*u),.985-t*.55,.015+.003*s);
      };
      cloth(g,3,15,edge,(u,t)=>u>.73?gold:sty.rim,false);
    }
    if(porter){
      for(const t of [.344,.362,.38,.398])band(t,.009,.013,0x8d3830);
      cloth(g,2,8,(u,t)=>cut(rows,-1.18+.13*t+u*.065,t*.422,.011),sty.rim,false);
    }else{
      for(let i=-9;i<=9;i++){
        const a=i*(tau/19);
        cloth(g,4,2,(u,t)=>cut(rows,a+.116*cos(tau*u)*t,.099+.023*sin(tau*u)*t,.006),gold);
      }
    }
  }
  band(.409,.061,girl?.038:.021,sty.waist);band(.417,.006,girl?.04:.024,gold);
  for(let i=-3;i<=3;i++){
    const p=cut(rows,.45*i,.447,girl?.042:.024);
    dot(g,[...p],[.019,.013,.008],gold,6,4).rotation.y=.45*i;
  }
}
function wares(g,sty){
  const girl=sty===lady;
  const bolt=new T.Group();g.add(bolt);
  bolt.position.set(0,girl?1.09:1.045,.262);
  bolt.rotation.z=girl?-.09:.33;
  const col=girl?0xc45135:0x1f968b;
  const w=girl?.233:.306,R=girl?.045:.063;
  limb(bolt,v(-w,0,0),v(w,0,0),R,R,col,18);
  for(const s of sides){
    for(const [x,cs] of [[w-.056,gold],[w-.035,cream]]){
      limb(bolt,v(s*x,0,0),v(s*(x+.012),0,0),R+.001,R+.001,cs,16);
    }
    for(const [r,d,cc] of [[R,w,cream],[R*.74,w+.002,col],[R*.58,w+.004,cream],[.018,w+.006,brown]]){
      dot(bolt,[s*d,0,0],[.002,r,r],cc,12,4);
    }
    limb(bolt,v(s*w,0,0),v(s*(w+.024),0,0),.014,.013,brown,10);
  }
  if(girl){
    const drape=(u,t,pad=0)=>v((u-.5)*(.329+.043*t)+.007*sin(t*6),-.381*t+.016*sin(8*u)*t,
      R+.009+.033*sin(t*PI)+.019*t*cos(3*tau*u+t)+pad);
    cloth(bolt,20,13,(u,t)=>drape(u,t),(u,t)=>shade(col,.86+.19*cos(3*tau*u+t)),false);
    for(const y of [.066,.877,.917])cloth(bolt,20,1,(u,t)=>drape(u,y+.018*t,.004),gold,false);
    for(const x of [.029,.945])cloth(bolt,1,13,(u,t)=>drape(x+.021*u,t,.004),gold,false);
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      const x=.5+i*.257,y=.233+.244*j;
      cloth(bolt,4,2,(u,t)=>drape(x+.11*cos(tau*u)*t,y+.092*sin(tau*u)*t,.006),gold);
      dot(bolt,[...drape(x,y,.01)],[.012,.013,.006],0x6c2537,6,4);
    }
  }
  for(const s of sides){
    const grip=v((girl?.196:.156)*s,-R*.89,.008).applyEuler(bolt.rotation).add(bolt.position);
    const wrist=grip.clone().add(v(.018*s,-.027,-.066));
    sleeve(g,sty,s,wrist);hand(g,sty,[...grip],wrist);
  }
}
export function buildYuanPeople(){
  const scene=new T.Group();scene.name='YuanPeople';
  for(const [name,sty] of [['Merchant',dealer],['SilkSeller',lady],['YuanPorter',worker]]){
    const g=part(scene,name);
    body(g,sty);head(g,sty);
    if(sty!==worker)wares(g,sty);
    else for(const s of sides){
      const wrist=v(s*.235,.783,.091-.068*s);
      sleeve(g,sty,s,wrist);hand(g,sty,[s*.197,.705,.121-.065*s],wrist);
    }
  }
  return scene;
}
