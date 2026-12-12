/**
 * A moored, oar-driven wooden skiff. The reconstruction and artistic choices
 * are distinguished from the documentary evidence in 10_Documentation/唐段考据.md.
 * Metres, Y up, +X bow. The origin sits on the resting waterline.
 */
import * as T from '../vendor/three.module.js';

export function buildSkiff(){
  const hull = new T.Group();
  hull.name = 'QiantangSkiff';
  const {sin,cos,pow,abs,max,min,PI} = Math, tau = 2*PI;
  const v = p => new T.Vector3(...p), up=v([0,1,0]), side=v([0,0,1]);
  const wood = new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.82});
  const brass = new T.MeshStandardMaterial({color:0xebb461,roughness:.51,metalness:.45});
  const pigments = new Map();
  const pigment = c => {
    if (c.isMaterial) return c;
    if (!pigments.has(c)) pigments.set(c,new T.MeshStandardMaterial({color:c,roughness:.82,side:T.DoubleSide}));
    return pigments.get(c);
  };
  let seed = 7781;
  const random = () => (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const amber=0xd9924b, cedar=0x9b4f2b, dark=0x532b21, wine=0x711e18, red=0xb92e1a;
  const rope=0xe7b979, straw=0xf1c274, ochre=0xb47133, gold=0xffc063;
  function mesh(geo,col,p=[0,0,0]){
    const m = new T.Mesh(geo,pigment(col));m.position.set(...p);hull.add(m);return m;
  }
  function bar(a,b,r,col,segments=7,r2=r){
    const d=v(b).sub(v(a)), m=mesh(new T.CylinderGeometry(r2,r,d.length(),segments),col,v(a).lerp(v(b),.5));
    m.quaternion.setFromUnitVectors(up,d.normalize());return m;
  }
  function box(p,size,c){return mesh(new T.BoxGeometry(...size),c,p);}
  function cord(pts,r,col,n=12,k=5){
    const curve=new T.CatmullRomCurve3(pts.map(v));
    return mesh(new T.TubeGeometry(curve,n,r,k),col);
  }
  function ring(p,R,r,col,n=18,k=5,norm=up){
    const m=mesh(new T.TorusGeometry(R,r,k,n),col,p);
    m.quaternion.setFromUnitVectors(side,norm);return m;
  }
  // Strip with independent tints for both edges. Adjacent strips may share
  // positions while retaining a crisp change of normal at a plank bevel.
  function ribbon(pos,n,col,a=0,b=1,lum=()=>1){
    const P=[],C=[],I=[],ink=new T.Color(col);
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n;
      for(let j=0;j<2;j++){
        P.push(...pos(t,j));C.push(...ink.clone().multiplyScalar(lum(t,j)));
      }
      const k=2*i;
      if(i<n) I.push(k,k+2,k+1,k+2,k+3,k+1);
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(P,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(C,3));
    geom.setIndex(I);geom.computeVertexNormals();
    return mesh(geom,wood);
  }

  const h=t=>.319+pow(abs(t),2.9)*(t<0?.25:.453);
  const bed=t=>-.229+pow(abs(t),4)*.30;
  const beam=t=>.585*(1-(t<0?.62:.894)*pow(abs(t),2.18));
  const len=(t,f)=>t*(2.365-(1-f)*(.08+.28*t*t));
  const zScale=f=>.48+.52*pow(max(0,f),.54);
  // Fractional strake position from the bottom chine to the gunwale.
  const at=(t,f,s,dz=0,dy=0)=>[len(t,f),bed(t)+(h(t)-bed(t))*f+dy,s*(beam(t)*zScale(f)+dz)];
  const N=28, planks=[0,.224,.456,.665,.858,1];
  const paint=[0x603529,0x814124,0xb45d2c,0xb97038,0x79321f];
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const a=planks[i], b=planks[i+1];
      const profile=[[a,-.027,0],[a,.001,0],[a,.006,.005],[b,.003,-.005],[b,-.002,0],[b,-.027,0]];
      for(let k=0;k<6;k++){
        const color=[dark,0x692b1a,paint[i],0xd28d55,cedar,0x894328][k];
        ribbon((t,j)=>at(t,profile[(k+j)%6][0],s,...profile[(k+j)%6].slice(1)),N,color,-1,1,
          (t,j)=> (.88+.095*sin(t*13+i*3)+.035*cos(t*36+i*9))*(k===5?.8-.24*j:k===2?.78+.28*j:1));
      }
      // Tapered arcs in the grain follow each plank rather than world axes.
      for(let g=0;g<8;g++){
        const start=-.985+random()*1.68, end=min(.986,start+.065+random()*.28);
        const base=.12+random()*.68, w=.012+random()*.031;
        const tint=g%3===0 ? 0xe19a58 : i===4 ? 0x642616 : 0x7d4328;
        ribbon((u,j)=>{
          const f=base+.024*sin(8*u+g)+w*(2*j-1)*(.05+sin(PI*u));
          const t=start+u*(end-start);
          return v(at(t,a,s,.008,.005)).lerp(v(at(t,b,s,.005,-.005)),f).toArray();
        },8,tint);
      }
    }
    // Curved capping rail, dark rub rail and fine painted line.
    const rails=[[-.052,-.004],[.027,-.004],[.027,.024],[.018,.035],[-.042,.035],[-.052,.025]];
    for(let k=0;k<6;k++){
      ribbon((t,j)=>at(t,1,s,...rails[(k+j)%6]),N,[dark,wine,amber,0xb26734,cedar,dark][k],-1,1);
    }
    ribbon((t,j)=>at(t,.852+j*.026,s,.011),N,0x45231a,-1,1);
    ribbon((t,j)=>at(t,.893+j*.012,s,.01),N,0xffb75d,-1,1);
    // Vermilion bow panel, gold rim and gilt diamond inlay.
    ribbon((t,j)=>at(t,.676+.313*j,s,.012),7,red,.79,1);
    for(const f of [.695,.952]) ribbon((t,j)=>at(t,f+.014*j,s,.016),7,gold,.79,.999);
    for(let i=0;i<3;i++){
      const t0=.823+i*.064, w=.024-i*.003;
      ribbon((t,j)=>at(t,.829+(.075-i*.011)*(1.02-abs(t-t0)/w)*(2*j-1),s,.02),2,gold,t0-w,t0+w);
      ribbon((t,j)=>at(t,.829+.033*(1.02-abs(t-t0)/(.48*w))*(2*j-1),s,.023),2,wine,t0-w*.48,t0+w*.48);
    }
    for(let i=-8;i<=8;i++){
      const t=i*.095;
      bar(at(t,.951,s,.003),at(t,.951,s,.012),.008,brass,6);
    }
    // Seven pairs of frames visible inside the hull.
    for(let i=-3;i<=3;i++){
      const t=i*.216;
      const sections=planks.map(f=>at(t,f,s,-.035));
      cord(sections,.026,0x6a3624,7,5);
    }
  }
  ribbon((t,j)=>at(t,0,j*2-1),N,0x48271e,-1,1);
  for(const sign of [-1,1]){
    for(let i=0;i<5;i++){
      const a=planks[i],b=planks[i+1];
      ribbon((t,j)=>at(sign,a+(b-a)*t,2*j-1,.006),1,paint[i]);
    }
    bar(at(sign,1,-1,.021,.017),at(sign,1,1,.021,.017),.029,cedar,8);
    bar(at(sign,0,0),at(sign,1,0,0,.048),.035,sign===1?wine:dark,7,.044);
  }
  // Floor and three thwarts with painted plugs.
  // Hide the lake plane inside the hull without a per-camera stencil pass.
  ribbon((t,j)=>{
    const f=(.036-bed(t))/(h(t)-bed(t));
    return at(t,f,2*j-1,-.004);
  },N,dark,-.85,.85);
  for(let j=-2;j<=2;j++){
    const length=3.37-.109*j*j-.071*abs(j);
    box([0,.044,.146*j],[length,.038,.142],j%2?0x84452a:0x985731);
  }
  for(const t of [-.432,0,.432]){
    const x=len(t,.82),w=beam(t)*zScale(.82)-.024,y=h(t)-.089;
    box([x,y-.040,0],[.154,.069,w*2],dark);
    box([x,y,0],[.252,.04,w*2],0xc9854c);
    for(const s of [-1,1]){
      box([x+s*.107,y+.02,0],[.005,.003,w*2],cedar);
      bar([x,y+.019,s*(w-.043)],[x,y+.024,s*(w-.043)],.012,dark,6);
    }
  }
  // Narrow foredeck and stern deck with individual, transverse boards.
  for(const sign of [-1,1]){
    const n=sign===1?6:5;
    for(let i=0;i<n;i++){
      const a=sign*(1-(i+1)*.04), b=a+sign*.039;
      ribbon((t,j)=>at(t,.926,j*2-1,-.021),2,i%2?0xb36a39:0xcf8449,a,b);
      ribbon((u,j)=>at(a,.89+u*.036,j*2-1,-.021),1,cedar);
    }
    const t=sign*.836, base=at(t,.926,0), top=v(base).addScaledVector(up,.172).toArray();
    bar(base,top,.044,cedar,8,.04);
    bar([top[0],top[1]-.03,-.119],[top[0],top[1]-.03,.119],.022,dark,8);
    for(let i=0;i<3;i++) ring([base[0],base[1]+.046+.017*i,0],.046,.0095,rope,10,4);
    cord([[base[0],base[1]+.06,.049],at(t-sign*.048,.95,1,-.078,.018),at(t-sign*.072,1,1,0,.048),at(t-sign*.047,.65,1,.06),at(t-sign*.084,.6,1,.062),at(t-sign*.127,1,1,0,.046),[base[0],base[1]+.06,-.049]],.011,rope,18,5);
  }
  // Oars have a rounded grip, a long tapered loom and a faceted paddle blade.
  for (const s of [-1,1]){
    const shaft=t=>[-1.575*s+t*2.96*s,.287+(s>0?.186:.210)*t,s*(.205+.36*t)];
    bar(shaft(0),shaft(.749),.018,0xc88445,9,.027);
    bar(shaft(-.014),shaft(.058),.027,dark,8,.024);
    for(const t of [.063,.69,.706]) bar(shaft(t),shaft(t+.009),.028,red,8);
    const stations=[[.739,.026],[.78,.075],[.87,.094],[.963,.099],[.99,.078],[1,.023]];
    for(let i=0;i<stations.length-1;i++){
      const [t1,w1]=stations[i],[t2,w2]=stations[i+1];
      const edge=(u,k)=>{
        const theta=k*PI*.5,w=w1+(w2-w1)*u, p=shaft(t1+(t2-t1)*u);
        return [p[0],p[1]+.026*cos(theta)+.42*w*sin(theta),p[2]+s*.90*w*sin(theta)];
      };
      for(let k=0;k<4;k++) ribbon((u,j)=>edge(u,k+j),1,k===0?0xd48745:k===3?0xe4a35e:cedar);
    }
    const end=mesh(new T.SphereGeometry(.024,8,4),amber,shaft(1));
    end.scale.set(.72,1,.96);
    cord([shaft(.755),shaft(.859),shaft(.97)].map(([x,y,z])=>[x,y+.024,z]),.0075,amber,6,5);
    const lockX=.083*s,lockZ=.405*s, lockY=shaft(.56)[1];
    cord([[lockX-.063,.26,lockZ],[lockX-.032,lockY+.005,lockZ],[lockX,lockY+.029,lockZ],[lockX+.032,lockY+.005,lockZ],[lockX+.063,.25,lockZ]],.009,rope,9,5);
    bar([lockX,.253,lockZ],[lockX,lockY-.022,lockZ],.022,dark);
  }
  // Split-bamboo baskets. Alternate horizontal reeds and dark, vertical ribs
  // approximate basket weave while keeping the silhouette fully modelled.
  function basket(x,z,r,height,lid){
    const base=.063,top=base+height;
    mesh(new T.CylinderGeometry(r*.94,r*.69,height-.011,16,1,true),0x976031,[x,base+(height-.011)*.5,z]);
    const n=lid?6:8;
    for(let i=0;i<n;i++){
      const f=i/n, b=r*(.716+.252*f), y=base+f*height;
      ring([x,y,z],b,.015,i%2?ochre:0xd99742,16,4);
    }
    for(let i=0;i<14;i++){
      const a=tau*i/14;
      bar([x+.755*r*cos(a),base,z+.755*r*sin(a)],[x+r*cos(a),top,z+r*sin(a)],.009,straw,4);
    }
    ring([x,top,z],r,.021,straw,20,5);
    if(lid){
      bar([x,top+.007,z],[x,top+.077,z],r,0xe2a54f,14,.034);
      ring([x,top+.102,z],.032,.007,ochre,9,4,side);
    }else{
      mesh(new T.CylinderGeometry(r*.92,r*.79,height*.66,16,1,true),0x673820,[x,top-height*.33,z]);
      bar([x,base+.31*height,z],[x,base+.35*height,z],.817*r,0x47291c,16);
      for(const offset of [-.009,.009]){
        cord(Array.from({length:10},(_,i)=>{
          const t=PI*i/9;
          return [x+offset+.083*cos(t),top-.026+.319*sin(t),z+.94*r*cos(t)];
        }),.011,offset<0?ochre:straw,14,5);
      }
    }
  }
  basket(.545,-.012,.245,.417,false);
  basket(-.531,.03,.211,.342,true);
  // Soft, striped fishing cloth hung over the stern thwart and port side.
  for(const s of [-1,1]){
    const drape=[[0,.302],[.29,.302],[.48,.40],[.557,.414],[.598,.382],[.598,.32],[.565,.198],[.55,.13]];
    const curve=new T.CatmullRomCurve3(drape.map(([z,y])=>v([0,y,s*z])));
    const pos=(u,t)=>{
      const p=curve.getPoint(t), wave=.017*sin(7*PI*u)+.006*cos(15*PI*u);
      return [-.99+.362*(u-.5)-.056*t,p.y+wave*(1-.64*t)+.036*sin(PI*u)*pow(t,4),p.z+s*(wave+.024)*t];
    };
    for(let i=0;i<22;i++){
      const c=i===1||i===20?0xeab66d:i===3||i===18?0xbad1b7:0x237378;
      ribbon((t,j)=>pos((i+j)/22,t),12,c,0,1,t=>.82+.16*sin(i*1.1)+.15*t);
    }
  }
  return hull;
}
