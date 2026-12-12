/**
 * 荷塘听雨 · A lotus gatherer, an onlooker and a passer-by.
 * All are fictional adults. The two standing figures face +Z, with soles
 * at y=0. LotusPicker sits directly on a plank at the same datum.
 * The transverse loft and armature helpers follow the Lin'an figures.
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

const picker={skin:0xeaa27e,robe:0xcb7063,rim:0x813840,waist:0x8f3b4b,limb:0xe38575};
const lady={skin:0xefb78d,robe:0xd4e5ce,rim:0x235457,waist:0xa8543e,limb:0xd8e5cf};
const student={skin:0xdca174,robe:0x617e97,rim:0x243b56,waist:0x293751,limb:0x6a87a4};
function head(g,sty){
  const q=new T.Group();g.add(q);
  const girl=sty!==student, seated=sty===picker;
  q.position.set(seated?.012:0,girl?1.398:1.43,.021);
  q.rotation.y=seated?.32:girl?-.15:-.41;
  q.rotation.x=seated?.207:girl?.069:-.035;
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
    dot(q,[0,.198,-.087],[.097,.075,.08],ink,13,7);
    dot(q,[.002,.243,-.092],[.068,.067,.063],0x2e2228,12,6);
    const h=seated?.218:.232;
    for(const s of sides){
      wire(q,[[0,.193,.074],[.067*s,.157,.078],[.09*s,.112,.008],[.081*s,.142,-.095]],.018,ink);
      wire(q,[[s*.062,.106,.078],[s*.085,.088,.04],[s*.079,.046,.035]],.005,ink,4);
    }
    wire(q,[[-.101,h-.07,.015],[0,h,.091],[.102,h-.07,.016]],seated?.013:.008,seated?0x5f8283:gold);
    limb(q,v(-.11,h,-.036),v(.123,h+.037,-.085),.004,.006,seated?brown:gold);
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      dot(q,[.09+.018*sin(a),h+.007+.019*cos(a),-.024],[.014,.013,.011],seated?cream:0xe17350,6,4);
    }
    dot(q,[.091,h+.007,-.014],[.01,.01,.008],gold,6,4);
  }else{
    // Square scholar's headcloth and short beard.
    loft(q,[[-.079,.009,.032,.004,.007],[-.026,0,.059,.025,.022],[.004,0,.061,.037,.023],
      [.018,0,.073,.034,.015]],0x413031,11,5);
    const sq=x=>Math.sign(x)*pow(abs(x),.64);
    cloth(q,24,8,(u,t)=>{
      const a=tau*u,b=.11+.005*sin(t*PI)-.009*t;
      return v(sq(sin(a))*b,.152+t*.148+.014*cos(a)*t,-.011-.015*t+sq(cos(a))*(b+.007));
    },(u,t)=>shade(t<.2?0x131925:0x232636,.86+.12*sin(tau*u*8+t)));
    cloth(q,24,1,(u,t)=>v(.101*sq(sin(tau*u))*t,.3+.014*cos(tau*u)*t,-.026+.108*sq(cos(tau*u))*t),0x292d3e);
    dot(q,[0,.173,.111],[.011,.01,.005],0xa2c3a6);
  }
}
// Sleeves follow a bent arm with extra fabric below the elbow.
function sleeve(g,sty,s,wrist){
  const slim=sty!==student, seated=sty===picker;
  const shoulder=v(s*(slim?.143:.169),1.297,.005);
  const elbow=v(s*(seated?.225:slim?.193:.24),seated?1.08:slim&&s<0?1.085:1.032,seated?.108:.071);
  const path=new T.CatmullRomCurve3([shoulder.clone().add(v(-s*.029,.038,0)),shoulder,
    shoulder.clone().lerp(elbow,.47),elbow,elbow.clone().lerp(wrist,.53).add(v(0,-.018,0)),wrist]);
  const frames=path.computeFrenetFrames(15,false);
  const profile=seated?[.024,.067,.069,.074,.061,.052]:slim?[.024,.068,.075,.087,.084,.071]:[.032,.086,.095,.128,.117,.088];
  const front=frames.tangents[15];
  const outer=(u,t)=>{
    const k=Math.round(t*15),p=path.getPointAt(t),a=tau*u,f=t*5,i=min(4,Math.floor(f));
    const r=mix(profile[i],profile[i+1],f-i)+.005*sin(5*a+11*t);
    const d=frames.normals[k].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[k],sin(a));
    d.y*=1+max(0,-d.y)*sin(PI*t)*(.31+(sty===student?.8:0));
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
  const scholar=sty===student,seated=sty===picker;
  if(!seated)for(const s of sides){
    const x=s*(scholar?.091:.077),z=s*(scholar?.031:.065);
    footwear(g,x,z,scholar?0x282535:0x794039);
    limb(g,v(x,.055,z),v(x,.263,z),.044,.056,ink,8);
  }
  // The sitter's folded legs broaden the skirt and raise the knees on both sides.
  if(seated){
    const rings=[[.75,0,.134,.12,.22,0],[.759,0,.17,.265,.328,.007],
      [.801,0,.177,.302,.337,.013],[.858,0,.183,.317,.303,.011],
      [.912,0,.184,.294,.259,.012],[.956,0,.125,.231,.206,.007],
      [.999,0,.009,.137,.132,.004]];
    const lap=(u,t,pad=0)=>{
      const p=cut(rings,(u-.5)*tau,t,pad);
      p.y+=sin(PI*t)*max(0,t-.19)*(.15*abs(p.x)-.022*cos(u*tau*2));
      return p;
    };
    cloth(g,32,14,lap,(u,t)=>shade(0x326065,.86+.16*sin(7*tau*u+t*4)));
    for(const k of [.177,.221])cloth(g,32,1,(u,t)=>lap(u,k+t*.02,.006),0xa9cbac);
  }
  const rows=[...(seated?[[.884,0,0,.184,.154,.006],[.919,0,0,.168,.14,.007]]:
    [[scholar?.125:.072,0,-.012,.287,.243,.012],[.241,0,-.009,.26,.235,.012],
      [.45,0,-.003,.227,.206,.013],[.659,0,0,.207,.183,.008],[.826,0,0,.181,.149,.008]]),
    [.954,0,0,scholar?.162:.134,.114,.005],[1.04,0,0,scholar?.169:.136,.119,.005],
    [1.125,0,.004,scholar?.182:.148,.13,.006],[1.212,0,.002,scholar?.183:.16,.13,.005],
    [1.287,0,.002,scholar?.195:.163,.113,.003],[1.334,0,.002,scholar?.162:.139,.084,.002],
    [1.368,0,0,.067,.057,0]];
  const start=(rows.length-7)/(rows.length-1);
  const tor=(u,t,pad=0)=>cut(rows,tau*(u-.5),t,pad);
  const stripe=(a,h,pad,c)=>cloth(g,32,1,(u,t)=>tor(u,a+h*t,pad),c);
  cloth(g,32,20,(u,t)=>tor(u,t),(u,t)=>shade(sty===lady?0x9b4b4c:sty.robe,
    .8+.15*t+.126*cos(9*tau*u+t*3)));
  const neck=[[1.299,0,0,.109,.11],[1.329,0,0,.093,.097],
    [1.37,0,.003,.084,.077],[1.389,0,.006,.072,.074],[1.39,0,.01,.038,.042]];
  loft(g,neck,(u,t)=>t<.327?sty.rim:cream,16);
  if(scholar){
    for(const s of sides){
      cloth(g,4,14,(u,t)=>{
        const k=t*(s>0?1:.424);
        return cut(rows,s*(.784-2.114*k+.207*u),.99-.523*k,.017+.003*s);
      },(u,t)=>u>.72?cream:sty.rim,false);
    }
    stripe(.429,.047,.016,sty.waist);
    stripe(.447,.008,.019,0x9cabb7);
    for(const s of sides){
      cloth(g,3,9,(u,t)=>v(.122*s+.036*u+.023*sin(t*4),.997-.37*t,
        .117+.067*t+.021*sin(t*3)),sty.rim,false);
    }
    stripe(.025,.016,.008,sty.rim);
  }else{
    const bottom=seated?.02:.288;
    // Upright collar, paired cloth ties and a short slit above the skirt.
    const hem=(u,t,pad=0)=>cut(rows,u*(.037+.21*max(0,1-t*3)),bottom+t*(.98-bottom),.01+pad);
    if(!seated)cloth(g,34,18,(u,t)=>{
      const a=.037+.21*max(0,1-t*3);
      return cut(rows,mix(a,tau-a,u),bottom+t*(.993-bottom),.009);
    },(u,t)=>shade(sty.robe,.86+.089*cos(tau*u*8+t*2)),false);
    for(const s of sides){
      cloth(g,3,18,(u,t)=>hem(s*(1+1.81*u),t,.009),(u,t)=>u>.71?0xe5b363:sty.rim,false);
    }
    for(const y of [.57,.784,.896]){
      const p=hem(1,y,.014);
      wire(g,[[-p.x-.016,p.y,p.z],[0,p.y+.003,p.z+.006],[p.x+.016,p.y,p.z]],.004,gold,4);
      dot(g,[0,p.y,p.z+.006],[.011,.009,.009],gold,6,4);
    }
    if(seated)stripe(bottom,.012,.008,sty.rim);
    else cloth(g,34,1,(u,t)=>cut(rows,mix(.245,tau-.245,u),bottom+.014*t,.014),sty.rim,false);
    if(!seated){
      stripe(.016,.022,.006,0x6b323c);
      for(const t of [.054,.102])stripe(t,.007,.009,0xe8bf7b);
      for(let i=-3;i<=3;i++)dot(g,[...tor(.5+i*.070,.079,.001)],[.012,.014,.014],0xf7cc85,6,4);
    }else stripe(start,.063,.022,sty.waist);
  }
}
function pod(g,p,d,len){
  const q=new T.Group();g.add(q);q.position.copy(p);
  q.quaternion.setFromUnitVectors(v(0,1,0),d.clone().normalize());
  limb(q,v(),v(0,len,0),.005,.005,0x537040);
  loft(q,[[len-.002,0,0,.004,.004],[len+.021,0,0,.026,.026],[len+.04,0,0,.04,.04],
    [len+.045,0,0,.038,.038],[len+.046,0,0,.001,.001]],(u,t)=>t<.68?0x709545:0xb1b960,12);
  for(let k=0;k<6;k++){
    const a=tau*k/6;
    dot(q,[.023*sin(a),len+.046,.023*cos(a)],[.005,.004,.005],0x5c6637,5,3);
  }
}
function gathering(g){
  // Woven basket rests in the lap. One hand steadies it, the other holds a pod.
  const q=new T.Group();g.add(q);q.position.set(-.057,.934,.28);q.rotation.x=.08;
  const cane=[[0,0,0,.006,.006],[.004,0,0,.085,.073],[.066,0,0,.116,.095],[.133,0,0,.142,.118]];
  loft(q,cane,(u,t)=>shade(0xc58b43,.83+.182*cos(t*tau*6)+.086*sin(u*tau*12)),24,13);
  for(const k of [.701,.963])cloth(q,24,2,(u,t)=>cut(cane,u*tau,k+.034*t,.006),0x804626);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    limb(q,cut(cane,a,.374,.002),cut(cane,a,1,.004),.004,.003,0x946235,5);
  }
  wire(q,[[-.138,.128,0],[-.118,.214,0],[0,.262,0],[.116,.213,0],[.138,.128,0]],.008,0x956027,15);
  for(const s of sides)pod(q,v(s*.028,.035,.012),v(s*.49,1,.392),.116);
  const a=v(-.222,1.058,.215),b=v(.171,1.149,.219);
  sleeve(g,picker,-1,a);hand(g,picker,[-.192,1.07,.278],a);
  sleeve(g,picker,1,b);hand(g,picker,[.15,1.16,.281],b);
  pod(g,v(.123,1.069,.27),v(.29,1,.084),.264);
}
function parasol(g){
  const base=v(-.169,1.031,.236),top=v(-.236,1.992,-.019);
  const axis=top.clone().sub(base).normalize();
  limb(g,base,top,.011,.009,0x7d4c2a,8);
  limb(g,base,base.clone().addScaledVector(axis,.103),.016,.016,brown,8);
  const canopy=new T.Group();g.add(canopy);
  canopy.position.copy(top);canopy.quaternion.setFromUnitVectors(v(0,1,0),axis);
  const fan=(u,t,offset=0)=>{
    const a=u*tau,r=.58*t;
    return v(r*sin(a),offset-.147*t-.066*t*t+.006*t*sin(PI*18*u)**2,r*cos(a));
  };
  cloth(canopy,54,5,(u,t)=>fan(u,t),(u,t)=>shade(t===1?0x8c9c82:0xfde3b6,.91+.095*cos(tau*18*u)));
  for(const [t,w,c] of [[.944,.056,0x20544b],[.886,.021,0x9b6742],[.268,.024,0x6b937e]]){
    cloth(canopy,54,1,(u,f)=>fan(u,t+w*f,.003),c);
  }
  for(let i=0;i<18;i++){
    limb(canopy,fan(i/18,.029,-.002),fan(i/18,.742,-.008),.004,.0032,0x976f42,4);
    limb(canopy,fan(i/18,.74,-.008),fan(i/18,1.013,-.008),.0035,.004,0x60422c,4);
    limb(canopy,v(0,-.212,0),fan(i/18,.45),.0038,.0026,0x8d5125,4);
  }
  limb(canopy,v(0,-.003,0),v(0,.044,0),.025,.016,brown,8);
  dot(canopy,[0,.046,0],[.017,.014,.017],gold);
  const handPoint=base.clone().lerp(top,.19),wrist=v(-.21,1.143,.144);
  sleeve(g,lady,-1,wrist); hand(g,lady,[...handPoint],wrist);
  const other=v(.069,.985,.181);
  sleeve(g,lady,1,other);hand(g,lady,[.014,.995,.205],other);
}

function onlooker(g){
  for(const s of sides){
    const wrist=v(s*.074,1.079-s*.027,.225);
    sleeve(g,student,s,wrist);hand(g,student,[-s*.017,1.085-s*.018,.257],wrist);
  }
  // A folded fan in the left hand.
  const a=v(.117,1.012,.259),b=v(-.211,1.225,.263);
  for(const s of sides)limb(g,a,b.clone().add(v(.01*s,.023*s,0)),.008,.009,brown);
  cloth(g,6,4,(u,t)=>v(.067-.26*t+u*.02*t,1.043+.151*t+.039*u*t,.26+.004*cos(PI*u*6)),cream,false);
  dot(g,[.094,1.026,.269],[.008,.008,.005],gold,6,4);
}
export function buildMingPeople(){
  const out=new T.Group();out.name='MingPeople';
  for(const [name,sty] of [['LotusPicker',picker],['MingScholar',student],['RainWalker',lady]]){
    const group=part(out,name);
    const g=new T.Group();group.add(g);
    if(sty===picker)g.position.y=-.75;
    body(g,sty);head(g,sty);
    if(sty===picker)gathering(g);
    else if(sty===student)onlooker(g);
    else parasol(g);
  }
  return out;
}
