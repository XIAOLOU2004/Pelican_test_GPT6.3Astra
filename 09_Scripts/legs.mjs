import * as T from '../vendor/three.module.js';
import { legFit as fit } from '../06_Scenes/legs.js';
import { part, v, tau } from './shapes.mjs';

const {sin,cos,pow,abs,sign}=Math;
const color=c=>new T.Color(c), shape=(t,k)=>sign(t)*pow(abs(t),k);
const material=(roughness,metalness=0)=>new T.MeshStandardMaterial({vertexColors:true,roughness,metalness});
const silk=material(.78),kid=material(.51), cotton=material(.87);
const red=0xad351e, maroon=0x6d1d17, scarlet=0xce5023, ochre=0xf5bb55;
const ink=0x10242c, teal=0x1e4450, shadow=0x11171f;
const stitch=(g,p,r,c,n=20,closed=false)=>{
  const curve=new T.CatmullRomCurve3(p.map(([x,y,z])=>v(x,y,z)),closed);
  const geo=new T.TubeGeometry(curve,n,r,5,closed);
  const m=new T.MeshStandardMaterial({color:c,roughness:.48,metalness:.34});
  g.add(new T.Mesh(geo,m));
};
function loft(g,levels,n,fn,mat,rev=false){
  const P=[],C=[],I=[];
  for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
    const [p,c]=fn(j,i*tau/n);
    P.push(...p);C.push(...(c.isColor?c:color(c)).toArray());
    if(j===levels-1)continue;
    const a=j*n+i,b=j*n+(i+1)%n;
    I.push(...(rev?[a,a+n,b,b,a+n,b+n]:[a,b,a+n,b,b+n,a+n]));
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3));
  geo.setIndex(I);geo.computeVertexNormals();g.add(new T.Mesh(geo,mat));
}

// Curved seam lines and gathered folds are part of the surface. The runtime
// bends this complete trouser continuously through the knee with no part gap.
function breeches(g,s){
  // distance from hip, outer depth, width, centre offset, seam tilt, fabric
  const rows=[
    [-.10,.008,.008,0,0,maroon],[-.089,.078,.058,0,0,red],
    [-.057,.114,.095,.003,0,red],[0,.139,.118,.006,0,red],
    [.092,.15,.124,.008,.006,red],[.18,.146,.118,.012,.01,red],
    [.246,.143,.115,.017,.016,red],[.30,.141,.117,.018,.019,red],
    [.366,.131,.111,.019,.015,red],[.413,.126,.11,.021,.015,red],
    [.452,.124,.107,.022,.015,red],[.49,.124,.104,.025,.008,red],
    [.521,.12,.103,.026,.006,red],[.558,.117,.104,.026,.012,red],
    [.591,.114,.101,.025,.016,red],[.62,.112,.097,.02,.013,red],
    [.641,.101,.089,.017,.018,maroon],[.652,.108,.095,.016,.016,red],
    [.673,.11,.095,.013,.012,scarlet],[.693,.096,.089,.011,.007,red],
    [.706,.078,.075,.008,.004,maroon],[.711,.064,.068,.002,.003,maroon],
    [.719,.058,.059,0,.001,maroon],[.733,.054,.055,0,0,maroon]
  ];
  function profile(i,u){
    const [d,x,z,ox,t,c]=rows[i], a=u+.18*sin(4*d)+s*.14;
    const crease=.044*cos(8*a+d*2)+.021*cos(13*a+5*d)+.012*sin(5*a-d*7);
    const gather=1+Math.max(0,d-.58)*9;
    const k=1+crease*gather;
    const pos=[x*cos(u)*k+ox,-d-t*(cos(u+.5)+.33*sin(3*a)),z*sin(u)*k];
    return [pos,color(c).multiplyScalar(.93+crease*2.8)];
  }
  loft(g,rows.length,32,profile,silk);
  for(const bias of [-.10,-.035]){
    const line=[];
    for(let i=2;i<21;i++){
      const u=s*(Math.PI/2+bias+.16*sin(rows[i][0]*5.5)),p=profile(i,u)[0];
      p[2]+=.001*s; line.push(p);
    }
    stitch(g,line,bias<-.05?.0021:.003,bias<-.05?maroon:ochre,34);
  }
  const band=[[.707,.062,maroon],[.71,.071,maroon],[.717,.071,maroon],[.735,.068,red],[.751,.065,maroon],[.755,.055,maroon]];
  loft(g,band.length,24,(j,u)=>{
    const [d,r,c]=band[j];return [[r*cos(u),-d-.005*sin(u),r*sin(u)],c];
  },silk);
  for(const [d,r] of [[.717,.071],[.744,.066]]){
    stitch(g,Array.from({length:16},(_,i)=>[r*cos(i*tau/16),-d-.005*sin(i*tau/16),r*sin(i*tau/16)]),.0033,ochre,24,true);
  }
}

