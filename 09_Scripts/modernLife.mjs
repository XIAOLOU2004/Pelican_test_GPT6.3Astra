/**
 * Contemporary lakeside life. X along the bank and forward on vehicles.
 * The smart electric huafang has faux timber, metal tilework and a battery drive.
 * The photovoltaic lantern roof is an original concept, not a named West Lake ship.
 * https://www.hzxcw.gov.cn/content_48007.html
 */
import * as T from '../vendor/three.module.js';
import {v,part,put,limb,painter,tau,box} from './shapes.mjs';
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




const girl={name:'Selfie',skin:0xedb28e,top:0xfff5db,trim:0x167169,pants:0x538aa4,h:.829};
const hiker={name:'Backpacker',skin:0xcc8762,top:0xe5a42d,trim:0x1c474b,pants:0x36404d,h:.935};
const band=(g,p,q,r,c,n=8)=>limb(g,p,q,r,r,c,n);
const panel=(g,x,y,z,w,h,d,c)=>box(g,v(x,y,z),w,h,d,c);
function head(g,sty){
  const pivot=part(g,sty.name+'Head');
  pivot.position.set(0,sty.h+.512,0);
  const q=new T.Group();pivot.add(q);
  const female=sty===girl;
  q.position.set(0,.058,.008);
  q.rotation.y=female?.31:-.2;
  q.rotation.x=female?-.205:-.035;

  const c=sty.skin;
  limb(q,v(0,-.143,-.019),v(0,.081,-.014),.059,.051,c,10);
  const skull=[[0,0,.053,.019,.019],[.015,0,.041,.047,.047],[.048,0,.021,.075,.071],
    [.08,0,.008,.087,.094],[.113,0,.004,.089,.098],[.152,0,.0,.091,.101],
    [.188,0,-.01,.081,.097],[.215,0,-.014,.059,.066],[.227,0,-.012,.006,.01]];
  cloth(q,24,12,(u,t)=>{
    const a=tau*(u-.5),p=cut(skull,a,t);
    // Nasal bridge, cheek and chin are part of the underlying face surface.
    p.z+=Math.exp(-38*a*a)*.029*Math.exp(-(((t-.35)/.124)**2));
    return p;
  },(u,t)=>shade(c,.76+.20*sin(t*PI)+.056*cos(8*PI*u)));
  for(const s of sides){
    dot(q,[s*.088,.085,.002],[.013,.023,.016],c);
    dot(q,[s*.037,.096,.096],[.0125,.0054,.004],ink).rotation.y=s*.29;
    wire(q,[[s*.018,.115,.104],[s*.042,.12,.097],[s*.06,.115,.081]],.0036,ink,4);
    if(female)dot(q,[s*.091,.051,.008],[.007,.017,.007],0xf5d7ab,6,4);
  }
  wire(q,[[-.023,.033,.088],[0,.031,.093],[.021,.035,.088]],.0037,female?red:0x814337,5);

  const fall=female?1.88:1.707;
  cloth(q,24,8,(u,t)=>{
    const a=tau*(u-.5),phi=mix(fall-(fall-1.088)*cos(a)+.064*cos(4*a),.01,t);
    return v(.104*sin(phi)*sin(a),.127+.129*cos(phi),-.015+.131*sin(phi)*cos(a));
  },(u,t)=>shade(ink,.85+.16*cos(7*tau*u+t)));
  if(female){
    for(const s of sides)wire(q,[[.016,.21,.081],[.074*s,.16,.074],[.088*s,.097,.036],[.091*s,.05,.025]],.015,ink,8);
    dot(q,[0,.23,-.085],[.067,.076,.065],0x312429,12,8);
    dot(q,[0,.287,-.085],[.06,.016,.055],0xdf5537,12,6);
    dot(q,[0,.299,-.085],[.046,.027,.049],ink,12,7);
  }else{
    loft(q,[[.147,0,-.015,.115,.126],[.205,0,-.018,.117,.129],[.261,0,-.021,.082,.092],[.267,0,-.023,.003,.003]],
      (u,t)=>t<.3?0x27443c:0x607853,18,6);
    cloth(q,24,4,(u,t)=>v((.109+.079*t)*sin(tau*u),.163-.046*t+.009*cos(3*tau*u),(.124+.071*t)*cos(tau*u)-.004),0x809247);
    for(const s of sides)dot(q,[s*.043,.097,.097],[.044,.027,.018],0x14303d).rotation.y=s*.27;
    band(q,v(-.026,.11,.103),v(.026,.11,.103),.006,ink);
  }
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
function visitors(g,sty){
  const h=sty.h,small=sty===girl;
  for(const s of sides){
    const x=s*(small?.094:.126),z=s*(small?-.082:.131);
    footwear(g,x,z,small?cream:0xb06941);
      for(let j=0;j<3;j++)band(g,v(x-.037,.083-j*.008,z+.034+j*.023),v(x+.037,.083-j*.008,z+.034+j*.023),.003,sty.trim);
      const p=[[.069,x,z,.077,.077,.004],[.104,x,z,.084,.09,.006],[.161,x,z,.078,.083,.008],
        [.367,x*.998,z,.081,.086,.005],[.464,x*.989,z+.022,.084,.088,.006],[.529,x*.911,z+.015,.093,.097,.006],
        [.714,x*.718,z*.422,.088,.096,.004],[h+.011,x*.541,z*.18,.084,.093,.004]];
      loft(g,p,(u,t)=>shade(sty.pants,.852+.119*cos(tau*u*5+5*t)),18,16);

  }
  const shirt=[[h-.126,0,0,.233,.182,.004],[h-.079,0,0,.23,.179,.005],
    [h+.054,0,0,small?.163:.193,.151,.007],[h+.176,0,0,small?.148:.182,.139,.008],
    [h+.284,0,.006,small?.161:.188,.144,.006],[h+.357,0,.004,small?.161:.193,.132,.004],
    [h+.436,0,0,small?.171:.21,.114,.004],[h+.467,0,0,small?.144:.17,.095,.003],
    [h+.494,0,.005,.07,.066,0]];

  const surface=(u,t,pad=0)=>cut(shirt,tau*(u-.5),t,pad);
  cloth(g,28,19,surface,(u,t)=>shade(sty.top,.95+.077*cos(9*u*tau+4*t)));
  for(const t of small?[.074,.47,.51,.55,.88]:[.023,.735]){
    cloth(g,28,1,(u,f)=>surface(u,t+.018*f,.006),sty.trim);
  }
  loft(g,[[h+.46,0,0,.111,.104],[h+.49,0,0,.09,.077],[h+.5,0,0,.058,.056]],sty.trim,14,4);
  head(g,sty);
  if(small){
    arm(g,sty,1,[.265,1.34,.284],[.207,1.536,.517],[.192,1.577,.57]);
    arm(g,sty,-1,[-.327,1.11,.114],[-.231,1.376,.167],[-.202,1.445,.18]);
    for(const s of sides)limb(g,v(-.209+.012*s,1.444,.178),v(-.211+.04*s,1.52,.166),.011,.008,sty.skin,8);
    const p=part(g,'Mobile');p.position.set(.178,1.611,.561);p.rotation.set(-.217,.265,-.062);
    panel(p,0,0,0,.083,.162,.015,0xed755b);
    panel(p,0,0,-.01,.077,.156,.005,0x153441);
    panel(p,.013,.052,.008,.048,.047,.009,0xf9ab86);
    for(const [x,y] of [[.023,.04],[.001,.052],[.023,.064]])dot(p,[x,y,.015],[.01,.01,.004],ink,8,4);
    wire(g,[[-.107,h+.46,-.019],[-.091,h+.415,.096],[.12,h+.192,.13],[.196,h+.008,.07],[.184,h-.093,.04]],.014,0x59292b,12);
    dot(g,[.182,h-.067,.077],[.108,.084,.089],0xe25d3c,14,8);
    panel(g,.177,h-.062,.163,.055,.022,.009,gold);
  }else{
    arm(g,sty,1,[.273,1.031,.063],[.174,1.198,.165],[.154,1.251,.151]);
    arm(g,sty,-1,[-.246,1.081,.035],[-.23,.855,.09],[-.22,.781,.127]);
    loft(g,[[.895,0,-.257,.03,.035],[.926,0,-.234,.176,.119],[1.21,0,-.225,.187,.119],
      [1.391,0,-.204,.161,.108],[1.432,0,-.205,.083,.059],[1.438,0,-.205,.002,.003]],(u,t)=>t>.67?0x316258:0x18474b,18,11);
    dot(g,[0,1.126,-.334],[.141,.124,.049],0x417578,14,9);
    for(const s of sides){
      wire(g,[[.126*s,1.12,-.328],[.151*s,1.423,-.193],[.152*s,1.4,.038],[.131*s,1.25,.133],[.199*s,1.017,.044],[.16*s,1.037,-.229]],.023,sty.trim,18);
      panel(g,.127*s,1.011,-.325,.023,.125,.021,0xff7135);
    }
    band(g,v(-.179,1.02,-.22),v(-.179,1.208,-.22),.044,0x8fbacd,12);
    dot(g,[-.179,1.206,-.22],[.038,.017,.037],0xff8732);
  }
}
function arm(g,sty,s,elbow,wrist,tip){
  const slim=sty===girl,short=true;
  const a=v((slim?.144:.182)*s,sty.h+.429,0),b=v(...elbow),w=v(...wrist);
  const path=new T.CatmullRomCurve3([a.clone().add(v(-s*.032,.024,0)),a,
    a.clone().lerp(b,.44),b,b.clone().lerp(w,.51),w]);
  const frames=path.computeFrenetFrames(18,false);
  const profile=short?[.021,.072,.079,.082,.07,.054]:[.026,.077,.087,.086,.076,.055];
  const end=short?.444:1, m=short?8:18;
  const outer=(u,t)=>{
    const k=Math.round(t*m),f=t*end*5,j=min(4,Math.floor(f)),a=tau*u;
    const p=path.getPointAt(end*t);
    const r=mix(profile[j],profile[j+1],f-j)+.0045*sin(5*a+13*t);
    return p.addScaledVector(frames.normals[k],r*cos(a)).addScaledVector(frames.binormals[k],r*sin(a));
  };
  cloth(g,14,m,outer,(u,t)=>shade(t>.921?sty.trim:sty.top,.9+.12*sin(5*tau*u+11*t)));
  cloth(g,14,2,(u,t)=>outer(u,1).lerp(path.getPointAt(end),t),sty.trim);
  if(short){
    limb(g,a.clone().lerp(b,.35),b,.052,.045,sty.skin,12);
    dot(g,[...b],[.045,.045,.045],sty.skin);
    const q=b.clone().lerp(w,.376);
    limb(g,b,q,.044,.046,sty.skin,12);limb(g,q,w,.046,.032,sty.skin,12);
  }
  dot(g,[...w],[.033,.033,.032],sty.skin,7,4);hand(g,sty,tip,w);
}

const jade=0x136464,forest=0x183c42,brass=0xe1ac59,wood=0x713324,cedar=0xa65532,slate=0x263648,glass=0x285364;
const light=new T.MeshStandardMaterial({color:0xffedb8,emissive:0xffc470,emissiveIntensity:.48});
function tor(g,p,r,k,c,n=24,d=5){
  return put(g,new T.TorusGeometry(r,k,d,n),c,v(...p))
}
function barge(g){
  // Slender bow, squared-off stern, continuous rubbing strakes and a teak deck.
  const width=u=>1.907*(1-.916*max(0,u)**3.7-.419*max(0,-u)**5);
  const lift=u=>.32*max(0,u)**5+.142*max(0,-u)**6;
  const hull=(t,u,r=0)=>{
    const [y,w]=fit([[-.39,.37],[-.16,.72],[.089,.855],[.44,.969],[.71,1],[.834,.983]],t);
    return v(u*7.8,y+lift(u),r*w*width(u));
  };
  const planks=[[0,.312,forest],[.312,.403,0x9d321c],[.403,.446,brass],[.446,.66,jade],[.66,.696,cream],[.696,.833,forest],[.833,.881,brass],[.881,1,wood]];
  for(const s of sides){
    for(const [a,b,c] of planks){
      cloth(g,32,2,(u,t)=>hull(mix(a,b,t),u*2-1,s),(u,t)=>shade(c,.88+.15*t),false);
      cloth(g,4,2,(u,t)=>hull(mix(a,b,t),s,2*u-1),c,false);
    }
    wire(g,Array.from({length:21},(_,k)=>[...hull(.937,k*.1-1,s)]),.057,0x2c2630,30);
    for(let k=-7;k<=7;k++){
      const r=k/8;
      cloth(g,9,3,(u,t)=>hull(.742+.018*cos(2*PI*u)+.026*t,r+(2*u-1)*.058,s*1.006),brass,false);
    }
  }
  cloth(g,34,18,(u,t)=>hull(1,2*u-1,t*2-1),(u,t)=>shade(0xb67548,.91+.08*cos(t*9*tau)),false);
  // Walkable rail at the ends, with double rails and wood-capped posts.
  for(const s of sides){
    for(const [a,b] of [[-1,-.658],[.689,.999]]){
      for(let i=0;i<=6;i++){
        const p=hull(1,mix(a,b,i/6),.939*s);
        band(g,p,p.clone().add(v(0,.808,0)),.041,wood);
        dot(g,[p.x,p.y+.82,p.z],[.068,.056,.068],brass,6,4);
      }
      for(const h of [.21,.456,.774]){
        wire(g,Array.from({length:9},(_,i)=>[...hull(1,mix(a,b,i/8),.94*s).add(v(0,h,0))]),h>.6?.053:.028,h>.6?cedar:brass,11);
      }
    }
    for(const y of [.21,.456,.774])band(g,hull(1,s,-.943).add(v(0,y,0)),hull(1,s,.943).add(v(0,y,0)),.043,wood);
  }
  const glazing=new T.MeshStandardMaterial({color:0x4a8a96,roughness:.21,metalness:.28,side:2,transparent:true,opacity:.55});
  panel(g,0,.976,0,10.538,.311,3.207,cedar);
  panel(g,0,1.174,0,10.59,.096,3.243,brass);
  panel(g,0,2.871,0,10.68,.196,3.312,wood);
  panel(g,0,3.014,0,11.01,.115,3.447,brass);
  for(const s of sides){
    panel(g,0,1.952,s*1.53,10.37,1.599,.015,glazing);
    panel(g,5.194*s,1.965,0,.021,1.57,3.041,glazing);
    for(let j=-5;j<=5;j++){
      const x=j*1.037,z=s*1.548;
      panel(g,x,2.008,z,.104,1.712,.131,wood);
      panel(g,x,1.264,z,.122,.097,.148,brass);
      for(let k=0;k<3;k++)panel(g,x,2.645+.081*k,z,.184+k*.13,.083,.188+k*.064,k===1?brass:cedar);
      if(j===5)continue;
      panel(g,x+.518,2.497,z,1.002,.038,.091,wood);
      panel(g,x+.518,2.589,z,1,.024,.076,brass);
      for(const q of [-.343,0,.343]){
        const a=x+.518+q;
        panel(g,a,2.653,z,.038,.303,.075,cedar);
      }
      if(j%2===0){
        const p=[x+.517,2.448,z+s*.222];
        wire(g,[[p[0],2.437,p[2]],[p[0],2.822,p[2]],[p[0],2.916,p[2]-.237*s]],.017,brass);
        dot(g,p,[.129,.182,.129],light,10,7);
        for(const d of sides)panel(g,p[0],p[1]+d*.164,p[2],.159,.057,.166,wood);
        band(g,v(p[0],2.286,p[2]),v(p[0],2.131,p[2]),.026,red);
      }
    }
    for(const z of [-.964,-.50,0,.5,.964])panel(g,5.208*s,1.99,z,.079,1.57,.068,wood);
    for(let j=-4;j<=4;j++){
      const x=j*1.03;
      panel(g,x,1.188,s*.959,.445,.466,.894,wood);
      panel(g,x-.213,1.551,s*.959,.06,.625,.879,0x966042);
      panel(g,x-.164,1.596,s*.959,.06,.45,.834,0xf4c780);
      if((j+s)%3===0)continue;
      const y=1.77,z=s*(.89+.182*sin(j));
      dot(g,[x,y,z],[.172,.33,.217],[0x982b2e,0xf3bd58,0x148084,cream][(j+s+8)%4]);
      dot(g,[x+.043,2.148,z],[.121,.141,.126],0xce9064);
      dot(g,[x+.008,2.199,z],[.129,.117,.131],ink);
    }
    for(const x of [-4.62,4.66]){
      const z=s*1.788;
      tor(g,[x,1.377,z],.315,.069,0xe95126,24,7);
      for(let j=0;j<4;j++){
        const a=tau*j/4+.55;
        panel(g,x+.315*cos(a),1.377+.315*sin(a),z,.159,.099,.154,cream).rotation.z=a;
      }
    }
  }
  // Flying eaves, layered edge tiles and a slim photovoltaic roof lantern.
  for(const s of sides){
    function eave(u,t,d=0){
      const x=u*2-1;
      return v(x*(5.21+.79*t),3.81-.687*t+.258*t*t+.583*pow(abs(x),6)*pow(t,2)+d,s*(.542+1.569*t));
    }
    cloth(g,64,9,(u,t)=>eave(u,t),(u,t)=>shade(0x29404b,.85+.142*cos(tau*32*u)),false);
    for(let j=0;j<=54;j++){
      const u=j/54,edge=eave(u,1);
      wire(g,Array.from({length:6},(_,i)=>[...eave(u,i/5,.019)]),.035,0x4c646e,6);
      dot(g,[...edge],[.058,.056,.068],j%3?slate:brass,6,4);
    }
    for(const [d,c] of [[-.04,slate],[-.102,brass],[-.182,cedar]]){
      wire(g,Array.from({length:33},(_,i)=>[...eave(i/32,1,d)]),.049,c,32);
    }
    for(const a of [0,1]){
      const p=eave(a,1);
      wire(g,[[...eave(a,0)],[...eave(a,.58)],[...p],[p.x+(a?.2:-.2),p.y+.284,p.z+.115*s]],.093,forest,12);
      wire(g,[[...eave(a,0,.076)],[...eave(a,.58,.076)],[...eave(a,1,.076)],[p.x+(a?.2:-.2),p.y+.371,p.z+.115*s]],.029,brass,13);
    }
    cloth(g,20,3,(u,t)=>v((2*u-1)*5.2,3.053+.04*t,s*1.558),cedar,false);
    cloth(g,28,4,(u,t)=>eave(u,1).lerp(v((2*u-1)*5.2,3.05,1.544*s),t),0x47282a,false);
    for(const a of sides)cloth(g,7,5,(u,t)=>eave(a>0?1:0,u).lerp(v(5.2*a,3.05,s*(.542+1.002*u)),t),wood,false);
  }
  panel(g,0,3.418,0,10.479,.78,1.165,wood);
  panel(g,0,3.793,0,10.628,.195,1.565,brass);
  panel(g,0,3.939,0,10.545,.114,1.633,slate);
  for(let k=-4;k<=4;k++){
    panel(g,k*1.148,4,0,1.126,.045,1.573,0x264777);
    for(let m=-2;m<=2;m++)panel(g,k*1.148+m*.211,4.025,0,.009,.007,1.557,0x7aacc6);
    for(let m=-3;m<=3;m++)panel(g,k*1.148,4.026,m*.222,1.13,.008,.011,0x7aacc6);
  }
}

function bicycle(g){
  const paint=0xf4b01e,dark=0x1e2d37,rim=0x8faeb1;
  const hub=v(-.047,.313,0),top=v(-.221,.839,0),fork=v(.347,.75,0);
  for(const s of sides){
    const x=.529*s;
    tor(g,[x,.342,0],.316,.026,dark,40,8);
    tor(g,[x,.342,0],.293,.018,paint,40,6);
    tor(g,[x,.342,0],.276,.009,rim,36);
    for(let j=0;j<22;j++){
      const a=j*tau/22;
      band(g,v(x,.342,j%2?.027:-.027),v(x+.283*cos(a),.342+.283*sin(a),0),.0032,rim,4);
    }
    band(g,v(x,.342,-.064),v(x,.342,.064),.027,dark);
    for(const z of [-.056,.056]){
      const p=v(x,.342,z);
      if(s<0){band(g,p,top,.014,paint);band(g,p,hub,.013,paint)}
      else band(g,p,fork,.018,dark);
      dot(g,[x,.342,z],[.025,.025,.013],rim);
    }
    wire(g,Array.from({length:17},(_,i)=>{
      const a=.293+2.555*i/16;
      return [x+.362*cos(a),.342+.362*sin(a),0]
    }),.024,paint,18);
    dot(g,[-.492,.542,.026*s],[.176,.112,.016],paint,14,7);
    tor(g,[-.506,.54,.043*s],.054,.008,cream,14);
    panel(g,-.502,.541,.044*s,.049,.011,.005,cream).rotation.z=.56;
    wire(g,[[.347,.94,0],[.353,1.04,.101*s],[.304,1.068,.174*s],[.252,1.074,.304*s]],.014,dark);
    band(g,v(.303,1.068,.178*s),v(.252,1.074,.307*s),.022,dark);
    const end=v(hub.x+s*.15,hub.y-.068*s,.084*s);
    band(g,v(hub.x,hub.y,.083*s),end,.014,dark);
    panel(g,end.x,end.y,.136*s,.091,.028,.107,dark);
    panel(g,end.x,end.y,.19*s,.068,.014,.006,paint);
  }
  band(g,hub,top,.034,paint);
  band(g,top,v(-.259,.961,0),.021,rim);
  dot(g,[-.266,.955,0],[.144,.048,.102],dark,15,8);
  dot(g,[-.205,.96,0],[.156,.04,.06],dark,12,6);
  wire(g,[[-.069,.411,0],[.102,.45,0],[.274,.578,0],[.38,.691,0]],.044,paint,11);
  band(g,v(.397,.605,0),v(.329,.852,0),.036,paint);
  band(g,v(.329,.852,0),v(.347,.976,0),.024,dark);
  tor(g,[hub.x,hub.y,.071],.095,.013,dark,22);
  dot(g,[hub.x,hub.y,.064],[.092,.092,.016],slate);
  wire(g,[[-.05,.405,.068],[-.542,.387,.068],[-.578,.339,.068],[-.544,.287,.068],[-.05,.217,.068]],.007,dark,20);
  band(g,v(-.198,.324,-.052),v(-.33,.0064,-.201),.012,dark);
  panel(g,.559,.781,0,.257,.026,.316,dark);
  for(const s of sides){
    for(let i=-4;i<=4;i++){
      band(g,v(.56+.03*i,.78,.155*s),v(.56+.036*i,1.006,.189*s),.005,dark,5);
      band(g,v(.56+.124*s,.78,.037*i),v(.56+.144*s,1.006,.045*i),.005,dark,5);
    }
    panel(g,.56,1.009,.181*s,.31,.022,.021,dark);
    panel(g,.562+.146*s,1.009,0,.019,.022,.376,dark);
  }
  panel(g,.703,.925,0,.021,.087,.129,dark);
  panel(g,.719,.925,0,.012,.042,.083,light);
}
function path(g){
  panel(g,0,-.235,0,3,.441,8,0x949d9d);
  for(const [a,b,c] of [[-4,-3.68,0xafbbc0],[-3.68,1.342,0xc6624d],[1.342,1.602,0xd9d6c3],[1.602,3.636,0x65a6ac],[3.636,4,0xc1c6bb]]){
    panel(g,0,-.008,.5*(a+b),3,.016,b-a,c);
  }
  for(const z of [-3.432,1.16,1.76,3.514])panel(g,0,.001,z,3,.002,.059,cream);
  panel(g,0,.001,-1.168,1.36,.002,.073,cream);
  for(const z of [-3.88,1.46,3.851])panel(g,-1.487,.001,z,.022,.003,.222,0x83979a);
  panel(g,0,-.332,3.956,3,.069,.144,forest);
}
function rail(g){
  const frame=0x344b53,alu=0x90adac;
  for(let j=0;j<2;j++){
    const x=-1.428+j*1.5;
    panel(g,x,.039,0,.143,.078,.156,frame);
    panel(g,x,.537,0,.066,1.037,.084,frame);
    panel(g,x,.949,0,.075,.062,.093,brass);
    for(let i=0;i<3;i++){
      const a=x+.23+i*.469;
      wire(g,[[a-.124,.137,0],[a-.143,.371,0],[a+.14,.667,0],[a+.156,.871,0]],.017,alu,9);
      wire(g,[[a+.124,.137,0],[a+.143,.371,0],[a-.14,.667,0],[a-.156,.871,0]],.014,frame,9);
    }
  }
  for(const [y,r,c] of [[.138,.026,frame],[.871,.026,frame],[1.045,.043,alu]])band(g,v(-1.5,y,0),v(1.5,y,0),r,c,10);
}
function lamp(g){
  const alu=0x486571;
  for(const [a,b,r,c] of [[0,.128,.167,forest],[.119,.314,.131,alu],[.305,.37,.123,brass],[.37,.69,.119,forest]])band(g,v(0,a,0),v(0,b,0),r,c,14);
  limb(g,v(0,.619,0),v(0,4.402,0),.091,.061,alu,14);
  for(const s of sides){
    wire(g,[[0,3.675,0],[.079*s,4.068,-.047],[.146*s,4.406,-.285],[.13*s,4.667,-.754],[.096*s,4.705,-1.04]],.042,alu,16);
    wire(g,[[.062*s,4.372,0],[.092*s,4.53,-.224],[.117*s,4.64,-.624]],.019,brass);
  }
  dot(g,[0,4.691,-1.137],[.225,.088,.483],alu,15,8);
  dot(g,[0,4.639,-1.137],[.196,.052,.416],light,14,7);
  for(const y of [.731,3.655,4.299])band(g,v(0,y,0),v(0,y+.05,0),y<1?.099:.075,brass,12);
}
export function buildModernLife(){
  const g=new T.Group();g.name='ModernLife';
  barge(part(g,'ElectricBarge'));
  for(const sty of [girl,hiker])visitors(part(g,sty.name),sty);
  bicycle(part(g,'ShareBike'));
  path(part(g,'CyclePath'));
  rail(part(g,'RiverRail'));
  lamp(part(g,'RiverLamp'));
  return g;
}
