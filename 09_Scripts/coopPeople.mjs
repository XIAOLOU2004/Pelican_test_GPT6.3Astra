/**
 * 秋收 · Four fictional lakeside workers, metres. Each stands at the origin
 * facing +Z. Add a local X rotation to either hip for the pull / harvest.
 * Uses the earlier custom loft, face and clothing surfaces.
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




const fisher={skin:0xc67a52,shirt:0x365985,trim:0x224067,pants:0x424955,hip:.873};
const carrier={skin:0xc58050,shirt:0xafa68d,trim:0x656961,pants:0x454c55,hip:.86};
const farmer={skin:0xd99164,hip:.804};
const dye={
  RiceHarvester:[0x567967,0x294940,0x333d50,0xb64f3e],
  BlueHarvester:[0x385687,0x233658,0x434757,0xe9ca91],
  FlaxHarvester:[0xab926c,0x716148,0x404857,0x4c628b]
};
const helper={skin:0xe3a474,shirt:0x7094a2,trim:0x364b63,pants:0x454960,hip:.818};
function head(g,sty){
  const q=new T.Group();g.add(q);
  const girl=sty===farmer||sty===helper;
  q.position.set(0,sty.hip+.566,.021);
  q.rotation.y=sty===helper?.27:sty===carrier?-.08:0;
  q.rotation.x=sty===farmer?-.183:sty===fisher?.239:.03;
  const c=sty.skin;
  limb(q,v(0,-.143,-.019),v(0,.081,-.014),.059,.051,c,10);
  const skull=[[0,0,.053,.019,.019],[.015,0,.041,.047,.047],[.048,0,.021,.075,.071],
    [.08,0,.008,.087,.094],[.113,0,.004,.089,.098],[.152,0,.0,.091,.101],
    [.188,0,-.01,.081,.097],[.215,0,-.014,.059,.066],[.227,0,-.012,.006,.01]];
  cloth(q,18,10,(u,t)=>{
    const a=tau*(u-.5),p=cut(skull,a,t);
    // Nasal bridge, cheek and chin are part of the underlying face surface.
    p.z+=Math.exp(-38*a*a)*.029*Math.exp(-(((t-.35)/.124)**2));
    return p;
  },(u,t)=>shade(c,.76+.20*sin(t*PI)+.056*cos(8*PI*u)));
  for(const s of sides){
    dot(q,[s*.088,.085,.002],[.013,.023,.016],c);
    dot(q,[s*.037,.096,.096],[.0125,.0054,.004],ink).rotation.y=s*.29;
    wire(q,[[s*.018,.115,.104],[s*.042,.12,.097],[s*.06,.115,.081]],.0036,ink,4);
  }
  wire(q,[[-.023,.033,.088],[0,.031,.093],[.021,.035,.088]],.0037,girl?red:0x814337,5);

  const fall=girl?1.83:1.71;
  cloth(q,16,6,(u,t)=>{
    const a=tau*(u-.5),phi=mix(fall-(fall-1.088)*cos(a)+.064*cos(4*a),.01,t);
    return v(.104*sin(phi)*sin(a),.127+.129*cos(phi),-.015+.131*sin(phi)*cos(a));
  },(u,t)=>shade(ink,.85+.16*cos(7*tau*u+t)));
  if(sty===fisher){
    const cap=[[.153,0,-.008,.111,.128],[.187,0,-.013,.117,.136],
      [.244,0,-.021,.114,.121],[.261,0,-.014,.078,.088],[.263,0,-.014,.001,.002]];
    loft(q,cap,(u,t)=>shade(t<.3?fisher.trim:fisher.shirt,.88+.143*cos(6*u*tau)),20,6);
    cloth(q,16,3,(u,t)=>{
      const a=(u-.5)*2.06;
      return v(.112*sin(a),.163-.037*cos(a)*t-.012*sin(a)**2,
        -.007+(.121+.074*t*cos(a))*cos(a));
    },(u,t)=>t>.71?fisher.trim:0x335476,false);
    for(const s of sides)wire(q,[[.01*s,.045,.089],[.021*s,.046,.089],[.035*s,.038,.079]],.004,0x553122,4);
  }else if(sty===carrier){
    // Conical woven bamboo hat with a narrow bound brim.
    const hat=[[.155,0,-.022,.262,.269],[.167,0,-.022,.268,.273],
      [.217,0,-.022,.181,.188],[.269,0,-.022,.098,.102],
      [.309,0,-.022,.021,.022],[.315,0,-.022,.006,.006]];
    loft(q,hat,(u,t)=>shade(t<.22?0x8b5a32:0xc99652,.83+.133*cos(t*7*tau)+.11*cos(u*tau*13)),26,12);
    for(const t of [.32,.46,.58])cloth(q,26,1,(u,f)=>cut(hat,tau*(u-.5),t+.016*f,.004),0x866536);
    for(const s of sides)wire(q,[[s*.109,.241,.007],[s*.086,.061,.041],[0,-.018,.037]],.004,0x70492e,5);
  }else{
    dot(q,[0,.109,-.112],[.075,.071,.068],ink,10,6);
    if(sty===farmer){
      // Tied kerchief conceals the bun under a loose triangular tail.
      cloth(q,22,7,(u,t)=>{
        const a=tau*(u-.5),phi=mix(2.014-.781*cos(a),.001,t);
        return v(.114*sin(phi)*sin(a),.137+.128*cos(phi),-.046+.148*sin(phi)*cos(a));
      },(u,t)=>shade(t<.144?0xf3d7b6:farmer.kerchief,.883+.095*sin(u*tau*9+t)));
      cloth(q,6,6,(u,t)=>v((u-.5)*(.197-.135*t),.157-.227*t,-.146-.069*t+.013*cos(tau*u*2)),farmer.kerchief,false);
      dot(q,[0,.073,-.169],[.039,.031,.033],red);
    }else{
      for(const s of sides){
        wire(q,[[0,.216,.051],[s*.061,.174,.076],[s*.087,.117,.036],[s*.092,.084,-.049]],.015,ink,7);
        for(let j=0;j<2;j++)wire(q,Array.from({length:15},(_,i)=>{
          const t=i/14;return [s*(.067+.05*t)+.006*sin(i*1.7+j*PI),.116-.286*t,-.094+.14*t+.006*cos(i*1.7+j*PI)];
        }),.013,j?0x241a24:0x37242a,16);
        dot(q,[s*.116,-.144,.031],[.026,.013,.023],red,6,4);
      }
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
function trousers(g,sty){
  const h=sty.hip, field=sty===farmer, slim=field||sty===helper;
  for(const s of sides){
    const x=s*(field?.156:sty===fisher?.134:sty===carrier?.099:.087);
    const z=s*(sty===carrier?.149:sty===helper?.054:.098);
    const dy=field?.069:0;
    footwear(g,x,z,ink);
    const hp=field||sty===fisher;
    if(hp)loft(g,[[.069,x,z,.043,.048],[.128,x,z,.036,.038],
      [.24,x,z-.006,.052,.058],[.335,x*.989,z+.009,.053,.057]],sty.skin,11);
    const pants=[[hp?.272:.063,x,z,.074,.076,.004],[hp?.305:.114,x,z,.08,.081,.005],
      [hp?.351:.246,x*.98,z+.013,.078,.083,.005],
      [.426,x*.935,z*.91+dy,.078,.083,.005],[.507,x*.925,z*.81+dy,.082,.085,.006],
      [.68,x*.69,z*.32,.078,.094,.004],[h+.025,x*.539,0,.084,.092,.004]];
    loft(g,pants,(u,t)=>shade(hp&&t<.209?0x89908d:sty.pants,.87+.113*sin(5*tau*u+4*t)),14,12);
  }
  loft(g,[[h-.124,0,0,slim?.142:.147,.109],
    [h-.073,0,0,slim?.167:.172,.129],[h+.013,0,0,.157,.12],[h+.061,0,0,.13,.1]],sty.pants,16);
}
function jacket(g,sty){
  const h=sty.hip,slim=sty===farmer||sty===helper;
  const rows=[[h-.089,0,0,.205,.173,.006],[h-.035,0,0,.199,.161,.005],
    [h+.072,0,0,slim?.147:.164,.126,.007],[h+.185,0,0,slim?.143:.17,.122,.005],
    [h+.289,0,.003,slim?.153:.183,.137,.005],[h+.367,0,.003,slim?.164:.191,.127,.004],
    [h+.436,0,0,slim?.172:.2,.1,.004],[h+.466,0,.002,slim?.14:.153,.083,.002],
    [h+.496,0,.007,.07,.061,0]];
  loft(g,rows,(u,t)=>shade(sty.shirt,.817+.157*t+.153*sin(9*tau*u+3*t)),25,15);
  const at=(u,t,p=.009)=>cut(rows,u-(sty===farmer?.76*(1-t**4):0),t,p);
  cloth(g,2,16,(u,t)=>at((u-.5)*.153,t),sty.trim,false);
  for(let j=0;j<5;j++){
    const t=.16+j*.166;
    if(slim)wire(g,[-.11,0,.11].map(u=>[...at(u,t,.014)]),.004,sty.trim,4);
    dot(g,[...at(0,t,.014)],[.009,.009,.006],slim?cream:ink,6,4);
  }
  loft(g,[[h+.419,0,.004,.101,.096],[h+.461,0,.005,.092,.089],
    [h+.493,0,.011,.081,.073],[h+.509,0,.012,.051,.052]],(u,t)=>t>.67?cream:sty.trim,16);
  if(sty!==farmer)for(const s of sides){
    cloth(g,6,2,(u,t)=>v(s*(.018+.078*u+.026*t),h+.486-(.094-.025*u)*t,
      .104-.066*u*u+.032*t),sty.shirt,false);
    if(sty===helper||!slim){
      const pocket=(u,t,p)=>at(s*(.343+.596*u),.405+.179*t,p);
      cloth(g,5,5,(u,t)=>pocket(u,t,.011),shade(sty.shirt,1.083),false);
      cloth(g,5,1,(u,t)=>pocket(u,.84+.16*t,.016),sty.trim,false);
    }
  }
}
// Rolled work sleeves transition to a tapered exposed forearm.
function sleeve(g,sty,a,b,w){
  const path=new T.CatmullRomCurve3([a.clone().add(v(-Math.sign(a.x)*.03,.031,0)),a,
    a.clone().lerp(b,.47),b,b.clone().lerp(w,.178)]);
  const frames=path.computeFrenetFrames(10,false);
  const attach=path.getPointAt(1);
  cloth(g,12,10,(u,t)=>{
    const p=path.getPointAt(t),a=tau*u,f=Math.round(t*10);
    const r=.069+.007*cos(5*a-t*7)+.005*sin(t*PI)-.043*max(0,1-7*t)+.006*max(0,t*8-7);
    return p.addScaledVector(frames.normals[f],r*cos(a)).addScaledVector(frames.binormals[f],r*sin(a));
  },(u,t)=>shade(t>.85?0xabb6af:t>.79?sty.trim:sty.shirt,.863+.113*cos(5*tau*u-t*7)));
  limb(g,attach,attach.clone().lerp(b,.104),.071,.047,sty.trim,10);
  const q=b.clone().lerp(w,.415);
  limb(g,b,q,.042,.046,sty.skin,10);
  limb(g,q,w,.046,.032,sty.skin,10);
  dot(g,[...w],[.033,.033,.033],sty.skin,7,4);
}
const pullArm=(s)=>s<0?'FisherNearArm':'FisherFarArm';
const offset=s=>s<0?.32:.49;
function grip(g,s,p){
  dot(g,[...p],[.054,.054,.046],fisher.skin,10,5);
  for(let j=0;j<4;j++)dot(g,[s*.033,p.y-.016,p.z+.015*(j-1.5)],[.018,.03,.011],fisher.skin,6,4);
  dot(g,[-s*.025,p.y+.034,p.z+.014],[.023,.021,.032],fisher.skin);
}
// Arms are baked in shoulder coordinates with +Z pointing to the grip.
// Align and scale only that axis, so the palms stay on the pitching pole.
function fishing(torso){
  for(const s of sides){
    const a=v(.164*s,.438,.009),target=v(0,.99-fisher.hip,offset(s));
    const arm=part(torso,pullArm(s));arm.position.copy(a);
    arm.quaternion.setFromUnitVectors(v(0,0,1),target.clone().sub(a).normalize());
    const aligned=new T.Group();arm.add(aligned);
    aligned.quaternion.copy(arm.quaternion).invert();
    aligned.position.copy(a).negate().applyQuaternion(aligned.quaternion);
    const wrist=target.clone().add(v(.057*s,.01,-.051));
    sleeve(aligned,fisher,a,v(s*(s<0?.202:.174),s<0?.172:.241,s<0?.063:.208),wrist);
    grip(aligned,s,target);
  }
}
function carrying(g){
  const pole=t=>v(-.151+.027*t,1.333-.089*t*t,.824*t);
  for(let k=0;k<12;k++){
    const a=k/6-1,b=(k+1)/6-1;
    limb(g,pole(a),pole(b),.023,.023,k%3?0xb08047:0x9d6d37,8);
  }
  for(const s of sides){
    const q=new T.Group();g.add(q);q.position.set(-.151+.026*s,.337,.728*s);
    const cane=[[0,0,0,.001,.001],[.012,0,0,.148,.148],[.128,0,0,.181,.181],[.295,0,0,.213,.213]];
    loft(q,cane,(u,t)=>shade(0xc89553,.84+.14*sin(13*t*PI)+.139*cos(u*11*tau)),22,14);
    for(const k of [.409,.932])cloth(q,20,1,(u,t)=>cut(cane,tau*u,k+.064*t,.006),0x744122);
    for(let i=0;i<10;i++)limb(q,cut(cane,i*tau/10,.355,.004),cut(cane,i*tau/10,.979,.004),.005,.005,0x85542e,4);
    for(let i=0;i<4;i++){
      const p=cut(cane,i*tau/4,1,.002);
      limb(q,p,v(0,.926,0),.007,.007,0x694328,5);
    }
    dot(q,[0,.276,0],[.205,.061,.205],0xd6a448,13,6);
    for(let j=0;j<8;j++){
      const a=2.4*j;
      dot(q,[.126*sin(a),.299,.126*cos(a)],[.055,.03,.054],j%2?0xe1aa48:0xe3ba63,6,4);
    }
  }
  const w=v(-.207,1.278,.258);
  sleeve(g,carrier,v(-.169,1.294,0),v(-.268,1.078,.151),w);
  hand(g,carrier,[...pole(.378)],w);
  const r=v(.247,.833,.199);
  sleeve(g,carrier,v(.169,1.294,0),v(.228,1.021,.028),r);
  hand(g,carrier,[.219,.764,.253],r);
}
function sheaf(g){
  // Local rest pose bends 56 degrees about the waist. The arms lower
  // toward a small sheaf, bundled here with stalks following the hands.
  const x=.982,hip=farmer.hip;
  const local=(X,Y,Z)=>v(X,hip+(Y-hip)*cos(x)+Z*sin(x),Z*cos(x)-(Y-hip)*sin(x));
  for(const s of sides){
    const w=local(.096*s,.599+.057*s,.761+.036*s);
    sleeve(g,farmer,v(.145*s,hip+.438,0),local(.194*s,.803,.62),w);
    hand(g,farmer,[...local(.025*s,.539+.056*s,.777+.012*s)],w);
  }
  for(let j=0;j<15;j++){
    const a=j*2.4,b=sin(a)*.096,c=cos(a)*.116;
    const stalk=[local(b*.62,.222,.752+c*.58),local(b*.25,.536,.777+c*.24),
      local(.077+b,.829+.077*cos(a),.852+c)];
    limb(g,stalk[0],stalk[1],.007,.006,0xc89331,5);
    limb(g,stalk[1],stalk[2],.006,.004,0xb88c33,5);
    limb(g,stalk[2],stalk[2].clone().add(v(.071,.021,.074)),.016,.006,j%2?0xdba73c:0xf1c860,5);
  }
}
function helperPose(g){
  for(const s of sides){
    const w=v(s*.098,.941+.021*s,.193);
    sleeve(g,helper,v(.142*s,1.258,0),v(.187*s,.99,.064),w);
    hand(g,helper,[s*.031,.952+.01*s,.201],w);
  }
  // Folded cotton towel draped over one forearm.
  const clothPt=(u,t)=>v(.112+.133*(u-.5),1.007-.196*t+.008*sin(tau*u),.257+.01*cos(tau*u*2)-.081*Math.exp(-7*t));
  cloth(g,14,9,clothPt,(u,t)=>shade(cream,.85+.14*cos(2*tau*u)),false);
  cloth(g,14,1,(u,t)=>clothPt(u,.841+.036*t).add(v(0,0,.004)),0x456587,false);
}
export function buildCoopPeople(){
  const root=new T.Group();root.name='CoopPeople';
  for(const [name,sty,pivot] of [['CoopFisher',fisher,'FisherTorso'],['BasketCarrier',carrier],
      ...Object.keys(dye).map(name=>[name,farmer,'HarvestTorso'+name]),['CoopWoman',helper]]){
    if(sty===farmer)[sty.shirt,sty.trim,sty.pants,sty.kerchief]=dye[name];
    const g=part(root,name);trousers(g,sty);
    const at=pivot?part(g,pivot):g;
    if(pivot)at.position.y=sty.hip;
    const t=new T.Group();at.add(t);
    if(sty===farmer)t.rotation.x=.982;
    const top=new T.Group();t.add(top);
    if(pivot)top.position.y=-sty.hip;
    head(top,sty);jacket(top,sty);
    if(sty===fisher)fishing(at);
    else if(sty===farmer)sheaf(top);
    else if(sty===carrier)carrying(top);
    else helperPose(top);
  }
  return root;
}
