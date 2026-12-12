/**
 * West Lake roadster. +X direction of travel, +Y up, +Z drive side.
 * Each spinning assembly keeps its own local origin in the GLB.
 * All sizes are in scene metres, with the tread on y=0.
 */
import * as T from '../vendor/three.module.js';
import { transmission, linkTransform } from '../06_Scenes/chain.js';

export const bikeFit = {
  rollingRadius: .42, gearRatio: 42/18, axleX: .65,
  crankPivot:[.02,.43,0], crankLength:.19, pedalZ:.19, pedalTop:.016,
  saddle:[-.218,1.205,0], grip:[.405,1.36,.325]
};

export function buildBicycle(){
  const root = new T.Group();
  root.name='WestLakeRoadster';
  const pi=Math.PI, tau=2*pi, {cos,sin}=Math, sides=[-1,1];
  const v = p => Array.isArray(p) ? new T.Vector3(...p) : p;
  const axisY=v([0,1,0]), axisZ=v([0,0,1]);
  const add=(group, geometry, material, position=[0,0,0])=>{
    const m=new T.Mesh(geometry, material);
    m.position.copy(v(position));
    group.add(m);
    return m;
  };
  function pivot(parent,name,p){
    const g=new T.Group(); g.name=name; g.userData.pivot=true;
    g.position.copy(v(p)); parent.add(g); return g;
  }
  function mat(name, color, metalness, roughness){
    return new T.MeshStandardMaterial({name,color,metalness,roughness});
  }
  const enamel=mat('Kingfisher enamel',0x0c5555,.31,.28),
        blue=mat('Deep green pinstripe',0x132e35,.31,.28),
        brass=mat('Burnished brass',0xdba354,.62,.31),
        gold=mat('Bright brass',0xffcf79,.62,.31),
        chrome=mat('Nickel',0xd7dcd6,.66,.27),
        steel=mat('Polished steel',0x899c9d,.66,.27),
        gunmetal=mat('Blued steel',0x36464c,.66,.27),
        iron=mat('Oiled links',0x6f6e5f,.66,.27),
        rubber=mat('Rubber',0x1c2527,.01,.83),
        groove=mat('Tread band',0x30383a,.01,.83),
        cream=mat('Ivory sidewall',0xffe7b8,.01,.83),
        brown=mat('Saddle leather',0x93421f,.03,.53),
        tan=mat('Leather piping',0xe69a54,.03,.53),
        hide=mat('Dark leather',0x52281d,.03,.53),
        red=mat('Tail reflector',0xc43f24,.15,.24),
        glass=mat('Honey lens',0xffe4a5,.15,.24);
  function bar(g,a,b,r,m,n=10,r2=r,open=false){
    a=v(a); b=v(b); const d=b.clone().sub(a);
    const mesh=add(g,new T.CylinderGeometry(r2,r,d.length(),n,1,open),m,a.clone().lerp(b,.5));
    mesh.quaternion.setFromUnitVectors(axisY,d.normalize()); return mesh;
  }
  function box(g,c,size,m,angle=0){
    const mesh=add(g,new T.BoxGeometry(...size),m,c);
    mesh.rotation.z=angle; return mesh;
  }
  function orb(g,c,scale,m,w=12,h=8){
    const mesh=add(g,new T.SphereGeometry(1,w,h),m,c); mesh.scale.set(...scale); return mesh;
  }
  function tube(g,pts,r,m,n=16,k=8,closed=false){
    const path=new T.CatmullRomCurve3(pts.map(v),closed,'centripetal');
    return add(g,new T.TubeGeometry(path,n,r,k,closed),m);
  }
  function trim(g,a,b,r,m,t0,t1,n=12){
    a=v(a); b=v(b);
    return bar(g,a.clone().lerp(b,t0),a.clone().lerp(b,t1),r,m,n);
  }
  function ring(g,c,r,t,m,n=24,k=6,axis=axisZ){
    const mesh=add(g,new T.TorusGeometry(r,t,k,n),m,c);
    mesh.quaternion.setFromUnitVectors(axisZ,v(axis).clone().normalize()); return mesh;
  }
  function bolt(g,x,y,z,r,m=brass){
    return bar(g,[x,y,z-.003],[x,y,z+.003],r,m,6);
  }

  // Indexed parametric surface. The first parameter loops around the axle.
  function surface(g,rows,cols,calc,m,wrapRows=true,wrapCols=false,reverse=false){
    const pos=[],idx=[];
    for(let j=0;j<rows;j++) for(let k=0;k<cols;k++){
      pos.push(...calc(j,k));
      if((j===rows-1&&!wrapRows)||(k===cols-1&&!wrapCols)) continue;
      const a=j*cols+k, b=((j+1)%rows)*cols+k, c=b-k+(k+1)%cols,d=a-k+(k+1)%cols;
      if(reverse) idx.push(a,d,c,c,b,a); else idx.push(a,b,c,c,d,a);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setIndex(idx); geo.computeVertexNormals(); return add(g,geo,m);
  }
  function lathe(g,profile,m,n=64,closed=false){
    return surface(g,n,profile.length,(j,k)=>{
      const [r,z]=profile[k],a=j*tau/n;
      return [r*cos(a),r*sin(a),z];
    },m,true,closed);
  }

  // Each wheel has a shaped cotton-wall tyre and opposing three-cross spoke flanges.
  function wheel(x,front){
    const g=pivot(root,front?'FrontWheel':'RearWheel',[x,.42,0]);
    lathe(g,[[.380,-.021],[.389,-.027],[.401,-.025],[.412,-.019],[.419,-.009],
             [.420,0],[.419,.009],[.412,.019],[.401,.025],[.389,.027],[.380,.021]],rubber);
    lathe(g,[[.374,-.020],[.386,-.022],[.387,.022],[.374,.020],[.366,.010],[.366,-.010]],chrome,64,true);
    for(const s of sides){
      const outer=s===1;
      const side=(p,m)=>lathe(g,outer?p:p.map(([r,z])=>[r,-z]).reverse(),m);
      side([[.404,.0236],[.400,.0259],[.393,.0277],[.3845,.025],[.381,.021]],cream);
      side([[.410,.0208],[.407,.0225]],groove);
      side([[.379,.0221],[.375,.0215]],brass);
      side([[.372,.0182],[.369,.0144]],gunmetal);
    }
    lathe(g,[[.020,-.057],[.027,-.04],[.026,-.032],[.017,-.022],[.017,.022],
             [.026,.032],[.027,.040],[.020,.057]],steel,20);
    bar(g,[0,0,-.073],[0,0,.073],.013,gunmetal,12);
    for(const s of sides){
      bar(g,[0,0,.033*s],[0,0,.04*s],.043,chrome,20);
      bar(g,[0,0,.040*s],[0,0,.044*s],.033,brass,16);
    }
    for(let i=0;i<32;i++){
      const a=tau*i/32, s=i%2?1:-1, b=a+(i%4<2?1:-1)*1.07;
      const p=[.037*cos(b),.037*sin(b),.037*s], q=[.368*cos(a),.368*sin(a),.004*s];
      bar(g,p,q,.00195,chrome,5,.00175,true);
      trim(g,p,q,.0037,brass,.955,1,5);
    }
    bar(g,[0,.348,0],[0,.37,0],.0042,gunmetal,6);
    // Asymmetrical spoke inlay keeps wheel rotation readable from the side.
    const phase=front?.075:pi+.075;
    for(const s of sides){
      const c=[.305*cos(phase),.305*sin(phase),s*.012];
      const rim=orb(g,c,[.015,.037,.004],brass,10,6);
      rim.rotation.z=phase;
      c[2]+=s*.003;
      const inset=orb(g,c,[.011,.032,.003],gold,10,6);
      inset.rotation.z=phase;
    }
    if(!front) sprocket(g,18,transmission.rearRadius,3);
    return g;
  }
  function sprocket(g,teeth,radius,arms){
    const z=.095, r=radius;
    // Extruded pointed crown and a recessed ring with contrasting turned edges.
    const profile=[[.003,-.005],[.003,.005],[-.012,.005],[-.012,-.005]];
    surface(g,teeth*4,4,(j,k)=>{
      const a=j*tau/(teeth*4)+(teeth===18?transmission.rearOffset:transmission.frontOffset);
      const rr=r+profile[k][0]-(k<2&&j%4>=2?.006:0);
      return [rr*cos(a),rr*sin(a),z+profile[k][1]];
    },teeth===18?gunmetal:brass,true,true);
    lathe(g,[[r-.009,z+.0051],[r-.0115,z+.0053]],chrome,teeth*2);
    for(let i=0;i<arms;i++){
      const a=tau*i/arms, b=a+.17;
      const p=[.011*cos(a),.011*sin(a),z], q=[(r-.006)*cos(b),(r-.006)*sin(b),z];
      bar(g,p,q,arms>3?.014:.009,gunmetal,8,.007);
      if(arms>3){
        bar(g,[p[0],p[1],z+.010],[q[0],q[1],z+.006],.003,brass,5);
        bolt(g,.111*cos(b),.111*sin(b),z+.008,.007,chrome);
      }
    }
    bar(g,[0,0,z-.01],[0,0,z+.01],.029,gunmetal,20);
    bar(g,[0,0,z+.01],[0,0,z+.014],.022,brass,16);
  }
  wheel(-.65,false); wheel(.65,true);

  // Chain path follows the two external common tangents of the pitch circles.
  function drive(){
    const {pitch,links}=transmission;
    const rest=pivot(root,'ChainRest',[0,0,0]);
    for(let i=0;i<links;i++){
      const link=i<2?pivot(root,i?'OuterLink':'InnerLink',[0,0,0]):new T.Group();
      if(i>=2) rest.add(link);
      link.applyMatrix4(linkTransform(i,0));
      const z=i%2?.008:.006, plate=i%2?iron:gunmetal;
      for(const s of sides)box(link,[pitch*.5,0,z*s],[pitch+.005,.009,.0019],plate);
      bar(link,[0,0,-.0095],[0,0,.0095],.0032,chrome,7);
    }
    bar(root,[.02,.43,-.116],[.02,.43,.116],.014,steel,16);
    const crank=pivot(root,'Crank',bikeFit.crankPivot);
    sprocket(crank,42,transmission.frontRadius,5);
    for(const s of sides){
      bar(crank,[0,0,.117*s],[s*.19,0,.117*s],.018,chrome,10,.012);
      bar(crank,[.024*s,0,.131*s],[s*.164,0,.127*s],.004,brass,6);
      bar(crank,[0,0,.111*s],[0,0,.128*s],.024,chrome,16);
      bolt(crank,0,0,.131*s,.013,gunmetal);
      bolt(crank,s*.19,0,.129*s,.012,gunmetal);
      const pedal=pivot(crank,s>0?'PedalR':'PedalL',[s*.19,0,s*.19]);
      bar(pedal,[0,0,-.077*s],[0,0,.058*s],.008,steel,10);
      for(const side of sides){
        box(pedal,[side*.044,0,0],[.026,.032,.116],rubber);
        box(pedal,[0,0,side*.056],[.11,.017,.007],brass);
        box(pedal,[side*.057,0,0],[.002,.01,.082],tan);
        bolt(pedal,side*.041,0,.06,.005,chrome);
      }
    }
  }
  drive();

  // Curved mudguards, pinned stays, a pair of narrow gold piping strips.
  function fender(x,begin,end,braces){
    const shape=[[.426,-.031],[.436,-.03],[.444,-.02],[.447,0],[.444,.02],[.436,.03],[.426,.031],
                 [.425,.027],[.434,.026],[.440,.018],[.443,0],[.440,-.018],[.434,-.026],[.425,-.027]];
    const point=(a,r,z)=>[x+r*cos(a),.42+r*sin(a),z];
    const count=32;
    surface(root,count+1,shape.length,(i,j)=>point(begin+i*(end-begin)/count,...shape[j]),enamel,false,true);
    for(const s of sides){
      tube(root,Array.from({length:9},(_,i)=>point(begin+i*(end-begin)/8,.433,.031*s)),.0027,brass,count,5);
      for(const angle of braces){
        const p=point(angle,.433,.033*s);
        bar(root,[x,.42,.064*s],p,.0038,steel,6);
        bolt(root,p[0],p[1],.034*s,.0075,brass);
      }
    }
    tube(root,Array.from({length:9},(_,i)=>point(begin+i*(end-begin)/8,.447,0)),.0025,gold,count,5);
    for(const a of [begin,end]){
      tube(root,shape.slice(0,7).map(([r,z])=>point(a,r,z)),.0036,brass,8,5);
    }
    if(x<0){
      const a=pi-.155;
      orb(root,point(a,.45,0),[.017,.032,.026],brass);
      orb(root,point(a,.459,0),[.014,.024,.020],red);
      box(root,point(end,.434,0),[.013,.092,.051],hide,end);
    }
  }
  fender(-.65,.69,pi+.14,[pi-.1,pi-.68]);
  fender(.65,.85,pi-.28,[pi-.4]);

  // Brazed lugs, hand-raked fork, a subtly arched top tube and lining.
  const bottom=[.02,.43,0], cluster=[-.18,1.067,0], crown=[.516,.907,0], head=[.444,1.137,0];
  function frameTube(a,b,r){
    bar(root,a,b,r,enamel,14);
    for(const t of [0,.91]) trim(root,a,b,r+.003,blue,t,t+.09);
    for(const t of [.079,.91]) trim(root,a,b,r+.004,gold,t,t+.011);
    for(const s of sides) {
      const p=v(a).clone(),q=v(b).clone(); p.z=q.z=r*s;
      trim(root,p,q,.0016,brass,.13,.87,5);
    }
  }
  frameTube(bottom,cluster,.024);
  frameTube(bottom,[.493,.974,0],.026);
  frameTube(crown,head,.031);
  tube(root,[cluster,[.047,1.086,0],[.248,1.091,0],[.459,1.088,0]],.021,enamel,18,12);
  for(const s of sides){
    tube(root,[[-.154,1.067,s*.021],[.047,1.086,s*.021],[.248,1.091,s*.021],[.418,1.089,s*.021]],.0018,gold,12,5);
  }
  for(const x of [-.128,-.116,.385,.397]) bar(root,[x,1.091-.05*(.28-x)**2,0],[x+.006,1.091-.05*(.28-x)**2,0],.023,brass,12);
  for(const t of [.15,.17,.79,.81])trim(root,bottom,[.493,.974,0],.0275,brass,t,t+.008);
  bar(root,[.02,.43,-.065],[.02,.43,.065],.039,enamel,20);
  for(const s of sides){
    bar(root,[.02,.43,.063*s],[.02,.43,.072*s],.035,brass,16);
    tube(root,[[.021,.426,.033*s],[-.15,.414,.055*s],[-.39,.414,.06*s],[-.65,.42,.06*s]],.0125,enamel,12,8);
    tube(root,[[-.65,.42,.057*s],[-.45,.693,.052*s],[-.315,.873,.045*s],[-.18,1.069,.014*s]],.012,enamel,12,8);
    tube(root,[[.514,.911,.019*s],[.535,.851,.053*s],[.578,.60,.054*s],[.609,.468,.054*s],[.65,.42,.054*s]],.017,enamel,16,10);
    tube(root,[[.516,.91,.034*s],[.535,.852,.07*s],[.577,.61,.071*s],[.607,.474,.071*s],[.649,.42,.07*s]],.002,brass,16,5);
    for(const x of [-.65,.65]){
      const z=s*(x>0?.055:.06);
      bar(root,[x,.42,z-.007],[x,.42,z+.007],.031,blue,16);
      bar(root,[x,.42,z+.006*s],[x,.42,z+.011*s],.023,brass,16);
      bolt(root,x,.42,z+.015*s,.016,chrome);
    }
  }
  bar(root,[.515,.902,-.04],[.515,.902,.04],.026,brass,14);
  trim(root,crown,head,.037,brass,.995,1.03);
  trim(root,crown,head,.035,brass,.005,.055);
  orb(root,[.504,1.023,0],[.012,.041,.019],gold);
  orb(root,[.512,1.024,0],[.006,.021,.012],enamel);
  trim(root,bottom,cluster,.029,brass,.98,1.014);
  trim(root,bottom,cluster,.017,chrome,1,1.126);
  box(root,[-.206,1.139,0],[.069,.026,.078],gunmetal);
  for(const s of sides)bolt(root,-.206,1.139,.04*s,.015,brass);

  // Saddle loft narrows into a rounded nose. The rear sits on conical steel springs.
  const slices=[
    [-.385,.006,1.204,.006],[-.378,.073,1.196,.017],[-.355,.11,1.186,.025],
    [-.305,.13,1.177,.032],[-.25,.127,1.17,.034],[-.20,.111,1.168,.035],
    [-.136,.073,1.166,.031],[-.083,.052,1.164,.028],[-.047,.043,1.164,.026],
    [-.022,.03,1.164,.02],[-.012,.004,1.165,.004]
  ];
  surface(root,slices.length,20,(i,j)=>{
    const a=tau*j/20,[x,w,h,d]=slices[i]; return [x,h+d*cos(a),w*sin(a)];
  },brown,false,true,true);
  for(const s of sides){
    tube(root,slices.map(([x,w,y])=>[x,y-.002,w*s]),.0035,tan,28,6);
    tube(root,[[-.34,1.114,.08*s],[-.26,1.13,.052*s],[-.18,1.139,.03*s],[-.08,1.141,.03*s]],.0065,steel,12,7);
    const spring=Array.from({length:39},(_,i)=>{
      const a=tau*i/10,r=.024-.008*i/38;
      return [-.316+cos(a)*r,1.115+.045*i/38,s*.081+sin(a)*r];
    });
    tube(root,spring,.0039,chrome,38,5);
    for(const i of [2,3,4,5,8]){
      const [x,w,h]=slices[i];
      orb(root,[x,h+.009,w*s],[.005,.005,.004],gold,7,4);
    }
  }

  // Swept bars, stitched leather grips, mechanical brakes, bell and lamp.
  trim(root,crown,head,.018,chrome,1.02,1.42);
  tube(root,[[.414,1.23,0],[.411,1.258,0],[.443,1.269,0],[.535,1.283,0]],.018,chrome,9,10);
  bar(root,[.535,1.283,-.027],[.535,1.283,.027],.026,brass,14);
  for(const s of sides){
    const inner=[.457,1.355,.28*s], outer=[.353,1.365,.37*s];
    tube(root,[[.535,1.283,0],[.535,1.283,.103*s],[.523,1.302,.178*s],[.495,1.344,.239*s],inner,outer],.0135,chrome,19,10);
    bar(root,inner,outer,.022,brown,14,.024);
    for(let i=1;i<9;i++){
      const t=i/9;
      trim(root,inner,outer,.0227+t*.002,hide,t,t+.014,12);
    }
    trim(root,inner,outer,.0235,brass,-.01,.044);
    trim(root,inner,outer,.0249,brass,.954,1.01);
    trim(root,inner,outer,.0225,hide,1.01,1.035);
    trim(root,inner,outer,.020,gunmetal,-.129,-.044);
    const lever=[.478,1.324,.27*s];
    bar(root,[.469,1.355,.27*s],lever,.0095,gunmetal,8);
    tube(root,[lever,[.47,1.303,.30*s],[.445,1.30,.333*s],[.416,1.302,.362*s]],.0055,chrome,8,6);
    orb(root,[.416,1.302,.362*s],[.009,.009,.009],chrome,8,5);
    const wire=[lever,[.59,1.279,.254*s],[.646,1.170,.163*s],[.607,1.081,.088*s]];
    if(s===1)wire.push([.529,.961,.073],[.564,.846,.052],[.591,.798,.054]);
    else wire.push([.482,1.018,-.06],[.22,1.053,-.032],[-.173,1.028,-.029],[-.303,.914,-.04],[-.371,.842,-.055],[-.429,.723,-.051]);
    tube(root,wire,.0037,rubber,s===1?20:32,6);
  }
  for(const [x,y] of [[.59,.797],[-.429,.723]]){
    for(const s of sides){
      box(root,[x,y,.03*s],[.045,.016,.015],rubber);
      bar(root,[x,y,.04*s],[x-.02,y+.073,.053*s],.0065,chrome,7);
      bolt(root,x,y,.047*s,.009,brass);
      bar(root,[x-.02,y+.073,.053*s],[x-.043,y+.081,.041*s],.007,gunmetal,7);
      bolt(root,x-.02,y+.073,.056*s,.01,brass);
    }
  }
  bar(root,[.5,1.338,.223],[.50,1.371,.223],.007,steel,8);
  orb(root,[.50,1.377,.223],[.038,.024,.038],brass,16,8);
  ring(root,[.5,1.37,.223],.036,.003,blue,16,6,axisY);
  bar(root,[.516,.911,0],[.605,.934,0],.01,gunmetal,8);
  bar(root,[.602,.932,0],[.602,.974,0],.009,brass,8);
  orb(root,[.609,.988,0],[.054,.057,.057],enamel,18,12);
  bar(root,[.636,.988,0],[.653,.988,0],.055,brass,24);
  orb(root,[.654,.988,0],[.023,.049,.049],glass,16,10);
  ring(root,[.654,.988,0],.05,.005,gold,24,7,[1,0,0]);

  return root;
}
