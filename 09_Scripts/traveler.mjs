/**
 * Original Tang-inspired passenger. World metres, Y upwards and +X forward.
 * The head and futou attach independently. The split skirts follow the outside
 * of each leg and leave room for the pelican's back between the two knees.
 */
import * as T from '../vendor/three.module.js';

// Tang silk dyes in sRGB. Separate the cloth from skin, brass, embroidery and jade.
const silk={sleeves:0x365d8c,coat:0x385e90,ink:0x17273f,border:0x223858,front:0x385989,back:0x284369,lining:0x1b3354};
export function buildTraveler(){
  const root=new T.Group(); root.name='JadeTraveler';
  const {sin,cos,max,min,pow,PI,abs,sqrt} = Math, TAU=2*PI;
  const V=(...p)=>new T.Vector3(...p), up=V(0,1,0), Z=V(0,0,1);
  const ivory=0xffedcd, gilt=0xf2ba58, lightGold=0xffdf8c, darkGold=0xb8752a;
  const {ink,border}=silk;
  const leather=0x5d2d24, skin=0xefad7d, boot=0x201f27;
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
  function ring(p,r,w,c,axis=Z,n=18,k=5,metal=false){
    const m=mesh(new T.TorusGeometry(r,w,k,n),c,p,metal);
    m.quaternion.setFromUnitVectors(Z,axis);
    return m;
  }

  // Tunic. The fulness above the belt and the folds beneath the arms are
  // encoded into the silhouette as well as the brocade's vertex colours.
  const coatRows=[
    [1.941,-.534,.157,.201],[2.02,-.535,.142,.165],[2.061,-.534,.143,.170],
    [2.10,-.531,.168,.201],[2.17,-.523,.157,.203],[2.255,-.51,.162,.212],
    [2.321,-.505,.153,.234],[2.362,-.501,.127,.230],
    [2.388,-.50,.103,.181],[2.406,-.50,.086,.114],[2.411,-.50,.066,.075]
  ];
  function crease(a,t){
    return (.039*sin(8*a-9*t+.95*sin(3*a))+.034*cos(13*a+4*t)+.024*sin(18*a-8*t))*gauss((t-.35)/.31)
      + .018*sin(32*t+4*cos(a))*sin(2*a)**2;
  }
  function coatPoint(a,t,d=0){
    const [y,x,rx,rz]=section(coatRows,t),r=1+crease(a,t);
    return V(x+(r*rx+d)*cos(a),y-.012*cos(a)*t*t+.005*sin(3*a+7*t)*sin(t*PI), (r*rz+d)*sin(a));
  }
  grid(52,30,(u,t)=>coatPoint(TAU*u,t),
    (u,t)=>tint(silk.coat,(1+2.2*crease(TAU*u,t))*(.76+.29*smooth(t*2))*(.95+.05*cos(20*TAU*u+2*t))));
  // Stand collar, dark facing, fine gold line and ivory inner shirt.
  const collar=[
    [.144,.160,2.360,.018],[.146,.159,2.37,.026],[.131,.142,2.39,.026],
    [.115,.121,2.404,.029],[.098,.099,2.406,.026],[.093,.094,2.424,.021],
    [.083,.086,2.432,.020],[.072,.078,2.429,.02]
  ];
  const polo=(a,t,d=0)=>{
    const [rx,rz,y,dip]=section(collar,t);
    const edge=V(-.495+(rx+d)*cos(a),y-dip*cos(a)+d*.8,(rz+d)*sin(a));
    const above=coatPoint(a,.739-.075*cos(a)+t*.265,.0035+d);
    above.y+=.003+d;
    return above.lerp(edge,smooth((t-.32)/.344));
  };
  for(const [a,b,c] of [[0,.59,border],[.59,.63,gilt],[.63,1,ivory]]){
    grid(40,5,(u,t)=>polo(TAU*u,mix(a,b,t)),c);
  }
  grid(40,1,(u,t)=>polo(TAU*u,.17+.056*t,.0032),gilt);
  const neckRows=[[2.37,-.502,.074,.08],[2.408,-.503,.072,.077],[2.465,-.504,.068,.073],[2.532,-.498,.079,.082],[2.57,-.49,.081,.084]];
  grid(28,10,(u,t)=>{
    const [y,x,rx,rz]=section(neckRows,t);
    return V(x+rx*cos(TAU*u),y,rz*sin(TAU*u));
  },(u,t)=>tint(skin,.78+.22*sin(t*PI)-.28*smooth((t-.39)*2)));
  // Curved fastening on the right chest with silk-covered toggles.
  const lapel=(f,d=0)=>coatPoint(.32+1.10*f,.74-.286*f,d);
  grid(26,2,(u,t)=>coatPoint(.305+1.10*u+.082*t,.74-.286*u,.003),border,false);
  cord(Array.from({length:10},(_,i)=>lapel(i/9,.006)),.0024,gilt,18,4);
  for(const t of [.01,.31,.61,.91])bead(lapel(t,.008),[.008,.008,.009],lightGold,true);

  // Belt consists of fitted leather wythes and small embossed fittings. The
  // jade bosses are seated in the individual gold mounts.
  const waist=(a,t,d=0)=>V(-.534+(.158+d)*cos(a),2.017+.067*t-.008*cos(a),(.195+d)*sin(a));
  grid(48,6,(u,t)=>waist(TAU*u,t,.003*sin(t*PI)),(u,t)=>tint(leather,.66+.42*sin(t*PI)));
  for(const t of [.04,.91])grid(48,1,(u,f)=>waist(TAU*u,t+.055*f,.004),gilt);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    grid(12,4,(u,t)=>{
      const d=([0,1,.96,.73,.002])[Math.round(t*4)],r=([.003,.005,.011,.014,.014])[Math.round(t*4)];
      return waist(a+sp(cos(TAU*u),.58)*.154*d,.5+sp(sin(TAU*u),.58)*.324*d,r);
    },(u,t)=>tint(gilt,.65+.48*sin(PI*t)),true,true);
    const p=waist(a,.5,.016);
    bead(p,[.0065,.011,.012],i%3===0?0x8ad4bd:darkGold,false,7,4).rotation.y=-a;
    bead(waist(a+.245,.5,.007),[.0048,.005,.0048],lightGold,true,6,4);
  }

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

  // Curved sleeves. The normal of each cross section rotates gradually from
  // the shoulder through the elbow to the wrist. Gravity pulls fabric below
  // the forearm, gathering it against the narrower brocade cuff.
  const sleeves=[
    // centre X,Y,Z • angle • radius along bend, width • overhang
    [-.505,2.408,.173,0,.013,.018,.0],
    [-.51,2.39,.185,0,.072,.059,.0],
    [-.516,2.348,.205,.012,.099,.081,.0],
    [-.525,2.29,.234,.017,.099,.087,.0],
    [-.528,2.222,.259,.043,.094,.092,.002],
    [-.522,2.165,.267,.17,.102,.088,.004],
    [-.503,2.107,.27,.57,.112,.089,.014],
    [-.464,2.072,.261,1.09,.107,.093,.023],
    [-.398,2.055,.245,1.33,.088,.086,.026],
    [-.353,2.052,.224,1.42,.079,.080,.02],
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
    grid(34,37,(u,t)=>sleeve(TAU*u,.72*t,s),(u,t)=>tint(silk.sleeves,(.91+.1*cos(TAU*u)+.057*cos(11*TAU*u+8*t))*(1-.14*gauss((t-.73)/.23))));
    for(const [a,b,c] of [[.72,.836,border],[.836,1,ivory]]){
      grid(28,6,(u,f)=>sleeve(TAU*u,mix(a,b,f),s),c);
    }
    for(const t of [.728,.81,.826]){
      grid(36,2,(u,f)=>sleeve(TAU*u,t+.010*f,s,.005),gilt);
    }
    grid(100,1,(u,f)=>sleeve(TAU*u,.765+.026*abs(2*(u*10%1)-1)+.009*f,s,.0055),lightGold);
    // A stylised eight-petal brocade rosette follows the deltoid surface.
    const embroidered=(a,r,d=0)=>sleeve(PI/2+cos(a)*r*.76,.235+sin(a)*r*.076,s,.004+d);
    for(const r of [.94,1.08]){
      grid(44,1,(u,f)=>embroidered(TAU*u,r+.032*f),r===.94?lightGold:gilt);
    }
    for(let k=0;k<8;k++){
      grid(8,2,(u,f)=>{
        const a=(k+.5)*TAU/8+(.095+.119*f)*cos(TAU*u);
        return embroidered(a,.561+(.175+.110*f)*sin(TAU*u),.002);
      },gilt);
    }
    grid(18,1,(u,t)=>embroidered(TAU*u,.07+.122*t,.001),lightGold);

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
  // Trouser legs straddle the saddle. Each knee projects forward before the
  // lower leg turns back in the direction of its heel.
  const breeches=[
    [1.97,-.527,.13,.111,.099],[1.909,-.50,.196,.105,.080],[1.825,-.465,.285,.100,.077],
    [1.69,-.429,.360,.093,.082],[1.573,-.403,.395,.078,.071],[1.509,-.411,.397,.075,.067],
    [1.461,-.431,.401,.068,.067],[1.385,-.479,.411,.050,.05],[1.343,-.515,.413,.041,.042]
  ];
  const skirtRows=[
    // centre height and X, front-to-back diameter/2, shift and spread
    [2.037,-.534,.149,0,.18],[1.996,-.537,.174,.025,.191],
    [1.945,-.53,.202,.071,.211],[1.888,-.514,.226,.137,.224],
    [1.818,-.50,.242,.218,.212],[1.722,-.49,.249,.286,.189],
    [1.619,-.492,.245,.328,.173],[1.53,-.533,.249,.352,.179],
    [1.449,-.557,.251,.370,.168],[1.378,-.60,.247,.382,.153]
  ];
  function skirt(a,t,s,d=0){
    const [y,x,rx,z,w]=section(skirtRows,t), c=cos(a),h=sin(a);
    const fall=smooth(t*1.65);
    const fan=.014*sin(11*a-4*t+.25*sin(5*a))+.009*sin(19*a+1.7*t)+.01*cos(8*a+4*t);
    const r=fan*(.27+.73*fall)+d;
    const back=max(0,-c)*fall;
    const flap=.008*sin(6*a+2*t)+.007*sin(13*a+7*t);
    return V(x+(rx+r)*c-.045*back*fall,y+fall*(flap+.015*c*t-.069*back),
      s*(z+.017*fall*(1+cos(a))+(w+r)*h-.079*pow(back,1.4)+.022*back*sin(t*4)));
  }
  for(const s of [-1,1]){
    grid(24,22,(u,t)=>{
      const [y,x,z,rx,w]=section(breeches,t),a=TAU*u;
      const d=.004*sin(a*5+t*3)+.005*cos(t*43-2*a);
      return V(x+cos(a)*(rx+d),y,s*(z+sin(a)*(w+d)));
    },0x114551);
    // The side vent opens to show a deep-blue silk lining. A separate light
    // welt runs along both free edges and around the undulating lower hem.
    grid(42,21,(u,t)=>skirt(PI*u,t,s,-.015),silk.lining,false);
    for(const front of [true,false]){
      function panel(t,u,d=0){
        const vent=smooth((t-.47)*1.7)*(.33+.034*s);
        const seam=1.706+.065*sin(t*3);
        const a=front?u*(seam-vent):mix(seam+.54*vent,PI,u);
        return skirt(a,t,s,d);
      }
      const c=front?silk.front:silk.back;
      grid(26,28,(u,t)=>panel(t,u),(u,t)=>tint(c,.86+.105*sin(u*6*PI+4*t)+.088*cos(9*PI*u-2*t)+.09*sin(PI*t)),false);
      grid(27,4,(u,t)=>panel(.878+t*.122,u,.002),border,false);
      for(const t of [.883,.975]){
        grid(28,1,(u,v)=>panel(t+.008*v,u,.004),gilt,false);
      }
      for(const j of [0,1]){
        grid(30,2,(u,f)=>panel(u,abs(j-f*.032),.003),ink,false);
        grid(30,1,(u,f)=>panel(u,abs(j-.022-f*.009),.005),gilt,false);
      }
      // Repeating lozenges joined by fine silk threads.
      for(let j=0;j<6;j++){
        grid(12,1,(u,f)=>{
          const a=TAU*u;
          return panel(.935+(.020+.008*f)*sp(sin(a),1.55),(j+.5)/6+(.046+.016*f)*sp(cos(a),1.55),.006);
        },j%2?lightGold:gilt);
      }
    }
  }

  // Knee boots are lofted from a slight upturn at the toe through layered
  // soles, wrinkled ankles and the tapered shanks. The soles start at 1.125.
  const soleRows=[
    [1.125,-.50,.0,.0,.0],[1.125,-.499,.148,.064,.033],[1.128,-.499,.157,.067,.037],
    [1.136,-.499,.159,.068,.038],[1.143,-.499,.159,.068,.038],[1.15,-.499,.156,.067,.039]
  ];
  const bootRows=[
    [1.15,-.499,.155,.067,.039],[1.16,-.499,.155,.067,.039],[1.184,-.503,.149,.067,.032],
    [1.198,-.511,.137,.064,.027],[1.212,-.529,.113,.062,.021],[1.223,-.552,.091,.061,.011],
    [1.24,-.568,.071,.062,.003],[1.254,-.571,.072,.068,0],[1.265,-.562,.069,.063,0],
    [1.286,-.553,.068,.064,0],[1.325,-.524,.074,.069,0],[1.391,-.477,.08,.074,0],
    [1.415,-.461,.083,.076,0],[1.423,-.457,.084,.076,0],[1.431,-.454,.074,.068,0]
  ];
  for(const s of [-1,1]){
    function shoe(rows,u,t,d=0){
      const [y,x,rx,w,lift]=section(rows,t),a=TAU*u,
        toe=sp(cos(a),.83),h=sp(sin(a),.81);
      const fold=rows===bootRows?.006*sin(5*a+37*t)*gauss((t-.55)/.14):0;
      return V(x+toe*(rx+d+fold),y+lift*pow(max(0,toe),3.8)+fold*.76,
        s*(.414+h*(w+d+fold)*(1-.15*lift*24*gauss((toe+.28)/.37))));
    }
    for(const [a,b,c] of [[0,.62,boot],[.62,.85,0xc1a889],[.85,1,0x492a26]]){
      grid(26,4,(u,t)=>shoe(soleRows,u,mix(a,b,t)),c);
    }
    grid(30,26,(u,t)=>shoe(bootRows,u,t),(u,t)=>tint(boot,.89+.38*sin(TAU*u*4+4*t)+.085*cos(t*TAU*4)));
    for(const [a,b,c] of [[.88,.956,0x472820],[.90,.91,gilt],[.44,.452,0x4e3730],[.024,.039,0x6e4c34]]){
      grid(28,2,(u,t)=>shoe(bootRows,u,mix(a,b,t),.002),c);
    }
    cord(Array.from({length:11},(_,k)=>shoe(bootRows,.265,.1+.06*k,.0025)),.0023,0x775542,10,4);
    // A suspended jade ring, vermilion knot and silk tassel at the right hip.
    if(s===1){
      const bail=waist(TAU/3,.45,.018),gem=V(-.688,1.873,.319);
      cord([bail,V(-.655,1.984,.246),V(-.671,1.934,.298),V(-.688,1.907,.309)],.0063,0xb42f1b,16,6);
      ring(gem,.033,.008,0x94deb4,V(-.41,.15,1).normalize(),24,7);
      ring(gem,.043,.0025,gilt,V(-.41,.15,1).normalize(),22,5,true);
      bead(V(-.701,1.824,.336),[.014,.016,.015],gilt,true);
      for(let j=0;j<8;j++){
        const a=TAU*j/8;
        cord([V(-.701,1.822,.337),V(-.716+.006*cos(a),1.769,.401+.009*sin(a)),
          V(-.743+.019*cos(a),1.706+.006*cos(3*a),.433+.017*sin(a))],.0049,j%3?0xc13823:0xf78332,7,4);
      }
    }
  }
  // Refit the seated body in model space. Keep the collar, hands, belt,
  // stirrup-side boots and saddle contact intact between the lengthened zones.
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
