/**
 * 钱塘向晚 · Contemporary casual passenger outfit. World metres, +X forward.
 * The rider's skin, grip and sitting landmarks use the original fit of traveler.mjs.
 * Garment construction stays local to this variant to protect approved stages.
 */
import * as T from '../vendor/three.module.js';

export function buildModernJacket(){
  const root=new T.Group(); root.name='ModernTraveler';
  const {sin,cos,max,min,pow,PI,abs,sqrt} = Math, TAU=2*PI;
  const V=(...p)=>new T.Vector3(...p), up=V(0,1,0), Z=V(0,0,1);
  const teal=0xe46439,deep=0x943433,night=0x292944,shadow=0x63212c,
        ice=0xffdba4,lapis=0xee8356,chalk=0xffefd3,linen=0xf8e7c8,orange=0x40d3d2,
        jean=0x44739b,indigo=0x254466,stitch=0xdb9a56,silver=0xcee0dd;
  const gilt=0xf2ba58,darkGold=0xb8752a,leather=0x5d2d24,skin=0xefad7d;
  const registry=new Map();
  function mat(color,metal=false,vc=false){
    const key=[color,metal,vc].join('/');
    if(!registry.has(key))registry.set(key,new T.MeshStandardMaterial({
      color,vertexColors:vc,roughness:metal?.4:.63,metalness:metal?.4:0,side:T.DoubleSide
    }));
    return registry.get(key);
  }
  const tint=(col,f=1)=>new T.Color(col).multiplyScalar(f);
  const mix=(a,b,t)=>a+(b-a)*t;
  const sat=t=>min(1,max(0,t));
  const smooth=t=>sat(t)**2*(3-2*sat(t));
  const sp=(v,e)=>Math.sign(v)*pow(abs(v),e);
  const gauss=x=>Math.exp(-x*x);
  function mesh(geo,color,p=V(),metal=false){
    const m=new T.Mesh(geo,typeof color==='object'?color:mat(color,metal));
    m.position.copy(p);root.add(m);return m;
  }
  // Each profile stores a series of section centres and shape controls. Cubic
  // interpolation keeps the elbow, hem and ankle contours continuous.
  function section(rows,t){
    const f=sat(t)*(rows.length-1),k=min(rows.length-2,Math.floor(f)),u=f-k;
    const a=rows[max(k-1,0)],b=rows[k],c=rows[k+1],d=rows[min(k+2,rows.length-1)];
    return b.map((x,i)=>x+.5*u*(c[i]-a[i]+u*(2*a[i]-5*x+4*c[i]-d[i]+u*(3*(x-c[i])+d[i]-a[i]))));
  }
  function grid(n,m,fn,color,wrap=true,metal=false){
    const P=[],C=[],I=[],w=wrap?n:n+1;
    for(let j=0;j<=m;j++)for(let i=0;i<w;i++){
      const u=i/n,t=j/m,p=fn(u,t);
      P.push(...p);
      const c=typeof color==='function'?color(u,t):color;
      C.push(...(c.isColor?c:new T.Color(c)).toArray());
      if(j&&i<n){
        const k0=(j-1)*w+i,k1=(j-1)*w+(i+1)%w;
        I.push(k0,k1,k0+w,k1,k1+w,k0+w);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(P,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(C,3));
    geo.setIndex(I);geo.computeVertexNormals();
    return mesh(geo,mat(0xffffff,metal,true));
  }
  function bead(p,xyz,c,metal=false,n=8,k=6){
    const ob=mesh(new T.SphereGeometry(1,n,k),c,p,metal);ob.scale.set(...xyz);return ob;
  }
  function rod(a,b,r,c,metal=false,n=10,r2=r){
    const dir=b.clone().sub(a);
    const m=mesh(new T.CylinderGeometry(r2,r,dir.length(),n),c,a.clone().lerp(b,.5),metal);
    m.quaternion.setFromUnitVectors(up,dir.normalize());return m;
  }
  function cord(pts,r,c,n=12,k=5,metal=false){
    return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,k),c,V(),metal);
  }

  // Short jacket body with an elastic waistband and a bloused back.
  const coatRows=[
    [1.975,-.534,.167,.228],[1.99,-.535,.166,.220],[2.023,-.535,.163,.208],
    [2.049,-.534,.183,.226],[2.111,-.531,.184,.218],[2.18,-.523,.173,.216],
    [2.262,-.51,.171,.225],[2.323,-.505,.154,.231],[2.365,-.501,.13,.229],
    [2.39,-.500,.105,.181],[2.407,-.50,.091,.113],[2.411,-.50,.064,.075]
  ];
  const edge=t=>.057+.411*smooth((t-.146)/.45)+.16*smooth((t-.575)/.33);
  function crease(a,t){
    return (.034*sin(8*a-9*t+.85*sin(3*a))+.021*cos(13*a+4*t)+.024*sin(18*a-8*t))*gauss((t-.36)/.23)
      + .018*sin(32*t+4*cos(a))*sin(2*a)**2
      +.015*sin(42*t-7*cos(a))*gauss((t-.38)/.18)*sin(a)**2;
  }
  function shell(a,t,d=0){
    const [y,x,rx,rz]=section(coatRows,t),r=1+crease(a,t)*smooth((t-.13)/.14);
    return V(x+(r*rx+d)*cos(a),y-.012*cos(a)*t*t+.004*sin(3*a+7*t)*sin(t*PI), (r*rz+d)*sin(a));
  }
  function cut(u,t,d=0){return shell(mix(edge(t),TAU-edge(t),u),t,d)}
  grid(74,33,(u,t)=>cut(u,.165+.835*t),(u,t)=>{
    const a=mix(edge(t),TAU-edge(t),u);
    return tint(teal,(1+.99*crease(a,.165+.835*t))*(.76+.29*smooth(t*2))*(.97+.03*cos(20*a+2*t)));
  },false);
  grid(136,4,(u,t)=>cut(u,.171*t,.002+.001*cos(68*TAU*u)),(u,t)=>tint(deep,.91+.12*cos(68*TAU*u)),false);
  for(const [a,b,c] of [[0,.019,night],[.041,.064,lapis],[.069,.083,ice],[.155,.17,night]]){
    grid(68,1,(u,t)=>cut(u,mix(a,b,t),.0041),c,false);
  }
  // Curved yoke across the back, with seafoam and persimmon piping.
  const yoke=(u,t,d=0)=>shell(1.33+u*(TAU-2.66),t+.085*(2*u-1)**2,d);
  grid(44,10,(u,t)=>yoke(u,.611+.29*t,.003),lapis,false);
  for(const [a,b,c] of [[.603,.617,night],[.58,.603,ice],[.571,.58,night],[.56,.571,orange]]){
    grid(44,2,(u,t)=>yoke(u,mix(a,b,t),.005),c,false);
  }

  // Pinstripe shirt and a narrow stitched button stand, inset behind the zip.
  const bib=(a,t,d=0)=>shell(a,t,-.006+d);
  grid(24,32,(u,t)=>bib((2*u-1)*(edge(t)+.18),t),(u,t)=>tint(chalk,.95+.055*sin(19*u+5*t)),false);
  grid(5,24,(u,t)=>bib((2*u-1)*.062,.08+.80*t,.004),linen,false);
  for(const s of [-1,1]){
    for(let k=1;k<=5;k++){
      const pos=.123*k;
      for(const [a,b,c] of [[-.012,.009,0x709eaa],[.02,.03,0xc4936f]]){
        grid(1,24,(u,t)=>bib(s*(pos+mix(a,b,u)),.198+.74*t,.0025),c,false);
      }
    }
    grid(1,24,(u,t)=>bib(s*(.051+.008*u),.09+.76*t,.0054),0xccb894,false);
  }
  for(const t of [.204,.337,.447,.543,.651,.774]){
    const p=bib(0,t,.008);
    bead(p,[.004,.007,.007],0xebdcc0);
    for(const r of [-1,1])bead(p.clone().add(V(.0037,r*.002,0)),[.001,.0012,.0012],0x426478,false,5,3);
  }
  const neckRows=[[2.37,-.502,.074,.08],[2.408,-.503,.072,.077],[2.465,-.504,.068,.073],[2.532,-.498,.079,.082],[2.57,-.49,.081,.084]];
  grid(28,10,(u,t)=>{
    const [y,x,rx,rz]=section(neckRows,t);
    return V(x+rx*cos(TAU*u),y,rz*sin(TAU*u));
  },(u,t)=>tint(skin,.78+.22*sin(t*PI)-.28*smooth((t-.39)*2)));

  // Double cotton collar (shirt) and a broad turn-down collar (jacket).
  // The hem of each point lifts off the chest and rolls back along the fold.
  function band(a,t,d=0){
    const r=.084+.011*t+d;
    return V(-.50+r*cos(a),2.391+.047*t-.017*cos(a),r*1.065*sin(a));
  }
  grid(40,4,(u,t)=>band(mix(.22,TAU-.22,u),t),chalk,false);
  grid(36,5,(u,t)=>band(mix(.89,TAU-.89,u),.03+.857*t,.018+.004*sin(t*PI)),deep,false);
  grid(36,2,(u,t)=>band(mix(.88,TAU-.88,u),.83+.07*t,.021),lapis,false);
  for(const s of [-1,1]){
    function facing(a,t,d=0){
      return shell((edge(t)+a)*s,t,d);
    }
    for(const [a,b,c,d] of [[-.019,.097,deep,.0025],[-.028,.007,night,.003],[.082,.093,0x55a9a5,.004]]){
      grid(3,31,(u,t)=>facing(mix(a,b,u),.896*t,d),c,false);
    }
    // The alternating tooth colours read as a zip at medium distance.
    grid(1,112,(u,t)=>facing(-.025+.021*u,.75*t,.0045),
      (u,t)=>tint(silver,.63+.34*cos(PI*t*112)),false,true);
    grid(1,27,(u,t)=>facing(-.026,.831*t,.0045-.012*u),shadow,false);
    const flap=(u,t,d=0)=>{
      const top=band(s*mix(.68,2.56,u),.98-.18*u,.022);
      const bottom=shell(s*(.48+u*.72),.724-.181*sin(u*PI*.85)+.081*u,.023);
      return top.lerp(bottom,t).lerp(shell(s*(.65+.96*u),.872-.17*t,.028),.4*sin(t*PI))
                .add(V(.0025+d+.024*sin(PI*t),.003+d,s*(.01+d+.018*sin(u*PI)*sin(t*PI))));
    };
    grid(20,9,(u,t)=>flap(u,t),(u,t)=>tint(lapis,.88+.22*sin(t*PI)+.12*cos(4*u)),false);
    grid(20,1,(u,t)=>flap(u,.967+.033*t,.002),deep,false);
    grid(20,1,(u,t)=>flap(u,.921+.012*t,.0025),ice,false);
    const tip=(u,t,d=0)=>{
      const top=band(mix(.2,1.58,u)*s,.99,.004);
      const bottom=bib(s*(.08+.50*u),.75-.132*u,.024);
      return top.lerp(bottom,t).add(V(.024*sin(t*PI)+d,.006+d,s*.008*sin(u*PI)));
    };
    grid(12,9,(u,t)=>tip(u,t),(u,t)=>tint(chalk,.83+.19*sin(t*PI)+.055*u),false);
    grid(12,1,(u,t)=>tip(u,.946+.019*t,.002),0xbaa58a,false);
    // Chest cargo pockets, a folded flap, piping and a steel press stud.
    const patch=(u,t,d=0)=>shell(s*(.60+.49*u),.414+.155*t+.017*u+.012*abs(2*u-1)**5,d);
    grid(10,7,(u,t)=>patch(u,t,.006+.004*sin(u*PI)*sin(t*PI)),deep,false);
    grid(9,7,(u,t)=>patch(.033+.92*u,.037+.96*t,.008+.004*sin(u*PI)*sin(t*PI)),teal,false);
    grid(10,3,(u,t)=>patch(u,.70+.33*t,.019-.004*t),lapis,false);
    grid(10,1,(u,t)=>patch(u,.70+.038*t,.020),deep,false);
    bead(patch(.5,.827,.019),[.007,.007,.007],silver,true);
    const welt=(u,t,d=0)=>shell(s*(.53+.55*u+.061*t),.205+.169*u-.021*t,d);
    grid(14,2,(u,t)=>welt(u,t,.005),night,false);
    grid(14,2,(u,t)=>welt(u,.27+.93*t,.007),lapis,false);
    grid(14,1,(u,t)=>welt(u,.44+.08*t,.0085),ice,false);
  }
  const slide=shell(.083,.242,.010);
  bead(slide,[.011,.012,.009],silver,true);
  rod(slide,slide.clone().add(V(.008,-.029,.007)),.0048,silver,true,6,.007);
  // The small grip is a part of the saddle. The hands close around the same
  // bar as the two uprights, so the wrists do not float during the ride.
  const grip=(z)=>V(-.183,2.023,z);
  rod(grip(-.236),grip(.236),.016,darkGold,true,12);
  for(const s of [-1,1]){
    cord([V(-.246,1.818,.065*s),V(-.244,1.91,.079*s),V(-.188,1.982,.084*s),grip(.085*s)],.0125,leather,10,8);
    rod(grip(.09*s),grip(.213*s),.019,0x663625,false,14);
    for(const z of [.083,.104,.209,.22])rod(grip(z*s),grip((z+.006)*s),.021,gilt,true,10);
    bead(grip(.237*s),[.022,.022,.016],gilt,true);
  }


  // Navy knitted cuffs and a vintage colour-block inset on the sleeves.
  const sleeves=[
    // centre X,Y,Z • angle • radius along bend, width • overhang
    [-.505,2.408,.173,0,.013,.018,.0],
    [-.51,2.39,.185,0,.072,.059,.0],
    [-.516,2.348,.205,.012,.099,.081,.0],
    [-.525,2.29,.234,.017,.099,.087,.0],
    [-.528,2.222,.259,.043,.094,.092,.002],
    [-.522,2.165,.267,.17,.102,.088,.004],
    [-.503,2.107,.27,.57,.112,.089,.014],
    [-.464,2.072,.261,1.09,.100,.089,.012],
    [-.398,2.055,.245,1.33,.084,.082,.011],
    [-.353,2.052,.224,1.42,.078,.078,.009],
    [-.328,2.05,.212,1.48,.072,.074,.01],
    [-.286,2.048,.191,1.51,.068,.070,.005],
    [-.278,2.047,.187,1.55,.052,.055,.003],
    [-.251,2.046,.173,1.56,.046,.049,.002],
    [-.246,2.046,.17,1.56,.031,.032,0]
  ];
  function sleeve(a,t,s,d=0){
    const [x,y,z,b,r,w,sag]=section(sleeves,t), c=cos(a), h=sin(a);
    const waves=.041*sin(8*a-11*t)+.038*cos(11*a+7*t)+.045*sin(53*t+3*h)+.026*cos(67*t-4*c);
    const k=1+waves*smooth(8*t)*(1-smooth((t-.55)*6));
    const bend=(r*k+d)*c*(1-.38*max(0,c)*gauss((t-.46)/.12));
    return V(x+cos(b)*bend+.36*sin(b)*h*w,y+sin(b)*bend-sag*max(0,-c),s*(z+h*(w*k+d)));
  }
  for(const s of [-1,1]){

    grid(38,40,(u,t)=>sleeve(TAU*u,.827*t,s),(u,t)=>
      tint(teal,(.94+.11*cos(TAU*u)+.044*cos(11*TAU*u+8*t))*(1-.15*gauss((t-.57)/.16))));
    grid(60,9,(u,t)=>sleeve(TAU*u,.824+.155*t,s,.001+.001*cos(TAU*u*30)),
      (u,t)=>tint(deep,.91+.19*cos(TAU*u*30)));
    for(const [a,b,c] of [[.817,.839,night],[.88,.901,lapis],[.901,.92,chalk],[.92,.931,orange],[.969,1,linen]]){
      grid(36,2,(u,t)=>sleeve(TAU*u,mix(a,b,t),s,.0035),c);
    }
    const stripe=(a,t,d=0)=>sleeve(a+.22*sin(t*PI*1.21),t,s,d);
    grid(14,38,(u,t)=>stripe(1.05+u*.98,.186+.625*t,.0025),deep,false);
    for(const [a,b,c] of [[1.09,1.23,orange],[1.25,1.335,chalk],[1.35,1.85,lapis],[1.86,1.96,ice]]){
      grid(5,38,(u,t)=>stripe(mix(a,b,u),.186+.622*t,.004),c,false);
    }
    const cap=(u,t,d=0)=>sleeve(.51+2.13*u,.024+(.15+.039*sin(PI*u))*t,s,d);
    grid(20,7,(u,t)=>cap(u,t,.005),lapis,false);
    grid(20,1,(u,t)=>cap(u,.95+.068*t,.006),night,false);
    grid(20,1,(u,t)=>cap(u,.893+.036*t,.007),ice,false);
    // Woven patch with a lake and a two-peak mountain motif.
    const badge=(u,t,d=0)=>sleeve(1.28+.66*u,.259+.074*t+.008*abs(u*2-1),s,.009+d);
    grid(12,6,(u,t)=>badge(u,t),night,false);
    grid(12,4,(u,t)=>badge(.054+.892*u,.053+.864*t,.001),linen,false);
    for(const [i,offset,c] of [[.5,0,deep],[.36,.27,lapis]]){
      grid(8,2,(u,t)=>badge(.12+i*u+offset,.707-(.448-.314*offset)*(1-abs(2*u-1))*t,.003+offset*.003),c,false);
    }
    grid(10,1,(u,t)=>badge(.117+.762*u,.764+.063*t,.003),orange,false);
    bead(badge(.73,.32,.004),[.006,.006,.004],orange);
    // Palm and distinct articulated fingers. The grip is transverse and the
    // little finger, ring finger and index differ slightly in length.
    const palm=[[-.268,2.046,.177,.029,.029],[-.241,2.045,.168,.032,.036],[-.216,2.051,.16,.027,.044],[-.19,2.055,.157,.023,.047],[-.173,2.053,.157,.017,.043],[-.167,2.047,.157,.009,.035]];
    grid(18,11,(u,t)=>{
      const [x,y,z,r,w]=section(palm,t);
      return V(x,y+r*sp(cos(TAU*u),.86),s*(z+w*sp(sin(TAU*u),.86)));
    },(u,t)=>tint(skin,.90+.10*cos(TAU*u)));
    function finger(rows,R){
      const path=new T.CatmullRomCurve3(rows.map(([x,y,z])=>V(x,y,s*z)));
      const frames=path.computeFrenetFrames(11,false);
      grid(8,11,(u,t)=>{
        const p=path.getPointAt(t),k=Math.round(t*11),r=R*(1-.18*t)*sqrt(1-.999*pow(t,10));
        return p.addScaledVector(frames.normals[k],cos(TAU*u)*r).addScaledVector(frames.binormals[k],sin(TAU*u)*r);
      },(u,t)=>tint(skin,1-.15*t+.06*sin(3*PI*t)));
    }
    for(let i=0;i<4;i++){
      const z=.125+.022*i,drop=.002*i;
      finger([[-.195,2.058-drop,z],[-.171,2.055-drop,z],[-.153,2.037-drop,z],[-.153,2.013+drop,z],[-.17,1.997+drop,z],[-.185+drop,1.998+drop,z]],.0127-.0004*i);
    }
    finger([[-.228,2.043,.142],[-.22,2.03,.122],[-.207,2.009,.109],[-.19,1.997,.109],[-.177,1.997,.116]],.016);
  }

  // Original 24-by-22 thigh lattice retained at the saddle. The base denim
  // colour at this interface is #44739b (linear GLB bytes 15, 44, 84).
  const breeches=[
    [1.97,-.527,.13,.111,.099],[1.909,-.50,.196,.105,.080],[1.825,-.465,.285,.100,.077],
    [1.69,-.429,.360,.093,.082],[1.573,-.403,.395,.078,.071],[1.509,-.411,.397,.075,.067],
    [1.461,-.431,.401,.068,.067],[1.385,-.479,.411,.050,.05],[1.343,-.515,.413,.041,.042]
  ];

  function leg(a,t,s,d=0){
    const [y,x,z,rx,w]=section(breeches,t);
    const f=.004*sin(a*5+t*3)+.005*cos(t*43-2*a)+d;
    return V(x+cos(a)*(rx+f),y,s*(z+sin(a)*(w+f)));
  }
  const hips=[
    [1.846,-.542,.018,.029],[1.857,-.537,.129,.142],[1.886,-.531,.150,.182],
    [1.93,-.533,.151,.191],[1.964,-.535,.155,.188],[2.01,-.532,.145,.17]
  ];
  grid(32,14,(u,t)=>{
    const [y,x,r,w]=section(hips,t);
    return V(x+r*cos(u*TAU),y,w*sin(u*TAU));
  },(u,t)=>tint(jean,.67+.29*t));
  // Relaxed jeans, washed knees and straight cuffs over the low tops.
  const lower=[
    [1.518,-.41,.397,.077,.069],[1.477,-.424,.4,.073,.07],
    [1.432,-.450,.401,.082,.075],[1.372,-.49,.409,.079,.073],
    [1.329,-.521,.413,.081,.072],[1.284,-.555,.414,.073,.07],
    [1.262,-.567,.414,.081,.076],[1.245,-.574,.414,.077,.072],
    [1.217,-.579,.414,.079,.072],[1.212,-.579,.414,.059,.06]
  ];
  function shin(a,t,s,d=0){
    const [y,x,z,rx,w]=section(lower,t);
    const f=(.002*sin(6*a+4*t)+.005*sin(40*t+3*cos(a)+1.3*sin(a))*gauss((t-.59)/.25)
            +.002*sin(37*t-4*a)*gauss((t-.1)/.17))*(1-smooth((t-.66)/.12));
    return V(x+cos(a)*(rx+f+d),y+.007*sin(a*3-.38)*sin(PI*t),s*(z+sin(a)*(w+f+d)));
  }
  for(const s of [-1,1]){
    grid(24,22,(u,t)=>leg(TAU*u,t,s),jean);
    // A shaped outer panel follows the thigh, with no extra cloth under the seat.
    grid(24,22,(u,t)=>leg(-.49+4.09*u,t*.656,s,.0035),(u,t)=>
      tint(jean,.93+.165*sin(7*u+10*t)+.13*sin(12*u-4*t)+.18*gauss((t-.86)/.18)),false);
    grid(32,28,(u,t)=>shin(TAU*u,t,s),(u,t)=>
      tint(jean,.87+.14*cos(TAU*u-2*t)+.08*sin(38*t+cos(TAU*u)*3)));
    for(const [a,b,c] of [[.752,.79,indigo],[.79,.91,0x6895b4],[.833,.847,stitch],[.91,.995,indigo]]){
      grid(32,3,(u,t)=>shin(TAU*u,mix(a,b,t),s,.003),c);
    }
    for(const [a,b,c] of [[1.37,1.57,indigo],[1.387,1.41,stitch],[1.525,1.548,stitch]]){
      grid(3,20,(u,t)=>leg(mix(a,b,u),.643*t,s,.008),c,false);
      grid(3,25,(u,t)=>shin(mix(a,b,u),.75*t,s,.006),c,false);
    }
    // Slanted scoop pocket and copper rivet.
    grid(16,2,(u,t)=>leg(.32+.99*u,.198-.108*u+.018*t,s,.007),indigo,false);
    grid(16,1,(u,t)=>leg(.32+.99*u,.222-.108*u+.006*t,s,.007),stitch,false);
    bead(leg(1.276,.135,s,.009),[.006,.006,.006],stitch,true);
  }

  // Cream retro trainers, sculpted toe box, colour-block overlays and laces.
  // Keep the same limits for the rocker, heel and sole as the original shoes.
  const outsoles=[
    [1.125,-.50,.003,.002,0],[1.125,-.499,.148,.064,.022],[1.128,-.499,.157,.067,.025],
    [1.136,-.499,.159,.068,.026],[1.149,-.499,.159,.068,.026],[1.161,-.499,.156,.067,.026]
  ];
  const uppers=[
    [1.16,-.499,.155,.067,.026],[1.17,-.499,.155,.067,.025],[1.19,-.503,.149,.065,.020],
    [1.201,-.511,.138,.064,.014],[1.208,-.529,.114,.062,.010],[1.219,-.542,.097,.061,.006],
    [1.235,-.56,.078,.057,.002],[1.245,-.565,.072,.057,0],[1.251,-.565,.063,.047,0]
  ];
  for(const s of [-1,1]){
    function shoe(rows,a,t,d=0){
      const [y,x,rx,w,lift]=section(rows,t),toe=sp(cos(a),.83),h=sp(sin(a),.81);
      return V(x+toe*(rx+d),y+lift*pow(max(0,toe),3.8)+.65*d,
        s*(.414+h*(w+d)*(1-.088*gauss((toe+.28)/.37))));
    }
    for(const [a,b,c] of [[0,.489,night],[.489,.595,0xb66842],[.595,.89,0xffedcd],[.89,.935,0xc1a380],[.935,1,linen]]){
      grid(32,3,(u,t)=>shoe(outsoles,TAU*u,mix(a,b,t)),c);
    }
    const upper=(a,t,d=0)=>shoe(uppers,a,t,d);
    grid(32,16,(u,t)=>upper(TAU*u,t),(u,t)=>tint(chalk,.875+.144*sin(PI*t)));
    grid(16,4,(u,t)=>upper((u-.5)*2.28,t*(.303-.119*abs(2*u-1)),.003),0xdbcbac,false);
    grid(16,4,(u,t)=>upper(PI+(u-.5)*1.74,t*(.69-.31*abs(2*u-1)),.003),deep,false);
    grid(16,3,(u,t)=>upper(PI+(u-.5)*1.27,.425+.28*t,.004),orange,false);
    for(const z of [-1,1]){
      for(const [a,b,c] of [[1.142,1.357,teal],[1.43,1.573,orange],[1.65,1.816,lapis]]){
        grid(3,9,(u,t)=>upper(z*(mix(a,b,u)-.442*t),.015+.513*t,.0035),c,false);
      }
      grid(3,8,(u,t)=>upper(z*(.446+.329*u),.357+.373*t,.004),deep,false);
    }
    grid(7,9,(u,t)=>upper((u-.5)*1.02,.331+.435*t,.004),0xe5ceaa,false);
    for(let i=0;i<4;i++){
      const start=.375+.078*i;
      for(const z of [-1,1]){
        const loop=upper(z*.58,start,.008);
        bead(loop,[.004,.005,.005],silver,true,6,4);
        cord([loop,upper(.23*z,start+.027,.010),upper(0,start+.034,.010+z*.001),
              upper(-.58*z,start+.078,.008)],.0035,0xfff9eb,6,4);
      }
    }
  }
  // Refit the seated body in model space. Keep the collar, hands, shoes and saddle contact intact between the lengthened zones.
  const zones=[[1.48,1.829,.064],[1.924,1.996,.024],[2.094,2.346,.102]];
  // A small forward lean over the grip and a bent knee balance the longer torso.
  const seatCurve=y=>.045*smooth((y-2.09)/.36)+.076*gauss((y-1.592)/.165);
  const p=V(),n=V();
  for(const piece of root.children){
    piece.updateMatrix();
    const geo=piece.geometry.clone().applyMatrix4(piece.matrix);
    const {position,normal}=geo.attributes;
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i); n.fromBufferAttribute(normal,i);
      let shift=-.009,slope=1;
      for(const [lo,hi,delta] of zones){
        const w=sat((p.y-lo)/(hi-lo));
        shift+=delta*w;
        if(w>0&&w<1)slope+=delta/(hi-lo);
      }
      position.setXYZ(i,p.x-.082+seatCurve(p.y),p.y+shift,p.z);
      const dx=(seatCurve(p.y+.0002)-seatCurve(p.y-.0002))/.0004;
      n.y=(n.y-dx*n.x)/slope;n.normalize();normal.setXYZ(i,n.x,n.y,n.z);
    }
    piece.geometry=geo;piece.position.set(0,0,0);piece.scale.setScalar(1);
    piece.quaternion.identity();piece.updateMatrix();
  }
  return root;
}