function puttee(g,s){
  // The instep sleeve is anchored at the ankle. The wrapped linen tucks
  // inside the gathered hem of the red silk trousers.
  const wraps=[[.364,.048],[.333,.055],[.304,.057],[.301,.059],[.272,.057],
    [.27,.053],[.268,.058],[.239,.055],[.237,.051],[.235,.056],[.206,.052],
    [.203,.049],[.201,.054],[.172,.052],[.169,.048],[.167,.052],[.133,.049],[.102,.046]];
  loft(g,wraps.length,22,(j,u)=>{
    const [h,r]=wraps[j],t=.008*sin(u+.6)+.0023*sin(u*3+.5);
    return [[r*cos(u),h+t,r*sin(u)],j>4&&j%3===2?0xc59b6b:0xffe5b8];
  },cotton);
  const collar=[
    [.149,.052,ink],[.147,.059,maroon],[.133,.058,red],[.116,.06,maroon],
    [.112,.055,teal],[.09,.056,ink],[.071,.06,teal],[.058,.059,ink],
    [.049,.06,teal],[.018,.062,ink],[-.012,.062,ink],[-.033,.057,ink],[-.055,.032,ink]
  ];
  loft(g,collar.length,24,(j,u)=>{
    const [h,r,c]=collar[j];
    return [[r*cos(u),h+.007*cos(u),.97*r*sin(u)],c];
  },kid);
  for(const [h,r] of [[.144,.059],[.119,.06]]){
    stitch(g,Array.from({length:16},(_,i)=>[r*cos(i*tau/16),h+.007*cos(i*tau/16),.97*r*sin(i*tau/16)]),.0028,ochre,24,true);
  }
  for(const phase of [-1,1]){
    const line=[];
    for(let i=0;i<=16;i++){
      const u=i*tau/16;
      line.push([.056*cos(u),.235+phase*.039*cos(u-.3),.056*sin(u)]);
    }
    stitch(g,line,.0044,0xab612b,25,true);
  }
  const medallion=new T.Mesh(new T.OctahedronGeometry(.013,0),new T.MeshStandardMaterial({color:ochre,metalness:.34,roughness:.48}));
  medallion.position.set(-.017*s,.236,.056*s);medallion.scale.set(1,1.25,.45);g.add(medallion);
}

function foot(g,s){
  // Shallow three-lobed toe above a flat contact patch. The shoe is broadest
  // forward of the pedal and curves up toward the gold-edged toe box.
  const rows=[
    [-.145,.004,.005,.061],[-.139,.031,.034,.070],[-.125,.047,.053,.084],
    [-.105,.055,.065,.095],[-.072,.062,.071,.101],[-.044,.064,.07,.098],
    [-.015,.066,.055,.084],[.011,.068,.042,.071],[.042,.073,.034,.063],
    [.078,.079,.03,.059],[.106,.083,.031,.062],[.133,.084,.03,.064],
    [.161,.08,.028,.068],[.18,.07,.022,.073],[.191,.054,.014,.078],
    [.196,.027,.009,.08],[.198,.005,.003,.081]
  ];
  function point(j,u){
    const [x,w,r,y]=rows[j],a=shape(sin(u),.73);
    const curl=Math.max(0,(x-.106)/.092);
    return [x+curl*.007*cos(2.4*Math.PI*a),y+r*shape(cos(u),.78)+.007*curl*cos(2.4*Math.PI*a),w*a];
  }
  loft(g,rows.length,32,(j,u)=>{
    const c=color(j===12||j===13?0x255260:ink);
    return [point(j,u),c.multiplyScalar(1+.22*cos(u))];
  },kid);
  const sole=[
    [-.145,.003,.004,.032],[-.138,.035,.014,.023],[-.121,.053,.017,.018],
    [-.092,.063,.018,.018],[-.035,.067,.018,.018],[.021,.072,.018,.018],
    [.07,.081,.018,.018],[.105,.083,.018,.019],[.137,.085,.017,.024],
    [.162,.079,.015,.033],[.181,.069,.014,.044],[.194,.052,.013,.058],
    [.2,.024,.007,.07],[.202,.004,.002,.076]
  ];
  loft(g,sole.length,22,(j,u)=>{
    const [x,w,r,y]=sole[j];
    return [[x,y+r*shape(cos(u),.36),w*shape(sin(u),.49)],cos(u)>.65?maroon:shadow];
  },kid);
  for(const side of [-1,1]){
    stitch(g,sole.slice(1,-1).map(([x,w,r,y])=>[x,y+r*.45,side*w]),.003,0xd9933b,22);
    const braid=[];
    for(let j=1;j<rows.length-1;j++){
      const p=point(j,side*(1.22+.15*sin(j*.52)));
      p[2]+=side*.001;
      braid.push(p);
    }
    stitch(g,braid,.004,0xb4381b,30);
    stitch(g,braid.map(([x,y,z])=>[x,y+.003,z]),.0019,ochre,30);
  }
  for(const turn of [-1,0,1]){
    const crest=[];
    for(let j=9;j<=14;j++){
      const [x,y,z]=point(j,turn*(.27+.085*(j-9)));crest.push([x,y+.002,z]);
    }
    stitch(g,crest,.0026,ochre,10);
  }
  stitch(g,Array.from({length:15},(_,i)=>{
    const p=point(9,(i-7)*.186);p[1]+=.002;return p;
  }),.0045,red,20);
}

export function buildLegs(){
  const root=new T.Group();root.name='TangRidingBreeches';
  for(const s of [1,-1]){
    const label=s===1?'R':'L';
    const thigh=part(root,'Breeches'+label), shin=part(root,'Puttee'+label), shoe=part(root,'Boot'+label);
    thigh.position.set(fit.hx,fit.hy,s*fit.z);
    shin.position.set(fit.hx,fit.hy-fit.l1-fit.l2,s*fit.z);
    shoe.position.copy(shin.position).sub(v(fit.ax,fit.ay,0));
    breeches(thigh,s);puttee(shin,s);foot(shoe,s);
  }
  return root;
}
