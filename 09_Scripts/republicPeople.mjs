/**
 * 湖滨 · An outing in 1930s Hangzhou. Three fictional adults.
 * +Z faces the viewer. Each part stands on the XZ plane at its own origin.
 * Reuse our transverse profiles and sleeve technique, with new tailoring.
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



const man={skin:0xdc966d,robe:0x667b91,rim:0x405466},student={skin:0xedae83,robe:0x87c6e1,rim:0x274c6f},
lady={skin:0xf0b48b,robe:0xcb5249,rim:0x852f36};
function head(g,sty){
  const q=new T.Group();g.add(q);
  const girl=sty!==man;
  q.position.set(0,sty===student?1.373:girl?1.416:1.46,.021);
  q.rotation.y=sty===student?.12:girl?-.18:.26;
  q.rotation.x=sty===student?.042:girl?-.021:-.013;
  const c=sty.skin;
  limb(q,v(0,-.143,-.019),v(0,.081,-.014),.059,.051,c,10);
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
    if(sty===lady)dot(q,[s*.091,.051,.008],[.007,.017,.007],0xf5d7ab,6,4);
  }
  wire(q,[[-.023,.033,.088],[0,.031,.093],[.021,.035,.088]],.0037,girl?red:0x814337,5);

  const fall=sty===student?2.01:girl?1.88:1.707;
  cloth(q,24,8,(u,t)=>{
    const a=tau*(u-.5),phi=mix(fall-(fall-1.088)*cos(a)+.064*cos(4*a),.01,t);
    return v(.104*sin(phi)*sin(a),.127+.129*cos(phi),-.015+.131*sin(phi)*cos(a));
  },(u,t)=>shade(ink,.85+.16*cos(7*tau*u+t)));
  if(sty===student){
    // Cropped bob. Keep the front open to the jaw and taper the lower lip of hair.
    cloth(q,24,6,(u,t)=>{
      const a=mix(.846-.059*sin(t*PI),tau-.846+.059*sin(t*PI),u),
        rad=.98+.061*sin(t*PI)-.126*t**5;
      return v(.113*rad*sin(a),.166-.189*t+.012*cos(3*a)*t,
        -.02+.122*rad*cos(a)+.005*t);
    },(u,t)=>shade(0x271e26,.81+.17*cos(tau*11*u+t)),false);
    for(let j=0;j<3;j++)wire(q,[[-.055,.217,.046],[-.011+.005*j,.185+.013*j,.094],[.055,.161+.012*j,.08],[.094,.144,.021]],.015,ink,7);
    limb(q,v(-.077,.168,.08),v(-.108,.139,.024),.007,.007,cream);
  }else if(sty===lady){
    // Finger waves, low rolled bun, pearl stud earrings.
    dot(q,[0,.085,-.122],[.083,.066,.058],ink,13,7);
    for(const s of sides)for(let j=0;j<2;j++){
      wire(q,[[.019,.21+.011*j,.061],[.066*s,.199+.005*j,.08],
        [.097*s,.143+.016*j,.038],[.092*s,.116,-.015],[.074*s,.121,-.094],[.029*s,.083,-.141]],.019-j*.003,j?0x35212a:ink,12);
    }
    wire(q,[[.038,.22,.058],[-.019,.172,.092],[-.071,.173,.081],[-.092,.121,.035]],.019,0x302026,8);
    for(let j=0;j<3;j++)dot(q,[.088+j*.009,.165-.01*j,.062-j*.012],[.009,.009,.009],cream,6,4);
  }else{
    // Side part and swept forelock.
    for(let j=0;j<3;j++)wire(q,[[-.063,.178,.065],[-.029,.201+.014*j,.075],
      [.041,.186+.013*j,.089-.009*j],[.089,.179,.034],[.092,.129,-.025]],
      .013,j===1?0x34252a:ink,7);
    for(const s of sides)dot(q,[s*.092,.124,.024],[.009,.031,.013],ink);
  }
}
function sleeve(g,sty,s,wrist){
  const slim=sty!==man, bare=sty===lady, book=sty===student;
  const shoulder=v(s*(slim?.14:.178),1.301,.005);
  const elbow=v(s*(book?.201:slim?.193:.236),book?1.023:bare&&s<0?1.046:1.002,book?.074:.037);
  const path=new T.CatmullRomCurve3([shoulder.clone().add(v(-s*.031,.034,0)),shoulder,
    shoulder.clone().lerp(elbow,.5),elbow,elbow.clone().lerp(wrist,.52),wrist]);
  const frames=path.computeFrenetFrames(15,false);
  const profile=bare?[.017,.058,.055,.054,.043,.032]:book?[.018,.064,.074,.081,.096,.04]:[.023,.077,.071,.068,.073,.061];
  const end=bare?9:book?12:15,front=frames.tangents[end];
  function outer(u,t){
    const k=Math.round(t*end),p=path.getPointAt(k/15),a=tau*u,f=k/3,i=min(4,Math.floor(f));
    const r=mix(profile[i],profile[i+1],f-i)+.0035*sin(5*a+11*t);
    const d=frames.normals[k].clone().multiplyScalar(cos(a)).addScaledVector(frames.binormals[k],sin(a));
    d.y*=1+max(0,-d.y)*sin(PI*t)*(book?.43:.12);
    return p.addScaledVector(d,r);
  }
  cloth(g,14,end,outer,(u,t)=>shade(t>.94?sty.rim:sty.robe,.91+.09*sin(5*tau*u+11*t)));
  cloth(g,14,2,(u,t)=>outer(u,1).lerp(path.getPointAt(end/15),t).addScaledVector(front,.004-.013*t),
    (u,t)=>t===0&&!slim?cream:shade(sty.rim,.6));
  if(slim){
    const p=path.getPointAt((end-.25)/15);
    const fore=p.clone().lerp(wrist,.32);
    limb(g,p,fore,.039,.042,sty.skin,10);
    limb(g,fore,wrist,.042,.031,sty.skin,10);
  }
  dot(g,[...wrist],[.033,.033,.035],sty.skin,7,4);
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
function lower(g,sty){
  for(const s of sides){
    const x=s*(sty===man?.103:.073),z=s*(sty===student?.067:.048);
    footwear(g,x,z,sty===lady?0x6d2a2a:ink);
    if(sty===man){
      const pants=[[.056,x,z,.072,.088,.004],[.096,x,z,.082,.085,.005],
        [.154,x,z,.076,.083,.004],[.418,x,z,.082,.081,.006],[.486,x,z+.016,.077,.082,.006],
        [.557,x,z+.012,.086,.092,.005],[.717,x*.82,z*.7,.091,.095,.004],
        [.861,x*.69,z*.28,.094,.099,.004]];
      loft(g,pants,(u,t)=>shade(0x4c5f72,.9+.11*cos(6*tau*u+2*t)),16,14);
    }else{
      const leg=[[.061,x,z,.042,.044],[.143,x,z,.037,.038],
        [.277,x,z-.01,.052,.055],[.366,x,z,.06,.057],[.472,x,z+.01,.051,.056],
        [.624,x,z+.011,.061,.061]];
      loft(g,leg,sty.skin,12,9);
      if(sty===student){
        loft(g,[[.072,x,z,.044,.045],[.15,x,z,.04,.041],[.227,x,z-.007,.051,.05],
          [.237,x,z-.007,.052,.051]],cream,12);
      }
    }
  }
}
function zhongshan(g,seated=false){
  const rows=[[.761,0,0,.216,.163,.004],[.793,0,0,.211,.159,.003],
    [.94,0,0,.176,.134,.006],[1.028,0,0,.164,.128,.005],
    [1.132,0,.002,.184,.139,.004],[1.224,0,0,.193,.126,.003],
    [1.304,0,.002,.209,.113,.003],[1.349,0,0,.163,.089,.001],[1.381,0,0,.067,.06,0]];
  loft(g,rows,(u,t)=>shade(man.robe,.83+.138*t+.089*cos(7*u*tau)),28,18);
  const at=(a,t,pad=.008)=>cut(rows,a,t,pad);
  cloth(g,2,18,(u,t)=>at(-.107+.137*u,t),0x5c7489,false);
  for(const t of [.184,.343,.504,.663,.886]){
    dot(g,[...at(0,t,.013)],[.011,.011,.006],0x232932,7,4);
  }
  // Four patch pockets, scalloped flaps with separate buttons.
  for(const s of sides)for(const upper of [true,false]){
    const low=upper?.484:.097,h=upper?.16:.147,a=upper?.619:.57,w=upper?.634:.703;
    const patch=(u,t,p=.014)=>at(s*(a+w*(u-.5)),low+h*t,p);
    cloth(g,7,5,(u,t)=>patch(u,t),(u,t)=>shade(0x688194,.86+.12*cos(tau*u)),false);
    cloth(g,8,2,(u,t)=>patch(u,.696+.111*cos(tau*u)+.301*t,.02),0x8397a7,false);
    dot(g,[...patch(.5,.773,.026)],[.01,.009,.006],0x28303b,6,4);
  }
  loft(g,[[1.341,0,.006,.1,.097],[1.362,0,.005,.097,.09],
    [1.412,0,.005,.079,.075],[1.415,0,.005,.059,.056]],(u,t)=>t<.72?0x526579:cream,18);
  for(const s of sides){
    cloth(g,6,2,(u,t)=>{
      const a=s*(.067+u*1.34+t*.28*(1-u));
      return v(.104*sin(a),1.403-(.078-.016*u)*t,.009+.098*cos(a));
    },0x738a99,false);
    if(seated){
      const wrist=v(s*.125,.97,.257);
      sleeve(g,man,s,wrist);hand(g,man,[s*.108,.95,.343],wrist);
      const x=.104*s,trousers=0x273245;
      limb(g,v(x,.834,0),v(x,.81,.356),.102,.09,trousers,12);
      dot(g,[x,.807,.354],[.093,.091,.101],trousers);
      limb(g,v(x,.821,.354),v(x,.494,.381),.09,.077,trousers,12);
      dot(g,[x,.461,.418],[.086,.053,.157],ink,12,7);
      continue
    }
    const w=v(s*.246,.774,.041-.037*s);
    sleeve(g,man,s,w);hand(g,man,[s*.218,.707,.055-.051*s],w);
    for(let j=0;j<3;j++)dot(g,[s*.308,.808+.022*j,.041-.037*s],[.005,.008,.008],ink,6,4);
  }
}
function blueUniform(g){
  // Knife pleats are individual ridges around the dark skirt.
  const skirt=[[.407,0,0,.264,.227],[.422,0,0,.263,.225],[.555,0,0,.227,.207],
    [.754,0,0,.192,.175],[.954,0,0,.135,.113]];
  cloth(g,64,9,(u,t)=>{
    const a=tau*u;
    return cut(skirt,a,t,(1-.76*t)*(.009*cos(32*a)+.004*cos(6*a)));
  },(u,t)=>shade(0x293552,.76+.311*cos(tau*u*32)+.08*t));
  const rows=[[.799,0,.001,.219,.195,.005],[.882,0,.002,.197,.173,.006],
    [.981,0,.003,.155,.133,.004],[1.11,0,.002,.151,.131,.005],
    [1.226,0,0,.158,.129,.004],[1.306,0,.002,.157,.103,.002],
    [1.344,0,.003,.102,.081,.001],[1.359,0,.003,.068,.062,0]];
  loft(g,rows,(u,t)=>shade(student.robe,.82+.18*t+.11*cos(7*tau*u)),28,16);
  cloth(g,28,1,(u,t)=>cut(rows,(u-.5)*tau,.011+t*.012,.006),student.rim);
  edging(g,rows,student);
  const books=new T.Group();g.add(books);
  books.position.set(.008,1.111,.186);books.rotation.z=-.188;
  books.rotation.x=-.126;
  for(const [x,y,z,c] of [[-.013,0,0,0x9a5535],[.012,-.008,.031,0x42594d]]){
    box(books,v(x,y,z),.171,.229,.024,cream);
    for(const s of sides)box(books,v(x,y,z+s*.014),.179,.235,.004,c);
    box(books,v(x-.088,y,z),.008,.235,.029,c);
  }
  box(books,v(.047,.036,.05),.049,.069,.003,0xe1cba4);
  for(const s of sides){
    const wrist=v(s*.131,s<0?1.107:.993,.211);
    sleeve(g,student,s,wrist);hand(g,student,[s*.057,wrist.y+.018,.247],wrist);
  }
}
function edging(g,rows,sty){
  const top=sty===student?1.366:1.403;
  loft(g,[[top-.068,0,.002,.094,.096],[top-.036,0,.003,.081,.083],
    [top-.007,0,.003,.075,.073],[top,0,.002,.058,.058]],(u,t)=>t>.78?sty.rim:sty.robe,18,6);
  const edge=(u,t,pad=.01)=>cut(rows,-1.155*(1-t**4)+u*.061,t*.91+.033,pad);
  cloth(g,2,21,(u,t)=>edge(u,t),sty.rim,false);
  for(const t of [.744,.82,.903,.98]){
    const ps=[-1.81,0,1.78].map(u=>[...edge(u,t,.014)]);
    wire(g,ps,.004,sty.rim,4);
    dot(g,ps[1],[.008,.008,.007],sty===student?ink:cream,6,4);
  }
}
function qipao(g){
  const rows=[[.166,0,0,.197,.164,.005],[.258,0,0,.193,.163,.005],
    [.464,0,0,.167,.158,.003],[.657,0,0,.175,.154,.003],
    [.834,0,0,.175,.139,.002],[.956,0,0,.134,.114,.004],
    [1.057,0,0,.129,.109,.003],[1.182,0,.002,.147,.127,.003],
    [1.24,0,.003,.152,.12,.002],[1.307,0,0,.161,.105,.002],
    [1.349,0,.002,.117,.085,.001],[1.378,0,0,.069,.064,.001]];
  const panel=(s,u,t,pad=0)=>{
    const end=.5*PI-.103*max(0,1-t/.233);
    return cut(rows,PI*s+mix(-end,end,u),t,pad);
  };
  for(let s=0;s<2;s++){
    cloth(g,20,22,(u,t)=>panel(s,u,t),(u,t)=>shade(lady.robe,.86+.11*cos(4*tau*u+3*t)),false);
    for(const j of [0,1]){
      cloth(g,1,8,(u,t)=>panel(s,abs(j-u*.018),t*.238,.004),cream,false);
    }
    cloth(g,20,1,(u,t)=>panel(s,u,.011*t,.006),cream,false);
  }
  edging(g,rows,lady);
  for(let j=0;j<23;j++){
    const a=j*2.4+.23,t=.051+.711*(j/22);
    const at=(x,y)=>cut(rows,a+x,t+y,.006);
    cloth(g,12,2,(u,f)=>{
      const r=f*(.72+.264*cos(6*u*tau));
      return at(.178*r*cos(tau*u),.016*r*sin(tau*u));
    },j%3?0xffc5ab:0xf0b774);
    dot(g,[...at(0,0)],[.007,.008,.007],gold,5,3);
    cloth(g,4,1,(u,y)=>at(.105+.164*u,.029*u+.01*sin(PI*u)*(2*y-1)),0x53685b,false);
  }
  const base=v(-.188,1.009,.218),top=v(-.202,1.958,-.044);
  const axis=top.clone().sub(base).normalize();
  limb(g,base,top,.009,.009,0x3b3437,8);
  wire(g,[[-.134,1.026,.223],[-.168,.978,.223],[...base],[-.19,1.108,.192]],.013,0x743d2f,9);
  const canopy=new T.Group();g.add(canopy);
  canopy.position.copy(top);canopy.quaternion.setFromUnitVectors(v(0,1,0),axis);
  const fan=(u,t,offset=0)=>{
    const a=u*tau,b=(8*u)%1,r=.55*t*(1-.056*sin(PI*b));
    return v(r*sin(a),offset-.096*t-.153*t*t+.037*t*sin(PI*b),r*cos(a));
  };
  cloth(canopy,48,7,(u,t)=>fan(u,t),(u,t)=>shade(0xffe5c3,.955+.051*cos(tau*8*u)));
  cloth(canopy,48,1,(u,t)=>fan(u,.893+.024*t,.003),0xc76458);
  cloth(canopy,96,1,(u,t)=>fan(u,1,-t*(.022+.022*sin(PI*24*u)**2)),cream);
  for(let i=0;i<8;i++){
    const a=i/8;
    wire(canopy,Array.from({length:8},(_,j)=>[...fan(a,j/7,-.003)]),.0038,0x633b35,8);
    limb(canopy,v(0,-.304,0),fan(a,.61,-.002),.0034,.0034,brown,5);
    dot(canopy,[...fan(a,1,-.012)],[.008,.018,.008],0xaa443b,6,4);
  }
  limb(canopy,v(0,-.002,0),v(0,.063,0),.014,.009,brown,7);
  dot(canopy,[0,.062,0],[.009,.013,.009],0x453835,6,4);
  const wrist=v(-.204,1.109,.151);
  sleeve(g,lady,-1,wrist);hand(g,lady,[...base.clone().lerp(top,.176)],wrist);
  const right=v(.19,.865,.108);sleeve(g,lady,1,right);hand(g,lady,[.166,.801,.143],right);
  const bag=new T.Group();g.add(bag);bag.position.set(.174,.807,.145);
  wire(bag,[[-.058,-.084,0],[-.04,-.012,0],[0,0,0],[.044,-.013,0],[.058,-.084,0]],.008,brown,10);
  loft(bag,[[-.209,0,0,.021,.022],[-.196,0,0,.104,.046],
    [-.134,0,0,.106,.044],[-.086,0,0,.086,.018],[-.083,0,0,.006,.006]],0x713630,14);
  limb(bag,v(-.09,-.084,0),v(.09,-.084,0),.007,.007,gold);
  dot(bag,[0,-.075,0],[.011,.011,.011],gold);
}
export function buildRepublicPeople(){
  const root=new T.Group();root.name='RepublicPeople';
  for(const [name,sty] of [['ZhongshanMan',man],['BlueStudent',student],['QipaoLady',lady]]){
    const g=part(root,name);
    head(g,sty);lower(g,sty);
    if(sty===man)zhongshan(g);else if(sty===student)blueUniform(g);else qipao(g);
  }
  const seated=part(root,'TeaPassenger');
  zhongshan(seated,true);head(seated,man);
  return root;
}
