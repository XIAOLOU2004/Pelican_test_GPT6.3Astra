/**
 * 臨安 · Original adult passers-by. An ornamental paper parasol, round fan
 * and bamboo hat distinguish these small silhouettes along the water.
 * Facing +Z. Each named part stands on its own origin on the XZ plane.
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
const lady={skin:0xf0b88f,robe:0xf7d4ae,rim:0xbe534c,waist:0xc05240,limb:0xf3cda6};
const student={skin:0xe7a376,robe:0x274456,rim:0x132638,waist:0x452b29,limb:0x284b59};
const worker={skin:0xca8155,robe:0xb3753e,rim:0x70472f,waist:0x305568,limb:0xb77843};
function head(g,sty){
  const q=new T.Group();g.add(q);
  const girl=sty===lady, river=sty===worker;
  q.position.set(girl?-.01:0,girl?1.406:river?1.382:1.43,river?.055:.017);
  q.rotation.y=girl?.16:river?.03:-.18;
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
    return p;
  },(u,t)=>shade(c,.76+.20*sin(t*PI)+.056*cos(8*PI*u)));
  for(const s of sides){
    dot(q,[s*.088,.085,.002],[.013,.023,.016],c);
    dot(q,[s*.037,.095,.095],[.0125,.0054,.004],ink).rotation.y=s*.29;
    wire(q,[[s*.018,.115,.104],[s*.042,.12,.097],[s*.06,.115,.081]],.0036,ink,4);
    if(girl)dot(q,[s*.091,.053,.004],[.006,.014,.007],gold,6,4);
    if(river)wire(q,[[s*.001,.047,.093],[s*.018,.045,.089],[s*.039,.035,.082]],.006,0x4a3027,5);
  }
  wire(q,[[-.023,.033,.088],[0,.031,.093],[.021,.035,.088]],.0037,girl?red:0x814337,5);
  cloth(q,18,8,(u,t)=>{
    const a=tau*(u-.5),phi=mix(1.73-.684*cos(a)+.055*cos(5*a),.02,t);
    return v(.101*sin(phi)*sin(a),.125+.126*cos(phi),-.015+.128*sin(phi)*cos(a));
  },(u,t)=>shade(ink,.8+.18*cos(7*tau*u+t)));
  if(girl){
    dot(q,[0,.184,-.091],[.094,.074,.083],ink,11,6);
    dot(q,[0,.247,-.077],[.064,.071,.057],0x30212a,11,7).rotation.z=.29;
    limb(q,v(-.097,.234,-.048),v(.119,.258,-.041),.005,.006,gold,7);
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      dot(q,[.098+.016*sin(a),.251+.016*cos(a),-.037],[.012,.011,.012],i%2?0xe14d48:0xff9e80,6,4);
    }
    dot(q,[.098,.251,-.022],[.009,.009,.009],gold,6,4);
  }else if(river){
    const straw=[[.188,0,-.011,.291,.288],[.199,0,-.011,.292,.29],[.238,0,-.011,.198,.201],
      [.292,0,-.011,.087,.089],[.309,0,-.011,.035,.035],[.318,0,-.011,.004,.004]];
    loft(q,straw,(u,t)=>shade(t<.21?0x90602b:0xd49c48,.9+.13*cos(u*tau*16)),32,7);
    cloth(q,24,1,(u,t)=>cut(straw,tau*u,.448+.039*t,.006),0x9e642b);
    for(const s of sides)wire(q,[[s*.144,.237,.028],[s*.089,.056,.046],[0,-.007,.054]],.004,0x74402f,6);
  }else{
    loft(q,[[.143,0,-.008,.107,.125],[.164,0,-.015,.113,.129],[.229,0,-.021,.106,.119],
      [.258,0,-.037,.094,.106],[.284,0,-.066,.079,.067],[.29,0,-.072,.008,.01]],0x191d28,18,8);
    loft(q,[[.146,0,-.01,.111,.127],[.175,0,-.013,.117,.13]],0x292d36,18);
    for(const s of sides){
      cloth(q,5,8,(u,t)=>v(s*(.061+.15*t)+.006*cos(tau*u),.183-.07*t-.054*t*t+.017*sin(tau*u),-.094-.085*sin(t*2.1)),0x1a202e);
    }
  }
}
// Sleeves follow a bent arm with extra fabric below the elbow.
function sleeve(g,sty,s,wrist){
  const slim=sty===lady, river=sty===worker;
  const shoulder=v(s*(slim?.143:.169),river?1.273:1.305,.005);
  const elbow=v(s*(slim?.193:.23),slim&&s<0?1.085:1.026,.071);
  const path=new T.CatmullRomCurve3([shoulder.clone().add(v(-s*.024,.044,0)),shoulder,
    shoulder.clone().lerp(elbow,.47),elbow,elbow.clone().lerp(wrist,.53).add(v(0,-.018,0)),wrist]);
  const frames=path.computeFrenetFrames(15,false);
  const profile=slim?[.024,.068,.067,.082,.079,.061]:river?[.033,.086,.08,.081,.065,.055]:[.032,.086,.092,.107,.104,.082];
  const front=frames.tangents[15];
  const outer=(u,t)=>{
    const k=Math.round(t*15),p=path.getPointAt(t),a=tau*u,f=t*5,i=min(4,Math.floor(f));
    const r=mix(profile[i],profile[i+1],f-i)+.005*sin(5*a+11*t);
    const d=frames.normals[k].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[k],sin(a));
    d.y*=1+max(0,-d.y)*sin(PI*t)*(.31+(sty===student?.43:0));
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
  const girl=sty===lady, river=sty===worker;
  for(const s of sides){
    const x=s*(girl?.073:river?.15:.1),z=s*(river?.076:.059);
    footwear(g,x,z,girl?0x88342e:0x30282a);
    if(river){
      loft(g,[[.066,x,z,.042,.045],[.184,x,z,.052,.053],[.333,x*.95,z,.075,.076],
        [.383,x*.92,z,.072,.076],[.421,x*.91,z,.092,.096],[.511,x*.9,z+.017,.085,.082],
        [.6,x*.717,z*.556,.078,.086],[.695,x*.586,z*.345,.071,.079],[.816,x*.48,0,.069,.078]],(u,t)=>t<.409?0xbca381:0x314b57,14,13);
      for(const y of [.133,.204,.273,.339]){
        const r=.048+.104*(y-.055);
        limb(g,v(x*(1-.15*y),y,z),v(x*(1-.15*y),y+.018,z),r,r+.002,0x8d6642,12);
      }
    }else limb(g,v(x,.056,z),v(x,.294,z),.044,.052,ink,8);
  }
  const rows=[
    [river?.654:girl?.067:.141,0,-.01,river?.232:girl?.269:.245,river?.172:.219,.013],
    [river?.699:.228,0,-.007,river?.226:girl?.235:.22,river?.163:.20,.012],
    [river?.771:.525,0,0,.195,.161,.011],[.857,0,0,.179,.128,.007],
    [.977,0,0,girl?.129:.155,.112,.006],[1.025,0,0,girl?.126:.158,.112,.005],
    [1.11,0,0,girl?.137:.174,.131,.008],[1.208,0,.002,girl?.149:.183,.131,.005],
    [1.292,0,.002,girl?.159:.196,.113,.003],[1.335,0,.002,girl?.14:.174,.083,.002],
    [1.365,0,0,.067,.055,0]
  ];
  const collar=[ [1.286,0,.002,.114,.108],[1.331,0,.007,.101,.095],[1.361,0,.009,.078,.081],
    [1.377,0,.014,.068,.062],[1.382,0,.012,.042,.033]];
  loft(g,collar,(u,t)=>t<.38?sty.rim:cream,16,6);
  loft(g,rows,(u,t)=>shade(girl?(t<.49?0xc46a60:cream):sty.robe,(.72+.28*t)+.106*cos(9*u*tau+t*3)),30,23);
  cloth(g,24,2,(u,t)=>cut(rows,tau*u,.396+.055*t,.016),sty.waist);
  if(river) {
    cloth(g,24,3,(u,t)=>cut(rows,tau*u,.325+.069*t,.012),sty.waist);
    wire(g,[[.125,.941,.103],[.127,.848,.117],[.159,.774,.143]],.018,0x355e6a,5);
  }
  if(girl){
    const jacket=(u,t,pad=0)=>{
      const edge=.49-.217*t;
      const p=cut(rows,mix(edge,tau-edge,u),.172+t*.828,.028+pad);
      p.y-=.017*pow(t,4)*cos(tau*u);p.z+=.012*t*t;
      return p;
    };
    cloth(g,26,18,(u,t)=>jacket(u,t),(u,t)=>shade(lady.robe,.9+.10*cos(7*u*tau-.57*t)),false);
    for(const j of [0,1]){
      cloth(g,2,16,(u,t)=>jacket(abs(j-.017*u),t,.004),lady.rim,false);
      cloth(g,1,16,(u,t)=>jacket(abs(j-.018-.006*u),t,.006),cream,false);
    }
    cloth(g,26,1,(u,t)=>jacket(u,.009+.015*t,.005),lady.rim,false);
    for(const s of sides){
      for(let i=0;i<5;i++){
        const a=i*tau/5,p=jacket(s>0?.094+.015*sin(a):.906+.015*sin(a),.073+.014*cos(a),.006);
        dot(g,[...p],[.012,.013,.011],0xe77968,6,4);
      }
      dot(g,[...jacket(s>0?.094:.906,.073,.009)],[.011,.011,.011],gold,6,4);
    }
    for(const i of [.023,.054])cloth(g,28,1,(u,t)=>cut(rows,tau*u,i+.006*t,.006),0xf7af77);
  }else{
    cloth(g,30,1,(u,t)=>cut(rows,tau*u,.018+.016*t,.009),sty.rim);
    if(river){
      for(const s of sides){
        cloth(g,2,12,(u,f)=>{
          const t=f*(s===1?1:.705);
          return cut(rows,s*(.77-t*1.17+.115*u),.972-t*.55,.012+.003*s);
        },sty.rim,false);
      }
    }else{
      for(let i=-3;i<=3;i++){
        const p=cut(rows,.42*i,.418,.018);
        dot(g,[...p],[.023,.017,.011],gold,6,4).rotation.y=.42*i;
      }
    }
  }
}
function parasol(g){
  const base=v(-.169,1.031,.236),top=v(-.33,1.954,-.06);
  const axis=top.clone().sub(base).normalize();
  limb(g,base,top,.011,.009,0x7d4c2a,8);
  limb(g,base,base.clone().addScaledVector(axis,.103),.016,.016,brown,8);
  const canopy=new T.Group();g.add(canopy);
  canopy.position.copy(top);canopy.quaternion.setFromUnitVectors(v(0,1,0),axis);
  const fan=(u,t,offset=0)=>{
    const a=u*tau,r=.551*t;
    return v(r*sin(a),offset-.147*t-.066*t*t+.006*t*sin(PI*18*u)**2,r*cos(a));
  };
  cloth(canopy,54,5,(u,t)=>fan(u,t),(u,t)=>shade(t===1?0xe67d4f:0xffb577,.91+.095*cos(tau*18*u)));
  for(const [t,w,c] of [[.93,.07,red],[.893,.014,cream],[.28,.025,red]]){
    cloth(canopy,54,1,(u,f)=>fan(u,t+w*f,.003),c);
  }
  for(let i=0;i<18;i++){
    limb(canopy,fan(i/18,.029,-.002),fan(i/18,.742,-.008),.004,.0032,0xb66a32,4);
    limb(canopy,fan(i/18,.74,-.008),fan(i/18,1.013,-.008),.0035,.004,0x8c4825,4);
    limb(canopy,v(0,-.212,0),fan(i/18,.45),.0038,.0026,0x8d5125,4);
  }
  limb(canopy,v(0,-.003,0),v(0,.044,0),.025,.016,brown,8);
  dot(canopy,[0,.046,0],[.017,.014,.017],gold);
  const handPoint=base.clone().lerp(top,.19),wrist=v(-.21,1.143,.144);
  sleeve(g,lady,-1,wrist); hand(g,lady,[...handPoint],wrist);
  const other=v(.069,.985,.181);
  sleeve(g,lady,1,other);hand(g,lady,[.014,.995,.205],other);
}
function roundFan(g){
  const q=new T.Group();g.add(q);q.position.set(.235,1.30,.268);q.rotation.z=-.32;
  q.rotation.y=.18;
  dot(q,[0,0,0],[.127,.134,.009],cream,22,6);
  const rim=put(q,new T.TorusGeometry(.126,.005,4,25),0x927345,v());
  rim.scale.y=1.052;
  limb(q,v(0,-.318,0),v(0,-.119,0),.009,.006,0x784325,7);
  wire(q,[[-.083,-.087,.007],[-.023,-.036,.011],[-.003,.064,.01]],.003,0x49615c,5);
  for(const p of [[-.021,.054,.51],[-.04,.005,.93],[.006,.042,-.68],[.005,-.016,-1.08]]){
    dot(q,[p[0],p[1],.011],[.009,.034,.002],0x669687,6,4).rotation.z=p[2];
  }
  const point=v(0,-.226,0).applyQuaternion(q.quaternion).add(q.position);
  const wrist=v(.229,1.075,.218);
  sleeve(g,student,1,wrist); hand(g,student,[...point],wrist);
  const left=v(-.083,.958,.194);
  sleeve(g,student,-1,left);hand(g,student,[-.018,.967,.226],left);
}
export function buildStrollers(){
  const scene=new T.Group();scene.name='LinanStrollers';
  for(const [name,sty] of [['Parasol',lady],['Scholar',student],['Boatman',worker]]){
    const g=part(scene,name);
    body(g,sty);head(g,sty);
    if(sty===lady)parasol(g);
    else if(sty===student)roundFan(g);
    else for(const s of sides){
      const wrist=v(s*.082,1.02-.015*s,.206);
      sleeve(g,sty,s,wrist);hand(g,sty,[s*.014,1.024-.018*s,.245],wrist);
    }
  }
  return scene;
}
