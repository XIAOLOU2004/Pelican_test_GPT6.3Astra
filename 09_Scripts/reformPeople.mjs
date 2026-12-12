/**
 * 湖滨新色 · Four original adult visitors. Units: metres, feet on y=0,
 * facing +Z. Nested head pivots rotate at the base of the skull.
 * The SLR, flash, map and cassette radio are prop geometry, not textures.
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




const photo={name:'Photographer',skin:0xd89469,top:0xb68c5c,trim:0x7e5c3d,sleeve:0x2a635f,pants:0x416181,h:.89};
const flower={name:'FlowerLady',skin:0xf2b287,top:0xc74845,trim:0xfde6b5,sleeve:0xd35249,h:.831};
const tourist={name:'Tourist',skin:0xe9a679,top:0xf1e1bd,trim:0x226c8c,sleeve:0xe3dfce,pants:0x263c5a,h:.809};
const denim={name:'DenimYouth',skin:0xde9768,top:0x376598,trim:0x789cc0,sleeve:0x3d70a3,pants:0xb49777,h:.913};
const band=(g,p,q,r,c,n=8)=>limb(g,p,q,r,r,c,n);
const panel=(g,x,y,z,w,h,d,c)=>box(g,v(x,y,z),w,h,d,c);
function head(g,sty){
  const pivot=part(g,sty.name+'Head');
  pivot.position.set(0,sty.h+.512,0);
  const q=new T.Group();pivot.add(q);
  const girl=sty===flower||sty===tourist;
  q.position.set(0,.058,sty===photo?.016:.008);
  q.rotation.y=sty===tourist?.222:sty===flower?-.168:sty===denim?-.275:0;
  q.rotation.x=sty===tourist?.112:sty===flower?-.041:0;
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
    if(sty===flower)dot(q,[s*.091,.051,.008],[.007,.017,.007],0xf5d7ab,6,4);
  }
  wire(q,[[-.023,.033,.088],[0,.031,.093],[.021,.035,.088]],.0037,girl?red:0x814337,5);

  const fall=sty===tourist?2.01:girl?1.88:1.707;
  cloth(q,24,8,(u,t)=>{
    const a=tau*(u-.5),phi=mix(fall-(fall-1.088)*cos(a)+.064*cos(4*a),.01,t);
    return v(.104*sin(phi)*sin(a),.127+.129*cos(phi),-.015+.131*sin(phi)*cos(a));
  },(u,t)=>shade(ink,.85+.16*cos(7*tau*u+t)));
  if(girl){
    const cap=sty===tourist;
    const xp=cap?0xc93535:0xf5d493;
    for(const s of sides){
      wire(q,[[0,.193,.075],[s*.073,.152,.076],[s*.09,.067,.047],[s*.103,.04,.008],[s*.083,-.026,-.032],[s*.082,-.054,-.068]],.028,ink,10);
      dot(q,[s*.036,.109,-.08],[.081,.111,.074],ink,12,7);
      if(!cap)dot(q,[s*.065,.004,-.095],[.061,.089,.093],0x352532,12,7);
    }
    if(cap){
      const rows=[[.154,0,-.013,.113,.13],[.184,0,-.013,.118,.136],[.236,0,-.018,.108,.126],
        [.264,0,-.018,.084,.1],[.281,0,-.015,.031,.038],[.284,0,-.013,.003,.003]];
      loft(q,rows,(u,t)=>shade(xp,.81+.155*sin(tau*u*6)),24,9);
      cloth(q,20,4,(u,t)=>{
        const a=(u-.5)*2.04;
        return v(.125*sin(a),.169-.028*t-.019*sin(a)**2,(.115+.116*t*cos(a))*cos(a));
      },(u,t)=>t>.946?cream:red,false);
      dot(q,[0,.284,-.02],[.013,.008,.013],red);
      dot(q,[0,.217,.114],[.026,.024,.004],cream,8,5);
      dot(q,[0,.217,.118],[.017,.015,.004],0x2b6490,8,5);
    }else{
      const rows=[[.197,0,-.012,.127,.145],[.233,0,-.012,.117,.136],[.281,0,-.02,.106,.112],
        [.301,0,-.018,.077,.084],[.304,0,-.016,.002,.002]];
      loft(q,rows,(u,t)=>shade(t<.269?0x235752:xp,.886+.109*cos(t*7*tau)),26,11);
      const brim=(u,t,p=0)=>{
        const a=tau*u;
        return v(sin(a)*(.116+.143*t),.196-.026*t+.021*t*t*sin(3*a+.8)+p,cos(a)*(.135+.131*t)-.012);
      };
      cloth(q,36,6,(u,t)=>brim(u,t),(u,t)=>shade(xp,.86+.101*cos(tau*t*3)));
      cloth(q,36,1,(u,t)=>brim(u,.942+.051*t,.003),0xdead64);
      for(let i=0;i<5;i++){
        const a=i*tau/5;
        dot(q,[.107+.016*sin(a),.226+.019*cos(a),.057],[.016,.015,.016],cream,6,4);
      }
      dot(q,[.109,.226,.074],[.014,.014,.012],0xd98f31,6,4);
    }
  }else{
    for(const s of sides)dot(q,[s*.092,.118,.019],[.01,.039,.015],ink);
    if(sty===photo){
      for(let i=0;i<5;i++)wire(q,[[-.079,.166,.054],[-.04,.186+.012*i,.088-i*.009],
        [.043,.201+.011*i,.083-i*.012],[.081,.165,.05],[.092,.126,.012]],
        .016,i%2?0x30232a:ink,9);
    }else{
      // Centre-parted, swept fringe and orange foam cassette headphones.
      for(const s of sides)for(let j=0;j<3;j++){
        wire(q,[[s*.011,.213,.061],[s*.033,.183+.019*j,.101-.012*j],
          [s*.078,.157+.018*j,.072],[s*.102,.135,.017],[s*.096,.121,-.049]],
          .019,j%2?0x38292c:ink,10);
      }
      for(const s of sides){
        dot(q,[s*.114,.087,0],[.024,.043,.043],0xd88032,10,6);
        dot(q,[s*.136,.087,0],[.009,.031,.031],ink,10,5);
      }
      wire(q,[[-.133,.087,.001],[-.115,.202,0],[0,.261,0],[.115,.203,0],[.136,.087,.001]],.009,ink,16);
    }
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
function outfit(g,sty){
  const h=sty.h, lady=sty===flower,small=lady||sty===tourist;
  for(const s of sides){
    const x=s*(lady?.075:sty===photo?.154:.102),z=s*(sty===photo?.108:.067);
    footwear(g,x,z,lady?0x883129:cream);
    if(lady){
      loft(g,[[.06,x,z,.044,.045],[.14,x,z,.035,.039],[.315,x,z-.015,.059,.063],
        [.477,x,z,.055,.057],[.587,x*.918,z,.069,.067]],sty.skin,14,9);
    }else{
      for(let j=0;j<3;j++)band(g,v(x-.037,.083-j*.008,z+.034+j*.023),v(x+.037,.083-j*.008,z+.034+j*.023),.003,sty.trim);
      const p=[[.069,x,z,.077,.077,.004],[.104,x,z,.084,.09,.006],[.161,x,z,.078,.083,.008],
        [.367,x*.998,z,.081,.086,.005],[.464,x*.989,z+.022,.084,.088,.006],[.529,x*.911,z+.015,.093,.097,.006],
        [.714,x*.718,z*.422,.088,.096,.004],[h+.011,x*.541,z*.18,.084,.093,.004]];
      loft(g,p,(u,t)=>shade(sty.pants,.852+.119*cos(tau*u*5+5*t)),18,16);
      if(sty===tourist)cloth(g,3,15,(u,t)=>cut(p,s*(1.485+.171*u),t,.005),cream,false);
    }
  }
  const shirt=[[h-.126,0,0,.233,.182,.004],[h-.079,0,0,.23,.179,.005],
    [h+.054,0,0,small?.163:.193,.151,.007],[h+.176,0,0,small?.148:.182,.139,.008],
    [h+.284,0,.006,small?.161:.188,.144,.006],[h+.357,0,.004,small?.161:.193,.132,.004],
    [h+.436,0,0,small?.171:.21,.114,.004],[h+.467,0,0,small?.144:.17,.095,.003],
    [h+.494,0,.005,.07,.066,0]];
  if(lady){
    shirt.splice(0,3,[.368,0,-.01,.319,.274,.019],[.414,0,0,.314,.261,.016],
      [.681,0,0,.248,.206,.014],[.804,0,0,.183,.156,.008],[.932,0,0,.129,.105,.004]);
  }
  const open=sty===photo||sty===denim;
  const surface=(u,t,pad=0)=>cut(shirt,tau*(u-.5),t,pad);
  const stripe=(t,h,pad,c)=>cloth(g,32,2,(u,f)=>surface(u,t+h*f,pad),c);
  cloth(g,32,24,surface,(u,t)=>shade(open?(sty===photo?0x2b604f:0xf1b744):sty.top,.847+.148*cos(9*u*tau+4*t)));
  if(lady){
    stripe(.021,.013,.006,cream);
    stripe(.407,.036,.013,0x894127);
    panel(g,0,.953,.13,.069,.041,.019,gold);
    for(let j=0;j<44;j++){
      const a=j*2.4+.19,t=.064+.81*j/44;
      if(t>.383&&t<.46)continue;
      const at=(x,y)=>cut(shirt,a+x,t+y,.005);
      cloth(g,10,2,(u,f)=>{
        const r=f*(.69+.31*cos(5*u*tau));
        return at((t<.3?.1:.145)*r*cos(tau*u),.018*r*sin(tau*u));
      },j%3?cream:0xffb579);
      dot(g,[...at(0,0)],[.007,.007,.007],gold,5,3);
      cloth(g,4,1,(u,y)=>at(.073+.14*u,.023*u+.01*sin(PI*u)*(2*y-1)),0x416d51,false);
    }
  }else if(open){
    const outer=(u,t,pad=0)=>{
      const a=.379+.21*t;
      return cut(shirt,mix(a,tau-a,u),t,.017+pad);
    };
    cloth(g,32,24,(u,t)=>outer(u,t),(u,t)=>shade(sty.top,.908+.102*cos(tau*8*u+5*t)),false);
    for(const s of sides){
      const side=(u,t,p=.005)=>outer(s===1?u:1-u,t,p);
      cloth(g,2,24,(u,t)=>side(u*.018,t),sty.trim,false);
      cloth(g,3,5,(u,t)=>side(.005+.057*u,.785+.21*t),sty.trim,false);
      for(const y of sty===photo?[.133,.504]:[.521]){
        const pocket=(u,t,pad=0)=>side(.018+.098*u,y+t*.145,pad+.009);
        cloth(g,6,5,(u,t)=>pocket(u,t),shade(sty.top,1.135),false);
        cloth(g,6,2,(u,t)=>pocket(u,.777+.231*t,.006),sty.trim,false);
        dot(g,[...pocket(.5,.831,.012)],[.009,.01,.01],gold,6,4);
      }
    }
  }else{
    stripe(.001,.062,.007,sty.trim);
    stripe(.58,.081,.008,sty.trim);
    stripe(.681,.024,.008,0xc34034);
    cloth(g,1,18,(u,t)=>cut(shirt,(u-.5)*.081,t,.015),ink,false);
  }
  loft(g,[[h+.457,0,.002,.121,.101],[h+.479,0,.003,.104,.097],[h+.495,0,.003,.085,.082],
    [h+.507,0,.006,.062,.055]],lady?cream:sty===denim?0xe8a635:sty.trim,18,6);
}
// Curve through the elbow and fold the sleeve near its cuff.
function arm(g,sty,s,elbow,wrist,tip){
  const slim=sty===flower||sty===tourist,short=sty===flower||sty===photo;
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
  cloth(g,14,m,outer,(u,t)=>shade(t>.921||sty===tourist&&t>.467&&t<.607?sty.trim:sty.sleeve,.9+.12*sin(5*tau*u+11*t)));
  cloth(g,14,2,(u,t)=>outer(u,1).lerp(path.getPointAt(end),t),sty.trim);
  if(short){
    limb(g,a.clone().lerp(b,.35),b,.052,.045,sty.skin,12);
    dot(g,[...b],[.045,.045,.045],sty.skin);
    const q=b.clone().lerp(w,.376);
    limb(g,b,q,.044,.046,sty.skin,12);limb(g,q,w,.046,.032,sty.skin,12);
  }
  dot(g,[...w],[.033,.033,.032],sty.skin,7,4);hand(g,sty,tip,w);
}
function photographer(g){
  for(const s of sides){
    const x=.035+.071*s;
    arm(g,photo,s,[.268*s,1.274,.261],[x+.028*s,s>0?1.43:1.474,.197],
      [x,1.512,s>0?.223:.178]);
    wire(g,[[.078*s,1.352,-.041],[.164*s,1.309,.091],[.149*s,1.172,.185],
      [.136*s,1.212,.216],[x,1.519,.147]],.009,0x4f2924,11);
  }
  // Finder at the right edge of the eyeline, flash centre (.035,1.664,.215).
  panel(g,.035,1.518,.168,.173,.103,.077,ink);
  panel(g,.035,1.566,.171,.166,.018,.078,0x969586);
  panel(g,-.033,1.528,.184,.047,.097,.076,0x24232a);
  panel(g,.035,1.574,.168,.065,.041,.074,ink);
  panel(g,.035,1.605,.17,.021,.044,.032,ink);
  panel(g,.035,1.663,.172,.091,.084,.078,ink);
  panel(g,.035,1.664,.211,.078,.048,.007,0x8a8982);
  const flash=part(g,'FlashPoint');flash.position.set(.035,1.664,.215);
  panel(flash,0,0,-.001,.074,.041,.002,0xfffbe7);
  for(let i=-3;i<=3;i++)panel(flash,0,.0055*i,0,.072,.001,.0006,0xc4bba9);
  const cam=(z,r,c,l=.004)=>band(g,v(.035,1.518,z),v(.035,1.518,z+l),r,c,24);
  cam(.195,.046,ink,.096);
  for(const z of [.212,.254,.281])cam(z,.049,0x414247,.007);
  for(const z of [.229,.235,.241])cam(z,.047,0x686762);
  cam(.271,.047,red,.003);
  dot(g,[.035,1.518,.29],[.046,.046,.003],ink,22,5);
  dot(g,[.035,1.518,.291],[.036,.036,.003],0x213857,22,5);
  dot(g,[.026,1.536,.294],[.011,.007,.001],0x7aa3ad,10,4);
  dot(g,[-.035,1.574,.183],[.012,.005,.014],0x434445);
  wire(g,[[-.052,1.506,.206],[-.058,1.556,.209],[-.039,1.581,.189]],.009,photo.skin,6);
}
function flowerLady(g){
  arm(g,flower,-1,[-.206,1.032,.097],[-.144,.886,.174],[-.091,.829,.212]);
  arm(g,flower,1,[.303,1.138,.157],[.232,1.386,.18],[.227,1.451,.177]);
  for(const s of sides)limb(g,v(.227+.013*s,1.446,.178),v(.227+.039*s,1.53,.17),.011,.008,flower.skin,8);
  wire(g,[[-.125,.796,.198],[-.069,.852,.199],[.001,.795,.198]],.009,0x794a32);
  loft(g,[[.637,-.063,.203,.022,.026],[.659,-.063,.203,.149,.076],
    [.763,-.063,.198,.128,.053],[.805,-.063,.198,.113,.019]],(u,t)=>shade(0xd19b5c,.8+.13*sin(t*PI*9)),20,13);
  panel(g,-.06,.805,.196,.229,.011,.042,brown);
  dot(g,[-.06,.812,.203],[.011,.009,.012],gold,6,4);
}
function sightseeing(g){
  dot(g,[0,1.129,-.187],[.169,.233,.097],0xb63c37,16,10);
  dot(g,[0,1.06,-.25],[.144,.105,.051],0xcd5441,14,6);
  for(const s of sides){
    wire(g,[[.127*s,1.239,-.232],[.144*s,1.289,.027],[.125*s,1.194,.127],
      [.149*s,1.026,.115],[.178*s,.975,-.114]],.018,0x242833,13);
    arm(g,tourist,s,[.209*s,.977,.101],[.196*s,1.073,.286],[.169*s,1.133,.355]);
  }
  const map=(u,t,p=0)=>v(.354*(u-.5),1.036+.205*t,.389-.128*t+.027*abs(2*u-1)+p);
  cloth(g,4,6,(u,t)=>map(u,t),(u,t)=>t>.88?red:t<.175?cream:0xcfd6ac,false);
  for(let j=0;j<4;j++){
    wire(g,Array.from({length:7},(_,i)=>[...map(i/6,.252+.149*j+.062*sin(i+j),.003)]),.004,j===0?0x6a99be:0xc59265,8);
  }
  dot(g,[...map(.61,.554,.004)],[.035,.042,.009],0x6ca7aa);
}
function walkman(g){
  arm(g,denim,1,[.237,1.042,.092],[.22,.813,.094],[.21,.733,.096]);
  arm(g,denim,-1,[-.265,1.163,.17],[-.164,1.489,.081],[-.124,1.557,.041]);
  const q=new T.Group();g.add(q);q.position.set(.232,.706,.087);q.rotation.y=.792;
  panel(q,0,-.101,0,.357,.177,.087,ink);
  panel(q,0,-.101,.044,.345,.165,.004,0x47484b);
  for(const s of sides){
    panel(q,s*.138,-.004,0,.013,.083,.022,ink);
    dot(q,[s*.107,-.11,.05],[.061,.061,.009],ink,16,5);
    dot(q,[s*.107,-.11,.058],[.026,.026,.006],0x30333a,12,5);
    for(let j=-2;j<=2;j++)panel(q,s*.107,-.111+.015*j,.063,.106,.002,.002,0x6f7272);
  }
  panel(q,0,.036,0,.287,.015,.024,ink);
  panel(q,0,-.105,.054,.088,.071,.01,0x181a20);
  panel(q,0,-.107,.061,.071,.032,.005,0x9d9281);
  for(const s of sides)dot(q,[s*.024,-.107,.065],[.01,.01,.003],ink,8,4);
  panel(q,0,-.035,.05,.283,.016,.009,0xaaa595);
  for(let j=0;j<7;j++)panel(q,.026*j-.092,-.006,.014,.021,.016,.016,j===0?red:0xa79e82);
  wire(g,[[.118,1.567,.05],[.133,1.312,.193],[.148,1.1,.187],[.168,.736,.201],[.279,.662,.087]],.0037,ink,18);
}
export function buildReformPeople(){
  const group=new T.Group();group.name='ReformPeople';
  for(const [sty,fn] of [[photo,photographer],[flower,flowerLady],[tourist,sightseeing],[denim,walkman]]){
    const g=part(group,sty.name);head(g,sty);outfit(g,sty);fn(g);
  }
  return group;
}
